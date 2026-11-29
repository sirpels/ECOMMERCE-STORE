import { z } from "zod";

export const CATALOGUE_RECOMMENDATION_DISCLAIMER =
  "Catalogue matches and images are illustrative demo content. Finished-fashion prices (where shown elsewhere) are illustrative only; material composition, stock, and availability are not verified. Confirm fabric prices with the business on WhatsApp.";

export const CATALOGUE_LOOKUP_ERROR_MESSAGE =
  "Catalogue matches could not be loaded. Please try again.";

export const catalogueLookupInputSchema = z.object({
  query: z.string().trim().min(1).max(160)
    .describe("A concise search phrase using only preferences or product terms supplied by the customer."),
  category: z.enum([
    "mens-ready-to-wear",
    "womens-ready-to-wear",
    "womens-bags",
    "fabrics",
  ]).optional().describe("Use only when the customer specified a product category."),
}).strict();

export const catalogueProductSummarySchema = z.object({
  id: z.string().min(1).max(32),
  name: z.string().trim().min(1).max(120),
  category: z.enum([
    "mens-ready-to-wear",
    "womens-ready-to-wear",
    "womens-bags",
    "fabrics",
  ]),
  description: z.string().trim().min(1).max(600),
  colours: z.array(z.string().trim().min(1).max(40)).max(12),
  material: z.string().trim().min(1).max(240).optional(),
  sizes: z.array(z.string().trim().min(1).max(24)).max(12).optional(),
  designInspiration: z.string().trim().min(1).max(240).optional(),
  whyBuy: z.string().trim().min(1).max(300).optional(),
}).strict();

export const catalogueLookupOutputSchema = z.object({
  kind: z.literal("catalogue-search-results"),
  query: z.string().min(1).max(160),
  status: z.enum(["matches", "no-match"]),
  matches: z.array(catalogueProductSummarySchema).max(3),
  source: z.literal("catalogue-data"),
  disclaimer: z.literal(CATALOGUE_RECOMMENDATION_DISCLAIMER),
}).strict().superRefine((result, context) => {
  if ((result.status === "matches") !== (result.matches.length > 0)) {
    context.addIssue({ code: "custom", message: "Match status must agree with the result list." });
  }
});

export type CatalogueLookupInput = z.infer<typeof catalogueLookupInputSchema>;
export type CatalogueProductSummary = z.infer<typeof catalogueProductSummarySchema>;
export type CatalogueLookupOutput = z.infer<typeof catalogueLookupOutputSchema>;
