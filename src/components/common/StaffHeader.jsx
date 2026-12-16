import React, { useState } from 'react';
import { LogOut, QrCode, BarChart3, Sliders, User, Menu, X, RefreshCw, ShieldCheck, CheckSquare, PieChart } from 'lucide-react';

export default function StaffHeader({ staff, activeView, onSwitchView, onLogout, onSyncNow, isSyncing, pickedCount, totalCount, pendingApprovalCount, closedGroupCount, fontScale, onChangeFontScale }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isAdmin = staff?.role === 'admin';

  const navItems = [
    { id: 'scanner', label: 'หน้าสแกนรับเสื้อ', icon: QrCode },
    { id: 'dashboard', label: 'สรุปยอด & สต็อก', icon: BarChart3, badge: `${pickedCount}/${totalCount}` },
    { id: 'deptSummary', label: 'สรุปไซส์รายภาค/สาขา', icon: PieChart },
    { id: 'approvals', label: 'อนุมัติเก็บตก', icon: CheckSquare, badge: pendingApprovalCount > 0 ? `${pendingApprovalCount}` : null, badgeAlert: true },
    ...(isAdmin ? [
      { id: 'settings', label: 'ตั้งค่ากลุ่มแจก', icon: Sliders, badge: closedGroupCount > 0 ? `ปิด ${closedGroupCount}` : null },
      { id: 'users', label: 'จัดการสิทธิ์เจ้าหน้าที่', icon: ShieldCheck }
    ] : [])
  ];

  const handleSelectNav = (id) => {
    onSwitchView(id);
    setDrawerOpen(false);
  };

  const renderFontButtons = () => (
    <div className="inline-flex items-center bg-slate-800 border border-slate-700 rounded-xl p-0.5">
      {[
        { id: 'sm', label: 'A-' },
        { id: 'md', label: 'A' },
        { id: 'lg', label: 'A+' }
      ].map((f) => (
        <button
          key={f.id}
          type="button"
          onClick={() => onChangeFontScale(f.id)}
          className={`px-2 py-1 rounded-lg text-[11px] font-bold transition ${fontScale === f.id ? "bg-blue-600 text-white" : "text-slate-300 hover:text-white"}`}
        >
          {f.label}
        </button>
      ))}
    </div>
  );

  const activeItem = navItems.find((n) => n.id === activeView) || navItems[0];

  return (
    <>
      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-40 bg-slate-900 text-white shadow-md px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button type="button" onClick={() => setDrawerOpen(true)} className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center justify-center shrink-0 relative">
            <Menu className="w-5 h-5" />
            {pendingApprovalCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-purple-500 text-[10px] font-bold flex items-center justify-center">{pendingApprovalCount}</span>}
          </button>
          <div className="min-w-0">
            <p className="text-xs font-bold truncate">{activeItem.label}</p>
            <p className="text-[10px] text-slate-400 truncate">{staff.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {renderFontButtons()}
          <button type="button" onClick={onSyncNow} disabled={isSyncing} className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-slate-200">
            <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin text-blue-400" : ""}`} />
          </button>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" onClick={() => setDrawerOpen(false)} />
          <aside className="relative w-72 max-w-[82vw] bg-slate-900 text-white h-full flex flex-col justify-between p-4 shadow-2xl z-10">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shrink-0"><User className="w-5 h-5" /></div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{staff.name}</p>
                    <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${isAdmin ? "bg-purple-500/20 text-purple-300" : "bg-blue-500/20 text-blue-300"}`}>{staff.role || "staff"}</span>
                  </div>
                </div>
                <button type="button" onClick={() => setDrawerOpen(false)} className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center"><X className="w-4 h-4" /></button>
              </div>
              <nav className="space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeView === item.id;
                  return (
                    <button key={item.id} type="button" onClick={() => handleSelectNav(item.id)} className={`w-full px-3.5 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition ${active ? "bg-blue-600 text-white shadow-md" : "text-slate-300 hover:bg-slate-800"}`}>
                      <span className="flex items-center gap-2.5"><Icon className="w-4 h-4 shrink-0" /><span>{item.label}</span></span>
                      {item.badge && <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.badgeAlert ? "bg-purple-500 text-white" : "bg-white/15 text-white"}`}>{item.badge}</span>}
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="pt-3 border-t border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] text-slate-400">ขนาดตัวอักษร</span>
                {renderFontButtons()}
              </div>
              <button type="button" onClick={onLogout} className="w-full py-3 px-3.5 rounded-2xl bg-rose-600/20 hover:bg-rose-600 text-rose-200 hover:text-white border border-rose-500/30 text-xs font-bold flex items-center justify-center gap-2 transition">
                <LogOut className="w-4 h-4" /><span>ออกจากระบบ</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:justify-between lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-slate-900 text-white p-4 border-r border-slate-800 z-30">
        <div className="space-y-5">
          <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/70 flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shrink-0"><User className="w-5 h-5" /></div>
            <div className="min-w-0">
              <p className="text-xs font-bold truncate">{staff.name}</p>
              <p className="text-[10px] text-slate-400 truncate">{staff.email}</p>
              <span className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase ${isAdmin ? "bg-purple-500/25 text-purple-300" : "bg-blue-500/25 text-blue-300"}`}>{staff.role || "staff"}</span>
            </div>
          </div>
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button key={item.id} type="button" onClick={() => onSwitchView(item.id)} className={`w-full px-3.5 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition ${active ? "bg-blue-600 text-white shadow-md" : "text-slate-300 hover:bg-slate-800"}`}>
                  <span className="flex items-center gap-2.5"><Icon className="w-4 h-4 shrink-0" /><span>{item.label}</span></span>
                  {item.badge && <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.badgeAlert ? "bg-purple-500 text-white" : "bg-white/15 text-white"}`}>{item.badge}</span>}
                </button>
              );
            })}
          </nav>
        </div>
        <div className="space-y-2.5 pt-3 border-t border-slate-800">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] text-slate-400">ขนาดตัวอักษร</span>
            {renderFontButtons()}
          </div>
          <button type="button" onClick={onSyncNow} disabled={isSyncing} className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold flex items-center justify-center gap-2 transition">
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin text-blue-400" : ""}`} />
            <span>{isSyncing ? "กำลังซิงก์..." : "ซิงก์ข้อมูลล่าสุด"}</span>
          </button>
          <button type="button" onClick={onLogout} className="w-full py-2.5 px-3 rounded-xl bg-rose-600/20 hover:bg-rose-600 text-rose-200 hover:text-white border border-rose-500/30 text-xs font-bold flex items-center justify-center gap-2 transition">
            <LogOut className="w-3.5 h-3.5" /><span>ออกจากระบบ</span>
          </button>
        </div>
      </aside>
    </>
  );
}