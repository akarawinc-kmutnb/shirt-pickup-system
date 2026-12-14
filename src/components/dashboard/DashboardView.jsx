import React, { useState, useMemo } from 'react';
import { Download, X } from 'lucide-react';
import { SHIRT_SIZES } from '../../constants/mockData';
import { SoundFX } from '../../services/soundFX';
import { checkGroupAllowedToday } from '../../utils/helpers';
import StatusBadge from '../common/StatusBadge';

export default function DashboardView({ students, initialStock, distributionSettings, isAdmin, onSelectStudent, onRequestReset, onNotify }) {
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

  const departments = useMemo(() => [...new Set(students.map((s) => s.department))].sort(), [students]);

  const availableMajors = useMemo(() => {
    const base = deptFilter === 'all' ? students : students.filter((s) => s.department === deptFilter);
    return [...new Set(base.map((s) => s.major))].sort();
  }, [students, deptFilter]);

  const handleDeptChange = (val) => {
    setDeptFilter(val);
    if (val !== 'all') {
      const validMajors = new Set(students.filter((s) => s.department === val).map((s) => s.major));
      if (!validMajors.has(majorFilter)) setMajorFilter('all');
    }
  };

  const clearAllFilters = () => {
    setStatusFilter('all');
    setDeptFilter('all');
    setMajorFilter('all');
    setSearchQuery('');
    onNotify('ล้างตัวกรองทั้งหมดเรียบร้อยแล้ว', 'info');
  };

  const inventoryRows = useMemo(() => {
    return SHIRT_SIZES.map((size) => {
      const initQty = initialStock[size] || 0;
      const dispensed = students.filter((s) => {
        if (s.status !== 'picked') return false;
        const actual = s.backorderSize || s.originalSize;
        return actual === size;
      }).length;
      const remaining = initQty - dispensed;
      const backorderDemand = students.filter((s) => s.status === 'backorder' && s.backorderSize === size).length;
      return { size, initQty, dispensed, remaining, backorderDemand };
    });
  }, [students, initialStock]);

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
        s.originalSize.toLowerCase().includes(q) ||
        (s.backorderSize && s.backorderSize.toLowerCase().includes(q)) ||
        (s.staffName && s.staffName.toLowerCase().includes(q));
      return matchStatus && matchDept && matchMajor && matchQuery;
    });
  }, [students, statusFilter, deptFilter, majorFilter, searchQuery]);

  const handleExportCSV = () => {
    const headers = [
      'รหัสนักศึกษา', 'ชื่อ-นามสกุล', 'เบอร์โทร', 'ภาควิชา', 'สาขาวิชา',
      'สิทธิ์รับเสื้อตามรอบวัน', 'ประเภทเสื้อ', 'ไซส์เดิมที่จอง', 'สถานะ',
      'ไซส์ที่ขอในรอบเก็บตก', 'หมายเหตุเก็บตก', 'สถานะลายเซ็น', 'เวลาที่ทำรายการ',
      'เจ้าหน้าที่ผู้ทำรายการ (ชื่อ)', 'อีเมลเจ้าหน้าที่'
    ];
    const statusTextMap = {
      pending: 'ยังไม่รับเสื้อ',
      picked: 'รับเสื้อแล้ว',
      backorder: 'ลงทะเบียนเก็บตก (รอรับรอบหลัง)'
    };

    const rows = filteredStudents.map((s) => [
      s.studentId,
      s.fullName,
      s.phone,
      s.department,
      s.major,
      checkGroupAllowedToday(s, distributionSettings).allowed ? 'เปิดจ่ายตามรอบ' : 'ปิดการจ่ายประจำวัน',
      s.shirtType,
      s.originalSize,
      statusTextMap[s.status] || s.status,
      s.backorderSize || '-',
      s.backorderNote || '-',
      s.signature ? 'เซ็นชื่อรับแล้ว' : '-',
      s.updatedAt || '-',
      s.staffName || '-',
      s.staffEmail || '-'
    ]);

    const escapeCSV = (val) => '"' + String(val).replace(/"/g, '""') + '"';
    const csvContent = '\uFEFF' + [headers.map(escapeCSV).join(','), ...rows.map((r) => r.map(escapeCSV).join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'รายงานการรับเสื้อนักศึกษา_' + new Date().toISOString().slice(0, 10) + '.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    SoundFX.playSuccessBeep();
    onNotify('ส่งออกไฟล์ CSV จำนวน ' + filteredStudents.length + ' รายการ เรียบร้อยแล้ว', 'success');
  };

  return (
    <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-5 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">สรุปยอดการจ่ายเสื้อ &amp; สต็อกหน้างาน</h2>
          <p className="text-xs text-slate-500">อัปเดตข้อมูลแบบ Real-time ทันทีที่มีการสแกนหรือลงทะเบียนเก็บตก</p>
        </div>
        <button type="button" onClick={handleExportCSV} className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm shadow-sm transition flex items-center justify-center gap-2 shrink-0">
          <Download className="w-4 h-4" />
          <span>ส่งออกไฟล์ Excel (CSV)</span>
        </button>
      </div>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-medium text-slate-500">ยอดนักศึกษาทั้งหมด</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{stats.total}</p>
          <p className="text-[11px] text-slate-400 mt-1">รายชื่อในระบบ</p>
        </div>
        <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200 shadow-sm">
          <p className="text-xs font-semibold text-emerald-700">รับเสื้อแล้ว (จ่ายจริง)</p>
          <p className="text-2xl sm:text-3xl font-bold text-emerald-700 mt-1">{stats.picked}</p>
          <p className="text-[11px] text-emerald-600 mt-1">{stats.total > 0 ? Math.round((stats.picked / stats.total) * 100) : 0}% ของทั้งหมด</p>
        </div>
        <div className="bg-orange-50/70 p-4 rounded-2xl border border-orange-200 shadow-sm">
          <p className="text-xs font-semibold text-orange-700">ลงทะเบียนเก็บตก</p>
          <p className="text-2xl sm:text-3xl font-bold text-orange-600 mt-1">{stats.backorder}</p>
          <p className="text-[11px] text-orange-600/80 mt-1">รอจ่ายรอบหลัง</p>
        </div>
        <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200 shadow-sm">
          <p className="text-xs font-semibold text-amber-800">ยังไม่มาติดต่อ</p>
          <p className="text-2xl sm:text-3xl font-bold text-amber-700 mt-1">{stats.pending}</p>
          <p className="text-[11px] text-amber-600 mt-1">คงค้างหน้างาน</p>
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h3 className="text-sm font-bold text-slate-800">ตารางสรุปสต็อก &amp; ยอดเก็บตกแยกตามไซส์ (10 ไซส์)</h3>
          <span className="text-[11px] text-slate-400">* การลงทะเบียนเก็บตกจะยังไม่ตัดสต็อกหน้างานจนกว่าจะกดจ่ายรอบหลัง</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] sm:text-xs font-bold text-slate-600 uppercase">
                <th className="py-3 px-4">ไซส์เสื้อ</th>
                <th className="py-3 px-4 text-right">1. สต็อกตั้งต้น</th>
                <th className="py-3 px-4 text-right text-emerald-700">2. จ่ายออกแล้ว</th>
                <th className="py-3 px-4 text-right text-blue-700">3. คงเหลือหน้างานจริง</th>
                <th className="py-3 px-4 text-right text-orange-600">4. ยอดลงทะเบียนเก็บตก</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {inventoryRows.map((row) => (
                <tr key={row.size} className="hover:bg-slate-50/80 transition">
                  <td className="py-2.5 px-4 font-bold text-slate-900">
                    <span className="inline-block min-w-[44px] text-center py-0.5 px-2 rounded-lg bg-slate-100 border border-slate-200 text-xs">{row.size}</span>
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-600 font-medium">{row.initQty}</td>
                  <td className="py-2.5 px-4 text-right text-emerald-700 font-semibold">{row.dispensed}</td>
                  <td className="py-2.5 px-4 text-right">
                    <span className={row.remaining <= 2 ? 'text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded-md' : 'text-blue-700 font-bold'}>{row.remaining}</span>
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    {row.backorderDemand > 0 ? <span className="px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 font-bold text-xs">{row.backorderDemand}</span> : <span className="text-slate-300">0</span>}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-100/80 border-t-2 border-slate-200 font-bold text-xs sm:text-sm text-slate-800">
              <tr>
                <td className="py-3 px-4">รวมทั้งหมด (10 ไซส์)</td>
                <td className="py-3 px-4 text-right">{inventoryRows.reduce((a, b) => a + b.initQty, 0)}</td>
                <td className="py-3 px-4 text-right text-emerald-700">{inventoryRows.reduce((a, b) => a + b.dispensed, 0)}</td>
                <td className="py-3 px-4 text-right text-blue-700">{inventoryRows.reduce((a, b) => a + b.remaining, 0)}</td>
                <td className="py-3 px-4 text-right text-orange-700">{inventoryRows.reduce((a, b) => a + b.backorderDemand, 0)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-800">รายชื่อนักศึกษาและประวัติการทำรายการ</h3>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">แสดง {filteredStudents.length} / {students.length} รายการ</span>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {[
                { key: 'all', label: 'ทั้งหมด' },
                { key: 'pending', label: 'ยังไม่รับ' },
                { key: 'picked', label: 'รับแล้ว' },
                { key: 'backorder', label: 'ลงทะเบียนเก็บตก' }
              ].map((item) => (
                <button key={item.key} type="button" onClick={() => setStatusFilter(item.key)} className={`px-3 py-1.5 rounded-lg text-xs shrink-0 transition ${statusFilter === item.key ? 'font-semibold bg-slate-900 text-white' : 'font-medium bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <div className="sm:col-span-5">
              <select value={deptFilter} onChange={(e) => handleDeptChange(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-xs sm:text-sm font-medium text-slate-700">
                <option value="all">ภาควิชา: ทั้งหมด ({departments.length})</option>
                {departments.map((d) => <option key={d} value={d}>ภาควิชา: {d}</option>)}
              </select>
            </div>
            <div className="sm:col-span-5">
              <select value={majorFilter} onChange={(e) => setMajorFilter(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-xs sm:text-sm font-medium text-slate-700">
                <option value="all">สาขาวิชา: ทั้งหมด ({availableMajors.length})</option>
                {availableMajors.map((m) => <option key={m} value={m}>สาขา: {m}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <button type="button" onClick={clearAllFilters} className="w-full h-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition flex items-center justify-center gap-1">
                <X className="w-3.5 h-3.5" />
                <span>ล้างตัวกรอง</span>
              </button>
            </div>
          </div>

          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="ค้นหาในตาราง: รหัสนักศึกษา, ชื่อ-นามสกุล, ภาควิชา, ไซส์ หรือชื่อเจ้าหน้าที่..." className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                <th className="py-3 px-4">นักศึกษา</th>
                <th className="py-3 px-3">ภาควิชา / สาขา</th>
                <th className="py-3 px-3 text-center">ไซส์เดิม</th>
                <th className="py-3 px-3">สถานะปัจจุบัน</th>
                <th className="py-3 px-3 text-center">ลายเซ็นผู้รับ</th>
                <th className="py-3 px-4">เจ้าหน้าที่ผู้ทำรายการ &amp; เวลา</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {filteredStudents.length === 0 ? (
                <tr><td colSpan={6} className="py-8 text-center text-xs text-slate-400">ไม่พบข้อมูลนักศึกษาตามเงื่อนไขตัวกรองที่เลือก</td></tr>
              ) : (
                filteredStudents.map((s) => (
                  <tr key={s.studentId} onClick={() => onSelectStudent(s.studentId)} className="hover:bg-blue-50/40 cursor-pointer transition">
                    <td className="py-3 px-4">
                      <div className="text-xs font-bold text-blue-700">{s.studentId}</div>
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
                    <td className="py-3 px-3 text-center">
                      {s.signature ? (
                        <img src={s.signature} alt="ลายเซ็น" className="h-8 mx-auto object-contain bg-white rounded border border-slate-200 px-1" />
                      ) : (
                        <span className="text-[11px] text-slate-400">-</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {s.staffName ? (
                        <>
                          <div className="text-xs font-medium text-slate-800">{s.staffName}</div>
                          <div className="text-[11px] text-slate-400">{s.staffEmail} • {s.updatedAt}</div>
                        </>
                      ) : (
                        <span className="text-xs text-slate-400">- ยังไม่มีรายการ -</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <footer className="pt-4 pb-8 text-center space-y-2">
        <p className="text-[11px] text-slate-400">ระบบสแกนรับเสื้อนักศึกษา (Component-Based React) • ข้อมูลถูกบันทึกอัตโนมัติบนอุปกรณ์</p>
        {isAdmin && (
          <button type="button" onClick={onRequestReset} className="text-[11px] text-slate-400 hover:text-rose-600 underline decoration-dotted transition">
            รีเซ็ตข้อมูลทดสอบกลับเป็นค่าเริ่มต้น (Reset Demo Data)
          </button>
        )}
      </footer>
    </main>
  );
}