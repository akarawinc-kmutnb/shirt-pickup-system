import React from 'react';

export default function ToastBanner({ toasts }) {
    const styleMap = {
      success: "bg-emerald-900/95 text-white border-emerald-500",
      error: "bg-rose-900/95 text-white border-rose-500",
      warning: "bg-orange-900/95 text-white border-orange-500",
      info: "bg-slate-900/95 text-white border-slate-600"
    };
    return /* @__PURE__ */ import_react3.default.createElement("div", { className: "fixed top-4 left-1/2 -translate-x-1/2 z-[100] w-[92%] max-w-md pointer-events-none flex flex-col gap-2" }, toasts.map((t) => /* @__PURE__ */ import_react3.default.createElement(
      "div",
      {
        key: t.id,
        className: `px-4 py-3 rounded-2xl border shadow-xl text-xs sm:text-sm font-medium transition-all ${styleMap[t.type] || styleMap.info}`
      },
      t.message
    )));
  }
