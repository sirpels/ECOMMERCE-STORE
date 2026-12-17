import type { Metadata } from "next";
import { PlaceholderPage } from "@/app/components/placeholder-page";

export const metadata: Metadata = { title: "Admin dashboard" };

export default function AdminPage() { return <PlaceholderPage area="Admin" title="Admin dashboard" description="This will provide an overview of store management tools." />; }
