import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://metar.mateen.tech"),
  title: "AviationWx | METAR, TAF and VFR Check for Canadian Airports",
  description:
    "Current METAR and TAF with a Cessna 172 VFR go, caution or no-go check for 11 Canadian airports, including Toronto Pearson, Billy Bishop and Waterloo. Updated hourly.",
  keywords: ["METAR", "TAF", "VFR", "Cessna 172", "aviation weather", "Toronto Pearson", "Billy Bishop", "Waterloo airport", "CYYZ", "CYKF"],
  authors: [{ name: "Mateen Ali Anjum", url: "https://mateen.tech" }],
  creator: "Mateen Ali Anjum",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_CA",
    url: "/",
    siteName: "AviationWx",
    title: "AviationWx | METAR, TAF and VFR Check for Canadian Airports",
    description: "METAR, TAF and a Cessna 172 VFR check for 11 Canadian airports, updated hourly.",
  },
  twitter: {
    card: "summary_large_image",
    title: "AviationWx | METAR, TAF and VFR Check for Canadian Airports",
    description: "METAR, TAF and a Cessna 172 VFR check for 11 Canadian airports, updated hourly.",
  },
  robots: { index: true, follow: true },
};

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "AviationWx",
  url: "https://metar.mateen.tech",
  applicationCategory: "TravelApplication",
  operatingSystem: "Any",
  description: "METAR, TAF and a Cessna 172 VFR check for 11 Canadian airports, updated hourly.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "CAD" },
  author: { "@type": "Person", name: "Mateen Ali Anjum", url: "https://mateen.tech" },
};


export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#3b82f6" },
    { media: "(prefers-color-scheme: dark)", color: "#1e3a8a" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema).replace(/</g, "\\u003c") }}
        />
        {children}
      </body>
    </html>
  );
}
