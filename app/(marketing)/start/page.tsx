import { ComingSoon } from "@/components/marketing/coming-soon";

export const metadata = { title: "Start for $50" };

export default function StartPage() {
  return (
    <ComingSoon
      title="Quick Launch — your $50 website in 4 steps"
      eyebrow="Purchasing flow · building in Stage 4"
      note="The guided Quick Launch checkout (describe your business → pick a style → choose a domain → review & pay) is being built next. No account required."
    />
  );
}
