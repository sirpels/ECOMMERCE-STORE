import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import MenPage from "../../app/men/page";
import WomenPage from "../../app/women/page";
import { RelatedProducts } from "../../app/components/product-detail";
import { getProduct, getProductsByCategory } from "../../lib/catalogue/data";

/** A product card link is named by its visible heading, then its visible "View details" cue. */
const cardName = (productName: string) => `${productName} View details`;

describe("men's collection page", () => {
  it("lists only men's ready-to-wear, with labelled illustrative prices", () => {
    render(MenPage());

    expect(screen.getByRole("heading", { level: 1, name: "Men" })).toBeVisible();
    expect(screen.getAllByRole("article")).toHaveLength(getProductsByCategory("mens-ready-to-wear").length);
    expect(screen.getByRole("link", { name: cardName("Classic Senator Set") })).toBeVisible();
    expect(screen.queryByRole("link", { name: cardName("Elegant Lace Gown") })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Elegant Lace Gown" })).not.toBeInTheDocument();
    expect(screen.getAllByText(/Illustrative price:/)).toHaveLength(10);
    expect(screen.getByText(/not confirmed business prices/i)).toBeVisible();
  });

  it("searches within the men's pieces and recovers from an empty result", () => {
    render(MenPage());
    fireEvent.change(screen.getByRole("searchbox", { name: "Search men’s pieces" }), {
      target: { value: "handbag" },
    });

    expect(screen.getByRole("heading", { name: "No products found" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Clear search and filters" }));
    expect(screen.getAllByRole("article")).toHaveLength(10);
  });
});

describe("women's collection page", () => {
  it("lists women's ready-to-wear and bags, and filters by category", () => {
    render(WomenPage());

    expect(screen.getByRole("heading", { level: 1, name: "Women" })).toBeVisible();
    expect(screen.getAllByRole("article")).toHaveLength(20);
    // The positive check uses the same name format, so the absence checks can't pass just because names changed.
    expect(screen.getByRole("link", { name: cardName("Elegant Lace Gown") })).toBeVisible();
    expect(screen.queryByRole("link", { name: cardName("Classic Senator Set") })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Classic Senator Set" })).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole("combobox", { name: "Filter by category" }), {
      target: { value: "womens-bags" },
    });
    expect(screen.getAllByRole("article")).toHaveLength(10);
    expect(screen.getByRole("link", { name: cardName("Classic Structured Tote") })).toBeVisible();
    expect(screen.queryByRole("link", { name: cardName("Elegant Lace Gown") })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Elegant Lace Gown" })).not.toBeInTheDocument();
  });
});

describe("related products", () => {
  it("shows up to four other pieces from the same category", () => {
    const product = getProduct("mrw-01")!;
    render(<RelatedProducts product={product} />);

    const section = screen.getByRole("region", { name: "More from the collection" });
    const cards = within(section).getAllByRole("article");
    expect(cards).toHaveLength(4);
    // All four related cards use the card name format, so the absence check below is meaningful.
    const related = getProductsByCategory("mens-ready-to-wear").filter((piece) => piece.id !== product.id).slice(0, 4);
    for (const piece of related) expect(within(section).getByRole("link", { name: cardName(piece.name) })).toBeVisible();
    expect(within(section).queryByRole("link", { name: cardName("Classic Senator Set") })).not.toBeInTheDocument();
    expect(within(section).queryByRole("heading", { name: "Classic Senator Set" })).not.toBeInTheDocument();
    expect(within(section).getAllByText(/Illustrative price:/)).toHaveLength(4);
  });
});
