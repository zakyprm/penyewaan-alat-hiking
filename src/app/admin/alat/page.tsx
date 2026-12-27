import { Plus, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { InventoryRefresh } from "@/components/admin/inventory-refresh";
import { ItemBadges } from "@/components/admin/item-badges";
import { ItemThumb } from "@/components/admin/item-thumb";
import { PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { parseDateTimeParam, toWibLocal } from "@/lib/datetime-local";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { adminItemListQuerySchema, type AdminItemFilter } from "@/lib/validation/catalog";
import { db } from "@/server/db";
import { requireAdminPage } from "@/server/session";
import { reservedUnits } from "@/server/services/availability";
import { listCategories } from "@/server/services/categories";
import { listAdminItems } from "@/server/services/items";

export const metadata: Metadata = { title: "Alat" };

const TABS: { value: AdminItemFilter; label: string }[] = [
  { value: "semua", label: "Semua" },
  { value: "publik", label: "Publik" },
  { value: "internal", label: "Internal" },
  { value: "nonaktif", label: "Nonaktif" },
];

export default async function AdminItemsPage({ searchParams }: PageProps<"/admin/alat">) {
  await requireAdminPage();
  const params = await searchParams;
  const query = adminItemListQuerySchema.parse(params);
  const start = typeof params.start === "string" ? parseDateTimeParam(params.start) : null;
  const end = typeof params.end === "string" ? parseDateTimeParam(params.end) : null;
  const rentalWindow = start && end && end > start ? { start, end } : null;
  const invalidWindow = Boolean(params.start || params.end) && !rentalWindow;
  const availabilityLabel = rentalWindow ? "Tersedia pada jadwal" : "Tersedia sekarang";

  const [items, categories] = await Promise.all([listAdminItems(query), listCategories()]);
  const now = new Date();
  const reserved = await reservedUnits(
    db,
    items.map((item) => item.id),
    rentalWindow ?? { start: now, end: new Date(now.getTime() + 1) },
    now,
  );

  const hrefFor = (status: AdminItemFilter) => {
    const params = new URLSearchParams();
    if (status !== "semua") params.set("status", status);
    if (query.q) params.set("q", query.q);
    if (query.kategori) params.set("kategori", query.kategori);
    if (start) params.set("start", toWibLocal(start));
    if (end) params.set("end", toWibLocal(end));
    const qs = params.toString();
    return qs ? `/admin/alat?${qs}` : "/admin/alat";
  };

  return (
    <div className="grid gap-6">
      <InventoryRefresh />
      <PageHeader
        title="Alat"
        description="Stok fisik mencakup unit yang sedang disewa. Isi jadwal untuk melihat sisa unit pada waktu sewa mendatang."
        actions={
          <Button asChild>
            <Link href="/admin/alat/baru">
              <Plus aria-hidden="true" />
              Tambah Alat
            </Link>
          </Button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Filter status" className="flex flex-wrap gap-x-3 border-b">
          {TABS.map((tab) => (
            <Link
              key={tab.value}
              href={hrefFor(tab.value)}
              aria-current={query.status === tab.value ? "page" : undefined}
              className={cn(
                "border-b-2 px-1 py-3 text-sm font-medium",
                query.status === tab.value ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {tab.label}
            </Link>
          ))}
        </nav>

        {/* Form GET biasa: filter tetap jalan tanpa JavaScript */}
        <form className="flex w-full flex-wrap items-end gap-2" role="search" aria-label="Filter alat dan jadwal">
          {query.status !== "semua" && <input type="hidden" name="status" value={query.status} />}
          <label htmlFor="kategori" className="sr-only">
            Kategori
          </label>
          <select
            id="kategori"
            name="kategori"
            defaultValue={query.kategori ?? ""}
            className="h-8 rounded-lg border border-input bg-card px-2 text-sm"
          >
            <option value="">Semua kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <label htmlFor="q" className="sr-only">
            Cari alat
          </label>
          <Input id="q" name="q" type="search" placeholder="Cari nama alat" defaultValue={query.q} className="min-w-0 basis-full bg-card sm:max-w-md sm:flex-1 sm:basis-56" />
          <div className="grid min-w-0 gap-1">
            <Label htmlFor="sewa-ambil">Ambil (WIB)</Label>
            <Input id="sewa-ambil" name="start" type="datetime-local" className="bg-card" defaultValue={start ? toWibLocal(start) : undefined} />
          </div>
          <div className="grid min-w-0 gap-1">
            <Label htmlFor="sewa-kembali">Kembali (WIB)</Label>
            <Input id="sewa-kembali" name="end" type="datetime-local" className="bg-card" defaultValue={end ? toWibLocal(end) : undefined} />
          </div>
          <Button type="submit">
            <Search aria-hidden="true" />
            Cari
          </Button>
          <Link href="/admin/alat" className="inline-flex h-8 items-center px-2 text-sm font-medium text-primary hover:underline">Hapus filter</Link>
        </form>
        {invalidWindow && (
          <p role="alert" className="text-sm text-destructive">Isi waktu ambil dan kembali yang valid untuk melihat stok pada jadwal sewa.</p>
        )}
      </div>

      <Card className="py-0">
        {items.length === 0 ? (
          <p className="p-8 text-center text-muted-foreground">
            {query.q || query.kategori || query.status !== "semua" ? "Tidak ada alat yang cocok." : "Belum ada alat."}
          </p>
        ) : (
          <Table className="table-fixed sm:table-auto">
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Alat</TableHead>
                <TableHead className="hidden text-right sm:table-cell">Harga/hari</TableHead>
                <TableHead className="hidden text-right lg:table-cell">Deposit</TableHead>
                <TableHead className="hidden text-right sm:table-cell">Stok fisik</TableHead>
                <TableHead className="hidden text-right sm:table-cell">{availabilityLabel}</TableHead>
                <TableHead className="hidden pr-4 sm:table-cell">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => {
                const available = item.isActive ? Math.max(0, item.stock - (reserved.get(item.id) ?? 0)) : 0;
                return (
                  <TableRow key={item.id}>
                    <TableCell className="px-4 py-3 wrap-anywhere whitespace-normal">
                      <div className="flex items-center gap-3">
                        <ItemThumb src={item.images[0]} alt={item.name} />
                        <div className="min-w-0">
                          <Link href={`/admin/alat/${item.id}`} className="font-semibold hover:underline">
                            {item.name}
                          </Link>
                          <p className="text-xs text-muted-foreground">{item.categoryName}</p>
                          <p className="hidden text-xs text-muted-foreground sm:block lg:hidden">Deposit {formatRupiah(item.depositPerUnit)}</p>
                          {/* Di layar kecil, kolom yang disembunyikan pindah ke sini */}
                          <div className="mt-2 grid gap-1 sm:hidden">
                            <p className="font-semibold text-primary tabular-nums">{formatRupiah(item.pricePerDay)} / hari</p>
                            <p className="text-xs text-muted-foreground">
                              Stok fisik {item.stock} · {availabilityLabel} {available}
                            </p>
                            <p className="text-xs text-muted-foreground">Deposit {formatRupiah(item.depositPerUnit)}</p>
                            <ItemBadges visibility={item.visibility} isActive={item.isActive} allowKtp={item.allowKtp} />
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden text-right tabular-nums sm:table-cell">
                      {formatRupiah(item.pricePerDay)}
                    </TableCell>
                    <TableCell className="hidden text-right tabular-nums lg:table-cell">
                      {formatRupiah(item.depositPerUnit)}
                    </TableCell>
                    <TableCell className="hidden text-right tabular-nums sm:table-cell">{item.stock}</TableCell>
                    <TableCell className="hidden text-right tabular-nums sm:table-cell">{available}</TableCell>
                    <TableCell className="hidden pr-4 sm:table-cell">
                      <ItemBadges visibility={item.visibility} isActive={item.isActive} allowKtp={item.allowKtp} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Card>
      <p className="text-sm text-muted-foreground">{items.length} alat</p>
    </div>
  );
}
