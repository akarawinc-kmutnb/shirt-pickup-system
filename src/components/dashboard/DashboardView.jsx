import React, { useMemo, useState } from 'react';
import { Download, Search, X, RotateCcw } from 'lucide-react';
import { SHIRT_SIZES } from '../../constants/mockData';
import StatusBadge from '../common/StatusBadge';
export default function DashboardView({ students, initialStock, onSaveInitialStock, onSelectStudent, onNotify }) {
  const [draftStock, setDraftStock] = useState(initialStock);
  const [filterName, setFilterName] = useState('');
  const [filterSize, setFilterSize] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterDept, setFilterDept] = useState('ALL');
  const [filterMajor, setFilterMajor] = useState('ALL');
  const stats = useMemo(() => {
    const bySize = {}; SHIRT_SIZES.forEach((sz) => { bySize[sz] = { preReserved: 0, prePicked: 0, extraPicked: 0, backorder: 0 }; });
    let picked = 0, backorder = 0, pendingApproval = 0, unspecifiedNotRegistered = 0, reservedUnpicked = 0, backorderUnpicked = 0;
    students.forEach((s) => {
      const isUn = s.originalSize === "ยังไม่ระบุ" || s.originalSize === "ไม่ได้กรอก";
      if (isUn && s.status === "pending") unspecifiedNotRegistered++;
      if (!isUn && s.status === "pending") reservedUnpicked++;
      if (s.status === "backorder" || s.status === "backorder_pending") backorderUnpicked++;
      if (s.status === "picked") picked++; else if (s.status === "backorder_pending") pendingApproval++; else if (s.status === "backorder") backorder++;
      if (bySize[s.originalSize]) { bySize[s.originalSize].preReserved++; if (s.status === "picked" && (!s.backorderSize || s.backorderSize === s.originalSize)) bySize[s.originalSize].prePicked++; }
      if (s.status === "picked" && s.backorderSize && (isUn || s.backorderSize !== s.originalSize) && bySize[s.backorderSize]) bySize[s.backorderSize].extraPicked++;
      if ((s.status === "backorder" || s.status === "backorder_pending") && s.backorderSize && bySize[s.backorderSize]) bySize[s.backorderSize].backorder++;
    });
    return { total: students.length, picked, pending: students.length - picked, backorder, pendingApproval, unspecifiedNotRegistered, reservedUnpicked, backorderUnpicked, bySize };
  }, [students]);
  const departmentsList = useMemo(() => Array.from(new Set(students.map((s) => s.department).filter(Boolean))).sort(), [students]);
  const majorsList = useMemo(() => {
    const filteredByDept = filterDept === "ALL" ? students : students.filter((s) => s.department === filterDept);
    return Array.from(new Set(filteredByDept.map((s) => s.major).filter(Boolean))).sort();
  }, [students, filterDept]);
  const filteredStudents = useMemo(() => {
    const q = filterName.trim().toLowerCase();
    return students.filter((s) => {
      if (q && !s.fullName.toLowerCase().includes(q) && !s.studentId.toLowerCase().includes(q)) return false;
      if (filterStatus !== "ALL" && s.status !== filterStatus) return false;
      if (filterDept !== "ALL" && s.department !== filterDept) return false;
      if (filterMajor !== "ALL" && s.major !== filterMajor) return false;
      if (filterSize !== "ALL") {
        if (filterSize === "UNSPECIFIED") { if (s.originalSize !== "ยังไม่ระบุ" && s.originalSize !== "ไม่ได้กรอก") return false; }
        else { const activeSize = s.backorderSize || s.originalSize; if (s.originalSize !== filterSize && activeSize !== filterSize) return false; }
      }
      return true;
    });
  }, [students, filterName, filterSize, filterStatus, filterDept, filterMajor]);
  const resetFilters = () => { setFilterName(""); setFilterSize("ALL"); setFilterStatus("ALL"); setFilterDept("ALL"); setFilterMajor("ALL"); };
  const hasActiveFilter = filterName || filterSize !== "ALL" || filterStatus !== "ALL" || filterDept !== "ALL" || filterMajor !== "ALL";
  const exportCSV = () => {
    const rows = [["รหัสนักศึกษา", "ชื่อ-นามสกุล", "ภาควิชา", "สาขาวิชา", "ไซส์จอง", "สถานะ", "ไซส์เก็บตก", "หมายเหตุ", "เวลา", "ผู้จ่าย"].join(",")];
    filteredStudents.forEach((s) => rows.push([s.studentId, s.fullName, s.department, s.major, s.originalSize, s.status, s.backorderSize, s.backorderNote, s.updatedAt, s.staffName].map((v) => `"${String(v || "").replace(/"/g, '""')}"`).join(",")));
    const blob = new Blob(["\uFEFF" + rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "shirt-report.csv"; a.click(); onNotify(`ส่งออก CSV เรียบร้อย (${filteredStudents.length} รายการ)`, "success");
  };
  return (
    <section className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-3xl p-4 border"><p className="text-xs text-slate-500">นักศึกษาทั้งหมด</p><p className="text-2xl font-extrabold text-slate-900 mt-0.5">{stats.total}</p><p className="text-[11px] text-slate-400 mt-1">รับเสื้อแล้ว {stats.picked} คน</p></div>
        <div className="bg-white rounded-3xl p-4 border border-blue-200 bg-blue-50/30"><p className="text-xs font-semibold text-blue-800">จองแล้ว (ยังไม่มารับ)</p><p className="text-2xl font-extrabold text-blue-700 mt-0.5">{stats.reservedUnpicked}</p><p className="text-[11px] text-blue-600/80 mt-1">รอรับจากยอดจองรอบแรก</p></div>
        <div className="bg-white rounded-3xl p-4 border border-orange-200 bg-orange-50/30"><p className="text-xs font-semibold text-orange-800">ลงเก็บตก (ยังไม่มารับ)</p><p className="text-2xl font-extrabold text-orange-700 mt-0.5">{stats.backorderUnpicked}</p><p className="text-[11px] text-orange-700/80 mt-1">รออนุมัติ {stats.pendingApproval} • อนุมัติแล้ว {stats.backorder}</p></div>
        <div className="bg-white rounded-3xl p-4 border border-amber-200 bg-amber-50/30"><p className="text-xs font-semibold text-amber-800">ไม่ระบุไซส์ (ยังไม่ลงเก็บตก)</p><p className="text-2xl font-extrabold text-amber-700 mt-0.5">{stats.unspecifiedNotRegistered}</p><p className="text-[11px] text-amber-700/80 mt-1">ยังไม่เคยระบุไซส์และยังไม่ลงเก็บตก</p></div>
      </div>
      <div className="bg-white rounded-3xl border overflow-hidden">
        <div className="p-4 bg-slate-50 border-b flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2.5"><h3 className="text-sm font-bold text-slate-900">ตารางแยกสต็อก 2 ส่วน (ซิงก์ Google Sheets)</h3><div className="flex gap-2 shrink-0"><button onClick={() => onSaveInitialStock(draftStock)} className="flex-1 sm:flex-none py-2 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold whitespace-nowrap">บันทึกสต็อกสำรอง</button><button onClick={exportCSV} className="py-2 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1 whitespace-nowrap"><Download className="w-3.5 h-3.5" /><span>CSV</span></button></div></div>
        <div className="overflow-x-auto"><table className="w-full text-left border-collapse min-w-[680px]"><thead><tr className="bg-slate-100 text-[11px] font-bold whitespace-nowrap"><th className="py-2.5 px-3 sticky left-0 bg-slate-100 z-10">ไซส์</th><th className="py-2.5 px-3 bg-blue-50 text-blue-900">จอง(1)</th><th className="py-2.5 px-3 bg-blue-50 text-blue-900">รับแล้ว</th><th className="py-2.5 px-3 bg-blue-50 text-blue-900">คงเหลือ(1)</th><th className="py-2.5 px-3 bg-emerald-50 text-emerald-900">สำรองตั้งต้น(2)</th><th className="py-2.5 px-3 bg-emerald-50 text-emerald-900">จ่ายสำรอง</th><th className="py-2.5 px-3 bg-emerald-50 text-emerald-900">คงเหลือ(2)</th><th className="py-2.5 px-3 bg-orange-50 text-orange-900">เก็บตก</th></tr></thead><tbody className="divide-y text-xs whitespace-nowrap">{SHIRT_SIZES.map((sz) => { const d = stats.bySize[sz]; const init2 = Number(draftStock[sz] ?? 0); const rem1 = d.preReserved - d.prePicked; const rem2 = init2 - d.extraPicked; return <tr key={sz}><td className="py-2 px-3 font-bold sticky left-0 bg-white z-10 border-r border-slate-100">{sz}</td><td className="py-2 px-3">{d.preReserved}</td><td className="py-2 px-3">{d.prePicked}</td><td className="py-2 px-3 font-bold text-blue-800">{rem1}</td><td className="py-2 px-3"><input type="number" min="0" value={init2} onChange={(e) => setDraftStock({ ...draftStock, [sz]: Math.max(0, parseInt(e.target.value || "0", 10)) })} className="w-16 px-2 py-1 rounded border text-center font-bold" /></td><td className="py-2 px-3">{d.extraPicked}</td><td className={`py-2 px-3 font-bold ${rem2 <= 0 ? "text-rose-600" : "text-emerald-700"}`}>{rem2}</td><td className="py-2 px-3 font-bold text-orange-700">{d.backorder}</td></tr>; })}</tbody></table></div>
      </div>
      <div className="bg-white rounded-3xl border overflow-hidden">
        <div className="p-4 bg-slate-50 border-b space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">รายชื่อนักศึกษาทั้งหมด ({filteredStudents.length} / {students.length} คน)</h3>
            {hasActiveFilter && <button type="button" onClick={resetFilters} className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1"><RotateCcw className="w-3.5 h-3.5" /><span>ล้างตัวกรอง</span></button>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" value={filterName} onChange={(e) => setFilterName(e.target.value)} placeholder="ค้นหาชื่อ / รหัสนักศึกษา..." className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-300 bg-white text-xs" />
              {filterName && <button type="button" onClick={() => setFilterName("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"><X className="w-3.5 h-3.5" /></button>}
            </div>
            <select value={filterSize} onChange={(e) => setFilterSize(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-medium">
              <option value="ALL">ไซส์เสื้อ: ทั้งหมด</option>
              <option value="UNSPECIFIED">ยังไม่ระบุไซส์</option>
              {SHIRT_SIZES.map((sz) => <option key={sz} value={sz}>ไซส์ {sz}</option>)}
            </select>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-medium">
              <option value="ALL">สถานะ: ทั้งหมด</option>
              <option value="pending">ยังไม่รับเสื้อ</option>
              <option value="backorder_pending">รออนุมัติเก็บตก</option>
              <option value="backorder">อนุมัติเก็บตก</option>
              <option value="picked">รับเสื้อแล้ว</option>
            </select>
            <select value={filterDept} onChange={(e) => { setFilterDept(e.target.value); setFilterMajor("ALL"); }} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-medium">
              <option value="ALL">ภาควิชา: ทั้งหมด</option>
              {departmentsList.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={filterMajor} onChange={(e) => setFilterMajor(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-medium">
              <option value="ALL">สาขาวิชา: ทั้งหมด</option>
              {majorsList.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </div>
        {filteredStudents.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">ไม่พบรายชื่อนักศึกษาที่ตรงกับเงื่อนไขตัวกรอง</div>
      <div className="bg-white rounded-3xl border p-4 sm:p-5 space-y-3">
        <h3 className="text-sm sm:text-base font-bold">ตั้งค่าเงื่อนไขการรับเสื้อพิเศษ (ซิงก์ Google Sheets)</h3>
        <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-orange-50/70 border border-orange-200"><div className="min-w-0"><p className="text-xs sm:text-sm font-bold">เปิดให้รับเสื้อ "รอบเก็บตก" (Backorder Pickup)</p><p className="text-[11px] sm:text-xs text-orange-800 mt-0.5">ควบคุมการจ่ายเสื้อให้ผู้ที่ลงทะเบียนเก็บตกและได้รับการอนุมัติแล้ว</p></div><button onClick={() => onUpdateSettings({ ...settings, backorderPickupEnabled: !settings.backorderPickupEnabled })} className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 whitespace-nowrap ${settings.backorderPickupEnabled ? "bg-emerald-600 text-white" : "bg-slate-300 text-slate-700"}`}>{settings.backorderPickupEnabled ? "เปิดอยู่" : "ปิดอยู่"}</button></div>
      </div>
    </section>
  );
}