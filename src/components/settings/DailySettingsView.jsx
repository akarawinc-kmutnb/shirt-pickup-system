import React, { useMemo } from 'react';
export default function DailySettingsView({ students, settings, onUpdateSettings, onConfirm }) {
  const groups = useMemo(() => {
    const map = {};
    students.forEach((s) => { if (!map[s.department]) map[s.department] = new Set(); map[s.department].add(s.major); });
    return Object.entries(map).sort().map(([dept, majorsSet]) => ({ dept, majors: Array.from(majorsSet).sort() }));
  }, [students]);
  const toggleDept = (dept) => onUpdateSettings({ ...settings, departments: { ...settings.departments, [dept]: !(settings.departments?.[dept] !== false) } });
  const toggleMajor = (major) => onUpdateSettings({ ...settings, majors: { ...settings.majors, [major]: !(settings.majors?.[major] !== false) } });
  const setAllDepts = (val) => {
    const applyAll = () => {
      const next = {}; groups.forEach((g) => { next[g.dept] = val; });
      onUpdateSettings({ ...settings, departments: next });
    };
    if (onConfirm) {
      onConfirm({
        title: val ? 'ยืนยันเปิดรับเสื้อทุกภาควิชา' : 'ยืนยันปิดรับเสื้อทุกภาควิชา',
        message: val ? 'ต้องการเปิดสิทธิ์การจ่ายเสื้อให้ครบทั้ง ' + groups.length + ' ภาควิชาใช่หรือไม่?' : 'ต้องการปิดสิทธิ์การจ่ายเสื้อชั่วคราวทั้ง ' + groups.length + ' ภาควิชาใช่หรือไม่?',
        variant: val ? 'success' : 'danger',
        confirmText: val ? 'เปิดทั้งหมด' : 'ปิดทั้งหมด',
        onConfirm: applyAll
      });
    } else { applyAll(); }
  };
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 space-y-3">
        <h3 className="text-sm sm:text-base font-bold text-slate-900">ตั้งค่าเงื่อนไขการรับเสื้อพิเศษ (ซิงก์ Google Sheets)</h3>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-orange-50/70 border border-orange-200">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-slate-900">เปิดให้รับเสื้อ "รอบเก็บตก" (Backorder Pickup)</p>
            <p className="text-[11px] sm:text-xs text-orange-800 mt-0.5">ควบคุมการจ่ายเสื้อให้ผู้ที่ลงทะเบียนเก็บตกและได้รับการอนุมัติแล้ว</p>
          </div>
          <button type="button" onClick={() => onUpdateSettings({ ...settings, backorderPickupEnabled: !settings.backorderPickupEnabled })} className={`w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-bold shrink-0 whitespace-nowrap ${settings.backorderPickupEnabled ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'}`}>
            {settings.backorderPickupEnabled ? 'เปิดอยู่' : 'ปิดอยู่'}
          </button>
        </div>
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="text-sm sm:text-base font-bold text-slate-900">เปิด/ปิด รายภาควิชาและสาขาวิชา</h3>
          <div className="flex gap-1.5">
            <button type="button" onClick={() => setAllDepts(true)} className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold whitespace-nowrap">เปิดทั้งหมด</button>
            <button type="button" onClick={() => setAllDepts(false)} className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold whitespace-nowrap">ปิดทั้งหมด</button>
          </div>
        </div>
        <div className="space-y-3">
          {groups.map(({ dept, majors }) => {
            const deptOn = settings.departments?.[dept] !== false;
            return (
              <div key={dept} className="border border-slate-200 rounded-2xl overflow-hidden">
                <div className={`px-4 py-3 flex items-center justify-between gap-2 ${deptOn ? 'bg-emerald-50/70' : 'bg-rose-50/70'}`}>
                  <span className="text-xs sm:text-sm font-bold text-slate-900">{dept}</span>
                  <button type="button" onClick={() => toggleDept(dept)} className={`px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 whitespace-nowrap ${deptOn ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}>{deptOn ? 'เปิด' : 'ปิด'}</button>
                </div>
                <div className="divide-y divide-slate-100 bg-white">
                  {majors.map((m) => {
                    const mOn = settings.majors?.[m] !== false;
                    return (
                      <div key={m} className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-700">{m}</span>
                        <button type="button" onClick={() => toggleMajor(m)} className={`px-3 py-1 rounded-lg font-bold shrink-0 whitespace-nowrap ${mOn ? 'bg-blue-100 text-blue-700' : 'bg-slate-200 text-slate-600'}`}>{mOn ? 'เปิด' : 'ปิด'}</button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}