export const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxhgX_r9c710c1JvuYbxtELIZmOxAaU4C0mzuXjA8iqkL_6jpCmBdzcNfLTE_VqxKTp/exec';

export const GoogleSheetsService = {
  async fetchAllData() {
    const res = await fetch(GOOGLE_SCRIPT_URL + "?action=getAllData", { method: "GET", redirect: "follow" });
    if (!res.ok) throw new Error("เชื่อมต่อ Google Sheets ไม่สำเร็จ (" + res.status + ")");
    const data = await res.json();
    if (data.status !== "success") throw new Error(data.message || "เกิดข้อผิดพลาดจาก Google Sheets");
    return data;
  },
  async postAction(payload) {
    const res = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      redirect: "follow",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("บันทึกข้อมูลล้มเหลว (" + res.status + ")");
    const data = await res.json();
    if (data.status !== "success") throw new Error(data.message || "ไม่สามารถบันทึกข้อมูลลงชีตได้");
    return data;
  },
  async confirmPickup(params) {
    return await this.postAction({ action: "confirmPickup", ...params });
  },
  async registerBackorder(params) {
    return await this.postAction({ action: "registerBackorder", ...params });
  },
  async updateSchedule(params) {
    return await this.postAction({ action: "updateSchedule", ...params });
  },
  async updateAdminRole(params) {
    return await this.postAction({ action: "updateAdminRole", ...params });
  }
};