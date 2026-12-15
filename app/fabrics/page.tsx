import type { Metadata } from "next";
import { CatalogueListing } from "../components/catalogue-listing";
import { CollectionPage } from "../components/collection-page";
import { getProductsByCategory } from "../../lib/catalogue/data";

export const metadata: Metadata = { title: "Fabrics" };

const fabrics = getProductsByCategory("fabrics");

export default function FabricsPage() {
  return (
    <CollectionPage
      titleId="fabrics-title"
      current="/fabrics"
      eyebrow="The cloth"
      title="Fabrics"
      intro="Browse fabric concepts and contact us to confirm current pricing."
      note={
        <p>
          Fabric prices are not listed. Use the WhatsApp action on a fabric detail page to confirm its current price.
          Fabric descriptions and images are illustrative and do not verify composition or availability.
        </p>
      }
    >
      <CatalogueListing products={fabrics} searchLabel="Search fabrics" />
    </CollectionPage>
  );
}
