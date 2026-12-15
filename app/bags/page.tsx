import type { Metadata } from "next";
import Link from "next/link";
import { BagConceptIllustration } from "@/app/components/bag-concept-illustration";
import { CatalogueListing } from "@/app/components/catalogue-listing";
import { CollectionPage } from "@/app/components/collection-page";
import { DEMONSTRATION_DISCLAIMER } from "@/lib/catalogue";
import { getProductsByCategory } from "@/lib/catalogue/data";

export const metadata: Metadata = { title: "Bags collection" };

/** A filtered view of the shared catalogue: no product data is duplicated. */
const bags = getProductsByCategory("womens-bags");

export default function BagsPage() {
  return (
    <CollectionPage
      titleId="bags-title"
      current="/bags"
      eyebrow="Women’s bags"
      title="Bags"
      intro="Totes, shoulder bags, clutches and carryalls — and a tote concept you can turn in 3D."
      note={
        <>
          <p className="font-medium text-foreground">
            Prices are illustrative demonstration prices, not confirmed business prices.
          </p>
          <p>{DEMONSTRATION_DISCLAIMER}</p>
        </>
      }
    >
      {/* The Studio Tote is a design concept, not one of the catalogue products listed below. */}
      <Link
        href="/bag-studio"
        aria-label="Explore the Studio Tote Concept in 3D"
        className="group mb-14 grid overflow-hidden bg-surface ring-1 ring-border transition-shadow hover:ring-primary sm:mb-20 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
      >
        <div className="flex aspect-[4/3] items-center justify-center bg-accent p-8 sm:p-12" aria-hidden="true">
          <BagConceptIllustration color="#a75f4a" label="" />
        </div>
        <div className="flex flex-col items-start justify-center p-6 sm:p-10">
          <p className="eyebrow text-muted">Design concept · not a catalogue product</p>
          <h2 className="display mt-4 text-[clamp(2rem,4vw,3rem)]">Studio Tote Concept</h2>
          <p className="mt-4 max-w-md text-base leading-7 text-muted">
            A procedural tote design concept. Choose Clay, Olive, or Midnight and inspect it in the 3D studio.
          </p>
          <span className="btn btn-dark mt-8">
            Explore in 3D
            <span aria-hidden="true" className="btn-arrow">→</span>
          </span>
        </div>
      </Link>

      <CatalogueListing products={bags} searchLabel="Search bags" />
    </CollectionPage>
  );
}
