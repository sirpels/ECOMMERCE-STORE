import Link from "next/link";
import { useId } from "react";
import type { CatalogueProduct } from "../../lib/catalogue";
import { CatalogueImage } from "./catalogue-image";
import { Price } from "./price";

function getImage(product: CatalogueProduct) {
  if ("model" in product.images) {
    return { src: product.images.model, alt: `Model image for ${product.name}` };
  }
  if ("product" in product.images) {
    return { src: product.images.product, alt: `Product image for ${product.name}` };
  }
  return { src: product.images.detail, alt: `Fabric detail image for ${product.name}` };
}

export function getCategoryLabel(product: CatalogueProduct) {
  switch (product.category) {
    case "mens-ready-to-wear":
      return "Men's ready-to-wear";
    case "womens-ready-to-wear":
      return "Women's ready-to-wear";
    case "womens-bags":
      return "Women's bags";
    case "fabrics":
      return "Fabric";
  }
}

type ProductCardProps = {
  product: CatalogueProduct;
  /** Use 3 when the card sits under a section h2, as on the homepage. */
  headingLevel?: 2 | 3;
  sizes?: string;
};

export function ProductCard({ product, headingLevel = 2, sizes }: ProductCardProps) {
  const image = getImage(product);
  const Heading = headingLevel === 3 ? "h3" : "h2";
  const category = getCategoryLabel(product);
  // The link is named by its visible heading, then its visible "View details" cue, so the
  // accessible name contains the text people see and can say (WCAG 2.5.3 Label in Name).
  const headingId = useId();
  const cueId = useId();

  return (
    <article className="h-full">
      <Link
        href={`/products/${encodeURIComponent(product.id)}`}
        aria-labelledby={`${headingId} ${cueId}`}
        className="group flex h-full flex-col focus-visible:outline-offset-4"
      >
        <CatalogueImage
          key={image.src}
          src={image.src}
          alt={image.alt}
          sizes={sizes}
          swatch={{ colours: product.colours, name: product.name, label: category }}
          imageClassName="transition-transform duration-[1400ms] ease-[var(--ease-out)] group-hover:scale-[1.045]"
        />
        <div className="flex flex-1 flex-col pt-4 sm:pt-5">
          <p className="eyebrow text-muted">{category}</p>
          <Heading id={headingId} className="display mt-2 text-[1.45rem] leading-tight sm:text-[1.6rem]">
            <span className="link-line">{product.name}</span>
          </Heading>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">{product.description}</p>
          {"price" in product ? (
            <p className="mt-3 text-sm">
              <span className="text-muted">Illustrative price:</span>{" "}
              <span className="font-medium"><Price amount={product.price.amount} currency={product.price.currency} /></span>
            </p>
          ) : (
            <p className="mt-3 text-sm text-muted">Current price confirmed on WhatsApp enquiry</p>
          )}
          <span id={cueId} className="mt-auto inline-flex min-h-11 items-center gap-2 pt-3 text-[0.6875rem] font-medium uppercase tracking-[0.2em] text-primary">
            View details
            <span aria-hidden="true" className="btn-arrow">→</span>
          </span>
        </div>
      </Link>
    </article>
  );
}
