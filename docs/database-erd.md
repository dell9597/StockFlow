# StockFlow — Database design

## ข้อตกลงด้านยอดเงินและประวัติการขาย

- ใช้สกุลเงิน THB เท่านั้น จำนวนเงินใน PostgreSQL เก็บเป็นบาทด้วยชนิด NUMERIC ที่มีทศนิยมสองตำแหน่ง และใช้ Decimal ใน Prisma ตัวอย่างเช่น 249.50 บาทตรงกับ 24950 สตางค์ในสัญญา frontend เดิม
- OrderItem เก็บชื่อสินค้า SKU และราคาต่อหน่วย ณ เวลาขายเป็น snapshot การเปลี่ยนชื่อ SKU หรือราคาของ Product ภายหลังจึงยังแสดงรายการขายเดิมได้ถูกต้อง
- ยอดของ Order เท่ากับผลรวมจำนวนหน่วยคูณราคาขณะขายของทุกรายการ ขอบเขตนี้ยังไม่รวมภาษี ส่วนลด หรือค่าจัดส่ง
- สินค้าที่เคยขายให้เปลี่ยนสถานะเป็น Inactive และคงความสัมพันธ์จาก OrderItem ไปยัง Product โดยกำหนด foreign key ให้ป้องกันการลบสินค้าที่มีรายการขายอ้างถึง

## ความสัมพันธ์

ระบบมีองค์กรเดียวและคลังเดียว SKU ระบุสินค้าได้ทั่วระบบ ยอดคงเหลืออยู่ที่ Product.stock ส่วน User คือพนักงานที่สร้างคำสั่งซื้อ ยกเลิก หรือบันทึกความเคลื่อนไหว ชื่อลูกค้าเก็บที่ Order.customerName

```mermaid
erDiagram
    Category ||--o{ Product : contains
    User ||--o{ Order : creates
    User o|--o{ Order : cancels
    Order ||--|{ OrderItem : contains
    Product ||--o{ OrderItem : sold_as
    Product ||--o{ StockMovement : ledger
    User ||--o{ StockMovement : records
    OrderItem o|--o{ StockMovement : sale_or_reversal
    Product {
        uuid id PK
        string sku UK
        uuid categoryId FK
        decimal price
        decimal cost
        int stock
        int minStock
    }
    Order {
        uuid id PK
        string number UK
        string customerName
        uuid createdById FK
        uuid cancelledById FK
        enum status
    }
    OrderItem {
        uuid id PK
        uuid orderId FK
        uuid productId FK
        string sku
        string name
        decimal unitPrice
        int quantity
    }
    StockMovement {
        uuid id PK
        uuid actorId FK
        uuid productId FK
        uuid orderItemId FK
        enum type
        int quantityDelta
    }
```

ทุก model ใช้ UUID primary key, createdAt และ updatedAt แบบ timestamptz ชื่อหมวดหมู่ อีเมลพนักงาน SKU และเลขคำสั่งซื้อมี unique constraint โดยอีเมลเป็นตัวพิมพ์เล็กและ SKU เป็นตัวพิมพ์ใหญ่ ดัชนีรองรับการค้นสินค้าตามหมวด การเรียงตามเวลา และการอ่าน ledger ตามสินค้า บรรทัดของ order เดียวกันรวมสินค้าเดียวกันเป็นหนึ่งรายการ

## การสร้างและยกเลิก order

1. ภายใน transaction เดียว สร้าง Order สถานะ PENDING แล้วเพิ่ม OrderItem อย่างน้อยหนึ่งบรรทัด เรียงตาม productId ก่อนเขียนเมื่อมีหลายสินค้าเพื่อลดโอกาส deadlock ส่ง SKU ชื่อและราคาให้ Prisma ตามชนิดข้อมูลของ client โดย trigger จะอ่านค่าจริงจากแถว Product ที่ล็อกไว้และบันทึก snapshot
2. การเพิ่มบรรทัดสร้าง SALE และลด stock ทันที หากสินค้า inactive หรือจำนวนไม่พอ PostgreSQL ปฏิเสธการเขียน ให้ rollback ทั้ง transaction ก่อนตอบผู้ใช้ deferred constraint ป้องกัน commit order เปล่า
3. เส้นทางปกติคือ PENDING → PROCESSING → PAID ส่วน PENDING และ PROCESSING ยกเลิกไป CANCELLED ได้พร้อม cancelledById ฐานข้อมูลบันทึก CANCELLATION ตามจำนวนของแต่ละบรรทัด การส่งสถานะเดิมซ้ำไม่สร้าง movement เพิ่ม PAID และ CANCELLED เป็นสถานะสุดท้าย
4. รับสินค้าโดยเพิ่ม RECEIPT จำนวนบวก ส่วน ADJUSTMENT เป็นจำนวนบวกหรือลบที่ไม่ใช่ศูนย์ ใส่เหตุผลใน note เมื่อปรับยอด ทุก movement ปรับยอดด้วย atomic UPDATE ห้ามแก้ย้อนหลังหรือลบ ledger และ OrderItem หากเกิด deadlock ให้ caller retry ทั้ง transaction

Composite FK ของ StockMovement ผูก orderItemId และ productId ให้ตรงกับบรรทัดที่ขาย และ unique key ของ orderItemId กับ type ป้องกันการตัดหรือคืนซ้ำ ยอดรวมคำนวณด้วย `SUM(quantity * "unitPrice")` ตาม orderId เพื่อคงแหล่งข้อมูลเดียว ราคาใช้ NUMERIC(14,2)

## ติดตั้งและตรวจสอบ

ตั้ง `DATABASE_URL` ใน environment ของ process โดยใช้ PostgreSQL URL และฐานพัฒนาแยก การใส่ค่าใน `.env.example` อย่างเดียวไม่ได้ส่งค่าให้ CLI จากนั้นรัน

```sh
npm run db:generate
npm run db:migrate
npm run db:seed
npm run db:verify
```

Seed สร้างตัวอย่างเฉพาะเมื่อฐานแอปว่างใน transaction เดียว และข้ามเมื่อพบเลข order ตัวอย่างครบทั้งชุด การ migrate ฐานใช้งานจริงใช้เฉพาะ migration ส่วน seed และ verify ออกแบบมาสำหรับฐานพัฒนา การตรวจ integrity ใช้ฐานที่ seed แล้ว โดย rollback กรณีทดสอบที่แก้ข้อมูล และสร้าง schema ชั่วคราวสำหรับการแข่งขันซื้อสินค้าชิ้นสุดท้าย ผู้ใช้ฐานทดสอบต้องมีสิทธิ์สร้าง schema

Prisma migrate diff ตรวจส่วนที่ Prisma อธิบายได้ ส่วน trigger, CHECK และ deferred constraint อยู่ใน migration SQL และทดสอบพฤติกรรมกับ PostgreSQL โดยตรง หน้าจอ Products และ Dashboard ยังใช้ adapter เดโมตามขอบเขตของ Phase นี้
