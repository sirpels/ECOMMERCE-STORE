import "server-only";
import { searchCatalogue } from "../catalogue/search";
import type { CatalogueProduct } from "../catalogue/types";
import {
  CATALOGUE_RECOMMENDATION_DISCLAIMER,
  catalogueLookupInputSchema,
  catalogueLookupOutputSchema,
  type CatalogueLookupInput,
  type CatalogueProductSummary,
} from "./catalogue-recommendations";

function toSummary(product: CatalogueProduct): CatalogueProductSummary {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    description: product.description,
    colours: [...product.colours],
    ...("material" in product ? { material: product.material } : {}),
    ...("sizes" in product ? { sizes: [...product.sizes] } : {}),
    ...("designInspiration" in product ? { designInspiration: product.designInspiration } : {}),
    ...("whyBuy" in product ? { whyBuy: product.whyBuy } : {}),
  };
}

export function findCatalogueMatches(input: CatalogueLookupInput) {
  const validatedInput = catalogueLookupInputSchema.parse(input);
  const result = searchCatalogue(validatedInput.query, { category: validatedInput.category });
  const matches = result.products.slice(0, 3).map(toSummary);

  return catalogueLookupOutputSchema.parse({
    kind: "catalogue-search-results",
    query: validatedInput.query,
    status: matches.length ? "matches" : "no-match",
    matches,
    source: "catalogue-data",
    disclaimer: CATALOGUE_RECOMMENDATION_DISCLAIMER,
  });
}
