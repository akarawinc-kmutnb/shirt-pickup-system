# ระบบสแกนรับเสื้อนักศึกษา (University Shirt Pickup & Check-in System)

## วิธีติดตั้งและรันบนเครื่อง
```bash
npm install
npm run dev
```

## Google Apps Script
Backend source is in [`google-apps-script/Code.gs`](./google-apps-script/Code.gs). Copy it into the Apps Script project connected to the spreadsheet, run `setupDatabase`, then deploy/update the Web App.

For an existing spreadsheet, run `removeDemoStaffUsers` once to remove the old demo accounts. The setup no longer creates demo users. To bootstrap a new installation, register a real staff account and promote that account to `admin` in the `staff_users` sheet.

## การนำขึ้น GitHub Pages
โปรเจกต์นี้มีไฟล์ `.github/workflows/deploy.yml` พร้อมใช้งาน เพียง Push โค้ดขึ้น Branch `main` และเปิดใช้งาน **Settings -> Pages -> Source: GitHub Actions**

## ติดตั้งบนโทรศัพท์
หลัง Deploy เว็บผ่าน HTTPS แล้ว:
- **Android:** เปิดเว็บด้วย Chrome แล้วเลือกเมนู ⋮ -> **ติดตั้งแอป** หรือ **เพิ่มลงในหน้าจอหลัก**
- **iPhone/iPad:** เปิดเว็บด้วย Safari แตะปุ่มแชร์ แล้วเลือก **เพิ่มไปยังหน้าจอโฮม**

แอปที่ติดตั้งจะเปิดแบบเต็มหน้าจอและแคชไฟล์หน้าเว็บไว้ แต่การเข้าสู่ระบบ บันทึกข้อมูล และเรียกข้อมูลจาก Google Sheets ยังต้องใช้อินเทอร์เน็ต
