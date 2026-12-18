import type { Metadata } from "next";
import { CatalogueListing } from "../components/catalogue-listing";
import { CollectionPage } from "../components/collection-page";
import { DEMONSTRATION_DISCLAIMER } from "../../lib/catalogue";
import { getProductsByCategory } from "../../lib/catalogue/data";

export const metadata: Metadata = { title: "Men" };

/** The men's page is a filtered view of the shared catalogue: no product data is duplicated. */
const mensProducts = getProductsByCategory("mens-ready-to-wear");

export default function MenPage() {
  return (
    <CollectionPage
      titleId="men-title"
      current="/men"
      eyebrow="Men’s ready-to-wear"
      title="Men"
      intro="Senator, agbada and kaftan styles, with shirts and trousers for everyday wear."
      note={
        <>
          <p className="font-medium text-foreground">
            Prices are illustrative demonstration prices, not confirmed business prices.
          </p>
          <p>{DEMONSTRATION_DISCLAIMER}</p>
        </>
      }
    >
      <CatalogueListing products={mensProducts} searchLabel="Search men’s pieces" />
    </CollectionPage>
  );
}
