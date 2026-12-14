export function checkGroupAllowedToday(student, settings) {
  if (student.status === 'backorder') {
    if (settings.backorderPickupEnabled === false) {
      return { allowed: false, reason: 'ขณะนี้ระบบ "ปิดการรับเสื้อรอบเก็บตก" ชั่วคราว (ยังไม่ถึงกำหนดวันรับเสื้อรอบเก็บตก)' };
    }
    return { allowed: true, reason: '' };
  }
  const deptAllowed = settings.departments[student.department] !== false;
  if (!deptAllowed) {
    return { allowed: false, reason: 'ภาควิชา "' + student.department + '" ถูกปิดการจ่ายเสื้อประจำวัน (ในชีต OPEN)' };
  }
  return { allowed: true, reason: '' };
}