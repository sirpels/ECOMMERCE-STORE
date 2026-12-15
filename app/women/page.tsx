import type { Metadata } from "next";
import { CatalogueListing } from "../components/catalogue-listing";
import { CollectionPage } from "../components/collection-page";
import { catalogue, DEMONSTRATION_DISCLAIMER } from "../../lib/catalogue";
import type { CategoryId } from "../../lib/catalogue/types";

export const metadata: Metadata = { title: "Women" };

/** The women's page is a filtered view of the shared catalogue: ready-to-wear and bags.
    No product data is duplicated. */
const womensProducts = catalogue.filter(
  (product) => product.category === "womens-ready-to-wear" || product.category === "womens-bags",
);

const categoryFilters: { value: CategoryId; label: string }[] = [
  { value: "womens-ready-to-wear", label: "Women's ready-to-wear" },
  { value: "womens-bags", label: "Women's bags" },
];

export default function WomenPage() {
  return (
    <CollectionPage
      titleId="women-title"
      current="/women"
      eyebrow="Women’s ready-to-wear & bags"
      title="Women"
      intro="Gowns, dresses, boubou and wrapper sets for occasions and everyday — and the bags to carry with them."
      note={
        <>
          <p className="font-medium text-foreground">
            Prices are illustrative demonstration prices, not confirmed business prices.
          </p>
          <p>{DEMONSTRATION_DISCLAIMER}</p>
        </>
      }
    >
      <CatalogueListing
        products={womensProducts}
        categoryFilters={categoryFilters}
        searchLabel="Search women’s pieces"
      />
    </CollectionPage>
  );
}
