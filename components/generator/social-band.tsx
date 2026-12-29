import type { GeneratedSite } from "@/lib/generator/site-schema";
import { SOCIAL_PLATFORMS, socialUrl, type SocialKey } from "@/lib/generator/social";

/** Brand marks (lucide ships no brand icons). 24×24, drawn in the current text colour. */
const ICON: Record<SocialKey, React.ReactNode> = {
  instagram: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11.25H3V9.75Zm6.5 0h3.8v1.6h.06c.53-.95 1.83-1.95 3.76-1.95 4.02 0 4.88 2.5 4.88 5.95V21h-4v-5.05c0-1.3-.03-2.95-1.9-2.95-1.9 0-2.2 1.4-2.2 2.85V21h-4V9.75Z" />
    </svg>
  ),
  x: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>
      <path d="M17.75 3h3.07l-6.71 7.67L22 21h-6.18l-4.84-6.33L5.44 21H2.37l7.18-8.2L2 3h6.33l4.38 5.79L17.75 3Zm-1.08 16.17h1.7L7.4 4.74H5.58l11.09 14.43Z" />
    </svg>
  ),
};

/**
 * "Follow us" band shown directly above the footer of every layout. Always shows Instagram,
 * LinkedIn and X: the owner's own page when they have given one, the platform home otherwise.
 */
export function SocialBand({ site }: { site: GeneratedSite }) {
  return (
    <section
      aria-label="Social media"
      className="px-6 py-12 text-center"
      style={{ borderTop: "1px solid color-mix(in srgb, var(--s50-text) 12%, transparent)" }}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.28em]" style={{ color: "var(--s50-accent)" }}>
        Follow {site.businessName}
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {SOCIAL_PLATFORMS.map((p) => (
          <a
            key={p.key}
            href={socialUrl(p.key, site.social?.[p.key])}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-opacity hover:opacity-70"
            style={{ color: "var(--s50-text)", border: "1px solid color-mix(in srgb, var(--s50-text) 22%, transparent)" }}
          >
            {ICON[p.key]}
            <span>{p.label}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
