import React, { useState, useMemo } from 'react';
import { PackageCheck, ChevronDown, ChevronUp } from 'lucide-react';

export default function DailySettingsView({ students, distributionSettings, onToggleGroup, onToggleAll, onToggleBackorderPickup }) {
  const [openDepts, setOpenDepts] = useState(false);
  const [openMajors, setOpenMajors] = useState(false);

  const isBackorderPickupEnabled = distributionSettings.backorderPickupEnabled !== false;
  const backorderStudentsCount = students.filter((s) => s.status === 'backorder').length;

  const closedDeptCount = Object.values(distributionSettings.departments).filter((v) => v === false).length;
  const closedMajorCount = Object.values(distributionSettings.majors).filter((v) => v === false).length;
  const totalClosed = closedDeptCount + closedMajorCount + (isBackorderPickupEnabled ? 0 : 1);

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
    <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-5 space-y-4">
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
            <h2 className="text-base sm:text-lg font-bold text-slate-900">ตั้งค่ากลุ่มแจกเสื้อ &amp; รอบเก็บตก (เฉพาะ Admin)</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">กดขยายหัวข้อด้านล่างเพื่อเปิด/ปิดสิทธิ์รับเสื้อแยกตาม <strong>ภาควิชา</strong> และ <strong>สาขาวิชา</strong></p>
        </div>
        <div className={`shrink-0 self-start sm:self-center px-3 py-1.5 rounded-xl text-xs border ${totalClosed > 0 ? 'bg-purple-100 border-purple-300 text-purple-900 font-bold' : 'bg-emerald-50 border-emerald-200 text-emerald-800 font-semibold'}`}>
          {totalClosed > 0 ? 'ปิดการจ่าย ' + totalClosed + ' รายการ' : 'เปิดจ่ายทุกกลุ่ม & รอบเก็บตก (100%)'}
        </div>
      </section>

      {/* ส่วนที่ 0: เปิด/ปิดรับเสื้อรอบเก็บตก */}
      <section className={`rounded-2xl border-2 shadow-sm overflow-hidden transition ${isBackorderPickupEnabled ? 'bg-white border-orange-200' : 'bg-orange-50/60 border-orange-400'}`}>
        <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${isBackorderPickupEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-200 text-orange-800'}`}>
              <PackageCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-base font-bold text-slate-900">เปิดให้รับเสื้อ「รอบเก็บตก (Backorder Pickup)」</h3>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${isBackorderPickupEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-orange-200 text-orange-900'}`}>
                  {isBackorderPickupEnabled ? 'เปิดรับเสื้อเก็บตกแล้ว' : 'ยังไม่เปิดรับรอบเก็บตก'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                {isBackorderPickupEnabled
                  ? 'นักศึกษาที่ลงทะเบียนเก็บตกไว้ (' + backorderStudentsCount + ' คน) สามารถสแกนบัตรและเซ็นรับเสื้อได้ทันที'
                  : 'ปิดการจ่ายเสื้อรอบเก็บตกชั่วคราว (มีนักศึกษารอรับ ' + backorderStudentsCount + ' คน — ยังสามารถลงทะเบียนเก็บตกเพิ่มได้ตามปกติ)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={isBackorderPickupEnabled}
            onClick={onToggleBackorderPickup}
            className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${isBackorderPickupEnabled ? 'bg-emerald-500' : 'bg-slate-300'}`}
          >
            <span className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow-md transition duration-200 ${isBackorderPickupEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
          </button>
        </div>
      </section>

      {/* ส่วนที่ 1: Accordion ภาควิชา */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div
          onClick={() => setOpenDepts((prev) => !prev)}
          className="px-4 py-3.5 bg-slate-50 hover:bg-slate-100/80 cursor-pointer flex items-center justify-between gap-2 select-none transition"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-slate-800">1. เปิด/ปิดการจ่ายเสื้อตาม「ภาควิชา (Department)」</h3>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${closedDeptCount > 0 ? 'bg-purple-100 text-purple-800' : 'bg-emerald-100 text-emerald-800'}`}>
                เปิด {departments.length - closedDeptCount}/{departments.length} ภาควิชา
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {openDepts ? 'คลิกแถบนี้เพื่อพับเก็บรายการ' : 'คลิกแถบนี้เพื่อกางรายชื่อภาควิชาทั้งหมด'}
            </p>
          </div>
          <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 shrink-0">
            {openDepts ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>

        {openDepts && (
          <div className="border-t border-slate-200">
            <div className="px-4 py-2.5 bg-slate-50/60 border-b border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500">จัดการทั้งหมดในครั้งเดียว:</span>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => onToggleAll('department', true)} className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition">เปิดทั้งหมด</button>
                <button type="button" onClick={() => onToggleAll('department', false)} className="px-3 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold transition">ปิดทั้งหมด</button>
              </div>
            </div>
            <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {departments.map((dept) => {
                const isEnabled = distributionSettings.departments[dept] !== false;
                const list = students.filter((s) => s.department === dept);
                const picked = list.filter((s) => s.status === 'picked').length;
                return (
                  <div key={dept} className={`px-4 py-3 flex items-center justify-between gap-3 ${isEnabled ? 'bg-white' : 'bg-purple-50/50'}`}>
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
          </div>
        )}
      </section>

      {/* ส่วนที่ 2: Accordion สาขาวิชา */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div
          onClick={() => setOpenMajors((prev) => !prev)}
          className="px-4 py-3.5 bg-slate-50 hover:bg-slate-100/80 cursor-pointer flex items-center justify-between gap-2 select-none transition"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-slate-800">2. เปิด/ปิดการจ่ายเสื้อตาม「สาขาวิชา (Major)」</h3>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${closedMajorCount > 0 ? 'bg-purple-100 text-purple-800' : 'bg-emerald-100 text-emerald-800'}`}>
                เปิด {majorEntries.length - closedMajorCount}/{majorEntries.length} สาขาวิชา
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {openMajors ? 'คลิกแถบนี้เพื่อพับเก็บรายการ' : 'คลิกแถบนี้เพื่อกางรายชื่อสาขาวิชาทั้งหมด'}
            </p>
          </div>
          <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 shrink-0">
            {openMajors ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>

        {openMajors && (
          <div className="border-t border-slate-200">
            <div className="px-4 py-2.5 bg-slate-50/60 border-b border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500">จัดการทั้งหมดในครั้งเดียว:</span>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => onToggleAll('major', true)} className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition">เปิดทั้งหมด</button>
                <button type="button" onClick={() => onToggleAll('major', false)} className="px-3 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold transition">ปิดทั้งหมด</button>
              </div>
            </div>
            <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {majorEntries.map((item) => {
                const isMajorEnabled = distributionSettings.majors[item.major] !== false;
                const isDeptEnabled = distributionSettings.departments[item.department] !== false;
                const effective = isMajorEnabled && isDeptEnabled;
                return (
                  <div key={item.major} className={`px-4 py-3 flex items-center justify-between gap-3 ${effective ? 'bg-white' : 'bg-purple-50/40'}`}>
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
          </div>
        )}
      </section>
    </main>
  );
}