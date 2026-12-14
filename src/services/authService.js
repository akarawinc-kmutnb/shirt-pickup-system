import { STORAGE_KEYS, DEFAULT_STAFF_USERS } from '../constants/mockData';

export const AuthService = {
  init() {
    if (!localStorage.getItem(STORAGE_KEYS.STAFF_USERS)) {
      localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify(DEFAULT_STAFF_USERS));
    }
  },
  getUsers() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.STAFF_USERS)) || DEFAULT_STAFF_USERS;
    } catch {
      return DEFAULT_STAFF_USERS;
    }
  },
  getCurrentStaff() {
    try {
      const local = localStorage.getItem(STORAGE_KEYS.STAFF_SESSION);
      if (local) return JSON.parse(local);
      const session = sessionStorage.getItem(STORAGE_KEYS.STAFF_SESSION);
      return session ? JSON.parse(session) : null;
    } catch {
      return null;
    }
  },
  login(email, password, remember = true) {
    this.init();
    const users = this.getUsers();
    const normalized = email.trim().toLowerCase();
    const user = users.find((u) => u.email.toLowerCase() === normalized && u.password === password);
    if (!user) throw new Error('อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
    const payload = { id: user.id, name: user.name, email: user.email };
    if (remember) {
      localStorage.setItem(STORAGE_KEYS.STAFF_SESSION, JSON.stringify(payload));
      sessionStorage.removeItem(STORAGE_KEYS.STAFF_SESSION);
    } else {
      sessionStorage.setItem(STORAGE_KEYS.STAFF_SESSION, JSON.stringify(payload));
      localStorage.removeItem(STORAGE_KEYS.STAFF_SESSION);
    }
    return payload;
  },
  register(name, email, password) {
    this.init();
    const users = this.getUsers();
    const normalized = email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalized)) {
      throw new Error('อีเมลนี้ถูกใช้งานแล้ว กรุณาเข้าสู่ระบบหรือใช้อีเมลอื่น');
    }
    const newUser = { id: `staff-${Date.now()}`, name: name.trim(), email: normalized, password };
    localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify([...users, newUser]));
    const payload = { id: newUser.id, name: newUser.name, email: newUser.email };
    localStorage.setItem(STORAGE_KEYS.STAFF_SESSION, JSON.stringify(payload));
    return payload;
  },
  logout() {
    localStorage.removeItem(STORAGE_KEYS.STAFF_SESSION);
    sessionStorage.removeItem(STORAGE_KEYS.STAFF_SESSION);
  }
};
