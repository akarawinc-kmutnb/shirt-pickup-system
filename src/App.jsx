import React, { useState, useEffect, useCallback } from 'react';
import { STORAGE_KEYS, DEFAULT_INITIAL_STOCK, DEFAULT_STUDENTS } from './constants/mockData';
import { AuthService } from './services/authService';
import { SoundFX } from './services/soundFX';
import { getCurrentThaiTime } from './utils/helpers';
import ToastBanner from './components/common/ToastBanner';
import StaffHeader from './components/common/StaffHeader';
import AuthGate from './components/auth/AuthGate';
import ScannerView from './components/scanner/ScannerView';
import StudentResultModal from './components/scanner/StudentResultModal';
import DashboardView from './components/dashboard/DashboardView';
import DailySettingsView from './components/settings/DailySettingsView';
import RoleManagementView from './components/settings/RoleManagementView';

export default function App() {
  const [currentStaff, setCurrentStaff] = useState(() => AuthService.getCurrentStaff());
  const [activeView, setActiveView] = useState('scanner');
  const [toasts, setToasts] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [showResetModal, setShowResetModal] = useState(false);

  const isAdmin = currentStaff?.role === 'admin';

  useEffect(() => {
    if (!isAdmin && (activeView === 'settings' || activeView === 'roles')) {
      setActiveView('scanner');
    }
  }, [isAdmin, activeView]);

  const [students, setStudents] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.STUDENTS);
      return saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(DEFAULT_STUDENTS));
    } catch {
      return JSON.parse(JSON.stringify(DEFAULT_STUDENTS));
    }
  });

  const [initialStock, setInitialStock] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.INITIAL_STOCK);
      return saved ? JSON.parse(saved) : { ...DEFAULT_INITIAL_STOCK };
    } catch {
      return { ...DEFAULT_INITIAL_STOCK };
    }
  });

  const [distributionSettings, setDistributionSettings] = useState(() => {
    const depts = [...new Set(DEFAULT_STUDENTS.map((s) => s.department))];
    const majors = [...new Set(DEFAULT_STUDENTS.map((s) => s.major))];
    let parsed = { backorderPickupEnabled: true, departments: {}, majors: {} };
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DISTRIBUTION_SETTINGS);
      if (saved) parsed = JSON.parse(saved) || parsed;
    } catch {}
    const nextDepts = {};
    depts.forEach((d) => { nextDepts[d] = typeof parsed.departments?.[d] === 'boolean' ? parsed.departments[d] : true; });
    const nextMajors = {};
    majors.forEach((m) => { nextMajors[m] = typeof parsed.majors?.[m] === 'boolean' ? parsed.majors[m] : true; });
    return {
      backorderPickupEnabled: typeof parsed.backorderPickupEnabled === 'boolean' ? parsed.backorderPickupEnabled : true,
      departments: nextDepts,
      majors: nextMajors
    };
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.INITIAL_STOCK, JSON.stringify(initialStock));
  }, [initialStock]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DISTRIBUTION_SETTINGS, JSON.stringify(distributionSettings));
  }, [distributionSettings]);

  const notify = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const handleSwitchView = (viewName) => {
    if (!isAdmin && (viewName === 'settings' || viewName === 'roles')) {
      SoundFX.playErrorBuzz();
      notify('ขออภัย เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถเข้าถึงเมนูนี้ได้', 'error');
      return;
    }
    setActiveView(viewName);
  };

  const handleScanCode = (rawCode) => {
    const cleaned = String(rawCode).trim();
    const found = students.find((s) => s.studentId.toLowerCase() === cleaned.toLowerCase());
    if (!found) {
      SoundFX.playErrorBuzz();
      notify('❌ ไม่พบข้อมูลรหัสนักศึกษา "' + cleaned + '" ในระบบ', 'error');
      return;
    }
    setSelectedStudentId(found.studentId);
  };

  const handleConfirmPickup = (studentId, signature = '') => {
    if (!currentStaff) return;
    const target = students.find((s) => s.studentId === studentId);
    if (!target || target.originalSize === 'ยังไม่ระบุ') return;

    setStudents((prev) =>
      prev.map((s) =>
        s.studentId === studentId
          ? { ...s, status: 'picked', signature, updatedAt: getCurrentThaiTime(), staffName: currentStaff.name, staffEmail: currentStaff.email }
          : s
      )
    );
    SoundFX.playSuccessBeep();
    notify('✅ ยืนยันจ่ายเสื้อไซส์ ' + target.originalSize + ' ให้ ' + target.fullName + ' เรียบร้อย', 'success');
    setSelectedStudentId(null);
  };

  const handleRegisterBackorder = (studentId, requestedSize, note) => {
    if (!currentStaff) return;
    const target = students.find((s) => s.studentId === studentId);
    setStudents((prev) =>
      prev.map((s) =>
        s.studentId === studentId
          ? { ...s, status: 'backorder', backorderSize: requestedSize, backorderNote: note, updatedAt: getCurrentThaiTime(), staffName: currentStaff.name, staffEmail: currentStaff.email }
          : s
      )
    );
    SoundFX.playSuccessBeep();
    notify('📋 ลงทะเบียนเก็บตก (ขอไซส์ ' + requestedSize + ') สำหรับ ' + target?.fullName + ' เรียบร้อย', 'warning');
    setSelectedStudentId(null);
  };

  const handleConfirmBackorderDispense = (studentId, signature = '') => {
    if (!currentStaff) return;
    const target = students.find((s) => s.studentId === studentId);
    const size = target?.backorderSize || target?.originalSize;
    setStudents((prev) =>
      prev.map((s) =>
        s.studentId === studentId
          ? { ...s, status: 'picked', signature, updatedAt: getCurrentThaiTime(), staffName: currentStaff.name, staffEmail: currentStaff.email }
          : s
      )
    );
    SoundFX.playSuccessBeep();
    notify('✅ จ่ายเสื้อรอบเก็บตก (ไซส์ ' + size + ') ให้ ' + target?.fullName + ' เรียบร้อย', 'success');
    setSelectedStudentId(null);
  };

  const handleToggleBackorderPickup = () => {
    if (!isAdmin) return;
    setDistributionSettings((prev) => {
      const nextVal = !(prev.backorderPickupEnabled !== false);
      notify(
        nextVal
          ? 'เปิดให้รับเสื้อ "รอบเก็บตก" เรียบร้อยแล้ว'
          : 'ปิดการรับเสื้อ "รอบเก็บตก" ชั่วคราว (ยังสามารถลงทะเบียนเก็บตกเพิ่มได้)',
        nextVal ? 'success' : 'warning'
      );
      return { ...prev, backorderPickupEnabled: nextVal };
    });
  };

  const handleToggleGroup = (type, name) => {
    if (!isAdmin) return;
    setDistributionSettings((prev) => {
      const key = type === 'department' ? 'departments' : 'majors';
      const nextVal = !(prev[key][name] !== false);
      notify((nextVal ? 'เปิด' : 'ปิด') + 'การจ่ายเสื้อ' + (type === 'department' ? 'ภาควิชา' : 'สาขาวิชา') + ' "' + name + '" แล้ว', nextVal ? 'success' : 'warning');
      return { ...prev, [key]: { ...prev[key], [name]: nextVal } };
    });
  };

  const handleToggleAllGroups = (type, targetState) => {
    if (!isAdmin) return;
    setDistributionSettings((prev) => {
      const key = type === 'department' ? 'departments' : 'majors';
      const updated = {};
      Object.keys(prev[key]).forEach((k) => { updated[k] = targetState; });
      notify((targetState ? 'เปิด' : 'ปิด') + 'การจ่ายเสื้อทุก' + (type === 'department' ? 'ภาควิชา' : 'สาขาวิชา') + 'เรียบร้อย', targetState ? 'success' : 'warning');
      return { ...prev, [key]: updated };
    });
  };

  const executeResetDemoData = () => {
    if (!isAdmin) return;
    setStudents(JSON.parse(JSON.stringify(DEFAULT_STUDENTS)));
    setInitialStock({ ...DEFAULT_INITIAL_STOCK });
    const depts = [...new Set(DEFAULT_STUDENTS.map((s) => s.department))];
    const majors = [...new Set(DEFAULT_STUDENTS.map((s) => s.major))];
    const resetDepts = {};
    depts.forEach((d) => { resetDepts[d] = true; });
    const resetMajors = {};
    majors.forEach((m) => { resetMajors[m] = true; });
    setDistributionSettings({ backorderPickupEnabled: true, departments: resetDepts, majors: resetMajors });
    setShowResetModal(false);
    SoundFX.playSuccessBeep();
    notify('รีเซ็ตข้อมูลทดสอบกลับเป็นค่าเริ่มต้นเรียบร้อยแล้ว', 'info');
  };

  const handleLogout = () => {
    AuthService.logout();
    setCurrentStaff(null);
    setSelectedStudentId(null);
    setActiveView('scanner');
    notify('ออกจากระบบเรียบร้อยแล้ว', 'info');
  };

  const selectedStudent = students.find((s) => s.studentId === selectedStudentId) || null;
  const pickedCount = students.filter((s) => s.status === 'picked').length;
  const closedGroupCount =
    Object.values(distributionSettings.departments).filter((v) => v === false).length +
    Object.values(distributionSettings.majors).filter((v) => v === false).length +
    (distributionSettings.backorderPickupEnabled === false ? 1 : 0);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 antialiased">
      <ToastBanner toasts={toasts} />
      {!currentStaff ? (
        <AuthGate onAuthenticated={(staff) => { setCurrentStaff(staff); setActiveView('scanner'); }} onNotify={notify} />
      ) : (
        <div className="flex flex-col min-h-screen">
          <StaffHeader
            staff={currentStaff}
            activeView={activeView}
            onSwitchView={handleSwitchView}
            onLogout={handleLogout}
            pickedCount={pickedCount}
            totalCount={students.length}
            closedGroupCount={closedGroupCount}
          />
          {activeView === 'scanner' && (
            <ScannerView students={students} onScanCode={handleScanCode} onSelectStudent={(id) => setSelectedStudentId(id)} onNotify={notify} />
          )}
          {activeView === 'dashboard' && (
            <DashboardView students={students} initialStock={initialStock} distributionSettings={distributionSettings} isAdmin={isAdmin} onSelectStudent={(id) => setSelectedStudentId(id)} onRequestReset={() => setShowResetModal(true)} onNotify={notify} />
          )}
          {isAdmin && activeView === 'settings' && (
            <DailySettingsView
              students={students}
              distributionSettings={distributionSettings}
              onToggleGroup={handleToggleGroup}
              onToggleAll={handleToggleAllGroups}
              onToggleBackorderPickup={handleToggleBackorderPickup}
            />
          )}
          {isAdmin && activeView === 'roles' && (
            <RoleManagementView currentStaff={currentStaff} onCurrentStaffUpdated={(updated) => setCurrentStaff(updated)} onNotify={notify} />
          )}
          <StudentResultModal
            student={selectedStudent}
            isAdmin={isAdmin}
            distributionSettings={distributionSettings}
            onClose={() => setSelectedStudentId(null)}
            onConfirmPickup={handleConfirmPickup}
            onRegisterBackorder={handleRegisterBackorder}
            onConfirmBackorderDispense={handleConfirmBackorderDispense}
            onNotify={notify}
          />
          {isAdmin && showResetModal && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/75 p-4">
              <div className="bg-white w-full max-w-sm rounded-2xl p-5 shadow-xl space-y-4">
                <h4 className="font-bold text-slate-900 text-sm">ยืนยันการรีเซ็ตข้อมูลทดสอบ?</h4>
                <p className="text-xs text-slate-500">ประวัติการสแกนและสต็อกทั้งหมดจะถูกรีเซ็ตกลับเป็นค่าเริ่มต้น (นักศึกษา 20 คน)</p>
                <div className="flex gap-2 pt-1">
                  <button type="button" onClick={() => setShowResetModal(false)} className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs">ยกเลิก</button>
                  <button type="button" onClick={executeResetDemoData} className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs">ยืนยันรีเซ็ต</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}