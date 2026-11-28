"use client";

import { useState } from "react";
import { searchCatalogue } from "../../lib/catalogue/search";
import type { CatalogueProduct, CategoryId } from "../../lib/catalogue/types";
import { ProductCard } from "./product-card";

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
  }

  return (
    <section aria-label="Catalogue products">
      <div className="grid gap-4 rounded-card border border-border bg-surface p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(14rem,0.7fr)]">
        <div>
          <label htmlFor="catalogue-search" className="mb-2 block text-sm font-semibold">
            {searchLabel}
          </label>
          <input
            id="catalogue-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, style, colour..."
            className="min-h-11 w-full rounded-card border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted focus-visible:outline-primary"
          />
        </div>
        {categoryFilters?.length ? (
          <div>
            <label htmlFor="catalogue-category" className="mb-2 block text-sm font-semibold">
              Filter by category
            </label>
            <select
              id="catalogue-category"
              value={category}
              onChange={(event) => {
                const value = event.currentTarget.value;
                setCategory(categoryFilters.find((filter) => filter.value === value)?.value ?? "all");
              }}
              className="min-h-11 w-full rounded-card border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-primary"
            >
              <option value="all">All categories</option>
              {categoryFilters.map((filter) => (
                <option key={filter.value} value={filter.value}>{filter.label}</option>
              ))}
            </select>
          </div>
        ) : null}
      </div>

      <p className="mt-5 text-sm text-muted" role="status" aria-live="polite">
        Showing {filteredProducts.length} of {products.length} products
      </p>

      {filteredProducts.length > 0 ? (
        <ul className="mt-3 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4 rounded-card border border-border bg-surface p-6 sm:p-8">
          <h2 className="text-xl font-semibold">No products found</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Try a different search or clear the current filters to see the catalogue.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 inline-flex min-h-11 items-center rounded-card bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Clear search and filters
          </button>
        </div>
      )}
    </section>
  );
}
