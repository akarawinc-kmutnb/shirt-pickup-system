import React, { useState, useEffect, useCallback } from 'react';
import { DEFAULT_INITIAL_STOCK } from './constants/mockData';
import { AuthService } from './services/authService';
import { GoogleSheetsService } from './services/googleSheetsService';
import { SoundFX } from './services/soundFX';
import { getCurrentThaiTime } from './utils/helpers';
import ToastBanner from './components/common/ToastBanner';
import { SavingOverlay, ConfirmDialog } from './components/common/ConfirmAndLoadingOverlay';
import StaffHeader from './components/common/StaffHeader';
import AuthGate from './components/auth/AuthGate';
import ScannerView from './components/scanner/ScannerView';
import StudentResultModal from './components/scanner/StudentResultModal';
import BackorderApprovalView from './components/approvals/BackorderApprovalView';
import DashboardView from './components/dashboard/DashboardView';
import DailySettingsView from './components/settings/DailySettingsView';
import RoleManagementView from './components/roles/RoleManagementView';
export default function App() {
  const [currentStaff, setCurrentStaff] = useState(() => AuthService.getCurrentStaff());
  const [staffUsers, setStaffUsers] = useState([]);
  const [activeView, setActiveView] = useState('scanner');
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savingText, setSavingText] = useState("");
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [students, setStudents] = useState([]);
  const [initialStock, setInitialStock] = useState(DEFAULT_INITIAL_STOCK);
  const [distributionSettings, setDistributionSettings] = useState({ backorderPickupEnabled: true, departments: {}, majors: {} });
  const isAdmin = currentStaff?.role === 'admin';
  const notify = useCallback((message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);
  const runWithSaving = async (label, task) => {
    setSavingText(label);
    setIsSaving(true);
    try { return await task(); }
    finally { setIsSaving(false); setSavingText(""); }
  };
  const applySheetData = useCallback((data) => {
    if (Array.isArray(data.students)) {
      setStudents(data.students);
      const depts = [...new Set(data.students.map((s) => s.department).filter(Boolean))];
      const majors = [...new Set(data.students.map((s) => s.major).filter(Boolean))];
      const sched = data.schedule || {};
      const nextDepts = {}; depts.forEach((d) => { nextDepts[d] = typeof sched.departments?.[d] === "boolean" ? sched.departments[d] : true; });
      const nextMajors = {}; majors.forEach((m) => { nextMajors[m] = typeof sched.majors?.[m] === "boolean" ? sched.majors[m] : true; });
      setDistributionSettings({ backorderPickupEnabled: sched.backorderPickupEnabled !== false, departments: nextDepts, majors: nextMajors });
    }
    if (data.initialStock) setInitialStock({ ...DEFAULT_INITIAL_STOCK, ...data.initialStock });
    if (Array.isArray(data.admins)) setStaffUsers(data.admins);
  }, []);
  const syncFromGoogleSheets = useCallback(async (showMsg = false) => {
    if (!GoogleSheetsService.isConfigured()) return;
    setIsSyncing(true);
    try {
      const data = await GoogleSheetsService.fetchAllData();
      applySheetData(data);
      if (showMsg) notify("ซิงก์ข้อมูลสำเร็จ (" + (data.students?.length || 0) + " รายการ)", "success");
    } catch (err) { if (showMsg) notify(err.message, "error"); }
    finally { setIsSyncing(false); }
  }, [applySheetData, notify]);
  useEffect(() => { if (currentStaff) syncFromGoogleSheets(false); }, [currentStaff, syncFromGoogleSheets]);
  const syncSchedule = async (next) => {
    setDistributionSettings(next);
    await runWithSaving("กำลังบันทึกการตั้งค่าลง Google Sheets...", async () => {
      try { await GoogleSheetsService.postAction({ action: "updateSettings", docId: "daily_schedule", value: next }); notify("บันทึกการตั้งค่าลงชีตแล้ว", "success"); }
      catch (e) { notify("บันทึกไม่สำเร็จ: " + e.message, "error"); }
    });
  };
  const handleConfirmPickup = async (studentId, signature, isOverridden, dispensedSize) => {
    const target = students.find((s) => s.studentId === studentId); if (!target) return;
    const isUnassigned = target.originalSize === "ยังไม่ระบุ";
    await runWithSaving("กำลังบันทึกการรับเสื้อและลายเซ็น...", async () => {
      try {
        const res = await GoogleSheetsService.postAction({ action: "confirmPickup", studentId, dispensedSize: isUnassigned ? dispensedSize : "", signature, isOverridden, staffName: currentStaff.name, staffEmail: currentStaff.email });
        setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: "picked", backorderSize: isUnassigned ? dispensedSize : s.backorderSize, signature: res.signaturePath || signature, isOverridden, updatedAt: res.timestamp || getCurrentThaiTime(), staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
        SoundFX.playSuccessBeep(); notify("ยืนยันรับเสื้อเรียบร้อย", "success"); setSelectedStudentId(null);
      } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, "error"); }
    });
  };
  const handleRegisterBackorder = async (studentId, requestedSize, note) => {
    const target = students.find((s) => s.studentId === studentId);
    const isUnassigned = target?.originalSize === "ยังไม่ระบุ";
    const nextStatus = isUnassigned ? "backorder_pending" : "backorder";
    await runWithSaving("กำลังบันทึกข้อมูลเก็บตกลง Google Sheets...", async () => {
      try {
        const res = await GoogleSheetsService.postAction({ action: "registerBackorder", studentId, status: nextStatus, backorderSize: requestedSize, backorderNote: note, staffName: currentStaff.name, staffEmail: currentStaff.email });
        setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: res.studentStatus || nextStatus, backorderSize: requestedSize, backorderNote: note, updatedAt: res.timestamp || getCurrentThaiTime(), staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
        SoundFX.playSuccessBeep(); notify(isUnassigned ? "ลงทะเบียนเก็บตกแล้ว (สถานะ: รออนุมัติจาก Admin)" : "ลงทะเบียนเก็บตกเรียบร้อย", "warning"); setSelectedStudentId(null);
      } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, "error"); }
    });
  };
  const handleApproveBackorder = async (studentId, silent = false) => {
    const exec = async () => {
      try {
        const res = await GoogleSheetsService.postAction({ action: "approveBackorder", studentId, staffName: currentStaff.name, staffEmail: currentStaff.email });
        setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: "backorder", updatedAt: res.timestamp || getCurrentThaiTime(), staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
        if (!silent) { SoundFX.playSuccessBeep(); notify("อนุมัติคำขอเก็บตกเรียบร้อย (พร้อมรับเสื้อ)", "success"); }
      } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, "error"); }
    };
    if (silent) return exec();
    await runWithSaving("กำลังบันทึกการอนุมัติลง Google Sheets...", exec);
  };
  const handleApproveAllBackorders = async (ids) => {
    await runWithSaving(`กำลังอนุมัติทั้งหมด (${ids.length} รายการ)...`, async () => {
      for (const id of ids) {
        await handleApproveBackorder(id, true);
      }
      SoundFX.playSuccessBeep();
      notify(`อนุมัติคำขอเก็บตกทั้งหมด ${ids.length} รายการเรียบร้อย`, "success");
    });
  };
  const handleConfirmBackorderDispense = async (studentId, signature, isOverridden) => {
    await runWithSaving("กำลังบันทึกการจ่ายเสื้อรอบเก็บตก...", async () => {
      try {
        const res = await GoogleSheetsService.postAction({ action: "confirmPickup", studentId, signature, isOverridden, staffName: currentStaff.name, staffEmail: currentStaff.email });
        setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: "picked", signature: res.signaturePath || signature, isOverridden, updatedAt: res.timestamp || getCurrentThaiTime(), staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
        SoundFX.playSuccessBeep(); notify("จ่ายเสื้อรอบเก็บตกเรียบร้อย", "success"); setSelectedStudentId(null);
      } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, "error"); }
    });
  };
  const selectedStudent = students.find((s) => s.studentId === selectedStudentId) || null;
  const pickedCount = students.filter((s) => s.status === "picked").length;
  const pendingApprovalCount = students.filter((s) => s.status === "backorder_pending").length;
  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <ToastBanner toasts={toasts} />
      <SavingOverlay isSaving={isSaving} text={savingText} />
      <ConfirmDialog dialog={confirmDialog} onCancel={() => setConfirmDialog(null)} onConfirm={() => { const act = confirmDialog?.action; setConfirmDialog(null); if (act) act(); }} />
      {!currentStaff ? <AuthGate onAuthenticated={(s, prefetchedData) => { setCurrentStaff(s); if (prefetchedData) applySheetData(prefetchedData); else syncFromGoogleSheets(true); }} onNotify={notify} /> : (
        <div className="flex flex-col min-h-screen">
          <StaffHeader staff={currentStaff} isAdmin={isAdmin} isSyncing={isSyncing} onSyncNow={() => syncFromGoogleSheets(true)} activeView={activeView} onSwitchView={setActiveView} onLogout={() => { AuthService.logout(); setCurrentStaff(null); }} pickedCount={pickedCount} totalCount={students.length} pendingApprovalCount={pendingApprovalCount} closedGroupCount={0} />
          {activeView === "scanner" && <ScannerView students={students} onScanCode={(code) => { const f = students.find((s) => s.studentId.toLowerCase() === code.trim().toLowerCase()); if (f) setSelectedStudentId(f.studentId); else notify("ไม่พบรหัส " + code, "error"); }} onSelectStudent={setSelectedStudentId} onNotify={notify} />}
          {activeView === "dashboard" && <DashboardView students={students} initialStock={initialStock} isAdmin={isAdmin} isSaving={isSaving} onRequestConfirm={setConfirmDialog} onSelectStudent={setSelectedStudentId} onUpdateReserveStock={async (next) => { setInitialStock(next); await runWithSaving("กำลังบันทึกสต็อกเสื้อสำรอง...", async () => { try { await GoogleSheetsService.postAction({ action: "updateSettings", docId: "initial_stock", value: next }); notify("บันทึกสต็อกสำรองลงชีตแล้ว", "success"); } catch (e) { notify("บันทึกไม่สำเร็จ: " + e.message, "error"); } }); }} />}
          {isAdmin && activeView === "approvals" && <BackorderApprovalView students={students} isSaving={isSaving} onRequestConfirm={setConfirmDialog} onSelectStudent={setSelectedStudentId} onApproveBackorder={handleApproveBackorder} onApproveAllBackorders={handleApproveAllBackorders} />}
          {isAdmin && activeView === "settings" && <DailySettingsView distributionSettings={distributionSettings} onToggleGroup={(t, n) => { const key = t === "department" ? "departments" : "majors"; syncSchedule({ ...distributionSettings, [key]: { ...distributionSettings[key], [n]: !(distributionSettings[key][n] !== false) } }); }} onToggleBackorderPickup={() => syncSchedule({ ...distributionSettings, backorderPickupEnabled: !(distributionSettings.backorderPickupEnabled !== false) })} />}
          {isAdmin && activeView === "roles" && <RoleManagementView users={staffUsers} currentStaff={currentStaff} isSaving={isSaving} onRequestConfirm={setConfirmDialog} onAddUser={async (u) => { await runWithSaving("กำลังเพิ่มบัญชีเจ้าหน้าที่ลงชีต...", async () => { try { await GoogleSheetsService.postAction({ action: "upsertStaffUser", ...u }); await syncFromGoogleSheets(false); notify("เพิ่มผู้ใช้ลงชีตแล้ว", "success"); } catch (e) { notify("บันทึกไม่สำเร็จ: " + e.message, "error"); } }); }} onChangeRole={async (id, r) => { const target = staffUsers.find((x) => x.id === id); if (!target) return; await runWithSaving("กำลังอัปเดตสิทธิ์ลงชีต...", async () => { try { await GoogleSheetsService.postAction({ action: "upsertStaffUser", email: target.email, role: r }); await syncFromGoogleSheets(false); notify("อัปเดตสิทธิ์ลงชีตแล้ว", "success"); } catch (e) { notify("อัปเดตสิทธิ์ไม่สำเร็จ: " + e.message, "error"); } }); }} />}
        </div>
      )}
      <StudentResultModal student={selectedStudent} isAdmin={isAdmin} isSaving={isSaving} distributionSettings={distributionSettings} onRequestConfirm={setConfirmDialog} onClose={() => setSelectedStudentId(null)} onConfirmPickup={handleConfirmPickup} onRegisterBackorder={handleRegisterBackorder} onApproveBackorder={handleApproveBackorder} onConfirmBackorderDispense={handleConfirmBackorderDispense} onNotify={notify} />
    </div>
  );
}