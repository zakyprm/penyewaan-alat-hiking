"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function SignOutButton({ className }: { className?: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleClick() {
    setPending(true);
    try {
      const result = await authClient.signOut();
      if (result.error) {
        toast.error("Gagal keluar. Silakan coba lagi.");
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      toast.error("Gagal keluar. Silakan coba lagi.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Button variant="ghost" onClick={handleClick} disabled={pending} className={className}>
      <LogOut aria-hidden="true" />
      Keluar
    </Button>
  );
}
