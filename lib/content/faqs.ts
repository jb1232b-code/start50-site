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
    a: "Usually faster. Your website is built within five minutes and you see it before you pay. Most people then spend a few minutes changing words, colours and photos by chat. It goes live the moment your payment clears, so about 30 minutes covers the whole journey.",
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
    a: "Yes. From your dashboard you change words, photos, colours and pages by typing what you want. Ten edits a day are free; if you need more, a pack of 50 extra edits is US$10.",
  },
  {
    q: "What if I'm not happy with the result?",
    a: "You see your finished website before you pay, so you only pay for a site you like. After payment, the refund policy applies; it is linked at the bottom of every page.",
  },
  {
    q: "What support do I get?",
    a: "Start50 is built for people who prefer to pay only for what they need. It is self-service: you run everything from your dashboard, and an AI help assistant answers questions at any time. There is no dedicated customer service and no guaranteed response time. Dedicated support is a separate offering, generally for larger businesses.",
  },
  {
    q: "Is Start50 only for websites?",
    a: "No. Today you can buy the website, add-ons in your dashboard (extra edits, a photo upgrade, an extra page and hosting renewal), blog posts from US$10, and SEO, GEO and AEO plans. The larger Launch Business and Launch Growth websites are built to order by our team: send an enquiry (their automated version is coming soon). Your own domain, business email, online stores, branding and business setup are coming soon and are marked that way across the site.",
  },
  {
    q: "Are my payments secure?",
    a: "Payments are processed through established, PCI-compliant payment providers. Start50 never stores your full card details. Note: this platform is currently a demonstration and is not yet processing live orders.",
  },
];
