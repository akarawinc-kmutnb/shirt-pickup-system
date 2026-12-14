import React from 'react';
import { LogOut, QrCode, BarChart3, Sliders, User, ShieldCheck } from 'lucide-react';

export default function StaffHeader({ staff, activeView, onSwitchView, onLogout, pickedCount, totalCount, closedGroupCount }) {
  const isAdmin = staff?.role === 'admin';

  return (
    <header className="sticky top-0 z-40 bg-slate-900 text-white shadow-md">
      <div className="max-w-5xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-inner ${isAdmin ? 'bg-purple-600' : 'bg-blue-600'}`}>
            {isAdmin ? <ShieldCheck className="w-5 h-5 text-white" /> : <User className="w-5 h-5 text-white" />}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <p className="text-xs sm:text-sm font-semibold truncate text-white">{staff.name}</p>
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase shrink-0 ${isAdmin ? 'bg-purple-500/30 text-purple-200 border border-purple-400/40' : 'bg-blue-500/30 text-blue-200 border border-blue-400/40'}`}>
                {isAdmin ? 'Admin' : 'Staff'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">{staff.email}</p>
          </div>
        </div>
        <button onClick={onLogout} className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white text-xs font-medium border border-slate-700 transition flex items-center gap-1.5 shrink-0">
          <LogOut className="w-4 h-4" />
          <span>ออกจากระบบ</span>
        </button>
      </div>
      <nav className="bg-slate-800/90 border-t border-slate-700/70">
        <div className="max-w-5xl mx-auto px-4 flex gap-1.5 sm:gap-2 py-1.5 overflow-x-auto">
          <button onClick={() => onSwitchView('scanner')} className={`flex-1 py-2.5 px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all shrink-0 ${activeView === 'scanner' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-300 hover:bg-slate-700/60'}`}>
            <QrCode className="w-4 h-4 shrink-0" />
            <span className="truncate">หน้าสแกนรับเสื้อ</span>
          </button>
          <button onClick={() => onSwitchView('dashboard')} className={`flex-1 py-2.5 px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all shrink-0 ${activeView === 'dashboard' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-300 hover:bg-slate-700/60'}`}>
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span className="truncate">สรุปยอด &amp; สต็อก</span>
            <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">{pickedCount}/{totalCount}</span>
          </button>
          {isAdmin && (
            <>
              <button onClick={() => onSwitchView('settings')} className={`flex-1 py-2.5 px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all shrink-0 ${activeView === 'settings' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-300 hover:bg-slate-700/60'}`}>
                <Sliders className="w-4 h-4 shrink-0" />
                <span className="truncate">ตั้งค่ากลุ่มแจก</span>
                {closedGroupCount > 0 && <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-purple-500/30 text-purple-200 border border-purple-400/40">ปิด {closedGroupCount}</span>}
              </button>
              <button onClick={() => onSwitchView('roles')} className={`flex-1 py-2.5 px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all shrink-0 ${activeView === 'roles' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-300 hover:bg-slate-700/60'}`}>
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span className="truncate">จัดการสิทธิ์ Admin</span>
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}