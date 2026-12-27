/** Penanda tetap untuk prototype portofolio; hapus hanya ketika siap launching. */
export function DemoNotice({ compact = false }: { compact?: boolean }) {
  return (
    <aside aria-label="Informasi demo" className={compact ? "border-l-2 border-earth bg-muted px-3 py-2.5 text-sm" : "border-b border-border bg-muted text-sm"}>
      <div className={compact ? "flex flex-wrap items-baseline gap-x-2 gap-y-1" : "mx-auto flex max-w-6xl flex-wrap items-baseline gap-x-3 gap-y-1 px-4 py-2.5"}>
        <strong className="text-earth">Demo portofolio</strong>
        <span className="text-muted-foreground">Data contoh untuk simulasi. Jangan gunakan data pribadi atau melakukan pembayaran nyata.</span>
      </div>
    </aside>
  );
}
