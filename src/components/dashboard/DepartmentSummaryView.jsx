import React, { useState, useMemo } from 'react';
import { Download, Search } from 'lucide-react';
import { SHIRT_SIZES } from '../../constants/mockData';

export default function DepartmentSummaryView({ students }) {
  const [groupBy, setGroupBy] = useState('department');
  const [countMode, setCountMode] = useState('all');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');

  const ALL_COLS = [...SHIRT_SIZES, 'ยังไม่ระบุ'];
  const departments = useMemo(() => [...new Set(students.map((s) => s.department).filter(Boolean))].sort(), [students]);

  const summaryRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const map = new Map();
    students.forEach((s) => {
      if (deptFilter !== "ALL" && s.department !== deptFilter) return;
      const label = groupBy === "department" ? (s.department || "ไม่ระบุภาควิชา") : (s.major || "ไม่ระบุสาขาวิชา");
      const subLabel = groupBy === "department" ? "" : `ภาควิชา ${s.department || "-"}`;
      if (q && !label.toLowerCase().includes(q) && !(s.department || "").toLowerCase().includes(q)) return;
      if (!map.has(label)) {
        const sizes = {};
        ALL_COLS.forEach((sz) => { sizes[sz] = 0; });
        map.set(label, { label, subLabel, total: 0, picked: 0, unpicked: 0, sizes });
      }
      const row = map.get(label);
      row.total += 1;
      if (s.status === "picked") row.picked += 1; else row.unpicked += 1;
      const includeInSize =
        countMode === "all" ||
        (countMode === "picked" && s.status === "picked") ||
        (countMode === "unpicked" && s.status !== "picked");
      if (includeInSize) {
        const effSize = s.backorderSize || (ALL_COLS.includes(s.originalSize) ? s.originalSize : "ยังไม่ระบุ");
        row.sizes[effSize] = (row.sizes[effSize] || 0) + 1;
      }
    });
    return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [students, groupBy, countMode, search, deptFilter]);

  const totals = useMemo(() => {
    const t = { total: 0, picked: 0, unpicked: 0, sizes: {} };
    ALL_COLS.forEach((sz) => { t.sizes[sz] = 0; });
    summaryRows.forEach((r) => {
      t.total += r.total; t.picked += r.picked; t.unpicked += r.unpicked;
      ALL_COLS.forEach((sz) => { t.sizes[sz] += r.sizes[sz] || 0; });
    });
    return t;
  }, [summaryRows]);

  const handleExportCsv = () => {
    const headers = [groupBy === "department" ? "ภาควิชา" : "สาขาวิชา", "รวมทั้งหมด", "รับแล้ว", "ยังไม่รับ", ...ALL_COLS];
    const rows = summaryRows.map((r) => [r.label, r.total, r.picked, r.unpicked, ...ALL_COLS.map((sz) => r.sizes[sz] || 0)]);
    const csv = "\uFEFF" + [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    a.download = `summary_${groupBy}_${countMode}.csv`;
    a.click();
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">สรุปยอดไซส์เสื้อแยกตามภาควิชา และสาขาวิชา</h2>
            <p className="text-xs text-slate-500">นับรวมไซส์จองและไซส์เก็บตกล่าสุดของนักศึกษาแต่ละคน</p>
          </div>
          <button type="button" onClick={handleExportCsv} className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" /><span>Export CSV</span>
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button type="button" onClick={() => setGroupBy("department")} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${groupBy === "department" ? "bg-blue-600 text-white shadow-xs" : "text-slate-600"}`}>แยกตามภาควิชา</button>
            <button type="button" onClick={() => setGroupBy("major")} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${groupBy === "major" ? "bg-blue-600 text-white shadow-xs" : "text-slate-600"}`}>แยกตามสาขาวิชา</button>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button type="button" onClick={() => setCountMode("all")} className={`px-2.5 py-1.5 rounded-lg text-xs font-bold ${countMode === "all" ? "bg-slate-800 text-white" : "text-slate-600"}`}>ยอดทั้งหมด</button>
            <button type="button" onClick={() => setCountMode("unpicked")} className={`px-2.5 py-1.5 rounded-lg text-xs font-bold ${countMode === "unpicked" ? "bg-amber-600 text-white" : "text-slate-600"}`}>ยังไม่รับเสื้อ</button>
            <button type="button" onClick={() => setCountMode("picked")} className={`px-2.5 py-1.5 rounded-lg text-xs font-bold ${countMode === "picked" ? "bg-emerald-600 text-white" : "text-slate-600"}`}>รับแล้ว</button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ค้นหาชื่อภาควิชา หรือ สาขาวิชา..." className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-xs" />
          </div>
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
            <option value="ALL">กรองภาควิชา: ทั้งหมด</option>
            {departments.map((d) => <option key={d} value={d}>ภาควิชา {d}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[820px]">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-700">
                <th className="py-3 px-3.5 sticky left-0 bg-slate-100 z-10 min-w-[140px]">{groupBy === "department" ? "ภาควิชา" : "สาขาวิชา"}</th>
                <th className="py-3 px-2.5 text-center bg-slate-200/60">รวม</th>
                <th className="py-3 px-2.5 text-center bg-emerald-50 text-emerald-800">รับแล้ว</th>
                <th className="py-3 px-2.5 text-center bg-amber-50 text-amber-800">ยังไม่รับ</th>
                {ALL_COLS.map((sz) => (
                  <th key={sz} className={`py-3 px-2 text-center whitespace-nowrap ${sz === "ยังไม่ระบุ" ? "bg-rose-50/70 text-rose-700" : "bg-blue-50/50 text-blue-900"}`}>{sz}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summaryRows.map((r) => (
                <tr key={r.label} className="hover:bg-slate-50/80">
                  <td className="py-2.5 px-3.5 sticky left-0 bg-white z-10 border-r border-slate-100">
                    <p className="font-bold text-slate-900">{r.label}</p>
                    {r.subLabel && <p className="text-[10px] text-slate-500">{r.subLabel}</p>}
                  </td>
                  <td className="py-2.5 px-2.5 text-center font-extrabold text-slate-900 bg-slate-50/60">{r.total}</td>
                  <td className="py-2.5 px-2.5 text-center font-bold text-emerald-700">{r.picked}</td>
                  <td className="py-2.5 px-2.5 text-center font-bold text-amber-700">{r.unpicked}</td>
                  {ALL_COLS.map((sz) => {
                    const val = r.sizes[sz] || 0;
                    return <td key={sz} className={`py-2.5 px-2 text-center ${val > 0 ? "font-bold text-slate-900" : "text-slate-300"}`}>{val}</td>;
                  })}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-900 text-white font-bold">
                <td className="py-3 px-3.5 sticky left-0 bg-slate-900 z-10">รวมทั้งหมด ({summaryRows.length} รายการ)</td>
                <td className="py-3 px-2.5 text-center">{totals.total}</td>
                <td className="py-3 px-2.5 text-center text-emerald-300">{totals.picked}</td>
                <td className="py-3 px-2.5 text-center text-amber-300">{totals.unpicked}</td>
                {ALL_COLS.map((sz) => <td key={sz} className="py-3 px-2 text-center">{totals.sizes[sz]}</td>)}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}