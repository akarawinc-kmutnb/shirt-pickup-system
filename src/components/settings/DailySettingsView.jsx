import React, { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
export default function DailySettingsView({ students, settings, onUpdateSettings }) {
  const [isDeptOpen, setIsDeptOpen] = useState(true);
  const [isMajorOpen, setIsMajorOpen] = useState(false);
  const departments = useMemo(() => Array.from(new Set(students.map((s) => s.department).filter(Boolean))).sort(), [students]);
  const majors = useMemo(() => Array.from(new Set(students.map((s) => s.major).filter(Boolean))).sort(), [students]);
  const openDeptCount = departments.filter((d) => settings.departments[d] !== false).length;
  const openMajorCount = majors.filter((m) => settings.majors[m] !== false).length;
  const setAllDepts = (val) => {
    const nextDepts = { ...settings.departments };
    departments.forEach((d) => { nextDepts[d] = val; });
    onUpdateSettings({ ...settings, departments: nextDepts });
  };
  const setAllMajors = (val) => {
    const nextMajors = { ...settings.majors };
    majors.forEach((m) => { nextMajors[m] = val; });
    onUpdateSettings({ ...settings, majors: nextMajors });
  };
  return (
    <section className="space-y-4">
      <div className="bg-white rounded-3xl border p-4 sm:p-5 space-y-3">
        <h3 className="text-sm sm:text-base font-bold">ตั้งค่าเงื่อนไขการรับเสื้อพิเศษ (ซิงก์ Google Sheets)</h3>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-orange-50/70 border border-orange-200"><div className="min-w-0"><p className="text-xs sm:text-sm font-bold text-slate-900">เปิดให้รับเสื้อ "รอบเก็บตก" (Backorder Pickup)</p><p className="text-[11px] sm:text-xs text-orange-800 mt-0.5">ควบคุมการจ่ายเสื้อให้ผู้ที่ลงทะเบียนเก็บตกและได้รับการอนุมัติแล้ว</p></div><button type="button" onClick={() => onUpdateSettings({ ...settings, backorderPickupEnabled: !settings.backorderPickupEnabled })} className={`w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 whitespace-nowrap ${settings.backorderPickupEnabled ? "bg-emerald-600 text-white" : "bg-slate-300 text-slate-700"}`}>{settings.backorderPickupEnabled ? "สถานะ: เปิดอยู่" : "สถานะ: ปิดอยู่"}</button></div>
      </div>
      <div className="bg-white rounded-3xl border overflow-hidden">
        <button type="button" onClick={() => setIsDeptOpen(!isDeptOpen)} className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-slate-50 transition">
          <div className="flex items-center gap-2.5">
            <h4 className="text-sm font-bold text-slate-900">เปิด/ปิด รายภาควิชา</h4>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 shrink-0 whitespace-nowrap">เปิด {openDeptCount}/{departments.length}</span>
          </div>
          <ChevronDown className={`w-5 h-5 text-slate-500 transition-transform duration-200 shrink-0 ${isDeptOpen ? "rotate-180" : ""}`} />
        </button>
        {isDeptOpen && (
          <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-slate-100 space-y-3">
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setAllDepts(true)} className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold whitespace-nowrap">เปิดทั้งหมด</button>
              <button type="button" onClick={() => setAllDepts(false)} className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold whitespace-nowrap">ปิดทั้งหมด</button>
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">{departments.map((d) => { const on = settings.departments[d] !== false; return <button key={d} type="button" onClick={() => onUpdateSettings({ ...settings, departments: { ...settings.departments, [d]: !on } })} className={`p-3 rounded-xl border flex justify-between items-center gap-2 text-xs font-bold transition ${on ? "bg-emerald-50 border-emerald-200 text-emerald-900" : "bg-rose-50 border-rose-200 text-rose-900"}`}><span className="truncate">{d}</span><span className="shrink-0 whitespace-nowrap">{on ? "เปิด" : "ปิด"}</span></button>; })}</div>
          </div>
        )}
      </div>
      <div className="bg-white rounded-3xl border overflow-hidden">
        <button type="button" onClick={() => setIsMajorOpen(!isMajorOpen)} className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-slate-50 transition">
          <div className="flex items-center gap-2.5">
            <h4 className="text-sm font-bold text-slate-900">เปิด/ปิด รายสาขาวิชา</h4>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 shrink-0 whitespace-nowrap">เปิด {openMajorCount}/{majors.length}</span>
          </div>
          <ChevronDown className={`w-5 h-5 text-slate-500 transition-transform duration-200 shrink-0 ${isMajorOpen ? "rotate-180" : ""}`} />
        </button>
        {isMajorOpen && (
          <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-slate-100 space-y-3">
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setAllMajors(true)} className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold whitespace-nowrap">เปิดทั้งหมด</button>
              <button type="button" onClick={() => setAllMajors(false)} className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold whitespace-nowrap">ปิดทั้งหมด</button>
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">{majors.map((m) => { const on = settings.majors[m] !== false; return <button key={m} type="button" onClick={() => onUpdateSettings({ ...settings, majors: { ...settings.majors, [m]: !on } })} className={`p-3 rounded-xl border flex justify-between items-center gap-2 text-xs font-bold transition ${on ? "bg-emerald-50 border-emerald-200 text-emerald-900" : "bg-rose-50 border-rose-200 text-rose-900"}`}><span className="truncate">{m}</span><span className="shrink-0 whitespace-nowrap">{on ? "เปิด" : "ปิด"}</span></button>; })}</div>
          </div>
        )}
      </div>
    </section>
  );
}