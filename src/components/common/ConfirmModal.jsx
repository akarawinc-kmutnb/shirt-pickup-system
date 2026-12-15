import React from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, X } from 'lucide-react';
export default function ConfirmModal({ modal, onClose }) {
  if (!modal) return null;
  const isAlertOnly = modal.mode === 'alert';
  const variant = modal.variant || 'primary';
  const headerStyles = {
    danger: 'bg-rose-600 text-white',
    warning: 'bg-orange-600 text-white',
    purple: 'bg-purple-600 text-white',
    success: 'bg-emerald-600 text-white',
    primary: 'bg-blue-700 text-white'
  };
  const btnStyles = {
    danger: 'bg-rose-600 hover:bg-rose-700 text-white',
    warning: 'bg-orange-600 hover:bg-orange-700 text-white',
    purple: 'bg-purple-600 hover:bg-purple-700 text-white',
    success: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    primary: 'bg-blue-600 hover:bg-blue-700 text-white'
  };
  const Icon = variant === 'danger' ? AlertTriangle : variant === 'success' ? CheckCircle2 : HelpCircle;
  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        <div className={`px-5 py-4 flex items-center justify-between gap-3 ${headerStyles[variant] || headerStyles.primary}`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold truncate">{modal.title}</h3>
              {modal.subtitle && <p className="text-[11px] text-white/85 truncate">{modal.subtitle}</p>}
            </div>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0">
            <X className="w-4 h-4 text-white" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div className={`p-3.5 rounded-2xl border text-xs sm:text-sm leading-relaxed whitespace-pre-line ${variant === 'danger' ? 'bg-rose-50/70 border-rose-200 text-rose-950' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>
            {modal.message}
          </div>
          {isAlertOnly ? (
            <button type="button" onClick={onClose} className={`w-full py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold shadow-sm transition ${btnStyles[variant] || btnStyles.primary}`}>
              {modal.confirmText || 'รับทราบ / ปิดหน้าต่างนี้'}
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              <button type="button" onClick={onClose} className="py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-bold transition">
                {modal.cancelText || 'ยกเลิก'}
              </button>
              <button type="button" onClick={() => { const fn = modal.onConfirm; onClose(); if (fn) fn(); }} className={`py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold shadow-sm transition ${btnStyles[variant] || btnStyles.primary}`}>
                {modal.confirmText || 'ยืนยัน'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}