import React, { useState } from 'react';
import { LogOut, QrCode, BarChart3, Sliders, User, RefreshCw, ShieldCheck, ClipboardCheck, Menu, X, Shirt } from 'lucide-react';
export default function StaffHeader({ staff, activeView, onSwitchView, onLogout, onSyncNow, isSyncing, pickedCount, totalCount, pendingApprovalCount, closedGroupCount }) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const isAdmin = staff?.role === 'admin';
  const navItems = [
    { id: 'scanner', label: 'หน้าสแกนรับเสื้อ', icon: QrCode, activeBg: 'bg-blue-600 text-white' },
    ...(isAdmin ? [{ id: 'approvals', label: 'อนุมัติเก็บตก', icon: ClipboardCheck, activeBg: 'bg-purple-600 text-white', badge: pendingApprovalCount > 0 ? pendingApprovalCount : null, badgeColor: 'bg-purple-500 text-white' }] : []),
    { id: 'dashboard', label: 'สรุปยอด & สต็อก', icon: BarChart3, activeBg: 'bg-blue-600 text-white', badge: `${pickedCount}/${totalCount}`, badgeColor: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' },
    ...(isAdmin ? [
      { id: 'settings', label: 'ตั้งค่ากลุ่มแจก', icon: Sliders, activeBg: 'bg-blue-600 text-white', badge: closedGroupCount > 0 ? `ปิด ${closedGroupCount}` : null, badgeColor: 'bg-rose-500/30 text-rose-200 border border-rose-400/40' },
      { id: 'roles', label: 'จัดการสิทธิ์', icon: ShieldCheck, activeBg: 'bg-blue-600 text-white' }
    ] : [])
  ];
  const currentNav = navItems.find((n) => n.id === activeView) || navItems[0];
  const handleSelectNav = (id) => { onSwitchView(id); setIsDrawerOpen(false); };
  return (
    <>
      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-40 bg-slate-900 text-white shadow-md px-3 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button type="button" onClick={() => setIsDrawerOpen(true)} className="relative w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center justify-center shrink-0">
            <Menu className="w-5 h-5 text-white" />
            {isAdmin && pendingApprovalCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-purple-500 text-[10px] font-bold flex items-center justify-center">{pendingApprovalCount}</span>}
          </button>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">{currentNav?.label}</p>
            <p className="text-[10px] text-slate-400 truncate">{staff.name}</p>
          </div>
        </div>
        <button type="button" onClick={onSyncNow} disabled={isSyncing} className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 flex items-center gap-1.5 shrink-0 whitespace-nowrap">
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-emerald-400' : ''}`} /><span>ซิงก์</span>
        </button>
      </header>
      {/* Mobile Slide-over Drawer */}
      {isDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={() => setIsDrawerOpen(false)} />
          <aside className="relative w-72 max-w-[82vw] bg-slate-900 text-white h-full flex flex-col justify-between shadow-2xl z-10">
            <div className="p-4 space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shrink-0"><Shirt className="w-5 h-5 text-white" /></div>
                  <div><p className="text-xs font-bold text-white">ระบบรับเสื้ออบรมจริยธรรม</p><p className="text-[10px] text-slate-400">คณะวิทยาศาสตร์ประยุกต์</p></div>
                </div>
                <button type="button" onClick={() => setIsDrawerOpen(false)} className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-slate-300"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                  <p className="text-xs font-bold text-white truncate">{staff.name}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isAdmin ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30' : 'bg-slate-700 text-slate-300'}`}>{isAdmin ? 'ADMIN' : 'STAFF'}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Google Sheets</span>
                </div>
                <p className="text-[11px] text-slate-400 truncate">{staff.email}</p>
              </div>
              <nav className="space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeView === item.id;
                  return (
                    <button key={item.id} type="button" onClick={() => handleSelectNav(item.id)} className={`w-full px-3.5 py-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition ${active ? item.activeBg : 'text-slate-300 hover:bg-slate-800'}`}>
                      <div className="flex items-center gap-2.5 min-w-0"><Icon className="w-4 h-4 shrink-0" /><span className="truncate">{item.label}</span></div>
                      {item.badge !== undefined && item.badge !== null && <span className={`px-2 py-0.5 text-[10px] rounded-full shrink-0 whitespace-nowrap ${item.badgeColor}`}>{item.badge}</span>}
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="p-4 border-t border-slate-800 space-y-2">
              <button type="button" onClick={() => { onSyncNow(); setIsDrawerOpen(false); }} disabled={isSyncing} className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center justify-center gap-2">
                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-emerald-400' : ''}`} /><span>ซิงก์ข้อมูลล่าสุด</span>
              </button>
              <button type="button" onClick={onLogout} className="w-full py-2.5 px-3 rounded-xl bg-rose-600/20 hover:bg-rose-600 text-rose-200 hover:text-white text-xs font-semibold border border-rose-500/30 flex items-center justify-center gap-2">
                <LogOut className="w-4 h-4" /><span>ออกจากระบบ</span>
              </button>
            </div>
          </aside>
        </div>
      )}
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-slate-900 text-white border-r border-slate-800 z-40">
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center shrink-0 shadow-inner"><Shirt className="w-6 h-6 text-white" /></div>
          <div className="min-w-0"><h1 className="text-sm font-bold text-white leading-tight">ระบบรับเสื้ออบรมจริยธรรม</h1><p className="text-[11px] text-slate-400 truncate">คณะวิทยาศาสตร์ประยุกต์ มจพ.</p></div>
        </div>
        <div className="p-4 flex-1 overflow-y-auto space-y-4">
          <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-1.5">
            <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" /><p className="text-xs font-bold text-white truncate">{staff.name}</p></div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isAdmin ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30' : 'bg-slate-700 text-slate-300'}`}>{isAdmin ? 'ADMIN' : 'STAFF'}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Google Sheets</span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">{staff.email}</p>
          </div>
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button key={item.id} type="button" onClick={() => onSwitchView(item.id)} className={`w-full px-3.5 py-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition ${active ? item.activeBg : 'text-slate-300 hover:bg-slate-800'}`}>
                  <div className="flex items-center gap-2.5 min-w-0"><Icon className="w-4 h-4 shrink-0" /><span className="truncate">{item.label}</span></div>
                  {item.badge !== undefined && item.badge !== null && <span className={`px-2 py-0.5 text-[10px] rounded-full shrink-0 whitespace-nowrap ${item.badgeColor}`}>{item.badge}</span>}
                </button>
              );
            })}
          </nav>
        </div>
        <div className="p-4 border-t border-slate-800 space-y-2">
          <button type="button" onClick={onSyncNow} disabled={isSyncing} className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center justify-center gap-2">
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-emerald-400' : ''}`} /><span>ซิงก์ข้อมูลชีต</span>
          </button>
          <button type="button" onClick={onLogout} className="w-full py-2.5 px-3 rounded-xl bg-rose-600/20 hover:bg-rose-600 text-rose-200 hover:text-white text-xs font-semibold border border-rose-500/30 flex items-center justify-center gap-2">
            <LogOut className="w-4 h-4" /><span>ออกจากระบบ</span>
          </button>
        </div>
      </aside>
    </>
  );
}