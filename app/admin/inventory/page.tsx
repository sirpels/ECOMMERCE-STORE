import type { Metadata } from "next";
import { PlaceholderPage } from "@/app/components/placeholder-page";

export const metadata: Metadata = { title: "Inventory" };

export default function InventoryPage() { return <PlaceholderPage area="Admin" title="Inventory" description="This will help staff review stock levels when inventory data is added." />; }
