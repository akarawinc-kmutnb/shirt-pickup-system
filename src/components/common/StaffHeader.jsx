import React, { useState } from 'react';
import { LogOut, QrCode, BarChart3, Sliders, User, RefreshCw, ShieldCheck, ClipboardCheck, Menu, X, Shirt } from 'lucide-react';
export default function StaffHeader({ staff, activeView, onSwitchView, onLogout, onSync, isSyncing, isSheetsConnected, pickedCount, totalCount, pendingApprovalCount }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isAdmin = staff?.role === 'admin';
  const navItems = [
    { id: "scanner", label: "หน้าสแกนรับเสื้อ", icon: QrCode, activeClass: "bg-blue-600 text-white shadow-sm", show: true },
    { id: "approvals", label: "อนุมัติเก็บตก", icon: ClipboardCheck, activeClass: "bg-purple-600 text-white shadow-sm", badge: pendingApprovalCount > 0 ? pendingApprovalCount : null, badgeClass: "bg-rose-500 text-white", show: isAdmin },
    { id: "dashboard", label: "สรุปยอด & สต็อก", icon: BarChart3, activeClass: "bg-blue-600 text-white shadow-sm", badge: `${pickedCount}/${totalCount}`, badgeClass: "bg-slate-700 text-slate-200", show: isAdmin },
    { id: "settings", label: "ตั้งค่ากลุ่มแจก", icon: Sliders, activeClass: "bg-blue-600 text-white shadow-sm", show: isAdmin },
    { id: "roles", label: "จัดการสิทธิ์", icon: ShieldCheck, activeClass: "bg-blue-600 text-white shadow-sm", show: isAdmin }
  ].filter((item) => item.show);
  const currentItem = navItems.find((item) => item.id === activeView) || navItems[0];
  const handleSelectNav = (id) => { onSwitchView(id); setIsMobileMenuOpen(false); };
  const SidebarBody = ({ isMobile = false }) => (
    <div className="flex flex-col h-full bg-slate-900 text-white">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shrink-0"><Shirt className="w-5 h-5 text-white" /></div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">ระบบรับเสื้ออบรมจริยธรรม</p>
            <p className="text-[10px] text-slate-400 truncate">คณะวิทยาศาสตร์ประยุกต์ มจพ.</p>
          </div>
        </div>
        {isMobile && <button type="button" onClick={() => setIsMobileMenuOpen(false)} className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-slate-300"><X className="w-4 h-4" /></button>}
      </div>
      <div className="p-3.5 mx-3 mt-3 rounded-2xl bg-slate-800/80 border border-slate-700/70 space-y-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center shrink-0"><User className="w-4 h-4 text-blue-400" /></div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white truncate">{staff.name}</p>
            <p className="text-[10px] text-slate-400 truncate">{staff.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${isAdmin ? "bg-amber-500/20 text-amber-300 border-amber-400/40" : "bg-slate-700 text-slate-300 border-slate-600"}`}>{isAdmin ? "ADMIN" : "STAFF"}</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${isSheetsConnected ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" : "bg-amber-500/20 text-amber-300 border-amber-500/40"}`}>{isSheetsConnected ? "Google Sheets" : "Local"}</span>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
        <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">เมนูหลัก</p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button key={item.id} type="button" onClick={() => handleSelectNav(item.id)} className={`w-full py-3 px-3.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 transition ${isActive ? item.activeClass : "text-slate-300 hover:bg-slate-800/80 hover:text-white"}`}>
              <span className="flex items-center gap-2.5 min-w-0"><Icon className="w-4 h-4 shrink-0" /><span className="truncate">{item.label}</span></span>
              {item.badge && <span className={`px-2 py-0.5 text-[10px] rounded-full font-bold shrink-0 ${isActive ? "bg-white/20 text-white" : item.badgeClass}`}>{item.badge}</span>}
            </button>
          );
        })}
      </nav>
      <div className="p-3 border-t border-slate-800 space-y-2">
        <button type="button" onClick={() => { onSync(); if (isMobile) setIsMobileMenuOpen(false); }} disabled={isSyncing} className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-blue-600 text-slate-200 hover:text-white text-xs font-semibold border border-slate-700 flex items-center justify-center gap-2 transition">
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
          <span>{isSyncing ? "กำลังซิงก์ข้อมูล..." : "ซิงก์ข้อมูล Google Sheets"}</span>
        </button>
        <button type="button" onClick={onLogout} className="w-full py-2.5 px-3 rounded-xl bg-slate-800/70 hover:bg-rose-600 text-rose-300 hover:text-white text-xs font-semibold border border-slate-700 flex items-center justify-center gap-2 transition">
          <LogOut className="w-3.5 h-3.5" />
          <span>ออกจากระบบ</span>
        </button>
      </div>
    </div>
  );
  return (
    <>
      {/* Mobile Top Bar (แสดงเฉพาะหน้าจอเล็กกว่า lg) */}
      <header className="lg:hidden sticky top-0 z-40 bg-slate-900 text-white shadow-md px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button type="button" onClick={() => setIsMobileMenuOpen(true)} className="relative p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 shrink-0">
            <Menu className="w-5 h-5" />
            {pendingApprovalCount > 0 && isAdmin && <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-[9px] font-bold flex items-center justify-center">{pendingApprovalCount}</span>}
          </button>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">{currentItem?.label}</p>
            <p className="text-[10px] text-slate-400 truncate">{staff.name}</p>
          </div>
        </div>
        <button type="button" onClick={onSync} disabled={isSyncing} className="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-blue-600 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 shrink-0 whitespace-nowrap">
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
          <span>ซิงก์</span>
        </button>
      </header>
      {/* Mobile Slide-over Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
          <aside className="relative w-72 max-w-[82vw] h-full shadow-2xl z-10"><SidebarBody isMobile={true} /></aside>
        </div>
      )}
      {/* Desktop Fixed Sidebar (แสดงเฉพาะหน้าจอใหญ่ lg ขึ้นไป) */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen border-r border-slate-800 shadow-xl">
        <SidebarBody isMobile={false} />
      </aside>
    </>
  );
}