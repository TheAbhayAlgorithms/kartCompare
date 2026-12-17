import type { Metadata } from "next";
import { DemoBanner } from "@/components/DemoBanner";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { isDemoModeEnabled } from "@/lib/sources/demo-adapter";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "KartCompare — Compare here, buy anywhere.",
    template: "%s | KartCompare — Compare here, buy anywhere.",
  },
  description:
    "Search-only price comparison for India. Compare prices across stores with direct links.",
  openGraph: {
    title: "KartCompare — Compare here, buy anywhere.",
    description:
      "Search-only price comparison for India. Compare prices across stores with direct links.",
    type: "website",
    locale: "en_IN",
    siteName: "KartCompare",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const showDemoBanner = isDemoModeEnabled();

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col bg-white text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
        {showDemoBanner ? <DemoBanner /> : null}
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
