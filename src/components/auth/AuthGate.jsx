import React, { useState } from 'react';
import { Shirt, Zap } from 'lucide-react';
import { AuthService } from '../../services/authService';
import { GoogleSheetsService } from '../../services/googleSheetsService';
import { SoundFX } from '../../services/soundFX';
export default function AuthGate({ onAuthenticated, onNotify }) {
  const [tab, setTab] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [gasUrl, setGasUrl] = useState(() => GoogleSheetsService.getUrl());
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const handleLogin = (e) => {
    e.preventDefault();
    try { const s = AuthService.login(email, password, remember); SoundFX.playSuccessBeep(); onNotify("ยินดีต้อนรับ " + s.name, "success"); onAuthenticated(s); }
    catch (err) { SoundFX.playErrorBuzz(); onNotify(err.message, "error"); }
  };
  const handleRegister = (e) => {
    e.preventDefault();
    try { const s = AuthService.register(regName, regEmail, regPassword); SoundFX.playSuccessBeep(); onNotify("สร้างบัญชีสำเร็จ: " + s.name, "success"); onAuthenticated(s); }
    catch (err) { SoundFX.playErrorBuzz(); onNotify(err.message, "error"); }
  };
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
        <div className="bg-blue-700 px-6 py-7 text-white text-center">
          <div className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-3"><Shirt className="w-8 h-8 text-white" /></div>
          <h1 className="text-xl font-bold">ระบบสแกนรับเสื้อนักศึกษา</h1>
          <p className="text-blue-100 text-xs mt-1">เชื่อมต่อฐานข้อมูล Google Sheets เรียบร้อย</p>
        </div>
        <div className="flex border-b border-slate-200 bg-slate-50">
          <button type="button" onClick={() => setTab('login')} className={`flex-1 py-3.5 text-sm ${tab === 'login' ? 'font-semibold text-blue-700 border-b-2 border-blue-600 bg-white' : 'text-slate-500'}`}>เข้าสู่ระบบเจ้าหน้าที่</button>
          <button type="button" onClick={() => setTab('register')} className={`flex-1 py-3.5 text-sm ${tab === 'register' ? 'font-semibold text-blue-700 border-b-2 border-blue-600 bg-white' : 'text-slate-500'}`}>สร้างบัญชีใหม่</button>
        </div>
        {tab === 'login' ? (
          <form onSubmit={handleLogin} className="p-6 space-y-4">
            <div><label className="block text-xs font-semibold text-slate-600 mb-1">อีเมล (Email)</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="akarawin.c@eng.kmutnb.ac.th" className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" /></div>
            <div><label className="block text-xs font-semibold text-slate-600 mb-1">รหัสผ่าน (Password)</label><input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••" className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" /></div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 space-y-1">
              <label className="text-[11px] font-bold text-emerald-900 block">Google Apps Script Web App URL</label>
              <input type="url" value={gasUrl} onChange={(e) => { setGasUrl(e.target.value); GoogleSheetsService.setUrl(e.target.value); }} className="w-full px-3 py-1.5 rounded-lg border border-emerald-300 text-xs bg-white" />
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> จดจำการเข้าสู่ระบบ</label>
            <button type="submit" className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm">เข้าสู่ระบบ (Login)</button>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => { const s = AuthService.login('admin@university.ac.th', '123456', true); onAuthenticated(s); }} className="py-2.5 px-3 bg-purple-50 text-purple-800 border border-purple-200 font-semibold rounded-xl text-xs flex items-center justify-center gap-1"><Zap className="w-3.5 h-3.5" /> ทดสอบ Admin</button>
              <button type="button" onClick={() => { const s = AuthService.login('staff@university.ac.th', '123456', true); onAuthenticated(s); }} className="py-2.5 px-3 bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold rounded-xl text-xs flex items-center justify-center gap-1"><Zap className="w-3.5 h-3.5" /> ทดสอบ Staff</button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="p-6 space-y-4">
            <div><label className="block text-xs font-semibold text-slate-600 mb-1">ชื่อ-นามสกุล</label><input type="text" required value={regName} onChange={(e) => setRegName(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" /></div>
            <div><label className="block text-xs font-semibold text-slate-600 mb-1">อีเมล</label><input type="email" required value={regEmail} onChange={(e) => setRegEmail(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" /></div>
            <div><label className="block text-xs font-semibold text-slate-600 mb-1">รหัสผ่าน</label><input type="password" required minLength={4} value={regPassword} onChange={(e) => setRegPassword(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" /></div>
            <button type="submit" className="w-full py-3.5 bg-blue-600 text-white font-semibold rounded-xl text-sm">สร้างบัญชีและเข้าสู่ระบบ</button>
          </form>
        )}
      </div>
    </div>
  );
}