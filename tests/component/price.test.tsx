import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { formatPrice, Price } from "../../app/components/price";
import { ProductCard } from "../../app/components/product-card";
import { ProductDetail } from "../../app/components/product-detail";
import { getProduct } from "../../lib/catalogue/data";

function renderPrice(amount: number) {
  render(<p data-testid="price"><Price amount={amount} currency="NGN" /></p>);
  return screen.getByTestId("price");
}

function intlPrice(amount: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount);
}

describe("Price", () => {
  it("renders the same text as the Intl formatter, with only the ₦ symbol in its own span", () => {
    const price = renderPrice(45000);

    expect(price.textContent).toBe("₦45,000");
    expect(price.textContent).toBe(intlPrice(45000));
    const symbols = price.querySelectorAll(".currency-symbol");
    expect(symbols).toHaveLength(1);
    expect(symbols[0].textContent).toBe("₦");
  });

  it("keeps digits, group separators and whole-unit rounding outside the symbol span", () => {
    const price = renderPrice(1250000.6);

    expect(price.textContent).toBe("₦1,250,001");
    expect(price.querySelector(".currency-symbol")?.textContent).toBe("₦");
    expect(price.lastChild?.textContent).toBe("1,250,001");
  });

  it("keeps text that comes before the symbol, such as a minus sign", () => {
    const price = renderPrice(-500);

    expect(price.textContent).toBe(intlPrice(-500));
    expect(price.firstChild?.textContent).toBe("-");
    expect(price.querySelector(".currency-symbol")?.textContent).toBe("₦");
  });

  it("is used for the price on product cards", () => {
    render(<ProductCard product={getProduct("mrw-01")!} />);

    const symbol = screen.getByText("₦");
    expect(symbol).toHaveClass("currency-symbol");
    expect(symbol.parentElement).toHaveClass("font-medium");
    expect(symbol.parentElement?.textContent).toBe("₦45,000");
    expect(symbol.closest("p")).toHaveTextContent("Illustrative price: ₦45,000");
  });

  it("is not used for the large product-page price, which stays one unbroken Cormorant text string", () => {
    const { container } = render(<ProductDetail product={getProduct("mrw-01")!} />);

    // One text node, exactly as before the change, so Cormorant draws the ₦ and the digits as a
    // single run (a span here shifted the "5" by one pixel on 1x screens).
    const price = screen.getByText("₦45,000");
    expect(price).toHaveClass("display");
    expect(price.childNodes).toHaveLength(1);
    expect(price.firstChild?.nodeType).toBe(Node.TEXT_NODE);
    expect(price.textContent).toBe(formatPrice(45000, "NGN"));
    expect(container.querySelector(".currency-symbol")).toBeNull();
  });
});

describe("formatPrice", () => {
  it("returns the same plain string as the Intl formatter and the text of <Price>", () => {
    expect(formatPrice(45000, "NGN")).toBe("₦45,000");
    expect(formatPrice(1250000.6, "NGN")).toBe(intlPrice(1250000.6));
    expect(formatPrice(-500, "NGN")).toBe(intlPrice(-500));
    expect(renderPrice(85000).textContent).toBe(formatPrice(85000, "NGN"));
  });
});

describe("currency-symbol CSS", () => {
  // jsdom does not load globals.css, so the rules are checked as text.
  const css = readFileSync(resolve(process.cwd(), "app/globals.css"), "utf8");
  const rules = Object.fromEntries(
    [...css.matchAll(/^\s*([^{}\n]*\.currency-symbol)\s*\{([^}]*)\}/gm)].map(([, selector, body]) => [selector.trim(), body]),
  );

  it("has exactly one rule, with no display-font override", () => {
    expect(Object.keys(rules)).toEqual([".currency-symbol"]);
  });

  it("draws ₦ with system fonts, never Inter, so Inter's Latin Extended file is not downloaded", () => {
    const body = rules[".currency-symbol"];
    expect(body).toMatch(/font-family:\s*ui-sans-serif, system-ui, sans-serif;/);
    expect(body).not.toMatch(/var\(--font-|inter|cormorant|inherit/i);
  });
});
