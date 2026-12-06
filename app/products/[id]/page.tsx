import { notFound } from "next/navigation";
import { ProductDetail } from "../../components/product-detail";
import { getProduct } from "../../../lib/catalogue/data";

export default async function ProductPage({ params }: PageProps<"/products/[id]">) {
  const { id } = await params;
  const product = getProduct(id);

  if (!product) {
    notFound();
  }

  return <ProductDetail product={product} />;
}
