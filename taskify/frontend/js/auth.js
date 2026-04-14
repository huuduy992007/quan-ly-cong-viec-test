let currentUser = null;

async function handleLogin() {
  hideError('login-error');
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  if (!email || !password) return showError('login-error', 'Vui lòng nhập đầy đủ thông tin');
  showLoading();
  try {
    const data = await api.post('/auth/login', { email, password });
    api.setToken(data.token);
    currentUser = data.user;
    initApp();
  } catch(e) {
    showError('login-error', e.error || 'Đăng nhập thất bại');
  } finally { hideLoading(); }
}

async function handleRegister() {
  hideError('register-error');
  const name     = document.getElementById('reg-name').value.trim();
  const email    = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  if (!name || !email || !password) return showError('register-error', 'Vui lòng nhập đầy đủ thông tin');
  showLoading();
  try {
    const data = await api.post('/auth/register', { name, email, password });
    api.setToken(data.token);
    currentUser = data.user;
    initApp();
  } catch(e) {
    const msg = e.errors ? e.errors[0].msg : (e.error || 'Đăng ký thất bại');
    showError('register-error', msg);
  } finally { hideLoading(); }
}

async function checkAuth() {
  const token = api.getToken();
  if (!token) return showAuthScreen();
  try {
    currentUser = await api.get('/auth/me');
    initApp();
  } catch { showAuthScreen(); }
}

function showAuthScreen() {
  document.getElementById('screen-auth').classList.remove('hidden');
  document.getElementById('screen-app').classList.add('hidden');
}

function showLogin()    { document.getElementById('form-login').classList.remove('hidden'); document.getElementById('form-register').classList.add('hidden'); }
function showRegister() { document.getElementById('form-register').classList.remove('hidden'); document.getElementById('form-login').classList.add('hidden'); }

function logout() {
  api.removeToken();
  currentUser = null;
  showAuthScreen();
}

// Enter key login
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('login-password').addEventListener('keydown', e => { if(e.key==='Enter') handleLogin(); });
  document.getElementById('reg-password').addEventListener('keydown', e => { if(e.key==='Enter') handleRegister(); });
});
