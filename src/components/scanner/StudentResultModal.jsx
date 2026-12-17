import React, { useState, useEffect, useRef, useMemo } from 'react';
import { X, Check, AlertTriangle, LockOpen, ShieldCheck, Clock, PlusCircle, RefreshCw, Lock } from 'lucide-react';
import { BACKORDER_SHIRT_SIZES, getShirtSizeLabel, SHIRT_SIZES } from '../../constants/mockData';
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
    setIsOverrideUnlocked(false);
    setIsBackorderFormOpen(false);
    setHasSignature(false);
    setIsChangingPickupSize(false);
    const initialBackSz = student.backorderSize || (student.originalSize !== 'ยังไม่ระบุ' ? student.originalSize : 'L');
    setBackorderSize(initialBackSz);
    setPickupSizeOverride(student.backorderSize || '');
    setBackorderNote(student.backorderNote || '');
  }, [student]);

  const isUnspecified = student ? (student.originalSize === "ยังไม่ระบุ" || student.originalSize === "ไม่ได้กรอก") : false;
  const isBackorderApproved = student ? (student.status === "backorder" && Boolean(student.backorderSize)) : false;
  const isBackorderPicked = student ? (student.status === "picked" && Boolean(student.backorderSize)) : false;
  const activeBackorderSize = isBackorderApproved ? (pickupSizeOverride || student.backorderSize) : "";
  const activeStockRemaining = isBackorderApproved ? (remainingExtraStock[activeBackorderSize] ?? 0) : null;
  const isStockEmptyForBackorder = isBackorderApproved && activeStockRemaining <= 0;

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasSignature(false);
    isDrawingRef.current = false;
  };

  useEffect(() => {
    if (isStockEmptyForBackorder) {
      clearSignature();
    }
  }, [isStockEmptyForBackorder]);

  const getPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: (clientX - rect.left) * (canvas.width / rect.width), y: (clientY - rect.top) * (canvas.height / rect.height) };
  };

  const startDraw = (e) => {
    if (isStockEmptyForBackorder) return;
    isDrawingRef.current = true;
    const ctx = canvasRef.current.getContext('2d');
    const p = getPoint(e);
    ctx.beginPath(); ctx.moveTo(p.x, p.y);
  };

  const draw = (e) => {
    if (!isDrawingRef.current || isStockEmptyForBackorder) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.strokeStyle = '#0f172a';
    const p = getPoint(e);
    ctx.lineTo(p.x, p.y); ctx.stroke();
    setHasSignature(true);
  };

  const endDraw = () => { isDrawingRef.current = false; };

  if (!student) return null;

  const groupCheck = checkGroupAllowedToday(student, distributionSettings);
  const isGroupBlocked = !groupCheck.allowed && !isOverrideUnlocked && student.status !== 'picked';
  const isBackorderPickupDisabled = isBackorderApproved && distributionSettings?.backorderPickupEnabled === false;
  const canShowPickup = student.status !== 'picked' && (!isUnspecified || isBackorderApproved) && !isGroupBlocked && student.status !== 'backorder_pending' && !isBackorderPickupDisabled;
  const canRegisterBackorder = student.status === 'pending' && isUnspecified;

  const handleConfirmClick = () => {
    if (!hasSignature || isStockEmptyForBackorder) return;
    const sigData = canvasRef.current.toDataURL("image/png");
    const dispensedSize = isBackorderApproved ? activeBackorderSize : null;
    onConfirmPickup(student.studentId, isOverrideUnlocked, sigData, dispensedSize);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/75 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] text-slate-400">รหัสนักศึกษา</p>
            <h3 className="text-lg font-extrabold tracking-wide">{student.studentId}</h3>
          </div>
          <button type="button" onClick={onClose} className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {/* Student Card */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <StatusBadge status={student.status} />
              <h4 className="text-base sm:text-lg font-extrabold text-slate-900 mt-1.5">{student.fullName}</h4>
              <p className="text-xs text-slate-600">{student.department} • {student.major}</p>
            </div>
            {(isBackorderApproved || isBackorderPicked) ? (
              <div className="px-4 py-2.5 rounded-2xl bg-orange-50 border border-orange-200 text-center shrink-0">
                <p className="text-[10px] font-bold text-orange-700">{isBackorderPicked ? "ไซส์ที่รับ (เก็บตก)" : "ไซส์เก็บตก"}</p>
                <p className="text-2xl font-black text-orange-600">{isBackorderApproved ? activeBackorderSize : student.backorderSize}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">จองเดิม: {student.originalSize}</p>
              </div>
            ) : (
              <div className="px-4 py-2.5 rounded-2xl bg-blue-50 border border-blue-200 text-center shrink-0">
                <p className="text-[10px] font-bold text-blue-700">ไซส์จอง</p>
                <p className="text-2xl font-black text-blue-700">{student.originalSize}</p>
              </div>
            )}
          </div>

          {/* Already Picked */}
          {student.status === 'picked' && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
              <p className="text-xs font-extrabold text-emerald-900">รับเสื้อเรียบร้อยแล้วเมื่อ {student.updatedAt}</p>
              <p className="text-xs text-emerald-800">ผู้ทำรายการ: {student.staffName || "-"}</p>
              {student.signatureUrl && (
                <div className="bg-white rounded-xl p-2 border border-emerald-200">
                  <img src={student.signatureUrl} alt="ลายเซ็นผู้รับเสื้อ" className="max-h-28 mx-auto object-contain" />
                </div>
              )}
            </div>
          )}

          {/* Backorder Pending Approval */}
          {student.status === 'backorder_pending' && (
            <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 space-y-3">
              <div className="flex items-start gap-2.5">
                <Clock className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
                <div className="text-xs text-purple-900">
                  <p className="font-bold">คำขอรับเสื้อรอบเก็บตก (รออนุมัติจาก Admin)</p>
                  <p className="mt-0.5">ไซส์ที่ขอรับ: <strong>{student.backorderSize}</strong> {student.backorderNote ? `(${student.backorderNote})` : ""}</p>
                </div>
              </div>
              {isAdmin && (
                <button type="button" onClick={() => onApproveBackorder(student.studentId)} className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /><span>อนุมัติคำขอเก็บตกทันที (Admin)</span>
                </button>
              )}
            </div>
          )}

          {isBackorderPickupDisabled && (
            <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200 text-xs text-orange-900">
              <p className="font-bold">ปิดการจ่ายเสื้อรอบเก็บตกชั่วคราว</p>
              <p className="mt-0.5">ยังไม่สามารถบันทึกการรับเสื้อได้ในขณะนี้</p>
            </div>
          )}

          {/* Group Blocked Warning */}
          {isGroupBlocked && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="text-xs text-rose-900">
                  <p className="font-bold">กลุ่มนี้ยังไม่เปิดรับเสื้อในรอบนี้</p>
                  <p className="mt-0.5">{groupCheck.reason}</p>
                </div>
              </div>
              <button type="button" onClick={() => setIsOverrideUnlocked(true)} className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center justify-center gap-1.5">
                <LockOpen className="w-4 h-4" /><span>ปลดล็อกจ่ายเสื้อกรณีพิเศษ (Override)</span>
              </button>
            </div>
          )}

          {/* Pickup & Signature Box */}
          {canShowPickup && (
            <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
              {isBackorderApproved && (
                <div className="space-y-2">
                  <div className={`px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs ${isStockEmptyForBackorder ? "bg-rose-50 border-rose-300 text-rose-800" : "bg-emerald-50 border-emerald-200 text-emerald-800"}`}>
                    <span>
                      {isStockEmptyForBackorder
                        ? `⚠️ สต็อกสำรองไซส์ ${activeBackorderSize} หมดแล้ว (0 ตัว) กรุณาเปลี่ยนไซส์`
                        : `สต็อกสำรองไซส์ ${activeBackorderSize} คงเหลือ ${activeStockRemaining} ตัว`}
                    </span>
                    <button type="button" onClick={() => setIsChangingPickupSize((v) => !v)} className="font-bold underline text-blue-700 flex items-center gap-1 shrink-0">
                      <RefreshCw className="w-3 h-3" /><span>เปลี่ยนไซส์</span>
                    </button>
                  </div>
                  {(isStockEmptyForBackorder || isChangingPickupSize) && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                      <label className="block text-[11px] font-bold text-slate-700">เลือกไซส์เสื้อที่จ่ายจริง (เช็กสต็อกสำรองคงเหลือ):</label>
                      <select
                        value={activeBackorderSize}
                        onChange={(e) => {
                          setPickupSizeOverride(e.target.value);
                          clearSignature();
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                      >
                        {BACKORDER_SHIRT_SIZES.map((sz) => {
                          const rem = remainingExtraStock[sz] ?? 0;
                          return <option key={sz} value={sz}>{getShirtSizeLabel(sz)} ({rem > 0 ? `เหลือ ${rem} ตัว` : "หมด - เหลือ 0 ตัว"})</option>;
                        })}
                      </select>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold ${isStockEmptyForBackorder ? "text-slate-400" : "text-slate-800"}`}>ลงลายมือชื่อผู้รับเสื้อ</span>
                {!isStockEmptyForBackorder && (
                  <button type="button" onClick={clearSignature} className="text-xs font-bold text-rose-600 hover:underline">ล้างลายเซ็น</button>
                )}
              </div>
              <div className="relative">
                <canvas
                  ref={canvasRef}
                  width={420}
                  height={150}
                  onMouseDown={startDraw}
                  onMouseMove={draw}
                  onMouseUp={endDraw}
                  onMouseLeave={endDraw}
                  onTouchStart={startDraw}
                  onTouchMove={draw}
                  onTouchEnd={endDraw}
                  className={`w-full h-36 rounded-2xl border-2 border-dashed transition ${isStockEmptyForBackorder ? "border-slate-200 bg-slate-100/80 pointer-events-none opacity-40" : "border-slate-300 bg-slate-50 touch-none cursor-crosshair"}`}
                />
                {isStockEmptyForBackorder && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 px-4 text-center pointer-events-none">
                    <div className="w-8 h-8 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
                      <Lock className="w-4 h-4" />
                    </div>
                    <p className="text-xs font-bold text-slate-700">ล็อกช่องเซ็นชื่อ (สต็อกไซส์ {activeBackorderSize} หมดแล้ว)</p>
                    <p className="text-[11px] text-slate-500">กรุณาเปลี่ยนไซส์ที่มีของเหลือด้านบนก่อนจึงจะเซ็นชื่อได้</p>
                  </div>
                )}
              </div>
              <button
                type="button"
                disabled={!hasSignature || isStockEmptyForBackorder}
                onClick={handleConfirmClick}
                className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm transition"
              >
                <Check className="w-5 h-5" />
                <span>ยืนยันรับเสื้อ ({isBackorderApproved ? activeBackorderSize : student.originalSize})</span>
              </button>
            </div>
          )}

          {/* Backorder Registration (Only for Unspecified Pending Students) */}
          {canRegisterBackorder && (
            <div className="space-y-2">
              {!isBackorderFormOpen ? (
                <button type="button" onClick={() => setIsBackorderFormOpen(true)} className="w-full py-3.5 rounded-2xl bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 text-xs font-bold flex items-center justify-center gap-2">
                  <PlusCircle className="w-4 h-4" /><span>ลงทะเบียนขอรับเสื้อรอบเก็บตก</span>
                </button>
              ) : (
                <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200 space-y-3">
                  <p className="text-xs font-bold text-orange-900">ส่งคำขอรับเสื้อรอบเก็บตก (Admin ต้องอนุมัติก่อนจึงรับเสื้อได้)</p>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">ไซส์ที่ต้องการขอรับ</label>
                    <select value={backorderSize} onChange={(e) => setBackorderSize(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-white">
                      {BACKORDER_SHIRT_SIZES.map((sz) => <option key={sz} value={sz}>{getShirtSizeLabel(sz)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">หมายเหตุ / เบอร์ติดต่อ</label>
                    <input type="text" value={backorderNote} onChange={(e) => setBackorderNote(e.target.value)} placeholder="เช่น ไม่ได้กรอกไซส์ตอนแรก / เบอร์โทร" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setIsBackorderFormOpen(false)} className="py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700">ยกเลิก</button>
                    <button type="button" onClick={() => onRegisterBackorder(student.studentId, backorderSize, backorderNote)} className="py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold">ส่งคำขอเก็บตก</button>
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