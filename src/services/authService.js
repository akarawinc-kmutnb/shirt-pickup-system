import { STORAGE_KEYS, DEFAULT_STAFF_USERS } from '../constants/mockData';
const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;
export const AuthService = {
  init() { if (!localStorage.getItem(STORAGE_KEYS.STAFF_USERS)) localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify(DEFAULT_STAFF_USERS)); },
  getUsers() { try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.STAFF_USERS)) || DEFAULT_STAFF_USERS; } catch { return DEFAULT_STAFF_USERS; } },
  getCurrentStaff() {
    try {
      const rawLocal = localStorage.getItem(STORAGE_KEYS.STAFF_SESSION);
      if (rawLocal) {
        const parsed = JSON.parse(rawLocal);
        if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
          localStorage.removeItem(STORAGE_KEYS.STAFF_SESSION);
          return null;
        }
        return parsed;
      }
      const rawSession = sessionStorage.getItem(STORAGE_KEYS.STAFF_SESSION);
      return rawSession ? JSON.parse(rawSession) : null;
    } catch { return null; }
  },
  login(email, password, remember = true) {
    this.init();
    const users = this.getUsers();
    const normalized = email.trim().toLowerCase();
    const user = users.find((u) => u.email.toLowerCase() === normalized && u.password === password);
    if (!user) throw new Error('อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
    const payload = { id: user.id, name: user.name, email: user.email, role: user.role || 'staff', ...(remember ? { expiresAt: Date.now() + FIVE_DAYS_MS } : {}) };
    if (remember) { localStorage.setItem(STORAGE_KEYS.STAFF_SESSION, JSON.stringify(payload)); sessionStorage.removeItem(STORAGE_KEYS.STAFF_SESSION); }
    else { sessionStorage.setItem(STORAGE_KEYS.STAFF_SESSION, JSON.stringify(payload)); localStorage.removeItem(STORAGE_KEYS.STAFF_SESSION); }
    return payload;
  },
  register(name, email, password) {
    this.init();
    const users = this.getUsers();
    const normalized = email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalized)) throw new Error('อีเมลนี้ถูกใช้งานแล้ว');
    const newUser = { id: 'staff-' + Date.now(), name: name.trim(), email: normalized, password, role: 'staff' };
    localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify([...users, newUser]));
    const payload = { id: newUser.id, name: newUser.name, email: newUser.email, role: 'staff', expiresAt: Date.now() + FIVE_DAYS_MS };
    localStorage.setItem(STORAGE_KEYS.STAFF_SESSION, JSON.stringify(payload));
    return payload;
  },
  addUserByAdmin({ name, email, password, role }) {
    const users = this.getUsers();
    const normalized = email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalized)) throw new Error('อีเมลนี้มีอยู่ในระบบแล้ว');
    const next = [...users, { id: 'user-' + Date.now(), name: name.trim(), email: normalized, password, role: role || 'staff' }];
    localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify(next));
    return next;
  },
  updateUserRole(userId, nextRole) {
    const next = this.getUsers().map((u) => (u.id === userId ? { ...u, role: nextRole } : u));
    localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify(next));
    return next;
  },
  logout() { localStorage.removeItem(STORAGE_KEYS.STAFF_SESSION); sessionStorage.removeItem(STORAGE_KEYS.STAFF_SESSION); }
};