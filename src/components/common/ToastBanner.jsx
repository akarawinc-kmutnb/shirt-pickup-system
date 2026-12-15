import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
export default function ToastBanner({ toasts, onDismiss }) {
  const styleMap = {
    success: 'bg-emerald-900/95 text-white border-emerald-500',
    warning: 'bg-orange-900/95 text-white border-orange-500',
    info: 'bg-slate-900/95 text-white border-slate-600'
  };
  const errorToasts = toasts.filter((t) => t.type === 'error');
  const normalToasts = toasts.filter((t) => t.type !== 'error');
  const activeError = errorToasts[errorToasts.length - 1];
  return (
    <>
      {normalToasts.length > 0 && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] w-[92%] max-w-md pointer-events-none flex flex-col gap-2">
          {normalToasts.map((t) => (
            <div key={t.id} className={`px-4 py-3 rounded-2xl border shadow-xl text-xs sm:text-sm font-medium ${styleMap[t.type] || styleMap.info}`}>
              {t.message}
            </div>
          ))}
        </div>
      )}
      {activeError && (
        <div className="fixed inset-0 z-[140] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl border-2 border-rose-500">
            <div className="bg-rose-600 px-5 py-4 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0"><AlertTriangle className="w-6 h-6 text-white" /></div>
                <div><h3 className="text-base font-bold">เกิดข้อผิดพลาด / บันทึกไม่สำเร็จ!</h3><p className="text-[11px] text-rose-100">กรุณาตรวจสอบและทำรายการใหม่อีกครั้ง</p></div>
              </div>
              {onDismiss && <button type="button" onClick={() => onDismiss(activeError.id)} className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white"><X className="w-4 h-4" /></button>}
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm font-semibold text-slate-800 leading-relaxed bg-rose-50 border border-rose-200 rounded-2xl p-3.5">{activeError.message}</p>
              <button type="button" onClick={() => onDismiss && onDismiss(activeError.id)} className="w-full py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold shadow-md">รับทราบ / ปิดหน้าต่างนี้</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}