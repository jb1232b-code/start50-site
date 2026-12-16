import { cn } from "@/lib/utils";

type Tone = "light" | "soft" | "navy";

const toneClass: Record<Tone, string> = {
  light: "bg-white text-foreground",
  soft: "bg-softwhite text-foreground",
  navy: "relative overflow-hidden bg-navy text-white",
};

/** Consistent page section with vertical rhythm and an optional navy brand backdrop. */
export function Section({
  tone = "light",
  className,
  containerClassName,
  children,
}: {
  tone?: Tone;
  className?: string;
  containerClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("py-16 md:py-24", toneClass[tone], className)}>
      {tone === "navy" && (
        <>
          <div className="pointer-events-none absolute inset-0 bg-navy-radial opacity-80" aria-hidden />
          <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-40" aria-hidden />
        </>
      )}
      <div className={cn("container relative", containerClassName)}>{children}</div>
    </section>
  );
}

/** Eyebrow + heading + optional lead, centered or left-aligned. */
export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "center",
  onDark = false,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  align?: "center" | "left";
  onDark?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl",
        className
      )}
    >
      {eyebrow && (
        <p
          className={cn(
            "text-[12px] font-bold uppercase tracking-wider",
            onDark ? "text-gold" : "text-violet"
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2 className={cn("mt-2 text-3xl md:text-4xl", onDark ? "text-white" : "text-navy")}>
        {title}
      </h2>
      {lead && (
        <p className={cn("mt-3 text-lg", onDark ? "text-white/70" : "text-muted-foreground")}>
          {lead}
        </p>
      )}
    </div>
  );
}
