# State management ของ StockFlow

## ใครเป็นเจ้าของข้อมูล

| State                                              | เจ้าของ                                      | อายุและขอบเขต                                                                           |
| -------------------------------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------------- |
| การเปิด navigation drawer, dialog สินค้า, ข้อความแจ้งผล | React local state หรือ Radix ภายใน component | จบเมื่อ component ถูกถอดออก                                                               |
| ข้อมูลที่กำลังกรอกและ validation                        | React Hook Form ภายใน ProductForm           | จบเมื่อปิดฟอร์ม บันทึกผ่าน mutation                                                           |
| Checkbox ของตาราง                                  | ProductTable ใช้ useState                    | เฉพาะหน้าปัจจุบัน เปลี่ยน filter หรือหน้าแล้วเริ่มเลือกใหม่                                         |
| คำค้นในสารบัญโมดูล                                    | ModuleDirectory ใช้ useState                 | ช่วยหาเส้นทางภายในสารบัญที่เปิดอยู่                                                            |
| ตะกร้าร่าง                                           | Zustand store ภายใน CartProvider            | Products และ header ใช้ร่วมกันข้าม route และ refresh                                       |
| สินค้า หมวดหมู่ ราคา และรายงาน                         | TanStack Query ผ่าน provider ใน root layout  | cache ในหน่วยความจำของแอป ปัจจุบัน query function เรียก demo repository หรือ DashboardSource |
| ค้นหาสินค้า ตัวกรอง การเรียง เลขหน้า และช่วงรายงาน        | URL search params                           | แชร์ URL และเปิดซ้ำหลัง refresh ได้                                                         |

ใช้ useState สำหรับการเปลี่ยนค่าโดยตรง สถานะ dialog สินค้าใช้ discriminated union เพื่อให้เปิดได้ครั้งละหนึ่ง action หาก flow ในอนาคตมีหลาย transition ที่ต้องเปลี่ยนพร้อมกันจึงพิจารณา useReducer ส่วนเมนูและฟอร์มปัจจุบันยังมีเจ้าของอยู่ใน component เดียว

## Data flow

1. Products อ่าน URL ผ่าน useSearchParams แล้วแปลงค่าเป็น Filters ก่อนสร้าง query key เมื่อเปลี่ยน filter จะรีเซ็ตเลขหน้า Dashboard ใช้ range 7, 30 หรือ 90 วัน
2. Query function อ่าน repository และส่งผลไปยัง component การบันทึกสินค้าเรียก mutation และ invalidate กลุ่ม products ทำให้ทั้งรายการและราคาสำหรับตะกร้าถูกทำเครื่องหมาย stale และ query ที่ใช้งานอยู่โหลดใหม่
3. ผู้ใช้กด Add to cart ในรายละเอียดสินค้า Store รับเฉพาะ productId และ quantity หากมี SKU เดิมที่มี productId เดียวกันจะเพิ่มจำนวนในบรรทัดเดิม ปุ่มลบกับ Clear cart เป็นการนำบรรทัดออกอย่างชัดเจน จำนวนที่รับได้คือจำนวนเต็มบวกที่ JavaScript แทนได้อย่างแม่นยำ
4. Header ติดตามจำนวนชนิดผ่าน selector ส่วนเนื้อหา dialog ติดตาม lines และ action แยกกัน เมื่อเปิด dialog จึง query สินค้าที่อ้างถึงแล้วคูณราคาปัจจุบันกับจำนวนในหน่วยสตางค์ ถ้าสินค้าถูกลบหรือยอดเกินขอบเขตจำนวนเต็มที่ปลอดภัยจะแสดงว่ายังคิดยอดไม่ได้ ผู้ใช้ยังเอารายการออกได้
5. ตะกร้าเป็นร่าง การจองหรือตัดสต็อก การยืนยันราคา สิทธิ์ และธุรกรรมสร้าง order เป็นหน้าที่ของ service เมื่อพัฒนา checkout

## Query keys และการ render

ดู `src/lib/query-keys.ts` สำหรับ key factory และ `src/app/providers.tsx` สำหรับ QueryClient ซึ่งสร้างหนึ่งครั้งต่อการ mount ของแอปและใช้ร่วมกันข้าม client navigation

| Key                | พารามิเตอร์ที่ทำให้ cache แยกกัน                                   |
| ------------------ | ------------------------------------------------------------ |
| dashboard / report | period                                                       |
| categories / list  | รายการหมวดหมู่เดโม                                             |
| products / list    | Filters ที่ normalize แล้ว รวม page, direction และ sort         |
| products / byIds   | ชุด ID ที่ตัดซ้ำและเรียงแล้ว จึงใช้ cache เดิมได้เมื่อเปลี่ยนเฉพาะ quantity |

Dashboard เป็น snapshot เดโมที่มี staleTime 60 วินาที การแก้ product จึง invalidate เฉพาะกลุ่ม products โดยรักษาหมวดหมู่และรายงานเดิมไว้ QueryClient สร้างภายใน provider เพื่อแยก instance ระหว่างการ render ฝั่งเซิร์ฟเวอร์และระหว่าง tests

CartProvider ใช้ Zustand vanilla store ต่อ provider และ useCartStore(selector) เพื่อ subscribe เฉพาะค่าที่ component ใช้ เช่น header อ่าน lines.length ดังนั้นการแก้จำนวนในบรรทัดเดิมไม่เปลี่ยนค่าที่ header ติดตาม Subtotal เป็นค่าคำนวณตอน render ไม่ต้อง sync กับ action หรือ persist ผลรวม

## Persistence และขอบเขตเดโม

Cart ใช้ persist แบบ allowlist เฉพาะ lines ภายใต้ `stockflow.demo.cart.v1` ใน sessionStorage ของแท็บเดียวกับแค็ตตาล็อก เริ่ม SSR ด้วยตะกร้าว่างแล้ว rehydrate หลัง mount พร้อมตรวจชนิดข้อมูลและ ID ซ้ำ รูปแบบ storage ไม่มีราคา ต้นทุน ชื่อสินค้า ข้อมูลลูกค้า token หรือ credentials ส่วน query cache, UI state และฟอร์มอยู่ในหน่วยความจำ

`stockflow.demo.products.v1` เป็นที่เก็บของ mock repository จาก Phase 04 เมื่อเชื่อม API จริงให้เปลี่ยน adapter ทั้งรายการและการค้นหาตาม ID และแยก key ของตะกร้าจริงจากเดโม เมื่อเพิ่ม authentication ให้ผูกอายุ draft และ cache กับขอบเขตผู้ใช้หรือ workspace และล้างข้อมูลตอนออกจากระบบ

## วิธีตรวจ

รัน `npm test` เพื่อทดสอบ cart actions, subtotal, persistence และ query invalidation รัน `npm run build` แล้ว `npm run test:e2e` เพื่อตรวจการเพิ่มสินค้าซ้ำ เปลี่ยนหน้า รีเฟรช แก้ราคาสินค้า และล้างตะกร้าผ่าน UI
