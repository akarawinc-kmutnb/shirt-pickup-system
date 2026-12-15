import React, { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
export default function DailySettingsView({ students, settings, onUpdateSettings }) {
  const [isDeptOpen, setIsDeptOpen] = useState(true);
  const [isMajorOpen, setIsMajorOpen] = useState(true);
  const departments = useMemo(() => [...new Set(students.map((s) => s.department))].sort(), [students]);
  const majorsByDept = useMemo(() => {
    const map = {};
    students.forEach((s) => { if (!map[s.department]) map[s.department] = new Set(); map[s.department].add(s.major); });
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b)).map(([dept, set]) => ({ dept, majors: [...set].sort() }));
  }, [students]);
  const allMajors = useMemo(() => [...new Set(students.map((s) => s.major))], [students]);
  const openDeptCount = departments.filter((d) => settings.departments[d] !== false).length;
  const openMajorCount = allMajors.filter((m) => settings.majors[m] !== false).length;
  const toggleDept = (d) => onUpdateSettings({ ...settings, departments: { ...settings.departments, [d]: !(settings.departments[d] !== false) } });
  const toggleMajor = (m) => onUpdateSettings({ ...settings, majors: { ...settings.majors, [m]: !(settings.majors[m] !== false) } });
  const setAllDepts = (v) => { const n = {}; departments.forEach((d) => { n[d] = v; }); onUpdateSettings({ ...settings, departments: n }); };
  const setAllMajors = (v) => { const n = {}; allMajors.forEach((m) => { n[m] = v; }); onUpdateSettings({ ...settings, majors: n }); };
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 space-y-3 shadow-sm">
        <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">ตั้งค่าเงื่อนไขการรับเสื้อพิเศษ (ซิงก์ Google Sheets)</h3>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-orange-50/70 border border-orange-200">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-slate-900">เปิดให้รับเสื้อ "รอบเก็บตก" (Backorder Pickup)</p>
            <p className="text-[11px] sm:text-xs text-orange-800 mt-0.5 leading-relaxed">ควบคุมการจ่ายเสื้อให้ผู้ที่ลงทะเบียนเก็บตกและได้รับการอนุมัติแล้ว</p>
          </div>
          <button type="button" onClick={() => onUpdateSettings({ ...settings, backorderPickupEnabled: !settings.backorderPickupEnabled })} className={`w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 whitespace-nowrap text-center transition ${settings.backorderPickupEnabled ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm' : 'bg-slate-300 hover:bg-slate-400 text-slate-800'}`}>
            {settings.backorderPickupEnabled ? 'เปิดอยู่' : 'ปิดอยู่'}
          </button>
        </div>
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <button type="button" onClick={() => setIsDeptOpen(!isDeptOpen)} className="w-full p-4 flex items-center justify-between gap-2 text-left bg-slate-50/60 hover:bg-slate-50">
          <div className="flex items-center gap-2 flex-wrap"><h3 className="text-sm sm:text-base font-bold text-slate-900">เปิด/ปิด รายภาควิชา</h3><span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 whitespace-nowrap">เปิด {openDeptCount}/{departments.length}</span></div>
          {isDeptOpen ? <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />}
        </button>
        {isDeptOpen && (
          <div className="p-4 border-t border-slate-100 space-y-2">
            <div className="flex justify-end gap-2 pb-1"><button onClick={() => setAllDepts(true)} className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold whitespace-nowrap">เปิดทั้งหมด</button><button onClick={() => setAllDepts(false)} className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold whitespace-nowrap">ปิดทั้งหมด</button></div>
            {departments.map((d) => { const on = settings.departments[d] !== false; return <button key={d} onClick={() => toggleDept(d)} className={`w-full p-3 rounded-2xl border flex items-center justify-between gap-2 text-left ${on ? 'bg-emerald-50/40 border-emerald-200' : 'bg-rose-50/40 border-rose-200'}`}><span className="text-xs sm:text-sm font-bold text-slate-800 truncate">{d}</span><span className={`text-xs font-bold shrink-0 whitespace-nowrap ${on ? 'text-emerald-700' : 'text-rose-700'}`}>{on ? 'เปิด' : 'ปิด'}</span></button>; })}
          </div>
        )}
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <button type="button" onClick={() => setIsMajorOpen(!isMajorOpen)} className="w-full p-4 flex items-center justify-between gap-2 text-left bg-slate-50/60 hover:bg-slate-50">
          <div className="flex items-center gap-2 flex-wrap"><h3 className="text-sm sm:text-base font-bold text-slate-900">เปิด/ปิด รายสาขาวิชา</h3><span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 whitespace-nowrap">เปิด {openMajorCount}/{allMajors.length}</span></div>
          {isMajorOpen ? <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />}
        </button>
        {isMajorOpen && (
          <div className="p-4 border-t border-slate-100 space-y-3">
            <div className="flex justify-end gap-2 pb-1"><button onClick={() => setAllMajors(true)} className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold whitespace-nowrap">เปิดทั้งหมด</button><button onClick={() => setAllMajors(false)} className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold whitespace-nowrap">ปิดทั้งหมด</button></div>
            {majorsByDept.map(({ dept, majors }) => (
              <div key={dept} className="space-y-1.5">
                <p className="text-xs font-bold text-slate-500 uppercase">ภาควิชา{dept}</p>
                {majors.map((m) => { const on = settings.majors[m] !== false; return <button key={m} onClick={() => toggleMajor(m)} className={`w-full p-3 rounded-2xl border flex items-center justify-between gap-2 text-left ${on ? 'bg-blue-50/30 border-blue-200' : 'bg-rose-50/40 border-rose-200'}`}><span className="text-xs sm:text-sm font-medium text-slate-800 truncate">{m}</span><span className={`text-xs font-bold shrink-0 whitespace-nowrap ${on ? 'text-blue-700' : 'text-rose-700'}`}>{on ? 'เปิด' : 'ปิด'}</span></button>; })}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}