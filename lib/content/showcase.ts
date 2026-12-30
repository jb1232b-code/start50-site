/* =========================================================================
   Websites built by the Start50 team, shown as references on the home page, with the
   owners' words on the Customer stories page (/resources/customer-stories).

   These are custom projects, not output of the US$50 instant builder, and the
   section says so.

   QUOTES. A quote is shown ONLY when `approved` is true, and that may be set
   only after the named person has seen and agreed to the exact wording. Until
   then the draft stays here, unpublished. Never switch one on from a
   description of what someone "would say".
   ========================================================================= */

export interface ShowcaseQuote {
  text: string;
  author: string;
  role: string;
  /** True only once the person has approved this exact wording. */
  approved: boolean;
}

export interface ShowcaseSite {
  name: string;
  url: string;
  kind: string;
  blurb: string;
  image: string;
  quote?: ShowcaseQuote;
}

export const SHOWCASE: ShowcaseSite[] = [
  {
    name: "Formscape",
    url: "https://formscape.co",
    kind: "Interior design studio, Singapore",
    blurb: "A calm, editorial site for a contemporary interior design studio: project galleries, services and a journal, in four languages.",
    image: "/showcase/formscape.webp",
    quote: {
      // Wording approved by Sureen Foo (confirmed by the founder, 30 Dec 2026). Do not reword without asking her again.
      text: "As a solo entrepreneur, this was the easiest way for me to get up and running. Within days of the site going live, enquiries started coming in.",
      author: "Sureen Foo",
      role: "Founder, Formscape",
      approved: true,
    },
  },
  {
    name: "Crelis",
    url: "https://crelis.ai",
    kind: "AI security company",
    blurb: "A full company site for an AI security startup: product, solutions, resources and partner pages, in four languages.",
    image: "/showcase/crelis.webp",
    quote: {
      // Wording approved by Akshat Chawla (confirmed by the founder, 30 Dec 2026). Do not reword without asking him again.
      text: "For an early-stage startup, building with Start50 was the fastest route. The design work after launch was beyond what we expected, and the whole site was built within a week of signing.",
      author: "Akshat Chawla",
      role: "Co-founder, Crelis",
      approved: true,
    },
  },
];
