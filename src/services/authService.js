import { STORAGE_KEYS, DEFAULT_STAFF_USERS } from '../constants/mockData';
const SESSION_DURATION_MS = 5 * 24 * 60 * 60 * 1000;
export const AuthService = {
  init() { if (!localStorage.getItem(STORAGE_KEYS.STAFF_USERS)) localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify(DEFAULT_STAFF_USERS)); },
  getUsers() { try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.STAFF_USERS)) || DEFAULT_STAFF_USERS; } catch { return DEFAULT_STAFF_USERS; } },
  syncUsersFromSheets(users) { if (Array.isArray(users) && users.length > 0) localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify(users)); },
  getCurrentStaff() {
    try {
      const localRaw = localStorage.getItem(STORAGE_KEYS.STAFF_SESSION);
      if (localRaw) {
        const parsed = JSON.parse(localRaw);
        if (parsed.expiresAt && Date.now() > parsed.expiresAt) { localStorage.removeItem(STORAGE_KEYS.STAFF_SESSION); return null; }
        return parsed;
      }
      const sessionRaw = sessionStorage.getItem(STORAGE_KEYS.STAFF_SESSION);
      return sessionRaw ? JSON.parse(sessionRaw) : null;
    } catch { return null; }
  },
  saveSession(user, remember = true) {
    const payload = { id: user.id, name: user.name, email: user.email, role: user.role || 'staff', expiresAt: remember ? Date.now() + SESSION_DURATION_MS : null };
    if (remember) { localStorage.setItem(STORAGE_KEYS.STAFF_SESSION, JSON.stringify(payload)); sessionStorage.removeItem(STORAGE_KEYS.STAFF_SESSION); }
    else { sessionStorage.setItem(STORAGE_KEYS.STAFF_SESSION, JSON.stringify(payload)); localStorage.removeItem(STORAGE_KEYS.STAFF_SESSION); }
    return payload;
  },
  loginWithList(email, password, userList, remember = true) {
    const normalized = email.trim().toLowerCase();
    const list = (Array.isArray(userList) && userList.length > 0) ? userList : this.getUsers();
    const user = list.find((u) => String(u.email || '').trim().toLowerCase() === normalized && String(u.password || '').trim() === String(password).trim());
    if (!user) throw new Error('อีเมลหรือรหัสผ่านไม่ถูกต้อง (ตรวจสอบข้อมูลในแท็บ staff_users ของ Google Sheets)');
    return this.saveSession(user, remember);
  },
  logout() { localStorage.removeItem(STORAGE_KEYS.STAFF_SESSION); sessionStorage.removeItem(STORAGE_KEYS.STAFF_SESSION); }
};