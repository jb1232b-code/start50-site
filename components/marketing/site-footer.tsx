import Link from "next/link";
import { CookieSettings } from "@/components/marketing/cookie-settings";
import { Logo } from "@/components/brand/logo";
import { footerNav, site } from "@/lib/site";
import { Mail, MessageCircle } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-navy text-white">
      <div className="pointer-events-none absolute inset-0 bg-navy-radial opacity-70" aria-hidden />
      <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-40" aria-hidden />

      {/* Link columns */}
      <div className="container relative grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div>
          <Logo onDark href="/" />
          <p className="mt-4 max-w-xs text-sm text-white/60">
            The most affordable way to launch and grow a digital business — starting at ${"​"}50.
          </p>
          <div className="mt-5 flex flex-col gap-2 text-sm">
            <a href={`mailto:${site.contactEmail}`} className="inline-flex items-center gap-2 text-white/70 hover:text-white">
              <Mail className="size-4" /> {site.contactEmail}
            </a>
            <Link href="/contact#sales" className="inline-flex items-center gap-2 text-white/70 hover:text-white">
              <MessageCircle className="size-4" /> Sales enquiries
            </Link>
          </div>
        </div>

        {footerNav.map((col) => (
          <div key={col.heading}>
            <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-white/50">{col.heading}</p>
            <ul className="space-y-2.5">
              {col.items.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-white/70 transition-colors hover:text-white">
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="container relative flex flex-col items-center justify-between gap-3 border-t border-white/10 py-6 text-xs text-white/50 sm:flex-row">
        <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
        <nav aria-label="Legal" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <Link href="/legal/terms" className="text-sm text-white/70 hover:text-white">Terms</Link>
          <Link href="/legal/privacy" className="text-sm text-white/70 hover:text-white">Privacy</Link>
          <Link href="/legal/cookies" className="text-sm text-white/70 hover:text-white">Cookies</Link>
          <CookieSettings />
          <Link href="/faq" className="text-sm text-white/70 hover:text-white">FAQs</Link>
        </nav>
        <p>Prices in USD. Demonstration platform — not yet processing live orders.</p>
      </div>
    </footer>
  );
}
