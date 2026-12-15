import React from 'react';
import { AlertCircle, Check, Loader2, X } from 'lucide-react';
export function SavingOverlay({ isSaving, text }) {
  if (!isSaving) return null;
  return (
    <div className="fixed inset-0 z-[120] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl px-7 py-6 max-w-xs w-full text-center shadow-2xl border border-slate-200 space-y-3">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-900">{text || "กำลังบันทึกข้อมูลลง Google Sheets..."}</p>
          <p className="text-xs text-slate-500 mt-1">กรุณารอสักครู่ อย่าเพิ่งปิดหน้าต่างนี้</p>
        </div>
      </div>
    </div>
  );
}
export function ConfirmDialog({ dialog, onCancel, onConfirm }) {
  if (!dialog) return null;
  const isDanger = dialog.variant === "danger";
  const isPurple = dialog.variant === "purple";
  const btnClass = isDanger ? "bg-rose-600 hover:bg-rose-700" : isPurple ? "bg-purple-700 hover:bg-purple-800" : "bg-emerald-600 hover:bg-emerald-700";
  return (
    <div className="fixed inset-0 z-[110] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        <div className="p-5 space-y-3">
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${isPurple ? "bg-purple-100 text-purple-700" : "bg-amber-100 text-amber-700"}`}>
              <AlertCircle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-slate-900">{dialog.title}</h3>
              <p className="text-xs text-slate-600 mt-1 whitespace-pre-line leading-relaxed">{dialog.message}</p>
            </div>
          </div>
        </div>
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex gap-2.5">
          <button type="button" onClick={onCancel} className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center gap-1">
            <X className="w-4 h-4" /><span>ยกเลิก</span>
          </button>
          <button type="button" onClick={onConfirm} className={`flex-1 py-2.5 px-4 rounded-xl text-white text-xs font-bold flex items-center justify-center gap-1 shadow-sm ${btnClass}`}>
            <Check className="w-4 h-4" /><span>{dialog.confirmText || "ยืนยันดำเนินการ"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}