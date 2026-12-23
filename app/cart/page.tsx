import type { Metadata } from "next";
import { PlaceholderPage } from "@/app/components/placeholder-page";

export const metadata: Metadata = { title: "Shopping cart" };

export default function CartPage() { return <PlaceholderPage area="Storefront" title="Shopping cart" description="This will show items a customer has selected before ordering." />; }
