import React, { useState, useMemo } from 'react';
import { Download, Search, Layers } from 'lucide-react';
import { SHIRT_SIZES } from '../../constants/mockData';
export default function DepartmentSummaryView({ students, onNotify }) {
  const [groupBy, setGroupBy] = useState('department');
  const [countMode, setCountMode] = useState('all');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const allSizesWithUn = useMemo(() => [...SHIRT_SIZES, 'ยังไม่ระบุ'], []);
  const departments = useMemo(() => Array.from(new Set(students.map((s) => s.department).filter(Boolean))).sort(), [students]);
  const getEffectiveSize = (s) => {
    const isUn = !s.originalSize || s.originalSize === 'ยังไม่ระบุ' || s.originalSize === 'ไม่ได้กรอก';
    if (s.backorderSize && (s.status === 'backorder_pending' || s.status === 'backorder' || (s.status === 'picked' && (isUn || s.backorderSize !== s.originalSize)))) {
      return s.backorderSize;
    }
    return isUn ? 'ยังไม่ระบุ' : s.originalSize;
  };
  const summaryRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const map = new Map();
    students.forEach((s) => {
      if (deptFilter !== 'ALL' && s.department !== deptFilter) return;
      const key = groupBy === 'department' ? (s.department || 'ไม่ระบุภาควิชา') : `${s.department || '-'}|||${s.major || 'ไม่ระบุสาขาวิชา'}`;
      const label = groupBy === 'department' ? (s.department || 'ไม่ระบุภาควิชา') : (s.major || 'ไม่ระบุสาขาวิชา');
      const subLabel = groupBy === 'department' ? '' : (s.department || '');
      if (q && !label.toLowerCase().includes(q) && !subLabel.toLowerCase().includes(q)) return;
      if (!map.has(key)) {
        const sizes = {};
        allSizesWithUn.forEach((sz) => { sizes[sz] = 0; });
        map.set(key, { key, label, subLabel, total: 0, picked: 0, unpicked: 0, backorder: 0, sizes });
      }
      const row = map.get(key);
      row.total += 1;
      if (s.status === 'picked') row.picked += 1;
      else row.unpicked += 1;
      if (s.status === 'backorder_pending' || s.status === 'backorder') row.backorder += 1;
      const includeInSizeCell = countMode === 'all' || (countMode === 'unpicked' && s.status !== 'picked') || (countMode === 'picked' && s.status === 'picked');
      if (includeInSizeCell) {
        const effSz = getEffectiveSize(s);
        row.sizes[effSz] = (row.sizes[effSz] || 0) + 1;
      }
    });
    return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label, 'th'));
  }, [students, groupBy, countMode, deptFilter, query, allSizesWithUn]);
  const grandTotals = useMemo(() => {
    const sizes = {};
    allSizesWithUn.forEach((sz) => { sizes[sz] = 0; });
    let total = 0, picked = 0, unpicked = 0, backorder = 0;
    summaryRows.forEach((r) => {
      total += r.total; picked += r.picked; unpicked += r.unpicked; backorder += r.backorder;
      allSizesWithUn.forEach((sz) => { sizes[sz] += r.sizes[sz] || 0; });
    });
    return { total, picked, unpicked, backorder, sizes };
  }, [summaryRows, allSizesWithUn]);
  const handleExportCsv = () => {
    const headers = [groupBy === 'department' ? 'ภาควิชา' : 'สาขาวิชา', ...(groupBy === 'major' ? ['ภาควิชา'] : []), 'ทั้งหมด', 'รับแล้ว', 'ยังไม่รับ', 'เก็บตก', ...allSizesWithUn];
    const rows = summaryRows.map((r) => [r.label, ...(groupBy === 'major' ? [r.subLabel] : []), r.total, r.picked, r.unpicked, r.backorder, ...allSizesWithUn.map((sz) => r.sizes[sz] || 0)]);
    const totalRow = ['รวมทั้งหมด', ...(groupBy === 'major' ? ['-'] : []), grandTotals.total, grandTotals.picked, grandTotals.unpicked, grandTotals.backorder, ...allSizesWithUn.map((sz) => grandTotals.sizes[sz] || 0)];
    const csv = '\uFEFF' + [headers, ...rows, totalRow].map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = groupBy === 'department' ? 'summary_by_department.csv' : 'summary_by_major.csv'; a.click();
    onNotify('ส่งออกตารางสรุปไซส์รายภาค/สาขาเรียบร้อย', 'success');
  };
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2"><Layers className="w-5 h-5 text-blue-600" /><span>สรุปยอดไซส์เสื้อแยกตามภาควิชา และสาขาวิชา</span></h2>
            <p className="text-xs text-slate-500 mt-0.5">นับรวมไซส์จองและไซส์เก็บตกล่าสุดของนักศึกษาแต่ละคน</p>
          </div>
          <button type="button" onClick={handleExportCsv} className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap">
            <Download className="w-3.5 h-3.5" /><span>Export CSV</span>
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button type="button" onClick={() => setGroupBy('department')} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${groupBy === 'department' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>แยกตามภาควิชา</button>
            <button type="button" onClick={() => setGroupBy('major')} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${groupBy === 'major' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>แยกตามสาขาวิชา</button>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button type="button" onClick={() => setCountMode('all')} className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${countMode === 'all' ? 'bg-slate-800 text-white' : 'text-slate-600'}`}>ยอดทั้งหมด</button>
            <button type="button" onClick={() => setCountMode('unpicked')} className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${countMode === 'unpicked' ? 'bg-amber-600 text-white' : 'text-slate-600'}`}>ยังไม่รับเสื้อ</button>
            <button type="button" onClick={() => setCountMode('picked')} className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${countMode === 'picked' ? 'bg-emerald-600 text-white' : 'text-slate-600'}`}>รับแล้ว</button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={groupBy === 'department' ? 'ค้นหาชื่อภาควิชา...' : 'ค้นหาชื่อสาขาวิชา หรือ ภาควิชา...'} className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 text-xs" />
          </div>
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
            <option value="ALL">กรองภาควิชา: ทั้งหมด ({departments.length} ภาควิชา)</option>
            {departments.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[820px]">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-700">
                <th className="py-3 px-3.5 sticky left-0 bg-slate-100 z-10 min-w-[150px]">{groupBy === 'department' ? 'ภาควิชา' : 'สาขาวิชา'}</th>
                <th className="py-3 px-2.5 text-center bg-slate-200/60">รวม</th>
                <th className="py-3 px-2.5 text-center bg-emerald-50 text-emerald-800">รับแล้ว</th>
                <th className="py-3 px-2.5 text-center bg-amber-50 text-amber-800">ยังไม่รับ</th>
                {allSizesWithUn.map((sz) => (
                  <th key={sz} className={`py-3 px-2 text-center whitespace-nowrap ${sz === 'ยังไม่ระบุ' ? 'bg-rose-50/70 text-rose-700' : 'bg-blue-50/50 text-blue-900'}`}>{sz}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summaryRows.length === 0 ? (
                <tr><td colSpan={4 + allSizesWithUn.length} className="p-8 text-center text-slate-400">ไม่พบข้อมูลภาควิชาหรือสาขาวิชาที่ค้นหา</td></tr>
              ) : (
                summaryRows.map((r) => (
                  <tr key={r.key} className="hover:bg-slate-50/80">
                    <td className="py-2.5 px-3.5 sticky left-0 bg-white z-10 border-r border-slate-100">
                      <p className="font-bold text-slate-900">{r.label}</p>
                      {r.subLabel && <p className="text-[10px] text-slate-500">{r.subLabel}</p>}
                    </td>
                    <td className="py-2.5 px-2.5 text-center font-extrabold text-slate-900 bg-slate-50/60">{r.total}</td>
                    <td className="py-2.5 px-2.5 text-center font-bold text-emerald-700">{r.picked}</td>
                    <td className="py-2.5 px-2.5 text-center font-bold text-amber-700">{r.unpicked}</td>
                    {allSizesWithUn.map((sz) => {
                      const val = r.sizes[sz] || 0;
                      return (
                        <td key={sz} className={`py-2.5 px-2 text-center ${val > 0 ? 'font-bold text-slate-900' : 'text-slate-300'}`}>{val}</td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
            {summaryRows.length > 0 && (
              <tfoot>
                <tr className="bg-slate-900 text-white font-bold">
                  <td className="py-3 px-3.5 sticky left-0 bg-slate-900 z-10">รวมทั้งหมด ({summaryRows.length} รายการ)</td>
                  <td className="py-3 px-2.5 text-center">{grandTotals.total}</td>
                  <td className="py-3 px-2.5 text-center text-emerald-300">{grandTotals.picked}</td>
                  <td className="py-3 px-2.5 text-center text-amber-300">{grandTotals.unpicked}</td>
                  {allSizesWithUn.map((sz) => (
                    <td key={sz} className="py-3 px-2 text-center">{grandTotals.sizes[sz] || 0}</td>
                  ))}
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}