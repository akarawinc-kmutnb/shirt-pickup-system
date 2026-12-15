import React, { useState } from 'react';
import { UserPlus } from 'lucide-react';
export default function RoleManagementView({ staffUsers, currentStaff, onAddStaffUser, onUpdateRole }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('staff');
  const handleAdd = (e) => {
    e.preventDefault();
    onAddStaffUser({ id: "staff-" + Date.now(), name: name.trim(), email: email.trim().toLowerCase(), password, role });
    setName(""); setEmail(""); setPassword(""); setRole("staff");
  };
  return (
    <section className="space-y-4">
      <form onSubmit={handleAdd} className="bg-white rounded-3xl border p-5 space-y-3">
        <h3 className="text-base font-bold flex items-center gap-2"><UserPlus className="w-5 h-5 text-blue-600" /><span>เพิ่มบัญชีเจ้าหน้าที่ลง Google Sheets</span></h3>
        <div className="grid sm:grid-cols-2 gap-2.5">
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="ชื่อ-นามสกุล" className="px-3.5 py-2.5 rounded-xl border text-sm" />
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="อีเมล" className="px-3.5 py-2.5 rounded-xl border text-sm" />
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="รหัสผ่าน" className="px-3.5 py-2.5 rounded-xl border text-sm" />
          <select value={role} onChange={(e) => setRole(e.target.value)} className="px-3.5 py-2.5 rounded-xl border text-sm bg-white"><option value="staff">Staff (สแกนจ่ายเสื้ออย่างเดียว)</option><option value="admin">Admin (เข้าถึงทุกหน้า)</option></select>
        </div>
        <button type="submit" className="py-2.5 px-4 rounded-xl bg-blue-600 text-white text-xs font-bold">เพิ่มบัญชีลง Google Sheets</button>
      </form>
      <div className="bg-white rounded-3xl border p-5 space-y-3"><h3 className="text-base font-bold">จัดการสิทธิ์เจ้าหน้าที่ (Admin / Staff)</h3><div className="divide-y">{staffUsers.map((u) => <div key={u.id} className="py-3 flex justify-between items-center"><div><p className="text-sm font-bold">{u.name} {u.email === currentStaff.email ? "(คุณ)" : ""}</p><p className="text-xs text-slate-500">{u.email}</p></div><div className="flex gap-1.5"><button onClick={() => onUpdateRole(u, "staff")} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${u.role !== "admin" ? "bg-blue-600 text-white" : "bg-slate-100"}`}>Staff</button><button onClick={() => onUpdateRole(u, "admin")} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${u.role === "admin" ? "bg-amber-500 text-white" : "bg-slate-100"}`}>Admin</button></div></div>)}</div></div>
    </section>
  );
}