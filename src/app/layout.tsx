import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/data/site";
import { getContent } from "@/lib/content";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});


export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "Mount Zion Assembly (RCCG) — Watch the latest sermon",
    template: "%s | Mount Zion Assembly",
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [
    "Mount Zion Assembly",
    "RCCG",
    "Redeemed Christian Church of God",
    "Surulere church",
    "Ijeshatedo",
    "Lagos church",
    "sermons",
    "Living the Kingdom Life",
  ],
  authors: [{ name: siteConfig.name }],
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: "/",
    siteName: siteConfig.name,
    title: "Mount Zion Assembly (RCCG) — Watch the latest sermon",
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Mount Zion Assembly (RCCG) — Watch the latest sermon",
    description: siteConfig.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f5f8" },
    { media: "(prefers-color-scheme: dark)", color: "#090a12" },
  ],
};

function weekdayName(weekday: number) {
  return (
    ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][
      Math.min(6, Math.max(0, Math.floor(weekday) || 0))
    ] ?? "Sunday"
  );
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { settings } = await getContent();

  /**
   * Runs before first paint:
   *  - applies the stored theme. Light is the default for everyone; dark mode
   *    is opt-in via the toggle and remembered in localStorage.
   *  - hides a dismissed homepage announcement (no layout shift)
   */
  const bootScript = `(function(){try{var s=localStorage.getItem('theme');var d=s==='dark';var e=document.documentElement;if(d){e.classList.add('dark')}e.style.colorScheme=d?'dark':'light';var a=localStorage.getItem('mza-announcement:${settings.announcement.id}');if(a==='dismissed'){e.classList.add('announcement-dismissed')}}catch(e){}})();`;

  const churchJsonLd = {
    "@context": "https://schema.org",
    "@type": "Church",
    name: siteConfig.name,
    alternateName: `${siteConfig.name} (RCCG)`,
    description: siteConfig.description,
    slogan: siteConfig.motto,
    url: siteConfig.url,
    logo: `${siteConfig.url}/rccg-mza-logo.png`,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address.street,
      addressLocality: settings.address.area,
      addressRegion: settings.address.city,
      addressCountry: "NG",
    },
    parentOrganization: {
      "@type": "Organization",
      name: siteConfig.church,
    },
    sameAs: [settings.live.youtubeUrl, settings.live.facebookUrl],
    openingHoursSpecification: settings.services.map((service) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${weekdayName(service.weekday)}`,
      opens: service.startLocal,
      closes: service.endLocal,
      name: service.name,
    })),
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={inter.variable}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(churchJsonLd) }}
        />
      </head>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
