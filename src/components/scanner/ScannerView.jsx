import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, StopCircle, Search, X, Lock } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
export default function ScannerView({ students, distributionSettings, onScanCode, onSelectStudent, onNotify }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const scannerRef = useRef(null);
  const lastScanRef = useRef({ code: "", time: 0 });
  const stopCamera = useCallback(async () => {
    if (scannerRef.current && isCameraActive) { try { await scannerRef.current.stop(); } catch {} }
    setIsCameraActive(false);
  }, [isCameraActive]);
  useEffect(() => () => { if (scannerRef.current) scannerRef.current.stop().catch(() => {}); }, []);
  const startCamera = async () => {
    try {
      if (!scannerRef.current) scannerRef.current = new Html5Qrcode("react-qr-reader", { verbose: false });
      await scannerRef.current.start({ facingMode: "environment" }, { fps: 12, qrbox: { width: 240, height: 150 } }, (txt) => {
        const cleaned = String(txt).trim(); const now = Date.now();
        if (cleaned === lastScanRef.current.code && now - lastScanRef.current.time < 2500) return;
        lastScanRef.current = { code: cleaned, time: now }; onScanCode(cleaned);
      }, () => {});
      setIsCameraActive(true);
    } catch { setIsCameraActive(false); onNotify("ไม่สามารถเปิดกล้องได้ กรุณาอนุญาตสิทธิ์กล้อง", "error"); }
  };
  const closedDepts = Object.entries(distributionSettings?.departments || {}).filter(([, v]) => v === false).map(([k]) => k);
  const closedMajors = Object.entries(distributionSettings?.majors || {}).filter(([, v]) => v === false).map(([k]) => k);
  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return students.slice(0, 12);
    return students.filter((s) => s.studentId.toLowerCase().includes(q) || s.fullName.toLowerCase().includes(q) || s.department.toLowerCase().includes(q) || s.major.toLowerCase().includes(q)).slice(0, 30);
  }, [students, searchQuery]);
  return (
    <section className="space-y-4">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-3"><h2 className="text-sm sm:text-base font-bold text-slate-900">สแกน QR Code / บาร์โค้ดรหัสนักศึกษา</h2><span className={`text-[11px] sm:text-xs font-semibold px-3 py-1 rounded-full shrink-0 whitespace-nowrap ${isCameraActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{isCameraActive ? "กำลังสแกน" : "กล้องปิดอยู่"}</span></div>
        <div className="relative w-full max-w-md mx-auto"><div id="react-qr-reader" className="w-full min-h-[240px]" />{!isCameraActive && <div className="absolute inset-0 rounded-2xl bg-slate-900/90 flex flex-col items-center justify-center p-6 text-center text-white"><Camera className="w-10 h-10 text-blue-400 mb-2" /><p className="text-sm font-medium">กด "เปิดกล้องสแกน" ด้านล่างเพื่อเริ่มต้น</p></div>}</div>
        <div className="flex gap-2.5 mt-4 max-w-md mx-auto">
          {!isCameraActive ? <button onClick={startCamera} className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-2xl text-sm flex items-center justify-center gap-2"><Camera className="w-5 h-5" /><span>เปิดกล้องสแกน</span></button> : <button onClick={stopCamera} className="flex-1 py-3 px-4 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-2xl text-sm flex items-center justify-center gap-2"><StopCircle className="w-5 h-5" /><span>ปิดกล้อง</span></button>}
        </div>
      </div>
      {(closedDepts.length > 0 || closedMajors.length > 0) && (
        <div className="bg-rose-50 border border-rose-200 rounded-3xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-rose-800 font-bold text-xs sm:text-sm"><Lock className="w-4 h-4 shrink-0" /><span>รายการภาควิชา / สาขาที่ปิดรับเสื้อวันนี้ (ห้ามจ่ายเสื้อ)</span></div>
          <div className="flex flex-wrap gap-1.5">{closedDepts.map((d) => <span key={d} className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-600 text-white">ภาควิชา: {d}</span>)}{closedMajors.map((m) => <span key={m} className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-600 text-white">สาขา: {m}</span>)}</div>
        </div>
      )}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-4 sm:p-5 space-y-3">
        <h3 className="text-sm font-bold text-slate-900">ค้นหาด้วยรหัสนักศึกษา หรือ ชื่อ-นามสกุล</h3>
        <div className="relative"><Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" /><input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="พิมพ์รหัสนักศึกษา 8-13 หลัก หรือ ชื่อ..." className="w-full pl-11 pr-10 py-3 rounded-2xl border border-slate-300 text-sm" />{searchQuery && <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"><X className="w-5 h-5" /></button>}</div>
        <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">{filteredStudents.map((s) => <button key={s.studentId} onClick={() => onSelectStudent(s.studentId)} className="w-full py-3 px-2.5 hover:bg-slate-50 flex items-center justify-between gap-2 text-left rounded-xl"><div><div className="flex items-center gap-2"><span className="text-xs font-bold text-blue-700">{s.studentId}</span><StatusBadge status={s.status} /></div><p className="text-sm font-semibold text-slate-900">{s.fullName}</p><p className="text-xs text-slate-500">{s.department} • {s.major}</p></div><span className="text-xs font-bold text-slate-800 shrink-0 whitespace-nowrap">{s.status === "backorder" && s.backorderSize ? `เก็บตก: ${s.backorderSize}` : `ไซส์ ${s.originalSize}`}</span></button>)}</div>
      </div>
    </section>
  );
}