import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter, IBM_Plex_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import "lenis/dist/lenis.css";
import { storeConfig } from "@/config/store.config";
import { StoreProvider } from "@/context/StoreContext";
import ScrollSystems from "@/components/ScrollSystems";
import { AnnouncementBar, Navbar, Toaster } from "@/components/Chrome";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import JsonLd from "@/components/JsonLd";

const barlow = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700", "800", "900"], variable: "--font-barlow", display: "swap" });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter", display: "swap" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono", display: "swap" });
const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["600", "700"], variable: "--font-plex-arabic", display: "swap" });

const title = "MISPRINT. — Printed On Purpose";
const description = "Clean front. Loud back. Heavyweight oversized hoodies born in Egypt. Drop 01 is live.";

export const metadata: Metadata = {
  metadataBase: new URL(storeConfig.siteUrl),
  title: { default: title, template: "%s | MISPRINT." },
  description,
  applicationName: "MISPRINT.",
  keywords: ["MISPRINT.", "PRINTED ON PURPOSE", "hoodies Egypt", "oversized hoodie", "heavyweight hoodie", "Egyptian streetwear"],
  openGraph: { title, description, siteName: "MISPRINT.", type: "website", locale: "en_EG", url: "/" },
  // Optional Google Search Console HTML-tag verification: set NEXT_PUBLIC_GSC_VERIFICATION in Vercel (the content="…" value only).
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } : undefined,
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${barlow.variable} ${inter.variable} ${plexMono.variable} ${plexArabic.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <StoreProvider>
          <ScrollSystems>
            <a href="#main" className="label sr-only z-[200] bg-ink px-4 py-3 text-bone focus:not-sr-only focus:fixed focus:left-2 focus:top-2">
              Skip to content
            </a>
            <JsonLd
              data={{
                "@context": "https://schema.org",
                "@graph": [
                  {
                    "@type": "Organization",
                    "@id": `${storeConfig.siteUrl}/#organization`,
                    name: "MISPRINT.",
                    slogan: "PRINTED ON PURPOSE",
                    url: storeConfig.siteUrl,
                    logo: `${storeConfig.siteUrl}/icon.svg`,
                    sameAs: [`https://www.instagram.com/${storeConfig.instagramHandle}`, `https://www.tiktok.com/@${storeConfig.tiktokHandle}`],
                    contactPoint: [{ "@type": "ContactPoint", contactType: "customer support", telephone: storeConfig.whatsappDisplay, email: storeConfig.supportEmail, areaServed: "EG", availableLanguage: ["en", "ar"] }],
                  },
                  { "@type": "WebSite", "@id": `${storeConfig.siteUrl}/#website`, url: storeConfig.siteUrl, name: "MISPRINT.", description, publisher: { "@id": `${storeConfig.siteUrl}/#organization` }, inLanguage: "en" },
                ],
              }}
            />
            <AnnouncementBar />
            <Navbar />
            <main id="main" className="flex-1">
              {children}
            </main>
            <Footer />
            <CartDrawer />
            <Toaster />
          </ScrollSystems>
        </StoreProvider>
      </body>
    </html>
  );
}



