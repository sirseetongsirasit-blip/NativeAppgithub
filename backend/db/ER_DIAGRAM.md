# Physical Bookstore Database ER Diagram (MySQL 8.4)

```mermaid
erDiagram
    users {
        INT_UNSIGNED id PK
        VARCHAR_150 full_name
        VARCHAR_255 email UK
        VARCHAR_255 password_hash
        ENUM role "customer | admin"
        VARCHAR_20 phone "NULL"
        TIMESTAMP created_at
    }

    categories {
        INT_UNSIGNED id PK
        VARCHAR_100 name UK
        VARCHAR_100 slug UK
        TIMESTAMP created_at
    }

    products {
        INT_UNSIGNED id PK
        INT_UNSIGNED category_id FK "NULL"
        VARCHAR_255 title
        VARCHAR_150 author
        VARCHAR_150 publisher "NULL"
        VARCHAR_20 isbn UK "NULL"
        TEXT description "NULL"
        DECIMAL_10_2 price "CHECK >= 0"
        INT stock "CHECK >= 0"
        VARCHAR_500 image_url "NULL"
        TINYINT_1 is_active
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    cart_items {
        INT_UNSIGNED id PK
        INT_UNSIGNED user_id FK "UK(user_id, product_id)"
        INT_UNSIGNED product_id FK "UK(user_id, product_id)"
        INT_UNSIGNED quantity "CHECK > 0"
        TIMESTAMP created_at
    }

    orders {
        INT_UNSIGNED id PK
        VARCHAR_30 order_code UK
        INT_UNSIGNED user_id FK
        DECIMAL_10_2 total_amount "CHECK >= 0"
        ENUM status "pending | paid | shipped | completed | cancelled"
        TEXT shipping_address
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    order_items {
        INT_UNSIGNED id PK
        INT_UNSIGNED order_id FK
        INT_UNSIGNED product_id FK
        INT_UNSIGNED quantity "CHECK > 0"
        DECIMAL_10_2 unit_price "CHECK >= 0"
    }

    payments {
        INT_UNSIGNED id PK
        INT_UNSIGNED order_id FK,UK
        ENUM method "cod | promptpay | mock"
        DECIMAL_10_2 amount "CHECK >= 0"
        VARCHAR_150 slip_ref "NULL"
        ENUM status "pending | verified | rejected"
        TIMESTAMP paid_at "NULL"
        TIMESTAMP created_at
    }

    categories |o--o{ products : "categorizes (ON DELETE SET NULL)"
    users ||--o{ cart_items : "owns (ON DELETE CASCADE)"
    products ||--o{ cart_items : "referenced by (ON DELETE CASCADE)"
    users ||--o{ orders : "places (ON DELETE RESTRICT)"
    orders ||--o{ order_items : "contains (ON DELETE CASCADE)"
    products ||--o{ order_items : "ordered in (ON DELETE RESTRICT)"
    orders ||--o| payments : "paid via (ON DELETE RESTRICT)"
```

## หมายเหตุการออกแบบความสัมพันธ์และข้อกำหนดสำคัญ

- **การอ้างอิงประเภทคีย์ (`INT UNSIGNED`)**: คอลัมน์ `id` (PK) และ `*_id` (FK) ทุกตารางใช้ชนิด `INT UNSIGNED` ตรงกันทั้งหมด
- **`products` กับ `categories` (`|o--o{`)**: `products.category_id` อนุญาตให้เป็น `NULL` (`ON DELETE SET NULL`) หนังสือหนึ่งเล่มจึงสังกัด 0 หรือ 1 หมวดหมู่
- **`cart_items`**: เก็บเฉพาะ `user_id`, `product_id`, `quantity` (`UNIQUE (user_id, product_id)`) โดย **ไม่เก็บราคา** เพื่อให้ฝั่ง backend คำนวณราคาจาก `products.price` ณ เวลาสั่งซื้อเท่านั้น
- **`order_items`**: เก็บ `unit_price` (`DECIMAL(10,2)`) เพื่อล็อกราคาต่อเล่ม ณ วันที่สั่งซื้อ แม้ว่าราคาหนังสือใน `products` จะเปลี่ยนในภายหลัง
- **`orders` กับ `payments` (`||--o|`) และกรณี Payment ถูก `rejected`**:
  - เนื่องจาก `payments.order_id` มีข้อจำกัด `UNIQUE` ทำให้ 1 คำสั่งซื้อมีได้ไม่เกิน 1 แถวใน `payments`
  - หากการชำระเงินถูกปฏิเสธ (`status = 'rejected'`) และผู้ใช้ส่งหลักฐาน/ชำระเงินใหม่ ระบบต้องใช้คำสั่ง **`UPDATE` แถวเดิมในตาราง `payments`** (เช่น อัปเดต `method`, `amount`, `slip_ref`, รีเซ็ต `status = 'pending'`, `paid_at = NULL`) แทนการ `INSERT` แถวใหม่
