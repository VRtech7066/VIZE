import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700;1,300;1,400;1,600;1,700&family=Geist+Mono:wght@400;500;600&family=Geist:wght@300;400;500;600;700&family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,700;1,700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-[#060609]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
