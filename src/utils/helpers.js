export function getCurrentThaiTime() {
  const now = new Date();
  return String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0') + ' น.';
}

export function checkGroupAllowedToday(student, settings) {
  if (student.status === 'backorder') {
    const backorderOpen = settings.backorderPickupEnabled !== false;
    if (!backorderOpen) {
      return {
        allowed: false,
        reason: 'ขณะนี้ระบบ "ปิดการรับเสื้อรอบเก็บตก" ชั่วคราว (ยังไม่ถึงกำหนดวันรับเสื้อรอบเก็บตก)'
      };
    }
    return { allowed: true, reason: '' };
  }

  const deptAllowed = settings.departments[student.department] !== false;
  const majorAllowed = settings.majors[student.major] !== false;
  if (!deptAllowed && !majorAllowed) {
    return { allowed: false, reason: 'ภาควิชา "' + student.department + '" และสาขาวิชา "' + student.major + '" ถูกปิดการจ่ายเสื้อประจำวัน' };
  }
  if (!deptAllowed) {
    return { allowed: false, reason: 'ภาควิชา "' + student.department + '" ถูกปิดการจ่ายเสื้อประจำวัน' };
  }
  if (!majorAllowed) {
    return { allowed: false, reason: 'สาขาวิชา "' + student.major + '" (ภาควิชา' + student.department + ') ถูกปิดการจ่ายเสื้อประจำวัน' };
  }
  return { allowed: true, reason: '' };
}