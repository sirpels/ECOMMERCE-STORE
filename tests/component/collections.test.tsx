import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import MenPage from "../../app/men/page";
import WomenPage from "../../app/women/page";
import { RelatedProducts } from "../../app/components/product-detail";
import { getProduct, getProductsByCategory } from "../../lib/catalogue/data";

describe("men's collection page", () => {
  it("lists only men's ready-to-wear, with labelled illustrative prices", () => {
    render(MenPage());

    expect(screen.getByRole("heading", { level: 1, name: "Men" })).toBeVisible();
    expect(screen.getAllByRole("article")).toHaveLength(getProductsByCategory("mens-ready-to-wear").length);
    expect(screen.getByRole("link", { name: "View Classic Senator Set details" })).toBeVisible();
    expect(screen.queryByRole("link", { name: "View Elegant Lace Gown details" })).not.toBeInTheDocument();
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
    expect(screen.queryByRole("link", { name: "View Classic Senator Set details" })).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole("combobox", { name: "Filter by category" }), {
      target: { value: "womens-bags" },
    });
    expect(screen.getAllByRole("article")).toHaveLength(10);
    expect(screen.getByRole("link", { name: "View Classic Structured Tote details" })).toBeVisible();
    expect(screen.queryByRole("link", { name: "View Elegant Lace Gown details" })).not.toBeInTheDocument();
  });
});

describe("related products", () => {
  it("shows up to four other pieces from the same category", () => {
    const product = getProduct("mrw-01")!;
    render(<RelatedProducts product={product} />);

    const section = screen.getByRole("region", { name: "More from the collection" });
    const cards = within(section).getAllByRole("article");
    expect(cards).toHaveLength(4);
    expect(within(section).queryByRole("link", { name: "View Classic Senator Set details" })).not.toBeInTheDocument();
    expect(within(section).getAllByText(/Illustrative price:/)).toHaveLength(4);
  });
});
