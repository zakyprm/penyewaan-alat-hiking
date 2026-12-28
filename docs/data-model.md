# Data model

Ringkasan ERD domain penyewaan. Skema lengkap, enum, indeks dan autentikasi tersedia dalam [schema Prisma](../prisma/schema.prisma). Diagram memfokuskan entitas yang relevan terhadap bisnis.

```mermaid
erDiagram
  User o|--o{ Order : places
  User ||--o{ Session : has
  User ||--o{ Account : authenticates
  Category ||--o{ Item : groups
  Item ||--o{ ItemImage : displays
  Item ||--o{ OrderItem : rented
  Order ||--o{ OrderItem : includes
  Order ||--o{ Payment : records
  Order ||--o{ OrderCharge : assesses
  OrderItem o|--o{ OrderCharge : relates
  Order ||--o| Guarantee : secures
  Order ||--o{ OrderEvent : audits
  Order {
    string id PK
    string code UK
    string userId FK
    datetime startAt
    datetime endAt
    int rentalSubtotal
    int depositTotal
    string status
  }
  Item {
    string id PK
    string slug UK
    string categoryId FK
    int stock
    int pricePerDay
    int depositPerUnit
  }
  OrderItem {
    string id PK
    string orderId FK
    string itemId FK
    int quantity
    int lostQuantity
    int pricePerDay
    int lineTotal
  }
  Payment {
    string id PK
    string orderId FK
    string purpose
    int amount
    string status
    datetime paidAt
  }
```

- Sewa online maupun walk-in menggunakan model Order yang sama; userId opsional untuk tamu walk-in.
- OrderItem dan Order menyimpan snapshot harga/kebijakan untuk mencegah perubahan historis ketika katalog atau pengaturan diperbarui.
- Payment membedakan sewa dan deposit, denda, serta refund deposit; OrderEvent merekam riwayat aksi.
- `lostQuantity` mencatat unit yang dinyatakan hilang pada tiap baris pesanan. `OrderCharge` bertipe `KEHILANGAN` menyimpan biaya penggantian; stok fisik berkurang tanpa mengisi waktu pengembalian pesanan.
- Guarantee tidak menyimpan nomor atau foto KTP.
- Setting menyimpan kebijakan toko dan OrderCodeCounter membuat nomor urut harian.
