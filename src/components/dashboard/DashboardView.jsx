import React, { useState, useMemo } from 'react';
import { Download, Save, Search, RotateCcw } from 'lucide-react';
import { SHIRT_SIZES } from '../../constants/mockData';
import StatusBadge from '../common/StatusBadge';
export default function DashboardView({ students, initialStock, isAdmin, isSaving, onRequestConfirm, onSelectStudent, onUpdateReserveStock }) {
  const [draftStock, setDraftStock] = useState(initialStock);
  const [editingStock, setEditingStock] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSize, setFilterSize] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterDept, setFilterDept] = useState('ALL');
  const [filterMajor, setFilterMajor] = useState('ALL');
  const departments = useMemo(() => [...new Set(students.map((s) => s.department).filter(Boolean))].sort(), [students]);
  const majors = useMemo(() => {
    const source = filterDept === "ALL" ? students : students.filter((s) => s.department === filterDept);
    return [...new Set(source.map((s) => s.major).filter(Boolean))].sort();
  }, [students, filterDept]);
  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      if (q && !s.studentId.toLowerCase().includes(q) && !s.fullName.toLowerCase().includes(q)) return false;
      if (filterSize !== "ALL" && s.originalSize !== filterSize && s.backorderSize !== filterSize) return false;
      if (filterStatus !== "ALL" && s.status !== filterStatus) return false;
      if (filterDept !== "ALL" && s.department !== filterDept) return false;
      if (filterMajor !== "ALL" && s.major !== filterMajor) return false;
      return true;
    });
  }, [students, searchQuery, filterSize, filterStatus, filterDept, filterMajor]);
  const hasActiveFilter = searchQuery.trim() !== "" || filterSize !== "ALL" || filterStatus !== "ALL" || filterDept !== "ALL" || filterMajor !== "ALL";
  const resetFilters = () => { setSearchQuery(""); setFilterSize("ALL"); setFilterStatus("ALL"); setFilterDept("ALL"); setFilterMajor("ALL"); };
  const stockRows = useMemo(() => {
    return SHIRT_SIZES.map((size) => {
      const bookedTotal = students.filter((s) => s.originalSize === size).length;
      const bookedPicked = students.filter((s) => s.status === 'picked' && s.originalSize === size && !s.backorderSize).length;
      const bookedRemaining = Math.max(0, bookedTotal - bookedPicked);
      const reserveInit = Number(initialStock[size]) || 0;
      const reserveUsed = students.filter((s) => s.status === 'picked' && s.backorderSize === size).length;
      const reserveRemaining = reserveInit - reserveUsed;
      const backorderWaiting = students.filter((s) => (s.status === 'backorder' || s.status === 'backorder_pending') && (s.backorderSize || s.originalSize) === size).length;
      return { size, bookedTotal, bookedPicked, bookedRemaining, reserveInit, reserveUsed, reserveRemaining, backorderWaiting };
    });
  }, [students, initialStock]);
  const exportCsv = () => {
    const header = ["studentId","fullName","department","major","originalSize","status","backorderSize","updatedAt","staffName"];
    const lines = [header.join(","), ...filteredStudents.map((s) => header.map((k) => `"${String(s[k] || "").replace(/"/g, '""')}"`).join(","))];
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "shirt_report.csv"; a.click();
  };
  return (
    <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-5 space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200"><p className="text-xs text-slate-500">ทั้งหมด</p><p className="text-2xl font-bold">{students.length}</p></div>
        <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200"><p className="text-xs text-emerald-700">รับแล้ว</p><p className="text-2xl font-bold text-emerald-800">{students.filter((s) => s.status === 'picked').length}</p></div>
        <div className="bg-purple-50 p-4 rounded-2xl border border-purple-200"><p className="text-xs text-purple-700">รออนุมัติเก็บตก</p><p className="text-2xl font-bold text-purple-800">{students.filter((s) => s.status === 'backorder_pending').length}</p></div>
        <div className="bg-orange-50 p-4 rounded-2xl border border-orange-200"><p className="text-xs text-orange-700">อนุมัติเก็บตก (พร้อมรับ)</p><p className="text-2xl font-bold text-orange-800">{students.filter((s) => s.status === 'backorder').length}</p></div>
      </div>
      <section className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div><h3 className="text-sm sm:text-base font-bold">ตารางสต็อก 2 ส่วน (1. จองรอบแรก vs 2. เสื้อสำรอง/เก็บตก)</h3></div>
          <div className="flex gap-2">
            {isAdmin && (!editingStock ? (
              <button onClick={() => { setDraftStock(initialStock); setEditingStock(true); }} className="px-3 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold">ตั้งจำนวนเสื้อสำรอง</button>
            ) : (
              <button disabled={isSaving} onClick={() => onRequestConfirm({ title: "ยืนยันบันทึกจำนวนเสื้อสำรอง?", message: "ต้องการบันทึกจำนวนสต็อกเสื้อสำรองตั้งต้นลงใน Google Sheets ใช่หรือไม่?", confirmText: "บันทึกลงชีต", action: () => { onUpdateReserveStock(draftStock); setEditingStock(false); } })} className="px-3 py-2 rounded-xl bg-emerald-600 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1"><Save className="w-3.5 h-3.5" /> บันทึกลงชีต</button>
            ))}
            <button onClick={exportCsv} className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1"><Download className="w-3.5 h-3.5" /> Export CSV ({filteredStudents.length})</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b text-slate-600">
              <tr><th className="p-3">ไซส์</th><th className="p-3 bg-blue-50/60">1. จองทั้งหมด</th><th className="p-3 bg-blue-50/60">รับตามจองแล้ว</th><th className="p-3 bg-blue-50/60 font-bold text-blue-900">ค้างรับ(จอง)</th><th className="p-3 bg-emerald-50/60">2. สำรองตั้งต้น</th><th className="p-3 bg-emerald-50/60">จ่ายสำรองแล้ว</th><th className="p-3 bg-emerald-50/60 font-bold text-emerald-900">สำรองคงเหลือ</th><th className="p-3 text-orange-700">ยอดเก็บตก(รวมรออนุมัติ)</th></tr>
            </thead>
            <tbody className="divide-y">
              {stockRows.map((r) => (
                <tr key={r.size}>
                  <td className="p-3 font-bold">{r.size}</td>
                  <td className="p-3 bg-blue-50/20">{r.bookedTotal}</td>
                  <td className="p-3 bg-blue-50/20">{r.bookedPicked}</td>
                  <td className="p-3 bg-blue-50/20 font-bold text-blue-800">{r.bookedRemaining}</td>
                  <td className="p-3 bg-emerald-50/20">{editingStock ? <input type="number" className="w-16 px-2 py-1 border rounded" value={draftStock[r.size] ?? 0} onChange={(e) => setDraftStock({ ...draftStock, [r.size]: Number(e.target.value) })} /> : r.reserveInit}</td>
                  <td className="p-3 bg-emerald-50/20">{r.reserveUsed}</td>
                  <td className="p-3 bg-emerald-50/20 font-bold text-emerald-800">{r.reserveRemaining}</td>
                  <td className="p-3 font-bold text-orange-600">{r.backorderWaiting}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50/70 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-sm sm:text-base text-slate-900">รายชื่อนักศึกษา ({filteredStudents.length} / {students.length} คน)</h3>
            {hasActiveFilter && (
              <button type="button" onClick={resetFilters} className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1">
                <RotateCcw className="w-3.5 h-3.5" /><span>ล้างตัวกรอง</span>
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2">
            <div className="relative sm:col-span-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="ค้นหาชื่อ-นามสกุล หรือรหัสนักศึกษา..." className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <select value={filterSize} onChange={(e) => setFilterSize(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700">
              <option value="ALL">ไซส์: ทั้งหมด</option>
              <option value="ยังไม่ระบุ">ยังไม่ระบุไซส์</option>
              {SHIRT_SIZES.map((sz) => <option key={sz} value={sz}>ไซส์ {sz}</option>)}
            </select>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700">
              <option value="ALL">สถานะ: ทั้งหมด</option>
              <option value="pending">ยังไม่รับเสื้อ</option>
              <option value="backorder_pending">รออนุมัติเก็บตก</option>
              <option value="backorder">อนุมัติเก็บตก</option>
              <option value="picked">รับเสื้อแล้ว</option>
            </select>
            <select value={filterDept} onChange={(e) => { setFilterDept(e.target.value); setFilterMajor("ALL"); }} className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700">
              <option value="ALL">ภาควิชา: ทั้งหมด</option>
              {departments.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={filterMajor} onChange={(e) => setFilterMajor(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700">
              <option value="ALL">สาขาวิชา: ทั้งหมด</option>
              {majors.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </div>
        {filteredStudents.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">ไม่พบรายชื่อนักศึกษาที่ตรงกับเงื่อนไขการค้นหา</div>
        ) : (
          <div className="divide-y max-h-[28rem] overflow-y-auto">
            {filteredStudents.map((s) => (
              <div key={s.studentId} onClick={() => onSelectStudent(s.studentId)} className="p-3.5 hover:bg-slate-50 cursor-pointer flex items-center justify-between gap-2">
                <div className="min-w-0"><span className="font-mono text-xs font-bold text-blue-700 mr-2">{s.studentId}</span><StatusBadge status={s.status} /><p className="text-sm font-semibold truncate">{s.fullName}</p><p className="text-[11px] text-slate-500">{s.department} • {s.major}</p></div>
                <div className="text-right text-xs font-bold shrink-0">ไซส์ {s.originalSize}{s.backorderSize ? ` → ${s.backorderSize}` : ""}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}