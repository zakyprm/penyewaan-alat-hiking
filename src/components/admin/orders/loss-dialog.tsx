"use client";

import { AlertTriangle, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, errorMessage } from "@/lib/api-client";
import type { AdminOrderDetail } from "@/server/services/admin-orders";

export function LossDialog({ order }: { order: AdminOrderDetail }) {
  const ids = useId();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const eligibleItems = order.items.filter((item) => item.quantity > item.lostQuantity);
  const item = eligibleItems.find((item) => item.id === selected) ?? eligibleItems[0];

  function onOpenChange(next: boolean) {
    if (pending) return;
    setOpen(next);
    if (next) {
      setSelected("");
      setError(null);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!item || pending) return;
    const data = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    try {
      await api(`/admin/orders/${order.id}/loss`, {
        json: {
          orderItemId: item.id,
          previousLostQuantity: item.lostQuantity,
          quantity: Number(data.get("quantity")),
          amount: Number(data.get("amount")),
          note: String(data.get("note")),
        },
      });
      toast.success("Kehilangan tercatat dan stok diperbarui.");
      setOpen(false);
      router.refresh();
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setPending(false);
    }
  }

  if (!item) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <AlertTriangle aria-hidden="true" />
          Tandai Hilang
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden p-0">
        <form className="flex min-h-0 min-w-0 flex-col gap-4" onSubmit={submit}>
          <DialogHeader className="shrink-0 px-4 pt-4 pr-12">
            <DialogTitle>Tandai alat hilang</DialogTitle>
          </DialogHeader>
          <div className="grid min-h-0 grid-cols-[minmax(0,1fr)] gap-4 overflow-x-hidden overflow-y-auto overscroll-contain px-4 py-1">
            <DialogDescription>
              Unit yang hilang dikeluarkan dari stok. Deposit yang tersedia dipakai untuk biaya penggantian dan selisihnya menjadi tagihan.
            </DialogDescription>
            <div className="grid gap-1.5">
              <Label htmlFor={`${ids}-item`}>Alat</Label>
              <Select value={item.id} onValueChange={setSelected} disabled={pending}>
                <SelectTrigger id={`${ids}-item`} className="h-auto min-h-8 w-full min-w-0 whitespace-normal text-left [&_[data-slot=select-value]]:line-clamp-none [&_[data-slot=select-value]]:block [&_[data-slot=select-value]]:min-w-0 [&_[data-slot=select-value]]:wrap-anywhere">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper" className="w-(--radix-select-trigger-width) min-w-0 max-w-(--radix-select-content-available-width)">
                  {eligibleItems.map((line) => (
                    <SelectItem key={line.id} value={line.id} className="wrap-anywhere">
                      {line.itemName} ({line.quantity - line.lostQuantity} unit tersisa)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`${ids}-quantity`}>Jumlah unit hilang</Label>
              <Input key={item.id} id={`${ids}-quantity`} name="quantity" type="number" min={1}
                max={item.quantity - item.lostQuantity} defaultValue={1} disabled={pending} required />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`${ids}-amount`}>Total biaya penggantian (Rp)</Label>
              <Input id={`${ids}-amount`} name="amount" type="number" inputMode="numeric" min={1}
                max={100_000_000} disabled={pending} required />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`${ids}-note`}>Alasan kehilangan</Label>
              <Input id={`${ids}-note`} name="note" minLength={3} maxLength={300} disabled={pending} required />
            </div>
            {error && <p role="alert" className="text-destructive">{error}</p>}
          </div>
          <DialogFooter className="mx-0 mb-0 shrink-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>Batal</Button>
            <Button type="submit" variant="destructive" className="h-auto min-h-8 min-w-0 whitespace-normal py-1.5" disabled={pending}>
              {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
              Simpan Kehilangan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
