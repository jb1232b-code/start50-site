import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { parseGeneratedSite, type GeneratedSite, type SiteSection, type UploadedImage } from "./site-schema";
import { after } from "next/server";
import { hydrateImages, backfillSubcategory } from "./images";
import { lookupSubcatPool, knownNiches } from "./image-store";
import { deriveDesign, sectionKindsOf } from "./design-director";
import { INDUSTRIES, industryById, matchIndustry, type IndustryBlueprint } from "@/lib/catalog/industries";

/**
 * Pick the best industry for a business by MEANING, not keywords. The keyword matcher
 * (matchIndustry) gets trapped by words — "boutique yoga studio" → fashion-store, "nail
 * artist" → dj-musician — which then serves wrong images. A quick Haiku classification
 * reads the brief and chooses the right blueprint; it falls back to the keyword match on
 * any error so generation never depends on it.
 */
export async function classifyIndustry(text: string): Promise<string> {
  const fallback = matchIndustry(text).id;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return fallback;
  try {
    const client = new Anthropic({ apiKey });
    const list = INDUSTRIES.map((b) => `${b.id} — ${b.description} (e.g. ${b.aliases.slice(0, 3).join(", ")})`).join("\n");
    const msg = await client.messages.create({
      model: "claude-haiku-5-5",
      max_tokens: 24,
      system:
        "You label a business with exactly one industry id from the list. Classify by the PRIMARY thing the business makes, sells or does — not by incidental or trendy words. Rules: a software app, platform, SaaS, marketplace or online tool is \"saas-startup\" even if it serves a niche (legal, fintech, freelancers, etc.); a business that sells physical products is the matching store/retail industry (e.g. a sneaker brand is \"fashion-store\"); planning weddings or events is \"event-planner\"; a studio teaching yoga or pilates is \"yoga-studio\". Reply with ONLY the id — lowercase, no punctuation, no explanation.",
      messages: [
        { role: "user", content: `Industry ids:\n${list}\n\nBusiness: "${text}"\n\nThe single best industry id:` },
      ],
    });
    const out = msg.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "");
    if (out && (out === "general-business" || INDUSTRIES.some((b) => b.id === out))) return out;
  } catch {
    /* fall through to keyword match */
  }
  return fallback;
}

/**
 * Run a short model call, WAITING (jittered backoff) when the org's concurrent-request limit
 * or an overload rejects it, up to `waitBudgetMs`. Without this the business classifier
 * failed silently in a traffic spike and every dependent decision degraded with it.
 */
async function withSlotRetry<T>(fn: () => Promise<T>, waitBudgetMs: number): Promise<T> {
  const start = Date.now();
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (e) {
      const status = (e as { status?: number })?.status;
      const wait = Math.min(8_000, 1_000 * 2 ** attempt) + Math.random() * 1_500;
      if ((status !== 429 && status !== 529) || Date.now() - start + wait > waitBudgetMs) throw e;
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

export type BusinessProfile = {
  /** Broad industry id (for the fallback image pool). */
  industry: string;
  /** Specific niche slug — the image cache key (e.g. "balinese-traditional",
   *  "south-indian", "aircon"). "general" when the business isn't specialised. */
  subcategory: string;
  /** Specific photo subjects for THIS business's product/gallery images — what the
   *  images should actually show (drives relevant on-demand generation). */
  imageSubjects: string[];
  /** True when the classifier could not run and this is the keyword fallback. */
  fromFallback?: boolean;
};

/**
 * Classify a business into industry + SUBCATEGORY + specific image subjects in one pass.
 * The subcategory is the unit of image reuse (all "balinese jewellery" sites share the
 * same balinese images), and imageSubjects are what the pictures should depict — so a
 * Balinese jewellery shop gets temple-motif silver, not generic diamond rings. Falls
 * back to the keyword industry + "general" + the blueprint's own subjects on any error.
 */
export async function classifyBusiness(text: string): Promise<BusinessProfile> {
  const fallbackIndustry = matchIndustry(text).id;
  const fallback = (): BusinessProfile => ({
    industry: fallbackIndustry,
    subcategory: "general",
    imageSubjects: industryById(fallbackIndustry).imageSubjects,
    fromFallback: true,
  });
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return fallback();
  try {
    const client = new Anthropic({ apiKey });
    const list = INDUSTRIES.map((b) => `${b.id} — ${b.description}`).join("\n");
    // Niches that already have images: reusing an existing slug is a cache hit; a
    // near-duplicate slug would regenerate the same photos.
    const niches = await knownNiches();
    const nicheHint = niches.length
      ? `\n\nExisting niches (industry/subcategory). If one genuinely fits this business, REUSE its industry and subcategory EXACTLY; otherwise invent a new subcategory:\n${niches.join(", ")}`
      : "";
    const msg = await withSlotRetry(() => client.messages.create({
      model: "claude-haiku-5-5",
      // A short labelling job: no thinking, and room to finish. With thinking on (this model's
      // default) and 500 tokens, the answer was sometimes cut off mid-JSON (2 of 5 builds on
      // 31 Dec 2026), which dropped the build to the keyword fallback and a private one-off
      // photo niche, so every photo had to be made from scratch.
      thinking: { type: "disabled" },
      max_tokens: 1000,
      system:
        "You profile a business for an automatic website builder's IMAGE library. Return STRICT JSON: " +
        '{"industry":"<one id from the list>","subcategory":"<short-slug>","imageSubjects":["...","...","...","..."]}. ' +
        "Rules: `industry` = the broad id (a software app/platform is saas-startup; physical products = the store/retail id). " +
        "`subcategory` = a lowercase-hyphen slug for the SPECIFIC niche or speciality named or implied (e.g. a Balinese jewellery shop -> \"balinese-traditional\"; a South Indian kitchen -> \"south-indian\"; an aircon technician -> \"aircon\"; a Neapolitan pizzeria -> \"neapolitan-pizza\"). Use \"general\" only if nothing specific is implied. " +
        "`imageSubjects` = 4-6 SPECIFIC, photographable subjects this exact business's product/gallery photos should show — concrete and on-theme (for Balinese jewellery: \"balinese silver temple-motif necklace\", \"beaded shell bracelet on wrist\", \"carved bone pendant close-up\", \"artisan hands setting a stone\"). No text/logos. Reply with ONLY the JSON.",
      messages: [{ role: "user", content: `Industry ids:\n${list}${nicheHint}\n\nBusiness: "${text}"\n\nJSON:` }],
    }), 15_000); // short: if no slot frees quickly, the site's own image queries take over
    const raw = msg.content.filter((b): b is Anthropic.TextBlock => b.type === "text").map((b) => b.text).join("");
    const parsed = JSON.parse(extractJson(raw)) as Partial<BusinessProfile>;
    const industry = parsed.industry && (parsed.industry === "general-business" || INDUSTRIES.some((b) => b.id === parsed.industry))
      ? parsed.industry : fallbackIndustry;
    const subcategory = (parsed.subcategory || "general").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40) || "general";
    const imageSubjects = Array.isArray(parsed.imageSubjects) && parsed.imageSubjects.length
      ? parsed.imageSubjects.map((s) => String(s).slice(0, 120)).slice(0, 8)
      : industryById(industry).imageSubjects;
    return { industry, subcategory, imageSubjects };
  } catch (e) {
    // Loud, not silent: a keyword fallback means generic images for this build.
    console.log(`[gen] classifier FAILED → keyword fallback (${e instanceof Error ? e.message.slice(0, 120) : "error"})`);
    return fallback();
  }
}

/**
 * The generator: turns a customer's idea + answers into a validated multi-page
 * GeneratedSite by asking Claude to produce CONTENT (never code) that fills our
 * premium animated template.
 *
 * Model/effort are tuning levers — Opus for the beta's quality; swap to a cheaper
 * or self-hosted model at volume (see docs/LAUNCH_PLAN.md).
 */

export interface GenerateInput {
  idea: string;
  businessName?: string;
  style?: string;
  colour?: string;
  template?: GeneratedSite["template"];
  /** Free text: the customer's own service descriptions, pricing, or pasted catalogue. */
  services?: string;
  /** Screenshots, references, or a photographed/scanned catalogue to read services from. */
  images?: UploadedImage[];
  /** Resolved industry blueprint id (from a template card or inferred). Drives content + design. */
  industryId?: string;
  /** Generation thoroughness. Defaults to "medium" (full 5-page depth, ~70-75s) now
   *  that Vercel Pro lifts the function cap to 300s. Use "low" (~45s) for a leaner
   *  build, or "high" for maximum depth. */
  effort?: "low" | "medium" | "high";
  /** Cap on newly generated images for this build (most visible first); the rest come from
   *  the library. Unset = no cap. */
  maxImages?: number;
}

/** Content guidance from the matched industry blueprint (shapes copy, not layout). */
function blueprintGuidance(bp: IndustryBlueprint): string {
  return [
    `This business best matches the "${bp.id}" industry (${bp.description}). Use it to shape the CONTENT — not the layout, which is chosen separately:`,
    `- Suggested pages: ${bp.recommendedPages.join(", ")} (always include a contact page).`,
    `- Build the Home page around these section kinds: ${bp.requiredSections.join(", ")}; also consider: ${bp.optionalSections.join(", ")}.`,
    `- Call the core offering the "${bp.terminology.offering}", and prefer calls-to-action like: ${bp.recommendedCTAs.join(", ")}.`,
    `- Where relevant, cover: ${bp.businessInfoNeeded.join(", ")}.`,
    `- Strong, specific image-query subjects for this trade: ${bp.imageSubjects.join(", ")}.`,
  ].join("\n");
}

const SYSTEM = `You are Start50's website generator. You turn a small business's idea into the CONTENT for a COMPLETE, multi-page marketing website that our renderer paints into a premium, animated template. You never write code — you produce one JSON object.

Output rules:
- Respond with ONLY a single JSON object. No markdown, no code fences, no commentary.
- Shape:
  {
    "schemaVersion": 1,
    "slug": "<1-40 chars, a-z 0-9 and hyphens, from the business name>",
    "businessName": "<string>",
    "tagline": "<short string>",
    "template": "classic" | "bold" | "minimal",
    "theme": { "primary": "#RRGGBB", "accent": "#RRGGBB", "background": "#RRGGBB", "text": "#RRGGBB", "font": "sans"|"serif"|"modern"|"playful", "radius": "none"|"soft"|"round" },
    "nav": [ { "label": "<string>", "href": "<page path like /about>" } ],
    "pages": [ { "path": "/", "title": "<string>", "sections": [ ...sections... ] }, ... ],
    "seo": { "title": "<=70 chars", "description": "<=180 chars" },
    "footer": { "text": "<string>", "socials": [ { "platform": "<string>", "url": "https://..." } ] }
  }

BUILD A REAL, CONTENT-RICH 4-5 PAGE WEBSITE (not a thin landing page):
- Always include Home at path "/", PLUS 3-4 of: "/about", "/menu" or "/services", "/gallery", "/contact" — choose what best fits the business. Always include a contact page.
- "nav" lists these pages; each href is the PAGE PATH (e.g. "/about"), never a "#anchor".
- Make every page FEEL FULL — a visitor should scroll through plenty of substance, not reach the footer in one screen.
- The Home page ("/") has a "hero" then 5-7 MORE sections — choose from: features, a services teaser, an about teaser, a gallery, a second features/benefits block, an faq, and a closing cta. End Home with a cta.
- EVERY non-home page starts with a "pageHeader" (its own title, subtitle, and image), then 3-5 focused sections — never just one. e.g. an About page: pageHeader → about (story) → features (values/why us) → gallery (the space, the work, the products) → cta. A Services/Menu page: pageHeader → services (full list) → features (how it works / what's included) → faq → cta.
- Write GENEROUS, specific, real copy everywhere: about "body" should be a few full paragraphs; feature and service "description"/"details" should be rich and concrete; faq answers should actually answer. Fill fields close to their useful length — do not write one-line stubs. No lorem ipsum, no filler, no repetition between pages.
- Aim for 8-12 distinct image queries across the whole site so it looks photographed, not sparse.

Section kinds (each has "kind"):
- { "kind":"hero", "headline", "subhead", "ctaLabel", "ctaHref":"<page path>", "image":{"query","alt"} }   (Home only)
- { "kind":"pageHeader", "title", "subtitle", "image":{"query","alt"} }   (first section of every interior page)
- { "kind":"features", "title", "items":[{"title","description","icon": one of coffee|sun|heart|star|check|sparkles|leaf|clock|shield|zap|users}] }  (3)
- { "kind":"services", "title", "intro": optional, "items":[{"name","description": short 1-2 sentences for the card, "details": a rich 2-4 sentence explanation shown when the card is opened, "price": optional, "icon": optional (same icon set), "image":{"query","alt"} }] }  (3-6)
- { "kind":"about", "title", "body", "image":{"query","alt"} }
- { "kind":"gallery", "title", "images":[{"query","alt"}] }  (4-6)
- { "kind":"faq", "title", "items":[{"question","answer"}] }  (3-5)
- { "kind":"cta", "headline", "ctaLabel", "ctaHref":"<page path>" }
- { "kind":"contact", "title", "blurb", "email": optional, "phone": optional, "address": optional, "showForm": true }

Services rules:
- Put the FULL services section (cards with image, short description, details, and price when known) on the dedicated "/services" or "/menu" page.
- On the Home page, include a services section too, but a shorter TEASER (3 items) — it invites visitors to explore. Its "ctaHref"-style links are handled by the template (each card opens a detail view).
- Every service item MUST have its own "image" with a specific, concrete "query" and a "details" paragraph that genuinely explains what the service is, what's included, and who it's for.
- If the customer PROVIDED their services (as pasted text, a catalogue, or an uploaded screenshot/reference image), use THOSE real services, names, descriptions, and prices verbatim where given — do not invent different ones. Read any provided image carefully and extract the services/menu/pricing from it. Only fill gaps (e.g. a missing detail paragraph or image query) yourself.

Content & design rules:
- Write concise, specific, professional copy for EVERY page. No lorem ipsum, no filler.
- NEVER invent fake testimonials, reviews, ratings, star counts, or statistics. Do not use a testimonials section.
- NEVER invent people for the business. No "Meet the team" / "Our team" / "Our founder" sections, pages or galleries, no named or described staff, owners, founders or customers, and no image "query" or "alt" that asks for or describes a portrait of the team, staff, owner, founder or a customer. The pictures are generated, so presenting a person in them as a real member of this business would be false. People may appear only as anonymous activity natural to the trade (hands at work, a figure seen from behind or at a distance), and the "alt" text must not call them the business's staff or customers. Galleries show the space, the work, the products, the tools and the details.
- Choose a primary colour AND a complementary accent that look beautiful BLENDED TOGETHER in a gradient (they will be layered over photos and used in gradient buttons/overlays). Ensure strong contrast with text and background.
- ctaHref and all nav href values are PAGE PATHS starting with "/", never "#anchors".
- image "query" is a concrete phrase we use to source a real stock photo; make each one specific and varied.
- Only include contact details if clearly provided; otherwise omit those fields and keep showForm: true.`;

function extractJson(text: string): string {
  let t = text.trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) t = fence[1].trim();
  if (!t.startsWith("{")) {
    const first = t.indexOf("{");
    const last = t.lastIndexOf("}");
    if (first !== -1 && last !== -1) t = t.slice(first, last + 1);
  }
  return t;
}

/** Compact "path: message" lines a model can act on when repairing its output. */
function zodIssueLines(err: z.ZodError): string {
  return err.issues
    .map((i) => `- ${i.path.join(".") || "(root)"}: ${i.message}`)
    .join("\n");
}

/**
 * Thrown when the build can't get an Anthropic slot within its wait budget (sustained
 * overload well beyond the org's concurrent-request limit). Surfaced to the UI as a
 * friendly "high demand" message, never a crash.
 */
export class BusyError extends Error {
  constructor() { super("We're building a lot of sites right now — please try again in a moment."); }
}

/**
 * The writing pass asks for the model's fast output mode: the same model, about 2.5 times the
 * writing speed (measured 31 Dec 2026: 251 vs 92 tokens a second), at twice the token price,
 * which is about US$0.14 more per build. A build spent a full minute of its two minutes here.
 * Fast mode has its own rate limit: when that refuses a request, the pass drops to standard
 * speed for the rest of the request instead of waiting. Set to false to switch it off.
 */
const FAST_WRITING = true;

/**
 * In-request admission gate (distributed-safe, no shared state): on an Anthropic 429/529
 * — the org-wide concurrent-request limit is the real ceiling under an ad spike — WAIT with
 * jittered exponential backoff and retry, instead of failing. Builds are ~75-99s, so a slot
 * frees quickly; excess builds queue themselves via backoff and succeed. Bounded by
 * `waitBudgetMs` so the wait never collides with Vercel's 300s function cap: if no slot
 * opens in time we throw BusyError (graceful) rather than risk a timeout. Jitter disperses
 * the thundering herd so freed slots are taken one at a time, not re-contended all at once.
 */
async function askModel(
  client: Anthropic,
  content: Anthropic.ContentBlockParam[],
  effort: "low" | "medium" | "high" = "medium",
  waitBudgetMs = 110_000,
): Promise<unknown> {
  const start = Date.now();
  let fast = FAST_WRITING;
  for (let attempt = 0; ; attempt++) {
    const usedFast = fast;
    try {
      const callStart = Date.now();
      const msg = await client.messages
        .stream({
          model: "claude-opus-5-5",
          max_tokens: 24000, // content-rich multi-page sites can be large
          output_config: { effort },
          ...(usedFast ? { speed: "fast" as const } : {}),
          system: SYSTEM,
          messages: [{ role: "user", content }],
        })
        .finalMessage();

      const text = msg.content
        .filter((b): b is Anthropic.TextBlock => b.type === "text")
        .map((b) => b.text)
        .join("");

      // One line per model pass in the server logs: how long it waited for a slot, how long
      // it ran, and how much it wrote — the numbers that decide whether a request fits 300s.
      console.log(
        `[gen] pass effort=${effort} speed=${msg.usage.speed ?? "standard"} waited=${Math.round((callStart - start) / 1000)}s ran=${Math.round((Date.now() - callStart) / 1000)}s ` +
        `in=${msg.usage.input_tokens} out=${msg.usage.output_tokens} stop=${msg.stop_reason}`,
      );

      if (!text.trim()) throw new Error("The generator returned no content.");

      try {
        return JSON.parse(extractJson(text));
      } catch {
        throw new Error("The generator did not return valid JSON.");
      }
    } catch (e) {
      const status = (e as { status?: number })?.status;
      // Fast mode refused (its own rate limit, or not offered): go again at once at standard
      // speed. A request that is still wrong at standard speed is thrown below as before.
      if (usedFast && (status === 429 || status === 529 || status === 400 || status === 403)) {
        fast = false;
        console.log(`[gen] fast writing unavailable (${status}) → standard speed`);
        continue;
      }
      const retryable = status === 429 || status === 529; // rate limit / overloaded
      const elapsed = Date.now() - start;
      // Backoff grows 1.2s,2.4s,4.8s… capped at 12s, plus up to 2s jitter.
      const wait = Math.min(12_000, 1_200 * 2 ** attempt) + Math.random() * 2_000;
      if (!retryable || elapsed + wait > waitBudgetMs) {
        if (retryable) throw new BusyError();
        throw e;
      }
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

/**
 * Run a model request → parse → validate → hydrate, with ONE self-repair pass:
 * if validation fails, the model is handed its own output plus the exact issues
 * and asked to fix them. Shared by first-build and chat-edit flows.
 */
async function buildFrom(
  client: Anthropic,
  content: Anthropic.ContentBlockParam[],
  img?: { industry?: string; subcategory?: string; subjects?: string[]; deadlineAt?: number; deriveNiche?: boolean; imageTier?: "standard" | "premium"; maxGenerate?: number },
  effort: "low" | "medium" | "high" = "medium",
  waitBudgetMs?: number,
): Promise<GeneratedSite> {
  const data = await askModel(client, content, effort, waitBudgetMs);
  try {
    return hydrateImages(parseGeneratedSite(data), { ...img });
  } catch (e) {
    if (!(e instanceof z.ZodError)) throw e;
    console.log(`[gen] validation failed → repair pass. Issues:\n${zodIssueLines(e)}`);

    const repairContent: Anthropic.ContentBlockParam[] = [
      ...content,
      {
        type: "text",
        text:
          `Your previous JSON failed validation. Here is what you returned:\n\n` +
          `${JSON.stringify(data)}\n\n` +
          `Fix ONLY these problems and return the complete corrected JSON object ` +
          `(no commentary, no code fences):\n${zodIssueLines(e)}`,
      },
    ];

    // Recover at a higher effort than the first pass: a fast low-effort edit that produced
    // invalid structure (e.g. a new gallery/section) is much more likely to be fixed by a
    // more careful repair than by another rushed one.
    const repairEffort = effort === "low" ? "medium" : effort;
    const repaired = await askModel(client, repairContent, repairEffort, waitBudgetMs);
    try {
      return hydrateImages(parseGeneratedSite(repaired), { ...img });
    } catch (e2) {
      if (e2 instanceof z.ZodError) {
        throw new Error(
          "We couldn't build this site from that description — please try " +
            "rephrasing your idea or adding a bit more detail.",
        );
      }
      throw e2;
    }
  }
}

export async function generateSite(input: GenerateInput): Promise<GeneratedSite> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set");

  const client = new Anthropic({ apiKey });
  const startedAt = Date.now();

  // Resolve the industry blueprint: an explicit id (from a template card) wins,
  // else infer from the idea + business name. It drives CONTENT here; the Director
  // (below) owns STRUCTURE, seeded from the same industry.
  // Profile the business into industry + SUBCATEGORY + specific image subjects, so the
  // images match the exact niche (balinese jewellery, south-indian food, aircon) rather
  // than the generic industry. An explicit industryId (from a template) skips inference.
  const profile: BusinessProfile = input.industryId
    ? { industry: input.industryId, subcategory: "general", imageSubjects: industryById(input.industryId).imageSubjects }
    : await classifyBusiness(`${input.idea} ${input.businessName ?? ""}`);
  const blueprint = industryById(profile.industry);

  const userPrompt = [
    `Business idea: ${input.idea}`,
    input.businessName ? `Business name: ${input.businessName}` : "",
    input.style ? `Style preference: ${input.style}` : "",
    input.colour ? `Colour preference: ${input.colour}` : "",
    input.template ? `Template: ${input.template}` : "",
    input.services ? `The customer's own services / catalogue (use these real details):\n${input.services}` : "",
    input.images?.length ? `The customer uploaded ${input.images.length} reference image(s) (e.g. a menu, catalogue, or screenshot). Read them and extract the real services, items, and prices.` : "",
    "",
    blueprintGuidance(blueprint),
    "",
    "Generate the complete multi-page site JSON now.",
  ].filter(Boolean).join("\n");

  const content: Anthropic.ContentBlockParam[] = [
    ...(input.images ?? []).map(
      (img): Anthropic.ImageBlockParam => ({
        type: "image",
        source: { type: "base64", media_type: img.mediaType, data: img.data },
      }),
    ),
    { type: "text", text: userPrompt },
  ];

  const site = await buildFrom(
    client, content,
    {
      industry: blueprint.id, subcategory: profile.subcategory, subjects: profile.imageSubjects,
      // In-request image generation must be done by here, however long the build waited
      // for a model slot — keeps the whole request clear of the 300s function cap.
      deadlineAt: startedAt + 262_000,
      // Classifier unavailable (e.g. no free slot in a spike)? Don't settle for generic
      // photos: take the image subjects from the site the model just wrote instead.
      deriveNiche: profile.fromFallback === true,
      maxGenerate: input.maxImages,
    },
    input.effort ?? "medium",
  );
  // Attach the Director's design (structure + personality), grounded in the resolved
  // industry and the sections the content actually produced. Persisted on the site so
  // the published page and any re-render stay consistent with the builder preview.
  if (!site.niche) {
    site.niche = {
      subcategory: profile.subcategory.slice(0, 60),
      subjects: profile.imageSubjects.slice(0, 10).map((x) => x.slice(0, 160)),
    };
  }
  site.design = deriveDesign({
    slug: site.slug,
    industryId: blueprint.id,
    sectionKinds: sectionKindsOf(site),
    hasImages: true,
  });

  // If this niche has no specific images yet, generate them in the BACKGROUND so the next
  // site in the niche is instant + exactly on-theme. This build already rendered on the
  // generic industry pool (fast, still on-theme). `after()` throws outside a request
  // (e.g. seed scripts) — there we skip and seed the niche directly instead.
  if (profile.subcategory !== "general" && profile.imageSubjects.length) {
    const existing = await lookupSubcatPool(profile.industry, profile.subcategory, "service", "landscape", 1);
    if (!existing.length) {
      try {
        after(() => backfillSubcategory(profile.industry, profile.subcategory, profile.imageSubjects));
      } catch { /* not in a request context — the seed path handles it */ }
    }
  }
  return site;
}

/**
 * Chat edit: the owner refines a site in plain language ("make it warmer",
 * "add a pricing page", "shorten the about section"). The model is given the
 * current site JSON and returns a complete, updated GeneratedSite. Images the
 * site already has are preserved (hydrateImages only fills empty slots).
 */
export async function editSite(
  current: GeneratedSite,
  instruction: string,
): Promise<GeneratedSite> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set");

  const client = new Anthropic({ apiKey });

  // The model only ever sees CONTENT. The layout block (`design`) and the public slug are
  // machine-owned: sending them made the model copy them back slightly wrong, fail validation
  // (design.fingerprint) and trigger a full second "repair" pass on EVERY edit — doubling edit
  // time (~90s → ~185s). Design is re-derived below; the slug is re-attached here.
  const forModel: Record<string, unknown> = { ...current };
  delete forModel.design;
  delete forModel.publicSlug;
  delete forModel.niche;
  delete forModel.social;
  delete forModel.palette;

  const content: Anthropic.ContentBlockParam[] = [
    {
      type: "text",
      text:
        `This is an EDIT to an existing Start50 site. Here is the current site JSON:\n\n` +
        `${JSON.stringify(forModel)}\n\n` +
        `The owner asked for this change:\n"${instruction}"\n\n` +
        `Return the COMPLETE updated site as one JSON object (same schema, all the ` +
        `rules above still apply). Change only what the request implies and keep ` +
        `everything else intact. IMPORTANT: keep every existing image "url" value ` +
        `exactly as-is for anything you are not deliberately changing, so photos ` +
        `the owner has already seen don't shuffle. Only drop a "url" when you want ` +
        `that image re-sourced. No commentary, no code fences.`,
    },
  ];

  // Edits run at low effort: they're iterative and must fit the serverless window, so
  // speed matters more than squeezing the last bit of quality out of a single pass.
  // With the double pass gone an edit runs ~70-90s, so it can afford a longer slot-wait.
  const edited = await buildFrom(
    client, content,
    {
      industry: current.design?.industry.id,
      // Any image the edit adds or re-sources comes from the business's OWN niche pool.
      subcategory: current.niche?.subcategory, subjects: current.niche?.subjects,
      deadlineAt: Date.now() + 250_000,
      // An image the owner asked to add or change is drawn by the premium model.
      imageTier: "premium",
    },
    "low", 120_000,
  );
  if (current.niche) edited.niche = current.niche;
  if (current.social) edited.social = current.social;
  if (current.palette) edited.palette = current.palette;
  // Keep structure + look stable across a content edit: re-derive from the current
  // design's locked seed + industry + personality, accommodating any section the edit
  // added or removed. (Stage 4 makes structural/look edits intent-aware.)
  if (current.publicSlug) edited.publicSlug = current.publicSlug;
  if (current.design) {
    edited.design = deriveDesign({
      slug: current.slug,
      industryId: current.design.industry.id,
      personality: current.design.personality,
      sectionKinds: sectionKindsOf(edited),
      lockSeed: current.design.seed,
    });
  }
  return edited;
}

/**
 * Clear up to `cap` image urls, MOST-VISIBLE FIRST (hero → gallery → services → about),
 * so the premium AI pass regenerates a bounded, high-impact set rather than every slot.
 * A page can have ~30 image slots and each Soul image costs ≈ $0.094 and takes several
 * seconds, so regenerating all of them is slow (blows the serverless time limit) and
 * expensive. Capping keeps the upgrade fast, affordable, and focused on what's seen first.
 * Returns the cleared slots with the url each had, so a slot the AI pass fails to fill can be
 * restored instead of left blank.
 */
function clearImagesForPremium(site: GeneratedSite, cap: number): { img: { url?: string }; previous?: string }[] {
  const heroes: { url?: string }[] = [];
  const galleries: { url?: string }[] = [];
  const services: { url?: string }[] = [];
  const abouts: { url?: string }[] = [];
  for (const page of site.pages) {
    for (const section of page.sections as SiteSection[]) {
      if ((section.kind === "hero" || section.kind === "pageHeader") && section.image) heroes.push(section.image);
      else if (section.kind === "about" && section.image) abouts.push(section.image);
      else if (section.kind === "gallery") for (const img of section.images) galleries.push(img);
      else if (section.kind === "services") for (const item of section.items) if (item.image) services.push(item.image);
    }
  }
  const ordered = [...heroes, ...galleries, ...services, ...abouts];
  const take = Math.min(cap, ordered.length);
  const cleared: { img: { url?: string }; previous?: string }[] = [];
  for (let i = 0; i < take; i++) {
    cleared.push({ img: ordered[i], previous: ordered[i].url });
    ordered[i].url = undefined;
  }
  return cleared;
}

/**
 * Re-source the most-visible photos through the AI image API (Higgsfield Soul). When the
 * owner's chat message carries `guidance` ("about pearls and corals, no people, ocean
 * blues"), it steers every generated image so they match the request. No LLM/content
 * change — just the imagery. Capped (default 8) so it stays fast + affordable; the
 * remaining slots keep their current library/stock photos.
 */
export async function regenerateImagesPremium(
  current: GeneratedSite,
  guidance?: string,
  // 10 = broad coverage (hero + key gallery/service shots). Fits comfortably in the
  // 300s Vercel Pro function cap (~3 concurrency waves, ~75-90s). Each Soul image ≈
  // $0.094, so 10 ≈ $0.94 per premium request — the owner opts in by asking in chat.
  cap = 10,
): Promise<GeneratedSite> {
  const site = structuredClone(current);
  const cleared = clearImagesForPremium(site, cap);
  const out = await hydrateImages(site, { aiMode: "premium", industry: current.design?.industry.id, guidance });
  // Any slot the AI pass could not fill keeps the photo it had — never a blank, never stock.
  for (const c of cleared) if (!c.img.url && c.previous) c.img.url = c.previous;
  return out;
}
