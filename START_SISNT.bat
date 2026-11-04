@echo off
chcp 65001 >nul
title SISNT - Student Internship Supervision & Tracking System
echo ===================================================================
echo    ระบบสารสนเทศนิเทศนักศึกษาในสถานประกอบการ (SISNT)
echo    Student Internship Supervision & Tracking System
echo ===================================================================
echo.
echo กำลังเริ่มระบบ SISNT และเปิดเว็บบราวเซอร์อัตโนมัติ...
echo กรุณารอสักครู่...
echo.

cd /d "%~dp0"

:: รอ 3 วินาทีให้เซิร์ฟเวอร์เริ่ม แล้วเปิดบราวเซอร์ไปที่หน้าเว็บทันที
start /b cmd /c "timeout /t 3 /nobreak >nul & start http://localhost:3000"

:: เริ่มการทำงานของ Next.js Dev Server
npm run dev
