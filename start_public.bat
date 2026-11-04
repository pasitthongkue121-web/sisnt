@echo off
chcp 65001 >nul
title SISNT - Public Worldwide Launcher
cd /d "%~dp0"

echo ================================================================
echo    ระบบสารสนเทศนิเทศนักศึกษาในสถานประกอบการ (SISNT)
echo    STARTING SISNT (WORLDWIDE PUBLIC ACCESS)
echo ================================================================
echo.
echo กำลังเริ่มต้นเซิร์ฟเวอร์ และเปิด Cloudflare Public HTTPS Tunnel...
echo.

python public_tunnel.py

pause
