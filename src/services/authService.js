import { STORAGE_KEYS, DEFAULT_STAFF_USERS } from '../constants/mockData';

export const AuthService = {
  init() {
    if (!localStorage.getItem(STORAGE_KEYS.STAFF_USERS)) {
      localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify(DEFAULT_STAFF_USERS));
    }
  },
  syncUsersFromSheets(users) {
    if (Array.isArray(users) && users.length > 0) {
      localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify(users));
    }
  },
  getUsers() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.STAFF_USERS)) || DEFAULT_STAFF_USERS;
    } catch { return DEFAULT_STAFF_USERS; }
  },
  getCurrentStaff() {
    try {
      const local = localStorage.getItem(STORAGE_KEYS.STAFF_SESSION);
      if (local) return JSON.parse(local);
      const session = sessionStorage.getItem(STORAGE_KEYS.STAFF_SESSION);
      return session ? JSON.parse(session) : null;
    } catch { return null; }
  },
  saveSession(payload, remember = true) {
    if (remember) {
      localStorage.setItem(STORAGE_KEYS.STAFF_SESSION, JSON.stringify(payload));
      sessionStorage.removeItem(STORAGE_KEYS.STAFF_SESSION);
    } else {
      sessionStorage.setItem(STORAGE_KEYS.STAFF_SESSION, JSON.stringify(payload));
      localStorage.removeItem(STORAGE_KEYS.STAFF_SESSION);
    }
  },
  loginWithList(email, password, usersList, remember = true) {
    const normalized = email.trim().toLowerCase();
    const user = usersList.find((u) => u.email.toLowerCase() === normalized && String(u.password) === String(password));
    if (!user) throw new Error('อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
    const payload = { id: user.id, name: user.name, email: user.email, role: user.role || 'staff' };
    this.saveSession(payload, remember);
    return payload;
  },
  logout() {
    localStorage.removeItem(STORAGE_KEYS.STAFF_SESSION);
    sessionStorage.removeItem(STORAGE_KEYS.STAFF_SESSION);
  }
};