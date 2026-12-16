export function getCurrentThaiTime() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")} น.`;
}

export function checkGroupAllowedToday(student, settings) {
  const depts = settings?.departments || {};
  const majors = settings?.majors || {};
  const department = String(student.department || '').trim();
  const major = String(student.major || '').trim();
  const deptAllowed = depts[department] !== false;
  const majorAllowed = (majors[`${department}::${major}`] ?? majors[major]) !== false;
  if (!deptAllowed && !majorAllowed) {
    return { allowed: false, reason: `ภาควิชา "${student.department}" และสาขาวิชา "${student.major}" ถูกปิดการจ่ายเสื้อประจำวัน` };
  }
  if (!deptAllowed) {
    return { allowed: false, reason: `ภาควิชา "${student.department}" ถูกปิดการจ่ายเสื้อประจำวัน` };
  }
  if (!majorAllowed) {
    return { allowed: false, reason: `สาขาวิชา "${student.major}" (ภาควิชา${student.department}) ถูกปิดการจ่ายเสื้อประจำวัน` };
  }
  return { allowed: true, reason: '' };
}