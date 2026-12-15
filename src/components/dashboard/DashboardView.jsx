import React, { useState, useEffect, useMemo } from 'react';
import { Download, Search } from 'lucide-react';
import { SHIRT_SIZES } from '../../constants/mockData';
import StatusBadge from '../common/StatusBadge';
export default function DashboardView({ students, initialStock, isAdmin, onSaveInitialStock, onSelectStudent, onNotify }) {
  const [draftStock, setDraftStock] = useState(initialStock);
  const [searchQuery, setSearchQuery] = useState('');
  const [sizeFilter, setSizeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [majorFilter, setMajorFilter] = useState('ALL');
  useEffect(() => { setDraftStock(initialStock); }, [initialStock]);
  const departments = useMemo(() => Array.from(new Set(students.map((s) => s.department).filter(Boolean))).sort(), [students]);
  const majors = useMemo(() => {
    const src = deptFilter === 'ALL' ? students : students.filter((s) => s.department === deptFilter);
    return Array.from(new Set(src.map((s) => s.major).filter(Boolean))).sort();
  }, [students, deptFilter]);
  const summaryStats = useMemo(() => {
    let picked = 0;
    let reservedPending = 0;
    let backorderPendingApproval = 0;
    let backorderApprovedUnpicked = 0;
    let unspecifiedNotRegistered = 0;
    students.forEach((s) => {
      const isUn = s.originalSize === 'ยังไม่ระบุ' || s.originalSize === 'ไม่ได้กรอก';
      if (s.status === 'picked') picked++;
      else if (s.status === 'backorder_pending') backorderPendingApproval++;
      else if (s.status === 'backorder') backorderApprovedUnpicked++;
      else if (s.status === 'pending') {
        if (isUn) unspecifiedNotRegistered++;
        else reservedPending++;
      }
    });
    return { picked, reservedPending, backorderPendingApproval, backorderApprovedUnpicked, backorderTotalUnpicked: backorderPendingApproval + backorderApprovedUnpicked, unspecifiedNotRegistered };
  }, [students]);
  const stockRows = useMemo(() => SHIRT_SIZES.map((sz) => {
    const reserved = students.filter((s) => s.originalSize === sz).length;
    const pickedOriginal = students.filter((s) => s.status === 'picked' && s.originalSize === sz && (!s.backorderSize || s.backorderSize === sz)).length;
    const remainingOriginal = reserved - pickedOriginal;
    const extraInit = Number(draftStock[sz] ?? 0);
    const dispensedExtra = students.filter((s) => s.status === 'picked' && s.backorderSize === sz && (s.originalSize === 'ยังไม่ระบุ' || s.backorderSize !== s.originalSize)).length;
    const remainingExtra = extraInit - dispensedExtra;
    const backorderCount = students.filter((s) => (s.status === 'backorder_pending' || s.status === 'backorder') && s.backorderSize === sz).length;
    return { sz, reserved, pickedOriginal, remainingOriginal, extraInit, dispensedExtra, remainingExtra, backorderCount };
  }), [students, draftStock]);
  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      if (q && !s.studentId.toLowerCase().includes(q) && !s.fullName.toLowerCase().includes(q)) return false;
      if (sizeFilter !== 'ALL' && s.originalSize !== sizeFilter && s.backorderSize !== sizeFilter) return false;
      if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
      if (deptFilter !== 'ALL' && s.department !== deptFilter) return false;
      if (majorFilter !== 'ALL' && s.major !== majorFilter) return false;
      return true;
    });
  }, [students, searchQuery, sizeFilter, statusFilter, deptFilter, majorFilter]);
  const handleExportCsv = () => {
    const headers = ['รหัสนักศึกษา', 'ชื่อ-นามสกุล', 'ภาควิชา', 'สาขาวิชา', 'ไซส์จอง', 'สถานะ', 'ไซส์เก็บตก', 'หมายเหตุ', 'เวลารับ', 'เจ้าหน้าที่'];
    const rows = students.map((s) => [s.studentId, s.fullName, s.department, s.major, s.originalSize, s.status, s.backorderSize, s.backorderNote, s.updatedAt, s.staffName]);
    const csv = '\uFEFF' + [headers, ...rows].map((r) => r.map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' })); a.download = 'shirt_report.csv'; a.click();
    onNotify('ส่งออกไฟล์ CSV เรียบร้อย', 'success');
  };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-xs text-slate-500 font-medium">นักศึกษาทั้งหมด</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{students.length}</p>
          <p className="text-[11px] text-emerald-700 font-semibold mt-1">รับเสื้อแล้ว {summaryStats.picked} คน</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-blue-200">
          <p className="text-xs text-slate-500 font-medium">จองแล้ว (ยังไม่มารับ)</p>
          <p className="text-2xl font-extrabold text-blue-600 mt-1">{summaryStats.reservedPending}</p>
          <p className="text-[11px] text-blue-700 font-medium mt-1">รอรับจากยอดจองรอบแรก</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-orange-200">
          <p className="text-xs text-slate-500 font-medium">ลงเก็บตก (ยังไม่มารับ)</p>
          <p className="text-2xl font-extrabold text-orange-600 mt-1">{summaryStats.backorderTotalUnpicked}</p>
          <p className="text-[11px] text-orange-800 font-medium mt-1">รออนุมัติ {summaryStats.backorderPendingApproval} • อนุมัติแล้ว {summaryStats.backorderApprovedUnpicked}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-amber-200">
          <p className="text-xs text-slate-500 font-medium">ไม่ระบุไซส์ (ยังไม่ลงเก็บตก)</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">{summaryStats.unspecifiedNotRegistered}</p>
          <p className="text-[11px] text-amber-800 font-medium mt-1">ยังไม่เคยระบุไซส์และยังไม่ลงเก็บตก</p>
        </div>
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold">ตารางแยกสต็อก 2 ส่วน (ซิงก์ Google Sheets)</h3>
            {!isAdmin && <p className="text-[11px] text-slate-500 mt-0.5">* เฉพาะสิทธิ์ Admin เท่านั้นที่สามารถแก้ไขจำนวนสต็อกสำรองได้</p>}
          </div>
          <div className="flex items-center gap-2">
            {isAdmin && <button type="button" onClick={() => onSaveInitialStock(draftStock)} className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold whitespace-nowrap">บันทึกสต็อกสำรอง</button>}
            <button type="button" onClick={handleExportCsv} className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"><Download className="w-3.5 h-3.5" /><span>CSV</span></button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[640px]">
            <thead><tr className="bg-slate-100 border-b text-slate-600"><th className="py-3 px-3 sticky left-0 bg-slate-100">ไซส์</th><th className="py-3 px-2.5 bg-blue-50/70">จอง(1)</th><th className="py-3 px-2.5 bg-blue-50/70">รับแล้ว</th><th className="py-3 px-2.5 bg-blue-50/70">คงเหลือ(1)</th><th className="py-3 px-2.5 bg-emerald-50/70">สำรองตั้งต้น(2)</th><th className="py-3 px-2.5 bg-emerald-50/70">จ่ายสำรอง</th><th className="py-3 px-2.5 bg-emerald-50/70">คงเหลือ(2)</th><th className="py-3 px-3 bg-orange-50/70">เก็บตก</th></tr></thead>
            <tbody className="divide-y">{stockRows.map((r) => (<tr key={r.sz}><td className="py-2.5 px-3 font-bold sticky left-0 bg-white">{r.sz}</td><td className="py-2.5 px-2.5">{r.reserved}</td><td className="py-2.5 px-2.5">{r.pickedOriginal}</td><td className="py-2.5 px-2.5 font-bold text-blue-700">{r.remainingOriginal}</td><td className="py-2.5 px-2.5">{isAdmin ? <input type="number" min={0} value={r.extraInit} onChange={(e) => setDraftStock({ ...draftStock, [r.sz]: Math.max(0, Number(e.target.value)) })} className="w-16 px-2 py-1 border border-emerald-300 rounded-lg font-bold bg-white" /> : <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold">{r.extraInit}</span>}</td><td className="py-2.5 px-2.5">{r.dispensedExtra}</td><td className={`py-2.5 px-2.5 font-bold ${r.remainingExtra < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>{r.remainingExtra}</td><td className="py-2.5 px-3 font-bold text-orange-600">{r.backorderCount}</td></tr>))}</tbody>
          </table>
        </div>
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b space-y-3">
          <div className="flex items-center justify-between gap-2"><h3 className="text-sm sm:text-base font-bold">รายชื่อนักศึกษาทั้งหมด ({filteredStudents.length} / {students.length} คน)</h3></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            <div className="relative sm:col-span-2 lg:col-span-1"><Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" /><input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="ค้นหาชื่อ / รหัสนักศึกษา..." className="w-full pl-8 pr-3 py-2 rounded-xl border text-xs" /></div>
            <select value={sizeFilter} onChange={(e) => setSizeFilter(e.target.value)} className="px-3 py-2 rounded-xl border text-xs bg-white"><option value="ALL">ไซส์เสื้อ: ทั้งหมด</option>{SHIRT_SIZES.map((sz) => <option key={sz} value={sz}>ไซส์ {sz}</option>)}<option value="ยังไม่ระบุ">ยังไม่ระบุ</option></select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border text-xs bg-white"><option value="ALL">สถานะ: ทั้งหมด</option><option value="pending">ยังไม่รับเสื้อ</option><option value="picked">รับเสื้อแล้ว</option><option value="backorder_pending">รออนุมัติเก็บตก</option><option value="backorder">อนุมัติเก็บตก</option></select>
            <select value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); setMajorFilter('ALL'); }} className="px-3 py-2 rounded-xl border text-xs bg-white"><option value="ALL">ภาควิชา: ทั้งหมด</option>{departments.map((d) => <option key={d} value={d}>{d}</option>)}</select>
            <select value={majorFilter} onChange={(e) => setMajorFilter(e.target.value)} className="px-3 py-2 rounded-xl border text-xs bg-white"><option value="ALL">สาขาวิชา: ทั้งหมด</option>{majors.map((m) => <option key={m} value={m}>{m}</option>)}</select>
          </div>
        </div>
        <div className="divide-y max-h-96 overflow-y-auto">
          {filteredStudents.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">ไม่พบรายชื่อนักศึกษาที่ตรงกับเงื่อนไขตัวกรอง</div>
          ) : (
            filteredStudents.map((s) => {
              const isBack = Boolean(s.backorderSize) && (s.status === 'backorder_pending' || s.status === 'backorder' || (s.status === 'picked' && (s.originalSize === 'ยังไม่ระบุ' || s.backorderSize !== s.originalSize)));
              return (
                <button key={s.studentId} type="button" onClick={() => onSelectStudent(s)} className="w-full p-3.5 px-4 hover:bg-slate-50 flex items-center justify-between gap-2 text-left text-xs">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5"><span className="font-bold text-blue-700">{s.studentId}</span><StatusBadge status={s.status} /></div>
                    <p className="font-bold text-slate-900 mt-0.5 truncate">{s.fullName}</p>
                    <p className="text-[11px] text-slate-500 truncate">{s.department} • {s.major}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`font-bold whitespace-nowrap ${isBack ? 'text-orange-600' : 'text-slate-800'}`}>{isBack ? `เก็บตก: ${s.backorderSize}` : `ไซส์ ${s.originalSize}`}</p>
                    {s.updatedAt && <p className="text-[10px] text-slate-400 whitespace-nowrap">{s.updatedAt}</p>}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}