import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ProductPage, { generateMetadata } from "../../app/products/[id]/page";
import { getProduct } from "../../lib/catalogue/data";

// The unknown-id not-found path is covered in storefront.test.tsx
// ("renders Next's not-found path for an unknown product id").

function pageProps(id: string) {
  return { params: Promise.resolve({ id }), searchParams: Promise.resolve({}) };
}

describe("product page", () => {
  it("uses the product's name and description for the page metadata", async () => {
    const product = getProduct("mrw-01")!;

    await expect(generateMetadata(pageProps("mrw-01"))).resolves.toEqual({
      title: product.name,
      description: product.description,
    });
  });

  it("adds no product metadata for an unknown product id", async () => {
    await expect(generateMetadata(pageProps("missing-id"))).resolves.toEqual({});
  });

  it("renders the product and related pieces for a valid id", async () => {
    const product = getProduct("mrw-01")!;
    render(await ProductPage(pageProps("mrw-01")));

    expect(screen.getByRole("heading", { level: 1, name: product.name })).toBeVisible();
    expect(screen.getByRole("region", { name: "More from the collection" })).toBeVisible();
  });
});
