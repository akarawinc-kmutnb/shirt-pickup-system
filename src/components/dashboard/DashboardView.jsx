import React, { useState, useMemo } from 'react';
import { Download, Save, ShieldCheck } from 'lucide-react';
import { SHIRT_SIZES } from '../../constants/mockData';
import StatusBadge from '../common/StatusBadge';
export default function DashboardView({ students, initialStock, isAdmin, onSelectStudent, onApproveBackorder, onUpdateReserveStock }) {
  const [draftStock, setDraftStock] = useState(initialStock);
  const [editingStock, setEditingStock] = useState(false);
  const pendingApprovalList = useMemo(() => students.filter((s) => s.status === "backorder_pending"), [students]);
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
    const lines = [header.join(","), ...students.map((s) => header.map((k) => `"${String(s[k] || "").replace(/"/g, '""')}"`).join(","))];
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "shirt_report.csv"; a.click();
  };
  return (
    <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-5 space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200"><p className="text-xs text-slate-500">ทั้งหมด</p><p className="text-2xl font-bold">{students.length}</p></div>
        <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200"><p className="text-xs text-emerald-700">รับแล้ว</p><p className="text-2xl font-bold text-emerald-800">{students.filter((s) => s.status === 'picked').length}</p></div>
        <div className="bg-purple-50 p-4 rounded-2xl border border-purple-200"><p className="text-xs text-purple-700">รออนุมัติเก็บตก</p><p className="text-2xl font-bold text-purple-800">{pendingApprovalList.length}</p></div>
        <div className="bg-orange-50 p-4 rounded-2xl border border-orange-200"><p className="text-xs text-orange-700">อนุมัติเก็บตก (พร้อมรับ)</p><p className="text-2xl font-bold text-orange-800">{students.filter((s) => s.status === 'backorder').length}</p></div>
      </div>
      {pendingApprovalList.length > 0 && (
        <section className="bg-purple-50 rounded-3xl border border-purple-200 overflow-hidden">
          <div className="p-4 border-b border-purple-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-purple-950">รายการลงทะเบียนเก็บตก "รออนุมัติจาก Admin" ({pendingApprovalList.length} คน)</h3>
          </div>
          <div className="divide-y divide-purple-200/70">
            {pendingApprovalList.map((s) => (
              <div key={s.studentId} className="p-3.5 flex flex-wrap items-center justify-between gap-2 bg-white/80">
                <div onClick={() => onSelectStudent(s.studentId)} className="cursor-pointer">
                  <span className="font-mono text-xs font-bold text-purple-800 mr-2">{s.studentId}</span>
                  <span className="px-2 py-0.5 rounded-lg bg-purple-100 text-purple-900 text-xs font-bold">ขอไซส์ {s.backorderSize}</span>
                  <p className="text-sm font-bold text-slate-900">{s.fullName}</p>
                  <p className="text-[11px] text-slate-500">{s.department} • {s.major} {s.backorderNote ? `• ${s.backorderNote}` : ""}</p>
                </div>
                {isAdmin ? (
                  <button onClick={() => onApproveBackorder(s.studentId)} className="px-3.5 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold flex items-center gap-1.5"><ShieldCheck className="w-4 h-4" /><span>รับรอง / อนุมัติ</span></button>
                ) : (
                  <span className="text-xs font-semibold text-purple-700">รอ Admin รับรอง</span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
      <section className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div><h3 className="text-sm sm:text-base font-bold">ตารางสต็อก 2 ส่วน (1. จองรอบแรก vs 2. เสื้อสำรอง/เก็บตก)</h3></div>
          <div className="flex gap-2">
            {isAdmin && (!editingStock ? (
              <button onClick={() => { setDraftStock(initialStock); setEditingStock(true); }} className="px-3 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold">ตั้งจำนวนเสื้อสำรอง</button>
            ) : (
              <button onClick={() => { onUpdateReserveStock(draftStock); setEditingStock(false); }} className="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1"><Save className="w-3.5 h-3.5" /> บันทึกลงชีต</button>
            ))}
            <button onClick={exportCsv} className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1"><Download className="w-3.5 h-3.5" /> Export CSV</button>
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
        <div className="p-4 border-b font-bold text-sm">รายชื่อนักศึกษาทั้งหมด ({students.length} คน)</div>
        <div className="divide-y max-h-96 overflow-y-auto">
          {students.map((s) => (
            <div key={s.studentId} onClick={() => onSelectStudent(s.studentId)} className="p-3.5 hover:bg-slate-50 cursor-pointer flex items-center justify-between">
              <div><span className="font-mono text-xs font-bold text-blue-700 mr-2">{s.studentId}</span><StatusBadge status={s.status} /><p className="text-sm font-semibold">{s.fullName}</p><p className="text-[11px] text-slate-500">{s.department} • {s.major}</p></div>
              <div className="text-right text-xs font-bold">ไซส์ {s.originalSize}{s.backorderSize ? ` → ${s.backorderSize}` : ""}</div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}