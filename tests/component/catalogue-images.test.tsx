import { readdirSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ShopPage from "../../app/shop/page";
import { CatalogueImage } from "../../app/components/catalogue-image";
import { AVAILABLE_CATALOGUE_IMAGES, isMissingCatalogueImage } from "../../lib/catalogue/available-images";
import { catalogue } from "../../lib/catalogue/data";

const PUBLIC = resolve(__dirname, "../../public");

function filesUnder(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? filesUnder(path) : ["/" + relative(PUBLIC, path).split(sep).join("/")];
  });
}

const cataloguePaths = catalogue.flatMap((product) => Object.values(product.images) as string[]);

/** Decoded image URLs the page asked for (next/image wraps them in /_next/image?url=...). */
function requestedImages() {
  return [...document.querySelectorAll("img")].map((img) => {
    const src = img.getAttribute("src") ?? "";
    const wrapped = new URL(src, "http://localhost").searchParams.get("url");
    return wrapped ?? src;
  });
}

describe("catalogue photographs that exist", () => {
  it("lists exactly the photograph files under public/images/catalogue", () => {
    expect([...AVAILABLE_CATALOGUE_IMAGES].sort()).toEqual(filesUnder(join(PUBLIC, "images", "catalogue")).sort());
  });

  it("lists only photographs the catalogue data actually uses", () => {
    for (const path of AVAILABLE_CATALOGUE_IMAGES) expect(cataloguePaths).toContain(path);
  });

  it("treats every other catalogue photograph as missing, and nothing outside the catalogue", () => {
    for (const path of cataloguePaths) expect(isMissingCatalogueImage(path)).toBe(!AVAILABLE_CATALOGUE_IMAGES.has(path));
    expect(isMissingCatalogueImage("/images/hero/editorial-lace-concept.webp")).toBe(false);
  });
});

describe("missing catalogue photographs", () => {
  it("shows the swatch card at once and never requests a photograph that has not been supplied", () => {
    render(<CatalogueImage src="/images/catalogue/womens-bags/wb-01-product.webp" alt="Product image for Tote"
      swatch={{ colours: ["Black"], name: "Tote", label: "Women's bags" }} />);

    expect(screen.getByRole("img", { name: "Image unavailable: Product image for Tote" })).toBeVisible();
    expect(document.querySelector("img")).toBeNull();
  });

  it("still requests a photograph that exists", () => {
    render(<CatalogueImage src="/images/catalogue/mens-ready-to-wear/mrw-01-model.webp" alt="Model image for Senator" />);

    expect(screen.getByRole("img", { name: "Model image for Senator" })).toBeInTheDocument();
    expect(requestedImages()).toEqual(["/images/catalogue/mens-ready-to-wear/mrw-01-model.webp"]);
  });

  it("requests no missing photograph anywhere on the shop page", () => {
    render(ShopPage());

    const requested = requestedImages();
    expect(requested.filter(isMissingCatalogueImage)).toEqual([]);
    expect(requested).toContain("/images/catalogue/mens-ready-to-wear/mrw-01-model.webp");
    expect(screen.getAllByRole("img", { name: /^Image unavailable:/ })).toHaveLength(29);
  });
});
