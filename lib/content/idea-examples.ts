/* Ready-made business descriptions, for people who don't know what to write.
   CLIENT-SAFE. Each one is a good prompt for the builder: what the business is,
   where it is, what it sells and what makes it worth choosing. */

export interface IdeaExample { label: string; text: string }

export const IDEA_EXAMPLES: IdeaExample[] = [
  { label: "Home bakery", text: "A home bakery in Singapore making custom celebration cakes and cupcakes to order, known for less-sweet recipes and island-wide delivery." },
  { label: "Tuition centre", text: "A small tuition centre in Tampines teaching primary and secondary maths and science in groups of six, run by two former school teachers." },
  { label: "Hair salon", text: "A neighbourhood hair salon offering cuts, colouring and treatments for women and men, with online booking and late opening on weekdays." },
  { label: "Plumber", text: "A licensed plumber serving homes across Singapore for leaks, chokes and water-heater installation, with same-day visits and clear upfront prices." },
  { label: "Café", text: "A cosy café serving specialty coffee, all-day brunch and house-baked pastries, with a quiet corner for working and private events on request." },
  { label: "Yoga studio", text: "A boutique yoga studio with small classes for beginners and regulars, prenatal sessions, and a first-class-free offer for new members." },
  { label: "Freelance designer", text: "A freelance graphic designer creating logos, packaging and social media content for small brands, with fixed-price packages and a one-week turnaround." },
  { label: "Online boutique", text: "An online boutique selling modest women's fashion in breathable fabrics, with new drops every month and free returns in Singapore and Malaysia." },
  { label: "Cleaning service", text: "A home and office cleaning service with vetted cleaners, weekly or one-off bookings, and eco-friendly products as standard." },
  { label: "Personal trainer", text: "A personal trainer offering one-to-one and small-group strength training for busy professionals, at home, outdoors or at a private gym." },
  { label: "Photographer", text: "A wedding and family photographer with a natural, candid style, offering half-day and full-day packages and a private online gallery." },
  { label: "Accounting firm", text: "A small accounting firm handling bookkeeping, GST filing and annual accounts for startups and small businesses, with fixed monthly fees." },
];

/** Common kinds of business for the "help me write it" form. */
export const BUSINESS_KINDS: string[] = [
  "home bakery", "café", "restaurant", "food stall", "catering service", "hair salon", "beauty salon", "nail studio", "spa",
  "tuition centre", "music school", "yoga studio", "gym", "personal training service", "clinic", "dental clinic", "physiotherapy clinic",
  "cleaning service", "plumbing service", "electrician service", "aircon servicing company", "renovation contractor", "interior design studio",
  "online shop", "clothing boutique", "florist", "gift shop", "pet grooming salon", "photography studio", "wedding planning service",
  "freelance design studio", "marketing agency", "accounting firm", "law firm", "consulting firm", "real estate agency", "travel agency",
  "car workshop", "laundry service", "handmade crafts business",
];

/**
 * Turn four short answers into one clear description. Everything except the kind of
 * business is optional, so even one answer gives a usable result.
 */
export function composeIdea(a: { name?: string; kind: string; place?: string; offer?: string; special?: string }): string {
  const kind = a.kind.trim();
  if (!kind) return "";
  const an = /^[aeiou]/i.test(kind) ? "An" : "A";
  const name = a.name?.trim();
  const place = a.place?.trim();
  const offer = a.offer?.trim().replace(/\.$/, "");
  const special = a.special?.trim().replace(/\.$/, "");
  let s = name ? `${name}, ${an.toLowerCase()} ${kind}` : `${an} ${kind}`;
  if (place) s += ` in ${place}`;
  if (offer) s += ` offering ${offer}`;
  s += ".";
  if (special) s += ` What makes us different: ${special}.`;
  return s;
}
