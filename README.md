# NativeApp-08 — ร้านขายหนังสือเล่ม (Physical Books E-Commerce)

โปรเจกต์แอปพลิเคชันร้านขายหนังสือเล่ม แยกส่วน Frontend (Expo Go + React Native + TypeScript) และ Backend API (Node.js + Express + TypeScript + MySQL 8.4 บน Docker)

## โครงสร้างโปรเจกต์

- `backend/` — REST API (Express + TypeScript) และสคริปต์ฐานข้อมูล `backend/db/init.sql`
- `frontend/` — แอปมือถือ Expo Go (React Native + TypeScript)
- `compose.yaml` — Docker Compose สำหรับ `db` (MySQL 8.4), `adminer` และ `backend`

---

## วิธีติดตั้งและใช้งาน (Quick Start)

### 1. เตรียมไฟล์ `.env` ทั้งที่ Root และ `frontend/`

คัดลอกไฟล์ตัวอย่างเป็น `.env` ในทั้งสองตำแหน่ง:

```powershell
# ที่ Root ของโปรเจกต์
Copy-Item .env.example .env

# ที่โฟลเดอร์ frontend
Copy-Item frontend\.env.example frontend\.env
```

- ในไฟล์ `.env` ที่ Root: เปลี่ยนค่า `MYSQL_ROOT_PASSWORD` และ `DB_PASSWORD` จากค่าตัวอย่าง (`change_me_*`) เป็นรหัสผ่านสำหรับใช้งานจริง
- ในไฟล์ `frontend/.env`: เปลี่ยน `EXPO_PUBLIC_API_URL` เป็น **IPv4 ของเครื่องที่รัน Docker** (เช่น `http://192.168.1.100:3000`) เพื่อให้มือถือในเครือข่ายเดียวกันเรียก API ได้ หรือใช้ `http://127.0.0.1:3000` หากต่อสาย USB กับ Android แล้วรัน `adb reverse tcp:3000 tcp:3000`

### 2. รัน Backend และ MySQL ด้วย Docker Compose

```powershell
docker compose up -d --build
```

ตรวจสอบสถานะ Backend และฐานข้อมูลที่ `/api/health`:

```powershell
curl.exe http://127.0.0.1:3000/api/health
```

หากพร้อมใช้งาน จะได้ผลลัพธ์ `{"status":"ok","database":"connected"}` (สามารถเปิด Adminer ได้ที่ `http://127.0.0.1:8082`)

### 3. ติดตั้ง Dependencies และรัน Frontend บน Expo Go

```powershell
cd frontend
npm install
npx expo start -c
```

สแกน QR Code ผ่านแอป **Expo Go** บนมือถือเพื่อเปิดใช้งานแอป
