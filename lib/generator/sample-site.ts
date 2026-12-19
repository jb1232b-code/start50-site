import type { GeneratedSite } from "./site-schema";

/**
 * A hand-written example of what the generator will produce for a customer.
 * Used to preview the renderer before the Claude API / DB are wired.
 * (This is the SHAPE the AI fills — content here is illustrative, not real.)
 */
export const sampleSite: GeneratedSite = {
  schemaVersion: 1,
  slug: "riverside-coffee",
  businessName: "Riverside Coffee",
  tagline: "Small-batch coffee by the water",
  template: "classic",
  theme: {
    primary: "#1f6f4f",
    accent: "#e0a73b",
    background: "#ffffff",
    text: "#1a1a1a",
    font: "modern",
    radius: "round",
  },
  nav: [
    { label: "Menu", href: "#services" },
    { label: "Our story", href: "#about" },
    { label: "Visit", href: "#contact" },
  ],
  pages: [
    {
      path: "/",
      title: "Riverside Coffee",
      sections: [
        {
          kind: "hero",
          headline: "Great coffee, right by the river",
          subhead:
            "Freshly roasted, carefully brewed, and served with a view. Drop in for your morning cup or a slow weekend brunch.",
          ctaLabel: "See the menu",
          ctaHref: "#services",
          image: { query: "cozy riverside coffee shop interior morning light", alt: "Riverside Coffee interior" },
        },
        {
          kind: "features",
          title: "Why people keep coming back",
          items: [
            { title: "Small-batch roasts", description: "Beans roasted in-house every week for peak freshness.", icon: "coffee" },
            { title: "Riverfront seating", description: "Watch the water go by from our outdoor deck.", icon: "sun" },
            { title: "Friendly baristas", description: "They'll remember your order by your second visit.", icon: "heart" },
          ],
        },
        {
          kind: "services",
          title: "On the menu",
          items: [
            { name: "Espresso & flat white", description: "Classic espresso drinks, pulled to order.", price: "$4.50" },
            { name: "Pour-over of the week", description: "A rotating single-origin, brewed by hand.", price: "$6.00" },
            { name: "Fresh pastries", description: "Croissants and bakes delivered each morning.", price: "$3.50" },
          ],
        },
        {
          kind: "about",
          title: "Our story",
          body:
            "Riverside Coffee started as a weekend stall and grew into the little café you see today. We care about two things: sourcing beans we're proud of, and giving our neighbourhood a warm place to slow down. Every cup is made by hand, and every regular is a friend.",
          image: { query: "barista pouring latte art", alt: "A barista at work" },
        },
        {
          kind: "testimonials",
          title: "What regulars say",
          items: [
            { quote: "The best flat white in the neighbourhood, hands down.", author: "Mei L.", role: "Regular since day one" },
            { quote: "I come for the coffee and stay for the river view.", author: "Daniel T." },
          ],
        },
        {
          kind: "faq",
          title: "Good to know",
          items: [
            { question: "Do you take reservations?", answer: "The deck is first-come, first-served, but large groups can call ahead." },
            { question: "Is there Wi-Fi?", answer: "Yes — free Wi-Fi for all our guests, with plenty of plug points." },
          ],
        },
        {
          kind: "contact",
          title: "Come visit",
          blurb: "Open daily, 7am–6pm. We'd love to see you.",
          email: "hello@riverside.coffee",
          phone: "+65 6123 4567",
          address: "12 River Walk, Singapore",
          showForm: true,
        },
      ],
    },
  ],
  seo: {
    title: "Riverside Coffee — Small-batch coffee by the water",
    description: "A neighbourhood café serving freshly roasted coffee and pastries with a riverfront view. Open daily 7am–6pm.",
  },
  footer: {
    text: "© Riverside Coffee. Made with Start50.",
    socials: [
      { platform: "Instagram", url: "https://instagram.com" },
      { platform: "Facebook", url: "https://facebook.com" },
    ],
  },
};
