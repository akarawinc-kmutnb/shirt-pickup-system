import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
export default function DailySettingsView({ distributionSettings, onToggleGroup, onToggleBackorderPickup }) {
  const [openDepts, setOpenDepts] = useState(true);
  const [openMajors, setOpenMajors] = useState(false);
  const depts = Object.keys(distributionSettings.departments || {});
  const majors = Object.keys(distributionSettings.majors || {});
  const openDeptCount = depts.filter((d) => distributionSettings.departments[d] !== false).length;
  const openMajorCount = majors.filter((m) => distributionSettings.majors[m] !== false).length;
  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-5 space-y-5">
      <section className="bg-white rounded-3xl border border-slate-200 p-5 space-y-4">
        <h2 className="text-base font-bold text-slate-900">ตั้งค่าเงื่อนไขการรับเสื้อพิเศษ (ซิงก์ Google Sheets)</h2>
        <div className="flex items-center justify-between p-4 rounded-2xl bg-orange-50 border border-orange-200">
          <div><p className="text-sm font-bold text-orange-950">เปิดให้รับเสื้อ "รอบเก็บตก" (Backorder Pickup)</p><p className="text-xs text-orange-700">ควบคุมการจ่ายเสื้อให้ผู้ที่ลงทะเบียนเก็บตกไว้</p></div>
          <button onClick={onToggleBackorderPickup} className={`px-4 py-2 rounded-xl text-xs font-bold text-white ${distributionSettings.backorderPickupEnabled !== false ? "bg-emerald-600" : "bg-rose-600"}`}>{distributionSettings.backorderPickupEnabled !== false ? "เปิดอยู่" : "ปิดอยู่"}</button>
        </div>
      </section>
      <section className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <button type="button" onClick={() => setOpenDepts(!openDepts)} className="w-full p-5 flex items-center justify-between text-left hover:bg-slate-50 transition">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">เปิด/ปิด รายภาควิชา</h3>
            <p className="text-xs text-slate-500 mt-0.5">เปิดใช้งานอยู่ {openDeptCount} จากทั้งหมด {depts.length} ภาควิชา</p>
          </div>
          <ChevronDown className={`w-5 h-5 text-slate-500 transition-transform duration-200 ${openDepts ? "rotate-180" : ""}`} />
        </button>
        {openDepts && (
          <div className="p-5 pt-0 border-t border-slate-100 grid sm:grid-cols-2 gap-2.5 mt-3">
            {depts.map((d) => {
              const on = distributionSettings.departments[d] !== false;
              return <button key={d} onClick={() => onToggleGroup("department", d)} className={`p-3 rounded-xl border text-left flex justify-between items-center transition ${on ? "bg-emerald-50 border-emerald-200 text-emerald-950" : "bg-rose-50 border-rose-200 text-rose-950"}`}><span className="text-xs font-bold">{d}</span><span className={`px-2 py-0.5 rounded-lg text-[11px] font-bold ${on ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"}`}>{on ? "เปิด" : "ปิด"}</span></button>;
            })}
          </div>
        )}
      </section>
      <section className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <button type="button" onClick={() => setOpenMajors(!openMajors)} className="w-full p-5 flex items-center justify-between text-left hover:bg-slate-50 transition">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">เปิด/ปิด รายสาขาวิชา</h3>
            <p className="text-xs text-slate-500 mt-0.5">เปิดใช้งานอยู่ {openMajorCount} จากทั้งหมด {majors.length} สาขาวิชา</p>
          </div>
          <ChevronDown className={`w-5 h-5 text-slate-500 transition-transform duration-200 ${openMajors ? "rotate-180" : ""}`} />
        </button>
        {openMajors && (
          <div className="p-5 pt-0 border-t border-slate-100 grid sm:grid-cols-2 gap-2.5 mt-3">
            {majors.map((m) => {
              const on = distributionSettings.majors[m] !== false;
              return <button key={m} onClick={() => onToggleGroup("major", m)} className={`p-3 rounded-xl border text-left flex justify-between items-center transition ${on ? "bg-emerald-50 border-emerald-200 text-emerald-950" : "bg-rose-50 border-rose-200 text-rose-950"}`}><span className="text-xs font-bold">{m}</span><span className={`px-2 py-0.5 rounded-lg text-[11px] font-bold ${on ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"}`}>{on ? "เปิด" : "ปิด"}</span></button>;
            })}
          </div>
        )}
      </section>
    </main>
  );
}