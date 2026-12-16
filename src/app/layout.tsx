import type { Metadata, Viewport } from "next";
import { Sora, Inter } from "next/font/google";
import { allowIndexing, site } from "@/lib/site";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/Header";
import { Consent } from "@/components/Consent";
import "./globals.css";

const display = Sora({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-display", display: "swap" });
const body = Inter({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-body", display: "swap" });

const share = { url: "/share.png", width: 1200, height: 630, alt: "Rapido 74, taller mecánico de confianza en el Garraf" };

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: "/",
    siteName: site.name,
    title: site.title,
    description: site.description,
    images: [share],
  },
  twitter: { card: "summary_large_image", images: [share], title: site.title, description: site.description },
  robots: allowIndexing ? { index: true, follow: true } : { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = { themeColor: "#0b1230", width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "AutoRepair",
  name: site.name,
  url: site.url,
  telephone: site.phone,
  ...(site.email && { email: site.email }),
  address: { "@type": "PostalAddress", streetAddress: "Calle Murcia, 87-89", postalCode: "08812", addressLocality: "Sant Pere de Ribes", addressRegion: "Barcelona", addressCountry: "ES" },
  openingHours: site.hoursSchema,
  image: `${site.url}/share.png`,
  logo: `${site.url}/logo.png`,
  areaServed: ["Sant Pere de Ribes", "Garraf"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${display.variable} ${body.variable}`}>
      <body>
        <a className="skip" href="#main">Saltar al contenido</a>
        <Providers>
          <Header />
          <main id="main">{children}</main>
          <Consent />
        </Providers>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
