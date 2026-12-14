import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { STORAGE_KEYS, DEFAULT_INITIAL_STOCK, DEFAULT_STUDENTS } from './constants/mockData';
import { AuthService } from './services/authService';
import { SoundFX } from './services/soundFX';
import { getCurrentThaiTime, checkGroupAllowedToday } from './utils/helpers';
import ToastBanner from './components/common/ToastBanner';
import StaffHeader from './components/common/StaffHeader';
import AuthGate from './components/auth/AuthGate';
import ScannerView from './components/scanner/ScannerView';
import StudentResultModal from './components/scanner/StudentResultModal';
import DashboardView from './components/dashboard/DashboardView';
import DailySettingsView from './components/settings/DailySettingsView';

export default function App() {
  const [currentStaff, setCurrentStaff] = useState(() => AuthService.getCurrentStaff());
  const [activeView, setActiveView] = useState('scanner');
  const [toasts, setToasts] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  const [students, setStudents] = useState(() => {
    try { const saved = localStorage.getItem(STORAGE_KEYS.STUDENTS); return saved ? JSON.parse(saved) : DEFAULT_STUDENTS; } catch { return DEFAULT_STUDENTS; }
  });
  const [initialStock, setInitialStock] = useState(() => {
    try { const saved = localStorage.getItem(STORAGE_KEYS.INITIAL_STOCK); return saved ? JSON.parse(saved) : DEFAULT_INITIAL_STOCK; } catch { return DEFAULT_INITIAL_STOCK; }
  });
  const [distributionSettings, setDistributionSettings] = useState(() => {
    let parsed = { departments: {}, majors: {} };
    try { const saved = localStorage.getItem(STORAGE_KEYS.DISTRIBUTION_SETTINGS); if (saved) parsed = JSON.parse(saved) || parsed; } catch {}
    const depts = {}; [...new Set(DEFAULT_STUDENTS.map((s) => s.department))].forEach((d) => { depts[d] = typeof parsed.departments?.[d] === 'boolean' ? parsed.departments[d] : true; });
    const majors = {}; [...new Set(DEFAULT_STUDENTS.map((s) => s.major))].forEach((m) => { majors[m] = typeof parsed.majors?.[m] === 'boolean' ? parsed.majors[m] : true; });
    return { departments: depts, majors };
  });

  useEffect(() => { localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students)); }, [students]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.INITIAL_STOCK, JSON.stringify(initialStock)); }, [initialStock]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.DISTRIBUTION_SETTINGS, JSON.stringify(distributionSettings)); }, [distributionSettings]);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
  }, []);

  const handleOpenStudentByCode = useCallback((rawCode) => {
    const cleaned = String(rawCode).trim().toLowerCase();
    const target = students.find((s) => s.studentId.toLowerCase() === cleaned);
    if (!target) { SoundFX.playErrorBuzz(); addToast(`❌ ไม่พบข้อมูลรหัสนักศึกษา "${rawCode}" ในระบบ`, 'error'); return; }
    const groupAllowed = checkGroupAllowedToday(target, distributionSettings).allowed;
    if (target.status === 'picked' || !groupAllowed) SoundFX.playErrorBuzz(); else SoundFX.playSuccessBeep();
    setSelectedStudentId(target.studentId);
  }, [students, distributionSettings, addToast]);

  const handleConfirmPickup = (studentId) => {
    if (!currentStaff) return;
    setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: 'picked', updatedAt: getCurrentThaiTime(), staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
    const st = students.find((s) => s.studentId === studentId);
    SoundFX.playSuccessBeep();
    addToast(`✅ ยืนยันจ่ายเสื้อไซส์ ${st?.originalSize} ให้ ${st?.fullName} เรียบร้อย`, 'success');
    setSelectedStudentId(null);
  };

  const handleRegisterBackorder = (studentId, requestedSize, note) => {
    if (!currentStaff) return;
    setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: 'backorder', backorderSize: requestedSize, backorderNote: note, updatedAt: getCurrentThaiTime(), staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
    const st = students.find((s) => s.studentId === studentId);
    SoundFX.playSuccessBeep();
    addToast(`📋 ลงทะเบียนเก็บตก (ขอไซส์ ${requestedSize}) สำหรับ ${st?.fullName} เรียบร้อย`, 'warning');
    setSelectedStudentId(null);
  };

  const handleConfirmBackorderDispense = (studentId) => {
    if (!currentStaff) return;
    const st = students.find((s) => s.studentId === studentId);
    const dispensedSize = st?.backorderSize || st?.originalSize;
    setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: 'picked', updatedAt: getCurrentThaiTime(), staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
    SoundFX.playSuccessBeep();
    addToast(`✅ จ่ายเสื้อรอบเก็บตก (ไซส์ ${dispensedSize}) ให้ ${st?.fullName} เรียบร้อย`, 'success');
    setSelectedStudentId(null);
  };

  const handleToggleGroup = (type, name) => {
    if (type === 'department') {
      const nextVal = !(distributionSettings.departments[name] !== false);
      setDistributionSettings((prev) => ({ ...prev, departments: { ...prev.departments, [name]: nextVal } }));
      addToast(`${nextVal ? 'เปิด' : 'ปิด'}การจ่ายเสื้อภาควิชา "${name}" แล้ว`, nextVal ? 'success' : 'warning');
    } else {
      const nextVal = !(distributionSettings.majors[name] !== false);
      setDistributionSettings((prev) => ({ ...prev, majors: { ...prev.majors, [name]: nextVal } }));
      addToast(`${nextVal ? 'เปิด' : 'ปิด'}การจ่ายเสื้อสาขาวิชา "${name}" แล้ว`, nextVal ? 'success' : 'warning');
    }
  };

  const handleToggleAllGroups = (type, targetState) => {
    if (type === 'department') {
      const updated = {}; Object.keys(distributionSettings.departments).forEach((k) => (updated[k] = targetState));
      setDistributionSettings((prev) => ({ ...prev, departments: updated }));
      addToast(`${targetState ? 'เปิด' : 'ปิด'}การจ่ายเสื้อทุกภาควิชาเรียบร้อย`, targetState ? 'success' : 'warning');
    } else {
      const updated = {}; Object.keys(distributionSettings.majors).forEach((k) => (updated[k] = targetState));
      setDistributionSettings((prev) => ({ ...prev, majors: updated }));
      addToast(`${targetState ? 'เปิด' : 'ปิด'}การจ่ายเสื้อทุกสาขาวิชาเรียบร้อย`, targetState ? 'success' : 'warning');
    }
  };

  const handleResetDemoData = () => {
    setStudents(DEFAULT_STUDENTS);
    setInitialStock(DEFAULT_INITIAL_STOCK);
    const depts = {}; [...new Set(DEFAULT_STUDENTS.map((s) => s.department))].forEach((d) => (depts[d] = true));
    const majors = {}; [...new Set(DEFAULT_STUDENTS.map((s) => s.major))].forEach((m) => (majors[m] = true));
    setDistributionSettings({ departments: depts, majors });
    SoundFX.playSuccessBeep();
    addToast('รีเซ็ตข้อมูลทดสอบและการตั้งค่ากลุ่มแจกกลับเป็นค่าเริ่มต้นเรียบร้อยแล้ว', 'info');
  };

  const handleLogout = () => { AuthService.logout(); setCurrentStaff(null); addToast('ออกจากระบบเรียบร้อยแล้ว', 'info'); };
  const selectedStudent = useMemo(() => students.find((s) => s.studentId === selectedStudentId) || null, [students, selectedStudentId]);
  const pickedCount = useMemo(() => students.filter((s) => s.status === 'picked').length, [students]);
  const closedGroupCount = useMemo(() => Object.values(distributionSettings.departments).filter((v) => v === false).length + Object.values(distributionSettings.majors).filter((v) => v === false).length, [distributionSettings]);

  return (
    <div className="bg-slate-100 text-slate-800 antialiased min-h-screen flex flex-col selection:bg-blue-600 selection:text-white">
      <ToastBanner toasts={toasts} />
      {!currentStaff ? (
        <AuthGate onAuthenticated={setCurrentStaff} onNotify={addToast} />
      ) : (
        <div className="flex flex-col min-h-screen">
          <StaffHeader staff={currentStaff} activeView={activeView} onSwitchView={setActiveView} onLogout={handleLogout} pickedCount={pickedCount} totalCount={students.length} closedGroupCount={closedGroupCount} />
          {activeView === 'scanner' && <ScannerView students={students} onScanCode={handleOpenStudentByCode} onSelectStudent={handleOpenStudentByCode} onNotify={addToast} />}
          {activeView === 'dashboard' && <DashboardView students={students} initialStock={initialStock} distributionSettings={distributionSettings} onSelectStudent={handleOpenStudentByCode} onResetDemo={handleResetDemoData} onNotify={addToast} />}
          {activeView === 'settings' && <DailySettingsView students={students} distributionSettings={distributionSettings} onToggleGroup={handleToggleGroup} onToggleAllGroups={handleToggleAllGroups} />}
          <StudentResultModal student={selectedStudent} distributionSettings={distributionSettings} onClose={() => setSelectedStudentId(null)} onConfirmPickup={handleConfirmPickup} onRegisterBackorder={handleRegisterBackorder} onConfirmBackorderDispense={handleConfirmBackorderDispense} onNotify={addToast} />
        </div>
      )}
    </div>
  );
}
