let currentPage = 'tasks';

function initApp() {
  document.getElementById('screen-auth').classList.add('hidden');
  document.getElementById('screen-app').classList.remove('hidden');
  document.getElementById('user-name').textContent = currentUser.name;
  document.getElementById('user-avatar').textContent = currentUser.name.charAt(0).toUpperCase();
  loadProjects();
  loadTasks();
  navigate('tasks');
}

function navigate(page) {
  currentPage = page;
  document.getElementById('page-tasks').classList.toggle('hidden', page !== 'tasks');
  document.getElementById('page-kanban').classList.toggle('hidden', page !== 'kanban');
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });
  const titles = { tasks: 'Tất cả task', kanban: 'Kanban Board' };
  document.getElementById('page-title').textContent = titles[page] || '';
  const filterBar = document.querySelector('.filter-bar');
  filterBar.style.display = page === 'kanban' ? 'none' : 'flex';
  if (page === 'kanban') renderKanban();
  if (window.innerWidth <= 768) closeSidebar();
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
}

document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      ['task-modal','project-modal','subtask-modal'].forEach(closeModal);
      closeSidebar();
    }
  });
});
