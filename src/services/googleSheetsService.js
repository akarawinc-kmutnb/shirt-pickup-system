import { DEFAULT_GAS_WEBAPP_URL, STORAGE_KEYS } from '../constants/mockData';
export const GoogleSheetsService = {
  getUrl() {
    try {
      const saved = (localStorage.getItem(STORAGE_KEYS.GAS_URL) || '').trim();
      return saved || DEFAULT_GAS_WEBAPP_URL;
    } catch { return DEFAULT_GAS_WEBAPP_URL; }
  },
  setUrl(url) {
    const cleaned = (url || '').trim();
    if (cleaned) localStorage.setItem(STORAGE_KEYS.GAS_URL, cleaned);
    else localStorage.removeItem(STORAGE_KEYS.GAS_URL);
  },
  isConfigured() { return this.getUrl().startsWith('https://script.google.com/'); },
  async fetchAllData() {
    const url = this.getUrl();
    const sep = url.includes('?') ? '&' : '?';
    const res = await fetch(`${url}${sep}action=getAllData&t=${Date.now()}`);
    const json = await res.json();
    if (json.status !== 'success') throw new Error(json.message || 'ดึงข้อมูลจาก Google Sheets ไม่สำเร็จ');
    return json;
  },
  async postAction(payload) {
    const url = this.getUrl();
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
    const json = await res.json();
    if (json.status === 'duplicate') throw new Error(json.message || 'นักศึกษารายนี้รับเสื้อไปแล้ว');
    if (json.status !== 'success') throw new Error(json.message || 'บันทึกข้อมูลลง Google Sheets ไม่สำเร็จ');
    return json;
  }
};