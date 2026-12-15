import React, { useState, useEffect, useCallback } from 'react';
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
import DashboardView from './components/dashboard/DashboardView';
import DailySettingsView from './components/settings/DailySettingsView';
import RoleManagementView from './components/roles/RoleManagementView';
export default function App() {
  const [currentStaff, setCurrentStaff] = useState(() => AuthService.getCurrentStaff());
  const [staffUsers, setStaffUsers] = useState(() => AuthService.getUsers());
  const [activeView, setActiveView] = useState('scanner');
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [students, setStudents] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.STUDENTS)) || DEFAULT_STUDENTS; } catch { return DEFAULT_STUDENTS; } });
  const [initialStock, setInitialStock] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.INITIAL_STOCK)) || DEFAULT_INITIAL_STOCK; } catch { return DEFAULT_INITIAL_STOCK; } });
  const [distributionSettings, setDistributionSettings] = useState({ backorderPickupEnabled: true, unassignedSizePickupEnabled: true, departments: {}, majors: {} });
  const isAdmin = currentStaff?.role === 'admin';
  const notify = useCallback((message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);
  const syncFromGoogleSheets = useCallback(async (showMsg = false) => {
    if (!GoogleSheetsService.isConfigured()) return;
    setIsSyncing(true);
    try {
      const data = await GoogleSheetsService.fetchAllData();
      if (Array.isArray(data.students)) {
        setStudents(data.students);
        localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(data.students));
        const depts = [...new Set(data.students.map((s) => s.department).filter(Boolean))];
        const majors = [...new Set(data.students.map((s) => s.major).filter(Boolean))];
        const sched = data.schedule || {};
        const nextDepts = {}; depts.forEach((d) => { nextDepts[d] = typeof sched.departments?.[d] === "boolean" ? sched.departments[d] : true; });
        const nextMajors = {}; majors.forEach((m) => { nextMajors[m] = typeof sched.majors?.[m] === "boolean" ? sched.majors[m] : true; });
        setDistributionSettings({ backorderPickupEnabled: sched.backorderPickupEnabled !== false, unassignedSizePickupEnabled: sched.unassignedSizePickupEnabled !== false, departments: nextDepts, majors: nextMajors });
      }
      if (data.initialStock) setInitialStock({ ...DEFAULT_INITIAL_STOCK, ...data.initialStock });
      if (Array.isArray(data.admins) && data.admins.length > 0) {
        const merged = [...AuthService.getUsers()];
        data.admins.forEach((u) => {
          const idx = merged.findIndex((x) => x.email.toLowerCase() === u.email.toLowerCase());
          if (idx >= 0) merged[idx] = { ...merged[idx], ...u }; else merged.push(u);
      if (Array.isArray(data.admins)) {
        localStorage.setItem(STORAGE_KEYS.STAFF_USERS, JSON.stringify(data.admins));
        setStaffUsers(data.admins);
      }
      if (showMsg) notify("ซิงก์ข้อมูลสำเร็จ (" + (data.students?.length || 0) + " รายการ)", "success");
    } catch (err) { if (showMsg) notify(err.message, "error"); }
    finally { setIsSyncing(false); }
  }, [notify]);
  useEffect(() => { syncFromGoogleSheets(false); }, [syncFromGoogleSheets]);
  const syncSchedule = async (next) => {
    setDistributionSettings(next);
    try { await GoogleSheetsService.postAction({ action: "updateSettings", docId: "daily_schedule", value: next }); }
    catch (e) { notify("บันทึกไม่สำเร็จ: " + e.message, "error"); }
  };
  const handleConfirmPickup = async (studentId, signature, isOverridden, dispensedSize) => {
    const target = students.find((s) => s.studentId === studentId); if (!target) return;
    const isUnassigned = target.originalSize === "ยังไม่ระบุ";
    try {
      const res = await GoogleSheetsService.postAction({ action: "confirmPickup", studentId, dispensedSize: isUnassigned ? dispensedSize : "", signature, isOverridden, staffName: currentStaff.name, staffEmail: currentStaff.email });
      setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: "picked", backorderSize: isUnassigned ? dispensedSize : s.backorderSize, signature: res.signaturePath || signature, isOverridden, updatedAt: res.timestamp || getCurrentThaiTime(), staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
      SoundFX.playSuccessBeep(); notify("ยืนยันรับเสื้อเรียบร้อย", "success"); setSelectedStudentId(null);
    } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, "error"); }
  };
  const handleRegisterBackorder = async (studentId, requestedSize, note) => {
    try {
      const res = await GoogleSheetsService.postAction({ action: "registerBackorder", studentId, backorderSize: requestedSize, backorderNote: note, staffName: currentStaff.name, staffEmail: currentStaff.email });
      setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: "backorder", backorderSize: requestedSize, backorderNote: note, updatedAt: res.timestamp || getCurrentThaiTime(), staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
      SoundFX.playSuccessBeep(); notify("ลงทะเบียนเก็บตกเรียบร้อย", "warning"); setSelectedStudentId(null);
    } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, "error"); }
  };
  const handleConfirmBackorderDispense = async (studentId, signature, isOverridden) => {
    try {
      const res = await GoogleSheetsService.postAction({ action: "confirmPickup", studentId, signature, isOverridden, staffName: currentStaff.name, staffEmail: currentStaff.email });
      setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: "picked", signature: res.signaturePath || signature, isOverridden, updatedAt: res.timestamp || getCurrentThaiTime(), staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
      SoundFX.playSuccessBeep(); notify("จ่ายเสื้อรอบเก็บตกเรียบร้อย", "success"); setSelectedStudentId(null);
    } catch (err) { SoundFX.playErrorBuzz(); notify(err.message, "error"); }
  };
  const selectedStudent = students.find((s) => s.studentId === selectedStudentId) || null;
  const pickedCount = students.filter((s) => s.status === "picked").length;
  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <ToastBanner toasts={toasts} />
      {!currentStaff ? <AuthGate onAuthenticated={(s) => { setCurrentStaff(s); syncFromGoogleSheets(true); }} onNotify={notify} /> : (
        <div className="flex flex-col min-h-screen">
          <StaffHeader staff={currentStaff} isAdmin={isAdmin} isSyncing={isSyncing} onSyncNow={() => syncFromGoogleSheets(true)} activeView={activeView} onSwitchView={setActiveView} onLogout={() => { AuthService.logout(); setCurrentStaff(null); }} pickedCount={pickedCount} totalCount={students.length} closedGroupCount={0} />
          {activeView === "scanner" && <ScannerView students={students} onScanCode={(code) => { const f = students.find((s) => s.studentId.toLowerCase() === code.trim().toLowerCase()); if (f) setSelectedStudentId(f.studentId); else notify("ไม่พบรหัส " + code, "error"); }} onSelectStudent={setSelectedStudentId} onNotify={notify} />}
          {activeView === "dashboard" && <DashboardView students={students} initialStock={initialStock} isAdmin={isAdmin} onSelectStudent={setSelectedStudentId} onUpdateReserveStock={async (next) => { setInitialStock(next); try { await GoogleSheetsService.postAction({ action: "updateSettings", docId: "initial_stock", value: next }); notify("บันทึกสต็อกสำรองลงชีตแล้ว", "success"); } catch (e) { notify("บันทึกไม่สำเร็จ: " + e.message, "error"); } }} />}
          {isAdmin && activeView === "settings" && <DailySettingsView distributionSettings={distributionSettings} onToggleGroup={(t, n) => { const key = t === "department" ? "departments" : "majors"; syncSchedule({ ...distributionSettings, [key]: { ...distributionSettings[key], [n]: !(distributionSettings[key][n] !== false) } }); }} onToggleBackorderPickup={() => syncSchedule({ ...distributionSettings, backorderPickupEnabled: !(distributionSettings.backorderPickupEnabled !== false) })} onToggleUnassignedPickup={() => syncSchedule({ ...distributionSettings, unassignedSizePickupEnabled: !(distributionSettings.unassignedSizePickupEnabled !== false) })} />}
          {isAdmin && activeView === "roles" && <RoleManagementView users={staffUsers} currentStaff={currentStaff} onAddUser={async (u) => { try { await GoogleSheetsService.postAction({ action: "upsertStaffUser", ...u }); await syncFromGoogleSheets(false); notify("เพิ่มผู้ใช้ลงชีตแล้ว", "success"); } catch (e) { notify("บันทึกไม่สำเร็จ: " + e.message, "error"); } }} onChangeRole={async (id, r) => { const target = staffUsers.find((x) => x.id === id); if (!target) return; setStaffUsers(AuthService.updateUserRole(id, r)); try { await GoogleSheetsService.postAction({ action: "upsertStaffUser", email: target.email, role: r }); notify("อัปเดตสิทธิ์ลงชีตแล้ว", "success"); } catch (e) { notify("อัปเดตสิทธิ์ไม่สำเร็จ: " + e.message, "error"); } }} />}
        </div>
      )}
      <StudentResultModal student={selectedStudent} isAdmin={isAdmin} distributionSettings={distributionSettings} onClose={() => setSelectedStudentId(null)} onConfirmPickup={handleConfirmPickup} onRegisterBackorder={handleRegisterBackorder} onConfirmBackorderDispense={handleConfirmBackorderDispense} onNotify={notify} />
    </div>
  );
}