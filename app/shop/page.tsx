import type { Metadata } from "next";
import { CatalogueListing } from "../components/catalogue-listing";
import { CollectionPage } from "../components/collection-page";
import { catalogue, DEMONSTRATION_DISCLAIMER } from "../../lib/catalogue";
import type { CategoryId } from "../../lib/catalogue/types";

export const metadata: Metadata = { title: "Shop" };

const finishedProducts = catalogue.filter((product) => product.category !== "fabrics");

const categoryFilters: { value: CategoryId; label: string }[] = [
  { value: "mens-ready-to-wear", label: "Men's ready-to-wear" },
  { value: "womens-ready-to-wear", label: "Women's ready-to-wear" },
  { value: "womens-bags", label: "Women's bags" },
];

export default function ShopPage() {
  return (
    <CollectionPage
      titleId="shop-title"
      current="/shop"
      eyebrow="Ready-to-wear & bags"
      title="Shop"
      intro="Browse the illustrative ready-to-wear and bag catalogue."
      note={
        <>
          <p className="font-medium text-foreground">
            Finished-fashion prices are illustrative demonstration prices, not confirmed business prices.
          </p>
          <p>{DEMONSTRATION_DISCLAIMER}</p>
        </>
      }
    >
      <CatalogueListing
        products={finishedProducts}
        categoryFilters={categoryFilters}
        searchLabel="Search finished fashion"
      />
    </CollectionPage>
  );
}
