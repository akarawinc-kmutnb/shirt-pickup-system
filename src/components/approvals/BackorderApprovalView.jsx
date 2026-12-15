import React, { useState, useMemo } from 'react';
import { ShieldCheck, Clock, Search, CheckCircle2 } from 'lucide-react';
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
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 space-y-3">
        <div><h2 className="text-base font-bold text-slate-900">อนุมัติคำขอรับเสื้อรอบเก็บตก (Admin Approval)</h2><p className="text-xs text-slate-500 mt-0.5">ตรวจสอบรายการลงทะเบียนเก็บตกและกดรับรองเพื่อให้เจ้าหน้าที่จ่ายเสื้อได้</p></div>
        <div className="relative"><Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" /><input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ค้นหารหัสนักศึกษา, ชื่อ, ภาควิชา หรือไซส์เสื้อ..." className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm" /></div>
      </div>
      <div className="bg-white rounded-3xl border border-purple-200 overflow-hidden">
        <div className="px-5 py-3.5 bg-purple-50 border-b border-purple-200 flex items-center gap-2"><Clock className="w-4 h-4 text-purple-700" /><h3 className="text-sm font-bold text-purple-950">รายการรออนุมัติเก็บตก ({pendingList.length} คน)</h3></div>
        {pendingList.length === 0 ? <div className="p-8 text-center text-xs text-slate-400">ไม่มีรายการลงทะเบียนเก็บตกที่รออนุมัติในขณะนี้</div> : (
          <div className="divide-y divide-slate-100">
            {pendingList.map((s) => (
              <div key={s.studentId} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><span className="text-xs font-bold text-blue-700">{s.studentId}</span><StatusBadge status={s.status} /><span className="px-2 py-0.5 rounded-md bg-orange-100 text-orange-800 text-xs font-bold">ขอไซส์: {s.backorderSize}</span><span className="text-[11px] text-slate-400">(จองเดิม: {s.originalSize})</span></div>
                  <p className="text-sm font-bold text-slate-900">{s.fullName}</p>
                  <p className="text-xs text-slate-500">{s.department} • {s.major} | หมายเหตุ: {s.backorderNote || '-'}</p>
                </div>
                <button type="button" onClick={() => onApproveBackorder(s.studentId)} className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shrink-0"><ShieldCheck className="w-4 h-4" /><span>อนุมัติคำขอนี้</span></button>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600" /><h3 className="text-sm font-bold text-slate-800">อนุมัติแล้ว / รอนักศึกษามารับเสื้อ ({approvedList.length} คน)</h3></div>
        <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
          {approvedList.map((s) => (
            <div key={s.studentId} className="p-3.5 px-5 flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0"><div className="flex flex-wrap items-center gap-1.5"><span className="font-bold text-blue-700">{s.studentId}</span><StatusBadge status={s.status} /></div><p className="font-semibold text-slate-800 mt-0.5 truncate">{s.fullName}</p><p className="text-[11px] text-slate-500">{s.department} • {s.major}</p></div>
              <span className="px-2.5 py-1 rounded-lg bg-orange-50 border border-orange-200 text-orange-800 font-bold shrink-0 whitespace-nowrap">ไซส์เก็บตก: {s.backorderSize}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}