import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import HomePage from "../../app/page";
import { getProduct } from "../../lib/catalogue/data";
import { BUSINESS_WHATSAPP_NUMBER } from "../../lib/whatsapp";

// The hero's animated backdrop is decorative WebGL. jsdom has neither WebGL nor matchMedia,
// so only that animation is replaced; the rest of the page renders for real.
vi.mock("../../app/home-hero-shader", () => ({ default: () => null }));

describe("home page", () => {
  it("introduces the house with the hero heading and a route into the lace collection", () => {
    render(HomePage());

    expect(screen.getByRole("heading", { level: 1, name: "From Fabric to Finished Elegance." })).toBeVisible();
    expect(screen.getByRole("link", { name: "Explore Lace" })).toHaveAttribute("href", "/lace");
  });

  it("features the catalogue spotlight and one selected piece from each category", () => {
    render(HomePage());

    const spotlight = getProduct("mrw-01")!;
    expect(screen.getByRole("link", { name: `View the piece: ${spotlight.name}` })).toHaveAttribute("href", "/products/mrw-01");
    // The spotlight price keeps its text; only the ₦ symbol sits in the system-font span.
    const spotlightPrice = screen.getByText("Illustrative price").nextElementSibling!;
    expect(spotlightPrice.textContent).toMatch(/^₦45,000/);
    expect(spotlightPrice.querySelector(".currency-symbol")?.textContent).toBe("₦");

    const selected = screen.getByRole("region", { name: "Selected pieces" });
    expect(within(selected).getAllByRole("article")).toHaveLength(4);
    for (const id of ["wrw-02", "mrw-02", "wb-01", "fab-02"]) {
      const product = getProduct(id)!;
      // Product cards are named by their visible heading, then their visible "View details" cue.
      expect(within(selected).getByRole("link", { name: `${product.name} View details` })).toBeVisible();
    }
  });

  it("opens a WhatsApp tailoring enquiry in a new tab from Have It Made", () => {
    render(HomePage());

    const link = screen.getByRole("link", { name: "Have It Made — open a WhatsApp tailoring enquiry in a new tab" });
    const url = new URL(link.getAttribute("href")!);
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe(`/${BUSINESS_WHATSAPP_NUMBER}`);
    expect(url.searchParams.get("text")).toContain("having an outfit made");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });
});
