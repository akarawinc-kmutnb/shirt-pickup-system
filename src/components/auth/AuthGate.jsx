import React, { useState } from 'react';
import { Shirt, Link2 } from 'lucide-react';
import { AuthService } from '../../services/authService';
import { GoogleSheetsService } from '../../services/googleSheetsService';
import { getGoogleSheetsApiUrl } from '../../config/googleSheetsConfig';
import { SoundFX } from '../../services/soundFX';
export default function AuthGate({ onAuthenticated, onNotify }) {
  const [tab, setTab] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showUrlConfig, setShowUrlConfig] = useState(() => !GoogleSheetsService.isConfigured());
  const [apiUrlInput, setApiUrlInput] = useState(() => getGoogleSheetsApiUrl());
  const handleSaveApiUrl = () => {
    const trimmed = apiUrlInput.trim();
    if (!trimmed.startsWith('https://script.google.com/macros/s/')) {
      onNotify('รูปแบบลิงก์ไม่ถูกต้อง ต้องขึ้นต้นด้วย https://script.google.com/macros/s/', 'error');
      return;
    }
    localStorage.setItem('custom_google_sheets_api_url', trimmed);
    setShowUrlConfig(false);
    onNotify('บันทึกลิงก์เชื่อมต่อ Google Sheets เรียบร้อย', 'success');
  };
  const handleLoginSubmit = async (e) => {
    e.preventDefault(); setIsLoading(true);
    try {
      let users = AuthService.getUsers();
      if (!GoogleSheetsService.isConfigured()) {
        throw new Error('ยังไม่ได้ใส่ลิงก์ Google Apps Script Web App URL กรุณากด "ตั้งค่าลิงก์ Google Sheets" ด้านล่างแล้ววางลิงก์ /exec ของคุณ');
      }
      const data = await GoogleSheetsService.fetchAllData();
      const sheetUsers = data.staffUsers || data.admins || [];
      if (sheetUsers.length > 0) { AuthService.syncUsersFromSheets(sheetUsers); users = sheetUsers; }
      const staff = AuthService.loginWithList(email, password, users, remember);
      SoundFX.playSuccessBeep(); onNotify(`ยินดีต้อนรับ ${staff.name}`, 'success'); onAuthenticated(staff);
    } catch (err) { SoundFX.playErrorBuzz(); onNotify(err.message, 'error'); } finally { setIsLoading(false); }
  };
  const handleRegisterSubmit = async (e) => {
    e.preventDefault(); setIsLoading(true);
    try {
      const normalized = regEmail.trim().toLowerCase();
      if (GoogleSheetsService.isConfigured()) {
        await GoogleSheetsService.postAction({ action: 'upsertStaffUser', id: `staff-${Date.now()}`, name: regName.trim(), email: normalized, password: regPassword, role: 'staff' });
      }
      const staff = AuthService.saveSession({ id: `staff-${Date.now()}`, name: regName.trim(), email: normalized, role: 'staff' }, true);
      SoundFX.playSuccessBeep(); onNotify(`สร้างบัญชีสำเร็จ: ${staff.name}`, 'success'); onAuthenticated(staff);
    } catch (err) { SoundFX.playErrorBuzz(); onNotify(err.message, 'error'); } finally { setIsLoading(false); }
  };
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
        <div className="bg-blue-700 px-6 py-7 text-white text-center">
          <div className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-white/20"><Shirt className="w-8 h-8 text-white" /></div>
          <h1 className="text-xl font-bold">ระบบรับเสื้อโครงการอบรมจริยธรรม</h1>
          <p className="text-blue-100 text-xs mt-1">คณะวิทยาศาสตร์ประยุกต์ มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ</p>
        </div>
        <div className="flex border-b border-slate-200 bg-slate-50">
          <button type="button" onClick={() => setTab('login')} className={`flex-1 py-3.5 text-sm ${tab === 'login' ? 'font-semibold text-blue-700 border-b-2 border-blue-600 bg-white' : 'text-slate-500'}`}>เข้าสู่ระบบเจ้าหน้าที่</button>
          <button type="button" onClick={() => setTab('register')} className={`flex-1 py-3.5 text-sm ${tab === 'register' ? 'font-semibold text-blue-700 border-b-2 border-blue-600 bg-white' : 'text-slate-500'}`}>สร้างบัญชีใหม่</button>
        </div>
        {tab === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="p-6 space-y-4">
            <div><label className="block text-xs font-semibold text-slate-600 mb-1.5">อีเมลเจ้าหน้าที่</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="staff@university.ac.th" className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" /></div>
            <div><label className="block text-xs font-semibold text-slate-600 mb-1.5">รหัสผ่าน</label><input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••" className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" /></div>
            <label className="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="w-4 h-4 rounded text-blue-600" /><span className="text-xs text-slate-600">จดจำการเข้าสู่ระบบ (5 วัน)</span></label>
            <button type="submit" disabled={isLoading} className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-semibold rounded-xl shadow-md text-sm">{isLoading ? 'กำลังตรวจสอบกับ Google Sheets...' : 'เข้าสู่ระบบ (Login)'}</button>
            <div className="pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setShowUrlConfig(!showUrlConfig)} className="w-full text-xs text-slate-500 hover:text-blue-700 font-medium flex items-center justify-center gap-1.5 py-1">
                <Link2 className="w-3.5 h-3.5" /><span>{showUrlConfig ? 'ซ่อนการตั้งค่าลิงก์ Google Sheets' : 'ตั้งค่าลิงก์ Google Apps Script Web App URL'}</span>
              </button>
              {showUrlConfig && (
                <div className="mt-2 p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <label className="block text-[11px] font-bold text-slate-700">วางลิงก์ Web App URL (/exec):</label>
                  <input type="url" value={apiUrlInput} onChange={(e) => setApiUrlInput(e.target.value)} placeholder="https://script.google.com/macros/s/.../exec" className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs" />
                  <button type="button" onClick={handleSaveApiUrl} className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold">บันทึกลิงก์เชื่อมต่อ</button>
                </div>
              )}
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="p-6 space-y-4">
            <div><label className="block text-xs font-semibold text-slate-600 mb-1.5">ชื่อ-นามสกุล เจ้าหน้าที่</label><input type="text" required value={regName} onChange={(e) => setRegName(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" /></div>
            <div><label className="block text-xs font-semibold text-slate-600 mb-1.5">อีเมล</label><input type="email" required value={regEmail} onChange={(e) => setRegEmail(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" /></div>
            <div><label className="block text-xs font-semibold text-slate-600 mb-1.5">รหัสผ่าน</label><input type="password" required minLength={4} value={regPassword} onChange={(e) => setRegPassword(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" /></div>
            <button type="submit" disabled={isLoading} className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-semibold rounded-xl shadow-md text-sm">{isLoading ? 'กำลังบันทึก...' : 'สร้างบัญชีเจ้าหน้าที่'}</button>
          </form>
        )}
      </div>
    </div>
  );
}