import { GOOGLE_SHEETS_API_URL } from '../config/googleSheetsConfig';
export const GoogleSheetsService = {
  isConfigured() {
    return Boolean(GOOGLE_SHEETS_API_URL && GOOGLE_SHEETS_API_URL.startsWith('https://script.google.com/macros/s/'));
  },
  async fetchAllData() {
    if (!this.isConfigured()) throw new Error('ยังไม่ได้ตั้งค่า GOOGLE_SHEETS_API_URL');
    const res = await fetch(`${GOOGLE_SHEETS_API_URL}?action=getAllData&_t=${Date.now()}`, { method: 'GET' });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ไม่สามารถเชื่อมต่อ Google Sheets ได้`);
    const data = await res.json();
    if (data.status === 'error') throw new Error(data.message || 'เกิดข้อผิดพลาดจาก Google Sheets');
    return data;
  },
  async postAction(payload) {
    if (!this.isConfigured()) throw new Error('ยังไม่ได้ตั้งค่า GOOGLE_SHEETS_API_URL');
    const res = await fetch(GOOGLE_SHEETS_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ส่งข้อมูลไป Google Sheets ไม่สำเร็จ`);
    const data = await res.json();
    if (data.status === 'error' || data.status === 'duplicate') {
      throw new Error(data.message || 'บันทึกข้อมูลลง Google Sheets ไม่สำเร็จ');
    }
    return data;
  }
};