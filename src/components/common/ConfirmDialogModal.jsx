import React from 'react';
import { AlertTriangle } from 'lucide-react';
export default function ConfirmDialogModal({ dialog, onCancel }) {
  if (!dialog) return null;
  const confirmColor = dialog.variant === 'danger' ? 'bg-rose-600 hover:bg-rose-700' : dialog.variant === 'purple' ? 'bg-purple-600 hover:bg-purple-700' : 'bg-emerald-600 hover:bg-emerald-700';
  return (
    <div className="fixed inset-0 z-[110] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl border border-slate-200">
        <div className="p-5 flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0"><AlertTriangle className="w-5 h-5" /></div>
          <div><h3 className="text-base font-bold text-slate-900">{dialog.title}</h3><p className="text-xs text-slate-600 mt-1.5 leading-relaxed whitespace-pre-line">{dialog.message}</p></div>
        </div>
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex gap-2.5">
          <button type="button" onClick={onCancel} className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold">ยกเลิก</button>
          <button type="button" onClick={dialog.onConfirm} className={`flex-1 py-2.5 px-4 rounded-xl text-white text-xs font-bold shadow-sm ${confirmColor}`}>{dialog.confirmText || 'ยืนยันทำรายการ'}</button>
        </div>
      </div>
    </div>
  );
}