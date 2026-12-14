import React from 'react';
import { LogOut, QrCode, BarChart3, Sliders, User, FolderArchive } from 'lucide-react';

export default function StaffHeader({ staff, activeView, onSwitchView, onLogout, onDownloadProject, pickedCount, totalCount, closedGroupCount }) {
    return /* @__PURE__ */ import_react3.default.createElement("header", { className: "sticky top-0 z-40 bg-slate-900 text-white shadow-md" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "max-w-5xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex items-center gap-2.5 min-w-0" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shrink-0 shadow-inner" }, /* @__PURE__ */ import_react3.default.createElement(User, { className: "w-5 h-5 text-white" })), /* @__PURE__ */ import_react3.default.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex items-center gap-1.5" }, /* @__PURE__ */ import_react3.default.createElement("span", { className: "w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" }), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-xs sm:text-sm font-semibold truncate text-white" }, staff.name)), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-[11px] text-slate-400 truncate" }, staff.email))), /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex items-center gap-2 shrink-0" }, onDownloadProject && /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        onClick: onDownloadProject,
        title: "\u0E14\u0E32\u0E27\u0E19\u0E4C\u0E42\u0E2B\u0E25\u0E14\u0E0B\u0E2D\u0E23\u0E4C\u0E2A\u0E42\u0E04\u0E49\u0E14\u0E42\u0E1B\u0E23\u0E40\u0E08\u0E01\u0E15\u0E4C\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E44\u0E1F\u0E25\u0E4C .ZIP",
        className: "px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
      },
      /* @__PURE__ */ import_react3.default.createElement(FolderArchive, { className: "w-4 h-4" }),
      /* @__PURE__ */ import_react3.default.createElement("span", { className: "hidden sm:inline" }, "\u0E42\u0E2B\u0E25\u0E14\u0E42\u0E1B\u0E23\u0E40\u0E08\u0E01\u0E15\u0E4C (.ZIP)"),
      /* @__PURE__ */ import_react3.default.createElement("span", { className: "sm:hidden" }, ".ZIP")
    ), /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        onClick: onLogout,
        className: "px-3 py-2 rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white text-xs font-medium border border-slate-700 transition flex items-center gap-1.5"
      },
      /* @__PURE__ */ import_react3.default.createElement(LogOut, { className: "w-4 h-4" }),
      /* @__PURE__ */ import_react3.default.createElement("span", { className: "hidden sm:inline" }, "\u0E2D\u0E2D\u0E01\u0E08\u0E32\u0E01\u0E23\u0E30\u0E1A\u0E1A")
    ))), /* @__PURE__ */ import_react3.default.createElement("nav", { className: "bg-slate-800/90 border-t border-slate-700/70" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "max-w-5xl mx-auto px-4 flex gap-1.5 sm:gap-2 py-1.5" }, /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        onClick: () => onSwitchView("scanner"),
        className: `flex-1 py-2.5 px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all ${activeView === "scanner" ? "bg-blue-600 text-white shadow-sm" : "text-slate-300 hover:bg-slate-700/60"}`
      },
      /* @__PURE__ */ import_react3.default.createElement(QrCode, { className: "w-4 h-4 shrink-0" }),
      /* @__PURE__ */ import_react3.default.createElement("span", { className: "truncate" }, "\u0E2B\u0E19\u0E49\u0E32\u0E2A\u0E41\u0E01\u0E19\u0E23\u0E31\u0E1A\u0E40\u0E2A\u0E37\u0E49\u0E2D")
    ), /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        onClick: () => onSwitchView("dashboard"),
        className: `flex-1 py-2.5 px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all ${activeView === "dashboard" ? "bg-blue-600 text-white shadow-sm" : "text-slate-300 hover:bg-slate-700/60"}`
      },
      /* @__PURE__ */ import_react3.default.createElement(ChartColumn, { className: "w-4 h-4 shrink-0" }),
      /* @__PURE__ */ import_react3.default.createElement("span", { className: "truncate" }, "\u0E2A\u0E23\u0E38\u0E1B\u0E22\u0E2D\u0E14 & \u0E2A\u0E15\u0E47\u0E2D\u0E01"),
      /* @__PURE__ */ import_react3.default.createElement("span", { className: "hidden sm:inline-block px-1.5 py-0.5 text-[10px] rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" }, pickedCount, "/", totalCount)
    ), /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        onClick: () => onSwitchView("settings"),
        className: `flex-1 py-2.5 px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all ${activeView === "settings" ? "bg-blue-600 text-white shadow-sm" : "text-slate-300 hover:bg-slate-700/60"}`
      },
      /* @__PURE__ */ import_react3.default.createElement(SlidersVertical, { className: "w-4 h-4 shrink-0" }),
      /* @__PURE__ */ import_react3.default.createElement("span", { className: "truncate" }, "\u0E15\u0E31\u0E49\u0E07\u0E04\u0E48\u0E32\u0E01\u0E25\u0E38\u0E48\u0E21\u0E41\u0E08\u0E01"),
      closedGroupCount > 0 && /* @__PURE__ */ import_react3.default.createElement("span", { className: "px-1.5 py-0.5 text-[10px] rounded-full bg-purple-500/30 text-purple-200 border border-purple-400/40" }, "\u0E1B\u0E34\u0E14 ", closedGroupCount)
    ))));
  }
