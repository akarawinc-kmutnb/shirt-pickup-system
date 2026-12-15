import React from 'react';
import { AlertTriangle, Check, Loader2 } from 'lucide-react';
export function ErrorAlertModal({ message, onClose }) {
  if (!message) return null;
  return (
    <div className="fixed inset-0 z-[140] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl border-2 border-rose-500">
        <div className="bg-rose-600 px-5 py-4 text-white flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0"><AlertTriangle className="w-6 h-6 text-white" /></div>
          <div><h3 className="text-base font-bold">เกิดข้อผิดพลาด / บันทึกไม่สำเร็จ!</h3><p className="text-[11px] text-rose-100">กรุณาตรวจสอบและทำรายการใหม่อีกครั้ง</p></div>
        </div>
        <div className="p-5 space-y-4">
          <p className="text-sm font-semibold text-slate-800 leading-relaxed bg-rose-50 border border-rose-200 rounded-2xl p-3.5 whitespace-pre-line">{message}</p>
          <button type="button" onClick={onClose} className="w-full py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold shadow-md">รับทราบ / ปิดหน้าต่างนี้</button>
        </div>
      </div>
    </div>
  );
}
export function SavingOverlay({ isSaving, text }) {
  if (!isSaving) return null;
  return (
    <div className="fixed inset-0 z-[120] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl px-7 py-6 max-w-xs w-full text-center shadow-2xl border border-slate-200 space-y-3">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto"><Loader2 className="w-8 h-8 animate-spin" /></div>
        <div><p className="text-sm font-bold text-slate-900">{text || "กำลังบันทึกข้อมูลลง Google Sheets..."}</p><p className="text-xs text-slate-500 mt-1">กรุณารอสักครู่ อย่าเพิ่งปิดหน้าต่างนี้</p></div>
      </div>
    </div>
  );
}
export function ConfirmDialog({ dialog, onConfirm, onCancel }) {
  if (!dialog) return null;
  return (
    <div className="fixed inset-0 z-[110] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl border border-slate-200">
        <div className="p-5 flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0"><AlertTriangle className="w-5 h-5" /></div>
          <div className="min-w-0 flex-1"><h3 className="text-base font-bold text-slate-900">{dialog.title}</h3><p className="text-xs text-slate-600 mt-1.5 whitespace-pre-line leading-relaxed">{dialog.message}</p></div>
        </div>
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex gap-2.5">
          <button type="button" onClick={onCancel} className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold">ยกเลิก</button>
          <button type="button" onClick={onConfirm} className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"><Check className="w-4 h-4" /><span>{dialog.confirmLabel || "ยืนยัน"}</span></button>
        </div>
      </div>
    </div>
  );
}