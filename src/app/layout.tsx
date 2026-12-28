import type { Metadata, Viewport } from "next";
import { Inter, Outfit, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/layout/AppProviders";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000"
  ),
  title: "Streamix — Movies, Series, Anime & Live Streaming",
  description:
    "Flagship multi-provider streaming platform for Movies, TV Shows, Anime, and Live TV/Sports with P2P Watch Together.",
  manifest: "/manifest.json",
  icons: {
    icon: "/brand/streamix-icon.png",
    apple: "/brand/streamix-icon.png",
  },
  openGraph: {
    title: "Streamix — Cinematic Streaming & Watch Together",
    description:
      "Stream Movies, TV Shows, Anime, and Live Sports across 10 adaptive engines with serverless WebRTC Watch Together.",
    images: [
      {
        url: "/brand/streamix-banner.jpg",
        width: 1200,
        height: 400,
        alt: "Streamix Brand Banner",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Streamix — Cinematic Streaming & Watch Together",
    description:
      "Flagship streaming platform for Movies, TV Shows, Anime, and Live TV/Sports.",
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
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable} ${jetbrainsMono.variable} dark`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[#050507] text-slate-50 antialiased selection:bg-violet-600/40 selection:text-white">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
