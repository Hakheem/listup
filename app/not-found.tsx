import Link from "next/link";
import { ArrowLeft, SearchX, Store } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-[#f8fbff] py-16">
      <Container>
        <div className="mx-auto max-w-lg rounded-2xl border border-[#e2e8f0] bg-white p-8 sm:p-10 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ebf4ff] text-[#00449e]">
            <SearchX className="h-7 w-7" />
          </div>
          <p className="mt-5 text-xs font-bold uppercase tracking-widest text-[#00a6e6]">
            404 — Page Not Found
          </p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#0f172a]">
            We couldn&apos;t find that page
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#64748b]">
            The business listing, category, or page you&apos;re looking for may have moved or is no longer available.
          </p>

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/" className="w-full sm:w-auto">
              <Button className="w-full sm:w-auto gap-2 bg-[#00449e] hover:bg-[#00357c] text-white">
                <ArrowLeft className="h-4 w-4" />
                Back to Home
              </Button>
            </Link>
            <Link href="/businesses" className="w-full sm:w-auto">
              <Button variant="outline" className="w-full sm:w-auto gap-2">
                <Store className="h-4 w-4" />
                Browse Businesses
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
