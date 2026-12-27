import { Ban } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import { GuaranteeStatusBadge, OrderStatusBadge, PaymentStatusBadge } from "@/components/order/status-badge";
import { OrderTimeline } from "@/components/order/order-timeline";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toWibLocal } from "@/lib/datetime-local";
import { formatDateTime, formatRupiah } from "@/lib/format";
import type { AdminOrderDetail } from "@/server/services/admin-orders";
import { ActionButtons } from "./action-buttons";
import { EventLog } from "./event-log";
import { PaymentForm } from "./payment-form";
import { SettlementPanel } from "./settlement-panel";

const CHANNEL_LABEL: Record<string, string> = { MIDTRANS: "Midtrans", TUNAI: "Tunai", TRANSFER: "Transfer", QRIS: "QRIS" };
const PAYMENT_STATUS_LABEL: Record<string, string> = { MENUNGGU: "Menunggu", LUNAS: "Lunas", GAGAL: "Gagal", KEDALUWARSA: "Kedaluwarsa" };

export function AdminOrderDetailView({ order }: { order: AdminOrderDetail }) {
  const stockSchedule = new URLSearchParams({ start: toWibLocal(order.startAt), end: toWibLocal(order.endAt) });

  return (
    <div className="grid gap-6">
      <PageHeader
        title={order.code}
        description={`Dibuat ${formatDateTime(order.createdAt)} · ${order.source === "ONLINE" ? "Online" : "Walk-in"}`}
        actions={
          <>
            <OrderStatusBadge status={order.status} />
            <ActionButtons order={order} />
          </>
        }
      />

      <Card>
        <CardContent className="py-1">
          <OrderTimeline status={order.status} paymentMethod={order.paymentMethod} />
        </CardContent>
      </Card>

      {order.status === "DIBATALKAN" && order.cancelReason && (
        <p className="flex items-center gap-2 rounded-lg bg-danger-muted px-4 py-3 text-sm text-destructive">
          <Ban className="size-4 shrink-0" aria-hidden="true" />
          Alasan: {order.cancelReason}
        </p>
      )}

      <div className="grid min-w-0 items-start gap-6 xl:grid-cols-3">
        <div className="grid min-w-0 gap-6 xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Pelanggan</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-1 text-sm wrap-anywhere">
              {order.customer ? (
                <Link className="w-fit font-semibold text-primary underline underline-offset-4" href={`/admin/pelanggan/${order.customer.id}`}>
                  {order.customerName}
                </Link>
              ) : <p className="font-medium">{order.customerName}</p>}
              <p className="text-muted-foreground">{order.customerPhone}</p>
              {order.customer && <p className="text-muted-foreground">Akun: {order.customer.email}</p>}
              {!order.customer && <p className="text-muted-foreground">Tamu (walk-in tanpa akun)</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Alat</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div><dt className="text-muted-foreground">Waktu ambil</dt><dd className="font-medium">{formatDateTime(order.startAt)}</dd></div>
                <div><dt className="text-muted-foreground">Batas pengembalian</dt><dd className="font-medium">{formatDateTime(order.endAt)}</dd></div>
              </dl>
              <Link href={`/admin/alat?${stockSchedule}`} className="w-fit text-sm font-medium text-primary underline underline-offset-4">
                Cek stok pada jadwal ini
              </Link>
              <ul className="divide-y border-t">
                {order.items.map((i) => (
                  <li key={i.id} className="grid gap-1 py-3 text-sm sm:grid-cols-[1fr_auto] sm:items-center">
                    <div>
                      <p className="font-medium">{i.itemName}</p>
                      <p className="text-muted-foreground">
                        {formatRupiah(i.pricePerDay)} × {order.rentalDays} hari × {i.quantity}
                      </p>
                      {i.lostQuantity > 0 && <p className="text-destructive">{i.lostQuantity} unit hilang</p>}
                    </div>
                    <p className="font-semibold tabular-nums">{formatRupiah(i.lineTotal)}</p>
                  </li>
                ))}
              </ul>
              <dl className="grid gap-1 border-t pt-3 text-sm">
                <Row label="Biaya sewa" value={formatRupiah(order.rentalSubtotal)} />
                {order.depositTotal > 0 && <Row label="Deposit jaminan" value={formatRupiah(order.depositTotal)} />}
                {order.charges.map((c) => (
                  <Row key={c.id} label={c.note ?? c.type} value={formatRupiah(c.amount)} destructive />
                ))}
                <Row label="Total" value={formatRupiah(order.totalDue)} strong />
              </dl>
              {order.note && <p className="text-sm text-muted-foreground">Catatan pelanggan: {order.note}</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Riwayat</CardTitle>
            </CardHeader>
            <CardContent>
              <EventLog events={order.events} />
            </CardContent>
          </Card>
        </div>

        <div className="grid min-w-0 gap-6">
          {(order.status === "DIKEMBALIKAN" || order.status === "HILANG") && <SettlementPanel order={order} />}

          <Card>
            <CardHeader className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>Pembayaran</CardTitle>
              {order.status !== "DIBATALKAN" && order.status !== "SELESAI" && (
                <PaymentForm orderId={order.id} defaultPurpose={order.rentalPaid ? "DENDA" : "SEWA_DAN_DEPOSIT"} />
              )}
            </CardHeader>
            <CardContent className="grid gap-3">
              {order.status === "DIBATALKAN" && !order.rentalPaid ? (
                <p className="font-medium">Penagihan dihentikan karena pesanan dibatalkan.</p>
              ) : (
                <PaymentStatusBadge paid={order.rentalPaid} />
              )}
              {order.items.some((item) => item.lostQuantity > 0) && order.guaranteeType === "DEPOSIT" && (
                <p className="text-sm">Deposit terpakai: {formatRupiah(order.coveredByDeposit)}</p>
              )}
              {order.outstandingCharges > 0 && (
                <p className="text-sm text-destructive">Sisa tagihan: {formatRupiah(order.outstandingCharges)}</p>
              )}
              {order.payments.length === 0 ? (
                <p className="text-sm text-muted-foreground">Belum ada pembayaran tercatat.</p>
              ) : (
                <ul className="grid gap-2 text-sm">
                  {order.payments.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-2 rounded-lg bg-muted px-3 py-2">
                      <div>
                        <p>{p.purpose === "REFUND_DEPOSIT" ? "Pengembalian deposit" : p.purpose === "DENDA" ? "Denda" : "Sewa dan deposit"} · {CHANNEL_LABEL[p.channel]}</p>
                        <p className="text-xs text-muted-foreground">
                          {PAYMENT_STATUS_LABEL[p.status]} · {formatDateTime(p.createdAt)}
                        </p>
                      </div>
                      <p className="font-medium tabular-nums">{p.purpose === "REFUND_DEPOSIT" ? "−" : ""}{formatRupiah(p.amount)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Jaminan</CardTitle>
            </CardHeader>
            <CardContent>
              <GuaranteeStatusBadge type={order.guaranteeType} status={order.guaranteeStatus} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, strong, destructive }: { label: string; value: string; strong?: boolean; destructive?: boolean }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-1">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={strong ? "font-semibold tabular-nums" : destructive ? "text-destructive tabular-nums" : "tabular-nums"}>{value}</dd>
    </div>
  );
}
