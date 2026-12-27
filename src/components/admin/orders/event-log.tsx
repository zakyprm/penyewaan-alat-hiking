import { formatDateTime, formatRupiah } from "@/lib/format";
import type { AdminOrderDetail } from "@/server/services/admin-orders";

const EVENT_LABEL: Record<string, string> = {
  ORDER_CREATED: "Pesanan dibuat",
  STATUS_CHANGED: "Status diubah",
  PAYMENT_STARTED: "Transaksi Midtrans dibuat",
  PAYMENT_RECORDED: "Pembayaran dicatat",
  PAYMENT_FAILED: "Pembayaran gagal/kedaluwarsa",
  PAYMENT_NEEDS_REFUND: "Perlu refund manual",
  PAYMENT_AMOUNT_MISMATCH: "Nominal notifikasi tidak sesuai",
  GUARANTEE_RECEIVED: "Jaminan KTP diterima",
  GUARANTEE_RETURNED: "Jaminan KTP dikembalikan",
  ITEM_LOSS_REPORTED: "Kehilangan alat dicatat",
  CHARGE_ADDED: "Denda ditambahkan",
};

const FIELDS: Record<string, string> = {
  status: "Status", source: "Sumber", paymentMethod: "Pembayaran", guaranteeType: "Jaminan",
  from: "Dari", to: "Menjadi", reason: "Alasan", note: "Catatan", channel: "Kanal",
  lateDays: "Hari terlambat", lateFine: "Denda keterlambatan", manualCharges: "Denda tambahan",
  stockBefore: "Stok fisik sebelumnya", stockAfter: "Stok fisik sesudahnya",
  itemName: "Alat", coveredByDeposit: "Deposit terpakai", amountToCollect: "Sisa tagihan",
  amount: "Jumlah", purpose: "Tujuan", type: "Jenis", quantity: "Jumlah unit",
};

const VALUES: Record<string, string> = {
  TUNAI: "Tunai", TRANSFER: "Transfer", REFUND_DEPOSIT: "Pengembalian deposit", DENDA: "Denda",
  SEWA_DAN_DEPOSIT: "Sewa dan deposit", ONLINE: "Online", WALK_IN: "Langsung di toko", BAYAR_DI_TOKO: "Bayar di toko",
  DEPOSIT: "Deposit uang", KTP: "KTP", DIKONFIRMASI: "Dikonfirmasi", DIAMBIL: "Diambil",
  DIKEMBALIKAN: "Dikembalikan", HILANG: "Hilang", SELESAI: "Selesai", DIBATALKAN: "Dibatalkan",
  MENUNGGU_PEMBAYARAN: "Menunggu pembayaran",
};

function describeField(key: string, value: unknown) {
  const label = FIELDS[key] ?? key.replace(/([A-Z])/g, " $1").trim();
  if (typeof value === "number" && ["amount", "lateFine", "coveredByDeposit", "amountToCollect"].includes(key)) return `${label}: ${formatRupiah(value)}`;
  const text = typeof value === "string" && Object.hasOwn(VALUES, value) ? VALUES[value] : String(value);
  return `${label}: ${text}`;
}

/** Riwayat pesanan (Req 14.4). */
export function EventLog({ events }: { events: AdminOrderDetail["events"] }) {
  if (events.length === 0) return <p className="text-sm text-muted-foreground">Belum ada riwayat.</p>;

  return (
    <ol className="grid gap-3">
      {events.map((e) => (
        <li key={e.id} className="grid gap-0.5 border-l-2 border-border pl-3 text-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-medium">{EVENT_LABEL[e.type] ?? e.type}</span>
            <span className="text-xs text-muted-foreground">{formatDateTime(e.createdAt)}</span>
          </div>
          {e.data !== null && (
            <p className="text-xs text-muted-foreground">
              {Object.entries(e.data as Record<string, unknown>)
                .map(([key, value]) => describeField(key, value))
                .join(" · ")}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
