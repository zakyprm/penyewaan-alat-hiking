import { ArrowRight, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toWibLocal } from "@/lib/datetime-local";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { dashboardQuerySchema } from "@/lib/validation/dashboard-query";
import { defaultPeriod, getDashboard, type DashboardOrderRow } from "@/server/services/dashboard";
import { requireAdminPage } from "@/server/session";

export const metadata: Metadata = { title: "Dashboard" };

const STATUS_LABEL: Record<string, string> = {
  MENUNGGU_PEMBAYARAN: "Menunggu Pembayaran",
  DIKONFIRMASI: "Dikonfirmasi",
  DIAMBIL: "Diambil",
  HILANG: "Hilang",
  DIKEMBALIKAN: "Dikembalikan",
  SELESAI: "Selesai",
  DIBATALKAN: "Dibatalkan",
};
const STATUS_ORDER = ["MENUNGGU_PEMBAYARAN", "DIKONFIRMASI", "DIAMBIL", "HILANG", "DIKEMBALIKAN", "SELESAI", "DIBATALKAN"];

export default async function AdminDashboardPage({ searchParams }: PageProps<"/admin">) {
  await requireAdminPage();
  const query = dashboardQuerySchema.parse(await searchParams);
  const fallback = defaultPeriod();
  const period = query.from && query.to && query.to.getTime() > query.from.getTime() ? { from: query.from, to: query.to } : fallback;
  const data = await getDashboard(period);

  const peak = Math.max(1, ...data.topItems.map((item) => item.timesRented));

  return (
    <div className="grid min-w-0 gap-10">
      <section className="grid min-w-0 gap-5">
        <PageHeader
          title="Dashboard"
          description={`${data.itemsCurrentlyRented} unit sedang disewa`}
          actions={
            <Button asChild className="min-h-11">
              <Link href="/admin/pesanan/baru"><Plus aria-hidden="true" /> Sewa manual</Link>
            </Button>
          }
        />
        {!data.lateOrders.length && !data.pickupsToday.length && !data.returnsToday.length ? (
          <p className="border-l-2 border-primary pl-4 text-sm">Tidak ada pesanan terlambat. Jadwal pengambilan dan pengembalian hari ini kosong.</p>
        ) : (
          <div className="grid min-w-0 gap-4 md:grid-cols-3">
            <Agenda title="Terlambat" orders={data.lateOrders} dateField="endAt" empty="Tidak ada pesanan terlambat." urgent />
            <Agenda title="Ambil hari ini" orders={data.pickupsToday} dateField="startAt" empty="Tidak ada jadwal pengambilan." />
            <Agenda title="Kembali hari ini" orders={data.returnsToday} dateField="endAt" empty="Tidak ada jadwal pengembalian." />
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Semua pesanan</h2>
        <ul className="grid divide-y border-y border-primary/30 sm:grid-cols-2 sm:gap-x-8 xl:grid-cols-3">
          {STATUS_ORDER.map((status) => (
            <li key={status}>
              <Link href={`/admin/pesanan?status=${status}`} className="flex min-h-12 items-center justify-between gap-3 py-3 text-sm hover:bg-secondary">
                <span className="text-muted-foreground">{STATUS_LABEL[status]}</span>
                <span className="flex items-center gap-3 text-lg font-semibold tabular-nums">
                  {data.statusCounts[status] ?? 0}
                  <ArrowRight className="size-4 text-primary" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid min-w-0 gap-5 border-t pt-6">
        <h2 className="text-xl font-semibold">Laporan periode</h2>
        <form className="flex flex-wrap items-end gap-3" role="search">
          <div className="grid min-w-0 w-full gap-1.5 sm:w-auto">
            <Label htmlFor="from">Dari (WIB)</Label>
            <Input id="from" name="from" type="datetime-local" defaultValue={toWibLocal(period.from)} className="bg-card" />
          </div>
          <div className="grid min-w-0 w-full gap-1.5 sm:w-auto">
            <Label htmlFor="to">Sampai (WIB)</Label>
            <Input id="to" name="to" type="datetime-local" defaultValue={toWibLocal(period.to)} className="bg-card" />
          </div>
          <button type="submit" className="min-h-11 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 px-3 text-sm font-medium">
            Terapkan
          </button>
          <Link href="/admin" className="text-sm text-muted-foreground underline-offset-2 hover:underline">
            Kembali ke 30 hari terakhir
          </Link>
        </form>
        <div className="grid min-w-0 gap-5 sm:grid-cols-2">
          <section aria-label="Nilai pemesanan" className="min-w-0 border-t-2 border-primary pt-4">
            <h3 className="font-semibold">Nilai pemesanan</h3>
            <p className="mt-1 text-sm text-muted-foreground">Pesanan nonbatal yang dibuat dalam periode ini.</p>
            <p className="mt-4 text-3xl font-semibold tracking-tight wrap-anywhere tabular-nums text-primary">{formatRupiah(data.bookings.rentalValue)}</p>
            <dl className="mt-4 grid gap-3 border-t pt-4 text-sm tabular-nums">
              <KpiRow label={`Sewa belum lunas (${data.bookings.unpaidCount} pesanan)`} amount={data.bookings.unpaidRentalValue} />
              <KpiRow label="Denda tercatat" amount={data.bookings.assessedFines} />
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">Sewa belum lunas menurut status saat ini; denda berdasarkan tanggal dicatat. Deposit tidak termasuk.</p>
          </section>
          <section aria-label="Penerimaan tercatat" className="min-w-0 bg-primary p-5 text-primary-foreground sm:p-6">
            <h3 className="font-semibold">Penerimaan tercatat</h3>
            <p className="mt-1 text-sm">Pembayaran lunas berdasarkan tanggal pencatatan.</p>
            <p className="mt-4 text-3xl font-semibold tracking-tight wrap-anywhere tabular-nums">{formatRupiah(data.recordedCash.totalReceived)}</p>
            <dl className="mt-4 grid gap-2 border-t border-white/30 pt-4 text-sm tabular-nums">
              <KpiRow label="Pembayaran sewa" amount={data.recordedCash.rentalReceived} />
              <KpiRow label="Denda dibayar langsung" amount={data.recordedCash.finesReceived} />
              <KpiRow label="Deposit masuk" amount={data.recordedCash.depositsReceived} />
              <div className="mt-2 border-t border-white/30 pt-3"><KpiRow label="Deposit dikembalikan (arus keluar)" amount={data.recordedCash.depositsRefunded} /></div>
            </dl>
            <p className="mt-3 text-xs">Penerimaan bruto termasuk deposit; bukan omzet bersih. Refund di luar sistem tidak tercakup.</p>
          </section>
        </div>
        <div className="grid min-w-0 gap-6 border-t pt-5">
          <div className="min-w-0">
            <h3 className="font-semibold">5 alat paling sering dipesan</h3>
            {data.topItems.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">Belum ada pesanan pada periode ini.</p>
            ) : (
              <ol className="mt-4 grid gap-4">
                {data.topItems.map((item) => (
                  <li key={item.itemId}>
                    <div className="flex flex-wrap justify-between gap-x-4 text-sm">
                      <span className="font-medium wrap-anywhere">{item.name}</span>
                      <span className="text-muted-foreground tabular-nums">{item.timesRented} pesanan · {item.unitsRented} unit</span>
                    </div>
                    <div className="mt-2 h-1.5 bg-border" aria-hidden="true">
                      <div className="h-full bg-primary" style={{ width: `${100 * item.timesRented / peak}%` }} />
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function KpiRow({ label, amount }: { label: string; amount: number }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-3 gap-y-1">
      <dt className="min-w-0">{label}</dt>
      <dd className="font-semibold tabular-nums">{formatRupiah(amount)}</dd>
    </div>
  );
}

function Agenda({ title, orders, dateField, empty, urgent }: {
  title: string;
  orders: DashboardOrderRow[];
  dateField: "startAt" | "endAt";
  empty: string;
  urgent?: boolean;
}) {
  const alert = urgent && orders.length > 0;
  return (
    <section className={alert ? "min-w-0 border-t-2 border-destructive" : "min-w-0 border-t-2 border-primary"}>
      <h2 className="flex items-center justify-between gap-2 py-3 font-semibold">
        {title}
        <span className={alert ? "text-xl text-destructive" : "text-xl text-primary"}>{orders.length}</span>
      </h2>
      {orders.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="divide-y border-y">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/admin/pesanan/${o.id}`} className="block py-3 text-sm hover:bg-secondary">
                <span className="block font-semibold wrap-anywhere">{o.customerName}</span>
                <span className="flex flex-wrap justify-between gap-x-2 text-muted-foreground">
                  <span>{o.code}</span>
                  <span className={alert ? "text-destructive" : undefined}>{formatDateTime(o[dateField])}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
