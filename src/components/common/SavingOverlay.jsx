import React from 'react';
import { Loader2 } from 'lucide-react';
export default function SavingOverlay({ isOpen, message }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[120] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl px-7 py-6 max-w-xs w-full text-center shadow-2xl border border-slate-200 space-y-3">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto"><Loader2 className="w-8 h-8 animate-spin" /></div>
        <div><p className="text-sm font-bold text-slate-900">{message || 'กำลังบันทึกข้อมูลลง Google Sheets...'}</p><p className="text-xs text-slate-500 mt-1">กรุณารอสักครู่ อย่าเพิ่งปิดหน้าต่างนี้</p></div>
      </div>
    </div>
  );
}