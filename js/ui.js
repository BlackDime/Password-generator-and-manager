import { copyToClipboard } from './utils.js';

export function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.remove('visible');
  }, 2000);
}

export function renderStrength({ score, label }) {
  const fill = document.getElementById('strength-fill');
  const text = document.getElementById('strength-text');
  const colors = ['#ef4444', '#ef4444', '#f59e0b', '#10b981', '#059669'];
  fill.style.width = `${score * 25}%`;
  fill.style.background = colors[score];
  text.textContent = label;
}

export function renderGeneratedPassword(password) {
  document.getElementById('generated-password').value = password;
}

export function renderPasswordList(entries, onDelete) {
  const list = document.getElementById('password-list');
  const empty = document.getElementById('empty-message');

  list.innerHTML = '';

  if (entries.length === 0) {
    empty.hidden = false;
    return;
  }
  empty.hidden = true;

  const fragment = document.createDocumentFragment();

  entries.forEach(entry => {
    const li = document.createElement('li');
    li.className = 'password-item';
    li.dataset.id = entry.id;

    const info = document.createElement('div');
    info.className = 'info';

    const site = document.createElement('div');
    site.className = 'site';
    site.textContent = entry.site;

    const login = document.createElement('div');
    login.className = 'login';
    login.textContent = entry.login;

    const pass = document.createElement('div');
    pass.className = 'pass';
    pass.textContent = '•'.repeat(Math.min(entry.password.length, 16));

    info.append(site, login, pass);

    const actions = document.createElement('div');
    actions.className = 'actions';

    const showBtn = document.createElement('button');
    showBtn.type = 'button';
    showBtn.textContent = '👁';
    showBtn.title = 'Показать';
    let revealed = false;
    showBtn.addEventListener('click', () => {
      revealed = !revealed;
      pass.textContent = revealed
        ? entry.password
        : '•'.repeat(Math.min(entry.password.length, 16));
      showBtn.textContent = revealed ? '🙈' : '👁';
    });

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.textContent = '📋';
    copyBtn.title = 'Копировать';
    copyBtn.addEventListener('click', async () => {
      const ok = await copyToClipboard(entry.password);
      showToast(ok ? 'Пароль скопирован' : 'Не удалось скопировать');
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn-danger';
    delBtn.textContent = '🗑';
    delBtn.title = 'Удалить';
    delBtn.addEventListener('click', () => onDelete(entry.id));

    actions.append(showBtn, copyBtn, delBtn);
    li.append(info, actions);
    fragment.appendChild(li);
  });

  list.appendChild(fragment);
}

export function filterEntries(entries, query) {
  const q = query.trim().toLowerCase();
  if (!q) return entries;
  return entries.filter(e =>
    e.site.toLowerCase().includes(q) || e.login.toLowerCase().includes(q)
  );
}