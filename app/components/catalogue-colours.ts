/** Display hues for the colour names used in the catalogue. Shared by the swatch
    fallback (client) and the product detail colour dots (server), so this module
    has no "use client" directive. Unknown names fall back to sand. */
const colourHex: Record<string, string> = {
  beige: "#d8c8ae", black: "#1f1d1b", blue: "#2f4f7f", brown: "#6b4a33", cream: "#efe6d2",
  emerald: "#1f5e4a", gold: "#b8934a", green: "#3e6b48", grey: "#8a8783", ivory: "#f3ede0",
  navy: "#1f2a44", olive: "#5f6136", orange: "#c8692e", pastel: "#d8cfe6", pink: "#d9a3a8",
  purple: "#5b3a6b", red: "#9b2c2c", rose: "#c98a8e", silver: "#b9b9b4", tan: "#b08a62",
  white: "#f4f1ea", wine: "#5e1f2a", yellow: "#d9b44a",
};

export const SAND = "#e8ddd0";

/** A three-colour wheel for products listed as "Multi". */
export const MULTI_GRADIENT = "conic-gradient(#c8692e 0 33%, #2f4f7f 0 66%, #b8934a 0)";

export function isMulti(colour: string) {
  return colour.trim().toLowerCase() === "multi";
}

export function hexFor(colour: string) {
  return colourHex[colour.trim().toLowerCase()] ?? SAND;
}

/** Inline style for a small colour chip. */
export function chipStyle(colour: string) {
  return isMulti(colour) ? { background: MULTI_GRADIENT } : { backgroundColor: hexFor(colour) };
}
