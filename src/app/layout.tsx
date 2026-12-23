import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LeadHunter AI — RSN Edition",
  description:
    "Dashboard pencari prospek Google Maps, generator prototype website AI (watermark RSN), dan outreach WhatsApp 1-klik.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
