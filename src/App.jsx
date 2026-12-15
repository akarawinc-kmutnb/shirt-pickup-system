import React, { useState, useEffect, useCallback } from 'react';
import { DEFAULT_INITIAL_STOCK } from './constants/mockData';
import { AuthService } from './services/authService';
import { GoogleSheetsService } from './services/googleSheetsService';
import { SoundFX } from './services/soundFX';
import { getCurrentThaiTime } from './utils/helpers';
import ToastBanner from './components/common/ToastBanner';
import { SavingOverlay, ConfirmDialog, ErrorAlertModal } from './components/common/ConfirmAndLoadingOverlay';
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
  const [errorAlertMsg, setErrorAlertMsg] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savingText, setSavingText] = useState("");
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [students, setStudents] = useState([]);
  const [initialStock, setInitialStock] = useState(DEFAULT_INITIAL_STOCK);
  const [distributionSettings, setDistributionSettings] = useState({ backorderPickupEnabled: true, departments: {}, majors: {} });
  const isAdmin = currentStaff?.role === 'admin';
  const notify = useCallback((message, type = "info") => {
    if (type === "error") { setErrorAlertMsg(message); return; }
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);
  const runWithSaving = async (label, task) => {
    setSavingText(label); setIsSaving(true);
    try { await task(); } finally { setIsSaving(false); setSavingText(""); }
  };
  const askConfirm = (title, message, confirmLabel, action) => {
    setConfirmDialog({ title, message, confirmLabel, action });
  };
  const applySheetData = useCallback((data) => {
    if (Array.isArray(data.students)) setStudents(data.students);
    if (data.initialStock && Object.keys(data.initialStock).length) setInitialStock((prev) => ({ ...prev, ...data.initialStock }));
    if (data.schedule) setDistributionSettings((prev) => ({ ...prev, ...data.schedule }));
    if (Array.isArray(data.staffUsers)) setStaffUsers(data.staffUsers);
  }, []);
  const syncFromGoogleSheets = useCallback(async (showMsg = false) => {
    setIsSyncing(true);
    try {
      const data = await GoogleSheetsService.fetchAllData();
      applySheetData(data);
      if (showMsg) notify("ซิงก์ข้อมูลจาก Google Sheets สำเร็จ (" + (data.students?.length || 0) + " รายการ)", "success");
    } catch (err) { if (showMsg) notify(err.message, "error"); }
    finally { setIsSyncing(false); }
  }, [applySheetData, notify]);
  useEffect(() => { if (currentStaff) syncFromGoogleSheets(false); }, [currentStaff, syncFromGoogleSheets]);
  const handleConfirmPickup = (studentId, signatureUrl, isOverride) => {
    const st = students.find((s) => s.studentId === studentId);
    if (!st) return;
    const sz = (st.status === "backorder" && st.backorderSize) ? st.backorderSize : st.originalSize;
    askConfirm(
      "ยืนยันการรับเสื้อนักศึกษา?",
      `นักศึกษา: ${st.fullName} (${st.studentId})\nไซส์ที่จะจ่าย: ${sz}\n\nเมื่อยืนยันแล้วจะบันทึกข้อมูลลง Google Sheets ทันที`,
      "ยืนยันรับเสื้อ",
      () => runWithSaving("กำลังบันทึกการรับเสื้อลง Google Sheets...", async () => {
        const now = getCurrentThaiTime();
        try {
          await GoogleSheetsService.postAction({ action: "confirmPickup", studentId, signatureUrl, isOverride, staffName: currentStaff.name, staffEmail: currentStaff.email });
          setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: "picked", signatureUrl, updatedAt: now, staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
          SoundFX.playSuccessBeep(); notify("ยืนยันรับเสื้อเรียบร้อย", "success"); setSelectedStudentId(null);
        } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, "error"); syncFromGoogleSheets(false); }
      })
    );
  };
  const handleRegisterBackorder = (studentId, backorderSize, backorderNote) => {
    const st = students.find((s) => s.studentId === studentId);
    if (!st) return;
    askConfirm(
      "ยืนยันลงทะเบียนเก็บตก?",
      `นักศึกษา: ${st.fullName} (${st.studentId})\nไซส์ที่ขอเก็บตก: ${backorderSize}\n\nระบบจะส่งคำขอให้ Admin ตรวจสอบและอนุมัติก่อนรับเสื้อ`,
      "ส่งคำขอเก็บตก",
      () => runWithSaving("กำลังบันทึกคำขอเก็บตกลง Google Sheets...", async () => {
        const now = getCurrentThaiTime();
        try {
          await GoogleSheetsService.postAction({ action: "registerBackorder", studentId, backorderSize, backorderNote, staffName: currentStaff.name, staffEmail: currentStaff.email });
          setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: "backorder_pending", backorderSize, backorderNote, updatedAt: now, staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
          SoundFX.playSuccessBeep(); notify("ลงทะเบียนเก็บตกแล้ว (สถานะ: รออนุมัติจาก Admin)", "warning"); setSelectedStudentId(null);
        } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, "error"); }
      })
    );
  };
  const handleApproveBackorder = (studentId) => {
    const st = students.find((s) => s.studentId === studentId);
    if (!st) return;
    askConfirm(
      "ยืนยันอนุมัติคำขอเก็บตก?",
      `นักศึกษา: ${st.fullName} (${st.studentId})\nไซส์ที่อนุมัติ: ${st.backorderSize}\n\nเมื่ออนุมัติแล้ว นักศึกษาจะสามารถเซ็นชื่อรับเสื้อรอบเก็บตกได้`,
      "อนุมัติรายการ",
      () => runWithSaving("กำลังบันทึกการอนุมัติลง Google Sheets...", async () => {
        const now = getCurrentThaiTime();
        try {
          await GoogleSheetsService.postAction({ action: "approveBackorder", studentId, staffName: currentStaff.name, staffEmail: currentStaff.email });
          setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: "backorder", updatedAt: now, staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
          SoundFX.playSuccessBeep(); notify("อนุมัติคำขอเก็บตกเรียบร้อย นักศึกษาสามารถรับเสื้อได้แล้ว", "success");
        } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, "error"); }
      })
    );
  };
  const handleApproveAllBackorders = (studentIds) => {
    askConfirm(
      `ยืนยันอนุมัติทั้งหมด (${studentIds.length} รายการ)?`,
      "ระบบจะอนุมัติคำขอเก็บตกที่แสดงอยู่ทั้งหมดเพื่อให้รับเสื้อได้ทันที",
      "อนุมัติทั้งหมด",
      () => runWithSaving(`กำลังอนุมัติ ${studentIds.length} รายการลง Google Sheets...`, async () => {
        const now = getCurrentThaiTime();
        try {
          for (const id of studentIds) {
            await GoogleSheetsService.postAction({ action: "approveBackorder", studentId: id, staffName: currentStaff.name, staffEmail: currentStaff.email });
          }
          const idSet = new Set(studentIds);
          setStudents((prev) => prev.map((s) => idSet.has(s.studentId) ? { ...s, status: "backorder", updatedAt: now, staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
          SoundFX.playSuccessBeep(); notify(`อนุมัติคำขอเก็บตกทั้งหมด ${studentIds.length} รายการเรียบร้อย`, "success");
        } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, "error"); syncFromGoogleSheets(false); }
      })
    );
  };
  const handleSaveInitialStock = (nextStock) => {
    askConfirm(
      "ยืนยันบันทึกสต็อกเสื้อสำรอง?",
      "อัปเดตจำนวนสต็อกเสื้อสำรองตั้งต้นทั้ง 10 ไซส์ลง Google Sheets",
      "บันทึกสต็อก",
      () => runWithSaving("กำลังบันทึกสต็อกลง Google Sheets...", async () => {
        try {
          await GoogleSheetsService.postAction({ action: "saveInitialStock", initialStock: nextStock });
          setInitialStock(nextStock); notify("บันทึกสต็อกลง Google Sheets เรียบร้อย", "success");
        } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, "error"); }
      })
    );
  };
  const syncSchedule = async (next) => {
    try { await GoogleSheetsService.postAction({ action: "saveSchedule", schedule: next }); setDistributionSettings(next); notify("บันทึกการตั้งค่ากลุ่มแจกลง Google Sheets แล้ว", "success"); } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, "error"); }
  };
  const handleAddStaffUser = (newUser) => {
    askConfirm(
      "ยืนยันเพิ่มบัญชีเจ้าหน้าที่?",
      `ชื่อ: ${newUser.name}\nอีเมล: ${newUser.email}\nสิทธิ์: ${newUser.role.toUpperCase()}`,
      "เพิ่มบัญชี",
      () => runWithSaving("กำลังบันทึกบัญชีเจ้าหน้าที่ลง Google Sheets...", async () => {
        try {
          await GoogleSheetsService.postAction({ action: "upsertStaffUser", ...newUser });
          await syncFromGoogleSheets(false);
          SoundFX.playSuccessBeep(); notify("เพิ่มบัญชีเจ้าหน้าที่ลง Google Sheets เรียบร้อย", "success");
        } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, "error"); }
      })
    );
  };
  const handleUpdateRole = (user, nextRole) => {
    askConfirm(
      "ยืนยันเปลี่ยนสิทธิ์เจ้าหน้าที่?",
      `เปลี่ยนสิทธิ์ของ ${user.name} เป็น ${nextRole.toUpperCase()}`,
      "เปลี่ยนสิทธิ์",
      () => runWithSaving("กำลังอัปเดตสิทธิ์ลง Google Sheets...", async () => {
        try {
          await GoogleSheetsService.postAction({ action: "upsertStaffUser", id: user.id, name: user.name, email: user.email, password: user.password || "", role: nextRole });
          await syncFromGoogleSheets(false);
          notify(`เปลี่ยนสิทธิ์ ${user.name} เป็น ${nextRole.toUpperCase()} แล้ว`, "success");
        } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, "error"); }
      })
    );
  };
  const selectedStudent = students.find((s) => s.studentId === selectedStudentId) || null;
  const pendingApprovalCount = students.filter((s) => s.status === "backorder_pending").length;
  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <ToastBanner toasts={toasts} />
      <ErrorAlertModal message={errorAlertMsg} onClose={() => setErrorAlertMsg("")} />
      <SavingOverlay isSaving={isSaving} text={savingText} />
      <ConfirmDialog dialog={confirmDialog} onCancel={() => setConfirmDialog(null)} onConfirm={() => { const act = confirmDialog?.action; setConfirmDialog(null); if (act) act(); }} />
      {!currentStaff ? <AuthGate onAuthenticated={(s, prefetchedData) => { setCurrentStaff(s); if (prefetchedData) applySheetData(prefetchedData); else syncFromGoogleSheets(true); }} onNotify={notify} /> : (
        <div className="min-h-screen flex flex-col lg:flex-row">
          <StaffHeader staff={currentStaff} activeView={activeView} onSwitchView={setActiveView} onLogout={() => { AuthService.logout(); setCurrentStaff(null); }} onSync={() => syncFromGoogleSheets(true)} isSyncing={isSyncing} isSheetsConnected={GoogleSheetsService.isConfigured()} pickedCount={students.filter((s) => s.status === "picked").length} totalCount={students.length} pendingApprovalCount={pendingApprovalCount} />
          <main className="flex-1 min-w-0 max-w-5xl w-full mx-auto px-3.5 sm:px-6 py-4 sm:py-6">
            {activeView === "scanner" && <ScannerView students={students} distributionSettings={distributionSettings} onScanCode={(c) => { const f = students.find((s) => s.studentId.toLowerCase() === c.toLowerCase()); if (f) setSelectedStudentId(f.studentId); else { SoundFX.playErrorBuzz(); notify("ไม่พบรหัส " + c, "error"); } }} onSelectStudent={setSelectedStudentId} onNotify={notify} />}
            {activeView === "approvals" && isAdmin && <BackorderApprovalView students={students} onApproveBackorder={handleApproveBackorder} onApproveAllBackorders={handleApproveAllBackorders} onSelectStudent={setSelectedStudentId} />}
            {activeView === "dashboard" && isAdmin && <DashboardView students={students} initialStock={initialStock} onSaveInitialStock={handleSaveInitialStock} onSelectStudent={setSelectedStudentId} onNotify={notify} />}
            {activeView === "settings" && isAdmin && <DailySettingsView students={students} settings={distributionSettings} onUpdateSettings={syncSchedule} />}
            {activeView === "roles" && isAdmin && <RoleManagementView staffUsers={staffUsers} currentStaff={currentStaff} onAddStaffUser={handleAddStaffUser} onUpdateRole={handleUpdateRole} />}
          </main>
          <StudentResultModal student={selectedStudent} distributionSettings={distributionSettings} isAdmin={isAdmin} onClose={() => setSelectedStudentId(null)} onConfirmPickup={handleConfirmPickup} onRegisterBackorder={handleRegisterBackorder} onApproveBackorder={handleApproveBackorder} />
        </div>
      )}
    </div>
  );
}