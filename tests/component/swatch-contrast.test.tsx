import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CatalogueImage, swatchTextBacking, TWILL } from "../../app/components/catalogue-image";
import { hexFor, SAND } from "../../app/components/catalogue-colours";

// Independent WCAG contrast maths, so the test does not trust the component's own helper.
const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const luminance = (rgb: number[]) => {
  const [r, g, b] = rgb.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: number[], b: number[]) => {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const WHITE = channels("#ffffff");
const PLUM = channels("#21132d");
const COLOURS = ["beige", "black", "blue", "brown", "cream", "emerald", "gold", "green", "grey", "ivory", "navy", "olive",
  "orange", "pastel", "pink", "purple", "red", "rose", "silver", "tan", "white", "wine", "yellow"];

function showSwatch(colours: string[]) {
  // A catalogue photograph that has not been supplied: the swatch card is shown without a request.
  render(
    <CatalogueImage src="/images/catalogue/missing.webp" alt="Model image for Test Dress"
      swatch={{ colours, name: "Test Dress", label: "Women's ready-to-wear" }} />,
  );
  return screen.getByRole("img", { name: "Image unavailable: Model image for Test Dress" });
}

/** The nearest element inside the card that paints an inline background colour behind this text. */
const backingOf = (element: HTMLElement, card: HTMLElement) => {
  for (let e: HTMLElement | null = element; e && e !== card; e = e.parentElement) if (e.style.backgroundColor) return e;
  return null;
};

const textElements = () => [
  screen.getByText("Women's ready-to-wear"),
  screen.getByText("Test Dress"),
  ...[...document.querySelectorAll("li span:last-child")] as HTMLElement[],
  screen.getByText("Photograph in preparation"),
];

describe("swatch card text contrast (WCAG 1.4.3)", () => {
  it.each([...COLOURS.map((name) => [name, hexFor(name)]), ["sand", SAND]])(
    "keeps small %s swatch text at 4.5:1 or more, including over the darkest twill hairline",
    (name, hex) => {
      if (name !== "sand") expect(hex).not.toBe(SAND); // the colour name is known to the catalogue
      const base = channels(hex);
      const onDark = contrast(WHITE, base) > contrast(PLUM, base);
      const text = onDark ? WHITE : PLUM;
      // The hairline that moves the background toward the text colour is the one that costs contrast.
      const alpha = onDark ? TWILL.onDark.light : TWILL.onLight.shade;
      const hairline = base.map((v) => Math.round(alpha * (onDark ? 255 : 0) + (1 - alpha) * v));

      expect(contrast(text, base)).toBeGreaterThanOrEqual(4.5);
      if (swatchTextBacking(hex) === undefined) expect(contrast(text, hairline)).toBeGreaterThanOrEqual(4.5);
      else expect(swatchTextBacking(hex)).toBe(hex); // the backing is the card's own colour, unchanged
    },
  );

  it.each([["orange", "rgb(200, 105, 46)"], ["grey", "rgb(138, 135, 131)"]])(
    "puts the plain %s card colour behind every line of text, at full opacity",
    (colour, rgb) => {
      const card = showSwatch([colour, "Multi"]);
      expect(card).toHaveClass("text-foreground");
      const texts = textElements();
      expect(texts).toHaveLength(5); // label, name, two colour names, status line
      // The product name (large text on wide cards) is backed through a container query, checked by class.
      const name = screen.getByText("Test Dress");
      expect(name).toHaveClass("@max-[14rem]:bg-(--swatch-backing)");
      expect(name.style.getPropertyValue("--swatch-backing")).toBe(hexFor(colour));
      for (const element of texts) {
        if (element !== name) expect(backingOf(element, card)?.style.backgroundColor).toBe(rgb);
        for (let e: HTMLElement | null = element; e && e !== card; e = e.parentElement) {
          expect(e.className).not.toMatch(/(^|\s)opacity-/);
        }
      }
    },
  );

  it("leaves the full twill behind text on cards that keep enough contrast", () => {
    const card = showSwatch(["black"]);
    const texts = textElements();
    expect(texts).toHaveLength(4);
    for (const element of texts) expect(backingOf(element, card)).toBeNull();
    expect(screen.getByText("Test Dress").style.getPropertyValue("--swatch-backing")).toBe("");
  });
});
