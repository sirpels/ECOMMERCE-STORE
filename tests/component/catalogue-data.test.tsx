import { describe, expect, it } from "vitest";
import { catalogue, getProduct, getProductsByCategory } from "../../lib/catalogue/data";
import type { CatalogueProduct } from "../../lib/catalogue/types";

const IMAGE_ROLE_REGEX = /^\/images\/catalogue\/(mens-ready-to-wear|womens-ready-to-wear|womens-bags|fabrics)\/(mrw|wrw|wb|fab)-\d{2}-(model|fabric|product|detail)\.(webp|jpg)$/;

describe("catalogue data", () => {
  it("contains exactly 40 records", () => {
    expect(catalogue).toHaveLength(40);
  });

  it("has exactly 10 products per category", () => {
    expect(getProductsByCategory("mens-ready-to-wear")).toHaveLength(10);
    expect(getProductsByCategory("womens-ready-to-wear")).toHaveLength(10);
    expect(getProductsByCategory("womens-bags")).toHaveLength(10);
    expect(getProductsByCategory("fabrics")).toHaveLength(10);
  });

  it("every record is marked demonstration", () => {
    for (const product of catalogue) {
      expect(product.demonstration).toBe(true);
    }
  });

  it("has unique prefixed IDs", () => {
    const ids = catalogue.map(p => p.id);
    expect(new Set(ids).size).toBe(40);
    for (const id of ids) {
      expect(id).toMatch(/^(mrw|wrw|wb|fab)-\d{2}$/);
    }
  });

  it("ready-to-wear products have required fields", () => {
    const rtw = catalogue.filter(p =>
      p.category === "mens-ready-to-wear" || p.category === "womens-ready-to-wear"
    );
    for (const product of rtw) {
      const rtwProduct = product as Extract<CatalogueProduct, { category: "mens-ready-to-wear" } | { category: "womens-ready-to-wear" }>;
      expect(rtwProduct.images.model).toBeDefined();
      expect(rtwProduct.images.fabric).toBeDefined();
      expect(rtwProduct.material).toBeDefined();
      expect(rtwProduct.designInspiration).toBeDefined();
      expect(rtwProduct.whyBuy).toBeDefined();
      expect(rtwProduct.price).toBeDefined();
      expect(rtwProduct.price.illustrative).toBe(true);
      expect(rtwProduct.price.currency).toBe("NGN");
      expect(rtwProduct.sizes.length).toBeGreaterThan(0);
      expect(rtwProduct.colours.length).toBeGreaterThan(0);
    }
  });

  it("bag products have required fields and no sizes", () => {
    const bags = getProductsByCategory("womens-bags");
    for (const product of bags) {
      const bag = product as Extract<CatalogueProduct, { category: "womens-bags" }>;
      expect(bag.images.product).toBeDefined();
      expect(bag.material).toBeDefined();
      expect(bag.price).toBeDefined();
      expect(bag.price.illustrative).toBe(true);
      expect("sizes" in bag).toBe(false);
      expect(bag.colours.length).toBeGreaterThan(0);
    }
  });

  it("fabric products have no price field", () => {
    const fabrics = getProductsByCategory("fabrics");
    for (const product of fabrics) {
      const fabric = product as Extract<CatalogueProduct, { category: "fabrics" }>;
      expect(fabric.images.detail).toBeDefined();
      expect("price" in fabric).toBe(false);
      expect(fabric.colours.length).toBeGreaterThan(0);
    }
  });

  it("all image paths match the naming convention", () => {
    for (const product of catalogue) {
      if ("model" in product.images) {
        expect(product.images.model).toMatch(IMAGE_ROLE_REGEX);
        expect(product.images.fabric).toMatch(IMAGE_ROLE_REGEX);
      } else if ("product" in product.images) {
        expect(product.images.product).toMatch(IMAGE_ROLE_REGEX);
      } else if ("detail" in product.images) {
        expect(product.images.detail).toMatch(IMAGE_ROLE_REGEX);
      }
    }
  });

  it("getProduct returns the correct record", () => {
    const product = getProduct("mrw-01");
    expect(product).toBeDefined();
    expect(product?.id).toBe("mrw-01");
    expect(product?.name).toBe("Classic Senator Set");
    expect(getProduct("nonexistent")).toBeUndefined();
  });

  it("getProductsByCategory returns only matching category", () => {
    const mens = getProductsByCategory("mens-ready-to-wear");
    for (const product of mens) {
      expect(product.category).toBe("mens-ready-to-wear");
    }
  });
});