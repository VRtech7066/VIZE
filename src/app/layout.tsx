import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Vize — The Nexus. Elite Creators × Ambitious Brands.",
  description:
    "Vize is a zero-friction creative collaboration platform. Brands get direct access to vetted creators and a cinematic review studio. Creators get a premium environment to pitch, deliver, and shine.",
  keywords: [
    "creator marketplace",
    "brand creator collaboration",
    "influencer platform",
    "deal room",
    "creative hub",
    "zero friction",
    "cinematic review studio",
  ],
  openGraph: {
    title: "Vize — The Nexus. Elite Creators × Ambitious Brands.",
    description:
      "Close creative deals in real time. No agency fees. No friction. Just elite work.",
    type: "website",
    siteName: "Vize",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vize — The Nexus.",
    description: "Close creative deals in real time. No friction.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#060609]`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
