import { PackageSearch } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { OrderStatusBadge } from "@/components/order/status-badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatRupiah } from "@/lib/format";
import { listCustomerOrders } from "@/server/services/customer-orders";
import { requireUserPage } from "@/server/session";

export const metadata: Metadata = { title: "Pesanan Saya", robots: { index: false } };

export default async function MyOrdersPage() {
  const user = await requireUserPage();
  const orders = await listCustomerOrders(user.id);

  return (
    <main className="mx-auto grid w-full max-w-3xl gap-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-4xl font-bold tracking-tight text-primary sm:text-5xl">Pesanan saya</h1>
        <SignOutButton className="min-h-11" />
      </div>

      {orders.length === 0 ? (
        <div className="grid justify-items-center gap-3 border-y px-4 py-16 text-center">
          <PackageSearch className="size-10 text-muted-foreground" aria-hidden="true" />
          <p className="font-medium">Belum ada pesanan</p>
          <Button asChild>
            <Link href="/alat">Lihat katalog</Link>
          </Button>
        </div>
      ) : (
        <ul className="grid divide-y border-y">
          {orders.map((o) => (
            <li key={o.code}>
              <Link
                href={`/pesanan/${o.code}`}
                className="flex flex-wrap items-center justify-between gap-3 px-2 py-5 transition-colors hover:bg-secondary/60"
              >
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    {o.code}
                    <OrderStatusBadge status={o.status} />
                  </p>
                  <p className="mt-1 line-clamp-2 wrap-anywhere text-sm text-muted-foreground">{o.itemSummary}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(o.startAt)} – {formatDate(o.endAt)}
                  </p>
                </div>
                <p className="font-semibold text-primary tabular-nums">{formatRupiah(o.totalDue)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
