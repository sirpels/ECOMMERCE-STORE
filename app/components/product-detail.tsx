import Link from "next/link";
import type { ReactNode } from "react";
import {
  DEMONSTRATION_DISCLAIMER,
  type CatalogueProduct,
} from "../../lib/catalogue";
import { getProductsByCategory } from "../../lib/catalogue/data";
import { buildWhatsAppUrl, resolveWhatsAppNumber } from "../../lib/whatsapp";
import { chipStyle } from "./catalogue-colours";
import { CatalogueImage } from "./catalogue-image";
import { getCategoryLabel, ProductCard } from "./product-card";

function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function getImages(product: CatalogueProduct) {
  if ("model" in product.images) {
    return [
      { src: product.images.model, alt: `Model image for ${product.name}`, label: "Model image", swatchLabel: getCategoryLabel(product) },
      // The fabric photographs carry a thin white edge on the left; a 6% crop from the right hides it.
      { src: product.images.fabric, alt: `Fabric image for ${product.name}`, label: "Fabric image", swatchLabel: "The cloth", imageClassName: "origin-right scale-[1.06]" },
    ];
  }
  if ("product" in product.images) {
    return [{ src: product.images.product, alt: `Product image for ${product.name}`, label: "Product image", swatchLabel: getCategoryLabel(product) }];
  }
  return [{ src: product.images.detail, alt: `Fabric detail image for ${product.name}`, label: "Fabric detail image", swatchLabel: getCategoryLabel(product) }];
}

/** Where a product sits in the storefront, for the breadcrumb. */
function getCollection(product: CatalogueProduct) {
  switch (product.category) {
    case "mens-ready-to-wear":
      return { href: "/men", label: "Men" };
    case "womens-ready-to-wear":
    case "womens-bags":
      return { href: "/women", label: "Women" };
    case "fabrics":
      return { href: "/fabrics", label: "Fabrics" };
  }
}

function DetailField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-border py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-sm leading-6">{children}</dd>
    </div>
  );
}

export function ProductDetail({ product }: { product: CatalogueProduct }) {
  const isFabric = product.category === "fabrics";
  const enquiryText = isFabric
    ? `Hello, I would like to check the current price for ${product.name} (${product.id}).`
    : `Hello, I am interested in ${product.name} (${product.id}). Please share current details.`;
  const whatsappNumber = resolveWhatsAppNumber();
  const whatsappUrl = whatsappNumber ? buildWhatsAppUrl(whatsappNumber, enquiryText) : null;
  const images = getImages(product);
  const collection = getCollection(product);
  const swatch = { colours: product.colours, name: product.name };

  return (
    <section className="shell pt-6 pb-[var(--space-section)] sm:pt-10" aria-labelledby="product-title">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.6875rem] font-medium tracking-[0.2em] uppercase">
          {isFabric ? null : (
            <li className="flex items-center gap-3">
              <Link href="/shop" className="link-line inline-flex min-h-11 items-center text-muted hover:text-primary">Shop</Link>
              <span aria-hidden="true" className="text-border">/</span>
            </li>
          )}
          <li className="flex items-center gap-3">
            <Link href={collection.href} className="link-line inline-flex min-h-11 items-center text-muted hover:text-primary">
              {collection.label}
            </Link>
            <span aria-hidden="true" className="text-border">/</span>
          </li>
          <li aria-current="page" className="line-clamp-1 text-foreground">{product.name}</li>
        </ol>
      </nav>

      {/* Reading order: name, price and actions first; then images; then details.
          On desktop the gallery moves into the left column. */}
      <div className={`mt-6 grid gap-10 lg:mt-10 lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-0 ${images.length > 1 ? "lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]" : "lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"}`}>
        <div className="lg:col-start-2 lg:row-start-1">
          <p className="eyebrow text-muted">{getCategoryLabel(product)}</p>
          <h1 id="product-title" className="display mt-4 text-[clamp(2.5rem,5vw,4rem)]">
            {product.name}
          </h1>
          <p className="mt-5 text-base leading-8 text-muted">{product.description}</p>

          <div className="mt-8 border-y border-border py-5">
            {"price" in product ? (
              <>
                <p className="flex flex-wrap items-baseline gap-x-3">
                  <span className="text-sm text-muted">Illustrative price:</span>
                  <span className="display text-3xl">{formatPrice(product.price.amount, product.price.currency)}</span>
                </p>
                <p className="mt-2 text-xs leading-5 text-muted">
                  Demonstration only; this is not a confirmed business price.
                </p>
              </>
            ) : (
              <p className="text-sm leading-6 text-muted">
                Fabric prices are not listed and must be confirmed through WhatsApp.
              </p>
            )}
          </div>

          <div className="mt-6 grid gap-3">
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${isFabric ? "Check current price on WhatsApp" : "Enquire on WhatsApp"} about ${product.name}`}
                className="btn btn-dark w-full"
              >
                {isFabric ? "Check Current Price on WhatsApp" : "Enquire on WhatsApp"}
                <span className="sr-only"> about {product.name}</span>
              </a>
            ) : (
              <p className="text-sm text-muted" role="status">
                WhatsApp contact is unavailable right now.
              </p>
            )}
            <Link href="/advisor" className="btn btn-outline w-full">
              Ask the Style Advisor
              <span aria-hidden="true" className="btn-arrow">→</span>
            </Link>
          </div>
        </div>

        {/* Sticky on desktop so the images stay in view beside the longer details column. */}
        <div className={`grid content-start gap-6 lg:sticky lg:top-32 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start ${images.length > 1 ? "sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] sm:items-start sm:gap-4 lg:gap-6" : ""}`}>
          {images.map((image) => (
            <figure key={image.src} className="min-w-0">
              <CatalogueImage
                src={image.src}
                alt={image.alt}
                sizes={images.length > 1 ? "(max-width: 640px) 100vw, (max-width: 1024px) 58vw, 38vw" : "(max-width: 1024px) 100vw, 50vw"}
                swatch={{ ...swatch, label: image.swatchLabel }}
                imageClassName={"imageClassName" in image ? image.imageClassName : undefined}
              />
              <figcaption className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-1">
                <span className="eyebrow text-foreground">{image.label}</span>
                <span className="caption text-muted">Illustrative image</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="lg:col-start-2 lg:row-start-2 lg:pt-12">
          <h2 className="eyebrow text-muted">Details</h2>
          <dl className="mt-3 border-t border-border">
            {"material" in product ? (
              <DetailField label="Material concept">{product.material}</DetailField>
            ) : null}
            {"designInspiration" in product ? (
              <DetailField label="Design inspiration">{product.designInspiration}</DetailField>
            ) : null}
            {"whyBuy" in product ? (
              <DetailField label="About this style">{product.whyBuy}</DetailField>
            ) : null}
            <DetailField label="Colours">
              <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span aria-hidden="true" className="flex gap-1.5">
                  {product.colours.map((colour) => (
                    <span key={colour} className="size-3 rounded-full ring-1 ring-foreground/20" style={chipStyle(colour)} />
                  ))}
                </span>
                <span>{product.colours.join(", ")}</span>
              </span>
            </DetailField>
            {"sizes" in product ? (
              <DetailField label="Sizes">{product.sizes.join(", ")}</DetailField>
            ) : null}
            {product.relatedTerms?.length ? (
              <DetailField label="Related styles">{product.relatedTerms.join(", ")}</DetailField>
            ) : null}
          </dl>

          <p className="mt-8 border-l border-rule/60 pl-4 text-xs leading-6 text-muted">
            {DEMONSTRATION_DISCLAIMER}
          </p>
        </div>
      </div>
    </section>
  );
}

/** Up to four other pieces from the same category, taken from the shared catalogue. */
export function RelatedProducts({ product }: { product: CatalogueProduct }) {
  const related = getProductsByCategory(product.category)
    .filter((candidate) => candidate.id !== product.id)
    .slice(0, 4);
  const collection = getCollection(product);

  if (related.length === 0) return null;

  return (
    <section aria-labelledby="related-title" className="border-t border-border">
      <div className="shell py-[var(--space-section)]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-muted">{getCategoryLabel(product)}</p>
            <h2 id="related-title" className="display mt-4 text-[clamp(2rem,4vw,3.25rem)]">More from the collection</h2>
          </div>
          <Link href={collection.href} className="group inline-flex min-h-11 items-center gap-2 text-[0.6875rem] font-medium tracking-[0.2em] uppercase">
            <span className="link-line">View all {collection.label.toLowerCase()}</span>
            <span aria-hidden="true" className="btn-arrow">→</span>
          </Link>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
          {related.map((piece) => (
            <li key={piece.id}>
              <ProductCard product={piece} headingLevel={3} sizes="(max-width: 1024px) 50vw, 22vw" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
