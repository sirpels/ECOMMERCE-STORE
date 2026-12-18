import type { Metadata } from "next";
import Link from "next/link";
import BagStudio from "./bag-studio";
import { PageHeader } from "../components/collection-page";

export const metadata: Metadata = { title: "3D Bag Color Studio" };

export default function BagStudioPage() {
  return (
    <div className="full-bleed">
      <section aria-labelledby="bag-studio-title" className="pb-[var(--space-section)]">
        <PageHeader
          titleId="bag-studio-title"
          eyebrow="Studio Tote Concept · 3D preview"
          title="3D Bag Color Studio"
          intro="Explore Clay, Olive, and Midnight on this procedural tote concept. This is a design demonstration, not a verified store product or an indication of stock, price, or availability."
        />
        <div className="shell pt-8 sm:pt-10">
          <BagStudio />
          <Link href="/bags" className="group mt-10 inline-flex min-h-11 items-center gap-2 text-[0.6875rem] font-medium tracking-[0.2em] uppercase">
            <span aria-hidden="true" className="text-base">←</span>
            <span className="link-line">Back to bags</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
