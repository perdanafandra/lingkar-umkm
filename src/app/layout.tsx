import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LingkarUMKM — Micro-Hub & Digital Loyalty SaaS",
  description: "Platform kartu member digital, katalog interaktif, dan kotak saran anonim untuk Kafe & UMKM.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased bg-neutral-50 text-neutral-900">{children}</body>
    </html>
  );
}
