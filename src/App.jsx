import React, { useState, useEffect, useCallback } from 'react';
import { SESSION_STORAGE_KEY } from './constants/mockData';
import { GoogleSheetsService } from './services/googleSheetsService';
import { SoundFX } from './services/soundFX';
import ToastBanner from './components/common/ToastBanner';
import StaffHeader from './components/common/StaffHeader';
import AuthGate from './components/auth/AuthGate';
import ScannerView from './components/scanner/ScannerView';
import StudentResultModal from './components/scanner/StudentResultModal';
import DashboardView from './components/dashboard/DashboardView';
import DailySettingsView from './components/settings/DailySettingsView';
import RoleManagementView from './components/settings/RoleManagementView';

export default function App() {
  const [currentStaff, setCurrentStaff] = useState(() => {
    try {
      const saved = localStorage.getItem(SESSION_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });
  const [activeView, setActiveView] = useState('scanner');
  const [toasts, setToasts] = useState([]);
  const [students, setStudents] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [distributionSettings, setDistributionSettings] = useState({ backorderPickupEnabled: true, departments: {}, majors: {} });
  const [isLoadingSheet, setIsLoadingSheet] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSavingAction, setIsSavingAction] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  const isAdmin = currentStaff?.role === 'admin';

  const notify = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => { setToasts((prev) => prev.filter((t) => t.id !== id)); }, 3200);
  }, []);

  const loadDataFromGoogleSheets = useCallback(async (silent = false) => {
    if (!silent) setIsLoadingSheet(true);
    setIsSyncing(true);
    try {
      const data = await GoogleSheetsService.fetchAllData();
      setStudents(data.students || []);
      setAdmins(data.admins || []);
      if (data.schedule) setDistributionSettings(data.schedule);
    } catch (err) {
      if (!silent) notify(err.message, "error");
    } finally {
      setIsLoadingSheet(false);
      setIsSyncing(false);
    }
  }, [notify]);

  useEffect(() => {
    loadDataFromGoogleSheets(false);
    const timer = setInterval(() => loadDataFromGoogleSheets(true), 15000);
    return () => clearInterval(timer);
  }, [loadDataFromGoogleSheets]);

  const handleAuthenticated = (staff) => {
    setCurrentStaff(staff);
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(staff));
    setActiveView('scanner');
  };

  const handleLogout = () => {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    setCurrentStaff(null);
    setSelectedStudentId(null);
    notify("ออกจากระบบเรียบร้อยแล้ว", "info");
  };

  const handleScanCode = (rawCode) => {
    const cleaned = String(rawCode).trim();
    const found = students.find((s) => s.studentId.toLowerCase() === cleaned.toLowerCase());
    if (!found) {
      SoundFX.playErrorBuzz();
      notify("❌ ไม่พบรหัสนักศึกษา \"" + cleaned + "\" ในชีต Size", "error");
      return;
    }
    setSelectedStudentId(found.studentId);
  };

  const handleConfirmPickup = async (studentId, signature, isOverridden) => {
    if (!currentStaff) return;
    setIsSavingAction(true);
    try {
      const res = await GoogleSheetsService.confirmPickup({
        studentId,
        signature,
        staffName: currentStaff.name,
        isOverridden
      });
      setStudents((prev) => prev.map((s) => s.studentId === studentId ? {
        ...s,
        status: "picked",
        signature: res.signaturePath || "",
        staffName: currentStaff.name,
        updatedAt: res.timestamp || "เมื่อสักครู่"
      } : s));
      SoundFX.playSuccessBeep();
      notify("✅ บันทึกรับเสื้อและอัปโหลดลายเซ็นลง Google Drive สำเร็จ!", "success");
      setSelectedStudentId(null);
    } catch (err) {
      SoundFX.playErrorBuzz();
      notify(err.message, "error");
    } finally {
      setIsSavingAction(false);
    }
  };

  const handleRegisterBackorder = async (studentId, backorderSize, backorderNote) => {
    if (!currentStaff) return;
    setIsSavingAction(true);
    try {
      const res = await GoogleSheetsService.registerBackorder({
        studentId,
        backorderSize,
        backorderNote,
        staffName: currentStaff.name
      });
      setStudents((prev) => prev.map((s) => s.studentId === studentId ? {
        ...s,
        status: "backorder",
        backorderSize,
        backorderNote,
        staffName: currentStaff.name,
        updatedAt: res.timestamp || "เมื่อสักครู่"
      } : s));
      SoundFX.playSuccessBeep();
      notify("📋 บันทึกข้อมูลเก็บตกลงชีต Size เรียบร้อยแล้ว", "warning");
      setSelectedStudentId(null);
    } catch (err) {
      SoundFX.playErrorBuzz();
      notify(err.message, "error");
    } finally {
      setIsSavingAction(false);
    }
  };

  const handleToggleDepartment = async (dept) => {
    if (!isAdmin) return;
    const nextEnabled = !(distributionSettings.departments[dept] !== false);
    setDistributionSettings((prev) => ({
      ...prev,
      departments: { ...prev.departments, [dept]: nextEnabled }
    }));
    try {
      await GoogleSheetsService.updateSchedule({ department: dept, isEnabled: nextEnabled });
      notify((nextEnabled ? "เปิด" : "ปิด") + "การจ่ายเสื้อ " + dept + " ในชีต OPEN แล้ว", nextEnabled ? "success" : "warning");
    } catch (err) {
      notify(err.message, "error");
    }
  };

  const handleToggleBackorderPickup = async () => {
    if (!isAdmin) return;
    const nextEnabled = !(distributionSettings.backorderPickupEnabled !== false);
    setDistributionSettings((prev) => ({ ...prev, backorderPickupEnabled: nextEnabled }));
    try {
      await GoogleSheetsService.updateSchedule({ department: "BACKORDER", isEnabled: nextEnabled });
      notify((nextEnabled ? "เปิด" : "ปิด") + "รอบเก็บตก (BACKORDER) ในชีต OPEN แล้ว", nextEnabled ? "success" : "warning");
    } catch (err) {
      notify(err.message, "error");
    }
  };

  const handleSaveAdminRole = async (payload) => {
    await GoogleSheetsService.updateAdminRole(payload);
    notify("อัปเดตสิทธิ์ในชีต Admin เรียบร้อยแล้ว", "success");
    await loadDataFromGoogleSheets(true);
  };

  const selectedStudent = students.find((s) => s.studentId === selectedStudentId) || null;
  const pickedCount = students.filter((s) => s.status === 'picked').length;
  const closedGroupCount =
    Object.values(distributionSettings.departments || {}).filter((v) => v === false).length +
    (distributionSettings.backorderPickupEnabled === false ? 1 : 0);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 antialiased">
      <ToastBanner toasts={toasts} />
      {!currentStaff ? (
        <AuthGate admins={admins} isLoadingSheet={isLoadingSheet} onReloadSheet={() => loadDataFromGoogleSheets(false)} onAuthenticated={handleAuthenticated} onNotify={notify} />
      ) : (
        <div className="flex flex-col min-h-screen">
          <StaffHeader
            staff={currentStaff}
            activeView={activeView}
            onSwitchView={setActiveView}
            onLogout={handleLogout}
            onRefreshSheet={() => loadDataFromGoogleSheets(false)}
            isSyncing={isSyncing}
            pickedCount={pickedCount}
            totalCount={students.length}
            closedGroupCount={closedGroupCount}
          />
          {activeView === 'scanner' && (
            <ScannerView students={students} onScanCode={handleScanCode} onSelectStudent={setSelectedStudentId} onNotify={notify} />
          )}
          {activeView === 'dashboard' && (
            <DashboardView students={students} onSelectStudent={setSelectedStudentId} onNotify={notify} />
          )}
          {isAdmin && activeView === 'settings' && (
            <DailySettingsView students={students} distributionSettings={distributionSettings} onToggleDepartment={handleToggleDepartment} onToggleBackorderPickup={handleToggleBackorderPickup} />
          )}
          {isAdmin && activeView === 'roles' && (
            <RoleManagementView admins={admins} currentStaff={currentStaff} onSaveAdminRole={handleSaveAdminRole} onNotify={notify} />
          )}
          <StudentResultModal
            student={selectedStudent}
            isAdmin={isAdmin}
            isSaving={isSavingAction}
            distributionSettings={distributionSettings}
            onClose={() => setSelectedStudentId(null)}
            onConfirmPickup={handleConfirmPickup}
            onRegisterBackorder={handleRegisterBackorder}
            onConfirmBackorderDispense={handleConfirmPickup}
            onNotify={notify}
          />
        </div>
      )}
    </div>
  );
}