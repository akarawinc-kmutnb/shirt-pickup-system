import React, { useState, useEffect, useRef, useMemo } from 'react';
import { X, Check, AlertTriangle, LockOpen, ShieldCheck, Clock, PlusCircle, RefreshCw } from 'lucide-react';
import { SHIRT_SIZES } from '../../constants/mockData';
import { checkGroupAllowedToday } from '../../utils/helpers';
import StatusBadge from '../common/StatusBadge';
export default function StudentResultModal({ student, students = [], initialStock = {}, distributionSettings, isAdmin, onClose, onConfirmPickup, onRegisterBackorder, onApproveBackorder }) {
  const [isOverrideUnlocked, setIsOverrideUnlocked] = useState(false);
  const [isBackorderFormOpen, setIsBackorderFormOpen] = useState(false);
  const [backorderSize, setBackorderSize] = useState('L');
  const [backorderNote, setBackorderNote] = useState('');
  const [pickupSizeOverride, setPickupSizeOverride] = useState('');
  const [isChangingPickupSize, setIsChangingPickupSize] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const remainingExtraStock = useMemo(() => {
    const rem = {};
    SHIRT_SIZES.forEach((sz) => { rem[sz] = Number(initialStock[sz] ?? 0); });
    students.forEach((s) => {
      const isUn = s.originalSize === 'ยังไม่ระบุ' || s.originalSize === 'ไม่ได้กรอก';
      if (s.status === 'picked' && s.backorderSize && (isUn || s.backorderSize !== s.originalSize)) {
        rem[s.backorderSize] = (rem[s.backorderSize] ?? 0) - 1;
      }
    });
    return rem;
  }, [students, initialStock]);
  useEffect(() => {
    if (!student) return;
    setIsOverrideUnlocked(false); setIsBackorderFormOpen(false); setHasSignature(false); setIsChangingPickupSize(false);
    const initialBackSz = student.backorderSize || (student.originalSize !== 'ยังไม่ระบุ' ? student.originalSize : 'L');
    setBackorderSize(initialBackSz);
    setPickupSizeOverride(student.backorderSize || '');
    setBackorderNote(student.backorderNote || '');
  }, [student]);
  const getPoint = (e) => {
    const canvas = canvasRef.current; const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX; const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: (clientX - rect.left) * (canvas.width / rect.width), y: (clientY - rect.top) * (canvas.height / rect.height) };
  };
  const startDraw = (e) => {
    isDrawingRef.current = true; const ctx = canvasRef.current.getContext('2d'); const p = getPoint(e);
    ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.strokeStyle = '#0f172a'; ctx.beginPath(); ctx.moveTo(p.x, p.y);
  };
  const draw = (e) => {
    if (!isDrawingRef.current) return; if (e.cancelable) e.preventDefault();
    const ctx = canvasRef.current.getContext('2d'); const p = getPoint(e); ctx.lineTo(p.x, p.y); ctx.stroke(); setHasSignature(true);
  };
  const endDraw = () => { isDrawingRef.current = false; };
  const clearSignature = () => {
    const canvas = canvasRef.current; if (canvas) canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };
  if (!student) return null;
  const isUnspecified = !student.originalSize || student.originalSize === 'ยังไม่ระบุ' || student.originalSize === 'ไม่ได้กรอก';
  const isBackorderApproved = student.status === 'backorder';
  const isBackorderPending = student.status === 'backorder_pending';
  const hasRegisteredBackorder = isBackorderApproved || isBackorderPending;
  const isPickedFromBackorder = student.status === 'picked' && Boolean(student.backorderSize);
  const groupCheck = checkGroupAllowedToday(student, distributionSettings);
  const blockedByGroup = !groupCheck.allowed && !isOverrideUnlocked && student.status !== 'picked';
  const blockedByBackorderSetting = isBackorderApproved && !distributionSettings.backorderPickupEnabled && !isOverrideUnlocked;
  const blockedByPendingApproval = isBackorderPending;
  const activePickupSize = isBackorderApproved ? (pickupSizeOverride || student.backorderSize || student.originalSize) : student.originalSize;
  const activeStockCount = isBackorderApproved ? (remainingExtraStock[activePickupSize] ?? 0) : null;
  const isOutOfStock = isBackorderApproved && activeStockCount <= 0;
  const canShowPickup = student.status !== 'picked' && (!isUnspecified || (isBackorderApproved && Boolean(student.backorderSize))) && !blockedByGroup && !blockedByBackorderSetting && !blockedByPendingApproval;
  const canRegisterBackorder = student.status === 'pending' && isUnspecified && !hasRegisteredBackorder;
  const handleConfirmWithSig = () => {
    const sigData = canvasRef.current ? canvasRef.current.toDataURL('image/png') : '';
    const changedSize = isBackorderApproved && activePickupSize !== student.backorderSize ? activePickupSize : null;
    onConfirmPickup(student.studentId, isOverrideUnlocked, sigData, changedSize);
  };
  const formatSignatureUrl = (raw) => {
    if (!raw) return '';
    const str = String(raw).trim();
    const idMatch = str.match(/[?&]id=([a-zA-Z0-9_-]+)/) || str.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (idMatch && str.includes('drive.google.com')) return `https://lh3.googleusercontent.com/d/${idMatch[1]}=w600`;
    return str;
  };
  const resolvedSignature = formatSignatureUrl(student.signatureUrl || student.signature);
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/75 backdrop-blur-xs p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div><p className="text-[11px] text-slate-400">รหัสนักศึกษา</p><h3 className="text-lg font-bold">{student.studentId}</h3></div>
          <button type="button" onClick={onClose} className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <StatusBadge status={student.status} />
              <h4 className="text-base sm:text-lg font-bold text-slate-900 mt-1.5">{student.fullName}</h4>
              <p className="text-xs text-slate-600 mt-0.5">{student.department} • {student.major}</p>
            </div>
            <div className={`px-3.5 py-2 rounded-2xl border text-center shrink-0 ${(isBackorderApproved || isBackorderPending || isPickedFromBackorder) ? 'bg-orange-50 border-orange-200' : 'bg-white border-slate-200'}`}>
              <span className={`block text-[10px] font-bold ${(isBackorderApproved || isBackorderPending || isPickedFromBackorder) ? 'text-orange-700' : 'text-blue-600'}`}>
                {isPickedFromBackorder ? 'ไซส์ที่รับ (เก็บตก)' : (isBackorderApproved || isBackorderPending) ? 'ไซส์เก็บตก' : 'ไซส์จอง'}
              </span>
              <span className={`text-xl font-extrabold ${(isBackorderApproved || isBackorderPending || isPickedFromBackorder) ? 'text-orange-600' : 'text-blue-700'}`}>
                {(isBackorderApproved || isBackorderPending || isPickedFromBackorder) ? (activePickupSize || student.backorderSize) : student.originalSize}
              </span>
              {(isBackorderApproved || isBackorderPending || isPickedFromBackorder) && (
                <span className="block text-[9px] text-slate-500 mt-0.5">จองเดิม: {student.originalSize}</span>
              )}
            </div>
          </div>
          {student.status === 'picked' && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-2">
              <p className="text-xs font-bold text-emerald-900">รับเสื้อเรียบร้อยแล้วเมื่อ {student.updatedAt}</p>
              {student.staffName && <p className="text-[11px] text-emerald-800">ผู้ทำรายการ: {student.staffName}</p>}
              {resolvedSignature && (
                <img src={resolvedSignature} alt="ลายเซ็นผู้รับเสื้อ" referrerPolicy="no-referrer" className="h-20 w-full object-contain bg-white rounded-xl border border-emerald-200 p-1" />
              )}
            </div>
          )}
          {isBackorderPending && (
            <div className="bg-purple-50 border-2 border-purple-200 rounded-2xl p-4 space-y-2">
              <p className="text-xs font-bold text-purple-900 flex items-center gap-1.5"><Clock className="w-4 h-4" /><span>คำขอเก็บตกกำลังรอ Admin อนุมัติ (ไซส์ {student.backorderSize})</span></p>
              <p className="text-[11px] text-purple-800">ระบบล็อกการจ่ายเสื้อจนกว่า Admin จะกดอนุมัติคำขอในหน้า "อนุมัติเก็บตก"</p>
              {isAdmin && (
                <button type="button" onClick={() => onApproveBackorder(student.studentId)} className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /><span>อนุมัติคำขอเก็บตกทันที (Admin)</span>
                </button>
              )}
            </div>
          )}
          {blockedByGroup && (
            <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-4 space-y-2.5">
              <p className="text-xs font-bold text-rose-900 flex items-center gap-1.5"><AlertTriangle className="w-4 h-4" /><span>นอกเงื่อนไขกลุ่มรับเสื้อประจำวัน: {groupCheck.reason}</span></p>
              <button type="button" onClick={() => setIsOverrideUnlocked(true)} className="w-full py-2.5 bg-rose-600 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5"><LockOpen className="w-3.5 h-3.5" /><span>ปลดล็อกจ่ายกรณีพิเศษ (Override)</span></button>
            </div>
          )}
          {blockedByBackorderSetting && (
            <div className="bg-orange-50 border-2 border-orange-200 rounded-2xl p-4 space-y-2.5">
              <p className="text-xs font-bold text-orange-900">ระบบปิดการรับเสื้อรอบเก็บตกชั่วคราว</p>
              <button type="button" onClick={() => setIsOverrideUnlocked(true)} className="w-full py-2.5 bg-orange-600 text-white text-xs font-bold rounded-xl">ปลดล็อกจ่ายกรณีพิเศษ</button>
            </div>
          )}
          {canShowPickup && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
              {isBackorderApproved && (
                <div className="space-y-2.5">
                  <div className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${isOutOfStock ? 'bg-rose-50 border-rose-300 text-rose-900' : 'bg-emerald-50 border-emerald-200 text-emerald-900'}`}>
                    <div className="text-xs font-bold">
                      {isOutOfStock ? (
                        <span className="flex items-center gap-1.5 text-rose-700"><AlertTriangle className="w-4 h-4 shrink-0" /><span>สต็อกสำรองไซส์ {activePickupSize} หมดแล้ว! (เหลือ 0 ตัว)</span></span>
                      ) : (
                        <span>สต็อกสำรองไซส์ {activePickupSize} คงเหลือ <b className="text-sm">{activeStockCount}</b> ตัว</span>
                      )}
                    </div>
                    <button type="button" onClick={() => setIsChangingPickupSize(!isChangingPickupSize)} className="text-[11px] font-bold underline text-blue-700 shrink-0 flex items-center gap-1">
                      <RefreshCw className="w-3 h-3" /><span>{isChangingPickupSize ? 'ปิด' : 'เปลี่ยนไซส์'}</span>
                    </button>
                  </div>
                  {(isOutOfStock || isChangingPickupSize) && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                      <p className="text-[11px] font-bold text-amber-900">
                        {isOutOfStock ? '⚠️ กรุณาเลือกไซส์เสื้อสำรองอื่นที่ยังมีในสต็อกเพื่อจ่ายแทน:' : 'เลือกเปลี่ยนไซส์เสื้อที่จ่ายจริง (ตัดจากสต็อกสำรอง):'}
                      </p>
                      <select value={activePickupSize} onChange={(e) => setPickupSizeOverride(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-amber-300 text-xs font-bold bg-white">
                        {SHIRT_SIZES.map((sz) => {
                          const rem = remainingExtraStock[sz] ?? 0;
                          return (
                            <option key={sz} value={sz} disabled={rem <= 0}>
                              ไซส์ {sz} {rem <= 0 ? '(หมด - เหลือ 0 ตัว)' : `(เหลือ ${rem} ตัว)`}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  )}
                </div>
              )}
              {!isOutOfStock && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">ลงลายมือชื่อผู้รับเสื้อ</span>
                    <button type="button" onClick={clearSignature} className="text-xs text-rose-600 font-semibold">ล้างลายเซ็น</button>
                  </div>
                  <canvas ref={canvasRef} width={440} height={150} onMouseDown={startDraw} onMouseMove={draw} onMouseUp={endDraw} onMouseLeave={endDraw} onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={endDraw} className="w-full h-36 bg-white border-2 border-dashed border-slate-300 rounded-2xl touch-none cursor-crosshair" />
                  <button type="button" disabled={!hasSignature} onClick={handleConfirmWithSig} className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2">
                    <Check className="w-5 h-5" /><span>ยืนยันรับเสื้อ ({activePickupSize})</span>
                  </button>
                </>
              )}
            </div>
          )}
          {canRegisterBackorder && (
            <div className="pt-1">
              {!isBackorderFormOpen ? (
                <button type="button" onClick={() => setIsBackorderFormOpen(true)} className="w-full py-3 px-4 bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 font-semibold rounded-2xl text-xs flex items-center justify-center gap-1.5">
                  <PlusCircle className="w-4 h-4" /><span>ลงทะเบียนขอรับเสื้อรอบเก็บตก</span>
                </button>
              ) : (
                <div className="bg-orange-50/70 border border-orange-200 rounded-2xl p-4 space-y-3">
                  <h5 className="text-xs font-bold text-orange-900">ส่งคำขอรับเสื้อรอบเก็บตก (Admin ต้องอนุมัติก่อนจึงรับเสื้อได้)</h5>
                  <div><label className="block text-[11px] font-semibold text-slate-700 mb-1">ไซส์ที่ต้องการขอรับ</label><select value={backorderSize} onChange={(e) => setBackorderSize(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">{SHIRT_SIZES.map((sz) => <option key={sz} value={sz}>ไซส์ {sz}</option>)}</select></div>
                  <div><label className="block text-[11px] font-semibold text-slate-700 mb-1">หมายเหตุ / เบอร์ติดต่อ</label><input type="text" value={backorderNote} onChange={(e) => setBackorderNote(e.target.value)} placeholder="เช่น ไม่ได้กรอกไซส์ตอนแรก / เบอร์โทรติดต่อ" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white" /></div>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setIsBackorderFormOpen(false)} className="py-2.5 bg-white border border-slate-300 text-slate-700 text-xs font-semibold rounded-xl">ยกเลิก</button>
                    <button type="button" onClick={() => onRegisterBackorder(student.studentId, backorderSize, backorderNote)} className="py-2.5 bg-orange-600 text-white text-xs font-bold rounded-xl">ส่งคำขอเก็บตก</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}