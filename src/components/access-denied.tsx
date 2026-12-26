import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function AccessDenied({ message = "Halaman ini khusus admin toko." }: { message?: string }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-start justify-center gap-5 px-6 py-16">
      <ShieldAlert className="size-10 text-destructive" aria-hidden="true" />
      <h1 className="font-serif text-4xl font-bold tracking-tight text-primary">Akses ditolak</h1>
      <p className="text-muted-foreground">{message}</p>
      <Button asChild size="lg">
        <Link href="/">Kembali ke beranda</Link>
      </Button>
    </main>
  );
}
