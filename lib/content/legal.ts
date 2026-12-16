import { site } from "@/lib/site";

export type LegalSection = { heading: string; paras?: string[]; list?: string[] };
export type LegalDoc = {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
};

const UPDATED = "December 2026";
const email = site.contactEmail;

/**
 * Plain-language policies written for a small digital-services business.
 * These are honest, general-purpose policies — not legal advice — and note
 * clearly that the platform is in development and not yet taking live orders.
 * They should be reviewed by a qualified professional before live trading.
 */
export const legalDocs: Record<string, LegalDoc> = {
  terms: {
    title: "Terms & Conditions",
    updated: UPDATED,
    intro:
      "These terms govern your use of the Start50 website and services. By using Start50 or purchasing a service, you agree to them.",
    sections: [
      { heading: "1. Who we are", paras: [`Start50 ("we", "us") provides digital services such as websites, landing pages and related add-ons. You can reach us at ${email}.`] },
      { heading: "2. Our services", paras: ["We build and deliver digital services as described on the relevant service or package page. The scope, price and estimated timeline for each order are shown before you pay. We deliver what is described in that agreed scope."] },
      { heading: "3. Orders and payment", paras: ["Prices are shown in US dollars and are one-time unless clearly marked as recurring. Any add-ons, custom domains or renewals display their price — including renewal costs — before purchase. Payment is processed by third-party payment providers; we never store your full card details."] },
      { heading: "4. Your responsibilities", list: ["Provide accurate information and the content needed to complete your order.", "Ensure you have the rights to any text, images or branding you supply.", "Use the services and any resulting website lawfully and within our Acceptable Use Policy."] },
      { heading: "5. Delivery timelines", paras: ["Estimated delivery times (such as “about 30 minutes” for a starter website) begin once required inputs are submitted and payment has cleared. Timelines are good-faith estimates and can vary with scope and the completeness of your inputs."] },
      { heading: "6. Intellectual property", paras: ["On full payment, you own the content and the delivered website for your own business use. We retain rights to our underlying tools, templates and platform. We may show non-confidential work as examples unless you ask us not to."] },
      { heading: "7. Refunds", paras: ["Refunds are governed by our Refund Policy, which forms part of these terms."] },
      { heading: "8. Liability", paras: ["We provide our services with reasonable care and skill. To the extent permitted by law, our total liability for any order is limited to the amount you paid for that order. We are not liable for indirect or consequential losses."] },
      { heading: "9. Development status", paras: ["Start50 is currently in active development and is not yet processing live customer orders. Features described on this site may change before launch."] },
      { heading: "10. Changes and contact", paras: [`We may update these terms from time to time; the current version is always posted here. Questions? Email ${email}.`] },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    updated: UPDATED,
    intro:
      "This policy explains what personal information we collect, why, and the choices you have.",
    sections: [
      { heading: "1. Information we collect", list: ["Details you give us: name, email, and the content you submit for an order or enquiry.", "Payment information: processed by our payment providers — we do not store full card numbers.", "Usage data: basic analytics about how the site is used, collected only with your consent (see our Cookie Policy)."] },
      { heading: "2. How we use it", list: ["To deliver the services you order and respond to your enquiries.", "To operate, secure and improve our website and services.", "To send you information about your order. We only send marketing messages if you ask us to."] },
      { heading: "3. Legal bases", paras: ["We process your information to perform our contract with you, to meet legal obligations, with your consent (for analytics and marketing), and for our legitimate interest in running the business responsibly."] },
      { heading: "4. Sharing", paras: ["We share information only with service providers who help us operate — such as payment processing, hosting and email — under appropriate safeguards. We do not sell your personal information."] },
      { heading: "5. Retention", paras: ["We keep personal information only as long as needed for the purposes above or as required by law, then delete or anonymise it."] },
      { heading: "6. Your rights", paras: [`Depending on where you live, you may have rights to access, correct, delete or restrict use of your information, and to withdraw consent. To exercise these, email ${email}.`] },
      { heading: "7. Security", paras: ["We use reasonable technical and organisational measures to protect your information. No method of transmission or storage is completely secure, but we work to protect it."] },
      { heading: "8. Contact", paras: [`For any privacy question or request, contact ${email}.`] },
    ],
  },
  refunds: {
    title: "Refund Policy",
    updated: UPDATED,
    intro:
      "We want you to be happy with your order. This policy explains when refunds apply.",
    sections: [
      { heading: "1. Scope-based guarantee", paras: ["Each package lists a clear scope before you pay. If the delivered work does not match that agreed scope and we cannot put it right, you are entitled to a refund for the affected work."] },
      { heading: "2. Before work begins", paras: ["If you cancel before we have started building your order, you can request a full refund of that order."] },
      { heading: "3. After delivery", paras: ["Because our services are custom digital work, once an order has been built and delivered to the agreed scope it is generally non-refundable. Where something is genuinely wrong, we will first work with you to fix it."] },
      { heading: "4. Third-party costs", paras: ["Costs paid to third parties on your behalf — such as domain registrations — are non-refundable once purchased, because they are charged by the provider. Their price and renewal are always shown before purchase."] },
      { heading: "5. How to request", paras: [`To request a refund, email ${email} with your order details and the reason. We aim to respond within a few business days.`] },
      { heading: "6. Development status", paras: ["Start50 is not yet processing live orders. This policy will apply to orders once live trading begins."] },
    ],
  },
  "acceptable-use": {
    title: "Acceptable Use Policy",
    updated: UPDATED,
    intro:
      "To keep Start50 safe and lawful for everyone, you agree not to use our services for the activities below.",
    sections: [
      { heading: "Prohibited content and activity", list: [
        "Anything illegal, or that infringes others' intellectual property or privacy.",
        "Fraud, scams, phishing, or impersonating a person or organisation.",
        "Malware, hacking, or attempts to disrupt our systems or others'.",
        "Hateful, harassing, or sexually exploitative content, especially involving minors.",
        "Spam or unsolicited bulk messaging.",
        "Regulated activities (such as certain financial, pharmaceutical or gambling services) without the proper licences.",
      ] },
      { heading: "Enforcement", paras: ["We may suspend or remove services that breach this policy, and may report serious or illegal activity to the relevant authorities."] },
      { heading: "Reporting", paras: [`If you believe a Start50-built site breaches this policy, report it to ${email}.`] },
    ],
  },
  "domain-terms": {
    title: "Domain Registration Terms",
    updated: UPDATED,
    intro:
      "These terms apply when you register or renew a custom domain through Start50.",
    sections: [
      { heading: "1. Registration", paras: ["Domains are registered through accredited third-party registrars and are subject to the registrar's and the relevant registry's rules, including ICANN requirements where applicable."] },
      { heading: "2. Pricing and renewals", paras: ["The first-year price and the renewal price are shown before you purchase. Domains typically renew annually; you are responsible for keeping registration details accurate and for timely renewal to avoid losing the name."] },
      { heading: "3. Ownership", paras: ["Where a domain is registered on your behalf, you are the registrant for your business. We can help transfer or manage it according to registrar policy."] },
      { heading: "4. Non-refundable", paras: ["Once registered or renewed, domain fees are non-refundable because they are charged by the registry/registrar."] },
      { heading: "5. Contact", paras: [`Questions about a domain? Email ${email}.`] },
    ],
  },
  cookies: {
    title: "Cookie Policy",
    updated: UPDATED,
    intro:
      "This policy explains how Start50 uses cookies and similar technologies, and your choices.",
    sections: [
      { heading: "1. What cookies we use", list: [
        "Essential: needed for the site to work. These are always on.",
        "Analytics: help us understand traffic and improve the site. These load only if you accept them.",
        "Advertising/attribution: used to measure marketing campaigns. These load only if you accept them.",
      ] },
      { heading: "2. Your choice", paras: ["When analytics or advertising tools are enabled, we ask for your consent before loading them. You can choose “Essential only” to decline non-essential cookies. You can change your mind by clearing the site's stored preference in your browser."] },
      { heading: "3. Current status", paras: ["Analytics and advertising tools are only active once configured. Until then, no non-essential cookies are set and no consent banner appears."] },
      { heading: "4. Contact", paras: [`For questions about cookies, email ${email}.`] },
    ],
  },
};

export function getLegalDoc(slug: string) {
  return legalDocs[slug];
}
