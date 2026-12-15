export const SHIRT_SIZES = ['SS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', 'พิเศษ'];
export const STORAGE_KEYS = {
  STAFF_USERS: 'shirt_sys_react_staff_users_v2',
  STAFF_SESSION: 'shirt_sys_react_staff_session_v2',
  STUDENTS: 'shirt_sys_react_students_v2',
  INITIAL_STOCK: 'shirt_sys_react_initial_stock_v2',
  DISTRIBUTION_SETTINGS: 'shirt_sys_react_distribution_settings_v2'
};
export const DEFAULT_INITIAL_STOCK = { 'SS': 10, 'S': 15, 'M': 25, 'L': 30, 'XL': 20, '2XL': 12, '3XL': 8, '4XL': 5, '5XL': 3, 'พิเศษ': 4 };
export const DEFAULT_STAFF_USERS = [
  { id: 'admin-001', name: 'ดร.สมศักดิ์ ผู้ดูแลระบบ (Admin)', email: 'admin@university.ac.th', password: '123456', role: 'admin' },
  { id: 'staff-001', name: 'อ.สมชาย ใจดี (เจ้าหน้าที่ทะเบียน)', email: 'staff@university.ac.th', password: '123456', role: 'staff' }
];
export const DEFAULT_STUDENTS = [
  { studentId: '66010001', fullName: 'นายธนกฤต วัฒนากูล', phone: '081-234-5601', department: 'วิศวกรรมศาสตร์', major: 'วิศวกรรมคอมพิวเตอร์', shirtType: 'เสื้อโปโลรุ่น 66 (สีกรมท่า)', originalSize: 'L', status: 'pending', backorderSize: '', backorderNote: '', signatureUrl: '', isOverride: false, updatedAt: '', staffName: '', staffEmail: '' },
  { studentId: '66010002', fullName: 'น.ส.พิมพ์ชนก สุขสวัสดิ์', phone: '081-234-5602', department: 'วิทยาศาสตร์', major: 'วิทยาการคอมพิวเตอร์', shirtType: 'เสื้อโปโลรุ่น 66 (สีกรมท่า)', originalSize: 'S', status: 'pending', backorderSize: '', backorderNote: '', signatureUrl: '', isOverride: false, updatedAt: '', staffName: '', staffEmail: '' }
];