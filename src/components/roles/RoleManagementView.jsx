import React, { useState } from 'react';
import { UserPlus, Shield, UserCheck } from 'lucide-react';
export default function RoleManagementView({ staffUsers, currentStaff, onAddStaffUser, onUpdateRole }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('staff');
  const displayUsers = staffUsers && staffUsers.length > 0 ? staffUsers : (currentStaff ? [currentStaff] : []);
  const handleAdd = (e) => {
    e.preventDefault();
    onAddStaffUser({ id: "staff-" + Date.now(), name: name.trim(), email: email.trim().toLowerCase(), password, role });
    setName(""); setEmail(""); setPassword(""); setRole("staff");
  };
  return (
    <section className="space-y-4">
      <form onSubmit={handleAdd} autoComplete="off" className="bg-white rounded-3xl border border-slate-200 p-5 space-y-4 shadow-sm">
        <div className="flex items-center gap-2"><div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><UserPlus className="w-4 h-4" /></div><div><h3 className="text-sm sm:text-base font-bold text-slate-900">เพิ่มบัญชีเจ้าหน้าที่ลง Google Sheets</h3><p className="text-[11px] text-slate-500">สร้างบัญชีผู้ใช้งานใหม่และกำหนดสิทธิ์การเข้าถึงระบบ</p></div></div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><label className="block text-[11px] font-semibold text-slate-600 mb-1">ชื่อ-นามสกุล เจ้าหน้าที่</label><input type="text" required autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} placeholder="เช่น น.ส.ใจดี มีสุข" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
          <div><label className="block text-[11px] font-semibold text-slate-600 mb-1">อีเมลเข้าสู่ระบบ</label><input type="email" required autoComplete="new-email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@eng.kmutnb.ac.th" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
          <div><label className="block text-[11px] font-semibold text-slate-600 mb-1">รหัสผ่าน</label><input type="password" required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="ตั้งรหัสผ่านอย่างน้อย 4 ตัวอักษร" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
          <div><label className="block text-[11px] font-semibold text-slate-600 mb-1">ระดับสิทธิ์ (Role)</label><select value={role} onChange={(e) => setRole(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"><option value="staff">Staff (สแกนจ่ายเสื้ออย่างเดียว)</option><option value="admin">Admin (เข้าถึงทุกหน้าและอนุมัติได้)</option></select></div>
        </div>
        <button type="submit" className="py-2.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-sm transition">บันทึกบัญชีลง Google Sheets</button>
      </form>
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between"><div className="flex items-center gap-2"><Shield className="w-4 h-4 text-slate-700" /><h3 className="text-sm sm:text-base font-bold text-slate-900">รายชื่อเจ้าหน้าที่และสิทธิ์การใช้งาน ({displayUsers.length} คน)</h3></div></div>
        {displayUsers.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">ไม่พบรายชื่อเจ้าหน้าที่ (กรุณากดปุ่ม "ซิงก์ชีต" มุมขวาบน)</div>
        ) : (
          <div className="divide-y divide-slate-100">{displayUsers.map((u) => { const isMe = u.email === currentStaff?.email; const isUserAdmin = u.role === "admin"; return (
            <div key={u.id || u.email} className="p-4 px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 font-bold text-sm ${isUserAdmin ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-blue-800"}`}><UserCheck className="w-5 h-5" /></div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap"><p className="text-sm font-bold text-slate-900">{u.name}</p>{isMe && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">คุณ (กำลังใช้งาน)</span>}</div>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl self-start sm:self-center">
                <button type="button" onClick={() => onUpdateRole(u, "staff")} className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${!isUserAdmin ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"}`}>Staff</button>
                <button type="button" onClick={() => onUpdateRole(u, "admin")} className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${isUserAdmin ? "bg-amber-500 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"}`}>Admin</button>
              </div>
            </div>
          ); })}</div>
        )}
      </div>
    </section>
  );
}