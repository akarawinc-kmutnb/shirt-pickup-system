import React, { useState, useMemo } from 'react';
import { UserPlus } from 'lucide-react';
export default function RoleManagementView({ staffUsers, currentStaff, onUpsertUser }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('staff');
  const mergedUsers = useMemo(() => {
    const list = Array.isArray(staffUsers) ? [...staffUsers] : [];
    if (currentStaff?.email && !list.some((u) => String(u.email).toLowerCase() === String(currentStaff.email).toLowerCase())) {
      list.unshift({ id: currentStaff.id || 'current', name: currentStaff.name, email: currentStaff.email, role: currentStaff.role || 'admin' });
    }
    return list;
  }, [staffUsers, currentStaff]);
  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) return;
    onUpsertUser({ id: `staff-${Date.now()}`, name: name.trim(), email: email.trim().toLowerCase(), password: password.trim(), role });
    setName(''); setEmail(''); setPassword('');
  };
  return (
    <div className="space-y-4">
      <form onSubmit={handleAdd} autoComplete="off" className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 space-y-3">
        <h3 className="text-sm sm:text-base font-bold flex items-center gap-2 text-slate-900"><UserPlus className="w-5 h-5 text-blue-600" /><span>เพิ่มบัญชีเจ้าหน้าที่ลง Google Sheets</span></h3>
        <div className="grid sm:grid-cols-2 gap-3">
          <input type="text" name="new_staff_fullname" autoComplete="off" required value={name} onChange={(e) => setName(e.target.value)} placeholder="ชื่อ-นามสกุล เจ้าหน้าที่" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm" />
          <input type="email" name="new_staff_email_addr" autoComplete="off" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="อีเมลสำหรับเข้าสู่ระบบ" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm" />
          <input type="password" name="new_staff_pass_code" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="ตั้งรหัสผ่าน (อย่างน้อย 4 ตัว)" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm" />
          <select value={role} onChange={(e) => setRole(e.target.value)} className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white">
            <option value="staff">สิทธิ์: Staff (สแกนจ่ายเสื้ออย่างเดียว)</option>
            <option value="admin">สิทธิ์: Admin (อนุมัติเก็บตก / ตั้งค่า / จัดการสิทธิ์)</option>
          </select>
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm">เพิ่มบัญชีลง Google Sheets</button>
      </form>
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm sm:text-base font-bold text-slate-900">รายชื่อเจ้าหน้าที่และสิทธิ์ในระบบ ({mergedUsers.length} บัญชี)</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {mergedUsers.map((u) => (
            <div key={u.email} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold text-slate-900 text-sm">{u.name}</p>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${u.role === 'admin' ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-slate-100 text-slate-600'}`}>{u.role || 'staff'}</span>
                </div>
                <p className="text-slate-500 mt-0.5">{u.email}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button type="button" onClick={() => onUpsertUser({ ...u, role: 'staff' })} className={`px-3.5 py-2 rounded-xl font-bold border transition ${u.role !== 'admin' ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'}`}>Staff</button>
                <button type="button" onClick={() => onUpsertUser({ ...u, role: 'admin' })} className={`px-3.5 py-2 rounded-xl font-bold border transition ${u.role === 'admin' ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'}`}>Admin</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}