"use client";

import { useQuery } from "@tanstack/react-query";
import { SearchX } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { stockRefreshOptions } from "@/lib/stock-refresh-options";
import type { CatalogPage } from "@/server/services/catalog";
import { ItemCard } from "./item-card";
import { Pagination } from "./pagination";

interface Props {
  initialResult: CatalogPage;
  filters: string;
  requestedPage: number;
  heading: string;
  search?: string;
  windowParams?: string;
  mobileFilters: ReactNode;
  children: ReactNode;
}

export function LiveCatalog({
  initialResult, filters, requestedPage, heading, search, windowParams, mobileFilters, children,
}: Props) {
  function paramsFor(page: number) {
    const params = new URLSearchParams(filters);
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    return query ? `?${query}` : "";
  }

  const queryString = paramsFor(requestedPage);
  const { data: result } = useQuery({
    queryKey: ["catalog", queryString],
    queryFn: ({ signal }) => api<CatalogPage>(`/items${queryString}`, { signal }),
    initialData: initialResult,
    ...stockRefreshOptions,
  });

  return (
    <section aria-labelledby="katalog-heading" className="grid min-w-0 content-start gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 id="katalog-heading" className="font-serif text-4xl font-bold tracking-tight wrap-anywhere">
            {heading}
          </h1>
          <p className="mt-1 wrap-anywhere text-sm text-muted-foreground" aria-live="polite">
            {result.total} alat{search ? ` untuk "${search}"` : ""}
          </p>
        </div>
        {mobileFilters}
      </div>

      {children}

      {result.items.length === 0 ? (
        <div className="grid justify-items-center gap-3 rounded-xl bg-card px-4 py-16 text-center ring-1 ring-foreground/10">
          <SearchX className="size-10 text-muted-foreground" aria-hidden="true" />
          <p className="font-medium">Tidak ada alat yang cocok</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            {windowParams
              ? "Alat yang cocok tidak tersedia pada waktu itu. Coba tanggal lain atau hapus sebagian filter."
              : "Coba kata kunci lain atau hapus sebagian filter."}
          </p>
          <Button asChild variant="outline">
            <Link href="/alat">Lihat semua alat</Link>
          </Button>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3">
          {result.items.map((item) => (
            <li key={item.id} className="grid">
              <ItemCard item={item} query={windowParams} available={item.available} />
            </li>
          ))}
        </ul>
      )}

      <Pagination page={result.page} totalPages={result.totalPages} hrefFor={(page) => `/alat${paramsFor(page)}`} />
    </section>
  );
}
