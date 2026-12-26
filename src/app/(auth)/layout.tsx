import { Mountain } from "lucide-react";
import Link from "next/link";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="account-entry mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-10">
      <div className="w-full">
        <Link href="/" className="mb-7 flex items-center gap-2 border-b border-primary/40 pb-5 font-serif text-xl font-bold text-primary">
          <Mountain className="size-5" aria-hidden="true" />
          Sewa Alat Hiking
        </Link>
        {children}
      </div>
    </main>
  );
}
