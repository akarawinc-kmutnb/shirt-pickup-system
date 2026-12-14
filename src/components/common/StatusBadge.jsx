import React from 'react';

export default function StatusBadge({ status }) {
    if (status === "picked") {
      return /* @__PURE__ */ import_react3.default.createElement("span", { className: "inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200" }, "\u0E23\u0E31\u0E1A\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E41\u0E25\u0E49\u0E27");
    }
    if (status === "backorder") {
      return /* @__PURE__ */ import_react3.default.createElement("span", { className: "inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-100 text-orange-800 border border-orange-200" }, "\u0E25\u0E07\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E40\u0E01\u0E47\u0E1A\u0E15\u0E01");
    }
    return /* @__PURE__ */ import_react3.default.createElement("span", { className: "inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200" }, "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E23\u0E31\u0E1A\u0E40\u0E2A\u0E37\u0E49\u0E2D");
  }
