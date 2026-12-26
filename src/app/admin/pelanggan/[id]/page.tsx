import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/page-header";
import { OrderStatusBadge } from "@/components/order/status-badge";
import { Card } from "@/components/ui/card";
import { isDomainError } from "@/lib/domain/errors";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/format";
import { getCustomerDetail } from "@/server/services/customers";
import { requireAdminPage } from "@/server/session";

export const metadata: Metadata = { title: "Detail Pelanggan" };

export default async function AdminCustomerDetailPage({ params }: PageProps<"/admin/pelanggan/[id]">) {
  await requireAdminPage();
  const { id } = await params;

  const customer = await getCustomerDetail(id).catch((error) => {
    if (isDomainError(error) && error.code === "TIDAK_DITEMUKAN") notFound();
    throw error;
  });

  return (
    <div className="grid gap-6">
      <PageHeader title={customer.name} description={`Terdaftar sejak ${formatDateTime(customer.createdAt)}`} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Kontak</p>
          <p className="font-medium wrap-anywhere">{customer.email}</p>
          {customer.phone && <p className="text-sm text-muted-foreground">{customer.phone}</p>}
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Total denda sepanjang riwayat</p>
          <p className={`text-2xl font-semibold tabular-nums ${customer.totalFines > 0 ? "text-destructive" : ""}`}>{formatRupiah(customer.totalFines)}</p>
        </Card>
      </div>

      <section aria-labelledby="history-title" className="min-w-0">
        <h2 id="history-title" className="mb-3 text-lg font-semibold">Riwayat pesanan ({customer.orders.length})</h2>
        {customer.orders.length === 0 ? (
          <p className="border-t py-5 text-sm text-muted-foreground">Belum ada pesanan.</p>
        ) : (
          <ul className="divide-y border-y">
            {customer.orders.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/pesanan/${o.id}`} className="group grid gap-2 py-4 text-sm hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary sm:grid-cols-[1fr_auto] sm:items-center sm:gap-4 sm:px-3">
                  <div className="grid gap-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-primary underline underline-offset-4">{o.code}</span>
                      <OrderStatusBadge status={o.status} />
                    </div>
                    <span className="text-muted-foreground">{formatDate(o.startAt)} – {formatDate(o.endAt)}</span>
                  </div>
                  <div className="flex flex-wrap justify-between gap-1 tabular-nums sm:grid sm:text-right">
                    <span className="font-semibold">Total {formatRupiah(o.totalDue)}</span>
                    <span className={o.totalFines > 0 ? "text-destructive" : "text-muted-foreground"}>Denda {formatRupiah(o.totalFines)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
