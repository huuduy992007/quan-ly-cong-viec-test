let projects = [];
let activeProjectId = null;

async function loadProjects() {
  try {
    projects = await api.get('/projects');
    renderProjectList();
    populateProjectSelects();
  } catch(e) { console.error('Load projects error', e); }
}

function renderProjectList() {
  const list = document.getElementById('project-list');
  list.innerHTML = '';
  if (projects.length === 0) {
    list.innerHTML = '<div style="padding:6px 10px;font-size:12px;color:var(--gray-400)">Chưa có project</div>';
    return;
  }
  projects.forEach(p => {
    const el = document.createElement('div');
    el.className = 'project-item' + (activeProjectId === p.id ? ' active' : '');
    el.dataset.id = p.id;
    el.innerHTML = `<span class="project-dot"></span><span class="project-name">${p.name}</span><span class="project-count">${p._count?.tasks || 0}</span>`;
    el.onclick = () => filterByProject(p.id);
    list.appendChild(el);
  });
}

function populateProjectSelects() {
  const selects = ['filter-project', 'task-project'];
  selects.forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const firstOpt = sel.options[0];
    sel.innerHTML = '';
    sel.appendChild(firstOpt);
    projects.forEach(p => {
      const o = document.createElement('option');
      o.value = p.id; o.textContent = p.name;
      sel.appendChild(o);
    });
  });
}

function filterByProject(id) {
  activeProjectId = activeProjectId === id ? null : id;
  renderProjectList();
  document.getElementById('filter-project').value = activeProjectId || '';
  applyFilters();
}

function openProjectModal() { openModal('project-modal'); }

async function saveProject() {
  hideError('project-error');
  const name = document.getElementById('project-name').value.trim();
  const description = document.getElementById('project-desc').value.trim();
  if (!name) return showError('project-error', 'Tên project không được để trống');
  showLoading();
  try {
    await api.post('/projects', { name, description });
    closeModal('project-modal');
    document.getElementById('project-name').value = '';
    document.getElementById('project-desc').value = '';
    await loadProjects();
    await loadTasks();
  } catch(e) {
    showError('project-error', e.error || 'Lỗi khi tạo project');
  } finally { hideLoading(); }
}
