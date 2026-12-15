import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { STORAGE_KEYS, DEFAULT_INITIAL_STOCK, DEFAULT_STUDENTS, DEFAULT_STAFF_USERS } from './constants/mockData';
import { AuthService } from './services/authService';
import { GoogleSheetsService } from './services/googleSheetsService';
import { SoundFX } from './services/soundFX';
import { getCurrentThaiTime } from './utils/helpers';
import ToastBanner from './components/common/ToastBanner';
import ErrorAlertModal from './components/common/ErrorAlertModal';
import ConfirmDialogModal from './components/common/ConfirmDialogModal';
import SavingOverlay from './components/common/SavingOverlay';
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
  const [toasts, setToasts] = useState([]);
  const [errorModalMsg, setErrorModalMsg] = useState('');
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savingText, setSavingText] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [students, setStudents] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.STUDENTS)) || DEFAULT_STUDENTS; } catch { return DEFAULT_STUDENTS; } });
  const [staffUsers, setStaffUsers] = useState(() => AuthService.getUsers() || DEFAULT_STAFF_USERS);
  const [initialStock, setInitialStock] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.INITIAL_STOCK)) || DEFAULT_INITIAL_STOCK; } catch { return DEFAULT_INITIAL_STOCK; } });
  const [distributionSettings, setDistributionSettings] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.DISTRIBUTION_SETTINGS)) || { backorderPickupEnabled: true, departments: {}, majors: {} }; } catch { return { backorderPickupEnabled: true, departments: {}, majors: {} }; } });
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const isAdmin = currentStaff?.role === 'admin';
  const notify = useCallback((message, type = 'info') => {
    if (type === 'error') { setErrorModalMsg(message); return; }
    const id = Date.now() + Math.random(); setToasts((prev) => [...prev, { id, message, type }]); setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4200);
  }, []);
  const runConfirmedMutation = (dialogConfig, loadingMessage, asyncTask) => {
    setConfirmDialog({
      ...dialogConfig,
      onConfirm: async () => {
        setConfirmDialog(null); setSavingText(loadingMessage); setIsSaving(true);
        try { await asyncTask(); }
        catch (err) { SoundFX.playErrorBuzz(); notify(`บันทึกข้อมูลไม่สำเร็จ: ${err.message}`, 'error'); }
        finally { setIsSaving(false); }
      }
    });
  };
  const syncFromGoogleSheets = useCallback(async (silent = false) => {
    if (!GoogleSheetsService.isConfigured()) return;
    setIsSyncing(true);
    try {
      const data = await GoogleSheetsService.fetchAllData();
      if (Array.isArray(data.students) && data.students.length > 0) { setStudents(data.students); localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(data.students)); }
      const usersFromSheet = data.staffUsers || data.admins || [];
      if (usersFromSheet.length > 0) { setStaffUsers(usersFromSheet); AuthService.syncUsersFromSheets(usersFromSheet); }
      if (data.initialStock) { setInitialStock(data.initialStock); localStorage.setItem(STORAGE_KEYS.INITIAL_STOCK, JSON.stringify(data.initialStock)); }
      if (data.schedule) { setDistributionSettings(data.schedule); localStorage.setItem(STORAGE_KEYS.DISTRIBUTION_SETTINGS, JSON.stringify(data.schedule)); }
      if (!silent) notify('ซิงก์ข้อมูลล่าสุดจาก Google Sheets เรียบร้อย', 'success');
    } catch (err) { if (!silent) notify(`ซิงก์ข้อมูลไม่สำเร็จ: ${err.message}`, 'error'); } finally { setIsSyncing(false); }
  }, [notify]);
  useEffect(() => { if (currentStaff) syncFromGoogleSheets(true); }, [currentStaff, syncFromGoogleSheets]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students)); }, [students]);
  const selectedStudent = useMemo(() => students.find((s) => s.studentId === selectedStudentId) || null, [students, selectedStudentId]);
  const handleScanCode = (rawCode) => {
    const code = String(rawCode || '').trim().toLowerCase();
    const found = students.find((s) => s.studentId.toLowerCase() === code);
    if (!found) { SoundFX.playErrorBuzz(); notify(`ไม่พบรหัสนักศึกษา "${rawCode}" ในระบบ`, 'error'); return; }
    SoundFX.playSuccessBeep(); setSelectedStudentId(found.studentId);
  };
  const handleConfirmPickup = (studentId, isOverride = false, signatureDataUrl = '', dispensedSize = undefined) => {
    const target = students.find((s) => s.studentId === studentId);
    const szLabel = dispensedSize || (target?.status === 'backorder' ? target?.backorderSize : target?.originalSize) || '-';
    runConfirmedMutation(
      { title: 'ยืนยันการรับเสื้อนักศึกษา?', message: `นักศึกษา: ${target?.fullName || studentId} (${studentId})\nไซส์ที่จะจ่าย: ${szLabel}\n\nต้องการบันทึกการรับเสื้อลง Google Sheets ใช่หรือไม่?`, confirmText: 'ยืนยันรับเสื้อ', variant: 'success' },
      'กำลังบันทึกลายเซ็นและการรับเสื้อลง Google Sheets...',
      async () => {
        const nowText = getCurrentThaiTime();
        let finalSigUrl = signatureDataUrl;
        if (GoogleSheetsService.isConfigured()) {
          const res = await GoogleSheetsService.postAction({ action: 'confirmPickup', studentId, dispensedSize, isOverride, signatureUrl: signatureDataUrl, staffName: currentStaff.name, staffEmail: currentStaff.email });
          if (res.signatureUrl || res.signaturePath) finalSigUrl = res.signatureUrl || res.signaturePath;
        }
        setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: 'picked', backorderSize: dispensedSize || s.backorderSize, signatureUrl: finalSigUrl, isOverride, updatedAt: nowText, staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
        SoundFX.playSuccessBeep(); notify('ยืนยันรับเสื้อเรียบร้อย และบันทึกลง Google Sheets แล้ว', 'success');
      }
    );
  };
  const handleRegisterBackorder = (studentId, backorderSize, backorderNote) => {
    const target = students.find((s) => s.studentId === studentId);
    runConfirmedMutation(
      { title: 'ยืนยันส่งคำขอรับเสื้อรอบเก็บตก?', message: `นักศึกษา: ${target?.fullName || studentId}\nขอรับไซส์เก็บตก: ${backorderSize}\n\nคำขอนี้จะถูกส่งให้ Admin อนุมัติก่อนรับเสื้อ`, confirmText: 'ส่งคำขอเก็บตก', variant: 'warning' },
      'กำลังบันทึกคำขอเก็บตกลง Google Sheets...',
      async () => {
        const nowText = getCurrentThaiTime();
        if (GoogleSheetsService.isConfigured()) {
          await GoogleSheetsService.postAction({ action: 'registerBackorder', studentId, backorderSize, backorderNote, staffName: currentStaff.name, staffEmail: currentStaff.email });
        }
        setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: 'backorder_pending', backorderSize, backorderNote, updatedAt: nowText, staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
        SoundFX.playSuccessBeep(); notify('ส่งคำขอเก็บตกเรียบร้อย (รออนุมัติจาก Admin)', 'warning'); setSelectedStudentId(null);
      }
    );
  };
  const handleApproveBackorder = (studentId) => {
    const target = students.find((s) => s.studentId === studentId);
    runConfirmedMutation(
      { title: 'ยืนยันอนุมัติคำขอเก็บตก?', message: `อนุมัติให้นักศึกษา ${target?.fullName || studentId}\nรับเสื้อไซส์เก็บตก: ${target?.backorderSize || '-'}\n\nเมื่ออนุมัติแล้วเจ้าหน้าที่หน้างานจะสามารถสแกนจ่ายเสื้อได้ทันที`, confirmText: 'อนุมัติคำขอนี้', variant: 'purple' },
      'กำลังบันทึกการอนุมัติลง Google Sheets...',
      async () => {
        const nowText = getCurrentThaiTime();
        if (GoogleSheetsService.isConfigured()) {
          await GoogleSheetsService.postAction({ action: 'approveBackorder', studentId, staffName: currentStaff.name, staffEmail: currentStaff.email });
        }
        setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: 'backorder', updatedAt: nowText, staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
        SoundFX.playSuccessBeep(); notify('อนุมัติคำขอเก็บตกเรียบร้อย', 'success');
      }
    );
  };
  const handleSaveInitialStock = (newStock) => {
    if (!isAdmin) { notify('เฉพาะ Admin เท่านั้นที่แก้ไขสต็อกเสื้อได้', 'error'); return; }
    runConfirmedMutation(
      { title: 'บันทึกสต็อกเสื้อสำรองตั้งต้น?', message: 'ต้องการอัปเดตจำนวนสต็อกเสื้อสำรองทั้ง 10 ไซส์ลง Google Sheets ใช่หรือไม่?', confirmText: 'บันทึกสต็อก', variant: 'success' },
      'กำลังบันทึกสต็อกลง Google Sheets...',
      async () => {
        if (GoogleSheetsService.isConfigured()) await GoogleSheetsService.postAction({ action: 'saveInitialStock', initialStock: newStock, staffEmail: currentStaff.email });
        setInitialStock(newStock); localStorage.setItem(STORAGE_KEYS.INITIAL_STOCK, JSON.stringify(newStock));
        SoundFX.playSuccessBeep(); notify('บันทึกสต็อกเสื้อสำรองลง Google Sheets เรียบร้อย', 'success');
      }
    );
  };
  const handleUpdateSettings = (nextSettings) => {
    runConfirmedMutation(
      { title: 'ยืนยันเปลี่ยนการตั้งค่ากลุ่มแจกเสื้อ?', message: 'การเปิด/ปิดรอบเก็บตก หรือเปิด/ปิดรายภาควิชาและสาขาวิชา จะมีผลกับเจ้าหน้าที่ทุกคนทันที', confirmText: 'บันทึกการตั้งค่า', variant: 'success' },
      'กำลังอัปเดตการตั้งค่าลง Google Sheets...',
      async () => {
        if (GoogleSheetsService.isConfigured()) await GoogleSheetsService.postAction({ action: 'saveSchedule', schedule: nextSettings });
        setDistributionSettings(nextSettings); localStorage.setItem(STORAGE_KEYS.DISTRIBUTION_SETTINGS, JSON.stringify(nextSettings));
        SoundFX.playSuccessBeep(); notify('อัปเดตการตั้งค่าลง Google Sheets เรียบร้อย', 'success');
      }
    );
  };
  const handleUpsertUser = (userObj) => {
    runConfirmedMutation(
      { title: 'ยืนยันบันทึกบัญชี / สิทธิ์เจ้าหน้าที่?', message: `บัญชี: ${userObj.name} (${userObj.email})\nระดับสิทธิ์: ${(userObj.role || 'staff').toUpperCase()}`, confirmText: 'บันทึกข้อมูล', variant: 'success' },
      'กำลังบันทึกข้อมูลเจ้าหน้าที่ลง Google Sheets...',
      async () => {
        if (GoogleSheetsService.isConfigured()) await GoogleSheetsService.postAction({ action: 'upsertStaffUser', ...userObj });
        setStaffUsers((prev) => { const idx = prev.findIndex((u) => u.email === userObj.email); const next = idx >= 0 ? prev.map((u, i) => i === idx ? { ...u, ...userObj } : u) : [...prev, userObj]; AuthService.syncUsersFromSheets(next); return next; });
        SoundFX.playSuccessBeep(); notify('อัปเดตข้อมูลเจ้าหน้าที่ลง Google Sheets เรียบร้อย', 'success');
      }
    );
  };
  const pickedCount = useMemo(() => students.filter((s) => s.status === 'picked').length, [students]);
  const pendingApprovalCount = useMemo(() => students.filter((s) => s.status === 'backorder_pending').length, [students]);
  const closedGroupCount = useMemo(() => Object.values(distributionSettings.departments).filter((v) => v === false).length + Object.values(distributionSettings.majors).filter((v) => v === false).length, [distributionSettings]);
  if (!currentStaff) return <><ToastBanner toasts={toasts} /><ErrorAlertModal message={errorModalMsg} onClose={() => setErrorModalMsg('')} /><AuthGate onAuthenticated={(staff) => { setCurrentStaff(staff); setActiveView('scanner'); }} onNotify={notify} /></>;
  return (
    <div className="min-h-screen bg-slate-100 pb-10">
      <ToastBanner toasts={toasts} />
      <ErrorAlertModal message={errorModalMsg} onClose={() => setErrorModalMsg('')} />
      <ConfirmDialogModal dialog={confirmDialog} onCancel={() => setConfirmDialog(null)} />
      <SavingOverlay isOpen={isSaving} message={savingText} />
      <StaffHeader staff={currentStaff} activeView={activeView} onSwitchView={setActiveView} onLogout={() => { AuthService.logout(); setCurrentStaff(null); }} onSyncNow={() => syncFromGoogleSheets(false)} isSyncing={isSyncing} pickedCount={pickedCount} totalCount={students.length} pendingApprovalCount={pendingApprovalCount} closedGroupCount={closedGroupCount} />
      <main className="lg:pl-72">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 pt-4">
          {activeView === 'scanner' && <ScannerView students={students} onScanCode={handleScanCode} onSelectStudent={(s) => setSelectedStudentId(s.studentId)} onNotify={notify} />}
          {activeView === 'approvals' && isAdmin && <BackorderApprovalView students={students} onApproveBackorder={handleApproveBackorder} />}
          {activeView === 'dashboard' && <DashboardView students={students} initialStock={initialStock} isAdmin={isAdmin} onSaveInitialStock={handleSaveInitialStock} onSelectStudent={(s) => setSelectedStudentId(s.studentId)} onNotify={notify} />}
          {activeView === 'settings' && isAdmin && <DailySettingsView students={students} settings={distributionSettings} onUpdateSettings={handleUpdateSettings} />}
          {activeView === 'roles' && isAdmin && <RoleManagementView staffUsers={staffUsers} currentStaff={currentStaff} onUpsertUser={handleUpsertUser} />}
        </div>
      </main>
      <StudentResultModal student={selectedStudent} students={students} initialStock={initialStock} distributionSettings={distributionSettings} isAdmin={isAdmin} onClose={() => setSelectedStudentId(null)} onConfirmPickup={handleConfirmPickup} onRegisterBackorder={handleRegisterBackorder} onApproveBackorder={handleApproveBackorder} />
    </div>
  );
}