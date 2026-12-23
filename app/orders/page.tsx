import type { Metadata } from "next";
import { PlaceholderPage } from "@/app/components/placeholder-page";

export const metadata: Metadata = { title: "My orders" };

export default function OrdersPage() { return <PlaceholderPage area="Storefront" title="My orders" description="This will show a customer’s order history when ordering is implemented." />; }
