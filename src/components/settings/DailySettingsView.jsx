import React, { useMemo } from 'react';

export default function DailySettingsView({ students, settings, onUpdateSettings, onOpenConfirm }) {
  const backorderPickupEnabled = settings.backorderPickupEnabled !== false;

  const hierarchy = useMemo(() => {
    const map = {};
    students.forEach((s) => {
      const dept = String(s.department || '').trim();
      const major = String(s.major || '').trim();
      if (!dept) return;
      if (!map[dept]) map[dept] = new Set();
      if (major) map[dept].add(major);
    });
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b)).map(([dept, majorsSet]) => ({
      dept,
      majors: Array.from(majorsSet).sort()
    }));
  }, [students]);

  const toggleDept = (dept) => {
    const next = !(settings.departments?.[dept] !== false);
    onUpdateSettings({ ...settings, departments: { ...(settings.departments || {}), [dept]: next } });
  };

  const toggleMajor = (dept, major) => {
    const key = `${dept}::${major}`;
    const current = settings.majors?.[key] ?? settings.majors?.[major];
    const next = current === false;
    onUpdateSettings({ ...settings, majors: { ...(settings.majors || {}), [key]: next } });
  };

  const setAll = (enabled) => {
    const nextDepts = {};
    const nextMajors = {};
    hierarchy.forEach(({ dept, majors }) => {
      nextDepts[dept] = enabled;
      majors.forEach((m) => { nextMajors[`${dept}::${m}`] = enabled; });
    });
    const apply = () => onUpdateSettings({ ...settings, departments: nextDepts, majors: nextMajors });
    if (onOpenConfirm) {
      onOpenConfirm({
        title: enabled ? "เปิดจ่ายเสื้อทุกภาควิชา" : "ปิดจ่ายเสื้อทุกภาควิชา",
        message: `ยืนยันการ${enabled ? "เปิด" : "ปิด"}การจ่ายเสื้อประจำวันของทุกภาควิชาและสาขาวิชาใช่หรือไม่?`,
        variant: enabled ? "success" : "warning",
        confirmText: "ยืนยัน",
        onConfirm: apply
      });
    } else { apply(); }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">ตั้งค่ากลุ่มภาควิชา / สาขาวิชาที่เปิดจ่ายเสื้อ</h2>
          <p className="text-xs text-slate-500">กลุ่มที่ปิดสวิตช์จะขึ้นแจ้งเตือนเมื่อสแกนบัตรนักศึกษา</p>
        </div>
      </div>
      <div className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${backorderPickupEnabled ? "bg-emerald-50 border-emerald-200" : "bg-rose-50 border-rose-200"}`}>
        <div>
          <div className="flex items-center gap-2">
            <p className="text-sm font-extrabold text-slate-900">การจ่ายเสื้อรอบเก็บตก</p>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${backorderPickupEnabled ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"}`}>
              {backorderPickupEnabled ? "เปิดรับอยู่" : "ปิดรับอยู่"}
            </span>
          </div>
          <p className={`text-xs mt-0.5 ${backorderPickupEnabled ? "text-emerald-800" : "text-rose-800"}`}>
            {backorderPickupEnabled ? "ผู้ที่ได้รับอนุมัติสามารถรับเสื้อได้" : "ยังไม่สามารถจ่ายเสื้อเก็บตกได้"}
          </p>
        </div>
        <button
          type="button"
          aria-pressed={backorderPickupEnabled}
          onClick={() => onUpdateSettings({ ...settings, backorderPickupEnabled: !backorderPickupEnabled })}
          className={`px-4 py-2 rounded-xl text-xs font-bold text-white ${backorderPickupEnabled ? "bg-rose-600 hover:bg-rose-700" : "bg-emerald-600 hover:bg-emerald-700"}`}
        >
          {backorderPickupEnabled ? "ปิดรอบเก็บตก" : "เปิดรอบเก็บตก"}
        </button>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-slate-50 px-4 py-3 border-b border-slate-200">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">กลุ่มภาควิชาและสาขาวิชา</h3>
            <p className="text-[11px] text-slate-500">ตั้งค่าสถานะรายภาควิชา หรือปรับทุกกลุ่มพร้อมกัน</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setAll(true)} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition">เปิดทั้งหมด</button>
            <button type="button" onClick={() => setAll(false)} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-200 text-slate-700 hover:bg-slate-300 transition">ปิดทั้งหมด</button>
          </div>
        </div>
        {hierarchy.map(({ dept, majors }) => {
          const deptOn = settings.departments?.[dept] !== false;
          return (
            <section key={dept} className="border-b border-slate-200 last:border-b-0">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-slate-900 break-words">ภาควิชา {dept}</p>
                  <p className="text-[11px] text-slate-500">{majors.length} สาขาวิชา</p>
                </div>
                <button type="button" aria-pressed={deptOn} onClick={() => toggleDept(dept)} className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 transition ${deptOn ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200" : "bg-slate-200 text-slate-700 hover:bg-slate-300"}`}>
                  {deptOn ? "เปิดจ่าย" : "ปิดจ่าย"}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 px-4 pb-4">
                {majors.map((m) => {
                  const key = `${dept}::${m}`;
                  const majorOn = (settings.majors?.[key] ?? settings.majors?.[m]) !== false;
                  return (
                    <button key={key} type="button" aria-pressed={majorOn} onClick={() => toggleMajor(dept, m)} className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold border flex items-center justify-between gap-3 text-left transition ${majorOn && deptOn ? "bg-white border-slate-200 text-slate-800 hover:border-emerald-300" : "bg-slate-100 border-slate-200 text-slate-500"}`}>
                      <span className="min-w-0 break-words">{m}</span>
                      <span className={`shrink-0 px-2 py-1 rounded-md text-[10px] ${majorOn ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}>
                        {majorOn ? "เปิด" : "ปิด"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}