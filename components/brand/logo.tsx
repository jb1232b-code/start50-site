import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  onDark = false,
  href = "/",
}: {
  className?: string;
  onDark?: boolean;
  href?: string | null;
}) {
  const inner = (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Image
        src="/img/logo.png"
        alt="Start50"
        width={36}
        height={31}
        className="h-8 w-auto"
        priority
      />
      <span
        className={cn(
          "font-display text-[22px] font-extrabold tracking-tight",
          onDark ? "text-white" : "text-navy"
        )}
      >
        Start50
        <sup className={cn("ml-0.5 text-[10px] font-semibold", onDark ? "text-white/60" : "text-muted-foreground")}>
          ™
        </sup>
      </span>
    </span>
  );

  if (href === null) return inner;
  return (
    <Link href={href} aria-label="Start50 home" className="inline-flex">
      {inner}
    </Link>
  );
}
