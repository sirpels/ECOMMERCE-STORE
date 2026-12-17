import type { Metadata } from "next";
import { PlaceholderPage } from "@/app/components/placeholder-page";

export const metadata: Metadata = { title: "Order management" };

export default function AdminOrdersPage() { return <PlaceholderPage area="Admin" title="Order management" description="This will help staff review and manage customer orders." />; }
