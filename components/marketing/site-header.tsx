"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ChevronDown, Menu, X, ArrowRight } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { mainNav, type NavEntry, type NavColumn } from "@/lib/site";

function hasColumns(e: NavEntry): e is { label: string; columns: NavColumn[] } {
  return "columns" in e;
}

export function SiteHeader() {
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Close menus on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setMobile(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Lock scroll when mobile drawer open
  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobile]);

  const openMenu = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(label);
  };
  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(null), 120);
  };

  return (
    <>
    <header className="sticky top-0 z-50 w-full border-b border-border/70 bg-white/85 backdrop-blur-md">
      <div className="container flex h-16 items-center gap-3 xl:gap-6">
        <Logo />

        {/* Desktop nav */}
        <nav className="ml-2 hidden items-center gap-1 lg:flex" aria-label="Main">
          {mainNav.map((entry) =>
            hasColumns(entry) ? (
              <div
                key={entry.label}
                className="relative"
                onMouseEnter={() => openMenu(entry.label)}
                onMouseLeave={scheduleClose}
              >
                <button
                  className={cn(
                    "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-semibold text-navy/80 transition-colors hover:text-navy xl:px-3.5",
                    open === entry.label && "text-navy"
                  )}
                  aria-expanded={open === entry.label}
                  onClick={() => setOpen(open === entry.label ? null : entry.label)}
                >
                  {entry.label}
                  <ChevronDown
                    className={cn("size-4 transition-transform", open === entry.label && "rotate-180")}
                  />
                </button>
              </div>
            ) : (
              <Link
                key={entry.label}
                href={entry.href}
                className="whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-semibold text-navy/80 transition-colors hover:text-navy xl:px-3.5"
              >
                {entry.label}
              </Link>
            )
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/login"
            className="hidden whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold text-navy/80 transition-colors hover:text-navy sm:inline-flex"
          >
            Log in
          </Link>
          <Button asChild className="hidden sm:inline-flex">
            <Link href="/build">
              Start for $50 <ArrowRight className="size-4" />
            </Link>
          </Button>
          <button
            className="inline-flex size-10 items-center justify-center rounded-xl border border-border text-navy lg:hidden"
            aria-label="Open menu"
            onClick={() => setMobile(true)}
          >
            <Menu className="size-5" />
          </button>
        </div>
      </div>

      {/* Desktop mega panel */}
      {mainNav.map((entry) =>
        hasColumns(entry) && open === entry.label ? (
          <div
            key={`panel-${entry.label}`}
            className="absolute inset-x-0 top-full hidden lg:block"
            onMouseEnter={() => openMenu(entry.label)}
            onMouseLeave={scheduleClose}
          >
            <div className="container pb-4">
              <div className="rounded-2xl border border-border bg-white p-5 shadow-xl shadow-navy/5">
                <div
                  className={cn(
                    "grid gap-6",
                    entry.columns.length >= 3 ? "grid-cols-3" : entry.columns.length === 2 ? "grid-cols-2" : "grid-cols-1"
                  )}
                >
                  {entry.columns.map((col) => (
                    <div key={col.heading}>
                      <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                        {col.heading}
                      </p>
                      <ul className="space-y-1">
                        {col.items.map((item) => (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              className="group flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-secondary"
                              onClick={() => setOpen(null)}
                            >
                              {item.icon && (
                                <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-gradient-soft text-white">
                                  <item.icon className="size-5" />
                                </span>
                              )}
                              <span>
                                <span className="flex items-center gap-2 text-sm font-semibold text-navy">
                                  {item.title}
                                  {item.badge && (
                                    <span className={cn("rounded-full px-1.5 py-px text-[10px] font-bold", item.badge === "Soon" ? "bg-secondary text-muted-foreground" : "bg-violet/10 text-violet")}>
                                      {item.badge}
                                    </span>
                                  )}
                                </span>
                                {item.description && (
                                  <span className="block text-[12.5px] text-muted-foreground">{item.description}</span>
                                )}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null
      )}

    </header>
    {mobile && <MobileDrawer onClose={() => setMobile(false)} />}
    </>
  );
}

function MobileDrawer({ onClose }: { onClose: () => void }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-navy/40 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-2xl">
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <Logo href={null} />
          <button
            className="inline-flex size-10 items-center justify-center rounded-xl border border-border text-navy"
            aria-label="Close menu"
            onClick={onClose}
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {mainNav.map((entry) =>
            hasColumns(entry) ? (
              <div key={entry.label} className="border-b border-border/70">
                <button
                  className="flex w-full items-center justify-between py-3.5 text-left text-[15px] font-semibold text-navy"
                  aria-expanded={expanded === entry.label}
                  onClick={() => setExpanded(expanded === entry.label ? null : entry.label)}
                >
                  {entry.label}
                  <ChevronDown
                    className={cn("size-4 transition-transform", expanded === entry.label && "rotate-180")}
                  />
                </button>
                {expanded === entry.label && (
                  <div className="pb-3">
                    {entry.columns.flatMap((c) => c.items).map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="block rounded-lg px-2 py-2.5 text-sm text-navy/80 hover:bg-secondary"
                        onClick={onClose}
                      >
                        {item.title}
                        {item.badge === "Soon" && <span className="ml-2 rounded-full bg-secondary px-1.5 py-px text-[10px] font-bold text-muted-foreground">Soon</span>}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link
                key={entry.label}
                href={entry.href}
                className="block border-b border-border/70 py-3.5 text-[15px] font-semibold text-navy"
                onClick={onClose}
              >
                {entry.label}
              </Link>
            )
          )}
        </div>
        <div className="space-y-2 border-t border-border p-4">
          <Button asChild className="w-full" size="lg">
            <Link href="/build" onClick={onClose}>
              Start for $50 <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link href="/login" onClick={onClose}>
              Log in
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
