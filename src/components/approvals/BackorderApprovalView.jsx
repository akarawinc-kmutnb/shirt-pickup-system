import React, { useState, useMemo } from 'react';
import { Search, ShieldCheck, CheckCheck, Clock, CheckCircle2 } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
export default function BackorderApprovalView({ students, isSaving, onRequestConfirm, onSelectStudent, onApproveBackorder, onApproveAllBackorders }) {
  const [query, setQuery] = useState('');
  const pendingList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => s.status === "backorder_pending" && (!q || s.studentId.toLowerCase().includes(q) || s.fullName.toLowerCase().includes(q) || s.department.toLowerCase().includes(q) || (s.backorderSize || "").toLowerCase().includes(q)));
  }, [students, query]);
  const approvedList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => s.status === "backorder" && (!q || s.studentId.toLowerCase().includes(q) || s.fullName.toLowerCase().includes(q) || s.department.toLowerCase().includes(q) || (s.backorderSize || "").toLowerCase().includes(q)));
  }, [students, query]);
  const handleApproveAllClick = () => {
    if (pendingList.length === 0 || isSaving) return;
    onRequestConfirm({
      title: "ยืนยันอนุมัติเก็บตกทั้งหมด?",
      message: `คุณกำลังจะรับรองคำขอเก็บตกทั้งหมด ${pendingList.length} รายการ\nเมื่อยืนยันแล้วนักศึกษาทั้งหมดจะสามารถเซ็นรับเสื้อได้ทันที`,
      confirmText: `อนุมัติทั้งหมด (${pendingList.length} คน)`,
      variant: "purple",
      action: () => onApproveAllBackorders(pendingList.map((s) => s.studentId))
    });
  };
  return (
    <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-5 space-y-5">
      <section className="bg-white rounded-3xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">อนุมัติคำขอลงทะเบียนเก็บตก (Admin Approval)</h2>
            <p className="text-xs text-slate-500">ตรวจสอบและรับรองไซส์เสื้อของนักศึกษาที่ไม่ได้ระบุไซส์ เพื่อเปิดให้สแกนรับเสื้อได้</p>
          </div>
          {pendingList.length > 0 && (
            <button type="button" onClick={handleApproveAllClick} disabled={isSaving} className="px-4 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <CheckCheck className="w-4 h-4" />
              <span>อนุมัติทั้งหมด ({pendingList.length} คน)</span>
            </button>
          )}
        </div>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ค้นหารหัสนักศึกษา, ชื่อ-นามสกุล, ภาควิชา หรือไซส์เสื้อ..." className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-300 bg-slate-50 text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500" />
        </div>
      </section>
      <section className="bg-white rounded-3xl border border-purple-200 overflow-hidden shadow-sm">
        <div className="px-5 py-3.5 bg-purple-50 border-b border-purple-200 flex items-center justify-between">
          <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-purple-700" /><h3 className="text-sm font-bold text-purple-950">รายการรออนุมัติเก็บตก ({pendingList.length} คน)</h3></div>
        </div>
        {pendingList.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">ไม่มีรายการที่รออนุมัติเก็บตกในขณะนี้</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingList.map((s) => (
              <div key={s.studentId} className="p-4 flex flex-wrap items-center justify-between gap-3 hover:bg-purple-50/40">
                <div onClick={() => onSelectStudent(s.studentId)} className="cursor-pointer min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-purple-800">{s.studentId}</span>
                    <StatusBadge status={s.status} />
                    <span className="px-2.5 py-0.5 rounded-lg bg-purple-100 text-purple-900 text-xs font-extrabold">ขอรับไซส์ {s.backorderSize}</span>
                  </div>
                  <p className="text-sm font-bold text-slate-900 mt-1">{s.fullName}</p>
                  <p className="text-[11px] text-slate-500">{s.department} • {s.major}</p>
                  {s.backorderNote && <p className="text-[11px] text-orange-700 mt-0.5">หมายเหตุ: {s.backorderNote}</p>}
                  <p className="text-[10px] text-slate-400 mt-0.5">บันทึกเมื่อ {s.updatedAt} • โดย {s.staffName}</p>
                </div>
                <button type="button" disabled={isSaving} onClick={() => onRequestConfirm({ title: "ยืนยันรับรองคำขอเก็บตก?", message: `อนุมัติให้นักศึกษา ${s.fullName} (${s.studentId})\nรับเสื้อรอบเก็บตก ไซส์ ${s.backorderSize}`, confirmText: "รับรอง / อนุมัติ", variant: "purple", action: () => onApproveBackorder(s.studentId) })} className="px-4 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                  <span>รับรอง / อนุมัติ</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
      <section className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 bg-orange-50/70 border-b border-slate-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-orange-600" />
          <h3 className="text-sm font-bold text-slate-800">อนุมัติแล้ว / พร้อมรับเสื้อรอบเก็บตก ({approvedList.length} คน)</h3>
        </div>
        {approvedList.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">ยังไม่มีรายการที่รอรับเสื้อรอบเก็บตก</div>
        ) : (
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {approvedList.map((s) => (
              <div key={s.studentId} onClick={() => onSelectStudent(s.studentId)} className="p-3.5 hover:bg-slate-50 cursor-pointer flex items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-bold text-blue-700 mr-2">{s.studentId}</span>
                  <StatusBadge status={s.status} />
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">{s.fullName}</p>
                  <p className="text-[11px] text-slate-500">{s.department} • {s.major}</p>
                </div>
                <span className="px-2.5 py-1 rounded-xl bg-orange-100 text-orange-900 text-xs font-extrabold">ไซส์ {s.backorderSize || s.originalSize}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}