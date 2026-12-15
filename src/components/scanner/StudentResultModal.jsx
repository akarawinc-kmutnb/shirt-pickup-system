import React, { useState, useEffect, useRef } from 'react';
import { X, Check, AlertTriangle, LockOpen, ShieldCheck, Clock, PlusCircle } from 'lucide-react';
import { SHIRT_SIZES } from '../../constants/mockData';
import { checkGroupAllowedToday } from '../../utils/helpers';
import StatusBadge from '../common/StatusBadge';
export default function StudentResultModal({ student, isAdmin, isSaving, distributionSettings, onRequestConfirm, onClose, onConfirmPickup, onRegisterBackorder, onApproveBackorder, onConfirmBackorderDispense, onNotify }) {
  const [isOverridden, setIsOverridden] = useState(false);
  const [showBackorderForm, setShowBackorderForm] = useState(false);
  const [backorderSize, setBackorderSize] = useState('L');
  const [backorderNote, setBackorderNote] = useState('');
  const [hasSigned, setHasSigned] = useState(false);
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  useEffect(() => {
    if (!student) return;
    setIsOverridden(false);
    setShowBackorderForm(false);
    setBackorderSize(student.backorderSize || (SHIRT_SIZES.includes(student.originalSize) ? student.originalSize : 'L'));
    setBackorderNote(student.backorderNote || '');
    setHasSigned(false);
    if (canvasRef.current) canvasRef.current.getContext("2d").clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
  }, [student]);
  if (!student) return null;
  const isUnassigned = student.originalSize === 'ยังไม่ระบุ';
  const isBackorderPending = student.status === 'backorder_pending';
  const isBackorderApproved = student.status === 'backorder';
  const needsBackorderRegistrationFirst = isUnassigned && student.status === "pending";
  const canShowBackorderSection = student.status !== "picked" && (isUnassigned || isBackorderPending || isBackorderApproved);
  const displaySizeLabel = isBackorderApproved && student.backorderSize ? "ไซส์เก็บตก" : (isBackorderPending && student.backorderSize ? "ไซส์ที่ขอ" : "ไซส์จอง");
  const displaySizeValue = (isBackorderApproved || isBackorderPending) && student.backorderSize ? student.backorderSize : student.originalSize;
  const backorderClosed = isBackorderApproved && distributionSettings.backorderPickupEnabled === false;
  const groupCheck = checkGroupAllowedToday(student, distributionSettings);
  const isBlocked = !isOverridden && (!groupCheck.allowed || backorderClosed);
  const blockReason = !groupCheck.allowed ? groupCheck.reason : "ปิดการรับเสื้อรอบเก็บตกชั่วคราว";
  const canSignAndDispense = student.status !== "picked" && !needsBackorderRegistrationFirst && !isBackorderPending && !isBlocked;
  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: (cx - rect.left) * (canvasRef.current.width / rect.width), y: (cy - rect.top) * (canvasRef.current.height / rect.height) };
  };
  const startDraw = (e) => {
    const ctx = canvasRef.current.getContext("2d");
    const { x, y } = getPos(e);
    ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.strokeStyle = "#0f172a"; ctx.beginPath(); ctx.moveTo(x, y);
    drawingRef.current = true; setHasSigned(true);
  };
  const moveDraw = (e) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    const { x, y } = getPos(e); ctx.lineTo(x, y); ctx.stroke();
  };
  const endDraw = () => { drawingRef.current = false; };
  const clearSig = () => {
    canvasRef.current.getContext("2d").clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    setHasSigned(false);
  };
  const handlePickupClick = () => {
    if (!hasSigned) return onNotify("กรุณาเซ็นชื่อก่อนยืนยัน", "warning");
    const sigData = canvasRef.current.toDataURL("image/png");
    if (isBackorderApproved) {
      const sz = student.backorderSize || student.originalSize;
      onRequestConfirm({
        title: "ยืนยันการจ่ายเสื้อรอบเก็บตก?",
        message: `นักศึกษา: ${student.fullName} (${student.studentId})\nไซส์ที่จะจ่าย: ${sz}\n\nเมื่อยืนยันแล้วจะบันทึกการรับเสื้อลง Google Sheets ทันที`,
        confirmText: "ยืนยันรับเสื้อ",
        action: () => onConfirmBackorderDispense(student.studentId, sigData, isOverridden)
      });
    } else {
      onRequestConfirm({
        title: "ยืนยันการรับเสื้อนักศึกษา?",
        message: `นักศึกษา: ${student.fullName} (${student.studentId})\nไซส์ที่จะจ่าย: ${student.originalSize}\n\nเมื่อยืนยันแล้วจะบันทึกการรับเสื้อลง Google Sheets ทันที`,
        confirmText: "ยืนยันรับเสื้อ",
        action: () => onConfirmPickup(student.studentId, sigData, isOverridden, student.originalSize)
      });
    }
  };
  const handleBackorderSubmit = (e) => {
    e.preventDefault();
    onRequestConfirm({
      title: "ยืนยันลงทะเบียนเก็บตก?",
      message: `นักศึกษา: ${student.fullName} (${student.studentId})\nไซส์ที่ขอรับ: ${backorderSize}${backorderNote ? `\nหมายเหตุ: ${backorderNote}` : ""}\n\nต้องการบันทึกข้อมูลนี้ลงระบบใช่หรือไม่?`,
      confirmText: "ยืนยันบันทึก",
      variant: "purple",
      action: () => onRegisterBackorder(student.studentId, backorderSize, backorderNote)
    });
  };
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/75 backdrop-blur-sm p-0 sm:p-4">
      <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div><span className="text-[11px] text-slate-400">รหัสนักศึกษา</span><h3 className="font-mono text-lg font-bold">{student.studentId}</h3></div>
          <button onClick={onClose} disabled={isSaving} className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex items-center justify-between gap-3">
            <div><StatusBadge status={student.status} /><h4 className="text-lg font-bold text-slate-900 mt-1">{student.fullName}</h4><p className="text-xs text-slate-500">{student.department} • {student.major}</p></div>
            <div className={`text-center px-3 py-2 rounded-2xl border ${isBackorderApproved ? "bg-orange-50 border-orange-200" : "bg-blue-50 border-blue-200"}`}><p className={`text-[10px] font-bold ${isBackorderApproved ? "text-orange-700" : "text-blue-700"}`}>{displaySizeLabel}</p><p className={`text-xl font-extrabold ${isBackorderApproved ? "text-orange-900" : "text-blue-900"}`}>{displaySizeValue}</p></div>
          </div>
          {needsBackorderRegistrationFirst && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 space-y-1">
              <p className="text-xs font-bold text-amber-900">⚠️ นักศึกษารายนี้ยังไม่ได้ระบุไซส์เสื้อ</p>
              <p className="text-xs text-amber-800">กรุณากดปุ่มลงทะเบียนเก็บตกด้านล่างเพื่อระบุไซส์เสื้อ ระบบจะขึ้นสถานะ <b>"รออนุมัติเก็บตก"</b> เพื่อให้ Admin รับรองก่อนจึงจะรับเสื้อได้</p>
            </div>
          )}
          {isBackorderPending && (
            <div className="p-4 rounded-2xl bg-purple-50 border border-purple-300 space-y-3">
              <div className="flex items-start gap-2.5">
                <Clock className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-purple-950">สถานะ: รออนุมัติเก็บตก (ไซส์ {student.backorderSize})</p>
                  <p className="text-xs text-purple-800 mt-0.5">ยังไม่สามารถรับเสื้อได้ จนกว่า Admin จะกดรับรองคำขอเก็บตกนี้</p>
                  {student.backorderNote && <p className="text-[11px] text-purple-700 mt-1">หมายเหตุ: {student.backorderNote}</p>}
                </div>
              </div>
              {isAdmin && (
                <button type="button" disabled={isSaving} onClick={() => onRequestConfirm({ title: "ยืนยันรับรองคำขอเก็บตก?", message: `อนุมัติให้นักศึกษา ${student.fullName} (${student.studentId})\nรับเสื้อรอบเก็บตก ไซส์ ${student.backorderSize}`, confirmText: "อนุมัติคำขอ", variant: "purple", action: () => onApproveBackorder(student.studentId) })} className="w-full py-3 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm">
                  <ShieldCheck className="w-4 h-4" /><span>Admin รับรองคำขอเก็บตกนี้ (อนุมัติให้รับเสื้อได้)</span>
                </button>
              )}
            </div>
          )}
          {!needsBackorderRegistrationFirst && !isBackorderPending && isBlocked && (
            <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 space-y-2">
              <div className="flex items-start gap-2 text-purple-900"><AlertTriangle className="w-5 h-5 text-purple-600 shrink-0" /><p className="text-xs font-bold">{blockReason}</p></div>
              {isAdmin && <button type="button" onClick={() => setIsOverridden(true)} className="w-full py-2.5 rounded-xl bg-purple-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"><LockOpen className="w-4 h-4" /><span>Admin อนุโลมจ่ายเสื้อกรณีพิเศษ (Override)</span></button>}
            </div>
          )}
          {canSignAndDispense && (
            <div className="space-y-3">
              <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-3 space-y-1.5">
                <div className="flex justify-between items-center"><span className="text-xs font-bold text-slate-700">ลงลายมือชื่อผู้รับเสื้อ *</span><button type="button" onClick={clearSig} className="text-[11px] text-rose-600 font-semibold">ล้างลายเซ็น</button></div>
                <canvas ref={canvasRef} width={450} height={120} onMouseDown={startDraw} onMouseMove={moveDraw} onMouseUp={endDraw} onMouseLeave={endDraw} onTouchStart={startDraw} onTouchMove={moveDraw} onTouchEnd={endDraw} className="w-full h-28 bg-white rounded-xl border border-slate-200 touch-none cursor-crosshair" />
              </div>
              <button type="button" disabled={isSaving} onClick={handlePickupClick} className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2">
                <Check className="w-5 h-5" />
                <span>{isBackorderApproved ? `ยืนยันรับเสื้อรอบเก็บตก (ไซส์ ${student.backorderSize || student.originalSize})` : `ยืนยันการรับเสื้อ (ไซส์ ${student.originalSize})`}</span>
              </button>
            </div>
          )}
          {canShowBackorderSection && (!showBackorderForm ? (
            <button type="button" disabled={isSaving} onClick={() => setShowBackorderForm(true)} className="w-full py-3 px-4 rounded-2xl bg-orange-50 hover:bg-orange-100 border border-orange-300 text-orange-800 font-bold text-xs flex items-center justify-center gap-2 transition">
              <PlusCircle className="w-4 h-4 text-orange-600" />
              <span>{isUnassigned ? (student.status === "pending" ? "ลงทะเบียนเก็บตก / ระบุไซส์เสื้อ" : "แก้ไขข้อมูลลงทะเบียนเก็บตก") : "แก้ไขข้อมูลรอบเก็บตก"}</span>
            </button>
          ) : (
            <form onSubmit={handleBackorderSubmit} className="p-4 rounded-2xl bg-orange-50/70 border border-orange-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-orange-900">{isUnassigned ? "กรอกไซส์เสื้อลงทะเบียนเก็บตก (ส่งให้ Admin อนุมัติ)" : "แก้ไขข้อมูลรอบเก็บตก"}</p>
                <button type="button" onClick={() => setShowBackorderForm(false)} className="text-[11px] font-semibold text-slate-500 hover:text-slate-700">ปิด</button>
              </div>
              <select value={backorderSize} onChange={(e) => setBackorderSize(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-orange-300 bg-white text-sm font-bold">{SHIRT_SIZES.map((sz) => <option key={sz} value={sz}>ขอรับไซส์ {sz}</option>)}</select>
              <input type="text" value={backorderNote} onChange={(e) => setBackorderNote(e.target.value)} placeholder="หมายเหตุ / เบอร์โทรติดต่อกลับ..." className="w-full px-3 py-2 rounded-xl border border-orange-300 bg-white text-xs" />
              <button type="submit" disabled={isSaving} className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white font-bold text-xs">{isUnassigned ? "บันทึกและส่งรออนุมัติ" : "บันทึกข้อมูลเก็บตก"}</button>
            </form>
          ))}
          {student.status === 'picked' && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
              <p className="text-sm font-bold text-emerald-900">รับเสื้อเรียบร้อยแล้ว (ไซส์ {student.backorderSize || student.originalSize})</p>
              <p className="text-xs text-emerald-700">เวลา {student.updatedAt} • โดย {student.staffName}</p>
              {student.signature && <img src={student.signature} alt="signature" className="h-16 mx-auto bg-white p-1 rounded border" />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}