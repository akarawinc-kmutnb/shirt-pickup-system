/**
 * ============================================================================
 * GOOGLE APPS SCRIPT BACKEND (อัปเดตต่อยอดจากโครงสร้างเดิม 100%)
 * ประกอบด้วย 3 แท็บ (Sheets):
 * 1. "students"    : studentId | fullName | phone | department | major | shirtType | originalSize | status | backorderSize | backorderNote | signature | isOverridden | updatedAtText | staffName | staffEmail
 * 2. "staff_users" : uid | name | email | password | role | createdAt
 * 3. "settings"    : docId | key | value | updatedAt  (เก็บ daily_schedule และ initial_stock)
 * ============================================================================
 */

const DRIVE_FOLDER_NAME = "ShirtPickup_Signatures";

const STUDENT_HEADERS = [
  "studentId", "fullName", "phone", "department", "major",
  "shirtType", "originalSize", "status", "backorderSize", "backorderNote",
  "signature", "isOverridden", "updatedAtText", "staffName", "staffEmail"
];

const STAFF_HEADERS = ["uid", "name", "email", "password", "role", "createdAt"];

const SETTINGS_HEADERS = ["docId", "key", "value", "updatedAt"];

/**
 * ============================================================================
 * 0. ฟังก์ชันสร้างแท็บ หัวคอลัมน์ และข้อมูลตั้งต้นอัตโนมัติ (กด Run ครั้งเดียวถ้ายังไม่มีแท็บ)
 * ============================================================================
 */
function setupDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const nowText = Utilities.formatDate(new Date(), "GMT+7", "dd/MM/yyyy HH:mm:ss");

  let wsStudents = ss.getSheetByName("students");
  if (!wsStudents) wsStudents = ss.insertSheet("students");
  if (wsStudents.getLastRow() === 0) {
    wsStudents.appendRow(STUDENT_HEADERS);
    wsStudents.getRange(1, 1, 1, STUDENT_HEADERS.length).setFontWeight("bold").setBackground("#e2e8f0");
    wsStudents.setFrozenRows(1);
  }

  let wsStaff = ss.getSheetByName("staff_users");
  if (!wsStaff) wsStaff = ss.insertSheet("staff_users");
  if (wsStaff.getLastRow() === 0) {
    wsStaff.appendRow(STAFF_HEADERS);
    wsStaff.getRange(1, 1, 1, STAFF_HEADERS.length).setFontWeight("bold").setBackground("#e2e8f0");
    wsStaff.setFrozenRows(1);
  }

  let wsSettings = ss.getSheetByName("settings");
  if (!wsSettings) wsSettings = ss.insertSheet("settings");
  if (wsSettings.getLastRow() === 0) {
    wsSettings.appendRow(SETTINGS_HEADERS);
    wsSettings.getRange(1, 1, 1, SETTINGS_HEADERS.length).setFontWeight("bold").setBackground("#e2e8f0");
    wsSettings.setFrozenRows(1);

    const defaultSchedule = {
      backorderPickupEnabled: true,
      departments: {},
      majors: {}
    };

    const defaultStock = {
      "SS": 10, "S": 15, "M": 25, "L": 30, "XL": 20,
      "2XL": 12, "3XL": 8, "4XL": 5, "5XL": 3, "พิเศษ": 4
    };

    wsSettings.appendRow(["daily_schedule", "data", JSON.stringify(defaultSchedule), nowText]);
    wsSettings.appendRow(["initial_stock", "data", JSON.stringify(defaultStock), nowText]);
  }
}

function removeDemoStaffUsers() {
  const ws = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("staff_users");
  if (!ws || ws.getLastRow() < 2) return 0;

  const demoEmails = new Set(["admin@university.ac.th", "staff@university.ac.th"]);
  const rows = ws.getDataRange().getDisplayValues();
  let removed = 0;

  for (let i = rows.length - 1; i >= 1; i--) {
    const email = String(rows[i][2] || "").trim().toLowerCase();
    if (demoEmails.has(email)) {
      ws.deleteRow(i + 1);
      removed++;
    }
  }

  Logger.log("Removed " + removed + " demo staff user(s).");
  return removed;
}

/**
 * ============================================================================
 * 1. HTTP GET: ดึงข้อมูลทั้งหมดจาก 3 ตารางเดิม
 * ============================================================================
 */
function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) ? e.parameter.action : "getAllData";
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  try {
    if (action === "getAllData") {
      const users = getStaffUsers(ss);
      return jsonResponse({
        status: "success",
        students: getStudents(ss),
        staffUsers: users,
        admins: users,
        schedule: getSettingDoc(ss, "daily_schedule") || { backorderPickupEnabled: true, departments: {}, majors: {} },
        initialStock: getSettingDoc(ss, "initial_stock") || { "SS": 10, "S": 15, "M": 25, "L": 30, "XL": 20, "2XL": 12, "3XL": 8, "4XL": 5, "5XL": 3, "พิเศษ": 4 }
      });
    }

    if (action === "checkStudent") {
      const studentId = String(e.parameter.studentId || "").trim();
      const found = getStudents(ss).find(s => s.studentId.toLowerCase() === studentId.toLowerCase());
      if (!found) {
        return jsonResponse({ status: "not_found", message: "ไม่พบรหัสนักศึกษา " + studentId });
      }
      return jsonResponse({ status: "found", student: found });
    }

    return jsonResponse({ status: "error", message: "Unknown GET action: " + action });
  } catch (err) {
    return jsonResponse({ status: "error", message: err.toString() });
  }
}

/**
 * ============================================================================
 * 2. HTTP POST: บันทึก/แก้ไขข้อมูลลง 3 ตารางเดิม
 * ============================================================================
 */
function doPost(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    const payload = JSON.parse(e.postData.contents || "{}");
    const action = payload.action;
    const nowText = Utilities.formatDate(new Date(), "GMT+7", "dd/MM/yyyy HH:mm น.");

    // ------------------------------------------------------------------------
    // Action 1: ยืนยันรับเสื้อ (confirmPickup) -> อัปเดตแท็บ students & บันทึกลายเซ็นลง Drive
    // ------------------------------------------------------------------------
    if (action === "confirmPickup") {
      const ws = ss.getSheetByName("students");
      const data = ws.getDataRange().getDisplayValues();
      const targetId = String(payload.studentId || "").trim().toLowerCase();

      for (let i = 1; i < data.length; i++) {
        if (String(data[i][0]).trim().toLowerCase() === targetId) {
          const currentStatus = String(data[i][7]).trim().toLowerCase();
          if (currentStatus === "picked" || currentStatus === "รับแล้ว") {
            return jsonResponse({
              status: "duplicate",
              message: "นักศึกษารายนี้รับเสื้อไปแล้วเมื่อ " + data[i][12] + " (โดย " + data[i][13] + ")"
            });
          }
          if (currentStatus === "backorder_pending" || currentStatus === "รออนุมัติ" || currentStatus === "รออนุมัติเก็บตก") {
            return jsonResponse({
              status: "error",
              message: "คำขอเก็บตกยังไม่ได้รับการอนุมัติ"
            });
          }
          if (
            (currentStatus === "backorder" || currentStatus === "เก็บตก") &&
            getSettingDoc(ss, "daily_schedule")?.backorderPickupEnabled === false
          ) {
            return jsonResponse({
              status: "error",
              message: "ปิดการจ่ายเสื้อรอบเก็บตกชั่วคราว"
            });
          }

          let sigUrl = "";
          const rawSig = payload.signatureUrl || payload.signature || "";
          if (rawSig && rawSig.startsWith("data:image")) {
            sigUrl = saveSignatureToDrive(data[i][0], rawSig);
          } else {
            sigUrl = rawSig;
          }

          const rowNum = i + 1;
          ws.getRange(rowNum, 8).setValue("picked");
          if (payload.dispensedSize) {
            ws.getRange(rowNum, 9).setValue(payload.dispensedSize);
          }
          ws.getRange(rowNum, 11).setValue(sigUrl);
          ws.getRange(rowNum, 12).setValue((payload.isOverride || payload.isOverridden) ? "TRUE" : "FALSE");
          ws.getRange(rowNum, 13).setValue(nowText);
          ws.getRange(rowNum, 14).setValue(payload.staffName || "");
          ws.getRange(rowNum, 15).setValue(payload.staffEmail || "");

          return jsonResponse({ status: "success", signatureUrl: sigUrl, signaturePath: sigUrl, timestamp: nowText });
        }
      }
      return jsonResponse({ status: "error", message: "ไม่พบรหัสนักศึกษา " + payload.studentId });
    }

    // ------------------------------------------------------------------------
    // Action 2: ลงทะเบียนเก็บตก (registerBackorder) -> สถานะ backorder_pending (รออนุมัติจาก Admin)
    // ------------------------------------------------------------------------
    if (action === "registerBackorder") {
      const ws = ss.getSheetByName("students");
      const data = ws.getDataRange().getDisplayValues();
      const targetId = String(payload.studentId || "").trim().toLowerCase();

      for (let i = 1; i < data.length; i++) {
        if (String(data[i][0]).trim().toLowerCase() === targetId) {
          const rowNum = i + 1;
          const nextStatus = "backorder_pending";

          ws.getRange(rowNum, 8).setValue(nextStatus);
          ws.getRange(rowNum, 9).setValue(payload.backorderSize || "");
          ws.getRange(rowNum, 10).setValue(payload.backorderNote || "");
          ws.getRange(rowNum, 13).setValue(nowText);
          ws.getRange(rowNum, 14).setValue(payload.staffName || "");
          ws.getRange(rowNum, 15).setValue(payload.staffEmail || "");
          return jsonResponse({ status: "success", studentStatus: nextStatus, timestamp: nowText });
        }
      }
      return jsonResponse({ status: "error", message: "ไม่พบรหัสนักศึกษา " + payload.studentId });
    }

    // ------------------------------------------------------------------------
    // Action 2B: Admin อนุมัติคำขอเก็บตก (approveBackorder) -> เปลี่ยนเป็น backorder (คง originalSize เดิมไว้)
    // ------------------------------------------------------------------------
    if (action === "approveBackorder") {
      const ws = ss.getSheetByName("students");
      const data = ws.getDataRange().getDisplayValues();
      const targetId = String(payload.studentId || "").trim().toLowerCase();

      for (let i = 1; i < data.length; i++) {
        if (String(data[i][0]).trim().toLowerCase() === targetId) {
          const rowNum = i + 1;
          const approvedSize = String(data[i][8]).trim();
          ws.getRange(rowNum, 8).setValue("backorder");
          ws.getRange(rowNum, 13).setValue(nowText);
          ws.getRange(rowNum, 14).setValue(payload.staffName || "");
          ws.getRange(rowNum, 15).setValue(payload.staffEmail || "");
          return jsonResponse({ status: "success", approvedSize: approvedSize, timestamp: nowText });
        }
      }
      return jsonResponse({ status: "error", message: "ไม่พบรหัสนักศึกษา " + payload.studentId });
    }

    // ------------------------------------------------------------------------
    // Action 3: นำเข้า/อัปเดตรายชื่อนักศึกษาจำนวนมาก (bulkImportStudents)
    // ------------------------------------------------------------------------
    if (action === "bulkImportStudents") {
      const ws = ss.getSheetByName("students");
      const data = ws.getDataRange().getDisplayValues();
      const existingMap = {};
      for (let i = 1; i < data.length; i++) {
        const id = String(data[i][0]).trim().toLowerCase();
        if (id) existingMap[id] = i + 1;
      }

      const incoming = Array.isArray(payload.students) ? payload.students : [];
      incoming.forEach(s => {
        const rowValues = [
          s.studentId, s.fullName, s.phone || "-", s.department, s.major,
          s.shirtType || "เสื้อโปโลรุ่น 66 (สีกรมท่า)", s.originalSize || "ยังไม่ระบุ",
          s.status || "pending", s.backorderSize || "", s.backorderNote || "",
          s.signatureUrl || s.signature || "", (s.isOverride || s.isOverridden) ? "TRUE" : "FALSE",
          s.updatedAt || "", s.staffName || "", s.staffEmail || ""
        ];
        const rowNum = existingMap[String(s.studentId).trim().toLowerCase()];
        if (rowNum) {
          ws.getRange(rowNum, 1, 1, 15).setValues([rowValues]);
        } else {
          ws.appendRow(rowValues);
        }
      });
      return jsonResponse({ status: "success", count: incoming.length });
    }

    // ------------------------------------------------------------------------
    // Action 4: บันทึกการตั้งค่าลงแท็บ settings เดิม (รองรับทั้ง updateSettings, saveInitialStock, saveSchedule)
    // ------------------------------------------------------------------------
    if (action === "updateSettings") {
      const docId = payload.docId || "daily_schedule";
      const valueObj = payload.value || {};
      if (
        (docId === "daily_schedule" || docId === "initial_stock") &&
        !isUserAdmin(ss, payload.staffEmail)
      ) {
        return jsonResponse({ status: "error", message: "เฉพาะ Admin เท่านั้นที่สามารถแก้ไขการตั้งค่านี้ได้" });
      }
      saveSettingDoc(ss, docId, valueObj);
      return jsonResponse({ status: "success" });
    }

    if (action === "saveInitialStock") {
      if (!isUserAdmin(ss, payload.staffEmail)) {
        return jsonResponse({ status: "error", message: "เฉพาะสิทธิ์ Admin เท่านั้นที่สามารถแก้ไขจำนวนสต็อกเสื้อได้" });
      }
      saveSettingDoc(ss, "initial_stock", payload.initialStock || {});
      return jsonResponse({ status: "success" });
    }

    if (action === "saveSchedule") {
      if (!isUserAdmin(ss, payload.staffEmail)) {
        return jsonResponse({ status: "error", message: "เฉพาะ Admin เท่านั้นที่สามารถแก้ไขการตั้งค่ากลุ่มแจกได้" });
      }
      saveSettingDoc(ss, "daily_schedule", payload.schedule || {});
      return jsonResponse({ status: "success" });
    }

    // ------------------------------------------------------------------------
    // Action 5: จัดการบัญชี & สิทธิ์เจ้าหน้าที่ -> อัปเดตแท็บ staff_users
    // ------------------------------------------------------------------------
    if (action === "registerStaffUser") {
      const ws = ss.getSheetByName("staff_users");
      const data = ws.getDataRange().getDisplayValues();
      const email = String(payload.email || "").trim().toLowerCase();
      const password = String(payload.password || "");
      const fullDate = Utilities.formatDate(new Date(), "GMT+7", "dd/MM/yyyy HH:mm:ss");

      if (!email || !password.trim()) {
        return jsonResponse({ status: "error", message: "กรุณากรอกอีเมลและรหัสผ่าน" });
      }
      if (data.slice(1).some(row => String(row[2] || "").trim().toLowerCase() === email)) {
        return jsonResponse({ status: "duplicate", message: "อีเมลนี้มีบัญชีอยู่ในระบบแล้ว" });
      }

      ws.appendRow([
        payload.id || ("staff-" + Date.now()),
        payload.name || email,
        email,
        password,
        "staff",
        fullDate
      ]);
      return jsonResponse({ status: "success" });
    }

    if (action === "upsertStaffUser") {
      if (!isUserAdmin(ss, payload.staffEmail)) {
        return jsonResponse({ status: "error", message: "เฉพาะ Admin เท่านั้นที่สามารถแก้ไขสิทธิ์เจ้าหน้าที่ได้" });
      }
      const ws = ss.getSheetByName("staff_users");
      const data = ws.getDataRange().getDisplayValues();
      const email = String(payload.email || "").trim().toLowerCase();
      const fullDate = Utilities.formatDate(new Date(), "GMT+7", "dd/MM/yyyy HH:mm:ss");

      for (let i = 1; i < data.length; i++) {
        if (String(data[i][2]).trim().toLowerCase() === email) {
          const rowNum = i + 1;
          if (payload.name) ws.getRange(rowNum, 2).setValue(payload.name);
          if (payload.password) ws.getRange(rowNum, 4).setValue(payload.password);
          if (payload.role) ws.getRange(rowNum, 5).setValue(payload.role);
          return jsonResponse({ status: "success" });
        }
      }

      if (!String(payload.password || "").trim()) {
        return jsonResponse({ status: "error", message: "กรุณากำหนดรหัสผ่านเจ้าหน้าที่" });
      }

      ws.appendRow([
        payload.id || payload.uid || ("staff-" + Date.now()),
        payload.name || email,
        email,
        payload.password,
        payload.role || "staff",
        fullDate
      ]);
      return jsonResponse({ status: "success" });
    }

    return jsonResponse({ status: "error", message: "Unknown POST action: " + action });
  } catch (err) {
    return jsonResponse({ status: "error", message: err.toString() });
  } finally {
    lock.releaseLock();
  }
}

/**
 * ============================================================================
 * HELPER FUNCTIONS (อ่าน/เขียนตามชื่อคอลัมน์ใน Schema เดิม 100%)
 * ============================================================================
 */
function getStudents(ss) {
  const ws = ss.getSheetByName("students");
  if (!ws || ws.getLastRow() < 2) return [];
  const rows = ws.getDataRange().getDisplayValues();

  const normalizeSize = (val) => {
    const s = String(val || "").trim();
    return (!s || s === "-" || s === "ไม่ได้กรอก") ? "ยังไม่ระบุ" : s;
  };

  const normalizeStatus = (val) => {
    const s = String(val || "").trim().toLowerCase();
    if (s === "รับแล้ว" || s === "picked") return "picked";
    if (s === "รออนุมัติ" || s === "รออนุมัติเก็บตก" || s === "backorder_pending") return "backorder_pending";
    if (s === "เก็บตก" || s === "backorder") return "backorder";
    return "pending";
  };

  return rows.slice(1).filter(r => r[0]).map(r => {
    let sig = String(r[10] || "").trim();
    const idMatch = sig.match(/[?&]id=([a-zA-Z0-9_-]+)/) || sig.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (idMatch && sig.includes("drive.google.com")) {
      sig = "https://lh3.googleusercontent.com/d/" + idMatch[1] + "=w600";
    }
    return {
      studentId: String(r[0]).trim(),
      fullName: String(r[1]).trim(),
      phone: String(r[2] || "-").trim(),
      department: String(r[3]).trim(),
      major: String(r[4]).trim(),
      shirtType: String(r[5]).trim(),
      originalSize: normalizeSize(r[6]),
      status: normalizeStatus(r[7]),
      backorderSize: String(r[8] || "").trim() === "ไม่ได้กรอก" ? "" : String(r[8] || "").trim(),
      backorderNote: String(r[9] || "").trim(),
      signature: sig,
      signatureUrl: sig,
      isOverride: String(r[11]).toUpperCase() === "TRUE",
      isOverridden: String(r[11]).toUpperCase() === "TRUE",
      updatedAt: String(r[12] || "").trim(),
      staffName: String(r[13] || "").trim(),
      staffEmail: String(r[14] || "").trim()
    };
  });
}

function getStaffUsers(ss) {
  const ws = ss.getSheetByName("staff_users");
  if (!ws || ws.getLastRow() < 2) return [];
  const rows = ws.getDataRange().getDisplayValues();

  return rows.slice(1).filter(r => r[2]).map(r => ({
    id: String(r[0]).trim(),
    name: String(r[1]).trim(),
    email: String(r[2]).trim().toLowerCase(),
    password: String(r[3]).trim(),
    role: String(r[4] || "staff").trim().toLowerCase(),
    createdAt: String(r[5] || "").trim()
  }));
}

function isUserAdmin(ss, email) {
  const target = String(email || "").trim().toLowerCase();
  if (!target) return false;
  const users = getStaffUsers(ss);
  const found = users.find(u => u.email === target);
  return found ? found.role === "admin" : false;
}

function getSettingDoc(ss, docId) {
  const ws = ss.getSheetByName("settings");
  if (!ws || ws.getLastRow() < 2) return null;
  const rows = ws.getDataRange().getDisplayValues();

  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]).trim() === docId) {
      try {
        return JSON.parse(rows[i][2]);
      } catch (e) {
        return null;
      }
    }
  }
  return null;
}

function saveSettingDoc(ss, docId, valueObj) {
  let ws = ss.getSheetByName("settings");
  if (!ws) {
    ws = ss.insertSheet("settings");
    ws.appendRow(SETTINGS_HEADERS);
  }
  const rows = ws.getDataRange().getDisplayValues();
  const nowText = Utilities.formatDate(new Date(), "GMT+7", "dd/MM/yyyy HH:mm:ss");
  const jsonStr = JSON.stringify(valueObj);

  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]).trim() === docId) {
      ws.getRange(i + 1, 3).setValue(jsonStr);
      ws.getRange(i + 1, 4).setValue(nowText);
      return;
    }
  }
  ws.appendRow([docId, "data", jsonStr, nowText]);
}

function saveSignatureToDrive(studentId, base64DataUrl) {
  const folders = DriveApp.getFoldersByName(DRIVE_FOLDER_NAME);
  const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(DRIVE_FOLDER_NAME);

  const base64String = base64DataUrl.split(",")[1];
  const decoded = Utilities.base64Decode(base64String);
  const timeCode = Utilities.formatDate(new Date(), "GMT+7", "HHmmss");
  const fileName = studentId + "_signature_" + timeCode + ".png";

  const blob = Utilities.newBlob(decoded, "image/png", fileName);
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  return "https://lh3.googleusercontent.com/d/" + file.getId() + "=w600";
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}