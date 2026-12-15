import React, { useState, useEffect, useRef } from 'react';
import { X, Check, AlertTriangle, LockOpen, ShieldCheck, Clock, PlusCircle } from 'lucide-react';
import { SHIRT_SIZES } from '../../constants/mockData';
import { checkGroupAllowedToday } from '../../utils/helpers';
import StatusBadge from '../common/StatusBadge';
export default function StudentResultModal({ student, distributionSettings, isAdmin, onClose, onConfirmPickup, onRegisterBackorder, onApproveBackorder }) {
  const [isOverrideUnlocked, setIsOverrideUnlocked] = useState(false);
  const [isBackorderFormOpen, setIsBackorderFormOpen] = useState(false);
  const [backorderSize, setBackorderSize] = useState('L');
  const [backorderNote, setBackorderNote] = useState('');
  const [hasSignature, setHasSignature] = useState(false);
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  useEffect(() => {
    if (!student) return;
    setIsOverrideUnlocked(false); setIsBackorderFormOpen(false); setHasSignature(false);
    setBackorderSize(student.backorderSize || (student.originalSize !== "ยังไม่ระบุ" ? student.originalSize : "L"));
    setBackorderNote(student.backorderNote || "");
  }, [student]);
  const getPoint = (e) => {
    const canvas = canvasRef.current; const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX; const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: (clientX - rect.left) * (canvas.width / rect.width), y: (clientY - rect.top) * (canvas.height / rect.height) };
  };
  const startDraw = (e) => { isDrawingRef.current = true; const ctx = canvasRef.current.getContext("2d"); const p = getPoint(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
  const draw = (e) => { if (!isDrawingRef.current) return; const ctx = canvasRef.current.getContext("2d"); ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.strokeStyle = "#0f172a"; const p = getPoint(e); ctx.lineTo(p.x, p.y); ctx.stroke(); setHasSignature(true); };
  const endDraw = () => { isDrawingRef.current = false; };
  const clearSig = () => { const c = canvasRef.current; if (c) c.getContext("2d").clearRect(0, 0, c.width, c.height); setHasSignature(false); };
  if (!student) return null;
  const isUnspecified = student.originalSize === "ยังไม่ระบุ" || student.originalSize === "ไม่ได้กรอก";
  const groupCheck = checkGroupAllowedToday(student, distributionSettings);
  const isGroupBlocked = !groupCheck.allowed && !isOverrideUnlocked;
  const isBackorderBlocked = student.status === "backorder" && !distributionSettings.backorderPickupEnabled && !isOverrideUnlocked;
  const isApprovalBlocked = student.status === "backorder_pending";
  const effectiveSize = ((student.status === "backorder" || student.status === "picked") && student.backorderSize) ? student.backorderSize : student.originalSize;
  const hasValidSize = !isUnspecified || (student.status === "backorder" && Boolean(student.backorderSize));
  const canShowPickup = student.status !== "picked" && hasValidSize && !isGroupBlocked && !isBackorderBlocked && !isApprovalBlocked;
  const canShowBackorderSection = student.status !== "picked" && (isUnspecified || student.status === "backorder_pending" || student.status === "backorder");
  const handleConfirm = () => { const sigData = canvasRef.current ? canvasRef.current.toDataURL("image/png") : ""; onConfirmPickup(student.studentId, sigData, isOverrideUnlocked); };
  const resolveSignatureSrc = (url) => {
    if (!url) return "";
    const match = url.match(/[?&]id=([a-zA-Z0-9_-]+)/) || url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (match && url.includes("drive.google.com")) return `https://lh3.googleusercontent.com/d/${match[1]}=w600`;
    return url;
  };
  const displaySigUrl = resolveSignatureSrc(student.signatureUrl || student.signature);
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between"><div><p className="text-[11px] text-slate-400">รหัสนักศึกษา</p><h3 className="text-lg font-bold">{student.studentId}</h3></div><button onClick={onClose} className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center"><X className="w-5 h-5" /></button></div>
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex justify-between items-start gap-3">
            <div className="min-w-0"><StatusBadge status={student.status} /><h4 className="text-lg font-bold text-slate-900 mt-1">{student.fullName}</h4><p className="text-xs text-slate-600">{student.department} • {student.major}</p></div>
            {student.backorderSize && student.status !== "pending" ? (
              <div className="bg-orange-50 border border-orange-300 rounded-2xl px-3.5 py-2 text-center shrink-0"><p className="text-[10px] font-bold text-orange-700">{student.status === "picked" ? "ไซส์ที่รับ (เก็บตก)" : "ไซส์เก็บตก"}</p><p className="text-2xl font-extrabold text-orange-700">{student.backorderSize}</p><p className="text-[9px] text-slate-500 mt-0.5">จองเดิม: {student.originalSize}</p></div>
            ) : (
              <div className="bg-white border border-blue-200 rounded-2xl px-3.5 py-2 text-center shrink-0"><p className="text-[10px] font-bold text-blue-600">ไซส์จอง</p><p className="text-2xl font-extrabold text-blue-900">{student.originalSize}</p></div>
            )}
          </div>
          {isGroupBlocked && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2.5">
              <div className="flex items-start gap-2.5"><AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" /><div className="text-xs text-rose-900"><p className="font-bold">กลุ่มนี้ถูกปิดการจ่ายเสื้อประจำวัน</p><p className="mt-0.5">{groupCheck.reason}</p></div></div>
              {isAdmin && <button type="button" onClick={() => setIsOverrideUnlocked(true)} className="w-full py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"><LockOpen className="w-3.5 h-3.5" /><span>ปลดล็อกจ่ายกรณีพิเศษ (Admin Override)</span></button>}
            </div>
          )}
          {isBackorderBlocked && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2.5">
              <div className="flex items-start gap-2.5"><AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" /><div className="text-xs text-amber-900"><p className="font-bold">ยังไม่เปิดให้รับเสื้อรอบเก็บตก</p><p className="mt-0.5">ขณะนี้ระบบปิดการจ่ายเสื้อรอบเก็บตกอยู่ กรุณาติดต่อ Admin</p></div></div>
              {isAdmin && <button type="button" onClick={() => setIsOverrideUnlocked(true)} className="w-full py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"><LockOpen className="w-3.5 h-3.5" /><span>ปลดล็อกจ่ายรอบเก็บตก (Admin Override)</span></button>}
            </div>
          )}
          {isApprovalBlocked && (
            <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 space-y-2.5">
              <div className="flex items-start gap-2.5"><Clock className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" /><div className="text-xs text-purple-900"><p className="font-bold">อยู่ระหว่างรออนุมัติเก็บตก (ไซส์ที่ขอ: {student.backorderSize})</p><p className="mt-0.5">ยังไม่สามารถรับเสื้อได้ จนกว่า Admin จะกดอนุมัติรายการนี้</p></div></div>
              {isAdmin && <button type="button" onClick={() => onApproveBackorder(student.studentId)} className="w-full py-2.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"><ShieldCheck className="w-4 h-4" /><span>Admin รับรอง / อนุมัติให้รับเสื้อรอบเก็บตก</span></button>}
            </div>
          )}
          {isUnspecified && student.status === "pending" && !isGroupBlocked && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
              <p className="font-bold">นักศึกษายังไม่ได้ระบุไซส์เสื้อตอนลงทะเบียน</p>
              <p>กรุณากดปุ่มด้านล่างเพื่อเลือกไซส์และส่งคำขอเก็บตกให้ Admin อนุมัติก่อนรับเสื้อ</p>
            </div>
          )}
          {canShowPickup && (
            <div className="space-y-3">
              <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-3">
                <div className="flex justify-between mb-1"><span className="text-xs font-bold">ลงลายมือชื่อผู้รับเสื้อ *</span><button type="button" onClick={clearSig} className="text-[11px] text-rose-600 font-semibold">ล้างลายเซ็น</button></div>
                <canvas ref={canvasRef} width={420} height={130} onMouseDown={startDraw} onMouseMove={draw} onMouseUp={endDraw} onMouseLeave={endDraw} onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={endDraw} className="w-full h-32 bg-white rounded-xl border border-slate-200 touch-none" />
              </div>
              <button onClick={handleConfirm} disabled={!hasSignature} className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2"><Check className="w-5 h-5" /><span>{student.status === "backorder" ? `ยืนยันรับเสื้อรอบเก็บตก (ไซส์ ${effectiveSize})` : `ยืนยันการรับเสื้อ (ไซส์ ${effectiveSize})`}</span></button>
            </div>
          )}
          {student.status === "picked" && <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900"><p className="font-bold">รับเสื้อเรียบร้อยแล้วเมื่อ {student.updatedAt}</p><p>ผู้ทำรายการ: {student.staffName}</p>{displaySigUrl && <img src={displaySigUrl} alt="ลายเซ็นผู้รับเสื้อ" referrerPolicy="no-referrer" className="mt-2 h-20 object-contain bg-white rounded-lg border p-1.5" />}</div>}
          {canShowBackorderSection && (
            !isBackorderFormOpen ? (
              <button type="button" onClick={() => setIsBackorderFormOpen(true)} className="w-full py-3 px-4 rounded-2xl bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-300 text-xs font-bold flex items-center justify-center gap-2"><PlusCircle className="w-4 h-4 text-orange-600" /><span>{student.status === "pending" ? "ลงทะเบียนเก็บตก / ระบุไซส์เสื้อ" : "แก้ไขข้อมูลลงทะเบียนเก็บตก"}</span></button>
            ) : (
              <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-200 space-y-2.5">
                <div className="flex items-center justify-between"><p className="text-xs font-bold text-orange-900">ลงทะเบียนเก็บตก (ส่งรออนุมัติจาก Admin)</p><button type="button" onClick={() => setIsBackorderFormOpen(false)} className="text-[11px] font-semibold text-slate-500 hover:text-slate-800">พับเก็บ</button></div>
                <select value={backorderSize} onChange={(e) => setBackorderSize(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-orange-300 bg-white text-sm font-semibold">{SHIRT_SIZES.map((sz) => <option key={sz} value={sz}>ขอรับไซส์ {sz}</option>)}</select>
                <input type="text" value={backorderNote} onChange={(e) => setBackorderNote(e.target.value)} placeholder="หมายเหตุ / เบอร์โทรติดต่อกลับ..." className="w-full px-3 py-2 rounded-xl border border-orange-300 bg-white text-xs" />
                <button onClick={() => onRegisterBackorder(student.studentId, backorderSize, backorderNote)} className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs">ส่งคำขอลงทะเบียนเก็บตก (รออนุมัติ)</button>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}