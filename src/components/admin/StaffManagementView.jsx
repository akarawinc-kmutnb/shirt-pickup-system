import React, { useState } from 'react';
import { Pencil, UserPlus, X } from 'lucide-react';

export default function StaffManagementView({ staffUsers, onUpsertUser }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('staff');
  const [editingEmail, setEditingEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || (!editingEmail && !password.trim())) return;
    const existingUser = staffUsers.find((user) => user.email === editingEmail);
    const user = {
      id: existingUser?.id || `staff-${Date.now()}`,
      name: name.trim() || email.trim(),
      email: email.trim().toLowerCase(),
      role
    };
    if (password.trim()) user.password = password;
    onUpsertUser(user);
    setName('');
    setEmail('');
    setPassword('');
    setRole('staff');
    setEditingEmail('');
  };

  const handleEdit = (user) => {
    setEditingEmail(user.email);
    setName(user.name);
    setEmail(user.email);
    setPassword('');
    setRole(user.role || 'staff');
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          {editingEmail ? <Pencil className="w-4 h-4 text-blue-600" /> : <UserPlus className="w-4 h-4 text-blue-600" />}
          <span>{editingEmail ? 'แก้ไขข้อมูล/สิทธิ์เจ้าหน้าที่' : 'เพิ่มเจ้าหน้าที่'} (Admin Only)</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="ชื่อ-นามสกุล" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs" />
          <input type="email" required readOnly={Boolean(editingEmail)} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="อีเมล" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs read-only:bg-slate-100" />
          <input type="password" required={!editingEmail} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={editingEmail ? "เว้นว่างหากไม่เปลี่ยนรหัสผ่าน" : "รหัสผ่าน"} autoComplete="new-password" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs" />
          <select value={role} onChange={(e) => setRole(e.target.value)} className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white">
            <option value="staff">สิทธิ์: Staff (เจ้าหน้าที่ทั่วไป)</option>
            <option value="admin">สิทธิ์: Admin (ผู้ดูแลระบบสูงสุด)</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="submit" className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold">
            {editingEmail ? 'บันทึกการแก้ไข' : 'เพิ่มเจ้าหน้าที่'}
          </button>
          {editingEmail && (
            <button type="button" onClick={() => { setName(''); setEmail(''); setPassword(''); setRole('staff'); setEditingEmail(''); }} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1">
              <X className="w-4 h-4" />ยกเลิก
            </button>
          )}
        </div>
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
              <div className="flex items-center gap-2 shrink-0">
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${u.role === "admin" ? "bg-purple-100 text-purple-800" : "bg-blue-100 text-blue-800"}`}>{u.role}</span>
                <button type="button" onClick={() => handleEdit(u)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-[11px] font-bold flex items-center gap-1 hover:bg-slate-50">
                  <Pencil className="w-3 h-3" /><span>แก้ไข</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}