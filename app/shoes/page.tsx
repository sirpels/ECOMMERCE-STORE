import type { Metadata } from "next";
import Link from "next/link";
import { AdvisorPrompt, PageHeader } from "@/app/components/collection-page";

export const metadata: Metadata = { title: "Shoes" };

/** The demonstration catalogue has no footwear records, so this page says so plainly
    and points to the collections that do exist. No products are invented here. */
const alternatives = [
  { href: "/women", label: "Women", note: "Ready-to-wear and occasion dressing" },
  { href: "/men", label: "Men", note: "Senator, agbada and kaftan styles" },
  { href: "/bags", label: "Bags", note: "Totes, clutches and the 3D tote concept" },
] as const;

export default function ShoesPage() {
  return (
    <div className="full-bleed">
      <section aria-labelledby="shoes-title" className="pb-[var(--space-section)]">
        <PageHeader
          titleId="shoes-title"
          eyebrow="Footwear"
          title="Shoes"
          intro="Footwear is not part of this demonstration catalogue yet, so no shoes are listed. In the meantime, explore the collections below."
        />
        <div className="shell pt-8 sm:pt-12">
          <h2 className="eyebrow text-muted">Explore instead</h2>
          <ul className="mt-4 border-t border-border">
            {alternatives.map((item) => (
              <li key={item.href} className="border-b border-border">
                <Link
                  href={item.href}
                  aria-label={`${item.label} — ${item.note}`}
                  className="group grid grid-cols-[minmax(0,1fr)_1.5rem] items-center gap-x-5 py-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)_2rem] lg:gap-x-10"
                >
                  <span className="min-w-0">
                    <span className="display block text-[clamp(2.25rem,5vw,3.75rem)] transition-colors group-hover:text-primary">{item.label}</span>
                    <span className="mt-2 block text-sm leading-6 text-muted lg:hidden">{item.note}</span>
                  </span>
                  <span className="hidden text-base leading-7 text-muted lg:block">{item.note}</span>
                  <span aria-hidden="true" className="btn-arrow justify-self-end text-xl text-muted group-hover:text-primary">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <AdvisorPrompt />
    </div>
  );
}
