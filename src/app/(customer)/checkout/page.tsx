import type { Metadata } from "next";
import { CheckoutForm, CheckoutSummary } from "@/components/checkout/checkout-form";
import { isMidtransEnabled } from "@/server/midtrans";
import { requireUserPage } from "@/server/session";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const user = await requireUserPage();

  return (
    <main className="mx-auto grid w-full max-w-6xl items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] px-4 py-8">
      <h1 className="lg:col-span-2 font-serif text-4xl font-bold tracking-tight text-primary sm:text-5xl">Checkout</h1>
      <div className="min-w-0 lg:col-start-2 lg:row-start-2">
        <CheckoutSummary />
      </div>
      <div className="min-w-0 lg:col-start-1 lg:row-start-2">
        <CheckoutForm defaultName={user.name} defaultPhone={user.phone ?? ""} midtransEnabled={isMidtransEnabled()} />
      </div>
    </main>
  );
}
