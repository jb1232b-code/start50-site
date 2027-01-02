import {
  CONTENT_KEPT_DAYS, EDIT_PACK_SIZE, FREE_EDITS_PER_DAY, HOSTING_GRACE_DAYS, HOSTING_YEARLY_USD, featureByKey,
} from "@/lib/portal/features";
import { SUPPORTED_TLDS } from "@/lib/domains/pricing";
import { site } from "@/lib/site";

/* =========================================================================
   The support library. The help assistant answers ONLY from these entries
   (plus, for a signed-in customer, the facts of their own account), so
   everything here must be true of the product as it works today. When the
   product changes, change the entry here in the same commit.

   Prices come from the same constants the checkout uses, so they cannot drift.
   ========================================================================= */

export interface SupportEntry { topic: string; q: string; a: string }

const price = (key: string) => `US$${featureByKey(key)?.price}`;
const email = site.contactEmail;
const TLDS = SUPPORTED_TLDS.map((t) => `.${t}`).join(", ");

export const SUPPORT_LIBRARY: SupportEntry[] = [
  // ── What it is and what it costs ──
  { topic: "Basics", q: "What is Start50?", a: "Start50 builds a complete business website for you from a short description of your business. You see the finished site before you pay, change anything by chat, and pay US$50 to put it live." },
  { topic: "Pricing", q: "How much does a website cost?", a: `US$50, paid once. That includes the website, publishing it at a Start50 web address, a secure (HTTPS) connection and your first year of hosting. From the second year, hosting is US$${HOSTING_YEARLY_USD} a year per website.` },
  { topic: "Pricing", q: "Is there a monthly subscription?", a: `No. The website is a one-time US$50. Hosting after the first year is US$${HOSTING_YEARLY_USD} once a year, and you renew it yourself: nothing is charged automatically.` },
  { topic: "Pricing", q: "Are there any other charges?", a: `Only if you choose an extra: ${EDIT_PACK_SIZE} extra AI edits for ${price("ai-edits")}, a premium photo upgrade for ${price("premium-photos")}, an additional (sixth) page for ${price("extra-page")}, or your own domain name, which is priced per name and paid yearly. Local tax may be added at checkout. Prices are in US dollars.` },
  { topic: "Pricing", q: "Can I see my website before paying?", a: "Yes. The site is built first and shown to you as a full preview. You pay only when you are happy with it." },
  { topic: "Status", q: "Can I buy a website right now?", a: "Start50 is in its final testing stage. Checkout currently runs in test mode, so no real money is charged yet. Live orders open at launch." },

  // ── Building ──
  { topic: "Building", q: "How do I start?", a: "Go to the Build page and describe your business in a sentence or two, or pick a template from the Templates page first. Your site is ready within five minutes." },
  { topic: "Building", q: "I don't know what to write in the description.", a: "On the Build page, tap one of the example descriptions and edit it to fit you, or press \"Help me write it\" and answer four short questions (what kind of business, where, what you sell, why customers choose you). The description is written for you." },
  { topic: "Building", q: "What should a good description include?", a: "What kind of business it is, where you are, what you sell or do, and what makes you different. One or two sentences is enough. A business name helps if you have one." },
  { topic: "Building", q: "How long does it take?", a: "The first version of the site is ready within five minutes. Each change by chat takes about a minute." },
  { topic: "Templates", q: "Do you have templates?", a: "Yes, more than 1,200 across over 100 kinds of business. Open the Templates page, filter by business type, look, layout or colour, and press Use template. You do not need a template: describing your business works just as well." },
  { topic: "Templates", q: "I don't like any of the templates.", a: "You don't need one. Describe your business on the Build page and a site is designed for you. You can also start from any template and then change the look, colours, wording and pages by chat." },
  { topic: "Design", q: "Can I change the colours?", a: "Yes. In the builder, open Colours and pick one of the colour themes, or choose any colour on the colour wheel and switch between a light or dark background. The whole site recolours instantly." },
  { topic: "Design", q: "Can I change the design, text or pages?", a: "Yes. Type what you want in the chat box, for example \"make it more minimal\", \"change the headline to…\" or \"add a menu page\". You can also switch between looks and layouts with the buttons at the top of the builder." },
  { topic: "Design", q: "How many pages can my website have?", a: `Up to five pages as standard. A sixth page can be added for ${price("extra-page")}.` },
  { topic: "Design", q: "Where do the photos come from?", a: "They are generated or selected to match your kind of business, and no photo is repeated on your site. If you want every photo replaced with higher-quality images, the premium photo upgrade does that." },
  { topic: "Building", q: "How many free changes can I make?", a: `Before you buy, you get a limited number of free builds and chat edits each day. After you buy, you get ${FREE_EDITS_PER_DAY} free AI edits a day on your site. If you need more in a day, a pack of ${EDIT_PACK_SIZE} extra edits is ${price("ai-edits")} and never expires.` },

  // ── Buying and account ──
  { topic: "Account", q: "Do I need an account?", a: "Not to start. You can build and pay as a guest. Right after payment you create a free account with a one-time link; that account is where you edit your site, read messages from visitors, renew hosting and add extras." },
  { topic: "Account", q: "I paid but did not get my account link.", a: `The link is shown on screen right after payment and also sent to the email you paid with (check spam). If you cannot find it, sign in with the email you paid with and your website will be waiting in your dashboard. If that does not work, write to ${email} with your order number.` },
  { topic: "Account", q: "How do I sign in?", a: "Use the Sign in link at the top of the site, with your email and password or with Google. Your dashboard opens after signing in." },
  { topic: "Payment", q: "How do I pay?", a: "By card on a secure Stripe checkout page. Start50 never sees or stores your card details." },
  { topic: "Payment", q: "What is your refund policy?", a: `If what was delivered does not match what was described and we cannot put it right, you are entitled to a refund for the affected work. Because you see the finished website before paying, a delivered website is generally non-refundable. To ask, email ${email} with your order number. The full policy is on the Refund policy page.` },

  // ── After purchase ──
  { topic: "After purchase", q: "Where is my website after I pay?", a: "It is live straight away at a Start50 web address, shown on your order page and in your dashboard under My Websites. You can add your own domain name from My Domains at any time." },
  { topic: "After purchase", q: "How do I edit my website after buying it?", a: "Sign in, open your dashboard, choose Edit Website, make your changes by chat or with the colour and social link panels, then press Publish changes. Your live site updates at once and keeps the same address." },
  { topic: "After purchase", q: "Does the contact form on my website work?", a: "Yes. Messages your visitors send arrive in your dashboard under Messages. Reply to them from your own email. We do not yet email you when a new message arrives, so check your dashboard." },
  { topic: "After purchase", q: "Can I add my Instagram, LinkedIn or X?", a: "Yes. In the builder or the editor, open Social links and paste your page address or handle. The icons appear near the bottom of every page." },
  { topic: "After purchase", q: "Will my site show up on Google?", a: "Every page of your site has its own web address and can be found by search engines. Appearing in results takes time and is decided by the search engine, so we cannot promise a position." },

  // ── Hosting ──
  { topic: "Hosting", q: "What happens after the first year?", a: `Hosting is US$${HOSTING_YEARLY_USD} a year per website. Your dashboard shows the date it is paid until. You can renew from 60 days before that date, under Hosting & Renewals.` },
  { topic: "Hosting", q: "What if I do not renew hosting?", a: `Your site stays online for ${HOSTING_GRACE_DAYS} days after the renewal date, then goes offline. Nothing is deleted: your content is kept for ${CONTENT_KEPT_DAYS} days after that, and renewing brings the site straight back.` },
  { topic: "Hosting", q: "Is hosting charged automatically?", a: "No. We never charge your card by ourselves. You renew from your dashboard when you choose to." },

  // ── Domains ──
  { topic: "Domains", q: "Can I have my own domain name, like mybusiness.com?", a: `Yes. Sign in, open My Domains in your dashboard, search for a name and pay. The domain is registered in your name and connected to your website for you. Endings available now: ${TLDS}.` },
  { topic: "Domains", q: "How much does a domain cost?", a: "Each name has its own price, so there is no single figure. When you search, every available name shows two prices: the first year, which you pay today, and the price for each later year. You see both before you pay." },
  { topic: "Domains", q: "How do I buy a domain?", a: "You need a live Start50 website first. Then open My Domains in your dashboard, type the name you want (or leave the box empty for ideas from your business name), choose one, fill in the owner details and pay by card." },
  { topic: "Domains", q: "How long until my domain works?", a: "Usually a few minutes after payment, and it can take up to a few hours. My Domains shows the status: Registering, Connecting, then Live." },
  { topic: "Domains", q: "Who owns the domain?", a: "You do. It is registered in the name you enter at purchase, not in Start50's name, and it is yours to keep or move." },
  { topic: "Domains", q: "Why do I have to confirm my email for a domain?", a: "Domain rules require the owner to confirm their email address within 15 days, or the domain stops working. You get an email with a link after buying. If you cannot find it, open My Domains and press Send the email again." },
  { topic: "Domains", q: "Does my domain renew automatically?", a: "No. A domain is paid one year at a time. We remind you before it is due and you renew it from your dashboard. We never charge your card by ourselves." },
  { topic: "Domains", q: "Can I get a refund for a domain?", a: "Once a domain is registered, the payment cannot be refunded, because the registry charges for it. If we cannot register the name you paid for, you are refunded in full automatically." },
  { topic: "Domains", q: "Can I move my domain to another provider?", a: `Yes. Registry rules lock a new domain for the first 60 days. After that you can move it whenever you like: email ${email} from your account email and ask for the transfer code.` },
  { topic: "Domains", q: "Is hosting included with a domain?", a: `No, they are separate. The domain is your address; hosting keeps the website online. Your first year of hosting is included in the US$50 website, then it is US$${HOSTING_YEARLY_USD} a year.` },
  { topic: "Domains", q: "I already own a domain. Can I use it?", a: "Not yet. Connecting a domain you bought elsewhere, without moving it, is coming soon. Today you can register a new name from My Domains." },
  { topic: "Domains", q: "Do you offer .sg domains or business email?", a: "Not yet. .sg and .com.sg names and business email are planned and will appear in your dashboard when they are ready." },
  { topic: "Domains", q: "The name I want is taken. What can I do?", a: "The search shows available alternatives, such as the same name on another ending or with a small addition. Specially priced (premium) names are not sold." },

  // ── Blogs and SEO ──
  { topic: "Growth", q: "Do you write blog posts?", a: "Yes. A manual blog post is US$10 per blog. Automated blogs with bulk upload are US$50 and include 50 blogs. Automated blogs with preview and approve are US$100 and include 50 blogs, and you approve each one first. Order from the Blog Content page under Products; we confirm the details and send a secure payment link." },
  { topic: "Growth", q: "Do you offer SEO, GEO or AEO?", a: "Yes, in three plans: Basic, Business and Enterprise. Basic gets your pages indexed on Google and Bing, sets up Search Console, Bing Webmaster Tools and your Google Business Profile, and makes your business details readable by AI assistants. Business and Enterprise add more. Basic is US$29.99 and Business is US$99.99, each paid once; Enterprise is priced on request. Order from the SEO, GEO and AEO page under Products. Nobody can guarantee rankings and we do not promise them." },

  // ── Other ──
  { topic: "Other", q: "Can I get a bigger website than the $50 one?", a: "Yes. Launch Business (US$149) and Launch Growth (US$349) have more pages, copywriting and deeper SEO. Today they are built to order by the Start50 team: use the Enquire button on the Pricing page and you get the details and a secure payment link. The instant, automated version of these packages is coming soon." },
  { topic: "Other", q: "Do you build online shops, booking systems or company registration?", a: "Not yet. These are shown as Coming soon in the dashboard. Today Start50 builds business websites with a contact form and a products or menu section for display." },
  { topic: "Other", q: "Who owns my website content?", a: "You do. The words and pictures on your site are yours to use for your business." },
  { topic: "Other", q: "Is my data safe?", a: "Your site and account are stored with established hosting and database providers, connections are encrypted, and card payments are handled by Stripe. Details are in the Privacy policy." },
  { topic: "Other", q: "How do cookies work on this site?", a: "Only essential cookies are used unless you switch on measurement cookies. You can change your choice at any time with the Cookie settings link at the bottom of any page." },
  { topic: "Support", q: "What support is included?", a: "Start50 is self-service, so that it stays affordable and you pay only for what you need. You manage everything yourself from your dashboard, and this help assistant answers questions at any time. There is no dedicated customer service team and no guaranteed response time." },
  { topic: "Support", q: "Can I get dedicated support or a service agreement?", a: `Dedicated support is a separate offering, generally for larger businesses with several products or sites. Email ${email} to ask about it.` },
  { topic: "Support", q: "Is there a phone or WhatsApp number?", a: "There is a sales line, by email or WhatsApp, on the Contact page. It is for sales enquiries only, such as buying for a larger business or asking for something that is not in the catalogue. It is not a support line. For help with your website, ask this assistant or use your dashboard." },
  { topic: "Other", q: "How do I contact a person?", a: `Start50 has no customer service desk: most things are done from your dashboard, and this assistant can explain how. For an account or payment problem you cannot solve there, email ${email} with your order number. There is no guaranteed response time.` },
];

/** Questions offered as one-tap starters in the help window. */
export const SUPPORT_STARTERS = [
  "How much does a website cost?",
  "I don't know what to write in the description.",
  "What happens after the first year?",
  "Can I have my own domain name?",
];
