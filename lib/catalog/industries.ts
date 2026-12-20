/**
 * Industry Blueprint Registry (council layer A).
 *
 * A blueprint says what a KIND OF BUSINESS needs — recommended pages, the sections
 * that matter, the words it uses, suitable design personalities, image subjects and
 * relevant paid features. It does NOT hardcode a layout: the same blueprint renders
 * under any personality + any compatible variant combination (council §A).
 *
 * 38 priority industries across ~20 parent categories (Phase 1 target 30–40). Add
 * more by appending data — no code changes. Pure data; safe on client + server.
 */
import type { SectionKind } from "@/lib/generator/site-schema";
import type { PersonalityKey } from "@/lib/generator/personalities";

export interface IndustryBlueprint {
  id: string;
  category: string;
  aliases: string[];
  description: string;
  recommendedPages: string[];        // e.g. ["/", "/menu", "/about", "/contact"]
  requiredSections: SectionKind[];   // the content gen must include these on home
  optionalSections: SectionKind[];
  terminology: { offering: string; cta: string }; // e.g. {offering:"menu", cta:"Book a table"}
  recommendedCTAs: string[];
  businessInfoNeeded: string[];
  recommendedModules: string[];      // functional module ids (lib/generator/modules.ts)
  suitablePersonalities: PersonalityKey[];
  imageSubjects: string[];
  relevantAddOns: string[];          // ids from lib/content/website-addons.ts
}

// Compact builder so each blueprint stays readable.
function bp(b: IndustryBlueprint): IndustryBlueprint {
  return b;
}

const CONTACT_ALWAYS = ["/contact"];

export const INDUSTRIES: IndustryBlueprint[] = [
  // ── Food & beverage ──
  bp({ id: "restaurant", category: "food-beverage", aliases: ["restaurant", "bistro", "eatery", "diner", "fine dining"],
    description: "A restaurant serving dine-in guests.",
    recommendedPages: ["/", "/menu", "/about", "/gallery", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "about", "cta"], optionalSections: ["gallery", "features", "faq"],
    terminology: { offering: "menu", cta: "Book a table" }, recommendedCTAs: ["Book a table", "View the menu", "Order online"],
    businessInfoNeeded: ["opening hours", "address", "phone", "cuisine"], recommendedModules: ["contact-form", "menu", "map", "whatsapp", "booking"],
    suitablePersonalities: ["cinematic", "editorial", "luxe", "vivid"], imageSubjects: ["plated dishes", "dining room", "chef at work", "fresh ingredients"], relevantAddOns: ["product-catalogue", "booking", "whatsapp"] }),
  bp({ id: "cafe", category: "food-beverage", aliases: ["cafe", "coffee shop", "coffeehouse", "espresso bar"],
    description: "A neighbourhood café.",
    recommendedPages: ["/", "/menu", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "about", "cta"], optionalSections: ["gallery", "features"],
    terminology: { offering: "menu", cta: "Visit us" }, recommendedCTAs: ["See the menu", "Find us", "Order ahead"],
    businessInfoNeeded: ["opening hours", "address"], recommendedModules: ["contact-form", "menu", "map", "whatsapp"],
    suitablePersonalities: ["vivid", "playful", "editorial", "luxe"], imageSubjects: ["latte art", "café interior", "pastries", "coffee beans"], relevantAddOns: ["product-catalogue", "whatsapp"] }),
  bp({ id: "bakery", category: "food-beverage", aliases: ["bakery", "patisserie", "cake shop"],
    description: "A bakery or patisserie.",
    recommendedPages: ["/", "/products", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "gallery", "cta"], optionalSections: ["about", "features", "faq"],
    terminology: { offering: "products", cta: "Order now" }, recommendedCTAs: ["Order a cake", "See our bakes", "Visit the shop"],
    businessInfoNeeded: ["opening hours", "address", "order lead time"], recommendedModules: ["contact-form", "catalogue", "map", "whatsapp"],
    suitablePersonalities: ["playful", "vivid", "editorial", "luxe"], imageSubjects: ["fresh bread", "decorated cakes", "pastry display", "baker at work"], relevantAddOns: ["product-catalogue", "ecommerce"] }),
  bp({ id: "bar", category: "food-beverage", aliases: ["bar", "cocktail bar", "pub", "wine bar"],
    description: "A bar or cocktail lounge.",
    recommendedPages: ["/", "/menu", "/events", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "cta"], optionalSections: ["gallery", "about", "features"],
    terminology: { offering: "drinks", cta: "Reserve" }, recommendedCTAs: ["Reserve a table", "See the drinks", "What's on"],
    businessInfoNeeded: ["opening hours", "address", "age policy"], recommendedModules: ["contact-form", "menu", "map", "booking"],
    suitablePersonalities: ["cinematic", "studio", "vivid"], imageSubjects: ["cocktails", "bar interior at night", "bartender pouring", "neon ambience"], relevantAddOns: ["booking", "whatsapp"] }),
  bp({ id: "catering", category: "food-beverage", aliases: ["catering", "caterer", "private chef", "events catering"],
    description: "A catering or private-chef business.",
    recommendedPages: ["/", "/services", "/gallery", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "about", "cta"], optionalSections: ["gallery", "faq", "features"],
    terminology: { offering: "services", cta: "Request a quote" }, recommendedCTAs: ["Request a quote", "See our menus", "Enquire"],
    businessInfoNeeded: ["service area", "event types", "lead time"], recommendedModules: ["contact-form", "gallery", "whatsapp"],
    suitablePersonalities: ["editorial", "luxe", "corporate"], imageSubjects: ["buffet spread", "event table setting", "catering team", "canapés"], relevantAddOns: ["advanced-form", "booking"] }),

  // ── Health ──
  bp({ id: "dental-clinic", category: "health", aliases: ["dentist", "dental", "dental clinic", "orthodontist"],
    description: "A dental practice.",
    recommendedPages: ["/", "/services", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "features", "cta"], optionalSections: ["about", "faq"],
    terminology: { offering: "treatments", cta: "Book an appointment" }, recommendedCTAs: ["Book an appointment", "Our treatments", "New patients"],
    businessInfoNeeded: ["opening hours", "address", "phone", "insurers accepted"], recommendedModules: ["contact-form", "booking", "map"],
    suitablePersonalities: ["corporate", "minimal", "editorial"], imageSubjects: ["modern dental clinic", "smiling patient", "dentist with patient", "clean treatment room"], relevantAddOns: ["booking", "advanced-form"] }),
  bp({ id: "medical-clinic", category: "health", aliases: ["clinic", "gp", "doctor", "medical centre", "general practice"],
    description: "A medical clinic or general practice.",
    recommendedPages: ["/", "/services", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "features", "cta"], optionalSections: ["about", "faq"],
    terminology: { offering: "services", cta: "Book an appointment" }, recommendedCTAs: ["Book an appointment", "Our services", "Patient info"],
    businessInfoNeeded: ["opening hours", "address", "phone", "services offered"], recommendedModules: ["contact-form", "booking", "map"],
    suitablePersonalities: ["corporate", "minimal"], imageSubjects: ["clinic reception", "doctor consulting", "medical team", "calm waiting area"], relevantAddOns: ["booking", "advanced-form"] }),
  bp({ id: "physiotherapy", category: "health", aliases: ["physiotherapy", "physio", "sports therapy", "rehab"],
    description: "A physiotherapy or rehab practice.",
    recommendedPages: ["/", "/services", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "about", "cta"], optionalSections: ["features", "faq"],
    terminology: { offering: "treatments", cta: "Book a session" }, recommendedCTAs: ["Book a session", "How we help", "Conditions we treat"],
    businessInfoNeeded: ["opening hours", "address", "specialisms"], recommendedModules: ["contact-form", "booking", "map"],
    suitablePersonalities: ["corporate", "minimal", "vivid"], imageSubjects: ["physio treatment", "rehab exercise", "therapist and client", "clinic gym"], relevantAddOns: ["booking"] }),
  bp({ id: "optician", category: "health", aliases: ["optician", "optometrist", "eyewear", "eye clinic"],
    description: "An optician or eyewear retailer.",
    recommendedPages: ["/", "/services", "/products", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "cta"], optionalSections: ["gallery", "about", "features"],
    terminology: { offering: "services", cta: "Book an eye test" }, recommendedCTAs: ["Book an eye test", "Browse frames", "Our services"],
    businessInfoNeeded: ["opening hours", "address", "brands stocked"], recommendedModules: ["contact-form", "booking", "catalogue", "map"],
    suitablePersonalities: ["minimal", "editorial", "corporate"], imageSubjects: ["eyewear display", "eye examination", "stylish glasses", "optician store"], relevantAddOns: ["product-catalogue", "booking"] }),

  // ── Beauty ──
  bp({ id: "salon", category: "beauty", aliases: ["hair salon", "salon", "hairdresser", "barber"],
    description: "A hair salon or barbershop.",
    recommendedPages: ["/", "/services", "/gallery", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "gallery", "cta"], optionalSections: ["about", "features"],
    terminology: { offering: "services", cta: "Book now" }, recommendedCTAs: ["Book now", "Our services", "See our work"],
    businessInfoNeeded: ["opening hours", "address", "price list"], recommendedModules: ["contact-form", "booking", "gallery", "whatsapp"],
    suitablePersonalities: ["vivid", "luxe", "editorial", "playful"], imageSubjects: ["hair styling", "salon interior", "finished hairstyle", "stylist at work"], relevantAddOns: ["booking", "whatsapp"] }),
  bp({ id: "spa", category: "beauty", aliases: ["spa", "wellness spa", "massage", "day spa"],
    description: "A spa or wellness centre.",
    recommendedPages: ["/", "/treatments", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "about", "cta"], optionalSections: ["gallery", "faq", "features"],
    terminology: { offering: "treatments", cta: "Book a treatment" }, recommendedCTAs: ["Book a treatment", "Our treatments", "Gift vouchers"],
    businessInfoNeeded: ["opening hours", "address", "treatment menu"], recommendedModules: ["contact-form", "booking", "gallery"],
    suitablePersonalities: ["luxe", "minimal", "editorial"], imageSubjects: ["spa treatment room", "massage", "calming interior", "wellness details"], relevantAddOns: ["booking"] }),
  bp({ id: "nail-studio", category: "beauty", aliases: ["nail salon", "nail studio", "manicure", "nail bar"],
    description: "A nail studio.",
    recommendedPages: ["/", "/services", "/gallery", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "gallery", "cta"], optionalSections: ["about"],
    terminology: { offering: "services", cta: "Book now" }, recommendedCTAs: ["Book now", "See our designs", "Price list"],
    businessInfoNeeded: ["opening hours", "address"], recommendedModules: ["contact-form", "booking", "gallery", "whatsapp"],
    suitablePersonalities: ["playful", "vivid", "luxe"], imageSubjects: ["nail art", "manicure in progress", "studio interior", "colour range"], relevantAddOns: ["booking", "whatsapp"] }),

  // ── Professional services ──
  bp({ id: "law-firm", category: "professional-services", aliases: ["law firm", "lawyer", "solicitor", "attorney", "legal"],
    description: "A law firm or legal practice.",
    recommendedPages: ["/", "/services", "/about", "/team", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "about", "cta"], optionalSections: ["features", "faq"],
    terminology: { offering: "practice areas", cta: "Request a consultation" }, recommendedCTAs: ["Request a consultation", "Our practice areas", "Meet the team"],
    businessInfoNeeded: ["practice areas", "address", "phone", "jurisdictions"], recommendedModules: ["contact-form", "map"],
    suitablePersonalities: ["corporate", "editorial", "minimal"], imageSubjects: ["modern law office", "professional meeting", "city skyline", "handshake"], relevantAddOns: ["advanced-form"] }),
  bp({ id: "consulting", category: "professional-services", aliases: ["consulting", "consultant", "advisory", "strategy firm"],
    description: "A consulting or advisory firm.",
    recommendedPages: ["/", "/services", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "features", "cta"], optionalSections: ["about", "faq"],
    terminology: { offering: "services", cta: "Get in touch" }, recommendedCTAs: ["Get in touch", "How we help", "Our approach"],
    businessInfoNeeded: ["services", "sectors served"], recommendedModules: ["contact-form", "newsletter"],
    suitablePersonalities: ["corporate", "minimal", "studio"], imageSubjects: ["strategy workshop", "business meeting", "office team", "data on screen"], relevantAddOns: ["advanced-form"] }),
  bp({ id: "accounting", category: "professional-services", aliases: ["accountant", "accounting", "bookkeeping", "tax"],
    description: "An accounting or bookkeeping practice.",
    recommendedPages: ["/", "/services", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "features", "cta"], optionalSections: ["about", "faq"],
    terminology: { offering: "services", cta: "Book a call" }, recommendedCTAs: ["Book a call", "Our services", "Free consultation"],
    businessInfoNeeded: ["services", "qualifications", "software supported"], recommendedModules: ["contact-form", "booking"],
    suitablePersonalities: ["corporate", "minimal"], imageSubjects: ["accountant at desk", "financial charts", "professional portrait", "office"], relevantAddOns: ["advanced-form", "booking"] }),

  // ── Property ──
  bp({ id: "real-estate", category: "property", aliases: ["real estate", "estate agent", "property", "realtor"],
    description: "A real-estate agency.",
    recommendedPages: ["/", "/listings", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "features", "cta"], optionalSections: ["gallery", "about", "faq"],
    terminology: { offering: "listings", cta: "Enquire" }, recommendedCTAs: ["View listings", "Book a viewing", "Get a valuation"],
    businessInfoNeeded: ["areas covered", "phone", "licence"], recommendedModules: ["contact-form", "catalogue", "map", "whatsapp"],
    suitablePersonalities: ["luxe", "corporate", "editorial", "cinematic"], imageSubjects: ["luxury property exterior", "modern interior", "city apartment", "keys handover"], relevantAddOns: ["product-catalogue", "advanced-form"] }),
  bp({ id: "interior-design", category: "property", aliases: ["interior design", "interior designer", "decor", "home styling"],
    description: "An interior design studio.",
    recommendedPages: ["/", "/projects", "/services", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "gallery", "services", "cta"], optionalSections: ["about", "features", "faq"],
    terminology: { offering: "projects", cta: "Start a project" }, recommendedCTAs: ["Start a project", "View projects", "Book a consultation"],
    businessInfoNeeded: ["project types", "service area"], recommendedModules: ["contact-form", "gallery", "booking"],
    suitablePersonalities: ["editorial", "luxe", "minimal", "cinematic"], imageSubjects: ["styled living room", "designer interior", "material palette", "before and after"], relevantAddOns: ["advanced-form"] }),
  bp({ id: "architecture", category: "property", aliases: ["architect", "architecture", "architectural studio"],
    description: "An architecture studio.",
    recommendedPages: ["/", "/projects", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "gallery", "about", "cta"], optionalSections: ["services", "features"],
    terminology: { offering: "projects", cta: "Discuss your project" }, recommendedCTAs: ["Discuss your project", "View projects", "Our studio"],
    businessInfoNeeded: ["project types", "location"], recommendedModules: ["contact-form", "gallery"],
    suitablePersonalities: ["minimal", "editorial", "cinematic"], imageSubjects: ["modern building", "architectural model", "studio workspace", "concrete and glass"], relevantAddOns: [] }),
  bp({ id: "construction", category: "property", aliases: ["construction", "builder", "contractor", "renovation"],
    description: "A construction or renovation company.",
    recommendedPages: ["/", "/services", "/projects", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "gallery", "cta"], optionalSections: ["about", "features", "faq"],
    terminology: { offering: "services", cta: "Get a quote" }, recommendedCTAs: ["Get a quote", "Our work", "Services"],
    businessInfoNeeded: ["service area", "project types", "licence"], recommendedModules: ["contact-form", "gallery", "whatsapp"],
    suitablePersonalities: ["corporate", "studio", "vivid"], imageSubjects: ["construction site", "finished build", "team on site", "renovation progress"], relevantAddOns: ["advanced-form"] }),

  // ── Automotive ──
  bp({ id: "auto-dealer", category: "automotive", aliases: ["car dealer", "car dealership", "auto sales", "used cars"],
    description: "A car dealership.",
    recommendedPages: ["/", "/inventory", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "features", "cta"], optionalSections: ["gallery", "about"],
    terminology: { offering: "inventory", cta: "Browse stock" }, recommendedCTAs: ["Browse stock", "Book a test drive", "Finance options"],
    businessInfoNeeded: ["opening hours", "address", "brands"], recommendedModules: ["contact-form", "catalogue", "map", "whatsapp"],
    suitablePersonalities: ["studio", "corporate", "cinematic"], imageSubjects: ["showroom cars", "car detail", "test drive", "dealership exterior"], relevantAddOns: ["product-catalogue"] }),
  bp({ id: "auto-detailing", category: "automotive", aliases: ["car detailing", "detailing", "car wash", "valeting"],
    description: "A car detailing / valeting service.",
    recommendedPages: ["/", "/services", "/gallery", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "gallery", "cta"], optionalSections: ["features", "faq"],
    terminology: { offering: "services", cta: "Book a detail" }, recommendedCTAs: ["Book a detail", "Our packages", "See results"],
    businessInfoNeeded: ["service area", "packages", "price list"], recommendedModules: ["contact-form", "booking", "gallery", "whatsapp"],
    suitablePersonalities: ["studio", "vivid", "cinematic"], imageSubjects: ["gleaming car", "detailing in progress", "wheel close-up", "before and after"], relevantAddOns: ["booking"] }),

  // ── Education ──
  bp({ id: "tuition-centre", category: "education", aliases: ["tuition", "tutoring", "tuition centre", "learning centre"],
    description: "A tuition or tutoring centre.",
    recommendedPages: ["/", "/programmes", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "features", "cta"], optionalSections: ["about", "faq"],
    terminology: { offering: "programmes", cta: "Enrol now" }, recommendedCTAs: ["Enrol now", "Our programmes", "Book a trial"],
    businessInfoNeeded: ["subjects", "levels", "location"], recommendedModules: ["contact-form", "booking"],
    suitablePersonalities: ["vivid", "corporate", "playful", "minimal"], imageSubjects: ["students learning", "classroom", "tutor and student", "study materials"], relevantAddOns: ["booking", "advanced-form"] }),
  bp({ id: "coaching", category: "education", aliases: ["coach", "coaching", "life coach", "business coach", "mentor"],
    description: "A coaching or mentoring practice.",
    recommendedPages: ["/", "/services", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "about", "cta"], optionalSections: ["features", "faq"],
    terminology: { offering: "programmes", cta: "Book a session" }, recommendedCTAs: ["Book a session", "Work with me", "Free discovery call"],
    businessInfoNeeded: ["coaching focus", "format"], recommendedModules: ["contact-form", "booking", "newsletter"],
    suitablePersonalities: ["minimal", "editorial", "vivid", "corporate"], imageSubjects: ["coach portrait", "one-to-one session", "workshop", "motivational setting"], relevantAddOns: ["booking"] }),

  // ── Technology ──
  bp({ id: "saas-startup", category: "technology", aliases: ["saas", "software", "startup", "app", "platform", "ai"],
    description: "A SaaS or software startup.",
    recommendedPages: ["/", "/features", "/pricing", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "features", "services", "cta"], optionalSections: ["faq", "about"],
    terminology: { offering: "features", cta: "Start free" }, recommendedCTAs: ["Start free trial", "Book a demo", "See features"],
    businessInfoNeeded: ["product features", "pricing tiers"], recommendedModules: ["contact-form", "newsletter", "chatbot"],
    suitablePersonalities: ["studio", "vivid", "minimal", "corporate"], imageSubjects: ["product dashboard", "abstract tech gradient", "team collaborating", "app on device"], relevantAddOns: ["advanced-form"] }),
  bp({ id: "it-services", category: "technology", aliases: ["it services", "it support", "managed services", "msp"],
    description: "An IT services / support provider.",
    recommendedPages: ["/", "/services", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "features", "cta"], optionalSections: ["about", "faq"],
    terminology: { offering: "services", cta: "Get in touch" }, recommendedCTAs: ["Get in touch", "Our services", "Request support"],
    businessInfoNeeded: ["services", "industries served"], recommendedModules: ["contact-form", "chatbot"],
    suitablePersonalities: ["corporate", "studio", "minimal"], imageSubjects: ["server room", "IT technician", "network abstract", "office support"], relevantAddOns: ["advanced-form"] }),
  bp({ id: "cybersecurity", category: "technology", aliases: ["cybersecurity", "security", "infosec", "cyber"],
    description: "A cybersecurity firm.",
    recommendedPages: ["/", "/services", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "features", "cta"], optionalSections: ["about", "faq"],
    terminology: { offering: "services", cta: "Book an assessment" }, recommendedCTAs: ["Book an assessment", "Our services", "Talk to us"],
    businessInfoNeeded: ["services", "certifications"], recommendedModules: ["contact-form"],
    suitablePersonalities: ["studio", "corporate", "minimal"], imageSubjects: ["secure data abstract", "security operations centre", "shield motif", "analyst at work"], relevantAddOns: ["advanced-form"] }),

  // ── Retail ──
  bp({ id: "fashion-store", category: "retail", aliases: ["fashion", "clothing", "boutique", "apparel", "store"],
    description: "A fashion / clothing retailer.",
    recommendedPages: ["/", "/shop", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "gallery", "cta"], optionalSections: ["about", "features"],
    terminology: { offering: "collection", cta: "Shop now" }, recommendedCTAs: ["Shop now", "New arrivals", "Visit us"],
    businessInfoNeeded: ["product range", "address"], recommendedModules: ["contact-form", "catalogue", "ecommerce", "map"],
    suitablePersonalities: ["editorial", "luxe", "vivid", "minimal"], imageSubjects: ["fashion model", "clothing flat lay", "boutique interior", "lookbook shot"], relevantAddOns: ["product-catalogue", "ecommerce"] }),
  bp({ id: "jewellery", category: "retail", aliases: ["jewellery", "jeweller", "jewelry", "fine jewellery"],
    description: "A jewellery retailer.",
    recommendedPages: ["/", "/collection", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "gallery", "services", "cta"], optionalSections: ["about", "faq"],
    terminology: { offering: "collection", cta: "Explore" }, recommendedCTAs: ["Explore the collection", "Book an appointment", "Bespoke pieces"],
    businessInfoNeeded: ["product range", "address"], recommendedModules: ["contact-form", "catalogue", "booking"],
    suitablePersonalities: ["luxe", "minimal", "editorial", "cinematic"], imageSubjects: ["diamond ring macro", "jewellery on model", "boutique display", "craftsmanship detail"], relevantAddOns: ["product-catalogue"] }),

  // ── Travel ──
  bp({ id: "hotel", category: "travel", aliases: ["hotel", "resort", "boutique hotel", "guesthouse", "bnb"],
    description: "A hotel or resort.",
    recommendedPages: ["/", "/rooms", "/about", "/gallery", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "gallery", "cta"], optionalSections: ["about", "features", "faq"],
    terminology: { offering: "rooms", cta: "Book your stay" }, recommendedCTAs: ["Book your stay", "View rooms", "Explore"],
    businessInfoNeeded: ["location", "room types", "amenities"], recommendedModules: ["contact-form", "booking", "gallery", "map"],
    suitablePersonalities: ["luxe", "cinematic", "editorial"], imageSubjects: ["hotel suite", "resort pool", "lobby", "view from room"], relevantAddOns: ["booking"] }),
  bp({ id: "tour-operator", category: "travel", aliases: ["tour operator", "tours", "travel agency", "excursions"],
    description: "A tour operator or travel agency.",
    recommendedPages: ["/", "/tours", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "gallery", "cta"], optionalSections: ["about", "faq", "features"],
    terminology: { offering: "tours", cta: "Book a tour" }, recommendedCTAs: ["Book a tour", "Browse tours", "Plan your trip"],
    businessInfoNeeded: ["destinations", "tour types"], recommendedModules: ["contact-form", "booking", "gallery", "whatsapp"],
    suitablePersonalities: ["vivid", "cinematic", "editorial"], imageSubjects: ["scenic landscape", "travellers exploring", "landmark", "adventure activity"], relevantAddOns: ["booking"] }),

  // ── Entertainment ──
  bp({ id: "event-planner", category: "entertainment", aliases: ["event planner", "events", "wedding planner", "event management"],
    description: "An event-planning business.",
    recommendedPages: ["/", "/services", "/gallery", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "gallery", "cta"], optionalSections: ["about", "faq"],
    terminology: { offering: "services", cta: "Plan your event" }, recommendedCTAs: ["Plan your event", "Our work", "Enquire"],
    businessInfoNeeded: ["event types", "service area"], recommendedModules: ["contact-form", "gallery", "whatsapp"],
    suitablePersonalities: ["vivid", "luxe", "playful", "cinematic"], imageSubjects: ["event setup", "celebration", "decorated venue", "happy crowd"], relevantAddOns: ["advanced-form"] }),
  bp({ id: "dj-musician", category: "entertainment", aliases: ["dj", "musician", "band", "artist", "performer"],
    description: "A DJ, musician or performer.",
    recommendedPages: ["/", "/music", "/bookings", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "about", "services", "cta"], optionalSections: ["gallery", "features"],
    terminology: { offering: "sets", cta: "Book me" }, recommendedCTAs: ["Book me", "Listen", "Upcoming shows"],
    businessInfoNeeded: ["genre", "availability"], recommendedModules: ["contact-form", "booking", "whatsapp"],
    suitablePersonalities: ["studio", "cinematic", "vivid"], imageSubjects: ["DJ performing", "concert lights", "studio session", "crowd energy"], relevantAddOns: ["booking"] }),

  // ── Fitness ──
  bp({ id: "gym", category: "fitness", aliases: ["gym", "fitness centre", "crossfit", "health club"],
    description: "A gym or fitness centre.",
    recommendedPages: ["/", "/classes", "/membership", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "features", "cta"], optionalSections: ["gallery", "about", "faq"],
    terminology: { offering: "classes", cta: "Join now" }, recommendedCTAs: ["Join now", "See classes", "Free trial"],
    businessInfoNeeded: ["opening hours", "address", "membership prices"], recommendedModules: ["contact-form", "booking", "map"],
    suitablePersonalities: ["studio", "vivid", "cinematic"], imageSubjects: ["gym equipment", "workout in progress", "fitness class", "athlete training"], relevantAddOns: ["booking"] }),
  bp({ id: "yoga-studio", category: "fitness", aliases: ["yoga", "yoga studio", "pilates", "wellness studio"],
    description: "A yoga or pilates studio.",
    recommendedPages: ["/", "/classes", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "about", "cta"], optionalSections: ["features", "faq", "gallery"],
    terminology: { offering: "classes", cta: "Book a class" }, recommendedCTAs: ["Book a class", "Timetable", "New students"],
    businessInfoNeeded: ["timetable", "address", "class types"], recommendedModules: ["contact-form", "booking", "map"],
    suitablePersonalities: ["minimal", "luxe", "editorial", "vivid"], imageSubjects: ["yoga pose", "calm studio", "class in session", "natural light interior"], relevantAddOns: ["booking"] }),
  bp({ id: "personal-trainer", category: "fitness", aliases: ["personal trainer", "pt", "fitness coach", "strength coach"],
    description: "A personal trainer.",
    recommendedPages: ["/", "/services", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "about", "services", "cta"], optionalSections: ["features", "faq"],
    terminology: { offering: "programmes", cta: "Start training" }, recommendedCTAs: ["Start training", "Work with me", "Free consultation"],
    businessInfoNeeded: ["specialisms", "location/online"], recommendedModules: ["contact-form", "booking", "whatsapp"],
    suitablePersonalities: ["studio", "vivid", "cinematic", "luxe"], imageSubjects: ["trainer coaching", "strength training", "fit client", "gym session"], relevantAddOns: ["booking"] }),

  // ── Creative ──
  bp({ id: "photographer", category: "creative", aliases: ["photographer", "photography", "photo studio"],
    description: "A photographer.",
    recommendedPages: ["/", "/portfolio", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "gallery", "services", "cta"], optionalSections: ["about", "faq"],
    terminology: { offering: "portfolio", cta: "Book a shoot" }, recommendedCTAs: ["Book a shoot", "View portfolio", "Enquire"],
    businessInfoNeeded: ["photography types", "location"], recommendedModules: ["contact-form", "gallery", "booking"],
    suitablePersonalities: ["editorial", "cinematic", "minimal", "luxe"], imageSubjects: ["portfolio photograph", "photographer at work", "camera detail", "shoot behind the scenes"], relevantAddOns: ["booking"] }),
  bp({ id: "videographer", category: "creative", aliases: ["videographer", "video", "filmmaker", "production"],
    description: "A videographer or film studio.",
    recommendedPages: ["/", "/work", "/services", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "gallery", "services", "cta"], optionalSections: ["about", "faq"],
    terminology: { offering: "work", cta: "Start a project" }, recommendedCTAs: ["Start a project", "Showreel", "Our work"],
    businessInfoNeeded: ["video types", "location"], recommendedModules: ["contact-form", "gallery", "booking"],
    suitablePersonalities: ["cinematic", "studio", "editorial"], imageSubjects: ["film set", "camera rig", "cinematic still", "editing suite"], relevantAddOns: ["booking"] }),

  // ── Home services ──
  bp({ id: "plumber", category: "home-services", aliases: ["plumber", "plumbing", "heating", "boiler", "electrician", "tradesperson"],
    description: "A plumbing / trades service.",
    recommendedPages: ["/", "/services", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "features", "cta"], optionalSections: ["faq", "about"],
    terminology: { offering: "services", cta: "Request a callout" }, recommendedCTAs: ["Request a callout", "Our services", "Get a quote"],
    businessInfoNeeded: ["service area", "phone", "emergency hours"], recommendedModules: ["contact-form", "whatsapp"],
    suitablePersonalities: ["corporate", "vivid", "studio"], imageSubjects: ["plumber at work", "fixed installation", "service van", "tools"], relevantAddOns: ["whatsapp", "advanced-form"] }),
  bp({ id: "cleaning-service", category: "home-services", aliases: ["cleaning", "cleaner", "cleaning service", "housekeeping"],
    description: "A cleaning service.",
    recommendedPages: ["/", "/services", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "features", "cta"], optionalSections: ["faq", "about"],
    terminology: { offering: "services", cta: "Get a quote" }, recommendedCTAs: ["Get a quote", "Book a clean", "Our services"],
    businessInfoNeeded: ["service area", "cleaning types"], recommendedModules: ["contact-form", "booking", "whatsapp"],
    suitablePersonalities: ["vivid", "corporate", "playful", "minimal"], imageSubjects: ["sparkling clean room", "cleaner at work", "cleaning supplies", "tidy home"], relevantAddOns: ["booking", "whatsapp"] }),

  // ── Personal brand ──
  bp({ id: "personal-brand", category: "personal-brand", aliases: ["personal brand", "freelancer", "portfolio", "influencer", "creator", "cv", "resume"],
    description: "A personal brand or freelancer portfolio.",
    recommendedPages: ["/", "/work", "/about", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "about", "services", "cta"], optionalSections: ["gallery", "features", "faq"],
    terminology: { offering: "services", cta: "Work with me" }, recommendedCTAs: ["Work with me", "See my work", "Get in touch"],
    businessInfoNeeded: ["what you do", "contact"], recommendedModules: ["contact-form", "newsletter"],
    suitablePersonalities: ["minimal", "editorial", "vivid", "studio", "playful"], imageSubjects: ["professional portrait", "work samples", "workspace", "personal lifestyle"], relevantAddOns: [] }),

  // ── Pet services ──
  bp({ id: "pet-grooming", category: "pet-services", aliases: ["pet grooming", "dog grooming", "pet", "veterinary", "pet care"],
    description: "A pet grooming or care service.",
    recommendedPages: ["/", "/services", "/gallery", ...CONTACT_ALWAYS],
    requiredSections: ["hero", "services", "gallery", "cta"], optionalSections: ["about", "faq"],
    terminology: { offering: "services", cta: "Book now" }, recommendedCTAs: ["Book now", "Our services", "Meet us"],
    businessInfoNeeded: ["opening hours", "address", "animals served"], recommendedModules: ["contact-form", "booking", "gallery", "whatsapp"],
    suitablePersonalities: ["playful", "vivid", "editorial"], imageSubjects: ["groomed dog", "happy pet", "grooming in progress", "studio"], relevantAddOns: ["booking", "whatsapp"] }),
];

const BY_ID: Record<string, IndustryBlueprint> = Object.fromEntries(INDUSTRIES.map((i) => [i.id, i]));

/** A safe default blueprint for anything that doesn't match — a generic small business. */
export const GENERIC_INDUSTRY: IndustryBlueprint = bp({
  id: "general-business", category: "general", aliases: ["business", "company", "service", "shop", "agency"],
  description: "A general small business.",
  recommendedPages: ["/", "/services", "/about", "/contact"],
  requiredSections: ["hero", "services", "about", "cta"], optionalSections: ["features", "gallery", "faq"],
  terminology: { offering: "services", cta: "Get in touch" }, recommendedCTAs: ["Get in touch", "Our services", "Learn more"],
  businessInfoNeeded: ["what you do", "contact"], recommendedModules: ["contact-form"],
  suitablePersonalities: ["editorial", "corporate", "minimal", "vivid", "studio", "luxe", "cinematic", "playful"],
  imageSubjects: ["business premises", "team at work", "happy customer", "product or service detail"], relevantAddOns: [],
});

export function industryById(id: string): IndustryBlueprint {
  return BY_ID[id] ?? GENERIC_INDUSTRY;
}

/**
 * Best-effort industry match from free text (idea / business name / style).
 * Keyword/alias match now; an LLM classifier refines this in Stage 3.
 */
export function matchIndustry(text: string): IndustryBlueprint {
  const t = text.toLowerCase();
  let best: { bp: IndustryBlueprint; score: number } | null = null;
  for (const bp of INDUSTRIES) {
    let score = 0;
    for (const alias of bp.aliases) {
      if (t.includes(alias)) score += alias.length; // longer alias = more specific
    }
    if (score && (!best || score > best.score)) best = { bp, score };
  }
  return best?.bp ?? GENERIC_INDUSTRY;
}

export const INDUSTRY_CATEGORIES: string[] = [...new Set(INDUSTRIES.map((i) => i.category))];
