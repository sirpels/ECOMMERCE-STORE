import type { Metadata } from "next";
import { PlaceholderPage } from "@/app/components/placeholder-page";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() { return <PlaceholderPage area="Storefront" title="Account" description="This will let customers manage their account details when authentication is added." />; }
