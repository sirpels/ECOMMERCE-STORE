import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteFooter } from "../../app/components/site-footer";
import { DEMONSTRATION_DISCLAIMER } from "../../lib/catalogue";

describe("site footer", () => {
  it("shows the full brand name and the demonstration disclaimer", () => {
    render(<SiteFooter />);

    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText("Home of Classic Fashion Design")).toBeVisible();
    expect(footer).toHaveTextContent(DEMONSTRATION_DISCLAIMER);
  });

  it.each([
    ["Footer: Collections", [
      ["Shop all", "/shop"],
      ["Women", "/women"],
      ["Men", "/men"],
      ["Fabrics", "/fabrics"],
      ["Lace", "/lace"],
      ["Bags", "/bags"],
      ["Shoes", "/shoes"],
    ]],
    ["Footer: The House", [
      ["Fabric & Style Advisor", "/advisor"],
      ["3D Bag Studio", "/bag-studio"],
      ["Account", "/account"],
      ["Cart", "/cart"],
      ["System health", "/health"],
    ]],
  ])("links every page in the %s navigation", (name, expected) => {
    render(<SiteFooter />);

    const links = within(screen.getByRole("navigation", { name })).getAllByRole("link");
    expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual(expected);
  });
});
