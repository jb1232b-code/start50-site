/**
 * Analytics configuration — all IDs come from public env vars and are
 * EMPTY by default, so every tracker stays completely inert until real
 * keys are provided. Nothing loads, and no consent banner appears, when
 * no IDs are set.
 *
 *   NEXT_PUBLIC_GA4_ID                 e.g. G-XXXXXXX
 *   NEXT_PUBLIC_META_PIXEL_ID          e.g. 123456789012345
 *   NEXT_PUBLIC_GOOGLE_ADS_ID          e.g. AW-XXXXXXXXX
 *   NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL   conversion label for purchases
 */
export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID ?? "";
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "";
export const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "";
export const GOOGLE_ADS_PURCHASE_LABEL =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL ?? "";

/** True when at least one analytics provider is configured. */
export const analyticsEnabled = Boolean(GA4_ID || META_PIXEL_ID || GOOGLE_ADS_ID);

export const CONSENT_STORAGE_KEY = "s50_consent";
export const UTM_STORAGE_KEY = "s50_attribution";
