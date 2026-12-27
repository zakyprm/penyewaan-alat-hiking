"use client";

import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { STOCK_REFRESH_INTERVAL_MS } from "@/lib/stock-refresh-options";

export function InventoryRefresh() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (pending) return;

    function refreshStock() {
      if (document.visibilityState === "visible") {
        startTransition(() => router.refresh());
      }
    }

    const timer = window.setInterval(refreshStock, STOCK_REFRESH_INTERVAL_MS);
    document.addEventListener("visibilitychange", refreshStock);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refreshStock);
    };
  }, [pending, router, startTransition]);

  return null;
}
