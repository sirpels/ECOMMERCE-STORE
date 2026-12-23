import type { Metadata } from "next";
import { PlaceholderPage } from "@/app/components/placeholder-page";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() { return <PlaceholderPage area="Storefront" title="Log in" description="This will provide customer sign-in when authentication is added in a future phase." />; }
