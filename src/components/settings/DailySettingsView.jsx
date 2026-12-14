import React, { useState, useMemo } from 'react';
import { PackageCheck, ChevronDown, ChevronUp } from 'lucide-react';

export default function DailySettingsView({ students, distributionSettings, onToggleDepartment, onToggleBackorderPickup }) {
  const [openDepts, setOpenDepts] = useState(true);

  const isBackorderPickupEnabled = distributionSettings.backorderPickupEnabled !== false;
  const backorderStudentsCount = students.filter((s) => s.status === 'backorder').length;

  const departments = useMemo(() => {
    const fromSheet = Object.keys(distributionSettings.departments || {});
    const fromStudents = students.map((s) => s.department).filter(Boolean);
    return [...new Set([...fromSheet, ...fromStudents])].sort();
  }, [distributionSettings.departments, students]);

  const closedDeptCount = departments.filter((d) => distributionSettings.departments[d] === false).length;

  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-5 space-y-4">
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
          <h2 className="text-base sm:text-lg font-bold text-slate-900">ตั้งค่าการเปิด/ปิดในชีต "OPEN" (ซิงก์อัตโนมัติ)</h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">เมื่อกดเปิดหรือปิดสวิตช์ ระบบจะอัปเดตคอลัมน์ Status ("เปิด" / "ปิด") ในแท็บ OPEN ของ Google Sheets ทันที</p>
      </section>

      <section className={`rounded-2xl border-2 shadow-sm overflow-hidden transition ${isBackorderPickupEnabled ? 'bg-white border-orange-200' : 'bg-orange-50/60 border-orange-400'}`}>
        <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${isBackorderPickupEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-200 text-orange-800'}`}>
              <PackageCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-base font-bold text-slate-900">เปิดให้รับเสื้อ「รอบเก็บตก (BACKORDER)」</h3>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${isBackorderPickupEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-orange-200 text-orange-900'}`}>
                  {isBackorderPickupEnabled ? 'เปิด' : 'ปิด'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">มีนักศึกษารอรับรอบเก็บตก {backorderStudentsCount} คน (ซิงก์กับแถว BACKORDER ในชีต OPEN)</p>
            </div>
          </div>
          <button type="button" role="switch" aria-checked={isBackorderPickupEnabled} onClick={onToggleBackorderPickup} className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${isBackorderPickupEnabled ? 'bg-emerald-500' : 'bg-slate-300'}`}>
            <span className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow-md transition duration-200 ${isBackorderPickupEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
          </button>
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div onClick={() => setOpenDepts((prev) => !prev)} className="px-4 py-3.5 bg-slate-50 hover:bg-slate-100/80 cursor-pointer flex items-center justify-between gap-2 select-none transition">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-slate-800">เปิด/ปิดการจ่ายเสื้อตาม「ภาควิชา (ชีต OPEN)」</h3>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${closedDeptCount > 0 ? 'bg-purple-100 text-purple-800' : 'bg-emerald-100 text-emerald-800'}`}>
                เปิด {departments.length - closedDeptCount}/{departments.length} ภาควิชา
              </span>
            </div>
          </div>
          <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 shrink-0">
            {openDepts ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>
        {openDepts && (
          <div className="divide-y divide-slate-100 border-t border-slate-200">
            {departments.map((dept) => {
              const isEnabled = distributionSettings.departments[dept] !== false;
              const list = students.filter((s) => s.department === dept);
              const picked = list.filter((s) => s.status === 'picked').length;
              return (
                <div key={dept} className={`px-4 py-3.5 flex items-center justify-between gap-3 ${isEnabled ? 'bg-white' : 'bg-purple-50/50'}`}>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-slate-900">{dept}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-purple-100 text-purple-800'}`}>{isEnabled ? 'เปิด' : 'ปิด'}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">ทั้งหมด {list.length} คน • รับแล้ว {picked} คน</p>
                  </div>
                  <button type="button" role="switch" aria-checked={isEnabled} onClick={() => onToggleDepartment(dept)} className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${isEnabled ? 'bg-emerald-500' : 'bg-slate-300'}`}>
                    <span className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition duration-200 ${isEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}