import { CatalogueListing } from "../components/catalogue-listing";
import { getProductsByCategory } from "../../lib/catalogue/data";

const fabrics = getProductsByCategory("fabrics");

export default function FabricsPage() {
  return (
    <section className="page-section" aria-labelledby="fabrics-title">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">Storefront</p>
      <h1 id="fabrics-title" className="mt-3 text-3xl font-semibold sm:text-4xl">Fabrics</h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted">
        Browse fabric concepts and contact us to confirm current pricing.
      </p>
      <p className="mt-5 rounded-card border border-border bg-surface p-4 text-sm leading-6 text-muted sm:p-5">
        Fabric prices are not listed. Use the WhatsApp action on a fabric detail page to confirm its current price.
        Fabric descriptions and images are illustrative and do not verify composition or availability.
      </p>
      <div className="mt-8">
        <CatalogueListing products={fabrics} searchLabel="Search fabrics" />
      </div>
    </section>
  );
}
