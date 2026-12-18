import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { Camera, StopCircle, Search, X } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';

export default function ScannerView({ students, onScanCode, onSelectStudent, onNotify }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraStatusText, setCameraStatusText] = useState('กล้องปิดอยู่');
  const scannerRef = useRef(null);
  const lastScanRef = useRef({ code: "", time: 0 });

  const stopCamera = useCallback(async () => {
    if (scannerRef.current && isCameraActive) {
      try { await scannerRef.current.stop(); } catch {}
    }
    setIsCameraActive(false);
    setCameraStatusText('กล้องปิดอยู่');
  }, [isCameraActive]);

  useEffect(() => {
    return () => { if (scannerRef.current) scannerRef.current.stop().catch(() => {}); };
  }, []);

  const startCamera = async () => {
    try {
      setCameraStatusText('กำลังเปิดกล้อง...');
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode('react-qr-reader', { verbose: false });
      }
      await scannerRef.current.start(
        { facingMode: 'environment' },
        {
          fps: 12,
          qrbox: (viewfinderWidth, viewfinderHeight) => ({
            width: Math.min(viewfinderWidth * 0.92, 420),
            height: Math.min(viewfinderHeight * 0.75, 260)
          }),
          formatsToSupport: [
            Html5QrcodeSupportedFormats.QR_CODE,
            Html5QrcodeSupportedFormats.CODABAR,
            Html5QrcodeSupportedFormats.CODE_39,
            Html5QrcodeSupportedFormats.CODE_93,
            Html5QrcodeSupportedFormats.CODE_128,
            Html5QrcodeSupportedFormats.EAN_13,
            Html5QrcodeSupportedFormats.EAN_8,
            Html5QrcodeSupportedFormats.ITF,
            Html5QrcodeSupportedFormats.UPC_A,
            Html5QrcodeSupportedFormats.UPC_E
          ]
        },
        (decodedText) => {
          const cleaned = String(decodedText)
            .replace(/[\u200B-\u200D\uFEFF]/g, '')
            .replace(/\s+/g, '')
            .trim();
          const now = Date.now();
          if (cleaned === lastScanRef.current.code && now - lastScanRef.current.time < 2500) return;
          lastScanRef.current = { code: cleaned, time: now };
          onScanCode(cleaned);
        },
        () => {}
      );
      setIsCameraActive(true);
      setCameraStatusText('กำลังสแกน (กล้องหลัง)');
    } catch {
      setIsCameraActive(false);
      setCameraStatusText('ไม่สามารถเปิดกล้องได้');
      onNotify('ไม่สามารถเข้าถึงกล้องได้ กรุณาอนุญาตสิทธิ์กล้องหรือค้นหารหัสนักศึกษาด้านล่าง', 'error');
    }
  };

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return students.filter((s) => s.studentId.toLowerCase().includes(q) || s.fullName.toLowerCase().includes(q)).slice(0, 20);
    }

    const getPickupTime = (updatedAt) => {
      const value = String(updatedAt || '').trim();
      const dateTime = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})/);
      if (dateTime) {
        return new Date(+dateTime[3], +dateTime[2] - 1, +dateTime[1], +dateTime[4], +dateTime[5]).getTime();
      }

      const time = value.match(/^(\d{1,2}):(\d{2})/);
      return time ? +time[1] * 60 + +time[2] : Number.NEGATIVE_INFINITY;
    };

    return [...students]
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'picked' ? -1 : 1;
        if (a.status !== 'picked') return 0;
        return getPickupTime(b.updatedAt) - getPickupTime(a.updatedAt);
      })
      .slice(0, 12);
  }, [students, searchQuery]);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3.5">
        <div id="react-qr-reader" className={isCameraActive ? "w-full overflow-hidden rounded-2xl" : "hidden"} />
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900">สแกน QR Code / บาร์โค้ดบัตรนักศึกษา</h2>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${isCameraActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isCameraActive ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`} />
                {cameraStatusText}
              </span>
            </div>
            <p className="text-xs text-slate-500">ภาพจากกล้องจะแสดงเหนือปุ่มเมื่อเริ่มสแกน</p>
          </div>
          {!isCameraActive ? (
            <button type="button" onClick={startCamera} className="w-full sm:w-auto py-3.5 px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 shrink-0 transition">
              <Camera className="w-4 h-4 shrink-0" /><span>เปิดกล้องสแกน</span>
            </button>
          ) : (
            <button type="button" onClick={stopCamera} className="w-full sm:w-auto py-3.5 px-5 rounded-2xl bg-rose-600 hover:bg-rose-700 active:scale-[0.99] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-md shadow-rose-600/20 shrink-0 transition">
              <StopCircle className="w-4 h-4 shrink-0" /><span>ปิดกล้องสแกน</span>
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-slate-900">ค้นหารหัสนักศึกษา / ชื่อ-นามสกุล</h3>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="พิมพ์รหัสนักศึกษา หรือ ชื่อ-นามสกุล..." className="w-full pl-10 pr-10 py-3 rounded-2xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          {searchQuery && (
            <button type="button" onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="divide-y divide-slate-100">
          {filteredStudents.map((s) => (
            <button key={s.studentId} type="button" onClick={() => onSelectStudent(s.studentId)} className="w-full py-3 px-2 hover:bg-slate-50 flex items-center justify-between gap-2 text-left transition rounded-xl">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-extrabold text-blue-700">{s.studentId}</span>
                  <StatusBadge status={s.status} />
                </div>
                <p className="text-sm font-bold text-slate-900 truncate mt-0.5">{s.fullName}</p>
                <p className="text-[11px] text-slate-500">{s.department} • {s.major}</p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-xs font-extrabold text-slate-800">
                  {s.backorderSize ? `เก็บตก: ${s.backorderSize}` : `ไซส์: ${s.originalSize}`}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}