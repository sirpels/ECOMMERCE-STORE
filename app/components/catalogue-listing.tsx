"use client";

import { useRef, useState } from "react";
import { searchCatalogue } from "../../lib/catalogue/search";
import type { CatalogueProduct, CategoryId } from "../../lib/catalogue/types";
import { ProductCard } from "./product-card";

const fieldClass =
  "mt-2 block min-h-12 w-full rounded-none border-0 border-b border-foreground/60 bg-transparent px-0 text-base text-foreground transition-colors placeholder:text-muted hover:border-primary focus:border-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

type CategoryFilter = {
  value: CategoryId;
  label: string;
};

type CatalogueListingProps = {
  products: readonly CatalogueProduct[];
  categoryFilters?: readonly CategoryFilter[];
  searchLabel: string;
};

export function CatalogueListing({
  products,
  categoryFilters,
  searchLabel,
}: CatalogueListingProps) {
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const matchingIds = query.trim()
    ? new Set(searchCatalogue(query).products.map((product) => product.id))
    : null;
  const filteredProducts = products.filter((product) => (
    (category === "all" || product.category === category)
    && (!matchingIds || matchingIds.has(product.id))
  ));

  function clearFilters() {
    setCategory("all");
    setQuery("");
    // The Clear button disappears with the empty state, so keep keyboard focus on the search.
    searchRef.current?.focus();
  }

  return (
    <section aria-label="Catalogue products">
      {/* Underlined fields rather than boxed form controls, in keeping with the editorial pages.
          The input text is 16px so phones do not zoom in on focus. */}
      <div className={`grid gap-6 sm:items-end ${categoryFilters?.length ? "sm:grid-cols-[minmax(0,1fr)_minmax(12rem,17rem)] sm:gap-10" : ""}`}>
        <div>
          <label htmlFor="catalogue-search" className="eyebrow block text-muted">
            {searchLabel}
          </label>
          <input
            ref={searchRef}
            id="catalogue-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, style, colour..."
            className={fieldClass}
          />
        </div>
        {categoryFilters?.length ? (
          <div>
            <label htmlFor="catalogue-category" className="eyebrow block text-muted">
              Filter by category
            </label>
            <div className="relative">
              <select
                id="catalogue-category"
                value={category}
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  setCategory(categoryFilters.find((filter) => filter.value === value)?.value ?? "all");
                }}
                className={`${fieldClass} appearance-none pr-8`}
              >
                <option value="all">All categories</option>
                {categoryFilters.map((filter) => (
                  <option key={filter.value} value={filter.value}>{filter.label}</option>
                ))}
              </select>
              <span aria-hidden="true" className="pointer-events-none absolute right-1 bottom-3 text-sm text-muted">
                ↓
              </span>
            </div>
          </div>
        ) : null}
      </div>

      <p className="eyebrow mt-8 text-muted" role="status" aria-live="polite">
        Showing {filteredProducts.length} of {products.length} products
      </p>

      {filteredProducts.length > 0 ? (
        <ul className="mt-6 grid list-none grid-cols-2 gap-x-4 gap-y-12 p-0 sm:gap-x-6 lg:grid-cols-3 lg:gap-y-16 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <li key={product.id}>
              <ProductCard
                product={product}
                sizes="(max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 22vw"
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 border-y border-border py-16 text-center sm:py-20">
          <h2 className="display text-[clamp(2rem,4vw,2.75rem)]">No products found</h2>
          <p className="mx-auto mt-4 max-w-md text-base leading-7 text-muted">
            Try a different search or clear the current filters to see the catalogue.
          </p>
          <button type="button" onClick={clearFilters} className="btn btn-outline mt-8">
            Clear search and filters
          </button>
        </div>
      )}
    </section>
  );
}
