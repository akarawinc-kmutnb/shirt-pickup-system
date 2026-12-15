import React, { useState, useMemo } from 'react';
import { ShieldCheck, Clock, CheckCircle2, Search, Eye } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
export default function BackorderApprovalView({ students, onApproveBackorder, onSelectStudent }) {
  const [searchQuery, setSearchQuery] = useState('');
  const pendingList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => s.status === 'backorder_pending' && (!q || s.studentId.toLowerCase().includes(q) || s.fullName.toLowerCase().includes(q) || s.department.toLowerCase().includes(q) || (s.backorderSize || '').toLowerCase().includes(q)));
  }, [students, searchQuery]);
  const approvedList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => s.status === 'backorder' && (!q || s.studentId.toLowerCase().includes(q) || s.fullName.toLowerCase().includes(q) || s.department.toLowerCase().includes(q) || (s.backorderSize || '').toLowerCase().includes(q)));
  }, [students, searchQuery]);
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div><h2 className="text-base font-bold text-slate-900">อนุมัติคำขอรับเสื้อรอบเก็บตก (Admin Approval)</h2><p className="text-xs text-slate-500 mt-0.5">ตรวจสอบรายการลงทะเบียนเก็บตกและกดรับรองเพื่อให้เจ้าหน้าที่จ่ายเสื้อได้</p></div>
          <span className="px-3 py-1.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-800 text-xs font-bold shrink-0 whitespace-nowrap">รออนุมัติ {pendingList.length} คน</span>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="ค้นหารหัสนักศึกษา, ชื่อ, ภาควิชา หรือไซส์เสื้อ..." className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm" />
        </div>
      </div>
      <div className="bg-white rounded-3xl border border-purple-200 overflow-hidden shadow-sm">
        <div className="px-5 py-3.5 bg-purple-50 border-b border-purple-200 flex items-center gap-2"><Clock className="w-4 h-4 text-purple-700" /><h3 className="text-sm font-bold text-purple-950">รายการรออนุมัติเก็บตก ({pendingList.length} คน)</h3></div>
        {pendingList.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">ไม่มีรายการลงทะเบียนเก็บตกที่รออนุมัติในขณะนี้</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingList.map((s) => (
              <div key={s.studentId} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-purple-50/30">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap"><span className="text-sm font-bold text-blue-700">{s.studentId}</span><StatusBadge status={s.status} /><span className="px-2.5 py-0.5 rounded-lg bg-orange-100 text-orange-800 text-xs font-bold whitespace-nowrap">ขอรับไซส์: {s.backorderSize || '-'}</span></div>
                  <p className="text-sm font-semibold text-slate-900">{s.fullName}</p>
                  <p className="text-xs text-slate-500">{s.department} • {s.major} | ไซส์จองเดิม: <b>{s.originalSize}</b></p>
                  {s.backorderNote && <p className="text-xs text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg inline-block">หมายเหตุ: {s.backorderNote}</p>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" onClick={() => onSelectStudent(s.studentId)} className="py-2.5 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1 whitespace-nowrap"><Eye className="w-3.5 h-3.5" /><span>ดูข้อมูล</span></button>
                  <button type="button" onClick={() => onApproveBackorder(s.studentId)} className="py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 whitespace-nowrap"><ShieldCheck className="w-4 h-4" /><span>รับรอง / อนุมัติ</span></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600" /><h3 className="text-sm font-bold text-slate-800">อนุมัติแล้ว / รอนักศึกษามารับเสื้อ ({approvedList.length} คน)</h3></div>
        {approvedList.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">ยังไม่มีรายการที่อนุมัติแล้ว</div>
        ) : (
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {approvedList.map((s) => (
              <button key={s.studentId} type="button" onClick={() => onSelectStudent(s.studentId)} className="w-full p-3.5 hover:bg-slate-50 flex items-center justify-between gap-2 text-left">
                <div className="min-w-0"><div className="flex items-center gap-2 flex-wrap"><span className="text-xs sm:text-sm font-bold text-blue-700">{s.studentId}</span><StatusBadge status={s.status} /></div><p className="text-xs sm:text-sm font-medium text-slate-800 truncate mt-0.5">{s.fullName}</p><p className="text-[11px] text-slate-500 truncate">{s.department} • {s.major}</p></div>
                <span className="px-2.5 py-1 rounded-lg bg-orange-50 border border-orange-200 text-orange-800 font-bold text-xs shrink-0 whitespace-nowrap">ไซส์เก็บตก: {s.backorderSize}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}