import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KartCompare — Compare here, buy anywhere.",
  description:
    "Search-only price comparison for India. Compare prices across stores with direct links.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-slate-900 antialiased">{children}</body>
    </html>
  );
}
