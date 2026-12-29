import { HOSTING_YEARLY_USD } from "@/lib/content/website-addons";

export type Faq = { q: string; a: string };

/** Shared FAQ source — used on the home teaser and the full /faq page. */
export const faqs: Faq[] = [
  {
    q: "What exactly do I get for $50?",
    a: `A functional, professional multi-page business website — mobile-first, fast and SEO-ready — published at a Start50 address so you can go live immediately. The $50 is paid once and includes your first year of hosting. From the second year, hosting is US$${HOSTING_YEARLY_USD} a year per website; we never charge it automatically. Your own domain name is a separate purchase, always shown with its yearly price before you pay.`,
  },
  {
    q: "Is it really live in 30 minutes?",
    a: "The ~30-minute delivery clock starts once you've submitted the required business details and your payment has cleared. Most starter websites are built and published within that window. More complex builds (larger stores, custom apps) take longer, and the estimated timeline is always shown before you buy.",
  },
  {
    q: "Do I need an account to start?",
    a: "Not to start. You can describe your idea, see your website and pay as a guest. Right after payment you create a free Start50 account, which is where you edit your website, renew hosting and add features.",
  },
  {
    q: "Can I use my own domain name?",
    a: "Your website launches at a Start50 address. Buying your own domain from inside your dashboard is coming soon. It is a separate purchase from hosting, and its first-year and renewal prices will always be shown up front — nothing is charged or renewed without you seeing the cost first.",
  },
  {
    q: "Can I edit the website after it's built?",
    a: "Yes. Your site is yours to update. You can request changes or manage content through your Start50 workspace, and higher packages include editing support for a period after launch.",
  },
  {
    q: "What if I'm not happy with the result?",
    a: "Each package has a clearly stated scope and refund conditions, shown before you pay. If the delivered work doesn't match the agreed scope, you're covered by the refund policy for that package.",
  },
  {
    q: "Is Start50 only for websites?",
    a: "No. Websites are the flagship, but the marketplace also covers web apps, online stores, SEO and growth, content, design, testing and automation — so you can keep building as your business grows.",
  },
  {
    q: "Are my payments secure?",
    a: "Payments are processed through established, PCI-compliant payment providers. Start50 never stores your full card details. Note: this platform is currently a demonstration and is not yet processing live orders.",
  },
];
