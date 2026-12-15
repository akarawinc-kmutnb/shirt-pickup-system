import React, { useState } from 'react';
import { LogOut, QrCode, BarChart3, Sliders, User, RefreshCw, ShieldCheck, ClipboardCheck, Menu, X, Shirt } from 'lucide-react';
export default function StaffHeader({ staff, isAdmin, isOnlineMode, isSyncing, onSync, activeView, onSwitchView, onLogout, pickedCount, totalCount, pendingApprovalCount, closedGroupCount }) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const navItems = [
    { id: 'scanner', label: 'หน้าสแกนรับเสื้อ', icon: QrCode, activeClass: 'bg-blue-600 text-white' },
    ...(isAdmin ? [{ id: 'approvals', label: 'อนุมัติเก็บตก', icon: ClipboardCheck, activeClass: 'bg-purple-600 text-white', badge: pendingApprovalCount > 0 ? String(pendingApprovalCount) : null, badgeClass: 'bg-purple-500 text-white' }] : []),
    { id: 'dashboard', label: 'สรุปยอด & สต็อก', icon: BarChart3, activeClass: 'bg-blue-600 text-white', badge: `${pickedCount}/${totalCount}`, badgeClass: 'bg-emerald-500/20 text-emerald-300' },
    ...(isAdmin ? [{ id: 'settings', label: 'ตั้งค่ากลุ่มแจก', icon: Sliders, activeClass: 'bg-blue-600 text-white', badge: closedGroupCount > 0 ? `ปิด ${closedGroupCount}` : null, badgeClass: 'bg-rose-500/30 text-rose-200' }] : []),
    ...(isAdmin ? [{ id: 'roles', label: 'จัดการสิทธิ์', icon: ShieldCheck, activeClass: 'bg-blue-600 text-white' }] : [])
  ];
  const currentNav = navItems.find((n) => n.id === activeView) || navItems[0];
  const handleSelectNav = (id) => { onSwitchView(id); setIsDrawerOpen(false); };
  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-slate-900 text-white">
      <div className="px-4 py-4 border-b border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shrink-0"><Shirt className="w-5 h-5 text-white" /></div>
          <div className="min-w-0"><p className="text-xs font-bold text-white truncate">ระบบรับเสื้ออบรมจริยธรรม</p><p className="text-[10px] text-slate-400 truncate">คณะวิทยาศาสตร์ประยุกต์ มจพ.</p></div>
        </div>
        {isMobile && <button type="button" onClick={() => setIsDrawerOpen(false)} className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"><X className="w-5 h-5" /></button>}
      </div>
      <div className="p-4 border-b border-slate-800 bg-slate-800/40 space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center shrink-0"><User className="w-5 h-5 text-blue-400" /></div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white truncate">{staff.name}</p>
            <p className="text-[11px] text-slate-400 truncate">{staff.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${isAdmin ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40' : 'bg-slate-700 text-slate-300'}`}>{isAdmin ? 'ADMIN' : 'STAFF'}</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${isOnlineMode ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40' : 'bg-rose-500/20 text-rose-300'}`}>{isOnlineMode ? 'Google Sheets' : 'Offline'}</span>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button key={item.id} type="button" onClick={() => handleSelectNav(item.id)} className={`w-full px-3.5 py-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition ${isActive ? item.activeClass + ' shadow-md' : 'text-slate-300 hover:bg-slate-800'}`}>
              <span className="flex items-center gap-2.5 min-w-0"><Icon className="w-4 h-4 shrink-0" /><span className="truncate">{item.label}</span></span>
              {item.badge && <span className={`px-2 py-0.5 text-[10px] rounded-full font-bold shrink-0 ${item.badgeClass}`}>{item.badge}</span>}
            </button>
          );
        })}
      </nav>
      <div className="p-3 border-t border-slate-800 space-y-2">
        <button type="button" onClick={() => { onSync(); if (isMobile) setIsDrawerOpen(false); }} disabled={isSyncing} className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center justify-center gap-2">
          <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-emerald-400' : ''}`} /><span>ซิงก์ข้อมูล Google Sheets</span>
        </button>
        <button type="button" onClick={onLogout} className="w-full py-2.5 px-3 rounded-xl bg-rose-950/60 hover:bg-rose-600 text-rose-200 hover:text-white text-xs font-semibold border border-rose-800/60 flex items-center justify-center gap-2">
          <LogOut className="w-4 h-4" /><span>ออกจากระบบ</span>
        </button>
      </div>
    </div>
  );
  return (
    <>
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 z-40 border-r border-slate-800 shadow-xl">{renderSidebarContent(false)}</aside>
      <header className="lg:hidden sticky top-0 z-40 bg-slate-900 text-white shadow-md border-b border-slate-800">
        <div className="px-3 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button type="button" onClick={() => setIsDrawerOpen(true)} className="relative p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 shrink-0">
              <Menu className="w-5 h-5" />
              {pendingApprovalCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-purple-500 text-white text-[9px] font-bold flex items-center justify-center">{pendingApprovalCount}</span>}
            </button>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">{currentNav.label}</p>
              <p className="text-[10px] text-slate-400 truncate">{staff.name}</p>
            </div>
          </div>
          <button type="button" onClick={onSync} disabled={isSyncing} className="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 shrink-0 whitespace-nowrap">
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-emerald-400' : ''}`} /><span>ซิงก์</span>
          </button>
        </div>
      </header>
      {isDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={() => setIsDrawerOpen(false)} />
          <div className="relative w-72 max-w-[82vw] h-full shadow-2xl z-10">{renderSidebarContent(true)}</div>
        </div>
      )}
    </>
  );
}