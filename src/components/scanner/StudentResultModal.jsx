import React, { useState, useEffect, useRef } from 'react';
import { X, Check, PlusCircle, Clock, AlertTriangle, LockOpen, PenTool, RotateCcw, ShieldAlert } from 'lucide-react';
import { SHIRT_SIZES } from '../../constants/mockData';
import { SoundFX } from '../../services/soundFX';
import { checkGroupAllowedToday } from '../../utils/helpers';
import StatusBadge from '../common/StatusBadge';

export default function StudentResultModal({ student, isAdmin, distributionSettings, onClose, onConfirmPickup, onRegisterBackorder, onConfirmBackorderDispense, onNotify }) {
  const [isOverridden, setIsOverridden] = useState(false);
  const [showBackorderForm, setShowBackorderForm] = useState(false);
  const [requestedSize, setRequestedSize] = useState('M');
  const [note, setNote] = useState('');
  const [hasSigned, setHasSigned] = useState(false);
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);

  useEffect(() => {
    if (!student) return;
    setIsOverridden(false);
    setShowBackorderForm(false);
    setRequestedSize(student.originalSize && student.originalSize !== 'ยังไม่ระบุ' ? student.originalSize : 'M');
    setNote('');
    setHasSigned(false);

    const groupCheck = checkGroupAllowedToday(student, distributionSettings);
    if (student.status === 'picked' || !groupCheck.allowed) {
      SoundFX.playErrorBuzz();
    } else {
      SoundFX.playSuccessBeep();
    }
  }, [student, distributionSettings]);

  const getCoords = (e, canvas) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  };

  const startDrawing = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { x, y } = getCoords(e, canvas);
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(x, y);
    isDrawingRef.current = true;
    setHasSigned(true);
  };

  const draw = (e) => {
    if (!isDrawingRef.current) return;
    if (e.cancelable) e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { x, y } = getCoords(e, canvas);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    isDrawingRef.current = false;
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSigned(false);
  };

  if (!student) return null;

  const groupCheck = checkGroupAllowedToday(student, distributionSettings);
  const isBlocked = student.status !== 'picked' && !groupCheck.allowed && !isOverridden;

  const handleOverride = () => {
    if (!isAdmin) {
      SoundFX.playErrorBuzz();
      onNotify('เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถกดอนุโลมกรณีพิเศษได้', 'error');
      return;
    }
    setIsOverridden(true);
    SoundFX.playSuccessBeep();
    onNotify('ปลดล็อกอนุโลมจ่ายกรณีพิเศษ (Override) สำหรับรายการนี้แล้ว', 'warning');
  };

  const handlePickupWithSignature = () => {
    if (!hasSigned) {
      SoundFX.playErrorBuzz();
      onNotify('กรุณาให้นักศึกษาเซ็นชื่อในกรอบลายเซ็นก่อนกดยืนยันรับเสื้อ', 'warning');
      return;
    }
    const signatureDataUrl = canvasRef.current ? canvasRef.current.toDataURL('image/png') : '';
    onConfirmPickup(student.studentId, signatureDataUrl);
  };

  const handleBackorderDispenseWithSignature = () => {
    if (!hasSigned) {
      SoundFX.playErrorBuzz();
      onNotify('กรุณาให้นักศึกษาเซ็นชื่อในกรอบลายเซ็นก่อนกดยืนยันรับเสื้อรอบเก็บตก', 'warning');
      return;
    }
    const signatureDataUrl = canvasRef.current ? canvasRef.current.toDataURL('image/png') : '';
    onConfirmBackorderDispense(student.studentId, signatureDataUrl);
  };

  const handleBackorderSubmit = (e) => {
    e.preventDefault();
    onRegisterBackorder(student.studentId, requestedSize, note.trim());
  };

  const renderSignatureBox = () => (
    <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
          <PenTool className="w-3.5 h-3.5 text-blue-600" />
          <span>ลงลายมือชื่อผู้รับเสื้อ (เซ็นด้วยนิ้วบนหน้าจอ) *</span>
        </span>
        <button type="button" onClick={clearSignature} className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50">
          <RotateCcw className="w-3 h-3" />
          <span>ล้างลายเซ็น</span>
        </button>
      </div>
      <div className="relative bg-white rounded-xl border border-slate-200 overflow-hidden touch-none">
        <canvas
          ref={canvasRef}
          width={500}
          height={150}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="w-full h-32 cursor-crosshair block"
        />
        {!hasSigned && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-slate-300 text-xs font-medium">
            เซ็นชื่อนักศึกษาที่นี่...
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/70 backdrop-blur-xs p-0 sm:p-4">
      <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">ข้อมูลนักศึกษา</span>
            <StatusBadge status={student.status} />
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-full bg-slate-200/80 hover:bg-slate-300 flex items-center justify-center text-slate-600 transition">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          <div className="flex items-start justify-between gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div className="space-y-1 min-w-0">
              <p className="text-xs font-bold text-blue-700 tracking-wide">รหัสนักศึกษา: {student.studentId}</p>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">{student.fullName}</h3>
              <p className="text-xs text-slate-600">{student.department} • สาขา{student.major}</p>
              <p className="text-xs text-slate-500">เบอร์ติดต่อ: {student.phone}</p>
              <div className="pt-1">
                <span className="inline-block px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[11px] font-semibold">{student.shirtType}</span>
              </div>
            </div>
            <div className="shrink-0 flex flex-col items-center justify-center bg-slate-900 text-white rounded-2xl px-4 py-3 min-w-[92px] shadow-md border border-slate-700">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">ไซส์เสื้อ</span>
              <span className={`font-extrabold tracking-tight text-amber-400 mt-0.5 ${student.originalSize === 'ยังไม่ระบุ' ? 'text-base text-center leading-tight' : 'text-3xl sm:text-4xl'}`}>{student.originalSize}</span>
            </div>
          </div>

          {isBlocked ? (
            <div className="space-y-3">
              {student.status === 'backorder' && (
                <div className="rounded-2xl p-3.5 border border-orange-300 bg-orange-50 text-orange-950 text-xs">
                  <p className="font-bold text-orange-800">หมายเหตุ: รายนี้ลงทะเบียนเก็บตกไว้เมื่อ {student.updatedAt} (ขอไซส์ {student.backorderSize})</p>
                </div>
              )}
              <div className="rounded-2xl p-4 border-2 border-purple-400 bg-gradient-to-br from-purple-50 to-amber-50 text-purple-950 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-purple-900">วันนี้ยังไม่เปิดจ่ายเสื้อสำหรับกลุ่มนี้</p>
                    <p className="text-xs text-purple-800 leading-relaxed">
                      {groupCheck.reason} — {isAdmin ? 'กรุณาแจ้งนักศึกษามาติดต่อตามกำหนดวัน หรือกดปุ่มอนุโลมด้านล่างหากมีเหตุจำเป็น' : 'กรุณาแจ้งนักศึกษามาติดต่อตามกำหนดวัน (หากมีเหตุจำเป็น กรุณาติดต่อ Admin เพื่อกดอนุโลม)'}
                    </p>
                  </div>
                </div>
                <div className="pt-2 border-t border-purple-200 flex flex-col sm:flex-row gap-2">
                  {isAdmin ? (
                    <button type="button" onClick={handleOverride} className="flex-1 py-2.5 px-3 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-semibold text-xs transition flex items-center justify-center gap-1.5">
                      <LockOpen className="w-4 h-4" />
                      <span>อนุโลมจ่ายกรณีพิเศษ (Override)</span>
                    </button>
                  ) : (
                    <div className="flex-1 py-2.5 px-3 rounded-xl bg-purple-100/80 border border-purple-300 text-purple-900 text-xs font-semibold flex items-center justify-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-purple-700 shrink-0" />
                      <span>สิทธิ์ Staff ไม่สามารถกดอนุโลมได้ (ต้องให้ Admin อนุมัติ)</span>
                    </div>
                  )}
                  <button type="button" onClick={onClose} className="py-2.5 px-3.5 rounded-xl bg-white hover:bg-purple-100 text-purple-900 border border-purple-300 font-semibold text-xs transition">ปิดหน้าต่าง</button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {student.status === 'pending' && (
                <div className="space-y-3">
                  {student.originalSize === 'ยังไม่ระบุ' ? (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                      ⚠️ นักศึกษารายนี้ <strong>"ยังไม่ระบุไซส์"</strong> ในระบบ กรุณากดปุ่ม <strong>ลงทะเบียนเก็บตก (รับรอบหลัง)</strong> ด้านล่างเพื่อเลือกไซส์ที่ต้องการ
                    </div>
                  ) : (
                    <>
                      {!showBackorderForm && renderSignatureBox()}
                      {!showBackorderForm && (
                        <button type="button" onClick={handlePickupWithSignature} className={`w-full py-4 px-5 rounded-2xl font-bold text-base transition-all flex items-center justify-center gap-2.5 ${hasSigned ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/25' : 'bg-slate-300 text-slate-600'}`}>
                          <Check className="w-6 h-6" />
                          <span>ยืนยันการรับเสื้อ (Confirm Pickup)</span>
                        </button>
                      )}
                    </>
                  )}
                  {!showBackorderForm ? (
                    <button type="button" onClick={() => setShowBackorderForm(true)} className="w-full py-3.5 px-4 rounded-2xl bg-orange-50 hover:bg-orange-100 text-orange-800 border-2 border-orange-300 font-semibold text-sm transition-all flex items-center justify-center gap-2">
                      <PlusCircle className="w-5 h-5 text-orange-600" />
                      <span>ลงทะเบียนเก็บตก (เปลี่ยนไซส์ / รอรับรอบหลัง)</span>
                    </button>
                  ) : (
                    <form onSubmit={handleBackorderSubmit} className="bg-orange-50/80 border border-orange-200 rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-orange-900 uppercase tracking-wider">แบบฟอร์มลงทะเบียนรับเสื้อรอบเก็บตก</h4>
                        <button type="button" onClick={() => setShowBackorderForm(false)} className="text-xs text-orange-700 underline">ยกเลิก</button>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">ไซส์ที่ต้องการขอรับในรอบเก็บตก *</label>
                        <select value={requestedSize} onChange={(e) => setRequestedSize(e.target.value)} className="w-full px-3.5 py-3 rounded-xl border border-orange-300 bg-white text-sm font-semibold text-slate-800">
                          {SHIRT_SIZES.map((sz) => <option key={sz} value={sz}>ไซส์ {sz}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">เบอร์ติดต่อ / หมายเหตุเพิ่มเติม *</label>
                        <input type="text" required value={note} onChange={(e) => setNote(e.target.value)} placeholder="เช่น ขอเปลี่ยนจาก L เป็น XL หรือ ไซส์ M หน้างานหมด" className="w-full px-3.5 py-2.5 rounded-xl border border-orange-300 bg-white text-sm" />
                      </div>
                      <button type="submit" className="w-full py-3.5 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm shadow-md transition-all">บันทึกข้อมูลลงทะเบียนเก็บตก</button>
                    </form>
                  )}
                </div>
              )}

              {student.status === 'backorder' && (
                <div className="space-y-3">
                  <div className="rounded-2xl p-4 border-2 border-orange-300 bg-orange-50 text-orange-950 space-y-1.5">
                    <div className="flex items-center gap-2 font-bold text-orange-800 text-sm">
                      <Clock className="w-5 h-5 text-orange-600 shrink-0" />
                      <span>ลงทะเบียนเก็บตกไว้เมื่อเวลา {student.updatedAt}</span>
                    </div>
                    <p className="text-sm font-bold text-orange-900">ขอรับไซส์: <span className="px-2 py-0.5 rounded bg-orange-200 text-orange-950">{student.backorderSize}</span></p>
                    <p className="text-xs text-orange-800">หมายเหตุ: {student.backorderNote || '-'}</p>
                    <p className="text-[11px] text-orange-700 pt-1 border-t border-orange-200">บันทึกโดย: {student.staffName} ({student.staffEmail})</p>
                  </div>
                  {renderSignatureBox()}
                  <button type="button" onClick={handleBackorderDispenseWithSignature} className={`w-full py-4 px-5 rounded-2xl font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 ${hasSigned ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/25' : 'bg-slate-300 text-slate-600'}`}>
                    <Check className="w-5 h-5" />
                    <span>ยืนยันจ่ายเสื้อรอบเก็บตก (รับของแล้ว)</span>
                  </button>
                </div>
              )}

              {student.status === 'picked' && (
                <div className="space-y-3">
                  <div className="rounded-2xl p-4 border-2 border-rose-400 bg-rose-50 text-rose-950 space-y-2">
                    <div className="flex items-center gap-2 font-bold text-rose-700 text-base">
                      <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0" />
                      <span>แจ้งเตือน: รับเสื้อไปแล้ว!</span>
                    </div>
                    <p className="text-sm font-semibold text-rose-900">รับเสื้อไปแล้วเมื่อเวลา {student.updatedAt} (ไซส์ที่รับ: <strong>{student.backorderSize || student.originalSize}</strong>)</p>
                    {student.signature && (
                      <div className="bg-white p-2 rounded-xl border border-rose-200">
                        <p className="text-[10px] text-slate-400 mb-1">หลักฐานลายเซ็นผู้รับเสื้อ:</p>
                        <img src={student.signature} alt="ลายเซ็นผู้รับเสื้อ" className="h-16 mx-auto object-contain" />
                      </div>
                    )}
                    <p className="text-xs text-rose-800 pt-1 border-t border-rose-200">จ่ายโดย: {student.staffName} ({student.staffEmail})</p>
                  </div>
                  <button type="button" onClick={onClose} className="w-full py-3.5 px-4 rounded-2xl bg-slate-800 hover:bg-slate-900 text-white font-semibold text-sm transition">ปิดหน้าต่างนี้ (สแกนคนถัดไป)</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}