import Image from "next/image";
import Link from "next/link";
import { DEMONSTRATION_DISCLAIMER } from "@/lib/catalogue";
import { BRAND_LOGO_SRC, BRAND_NAME } from "./brand";

const columns = [
  {
    title: "Collections",
    links: [
      { href: "/shop", label: "Shop all" },
      { href: "/women", label: "Women" },
      { href: "/men", label: "Men" },
      { href: "/fabrics", label: "Fabrics" },
      { href: "/lace", label: "Lace" },
      { href: "/bags", label: "Bags" },
      { href: "/shoes", label: "Shoes" },
    ],
  },
  {
    title: "The House",
    links: [
      { href: "/advisor", label: "Fabric & Style Advisor" },
      { href: "/bag-studio", label: "3D Bag Studio" },
      { href: "/account", label: "Account" },
      { href: "/cart", label: "Cart" },
      { href: "/health", label: "System health" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="on-dark bg-foreground text-surface">
      <div className="shell grid gap-14 py-16 sm:py-20 lg:grid-cols-[minmax(0,1.3fr)_repeat(2,minmax(0,0.6fr))] lg:gap-10">
        <div className="max-w-md">
          {/* The logo is a JPEG on an off-white background, so on the plum footer it sits in
              its own circular white frame. Decorative here: the brand name follows as text. */}
          <span className="relative block size-24 overflow-hidden rounded-full bg-surface sm:size-28">
            <Image src={BRAND_LOGO_SRC} alt="" fill sizes="112px" className="scale-[1.42] object-cover" />
          </span>
          <p className="display mt-6 text-4xl sm:text-5xl">
            Home of Classic
            <br />
            Fashion Design
          </p>
          <p className="mt-6 text-sm leading-7 text-surface/70">
            Fabric, tailoring and occasion dressing — from the cloth you choose to the garment made from it.
          </p>
        </div>

        {columns.map((column) => (
          <nav key={column.title} aria-label={`Footer: ${column.title}`}>
            <p className="eyebrow text-surface/60">{column.title}</p>
            <ul className="mt-5 grid gap-1">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="inline-flex min-h-9 items-center text-sm text-surface/80 hover:text-surface">
                    <span className="link-line">{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-surface/15">
        <div className="shell flex flex-col gap-4 py-8 text-xs leading-6 text-surface/65 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          <p className="max-w-3xl">
            <span className="font-medium text-surface/85">Demonstration storefront.</span> {DEMONSTRATION_DISCLAIMER}
          </p>
          <p className="shrink-0 tracking-[0.2em] uppercase">{BRAND_NAME}</p>
        </div>
      </div>
    </footer>
  );
}
