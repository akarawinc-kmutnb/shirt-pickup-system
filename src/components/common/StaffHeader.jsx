import React from 'react';
import { LogOut, QrCode, BarChart3, Sliders, User, RefreshCw, ShieldCheck, ClipboardCheck } from 'lucide-react';
export default function StaffHeader({ staff, activeView, onSwitchView, onLogout, onSync, isSyncing, isSheetsConnected, pickedCount, totalCount, pendingApprovalCount }) {
  const isAdmin = staff?.role === 'admin';
  return (
    <header className="sticky top-0 z-40 bg-slate-900 text-white shadow-md">
      <div className="max-w-5xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shrink-0"><User className="w-5 h-5 text-white" /></div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <p className="text-xs sm:text-sm font-semibold truncate text-white">{staff.name}</p>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold border ${isAdmin ? "bg-amber-500/20 text-amber-300 border-amber-400/40" : "bg-slate-700 text-slate-300 border-slate-600"}`}>{isAdmin ? "ADMIN" : "STAFF"}</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium border ${isSheetsConnected ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" : "bg-amber-500/20 text-amber-300 border-amber-500/40"}`}>{isSheetsConnected ? "Google Sheets" : "Local"}</span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">{staff.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button onClick={onSync} disabled={isSyncing} className="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-blue-600 text-slate-200 hover:text-white text-xs font-medium border border-slate-700 flex items-center gap-1.5">
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">{isSyncing ? "กำลังซิงก์..." : "ซิงก์ชีต"}</span>
          </button>
          <button onClick={onLogout} className="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white text-xs font-medium border border-slate-700 flex items-center gap-1.5">
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">ออก</span>
          </button>
        </div>
      </div>
      <nav className="bg-slate-800/90 border-t border-slate-700/70">
        <div className="max-w-5xl mx-auto px-4 flex gap-1.5 py-1.5 overflow-x-auto">
          <button onClick={() => onSwitchView("scanner")} className={`flex-1 py-2.5 px-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap ${activeView === "scanner" ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-700/60"}`}>
            <QrCode className="w-4 h-4 shrink-0" /><span>หน้าสแกนรับเสื้อ</span>
          </button>
          {isAdmin && (
            <button onClick={() => onSwitchView("approvals")} className={`flex-1 py-2.5 px-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap ${activeView === "approvals" ? "bg-purple-600 text-white" : "text-slate-300 hover:bg-slate-700/60"}`}>
              <ClipboardCheck className="w-4 h-4 shrink-0" /><span>อนุมัติเก็บตก</span>
              {pendingApprovalCount > 0 && <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-rose-500 text-white font-bold">{pendingApprovalCount}</span>}
            </button>
          )}
          {isAdmin && (
            <button onClick={() => onSwitchView("dashboard")} className={`flex-1 py-2.5 px-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap ${activeView === "dashboard" ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-700/60"}`}>
              <BarChart3 className="w-4 h-4 shrink-0" /><span>สรุปยอด &amp; สต็อก ({pickedCount}/{totalCount})</span>
            </button>
          )}
          {isAdmin && (
            <button onClick={() => onSwitchView("settings")} className={`flex-1 py-2.5 px-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap ${activeView === "settings" ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-700/60"}`}>
              <Sliders className="w-4 h-4 shrink-0" /><span>ตั้งค่ากลุ่มแจก</span>
            </button>
          )}
          {isAdmin && (
            <button onClick={() => onSwitchView("roles")} className={`flex-1 py-2.5 px-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap ${activeView === "roles" ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-700/60"}`}>
              <ShieldCheck className="w-4 h-4 shrink-0" /><span>จัดการสิทธิ์</span>
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}