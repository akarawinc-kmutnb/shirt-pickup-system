import React, { useState } from 'react';
import { ShieldCheck, User, UserPlus } from 'lucide-react';
import { SoundFX } from '../../services/soundFX';

export default function RoleManagementView({ admins, currentStaff, onSaveAdminRole, onNotify }) {
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newTel, setNewTel] = useState('');
  const [newRole, setNewRole] = useState('Staff');
  const [saving, setSaving] = useState(false);

  const handleToggleRole = async (user) => {
    const nextRole = user.role === "admin" ? "Staff" : "Admin";
    setSaving(true);
    try {
      await onSaveAdminRole({ email: user.email, name: user.name, role: nextRole, telephone: user.phone });
      SoundFX.playSuccessBeep();
    } catch (err) {
      SoundFX.playErrorBuzz();
      onNotify(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveAdminRole({ email: newEmail.trim().toLowerCase(), name: newName.trim(), role: newRole, telephone: newTel.trim() || "-" });
      setNewName(""); setNewEmail(""); setNewTel(""); setNewRole("Staff");
      SoundFX.playSuccessBeep();
    } catch (err) {
      SoundFX.playErrorBuzz();
      onNotify(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-5 space-y-5">
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-purple-600" />
          <h2 className="text-base sm:text-lg font-bold text-slate-900">จัดการสิทธิ์ผู้ใช้งานในชีต "Admin"</h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">เพิ่มรายชื่อหรือสลับสิทธิ์ Admin / Staff แล้วบันทึกลงแท็บ Admin ของ Google Sheets ทันที</p>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-3">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
          <UserPlus className="w-4 h-4 text-purple-600" />
          <span>เพิ่มรายชื่อลงชีต Admin</span>
        </h3>
        <form onSubmit={handleCreateAccount} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <input type="text" required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="ชื่อ-นามสกุล" className="sm:col-span-3 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm" />
          <input type="email" required value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="อีเมล" className="sm:col-span-3 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm" />
          <input type="text" value={newTel} onChange={(e) => setNewTel(e.target.value)} placeholder="เบอร์โทร" className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm" />
          <select value={newRole} onChange={(e) => setNewRole(e.target.value)} className="sm:col-span-2 px-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs sm:text-sm font-semibold">
            <option value="Staff">Staff</option>
            <option value="Admin">Admin</option>
            <option value="Super Admin">Super Admin</option>
          </select>
          <button type="submit" disabled={saving} className="sm:col-span-2 py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs sm:text-sm transition">
            {saving ? "บันทึก..." : "เพิ่มลงชีต"}
          </button>
        </form>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3.5 bg-slate-50 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-800">รายชื่อในชีต Admin ({admins.length} คน)</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {admins.map((u) => {
            const isUserAdmin = u.role === 'admin';
            return (
              <div key={u.email} className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isUserAdmin ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                    {isUserAdmin ? <ShieldCheck className="w-5 h-5" /> : <User className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-slate-900 truncate">{u.name}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${isUserAdmin ? 'bg-purple-600 text-white' : 'bg-blue-100 text-blue-800'}`}>
                        {u.rawRole}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{u.email} • โทร {u.phone}</p>
                  </div>
                </div>
                {u.email !== currentStaff.email && (
                  <button type="button" disabled={saving} onClick={() => handleToggleRole(u)} className="px-3.5 py-2 rounded-xl text-xs font-semibold transition shrink-0 border bg-white hover:bg-slate-100 text-slate-700 border-slate-300">
                    {isUserAdmin ? "เปลี่ยนเป็น Staff" : "เปลี่ยนเป็น Admin"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}