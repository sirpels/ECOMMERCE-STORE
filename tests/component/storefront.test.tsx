import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import FabricsPage from "../../app/fabrics/page";
import ShopPage from "../../app/shop/page";
import ProductPage from "../../app/products/[id]/page";
import { CatalogueImage } from "../../app/components/catalogue-image";
import { ProductDetail } from "../../app/components/product-detail";
import { getProduct } from "../../lib/catalogue/data";

/** A product card link is named by its visible heading, then its visible "View details" cue. */
const cardName = (productName: string) => `${productName} View details`;

const notFoundMock = vi.hoisted(() => vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
}));

vi.mock("next/navigation", () => ({ notFound: notFoundMock }));

afterEach(() => {
  vi.clearAllMocks();
});

describe("storefront listings", () => {
  it("lists all finished fashion categories and labels illustrative prices", () => {
    render(ShopPage());

    expect(screen.getAllByRole("article")).toHaveLength(30);
    expect(screen.getByRole("link", { name: cardName("Classic Senator Set") })).toBeVisible();
    expect(screen.getByRole("link", { name: cardName("Modern Two-Piece Set") })).toBeVisible();
    expect(screen.getByRole("link", { name: cardName("Classic Structured Tote") })).toBeVisible();
    expect(screen.getAllByText(/Illustrative price:/)).toHaveLength(30);
    expect(screen.getByText(/not confirmed business prices/i)).toBeVisible();
  });

  it("filters finished products by category", () => {
    render(ShopPage());
    fireEvent.change(screen.getByRole("combobox", { name: "Filter by category" }), {
      target: { value: "mens-ready-to-wear" },
    });

    expect(screen.getAllByRole("article")).toHaveLength(10);
    // The positive check uses the same name format, so the absence check can't pass just because names changed.
    expect(screen.getByRole("link", { name: cardName("Classic Senator Set") })).toBeVisible();
    expect(screen.queryByRole("link", { name: cardName("Classic Structured Tote") })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Classic Structured Tote" })).not.toBeInTheDocument();
  });

  it("shows a useful empty state and clears search and filters", () => {
    render(ShopPage());
    fireEvent.change(screen.getByRole("searchbox", { name: "Search finished fashion" }), {
      target: { value: "no matching product" },
    });

    expect(screen.getByRole("heading", { name: "No products found" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Clear search and filters" }));
    expect(screen.getAllByRole("article")).toHaveLength(30);
  });

  it("returns keyboard focus to the search after clearing by keyboard", async () => {
    const user = userEvent.setup();
    render(ShopPage());
    const search = screen.getByRole("searchbox", { name: "Search finished fashion" });
    await user.click(search);
    await user.keyboard("no matching product");
    const clear = screen.getByRole("button", { name: "Clear search and filters" });
    for (let step = 0; step < 5 && document.activeElement !== clear; step += 1) await user.tab();
    expect(clear).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.queryByRole("button", { name: "Clear search and filters" })).not.toBeInTheDocument();
    expect(search).toHaveValue("");
    expect(search).toHaveFocus();
    expect(screen.getAllByRole("article")).toHaveLength(30);
  });

  it("lists fabric products only and never displays prices", () => {
    render(FabricsPage());

    expect(screen.getAllByRole("article")).toHaveLength(10);
    expect(screen.getByRole("link", { name: cardName("Ankara Print") })).toBeVisible();
    expect(screen.queryByText(/price:/i)).not.toBeInTheDocument();
    expect(screen.getByText(/confirm its current price/i)).toBeVisible();
  });
});

describe("storefront product details", () => {
  it("shows ready-to-wear details and a product-specific WhatsApp enquiry", () => {
    const product = getProduct("mrw-01");
    expect(product).toBeDefined();
    render(<ProductDetail product={product!} />);

    expect(screen.getByText("Classic Nigerian senator styling.")).toBeVisible();
    expect(screen.getByText("S, M, L, XL")).toBeVisible();
    expect(screen.getByText(/Illustrative price:/)).toBeVisible();
    const link = screen.getByRole("link", { name: /Enquire on WhatsApp about Classic Senator Set/ });
    expect(new URL(link.getAttribute("href")!).searchParams.get("text")).toContain("mrw-01");
    expect(new URL(link.getAttribute("href")!).searchParams.get("text")).toContain("Classic Senator Set");
  });

  it("shows bag details, illustrative price, and an identified enquiry", () => {
    const product = getProduct("wb-01");
    expect(product).toBeDefined();
    render(<ProductDetail product={product!} />);

    expect(screen.getByText("Illustrative leather-look (composition not verified).")).toBeVisible();
    expect(screen.getByText("Black, Brown")).toBeVisible();
    expect(screen.getByText(/Illustrative price:/)).toBeVisible();
    const link = screen.getByRole("link", { name: /Enquire on WhatsApp about Classic Structured Tote/ });
    expect(new URL(link.getAttribute("href")!).searchParams.get("text")).toContain("wb-01");
  });

  it("shows fabric details and a current-price WhatsApp action without a price", () => {
    const product = getProduct("fab-01");
    expect(product).toBeDefined();
    render(<ProductDetail product={product!} />);

    expect(screen.getByRole("heading", { name: product!.name })).toBeVisible();
    expect(screen.getByText(product!.description)).toBeVisible();
    expect(screen.getByText(product!.colours.join(", "))).toBeVisible();
    expect(screen.queryByText(/Illustrative price:/)).not.toBeInTheDocument();
    expect(screen.getByText(/Fabric prices are not listed and must be confirmed through WhatsApp/)).toBeVisible();
    const link = screen.getByRole("link", { name: new RegExp(`Check current price on WhatsApp about ${product!.name}`, "i") });
    const message = new URL(link.getAttribute("href")!).searchParams.get("text");
    expect(message).toContain("fab-01");
    expect(message).toContain(product!.name);
  });

  it.each([
    ["mrw-01", "Enquire on WhatsApp", "Enquire on WhatsApp about Classic Senator Set (opens in a new tab)"],
    ["fab-01", "Check Current Price on WhatsApp", null],
  ])("says the %s WhatsApp link opens in a new tab, starting with its visible text", async (id, visible, expectedName) => {
    const user = userEvent.setup();
    const product = getProduct(id)!;
    render(<ProductDetail product={product} />);
    const name = expectedName ?? `Check current price on WhatsApp about ${product.name} (opens in a new tab)`;
    const link = screen.getByRole("link", { name });
    for (let step = 0; step < 40 && document.activeElement !== link; step += 1) await user.tab();
    expect(link).toHaveFocus();
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveTextContent(visible);
    // WCAG 2.5.3: the accessible name begins with the visible label.
    expect(name.toLowerCase().startsWith(visible.toLowerCase())).toBe(true);
  });

  it("renders Next's not-found path for an unknown product id", async () => {
    await expect(ProductPage({
      params: Promise.resolve({ id: "missing-id" }),
      searchParams: Promise.resolve({}),
    })).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFoundMock).toHaveBeenCalledOnce();
  });
});

describe("catalogue image fallback", () => {
  it("replaces a failed image with an accessible visual fallback", () => {
    // A photograph that exists (so it is requested) but fails to load at run time.
    render(<CatalogueImage src="/images/catalogue/mens-ready-to-wear/mrw-01-model.webp" alt="Model image for Missing Set" />);
    const image = screen.getByRole("img", { name: "Model image for Missing Set" });
    fireEvent.error(image);

    expect(screen.getByRole("img", { name: "Image unavailable: Model image for Missing Set" })).toBeVisible();
    expect(screen.queryByRole("img", { name: "Model image for Missing Set" })).not.toBeInTheDocument();
  });
});
