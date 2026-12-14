import React, { useState } from 'react';
import { Shirt, Zap, ShieldCheck } from 'lucide-react';
import { AuthService } from '../../services/authService';
import { SoundFX } from '../../services/soundFX';

export default function AuthGate({ onAuthenticated, onNotify }) {
  const [tab, setTab] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    try {
      const staff = AuthService.login(email, password, remember);
      SoundFX.playSuccessBeep();
      onNotify('ยินดีต้อนรับ ' + staff.name + ' (' + staff.role.toUpperCase() + ')', 'success');
      onAuthenticated(staff);
    } catch (err) {
      SoundFX.playErrorBuzz();
      onNotify(err.message, 'error');
    }
  };

  const handleQuickLogin = (targetEmail) => {
    try {
      const staff = AuthService.login(targetEmail, '123456', true);
      SoundFX.playSuccessBeep();
      onNotify('เข้าสู่ระบบสำเร็จ: ' + staff.name, 'success');
      onAuthenticated(staff);
    } catch (err) {
      onNotify(err.message, 'error');
    }
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    try {
      const staff = AuthService.register(regName, regEmail, regPassword);
      SoundFX.playSuccessBeep();
      onNotify('สร้างบัญชี Staff สำเร็จ: ' + staff.name, 'success');
      onAuthenticated(staff);
    } catch (err) {
      SoundFX.playErrorBuzz();
      onNotify(err.message, 'error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
        <div className="bg-blue-700 px-6 py-7 text-white text-center">
          <div className="w-14 h-14 bg-white/15 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-3 border border-white/20">
            <Shirt className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">ระบบสแกนรับเสื้อนักศึกษา</h1>
          <p className="text-blue-100 text-xs mt-1">University Shirt Pickup &amp; Check-in System</p>
        </div>
        <div className="flex border-b border-slate-200 bg-slate-50">
          <button type="button" onClick={() => setTab('login')} className={`flex-1 py-3.5 text-sm transition-all ${tab === 'login' ? 'font-semibold text-blue-700 border-b-2 border-blue-600 bg-white' : 'font-medium text-slate-500 hover:text-slate-700'}`}>เข้าสู่ระบบ</button>
          <button type="button" onClick={() => setTab('register')} className={`flex-1 py-3.5 text-sm transition-all ${tab === 'register' ? 'font-semibold text-blue-700 border-b-2 border-blue-600 bg-white' : 'font-medium text-slate-500 hover:text-slate-700'}`}>สมัครบัญชี Staff ใหม่</button>
        </div>
        {tab === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">อีเมลผู้ใช้งาน (Email)</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@university.ac.th หรือ staff@university.ac.th" className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">รหัสผ่าน (Password)</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••" className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300" />
                <span className="text-xs text-slate-600 font-medium">จดจำการเข้าสู่ระบบ</span>
              </label>
            </div>
            <button type="submit" className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-md transition-all text-sm">เข้าสู่ระบบ (Login)</button>
            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
              <div className="relative flex justify-center text-xs"><span className="px-3 bg-white text-slate-400">ทดสอบระบบแยกตามสิทธิ์</span></div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => handleQuickLogin('admin@university.ac.th')} className="py-2.5 px-3 bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 font-semibold rounded-xl transition-all text-xs flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-purple-600 shrink-0" />
                <span>เข้าแบบ Admin</span>
              </button>
              <button type="button" onClick={() => handleQuickLogin('staff@university.ac.th')} className="py-2.5 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 font-semibold rounded-xl transition-all text-xs flex items-center justify-center gap-1.5">
                <Zap className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>เข้าแบบ Staff</span>
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">ชื่อ-นามสกุล เจ้าหน้าที่</label>
              <input type="text" required value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="เช่น น.ส.ใจดี มีสุข" className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">อีเมล (Email)</label>
              <input type="email" required value={regEmail} onChange={(e) => setRegEmail(e.target.value)} placeholder="name@university.ac.th" className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">รหัสผ่าน</label>
              <input type="password" required minLength={4} value={regPassword} onChange={(e) => setRegPassword(e.target.value)} placeholder="ตั้งรหัสผ่าน" className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <p className="text-[11px] text-slate-500">* บัญชีที่สมัครใหม่จะได้รับสิทธิ์เป็น <strong>Staff</strong> โดยอัตโนมัติ</p>
            <button type="submit" className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-md transition-all text-sm">สมัครสมาชิกและเข้าใช้งาน</button>
          </form>
        )}
      </div>
    </div>
  );
}