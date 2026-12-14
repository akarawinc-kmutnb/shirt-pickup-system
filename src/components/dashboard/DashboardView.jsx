import React, { useState, useMemo } from 'react';
import { Download, X } from 'lucide-react';
import { SHIRT_SIZES } from '../../constants/mockData';
import { SoundFX } from '../../services/soundFX';
import StatusBadge from '../common/StatusBadge';

export default function DashboardView({ students, onSelectStudent, onNotify }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [majorFilter, setMajorFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const stats = useMemo(() => {
    const total = students.length;
    const picked = students.filter((s) => s.status === 'picked').length;
    const backorder = students.filter((s) => s.status === 'backorder').length;
    const pending = students.filter((s) => s.status === 'pending').length;
    return { total, picked, backorder, pending };
  }, [students]);

  const departments = useMemo(() => [...new Set(students.map((s) => s.department).filter(Boolean))].sort(), [students]);

  const availableMajors = useMemo(() => {
    const base = deptFilter === 'all' ? students : students.filter((s) => s.department === deptFilter);
    return [...new Set(base.map((s) => s.major).filter(Boolean))].sort();
  }, [students, deptFilter]);

  const sizeSummaryRows = useMemo(() => {
    return SHIRT_SIZES.map((size) => {
      const totalBooked = students.filter((s) => s.originalSize === size).length;
      const dispensed = students.filter((s) => {
        if (s.status !== 'picked') return false;
        const actual = s.backorderSize || s.originalSize;
        return actual === size;
      }).length;
      const remainingBooked = students.filter((s) => s.status === 'pending' && s.originalSize === size).length;
      const backorderDemand = students.filter((s) => s.status === 'backorder' && s.backorderSize === size).length;
      return { size, totalBooked, dispensed, remainingBooked, backorderDemand };
    });
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      const matchStatus = statusFilter === 'all' || s.status === statusFilter;
      const matchDept = deptFilter === 'all' || s.department === deptFilter;
      const matchMajor = majorFilter === 'all' || s.major === majorFilter;
      const matchQuery = !q ||
        s.studentId.toLowerCase().includes(q) ||
        s.fullName.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        s.major.toLowerCase().includes(q) ||
        s.originalSize.toLowerCase().includes(q);
      return matchStatus && matchDept && matchMajor && matchQuery;
    });
  }, [students, statusFilter, deptFilter, majorFilter, searchQuery]);

  const handleExportCSV = () => {
    const headers = ['รหัสนักศึกษา', 'ชื่อ-นามสกุล', 'ภาควิชา', 'สาขาวิชา', 'ไซส์เดิม', 'สถานะ', 'ไซส์เก็บตก', 'หมายเหตุ', 'ลายเซ็น Drive', 'ผู้ทำรายการ', 'เวลา'];
    const statusMap = { pending: 'รอรับ', picked: 'รับแล้ว', backorder: 'เก็บตก' };
    const rows = filteredStudents.map((s) => [
      s.studentId, s.fullName, s.department, s.major, s.originalSize,
      statusMap[s.status] || s.status, s.backorderSize || "-", s.backorderNote || "-",
      s.signature || "-", s.staffName || "-", s.updatedAt || "-"
    ]);
    const esc = (v) => '"' + String(v).replace(/"/g, '""') + '"';
    const csv = '\uFEFF' + [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'สรุปยอดรับเสื้อ_' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    SoundFX.playSuccessBeep();
    onNotify("ส่งออกไฟล์ CSV จำนวน " + filteredStudents.length + " รายการเรียบร้อย", "success");
  };

  return (
    <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-5 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">สรุปยอดการจ่ายเสื้อ (ข้อมูลสดจากชีต Size)</h2>
          <p className="text-xs text-slate-500">ทั้งหมด {stats.total.toLocaleString()} รายการ</p>
        </div>
        <button type="button" onClick={handleExportCSV} className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm shadow-sm transition flex items-center gap-2 self-start">
          <Download className="w-4 h-4" />
          <span>ส่งออก CSV (ตามตัวกรอง)</span>
        </button>
      </div>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-medium text-slate-500">ยอดนักศึกษาทั้งหมด</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{stats.total.toLocaleString()}</p>
        </div>
        <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200 shadow-sm">
          <p className="text-xs font-semibold text-emerald-700">รับแล้ว</p>
          <p className="text-2xl sm:text-3xl font-bold text-emerald-700 mt-1">{stats.picked.toLocaleString()}</p>
          <p className="text-[11px] text-emerald-600 mt-1">{stats.total > 0 ? Math.round((stats.picked / stats.total) * 100) : 0}%</p>
        </div>
        <div className="bg-orange-50/70 p-4 rounded-2xl border border-orange-200 shadow-sm">
          <p className="text-xs font-semibold text-orange-700">เก็บตก</p>
          <p className="text-2xl sm:text-3xl font-bold text-orange-600 mt-1">{stats.backorder.toLocaleString()}</p>
        </div>
        <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200 shadow-sm">
          <p className="text-xs font-semibold text-amber-800">รอรับ</p>
          <p className="text-2xl sm:text-3xl font-bold text-amber-700 mt-1">{stats.pending.toLocaleString()}</p>
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-800">ตารางสรุปยอดแยกตามไซส์ (10 ไซส์)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] sm:text-xs font-bold text-slate-600 uppercase">
                <th className="py-3 px-4">ไซส์เสื้อ</th>
                <th className="py-3 px-4 text-right">ยอดจองในชีต</th>
                <th className="py-3 px-4 text-right text-emerald-700">รับแล้ว</th>
                <th className="py-3 px-4 text-right text-blue-700">รอรับคงเหลือ</th>
                <th className="py-3 px-4 text-right text-orange-600">ยอดเก็บตก</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {sizeSummaryRows.map((row) => (
                <tr key={row.size} className="hover:bg-slate-50/80 transition">
                  <td className="py-2.5 px-4 font-bold text-slate-900">
                    <span className="inline-block min-w-[44px] text-center py-0.5 px-2 rounded-lg bg-slate-100 border border-slate-200 text-xs">{row.size}</span>
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-600 font-medium">{row.totalBooked.toLocaleString()}</td>
                  <td className="py-2.5 px-4 text-right text-emerald-700 font-semibold">{row.dispensed.toLocaleString()}</td>
                  <td className="py-2.5 px-4 text-right text-blue-700 font-bold">{row.remainingBooked.toLocaleString()}</td>
                  <td className="py-2.5 px-4 text-right">
                    {row.backorderDemand > 0 ? <span className="px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 font-bold text-xs">{row.backorderDemand}</span> : <span className="text-slate-300">0</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-800">รายชื่อนักศึกษา (แสดงสูงสุด 100 รายการแรก)</h3>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">พบ {filteredStudents.length.toLocaleString()} รายการ</span>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {[
                { key: 'all', label: 'ทั้งหมด' },
                { key: 'pending', label: 'รอรับ' },
                { key: 'picked', label: 'รับแล้ว' },
                { key: 'backorder', label: 'เก็บตก' }
              ].map((item) => (
                <button key={item.key} type="button" onClick={() => setStatusFilter(item.key)} className={`px-3 py-1.5 rounded-lg text-xs shrink-0 transition ${statusFilter === item.key ? 'font-semibold bg-slate-900 text-white' : 'font-medium bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <div className="sm:col-span-5">
              <select value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); setMajorFilter("all"); }} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs sm:text-sm font-medium text-slate-700">
                <option value="all">ภาควิชา: ทั้งหมด ({departments.length})</option>
                {departments.map((d) => <option key={d} value={d}>ภาควิชา: {d}</option>)}
              </select>
            </div>
            <div className="sm:col-span-5">
              <select value={majorFilter} onChange={(e) => setMajorFilter(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs sm:text-sm font-medium text-slate-700">
                <option value="all">สาขาวิชา: ทั้งหมด ({availableMajors.length})</option>
                {availableMajors.map((m) => <option key={m} value={m}>สาขา: {m}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <button type="button" onClick={() => { setStatusFilter("all"); setDeptFilter("all"); setMajorFilter("all"); setSearchQuery(""); }} className="w-full h-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition flex items-center justify-center gap-1">
                <X className="w-3.5 h-3.5" />
                <span>ล้างตัวกรอง</span>
              </button>
            </div>
          </div>

          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="ค้นหารหัสนักศึกษา, ชื่อ-นามสกุล, ภาควิชา, สาขา หรือไซส์..." className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                <th className="py-3 px-4">นักศึกษา</th>
                <th className="py-3 px-3">ภาควิชา / สาขา</th>
                <th className="py-3 px-3 text-center">ไซส์</th>
                <th className="py-3 px-3">สถานะ</th>
                <th className="py-3 px-4">ผู้ทำรายการ &amp; เวลา</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {filteredStudents.slice(0, 100).map((s) => (
                <tr key={s.studentId} onClick={() => onSelectStudent(s.studentId)} className="hover:bg-emerald-50/40 cursor-pointer transition">
                  <td className="py-3 px-4">
                    <div className="text-xs font-bold text-emerald-700">{s.studentId}</div>
                    <div className="font-semibold text-slate-900">{s.fullName}</div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="text-slate-700">{s.department}</div>
                    <div className="text-[11px] text-slate-400">{s.major}</div>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 font-bold text-slate-800 text-xs">{s.originalSize}</span>
                  </td>
                  <td className="py-3 px-3">
                    <StatusBadge status={s.status} />
                    {s.backorderSize && <div className="text-[11px] text-orange-700 font-semibold mt-0.5">ขอเก็บตก: {s.backorderSize}</div>}
                  </td>
                  <td className="py-3 px-4">
                    {s.staffName ? (
                      <>
                        <div className="text-xs font-medium text-slate-800">{s.staffName}</div>
                        <div className="text-[11px] text-slate-400">{s.updatedAt}</div>
                      </>
                    ) : (
                      <span className="text-xs text-slate-400">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}