import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { site } from "@/lib/site";

/**
 * Minimal, distraction-free layout for ad landing pages (/l/[campaign]).
 * No mega-menu nav — a single logo and a lean legal footer keep the focus
 * on one offer and one call to action for paid-traffic conversion.
 */
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="absolute inset-x-0 top-0 z-30">
        <div className="container flex h-16 items-center justify-between">
          <Logo onDark href="/" />
          <Link
            href="/start"
            className="rounded-full bg-gold px-4 py-2 text-sm font-semibold text-navy transition-all hover:brightness-105"
          >
            Start for $50
          </Link>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-navy py-8 text-white/60">
        <div className="container flex flex-col items-center justify-between gap-3 text-xs sm:flex-row">
          <p>© {new Date().getFullYear()} {site.name}. Prices in USD.</p>
          <div className="flex gap-4">
            <Link href="/legal/terms" className="hover:text-white">Terms</Link>
            <Link href="/legal/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/legal/refunds" className="hover:text-white">Refunds</Link>
            <Link href="/" className="hover:text-white">Full site</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
