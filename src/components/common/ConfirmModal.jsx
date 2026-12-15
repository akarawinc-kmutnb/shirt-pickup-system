import React from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, X } from 'lucide-react';

export default function ConfirmModal({ modal, onClose }) {
  if (!modal) return null;
  const isAlertOnly = modal.alertOnly === true;
  const variant = modal.variant || "primary";
  const headerColors = {
    primary: "bg-blue-600 text-white",
    success: "bg-emerald-600 text-white",
    warning: "bg-orange-600 text-white",
    purple: "bg-purple-600 text-white",
    danger: "bg-rose-600 text-white"
  };
  const btnColors = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white",
    success: "bg-emerald-600 hover:bg-emerald-700 text-white",
    warning: "bg-orange-600 hover:bg-orange-700 text-white",
    purple: "bg-purple-600 hover:bg-purple-700 text-white",
    danger: "bg-rose-600 hover:bg-rose-700 text-white"
  };
  return (
    <div className="fixed inset-0 z-[140] flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className={`px-5 py-4 flex items-center justify-between gap-3 ${headerColors[variant] || headerColors.primary}`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              {variant === "danger" ? <AlertTriangle className="w-5 h-5" /> : variant === "success" ? <CheckCircle2 className="w-5 h-5" /> : <HelpCircle className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold truncate">{modal.title || "ยืนยันการทำรายการ"}</h3>
              {modal.subtitle && <p className="text-[11px] opacity-85 truncate">{modal.subtitle}</p>}
            </div>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed">
            {modal.message}
          </div>
          {isAlertOnly ? (
            <button type="button" onClick={onClose} className={`w-full py-3 rounded-2xl font-bold text-xs sm:text-sm shadow-sm transition ${btnColors[variant] || btnColors.danger}`}>
              {modal.confirmText || "รับทราบ / ปิดหน้าต่างนี้"}
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              <button type="button" onClick={onClose} className="py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition">
                {modal.cancelText || "ยกเลิก"}
              </button>
              <button type="button" onClick={() => { const fn = modal.onConfirm; onClose(); if (fn) fn(); }} className={`py-3 rounded-2xl font-bold text-xs sm:text-sm shadow-sm transition ${btnColors[variant] || btnColors.primary}`}>
                {modal.confirmText || "ยืนยัน"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}