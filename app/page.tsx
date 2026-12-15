import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import styles from "./home-hero.module.css";
import HomeHeroShader from "./home-hero-shader";
import { ProductCard } from "./components/product-card";
import { Reveal } from "./components/reveal";
import { getProduct } from "@/lib/catalogue/data";
import type { CatalogueProduct, ReadyToWearProduct } from "@/lib/catalogue";
import { buildWhatsAppUrl, resolveWhatsAppNumber } from "@/lib/whatsapp";

const tailoringMessage = "Hello, I’m interested in having an outfit made. I’d like to ask about tailoring options.";
const businessWhatsAppNumber = resolveWhatsAppNumber();
const tailoringWhatsAppUrl = businessWhatsAppNumber
  ? buildWhatsAppUrl(businessWhatsAppNumber, tailoringMessage)
  : null;

const HERO_IMAGE = "/images/hero/editorial-lace-concept.webp";
const LACE_PHOTO = "/images/lace/selected-lace.jpg";

function isReadyToWear(product: CatalogueProduct | undefined): product is ReadyToWearProduct {
  return product?.category === "mens-ready-to-wear" || product?.category === "womens-ready-to-wear";
}

/** One spotlight piece with both a garment and a fabric image, told as "cloth to garment". */
const spotlightCandidate = getProduct("mrw-01");
const spotlight = isReadyToWear(spotlightCandidate) ? spotlightCandidate : null;

/** A cross-section of the catalogue: one piece from each category. */
const selectedPieces = ["wrw-02", "mrw-02", "wb-01", "fab-02"]
  .map((id) => getProduct(id))
  .filter((product): product is CatalogueProduct => Boolean(product));

/* A typographic index: the homepage has only four photographs, so the index uses
   none of them and each photograph appears once on the page. */
const collections = [
  { href: "/women", label: "Women", note: "Ready-to-wear and occasion dressing" },
  { href: "/men", label: "Men", note: "Senator, agbada and kaftan styles" },
  { href: "/fabrics", label: "Fabrics", note: "Ankara, aso oke, George and more" },
  { href: "/lace", label: "Lace", note: "A photographed lace, up close" },
  { href: "/bags", label: "Bags", note: "The Studio Tote concept, in 3D" },
] as const;

const advisorTopics = ["Occasion and dress code", "Climate and breathability", "Fabric weight and weave", "Sewing considerations"];

function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
}

function delay(ms: number) {
  return { "--rise-delay": `${ms}ms` } as CSSProperties;
}

function WhatsAppUnavailable({ id, className }: { id: string; className: string }) {
  return (
    <p id={id} className={className}>
      Tailoring enquiries will open when the verified business WhatsApp number is added.
    </p>
  );
}

export default function HomePage() {
  return (
    <div className="full-bleed">
      {/* ------------------------------------------------------------------ Hero */}
      <section className={`${styles.hero} relative`} aria-labelledby="home-title">
        <div className="grid lg:min-h-[max(40rem,calc(100svh-9.5rem))] lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
          <div className={`${styles.media} relative min-h-[calc(100svh-7rem)] overflow-hidden sm:min-h-[max(44rem,calc(100svh-9rem))] lg:order-2 lg:min-h-0`}>
            <Image
              src={HERO_IMAGE}
              alt="Illustrative image of a woman in embroidered lace with a matching headwrap."
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 1024px) 100vw, 55vw"
              className={`${styles.image} object-cover`}
            />
            <HomeHeroShader />
            <div className={styles.overlay} aria-hidden="true" />
            {/* Sits on the image at every size: top-right on small screens, bottom-right on desktop. */}
            <p className="caption absolute top-3 right-3 z-10 bg-black/45 px-2 py-1 text-white/90 lg:top-auto lg:right-4 lg:bottom-4 lg:bg-transparent lg:p-0 lg:text-white/80">
              Illustrative editorial image
            </p>
          </div>

          {/* Text sits over the lower part of the photograph on small screens and in its own column on desktop. */}
          <div className={`${styles.textScrim} on-dark-below-lg absolute inset-x-0 bottom-0 z-10 lg:static lg:order-1 lg:flex lg:items-center`}>
            <div className="shell pb-8 sm:pb-14 lg:max-w-none lg:py-16 lg:pr-12 xl:pl-[max(4rem,calc((100vw-88rem)/2+4rem))]">
              <p className="eyebrow rise text-white/85 lg:text-muted" style={delay(100)}>
                Home of Classic Fashion Design
              </p>
              <h1
                id="home-title"
                className="display rise mt-4 max-w-[11ch] text-[clamp(2.25rem,10.5vw,4.75rem)] text-white sm:mt-5 lg:mt-7 lg:text-[clamp(4rem,6.2vw,6.75rem)] lg:text-foreground"
                style={delay(200)}
              >
                From Fabric to <em className="text-white italic lg:text-primary">Finished Elegance.</em>
              </h1>
              <p className="rise mt-3 max-w-md text-sm leading-6 min-[360px]:mt-4 min-[360px]:text-[0.9375rem] text-white/85 sm:mt-5 sm:text-lg sm:leading-8 lg:mt-7 lg:text-muted" style={delay(320)}>
                Discover beautiful fabrics and create custom outfits tailored to your style.
              </p>

              {/* Phones: two equal columns, so both actions always share one row (down to 320px).
                  Below 360px the decorative arrow is hidden to make room for the label. */}
              <div className="rise mt-5 grid grid-cols-2 gap-2 min-[360px]:mt-6 sm:mt-8 sm:flex sm:flex-wrap sm:gap-3 lg:mt-10" style={delay(440)}>
                <Link href="/lace" className="btn btn-light max-sm:gap-2 max-sm:px-3 max-sm:text-[0.6875rem] max-sm:tracking-[0.14em] lg:bg-primary lg:text-surface lg:hover:bg-foreground">
                  Explore Lace
                  <span aria-hidden="true" className="btn-arrow max-[359px]:hidden">→</span>
                </Link>
                {tailoringWhatsAppUrl ? (
                  <a
                    href={tailoringWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Have It Made — open a WhatsApp tailoring enquiry in a new tab"
                    className="btn btn-ghost-light max-sm:px-3 max-sm:text-[0.6875rem] max-sm:tracking-[0.14em] lg:border-primary lg:text-primary lg:hover:bg-primary lg:hover:text-surface"
                  >
                    Have It Made
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    aria-describedby="tailoring-contact-status"
                    className="btn btn-ghost-light max-sm:px-3 max-sm:text-[0.6875rem] max-sm:tracking-[0.14em] lg:border-primary lg:text-primary"
                  >
                    Have It Made
                  </button>
                )}
              </div>

              {!tailoringWhatsAppUrl && (
                <WhatsAppUnavailable id="tailoring-contact-status" className="mt-3 max-w-md text-sm leading-6 text-white/80 lg:text-muted" />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ Statement */}
      <section aria-labelledby="house-title" className="shell py-[var(--space-section)]">
        <Reveal className="mx-auto max-w-4xl text-center">
          <p className="eyebrow text-muted">The House</p>
          <h2 id="house-title" className="display mt-6 text-[clamp(2.1rem,5vw,4rem)] leading-[1.08]">
            Classic silhouettes, cut from the <em className="text-primary italic">cloth you choose</em>.
          </h2>
          <p className="mx-auto mt-8 max-w-2xl text-base leading-8 text-muted sm:text-lg">
            Home of Classic Fashion Design brings fabric, tailoring and occasion dressing together — lace,
            ankara and aso oke, and the garments made from them.
          </p>
          <span aria-hidden="true" className="mx-auto mt-10 block h-12 w-px bg-rule/60" />
        </Reveal>
      </section>

      {/* ------------------------------------------------------------------ Collections index */}
      <section aria-labelledby="collections-title" className="shell pb-[var(--space-section)]">
        <Reveal className="flex items-end justify-between gap-6 border-b border-foreground pb-5">
          <h2 id="collections-title" className="display text-[clamp(2rem,4vw,3.25rem)]">The Collections</h2>
          <Link href="/shop" className="group hidden min-h-11 items-center gap-2 text-[0.6875rem] font-medium tracking-[0.2em] uppercase sm:inline-flex">
            <span className="link-line">Shop all pieces</span>
            <span aria-hidden="true" className="btn-arrow">→</span>
          </Link>
        </Reveal>
        <ul>
          {collections.map((collection, index) => (
            <li key={collection.href} className="border-b border-border">
              <Reveal delay={index * 70}>
                <Link
                  href={collection.href}
                  aria-label={`${collection.label} — ${collection.note}`}
                  className="group grid grid-cols-[minmax(0,1fr)_1.5rem] items-center gap-x-5 py-6 sm:grid-cols-[3.5rem_minmax(0,1fr)_2rem] sm:py-7 lg:grid-cols-[5rem_minmax(0,22rem)_minmax(0,1fr)_2rem] lg:gap-x-10 lg:py-8"
                >
                  <span aria-hidden="true" className="hidden font-display text-2xl text-muted italic sm:block">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0">
                    <span className="display block text-[clamp(2.5rem,6vw,4.5rem)] transition-[translate,color] duration-500 ease-[var(--ease-out)] group-hover:translate-x-2 group-hover:text-primary motion-reduce:group-hover:translate-x-0">
                      {collection.label}
                    </span>
                    <span className="mt-2 block text-sm leading-6 text-muted lg:hidden">{collection.note}</span>
                  </span>
                  <span className="hidden max-w-xs text-base leading-7 text-muted lg:block">{collection.note}</span>
                  <span aria-hidden="true" className="btn-arrow justify-self-end text-xl text-muted group-hover:text-primary">→</span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------------------------------------------------ Fabric to finished */}
      {spotlight ? (
        <section aria-labelledby="spotlight-title" className="bg-accent py-[var(--space-section)]">
          <div className="shell grid items-center gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-20">
            <div className="relative grid grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] items-end gap-4 sm:gap-6">
              <Reveal>
                <figure>
                  <div className="reveal-image relative aspect-[3/4] overflow-hidden bg-background">
                    <Image src={spotlight.images.fabric} alt={`Illustrative fabric image for ${spotlight.name}`} fill sizes="(max-width: 1024px) 42vw, 25vw" className="origin-right scale-[1.06] object-cover object-[60%_50%]" />
                  </div>
                  <figcaption className="mt-3 grid gap-1">
                    <span className="eyebrow">I · The cloth</span>
                    <span className="caption text-muted">Illustrative image</span>
                  </figcaption>
                </figure>
              </Reveal>
              <Reveal delay={140}>
                <figure>
                  <div className="reveal-image relative aspect-[3/4.4] overflow-hidden bg-background">
                    <Image src={spotlight.images.model} alt={`Illustrative model image for ${spotlight.name}`} fill sizes="(max-width: 1024px) 58vw, 34vw" className="object-cover object-top" />
                  </div>
                  <figcaption className="mt-3 grid gap-1">
                    <span className="eyebrow">II · The garment</span>
                    <span className="caption text-muted">Illustrative image</span>
                  </figcaption>
                </figure>
              </Reveal>
            </div>

            <Reveal delay={200}>
              <p className="eyebrow text-muted">Catalogue spotlight</p>
              <h2 id="spotlight-title" className="display mt-5 text-[clamp(2.5rem,5vw,4.25rem)]">
                One cloth, <em className="text-primary italic">one garment.</em>
              </h2>
              <p className="mt-6 max-w-md text-base leading-8 text-muted">
                Every piece begins as cloth. The <span className="text-foreground">{spotlight.name}</span> is shown
                here as the fabric and as the garment made from it. Both images are illustrative.
              </p>
              <dl className="mt-8 grid max-w-md gap-4 border-t border-border pt-6 text-sm">
                <div className="grid grid-cols-[8rem_minmax(0,1fr)] gap-4">
                  <dt className="text-muted">Piece</dt>
                  <dd>{spotlight.name}</dd>
                </div>
                <div className="grid grid-cols-[8rem_minmax(0,1fr)] gap-4">
                  <dt className="text-muted">Inspiration</dt>
                  <dd>{spotlight.designInspiration}</dd>
                </div>
                <div className="grid grid-cols-[8rem_minmax(0,1fr)] gap-4">
                  <dt className="text-muted">Material</dt>
                  <dd>{spotlight.material}</dd>
                </div>
                <div className="grid grid-cols-[8rem_minmax(0,1fr)] gap-4">
                  <dt className="text-muted">Illustrative price</dt>
                  <dd>
                    {formatPrice(spotlight.price.amount, spotlight.price.currency)}
                    <span className="mt-1 block text-xs leading-5 text-muted">Demonstration only; not a confirmed business price.</span>
                  </dd>
                </div>
              </dl>
              {/* Short visible label so it stays on one line on phones; the name keeps the link specific for screen readers. */}
              <Link href={`/products/${spotlight.id}`} className="btn btn-dark mt-9">
                <span>
                  View the piece<span className="sr-only">: {spotlight.name}</span>
                </span>
                <span aria-hidden="true" className="btn-arrow">→</span>
              </Link>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* ------------------------------------------------------------------ Selected pieces */}
      {selectedPieces.length ? (
        <section aria-labelledby="pieces-title" className="shell py-[var(--space-section)]">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-muted">Across the house</p>
              <h2 id="pieces-title" className="display mt-4 text-[clamp(2.25rem,4.5vw,3.75rem)]">Selected pieces</h2>
            </div>
            <Link href="/shop" className="group inline-flex min-h-11 items-center gap-2 text-[0.6875rem] font-medium tracking-[0.2em] uppercase">
              <span className="link-line">Shop all pieces</span>
              <span aria-hidden="true" className="btn-arrow">→</span>
            </Link>
          </Reveal>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:mt-14 lg:grid-cols-4">
            {selectedPieces.map((product, index) => (
              <li key={product.id}>
                <Reveal delay={index * 90} className="h-full">
                  <ProductCard product={product} headingLevel={3} sizes="(max-width: 1024px) 50vw, 22vw" />
                </Reveal>
              </li>
            ))}
          </ul>
          <p className="mt-10 max-w-2xl border-t border-border pt-5 text-xs leading-6 text-muted">
            Prices shown are illustrative demonstration prices. Pieces awaiting photography are shown as colour swatch
            cards using each piece&apos;s listed colours.
          </p>
        </section>
      ) : null}

      {/* ------------------------------------------------------------------ Advisor */}
      <section aria-labelledby="advisor-band-title" className="on-dark bg-foreground py-[var(--space-section)] text-surface">
        <div className="shell grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-24">
          <Reveal>
            <p className="eyebrow text-surface/65">Fabric &amp; Style Advisor</p>
            <h2 id="advisor-band-title" className="display mt-5 text-[clamp(2.5rem,5vw,4.5rem)]">
              Ask before you <em className="italic text-accent">choose the cloth.</em>
            </h2>
            <p className="mt-7 max-w-lg text-base leading-8 text-surface/75">
              Describe your occasion and what matters to you. The Advisor suggests fabric categories and can point to
              pieces in this catalogue. AI advice can be mistaken — confirm prices and availability with the store.
            </p>
            <Link href="/advisor" className="btn btn-light mt-9">
              Open the Advisor
              <span aria-hidden="true" className="btn-arrow">→</span>
            </Link>
          </Reveal>
          {/* Informational only: plain body text, no dividers or hover, so the topics do not read as links. */}
          <Reveal delay={150} className="border-l border-surface/20 pl-6 sm:pl-8">
            <p id="advisor-topics-label" className="eyebrow text-surface/65">What the Advisor can help with</p>
            <ul aria-labelledby="advisor-topics-label" className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {advisorTopics.map((topic) => (
                <li key={topic} className="flex items-baseline gap-3 text-base leading-7 text-surface/85">
                  <span aria-hidden="true" className="size-1 shrink-0 -translate-y-[0.2em] rounded-full bg-accent" />
                  {topic}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm leading-6 text-surface/65">
              Examples only — open the Advisor and ask in your own words.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------------ Have it made */}
      <section aria-labelledby="made-title" className="bg-accent">
        <div className="grid lg:grid-cols-2">
          <Reveal className="relative min-h-[26rem] lg:min-h-[40rem]">
            <figure className="absolute inset-0">
              <div className="reveal-image absolute inset-0 overflow-hidden">
                <Image src={LACE_PHOTO} alt="Dark blue floral embroidered lace photographed beside tan and dark fabric rolls" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover object-[45%_40%]" />
              </div>
              <figcaption className="absolute bottom-4 left-4 bg-surface/90 px-3 py-2 text-[0.625rem] font-medium tracking-[0.2em] uppercase">
                Real photograph · not a verified listing
              </figcaption>
            </figure>
          </Reveal>
          <Reveal delay={120} className="flex items-center">
            <div className="px-[clamp(1.25rem,6vw,6rem)] py-[var(--space-section)]">
              <p className="eyebrow text-muted">Made to measure</p>
              <h2 id="made-title" className="display mt-5 text-[clamp(2.75rem,5.5vw,5rem)]">
                Have it <em className="text-primary italic">made.</em>
              </h2>
              <p className="mt-6 max-w-md text-base leading-8 text-muted">
                Choose a fabric, describe your occasion, and start a tailoring conversation with the house on WhatsApp.
              </p>
              <ol className="mt-8 grid max-w-md gap-3 text-sm">
                {["Choose a fabric or lace", "Share your occasion and style", "Discuss measurements and details"].map((step, index) => (
                  <li key={step} className="flex gap-4">
                    <span aria-hidden="true" className="font-display text-base text-primary">{["I", "II", "III"][index]}</span>
                    {step}
                  </li>
                ))}
              </ol>
              {tailoringWhatsAppUrl ? (
                <a
                  href={tailoringWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Start a tailoring enquiry — opens WhatsApp in a new tab"
                  className="btn btn-dark mt-10"
                >
                  Start a tailoring enquiry
                  <span aria-hidden="true" className="btn-arrow">→</span>
                </a>
              ) : (
                <>
                  <button type="button" disabled aria-describedby="tailoring-band-status" className="btn btn-dark mt-10">
                    Start a tailoring enquiry
                  </button>
                  <WhatsAppUnavailable id="tailoring-band-status" className="mt-3 max-w-md text-sm leading-6 text-muted" />
                </>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
