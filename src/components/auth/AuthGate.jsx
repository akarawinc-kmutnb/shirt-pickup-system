import React, { useState } from 'react';
import { Shirt } from 'lucide-react';
import { AuthService } from '../../services/authService';
import { GoogleSheetsService } from '../../services/googleSheetsService';
import { SoundFX } from '../../services/soundFX';
export default function AuthGate({ onAuthenticated, onNotify }) {
  const [tab, setTab] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const handleLogin = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const data = await GoogleSheetsService.fetchAllData();
      const users = Array.isArray(data.admins) ? data.admins : [];
      const normalized = email.trim().toLowerCase();
      const found = users.find((u) => u.email.toLowerCase() === normalized && String(u.password) === String(password));
      if (!found) throw new Error("อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง");
      const s = AuthService.saveSession(found, remember);
      SoundFX.playSuccessBeep();
      onNotify("ยินดีต้อนรับ " + s.name, "success");
      onAuthenticated(s, data);
    } catch (err) { SoundFX.playErrorBuzz(); onNotify(err.message, "error"); }
    finally { setIsSubmitting(false); }
  };
  const handleRegister = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const data = await GoogleSheetsService.fetchAllData();
      const users = Array.isArray(data.admins) ? data.admins : [];
      const normalized = regEmail.trim().toLowerCase();
      if (users.some((u) => u.email.toLowerCase() === normalized)) throw new Error("อีเมลนี้ถูกใช้งานแล้วในระบบ");
      const newUser = { uid: "staff-" + Date.now(), name: regName.trim(), email: normalized, password: regPassword, role: "staff" };
      await GoogleSheetsService.postAction({ action: "upsertStaffUser", ...newUser });
      const s = AuthService.saveSession({ id: newUser.uid, name: newUser.name, email: newUser.email, role: "staff" }, true);
      SoundFX.playSuccessBeep();
      onNotify("สร้างบัญชีและบันทึกลง Google Sheets สำเร็จ: " + s.name, "success");
      onAuthenticated(s);
    } catch (err) { SoundFX.playErrorBuzz(); onNotify(err.message, "error"); }
    finally { setIsSubmitting(false); }
  };
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
        <div className="bg-blue-700 px-6 py-7 text-white text-center">
          <div className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-3"><Shirt className="w-8 h-8 text-white" /></div>
          <h1 className="text-xl font-bold">ระบบรับเสื้อโครงการอบรมจริยธรรม</h1>
          <p className="text-blue-100 text-xs mt-1 leading-relaxed">คณะวิทยาศาสตร์ประยุกต์<br />มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ</p>
        </div>
        <div className="flex border-b border-slate-200 bg-slate-50">
          <button type="button" onClick={() => setTab('login')} className={`flex-1 py-3.5 text-sm ${tab === 'login' ? 'font-semibold text-blue-700 border-b-2 border-blue-600 bg-white' : 'text-slate-500'}`}>เข้าสู่ระบบเจ้าหน้าที่</button>
          <button type="button" onClick={() => setTab('register')} className={`flex-1 py-3.5 text-sm ${tab === 'register' ? 'font-semibold text-blue-700 border-b-2 border-blue-600 bg-white' : 'text-slate-500'}`}>สร้างบัญชีใหม่</button>
        </div>
        {tab === 'login' ? (
          <form onSubmit={handleLogin} className="p-6 space-y-4">
            <div><label className="block text-xs font-semibold text-slate-600 mb-1">อีเมล (Email)</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="akarawin.c@eng.kmutnb.ac.th" className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" /></div>
            <div><label className="block text-xs font-semibold text-slate-600 mb-1">รหัสผ่าน (Password)</label><input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••" className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" /></div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="rounded text-blue-600" /> จดจำการเข้าสู่ระบบ (5 วัน)</label>
            <button type="submit" disabled={isSubmitting} className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold rounded-xl text-sm shadow-md">{isSubmitting ? "กำลังตรวจสอบข้อมูล..." : "เข้าสู่ระบบ (Login)"}</button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="p-6 space-y-4">
            <div><label className="block text-xs font-semibold text-slate-600 mb-1">ชื่อ-นามสกุล</label><input type="text" required value={regName} onChange={(e) => setRegName(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" /></div>
            <div><label className="block text-xs font-semibold text-slate-600 mb-1">อีเมล</label><input type="email" required value={regEmail} onChange={(e) => setRegEmail(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" /></div>
            <div><label className="block text-xs font-semibold text-slate-600 mb-1">รหัสผ่าน</label><input type="password" required minLength={4} value={regPassword} onChange={(e) => setRegPassword(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" /></div>
            <button type="submit" disabled={isSubmitting} className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold rounded-xl text-sm">{isSubmitting ? "กำลังบันทึกข้อมูล..." : "สร้างบัญชีและเข้าสู่ระบบ"}</button>
          </form>
        )}
      </div>
    </div>
  );
}