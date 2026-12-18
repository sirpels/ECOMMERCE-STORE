import Link from "next/link";
import { getProduct } from "../../lib/catalogue/data";
import type { CatalogueProduct } from "../../lib/catalogue/types";
import {
  CATALOGUE_RECOMMENDATION_DISCLAIMER,
  type CatalogueLookupInput,
} from "../../lib/ai/catalogue-recommendations";
import type { AdvisorMessage } from "../../lib/ai/messages";
import { CatalogueImage } from "../components/catalogue-image";

export type CatalogueMatchPart = Extract<AdvisorMessage["parts"][number], { type: "tool-findCatalogueProducts" }>;

function categoryLabel(product: CatalogueProduct) {
  switch (product.category) {
    case "mens-ready-to-wear": return "Men's ready-to-wear";
    case "womens-ready-to-wear": return "Women's ready-to-wear";
    case "womens-bags": return "Women's bags";
    case "fabrics": return "Fabric";
  }
}

function productImage(product: CatalogueProduct) {
  if ("model" in product.images) return { src: product.images.model, alt: `Model image for ${product.name}` };
  if ("product" in product.images) return { src: product.images.product, alt: `Product image for ${product.name}` };
  return { src: product.images.detail, alt: `Fabric detail image for ${product.name}` };
}

function PendingInput({ input }: { input: Partial<CatalogueLookupInput> }) {
  return <p className="mt-2 text-xs text-muted">
    {input.query ? `Searching for: ${input.query}` : "Preparing a search from your stated preferences…"}
  </p>;
}

function MatchCard({ product }: { product: CatalogueProduct }) {
  const image = productImage(product);
  return <li>
    <article className="overflow-hidden border border-border bg-background">
      <Link href={`/products/${encodeURIComponent(product.id)}`} aria-label={`View catalogue details for ${product.name}`} className="group block focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-primary sm:grid sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)]">
        <CatalogueImage src={image.src} alt={image.alt} sizes="(max-width: 640px) 90vw, 12rem" swatch={{ colours: product.colours, name: product.name, label: categoryLabel(product) }} />
        <div className="p-4">
          <p className="eyebrow text-muted">{categoryLabel(product)}</p>
          <h4 className="display mt-2 text-xl group-hover:text-primary">{product.name}</h4>
          <p className="mt-2 text-sm leading-6">{product.description}</p>
          {"material" in product && <p className="mt-2 text-sm leading-6"><span className="font-semibold">Illustrative material concept: </span>{product.material}</p>}
          {product.colours.length > 0 && <p className="mt-2 text-sm"><span className="font-semibold">Colours: </span>{product.colours.join(", ")}</p>}
          {"sizes" in product && <p className="mt-2 text-sm"><span className="font-semibold">Sizes: </span>{product.sizes.join(", ")}</p>}
          {"designInspiration" in product && <p className="mt-2 text-sm leading-6"><span className="font-semibold">Design inspiration: </span>{product.designInspiration}</p>}
          {"whyBuy" in product && <p className="mt-2 text-sm leading-6"><span className="font-semibold">Style notes: </span>{product.whyBuy}</p>}
          <span className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-primary">
            View catalogue details<span className="sr-only"> for {product.name}</span>
          </span>
        </div>
      </Link>
    </article>
  </li>;
}

export default function CatalogueMatchResult({
  part,
  active,
  outcome = "stopped",
  onAdjustSearch,
}: {
  part: CatalogueMatchPart;
  active: boolean;
  outcome?: "stopped" | "interrupted";
  onAdjustSearch?: () => void;
}) {
  const base = "my-3 min-w-0 rounded-card p-3 text-sm [overflow-wrap:anywhere]";
  if (part.state === "input-streaming" || part.state === "input-available") {
    const preparing = part.state === "input-streaming";
    return <section aria-label="Catalogue lookup" data-tool-state={part.state} className={`${base} ${!active ? "border border-border bg-surface" : preparing ? "border border-dashed border-primary bg-background" : "border border-primary bg-accent"}`}>
      <h3 className="font-semibold">Catalogue lookup · {!active ? outcome === "stopped" ? "Stopped" : "Interrupted" : preparing ? "Preparing" : "Searching"}</h3>
      {part.state === "input-available" && <PendingInput input={part.input} />}
      <p role="status" className={`mt-2 text-xs text-muted ${active ? "motion-safe:animate-pulse" : ""}`}>
        {!active ? outcome === "stopped" ? "Lookup stopped. Send a new message to try again." : "Lookup interrupted. Retry the response or send another question." : preparing ? "Preparing a catalogue search…" : "Checking the approved catalogue data…"}
      </p>
    </section>;
  }
  if (part.state === "output-error") {
    return <section role="alert" aria-label="Catalogue lookup error" data-tool-state={part.state} className={`${base} border border-red-300 bg-red-50 text-red-950`}>
      <h3 className="font-semibold">Catalogue lookup · Unavailable</h3>
      <p className="mt-2">Catalogue matches couldn&apos;t be loaded. Please try again.</p>
    </section>;
  }
  if (part.state !== "output-available") return null;

  const products: CatalogueProduct[] = [];
  let hasUnverifiedProduct = false;
  for (const match of part.output.matches) {
    const product = getProduct(match.id);
    if (product?.category === match.category) products.push(product);
    else hasUnverifiedProduct = true;
  }
  if (hasUnverifiedProduct || (part.output.status === "matches") !== (products.length > 0)) {
    return <section role="alert" aria-label="Catalogue results unavailable" data-tool-state={part.state} className={`${base} border border-red-300 bg-red-50 text-red-950`}>
      <h3 className="font-semibold">Catalogue results unavailable</h3>
      <p className="mt-2">These catalogue results could not be verified. No product details are shown.</p>
    </section>;
  }

  return <section aria-label="Catalogue matches" data-tool-state={part.state} className={`${base} border border-primary bg-surface`}>
    <h3 className="font-semibold text-primary">Catalogue matches</h3>
    {part.output.status === "no-match" ? (
      <div className="mt-3 rounded-card bg-background p-3 leading-6">
        <p role="status" className="sr-only">No suitable catalogue product was found.</p>
        <p>No suitable catalogue product was found for this search. Any further suggestions are general fashion inspiration, not catalogue matches.</p>
        {onAdjustSearch && <button type="button" onClick={onAdjustSearch} className="mt-3 min-h-11 rounded-card border border-primary px-4 font-medium">Try another catalogue search</button>}
      </div>
    ) : (
      <>
        <p role="status" className="sr-only">{products.length} catalogue {products.length === 1 ? "match" : "matches"} found. Product details below are from catalogue data.</p>
        <ul className="mt-3 space-y-3">
          {products.map((product) => <MatchCard key={product.id} product={product} />)}
        </ul>
      </>
    )}
    <p className="mt-4 border-t border-border pt-3 text-xs leading-5 text-muted">{CATALOGUE_RECOMMENDATION_DISCLAIMER}</p>
  </section>;
}
