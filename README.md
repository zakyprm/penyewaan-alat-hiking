# Penyewaan Alat Hiking

> **Prototype fungsional / MVP portofolio · Belum diluncurkan secara komersial.**

Aplikasi web penyewaan perlengkapan hiking untuk satu toko yang menghubungkan katalog pelanggan dengan operasional admin. Pelanggan dapat mencari alat, mengecek stok pada tanggal sewa, dan membuat pesanan. Admin dapat mengelola inventaris, transaksi sewa, pengambilan, pengembalian, denda, serta jaminan.

**[Live demo](https://penyewaan-alat-hiking.vercel.app/)** · [Technical highlights](#technical-highlights) · [Screenshot](#screenshot-hasil-redesign) · [Arsitektur](#arsitektur) · [Hasil pengujian](#pengujian-dan-validasi) · [Setup lokal](#setup-lokal)

Demo publik di Vercel menggunakan inventaris contoh. Gunakan identitas simulasi dan jangan melakukan pembayaran sungguhan. Penanda demo ditampilkan pada katalog, autentikasi, checkout, dan admin. Istilah Production merujuk pada lingkungan deployment utama. Aplikasi masih merupakan proyek demonstrasi teknis dan tidak ditujukan untuk menerima transaksi komersial nyata. Foto referensi dan data simulasi tidak merepresentasikan stok toko sungguhan. Akses admin tidak dipublikasikan. Untuk mencoba alur admin, jalankan proyek secara lokal dengan akun seed milik sendiri.

[Hasil regresi terakhir sebelum merge](https://github.com/zakyprm/penyewaan-alat-hiking/actions/runs/52006337909) · [Browser smoke test](https://github.com/zakyprm/penyewaan-alat-hiking/actions/runs/52006337898)

**Next.js · TypeScript · PostgreSQL · Prisma · Vitest · Vercel**

## Technical highlights

| Masalah engineering | Implementasi & bukti |
|---|---|
| Double booking ketika beberapa pelanggan memesan stok terakhir | Transaksi PostgreSQL dengan row-level locking terurut (`FOR UPDATE`), pengecekan stok ulang di server. [Integration test 8 pemesanan bersamaan](src/server/services/orders.int.test.ts) memastikan hanya satu pemesanan untuk unit terakhir yang berhasil. |
| Ketersediaan alat dalam rentang sewa | [Sweep line / peak usage](src/lib/domain/availability.ts) menghitung pemakaian bersamaan, bukan jumlah seluruh pesanan yang beririsan. Termasuk penanganan alat yang belum dikembalikan. |
| Konsistensi proses sewa | [State machine](src/lib/domain/order-status.ts) untuk pembayaran, pengambilan, pengembalian, pembatalan, denda dan penyelesaian jaminan; harga dan kebijakan disnapshot di pesanan. |
| Privasi dan akses | [Pemeriksaan sesi dan role di server](src/server/session.ts), [kepemilikan pesanan](src/server/services/customer-orders.ts) dan validasi data. |
| Business analytics | [KPI dashboard](docs/kpi.md) memisahkan nilai pemesanan, sewa belum lunas, denda tercatat, penerimaan, deposit dan refund menurut dasar waktu yang jelas. |
| Barang hilang | [Pencatatan kehilangan](src/server/services/admin-orders.ts) mengurangi stok fisik, memakai deposit untuk menutup biaya, dan mencatat kekurangan tanpa menganggap barang telah dikembalikan. [Tes integrasi](src/server/services/return.int.test.ts) mencakup kehilangan penuh dan sebagian. |
| Quality assurance | Audit lokal terbaru: 196 unit test dan 115 tes integrasi lulus, typecheck, lint, dan build lulus. [Regression checks](.github/workflows/regression.yml) serta [browser smoke checks](.github/workflows/browser-smoke.yml) berjalan pada PR. |

**Jelajahi desain teknis:** [ERD](docs/data-model.md) · [REST API](docs/api.md) · [Definisi KPI](docs/kpi.md) · [Regression checks](.github/workflows/regression.yml).

## Screenshot hasil redesign

Katalog menampilkan baseline redesign; dashboard menampilkan KPI terbaru dengan data dummy di Preview. Semua foto dan angka merupakan contoh, bukan transaksi nyata.

### Katalog pelanggan — desktop

![Katalog alat desktop dengan filter tanggal, kategori, harga, serta foto inventaris contoh](docs/screenshots/katalog-desktop.jpg)

<details>
<summary>Lihat dashboard admin dan tampilan mobile</summary>

### Dashboard admin — desktop

![Laporan KPI dashboard admin desktop dengan data dummy: nilai pemesanan, penerimaan, denda, dan deposit](docs/screenshots/kpi-desktop.jpg)

### Tampilan mobile

<table>
  <thead>
    <tr>
      <th>Katalog pelanggan</th>
      <th>Dashboard admin</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center" valign="top"><img src="docs/screenshots/katalog-mobile.jpg" width="290" alt="Katalog pelanggan mobile: grid dua kolom, harga sewa, dan tombol filter"></td>
      <td align="center" valign="top"><img src="docs/screenshots/kpi-mobile.jpg" width="290" alt="Dashboard admin mobile: KPI nilai pemesanan, penerimaan, denda, dan deposit dengan data dummy"></td>
    </tr>
  </tbody>
</table>

*Katalog menggunakan inventaris contoh pada Production. Dashboard menggunakan data transaksi simulasi pada Preview; angka penerimaan di screenshot bukan omzet bisnis nyata. Foto katalog merupakan referensi hasil AI. Lihat [catatan screenshot](docs/screenshots/README.md) untuk konteks pengambilan gambar.*

</details>

## Latar belakang

Usaha rental perlu memastikan alat tersedia selama periode sewa, mencatat jaminan dan pembayaran, serta mengetahui status setiap pesanan sampai alat kembali. Proyek ini mengeksplorasi bagaimana alur tersebut dapat dipusatkan dalam satu aplikasi dengan aturan bisnis yang konsisten, antarmuka yang mudah digunakan, dan pemisahan data pengembangan dari data deployment utama.

**Tujuan portofolio**

- Membangun aplikasi full-stack dengan alur bisnis penyewaan yang dapat diuji dari awal hingga akhir.
- Menerapkan logika ketersediaan berbasis tanggal, kalkulasi harga, denda, dan penyelesaian jaminan.
- Menunjukkan penggunaan database relasional, autentikasi berbasis peran, REST API, dan deployment berkelanjutan.
- Mengembangkan UI responsif dan menggunakan pengujian otomatis untuk menjaga kualitas perubahan.

## Fitur utama

| Area | Fitur |
|---|---|
| Pelanggan | Katalog, pencarian, filter kategori/harga/tanggal, detail alat, cek stok, keranjang dan estimasi biaya. |
| Checkout | Pilihan deposit uang atau KTP fisik sesuai aturan alat, pembayaran di toko dan integrasi Midtrans Snap. |
| Akun | Registrasi, login, riwayat/detail pesanan sendiri, pembatalan sesuai status, bayar ulang, dan logout. |
| Inventaris admin | Kelola alat, foto, kategori, harga, stok, status aktif, serta visibilitas publik/internal. |
| Operasional sewa | Pesanan online dan sewa walk-in (termasuk pelanggan tamu dan tambah alat cepat), pencatatan pembayaran, penyerahan dan pengembalian alat. |
| Denda dan jaminan | Kalkulasi keterlambatan, denda kerusakan, Tandai Hilang tanpa mencatat pengembalian, pemotongan deposit, tagih kekurangan, dan pengembalian deposit atau KTP. |
| Dashboard | Ringkasan pesanan, unit tersewa, jadwal ambil/kembali, pesanan terlambat, nilai pemesanan, penerimaan tercatat, denda, deposit dan alat terpopuler. |
| Pelanggan dan pengaturan | Pencarian pelanggan, riwayat sewa, total denda, jam operasional, toleransi keterlambatan dan batas waktu pembayaran. |

Alur utama yang telah disimulasikan di lingkungan Preview meliputi pemilihan alat → checkout → pencatatan pembayaran di toko → pengambilan → pengembalian → penyelesaian deposit. Sewa walk-in dan pembatalan pesanan juga diuji di Preview tanpa pembayaran sungguhan.

## Redesign antarmuka

Redesign menggunakan pendekatan visual katalog outdoor dengan perhatian pada hierarki informasi, konsistensi komponen, aksesibilitas dasar, dan keterbacaan. Rancangan mengacu pada prinsip [Impeccable](https://github.com/pbakaus/impeccable) untuk menghindari tampilan generik yang kurang sesuai dengan konteks produk.

| Area | Hasil redesign |
|---|---|
| Beranda dan katalog | Tipografi editorial, warna hijau hutan, kartu alat dengan hierarki nama/kategori/harga, foto produk dan navigasi lebih terarah. |
| Detail alat dan keranjang | Tata letak informasi sewa, kontrol jumlah, tanggal, harga, stok dan ringkasan biaya yang konsisten. |
| Mobile | Kontrol sentuh, filter dalam dialog, katalog responsif dan navigasi admin melalui menu mobile. |
| Dashboard admin | Penyajian ringkasan operasional, daftar pesanan, inventaris, pelanggan dan riwayat perubahan yang lebih ringkas. |
| Foto inventaris | 15 alat publik dan 2 alat internal memiliki foto referensi fotorealistis WebP yang dihasilkan AI. Foto contoh diberi label di katalog dan detail. Foto asli yang diunggah admin tetap diprioritaskan. |

Perubahan desain dan perbaikan alur bisnis dapat ditelusuri pada [Pull Request #2](https://github.com/zakyprm/penyewaan-alat-hiking/pull/2). PR tersebut telah di-merge ke `main` setelah pengujian Preview.

## Arsitektur

```mermaid
flowchart TD
  WEB[Web Next.js] --> API[REST API v1]
  WEB --> SVC[Service layer]
  WEB --> AUTH[Better Auth]
  API --> SVC
  AUTH --> DB[(PostgreSQL / Neon)]
  SVC --> DOMAIN[Domain logic]
  SVC --> DB
  SVC --> MT[Midtrans Snap]
  MT -->|Webhook| API
  CRON[Vercel Cron] --> API
  API --> BLOB[Vercel Blob]
```

- **API-first.** Aturan bisnis di `src/server/services` diakses melalui Route Handlers `/api/v1/*` dan dipakai juga oleh halaman web. Pemisahan ini memungkinkan klien tambahan di masa depan, termasuk mobile app. Aplikasi Expo belum diimplementasikan.
- **Domain logic terisolasi.** Perhitungan harga, hari sewa, denda, ketersediaan, settlement dan transisi status berada di `src/lib/domain`, sehingga dapat diuji tanpa database.
- **Validasi bersama.** Skema Zod di `src/lib/validation` digunakan oleh form dan API.
- **Autentikasi dan otorisasi.** Better Auth mengelola sesi. Pemeriksaan role admin dan kepemilikan pesanan diterapkan di server. Pengujian Preview membuktikan akun pelanggan biasa ditolak saat mengakses halaman admin atau pesanan milik akun lain.
- **Pemisahan lingkungan.** Pengembangan lokal, Preview, dan deployment utama menggunakan konfigurasi terpisah. Integration test memakai database sementara dengan nama yang berakhiran `_test`.

### Stack teknis

| Layer | Teknologi |
|---|---|
| Framework | Next.js 16 (App Router), TypeScript |
| UI | Tailwind CSS, shadcn/ui, Lucide |
| Form dan validasi | React Hook Form, Zod |
| Data fetching dan state | TanStack Query, Zustand (keranjang di localStorage perangkat) |
| Database dan ORM | PostgreSQL, Neon, Prisma 7 |
| Autentikasi | Better Auth (email/password; Google opsional) |
| Pembayaran | Midtrans Snap |
| Penyimpanan foto | Folder lokal untuk development, Vercel Blob untuk deployment |
| Waktu | date-fns, @date-fns/tz, Asia/Jakarta |
| Testing dan CI | Vitest, PostgreSQL sementara, GitHub Actions |
| Deployment | Vercel, Neon, Vercel Cron |

## Pengujian dan validasi

### Test otomatis

Hasil audit lokal pada branch pembaruan portofolio. [Regression run PR #10](https://github.com/zakyprm/penyewaan-alat-hiking/actions/runs/52285286203) dan [browser smoke run PR #10](https://github.com/zakyprm/penyewaan-alat-hiking/actions/runs/52285286235) adalah bukti CI sebelum pembaruan dependensi ini; pemeriksaan untuk setiap PR baru dapat dilihat pada tab Checks PR tersebut. Hasil ini berlaku untuk skenario yang diuji, bukan jaminan seluruh fitur bebas masalah.

| Pengujian | Hasil |
|---|---:|
| Unit test (17 file) | 196/196 lulus |
| Integration test PostgreSQL (10 file) | 115/115 lulus |
| Total | **311/311 lulus** |
| TypeScript type check | Lulus |
| Lint dan build lokal (webpack) | Lulus |
| Browser smoke test pelanggan dan admin pada PR #10 | Lulus |
| Audit dependensi npm | 0 advisory setelah pembaruan paket |

Unit test mencakup validasi, kalkulasi harga dan denda, ketersediaan, jaminan, penyelesaian pesanan, transisi status, utilitas serta integrasi pembayaran pada level yang dapat dimock. Integration test mencakup katalog, keranjang, pesanan pelanggan, pembayaran, pesanan admin, pengembalian, sewa manual, pelanggan dan dashboard menggunakan PostgreSQL terisolasi.

Workflow [Regression checks](.github/workflows/regression.yml) menjalankan `npm test`, `npm run typecheck`, dan `npm run test:int` pada pull request menuju `main`. Workflow juga bisa dijalankan secara manual melalui GitHub Actions ketika tersedia. [Browser smoke checks](.github/workflows/browser-smoke.yml) menargetkan alur registrasi, pemesanan/checkout, isolasi pesanan antar pelanggan, pembatasan admin, KPI dan layout mobile pada PostgreSQL sementara yang terpisah. Script tidak boleh dijalankan terhadap deployment publik. Hasil di atas merupakan snapshot pengujian pada commit tersebut, sehingga status run terkini dapat berbeda.

### Regresi browser dan smoke test

| Lingkungan | Skenario yang diverifikasi |
|---|---|
| Preview | Registrasi, login/logout, pencarian, stok, keranjang, checkout, pembayaran simulasi di toko, penyerahan, pengembalian/refund simulasi, sewa manual dengan alat internal, pembatalan, CRUD alat, validasi kategori duplikat, isolasi pesanan pelanggan dan pembatasan akses admin. |
| Production (setelah merge `dc65af9`) | Beranda, seluruh 15 detail produk dan foto katalog, pencarian/filter, pengecekan stok, kalkulasi keranjang, tampilan checkout tanpa membuat pesanan, formulir autentikasi, redirect tamu, 8 modul utama admin, filter inventaris, laporan periode dan navigasi. |
| Responsif | Smoke test Production pada desktop 1280 piksel dan mobile 390 piksel. Sebanyak 16 halaman utama diuji di mobile, termasuk modul admin dan detail alat, tanpa overflow horizontal yang teramati. Checkout mobile juga diverifikasi tanpa submit. |

Smoke test Production dilakukan tanpa membuat akun, pesanan, transaksi, pembayaran/refund, atau mengubah data pelanggan, inventaris dan pengaturan toko. Keranjang sementara di browser dikosongkan kembali. Saat pemeriksaan, Production belum memiliki pesanan atau pelanggan terdaftar pada daftar admin, sehingga halaman detail keduanya tidak diuji dengan data nyata. Alur tersebut telah diperiksa memakai data dummy di Preview.

### Batasan dan kesiapan launching

Prototype ini sudah dapat didemonstrasikan, namun masih memerlukan pekerjaan berikut sebelum digunakan secara komersial.

- [ ] Data inventaris aktual, foto produk asli dan informasi toko yang terverifikasi.
- [ ] Pengujian Midtrans production secara menyeluruh, webhook dan rekonsiliasi pembayaran/refund nyata. Google OAuth dan unggah foto ke storage eksternal juga belum diuji langsung pada deployment akhir.
- [ ] Pengujian lengkap CRUD kategori dan penyimpanan pengaturan toko melalui browser.
- [ ] Audit keamanan lanjutan, rate limiting, pengendalian akses, backup/restore database, monitoring, penanganan insiden dan pengujian beban.
- [ ] Ketentuan penyewaan, privasi data pelanggan dan prosedur operasional toko yang sesuai kebutuhan bisnis.
- [ ] Uji penerimaan pengguna nyata sebelum peluncuran.

Kelulusan test yang tersedia merupakan bukti untuk skenario yang diuji. Hasil tersebut belum membuktikan kesiapan operasional komersial atau bahwa setiap potensi bug telah dieliminasi.

## Setup lokal

### Prasyarat

- Node.js ≥ 24 (lihat `.nvmrc`).
- Docker dengan Docker Compose untuk PostgreSQL lokal dan database test.

### Menjalankan aplikasi

```bash
git clone https://github.com/zakyprm/penyewaan-alat-hiking.git
cd penyewaan-alat-hiking
cp .env.example .env
```

Isi `.env` dengan konfigurasi lokal. Buat nilai `BETTER_AUTH_SECRET` acak minimal 32 karakter (misalnya menggunakan `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`), atur `SEED_ADMIN_EMAIL` dan `SEED_ADMIN_PASSWORD` sendiri, serta pastikan URL database mengarah ke PostgreSQL lokal. Jangan commit file `.env` atau menggunakan kredensial demo pada lingkungan publik.

```bash
npm ci
npm run db:up
npm run db:migrate
npm run db:seed
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Gunakan kredensial seed dari `.env` lokal untuk masuk sebagai admin.

### Menjalankan pengujian lokal

```bash
npm test
npm run db:up
npm run test:int
npm run typecheck
npm run lint
npm run build
```

Periksa `DATABASE_URL_TEST` pada `.env`. Integration test hanya boleh diarahkan ke database pengujian yang namanya berakhiran `_test`, sesuai pengaman pada test setup. Jangan arahkan test ke database Preview atau Production. Build lokal audit ini memakai `npm run build -- --webpack` karena lingkungan pengujian membatasi proses Turbopack; deployment Vercel memakai build default dan diverifikasi melalui PR.

## Deployment demo

Deployment utama menggunakan Vercel dan Neon. Perubahan melalui branch pengembangan dan pull request mendapat deployment Preview untuk diperiksa sebelum merge. Gunakan database dan secret berbeda untuk Preview dan Production. Jangan memindahkan akun atau data transaksi simulasi dari Preview ke Production.

1. Siapkan PostgreSQL di Neon dan konfigurasi connection string pooled `DATABASE_URL` pada environment Vercel yang sesuai.
2. Jika memakai foto unggahan, hubungkan Vercel Blob dengan akses Public sesuai konfigurasi project dan `src/server/storage.ts` (OIDC). Foto contoh dalam repository tidak memerlukan Blob.
3. Isi environment variables berdasarkan [`.env.example`](.env.example), termasuk secret Better Auth dan URL aplikasi yang sesuai dengan lingkungan deployment. Google OAuth, Midtrans dan cron perlu konfigurasi sendiri apabila fitur terkait akan diaktifkan. Midtrans menggunakan mode sandbox secara default; jangan aktifkan pembayaran production untuk demo portofolio.
4. Pastikan `DATABASE_URL` Preview dan Production mengarah ke branch database yang berbeda. [`vercel.json`](vercel.json) menjalankan `prisma migrate deploy` sebelum build pada kedua environment. Siapkan backup sebelum migrasi baru; jalankan seed hanya pada database demonstrasi yang memang kosong atau sengaja disiapkan untuk data contoh.
5. Cron kedaluwarsa pesanan dikonfigurasi di [`vercel.json`](vercel.json). Ketersediaan tetap harus diperiksa melalui aplikasi saat pemesanan.

## Struktur proyek

```text
src/
  app/
    (public)/             # Beranda, katalog, detail alat, keranjang
    (customer)/           # Checkout dan pesanan pelanggan
    (auth)/               # Login dan registrasi
    admin/                # Dashboard dan operasional admin
    api/v1/               # REST Route Handlers
  components/             # Komponen UI per area
  lib/
    domain/               # Logika bisnis murni
    validation/           # Skema Zod
  server/
    services/             # Orkestrasi domain dan Prisma
    auth.ts, db.ts, http.ts, storage.ts, midtrans.ts
  test/                   # Setup pengujian
prisma/
  schema.prisma
  migrations/
  seed.ts
public/images/sample-gear/ # Foto referensi inventaris dummy
.github/workflows/        # GitHub Actions
```

## Dokumentasi dan proses pengembangan

Dokumentasi requirement, desain, dan implementasi bertahap tersedia pada `.kiro/specs/penyewaan-alat-hiking/`.

- [Requirements](.kiro/specs/penyewaan-alat-hiking/requirements.md) — user story dan acceptance criteria.
- [Design](.kiro/specs/penyewaan-alat-hiking/design.md) — arsitektur, skema database, alur sewa dan keputusan desain.
- [Tasks](.kiro/specs/penyewaan-alat-hiking/tasks.md) — daftar pekerjaan implementasi.

Proyek portofolio ini dikembangkan dengan dukungan AI pair programming, termasuk Kiro dan Codex untuk implementasi, audit desain, dan pengujian. Requirement, keputusan desain, peninjauan hasil, serta persetujuan merge tetap berada dalam kendali pengembang.
