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
