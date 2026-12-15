import React, { useState } from 'react';
import { Shirt, Loader2 } from 'lucide-react';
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
  const [isLoading, setIsLoading] = useState(false);
  const handleLoginSubmit = async (e) => {
    e.preventDefault(); setIsLoading(true);
    try {
      const data = await GoogleSheetsService.fetchAllData();
      const users = data.staffUsers || [];
      const normalized = email.trim().toLowerCase();
      const matched = users.find((u) => String(u.email || "").trim().toLowerCase() === normalized && String(u.password || "") === password);
      if (!matched) throw new Error("อีเมลหรือรหัสผ่านไม่ถูกต้อง (ตรวจสอบข้อมูลในแท็บ staff_users ของ Google Sheets)");
      const staff = AuthService.saveSession(matched, remember);
      SoundFX.playSuccessBeep(); onNotify("ยินดีต้อนรับ " + staff.name, "success"); onAuthenticated(staff, data);
    } catch (err) { SoundFX.playErrorBuzz(); onNotify(err.message, "error"); }
    finally { setIsLoading(false); }
  };
  const handleRegisterSubmit = async (e) => {
    e.preventDefault(); setIsLoading(true);
    try {
      const normalized = regEmail.trim().toLowerCase();
      const newUser = { id: "staff-" + Date.now(), name: regName.trim(), email: normalized, password: regPassword, role: "staff" };
      await GoogleSheetsService.postAction({ action: "upsertStaffUser", ...newUser });
      const data = await GoogleSheetsService.fetchAllData();
      const staff = AuthService.saveSession(newUser, true);
      SoundFX.playSuccessBeep(); onNotify("สร้างบัญชีและบันทึกลง Google Sheets สำเร็จ: " + staff.name, "success"); onAuthenticated(staff, data);
    } catch (err) { SoundFX.playErrorBuzz(); onNotify(err.message, "error"); }
    finally { setIsLoading(false); }
  };
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
        <div className="bg-blue-700 px-6 py-7 text-white text-center">
          <div className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-white/20"><Shirt className="w-8 h-8 text-white" /></div>
          <h1 className="text-lg sm:text-xl font-bold leading-snug">ระบบรับเสื้อโครงการอบรมจริยธรรม</h1>
          <p className="text-blue-100 text-xs mt-1.5 leading-relaxed">คณะวิทยาศาสตร์ประยุกต์<br />มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ</p>
        </div>
        <div className="flex border-b border-slate-200 bg-slate-50">
          <button type="button" onClick={() => setTab("login")} className={`flex-1 py-3.5 text-sm ${tab === "login" ? "font-semibold text-blue-700 border-b-2 border-blue-600 bg-white" : "text-slate-500"}`}>เข้าสู่ระบบเจ้าหน้าที่</button>
          <button type="button" onClick={() => setTab("register")} className={`flex-1 py-3.5 text-sm ${tab === "register" ? "font-semibold text-blue-700 border-b-2 border-blue-600 bg-white" : "text-slate-500"}`}>สร้างบัญชีใหม่</button>
        </div>
        {tab === "login" ? (
          <form onSubmit={handleLoginSubmit} className="p-6 space-y-4">
            <div><label className="block text-xs font-semibold text-slate-600 mb-1">อีเมลเจ้าหน้าที่</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" /></div>
            <div><label className="block text-xs font-semibold text-slate-600 mb-1">รหัสผ่าน</label><input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" /></div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> จดจำการเข้าสู่ระบบ (5 วัน)</label>
            <button type="submit" disabled={isLoading} className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2">{isLoading && <Loader2 className="w-4 h-4 animate-spin" />}<span>{isLoading ? "กำลังเชื่อมต่อ Google Sheets..." : "เข้าสู่ระบบ (Login)"}</span></button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="p-6 space-y-4">
            <div><label className="block text-xs font-semibold text-slate-600 mb-1">ชื่อ-นามสกุล เจ้าหน้าที่</label><input type="text" required value={regName} onChange={(e) => setRegName(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" /></div>
            <div><label className="block text-xs font-semibold text-slate-600 mb-1">อีเมล</label><input type="email" required value={regEmail} onChange={(e) => setRegEmail(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" /></div>
            <div><label className="block text-xs font-semibold text-slate-600 mb-1">รหัสผ่าน</label><input type="password" required minLength={4} value={regPassword} onChange={(e) => setRegPassword(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" /></div>
            <button type="submit" disabled={isLoading} className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2">{isLoading && <Loader2 className="w-4 h-4 animate-spin" />}<span>{isLoading ? "กำลังบันทึกลง Google Sheets..." : "สร้างบัญชีและเข้าสู่ระบบ"}</span></button>
          </form>
        )}
      </div>
    </div>
  );
}