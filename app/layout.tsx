import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "./providers/CartProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Tayo's Store",
    template: "%s | Tayo's Store",
  },
  description:
    "Shop curated products from Tayo's Store. Quality goods, secure checkout, fast delivery across Nigeria.",
  applicationName: "Tayo's Store",
  keywords: ["Tayo's Store", "online store", "Nigeria", "shop"],
  openGraph: {
    title: "Tayo's Store",
    description:
      "Shop curated products from Tayo's Store. Quality goods, secure checkout, fast delivery across Nigeria.",
    siteName: "Tayo's Store",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tayo's Store",
    description:
      "Shop curated products from Tayo's Store. Quality goods, secure checkout, fast delivery across Nigeria.",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport = {
  themeColor: "#f43f5e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh bg-canvas text-ink-800 antialiased">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}