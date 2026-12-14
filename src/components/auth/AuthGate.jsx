import React, { useState } from 'react';
import { Shirt, ShieldCheck, RefreshCw } from 'lucide-react';
import { SoundFX } from '../../services/soundFX';

export default function AuthGate({ admins, isLoadingSheet, onReloadSheet, onAuthenticated, onNotify }) {
  const [email, setEmail] = useState('');
  const [guestName, setGuestName] = useState('');
  const [mode, setMode] = useState('registered');

  const handleEmailLogin = (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const matched = admins.find((a) => a.email.toLowerCase() === cleanEmail);
    if (!matched) {
      SoundFX.playErrorBuzz();
      onNotify("ไม่พบอีเมลนี้ในแท็บ Admin ของ Google Sheets (สามารถสลับไปโหมดเข้าใช้งานด่วนด้านล่าง)", "error");
      return;
    }
    SoundFX.playSuccessBeep();
    onNotify("เข้าสู่ระบบสำเร็จ: " + matched.name + " (" + matched.rawRole + ")", "success");
    onAuthenticated(matched);
  };

  const handleQuickStaffLogin = (e) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    const staffObj = {
      id: "staff-" + Date.now(),
      name: guestName.trim(),
      email: "staff@onsite.local",
      rawRole: "Staff (หน้างาน)",
      role: "staff"
    };
    SoundFX.playSuccessBeep();
    onNotify("เข้าปฏิบัติงานในชื่อ: " + staffObj.name, "success");
    onAuthenticated(staffObj);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
        <div className="bg-emerald-700 px-6 py-7 text-white text-center">
          <div className="w-14 h-14 bg-white/15 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-3 border border-white/20">
            <Shirt className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">ระบบสแกนรับเสื้อนักศึกษา</h1>
          <p className="text-emerald-100 text-xs mt-1">เชื่อมต่อ Google Sheets จริงเรียบร้อยแล้ว</p>
        </div>

        <div className="flex border-b border-slate-200 bg-slate-50">
          <button type="button" onClick={() => setMode('registered')} className={`flex-1 py-3.5 text-xs sm:text-sm transition-all ${mode === 'registered' ? 'font-semibold text-emerald-700 border-b-2 border-emerald-600 bg-white' : 'font-medium text-slate-500'}`}>
            เข้าสู่ระบบด้วยอีเมล (ชีต Admin)
          </button>
          <button type="button" onClick={() => setMode('quick')} className={`flex-1 py-3.5 text-xs sm:text-sm transition-all ${mode === 'quick' ? 'font-semibold text-emerald-700 border-b-2 border-emerald-600 bg-white' : 'font-medium text-slate-500'}`}>
            เข้าปฏิบัติงานด่วน (Staff)
          </button>
        </div>

        {isLoadingSheet ? (
          <div className="p-10 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin mx-auto" />
            <p className="text-sm font-semibold text-slate-700">กำลังโหลดข้อมูลจาก Google Sheets...</p>
            <p className="text-xs text-slate-400">กำลังอ่านรายชื่อนักศึกษาและสิทธิ์จากชีตของคุณ</p>
          </div>
        ) : mode === "registered" ? (
          <form onSubmit={handleEmailLogin} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">อีเมลที่มีรายชื่อในแท็บ "Admin"</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="กรอกอีเมลของคุณในชีต Admin..." className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <button type="submit" className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-md transition-all text-sm">
              เข้าสู่ระบบ (ตรวจสอบสิทธิ์อัตโนมัติ)
            </button>
            {admins.length > 0 && (
              <div className="pt-2 border-t border-slate-100 space-y-1.5">
                <p className="text-[11px] font-semibold text-slate-400">คลิกเลือกบัญชีจากชีต Admin ของคุณ ({admins.length} คน):</p>
                <div className="max-h-36 overflow-y-auto space-y-1.5">
                  {admins.map((adm) => (
                    <button key={adm.id} type="button" onClick={() => { SoundFX.playSuccessBeep(); onAuthenticated(adm); }} className="w-full text-left px-3 py-2 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 flex items-center justify-between gap-2 transition">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate">{adm.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">{adm.email}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${adm.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                        {adm.rawRole}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </form>
        ) : (
          <form onSubmit={handleQuickStaffLogin} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">ชื่อเจ้าหน้าที่ / ชื่อจุดสแกน (แสดงในคอลัมน์ Device)</label>
              <input type="text" required value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder="เช่น จุดที่ 1 - น.ส.ใจดี" className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <button type="submit" className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-md transition-all text-sm">
              เริ่มสแกนจ่ายเสื้อทันที (Staff)
            </button>
          </form>
        )}
      </div>
    </div>
  );
}