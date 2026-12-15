"use client";

import Image from "next/image";
import { useState } from "react";
import { chipStyle, hexFor, isMulti, SAND } from "./catalogue-colours";

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** True when light text (white) gives more contrast than dark text (deep plum) on this colour. */
function isDark(hex: string) {
  const bg = luminance(hex);
  const onPaper = (luminance("#ffffff") + 0.05) / (bg + 0.05);
  const onInk = (bg + 0.05) / (luminance("#21132d") + 0.05);
  return onPaper > onInk;
}

export type ImageSwatch = {
  /** Catalogue colour names, e.g. product.colours. */
  colours: readonly string[];
  /** Product name shown on the swatch card. */
  name: string;
  /** Short context line, e.g. the category. */
  label?: string;
};

type CatalogueImageProps = {
  src: string;
  alt: string;
  aspect?: "portrait" | "landscape";
  sizes?: string;
  /** When given, a missing photograph becomes a designed swatch card in the product's colours. */
  swatch?: ImageSwatch;
  imageClassName?: string;
};

export function CatalogueImage({
  src,
  alt,
  aspect = "portrait",
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
  swatch,
  imageClassName = "",
}: CatalogueImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const aspectClass = aspect === "landscape" ? "aspect-[4/3]" : "aspect-[4/5]";
  const multi = swatch?.colours.some(isMulti);
  const base = swatch ? hexFor(swatch.colours.find((c) => !isMulti(c)) ?? "") : SAND;
  const dark = isDark(base);

  return (
    <div className={`relative ${aspectClass} overflow-hidden`} style={{ backgroundColor: base }}>
      {failedSrc === src ? (
        <div
          role="img"
          aria-label={`Image unavailable: ${alt}`}
          className={`@container absolute inset-0 ${dark ? "text-surface" : "text-foreground"}`}
          style={{
            // A fine twill weave, so the card reads as cloth rather than an empty box.
            backgroundImage: [
              `repeating-linear-gradient(45deg, rgb(255 255 255 / ${dark ? 0.05 : 0.18}) 0 1px, transparent 1px 5px)`,
              `repeating-linear-gradient(-45deg, rgb(0 0 0 / ${dark ? 0.12 : 0.05}) 0 1px, transparent 1px 7px)`,
            ].join(","),
          }}
        >
          {/* Hairline edge so pale swatches (White, Cream, Ivory) still read against the page. */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 ring-1 ring-black/8 ring-inset" />
          {/* Sized by the card's own width (container query units), not the viewport,
              so the same card works in a 2-column phone grid and a 4-column desktop row. */}
          <div aria-hidden="true" className="absolute inset-[6cqi] flex flex-col justify-between border border-current/25 p-[7cqi] @[15rem]:inset-4 @[15rem]:p-5">
            <div className="flex items-start justify-between gap-3">
              <span className="line-clamp-2 text-[0.5625rem] font-medium uppercase tracking-[0.22em] opacity-90 @[15rem]:tracking-[0.28em]">
                {swatch?.label ?? "Home of Classic Fashion Design"}
              </span>
              <span className="display hidden text-sm tracking-[0.3em] opacity-70 @[15rem]:inline">HC</span>
            </div>

            {swatch ? (
              <p className="display text-[clamp(1.1rem,11cqi,2rem)] leading-[1.05] italic">{swatch.name}</p>
            ) : null}

            <div>
              {swatch ? (
                <ul className="flex flex-wrap gap-1.5">
                  {swatch.colours.map((colour) => (
                    <li key={colour} className="flex items-center gap-1.5 pr-1 text-[0.625rem] tracking-[0.12em] uppercase opacity-90 @[15rem]:pr-2">
                      <span className="size-2.5 rounded-full ring-1 ring-current/40" style={chipStyle(colour)} />
                      <span className="hidden @[15rem]:inline">{colour}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className="mt-3 border-t border-current/20 pt-3 text-[0.5625rem] font-medium uppercase tracking-[0.18em] opacity-85 @[15rem]:tracking-[0.26em]">
                <span className="hidden @[15rem]:inline">{multi ? "Multi-colour · " : ""}</span>Photograph in preparation
              </p>
            </div>
          </div>
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className={`object-cover ${imageClassName}`}
          onError={() => setFailedSrc(src)}
        />
      )}
    </div>
  );
}
