import type { Metadata } from "next";
import { PlaceholderPage } from "@/app/components/placeholder-page";

export const metadata: Metadata = { title: "Product management" };

export default function AdminProductsPage() { return <PlaceholderPage area="Admin" title="Product management" description="This will let staff review and manage the catalogue." />; }
