import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
export default function ErrorAlertModal({ message, onClose }) {
  if (!message) return null;
  return (
    <div className="fixed inset-0 z-[140] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl border-2 border-rose-500">
        <div className="bg-rose-600 px-5 py-4 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0"><AlertTriangle className="w-6 h-6 text-white" /></div>
            <div><h3 className="text-base font-bold">เกิดข้อผิดพลาด / บันทึกไม่สำเร็จ!</h3><p className="text-[11px] text-rose-100">กรุณาตรวจสอบและทำรายการใหม่อีกครั้ง</p></div>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 space-y-4">
          <p className="text-sm font-semibold text-slate-800 leading-relaxed bg-rose-50 border border-rose-200 rounded-2xl p-3.5 break-words">{message}</p>
          <button type="button" onClick={onClose} className="w-full py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold shadow-md">รับทราบ / ปิดหน้าต่างนี้</button>
        </div>
      </div>
    </div>
  );
}