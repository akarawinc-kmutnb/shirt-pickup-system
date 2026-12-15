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
  const startDraw = (e) => { isDrawingRef.current = true; const ctx = canvasRef.current.getContext('2d'); const p = getPoint(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
  const moveDraw = (e) => { if (!isDrawingRef.current) return; if (e.cancelable) e.preventDefault(); const ctx = canvasRef.current.getContext('2d'); const p = getPoint(e); ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.strokeStyle = '#0f172a'; ctx.lineTo(p.x, p.y); ctx.stroke(); setHasSignature(true); };
  const endDraw = () => { isDrawingRef.current = false; };
  const clearSignature = () => { const canvas = canvasRef.current; if (canvas) canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height); setHasSignature(false); };
  if (!student) return null;
  const isUnspecified = student.originalSize === 'ยังไม่ระบุ' || student.originalSize === 'ไม่ได้กรอก';
  const isBackorderApproved = student.status === 'backorder';
  const isBackorderPending = student.status === 'backorder_pending';
  const isPickedFromBackorder = student.status === 'picked' && Boolean(student.backorderSize) && (isUnspecified || student.backorderSize !== student.originalSize);
  const showBackorderSizeCard = isBackorderApproved || isBackorderPending || isPickedFromBackorder;
  const effectivePickupSize = isBackorderApproved ? (pickupSizeOverride || student.backorderSize) : student.originalSize;
  const currentExtraStockLeft = isBackorderApproved && effectivePickupSize ? (remainingExtraStock[effectivePickupSize] ?? 0) : null;
  const isBackorderStockOut = isBackorderApproved && currentExtraStockLeft !== null && currentExtraStockLeft <= 0;
  const groupCheck = checkGroupAllowedToday(student, distributionSettings);
  const backorderPickupClosed = isBackorderApproved && !distributionSettings.backorderPickupEnabled;
  const hasGroupRestriction = !groupCheck.allowed || backorderPickupClosed;
  const canReceiveBySize = !isUnspecified || (isBackorderApproved && Boolean(effectivePickupSize));
  const canShowPickup = student.status !== 'picked' && !isBackorderPending && canReceiveBySize && (!hasGroupRestriction || isOverrideUnlocked);
  const resolveImageSrc = (raw) => {
    if (!raw) return '';
    const m = raw.match(/[?&]id=([a-zA-Z0-9_-]+)/) || raw.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (m && raw.includes('drive.google.com')) return `https://lh3.googleusercontent.com/d/${m[1]}=w600`;
    return raw;
  };
  const handleConfirmWithSig = () => {
    const sigDataUrl = canvasRef.current ? canvasRef.current.toDataURL('image/png') : '';
    onConfirmPickup(student.studentId, isOverrideUnlocked, sigDataUrl, isBackorderApproved ? effectivePickupSize : undefined);
  };
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div><p className="text-[11px] text-slate-400">รหัสนักศึกษา</p><h3 className="text-lg font-bold">{student.studentId}</h3></div>
          <button type="button" onClick={onClose} className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1"><StatusBadge status={student.status} /></div>
              <h4 className="text-base font-bold text-slate-900">{student.fullName}</h4>
              <p className="text-xs text-slate-600 mt-0.5">{student.department} • {student.major}</p>
            </div>
            {showBackorderSizeCard ? (
              <div className="px-3 py-2 rounded-2xl border-2 text-center shrink-0 min-w-[92px] bg-orange-50 border-orange-300 text-orange-900">
                <p className="text-[10px] font-bold uppercase whitespace-nowrap">{isPickedFromBackorder ? 'ไซส์ที่รับ (เก็บตก)' : 'ไซส์เก็บตก'}</p>
                <p className="text-2xl font-extrabold">{effectivePickupSize}</p>
                {isBackorderApproved && (
                  <p className={`text-[10px] font-bold mt-0.5 whitespace-nowrap ${isBackorderStockOut ? 'text-rose-600' : 'text-emerald-700'}`}>
                    {isBackorderStockOut ? 'สต็อกสำรองหมด (0)' : `สำรองเหลือ ${currentExtraStockLeft} ตัว`}
                  </p>
                )}
                {isUnspecified && <p className="text-[9px] text-orange-700 mt-0.5 whitespace-nowrap">จองเดิม: ยังไม่ระบุ</p>}
              </div>
            ) : (
              <div className={`px-3 py-2 rounded-2xl border-2 text-center shrink-0 min-w-[84px] ${isUnspecified ? 'bg-sky-50 border-sky-200 text-sky-900' : 'bg-blue-50 border-blue-200 text-blue-900'}`}>
                <p className="text-[10px] font-bold uppercase whitespace-nowrap">ไซส์จอง</p>
                <p className="text-xl font-extrabold whitespace-nowrap">{student.originalSize}</p>
              </div>
            )}
          </div>
          {isBackorderPending && (
            <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 space-y-2">
              <div className="flex items-center gap-2 text-purple-900 font-bold text-sm"><Clock className="w-4 h-4" /><span>อยู่ระหว่างรออนุมัติจาก Admin</span></div>
              <p className="text-xs text-purple-800">ขอรับไซส์เก็บตก: <b>{student.backorderSize}</b> ({student.backorderNote || '-'})</p>
              {isAdmin && <button type="button" onClick={() => onApproveBackorder(student.studentId)} className="w-full py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"><ShieldCheck className="w-4 h-4" /><span>อนุมัติคำขอเก็บตกทันที (Admin)</span></button>}
            </div>
          )}
          {student.status !== 'picked' && hasGroupRestriction && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2.5">
              <div className="flex items-start gap-2 text-rose-800"><AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" /><div className="text-xs"><p className="font-bold">ยังไม่เปิดให้รับเสื้อในรอบนี้</p><p className="mt-0.5">{backorderPickupClosed ? 'Admin ยังปิดการจ่ายเสื้อรอบเก็บตกชั่วคราว' : groupCheck.reason}</p></div></div>
              {!isOverrideUnlocked && <button type="button" onClick={() => setIsOverrideUnlocked(true)} className="w-full py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"><LockOpen className="w-3.5 h-3.5" /><span>ปลดล็อกอนุโลมจ่ายกรณีพิเศษ</span></button>}
            </div>
          )}
          {student.status === 'picked' ? (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-2">
              <p className="text-sm font-bold">รับเสื้อเรียบร้อยแล้วเมื่อ {student.updatedAt}</p>
              <p className="text-xs">ผู้ทำรายการ: {student.staffName}</p>
              {student.signatureUrl && <div className="bg-white p-2 rounded-xl border border-emerald-200"><img src={resolveImageSrc(student.signatureUrl)} alt="signature" className="h-20 mx-auto object-contain" /></div>}
            </div>
          ) : (
            <>
              {canShowPickup && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  {isBackorderApproved && (
                    <div className="space-y-2">
                      {isBackorderStockOut ? (
                        <div className="p-3 rounded-xl bg-rose-50 border-2 border-rose-400 text-rose-900 space-y-1">
                          <p className="text-xs font-bold flex items-center gap-1.5 text-rose-700"><AlertTriangle className="w-4 h-4 shrink-0" /><span>สต็อกเสื้อสำรองไซส์ {effectivePickupSize} หมดแล้ว (0 ตัว)!</span></p>
                          <p className="text-[11px] text-rose-800">ไม่สามารถจ่ายไซส์นี้ได้ กรุณาเลือกเปลี่ยนเป็นไซส์อื่นที่มีในสต็อกสำรองด้านล่างก่อนรับเสื้อ</p>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2 text-xs bg-emerald-50 border border-emerald-200 text-emerald-900 px-3 py-2 rounded-xl">
                          <span>สต็อกสำรองไซส์ <b>{effectivePickupSize}</b> คงเหลือ <b>{currentExtraStockLeft} ตัว</b></span>
                          <button type="button" onClick={() => setIsChangingPickupSize(!isChangingPickupSize)} className="text-blue-700 font-bold underline flex items-center gap-1 shrink-0"><RefreshCw className="w-3 h-3" /><span>{isChangingPickupSize ? 'ปิด' : 'เปลี่ยนไซส์'}</span></button>
                        </div>
                      )}
                      {(isBackorderStockOut || isChangingPickupSize) && (
                        <div className="p-3 rounded-xl bg-white border border-amber-300 space-y-1.5">
                          <label className="block text-[11px] font-bold text-slate-800">เลือกไซส์เสื้อที่จะจ่ายจริง (เช็กสต็อกสำรองอัตโนมัติ):</label>
                          <select value={effectivePickupSize} onChange={(e) => setPickupSizeOverride(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold">
                            {SHIRT_SIZES.map((sz) => {
                              const left = remainingExtraStock[sz] ?? 0;
                              return <option key={sz} value={sz} disabled={left <= 0}>ไซส์ {sz} — {left > 0 ? `เหลือในสต็อกสำรอง ${left} ตัว` : 'หมด (0 ตัว)'}</option>;
                            })}
                          </select>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="flex items-center justify-between"><span className="text-xs font-bold text-slate-700">ลงลายมือชื่อผู้รับเสื้อ</span><button type="button" onClick={clearSignature} className="text-xs text-rose-600 font-semibold">ล้างลายเซ็น</button></div>
                  <canvas ref={canvasRef} width={380} height={130} onMouseDown={startDraw} onMouseMove={moveDraw} onMouseUp={endDraw} onMouseLeave={endDraw} onTouchStart={startDraw} onTouchMove={moveDraw} onTouchEnd={endDraw} className="w-full h-32 bg-white border-2 border-dashed border-slate-300 rounded-xl touch-none cursor-crosshair" />
                  <button type="button" disabled={!hasSignature || isBackorderStockOut} onClick={handleConfirmWithSig} className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold text-sm flex items-center justify-center gap-2"><Check className="w-4 h-4" /><span>{isBackorderStockOut ? 'กรุณาเปลี่ยนไซส์ที่มีในสต็อกก่อน' : `ยืนยันรับเสื้อ (${effectivePickupSize})`}</span></button>
                </div>
              )}
              {student.status === 'pending' && (
                <div className="pt-1">
                  {!isBackorderFormOpen ? (
                    <button type="button" onClick={() => setIsBackorderFormOpen(true)} className="w-full py-3 px-4 rounded-xl border-2 border-orange-300 bg-orange-50/70 hover:bg-orange-100 text-orange-900 font-bold text-xs flex items-center justify-center gap-2"><PlusCircle className="w-4 h-4" /><span>{isUnspecified ? 'ลงทะเบียนขอรับเสื้อรอบเก็บตก (รออนุมัติ)' : 'ขอเปลี่ยนไซส์ / ลงทะเบียนเก็บตก'}</span></button>
                  ) : (
                    <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200 space-y-3">
                      <p className="text-xs font-bold text-orange-950">ส่งคำขอรับเสื้อรอบเก็บตก (Admin ต้องอนุมัติก่อนจึงรับเสื้อได้)</p>
                      <div><label className="block text-[11px] font-bold mb-1">ไซส์ที่ต้องการขอรับ</label><select value={backorderSize} onChange={(e) => setBackorderSize(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border bg-white text-sm font-bold">{SHIRT_SIZES.map((sz) => <option key={sz} value={sz}>ไซส์ {sz}</option>)}</select></div>
                      <div><label className="block text-[11px] font-bold mb-1">หมายเหตุ / เบอร์ติดต่อ</label><input type="text" value={backorderNote} onChange={(e) => setBackorderNote(e.target.value)} placeholder="เช่น ไม่ได้กรอกไซส์ตอนแรก / ขอเปลี่ยนไซส์" className="w-full px-3 py-2.5 rounded-xl border bg-white text-xs" /></div>
                      <div className="flex gap-2"><button type="button" onClick={() => setIsBackorderFormOpen(false)} className="flex-1 py-2.5 rounded-xl border bg-white text-xs font-semibold">ยกเลิก</button><button type="button" onClick={() => onRegisterBackorder(student.studentId, backorderSize, backorderNote)} className="flex-1 py-2.5 rounded-xl bg-orange-600 text-white text-xs font-bold">ส่งคำขอเก็บตก</button></div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}