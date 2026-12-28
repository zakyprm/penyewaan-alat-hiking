# API v1 — ringkasan

REST Route Handlers berada pada [src/app/api/v1](../src/app/api/v1). Detail kontrak, skema dan alur tersedia pada [design spec](../.kiro/specs/penyewaan-alat-hiking/design.md) dan `src/lib/validation`. Dokumentasi ini memilih endpoint inti, bukan daftar OpenAPI lengkap.

| Metode & path | Akses | Kegunaan |
|---|---|---|
| GET /api/v1/items | Publik | Katalog |
| GET /api/v1/items/:slug/availability | Publik | Ketersediaan berdasarkan `start` dan `end` |
| POST /api/v1/quote | Publik | Estimasi keranjang validasi stok dan jaminan |
| GET /api/v1/orders | Sesi pelanggan | Daftar pesanan milik akun sendiri |
| GET /api/v1/orders/:code | Sesi pelanggan | Detail pesanan sendiri |
| POST /api/v1/orders | Sesi pelanggan | Checkout, harga dihitung ulang oleh server |
| GET /api/v1/admin/dashboard | Admin | Ringkasan dashboard dengan query `from`, `to` opsional |
| POST /api/v1/admin/orders/:id/loss | Admin | Catat unit hilang, biaya penggantian, pemakaian deposit, dan sisa tagihan tanpa mencatat pengembalian |

Format sukses: `{"data": ...}`. Error: `{"error":{"code":"STOK_TIDAK_CUKUP","message":"...","details":...}}`. Endpoint tertutup memakai sesi cookie atau bearer token; error 401 tanpa sesi dan 403 jika bukan admin. Akses ke pesanan milik akun lain ditanggapi seperti tidak ditemukan (404). POST body JSON divalidasi dengan Zod. Waktu filter lokal menggunakan WIB.

`POST /api/v1/admin/orders/:id/loss` menerima `orderItemId`, `quantity`, `previousLostQuantity`, `amount` (Rupiah), dan `note`. Server mengurangi stok fisik sesuai unit hilang dan menyimpan biaya kehilangan. Pesanan berstatus `HILANG` tidak dianggap sudah dikembalikan; kekurangan setelah deposit tetap tercatat sebagai tagihan.

Contoh read-only di local development:

```sh
curl 'http://localhost:3000/api/v1/items/lampu-tenda/availability?start=2027-01-01T09%3A00&end=2027-01-02T09%3A00'
```

Gunakan tanggal masa depan yang valid dan sesuai jam operasional. Jangan kirim pembayaran atau data pribadi ke demo publik.

Untuk definisi response dashboard terbaru lihat [KPI](kpi.md).
