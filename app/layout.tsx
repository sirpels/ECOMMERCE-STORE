import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { SiteFooter } from "@/app/components/site-footer";
import { SiteHeader } from "@/app/components/site-header";
import "./globals.css";

// Self-hosted at build time by next/font: visitors never request Google Fonts.
const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

export const metadata: Metadata = {
  title: { default: "Home of Classic Fashion Design", template: "%s | Home of Classic Fashion Design" },
  description:
    "Home of Classic Fashion Design: fabrics, lace and tailored fashion. A demonstration storefront with illustrative pieces and prices.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable}`}>
      <body>
        <a href="#main-content" className="skip-link">Skip to main content</a>
        <SiteHeader />
        <main id="main-content" tabIndex={-1} className="site-main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
