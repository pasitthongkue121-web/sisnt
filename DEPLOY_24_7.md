# เปิดระบบ SISNT ให้ใช้งานได้ 24 ชั่วโมง

## ปัญหาเดิม และสิ่งที่แก้แล้ว

| ปัญหาเดิม | สาเหตุ | แก้แล้วอย่างไร |
| --- | --- | --- |
| ข้อมูลหายทุกครั้งที่ deploy ใหม่ | Render ฟรีลบไฟล์ SQLite ทุกครั้งที่ deploy และคำสั่ง build เดิมรัน seed ที่ลบข้อมูลทั้งหมด | ใช้ PostgreSQL ฟรีของ Neon (ไม่หมดอายุ) และ seed จะทำงานเฉพาะเมื่อฐานข้อมูลยังว่าง |
| ไฟล์ที่นักศึกษาอัปโหลดหาย | ไฟล์ถูกเก็บในดิสก์ของเซิร์ฟเวอร์ซึ่งถูกล้าง | เก็บไฟล์ในฐานข้อมูล เปิดผ่าน `/api/documents/<id>/file` ตามสิทธิ์ผู้ใช้ (จำกัด 4MB ต่อไฟล์) |
| เว็บหลับ เปิดครั้งแรกรอเกือบ 1 นาที | Render ฟรีหลับเมื่อไม่มีคนใช้ 15 นาที | แนะนำ Vercel (ไม่หลับ) หรือใช้ UptimeRobot ปลุก Render |
| ใครรู้อีเมลก็เปลี่ยนรหัสผ่านคนอื่นได้ | หน้า "ลืมรหัสผ่าน" ส่งลิงก์ตั้งรหัสใหม่กลับมาบนหน้าเว็บ | ในโหมดใช้งานจริงจะให้ติดต่อเจ้าหน้าที่คณะ ซึ่งตั้งรหัสใหม่ได้จากหน้าจัดการผู้ใช้ |
| รหัสลับ JWT ฝังในโค้ด | ถ้าไม่ได้ตั้ง `JWT_SECRET` ระบบใช้ค่าในโค้ดที่ใครก็เห็น | โหมดใช้งานจริงบังคับให้ตั้ง `JWT_SECRET` ยาวอย่างน้อย 32 ตัวอักษร |
| รหัสผ่านเริ่มต้นเป็นสาธารณะ | ทุกบัญชีใช้ `Password123!` | ตั้ง `SEED_PASSWORD` เองได้ตอน deploy ครั้งแรก |

---

## แผน A (แนะนำ ฟรี ไม่หลับ): Vercel + Neon

### 1. สร้างฐานข้อมูลบน Neon (ฟรี)
1. สมัครที่ https://neon.com (ใช้บัญชี GitHub ได้)
2. Create project → Region เลือก **AWS Asia Pacific (Singapore)** → Postgres เวอร์ชันล่าสุด
3. กด **Connect** แล้วคัดลอก connection string 2 แบบ
   - เปิด **Connection pooling** → ได้ URL ที่มี `-pooler` ในชื่อโฮสต์ → ใช้เป็น `DATABASE_URL`
   - ปิด Connection pooling → ได้ URL ปกติ → ใช้เป็น `DIRECT_URL`

### 2. Deploy บน Vercel (ฟรี)
1. สมัครที่ https://vercel.com ด้วยบัญชี GitHub
2. **Add New → Project** → เลือก repo `sisnt` → Import
3. ใส่ **Environment Variables**

   | ชื่อ | ค่า |
   | --- | --- |
   | `DATABASE_URL` | URL แบบ pooled จาก Neon |
   | `DIRECT_URL` | URL แบบ direct จาก Neon |
   | `JWT_SECRET` | ข้อความสุ่มยาว ๆ (ดูวิธีสร้างด้านล่าง) |
   | `SEED_PASSWORD` | รหัสผ่านเริ่มต้นของบัญชีตั้งต้น |
   | `NEXT_PUBLIC_ENABLE_DEMO_LOGIN` | `false` |

   สร้าง `JWT_SECRET`: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
4. กด **Deploy** ระบบจะสร้างตาราง ใส่บัญชีตั้งต้น (ครั้งแรกเท่านั้น) และเปิดเว็บที่ `https://sisnt-xxx.vercel.app`
5. เข้าสู่ระบบด้วย `faculty@sisnt.ac.th` + `SEED_PASSWORD` แล้วเปลี่ยนรหัสผ่านทันที

หลังจากนี้ทุกครั้งที่ push โค้ดขึ้น GitHub, Vercel จะ deploy ให้อัตโนมัติ ข้อมูลไม่หาย

> ข้อจำกัดฟรี: Neon เก็บได้ 1GB ต่อโปรเจกต์ ฐานข้อมูลหลับหลังไม่มีคนใช้ 5 นาที (ตื่นเองภายในไม่ถึงวินาที) / Vercel Hobby เหมาะกับงานส่วนตัวหรือโครงงาน หากคณะจะใช้เป็นระบบทางการ ควรย้ายไปแผน C

## แผน B: ใช้ Render ต่อ (ต้องตั้งตัวปลุก)
1. ทำข้อ 1 (Neon) เหมือนแผน A
2. ใน Render เลือก Blueprint จาก `render.yaml` แล้วใส่ `DATABASE_URL`, `DIRECT_URL`, `SEED_PASSWORD`
3. ถ้าเคยสร้าง service เดิมไว้ ให้แก้ Build Command เป็น `npm install --include=dev && npm run deploy:build`
4. ตั้ง https://uptimerobot.com (ฟรี) ให้เรียก `https://<ชื่อเว็บ>.onrender.com/api/health` ทุก 5 นาที เพื่อไม่ให้หลับ

Render ฟรีให้ 750 ชั่วโมงต่อเดือน ซึ่งพอสำหรับเปิด 1 เว็บตลอดเดือน

## แผน C (ระยะยาว): เซิร์ฟเวอร์ของมหาวิทยาลัย
ขอเครื่อง Linux จากศูนย์คอมพิวเตอร์ที่ติดตั้ง Docker ได้ แล้ว
```bash
git clone https://github.com/pasitthongkue121-web/sisnt.git
cd sisnt
cp .env.example .env    # ตั้ง JWT_SECRET, SEED_PASSWORD, POSTGRES_PASSWORD
docker compose up -d --build
```
ระบบจะรัน PostgreSQL + เว็บ และเปิดเองอัตโนมัติหลังเครื่องรีสตาร์ต ให้ศูนย์คอมพิวเตอร์ทำโดเมน (เช่น `sisnt.fiet.rmutsv.ac.th`) และ HTTPS ชี้มาที่พอร์ต 3000

ย้ายข้อมูลจาก Neon มาเซิร์ฟเวอร์มหาวิทยาลัย:
```bash
pg_dump "<DIRECT_URL ของ Neon>" --no-owner --no-acl > sisnt.sql
docker compose up -d db                                   # เปิดเฉพาะฐานข้อมูลก่อน
docker compose exec -T db psql -U sisnt sisnt < sisnt.sql
docker compose up -d --build                              # แล้วค่อยเปิดเว็บ
```
(ทำก่อนเปิดเว็บครั้งแรก เพื่อไม่ให้ระบบสร้างบัญชีตั้งต้นซ้อนกับข้อมูลจริง และทุกครั้งที่ container เริ่มใหม่จะ build ใหม่ 1-2 นาที)

## ตรวจว่าระบบทำงาน
เปิด `/api/health` ต้องเห็น `{"status":"ok","db":"ok"}`

## ใช้งานในเครื่องตัวเอง (เหมือนเดิม)
`START_SISNT.bat` ยังใช้ SQLite ในเครื่องได้ตามปกติ
