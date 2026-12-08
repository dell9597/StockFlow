# StockFlow

## Phase 08 — Frontend API integration

Dashboard, Products, Categories, Orders และ Inventory อ่านและบันทึกผ่าน REST API จริง เปิดเบราว์เซอร์สำหรับทดสอบด้วย `npm run test:browser` หลังตั้งค่าฐานและพนักงานตาม [คู่มือทดสอบผ่าน UI](docs/frontend-integration.md) รายละเอียด Phase ก่อนหน้าด้านล่างเป็นประวัติการพัฒนา

## Phase 07 — Backend API

REST API สำหรับ Categories, Products, Orders, Inventory และ Dashboard ใช้ PostgreSQL ผ่าน Prisma ดูรูปแบบ request/response วิธีตั้งค่าพนักงานทดสอบและคำสั่ง `npm run test:api` ใน [API reference](docs/api.md) ทุก endpoint รวมถึง health เปิดเฉพาะการทดสอบที่ตั้งค่าไว้ และตอบ 503 ใน production จนกว่าจะเพิ่มระบบ Authentication

## Phase 06 — Database design

ฐานข้อมูล PostgreSQL ใช้ Prisma สำหรับ schema และ migration มีตัวอย่าง 5 หมวดหมู่ 30 สินค้า และ 24 คำสั่งซื้อ อ่าน [ERD กติกาตัดสต็อก และวิธีรัน migration/seed](docs/database-erd.md) ก่อนตั้งค่า `DATABASE_URL` สำหรับฐานพัฒนา

## Phase 05 — State management

เปิดรายละเอียดสินค้าที่ `/products` แล้วเลือก **Add to cart** เปิดตะกร้าจาก header เพื่อปรับจำนวน ลบรายการ หรือดูยอดรวมจากราคาปัจจุบัน ตะกร้าร่างคงอยู่เมื่อ refresh ในแท็บเดิม ดูการแบ่ง state, query keys, persistence และวิธีทดสอบใน [State management](docs/state-management.md)

## Phase 04 — Products

เปิด `/products` แล้วเลือก **Add product** เพื่อเพิ่มสินค้า คลิกชื่อเพื่อดูรายละเอียด หรือใช้เมนูท้ายแถวเพื่อแก้ไขและลบ เลือกหัวคอลัมน์เพื่อสลับทิศทางเรียงลำดับ ช่องค้นหา หมวดหมู่ สถานะสต็อก การเรียง และเลขหน้าแชร์ผ่าน URL ได้ หนึ่งหน้ามีได้ 10 รายการ การเลือกทั้งหมดและลบหลายรายการครอบคลุมเฉพาะหน้าที่แสดง

เดโมเก็บการแก้ไขใน sessionStorage ของแท็บ ภายใต้คีย์ `stockflow.demo.products.v1` ส่วน Dashboard ใช้ snapshot ของ Phase 03 ค่า price และ cost ในสัญญาข้อมูลเป็นสตางค์ ฟอร์มรับเงินบาท SKU ตัดช่องว่างที่หัวท้ายและแปลงเป็นตัวพิมพ์ใหญ่ก่อนตรวจซ้ำ สต็อกเป็นศูนย์แสดง Out of stock ส่วนสต็อกที่มากกว่าศูนย์และไม่เกิน minStock แสดง Low stock

เมื่อเชื่อมระบบจริง ให้ส่ง API adapter ที่ใช้สัญญา `ProductRepository` แทน demoRepository ใน `src/features/products/products.tsx` ใช้หมวดหมู่จากระบบจริง ตรวจ SKU และ validation อีกครั้งฝั่งเซิร์ฟเวอร์ พร้อม unique constraint ที่ฐานข้อมูล ให้ migration และ import รับเฉพาะแหล่งข้อมูลจริงที่ได้รับอนุมัติ แยก fixture และ sessionStorage ของเดโมออกจากเส้นทางนำเข้าข้อมูล

## Phase 03 — Dashboard

หน้าแรกแสดง KPI, กราฟ Revenue และ Orders, คำสั่งซื้อล่าสุด, สินค้าขายดี และการแจ้งเตือนสต็อก ข้อมูลทั้งหมดเป็นตัวอย่าง ณ วันที่ 30 พฤศจิกายน 2026 ลิงก์ `/?range=7`, `/?range=30` และ `/?range=90` ใช้เปิดช่วงเวลาที่เลือกไว้ได้

ชนิดข้อมูลและสัญญา `DashboardSource` อยู่ใน `src/features/dashboard/types.ts` ส่วน `mock-data.ts` สร้างข้อมูลสำหรับสัญญานี้โดยตรง เมื่อเชื่อม API ให้เปลี่ยน data source ที่ส่งให้ DashboardReport โดยคงสัญญาเดิม ตัวอย่างใช้เงินบาทและเก็บยอดในหน่วยสตางค์ รายได้และอันดับขายดีนับเฉพาะคำสั่งซื้อสถานะ Paid จำนวนคำสั่งซื้อนับทุกสถานะ ส่วนจำนวนสินค้าและการแจ้งเตือนเป็นยอด ณ วันสุดท้าย เกณฑ์ตัวอย่างคือจำนวนคงเหลือน้อยกว่าหรือเท่ากับจุดแจ้งเตือนของ SKU

Phase 02 เพิ่ม UI design system และ Dashboard พร้อมเส้นทาง Products, Categories, Orders, Inventory และ Settings ทุกโมดูลใช้ layout และ navigation ร่วมกัน หน้า placeholder แสดงขอบเขตของโมดูลที่จะพัฒนาในระยะถัดไป

## เริ่มใช้งาน

ใช้ Node.js 22 ตั้งแต่ 22.18.0 และ npm 10 บน PowerShell ให้ใช้ `npm.cmd` หากเครื่องจำกัดการรันสคริปต์ PowerShell

```sh
npm ci
npm run dev
```

เปิด http://localhost:3000 เพื่อเข้าหน้า Dashboard เมนู Main navigation เปลี่ยนเป็น drawer เมื่อจอแคบกว่า 1024 พิกเซล ลิงก์ **ตรวจสอบ API** บนหน้า System status แสดงผลตามสิทธิ์ของคำขอ

## ตรวจสอบก่อนเปลี่ยน Phase

```sh
npm run typecheck
npm run lint
npm run format:check
npm test
npx playwright install chromium
npm run build
npm run test:e2e
npm start
```

หยุด dev server ก่อนใช้พอร์ตเดียวกันกับ production server ตรวจหน้าแรกและลิงก์ API ซ้ำหลังเริ่ม production server

## โครงสร้าง

| ตำแหน่ง                               | หน้าที่                                                                                                |
| ------------------------------------ | --------------------------------------------------------------------------------------------------- |
| src/app                              | App Router, layout, หน้าแรกแบบ Server Component และธีม Tailwind                                       |
| src/app/api/health/route.ts          | HTTP liveness ของโปรเซส                                                                             |
| src/components/ui                    | ส่วนแสดงผลพื้นฐานที่ใช้ร่วมกันและ components จาก shadcn/ui                                                  |
| src/features                         | แยก UI, query hooks และ form ตามฟีเจอร์                                                               |
| src/server                           | พื้นที่สำหรับ services และการเข้าถึงฐานข้อมูลฝั่งเซิร์ฟเวอร์                                                      |
| src/lib/utils.ts และ components.json | การรวมคลาส Tailwind และ alias สำหรับเพิ่ม shadcn/ui components                                         |
| tests/health.test.ts                 | Vitest ตรวจ HTTP status, headers และ response body ของ handler                                      |
| tests/home.test.tsx                  | React Testing Library ตรวจหัวเรื่องและลิงก์ของหน้าแรก                                                     |
| tests/e2e/foundation.spec.ts         | Playwright เปิดหน้าแรก ตรวจ horizontal overflow และกดลิงก์ไปยัง API จริงที่ความกว้าง 375, 768 และ 1440 พิกเซล |

ชุด E2E ใช้ Chromium และเปิด development server สำหรับฐานทดสอบโดยเฉพาะบนพอร์ต 34128 ระหว่างการทดสอบ เมื่อเปลี่ยนโค้ดให้ build ใหม่ก่อนรัน E2E ส่วน unit และ component tests รันได้ด้วย `npm test` โดยตรง

## แนวทางสำหรับ Phase ถัดไป

ติดตั้ง Zustand, TanStack Query, React Hook Form, Zod, TanStack Table และ Recharts ไว้สำหรับ feature ที่จะใช้จริง ส่วน Prisma CLI, Prisma Client, PostgreSQL adapter และ pg เตรียมไว้สำหรับ Phase ฐานข้อมูล ดูชื่อตัวแปรสำหรับการเชื่อมต่อใน `.env.example` หน้าแรกและ health endpoint รันได้โดยปล่อยค่านี้ว่าง

จัด UI และ query hooks ตาม feature ให้ Route Handlers ตรวจ input และสิทธิ์ก่อนเรียก service ฝั่งเซิร์ฟเวอร์ ให้ service เป็นเจ้าของ transaction สำหรับสร้าง order และตัด stock โดยมี database layer รับผิดชอบการเข้าถึง PostgreSQL

ใช้ TanStack Query เมื่อมีข้อมูล API ที่ต้อง cache ใน client ใช้ URL search params สำหรับการค้นหา ตัวกรอง และ pagination ใช้ local state สำหรับ UI เฉพาะ component และเพิ่ม Zustand store แยกตามหน้าที่เมื่อหลาย feature ต้องใช้ client state ร่วมกัน

Phase 1 รันได้โดยไม่ต้องตั้งค่า credentials ก่อนสร้าง schema และ migration ต้องยืนยันโมเดลคลัง หน่วยสินค้า กติกาสต็อก วงจรคำสั่งซื้อ และสิทธิ์กับเจ้าของระบบก่อน เก็บ credentials ฝั่งเซิร์ฟเวอร์ใน environment variables
