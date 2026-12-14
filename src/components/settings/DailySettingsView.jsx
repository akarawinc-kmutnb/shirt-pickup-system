import React, { useMemo } from 'react';

export default function DailySettingsView({ students, distributionSettings, onToggleGroup, onToggleAll }) {
  const closedDeptCount = Object.values(distributionSettings.departments).filter((v) => v === false).length;
  const closedMajorCount = Object.values(distributionSettings.majors).filter((v) => v === false).length;
  const totalClosed = closedDeptCount + closedMajorCount;

  const departments = useMemo(() => Object.keys(distributionSettings.departments).sort(), [distributionSettings.departments]);

  const majorEntries = useMemo(() => {
    const map = new Map();
    students.forEach((s) => {
      if (!map.has(s.major)) map.set(s.major, { major: s.major, department: s.department, total: 0, picked: 0 });
      const item = map.get(s.major);
      item.total += 1;
      if (s.status === 'picked') item.picked += 1;
    });
    return Array.from(map.values()).sort((a, b) => a.department.localeCompare(b.department) || a.major.localeCompare(b.major));
  }, [students]);

  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-5 space-y-5">
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
            <h2 className="text-base sm:text-lg font-bold text-slate-900">ตั้งค่ากลุ่มแจกเสื้อประจำวัน (Daily Schedule Gate)</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">เปิด/ปิดสิทธิ์การรับเสื้อแยกตาม <strong>ภาควิชา</strong> และ <strong>สาขาวิชา</strong> เพื่อควบคุมคิวหน้างานในแต่ละวัน</p>
        </div>
        <div className={`shrink-0 self-start sm:self-center px-3 py-1.5 rounded-xl text-xs border ${totalClosed > 0 ? 'bg-purple-100 border-purple-300 text-purple-900 font-bold' : 'bg-emerald-50 border-emerald-200 text-emerald-800 font-semibold'}`}>
          {totalClosed > 0 ? `ปิดการจ่าย ${closedDeptCount} ภาควิชา, ${closedMajorCount} สาขาวิชา` : 'เปิดจ่ายทุกกลุ่ม (100%)'}
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-800">1. เปิด/ปิดการจ่ายเสื้อตาม「ภาควิชา (Department)」</h3>
            <p className="text-[11px] text-slate-500">ปิดสวิตช์ภาควิชาที่ยังไม่ถึงกำหนดวันรับเสื้อ</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => onToggleAll('department', true)} className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition">เปิดทั้งหมด</button>
            <button type="button" onClick={() => onToggleAll('department', false)} className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold transition">ปิดทั้งหมด</button>
          </div>
        </div>
        <div className="divide-y divide-slate-100">
          {departments.map((dept) => {
            const isEnabled = distributionSettings.departments[dept] !== false;
            const list = students.filter((s) => s.department === dept);
            const picked = list.filter((s) => s.status === 'picked').length;
            return (
              <div key={dept} className={`px-4 py-3.5 flex items-center justify-between gap-3 ${isEnabled ? 'bg-white' : 'bg-purple-50/50'}`}>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-slate-900">{dept}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-purple-100 text-purple-800'}`}>{isEnabled ? 'เปิดจ่ายวันนี้' : 'ปิดการจ่าย'}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">ทั้งหมด {list.length} คน • รับเสื้อแล้ว {picked} คน</p>
                </div>
                <button type="button" role="switch" aria-checked={isEnabled} onClick={() => onToggleGroup('department', dept)} className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${isEnabled ? 'bg-emerald-500' : 'bg-slate-300'}`}>
                  <span className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition duration-200 ${isEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-800">2. เปิด/ปิดการจ่ายเสื้อตาม「สาขาวิชา (Major)」</h3>
            <p className="text-[11px] text-slate-500">ควบคุมแยกย่อยระดับสาขาวิชา</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => onToggleAll('major', true)} className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition">เปิดทั้งหมด</button>
            <button type="button" onClick={() => onToggleAll('major', false)} className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold transition">ปิดทั้งหมด</button>
          </div>
        </div>
        <div className="divide-y divide-slate-100">
          {majorEntries.map((item) => {
            const isMajorEnabled = distributionSettings.majors[item.major] !== false;
            const isDeptEnabled = distributionSettings.departments[item.department] !== false;
            const effective = isMajorEnabled && isDeptEnabled;
            return (
              <div key={item.major} className={`px-4 py-3.5 flex items-center justify-between gap-3 ${effective ? 'bg-white' : 'bg-purple-50/40'}`}>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-slate-900">{item.major}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${effective ? 'bg-emerald-100 text-emerald-800' : 'bg-purple-100 text-purple-800'}`}>{effective ? 'เปิดจ่าย' : !isDeptEnabled ? 'ปิดตามภาควิชา' : 'ปิดการจ่าย'}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">ภาควิชา{item.department} • ทั้งหมด {item.total} คน (รับแล้ว {item.picked} คน)</p>
                </div>
                <button type="button" role="switch" aria-checked={isMajorEnabled} onClick={() => onToggleGroup('major', item.major)} className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${isMajorEnabled ? 'bg-emerald-500' : 'bg-slate-300'}`}>
                  <span className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition duration-200 ${isMajorEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
