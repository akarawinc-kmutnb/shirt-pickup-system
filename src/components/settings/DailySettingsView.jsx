import React from 'react';
export default function DailySettingsView({ distributionSettings, onToggleGroup, onToggleBackorderPickup, onToggleUnassignedPickup }) {
  const depts = Object.keys(distributionSettings.departments || {});
  const majors = Object.keys(distributionSettings.majors || {});
  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-5 space-y-5">
      <section className="bg-white rounded-3xl border border-slate-200 p-5 space-y-4">
        <h2 className="text-base font-bold text-slate-900">ตั้งค่าเงื่อนไขการรับเสื้อพิเศษ (ซิงก์ Google Sheets)</h2>
        <div className="flex items-center justify-between p-4 rounded-2xl bg-blue-50 border border-blue-200">
          <div><p className="text-sm font-bold text-blue-950">เปิดให้กลุ่ม "ไม่ได้ระบุไซส์เสื้อ" รับเสื้อจากสต็อกสำรองทันที</p><p className="text-xs text-blue-700">หากปิด: นักศึกษาที่ไม่ได้กรอกไซส์จะรับเสื้อทันทีไม่ได้ แต่กรอกไซส์ลงทะเบียนเก็บตกไว้ก่อนได้</p></div>
          <button onClick={onToggleUnassignedPickup} className={`px-4 py-2 rounded-xl text-xs font-bold text-white ${distributionSettings.unassignedSizePickupEnabled !== false ? "bg-emerald-600" : "bg-rose-600"}`}>{distributionSettings.unassignedSizePickupEnabled !== false ? "เปิดอยู่" : "ปิดอยู่"}</button>
        </div>
        <div className="flex items-center justify-between p-4 rounded-2xl bg-orange-50 border border-orange-200">
          <div><p className="text-sm font-bold text-orange-950">เปิดให้รับเสื้อ "รอบเก็บตก" (Backorder Pickup)</p><p className="text-xs text-orange-700">ควบคุมการจ่ายเสื้อให้ผู้ที่ลงทะเบียนเก็บตกไว้</p></div>
          <button onClick={onToggleBackorderPickup} className={`px-4 py-2 rounded-xl text-xs font-bold text-white ${distributionSettings.backorderPickupEnabled !== false ? "bg-emerald-600" : "bg-rose-600"}`}>{distributionSettings.backorderPickupEnabled !== false ? "เปิดอยู่" : "ปิดอยู่"}</button>
        </div>
      </section>
      <section className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
        <h3 className="text-sm font-bold">เปิด/ปิด รายภาควิชา</h3>
        <div className="grid sm:grid-cols-2 gap-2">
          {depts.map((d) => {
            const on = distributionSettings.departments[d] !== false;
            return <button key={d} onClick={() => onToggleGroup("department", d)} className={`p-3 rounded-xl border text-left flex justify-between items-center ${on ? "bg-emerald-50 border-emerald-200" : "bg-rose-50 border-rose-200"}`}><span className="text-xs font-bold">{d}</span><span className="text-[11px] font-bold">{on ? "เปิด" : "ปิด"}</span></button>;
          })}
        </div>
        <h3 className="text-sm font-bold pt-2">เปิด/ปิด รายสาขาวิชา</h3>
        <div className="grid sm:grid-cols-2 gap-2">
          {majors.map((m) => {
            const on = distributionSettings.majors[m] !== false;
            return <button key={m} onClick={() => onToggleGroup("major", m)} className={`p-3 rounded-xl border text-left flex justify-between items-center ${on ? "bg-emerald-50 border-emerald-200" : "bg-rose-50 border-rose-200"}`}><span className="text-xs font-bold">{m}</span><span className="text-[11px] font-bold">{on ? "เปิด" : "ปิด"}</span></button>;
          })}
        </div>
      </section>
    </main>
  );
}