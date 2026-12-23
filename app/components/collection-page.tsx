import Link from "next/link";
import type { ReactNode } from "react";

/** Quick links between the catalogue pages. Shown below the desktop breakpoint,
    where the header's category row is hidden behind the Menu button. */
const collectionLinks = [
  { href: "/shop", label: "All pieces" },
  { href: "/women", label: "Women" },
  { href: "/men", label: "Men" },
  { href: "/fabrics", label: "Fabrics" },
  { href: "/lace", label: "Lace" },
  { href: "/bags", label: "Bags" },
] as const;

export type CollectionHref = (typeof collectionLinks)[number]["href"];

type PageHeaderProps = {
  /** Used for the h1 id; the caller's section uses it for aria-labelledby. */
  titleId: string;
  /** When set, the mobile quick links are shown and this route is marked current. */
  current?: CollectionHref;
  eyebrow: string;
  title: ReactNode;
  intro: ReactNode;
  /** Honesty notes (prices, imagery), shown beside the title. */
  note?: ReactNode;
  noteLabel?: string;
};

/** Shared editorial page header: eyebrow, large serif title, intro and an optional note. */
export function PageHeader({ titleId, current, eyebrow, title, intro, note, noteLabel = "Catalogue and price information" }: PageHeaderProps) {
  return (
    <div className="shell pt-5 sm:pt-12 lg:pt-20">
      {current ? (
        // One scrolling row on phones instead of two wrapped rows; the links themselves are focusable.
        <nav aria-label="Collections" className="-mx-[clamp(1.25rem,4.5vw,4rem)] overflow-x-auto px-[clamp(1.25rem,4.5vw,4rem)] [scrollbar-width:none] lg:hidden">
          <ul className="flex w-max gap-x-5">
            {collectionLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={link.href === current ? "page" : undefined}
                  className={`link-line inline-flex min-h-11 items-center text-[0.6875rem] font-medium tracking-[0.2em] whitespace-nowrap uppercase ${link.href === current ? "text-primary" : "text-muted hover:text-primary"}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <div className={`grid gap-6 border-b border-foreground pb-8 sm:gap-8 sm:pb-10 lg:mt-0 lg:items-end lg:gap-16 lg:pb-12 ${current ? "mt-5 sm:mt-10" : ""} ${note ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]" : ""}`}>
        <div>
          <p className="eyebrow text-muted">{eyebrow}</p>
          <h1 id={titleId} className="display mt-3 text-[clamp(2.75rem,9vw,7rem)] sm:mt-4 lg:mt-6">
            {title}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted sm:mt-6 sm:text-lg sm:leading-8">{intro}</p>
        </div>
        {note ? (
          <aside aria-label={noteLabel} className="border-l border-rule/60 pl-4 text-[0.8125rem] leading-6 text-muted sm:pl-5 sm:text-sm">
            <p className="eyebrow text-foreground">Please note</p>
            <div className="mt-2 grid gap-2 sm:mt-3">{note}</div>
          </aside>
        ) : null}
      </div>
    </div>
  );
}

type CollectionPageProps = Omit<PageHeaderProps, "current" | "noteLabel"> & {
  current: CollectionHref;
  children: ReactNode;
};

/** Shared editorial frame for the catalogue listing pages (Shop, Women, Men, Fabrics, Bags). */
export function CollectionPage({ children, ...header }: CollectionPageProps) {
  return (
    <div className="full-bleed">
      <section aria-labelledby={header.titleId}>
        <PageHeader {...header} />
        <div className="shell pt-8 pb-[var(--space-section)] sm:pt-10">{children}</div>
      </section>

      <AdvisorPrompt />
    </div>
  );
}

/** A quiet invitation to the Advisor at the foot of catalogue and collection pages. */
export function AdvisorPrompt() {
  return (
    <section aria-labelledby="catalogue-advisor-title" className="bg-accent">
      <div className="shell grid gap-8 py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-16">
        <div>
          <p className="eyebrow text-muted">Fabric &amp; Style Advisor</p>
          <h2 id="catalogue-advisor-title" className="display mt-4 max-w-2xl text-[clamp(2rem,4vw,3.25rem)]">
            Not sure which piece or cloth? <em className="text-primary italic">Ask first.</em>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted">
            Describe your occasion and the Advisor suggests fabric categories and pieces from this catalogue. AI advice
            can be mistaken — confirm prices and availability with the store.
          </p>
        </div>
        <Link href="/advisor" className="btn btn-dark justify-self-start">
          Open the Advisor
          <span aria-hidden="true" className="btn-arrow">→</span>
        </Link>
      </div>
    </section>
  );
}
