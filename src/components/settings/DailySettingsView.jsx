import React, { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
export default function DailySettingsView({ students, settings, onUpdateSettings }) {
  const [isDeptOpen, setIsDeptOpen] = useState(true);
  const [isMajorOpen, setIsMajorOpen] = useState(false);
  const departments = useMemo(() => Array.from(new Set(students.map((s) => s.department).filter(Boolean))).sort(), [students]);
  const majors = useMemo(() => Array.from(new Set(students.map((s) => s.major).filter(Boolean))).sort(), [students]);
  const toggleAllDepts = (enable) => { const next = { ...settings.departments }; departments.forEach((d) => { next[d] = enable; }); onUpdateSettings({ ...settings, departments: next }); };
  const toggleAllMajors = (enable) => { const next = { ...settings.majors }; majors.forEach((m) => { next[m] = enable; }); onUpdateSettings({ ...settings, majors: next }); };
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 space-y-3">
        <h3 className="text-sm sm:text-base font-bold text-slate-900">ตั้งค่าเงื่อนไขการรับเสื้อพิเศษ (ซิงก์ Google Sheets)</h3>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-orange-50/70 border border-orange-200">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-slate-900">เปิดให้รับเสื้อ "รอบเก็บตก" (Backorder Pickup)</p>
            <p className="text-[11px] sm:text-xs text-orange-800 mt-0.5">ควบคุมการจ่ายเสื้อให้ผู้ที่ลงทะเบียนเก็บตกและได้รับการอนุมัติแล้ว</p>
          </div>
          <button type="button" onClick={() => onUpdateSettings({ ...settings, backorderPickupEnabled: !settings.backorderPickupEnabled })} className={`w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-bold shrink-0 whitespace-nowrap transition ${settings.backorderPickupEnabled ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'}`}>
            {settings.backorderPickupEnabled ? 'เปิดอยู่' : 'ปิดอยู่'}
          </button>
        </div>
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <button type="button" onClick={() => setIsDeptOpen(!isDeptOpen)} className="w-full p-4 flex items-center justify-between gap-2 text-left hover:bg-slate-50">
          <div className="flex items-center gap-2 min-w-0"><span className="font-bold text-sm truncate">เปิด/ปิด รายภาควิชา</span><span className="px-2 py-0.5 rounded-full text-[11px] bg-emerald-100 text-emerald-800 font-bold shrink-0 whitespace-nowrap">เปิด {departments.filter((d) => settings.departments[d] !== false).length}/{departments.length}</span></div>
          {isDeptOpen ? <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />}
        </button>
        {isDeptOpen && (
          <div className="p-4 pt-2 border-t space-y-2.5">
            <div className="flex justify-end gap-2"><button type="button" onClick={() => toggleAllDepts(true)} className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold whitespace-nowrap">เปิดทั้งหมด</button><button type="button" onClick={() => toggleAllDepts(false)} className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold whitespace-nowrap">ปิดทั้งหมด</button></div>
            <div className="grid sm:grid-cols-2 gap-2">{departments.map((d) => { const on = settings.departments[d] !== false; return (<button key={d} type="button" onClick={() => onUpdateSettings({ ...settings, departments: { ...settings.departments, [d]: !on } })} className={`p-3 rounded-2xl border flex items-center justify-between gap-2 text-left text-xs font-bold ${on ? 'bg-emerald-50/40 border-emerald-200' : 'bg-slate-50 border-slate-200 opacity-75'}`}><span className="truncate">{d}</span><span className={`px-2 py-0.5 rounded-md shrink-0 whitespace-nowrap ${on ? 'text-emerald-700 bg-emerald-100/70' : 'text-rose-600 bg-rose-100/70'}`}>{on ? 'เปิด' : 'ปิด'}</span></button>); })}</div>
          </div>
        )}
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <button type="button" onClick={() => setIsMajorOpen(!isMajorOpen)} className="w-full p-4 flex items-center justify-between gap-2 text-left hover:bg-slate-50">
          <div className="flex items-center gap-2 min-w-0"><span className="font-bold text-sm truncate">เปิด/ปิด รายสาขาวิชา</span><span className="px-2 py-0.5 rounded-full text-[11px] bg-blue-100 text-blue-800 font-bold shrink-0 whitespace-nowrap">เปิด {majors.filter((m) => settings.majors[m] !== false).length}/{majors.length}</span></div>
          {isMajorOpen ? <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />}
        </button>
        {isMajorOpen && (
          <div className="p-4 pt-2 border-t space-y-2.5">
            <div className="flex justify-end gap-2"><button type="button" onClick={() => toggleAllMajors(true)} className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold whitespace-nowrap">เปิดทั้งหมด</button><button type="button" onClick={() => toggleAllMajors(false)} className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold whitespace-nowrap">ปิดทั้งหมด</button></div>
            <div className="grid sm:grid-cols-2 gap-2">{majors.map((m) => { const on = settings.majors[m] !== false; return (<button key={m} type="button" onClick={() => onUpdateSettings({ ...settings, majors: { ...settings.majors, [m]: !on } })} className={`p-3 rounded-2xl border flex items-center justify-between gap-2 text-left text-xs font-bold ${on ? 'bg-blue-50/40 border-blue-200' : 'bg-slate-50 border-slate-200 opacity-75'}`}><span className="truncate">{m}</span><span className={`px-2 py-0.5 rounded-md shrink-0 whitespace-nowrap ${on ? 'text-blue-700 bg-blue-100/70' : 'text-rose-600 bg-rose-100/70'}`}>{on ? 'เปิด' : 'ปิด'}</span></button>); })}</div>
          </div>
        )}
      </div>
    </div>
  );
}