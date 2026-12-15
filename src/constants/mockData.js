export const SHIRT_SIZES = ['SS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', 'พิเศษ'];
export const STORAGE_KEYS = {
  STAFF_USERS: 'shirt_sys_react_staff_users_v2',
  STAFF_SESSION: 'shirt_sys_react_staff_session_v2',
  STUDENTS: 'shirt_sys_react_students_v2',
  INITIAL_STOCK: 'shirt_sys_react_initial_stock_v2',
  DISTRIBUTION_SETTINGS: 'shirt_sys_react_distribution_settings_v2'
};
export const DEFAULT_INITIAL_STOCK = {
  'SS': 10, 'S': 15, 'M': 25, 'L': 30, 'XL': 20,
  '2XL': 12, '3XL': 8, '4XL': 5, '5XL': 3, 'พิเศษ': 4
};
export const DEFAULT_STAFF_USERS = [
  { id: 'admin-001', name: 'ผู้ดูแลระบบ (Admin)', email: 'admin@university.ac.th', password: '123456', role: 'admin' },
  { id: 'staff-001', name: 'เจ้าหน้าที่จ่ายเสื้อ (Staff)', email: 'staff@university.ac.th', password: '123456', role: 'staff' }
];
export const DEFAULT_STUDENTS = [];