import type { Metadata } from "next";
import Link from "next/link";
import { BagConceptIllustration } from "@/app/components/bag-concept-illustration";

export const metadata: Metadata = { title: "Bags collection" };

export default function BagsPage() {
  return (
    <section className="page-section mx-auto max-w-5xl" aria-labelledby="bags-title">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">Storefront</p>
      <h1 id="bags-title" className="mt-3 text-3xl font-semibold sm:text-4xl">Bags collection</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted">
        Explore our Studio Tote Concept in three colors with the interactive 3D viewer.
      </p>

      <ul className="mt-8">
        <li>
          <Link
            href="/bag-studio"
            aria-label="Explore the Studio Tote Concept in 3D"
            className="group grid overflow-hidden rounded-card border border-border bg-surface transition-colors hover:border-primary focus-visible:border-primary lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]"
          >
            <div className="flex aspect-[4/3] items-center justify-center bg-[#f3eee8] p-6 sm:p-10" aria-hidden="true">
              <BagConceptIllustration color="#a75f4a" label="Studio Tote Concept illustration in Clay" />
            </div>
            <div className="flex flex-col items-start justify-center p-6 sm:p-8">
              <p className="text-sm font-semibold uppercase tracking-wider text-muted">3D concept</p>
              <h2 className="mt-2 text-2xl font-semibold">Studio Tote Concept</h2>
              <p className="mt-3 max-w-md leading-relaxed text-muted">
                A procedural tote design concept. Choose Clay, Olive, or Midnight and inspect it in the 3D studio.
              </p>
              <span className="mt-6 inline-flex min-h-11 items-center rounded-card bg-primary px-5 py-2 text-sm font-semibold text-white transition-opacity group-hover:opacity-90">
                Explore in 3D
              </span>
            </div>
          </Link>
        </li>
      </ul>
    </section>
  );
}
