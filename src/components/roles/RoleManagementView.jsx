import React, { useState } from 'react';
import { UserPlus } from 'lucide-react';
export default function RoleManagementView({ staffUsers, currentStaff, onUpsertStaff }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('staff');
  const displayUsers = staffUsers && staffUsers.length > 0 ? staffUsers : (currentStaff ? [currentStaff] : []);
  const handleCreate = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) return;
    onUpsertStaff({ id: `staff-${Date.now()}`, name: name.trim(), email: email.trim().toLowerCase(), password: password.trim(), role });
    setName(''); setEmail(''); setPassword(''); setRole('staff');
  };
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 space-y-4 shadow-sm">
        <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2"><UserPlus className="w-5 h-5 text-blue-600" /><span>เพิ่มบัญชีเจ้าหน้าที่ลง Google Sheets</span></h3>
        <form onSubmit={handleCreate} autoComplete="off" className="grid sm:grid-cols-2 gap-3">
          <input type="text" required autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} placeholder="ชื่อ-นามสกุล" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm" />
          <input type="email" required autoComplete="new-email" name="new_staff_email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="อีเมลสำหรับเข้าสู่ระบบ" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm" />
          <input type="password" required autoComplete="new-password" name="new_staff_password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="รหัสผ่าน" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm" />
          <select value={role} onChange={(e) => setRole(e.target.value)} className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white">
            <option value="staff">Staff (สแกนจ่ายเสื้ออย่างเดียว)</option>
            <option value="admin">Admin (จัดการทุกอย่าง + อนุมัติเก็บตก)</option>
          </select>
          <button type="submit" className="sm:col-span-2 py-3 px-5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs sm:text-sm shadow-sm">เพิ่มบัญชีลง Google Sheets</button>
        </form>
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 space-y-3 shadow-sm">
        <div className="flex items-center justify-between gap-2"><h3 className="text-sm sm:text-base font-bold text-slate-900">รายชื่อเจ้าหน้าที่ ({displayUsers.length} คน)</h3><span className="text-[11px] text-slate-500">ซิงก์จากแท็บ staff_users</span></div>
        <div className="divide-y divide-slate-100">
          {displayUsers.map((u) => (
            <div key={u.email} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap"><p className="text-sm font-bold text-slate-900">{u.name}</p><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${u.role === 'admin' ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-slate-100 text-slate-700'}`}>{u.role || 'staff'}</span></div>
                <p className="text-xs text-slate-500 truncate mt-0.5">{u.email}</p>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <button type="button" onClick={() => onUpsertStaff({ ...u, role: 'staff' })} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${u.role !== 'admin' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600'}`}>Staff</button>
                <button type="button" onClick={() => onUpsertStaff({ ...u, role: 'admin' })} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${u.role === 'admin' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600'}`}>Admin</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}