import { GOOGLE_ADS_ID, GOOGLE_ADS_PURCHASE_LABEL, UTM_STORAGE_KEY } from "./config";

type Gtag = (...args: unknown[]) => void;
type Fbq = (...args: unknown[]) => void;

function gtag(): Gtag | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as unknown as { gtag?: Gtag }).gtag;
}
function fbq(): Fbq | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as unknown as { fbq?: Fbq }).fbq;
}

/**
 * Fire a generic analytics event. Safe to call anywhere — if no provider
 * is loaded (no keys / consent not granted), every call is a silent no-op.
 */
export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  gtag()?.("event", name, params);
  // Map a few common events onto Meta's standard events.
  const metaMap: Record<string, string> = {
    begin_checkout: "InitiateCheckout",
    purchase: "Purchase",
    generate_lead: "Lead",
    sign_up: "CompleteRegistration",
    view_item: "ViewContent",
  };
  const metaName = metaMap[name] ?? name;
  fbq()?.("trackCustom", metaName, params);
}

/** Record a Google Ads conversion (e.g. a purchase). No-op until configured. */
export function trackAdsConversion(value?: number, currency = "USD") {
  if (!GOOGLE_ADS_ID || !GOOGLE_ADS_PURCHASE_LABEL) return;
  gtag()?.("event", "conversion", {
    send_to: `${GOOGLE_ADS_ID}/${GOOGLE_ADS_PURCHASE_LABEL}`,
    value,
    currency,
  });
}

export type Attribution = Record<string, string>;

/** Read the first-touch marketing attribution captured for this session. */
export function getAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(sessionStorage.getItem(UTM_STORAGE_KEY) ?? "{}");
  } catch {
    return {};
  }
}

const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid",
  "campaign",
] as const;

/**
 * Capture UTM / click-id params on first load and persist them (first-touch)
 * for the session. First-party only — no third-party cookies are written here.
 */
export function captureAttribution() {
  if (typeof window === "undefined") return;
  try {
    const existing = getAttribution();
    if (Object.keys(existing).length) return; // keep first touch
    const sp = new URLSearchParams(window.location.search);
    const found: Attribution = {};
    for (const k of UTM_KEYS) {
      const v = sp.get(k);
      if (v) found[k] = v;
    }
    if (Object.keys(found).length) {
      found.landing_path = window.location.pathname;
      found.ts = new Date().toISOString();
      sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(found));
    }
  } catch {
    /* storage unavailable — ignore */
  }
}
