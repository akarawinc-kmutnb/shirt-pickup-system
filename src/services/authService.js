import { STORAGE_KEYS, DEFAULT_STAFF_USERS } from '../constants/mockData';
const SESSION_TTL_MS = 5 * 24 * 60 * 60 * 1000;
export const AuthService = {
  init() {
    if (!localStorage.getItem(STORAGE_KEYS.STAFF_USERS)) {
      localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify(DEFAULT_STAFF_USERS));
    }
  },
  getUsers() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.STAFF_USERS)) || DEFAULT_STAFF_USERS; } catch { return DEFAULT_STAFF_USERS; }
  },
  syncUsersFromSheets(sheetUsers) {
    if (Array.isArray(sheetUsers) && sheetUsers.length > 0) {
      localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify(sheetUsers));
    }
  },
  getCurrentStaff() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.STAFF_SESSION) || sessionStorage.getItem(STORAGE_KEYS.STAFF_SESSION);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed.expiresAt && Date.now() > parsed.expiresAt) { this.logout(); return null; }
      return parsed;
    } catch { return null; }
  },
  saveSession(user, remember = true) {
    const payload = { id: user.id || user.uid, name: user.name, email: user.email, role: user.role || 'staff', expiresAt: Date.now() + SESSION_TTL_MS };
    if (remember) { localStorage.setItem(STORAGE_KEYS.STAFF_SESSION, JSON.stringify(payload)); sessionStorage.removeItem(STORAGE_KEYS.STAFF_SESSION); }
    else { sessionStorage.setItem(STORAGE_KEYS.STAFF_SESSION, JSON.stringify(payload)); localStorage.removeItem(STORAGE_KEYS.STAFF_SESSION); }
    return payload;
  },
  loginWithList(email, password, usersList, remember = true) {
    const normalized = email.trim().toLowerCase();
    const user = usersList.find((u) => String(u.email || '').trim().toLowerCase() === normalized && String(u.password || '').trim() === String(password).trim());
    if (!user) throw new Error('อีเมลหรือรหัสผ่านไม่ถูกต้อง (ตรวจสอบข้อมูลในแท็บ staff_users ของ Google Sheets)');
    return this.saveSession(user, remember);
  },
  logout() {
    localStorage.removeItem(STORAGE_KEYS.STAFF_SESSION);
    sessionStorage.removeItem(STORAGE_KEYS.STAFF_SESSION);
  }
};