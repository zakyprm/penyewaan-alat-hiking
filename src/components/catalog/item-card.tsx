import Image from "next/image";
import Link from "next/link";
import { formatRupiah } from "@/lib/format";
import type { CatalogItem } from "@/server/services/catalog";
import { GearPlate, isSampleImage } from "@/components/catalog/gear-plate";

/** Kartu alat di katalog (Req 2.5). `query` meneruskan waktu sewa ke halaman detail. */
export function ItemCard({ item, query, available }: { item: CatalogItem; query?: string; available?: number }) {
  const href = `/alat/${item.slug}${query ? `?${query}` : ""}`;

  return (
    <Link
      href={href}
      className="group flex flex-col min-w-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
    >
      <div className="relative aspect-4/3 overflow-hidden rounded-sm bg-secondary">
        {item.image && !isSampleImage(item.image) ? (
          <Image
            src={item.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover motion-safe:transition-transform duration-300 motion-safe:group-hover:scale-[1.03]"
          />
        ) : (
          <GearPlate name={item.name} slug={item.categorySlug} labelSample />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 pt-3">
        <p className="text-xs text-muted-foreground">{item.categoryName}</p>
        <h3 className="leading-snug font-semibold wrap-anywhere group-hover:underline">{item.name}</h3>
        {available !== undefined && (
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {query
              ? `Tersedia ${available} unit untuk jadwal ini`
              : available > 0 ? `Tersedia ${available} unit sekarang` : "Tidak tersedia sekarang"}
          </p>
        )}
        <p className="mt-auto pt-2 text-sm">
          <span className="text-base font-bold text-primary tabular-nums">{formatRupiah(item.pricePerDay)}</span>
          <span className="text-muted-foreground"> / hari</span>
        </p>
      </div>
    </Link>
  );
}
