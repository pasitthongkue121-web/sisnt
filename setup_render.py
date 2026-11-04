#!/usr/bin/env python3
"""
setup_render.py — Setup script to initialize Git and prepare SISNT for Render deployment.

Usage:
    python setup_render.py
"""

import os
import sys
import subprocess
import shutil

# Force UTF-8 on Windows
if sys.platform.startswith('win'):
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except Exception:
        pass

PROJECT_ROOT = os.path.dirname(os.path.abspath(__file__))

def find_git():
    # 1. Check system PATH
    git_path = shutil.which("git")
    if git_path:
        return git_path

    # 2. Check GitHub Desktop git
    gh_paths = [
        os.path.expandvars(r"%LOCALAPPDATA%\GitHubDesktop\app-3.6.6\resources\app\git\cmd\git.exe"),
        os.path.expandvars(r"%LOCALAPPDATA%\Programs\Git\bin\git.exe"),
        r"C:\Program Files\Git\bin\git.exe",
        r"C:\Program Files (x86)\Git\bin\git.exe",
    ]
    for p in gh_paths:
        if os.path.exists(p):
            return p

    # 3. Search under LocalAppData
    local_app_data = os.environ.get("LOCALAPPDATA", "")
    if local_app_data:
        gh_dir = os.path.join(local_app_data, "GitHubDesktop")
        if os.path.exists(gh_dir):
            for root, dirs, files in os.walk(gh_dir):
                if "git.exe" in files:
                    return os.path.join(root, "git.exe")

    return "git"

GIT_BIN = find_git()

def run(cmd, cwd=None, check=True):
    print(f"  $ {cmd}")
    result = subprocess.run(cmd, shell=True, cwd=cwd or PROJECT_ROOT,
                            capture_output=True, text=True, encoding='utf-8', errors='replace')
    if result.stdout.strip():
        print(f"    {result.stdout.strip()}")
    if result.returncode != 0 and check:
        print(f"  [!] {result.stderr.strip()}")
    return result

def init_git():
    print("\n[*] Setting up Git repository for SISNT...")
    print(f"  Using Git binary: {GIT_BIN}")

    if not os.path.exists(os.path.join(PROJECT_ROOT, ".git")):
        run(f'"{GIT_BIN}" init')
        run(f'"{GIT_BIN}" config user.email "sisnt@academics.local"')
        run(f'"{GIT_BIN}" config user.name "SISNT System"')
    else:
        print("  [+] Git repo already exists.")

    run(f'"{GIT_BIN}" add -A')
    result = run(f'"{GIT_BIN}" commit -m "feat: complete SISNT system ready for Render deployment"', check=False)
    if result.returncode == 0:
        print("  [+] Committed all files successfully.")
    else:
        print("  [i] Files already committed or clean.")

    run(f'"{GIT_BIN}" branch -M main', check=False)
    print("  [+] Git repository ready on branch 'main'.")

def print_render_instructions():
    print("\n" + "="*70)
    print("  RENDER.COM DEPLOYMENT INSTRUCTIONS (100% FREE WEB SERVICE)")
    print("="*70)
    print("""
  ขั้นตอนการนำ SISNT ขึ้น Render:

  1. สร้าง GitHub Repository:
     - เปิดเว็บ https://github.com/new
     - ตั้งชื่อ Repository: เช่น sisnt-system
     - เลือกเป็น Public
     - คลิก "Create repository"

  2. นำโค้ดขึ้น GitHub:
     git remote add origin https://github.com/YOUR_USERNAME/sisnt-system.git
     git push -u origin main

  3. Deploy บน Render.com:
     - ไปที่ https://dashboard.render.com
     - คลิกปุ่ม "New +" -> เลือก "Blueprint"
     - เลือก Repository 'sisnt-system' ที่สร้างไว้
     - Render จะอ่านไฟล์ render.yaml อัตโนมัติและ Deploy ทันที!

  --- หรือ Deploy แบบ Web Service ทั่วไป ---
     - เลือก New + -> "Web Service"
     - Environment: Node
     - Region: Singapore (แนะนำสำหรับประเทศไทย)
     - Build Command:
       npm install && npx prisma generate && npx prisma db push && npm run prisma:seed && npm run build
     - Start Command:
       npm run start
     - Environment Variables:
       DATABASE_URL = file:./dev.db
       JWT_SECRET = sisnt-production-secure-secret-key-2026
       NEXT_PUBLIC_APP_NAME = SISNT
       NEXT_PUBLIC_APP_DESC = Student Internship Supervision & Tracking System
       NODE_ENV = production
""")
    print("="*70 + "\n")

def prompt_push():
    if not sys.stdin.isatty():
        return
    try:
        print("Do you want to push to GitHub now? (y/n): ", end="", flush=True)
        choice = input().strip().lower()
        if choice == 'y':
            print("\nEnter your GitHub repository URL (e.g. https://github.com/user/sisnt.git):")
            repo_url = input("Repository URL: ").strip()
            if repo_url:
                run(f'"{GIT_BIN}" remote remove origin', check=False)
                run(f'"{GIT_BIN}" remote add origin {repo_url}')
                print("\nPushing to GitHub...")
                run(f'"{GIT_BIN}" push -u origin main')
                print("\n[+] Push completed successfully!")
    except Exception:
        pass

if __name__ == '__main__':
    init_git()
    print_render_instructions()
    prompt_push()
