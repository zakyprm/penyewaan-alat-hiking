import { ArrowRight, CalendarCheck, Clock, IdCard, PackageCheck, Search, Wallet } from "lucide-react";
import Link from "next/link";
import { CategoryIcon } from "@/components/catalog/category-icon";
import { ItemCard } from "@/components/catalog/item-card";
import { Button } from "@/components/ui/button";
import { listCatalogCategories, listFeaturedItems } from "@/server/services/catalog";
import { getSettings } from "@/server/services/settings";

const STEPS = [
  { icon: Search, title: "Pilih alat dan tanggal", text: "Cari di katalog, lalu pilih waktu ambil dan kembali. Stok langsung dicek." },
  { icon: Wallet, title: "Pesan dan bayar", text: "Bayar online, atau bayar saat mengambil alat di toko." },
  { icon: PackageCheck, title: "Ambil dan kembalikan alat", text: "Ambil alat di toko sesuai jadwal, lalu kembalikan setelah pulang." },
];

export default async function HomePage() {
  const [categories, featured, settings] = await Promise.all([
    listCatalogCategories(),
    listFeaturedItems(8),
    getSettings(),
  ]);

  return (
    <main>
      <section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 px-4 py-10 md:grid-cols-[1.1fr_1fr] md:py-16">
        <div className="min-w-0">
          <h1 className="font-serif text-[clamp(2.125rem,11vw,3rem)] wrap-anywhere leading-[1.02] font-bold tracking-tight text-primary sm:text-6xl lg:text-7xl">
            Sewa alat untuk pendakianmu
          </h1>
          <p className="mt-5 max-w-md text-pretty text-muted-foreground sm:text-lg">
            Cek stok sesuai tanggal pendakian, pesan online, lalu ambil perlengkapan di toko.
          </p>
          <form action="/alat" method="get" role="search" className="mt-7 flex w-full min-w-0 max-w-lg gap-1 rounded-md border border-primary bg-card p-1 focus-within:ring-2 focus-within:ring-primary">
            <input
              type="search"
              name="q"
              maxLength={100}
              aria-label="Nama alat"
              placeholder="Cari alat…"
              className="min-w-0 flex-1 px-2 text-base outline-none placeholder:text-muted-foreground"
            />
            <Button type="submit" className="min-h-11 rounded-sm px-4">
              <Search aria-hidden="true" /> Cari
            </Button>
          </form>
          <div className="mt-4 flex flex-wrap gap-x-6 text-sm font-semibold text-primary">
            <Link href="/alat" className="flex min-h-11 items-center gap-2 hover:underline">
              Semua alat <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link href="#cara-sewa" className="flex min-h-11 items-center hover:underline">Cara sewa</Link>
          </div>
        </div>
        <Camp />
      </section>

      <div className="mx-auto grid w-full max-w-6xl gap-14 px-4 pb-14">
        {/* Kategori */}
        {categories.length > 0 && (
          <section aria-labelledby="kategori-heading" className="grid gap-4">
            <h2 id="kategori-heading" className="font-serif text-3xl font-bold tracking-tight">
              Kategori
            </h2>
            <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/alat?category=${c.slug}`}
                    className="group flex min-h-14 items-center gap-3 border-t border-primary/30 py-3 hover:text-primary focus-visible:outline-2"
                  >
                    <CategoryIcon slug={c.slug} className="size-5 text-primary" />
                    <span className="min-w-0 text-sm font-semibold wrap-anywhere group-hover:underline">{c.name}</span>
                    <span className="ml-auto shrink-0 text-xs text-muted-foreground tabular-nums">{c.itemCount} alat</span>
                    <ArrowRight aria-hidden="true" className="size-4 text-primary" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Alat unggulan */}
        {featured.length > 0 && (
          <section aria-labelledby="unggulan-heading" className="grid gap-4">
            <div className="flex items-end justify-between gap-4">
              <h2 id="unggulan-heading" className="font-serif text-3xl font-bold tracking-tight">
                Alat pilihan
              </h2>
              <Link href="/alat" className="text-sm font-medium text-primary hover:underline">
                Semua alat
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
              {featured.map((item) => (
                <li key={item.id} className="grid">
                  <ItemCard item={item} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Cara sewa */}
        <section id="cara-sewa" aria-labelledby="cara-heading" className="grid scroll-mt-20 gap-4">
          <h2 id="cara-heading" className="font-serif text-3xl font-bold tracking-tight">
            Cara sewa
          </h2>
          <ol className="grid gap-4 sm:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="grid content-start gap-2 border-t-2 border-primary pt-4">
                <span className="flex items-center gap-2 text-sm font-medium text-earth">
                  <Icon className="size-5" aria-hidden="true" />
                  0{i + 1}
                </span>
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Info jaminan dan keterlambatan */}
        <section aria-labelledby="ketentuan-heading" className="grid gap-4">
          <h2 id="ketentuan-heading" className="font-serif text-3xl font-bold tracking-tight">
            Ketentuan singkat
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Info icon={IdCard} title="Pilih jaminanmu">
              {settings.depositEnabled && settings.ktpEnabled
                ? "Deposit uang (dikembalikan setelah alat kembali) atau KTP asli yang dititipkan di toko."
                : settings.ktpEnabled
                  ? "Titipkan KTP asli di toko saat mengambil alat."
                  : "Deposit uang, dikembalikan setelah alat kembali dalam kondisi baik."}
            </Info>
            <Info icon={Clock} title={`Toleransi ${settings.graceHours} jam`}>
              Terlambat mengembalikan sampai {settings.graceHours} jam dari jatuh tempo tidak dikenakan denda.
            </Info>
            <Info icon={CalendarCheck} title="Denda keterlambatan">
              Lewat dari toleransi, denda {settings.lateFinePercent}% dari harga sewa per hari untuk setiap hari
              keterlambatan.
            </Info>
          </div>
        </section>
      </div>
    </main>
  );
}

function Info({ icon: Icon, title, children }: { icon: typeof Clock; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 border-t pt-4">
      <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />
      <div className="grid gap-1">
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{children}</p>
      </div>
    </div>
  );
}

/** Ilustrasi dua warna bergaya cetak cukil. */
function Camp() {
  return (
    <svg viewBox="0 0 500 340" aria-hidden="true" className="hidden w-full text-primary md:block">
      <defs>
        <pattern id="shading" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <path d="M0 0V5" stroke="currentColor" strokeWidth="2" />
        </pattern>
        <path id="fir" d="M0 0l-8 26 5-3-11 21 8-3-14 24 11-4-16 26 23-6v15h4V81l22 5-16-26 12 5L6 39l9 5L3 21l6 5Z" />
      </defs>
      <circle cx="337" cy="89" r="66" fill="#df6836" />
      <g stroke="currentColor" strokeLinejoin="round" strokeWidth="2">
        <path fill="var(--background)" d="M12 194l73-59 21 6 43-49 18 4 57-64 26 31 17 4 64 70 35-29 36 38 14-3 71 54-240 72Z" />
        <path fill="url(#shading)" d="M224 32l26 31 17 4 64 70 35-29 36 38 14-3 71 54-218 46-76-66 39-61-22 11 28-49Z" />
        <path fill="currentColor" d="M224 32l-55 91 13-7-55 56 26-49-42 38 38-69 18 4Zm142 76-26 53 15-8-36 44-35-11Z" />
        <path fill="none" d="M80 164l36-15m91-65-26 49-24 19m72-58-50 81m93-74 48 61m-60-34 24 30" />
      </g>
      <g fill="currentColor">
        <path d="M4 236q121-93 246-35 118-67 244 21l-30 39-201 18-226-19Z" />
        {[42, 61, 100, 80, 54, 41, 29, 51, 66, 89, 126, 73, 52].map((height, i) => (
          <use key={i} href="#fir" transform={`translate(${28 + i * 37} ${230 - height}) scale(${height / 96})`} />
        ))}
        <path d="M35 273l126-24 309 23-92 7 26 8-212 15-114-14 71-4Zm135 39 137-6-70 9Z" />
      </g>
      <g stroke="var(--background)" strokeWidth="3" strokeLinejoin="round">
        <path fill="#df6836" d="M109 264l85-111 113 17 91 103-171 15Z" />
        <path fill="url(#shading)" d="M194 153l113 17 91 103-171 15Z" />
        <path fill="currentColor" d="M132 267l62-114 15 131Z" />
        <path fill="none" d="M71 269l123-116 33 135m80-118 130 99" />
      </g>
    </svg>
  );
}
