import { uid } from './utils.js';

const STORAGE_KEY = 'password-manager:items:v1';

export function loadEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Не удалось прочитать данные:', error);
    return [];
  }
}

export function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export function addEntry({ site, login, password }) {
  const entry = { id: uid(), site, login, password, createdAt: Date.now() };
  const entries = loadEntries();
  entries.push(entry);
  saveEntries(entries);
  return entry;
}

export function removeEntry(id) {
  const entries = loadEntries().filter(e => e.id !== id);
  saveEntries(entries);
  return entries;
}