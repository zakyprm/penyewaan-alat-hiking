import { CalendarRange } from "lucide-react";
import type { Metadata } from "next";
import { CatalogFilters } from "@/components/catalog/catalog-filters";
import { LiveCatalog } from "@/components/catalog/live-catalog";
import { MobileFilterSheet } from "@/components/catalog/mobile-filter-sheet";
import { toWibLocal } from "@/lib/datetime-local";
import { formatDateTime } from "@/lib/format";
import { catalogQuerySchema } from "@/lib/validation/catalog-query";
import { listCatalog, listCatalogCategories } from "@/server/services/catalog";

export const metadata: Metadata = {
  title: "Katalog Alat",
  description: "Cari dan sewa tenda, carrier, sleeping bag, alat masak, dan perlengkapan hiking lainnya.",
};

export default async function CatalogPage({ searchParams }: PageProps<"/alat">) {
  const query = catalogQuerySchema.parse(await searchParams);
  const [result, categories] = await Promise.all([listCatalog(query), listCatalogCategories()]);

  // Parameter aktif, dipakai untuk paginasi dan untuk meneruskan waktu sewa ke halaman detail
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.category) params.set("category", query.category);
  if (query.minPrice !== undefined) params.set("minPrice", String(query.minPrice));
  if (query.maxPrice !== undefined) params.set("maxPrice", String(query.maxPrice));
  if (query.window) {
    params.set("start", toWibLocal(query.window.start));
    params.set("end", toWibLocal(query.window.end));
  }
  if (query.sort !== "nama") params.set("sort", query.sort);

  const windowParams = query.window
    ? new URLSearchParams({ start: toWibLocal(query.window.start), end: toWibLocal(query.window.end) }).toString()
    : undefined;
  const invalidWindow = query.start && query.end && !query.window;
  const activeCount = [
    query.q,
    query.category,
    query.minPrice ?? query.maxPrice,
    query.window,
  ].filter((v) => v !== undefined).length;
  const categoryName = categories.find((c) => c.slug === query.category)?.name;

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[16rem_1fr] lg:gap-8">
      <aside className="hidden lg:block">
        <div className="sticky top-20">
          <CatalogFilters query={query} categories={categories} idPrefix="d-" />
        </div>
      </aside>

      <LiveCatalog
        initialResult={result}
        filters={params.toString()}
        requestedPage={query.page}
        heading={categoryName ?? "Katalog alat"}
        search={query.q}
        windowParams={windowParams}
        mobileFilters={
          <MobileFilterSheet activeCount={activeCount}>
            <CatalogFilters query={query} categories={categories} idPrefix="m-" stickyActions />
          </MobileFilterSheet>
        }
      >
        {query.window ? (
          <p className="flex items-start gap-2 rounded-lg bg-secondary px-3 py-2 text-sm">
            <CalendarRange className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>
              Hanya alat yang tersedia {formatDateTime(query.window.start)} sampai {formatDateTime(query.window.end)}.
            </span>
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">Atur waktu ambil dan kembali di filter untuk melihat stok pada jadwal sewa.</p>
        )}
        {invalidWindow && (
          <p role="alert" className="rounded-lg bg-warning-muted px-3 py-2 text-sm text-warning">
            Waktu kembali harus setelah waktu ambil. Filter tanggal tidak dipakai.
          </p>
        )}
      </LiveCatalog>
    </main>
  );
}
