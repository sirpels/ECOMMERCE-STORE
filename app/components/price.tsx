type PriceProps = {
  amount: number;
  currency: string;
};

function priceFormat(currency: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  });
}

/**
 * A whole-unit price for Nigerian English as one plain string, such as "₦45,000".
 *
 * The large Cormorant Garamond price on the product page uses this: one unbroken text node keeps
 * Cormorant's own ₦ and the exact glyph positions of the original rendering. That ₦ loads
 * Cormorant's Latin Extended file (about 33 KiB) on product pages.
 */
export function formatPrice(amount: number, currency: string) {
  return priceFormat(currency).format(amount);
}

function joinParts(parts: Intl.NumberFormatPart[]) {
  return parts.map((part) => part.value).join("");
}

/**
 * The same price with the currency symbol in its own span, for prices set in Inter.
 *
 * `.currency-symbol` (globals.css) draws the symbol with a system font. ₦ (U+20A6) is outside the
 * self-hosted Latin font subsets, so drawing that one glyph in Inter downloads Inter's Latin
 * Extended file. The digits keep the surrounding font, and the text is the same as formatPrice().
 */
export function Price({ amount, currency }: PriceProps) {
  const parts = priceFormat(currency).formatToParts(amount);
  const symbolIndex = parts.findIndex((part) => part.type === "currency");

  if (symbolIndex === -1) return joinParts(parts);

  return (
    <>
      {joinParts(parts.slice(0, symbolIndex))}
      <span className="currency-symbol">{parts[symbolIndex].value}</span>
      {joinParts(parts.slice(symbolIndex + 1))}
    </>
  );
}
