import {
  BASE_PAGES, CONTENT_KEPT_DAYS, EDIT_PACK_SIZE, FREE_EDITS_PER_DAY, HOSTING_GRACE_DAYS, HOSTING_YEARLY_USD,
  RENEW_WINDOW_DAYS, featureByKey,
} from "@/lib/portal/features";
import { SUPPORTED_TLDS } from "@/lib/domains/pricing";
import { site } from "@/lib/site";

export type Faq = { q: string; a: string };
export type FaqGroup = { id: string; title: string; items: Faq[] };

/* Prices and limits come from the same constants the checkout and dashboard use, so an
   answer here cannot drift from what a customer is charged. Every answer must be true of
   the product as it works today: when the product changes, change the answer with it. */
const price = (key: string) => `US$${featureByKey(key)?.price}`;
const hosting = `US$${HOSTING_YEARLY_USD}`;
const email = site.contactEmail;
const endings = SUPPORTED_TLDS.map((t) => `.${t}`).join(", ");

/** The short list: the home page, pricing, how-it-works and campaign pages. */
export const faqs: Faq[] = [
  {
    q: "What exactly do I get for $50?",
    a: `A functional, professional multi-page business website — mobile-first, fast and SEO-ready — published at a Start50 address so you can go live immediately. The $50 is paid once and includes your first year of hosting. From the second year, hosting is ${hosting} a year per website; we never charge it automatically. Your own domain name is a separate yearly purchase from your dashboard, always shown with its first-year and renewal price before you pay.`,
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
    a: `Yes. Your website launches at a Start50 address, and you can add your own name at any time: open My Domains in your dashboard, search for a name and pay. It is registered in your name and connected to your website for you. It is a separate yearly purchase from hosting, and its first-year and renewal prices are shown before you pay. Nothing is renewed without you seeing the cost first.`,
  },
  {
    q: "Can I edit the website after it's built?",
    a: `Yes. From your dashboard you change words, photos, colours and pages by typing what you want. ${FREE_EDITS_PER_DAY} edits a day are free; if you need more, a pack of ${EDIT_PACK_SIZE} extra edits is ${price("ai-edits")}.`,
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
    a: "No. Today you can buy the website, your own domain name, add-ons in your dashboard (extra edits, a photo upgrade, an extra page and hosting renewal), blog posts from US$10, and SEO, GEO and AEO plans. The larger Launch Business and Launch Growth websites are built to order by our team: send an enquiry (their automated version is coming soon). Business email, online stores, branding and business setup are coming soon and are marked that way across the site.",
  },
  {
    q: "Are my payments secure?",
    a: "Payments are processed through established, PCI-compliant payment providers. Start50 never stores your full card details. Note: this platform is currently a demonstration and is not yet processing live orders.",
  },
];

/** The full pool, grouped by subject: the /faq page. */
export const faqGroups: FaqGroup[] = [
  {
    id: "basics",
    title: "The basics",
    items: [
      { q: "What is Start50?", a: "Start50 builds a complete business website for you from a short description of your business. You see the finished site before you pay, change anything by chat, and pay US$50 to put it live." },
      { q: "Who is Start50 for?", a: "Anyone starting or running a small business who wants to be online today without learning a website tool: shops, restaurants, tradespeople, freelancers, consultants, home businesses and new start-ups." },
      { q: "Do I need any technical skill?", a: "No. You describe your business in a sentence or two and the website is built for you. Changes are made by typing what you want in plain words. There is no editor to learn." },
      { q: "What do I need before I start?", a: "Only an idea of your business: what it is, where you are, what you sell or do, and what makes you different. A business name helps if you have one. You do not need photos, text or a logo to begin." },
      { q: "Is it really live in 30 minutes?", a: "Usually faster. Your website is built within five minutes and you see it before you pay. Most people then spend a few minutes changing words, colours and photos by chat. It goes live the moment your payment clears." },
      { q: "Can I see my website before I pay?", a: "Yes. The site is built first and shown to you as a full preview. You pay only when you are happy with it." },
      { q: "Do I need an account to start?", a: "Not to start. You can build and pay as a guest. Right after payment you create a free account, which is where you edit your site, read messages from visitors, renew hosting and add extras." },
      { q: "Can I build my website on a phone?", a: "Yes. The builder works in a phone browser, and a build carries on if your screen sleeps or the page reloads." },
      { q: "Can I buy a website right now?", a: "Start50 is in its final testing stage. Checkout currently runs in test mode, so no real money is charged yet. Live orders open at launch." },
    ],
  },
  {
    id: "pricing",
    title: "Price and payment",
    items: [
      { q: "How much does a website cost?", a: `US$50, paid once. That includes the website, publishing it at a Start50 web address, a secure (HTTPS) connection and your first year of hosting. From the second year, hosting is ${hosting} a year per website.` },
      { q: "Is there a monthly subscription?", a: `No. The website is a one-time US$50. Hosting after the first year is ${hosting} once a year, and you renew it yourself: nothing is charged automatically.` },
      { q: "Are there any other charges?", a: `Only if you choose an extra: ${EDIT_PACK_SIZE} extra AI edits for ${price("ai-edits")}, a premium photo upgrade for ${price("premium-photos")}, an additional (sixth) page for ${price("extra-page")}, or your own domain name, which is priced per name and paid yearly. Every price is shown before you pay.` },
      { q: "Will I be charged automatically later?", a: "No. We never charge your card by ourselves. Hosting and domains are renewed by you, from your dashboard, when you choose to." },
      { q: "How do I pay?", a: "By card on a secure Stripe checkout page. Start50 never sees or stores your card details." },
      { q: "Which currency are prices in?", a: "Prices are in US dollars. Local tax may be added at checkout, and the checkout page may show the total in your local currency." },
      { q: "What is your refund policy?", a: `If what was delivered does not match what was described and we cannot put it right, you are entitled to a refund for the affected work. Because you see the finished website before paying, a delivered website is generally non-refundable. To ask, email ${email} with your order number. The full policy is on the Refund policy page.` },
      { q: "Can I get a bigger website than the $50 one?", a: "Yes. Launch Business (US$149) and Launch Growth (US$349) have more pages, copywriting and deeper SEO. Today they are built to order by the Start50 team: use the Enquire button on the Pricing page and you get the details and a secure payment link." },
      { q: "Can I have more than one website?", a: `Yes. Each website is US$50 with its own first year of hosting, then ${hosting} a year each. All of them appear in the same dashboard.` },
    ],
  },
  {
    id: "building",
    title: "Building your website",
    items: [
      { q: "How do I start?", a: "Go to the Build page and describe your business in a sentence or two, or pick a template from the Templates page first. Your site is ready within five minutes." },
      { q: "I don't know what to write in the description.", a: "On the Build page, tap one of the example descriptions and edit it to fit you, or press \"Help me write it\" and answer four short questions (what kind of business, where, what you sell, why customers choose you). The description is written for you." },
      { q: "What should a good description include?", a: "What kind of business it is, where you are, what you sell or do, and what makes you different. One or two sentences is enough." },
      { q: "How long does a build take?", a: "The first version of the site is ready within five minutes. Each change by chat takes about a minute." },
      { q: "Do you have templates?", a: "Yes, more than 1,200 across over 100 kinds of business. Open the Templates page, filter by business type, look, layout or colour, and press Use template. You do not need a template: describing your business works just as well." },
      { q: "I don't like any of the templates. What now?", a: "You don't need one. Describe your business on the Build page and a site is designed for you. You can also start from any template and then change the look, colours, wording and pages by chat." },
      { q: "Will the website invent things about my business?", a: "The text is written from your description. The builder is set not to invent a team, staff, a founder or customers for you. Do read your site before you publish, and correct any detail such as prices or opening hours by chat." },
      { q: "How many free tries do I get before buying?", a: "Before you buy, you get a limited number of free builds and chat edits each day, enough to see your website and shape it." },
      { q: "What if I close the page while it is building?", a: "Your build is kept. Open the Build page again on the same device and it carries on from where it was." },
    ],
  },
  {
    id: "design",
    title: "Design, pages and photos",
    items: [
      { q: "How many pages can my website have?", a: `Up to ${BASE_PAGES} pages as standard. A sixth page can be added for ${price("extra-page")}.` },
      { q: "Can I change the colours?", a: "Yes. In the builder, open Colours and pick one of the colour themes, or choose any colour on the colour wheel and switch between a light or dark background. The whole site recolours instantly." },
      { q: "Can I change the design, text or pages?", a: "Yes. Type what you want in the chat box, for example \"make it more minimal\", \"change the headline to…\" or \"add a menu page\". You can also switch between looks and layouts with the buttons at the top of the builder." },
      { q: "Where do the photos come from?", a: "They are generated or selected to match your kind of business, and no photo is repeated on your site." },
      { q: "What is the premium photo upgrade?", a: `For ${price("premium-photos")}, every photo on your site is replaced with new, higher-quality images made for your business.` },
      { q: "Does my website work on mobile phones?", a: "Yes. Every Start50 website is designed for phones first and adjusts to tablets and computers." },
      { q: "Can I add my Instagram, LinkedIn or X?", a: "Yes. In the builder or the editor, open Social links and paste your page address or handle. The icons appear near the bottom of every page." },
      { q: "Does the contact form really work?", a: "Yes. Messages your visitors send arrive in your dashboard under Messages. Reply to them from your own email. We do not yet email you when a new message arrives, so check your dashboard." },
    ],
  },
  {
    id: "editing",
    title: "After you buy",
    items: [
      { q: "Where is my website after I pay?", a: "It is live straight away at a Start50 web address, shown on your order page and in your dashboard under My Websites." },
      { q: "How do I edit my website after buying it?", a: "Sign in, open your dashboard, choose Edit Website, make your changes by chat or with the colour and social link panels, then press Publish changes. Your live site updates at once and keeps the same address." },
      { q: "How many changes can I make?", a: `${FREE_EDITS_PER_DAY} AI edits a day are free on each site. If you need more in a day, a pack of ${EDIT_PACK_SIZE} extra edits is ${price("ai-edits")} and never expires.` },
      { q: "I paid but did not get my account link. What do I do?", a: `The link is shown on screen right after payment and also sent to the email you paid with (check spam). If you cannot find it, sign in with the email you paid with and your website will be waiting in your dashboard. If that does not work, write to ${email} with your order number.` },
      { q: "How do I sign in?", a: "Use the Sign in link at the top of the site, with your email and password or with Google. Your dashboard opens after signing in." },
      { q: "Will my site show up on Google?", a: "Every page of your site has its own web address and can be found by search engines. Appearing in results takes time and is decided by the search engine, so we cannot promise a position." },
      { q: "Who owns my website content?", a: "You do. The words and pictures on your site are yours to use for your business." },
    ],
  },
  {
    id: "domains",
    title: "Your own domain name",
    items: [
      { q: "Can I have my own domain name, like mybusiness.com?", a: `Yes. Sign in, open My Domains in your dashboard, search for a name and pay. The domain is registered in your name and connected to your website for you. Endings available now: ${endings}.` },
      { q: "How much does a domain cost?", a: "Each name has its own price, so there is no single figure. When you search, every available name shows two prices: the first year, which you pay today, and the price for each later year. You see both before you pay." },
      { q: "Why are there two prices for a domain?", a: "Many domain endings cost less in the first year than in later years. We show the renewal price next to the first-year price so that you know the real yearly cost before you buy, not a year later." },
      { q: "How do I buy a domain?", a: "You need a live Start50 website first. Then open My Domains in your dashboard, type the name you want (or leave the box empty for ideas based on your business name), choose one, fill in the owner details and pay by card." },
      { q: "How long until my domain works?", a: "Usually a few minutes after payment, and it can take up to a few hours. My Domains shows the status: Registering, Connecting, then Live." },
      { q: "Do I have to set up DNS or anything technical?", a: "No. After payment the domain is registered and pointed at your website for you, with a secure (HTTPS) connection. There are no settings for you to change." },
      { q: "Who owns the domain?", a: "You do. It is registered in the name you enter at purchase, not in Start50's name, and it is yours to keep or move." },
      { q: "Why do you ask for my name, address and phone number?", a: "Domain registries require the owner's contact details for every domain. They are used to register the name to you and are kept private where the ending allows." },
      { q: "Why do I have to confirm my email after buying a domain?", a: "Domain rules require the owner to confirm their email address within 15 days, or the domain stops working. You get an email with a link after buying. If you cannot find it, open My Domains and press Send the email again." },
      { q: "Does my domain renew automatically?", a: "No. A domain is paid one year at a time. We remind you before it is due and you renew it from your dashboard. We never charge your card by ourselves." },
      { q: "Can I get a refund for a domain?", a: "Once a domain is registered, the payment cannot be refunded, because the registry charges for it. If we cannot register the name you paid for, you are refunded in full automatically." },
      { q: "Can I move my domain to another provider later?", a: `Yes. Registry rules lock a new domain for the first 60 days. After that you can move it whenever you like: email ${email} from your account email and ask for the transfer code.` },
      { q: "The name I want is taken. What can I do?", a: "The search shows available alternatives, such as the same name on another ending or with a small addition. Specially priced (premium) names are not sold." },
      { q: "Is hosting included with a domain?", a: `No, they are separate. The domain is your address; hosting keeps the website online. Your first year of hosting is included in the US$50 website, then it is ${hosting} a year.` },
      { q: "I already own a domain. Can I use it?", a: "Not yet. Connecting a domain you bought elsewhere, without moving it, is coming soon. Today you can register a new name from My Domains." },
      { q: "Do you sell .sg or .com.sg names?", a: "Not yet. They need a Singapore-accredited registrar and a Singpass confirmation, and are planned. They will appear in My Domains when they are ready." },
    ],
  },
  {
    id: "hosting",
    title: "Hosting and renewals",
    items: [
      { q: "What is hosting, and do I need it?", a: "Hosting is what keeps your website online at its address, with a secure connection. Every website needs it. Your first year is included in the US$50." },
      { q: "What happens after the first year?", a: `Hosting is ${hosting} a year per website. Your dashboard shows the date it is paid until. You can renew from ${RENEW_WINDOW_DAYS} days before that date, under Hosting & Renewals.` },
      { q: "What if I do not renew hosting?", a: `Your site stays online for ${HOSTING_GRACE_DAYS} days after the renewal date, then goes offline. Nothing is deleted: your content is kept for ${CONTENT_KEPT_DAYS} days after that, and renewing brings the site straight back.` },
      { q: "Is hosting charged automatically?", a: "No. We never charge your card by ourselves. You renew from your dashboard when you choose to." },
      { q: "If I renew late, do I pay for the time my site was offline?", a: "No. A renewal paid after a lapse runs for a year from the day you pay it." },
    ],
  },
  {
    id: "growth",
    title: "Blog posts and SEO",
    items: [
      { q: "Do you write blog posts?", a: "Yes. A manual blog post is US$10 per blog. Automated blogs with bulk upload are US$50 and include 50 blogs. Automated blogs with preview and approve are US$100 and include 50 blogs, and you approve each one first. Order from the Blog Content page under Products; we confirm the details and send a secure payment link." },
      { q: "Do you offer SEO, GEO or AEO?", a: "Yes, in three plans: Basic, Business and Enterprise. Basic gets your pages indexed on Google and Bing, sets up Search Console, Bing Webmaster Tools and your Google Business Profile, and makes your business details readable by AI assistants. Business and Enterprise add more. Basic is US$29.99 and Business is US$99.99, each paid once; Enterprise is priced on request." },
      { q: "What do GEO and AEO mean?", a: "They are about being found by AI assistants as well as search engines. GEO (generative engine optimisation) and AEO (answer engine optimisation) make your business details easy for AI tools to read and quote." },
      { q: "Can you guarantee a Google ranking?", a: "No. Nobody can guarantee rankings, and we do not promise them. Search engines decide positions, and results take time." },
    ],
  },
  {
    id: "coming-soon",
    title: "What is not available yet",
    items: [
      { q: "Do you offer business email?", a: "Not yet. A professional inbox on your own domain is planned and will appear in your dashboard when it is ready." },
      { q: "Do you build online shops or booking systems?", a: "Not yet. These are shown as Coming soon in the dashboard. Today Start50 builds business websites with a contact form and a products or menu section for display." },
      { q: "Can my website take payments?", a: "Not yet. Taking payments on your site is shown as Coming soon in your dashboard." },
      { q: "Can my website be in more than one language?", a: "Serving one site in several languages is shown as Coming soon in your dashboard." },
      { q: "Can you register my company?", a: "Not yet. Guided company registration for Singapore and the United States is planned and is marked Coming soon. The Business Setup page explains the steps of starting a business today." },
    ],
  },
  {
    id: "support",
    title: "Support, privacy and security",
    items: [
      { q: "What support is included?", a: "Start50 is self-service, so that it stays affordable and you pay only for what you need. You manage everything yourself from your dashboard, and the help assistant answers questions at any time. There is no dedicated customer service team and no guaranteed response time." },
      { q: "Where is the help assistant?", a: "It is the Help button at the bottom right of every page. It answers at once, at any hour." },
      { q: "How do I contact a person?", a: `Start50 has no customer service desk: most things are done from your dashboard. For an account or payment problem you cannot solve there, email ${email} with your order number. There is no guaranteed response time.` },
      { q: "Is there a phone or WhatsApp number?", a: "There is a sales line, by email or WhatsApp, on the Contact page. It is for sales enquiries only, such as buying for a larger business. It is not a support line." },
      { q: "Can I get dedicated support or a service agreement?", a: `Dedicated support is a separate offering, generally for larger businesses with several products or sites. Email ${email} to ask about it.` },
      { q: "Is my data safe?", a: "Your site and account are stored with established hosting and database providers, connections are encrypted, and card payments are handled by Stripe. Details are in the Privacy policy." },
      { q: "How do cookies work on this site?", a: "Only essential cookies are used unless you switch on measurement cookies. You can change your choice at any time with the Cookie settings link at the bottom of any page." },
    ],
  },
];

/** Every question in the pool, flat. */
export const allFaqs: Faq[] = faqGroups.flatMap((g) => g.items);
