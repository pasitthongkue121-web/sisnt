@echo off
chcp 65001 >nul
title ปิดระบบ SISNT
echo ===================================================
echo             กำลังปิดระบบเซิร์ฟเวอร์ SISNT
echo ===================================================
echo.

taskkill /F /IM cloudflared.exe >nul 2>&1
echo [+] ปิด Cloudflare Tunnel เรียบร้อยแล้ว

for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING') do (
    taskkill /F /PID %%a >nul 2>&1
)
echo [+] ปิด Next.js Server (Port 3000) เรียบร้อยแล้ว

echo.
echo ===================================================
echo     ระบบ SISNT ถูกหยุดการทำงานเรียบร้อยแล้ว
echo ===================================================
timeout /t 2 >nul
