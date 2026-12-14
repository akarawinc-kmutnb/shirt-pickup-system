import React, { useState } from 'react';
import { ShieldCheck, User, UserPlus } from 'lucide-react';
import { AuthService } from '../../services/authService';
import { SoundFX } from '../../services/soundFX';

export default function RoleManagementView({ currentStaff, onCurrentStaffUpdated, onNotify }) {
  const [users, setUsers] = useState(() => AuthService.getUsers());
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('staff');

  const handleToggleRole = (user) => {
    const nextRole = user.role === 'admin' ? 'staff' : 'admin';
    try {
      const updatedList = AuthService.updateUserRole(user.id, nextRole);
      setUsers(updatedList);
      if (user.id === currentStaff.id) {
        onCurrentStaffUpdated({ ...currentStaff, role: nextRole });
      }
      SoundFX.playSuccessBeep();
      onNotify('เปลี่ยนสิทธิ์ของ ' + user.name + ' เป็น ' + nextRole.toUpperCase() + ' เรียบร้อยแล้ว', 'success');
    } catch (err) {
      SoundFX.playErrorBuzz();
      onNotify(err.message, 'error');
    }
  };

  const handleCreateAccount = (e) => {
    e.preventDefault();
    try {
      const normalized = newEmail.trim().toLowerCase();
      if (users.some((u) => u.email.toLowerCase() === normalized)) {
        throw new Error('อีเมลนี้มีอยู่ในระบบแล้ว');
      }
      const created = {
        id: 'user-' + Date.now(),
        name: newName.trim(),
        email: normalized,
        password: newPassword,
        role: newRole
      };
      const updated = [...users, created];
      localStorage.setItem('shirt_sys_react_staff_users_v2', JSON.stringify(updated));
      setUsers(updated);
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setNewRole('staff');
      SoundFX.playSuccessBeep();
      onNotify('เพิ่มบัญชี ' + created.name + ' (' + created.role.toUpperCase() + ') สำเร็จ', 'success');
    } catch (err) {
      SoundFX.playErrorBuzz();
      onNotify(err.message, 'error');
    }
  };

  const adminCount = users.filter((u) => u.role === 'admin').length;
  const staffCount = users.filter((u) => u.role !== 'admin').length;

  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-5 space-y-5">
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-purple-600" />
            <h2 className="text-base sm:text-lg font-bold text-slate-900">จัดการสิทธิ์ผู้ใช้งาน (Admin &amp; Staff Roles)</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            กำหนดสิทธิ์การเข้าถึงเมนูตั้งค่ากลุ่มแจกและจัดการระบบ (เฉพาะ <strong>Admin</strong> เท่านั้นที่เข้าหน้านี้ได้)
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold shrink-0">
          <span className="px-3 py-1.5 rounded-xl bg-purple-100 text-purple-900 border border-purple-200">Admin: {adminCount} คน</span>
          <span className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-800 border border-blue-200">Staff: {staffCount} คน</span>
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-3">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
          <UserPlus className="w-4 h-4 text-purple-600" />
          <span>เพิ่มบัญชีเจ้าหน้าที่ / ผู้ดูแลระบบใหม่</span>
        </h3>
        <form onSubmit={handleCreateAccount} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <input type="text" required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="ชื่อ-นามสกุล" className="sm:col-span-3 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm" />
          <input type="email" required value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="อีเมล" className="sm:col-span-3 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm" />
          <input type="password" required minLength={4} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="รหัสผ่าน (4+ ตัว)" className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm" />
          <select value={newRole} onChange={(e) => setNewRole(e.target.value)} className="sm:col-span-2 px-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs sm:text-sm font-semibold">
            <option value="staff">สิทธิ์: Staff</option>
            <option value="admin">สิทธิ์: Admin</option>
          </select>
          <button type="submit" className="sm:col-span-2 py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs sm:text-sm transition">
            เพิ่มบัญชี
          </button>
        </form>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3.5 bg-slate-50 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-800">รายชื่อผู้ใช้งานในระบบทั้งหมด ({users.length} บัญชี)</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {users.map((u) => {
            const isUserAdmin = u.role === 'admin';
            const isSelf = u.id === currentStaff.id;
            return (
              <div key={u.id} className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isUserAdmin ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                    {isUserAdmin ? <ShieldCheck className="w-5 h-5" /> : <User className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-slate-900 truncate">{u.name}</span>
                      {isSelf && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">บัญชีของคุณ</span>}
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${isUserAdmin ? 'bg-purple-600 text-white' : 'bg-blue-100 text-blue-800'}`}>
                        {isUserAdmin ? 'Admin (ผู้ดูแลระบบ)' : 'Staff (เจ้าหน้าที่หน้างาน)'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{u.email}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleRole(u)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition shrink-0 border ${
                    isUserAdmin
                      ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                      : 'bg-purple-600 hover:bg-purple-700 text-white border-purple-600 shadow-xs'
                  }`}
                >
                  {isUserAdmin ? 'ลดสิทธิ์เป็น Staff' : 'แต่งตั้งเป็น Admin'}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}