import { CatalogueListing } from "../components/catalogue-listing";
import { catalogue, DEMONSTRATION_DISCLAIMER } from "../../lib/catalogue";
import type { CategoryId } from "../../lib/catalogue/types";

const finishedProducts = catalogue.filter((product) => product.category !== "fabrics");

const categoryFilters: { value: CategoryId; label: string }[] = [
  { value: "mens-ready-to-wear", label: "Men's ready-to-wear" },
  { value: "womens-ready-to-wear", label: "Women's ready-to-wear" },
  { value: "womens-bags", label: "Women's bags" },
];

export default function ShopPage() {
  return (
    <section className="page-section" aria-labelledby="shop-title">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">Storefront</p>
      <h1 id="shop-title" className="mt-3 text-3xl font-semibold sm:text-4xl">Shop</h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted">
        Browse the illustrative ready-to-wear and bag catalogue.
      </p>
      <aside className="mt-6 rounded-card border border-border bg-surface p-4 text-sm leading-6 text-muted sm:p-5" aria-label="Catalogue and price information">
        <p className="font-semibold text-foreground">
          Finished-fashion prices are illustrative demonstration prices, not confirmed business prices.
        </p>
        <p className="mt-2">{DEMONSTRATION_DISCLAIMER}</p>
      </aside>
      <div className="mt-8">
        <CatalogueListing
          products={finishedProducts}
          categoryFilters={categoryFilters}
          searchLabel="Search finished fashion"
        />
      </div>
    </section>
  );
}
