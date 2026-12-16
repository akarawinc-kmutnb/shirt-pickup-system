import React, { useState, useMemo } from 'react';
import { Download, Save, Search, Lock } from 'lucide-react';
import { SHIRT_SIZES } from '../../constants/mockData';
import StatusBadge from '../common/StatusBadge';

export default function DashboardView({ students, initialStock, isAdmin, onSaveInitialStock, onSelectStudent }) {
  const [draftStock, setDraftStock] = useState(initialStock);
  const [search, setSearch] = useState('');
  const [sizeFilter, setSizeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [majorFilter, setMajorFilter] = useState('ALL');

  React.useEffect(() => { setDraftStock(initialStock); }, [initialStock]);

  const stats = useMemo(() => {
    const total = students.length;
    const picked = students.filter((s) => s.status === 'picked').length;
    const regularPending = students.filter((s) => s.status === 'pending' && SHIRT_SIZES.includes(s.originalSize)).length;
    const unspecifiedSizePending = students.filter((s) => s.status === 'pending' && !SHIRT_SIZES.includes(s.originalSize)).length;
    const backorderPending = students.filter((s) => s.status === 'backorder_pending').length;
    const backorderApproved = students.filter((s) => s.status === 'backorder').length;
    const other = total - picked - regularPending - unspecifiedSizePending - backorderPending - backorderApproved;
    const pickupRate = total === 0 ? 0 : Math.round((picked / total) * 100);
    return { total, picked, regularPending, unspecifiedSizePending, backorderPending, backorderApproved, other, pickupRate };
  }, [students]);

  const sizeBreakdown = useMemo(() => {
    return SHIRT_SIZES.map((sz) => {
      const reservedTotal = students.filter((s) => s.originalSize === sz).length;
      const reservedPicked = students.filter((s) => s.status === 'picked' && s.originalSize === sz && !s.backorderSize).length;
      const reservedRemaining = reservedTotal - reservedPicked;
      const extraInitial = Number(initialStock[sz] ?? 0);
      const extraUsed = students.filter((s) => {
        const isUn = s.originalSize === 'ยังไม่ระบุ' || s.originalSize === 'ไม่ได้กรอก';
        return s.status === 'picked' && s.backorderSize === sz && (isUn || s.backorderSize !== s.originalSize);
      }).length;
      const extraRemaining = extraInitial - extraUsed;
      return { sz, reservedTotal, reservedPicked, reservedRemaining, extraInitial, extraUsed, extraRemaining };
    });
  }, [students, initialStock]);

  const departments = useMemo(() => [...new Set(students.map((s) => s.department).filter(Boolean))].sort(), [students]);
  const majors = useMemo(() => {
    const list = deptFilter === "ALL" ? students : students.filter((s) => s.department === deptFilter);
    return [...new Set(list.map((s) => s.major).filter(Boolean))].sort();
  }, [students, deptFilter]);

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (q && !s.studentId.toLowerCase().includes(q) && !s.fullName.toLowerCase().includes(q)) return false;
      const effectiveSize = s.backorderSize || s.originalSize;
      if (sizeFilter !== "ALL" && effectiveSize !== sizeFilter) return false;
      if (statusFilter !== "ALL" && s.status !== statusFilter) return false;
      if (deptFilter !== "ALL" && s.department !== deptFilter) return false;
      if (majorFilter !== "ALL" && s.major !== majorFilter) return false;
      return true;
    });
  }, [students, search, sizeFilter, statusFilter, deptFilter, majorFilter]);

  const handleExportCsv = () => {
    const headers = ['รหัสนักศึกษา', 'ชื่อ-นามสกุล', 'ภาควิชา', 'สาขาวิชา', 'ไซส์จอง', 'ไซส์เก็บตก', 'สถานะ', 'เวลารับ', 'เจ้าหน้าที่'];
    const rows = filteredList.map((s) => [s.studentId, s.fullName, s.department, s.major, s.originalSize, s.backorderSize || "-", s.status, s.updatedAt || "-", s.staffName || "-"]);
    const csv = "\uFEFF" + [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    a.download = `shirt_report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-[11px] text-slate-500 font-bold">นักศึกษาทั้งหมด</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{stats.total}</p>
          <p className="text-[10px] text-slate-500 mt-1">ยังไม่รับรวม {stats.total - stats.picked} คน</p>
        </div>
        <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200">
          <p className="text-[11px] text-emerald-700 font-bold">รับเสื้อแล้ว</p>
          <p className="text-2xl font-extrabold text-emerald-800 mt-1">{stats.picked}</p>
          <p className="text-[10px] text-emerald-700 mt-1">{stats.pickupRate}% ของนักศึกษาทั้งหมด</p>
        </div>
        <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200">
          <p className="text-[11px] text-amber-700 font-bold">รอรับตามรอบปกติ</p>
          <p className="text-2xl font-extrabold text-amber-800 mt-1">{stats.regularPending}</p>
        </div>
        <div className="bg-rose-50 p-4 rounded-2xl border border-rose-200">
          <p className="text-[11px] text-rose-700 font-bold">ไม่ได้ลงฟอร์ม</p>
          <p className="text-2xl font-extrabold text-rose-800 mt-1">{stats.unspecifiedSizePending}</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-2xl border border-purple-200">
          <p className="text-[11px] text-purple-700 font-bold">เก็บตก: รออนุมัติ</p>
          <p className="text-2xl font-extrabold text-purple-800 mt-1">{stats.backorderPending}</p>
        </div>
        <div className="bg-orange-50 p-4 rounded-2xl border border-orange-200">
          <p className="text-[11px] text-orange-700 font-bold">เก็บตก: อนุมัติแล้ว รอรับ</p>
          <p className="text-2xl font-extrabold text-orange-800 mt-1">{stats.backorderApproved}</p>
        </div>
        {stats.other > 0 && (
          <div className="bg-slate-100 p-4 rounded-2xl border border-slate-300">
            <p className="text-[11px] text-slate-600 font-bold">สถานะอื่น / ไม่ระบุ</p>
            <p className="text-2xl font-extrabold text-slate-800 mt-1">{stats.other}</p>
          </div>
        )}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">ตารางสรุปสต็อกเสื้อ 10 ไซส์</h2>
            {!isAdmin && (
              <p className="text-[11px] text-amber-700 font-semibold flex items-center gap-1 mt-0.5">
                <Lock className="w-3 h-3" /><span>เฉพาะ Admin เท่านั้นที่แก้ไขจำนวนสต็อกสำรองได้</span>
              </p>
            )}
          </div>
          {isAdmin && (
            <button type="button" onClick={() => onSaveInitialStock(draftStock)} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5">
              <Save className="w-4 h-4" /><span>บันทึกสต็อกสำรอง</span>
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[600px]">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-700">
                <th className="py-2.5 px-3">ไซส์</th>
                <th className="py-2.5 px-3 text-center">ยอดจอง(1)</th>
                <th className="py-2.5 px-3 text-center">รับตามจอง</th>
                <th className="py-2.5 px-3 text-center text-blue-700">เหลือตามจอง</th>
                <th className="py-2.5 px-3 text-center">สำรองตั้งต้น(2)</th>
                <th className="py-2.5 px-3 text-center">จ่ายสำรองแล้ว</th>
                <th className="py-2.5 px-3 text-center text-emerald-700">คงเหลือสำรอง</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sizeBreakdown.map((r) => (
                <tr key={r.sz}>
                  <td className="py-2 px-3 font-extrabold text-slate-900">{r.sz}</td>
                  <td className="py-2 px-3 text-center">{r.reservedTotal}</td>
                  <td className="py-2 px-3 text-center">{r.reservedPicked}</td>
                  <td className="py-2 px-3 text-center font-bold text-blue-700">{r.reservedRemaining}</td>
                  <td className="py-2 px-3 text-center">
                    {isAdmin ? (
                      <input type="number" min={0} value={draftStock[r.sz] ?? 0} onChange={(e) => setDraftStock((p) => ({ ...p, [r.sz]: Number(e.target.value) }))} className="w-16 px-2 py-1 rounded-lg border border-slate-300 text-center font-bold" />
                    ) : (
                      <span className="font-bold text-slate-800">{r.extraInitial}</span>
                    )}
                  </td>
                  <td className="py-2 px-3 text-center">{r.extraUsed}</td>
                  <td className={`py-2 px-3 text-center font-extrabold ${r.extraRemaining <= 0 ? "text-rose-600" : "text-emerald-700"}`}>{r.extraRemaining}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900">รายชื่อนักศึกษาทั้งหมด ({filteredList.length} / {students.length} คน)</h3>
          <button type="button" onClick={handleExportCsv} className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" /><span>Export CSV</span>
          </button>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ค้นหาชื่อ / รหัสนักศึกษา..." className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-300 text-xs" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <select value={sizeFilter} onChange={(e) => setSizeFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
            <option value="ALL">ไซส์เสื้อ: ทั้งหมด</option>
            {SHIRT_SIZES.map((sz) => <option key={sz} value={sz}>ไซส์ {sz}</option>)}
            <option value="ยังไม่ระบุ">ยังไม่ระบุ</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
            <option value="ALL">สถานะ: ทั้งหมด</option>
            <option value="pending">ยังไม่รับเสื้อ</option>
            <option value="picked">รับเสื้อแล้ว</option>
            <option value="backorder_pending">รออนุมัติเก็บตก</option>
            <option value="backorder">อนุมัติเก็บตก</option>
          </select>
          <select value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); setMajorFilter("ALL"); }} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
            <option value="ALL">ภาควิชา: ทั้งหมด</option>
            {departments.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={majorFilter} onChange={(e) => setMajorFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
            <option value="ALL">สาขาวิชา: ทั้งหมด</option>
            {majors.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div className="divide-y divide-slate-100 max-h-[460px] overflow-y-auto">
          {filteredList.map((s) => (
            <button key={s.studentId} type="button" onClick={() => onSelectStudent(s.studentId)} className="w-full py-3 px-2 hover:bg-slate-50 flex items-center justify-between gap-2 text-left rounded-xl">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-extrabold text-blue-700">{s.studentId}</span>
                  <StatusBadge status={s.status} />
                </div>
                <p className="text-sm font-bold text-slate-900 truncate mt-0.5">{s.fullName}</p>
                <p className="text-[11px] text-slate-500">{s.department} • {s.major}</p>
              </div>
              <div className="text-right shrink-0">
                <p className={`text-xs font-extrabold ${s.backorderSize ? "text-orange-600" : "text-slate-800"}`}>
                  {s.backorderSize ? `เก็บตก: ${s.backorderSize}` : `ไซส์: ${s.originalSize}`}
                </p>
                {s.updatedAt && <p className="text-[10px] text-slate-400">{s.updatedAt}</p>}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}