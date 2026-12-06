import Link from "next/link";
import type { ReactNode } from "react";
import {
  DEMONSTRATION_DISCLAIMER,
  type CatalogueProduct,
} from "../../lib/catalogue";
import { buildWhatsAppUrl, resolveWhatsAppNumber } from "../../lib/whatsapp";
import { CatalogueImage } from "./catalogue-image";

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
      { src: product.images.model, alt: `Model image for ${product.name}`, label: "Model image" },
      { src: product.images.fabric, alt: `Fabric image for ${product.name}`, label: "Fabric image" },
    ];
  }
  if ("product" in product.images) {
    return [{ src: product.images.product, alt: `Product image for ${product.name}`, label: "Product image" }];
  }
  return [{ src: product.images.detail, alt: `Fabric detail image for ${product.name}`, label: "Fabric detail image" }];
}

function DetailField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm font-semibold">{label}</dt>
      <dd className="mt-1 text-sm leading-6 text-muted">{children}</dd>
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

  return (
    <section className="page-section" aria-labelledby="product-title">
      <Link href={isFabric ? "/fabrics" : "/shop"} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">
        ← Back to {isFabric ? "fabrics" : "shop"}
      </Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)] lg:gap-12">
        <div className={`grid content-start gap-4 ${getImages(product).length > 1 ? "sm:grid-cols-2" : ""}`}>
          {getImages(product).map((image) => (
            <figure key={image.src} className="min-w-0">
              <CatalogueImage
                src={image.src}
                alt={image.alt}
                aspect="landscape"
                sizes="(max-width: 1024px) 100vw, 55vw"
              />
              <figcaption className="mt-2 text-xs text-muted">{image.label}</figcaption>
            </figure>
          ))}
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">
            {getCategoryLabel(product)}
          </p>
          <h1 id="product-title" className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-4 leading-7 text-muted">{product.description}</p>

          <dl className="mt-6 grid gap-4 border-y border-border py-5">
            {"material" in product ? (
              <DetailField label="Material concept">{product.material}</DetailField>
            ) : null}
            {"designInspiration" in product ? (
              <DetailField label="Design inspiration">{product.designInspiration}</DetailField>
            ) : null}
            {"whyBuy" in product ? (
              <DetailField label="About this style">{product.whyBuy}</DetailField>
            ) : null}
            <DetailField label="Colours">{product.colours.join(", ")}</DetailField>
            {"sizes" in product ? (
              <DetailField label="Sizes">{product.sizes.join(", ")}</DetailField>
            ) : null}
            {product.relatedTerms?.length ? (
              <DetailField label="Related styles">{product.relatedTerms.join(", ")}</DetailField>
            ) : null}
          </dl>

          {"price" in product ? (
            <div className="mt-5 rounded-card border border-border bg-surface p-4">
              <p className="text-sm font-semibold">
                Illustrative price: {formatPrice(product.price.amount, product.price.currency)}
              </p>
              <p className="mt-1 text-sm leading-6 text-muted">
                Demonstration only; this is not a confirmed business price.
              </p>
            </div>
          ) : (
            <div className="mt-5 rounded-card border border-border bg-surface p-4">
              <p className="text-sm leading-6 text-muted">
                Fabric prices are not listed and must be confirmed through WhatsApp.
              </p>
            </div>
          )}

          <div className="mt-5 rounded-card bg-accent/50 p-4 text-sm leading-6 text-muted">
            {DEMONSTRATION_DISCLAIMER}
          </div>

          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${isFabric ? "Check current price on WhatsApp" : "Enquire on WhatsApp"} about ${product.name}`}
              className="mt-6 inline-flex min-h-12 items-center justify-center rounded-card bg-primary px-5 py-3 text-sm font-semibold text-white hover:opacity-90 focus-visible:outline-offset-4"
            >
              {isFabric ? "Check Current Price on WhatsApp" : "Enquire on WhatsApp"}
              <span className="sr-only"> about {product.name}</span>
            </a>
          ) : (
            <p className="mt-6 text-sm text-muted" role="status">
              WhatsApp contact is unavailable right now.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
