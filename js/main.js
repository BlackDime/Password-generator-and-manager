import { generatePassword, estimateStrength } from './generator.js';
import { loadEntries, addEntry, removeEntry } from './storage.js';
import {
  showToast, renderStrength, renderGeneratedPassword,
  renderPasswordList, filterEntries,
} from './ui.js';
import { copyToClipboard, debounce } from './utils.js';

const $ = selector => document.querySelector(selector);

const els = {
  length:        $('#length'),
  lengthValue:   $('#length-value'),
  useLower:      $('#use-lower'),
  useUpper:      $('#use-upper'),
  useDigits:     $('#use-digits'),
  useSymbols:    $('#use-symbols'),
  generateBtn:   $('#generate-btn'),
  generatedPass: $('#generated-password'),
  copyBtn:       $('#copy-btn'),
  form:          $('#password-form'),
  siteInput:     $('#site-input'),
  loginInput:    $('#login-input'),
  passInput:     $('#pass-input'),
  searchInput:   $('#search-input'),
};

let entries = loadEntries();

function readGeneratorOptions() {
  return {
    length:  Number(els.length.value),
    lower:   els.useLower.checked,
    upper:   els.useUpper.checked,
    digits:  els.useDigits.checked,
    symbols: els.useSymbols.checked,
  };
}

function handleGenerate() {
  const options = readGeneratorOptions();
  const password = generatePassword(options);

  if (!password) {
    showToast('Выберите хотя бы один тип символов');
    return;
  }

  renderGeneratedPassword(password);
  renderStrength(estimateStrength(password));
}

els.generateBtn.addEventListener('click', handleGenerate);

els.length.addEventListener('input', () => {
  els.lengthValue.textContent = els.length.value;
});

els.generatedPass.addEventListener('input', () => {
  renderStrength(estimateStrength(els.generatedPass.value));
});

els.copyBtn.addEventListener('click', async () => {
  const value = els.generatedPass.value;
  if (!value) return;
  const ok = await copyToClipboard(value);
  showToast(ok ? 'Пароль скопирован' : 'Не удалось скопировать');
});

function refreshList() {
  const filtered = filterEntries(entries, els.searchInput.value);
  renderPasswordList(filtered, handleDelete);
}

function handleDelete(id) {
  entries = removeEntry(id);
  refreshList();
  showToast('Пароль удалён');
}

els.form.addEventListener('submit', event => {
  event.preventDefault();

  const site = els.siteInput.value.trim();
  const login = els.loginInput.value.trim();
  const password = els.passInput.value.trim();

  if (!site || !login || !password) {
    showToast('Заполните все поля');
    return;
  }

  addEntry({ site, login, password });
  entries = loadEntries();

  els.form.reset();
  refreshList();
  showToast('Пароль сохранён');
});

els.searchInput.addEventListener(
  'input',
  debounce(() => refreshList(), 200)
);

els.generatedPass.addEventListener('dblclick', () => {
  if (els.generatedPass.value) {
    els.passInput.value = els.generatedPass.value;
    showToast('Пароль подставлен в форму');
  }
});

refreshList();
handleGenerate();