import React, { useState, useEffect } from 'react';
import { LogOut, QrCode, BarChart3, Sliders, User, RefreshCw, ShieldCheck, ClipboardCheck, Menu, X, Shirt, Layers, Type } from 'lucide-react';
const FONT_SCALES = [
  { id: 'sm', label: 'A-', title: 'ตัวอักษรเล็ก (90%)', px: '14.4px' },
  { id: 'md', label: 'A', title: 'ตัวอักษรปกติ (100%)', px: '16px' },
  { id: 'lg', label: 'A+', title: 'ตัวอักษรใหญ่ (115%)', px: '18.4px' }
];
export default function StaffHeader({ staff, activeView, onSwitchView, onLogout, onSyncNow, isSyncing, pickedCount, totalCount, pendingApprovalCount, closedGroupCount }) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [fontScale, setFontScale] = useState(() => {
    try { return localStorage.getItem('shirt_sys_font_scale') || 'md'; } catch { return 'md'; }
  });
  useEffect(() => {
    const found = FONT_SCALES.find((f) => f.id === fontScale) || FONT_SCALES[1];
    document.documentElement.style.fontSize = found.px;
    try { localStorage.setItem('shirt_sys_font_scale', fontScale); } catch {}
  }, [fontScale]);
  const isAdmin = staff?.role === 'admin';
  const navItems = [
    { id: 'scanner', label: 'หน้าสแกนรับเสื้อ', icon: QrCode, activeBg: 'bg-blue-600 text-white' },
    ...(isAdmin ? [{ id: 'approvals', label: 'อนุมัติเก็บตก', icon: ClipboardCheck, activeBg: 'bg-purple-600 text-white', badge: pendingApprovalCount > 0 ? pendingApprovalCount : null, badgeColor: 'bg-purple-500 text-white' }] : []),
    { id: 'dashboard', label: 'สรุปยอด & สต็อก', icon: BarChart3, activeBg: 'bg-blue-600 text-white', badge: `${pickedCount}/${totalCount}`, badgeColor: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' },
    { id: 'deptSummary', label: 'สรุปไซส์รายภาค/สาขา', icon: Layers, activeBg: 'bg-blue-600 text-white' },
    ...(isAdmin ? [
      { id: 'settings', label: 'ตั้งค่ากลุ่มแจก', icon: Sliders, activeBg: 'bg-blue-600 text-white', badge: closedGroupCount > 0 ? `ปิด ${closedGroupCount}` : null, badgeColor: 'bg-rose-500/30 text-rose-200 border border-rose-400/40' },
      { id: 'roles', label: 'จัดการสิทธิ์', icon: ShieldCheck, activeBg: 'bg-blue-600 text-white' }
    ] : [])
  ];
  const currentNav = navItems.find((n) => n.id === activeView) || navItems[0];
  const handleSelectNav = (id) => {
    onSwitchView(id);
    setIsDrawerOpen(false);
  };
  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-900 text-white">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shrink-0">
            <Shirt className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xs font-bold text-white leading-tight">ระบบรับเสื้อจริยธรรม</p>
            <p className="text-[10px] text-slate-400">คณะวิทยาศาสตร์ประยุกต์ มจพ.</p>
          </div>
        </div>
        <button type="button" onClick={() => setIsDrawerOpen(false)} className="lg:hidden p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-4 border-b border-slate-800/80 bg-slate-800/40">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-slate-700 flex items-center justify-center shrink-0">
            <User className="w-4 h-4 text-blue-300" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <p className="text-xs font-bold text-white truncate">{staff.name}</p>
            </div>
            <p className="text-[10px] text-slate-400 truncate">{staff.email}</p>
            <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${isAdmin ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40' : 'bg-blue-500/20 text-blue-200 border border-blue-400/30'}`}>{isAdmin ? 'ADMIN' : 'STAFF'}</span>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              className={`w-full px-3.5 py-3 rounded-2xl text-xs font-semibold flex items-center justify-between gap-2 transition-all ${isActive ? `${item.activeBg} shadow-md` : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && item.badge !== null && (
                <span className={`px-2 py-0.5 text-[10px] rounded-full font-bold shrink-0 ${item.badgeColor}`}>{item.badge}</span>
              )}
            </button>
          );
        })}
      </nav>
      <div className="p-3 border-t border-slate-800 space-y-2">
        <div className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/80 flex items-center justify-between gap-2">
          <span className="text-[11px] text-slate-300 font-medium flex items-center gap-1.5 pl-1"><Type className="w-3.5 h-3.5 text-blue-400" /><span>ขนาดอักษร</span></span>
          <div className="inline-flex rounded-lg bg-slate-900 p-0.5 border border-slate-700">
            {FONT_SCALES.map((f) => (
              <button key={f.id} type="button" title={f.title} onClick={() => setFontScale(f.id)} className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition ${fontScale === f.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>{f.label}</button>
            ))}
          </div>
        </div>
        <button type="button" onClick={() => { onSyncNow(); setIsDrawerOpen(false); }} disabled={isSyncing} className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 border border-slate-700">
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-emerald-400' : ''}`} />
          <span>{isSyncing ? 'กำลังซิงก์ข้อมูล...' : 'ซิงก์ Google Sheets'}</span>
        </button>
        <button type="button" onClick={onLogout} className="w-full py-2.5 px-3 rounded-xl bg-rose-950/60 hover:bg-rose-600 text-rose-200 hover:text-white text-xs font-semibold flex items-center justify-center gap-2 border border-rose-800/60 transition">
          <LogOut className="w-3.5 h-3.5" />
          <span>ออกจากระบบ</span>
        </button>
      </div>
    </div>
  );
  return (
    <>
      <header className="lg:hidden sticky top-0 z-40 bg-slate-900 text-white shadow-md px-3 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button type="button" onClick={() => setIsDrawerOpen(true)} className="relative p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 shrink-0">
            <Menu className="w-5 h-5" />
            {isAdmin && pendingApprovalCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-purple-500 text-white text-[9px] font-bold flex items-center justify-center">{pendingApprovalCount}</span>
            )}
          </button>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">{currentNav?.label}</p>
            <p className="text-[10px] text-slate-400 truncate">{staff.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="inline-flex rounded-xl bg-slate-800 p-0.5 border border-slate-700">
            {FONT_SCALES.map((f) => (
              <button key={f.id} type="button" onClick={() => setFontScale(f.id)} className={`px-2 py-1.5 rounded-lg text-[10px] font-bold transition ${fontScale === f.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>{f.label}</button>
            ))}
          </div>
          <button type="button" onClick={onSyncNow} disabled={isSyncing} className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 shrink-0" title="ซิงก์ Google Sheets">
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-emerald-400' : ''}`} />
          </button>
        </div>
      </header>
      {isDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" onClick={() => setIsDrawerOpen(false)} />
          <div className="relative w-72 max-w-[82vw] h-full z-10 shadow-2xl">
            <SidebarContent />
          </div>
        </div>
      )}
      <aside className="hidden lg:block fixed top-0 left-0 bottom-0 w-64 z-30 border-r border-slate-800 shadow-xl">
        <SidebarContent />
      </aside>
    </>
  );
}