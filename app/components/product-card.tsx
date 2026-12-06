import Link from "next/link";
import type { CatalogueProduct } from "../../lib/catalogue";
import { CatalogueImage } from "./catalogue-image";

function getImage(product: CatalogueProduct) {
  if ("model" in product.images) {
    return { src: product.images.model, alt: `Model image for ${product.name}` };
  }
  if ("product" in product.images) {
    return { src: product.images.product, alt: `Product image for ${product.name}` };
  }
  return { src: product.images.detail, alt: `Fabric detail image for ${product.name}` };
}

function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function getCategoryLabel(product: CatalogueProduct) {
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

export function ProductCard({ product }: { product: CatalogueProduct }) {
  const image = getImage(product);

  return (
    <article className="h-full overflow-hidden rounded-card border border-border bg-surface shadow-sm">
      <Link
        href={`/products/${encodeURIComponent(product.id)}`}
        aria-label={`View ${product.name} details`}
        className="group flex h-full flex-col focus-visible:outline-offset-[-3px]"
      >
        <CatalogueImage key={image.src} src={image.src} alt={image.alt} />
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            {getCategoryLabel(product)}
          </p>
          <h2 className="mt-2 text-lg font-semibold leading-snug group-hover:text-primary">
            {product.name}
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">{product.description}</p>
          {"price" in product ? (
            <p className="mt-4 text-sm">
              <span className="font-semibold">Illustrative price:</span>{" "}
              {formatPrice(product.price.amount, product.price.currency)}
              <span className="mt-1 block text-xs text-muted">Demonstration only; not a confirmed business price.</span>
            </p>
          ) : null}
          <span className="mt-auto inline-flex min-h-11 items-center pt-5 text-sm font-semibold text-primary">
            View details
            <span className="sr-only"> for {product.name}</span>
          </span>
        </div>
      </Link>
    </article>
  );
}
