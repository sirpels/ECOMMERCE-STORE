import type { Metadata } from "next";
import { AdvisorPrompt, PageHeader } from "@/app/components/collection-page";
import { ProductCard } from "@/app/components/product-card";
import { getProductsByCategory } from "@/lib/catalogue/data";
import { LacePhotoZoom } from "./lace-photo-zoom";

export const metadata: Metadata = { title: "Lace" };

/** Lace fabrics already in the shared catalogue (no new records). */
const laceFabrics = getProductsByCategory("fabrics").filter((product) => /\blace\b/i.test(product.name));

export default function LacePage() {
  return (
    <div className="full-bleed">
      <section aria-labelledby="lace-title">
        <PageHeader
          titleId="lace-title"
          current="/lace"
          eyebrow="The cloth · photographed"
          title="Lace collection"
          intro="Explore one genuine photograph from the fabric collection. Enlarge it to inspect the embroidery without changing the photographed fabric."
        />

        <div className="shell grid gap-10 pt-8 pb-[var(--space-section)] sm:pt-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-16">
          <LacePhotoZoom />
          <div className="min-w-0 lg:pt-2">
            <h2 className="display text-[clamp(2rem,3.5vw,2.75rem)]">Photographed lace</h2>
            <p className="mt-4 text-base leading-7 text-muted">
              The dark blue floral embroidered lace is shown alongside two other fabric rolls. The photograph can be
              enlarged for a closer view.
            </p>
            <dl className="mt-8 border-t border-border text-sm">
              <div className="grid gap-1 border-b border-border py-4 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6">
                <dt className="text-muted">Image</dt>
                <dd>Real photograph of a fabric sample — not AI-generated.</dd>
              </div>
              <div className="grid gap-1 border-b border-border py-4 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6">
                <dt className="text-muted">Listing</dt>
                <dd>Not a verified product listing.</dd>
              </div>
              <div className="grid gap-1 border-b border-border py-4 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6">
                <dt className="text-muted">Price &amp; availability</dt>
                <dd>Not confirmed for online sale.</dd>
              </div>
            </dl>
            <p className="mt-6 text-sm leading-6 text-muted">
              This is a real photographed fabric sample, not an AI-generated textile or a verified product listing.
              Availability, price and fabric details have not been confirmed for online sale.
            </p>
          </div>
        </div>
      </section>

      {laceFabrics.length ? (
        <section aria-labelledby="lace-catalogue-title" className="border-t border-border">
          <div className="shell py-[var(--space-section)]">
            <p className="eyebrow text-muted">From the fabric catalogue</p>
            <h2 id="lace-catalogue-title" className="display mt-4 text-[clamp(2rem,4vw,3.25rem)]">Lace in the catalogue</h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-muted">
              Fabric prices are not listed; each fabric&apos;s detail page offers a WhatsApp enquiry to confirm the current price.
            </p>
            <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
              {laceFabrics.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} headingLevel={3} sizes="(max-width: 1024px) 50vw, 22vw" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <AdvisorPrompt />
    </div>
  );
}
