import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail, RelatedProducts } from "../../components/product-detail";
import { getProduct } from "../../../lib/catalogue/data";

export async function generateMetadata({ params }: PageProps<"/products/[id]">): Promise<Metadata> {
  const { id } = await params;
  const product = getProduct(id);
  return product ? { title: product.name, description: product.description } : {};
}

export default async function ProductPage({ params }: PageProps<"/products/[id]">) {
  const { id } = await params;
  const product = getProduct(id);

  if (!product) {
    notFound();
  }

  return (
    <div className="full-bleed">
      <ProductDetail product={product} />
      <RelatedProducts product={product} />
    </div>
  );
}
