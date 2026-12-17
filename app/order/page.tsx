import type { Metadata } from "next";
import { PlaceholderPage } from "@/app/components/placeholder-page";

export const metadata: Metadata = { title: "Order" };

export default function OrderPage() { return <PlaceholderPage area="Storefront" title="Order" description="This will guide a customer through placing an order." />; }
