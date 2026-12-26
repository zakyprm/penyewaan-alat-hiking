import { GearPlate, isSampleImage } from "@/components/catalog/gear-plate";
import Image from "next/image";
import { cn } from "@/lib/utils";

/** Foto utama alat, atau ikon jika belum ada foto. */
export function ItemThumb({ src, alt, className }: { src?: string; alt: string; className?: string }) {
  return (
    <div className={cn("relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted", className)}>
      {src && !isSampleImage(src) ? (
        <Image src={src} alt={alt} fill sizes="96px" className="object-cover" />
      ) : (
        <GearPlate name={alt} />
      )}
    </div>
  );
}
