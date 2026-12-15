import React, { useState, useMemo } from 'react';
import { CheckCircle2, Clock, Search, ShieldCheck } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
export default function BackorderApprovalView({ students, onApproveBackorder }) {
  const [query, setQuery] = useState('');
  const pendingList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => s.status === 'backorder_pending' && (!q || s.studentId.toLowerCase().includes(q) || s.fullName.toLowerCase().includes(q) || s.department.toLowerCase().includes(q) || (s.backorderSize || '').toLowerCase().includes(q)));
  }, [students, query]);
  const approvedList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => s.status === 'backorder' && (!q || s.studentId.toLowerCase().includes(q) || s.fullName.toLowerCase().includes(q)));
  }, [students, query]);
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5">
        <h2 className="text-base font-bold text-slate-900">อนุมัติคำขอรับเสื้อรอบเก็บตก (Admin Approval)</h2>
        <p className="text-xs text-slate-500 mt-0.5">ตรวจสอบรายการลงทะเบียนเก็บตกและกดรับรองเพื่อให้เจ้าหน้าที่จ่ายเสื้อได้</p>
        <div className="relative mt-3">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ค้นหารหัสนักศึกษา, ชื่อ, ภาควิชา หรือไซส์เสื้อ..." className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-300 text-xs" />
        </div>
      </div>
      <div className="bg-white rounded-3xl border border-purple-200 overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 bg-purple-50 border-b border-purple-100 flex items-center justify-between">
          <h3 className="text-xs sm:text-sm font-bold text-purple-950 flex items-center gap-2"><Clock className="w-4 h-4 text-purple-600 shrink-0" /><span>รายการรออนุมัติเก็บตก ({pendingList.length} คน)</span></h3>
        </div>
        <div className="divide-y divide-slate-100">
          {pendingList.length === 0 ? (<p className="p-8 text-center text-xs text-slate-400">ไม่มีรายการลงทะเบียนเก็บตกที่รออนุมัติในขณะนี้</p>) : (
            pendingList.map((s) => (
              <div key={s.studentId} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-purple-50/30">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap"><span className="text-xs font-bold text-blue-700">{s.studentId}</span><StatusBadge status={s.status} /><span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-orange-100 text-orange-800 whitespace-nowrap">ขอรับไซส์: {s.backorderSize}</span></div>
                  <p className="text-sm font-bold text-slate-900 mt-1">{s.fullName}</p>
                  <p className="text-[11px] text-slate-500">{s.department} • {s.major} | ไซส์จองเดิม: {s.originalSize}</p>
                  {s.backorderNote && <p className="text-xs text-slate-700 bg-slate-100 px-2.5 py-1.5 rounded-xl mt-1.5">หมายเหตุ: {s.backorderNote}</p>}
                </div>
                <button type="button" onClick={() => onApproveBackorder(s.studentId)} className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap">
                  <ShieldCheck className="w-4 h-4" /><span>อนุมัติคำขอเก็บตก</span>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100">
          <h3 className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /><span>อนุมัติแล้ว / รอนักศึกษามารับเสื้อ ({approvedList.length} คน)</span></h3>
        </div>
        <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
          {approvedList.length === 0 ? (<p className="p-6 text-center text-xs text-slate-400">ยังไม่มีรายการที่อนุมัติแล้ว</p>) : (
            approvedList.map((s) => (
              <div key={s.studentId} className="px-4 py-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap"><span className="text-xs font-bold text-blue-700">{s.studentId}</span><StatusBadge status={s.status} /></div>
                  <p className="text-xs font-bold text-slate-900 mt-0.5 truncate">{s.fullName}</p>
                  <p className="text-[10px] text-slate-500 truncate">{s.department} • {s.major}</p>
                </div>
                <span className="text-xs font-bold text-orange-700 bg-orange-50 px-2.5 py-1 rounded-lg border border-orange-200 shrink-0 whitespace-nowrap">ไซส์เก็บตก: {s.backorderSize}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}