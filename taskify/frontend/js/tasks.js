let tasks = [];
let filters = {};

async function loadTasks() {
  try {
    const params = new URLSearchParams();
    if (filters.status)    params.set('status', filters.status);
    if (filters.priority)  params.set('priority', filters.priority);
    if (filters.projectId) params.set('projectId', filters.projectId);
    const query = params.toString() ? '?' + params : '';
    tasks = await api.get('/tasks' + query);
    renderTasks();
    renderKanban();
  } catch(e) { console.error('Load tasks error', e); }
}

function renderTasks() {
  const list  = document.getElementById('task-list');
  const empty = document.getElementById('task-empty');
  const parentTasks = tasks.filter(t => !t.parentId);
  if (parentTasks.length === 0) {
    list.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');
  list.innerHTML = parentTasks.map(t => taskCardHTML(t)).join('');
}

function taskCardHTML(t) {
  const overdue = isOverdue(t.deadline, t.status);
  const subs = t.subTasks || [];
  const progress = subs.length > 0 ? Math.round(subs.filter(s => s.status==='DONE').length / subs.length * 100) : 0;
  const proj = t.project ? `<span class="project-tag">${t.project.name}</span>` : '';
  const deadlineText = t.deadline
    ? `<span class="deadline-text ${overdue?'overdue':''}">${overdue?'⚠ Quá hạn: ':''} ${formatDate(t.deadline)}</span>`
    : '';

  const subsHTML = subs.length > 0 ? `
    <div class="subtasks-wrap">
      <div class="subtasks-header">
        <span class="subtasks-label">Sub-tasks (${subs.filter(s=>s.status==='DONE').length}/${subs.length})</span>
        <button class="btn-icon" style="font-size:13px" onclick="openSubtaskModal(${t.id})">+ Thêm</button>
      </div>
      ${subs.map(s => `
        <div class="subtask-item">
          <div class="subtask-check ${s.status==='DONE'?'checked':''}" onclick="toggleSubtask(${s.id},${t.id},'${s.status}')">
            ${s.status==='DONE'?'✓':''}
          </div>
          <span class="subtask-title ${s.status==='DONE'?'done':''}">${s.title}</span>
          <button class="btn-icon" style="font-size:12px;opacity:.5" onclick="deleteTask(${s.id},${t.id})">✕</button>
        </div>`).join('')}
    </div>` : '';

  const progressHTML = subs.length > 0 ? `
    <div class="progress-wrap">
      <div class="progress-label">${progress}% hoàn thành</div>
      <div class="progress-bar"><div class="progress-fill" style="width:${progress}%"></div></div>
    </div>` : '';

  const addSubBtn = subs.length === 0 ? `<button class="btn-icon" style="font-size:12px" onclick="openSubtaskModal(${t.id})" title="Thêm sub-task">⊕</button>` : '';

  return `
  <div class="task-card ${overdue?'overdue':''} ${t.status==='DONE'?'done':''}" id="task-${t.id}">
    <div class="task-header">
      <div class="task-check ${t.status==='DONE'?'checked':''}" onclick="toggleTaskStatus(${t.id},'${t.status}')">
        ${t.status==='DONE'?'✓':''}
      </div>
      <div class="task-body">
        <div class="task-title ${t.status==='DONE'?'strikethrough':''}">${t.title}</div>
        <div class="task-meta">
          <span class="badge ${priorityClass[t.priority]}">${priorityLabel[t.priority]}</span>
          <span class="badge ${statusClass[t.status]}">${statusLabel[t.status]}</span>
          ${overdue ? '<span class="badge badge-overdue">Quá hạn</span>' : ''}
          ${proj}
          ${deadlineText}
        </div>
        ${progressHTML}
        ${subsHTML}
      </div>
      <div class="task-actions">
        ${addSubBtn}
        <button class="btn-icon" onclick="editTask(${t.id})" title="Sửa">✎</button>
        <button class="btn-icon" style="color:var(--danger)" onclick="deleteTask(${t.id})" title="Xóa">🗑</button>
      </div>
    </div>
  </div>`;
}

async function toggleTaskStatus(id, currentStatus) {
  const next = { TODO: 'IN_PROGRESS', IN_PROGRESS: 'DONE', DONE: 'TODO' };
  try {
    await api.patch(`/tasks/${id}/status`, { status: next[currentStatus] });
    await loadTasks();
  } catch(e) { alert(e.error || 'Lỗi cập nhật'); }
}

async function toggleSubtask(id, parentId, currentStatus) {
  const next = currentStatus === 'DONE' ? 'TODO' : 'DONE';
  try {
    await api.patch(`/tasks/${id}/status`, { status: next });
    await loadTasks();
  } catch(e) { alert(e.error || 'Lỗi cập nhật'); }
}

function openTaskModal(parentId = null) {
  document.getElementById('task-modal-title').textContent = 'Tạo task mới';
  document.getElementById('task-id').value = '';
  document.getElementById('task-title').value = '';
  document.getElementById('task-desc').value = '';
  document.getElementById('task-priority').value = 'MEDIUM';
  document.getElementById('task-deadline').value = '';
  document.getElementById('task-project').value = '';
  document.getElementById('task-parent').value = parentId || '';
  hideError('task-error');
  populateParentSelect();
  openModal('task-modal');
  setTimeout(() => document.getElementById('task-title').focus(), 100);
}

function populateParentSelect() {
  const sel = document.getElementById('task-parent');
  sel.innerHTML = '<option value="">Không có (task độc lập)</option>';
  tasks.filter(t => !t.parentId).forEach(t => {
    const o = document.createElement('option');
    o.value = t.id; o.textContent = t.title;
    sel.appendChild(o);
  });
}

function editTask(id) {
  const t = tasks.find(t => t.id === id) || tasks.flatMap(t => t.subTasks||[]).find(s => s.id === id);
  if (!t) return;
  document.getElementById('task-modal-title').textContent = 'Sửa task';
  document.getElementById('task-id').value = t.id;
  document.getElementById('task-title').value = t.title;
  document.getElementById('task-desc').value = t.description || '';
  document.getElementById('task-priority').value = t.priority;
  document.getElementById('task-deadline').value = t.deadline ? new Date(t.deadline).toISOString().slice(0,16) : '';
  document.getElementById('task-project').value = t.projectId || '';
  hideError('task-error');
  populateParentSelect();
  document.getElementById('task-parent').value = t.parentId || '';
  openModal('task-modal');
}

async function saveTask() {
  hideError('task-error');
  const id       = document.getElementById('task-id').value;
  const title    = document.getElementById('task-title').value.trim();
  const desc     = document.getElementById('task-desc').value.trim();
  const priority = document.getElementById('task-priority').value;
  const deadline = document.getElementById('task-deadline').value;
  const projectId = document.getElementById('task-project').value;
  const parentId  = document.getElementById('task-parent').value;

  if (!title) return showError('task-error', 'Tiêu đề không được để trống');

  const body = {
    title, description: desc, priority,
    deadline: deadline || null,
    projectId: projectId ? Number(projectId) : null,
    parentId: parentId ? Number(parentId) : null
  };

  showLoading();
  try {
    if (id) await api.put(`/tasks/${id}`, body);
    else    await api.post('/tasks', body);
    closeModal('task-modal');
    await loadTasks();
    await loadProjects();
  } catch(e) {
    const msg = e.errors ? e.errors[0].msg : (e.error || 'Lỗi lưu task');
    showError('task-error', msg);
  } finally { hideLoading(); }
}

function openSubtaskModal(parentId) {
  document.getElementById('subtask-parent-id').value = parentId;
  document.getElementById('subtask-title').value = '';
  document.getElementById('subtask-priority').value = 'MEDIUM';
  document.getElementById('subtask-deadline').value = '';
  hideError('subtask-error');
  openModal('subtask-modal');
  setTimeout(() => document.getElementById('subtask-title').focus(), 100);
}

async function saveSubtask() {
  hideError('subtask-error');
  const parentId = document.getElementById('subtask-parent-id').value;
  const title    = document.getElementById('subtask-title').value.trim();
  const priority = document.getElementById('subtask-priority').value;
  const deadline = document.getElementById('subtask-deadline').value;
  if (!title) return showError('subtask-error', 'Tiêu đề không được để trống');
  showLoading();
  try {
    await api.post('/tasks', { title, priority, deadline: deadline || null, parentId: Number(parentId) });
    closeModal('subtask-modal');
    await loadTasks();
  } catch(e) {
    showError('subtask-error', e.error || 'Lỗi tạo sub-task');
  } finally { hideLoading(); }
}

async function deleteTask(id, parentId = null) {
  if (!confirm('Xóa task này?')) return;
  showLoading();
  try {
    await api.delete(`/tasks/${id}`);
    await loadTasks();
    await loadProjects();
  } catch(e) { alert(e.error || 'Lỗi xóa task'); }
  finally { hideLoading(); }
}

function applyFilters() {
  filters.status    = document.getElementById('filter-status').value;
  filters.priority  = document.getElementById('filter-priority').value;
  filters.projectId = document.getElementById('filter-project').value;
  loadTasks();
}

function clearFilters() {
  document.getElementById('filter-status').value   = '';
  document.getElementById('filter-priority').value = '';
  document.getElementById('filter-project').value  = '';
  filters = {};
  loadTasks();
}
