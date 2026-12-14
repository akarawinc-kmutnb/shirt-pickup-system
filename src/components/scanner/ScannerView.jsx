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
    if (scannerRef.current && isCameraActive) {
      try { await scannerRef.current.stop(); } catch (e) {}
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
        { fps: 12, qrbox: { width: 240, height: 150 } },
        (decodedText) => {
          const cleaned = String(decodedText).trim();
          const now = Date.now();
          if (cleaned === lastScanRef.current.code && now - lastScanRef.current.time < 2500) return;
          lastScanRef.current = { code: cleaned, time: now };
          onScanCode(cleaned);
        },
        () => {}
      );
      setIsCameraActive(true);
      setCameraStatusText('กำลังสแกน (กล้องหลัง)');
    } catch (err) {
      setIsCameraActive(false);
      setCameraStatusText('ไม่สามารถเปิดกล้องได้');
      onNotify('ไม่สามารถเข้าถึงกล้องได้ (กรุณาอนุญาตสิทธิ์กล้อง หรือใช้ช่องค้นหาด้วยมือด้านล่าง)', 'error');
    }
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return students.filter((s) =>
      s.studentId.toLowerCase().includes(q) ||
      s.fullName.toLowerCase().includes(q)
    ).slice(0, 30);
  }, [students, searchQuery]);

  return (
    <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-4 space-y-4">
      <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
            <h2 className="text-sm font-bold text-slate-800">สแกน Barcode / QR Code บัตรนักศึกษา</h2>
          </div>
          <span className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${isCameraActive ? 'bg-emerald-100 text-emerald-700 font-semibold' : 'bg-slate-100 text-slate-500'}`}>{cameraStatusText}</span>
        </div>
        <div className="p-4">
          <div className="relative rounded-2xl overflow-hidden bg-slate-900 min-h-[230px] flex items-center justify-center border border-slate-800">
            <div id="react-qr-reader" className="w-full" />
            {!isCameraActive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-900/95">
                <div className="w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center mb-3 text-emerald-400">
                  <Camera className="w-7 h-7" />
                </div>
                <p className="text-sm font-medium text-white">แตะปุ่มด้านล่างเพื่อเปิดกล้องหลังสแกน</p>
                <p className="text-xs text-slate-400 mt-1">พร้อมข้อมูลนักศึกษา {students.length.toLocaleString()} คนจาก Google Sheets</p>
              </div>
            )}
          </div>
          <div className="mt-3 flex gap-2">
            {!isCameraActive ? (
              <button type="button" onClick={startCamera} className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2">
                <Camera className="w-5 h-5" />
                <span>เปิดกล้องสแกน</span>
              </button>
            ) : (
              <button type="button" onClick={stopCamera} className="flex-1 py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2">
                <StopCircle className="w-5 h-5" />
                <span>ปิดกล้อง</span>
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4">
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">ค้นหาด้วยมือ (Manual Search — จากชีต Size)</label>
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="พิมพ์รหัสนักศึกษา หรือชื่อ-นามสกุล..." className="w-full pl-11 pr-10 py-3.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 focus:bg-white" />
          {searchQuery && (
            <button type="button" onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
        <div className="mt-3 space-y-2 max-h-80 overflow-y-auto">
          {!searchQuery.trim() ? (
            <p className="text-xs text-slate-400 text-center py-3">พิมพ์รหัสนักศึกษาหรือชื่อเพื่อค้นหาแบบทันที</p>
          ) : searchResults.length === 0 ? (
            <div className="p-4 text-center text-xs text-rose-600 bg-rose-50 rounded-xl border border-rose-100">ไม่พบนักศึกษาที่ตรงกับ "{searchQuery}"</div>
          ) : (
            searchResults.map((s) => (
              <button key={s.studentId} type="button" onClick={() => onSelectStudent(s.studentId)} className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-emerald-700">{s.studentId}</span>
                    <StatusBadge status={s.status} />
                  </div>
                  <p className="text-sm font-semibold text-slate-800 truncate mt-0.5">{s.fullName}</p>
                  <p className="text-[11px] text-slate-500 truncate">{s.department} • {s.major}</p>
                </div>
                <div className="shrink-0 text-center bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
                  <span className="block text-[9px] text-slate-400 uppercase">ไซส์</span>
                  <span className="text-sm font-extrabold text-slate-800">{s.originalSize}</span>
                </div>
              </button>
            ))
          )}
        </div>
      </section>
    </main>
  );
}