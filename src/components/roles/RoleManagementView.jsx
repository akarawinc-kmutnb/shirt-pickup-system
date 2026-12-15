import React, { useState } from 'react';
export default function RoleManagementView({ users, currentStaff, onAddUser, onChangeRole }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('123456');
  const [role, setRole] = useState('staff');
  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-5 space-y-5">
      <form onSubmit={(e) => { e.preventDefault(); onAddUser({ name, email, password, role }); setName(""); setEmail(""); }} className="bg-white rounded-3xl border p-5 space-y-3">
        <h2 className="text-base font-bold">เพิ่มเจ้าหน้าที่ / ผู้ดูแลระบบ (บันทึกลงแท็บ staff_users)</h2>
        <div className="grid sm:grid-cols-4 gap-2">
          <input required placeholder="ชื่อ-นามสกุล" value={name} onChange={(e) => setName(e.target.value)} className="px-3 py-2 border rounded-xl text-xs" />
          <input required type="email" placeholder="อีเมล" value={email} onChange={(e) => setEmail(e.target.value)} className="px-3 py-2 border rounded-xl text-xs" />
          <input required placeholder="รหัสผ่าน" value={password} onChange={(e) => setPassword(e.target.value)} className="px-3 py-2 border rounded-xl text-xs" />
          <select value={role} onChange={(e) => setRole(e.target.value)} className="px-3 py-2 border rounded-xl text-xs font-bold"><option value="staff">Staff</option><option value="admin">Admin</option></select>
        </div>
        <button type="submit" className="px-4 py-2.5 bg-purple-600 text-white rounded-xl text-xs font-bold">เพิ่มบัญชีเจ้าหน้าที่</button>
      </form>
      <div className="bg-white rounded-3xl border divide-y">
        {users.map((u) => (
          <div key={u.id} className="p-4 flex items-center justify-between">
            <div><p className="text-sm font-bold">{u.name}</p><p className="text-xs text-slate-500">{u.email}</p></div>
            <select disabled={u.email === currentStaff?.email} value={u.role} onChange={(e) => onChangeRole(u.id, e.target.value)} className="px-3 py-1.5 border rounded-xl text-xs font-bold"><option value="staff">Staff</option><option value="admin">Admin</option></select>
          </div>
        ))}
      </div>
    </main>
  );
}