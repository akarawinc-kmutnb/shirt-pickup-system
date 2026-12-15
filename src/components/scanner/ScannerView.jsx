import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, StopCircle, Search } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
export default function ScannerView({ students, onScanCode, onSelectStudent, onNotify }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const scannerRef = useRef(null);
  const lastScanRef = useRef({ code: "", time: 0 });
  const stopCamera = useCallback(async () => {
    if (scannerRef.current) { try { await scannerRef.current.stop(); } catch {} }
    setIsCameraActive(false);
  }, []);
  useEffect(() => () => { if (scannerRef.current) scannerRef.current.stop().catch(() => {}); }, []);
  const startCamera = async () => {
    try {
      if (!scannerRef.current) scannerRef.current = new Html5Qrcode('react-qr-reader', { verbose: false });
      await scannerRef.current.start({ facingMode: 'environment' }, { fps: 12, qrbox: { width: 240, height: 150 } }, (txt) => {
        const cleaned = String(txt).trim();
        const now = Date.now();
        if (cleaned === lastScanRef.current.code && now - lastScanRef.current.time < 2500) return;
        lastScanRef.current = { code: cleaned, time: now };
        onScanCode(cleaned);
      }, () => {});
      setIsCameraActive(true);
    } catch { setIsCameraActive(false); onNotify('ไม่สามารถเข้าถึงกล้องได้ กรุณาใช้ช่องค้นหาด้านล่าง', 'error'); }
  };
  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return students.slice(0, 12);
    return students.filter((s) => s.studentId.toLowerCase().includes(q) || s.fullName.toLowerCase().includes(q) || s.department.toLowerCase().includes(q)).slice(0, 30);
  }, [students, searchQuery]);
  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-5 space-y-5">
      <section className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between gap-2">
          <div><h2 className="text-base sm:text-lg font-bold text-slate-900">สแกนบาร์โค้ด / QR Code บัตรนักศึกษา</h2><p className="text-xs text-slate-500">รองรับรหัสนักศึกษา 13 หลัก หรือรหัสพิเศษ</p></div>
          {!isCameraActive ? (
            <button onClick={startCamera} className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5"><Camera className="w-4 h-4" /><span>เปิดกล้อง</span></button>
          ) : (
            <button onClick={stopCamera} className="px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5"><StopCircle className="w-4 h-4" /><span>ปิดกล้อง</span></button>
          )}
        </div>
        <div className="p-4 sm:p-5 bg-slate-900">
          <div id="react-qr-reader" className="w-full min-h-[200px]" />
          {!isCameraActive && <p className="text-center text-slate-400 text-xs mt-2">กดปุ่ม "เปิดกล้อง" หรือพิมพ์ค้นหารหัสนักศึกษาด้านล่าง</p>}
        </div>
      </section>
      <section className="bg-white rounded-3xl shadow-sm border border-slate-200 p-4 sm:p-5 space-y-3">
        <h3 className="text-sm sm:text-base font-bold text-slate-900">ค้นหาด้วยรหัสนักศึกษา / ชื่อ (Manual Search)</h3>
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && onScanCode(searchQuery)} placeholder="พิมพ์รหัสนักศึกษา 13 หลัก หรือชื่อ-นามสกุล..." className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-slate-300 bg-slate-50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto rounded-2xl border border-slate-200">
          {filtered.map((s) => (
            <button key={s.studentId} type="button" onClick={() => onSelectStudent(s.studentId)} className="w-full text-left px-4 py-3 hover:bg-blue-50 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2"><span className="font-mono text-xs font-bold text-blue-700">{s.studentId}</span><StatusBadge status={s.status} /></div>
                <p className="text-sm font-semibold text-slate-900 truncate mt-0.5">{s.fullName}</p>
                <p className="text-[11px] text-slate-500 truncate">{s.department} • {s.major}</p>
              </div>
              <div className="text-right shrink-0">
                <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold ${s.originalSize === 'ยังไม่ระบุ' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-800'}`}>ไซส์ {s.originalSize}</span>
                {s.backorderSize && <p className="text-[10px] font-semibold text-orange-600 mt-0.5">เก็บตก: {s.backorderSize}</p>}
              </div>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}