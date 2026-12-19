import type { FC } from "react";
import type { GeneratedSite } from "@/lib/generator/site-schema";
import { EditorialTemplate } from "./editorial";
import { StudioTemplate } from "./studio";
import { LuxeTemplate } from "./luxe";
import { VividTemplate } from "./vivid";

/**
 * The template registry: the list of swappable looks ("skins") any GeneratedSite
 * can render in. Adding a new adopted/restyled look = write one template file and
 * add a line here. This is the structure that ends the one-template treadmill.
 */
export type SkinKey = "editorial" | "studio" | "luxe" | "vivid";

export const SKINS: { key: SkinKey; name: string; blurb: string; Component: FC<{ site: GeneratedSite }> }[] = [
  { key: "editorial", name: "Editorial", blurb: "Light, photographic, serif display", Component: EditorialTemplate },
  { key: "studio", name: "Studio", blurb: "Dark, modern, high-contrast", Component: StudioTemplate },
  { key: "luxe", name: "Luxe", blurb: "Warm ivory, elegant serif, boutique", Component: LuxeTemplate },
  { key: "vivid", name: "Vivid", blurb: "Bright, rounded, colour-blocked, energetic", Component: VividTemplate },
];

const BY_KEY = Object.fromEntries(SKINS.map((s) => [s.key, s])) as Record<SkinKey, (typeof SKINS)[number]>;

/** Default skin for each schema `template` value (the model still picks content). */
const TEMPLATE_TO_SKIN: Record<GeneratedSite["template"], SkinKey> = {
  classic: "editorial",
  bold: "studio",
  minimal: "editorial",
};

export function resolveSkin(site: GeneratedSite, override?: SkinKey): SkinKey {
  return override ?? TEMPLATE_TO_SKIN[site.template] ?? "editorial";
}

export function getSkin(key: SkinKey) {
  return BY_KEY[key] ?? BY_KEY.editorial;
}
