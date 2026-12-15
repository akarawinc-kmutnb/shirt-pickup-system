import React, { useState } from 'react';
import { UserPlus } from 'lucide-react';
export default function RoleManagementView({ staffUsers, currentStaff, onUpsertUser }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('123456');
  const [role, setRole] = useState('staff');
  const handleCreate = (e) => {
    e.preventDefault(); if (!email.trim()) return;
    onUpsertUser({ id: `staff-${Date.now()}`, name: name.trim() || email.trim(), email: email.trim().toLowerCase(), password: password || '123456', role });
    setName(''); setEmail('');
  };
  return (
    <div className="space-y-4">
      <form onSubmit={handleCreate} className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 space-y-3">
        <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2"><UserPlus className="w-4 h-4 text-blue-600" /><span>เพิ่มบัญชี / กำหนดสิทธิ์เจ้าหน้าที่ (ซิงก์แท็บ staff_users)</span></h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="ชื่อ-นามสกุล เจ้าหน้าที่" className="px-3 py-2.5 rounded-xl border border-slate-300 text-xs" />
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="อีเมล (เช่น staff@university.ac.th)" className="px-3 py-2.5 rounded-xl border border-slate-300 text-xs" />
          <input type="text" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="รหัสผ่าน" className="px-3 py-2.5 rounded-xl border border-slate-300 text-xs" />
          <select value={role} onChange={(e) => setRole(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 text-xs bg-white">
            <option value="staff">Staff (สแกนจ่ายเสื้อ & ลงเก็บตก)</option>
            <option value="admin">Admin (อนุมัติเก็บตก + ตั้งค่ากลุ่ม + จัดการสิทธิ์)</option>
          </select>
        </div>
        <button type="submit" className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl">บันทึกบัญชีเจ้าหน้าที่</button>
      </form>
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100"><h3 className="text-sm font-bold text-slate-900">รายชื่อเจ้าหน้าที่ในระบบ ({staffUsers.length} บัญชี)</h3></div>
        <div className="divide-y divide-slate-100">
          {staffUsers.map((u) => (
            <div key={u.email} className="p-4 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">{u.name} {u.email === currentStaff?.email ? '(คุณ)' : ''}</p>
                <p className="text-[11px] text-slate-500 truncate">{u.email}</p>
              </div>
              <select value={u.role || 'staff'} onChange={(e) => onUpsertUser({ ...u, role: e.target.value })} className={`px-3 py-1.5 rounded-xl text-xs font-bold border shrink-0 ${u.role === 'admin' ? 'bg-amber-50 border-amber-300 text-amber-800' : 'bg-slate-50 border-slate-300 text-slate-700'}`}>
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}