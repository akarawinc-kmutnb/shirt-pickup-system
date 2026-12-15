import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { STORAGE_KEYS, DEFAULT_INITIAL_STOCK, DEFAULT_STUDENTS } from './constants/mockData';
import { AuthService } from './services/authService';
import { GoogleSheetsService } from './services/googleSheetsService';
import { SoundFX } from './services/soundFX';
import { getCurrentThaiTime } from './utils/helpers';
import ToastBanner from './components/common/ToastBanner';
import StaffHeader from './components/common/StaffHeader';
import AuthGate from './components/auth/AuthGate';
import ScannerView from './components/scanner/ScannerView';
import StudentResultModal from './components/scanner/StudentResultModal';
import BackorderApprovalView from './components/approvals/BackorderApprovalView';
import DashboardView from './components/dashboard/DashboardView';
import DepartmentSummaryView from './components/dashboard/DepartmentSummaryView';
import DailySettingsView from './components/settings/DailySettingsView';
import RoleManagementView from './components/roles/RoleManagementView';
export default function App() {
  const [currentStaff, setCurrentStaff] = useState(() => { AuthService.init(); return AuthService.getCurrentStaff(); });
  const [activeView, setActiveView] = useState('scanner');
  const [toasts, setToasts] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [students, setStudents] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.STUDENTS)) || DEFAULT_STUDENTS; } catch { return DEFAULT_STUDENTS; } });
  const [staffUsers, setStaffUsers] = useState(() => AuthService.getUsers());
  const [initialStock, setInitialStock] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.INITIAL_STOCK)) || DEFAULT_INITIAL_STOCK; } catch { return DEFAULT_INITIAL_STOCK; } });
  const [distributionSettings, setDistributionSettings] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.DISTRIBUTION_SETTINGS)) || { backorderPickupEnabled: true, departments: {}, majors: {} }; } catch { return { backorderPickupEnabled: true, departments: {}, majors: {} }; } });
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const isAdmin = currentStaff?.role === 'admin';
  const notify = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);
  const syncFromGoogleSheets = useCallback(async (silent = false) => {
    if (!GoogleSheetsService.isConfigured()) return;
    setIsSyncing(true);
    try {
      const data = await GoogleSheetsService.fetchAllData();
      if (Array.isArray(data.students)) { setStudents(data.students); localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(data.students)); }
      const users = data.staffUsers || data.admins || [];
      if (users.length > 0) { setStaffUsers(users); AuthService.syncUsersFromSheets(users); }
      if (data.schedule) { setDistributionSettings(data.schedule); localStorage.setItem(STORAGE_KEYS.DISTRIBUTION_SETTINGS, JSON.stringify(data.schedule)); }
      if (data.initialStock) { setInitialStock(data.initialStock); localStorage.setItem(STORAGE_KEYS.INITIAL_STOCK, JSON.stringify(data.initialStock)); }
      if (!silent) notify('ซิงก์ข้อมูลล่าสุดจาก Google Sheets เรียบร้อย', 'success');
    } catch (err) { if (!silent) notify(err.message, 'error'); } finally { setIsSyncing(false); }
  }, [notify]);
  useEffect(() => { if (currentStaff) syncFromGoogleSheets(true); }, [currentStaff, syncFromGoogleSheets]);
  const selectedStudent = useMemo(() => students.find((s) => s.studentId === selectedStudentId) || null, [students, selectedStudentId]);
  const handleScanCode = (code) => {
    const cleaned = String(code).trim().toLowerCase();
    const found = students.find((s) => s.studentId.toLowerCase() === cleaned);
    if (!found) { SoundFX.playErrorBuzz(); notify(`ไม่พบรหัสนักศึกษา "${code}"`, 'error'); return; }
    if (found.status === 'picked' || found.status === 'backorder_pending') SoundFX.playErrorBuzz(); else SoundFX.playSuccessBeep();
    setSelectedStudentId(found.studentId);
  };
  const handleConfirmPickup = async (studentId, isOverride, signatureDataUrl, dispensedSize = null) => {
    const nowText = getCurrentThaiTime();
    const prevStudents = students;
    setStudents((prev) => prev.map((s) => s.studentId === studentId ? {
      ...s,
      status: 'picked',
      backorderSize: dispensedSize || s.backorderSize,
      isOverride,
      signatureUrl: signatureDataUrl,
      updatedAt: nowText,
      staffName: currentStaff.name,
      staffEmail: currentStaff.email
    } : s));
    setSelectedStudentId(null); SoundFX.playSuccessBeep(); notify(`บันทึกการรับเสื้อรหัส ${studentId} เรียบร้อย`, 'success');
    if (GoogleSheetsService.isConfigured()) {
      try {
        const res = await GoogleSheetsService.postAction({ action: 'confirmPickup', studentId, dispensedSize, signatureUrl: signatureDataUrl, isOverride, staffName: currentStaff.name, staffEmail: currentStaff.email });
        if (res.signatureUrl) setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, signatureUrl: res.signatureUrl } : s));
      } catch (err) {
        setStudents(prevStudents); SoundFX.playErrorBuzz(); notify(`บันทึกไม่สำเร็จ (ข้อมูลถูกคืนค่า): ${err.message}`, 'error');
      }
    }
  };
  const handleRegisterBackorder = async (studentId, backorderSize, backorderNote) => {
    const nowText = getCurrentThaiTime();
    const prevStudents = students;
    setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: 'backorder_pending', backorderSize, backorderNote, updatedAt: nowText, staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
    setSelectedStudentId(null); SoundFX.playSuccessBeep(); notify(`ส่งคำขอเก็บตกรหัส ${studentId} (รออนุมัติจาก Admin)`, 'warning');
    if (GoogleSheetsService.isConfigured()) {
      try { await GoogleSheetsService.postAction({ action: 'registerBackorder', studentId, backorderSize, backorderNote, staffName: currentStaff.name, staffEmail: currentStaff.email }); }
      catch (err) { setStudents(prevStudents); SoundFX.playErrorBuzz(); notify(`บันทึกเก็บตกไม่สำเร็จ: ${err.message}`, 'error'); }
    }
  };
  const handleApproveBackorder = async (studentId) => {
    const nowText = getCurrentThaiTime();
    const prevStudents = students;
    setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: 'backorder', updatedAt: nowText, staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
    SoundFX.playSuccessBeep(); notify(`อนุมัติคำขอเก็บตกรหัส ${studentId} เรียบร้อย`, 'success');
    if (GoogleSheetsService.isConfigured()) {
      try { await GoogleSheetsService.postAction({ action: 'approveBackorder', studentId, staffName: currentStaff.name, staffEmail: currentStaff.email }); }
      catch (err) { setStudents(prevStudents); SoundFX.playErrorBuzz(); notify(`อนุมัติไม่สำเร็จ: ${err.message}`, 'error'); }
    }
  };
  const handleSaveInitialStock = async (nextStock) => {
    if (!isAdmin) { notify('เฉพาะ Admin เท่านั้นที่แก้ไขจำนวนสต็อกสำรองได้', 'error'); return; }
    setInitialStock(nextStock); localStorage.setItem(STORAGE_KEYS.INITIAL_STOCK, JSON.stringify(nextStock));
    notify('บันทึกสต็อกสำรองลง Google Sheets เรียบร้อย', 'success');
    if (GoogleSheetsService.isConfigured()) { try { await GoogleSheetsService.postAction({ action: 'saveInitialStock', initialStock: nextStock, staffEmail: currentStaff?.email || '' }); } catch (err) { notify(err.message, 'error'); } }
  };
  const handleUpdateSettings = async (nextSettings) => {
    setDistributionSettings(nextSettings); localStorage.setItem(STORAGE_KEYS.DISTRIBUTION_SETTINGS, JSON.stringify(nextSettings));
    notify('บันทึกการตั้งค่ากลุ่มแจกเสื้อเรียบร้อย', 'info');
    if (GoogleSheetsService.isConfigured()) { try { await GoogleSheetsService.postAction({ action: 'saveSchedule', schedule: nextSettings }); } catch (err) { notify(err.message, 'error'); } }
  };
  const handleUpsertUser = async (userObj) => {
    const nextList = staffUsers.some((u) => u.email === userObj.email) ? staffUsers.map((u) => u.email === userObj.email ? userObj : u) : [...staffUsers, userObj];
    setStaffUsers(nextList); AuthService.syncUsersFromSheets(nextList);
    notify(`อัปเดตสิทธิ์บัญชี ${userObj.email} (${userObj.role}) เรียบร้อย`, 'success');
    if (GoogleSheetsService.isConfigured()) { try { await GoogleSheetsService.postAction({ action: 'upsertStaffUser', ...userObj }); } catch (err) { notify(err.message, 'error'); } }
  };
  if (!currentStaff) return (<><ToastBanner toasts={toasts} /><AuthGate onAuthenticated={setCurrentStaff} onNotify={notify} /></>);
  const pickedCount = students.filter((s) => s.status === 'picked').length;
  const pendingApprovalCount = students.filter((s) => s.status === 'backorder_pending').length;
  const closedGroupCount = Object.values(distributionSettings.departments || {}).filter((v) => v === false).length;
  return (
    <div className="min-h-screen flex flex-col lg:pl-64 pb-10">
      <ToastBanner toasts={toasts} />
      <StaffHeader staff={currentStaff} activeView={activeView} onSwitchView={setActiveView} onLogout={() => { AuthService.logout(); setCurrentStaff(null); }} onSyncNow={() => syncFromGoogleSheets(false)} isSyncing={isSyncing} pickedCount={pickedCount} totalCount={students.length} pendingApprovalCount={pendingApprovalCount} closedGroupCount={closedGroupCount} />
      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-6 pt-4">
        {activeView === 'scanner' && <ScannerView students={students} onScanCode={handleScanCode} onSelectStudent={(s) => setSelectedStudentId(s.studentId)} onNotify={notify} />}
        {activeView === 'approvals' && isAdmin && <BackorderApprovalView students={students} onApproveBackorder={handleApproveBackorder} />}
        {activeView === 'dashboard' && <DashboardView students={students} initialStock={initialStock} isAdmin={isAdmin} onSaveInitialStock={handleSaveInitialStock} onSelectStudent={(s) => setSelectedStudentId(s.studentId)} onNotify={notify} />}
        {activeView === 'deptSummary' && <DepartmentSummaryView students={students} onNotify={notify} />}
        {activeView === 'settings' && isAdmin && <DailySettingsView students={students} settings={distributionSettings} onUpdateSettings={handleUpdateSettings} />}
        {activeView === 'roles' && isAdmin && <RoleManagementView staffUsers={staffUsers} currentStaff={currentStaff} onUpsertUser={handleUpsertUser} />}
      </main>
      <StudentResultModal student={selectedStudent} students={students} initialStock={initialStock} distributionSettings={distributionSettings} isAdmin={isAdmin} onClose={() => setSelectedStudentId(null)} onConfirmPickup={handleConfirmPickup} onRegisterBackorder={handleRegisterBackorder} onApproveBackorder={handleApproveBackorder} />
    </div>
  );
}