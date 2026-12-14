import { STORAGE_KEYS, DEFAULT_STAFF_USERS } from '../constants/mockData';

export const AuthService = {
  init() {
    if (!localStorage.getItem(STORAGE_KEYS.STAFF_USERS)) {
      localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify(DEFAULT_STAFF_USERS));
    }
  },
  getUsers() {
    try {
      const list = JSON.parse(localStorage.getItem(STORAGE_KEYS.STAFF_USERS)) || DEFAULT_STAFF_USERS;
      return list.map((u) => ({ ...u, role: u.role || (u.email === 'admin@university.ac.th' ? 'admin' : 'staff') }));
    } catch {
      return DEFAULT_STAFF_USERS;
    }
  },
  getCurrentStaff() {
    try {
      const local = localStorage.getItem(STORAGE_KEYS.STAFF_SESSION);
      if (local) {
        const parsed = JSON.parse(local);
        const latestUser = this.getUsers().find((u) => u.id === parsed.id);
        return latestUser ? { id: latestUser.id, name: latestUser.name, email: latestUser.email, role: latestUser.role } : parsed;
      }
      const session = sessionStorage.getItem(STORAGE_KEYS.STAFF_SESSION);
      if (session) {
        const parsed = JSON.parse(session);
        const latestUser = this.getUsers().find((u) => u.id === parsed.id);
        return latestUser ? { id: latestUser.id, name: latestUser.name, email: latestUser.email, role: latestUser.role } : parsed;
      }
      return null;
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
    const payload = { id: user.id, name: user.name, email: user.email, role: user.role || 'staff' };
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
    const newUser = { id: 'staff-' + Date.now(), name: name.trim(), email: normalized, password, role: 'staff' };
    localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify([...users, newUser]));
    const payload = { id: newUser.id, name: newUser.name, email: newUser.email, role: 'staff' };
    localStorage.setItem(STORAGE_KEYS.STAFF_SESSION, JSON.stringify(payload));
    return payload;
  },
  updateUserRole(userId, newRole) {
    this.init();
    const users = this.getUsers();
    if (newRole === 'staff') {
      const adminCount = users.filter((u) => u.role === 'admin').length;
      const targetUser = users.find((u) => u.id === userId);
      if (targetUser && targetUser.role === 'admin' && adminCount <= 1) {
        throw new Error('ต้องมีผู้ดูแลระบบ (Admin) อย่างน้อย 1 คนในระบบ');
      }
    }
    const updated = users.map((u) => (u.id === userId ? { ...u, role: newRole } : u));
    localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify(updated));
    const current = this.getCurrentStaff();
    if (current && current.id === userId) {
      const updatedCurrent = { ...current, role: newRole };
      if (localStorage.getItem(STORAGE_KEYS.STAFF_SESSION)) {
        localStorage.setItem(STORAGE_KEYS.STAFF_SESSION, JSON.stringify(updatedCurrent));
      } else {
        sessionStorage.setItem(STORAGE_KEYS.STAFF_SESSION, JSON.stringify(updatedCurrent));
      }
    }
    return updated;
  },
  logout() {
    localStorage.removeItem(STORAGE_KEYS.STAFF_SESSION);
    sessionStorage.removeItem(STORAGE_KEYS.STAFF_SESSION);
  }
};