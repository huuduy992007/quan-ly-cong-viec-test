let draggingId = null;

function renderKanban() {
  const cols = ['TODO', 'IN_PROGRESS', 'DONE'];
  cols.forEach(status => {
    const container = document.getElementById('cards-' + status);
    const countEl   = document.getElementById('count-' + status);
    const colTasks  = tasks.filter(t => t.status === status && !t.parentId);
    countEl.textContent = colTasks.length;
    container.innerHTML = colTasks.map(t => kanbanCardHTML(t)).join('');
  });
}

function kanbanCardHTML(t) {
  const overdue = isOverdue(t.deadline, t.status);
  const proj = t.project ? `<span class="project-tag">${t.project.name}</span>` : '';
  const dl = t.deadline ? `<span class="deadline-text ${overdue?'overdue':''}" style="font-size:11px">${formatDate(t.deadline)}</span>` : '';
  const subs = t.subTasks || [];
  const prog = subs.length > 0
    ? `<div class="progress-bar" style="margin-top:6px"><div class="progress-fill" style="width:${Math.round(subs.filter(s=>s.status==='DONE').length/subs.length*100)}%"></div></div>` : '';
  return `
  <div class="kanban-card ${overdue?'overdue':''}"
    draggable="true"
    id="kcard-${t.id}"
    ondragstart="dragStart(event,${t.id})"
    ondragend="dragEnd(event)">
    <div class="kanban-card-title">${t.title}</div>
    <div class="kanban-card-meta">
      <span class="badge ${priorityClass[t.priority]}">${priorityLabel[t.priority]}</span>
      ${proj}
      ${dl}
    </div>
    ${prog}
  </div>`;
}

function dragStart(e, id) {
  draggingId = id;
  e.dataTransfer.effectAllowed = 'move';
  setTimeout(() => {
    const el = document.getElementById('kcard-' + id);
    if (el) el.classList.add('dragging');
  }, 0);
}

function dragEnd(e) {
  const el = document.getElementById('kcard-' + draggingId);
  if (el) el.classList.remove('dragging');
  document.querySelectorAll('.kanban-col').forEach(c => c.classList.remove('drag-over'));
}

function dragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  const col = e.currentTarget;
  document.querySelectorAll('.kanban-col').forEach(c => c.classList.remove('drag-over'));
  col.classList.add('drag-over');
}

async function drop(e, newStatus) {
  e.preventDefault();
  document.querySelectorAll('.kanban-col').forEach(c => c.classList.remove('drag-over'));
  if (!draggingId) return;
  const task = tasks.find(t => t.id === draggingId);
  if (!task || task.status === newStatus) return;
  try {
    await api.patch(`/tasks/${draggingId}/status`, { status: newStatus });
    await loadTasks();
  } catch(e) { alert('Lỗi cập nhật trạng thái'); }
  draggingId = null;
}
