import { Ban, Check } from "lucide-react";
import { type OrderStatus } from "@/lib/domain/types";
import { cn } from "@/lib/utils";

const LABEL: Record<OrderStatus, string> = {
  MENUNGGU_PEMBAYARAN: "Menunggu Bayar",
  DIKONFIRMASI: "Dikonfirmasi",
  DIAMBIL: "Diambil",
  HILANG: "Hilang",
  DIKEMBALIKAN: "Dikembalikan",
  SELESAI: "Selesai",
  DIBATALKAN: "Dibatalkan",
};

/** Alur normal tanpa DIBATALKAN; dipakai untuk menentukan posisi. */
const FLOW: OrderStatus[] = ["MENUNGGU_PEMBAYARAN", "DIKONFIRMASI", "DIAMBIL", "DIKEMBALIKAN", "SELESAI"];

/** Ringkasan alur status pesanan (Req 9.2). */
export function OrderTimeline({ status, paymentMethod }: { status: OrderStatus; paymentMethod: "ONLINE" | "BAYAR_DI_TOKO" }) {
  // Bayar di toko tidak pernah "menunggu pembayaran" sebagai status pesanan
  const flow: OrderStatus[] = status === "HILANG" ? [...FLOW.slice(0, 3), "HILANG"] : FLOW;
  const steps = paymentMethod === "BAYAR_DI_TOKO" ? flow.filter((s) => s !== "MENUNGGU_PEMBAYARAN") : flow;

  if (status === "DIBATALKAN") {
    return (
      <ol className="flex items-center gap-2 text-sm" aria-label="Status pesanan">
        <li className="flex items-center gap-1.5 font-medium text-destructive">
          <Ban className="size-4" aria-hidden="true" />
          Dibatalkan
        </li>
      </ol>
    );
  }

  const currentIndex = steps.indexOf(status);
  return (
    <ol aria-label="Status pesanan" className="grid gap-3 text-sm sm:flex sm:flex-wrap sm:items-center sm:gap-2">
      {steps.map((step, i) => {
        const done = i < currentIndex;
        const current = i === currentIndex;
        return (
          <li key={step} className="flex items-center gap-1.5">
            {i > 0 && <span className="mx-1 hidden h-px w-4 bg-border sm:block" aria-hidden="true" />}
            <span
              className={cn(
                "flex size-6 items-center justify-center rounded-full text-xs",
                done && "bg-primary text-primary-foreground",
                current && "bg-primary text-primary-foreground ring-2 ring-primary/30",
                !done && !current && "bg-muted text-muted-foreground",
              )}
              aria-hidden="true"
            >
              {done ? <Check className="size-3" /> : i + 1}
            </span>
            <span aria-current={current ? "step" : undefined} className={cn(current ? "font-bold text-primary" : "text-muted-foreground")}>
              {LABEL[step]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
