import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { STORAGE_KEYS, DEFAULT_INITIAL_STOCK, DEFAULT_STUDENTS, DEFAULT_STAFF_USERS } from './constants/mockData';
import { AuthService } from './services/authService';
import { GoogleSheetsService } from './services/googleSheetsService';
import { SoundFX } from './services/soundFX';
import { getCurrentThaiTime } from './utils/helpers';
import ToastBanner from './components/common/ToastBanner';
import { ConfirmModal, SavingOverlay } from './components/common/ConfirmAndLoadingOverlay';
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
  const [activeView, setActiveView] = useState('scanner');
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [savingMessage, setSavingMessage] = useState('');
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [students, setStudents] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.STUDENTS)) || DEFAULT_STUDENTS; } catch { return DEFAULT_STUDENTS; } });
  const [staffUsers, setStaffUsers] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.STAFF_USERS)) || DEFAULT_STAFF_USERS; } catch { return DEFAULT_STAFF_USERS; } });
  const [initialStock, setInitialStock] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.INITIAL_STOCK)) || DEFAULT_INITIAL_STOCK; } catch { return DEFAULT_INITIAL_STOCK; } });
  const [distributionSettings, setDistributionSettings] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.DISTRIBUTION_SETTINGS)) || { backorderPickupEnabled: true, departments: {}, majors: {} }; } catch { return { backorderPickupEnabled: true, departments: {}, majors: {} }; } });
  const dismissToast = useCallback((id) => { setToasts((prev) => prev.filter((t) => t.id !== id)); }, []);
  const notify = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    if (type !== 'error') { setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000); }
  }, []);
  const askConfirm = (title, message, confirmLabel, onConfirmAction) => {
    setConfirmDialog({ title, message, confirmLabel, onConfirm: () => { setConfirmDialog(null); onConfirmAction(); } });
  };
  const runWithSaving = async (loadingText, asyncTask) => {
    setSavingMessage(loadingText);
    try { await asyncTask(); } finally { setSavingMessage(''); }
  };
  const syncFromGoogleSheets = useCallback(async (showToast = false) => {
    if (!GoogleSheetsService.isConfigured()) return;
    setIsSyncing(true);
    try {
      const data = await GoogleSheetsService.fetchAllData();
      if (Array.isArray(data.students)) { setStudents(data.students); localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(data.students)); }
      const users = data.staffUsers || data.admins || [];
      if (users.length > 0) { setStaffUsers(users); AuthService.syncUsersFromSheets(users); }
      if (data.initialStock) { setInitialStock(data.initialStock); localStorage.setItem(STORAGE_KEYS.INITIAL_STOCK, JSON.stringify(data.initialStock)); }
      if (data.schedule) { setDistributionSettings(data.schedule); localStorage.setItem(STORAGE_KEYS.DISTRIBUTION_SETTINGS, JSON.stringify(data.schedule)); }
      if (showToast) notify('ซิงก์ข้อมูลล่าสุดจาก Google Sheets เรียบร้อย', 'success');
    } catch (err) { if (showToast) notify(err.message, 'error'); } finally { setIsSyncing(false); }
  }, [notify]);
  useEffect(() => { if (currentStaff) syncFromGoogleSheets(false); }, [currentStaff, syncFromGoogleSheets]);
  const isAdmin = useMemo(() => {
    if (!currentStaff) return false;
    const found = staffUsers.find((u) => u.email.toLowerCase() === currentStaff.email.toLowerCase());
    return (found ? found.role : currentStaff.role) === 'admin';
  }, [currentStaff, staffUsers]);
  const handleScanCode = (rawCode) => {
    const found = students.find((s) => s.studentId.toLowerCase() === String(rawCode).trim().toLowerCase());
    if (!found) { SoundFX.playErrorBuzz(); notify(`ไม่พบรหัสนักศึกษา "${rawCode}" ในระบบ`, 'error'); return; }
    if (found.status === 'picked') SoundFX.playErrorBuzz(); else SoundFX.playSuccessBeep();
    setSelectedStudentId(found.studentId);
  };
  const handleConfirmPickup = (studentId, signatureUrl, isOverride, dispensedSize = null) => {
    const st = students.find((s) => s.studentId === studentId);
    if (!st) return;
    const finalBackorderSz = dispensedSize || st.backorderSize;
    const sz = (st.status === 'backorder' && finalBackorderSz) ? finalBackorderSz : st.originalSize;
    askConfirm(
      'ยืนยันการรับเสื้อนักศึกษา?',
      `นักศึกษา: ${st.fullName} (${st.studentId})\nไซส์ที่จะจ่าย: ${sz}\n\nเมื่อยืนยันแล้วจะบันทึกข้อมูลลง Google Sheets ทันที`,
      'ยืนยันรับเสื้อ',
      () => runWithSaving('กำลังบันทึกการรับเสื้อลง Google Sheets...', async () => {
        const now = getCurrentThaiTime();
        try {
          await GoogleSheetsService.postAction({ action: 'confirmPickup', studentId, signatureUrl, isOverride, ...(dispensedSize ? { dispensedSize } : {}), staffName: currentStaff.name, staffEmail: currentStaff.email });
          setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: 'picked', ...(dispensedSize ? { backorderSize: dispensedSize } : {}), signatureUrl, updatedAt: now, staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
          SoundFX.playSuccessBeep(); notify('ยืนยันรับเสื้อเรียบร้อย', 'success'); setSelectedStudentId(null);
        } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, 'error'); syncFromGoogleSheets(false); }
      })
    );
  };
  const handleRegisterBackorder = (studentId, backorderSize, backorderNote) => {
    const st = students.find((s) => s.studentId === studentId);
    askConfirm(
      'ยืนยันส่งคำขอลงทะเบียนเก็บตก?',
      `นักศึกษา: ${st ? st.fullName : studentId}\nไซส์ที่ขอรับ: ${backorderSize}\n\nรายการนี้จะถูกส่งไปรอ Admin อนุมัติก่อนจึงจะรับเสื้อได้`,
      'ส่งคำขอเก็บตก',
      () => runWithSaving('กำลังบันทึกข้อมูลเก็บตกลง Google Sheets...', async () => {
        const now = getCurrentThaiTime();
        try {
          await GoogleSheetsService.postAction({ action: 'registerBackorder', studentId, backorderSize, backorderNote, staffName: currentStaff.name, staffEmail: currentStaff.email });
          setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: 'backorder_pending', backorderSize, backorderNote, updatedAt: now, staffName: currentStaff.name } : s));
          SoundFX.playSuccessBeep(); notify('ส่งคำขอลงทะเบียนเก็บตกเรียบร้อย (รออนุมัติจาก Admin)', 'success'); setSelectedStudentId(null);
        } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, 'error'); syncFromGoogleSheets(false); }
      })
    );
  };
  const handleApproveBackorder = (studentId) => {
    const st = students.find((s) => s.studentId === studentId);
    askConfirm(
      'ยืนยันอนุมัติคำขอรับเสื้อรอบเก็บตก?',
      `นักศึกษา: ${st ? st.fullName : studentId}\nไซส์เก็บตกที่อนุมัติ: ${st ? st.backorderSize : '-'}\n\nเมื่ออนุมัติแล้ว เจ้าหน้าที่จะสามารถสแกนจ่ายเสื้อให้ได้ทันที`,
      'อนุมัติรับเสื้อเก็บตก',
      () => runWithSaving('กำลังบันทึกการอนุมัติลง Google Sheets...', async () => {
        const now = getCurrentThaiTime();
        try {
          await GoogleSheetsService.postAction({ action: 'approveBackorder', studentId, staffName: currentStaff.name, staffEmail: currentStaff.email });
          setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: 'backorder', updatedAt: now, staffName: currentStaff.name } : s));
          SoundFX.playSuccessBeep(); notify('อนุมัติคำขอรับเสื้อรอบเก็บตกเรียบร้อย', 'success');
        } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, 'error'); syncFromGoogleSheets(false); }
      })
    );
  };
  const handleSaveStock = (newStock) => {
    askConfirm(
      'ยืนยันบันทึกสต็อกเสื้อสำรอง?',
      'ต้องการบันทึกจำนวนสต็อกเสื้อสำรองตั้งต้นทั้ง 10 ไซส์ลง Google Sheets ใช่หรือไม่?',
      'บันทึกสต็อก',
      () => runWithSaving('กำลังบันทึกสต็อกสำรองลง Google Sheets...', async () => {
        try {
          await GoogleSheetsService.postAction({ action: 'saveInitialStock', initialStock: newStock });
          setInitialStock(newStock); notify('บันทึกสต็อกสำรองเรียบร้อย', 'success');
        } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, 'error'); syncFromGoogleSheets(false); }
      })
    );
  };
  const handleUpdateSettings = (newSettings) => {
    askConfirm(
      'ยืนยันบันทึกการตั้งค่ากลุ่มแจก?',
      'ต้องการอัปเดตเงื่อนไขการเปิด/ปิดการจ่ายเสื้อลง Google Sheets ใช่หรือไม่?',
      'บันทึกการตั้งค่า',
      () => runWithSaving('กำลังบันทึกการตั้งค่าลง Google Sheets...', async () => {
        try {
          await GoogleSheetsService.postAction({ action: 'saveSchedule', schedule: newSettings });
          setDistributionSettings(newSettings); notify('บันทึกการตั้งค่ากลุ่มแจกเรียบร้อย', 'success');
        } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, 'error'); syncFromGoogleSheets(false); }
      })
    );
  };
  const handleUpsertStaff = (userObj) => {
    askConfirm(
      'ยืนยันบันทึกข้อมูลสิทธิ์เจ้าหน้าที่?',
      `บัญชี: ${userObj.name} (${userObj.email})\nสิทธิ์ที่ตั้งค่า: ${userObj.role.toUpperCase()}`,
      'บันทึกสิทธิ์',
      () => runWithSaving('กำลังอัปเดตสิทธิ์ลง Google Sheets...', async () => {
        try {
          await GoogleSheetsService.postAction({ action: 'upsertStaffUser', ...userObj });
          setStaffUsers((prev) => { const idx = prev.findIndex((u) => u.email === userObj.email); return idx >= 0 ? prev.map((u, i) => i === idx ? userObj : u) : [...prev, userObj]; });
          notify('อัปเดตบัญชีและสิทธิ์เรียบร้อย', 'success');
        } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, 'error'); syncFromGoogleSheets(false); }
      })
    );
  };
  const pickedCount = useMemo(() => students.filter((s) => s.status === 'picked').length, [students]);
  const pendingApprovalCount = useMemo(() => students.filter((s) => s.status === 'backorder_pending').length, [students]);
  const closedGroupCount = useMemo(() => Object.values(distributionSettings.departments || {}).filter((v) => v === false).length + Object.values(distributionSettings.majors || {}).filter((v) => v === false).length, [distributionSettings]);
  const selectedStudent = useMemo(() => students.find((s) => s.studentId === selectedStudentId) || null, [students, selectedStudentId]);
  if (!currentStaff) return <><ToastBanner toasts={toasts} onDismiss={dismissToast} /><AuthGate onAuthenticated={(s) => setCurrentStaff(s)} onNotify={notify} /></>;
  return (
    <div className="min-h-screen flex flex-col bg-slate-100">
      <ToastBanner toasts={toasts} onDismiss={dismissToast} />
      <ConfirmModal dialog={confirmDialog} onCancel={() => setConfirmDialog(null)} />
      <SavingOverlay message={savingMessage} />
      <StaffHeader staff={currentStaff} isAdmin={isAdmin} isOnlineMode={GoogleSheetsService.isConfigured()} isSyncing={isSyncing} onSync={() => syncFromGoogleSheets(true)} activeView={activeView} onSwitchView={setActiveView} onLogout={() => { AuthService.logout(); setCurrentStaff(null); }} pickedCount={pickedCount} totalCount={students.length} pendingApprovalCount={pendingApprovalCount} closedGroupCount={closedGroupCount} />
      <main className="flex-1 w-full lg:pl-64">
        <div className="max-w-5xl mx-auto p-3 sm:p-5 pb-12">
          {activeView === 'scanner' && <ScannerView students={students} onScanCode={handleScanCode} onSelectStudent={(id) => setSelectedStudentId(id)} onNotify={notify} />}
          {activeView === 'approvals' && isAdmin && <BackorderApprovalView students={students} onApproveBackorder={handleApproveBackorder} onSelectStudent={(id) => setSelectedStudentId(id)} />}
          {activeView === 'dashboard' && <DashboardView students={students} initialStock={initialStock} isAdmin={isAdmin} onSaveStock={handleSaveStock} onSelectStudent={(id) => setSelectedStudentId(id)} />}
          {activeView === 'settings' && isAdmin && <DailySettingsView students={students} settings={distributionSettings} onUpdateSettings={handleUpdateSettings} />}
          {activeView === 'roles' && isAdmin && <RoleManagementView staffUsers={staffUsers} currentStaff={currentStaff} onUpsertStaff={handleUpsertStaff} />}
        </div>
      </main>
      <StudentResultModal student={selectedStudent} students={students} initialStock={initialStock} distributionSettings={distributionSettings} isAdmin={isAdmin} onClose={() => setSelectedStudentId(null)} onConfirmPickup={handleConfirmPickup} onRegisterBackorder={handleRegisterBackorder} onApproveBackorder={handleApproveBackorder} />
    </div>
  );
}