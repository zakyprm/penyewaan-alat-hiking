# Definisi KPI dashboard

Dashboard operasional bukan laporan laba-rugi atau rekonsiliasi rekening. Semua nominal dalam Rupiah integer; data pada demo adalah simulasi. Filter tanggal menggunakan WIB dan disimpan sebagai waktu UTC.

| KPI | Perhitungan | Dasar waktu |
|---|---|---|
| Nilai pemesanan | Jumlah `Order.rentalSubtotal` untuk pesanan yang saat ini tidak batal | `Order.createdAt` dalam periode |
| Sewa belum lunas | Subtotal pesanan nonbatal yang belum memiliki pembayaran sewa dan deposit berstatus LUNAS; jumlah pesanan juga ditampilkan. Tidak termasuk deposit atau denda | Pesanan dibuat dalam periode, status saat ini |
| Denda tercatat | Jumlah `OrderCharge.amount`, termasuk denda telat, kerusakan, kehilangan | `OrderCharge.createdAt` dalam periode |
| Penerimaan tercatat | Jumlah pembayaran LUNAS dengan tujuan SEWA_DAN_DEPOSIT atau DENDA. Termasuk deposit; tidak dikurangi refund | `Payment.paidAt` dalam periode |
| Pembayaran sewa | Pembayaran SEWA_DAN_DEPOSIT dikurangi bagian deposit berdasarkan snapshot pesanan | `Payment.paidAt` |
| Denda dibayar langsung | Pembayaran LUNAS bertujuan DENDA (bukan denda yang dipotong dari deposit) | `Payment.paidAt` |
| Deposit masuk | Bagian deposit dalam pembayaran SEWA_DAN_DEPOSIT, maksimum nominal pembayaran | `Payment.paidAt` |
| Deposit dikembalikan | Pembayaran LUNAS dengan tujuan REFUND_DEPOSIT, dicatat sebagai arus keluar | `Payment.paidAt` |
| Unit sedang disewa | Jumlah unit pada pesanan DIAMBIL | Status sekarang, tidak dibatasi periode |
| Alat paling sering dipesan | Lima grup item dan snapshot nama dengan jumlah baris pesanan terbanyak, nonbatal | Tanggal pesanan dibuat |

Nilai pemesanan bukan penerimaan. Pembayaran pesanan periode sebelumnya bisa masuk pada periode sekarang. Pembayaran yang tercatat untuk pesanan yang kemudian batal tetap termasuk arus masuk tercatat; refund sewa manual di luar sistem tidak tercakup. Potongan denda dari deposit tidak dihitung sebagai uang masuk baru. Tidak menghitung saldo deposit historis, pengakuan pendapatan akuntansi, laba, atau rekonsiliasi bank.

Contoh: sewa Rp100.000 dan deposit Rp100.000 dengan pembayaran penuh menghasilkan nilai pemesanan Rp100.000, penerimaan Rp200.000 (sewa Rp100.000 + deposit Rp100.000), dan tagihan sewa belum lunas Rp0. Refund deposit Rp100.000 dicatat sebagai arus keluar terpisah.

Implementasi dan test: [dashboard service](../src/server/services/dashboard.ts), [integration tests](../src/server/services/dashboard.int.test.ts).
