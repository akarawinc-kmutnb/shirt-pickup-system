import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, StopCircle, Search, X } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
export default function ScannerView({ students, onScanCode, onSelectStudent, onNotify }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraStatusText, setCameraStatusText] = useState('กล้องปิดอยู่');
  const scannerRef = useRef(null);
  const lastScanRef = useRef({ code: '', time: 0 });
  const stopCamera = useCallback(async () => {
    if (scannerRef.current && isCameraActive) { try { await scannerRef.current.stop(); } catch (e) {} }
    setIsCameraActive(false); setCameraStatusText('กล้องปิดอยู่');
  }, [isCameraActive]);
  useEffect(() => () => { if (scannerRef.current) scannerRef.current.stop().catch(() => {}); }, []);
  const startCamera = async () => {
    try {
      setCameraStatusText('กำลังเปิดกล้อง...');
      if (!scannerRef.current) scannerRef.current = new Html5Qrcode('react-qr-reader', { verbose: false });
      await scannerRef.current.start({ facingMode: 'environment' }, { fps: 12, qrbox: { width: 240, height: 150 } }, (decodedText) => {
        const cleaned = String(decodedText).trim(); const now = Date.now();
        if (cleaned === lastScanRef.current.code && now - lastScanRef.current.time < 2500) return;
        lastScanRef.current = { code: cleaned, time: now }; onScanCode(cleaned);
      }, () => {});
      setIsCameraActive(true); setCameraStatusText('กำลังสแกน');
    } catch (err) { setIsCameraActive(false); setCameraStatusText('เปิดกล้องไม่ได้'); onNotify('ไม่สามารถเข้าถึงกล้องได้ กรุณาค้นหาด้วยมือด้านล่าง', 'error'); }
  };
  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return students.slice(0, 12);
    return students.filter((s) => s.studentId.toLowerCase().includes(q) || s.fullName.toLowerCase().includes(q) || s.department.toLowerCase().includes(q));
  }, [students, searchQuery]);
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-sm sm:text-base font-bold text-slate-800 leading-snug">สแกน QR Code / บาร์โค้ดรหัสนักศึกษา</h2>
            <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 whitespace-nowrap ${isCameraActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{cameraStatusText}</span>
          </div>
          <div className="relative bg-slate-900 rounded-2xl overflow-hidden min-h-[220px] flex items-center justify-center">
            <div id="react-qr-reader" className="w-full" />
            {!isCameraActive && <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 text-slate-300"><Camera className="w-10 h-10 text-blue-400 mb-2" /><p className="text-xs sm:text-sm font-medium">กด "เปิดกล้องสแกน" ด้านล่างเพื่อเริ่มต้น</p></div>}
          </div>
          <div className="mt-3.5 flex gap-2">
            {!isCameraActive ? (
              <button type="button" onClick={startCamera} className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2"><Camera className="w-4 h-4" /><span>เปิดกล้องสแกน</span></button>
            ) : (
              <button type="button" onClick={stopCamera} className="flex-1 py-3 px-4 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2"><StopCircle className="w-4 h-4" /><span>ปิดกล้อง</span></button>
            )}
          </div>
        </div>
      </div>
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-4 sm:p-5">
        <h3 className="text-sm sm:text-base font-bold text-slate-800 mb-3">ค้นหาด้วยรหัสนักศึกษา หรือ ชื่อ-นามสกุล</h3>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="พิมพ์รหัสนักศึกษา 8-13 หลัก หรือ ชื่อ..." className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-300 text-sm" />
          {searchQuery && <button type="button" onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"><X className="w-4 h-4" /></button>}
        </div>
        <div className="mt-3 divide-y divide-slate-100 max-h-80 overflow-y-auto">
          {filteredStudents.map((s) => (
            <button key={s.studentId} type="button" onClick={() => onSelectStudent(s.studentId)} className="w-full py-3 px-2 hover:bg-slate-50 flex items-center justify-between gap-2 text-left rounded-xl">
              <div className="min-w-0"><div className="flex items-center gap-2 flex-wrap"><span className="font-bold text-xs sm:text-sm text-blue-700">{s.studentId}</span><StatusBadge status={s.status} /></div><p className="text-xs sm:text-sm font-medium text-slate-800 truncate mt-0.5">{s.fullName}</p><p className="text-[11px] text-slate-500 truncate">{s.department} • {s.major}</p></div>
              <div className="text-right shrink-0 whitespace-nowrap"><span className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs">{(s.status === 'backorder' || s.status === 'backorder_pending' || (s.status === 'picked' && s.backorderSize)) ? `เก็บตก: ${s.backorderSize}` : `ไซส์ ${s.originalSize}`}</span></div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}