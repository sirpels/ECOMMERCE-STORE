import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ShopPage from "../../app/shop/page";
import BagsPage from "../../app/bags/page";

/** Visible text of an element, as a sighted user reads it (sr-only text and hidden parts excluded). */
function visibleText(element: Element) {
  const clone = element.cloneNode(true) as Element;
  clone.querySelectorAll(".sr-only, [aria-hidden='true']").forEach((node) => node.remove());
  return (clone.textContent ?? "").replace(/\s+/g, " ").trim().toLowerCase();
}

describe("Label in Name (WCAG 2.5.3)", () => {
  it("names every product card link by its visible product heading", () => {
    render(ShopPage());
    const cards = screen.getAllByRole("article").map((article) => within(article).getAllByRole("link")[0]);
    expect(cards).toHaveLength(30);

    const ids = new Set<string>();
    for (const link of cards) {
      const heading = within(link).getByRole("heading");
      expect(link).not.toHaveAttribute("aria-label");
      expect(link).toHaveAttribute("aria-labelledby", heading.id);
      expect(link).toHaveAccessibleName(heading.textContent!.trim());
      ids.add(heading.id);
    }
    expect(ids.size).toBe(30); // no duplicate ids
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
});
