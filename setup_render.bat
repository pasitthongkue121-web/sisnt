@echo off
chcp 65001 >nul
title SISNT - Render Setup & Deployment
cd /d "%~dp0"

echo ================================================================
echo    SISNT - เตรียมโค้ดและตั้งค่าขึ้น RENDER.COM
echo ================================================================
echo.

python setup_render.py

pause
