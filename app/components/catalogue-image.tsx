"use client";

import Image from "next/image";
import { useState } from "react";

type CatalogueImageProps = {
  src: string;
  alt: string;
  aspect?: "portrait" | "landscape";
  sizes?: string;
};

export function CatalogueImage({
  src,
  alt,
  aspect = "portrait",
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
}: CatalogueImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const aspectClass = aspect === "landscape" ? "aspect-[4/3]" : "aspect-[4/5]";

  return (
    <div className={`relative ${aspectClass} overflow-hidden bg-accent`}>
      {failedSrc === src ? (
        <div
          role="img"
          aria-label={`Image unavailable: ${alt}`}
          className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-accent to-surface p-6 text-center text-sm font-medium text-muted"
        >
          <span aria-hidden="true">Image unavailable</span>
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className="object-cover"
          onError={() => setFailedSrc(src)}
        />
      )}
    </div>
  );
}
