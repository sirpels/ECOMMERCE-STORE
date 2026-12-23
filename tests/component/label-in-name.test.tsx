import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ShopPage from "../../app/shop/page";
import BagsPage from "../../app/bags/page";
import CatalogueMatchResult, { type CatalogueMatchPart } from "../../app/advisor/catalogue-match-result";
import { CATALOGUE_RECOMMENDATION_DISCLAIMER } from "../../lib/ai/catalogue-recommendations";
import { getProduct } from "../../lib/catalogue/data";

/** Visible text of an element, as a sighted user reads it (sr-only text and hidden parts excluded). */
function visibleText(element: Element) {
  const clone = element.cloneNode(true) as Element;
  clone.querySelectorAll(".sr-only, [aria-hidden='true']").forEach((node) => node.remove());
  return (clone.textContent ?? "").replace(/\s+/g, " ").trim().toLowerCase();
}

describe("Label in Name (WCAG 2.5.3)", () => {
  it("names every product card link by its visible heading, then its visible 'View details' cue", () => {
    render(ShopPage());
    const cards = screen.getAllByRole("article").map((article) => within(article).getAllByRole("link")[0]);
    expect(cards).toHaveLength(30);

    const ids = new Set<string>();
    const names = new Set<string>();
    for (const link of cards) {
      const heading = within(link).getByRole("heading");
      const cue = within(link).getByText("View details");
      const headingText = heading.textContent!.trim();

      // aria-labelledby references the heading, then the cue, in reading order.
      expect(link).not.toHaveAttribute("aria-label");
      expect(heading.id).not.toBe("");
      expect(cue.id).not.toBe("");
      expect(link).toHaveAttribute("aria-labelledby", `${heading.id} ${cue.id}`);
      expect(document.getElementById(heading.id)).toBe(heading);
      expect(document.getElementById(cue.id)).toBe(cue);

      // The name starts with the visible heading and includes the visible cue.
      expect(link).toHaveAccessibleName(`${headingText} View details`);
      const name = `${visibleText(heading)} ${visibleText(cue)}`;
      expect(name.startsWith(visibleText(heading))).toBe(true);
      expect(name).toContain("view details");

      // No hidden text duplicates the product name: the cue's whole text is its visible text.
      expect(cue.querySelector(".sr-only")).toBeNull();
      const cueWithoutArrow = cue.cloneNode(true) as Element;
      cueWithoutArrow.querySelectorAll("[aria-hidden='true']").forEach((node) => node.remove());
      expect((cueWithoutArrow.textContent ?? "").trim()).toBe("View details");
      expect(link.querySelectorAll(".sr-only")).toHaveLength(0);

      ids.add(heading.id).add(cue.id);
      names.add(`${headingText} View details`);
    }
    expect(ids.size).toBe(60); // heading and cue ids are unique across all cards
    expect(names.size).toBe(30); // each card has a unique accessible name
  });

  it("gives the Studio Tote card a name that contains its visible label", () => {
    render(BagsPage());
    const link = screen.getByRole("link", { name: "Studio Tote Concept: Explore in 3D" });
    expect(link).toHaveAttribute("href", "/bag-studio");

    const name = "studio tote concept: explore in 3d";
    const heading = within(link).getByRole("heading", { name: "Studio Tote Concept" });
    expect(name.startsWith(visibleText(heading))).toBe(true);
    expect(name).toContain(visibleText(within(link).getByText("Explore in 3D")));
  });

  it("names every Advisor match-card link by its visible action and product heading", () => {
    const products = ["mrw-01", "wrw-01", "wb-01"].map((id) => {
      const product = getProduct(id);
      if (!product) throw new Error(`Expected catalogue product ${id}.`);
      return product;
    });
    const part = {
      type: "tool-findCatalogueProducts",
      toolCallId: "label-in-name-call",
      state: "output-available",
      input: { query: "occasion outfit" },
      output: {
        kind: "catalogue-search-results",
        query: "occasion outfit",
        status: "matches",
        matches: products.map(({ id, name, category, description, colours }) => ({ id, name, category, description, colours: [...colours] })),
        source: "catalogue-data",
        disclaimer: CATALOGUE_RECOMMENDATION_DISCLAIMER,
      },
    } as CatalogueMatchPart;
    render(<CatalogueMatchResult part={part} active={false} />);

    const region = screen.getByRole("region", { name: "Catalogue matches" });
    const links = within(region).getAllByRole("link");
    expect(links).toHaveLength(3);

    const names = new Set<string>();
    for (const [index, link] of links.entries()) {
      const name = (link.getAttribute("aria-label") ?? "").toLowerCase();
      const action = visibleText(within(link).getByText("View catalogue details"));
      const heading = visibleText(within(link).getByRole("heading"));
      expect(action).toBe("view catalogue details");
      expect(heading).toBe(products[index].name.toLowerCase());
      expect(link).toHaveAccessibleName(`View catalogue details for ${products[index].name}`);
      expect(name.startsWith(action)).toBe(true);
      expect(name).toContain(heading);
      expect(link).toHaveAttribute("href", `/products/${products[index].id}`);
      names.add(name);
    }
    expect(names.size).toBe(3); // each link has a unique name
  });
});
