import { LayoutDashboard, Mountain, UserRound } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/server/session";
import { CartButton } from "./cart-button";

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-2 px-4">
        <Link href="/" className="flex items-center gap-2 font-serif text-lg leading-none font-bold md:mr-2 md:text-xl text-primary">
          <Mountain className="size-6 shrink-0" aria-hidden="true" />
          <span className="hidden min-[480px]:inline">Sewa Alat Hiking</span>
          <span className="sr-only min-[480px]:hidden">Sewa Alat Hiking</span>
        </Link>

        <nav aria-label="Menu utama" className="hidden items-center gap-1 text-sm md:flex">
          <Link href="/alat" className="rounded-md px-3 py-1.5 font-medium hover:bg-muted">
            Katalog
          </Link>
          <Link href="/#cara-sewa" className="rounded-md px-3 py-1.5 font-medium hover:bg-muted">
            Cara Sewa
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <Button asChild variant="ghost" className="min-h-11 md:hidden">
            <Link href="/alat">Katalog</Link>
          </Button>
          <CartButton />
          {user ? (
            <>
              {user.role === "ADMIN" && (
                <Button asChild variant="ghost" size="icon" className="min-h-11 min-w-11 md:w-auto md:px-2.5">
                  <Link href="/admin" aria-label="Admin">
                    <LayoutDashboard />
                    <span className="hidden md:inline">Admin</span>
                  </Link>
                </Button>
              )}
              <Button asChild variant="ghost" size="icon" className="min-h-11 min-w-11 md:w-auto md:px-2.5">
                <Link href="/pesanan" aria-label="Pesanan saya">
                  <UserRound />
                  <span className="hidden md:inline">Pesanan</span>
                </Link>
              </Button>
            </>
          ) : (
            <Button asChild size="sm" className="ml-1 min-h-11 px-3">
              <Link href="/masuk">Masuk</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
