import { getGoogleSheetsApiUrl } from '../config/googleSheetsConfig';

export const GoogleSheetsService = {
  isConfigured() {
    const url = getGoogleSheetsApiUrl();
    return Boolean(url && url.startsWith('https://script.google.com/macros/s/'));
  },
  async fetchAllData() {
    const baseUrl = getGoogleSheetsApiUrl();
    if (!baseUrl) throw new Error('ยังไม่ได้ตั้งค่าลิงก์ Google Apps Script Web App URL');
    const url = `${baseUrl}${baseUrl.includes("?") ? "&" : "?"}action=getAllData&_t=${Date.now()}`;
    const res = await fetch(url, { method: 'GET', redirect: 'follow' });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ไม่สามารถดึงข้อมูลจาก Google Sheets ได้`);
    const data = await res.json();
    if (data.status === 'error') throw new Error(data.message || 'เกิดข้อผิดพลาดจาก Google Apps Script');
    return data;
  },
  async postAction(payload) {
    const baseUrl = getGoogleSheetsApiUrl();
    if (!baseUrl) throw new Error('ยังไม่ได้ตั้งค่าลิงก์ Google Apps Script Web App URL');
    const res = await fetch(baseUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: เชื่อมต่อ Google Sheets ไม่สำเร็จ`);
    const data = await res.json();
    if (data.status === 'error' || data.status === 'duplicate') {
      throw new Error(data.message || 'บันทึกข้อมูลลง Google Sheets ไม่สำเร็จ');
    }
    return data;
  }
};