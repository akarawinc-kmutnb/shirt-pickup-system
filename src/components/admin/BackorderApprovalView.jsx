import React from 'react';
import { ShieldCheck, CheckSquare } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';

export default function BackorderApprovalView({ students, isAdmin, onApproveBackorder, onSelectStudent }) {
  const pendingList = students.filter((s) => s.status === "backorder_pending");
  const approvedList = students.filter((s) => s.status === "backorder");

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">รายการคำขอรับเสื้อรอบเก็บตก (รออนุมัติ {pendingList.length} คน)</h2>
            <p className="text-xs text-slate-500">ต้องได้รับการอนุมัติจาก Admin ก่อนจึงจะเซ็นรับเสื้อรอบเก็บตกได้</p>
          </div>
        </div>
        {pendingList.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">ไม่มีรายการรออนุมัติเก็บตกในขณะนี้</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingList.map((s) => (
              <div key={s.studentId} className="py-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <div onClick={() => onSelectStudent(s.studentId)} className="cursor-pointer min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-blue-700">{s.studentId}</span>
                    <StatusBadge status={s.status} />
                  </div>
                  <p className="text-sm font-bold text-slate-900 mt-0.5 break-words">{s.fullName}</p>
                  <p className="text-xs text-orange-700 font-bold">ขอรับไซส์: {s.backorderSize} {s.backorderNote ? `• ${s.backorderNote}` : ""}</p>
                </div>
                {isAdmin && (
                  <button type="button" onClick={() => onApproveBackorder(s.studentId)} className="shrink-0 px-3 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap">
                    <ShieldCheck className="w-4 h-4" /><span>อนุมัติ</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5"><CheckSquare className="w-4 h-4 text-orange-600" /><span>อนุมัติเก็บตกแล้ว รอมารับเสื้อ ({approvedList.length} คน)</span></h3>
        <div className="divide-y divide-slate-100">
          {approvedList.map((s) => (
            <button key={s.studentId} type="button" onClick={() => onSelectStudent(s.studentId)} className="w-full py-2.5 flex items-center justify-between text-left hover:bg-slate-50 rounded-xl px-2">
              <div>
                <p className="text-xs font-bold text-slate-900">{s.studentId} — {s.fullName}</p>
                <p className="text-[11px] text-slate-500">{s.department} • {s.major}</p>
              </div>
              <span className="text-xs font-extrabold text-orange-600">ไซส์เก็บตก: {s.backorderSize}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}