export const SHIRT_SIZES = ['SS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', 'พิเศษ'];

export const STORAGE_KEYS = {
  STAFF_USERS: 'shirt_sys_staff_users_v3',
  STAFF_SESSION: 'shirt_sys_staff_session_v3',
  STUDENTS: 'shirt_sys_students_v3',
  INITIAL_STOCK: 'shirt_sys_initial_stock_v3',
  DISTRIBUTION_SETTINGS: 'shirt_sys_distribution_settings_v3',
  FONT_SCALE: 'shirt_sys_font_scale_v3'
};

export const DEFAULT_INITIAL_STOCK = {
  'SS': 10, 'S': 15, 'M': 25, 'L': 30, 'XL': 20,
  '2XL': 12, '3XL': 8, '4XL': 5, '5XL': 3, 'พิเศษ': 4
};

export const DEFAULT_STAFF_USERS = [
  { id: 'admin-001', name: 'ดร.สมศักดิ์ ผู้ดูแลระบบ (Admin)', email: 'admin@university.ac.th', password: '123456', role: 'admin' },
  { id: 'staff-001', name: 'อ.สมชาย ใจดี (เจ้าหน้าที่ทะเบียน)', email: 'staff@university.ac.th', password: '123456', role: 'staff' }
];

export const DEFAULT_STUDENTS = [];