export const SHIRT_SIZES = ['SS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', 'พิเศษ'];
export const BACKORDER_SHIRT_SIZES = SHIRT_SIZES.filter((size) => size !== '5XL');

export const SHIRT_SIZE_MEASUREMENTS = {
  SS: { chest: 36, length: 25 },
  S: { chest: 38, length: 26 },
  M: { chest: 40, length: 27 },
  L: { chest: 42, length: 28 },
  XL: { chest: 44, length: 29 },
  '2XL': { chest: 46, length: 30 },
  '3XL': { chest: 48, length: 30 },
  '4XL': { chest: 50, length: 30 }
};

export const getShirtSizeLabel = (size) => {
  const measurement = SHIRT_SIZE_MEASUREMENTS[size];
  return measurement
    ? `ไซส์ ${size} (รอบอก ${measurement.chest} นิ้ว / ยาว ${measurement.length} นิ้ว)`
    : `ไซส์ ${size}`;
};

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

export const DEFAULT_STAFF_USERS = [];

export const DEFAULT_STUDENTS = [];