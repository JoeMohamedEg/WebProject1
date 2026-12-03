import { SESSION_KEY } from './config.js';

export function getSession() {
  const saved = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
  if (!saved) return null;
  try {
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

export function isLoggedIn() {
  return getSession() !== null;
}

export function saveSession(user, remember) {
  const storage = remember ? localStorage : sessionStorage;
  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role === 'admin' ? 'admin' : 'user',
  };
  storage.setItem(SESSION_KEY, JSON.stringify(safeUser));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}
