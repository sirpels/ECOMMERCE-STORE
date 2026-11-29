import type { CatalogueProduct, CategoryId } from "./types";
import { catalogue } from "./data";

export const DEMONSTRATION_DISCLAIMER = `Illustrative demonstration content only. AI-generated images and sample products are not verified stock, availability, material composition, or real business prices.` as const;

type AliasEntry = {
  phrase: string;
  category: CategoryId;
};

const CATEGORY_ALIASES: readonly AliasEntry[] = [
  { phrase: "men", category: "mens-ready-to-wear" },
  { phrase: "mens", category: "mens-ready-to-wear" },
  { phrase: "menswear", category: "mens-ready-to-wear" },
  { phrase: "men fashion", category: "mens-ready-to-wear" },
  { phrase: "male outfits", category: "mens-ready-to-wear" },
  { phrase: "mens outfits", category: "mens-ready-to-wear" },
  { phrase: "mens clothing", category: "mens-ready-to-wear" },
  { phrase: "clothes for men", category: "mens-ready-to-wear" },
  { phrase: "senator wear", category: "mens-ready-to-wear" },
  { phrase: "agbada", category: "mens-ready-to-wear" },
  { phrase: "women", category: "womens-ready-to-wear" },
  { phrase: "womens", category: "womens-ready-to-wear" },
  { phrase: "womenswear", category: "womens-ready-to-wear" },
  { phrase: "female outfits", category: "womens-ready-to-wear" },
  { phrase: "women clothes", category: "womens-ready-to-wear" },
  { phrase: "ladies fashion", category: "womens-ready-to-wear" },
  { phrase: "ladies outfits", category: "womens-ready-to-wear" },
  { phrase: "ladies", category: "womens-ready-to-wear" },
  { phrase: "handbags", category: "womens-bags" },
  { phrase: "handbag", category: "womens-bags" },
  { phrase: "bags", category: "womens-bags" },
  { phrase: "female bags", category: "womens-bags" },
  { phrase: "purses", category: "womens-bags" },
  { phrase: "ladies handbags", category: "womens-bags" },
  { phrase: "fabric", category: "fabrics" },
  { phrase: "fabrics", category: "fabrics" },
  { phrase: "clothing materials", category: "fabrics" },
  { phrase: "textile materials", category: "fabrics" },
] as const;

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function tokenize(text: string): string[] {
  return normalizeText(text).split(" ").filter(Boolean);
}

function buildSearchableText(product: CatalogueProduct): string[] {
  const tokens = new Set<string>();
  const add = (text: string | undefined) => {
    if (!text) return;
    tokenize(text).forEach(token => tokens.add(token));
  };
  add(product.name);
  add(product.description);
  product.aliases.forEach(alias => add(alias));
  product.relatedTerms?.forEach(term => add(term));
  add(product.category);
  if ("material" in product) add(product.material);
  product.colours.forEach(colour => add(colour));
  if ("sizes" in product) product.sizes.forEach(size => add(size));
  if ("designInspiration" in product) add(product.designInspiration);
  if ("whyBuy" in product) add(product.whyBuy);
  return Array.from(tokens);
}

export type SearchResult = {
  products: CatalogueProduct[];
  query: string;
  matched: boolean;
};

export function searchCatalogue(
  query: string,
  options?: { category?: CategoryId },
): SearchResult {
  const normalised = normalizeText(query);
  const tokens = tokenize(normalised);

  if (tokens.length === 0) {
    return { products: [], query: normalised, matched: false };
  }

  let candidates = catalogue;
  if (options?.category) {
    candidates = candidates.filter(product => product.category === options.category);
  }

  const aliasMatch = CATEGORY_ALIASES.find(entry => entry.phrase === normalised);
  if (aliasMatch) {
    const products = candidates.filter(product => product.category === aliasMatch.category);
    return { products, query: normalised, matched: products.length > 0 };
  }

  const products = candidates.filter(product => {
    const searchable = buildSearchableText(product);
    return tokens.every(token => searchable.includes(token));
  });

  return { products, query: normalised, matched: products.length > 0 };
}