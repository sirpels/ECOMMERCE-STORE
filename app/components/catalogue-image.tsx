"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { isMissingCatalogueImage } from "../../lib/catalogue/available-images";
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

/** Opacity of the twill's light and dark hairlines, on dark and on light cards. */
export const TWILL = { onDark: { light: 0.05, shade: 0.12 }, onLight: { light: 0.18, shade: 0.05 } } as const;

/**
 * The card colour to place behind swatch text when the twill hairline that moves toward the text colour
 * (light lines under white text, dark lines under deep plum text) would pull small text below 4.5:1
 * (WCAG 1.4.3). Undefined when the full pattern can stay behind the text.
 */
export function swatchTextBacking(hex: string): string | undefined {
  const dark = isDark(hex);
  const [toward, alpha] = dark ? [255, TWILL.onDark.light] : [0, TWILL.onLight.shade];
  const line = "#" + [1, 3, 5]
    .map((i) => Math.round(alpha * toward + (1 - alpha) * parseInt(hex.slice(i, i + 2), 16)).toString(16).padStart(2, "0"))
    .join("");
  const text = luminance(dark ? "#ffffff" : "#21132d");
  const ratio = (Math.max(text, luminance(line)) + 0.05) / (Math.min(text, luminance(line)) + 0.05);
  return ratio < 4.5 ? hex : undefined;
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
  // Plain card colour behind each line of text, only where a twill hairline would cost contrast.
  const backing = swatchTextBacking(base);
  const textBacking = backing ? { backgroundColor: backing } : undefined;
  // The product name is large text (24px+, 3:1 is enough) once the card is 14rem wide, so it only needs the
  // backing on narrower cards, where it shrinks toward 1.1rem.
  const nameBacking = backing ? ({ "--swatch-backing": backing } as CSSProperties) : undefined;

  return (
    <div className={`relative ${aspectClass} overflow-hidden`} style={{ backgroundColor: base }}>
      {failedSrc === src || isMissingCatalogueImage(src) ? (
        <div
          role="img"
          aria-label={`Image unavailable: ${alt}`}
          className={`@container absolute inset-0 ${dark ? "text-surface" : "text-foreground"}`}
          style={{
            // A fine twill weave, so the card reads as cloth rather than an empty box.
            backgroundImage: [
              `repeating-linear-gradient(45deg, rgb(255 255 255 / ${dark ? TWILL.onDark.light : TWILL.onLight.light}) 0 1px, transparent 1px 5px)`,
              `repeating-linear-gradient(-45deg, rgb(0 0 0 / ${dark ? TWILL.onDark.shade : TWILL.onLight.shade}) 0 1px, transparent 1px 7px)`,
            ].join(","),
          }}
        >
          {/* Hairline edge so pale swatches (White, Cream, Ivory) still read against the page. */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 ring-1 ring-black/8 ring-inset" />
          {/* Sized by the card's own width (container query units), not the viewport,
              so the same card works in a 2-column phone grid and a 4-column desktop row. */}
          <div aria-hidden="true" className="absolute inset-[6cqi] flex flex-col justify-between border border-current/25 p-[7cqi] @[15rem]:inset-4 @[15rem]:p-5">
            <div className="flex items-start justify-between gap-3">
              <span className="line-clamp-2 text-[0.5625rem] font-medium uppercase tracking-[0.22em] @[15rem]:tracking-[0.28em]" style={textBacking}>
                {swatch?.label ?? "Home of Classic Fashion Design"}
              </span>
              <span className="display hidden text-sm tracking-[0.3em] opacity-70 @[15rem]:inline">HC</span>
            </div>

            {swatch ? (
              <p className="display text-[clamp(1.1rem,11cqi,2rem)] leading-[1.05] italic"><span className="@max-[14rem]:bg-(--swatch-backing)" style={nameBacking}>{swatch.name}</span></p>
            ) : null}

            <div>
              {swatch ? (
                <ul className="flex flex-wrap gap-1.5">
                  {swatch.colours.map((colour) => (
                    <li key={colour} className="flex items-center gap-1.5 pr-1 text-[0.625rem] tracking-[0.12em] uppercase @[15rem]:pr-2">
                      <span className="size-2.5 rounded-full opacity-90 ring-1 ring-current/40" style={chipStyle(colour)} />
                      <span className="hidden @[15rem]:inline" style={textBacking}>{colour}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className="mt-3 border-t border-current/20 pt-3 text-[0.5625rem] font-medium uppercase tracking-[0.18em] @[15rem]:tracking-[0.26em]">
                <span style={textBacking}><span className="hidden @[15rem]:inline">{multi ? "Multi-colour · " : ""}</span>Photograph in preparation</span>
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
