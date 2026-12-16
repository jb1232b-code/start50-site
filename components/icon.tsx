import {
  Globe,
  AppWindow,
  ShoppingCart,
  TrendingUp,
  PenLine,
  Palette,
  ShieldCheck,
  Workflow,
  Server,
  Rocket,
  LayoutDashboard,
  CalendarClock,
  Sparkles,
  BookOpen,
  Image as ImageIcon,
  Gauge,
  Plug,
  Mail,
  Box,
  type LucideIcon,
} from "lucide-react";

/**
 * Maps a string icon name to a Lucide icon. Catalogue data stores icons as
 * strings so it stays serializable across the server→client boundary (you
 * can't pass a component through props to a client component).
 */
const map: Record<string, LucideIcon> = {
  globe: Globe,
  appWindow: AppWindow,
  shoppingCart: ShoppingCart,
  trendingUp: TrendingUp,
  penLine: PenLine,
  palette: Palette,
  shieldCheck: ShieldCheck,
  workflow: Workflow,
  server: Server,
  rocket: Rocket,
  layoutDashboard: LayoutDashboard,
  calendarClock: CalendarClock,
  sparkles: Sparkles,
  bookOpen: BookOpen,
  image: ImageIcon,
  gauge: Gauge,
  plug: Plug,
  mail: Mail,
};

export function Icon({ name, className }: { name: string; className?: string }) {
  const Cmp = map[name] ?? Box;
  return <Cmp className={className} />;
}
