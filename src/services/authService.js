import { STORAGE_KEYS, DEFAULT_STAFF_USERS } from '../constants/mockData';

const isDemoUser = (user) =>
  ['admin-001', 'staff-001'].includes(String(user?.id || '')) ||
  ['admin@university.ac.th', 'staff@university.ac.th'].includes(String(user?.email || '').trim().toLowerCase());

export const AuthService = {
  init() {
    const users = this.getUsers().filter((user) => !isDemoUser(user));
    localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify(users));
    if (isDemoUser(this.getCurrentStaff())) this.logout();
  },
  syncUsersFromSheets(users) {
    if (!Array.isArray(users)) return [];
    const activeUsers = users.filter((user) => !isDemoUser(user));
    localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify(activeUsers));
    return activeUsers;
  },
  getUsers() {
    try {
      const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.STAFF_USERS)) || DEFAULT_STAFF_USERS;
      return Array.isArray(users) ? users.filter((user) => !isDemoUser(user)) : DEFAULT_STAFF_USERS;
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
    const user = usersList.find((u) => !isDemoUser(u) && u.email.toLowerCase() === normalized && String(u.password) === String(password));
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