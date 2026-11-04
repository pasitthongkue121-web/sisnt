import os
import sys
import time
import socket
import subprocess
import re
import webbrowser

def get_local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"

def is_port_in_use(port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        return s.connect_ex(('127.0.0.1', port)) == 0

def ensure_servers_running():
    root_dir = os.path.dirname(os.path.abspath(__file__))

    # 1. Check & start Next.js on port 3000
    if not is_port_in_use(3000):
        print("[*] กำลังเริ่มเซิร์ฟเวอร์ SISNT (Port 3000)...")
        # Run npm run start if .next exists, or npm run dev
        has_build = os.path.exists(os.path.join(root_dir, '.next'))
        cmd = ["cmd", "/c", "npm run start"] if has_build else ["cmd", "/c", "npm run dev"]
        subprocess.Popen(
            cmd,
            cwd=root_dir,
            creationflags=subprocess.CREATE_NEW_PROCESS_GROUP if os.name == 'nt' else 0
        )
        for _ in range(40):
            if is_port_in_use(3000):
                print("[+] เซิร์ฟเวอร์ SISNT พร้อมใช้งานบน Port 3000 แล้ว!")
                break
            time.sleep(0.5)
    else:
        print("[+] เซิร์ฟเวอร์ SISNT ทำงานอยู่แล้วบน Port 3000")

def start_cloudflare_tunnel():
    root_dir = os.path.dirname(os.path.abspath(__file__))
    cf_exe = os.path.join(root_dir, 'bin', 'cloudflared.exe')

    if not os.path.exists(cf_exe):
        print(f"[!] ไม่พบ cloudflared.exe ที่ {cf_exe}")
        return

    print("\n[*] กำลังเชื่อมต่อ Cloudflare Public HTTPS Tunnel ไปยังพอร์ต 3000...")
    cmd = [cf_exe, "tunnel", "--url", "http://localhost:3000"]

    proc = subprocess.Popen(
        cmd,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding='utf-8',
        errors='replace'
    )

    public_url = None
    start_time = time.time()

    # Read output to locate the generated trycloudflare URL
    for line in proc.stderr:
        line_clean = line.strip()
        if "trycloudflare.com" in line_clean:
            match = re.search(r'https://[a-zA-Z0-9-]+\.trycloudflare\.com', line_clean)
            if match:
                public_url = match.group(0)
                break
        if time.time() - start_time > 45:
            break

    local_ip = get_local_ip()

    if public_url:
        with open(os.path.join(root_dir, 'public_url.txt'), 'w', encoding='utf-8') as f:
            f.write(public_url + "\n")

    print("\n" + "=" * 70, flush=True)
    print("      ⚡ SISNT - ONLINE & PUBLIC HTTPS READY FOR WORLDWIDE ACCESS ⚡", flush=True)
    print("=" * 70, flush=True)
    print(f"  🏠 เข้าใช้งานในเครื่อง (Localhost): {f'http://localhost:3000'}", flush=True)
    print(f"  📱 วง Wi-Fi ในบ้าน (LAN Access):   http://{local_ip}:3000", flush=True)
    if public_url:
        print(f"\n  🌐 ลิงก์สาธารณะใช้งานได้ทั่วโลก (Public HTTPS URL):", flush=True)
        print(f"     👉 {public_url}", flush=True)
        print(f"\n     (เปิดบนมือถือ iPhone/Android, iPad, หรือแท็บเล็ตได้จากทุกที่ทั่วโลก)", flush=True)
    else:
        print("  [!] ไม่พบ Public URL กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต", flush=True)
    print("=" * 70 + "\n", flush=True)

    if public_url:
        try:
            print("[*] กำลังเปิดเว็บบราวเซอร์ไปยังลิงก์ Public HTTPS อัตโนมัติ...")
            webbrowser.open(public_url)
        except Exception:
            pass

    print("[i] เซิร์ฟเวอร์และ Tunnel กำลังทำงานอยู่ในโหมด Background")
    print("[i] สามารถย่อหน้าต่างนี้ไว้ได้ หรือกด Ctrl+C เพื่อหยุดการเชื่อมต่อ\n")

    try:
        proc.wait()
    except KeyboardInterrupt:
        print("\n[*] กำลังปิด Cloudflare Tunnel...")
        proc.terminate()

if __name__ == '__main__':
    ensure_servers_running()
    start_cloudflare_tunnel()
