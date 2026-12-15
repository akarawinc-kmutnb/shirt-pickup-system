import React, { useState, useEffect, useRef } from 'react';
import { X, Check, AlertTriangle, LockOpen } from 'lucide-react';
import { SHIRT_SIZES } from '../../constants/mockData';
import { checkGroupAllowedToday } from '../../utils/helpers';
import StatusBadge from '../common/StatusBadge';
export default function StudentResultModal({ student, isAdmin, distributionSettings, onClose, onConfirmPickup, onRegisterBackorder, onConfirmBackorderDispense, onNotify }) {
  const [isOverridden, setIsOverridden] = useState(false);
  const [backorderSize, setBackorderSize] = useState('L');
  const [backorderNote, setBackorderNote] = useState('');
  const [unassignedSize, setUnassignedSize] = useState('L');
  const [hasSigned, setHasSigned] = useState(false);
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  useEffect(() => {
    if (!student) return;
    setIsOverridden(false);
    setBackorderSize(SHIRT_SIZES.includes(student.originalSize) ? student.originalSize : (student.backorderSize || 'L'));
    setBackorderNote(student.backorderNote || '');
    setUnassignedSize('L');
    setHasSigned(false);
    if (canvasRef.current) canvasRef.current.getContext("2d").clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
  }, [student]);
  if (!student) return null;
  const isUnassigned = student.originalSize === 'ยังไม่ระบุ';
  const unassignedClosed = isUnassigned && distributionSettings.unassignedSizePickupEnabled === false;
  const backorderClosed = student.status === 'backorder' && distributionSettings.backorderPickupEnabled === false;
  const groupCheck = checkGroupAllowedToday(student, distributionSettings);
  const isBlocked = !isOverridden && (!groupCheck.allowed || unassignedClosed || backorderClosed);
  const blockReason = !groupCheck.allowed ? groupCheck.reason : (unassignedClosed ? "ปิดการรับเสื้อกลุ่มไม่ได้ระบุไซส์ชั่วคราว (สามารถลงทะเบียนเก็บตกไว้ก่อนได้)" : "ปิดการรับเสื้อรอบเก็บตกชั่วคราว");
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
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/75 backdrop-blur-sm p-0 sm:p-4">
      <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div><span className="text-[11px] text-slate-400">รหัสนักศึกษา</span><h3 className="font-mono text-lg font-bold">{student.studentId}</h3></div>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex items-center justify-between gap-3">
            <div><StatusBadge status={student.status} /><h4 className="text-lg font-bold text-slate-900 mt-1">{student.fullName}</h4><p className="text-xs text-slate-500">{student.department} • {student.major}</p></div>
            <div className="text-center px-3 py-2 rounded-2xl bg-blue-50 border border-blue-200"><p className="text-[10px] font-bold text-blue-700">ไซส์จอง</p><p className="text-xl font-extrabold text-blue-900">{student.originalSize}</p></div>
          </div>
          {isBlocked && (
            <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 space-y-2">
              <div className="flex items-start gap-2 text-purple-900"><AlertTriangle className="w-5 h-5 text-purple-600 shrink-0" /><p className="text-xs font-bold">{blockReason}</p></div>
              {isAdmin && <button type="button" onClick={() => setIsOverridden(true)} className="w-full py-2.5 rounded-xl bg-purple-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"><LockOpen className="w-4 h-4" /><span>Admin อนุโลมจ่ายเสื้อกรณีพิเศษ (Override)</span></button>}
            </div>
          )}
          {student.status !== 'picked' && !isBlocked && (
            <div className="space-y-3">
              {isUnassigned && (
                <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200">
                  <label className="block text-xs font-bold text-blue-900 mb-1">เลือกไซส์เสื้อสำรองที่จะจ่ายทันที *</label>
                  <select value={unassignedSize} onChange={(e) => setUnassignedSize(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-blue-300 bg-white text-sm font-bold">{SHIRT_SIZES.map((sz) => <option key={sz} value={sz}>ไซส์ {sz}</option>)}</select>
                </div>
              )}
              <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-3 space-y-1.5">
                <div className="flex justify-between items-center"><span className="text-xs font-bold text-slate-700">ลงลายมือชื่อผู้รับเสื้อ *</span><button type="button" onClick={clearSig} className="text-[11px] text-rose-600 font-semibold">ล้างลายเซ็น</button></div>
                <canvas ref={canvasRef} width={450} height={120} onMouseDown={startDraw} onMouseMove={moveDraw} onMouseUp={endDraw} onMouseLeave={endDraw} onTouchStart={startDraw} onTouchMove={moveDraw} onTouchEnd={endDraw} className="w-full h-28 bg-white rounded-xl border border-slate-200 touch-none cursor-crosshair" />
              </div>
              {student.status === 'backorder' ? (
                <button type="button" onClick={() => { if (!hasSigned) return onNotify("กรุณาเซ็นชื่อก่อนยืนยัน", "warning"); onConfirmBackorderDispense(student.studentId, canvasRef.current.toDataURL("image/png"), isOverridden); }} className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2"><Check className="w-5 h-5" /><span>ยืนยันรับเสื้อรอบเก็บตก (ไซส์ {student.backorderSize || student.originalSize})</span></button>
              ) : (
                <button type="button" onClick={() => { if (!hasSigned) return onNotify("กรุณาเซ็นชื่อก่อนยืนยัน", "warning"); onConfirmPickup(student.studentId, canvasRef.current.toDataURL("image/png"), isOverridden, isUnassigned ? unassignedSize : student.originalSize); }} className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2"><Check className="w-5 h-5" /><span>ยืนยันการรับเสื้อ (ไซส์ {isUnassigned ? unassignedSize : student.originalSize})</span></button>
              )}
            </div>
          )}
          {student.status !== 'picked' && (
            <form onSubmit={(e) => { e.preventDefault(); onRegisterBackorder(student.studentId, backorderSize, backorderNote); }} className="p-4 rounded-2xl bg-orange-50/70 border border-orange-200 space-y-2.5">
              <p className="text-xs font-bold text-orange-900">ลงทะเบียนเก็บตก / ขอเปลี่ยนไซส์ (ยังไม่ตัดสต็อกหน้างาน)</p>
              <select value={backorderSize} onChange={(e) => setBackorderSize(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-orange-300 bg-white text-sm font-bold">{SHIRT_SIZES.map((sz) => <option key={sz} value={sz}>ขอรับไซส์ {sz}</option>)}</select>
              <input type="text" value={backorderNote} onChange={(e) => setBackorderNote(e.target.value)} placeholder="หมายเหตุ / เบอร์โทรติดต่อกลับ..." className="w-full px-3 py-2 rounded-xl border border-orange-300 bg-white text-xs" />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs">บันทึกข้อมูลเก็บตก</button>
            </form>
          )}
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