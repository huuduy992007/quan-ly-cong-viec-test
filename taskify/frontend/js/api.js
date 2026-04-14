const API_URL = 'http://localhost:3000/api';

const api = {
  getToken() { return localStorage.getItem('taskify_token'); },
  setToken(t) { localStorage.setItem('taskify_token', t); },
  removeToken() { localStorage.removeItem('taskify_token'); },

  async request(method, path, body) {
    const headers = { 'Content-Type': 'application/json' };
    const token = this.getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${API_URL}${path}`, {
      method, headers,
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await res.json();
    if (!res.ok) throw data;
    return data;
  },

  get(path)         { return this.request('GET', path); },
  post(path, body)  { return this.request('POST', path, body); },
  put(path, body)   { return this.request('PUT', path, body); },
  patch(path, body) { return this.request('PATCH', path, body); },
  delete(path)      { return this.request('DELETE', path); }
};

function showLoading()  { document.getElementById('loading').classList.remove('hidden'); }
function hideLoading()  { document.getElementById('loading').classList.add('hidden'); }
function showError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
}
function hideError(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('hidden');
}

function openModal(id)  { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }
function closeModalOutside(e, id) {
  if (e.target.id === id) closeModal(id);
}

function formatDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('vi-VN', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit' });
}
function isOverdue(deadline, status) {
  if (!deadline || status === 'DONE') return false;
  return new Date(deadline) < new Date();
}
const priorityLabel = { LOW:'Thấp', MEDIUM:'Trung bình', HIGH:'Cao', URGENT:'Khẩn cấp' };
const statusLabel   = { TODO:'To do', IN_PROGRESS:'Đang làm', DONE:'Hoàn thành' };
const priorityClass = { LOW:'badge-low', MEDIUM:'badge-medium', HIGH:'badge-high', URGENT:'badge-urgent' };
const statusClass   = { TODO:'badge-todo', IN_PROGRESS:'badge-inprogress', DONE:'badge-done' };
