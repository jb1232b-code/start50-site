/* =========================================================================
   Schema-driven configurator field specs. CLIENT-SAFE. The checkout flow
   renders these generically (text / textarea / select / radio cards /
   checkboxes / domain) and supports conditional fields via `showIf`.
   Answers are a flat, serializable record so drafts persist to localStorage.
   ========================================================================= */

export type FieldType = "text" | "textarea" | "select" | "cards" | "checkbox" | "domain";

export type Option = { value: string; label: string; hint?: string };

export type Field = {
  id: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  help?: string;
  required?: boolean;
  options?: Option[];
  /** Show only when another field's value is one of these. */
  showIf?: { field: string; in: string[] };
};

export type Step = {
  id: string;
  title: string;
  subtitle?: string;
  fields: Field[];
};

export type Answers = Record<string, string | string[]>;

/* --------------------------- Quick Launch (flagship) --------------------------- */

export const quickLaunchSteps: Step[] = [
  {
    id: "basics",
    title: "Your business",
    subtitle: "A few basics so we can build the right site for you.",
    fields: [
      { id: "businessName", label: "Business or project name", type: "text", placeholder: "e.g. Riverside Coffee", required: true },
      {
        id: "businessType",
        label: "What kind of business is it?",
        type: "select",
        required: true,
        options: [
          { value: "services", label: "Local service (café, salon, trades…)" },
          { value: "professional", label: "Professional / consultant" },
          { value: "ecommerce", label: "Shop / products" },
          { value: "creative", label: "Creative / portfolio" },
          { value: "nonprofit", label: "Non-profit / community" },
          { value: "other", label: "Something else" },
        ],
      },
      { id: "idea", label: "Describe it in a sentence", type: "textarea", placeholder: "What you do and who it's for…", help: "This guides the copy and layout. You can edit everything after.", required: true },
      {
        id: "goal",
        label: "What should the site do first?",
        type: "cards",
        required: true,
        options: [
          { value: "enquiries", label: "Get enquiries", hint: "Contact & lead capture" },
          { value: "sell", label: "Sell online", hint: "Products or bookings" },
          { value: "showcase", label: "Showcase work", hint: "Portfolio & gallery" },
          { value: "credibility", label: "Build credibility", hint: "Look professional" },
        ],
      },
    ],
  },
  {
    id: "style",
    title: "Look & feel",
    subtitle: "Pick a direction — nothing is final, and you can change it later.",
    fields: [
      {
        id: "style",
        label: "Style",
        type: "cards",
        required: true,
        options: [
          { value: "clean", label: "Clean & minimal", hint: "Lots of space, simple" },
          { value: "bold", label: "Bold & modern", hint: "Big type, strong colour" },
          { value: "warm", label: "Warm & friendly", hint: "Approachable, rounded" },
          { value: "corporate", label: "Corporate & trusted", hint: "Classic, structured" },
        ],
      },
      {
        id: "colour",
        label: "Colour direction",
        type: "select",
        options: [
          { value: "brand", label: "Use my brand colours (I'll share them)" },
          { value: "cool", label: "Cool (blues / greens)" },
          { value: "warm", label: "Warm (reds / oranges)" },
          { value: "mono", label: "Monochrome / neutral" },
          { value: "suggest", label: "Suggest something for me" },
        ],
      },
      {
        id: "pages",
        label: "Pages you'd like",
        type: "checkbox",
        help: "Home and Contact are included. Add any others.",
        options: [
          { value: "about", label: "About" },
          { value: "services", label: "Services" },
          { value: "gallery", label: "Gallery / portfolio" },
          { value: "pricing", label: "Pricing" },
          { value: "blog", label: "Blog" },
          { value: "faq", label: "FAQ" },
        ],
      },
    ],
  },
  {
    id: "domain",
    title: "Your web address",
    subtitle: "Launch free on a Start50 subdomain, or connect/register a custom domain.",
    fields: [
      {
        id: "domainChoice",
        label: "How do you want to go live?",
        type: "cards",
        required: true,
        options: [
          { value: "subdomain", label: "Free subdomain", hint: "yourname.start50.site — included" },
          { value: "existing", label: "I have a domain", hint: "Connect it to your new site" },
          { value: "register", label: "Register a new domain", hint: "From $15/yr — shown before you buy" },
        ],
      },
      { id: "existingDomain", label: "Your existing domain", type: "text", placeholder: "yourbusiness.com", showIf: { field: "domainChoice", in: ["existing"] } },
      { id: "desiredDomain", label: "Domain you'd like", type: "domain", placeholder: "yourbusiness.com", help: "We'll check availability (sandbox).", showIf: { field: "domainChoice", in: ["register"] } },
    ],
  },
];

/* ------------------------------ Custom Build ------------------------------ */

/** Generic project-detail steps appended after package selection. */
export const customBuildSteps: Step[] = [
  {
    id: "project",
    title: "Your project",
    subtitle: "Tell us what you need so we can confirm scope before any work starts.",
    fields: [
      { id: "businessName", label: "Business or project name", type: "text", placeholder: "e.g. Riverside Coffee", required: true },
      { id: "idea", label: "What are you looking to build?", type: "textarea", placeholder: "Describe the goal, the audience and anything essential…", required: true },
      {
        id: "timeline",
        label: "How soon do you need it?",
        type: "cards",
        options: [
          { value: "asap", label: "As soon as possible" },
          { value: "weeks", label: "In the next few weeks" },
          { value: "flexible", label: "I'm flexible" },
        ],
      },
    ],
  },
  {
    id: "details",
    title: "A few details",
    subtitle: "Optional, but the more you share the faster we can start.",
    fields: [
      {
        id: "startingPoint",
        label: "Where are you starting from?",
        type: "cards",
        options: [
          { value: "fresh", label: "Starting fresh", hint: "No brand or content yet" },
          { value: "brand", label: "I have branding", hint: "Logo / colours ready" },
          { value: "content", label: "I have content", hint: "Copy / assets ready" },
        ],
      },
      { id: "references", label: "References or examples", type: "textarea", placeholder: "Links to sites or styles you like…" },
      { id: "requirements", label: "Anything specific we should know?", type: "textarea", placeholder: "Must-haves, integrations, constraints…" },
    ],
  },
];

/* -------------------------------- helpers -------------------------------- */

/** Is a field currently visible given the answers so far? */
export function isVisible(field: Field, answers: Answers): boolean {
  if (!field.showIf) return true;
  const v = answers[field.showIf.field];
  const val = Array.isArray(v) ? v : [v];
  return field.showIf.in.some((x) => val.includes(x));
}

/** Validate a step's visible, required fields. Returns the first missing id. */
export function firstMissing(step: Step, answers: Answers): string | null {
  for (const f of step.fields) {
    if (!f.required || !isVisible(f, answers)) continue;
    const v = answers[f.id];
    const empty = v === undefined || v === "" || (Array.isArray(v) && v.length === 0);
    if (empty) return f.id;
  }
  return null;
}
