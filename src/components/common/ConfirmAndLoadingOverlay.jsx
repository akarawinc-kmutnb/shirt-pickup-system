import React from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
export function ConfirmModal({ dialog, onCancel }) {
  if (!dialog) return null;
  return (
    <div className="fixed inset-0 z-[110] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl border border-slate-200">
        <div className="p-5 flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0"><AlertCircle className="w-6 h-6" /></div>
          <div><h3 className="text-base font-bold text-slate-900">{dialog.title}</h3><p className="text-xs text-slate-600 mt-1 leading-relaxed whitespace-pre-line">{dialog.message}</p></div>
        </div>
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex gap-2.5">
          <button type="button" onClick={onCancel} className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold">ยกเลิก</button>
          <button type="button" onClick={dialog.onConfirm} className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm">{dialog.confirmLabel || 'ยืนยันดำเนินการ'}</button>
        </div>
      </div>
    </div>
  );
}
export function SavingOverlay({ message }) {
  if (!message) return null;
  return (
    <div className="fixed inset-0 z-[120] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl px-7 py-6 max-w-xs w-full text-center shadow-2xl border border-slate-200 space-y-3">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto"><Loader2 className="w-8 h-8 animate-spin" /></div>
        <div><p className="text-sm font-bold text-slate-900">{message}</p><p className="text-xs text-slate-500 mt-1">กรุณารอสักครู่ อย่าเพิ่งปิดหน้าต่างนี้</p></div>
      </div>
    </div>
  );
}