import type { Metadata } from "next";
import { PlaceholderPage } from "@/app/components/placeholder-page";

export const metadata: Metadata = { title: "Add product" };

export default function NewProductPage() { return <PlaceholderPage area="Admin" title="Add product" description="This will provide the form for adding a catalogue product." />; }
