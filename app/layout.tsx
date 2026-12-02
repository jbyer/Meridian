import type { Metadata } from "next";
import { Montserrat, Roboto } from "next/font/google";
import "./globals.css";

// Same families as bridgephilanthropicconsulting.com: Roboto for headings, Montserrat for body, nav and buttons.
const roboto = Roboto({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-roboto", display: "swap" });
const montserrat = Montserrat({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-montserrat", display: "swap" });

export const metadata: Metadata = {
  title: "Meridian Outreach | Bridge Philanthropic Consulting",
  description: "Launch outreach tracker for The Meridian, a Bridge Philanthropic Consulting project.",
  robots: { index: false, follow: false },
  icons: { icon: "/bpc-mark.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${roboto.variable} ${montserrat.variable}`}>
      <body>{children}</body>
    </html>
  );
}
