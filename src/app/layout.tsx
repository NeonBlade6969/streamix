import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProviders } from "@/components/layout/AppProviders";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000"
  ),
  title: "Stackify — Unified Streaming & Manga Hub",
  description:
    "Stackify brings together Streamix (Movies, Series, Anime & Live) and Koma (Manga Reader) in one fast, clean obsidian platform.",
  manifest: "/manifest.json",
  icons: {
    icon: "/brand/streamix-icon.png",
    apple: "/brand/streamix-icon.png",
  },
  openGraph: {
    title: "Stackify — Streamix & Koma Hub",
    description:
      "Watch Movies, TV Shows, Anime & Live Sports on Streamix or read Manga on Koma — all inside Stackify.",
    images: [
      {
        url: "/brand/streamix-banner.jpg",
        width: 1200,
        height: 400,
        alt: "Stackify Brand Banner",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Stackify — Streamix & Koma Hub",
    description: "Unified entertainment hub featuring Streamix and Koma.",
    images: ["/brand/streamix-banner.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#050507",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Outfit:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#050507] text-slate-50 antialiased selection:bg-violet-600/40 selection:text-white">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
