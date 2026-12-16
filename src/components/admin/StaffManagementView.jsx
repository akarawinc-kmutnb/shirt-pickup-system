import React, { useState } from 'react';
import { UserPlus } from 'lucide-react';

export default function StaffManagementView({ staffUsers, onUpsertUser }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('staff');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    onUpsertUser({ id: `staff-${Date.now()}`, name: name.trim() || email.trim(), email: email.trim().toLowerCase(), password, role });
    setName(''); setEmail(''); setPassword('');
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2"><UserPlus className="w-4 h-4 text-blue-600" /><span>เพิ่ม / แก้ไขสิทธิ์เจ้าหน้าที่ (Admin Only)</span></h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="ชื่อ-นามสกุล" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs" />
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="อีเมล" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs" />
          <input type="text" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="รหัสผ่าน" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs" />
          <select value={role} onChange={(e) => setRole(e.target.value)} className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white">
            <option value="staff">สิทธิ์: Staff (เจ้าหน้าที่ทั่วไป)</option>
            <option value="admin">สิทธิ์: Admin (ผู้ดูแลระบบสูงสุด)</option>
          </select>
        </div>
        <button type="submit" className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold">บันทึกข้อมูลเจ้าหน้าที่</button>
      </form>

      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-2">
        <h3 className="text-sm font-bold text-slate-900">รายชื่อเจ้าหน้าที่ทั้งหมด ({staffUsers.length} คน)</h3>
        <div className="divide-y divide-slate-100">
          {staffUsers.map((u) => (
            <div key={u.email} className="py-2.5 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-slate-900">{u.name}</p>
                <p className="text-[11px] text-slate-500">{u.email}</p>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${u.role === "admin" ? "bg-purple-100 text-purple-800" : "bg-blue-100 text-blue-800"}`}>{u.role}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}