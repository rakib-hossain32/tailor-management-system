import Link from "next/link";
import { Home, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-5 py-16 sm:py-24">
      <div className="paper-card space-y-4 px-6 py-10 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-paper-2 text-stone">
          <SearchX className="size-7" aria-hidden />
        </span>
        <div className="space-y-1.5">
          <h1 className="text-3xl">পেজটি খুঁজে পাওয়া যায়নি</h1>
          <p className="text-[15px] leading-relaxed text-ink-3">
            ঠিকানাটা ভুল হতে পারে, অথবা পেজটি সরিয়ে ফেলা হয়েছে। হোম থেকে
            আবার শুরু করুন।
          </p>
        </div>
        <Button asChild size="lg">
          <Link href="/">
            <Home aria-hidden />
            হোমে ফিরুন
          </Link>
        </Button>
      </div>
    </main>
  );
}
