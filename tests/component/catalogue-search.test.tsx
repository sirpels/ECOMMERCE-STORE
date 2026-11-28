import { describe, expect, it } from "vitest";
import { searchCatalogue } from "../../lib/catalogue/search";
import type { CategoryId } from "../../lib/catalogue/types";

const CATEGORY_LABELS: Record<string, CategoryId> = {
  "mens-ready-to-wear": "mens-ready-to-wear",
  "womens-ready-to-wear": "womens-ready-to-wear",
  "womens-bags": "womens-bags",
  fabrics: "fabrics",
};

describe("catalogue search", () => {
  it("empty query returns no results", () => {
    const result = searchCatalogue("");
    expect(result.matched).toBe(false);
    expect(result.products).toHaveLength(0);
    expect(result.query).toBe("");

    const result2 = searchCatalogue("   ");
    expect(result2.matched).toBe(false);
    expect(result2.products).toHaveLength(0);
  });

  it("men returns only men's ready-to-wear products", () => {
    const result = searchCatalogue("men");
    expect(result.matched).toBe(true);
    for (const product of result.products) {
      expect(product.category).toBe("mens-ready-to-wear");
    }
    expect(result.products.length).toBe(10);
  });

  it("men never matches women's products", () => {
    const result = searchCatalogue("men");
    for (const product of result.products) {
      expect(product.category).not.toBe("womens-ready-to-wear");
      expect(product.category).not.toBe("womens-bags");
    }
  });

  it("women returns only women's ready-to-wear products", () => {
    const result = searchCatalogue("women");
    expect(result.matched).toBe(true);
    for (const product of result.products) {
      expect(product.category).toBe("womens-ready-to-wear");
    }
    expect(result.products.length).toBe(10);
  });

  it("women never matches men's products", () => {
    const result = searchCatalogue("women");
    for (const product of result.products) {
      expect(product.category).not.toBe("mens-ready-to-wear");
    }
  });

  it("handbags returns bags category", () => {
    const result = searchCatalogue("handbags");
    expect(result.matched).toBe(true);
    for (const product of result.products) {
      expect(product.category).toBe("womens-bags");
    }
    expect(result.products.length).toBe(10);
  });

  it("fabric returns fabrics category", () => {
    const result = searchCatalogue("fabric");
    expect(result.matched).toBe(true);
    for (const product of result.products) {
      expect(product.category).toBe("fabrics");
    }
    expect(result.products.length).toBe(10);
  });

  it("men fashion returns men's ready-to-wear", () => {
    const result = searchCatalogue("men fashion");
    expect(result.matched).toBe(true);
    for (const product of result.products) {
      expect(product.category).toBe("mens-ready-to-wear");
    }
  });

  it("ladies outfits returns women's ready-to-wear", () => {
    const result = searchCatalogue("ladies outfits");
    expect(result.matched).toBe(true);
    for (const product of result.products) {
      expect(product.category).toBe("womens-ready-to-wear");
    }
  });

  it("clothes for men returns men's ready-to-wear", () => {
    const result = searchCatalogue("clothes for men");
    expect(result.matched).toBe(true);
    for (const product of result.products) {
      expect(product.category).toBe("mens-ready-to-wear");
    }
  });

  it("senator wear returns men's ready-to-wear", () => {
    const result = searchCatalogue("senator wear");
    expect(result.matched).toBe(true);
    for (const product of result.products) {
      expect(product.category).toBe("mens-ready-to-wear");
    }
  });

  it("ladies returns women's ready-to-wear", () => {
    const result = searchCatalogue("ladies");
    expect(result.matched).toBe(true);
    for (const product of result.products) {
      expect(product.category).toBe("womens-ready-to-wear");
    }
  });

  it("apostrophe variants resolve correctly", () => {
    const result = searchCatalogue("men's");
    expect(result.matched).toBe(true);
    for (const product of result.products) {
      expect(product.category).toBe("mens-ready-to-wear");
    }

    const result2 = searchCatalogue("ladies'");
    expect(result2.matched).toBe(true);
    for (const product of result2.products) {
      expect(product.category).toBe("womens-ready-to-wear");
    }
  });

  it("plural variants resolve correctly", () => {
    const result = searchCatalogue("fabrics");
    expect(result.matched).toBe(true);
    for (const product of result.products) {
      expect(product.category).toBe("fabrics");
    }

    const result2 = searchCatalogue("handbags");
    expect(result2.matched).toBe(true);
    for (const product of result2.products) {
      expect(product.category).toBe("womens-bags");
    }
  });

  it("category filter narrows results", () => {
    const result = searchCatalogue("ankara", { category: "womens-ready-to-wear" });
    for (const product of result.products) {
      expect(product.category).toBe("womens-ready-to-wear");
    }
  });

  it("no match returns empty results", () => {
    const result = searchCatalogue("something that does not exist at all");
    expect(result.matched).toBe(false);
    expect(result.products).toHaveLength(0);
  });

  it("results are in stable catalogue order", () => {
    const result = searchCatalogue("men");
    const ids = result.products.map(p => p.id);
    expect(ids).toEqual(["mrw-01", "mrw-02", "mrw-03", "mrw-04", "mrw-05", "mrw-06", "mrw-07", "mrw-08", "mrw-09", "mrw-10"]);
  });

  it("all four categories are searchable by alias", () => {
    for (const [alias, category] of Object.entries(CATEGORY_LABELS)) {
      const result = searchCatalogue(alias);
      expect(result.matched).toBe(true);
      expect(result.products.length).toBeGreaterThan(0);
      for (const product of result.products) {
        expect(product.category).toBe(category);
      }
    }
  });
});