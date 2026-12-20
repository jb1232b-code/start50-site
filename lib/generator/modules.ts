/**
 * Functional Module Registry (council layer F).
 *
 * Functional capability kept SEPARATE from visual design. Each module has an honest
 * status so the builder never presents a non-operational feature as working
 * (council §F, §8): "wired" works today, "assisted" is fulfilled with founder help,
 * "soon" renders as "Coming soon" and is not operational.
 *
 * Statuses stay in step with the paid add-ons in lib/content/website-addons.ts,
 * which is the commercial source of truth. Pure data; client + server safe.
 */
export type ModuleStatus = "wired" | "assisted" | "soon";

export interface FunctionalModule {
  id: string;
  name: string;
  status: ModuleStatus;
  /** What a visitor can actually do if this module is active. */
  blurb: string;
  /** Related paid add-on id in website-addons.ts, when there is one. */
  addonId?: string;
}

export const MODULES: Record<string, FunctionalModule> = {
  "contact-form": { id: "contact-form", name: "Contact form", status: "wired", blurb: "Visitors send an enquiry from any page." },
  "map": { id: "map", name: "Location map", status: "wired", blurb: "A map/address block so customers can find you." },
  "gallery": { id: "gallery", name: "Photo gallery", status: "wired", blurb: "A browsable gallery of your work or space." },
  "menu": { id: "menu", name: "Menu / list display", status: "wired", blurb: "A display-only menu or service list.", addonId: "product-catalogue" },
  "catalogue": { id: "catalogue", name: "Product catalogue", status: "wired", blurb: "A browsable products section (display only — not a checkout).", addonId: "product-catalogue" },
  "newsletter": { id: "newsletter", name: "Newsletter signup", status: "assisted", blurb: "Collect emails (connected on request)." },
  "whatsapp": { id: "whatsapp", name: "WhatsApp button", status: "soon", blurb: "One-tap chat-to-WhatsApp.", addonId: "whatsapp" },
  "booking": { id: "booking", name: "Appointment booking", status: "soon", blurb: "Let customers book time with you.", addonId: "booking" },
  "payments": { id: "payments", name: "Payment gateway", status: "soon", blurb: "Take payments on your site.", addonId: "payment-gateway" },
  "ecommerce": { id: "ecommerce", name: "Working e-commerce", status: "soon", blurb: "A real store — cart, checkout and orders.", addonId: "ecommerce" },
  "chatbot": { id: "chatbot", name: "AI chatbot", status: "soon", blurb: "An AI assistant that answers visitors.", addonId: "chatbot" },
  "blog": { id: "blog", name: "Blog", status: "soon", blurb: "Publish on-brand posts.", addonId: "blog-pack" },
};

export function moduleById(id: string): FunctionalModule | undefined {
  return MODULES[id];
}

/** Split a list of module ids into what's live now vs shown as coming soon. */
export function partitionModules(ids: string[]): { active: FunctionalModule[]; comingSoon: FunctionalModule[] } {
  const active: FunctionalModule[] = [];
  const comingSoon: FunctionalModule[] = [];
  for (const id of ids) {
    const m = MODULES[id];
    if (!m) continue;
    (m.status === "soon" ? comingSoon : active).push(m);
  }
  return { active, comingSoon };
}
