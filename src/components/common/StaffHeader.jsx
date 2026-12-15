import React from 'react';
import { LogOut, QrCode, BarChart3, Sliders, User, ShieldCheck, RefreshCw, ClipboardCheck } from 'lucide-react';
export default function StaffHeader({ staff, isAdmin, isSyncing, onSyncNow, activeView, onSwitchView, onLogout, pickedCount, totalCount, pendingApprovalCount, closedGroupCount }) {
  return (
    <header className="sticky top-0 z-40 bg-slate-900 text-white shadow-md">
      <div className="max-w-5xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${isAdmin ? 'bg-purple-600' : 'bg-blue-600'}`}><User className="w-5 h-5 text-white" /></div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <p className="text-xs sm:text-sm font-semibold truncate text-white">{staff.name}</p>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${isAdmin ? 'bg-purple-500/30 text-purple-200 border border-purple-400/40' : 'bg-blue-500/30 text-blue-200 border border-blue-400/40'}`}>{isAdmin ? 'Admin' : 'Staff'}</span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">{staff.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button type="button" onClick={onSyncNow} disabled={isSyncing} className="px-2.5 py-2 rounded-xl bg-emerald-700/80 hover:bg-emerald-600 text-white text-xs font-semibold border border-emerald-500/50 transition flex items-center gap-1.5">
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} /><span className="hidden sm:inline">ซิงก์ชีต</span>
          </button>
          <button onClick={onLogout} className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white text-xs font-medium border border-slate-700 transition flex items-center gap-1.5">
            <LogOut className="w-4 h-4" /><span>ออกจากระบบ</span>
          </button>
        </div>
      </div>
      <nav className="bg-slate-800/90 border-t border-slate-700/70">
        <div className="max-w-5xl mx-auto px-4 flex gap-1.5 py-1.5 overflow-x-auto">
          <button onClick={() => onSwitchView('scanner')} className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap ${activeView === 'scanner' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-700/60'}`}><QrCode className="w-4 h-4" /><span>หน้าสแกนรับเสื้อ</span></button>
          <button onClick={() => onSwitchView('dashboard')} className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap ${activeView === 'dashboard' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-700/60'}`}><BarChart3 className="w-4 h-4" /><span>สรุปยอด & สต็อก ({pickedCount}/{totalCount})</span></button>
          {isAdmin && (
            <>
              <button onClick={() => onSwitchView('approvals')} className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap ${activeView === 'approvals' ? 'bg-purple-600 text-white' : 'text-slate-300 hover:bg-slate-700/60'}`}>
                <ClipboardCheck className="w-4 h-4" />
                <span>อนุมัติเก็บตก</span>
                {pendingApprovalCount > 0 && <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-rose-500 text-white font-bold">{pendingApprovalCount}</span>}
              </button>
              <button onClick={() => onSwitchView('settings')} className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap ${activeView === 'settings' ? 'bg-purple-600 text-white' : 'text-slate-300 hover:bg-slate-700/60'}`}><Sliders className="w-4 h-4" /><span>ตั้งค่ากลุ่มแจก {closedGroupCount > 0 ? `(ปิด ${closedGroupCount})` : ''}</span></button>
              <button onClick={() => onSwitchView('roles')} className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap ${activeView === 'roles' ? 'bg-purple-600 text-white' : 'text-slate-300 hover:bg-slate-700/60'}`}><ShieldCheck className="w-4 h-4" /><span>จัดการสิทธิ์</span></button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}