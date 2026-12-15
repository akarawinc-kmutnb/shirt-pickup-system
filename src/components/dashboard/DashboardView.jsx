import React, { useState, useEffect, useMemo } from 'react';
import { Download, Search } from 'lucide-react';
import { SHIRT_SIZES } from '../../constants/mockData';
import StatusBadge from '../common/StatusBadge';
export default function DashboardView({ students, initialStock, isAdmin, onSaveStock, onSelectStudent }) {
  const [draftStock, setDraftStock] = useState(initialStock);
  const [searchQuery, setSearchQuery] = useState('');
  const [sizeFilter, setSizeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [majorFilter, setMajorFilter] = useState('ALL');
  useEffect(() => { setDraftStock(initialStock); }, [initialStock]);
  const departments = useMemo(() => [...new Set(students.map((s) => s.department).filter(Boolean))].sort(), [students]);
  const majors = useMemo(() => [...new Set(students.filter((s) => deptFilter === 'ALL' || s.department === deptFilter).map((s) => s.major).filter(Boolean))].sort(), [students, deptFilter]);
  const stats = useMemo(() => {
    const picked = students.filter((s) => s.status === 'picked').length;
    const pendingApproval = students.filter((s) => s.status === 'backorder_pending').length;
    const approvedBackorderUnpicked = students.filter((s) => s.status === 'backorder').length;
    const backorderUnpickedTotal = pendingApproval + approvedBackorderUnpicked;
    const isUn = (sz) => !sz || sz === '-' || sz === 'ยังไม่ระบุ' || sz === 'ไม่ได้กรอก';
    const reservedUnpicked = students.filter((s) => s.status === 'pending' && !isUn(s.originalSize)).length;
    const unspecifiedUnregistered = students.filter((s) => s.status === 'pending' && isUn(s.originalSize)).length;
    return { total: students.length, picked, pendingApproval, approvedBackorderUnpicked, backorderUnpickedTotal, reservedUnpicked, unspecifiedUnregistered };
  }, [students]);
  const stockRows = useMemo(() => SHIRT_SIZES.map((size) => {
    const booked1 = students.filter((s) => s.originalSize === size).length;
    const picked1 = students.filter((s) => s.status === 'picked' && s.originalSize === size && (!s.backorderSize || s.backorderSize === size)).length;
    const rem1 = Math.max(0, booked1 - picked1);
    const init2 = Number(draftStock[size] ?? 0);
    const dispensed2 = students.filter((s) => s.status === 'picked' && s.backorderSize === size && (s.originalSize === 'ยังไม่ระบุ' || s.originalSize === 'ไม่ได้กรอก' || s.backorderSize !== s.originalSize)).length;
    const rem2 = init2 - dispensed2;
    const backorder = students.filter((s) => (s.status === 'backorder' || s.status === 'backorder_pending') && s.backorderSize === size).length;
    return { size, booked1, picked1, rem1, init2, dispensed2, rem2, backorder };
  }), [students, draftStock]);
  const filteredStudents = useMemo(() => students.filter((s) => {
    const q = searchQuery.trim().toLowerCase();
    const matchQ = !q || s.studentId.toLowerCase().includes(q) || s.fullName.toLowerCase().includes(q);
    const effectiveSz = ((s.status === 'backorder' || s.status === 'backorder_pending' || s.status === 'picked') && s.backorderSize) ? s.backorderSize : s.originalSize;
    const matchSize = sizeFilter === 'ALL' || effectiveSz === sizeFilter;
    const matchStatus = statusFilter === 'ALL' || s.status === statusFilter;
    const matchDept = deptFilter === 'ALL' || s.department === deptFilter;
    const matchMajor = majorFilter === 'ALL' || s.major === majorFilter;
    return matchQ && matchSize && matchStatus && matchDept && matchMajor;
  }), [students, searchQuery, sizeFilter, statusFilter, deptFilter, majorFilter]);
  const exportCSV = () => {
    const headers = ['รหัสนักศึกษา', 'ชื่อ-นามสกุล', 'ภาควิชา', 'สาขาวิชา', 'ไซส์จอง', 'สถานะ', 'ไซส์เก็บตก', 'เวลารับ', 'ผู้ทำรายการ'];
    const rows = filteredStudents.map((s) => [s.studentId, s.fullName, s.department, s.major, s.originalSize, s.status, s.backorderSize || '-', s.updatedAt || '-', s.staffName || '-']);
    const csv = '\uFEFF' + [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' })); a.download = 'shirt_report.csv'; a.click();
  };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 sm:p-4 rounded-3xl border border-slate-200 shadow-sm"><p className="text-[11px] sm:text-xs font-medium text-slate-500">นักศึกษาทั้งหมด</p><p className="text-2xl font-extrabold text-slate-900 mt-1">{stats.total}</p><p className="text-[11px] font-semibold text-emerald-700 mt-1">รับเสื้อแล้ว {stats.picked} คน</p></div>
        <div className="bg-white p-3.5 sm:p-4 rounded-3xl border border-blue-200 shadow-sm"><p className="text-[11px] sm:text-xs font-medium text-blue-700">จองแล้ว (ยังไม่มารับ)</p><p className="text-2xl font-extrabold text-blue-600 mt-1">{stats.reservedUnpicked}</p><p className="text-[11px] text-slate-500 mt-1">รอรับจากยอดจองรอบแรก</p></div>
        <div className="bg-white p-3.5 sm:p-4 rounded-3xl border border-orange-200 shadow-sm"><p className="text-[11px] sm:text-xs font-medium text-orange-700">ลงเก็บตก (ยังไม่มารับ)</p><p className="text-2xl font-extrabold text-orange-600 mt-1">{stats.backorderUnpickedTotal}</p><p className="text-[11px] text-orange-800/80 mt-1">รออนุมัติ {stats.pendingApproval} • อนุมัติแล้ว {stats.approvedBackorderUnpicked}</p></div>
        <div className="bg-white p-3.5 sm:p-4 rounded-3xl border border-amber-200 shadow-sm"><p className="text-[11px] sm:text-xs font-medium text-amber-700">ไม่ระบุไซส์ (ยังไม่ลงเก็บตก)</p><p className="text-2xl font-extrabold text-amber-600 mt-1">{stats.unspecifiedUnregistered}</p><p className="text-[11px] text-slate-500 mt-1">ยังไม่เคยระบุไซส์และยังไม่ลงเก็บตก</p></div>
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-sm sm:text-base font-bold text-slate-900">ตารางแยกสต็อก 2 ส่วน (ซิงก์ Google Sheets)</h3>
          <div className="flex items-center gap-2 self-end sm:self-auto">
            {isAdmin && <button onClick={() => onSaveStock(draftStock)} className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold whitespace-nowrap shrink-0">บันทึกสต็อกสำรอง</button>}
            <button onClick={exportCSV} className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"><Download className="w-3.5 h-3.5" /><span>CSV</span></button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs whitespace-nowrap">
            <thead><tr className="bg-slate-100 border-b text-slate-600"><th className="py-2.5 px-3 font-bold sticky left-0 bg-slate-100 z-10">ไซส์</th><th className="py-2.5 px-3 bg-blue-50/70">จอง(1)</th><th className="py-2.5 px-3 bg-blue-50/70">รับแล้ว</th><th className="py-2.5 px-3 bg-blue-50/70 text-blue-800">คงเหลือ(1)</th><th className="py-2.5 px-3 bg-emerald-50/70 text-emerald-800">สำรองตั้งต้น(2)</th><th className="py-2.5 px-3 bg-emerald-50/70">จ่ายสำรอง</th><th className="py-2.5 px-3 bg-emerald-50/70 text-emerald-800">คงเหลือ(2)</th><th className="py-2.5 px-3 bg-orange-50/70 text-orange-800">เก็บตก</th></tr></thead>
            <tbody className="divide-y divide-slate-100">{stockRows.map((r) => (<tr key={r.size}><td className="py-2.5 px-3 font-bold sticky left-0 bg-white z-10 border-r border-slate-100">{r.size}</td><td className="py-2.5 px-3">{r.booked1}</td><td className="py-2.5 px-3">{r.picked1}</td><td className="py-2.5 px-3 font-bold text-blue-700">{r.rem1}</td><td className="py-2 px-3">{isAdmin ? <input type="number" min="0" value={draftStock[r.size] ?? 0} onChange={(e) => setDraftStock({ ...draftStock, [r.size]: Math.max(0, parseInt(e.target.value || '0', 10)) })} className="w-14 px-2 py-1 border border-slate-300 rounded-lg font-bold text-center" /> : <span className="font-bold">{r.init2}</span>}</td><td className="py-2.5 px-3">{r.dispensed2}</td><td className={`py-2.5 px-3 font-bold ${r.rem2 < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>{r.rem2}</td><td className="py-2.5 px-3 font-bold text-orange-700">{r.backorder}</td></tr>))}</tbody>
          </table>
        </div>
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-200 space-y-2.5">
          <h3 className="text-sm sm:text-base font-bold text-slate-900">รายชื่อนักศึกษาทั้งหมด ({filteredStudents.length} / {students.length} คน)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            <div className="relative sm:col-span-2 lg:col-span-1"><Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" /><input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="ค้นหาชื่อ / รหัสนักศึกษา..." className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 text-xs" /></div>
            <select value={sizeFilter} onChange={(e) => setSizeFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"><option value="ALL">ไซส์เสื้อ: ทั้งหมด</option>{SHIRT_SIZES.map((sz) => <option key={sz} value={sz}>ไซส์ {sz}</option>)}<option value="ยังไม่ระบุ">ยังไม่ระบุ</option></select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"><option value="ALL">สถานะ: ทั้งหมด</option><option value="picked">รับเสื้อแล้ว</option><option value="pending">ยังไม่รับเสื้อ</option><option value="backorder_pending">รออนุมัติเก็บตก</option><option value="backorder">อนุมัติเก็บตก</option></select>
            <select value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); setMajorFilter('ALL'); }} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"><option value="ALL">ภาควิชา: ทั้งหมด</option>{departments.map((d) => <option key={d} value={d}>{d}</option>)}</select>
            <select value={majorFilter} onChange={(e) => setMajorFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"><option value="ALL">สาขาวิชา: ทั้งหมด</option>{majors.map((m) => <option key={m} value={m}>{m}</option>)}</select>
          </div>
        </div>
        <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
          {filteredStudents.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">ไม่พบรายชื่อนักศึกษาที่ตรงกับเงื่อนไขตัวกรอง</div>
          ) : (
            filteredStudents.map((s) => (
              <button key={s.studentId} type="button" onClick={() => onSelectStudent(s.studentId)} className="w-full p-3.5 hover:bg-slate-50 flex items-center justify-between gap-2 text-left">
                <div className="min-w-0"><div className="flex items-center gap-2 flex-wrap"><span className="font-bold text-xs sm:text-sm text-blue-700">{s.studentId}</span><StatusBadge status={s.status} /></div><p className="text-xs sm:text-sm font-medium text-slate-900 truncate mt-0.5">{s.fullName}</p><p className="text-[11px] text-slate-500 truncate">{s.department} • {s.major}</p></div>
                <div className="text-right shrink-0 whitespace-nowrap"><p className="text-xs font-bold text-slate-800">{(s.status === 'backorder' || s.status === 'backorder_pending' || (s.status === 'picked' && s.backorderSize)) ? `เก็บตก: ${s.backorderSize}` : `ไซส์ ${s.originalSize}`}</p>{s.updatedAt && <p className="text-[10px] text-slate-400 mt-0.5">{s.updatedAt}</p>}</div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}