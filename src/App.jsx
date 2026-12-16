import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { STORAGE_KEYS, DEFAULT_INITIAL_STOCK, DEFAULT_STAFF_USERS, DEFAULT_STUDENTS } from './constants/mockData';
import { AuthService } from './services/authService';
import { GoogleSheetsService } from './services/googleSheetsService';
import { SoundFX } from './services/soundFX';
import { getCurrentThaiTime } from './utils/helpers';
import ToastBanner from './components/common/ToastBanner';
import ConfirmModal from './components/common/ConfirmModal';
import StaffHeader from './components/common/StaffHeader';
import AuthGate from './components/auth/AuthGate';
import ScannerView from './components/scanner/ScannerView';
import StudentResultModal from './components/scanner/StudentResultModal';
import DashboardView from './components/dashboard/DashboardView';
import DepartmentSummaryView from './components/dashboard/DepartmentSummaryView';
import DailySettingsView from './components/settings/DailySettingsView';
import BackorderApprovalView from './components/admin/BackorderApprovalView';
import StaffManagementView from './components/admin/StaffManagementView';

export default function App() {
  const [currentStaff, setCurrentStaff] = useState(() => { AuthService.init(); return AuthService.getCurrentStaff(); });
  const [activeView, setActiveView] = useState('scanner');
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [confirmModal, setConfirmModal] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [fontScale, setFontScale] = useState(() => localStorage.getItem(STORAGE_KEYS.FONT_SCALE) || 'md');

  const [students, setStudents] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.STUDENTS)) || DEFAULT_STUDENTS; } catch { return DEFAULT_STUDENTS; } });
  const [staffUsers, setStaffUsers] = useState(() => AuthService.getUsers() || DEFAULT_STAFF_USERS);
  const [initialStock, setInitialStock] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.INITIAL_STOCK)) || DEFAULT_INITIAL_STOCK; } catch { return DEFAULT_INITIAL_STOCK; } });
  const [distributionSettings, setDistributionSettings] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.DISTRIBUTION_SETTINGS)) || { backorderPickupEnabled: true, departments: {}, majors: {} }; } catch { return { backorderPickupEnabled: true, departments: {}, majors: {} }; } });

  useEffect(() => {
    const pxMap = { sm: '14.4px', md: '16px', lg: '18.4px' };
    document.documentElement.style.fontSize = pxMap[fontScale] || '16px';
    localStorage.setItem(STORAGE_KEYS.FONT_SCALE, fontScale);
  }, [fontScale]);

  const openConfirm = useCallback((cfg) => setConfirmModal(cfg), []);

  const notify = useCallback((message, type = 'info', modalTitle = '') => {
    if (type === 'error' && modalTitle) {
      setConfirmModal({ title: modalTitle, message, variant: 'danger', alertOnly: true, confirmText: 'รับทราบ / ปิดหน้าต่างนี้' });
      return;
    }
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  const syncFromGoogleSheets = useCallback(async (silent = false) => {
    if (!GoogleSheetsService.isConfigured()) return;
    setIsSyncing(true);
    setLoadingMessage('กำลังซิงก์ข้อมูลล่าสุดจาก Google Sheets...');
    try {
      const data = await GoogleSheetsService.fetchAllData();
      if (Array.isArray(data.students)) { setStudents(data.students); localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(data.students)); }
      const users = data.staffUsers || data.admins || [];
      if (users.length > 0) { const activeUsers = AuthService.syncUsersFromSheets(users); setStaffUsers(activeUsers); }
      if (data.schedule) { setDistributionSettings(data.schedule); localStorage.setItem(STORAGE_KEYS.DISTRIBUTION_SETTINGS, JSON.stringify(data.schedule)); }
      if (data.initialStock) { setInitialStock(data.initialStock); localStorage.setItem(STORAGE_KEYS.INITIAL_STOCK, JSON.stringify(data.initialStock)); }
    } catch (err) {
      if (!silent) notify(err.message, 'error', 'ซิงก์ข้อมูลไม่สำเร็จ');
      return;
    } finally {
      setIsSyncing(false);
      setLoadingMessage('');
    }
    if (!silent) notify('ซิงก์ข้อมูลล่าสุดจาก Google Sheets เรียบร้อย', 'success');
  }, [notify]);

  useEffect(() => {
    if (currentStaff) syncFromGoogleSheets(true);
  }, [currentStaff, syncFromGoogleSheets]);

  const handleScanCode = (code) => {
    const cleanedCode = String(code).replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/\s+/g, '').trim().toLowerCase();
    const found = students.find((s) => {
      const studentId = String(s.studentId).replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/\s+/g, '').trim().toLowerCase();
      return studentId === cleanedCode || cleanedCode.endsWith(studentId) || studentId.endsWith(cleanedCode);
    });
    if (!found) {
      SoundFX.playErrorBuzz();
      notify(`ไม่พบรหัสนักศึกษา "${code}" ในระบบ`, "error", "ไม่พบข้อมูลนักศึกษา");
      return;
    }
    SoundFX.playSuccessBeep();
    setSelectedStudentId(found.studentId);
  };

  const handleConfirmPickup = (studentId, isOverride, signatureDataUrl, dispensedSize = null) => {
    const target = students.find((s) => s.studentId === studentId);
    const finalSize = dispensedSize || (target?.status === 'backorder' ? target?.backorderSize : target?.originalSize) || '-';
    openConfirm({
      title: 'ยืนยันการจ่ายเสื้อนักศึกษา',
      subtitle: `รหัสนักศึกษา ${studentId}`,
      message: `นักศึกษา: ${target?.fullName || studentId}\nไซส์เสื้อที่จ่ายจริง: ${finalSize}${isOverride ? "\n(ปลดล็อกจ่ายกรณีพิเศษ)" : ""}\n\nยืนยันการบันทึกข้อมูลและลายเซ็นใช่หรือไม่?`,
      variant: 'success',
      confirmText: 'ยืนยันรับเสื้อ',
      onConfirm: async () => {
        const nowText = getCurrentThaiTime();
        const prevStudents = students;
        setStudents((prev) => prev.map((s) => s.studentId === studentId ? {
          ...s,
          status: 'picked',
          backorderSize: dispensedSize || s.backorderSize,
          signatureUrl: signatureDataUrl,
          isOverride,
          updatedAt: nowText,
          staffName: currentStaff.name,
          staffEmail: currentStaff.email
        } : s));
        setSelectedStudentId(null);
        if (GoogleSheetsService.isConfigured()) {
          setLoadingMessage('กำลังบันทึกลายเซ็นและข้อมูลการรับเสื้อลง Google Sheets...');
          try {
            const res = await GoogleSheetsService.postAction({ action: 'confirmPickup', studentId, dispensedSize, signatureUrl: signatureDataUrl, isOverride, staffName: currentStaff.name, staffEmail: currentStaff.email });
            if (res.signatureUrl) setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, signatureUrl: res.signatureUrl } : s));
          } catch (err) {
            setStudents(prevStudents);
            SoundFX.playErrorBuzz();
            notify(`บันทึกไม่สำเร็จ (ข้อมูลถูกคืนค่า): ${err.message}`, "error", "บันทึกข้อมูลไม่สำเร็จ");
            return;
          } finally {
            setLoadingMessage('');
          }
        }
        SoundFX.playSuccessBeep();
        notify(`บันทึกการรับเสื้อรหัส ${studentId} เรียบร้อย`, "success");
      }
    });
  };

  const handleRegisterBackorder = (studentId, backorderSize, backorderNote) => {
    const target = students.find((s) => s.studentId === studentId);
    openConfirm({
      title: 'ยืนยันส่งคำขอรับเสื้อรอบเก็บตก',
      subtitle: `รหัสนักศึกษา ${studentId}`,
      message: `นักศึกษา: ${target?.fullName || studentId}\nขอรับเสื้อไซส์: ${backorderSize}${backorderNote ? "\nหมายเหตุ: " + backorderNote : ""}\n\nส่งคำขอให้ Admin อนุมัติใช่หรือไม่?`,
      variant: 'warning',
      confirmText: 'ส่งคำขอเก็บตก',
      onConfirm: async () => {
        const nowText = getCurrentThaiTime();
        const prevStudents = students;
        setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: 'backorder_pending', backorderSize, backorderNote, updatedAt: nowText, staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
        setSelectedStudentId(null);
        if (GoogleSheetsService.isConfigured()) {
          setLoadingMessage('กำลังส่งคำขอเก็บตกลง Google Sheets...');
          try {
            await GoogleSheetsService.postAction({ action: 'registerBackorder', studentId, backorderSize, backorderNote, staffName: currentStaff.name, staffEmail: currentStaff.email });
          } catch (err) {
            setStudents(prevStudents);
            SoundFX.playErrorBuzz();
            notify(`ลงทะเบียนเก็บตกไม่สำเร็จ: ${err.message}`, "error", "ส่งคำขอไม่สำเร็จ");
            return;
          } finally {
            setLoadingMessage('');
          }
        }
        SoundFX.playSuccessBeep();
        notify(`ส่งคำขอเก็บตกรหัส ${studentId} (รออนุมัติ) เรียบร้อย`, "warning");
      }
    });
  };

  const handleApproveBackorder = (studentId) => {
    const target = students.find((s) => s.studentId === studentId);
    openConfirm({
      title: 'ยืนยันอนุมัติคำขอเก็บตก (Admin)',
      subtitle: `รหัสนักศึกษา ${studentId}`,
      message: `อนุมัติคำขอรับเสื้อรอบเก็บตกของ\n${target?.fullName || studentId} (ไซส์ ${target?.backorderSize || "-"})\n\nเมื่ออนุมัติแล้ว เจ้าหน้าที่จะสามารถสแกนจ่ายเสื้อได้ทันที`,
      variant: 'purple',
      confirmText: 'อนุมัติทันที',
      onConfirm: async () => {
        const nowText = getCurrentThaiTime();
        const prevStudents = students;
        setStudents((prev) => prev.map((s) => s.studentId === studentId ? { ...s, status: 'backorder', updatedAt: nowText, staffName: currentStaff.name, staffEmail: currentStaff.email } : s));
        if (GoogleSheetsService.isConfigured()) {
          setLoadingMessage('กำลังบันทึกการอนุมัติลง Google Sheets...');
          try {
            await GoogleSheetsService.postAction({ action: 'approveBackorder', studentId, staffName: currentStaff.name, staffEmail: currentStaff.email });
          } catch (err) {
            setStudents(prevStudents);
            SoundFX.playErrorBuzz();
            notify(`อนุมัติไม่สำเร็จ: ${err.message}`, "error", "อนุมัติไม่สำเร็จ");
            return;
          } finally {
            setLoadingMessage('');
          }
        }
        SoundFX.playSuccessBeep();
        notify(`อนุมัติคำขอเก็บตกรหัส ${studentId} เรียบร้อย`, "success");
      }
    });
  };

  const handleSaveInitialStock = (nextStock) => {
    if (currentStaff?.role !== 'admin') { notify('เฉพาะ Admin เท่านั้นที่แก้ไขจำนวนสต็อกสำรองได้', 'error'); return; }
    openConfirm({
      title: 'ยืนยันบันทึกจำนวนสต็อกสำรอง',
      subtitle: 'ซิงก์ข้อมูลลง Google Sheets (settings)',
      message: 'ต้องการบันทึกจำนวนเสื้อสำรองตั้งต้นทั้ง 10 ไซส์ลงฐานข้อมูล Google Sheets ใช่หรือไม่?',
      variant: 'primary',
      confirmText: 'บันทึกสต็อก',
      onConfirm: async () => {
        if (GoogleSheetsService.isConfigured()) {
          setLoadingMessage('กำลังบันทึกสต็อกสำรองลง Google Sheets...');
          try {
            await GoogleSheetsService.postAction({ action: 'saveInitialStock', initialStock: nextStock, staffEmail: currentStaff?.email || '' });
          } catch (err) {
            notify(err.message, 'error', 'บันทึกสต็อกไม่สำเร็จ');
            return;
          } finally {
            setLoadingMessage('');
          }
        }
        setInitialStock(nextStock);
        localStorage.setItem(STORAGE_KEYS.INITIAL_STOCK, JSON.stringify(nextStock));
        notify('บันทึกสต็อกสำรองลง Google Sheets เรียบร้อย', 'success');
      }
    });
  };

  const handleUpdateSettings = async (nextSettings) => {
    if (GoogleSheetsService.isConfigured()) {
      setLoadingMessage('กำลังบันทึกการตั้งค่าลง Google Sheets...');
      try {
        await GoogleSheetsService.postAction({ action: 'saveSchedule', schedule: nextSettings, staffEmail: currentStaff.email });
      } catch (err) {
        notify(err.message, 'error', 'บันทึกการตั้งค่าไม่สำเร็จ');
        return;
      } finally {
        setLoadingMessage('');
      }
    }
    setDistributionSettings(nextSettings);
    localStorage.setItem(STORAGE_KEYS.DISTRIBUTION_SETTINGS, JSON.stringify(nextSettings));
    notify('บันทึกการตั้งค่ากลุ่มแจกเสื้อเรียบร้อย', 'success');
  };

  const handleUpsertUser = (userObj) => {
    openConfirm({
      title: 'ยืนยันบันทึกสิทธิ์เจ้าหน้าที่',
      subtitle: userObj.email,
      message: `ยืนยันการกำหนดสิทธิ์บัญชี ${userObj.name} (${userObj.email})\nเป็นระดับสิทธิ์: ${String(userObj.role || "staff").toUpperCase()} ใช่หรือไม่?`,
      variant: 'primary',
      confirmText: 'ยืนยันบันทึก',
      onConfirm: async () => {
        const existingUser = staffUsers.find((u) => u.email === userObj.email);
        const nextList = existingUser
          ? staffUsers.map((u) => u.email === userObj.email ? { ...u, ...userObj, password: userObj.password || u.password } : u)
          : [...staffUsers, userObj];
        if (GoogleSheetsService.isConfigured()) {
          setLoadingMessage('กำลังบันทึกสิทธิ์เจ้าหน้าที่ลง Google Sheets...');
          try {
            await GoogleSheetsService.postAction({ action: 'upsertStaffUser', ...userObj, staffEmail: currentStaff.email });
          } catch (err) {
            notify(err.message, 'error', 'บันทึกสิทธิ์ไม่สำเร็จ');
            return;
          } finally {
            setLoadingMessage('');
          }
        }
        const activeUsers = AuthService.syncUsersFromSheets(nextList);
        setStaffUsers(activeUsers);
        notify(`อัปเดตสิทธิ์บัญชี ${userObj.email} (${userObj.role}) เรียบร้อย`, "success");
      }
    });
  };

  const handleLogoutClick = () => {
    openConfirm({
      title: 'ยืนยันออกจากระบบ',
      subtitle: currentStaff?.name,
      message: 'ต้องการออกจากระบบเจ้าหน้าที่ใช่หรือไม่?',
      variant: 'danger',
      confirmText: 'ออกจากระบบ',
      onConfirm: () => { AuthService.logout(); setCurrentStaff(null); setSelectedStudentId(null); }
    });
  };

  const selectedStudent = useMemo(() => students.find((s) => s.studentId === selectedStudentId) || null, [students, selectedStudentId]);
  const pickedCount = useMemo(() => students.filter((s) => s.status === 'picked').length, [students]);
  const pendingApprovalCount = useMemo(() => students.filter((s) => s.status === 'backorder_pending').length, [students]);
  const closedGroupCount = useMemo(() => {
    const departments = new Map();
    students.forEach((student) => {
      const dept = String(student.department || '').trim();
      const major = String(student.major || '').trim();
      if (!dept) return;
      if (!departments.has(dept)) departments.set(dept, new Set());
      if (major) departments.get(dept).add(major);
    });
    const departmentSettings = distributionSettings.departments || {};
    const majorSettings = distributionSettings.majors || {};
    let count = 0;
    departments.forEach((majors, dept) => {
      if (departmentSettings[dept] === false) count += 1;
      majors.forEach((major) => {
        if ((majorSettings[`${dept}::${major}`] ?? majorSettings[major]) === false) count += 1;
      });
    });
    return count;
  }, [students, distributionSettings]);

  if (!currentStaff) {
    return (
      <>
        <ToastBanner toasts={toasts} />
        <ConfirmModal modal={confirmModal} onClose={() => setConfirmModal(null)} />
        <AuthGate onAuthenticated={setCurrentStaff} onNotify={notify} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 pb-10">
      <ToastBanner toasts={toasts} />
      <ConfirmModal modal={loadingMessage && confirmModal?.alertOnly ? null : confirmModal} onClose={() => setConfirmModal(null)} />
      {loadingMessage && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl px-6 py-5 shadow-2xl border border-slate-200 flex flex-col items-center gap-3 max-w-xs w-full text-center">
            <div className="w-11 h-11 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin" />
            <p className="text-xs sm:text-sm font-bold text-slate-800">{loadingMessage}</p>
            <p className="text-[11px] text-slate-400">กรุณารอสักครู่ อย่าเพิ่งปิดหน้าจอ...</p>
          </div>
        </div>
      )}
      <StaffHeader
        staff={currentStaff}
        activeView={activeView}
        onSwitchView={setActiveView}
        onLogout={handleLogoutClick}
        onSyncNow={() => syncFromGoogleSheets(false)}
        isSyncing={isSyncing}
        pickedCount={pickedCount}
        totalCount={students.length}
        pendingApprovalCount={pendingApprovalCount}
        closedGroupCount={closedGroupCount}
        fontScale={fontScale}
        onChangeFontScale={setFontScale}
      />
      <div>
        <main className="max-w-5xl mx-auto px-3 sm:px-6 pt-4 sm:pt-6">
          {activeView === 'scanner' && <ScannerView students={students} onScanCode={handleScanCode} onSelectStudent={setSelectedStudentId} onNotify={notify} />}
          {activeView === 'dashboard' && <DashboardView students={students} initialStock={initialStock} isAdmin={currentStaff.role === 'admin'} onSaveInitialStock={handleSaveInitialStock} onSelectStudent={setSelectedStudentId} />}
          {activeView === 'deptSummary' && <DepartmentSummaryView students={students} />}
          {activeView === 'approvals' && <BackorderApprovalView students={students} isAdmin={currentStaff.role === 'admin'} onApproveBackorder={handleApproveBackorder} onSelectStudent={setSelectedStudentId} />}
          {activeView === 'settings' && currentStaff.role === 'admin' && <DailySettingsView students={students} settings={distributionSettings} onUpdateSettings={handleUpdateSettings} onOpenConfirm={openConfirm} />}
          {activeView === 'users' && currentStaff.role === 'admin' && <StaffManagementView staffUsers={staffUsers} onUpsertUser={handleUpsertUser} />}
        </main>
      </div>
      <StudentResultModal
        student={selectedStudent}
        students={students}
        initialStock={initialStock}
        distributionSettings={distributionSettings}
        isAdmin={currentStaff.role === 'admin'}
        onClose={() => setSelectedStudentId(null)}
        onConfirmPickup={handleConfirmPickup}
        onRegisterBackorder={handleRegisterBackorder}
        onApproveBackorder={handleApproveBackorder}
      />
    </div>
  );
}