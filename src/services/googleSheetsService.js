import { getGoogleSheetsApiUrl } from '../config/googleSheetsConfig';
export const GoogleSheetsService = {
  isConfigured() {
    const url = getGoogleSheetsApiUrl();
    return Boolean(url && url.startsWith('https://script.google.com/macros/s/') && !url.includes('123456789'));
  },
  async fetchAllData() {
    const url = getGoogleSheetsApiUrl();
    if (!this.isConfigured()) throw new Error('ยังไม่ได้ตั้งค่าลิงก์ Google Apps Script Web App URL (กรุณากดตั้งค่าลิงก์ด้านล่างปุ่ม Login)');
    const res = await fetch(`${url}?action=getAllData&_t=${Date.now()}`, { method: 'GET', redirect: 'follow' });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ไม่สามารถเชื่อมต่อ Google Sheets ได้`);
    const data = await res.json();
    if (data.status === 'error') throw new Error(data.message || 'เกิดข้อผิดพลาดจาก Google Sheets');
    return data;
  },
  async postAction(payload) {
    const url = getGoogleSheetsApiUrl();
    if (!this.isConfigured()) throw new Error('ยังไม่ได้ตั้งค่าลิงก์ Google Apps Script Web App URL');
    const res = await fetch(url, {
      method: 'POST',
      redirect: 'follow',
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