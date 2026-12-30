import { TEMPLATES, templateThumb } from "@/lib/catalog/templates";

/** One website on a drifting wall: its picture, the template it opens and what kind of business it is. */
export type WallPick = { src: string; href: string; label: string };

const KINDS = ["restaurant", "photographer", "yoga-studio", "cafe", "florist", "personal-trainer", "salon", "bakery", "tuition-centre", "cleaning-service", "home-bakery", "personal-brand"];

/** Real template previews for a wall: many kinds of business, many looks. `shift` gives each wall different ones. */
export function wallPicks(shift = 0, rounds = 2): WallPick[] {
  const seen = new Set<string>();
  const out: WallPick[] = [];
  for (let round = 0; round < rounds; round++) {
    KINDS.forEach((industry, n) => {
      const all = TEMPLATES.filter((t) => t.industry === industry);
      const pick = all[(n * 5 + round * 7 + shift) % Math.max(all.length, 1)];
      if (pick && !seen.has(pick.id)) {
        seen.add(pick.id);
        out.push({ src: templateThumb(pick.id), href: `/t/${pick.id}`, label: pick.industryLabel });
      }
    });
  }
  return out;
}
