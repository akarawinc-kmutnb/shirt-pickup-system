import React, { useState, useMemo } from 'react';
import { Download, Search, Lock } from 'lucide-react';
import { SHIRT_SIZES } from '../../constants/mockData';
import StatusBadge from '../common/StatusBadge';
export default function DashboardView({ students, initialStock, isAdmin, onSaveInitialStock, onSelectStudent, onNotify }) {
  const [draftStock, setDraftStock] = useState(initialStock);
  const [sizeFilter, setSizeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [majorFilter, setMajorFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const isUnspecifiedSize = (sz) => !sz || sz === 'ยังไม่ระบุ' || sz === 'ไม่ได้กรอก';
  const departments = useMemo(() => Array.from(new Set(students.map((s) => s.department).filter(Boolean))).sort(), [students]);
  const majors = useMemo(() => Array.from(new Set(students.filter((s) => deptFilter === 'ALL' || s.department === deptFilter).map((s) => s.major).filter(Boolean))).sort(), [students, deptFilter]);
  const stats = useMemo(() => {
    const total = students.length;
    const picked = students.filter((s) => s.status === 'picked').length;
    const reservedUnpicked = students.filter((s) => s.status === 'pending' && !isUnspecifiedSize(s.originalSize)).length;
    const backorderPending = students.filter((s) => s.status === 'backorder_pending').length;
    const backorderApproved = students.filter((s) => s.status === 'backorder').length;
    const backorderUnpicked = backorderPending + backorderApproved;
    const unspecifiedNotRegistered = students.filter((s) => s.status === 'pending' && isUnspecifiedSize(s.originalSize)).length;
    const rows = SHIRT_SIZES.map((sz) => {
      const reserved1 = students.filter((s) => s.originalSize === sz).length;
      const picked1 = students.filter((s) => s.status === 'picked' && s.originalSize === sz && (!s.backorderSize || s.backorderSize === sz)).length;
      const rem1 = Math.max(0, reserved1 - picked1);
      const extraInit2 = Number(initialStock[sz] ?? 0);
      const extraDispensed2 = students.filter((s) => s.status === 'picked' && s.backorderSize === sz && (isUnspecifiedSize(s.originalSize) || s.backorderSize !== s.originalSize)).length;
      const extraRem2 = extraInit2 - extraDispensed2;
      const backorderCount = students.filter((s) => (s.status === 'backorder_pending' || s.status === 'backorder') && s.backorderSize === sz).length;
      return { sz, reserved1, picked1, rem1, extraInit2, extraDispensed2, extraRem2, backorderCount };
    });
    return { total, picked, reservedUnpicked, backorderPending, backorderApproved, backorderUnpicked, unspecifiedNotRegistered, rows };
  }, [students, initialStock]);
  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      if (sizeFilter === 'UNSPECIFIED' && !isUnspecifiedSize(s.originalSize)) return false;
      if (sizeFilter !== 'ALL' && sizeFilter !== 'UNSPECIFIED' && s.originalSize !== sizeFilter && s.backorderSize !== sizeFilter) return false;
      if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
      if (deptFilter !== 'ALL' && s.department !== deptFilter) return false;
      if (majorFilter !== 'ALL' && s.major !== majorFilter) return false;
      if (q && !s.studentId.toLowerCase().includes(q) && !s.fullName.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [students, sizeFilter, statusFilter, deptFilter, majorFilter, query]);
  const handleExportCsv = () => {
    const headers = ['รหัสนักศึกษา', 'ชื่อ-นามสกุล', 'ภาควิชา', 'สาขาวิชา', 'ไซส์จอง', 'สถานะ', 'ไซส์เก็บตก', 'หมายเหตุ', 'เวลาทำรายการ', 'ผู้ทำรายการ'];
    const rows = filteredStudents.map((s) => [s.studentId, s.fullName, s.department, s.major, s.originalSize, s.status, s.backorderSize, s.backorderNote, s.updatedAt, s.staffName]);
    const csv = '\uFEFF' + [headers, ...rows].map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' })); a.download = 'shirt_report.csv'; a.click();
    onNotify('ส่งออกไฟล์ CSV เรียบร้อย', 'success');
  };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="bg-white rounded-3xl p-4 border border-slate-200">
          <p className="text-[11px] sm:text-xs font-medium text-slate-500">นักศึกษาทั้งหมด</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">{stats.total}</p>
          <p className="text-[11px] font-semibold text-emerald-700 mt-1">รับเสื้อแล้ว {stats.picked} คน</p>
        </div>
        <div className="bg-white rounded-3xl p-4 border border-blue-200">
          <p className="text-[11px] sm:text-xs font-medium text-slate-600">จองแล้ว (ยังไม่มารับ)</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-blue-700 mt-1">{stats.reservedUnpicked}</p>
          <p className="text-[11px] text-blue-600 mt-1">รอรับจากยอดจองรอบแรก</p>
        </div>
        <div className="bg-white rounded-3xl p-4 border border-orange-200">
          <p className="text-[11px] sm:text-xs font-medium text-slate-600">ลงเก็บตก (ยังไม่มารับ)</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-orange-600 mt-1">{stats.backorderUnpicked}</p>
          <p className="text-[11px] text-orange-700 mt-1">รออนุมัติ {stats.backorderPending} • อนุมัติแล้ว {stats.backorderApproved}</p>
        </div>
        <div className="bg-white rounded-3xl p-4 border border-amber-200">
          <p className="text-[11px] sm:text-xs font-medium text-slate-600">ไม่ระบุไซส์ (ยังไม่ลงเก็บตก)</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-amber-700 mt-1">{stats.unspecifiedNotRegistered}</p>
          <p className="text-[11px] text-amber-700 mt-1">ยังไม่เคยระบุไซส์และยังไม่ลงเก็บตก</p>
        </div>
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">ตารางแยกสต็อก 2 ส่วน (ซิงก์ Google Sheets)</h3>
            {!isAdmin && (
              <p className="text-[11px] text-amber-700 flex items-center gap-1 mt-0.5"><Lock className="w-3 h-3" /><span>เฉพาะ Admin เท่านั้นที่แก้ไขจำนวนสต็อกสำรองได้</span></p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isAdmin && (
              <button type="button" onClick={() => onSaveInitialStock(draftStock)} className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold whitespace-nowrap">บันทึกสต็อกสำรอง</button>
            )}
            <button type="button" onClick={handleExportCsv} className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"><Download className="w-3.5 h-3.5" /><span>CSV</span></button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[680px]">
            <thead><tr className="bg-slate-50 border-b border-slate-200 text-slate-600"><th className="py-3 px-4 sticky left-0 bg-slate-50 z-10">ไซส์</th><th className="py-3 px-3 bg-blue-50/70">จอง(1)</th><th className="py-3 px-3 bg-blue-50/70">รับแล้ว</th><th className="py-3 px-3 bg-blue-50/70">คงเหลือ(1)</th><th className="py-3 px-3 bg-emerald-50/70">สำรองตั้งต้น(2)</th><th className="py-3 px-3 bg-emerald-50/70">จ่ายสำรอง</th><th className="py-3 px-3 bg-emerald-50/70">คงเหลือ(2)</th><th className="py-3 px-3 bg-orange-50/70">เก็บตก</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {stats.rows.map((r) => (
                <tr key={r.sz} className="hover:bg-slate-50/60">
                  <td className="py-2.5 px-4 font-bold sticky left-0 bg-white z-10">{r.sz}</td>
                  <td className="py-2.5 px-3">{r.reserved1}</td>
                  <td className="py-2.5 px-3">{r.picked1}</td>
                  <td className="py-2.5 px-3 font-bold text-blue-700">{r.rem1}</td>
                  <td className="py-2.5 px-3">
                    {isAdmin ? (
                      <input type="number" min="0" value={draftStock[r.sz] ?? r.extraInit2} onChange={(e) => setDraftStock({ ...draftStock, [r.sz]: Number(e.target.value) })} className="w-16 px-2 py-1 rounded-lg border border-slate-300 font-bold text-center" />
                    ) : (
                      <span className="font-bold text-slate-700">{r.extraInit2}</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3">{r.extraDispensed2}</td>
                  <td className="py-2.5 px-3 font-bold text-emerald-700">{r.extraRem2}</td>
                  <td className="py-2.5 px-3 font-bold text-orange-600">{r.backorderCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 space-y-2.5">
          <h3 className="text-sm sm:text-base font-bold text-slate-900">รายชื่อนักศึกษาทั้งหมด ({filteredStudents.length} / {students.length} คน)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ค้นหาชื่อ / รหัสนักศึกษา..." className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 text-xs" />
            </div>
            <select value={sizeFilter} onChange={(e) => setSizeFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
              <option value="ALL">ไซส์เสื้อ: ทั้งหมด</option>
              {SHIRT_SIZES.map((sz) => <option key={sz} value={sz}>ไซส์ {sz}</option>)}
              <option value="UNSPECIFIED">ยังไม่ระบุไซส์</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
              <option value="ALL">สถานะ: ทั้งหมด</option>
              <option value="pending">ยังไม่รับเสื้อ</option>
              <option value="picked">รับเสื้อแล้ว</option>
              <option value="backorder_pending">รออนุมัติเก็บตก</option>
              <option value="backorder">อนุมัติเก็บตกแล้ว</option>
            </select>
            <select value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); setMajorFilter('ALL'); }} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
              <option value="ALL">ภาควิชา: ทั้งหมด</option>
              {departments.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={majorFilter} onChange={(e) => setMajorFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
              <option value="ALL">สาขาวิชา: ทั้งหมด</option>
              {majors.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </div>
        <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
          {filteredStudents.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">ไม่พบรายชื่อนักศึกษาที่ตรงกับเงื่อนไขตัวกรอง</div>
          ) : (
            filteredStudents.slice(0, 150).map((s) => (
              <button key={s.studentId} type="button" onClick={() => onSelectStudent(s)} className="w-full text-left px-4 py-3 hover:bg-slate-50 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap"><span className="text-xs font-bold text-blue-700">{s.studentId}</span><StatusBadge status={s.status} /></div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900 truncate mt-0.5">{s.fullName}</p>
                  <p className="text-[11px] text-slate-500 truncate">{s.department} • {s.major}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-bold text-slate-700 whitespace-nowrap">{s.backorderSize ? `เก็บตก: ${s.backorderSize}` : `ไซส์ ${s.originalSize}`}</p>
                  {s.updatedAt && <p className="text-[10px] text-slate-400">{s.updatedAt}</p>}
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}