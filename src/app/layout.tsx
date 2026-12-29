import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Manrope, JetBrains_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SmoothScroll } from "@/components/animations/SmoothScroll";
import { IntroCurtain } from "@/components/animations/IntroCurtain";
import { CursorGlow } from "@/components/animations/CursorGlow";
import { PortfolioAssistant } from "@/components/ai/PortfolioAssistant";
import { site } from "@/lib/site";
import { SITE_URL, siteJsonLd } from "@/lib/seo";
import { LocaleProvider } from "@/lib/i18n";
import { JsonLd } from "@/components/seo/JsonLd";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const plexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-plex-arabic",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const thmanyahDisplay = localFont({
  variable: "--font-thmanyah-display",
  display: "swap",
  src: [
    { path: "./fonts/thmanyah-serif-display-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/thmanyah-serif-display-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/thmanyah-serif-display-Bold.woff2", weight: "700", style: "normal" },
    { path: "./fonts/thmanyah-serif-display-Black.woff2", weight: "900", style: "normal" },
  ],
});

const siteUrl = SITE_URL;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: site.name,
  title: {
    default: `${site.name} — ${site.role}`,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  keywords: [
    "Kareem Ibrahem",
    "كريم إبراهيم",
    "full-stack developer",
    "Next.js developer",
    "React developer",
    "TypeScript",
    "SaaS developer",
    "AI web apps",
    "مطور ويب",
    "مطور Next.js",
    "برمجة مواقع",
    "portfolio",
    "Egypt",
    "مصر",
  ],
  authors: [{ name: site.name, url: siteUrl }],
  creator: site.name,
  publisher: site.name,
  category: "technology",
  openGraph: {
    type: "website",
    locale: "ar_EG",
    url: siteUrl,
    siteName: site.name,
    title: `${site.name} — ${site.role}`,
    description: site.description,
    images: [
      {
        url: "/images/og-image.png",
        width: 1200,
        height: 630,
        alt: `${site.name} — ${site.role}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.role}`,
    description: site.description,
    images: ["/images/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/images/icon.webp", type: "image/webp" },
      { url: "/images/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/images/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
};

/** Applies a stored English locale before first paint to avoid an RTL/language flash,
 *  and flags the cinematic intro on a first visit to the home page (skipped for
 *  reduced-motion users and repeat visits in the same tab). */
const localeInitScript = `(function(){try{var d=document.documentElement;var l=localStorage.getItem("portfolio-locale");if(l==="en"){d.lang="en";d.dir="ltr";d.classList.add("locale-pending");setTimeout(function(){d.classList.remove("locale-pending")},3000)}if(location.pathname==="/"&&!sessionStorage.getItem("ki-intro-seen")&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){d.classList.add("intro-pending");setTimeout(function(){if(d.classList.contains("intro-pending")){d.classList.remove("intro-pending");d.classList.add("intro-seen")}},4000)}}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${manrope.variable} ${jetbrainsMono.variable} ${plexArabic.variable} ${thmanyahDisplay.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: localeInitScript }} />
      </head>
      <body
        suppressHydrationWarning
        className="flex min-h-full flex-col bg-ink font-sans text-fg"
      >
        <JsonLd data={siteJsonLd()} />
        <LocaleProvider>
        <IntroCurtain />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-accent focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:tracking-widest focus:text-ink"
        >
          Skip to content · تخطي إلى المحتوى
        </a>
        <SmoothScroll>
          <Navbar />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
        </SmoothScroll>
        <CursorGlow />
        <div aria-hidden="true" className="noise-overlay" />
        <PortfolioAssistant />
        </LocaleProvider>
      </body>
    </html>
  );
}
