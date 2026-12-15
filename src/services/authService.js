import { STORAGE_KEYS } from '../constants/mockData';
const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;
export const AuthService = {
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
  saveSession(user, remember = true) {
    const payload = { id: user.id, name: user.name, email: user.email, role: user.role || 'staff', ...(remember ? { expiresAt: Date.now() + FIVE_DAYS_MS } : {}) };
    if (remember) { localStorage.setItem(STORAGE_KEYS.STAFF_SESSION, JSON.stringify(payload)); sessionStorage.removeItem(STORAGE_KEYS.STAFF_SESSION); }
    else { sessionStorage.setItem(STORAGE_KEYS.STAFF_SESSION, JSON.stringify(payload)); localStorage.removeItem(STORAGE_KEYS.STAFF_SESSION); }
    return payload;
  },
  logout() { localStorage.removeItem(STORAGE_KEYS.STAFF_SESSION); sessionStorage.removeItem(STORAGE_KEYS.STAFF_SESSION); }
};