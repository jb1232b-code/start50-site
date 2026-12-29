"use client";

import { useState } from "react";

/** A template screenshot that degrades to a neutral panel if the image is not there yet. */
export function TemplateThumb({ src, alt }: { src: string; alt: string }) {
  const [ok, setOk] = useState(true);
  return ok ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} loading="lazy" onError={() => setOk(false)} className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />
  ) : (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200 text-xs text-neutral-400">Preview coming</div>
  );
}
