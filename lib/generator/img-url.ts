/**
 * On-delivery image optimization.
 *
 * Library images are stored at full resolution. Serving them raw is huge (multi-MB
 * per image → slow pages + egress blowout). Supabase Storage's image-transformation
 * endpoint resizes + re-encodes (WebP/AVIF via the browser's Accept header) on the fly,
 * so we serve a ~150KB version of a multi-MB original without reprocessing storage.
 *
 * Image transformation is a Supabase Pro feature, so this is gated behind
 * NEXT_PUBLIC_SUPABASE_IMAGE_TRANSFORM — when unset (free tier), URLs pass through
 * unchanged so nothing breaks. Flip it to "1" once the project is on Pro.
 *
 * Only Supabase `site-images` object URLs are rewritten; anything else (static
 * /public assets, external URLs) is returned untouched.
 */

const OBJECT_SEG = "/storage/v1/object/public/";
const RENDER_SEG = "/storage/v1/render/image/public/";

function transformOn(): boolean {
  return process.env.NEXT_PUBLIC_SUPABASE_IMAGE_TRANSFORM === "1";
}

/**
 * Return a delivery-optimized URL for a stored image: resized to `width` and quality
 * `quality`, served as WebP/AVIF by Supabase. Non-Supabase or unrecognized URLs, or
 * when transforms are off, are returned unchanged.
 */
export function optimizedUrl(url?: string, width = 1600, quality = 70): string | undefined {
  if (!url) return url;
  if (!transformOn()) return url;
  if (!url.includes(OBJECT_SEG)) return url; // not a Supabase object URL → leave it
  const rendered = url.replace(OBJECT_SEG, RENDER_SEG);
  const sep = rendered.includes("?") ? "&" : "?";
  return `${rendered}${sep}width=${width}&quality=${quality}&resize=cover`;
}
