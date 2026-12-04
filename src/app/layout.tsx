import "@/styles/globals.css";

import { Metadata, Viewport } from "next";

import { Providers } from "@/components/providers";
import { BUSINESS, META_THEME_COLORS, SITE_INFO } from "@/config/site";
import { USER } from "@/data/user";
import { fontMono, fontSans } from "@/lib/fonts";
import { JsonLd } from "@/lib/json-ld";

const PERSON_ID = `${SITE_INFO.url}/#person`;
const BUSINESS_ID = `${SITE_INFO.url}/#business`;
const WEBSITE_ID = `${SITE_INFO.url}/#website`;

/**
 * One connected graph so Google understands: this website belongs to the person
 * Ar. Shagun Yadav, who founded the architecture practice ArchBySha.
 * Only facts that are on the site are listed here (no invented ratings or phone).
 */
function getSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_INFO.url,
        name: SITE_INFO.name,
        alternateName: USER.alternateNames,
        description: SITE_INFO.description,
        inLanguage: "en-IN",
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: USER.displayName,
        alternateName: USER.alternateNames,
        givenName: USER.firstName,
        familyName: USER.lastName,
        honorificPrefix: "Ar.",
        jobTitle: "Architect & Interior Designer",
        description: SITE_INFO.description,
        url: SITE_INFO.url,
        image: `${SITE_INFO.url}${USER.avatar}`,
        worksFor: { "@id": BUSINESS_ID },
        sameAs: BUSINESS.sameAs,
        knowsAbout: BUSINESS.services,
        address: {
          "@type": "PostalAddress",
          addressLocality: BUSINESS.city,
          addressRegion: BUSINESS.region,
          addressCountry: BUSINESS.country,
        },
      },
      {
        "@type": "ProfessionalService",
        "@id": BUSINESS_ID,
        name: BUSINESS.name,
        alternateName: `${BUSINESS.name} by ${USER.displayName}`,
        description: `Architecture and interior design studio of ${USER.displayName} in ${BUSINESS.city}, ${BUSINESS.regionLabel}.`,
        url: SITE_INFO.url,
        image: `${SITE_INFO.url}${USER.avatar}`,
        founder: { "@id": PERSON_ID },
        sameAs: BUSINESS.sameAs,
        address: {
          "@type": "PostalAddress",
          addressLocality: BUSINESS.city,
          addressRegion: BUSINESS.region,
          addressCountry: BUSINESS.country,
        },
        areaServed: BUSINESS.areaServed.map((name) => ({ "@type": "Place", name })),
        knowsAbout: BUSINESS.services,
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Architecture & interior design services",
          itemListElement: BUSINESS.services.map((name) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name },
          })),
        },
        openingHoursSpecification: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "10:00",
          closes: "19:00",
        },
      },
    ],
  };
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_INFO.url),
  alternates: {
    canonical: "/",
  },
  title: {
    template: `%s | ${SITE_INFO.name}`,
    default: SITE_INFO.title,
  },
  description: SITE_INFO.description,
  keywords: SITE_INFO.keywords,
  applicationName: SITE_INFO.name,
  authors: [{ name: USER.displayName, url: SITE_INFO.url }],
  creator: USER.displayName,
  publisher: USER.displayName,
  category: "Architecture & Interior Design",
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
  // Paste the code from Google Search Console into GOOGLE_SITE_VERIFICATION on Vercel.
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
  openGraph: {
    siteName: SITE_INFO.name,
    title: SITE_INFO.title,
    description: SITE_INFO.description,
    url: "/",
    locale: "en_IN",
    type: "profile",
    firstName: USER.firstName,
    lastName: USER.lastName,
    username: USER.username,
    gender: USER.gender,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_INFO.title,
    description: SITE_INFO.description,
  },
  icons: {
    icon: [
      {
        url: "/favicon.ico",
        sizes: "any",
      },
      {
        url: "/favicon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: {
      url: "/apple-touch-icon.png",
      type: "image/png",
      sizes: "180x180",
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: META_THEME_COLORS.light,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en-IN"
      className={`${fontSans.variable} ${fontMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Thanks @shadcn-ui */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage['chanhdai.theme'] === 'dark' || ((!('chanhdai.theme' in localStorage) || localStorage['chanhdai.theme'] === 'system') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.querySelector('meta[name="theme-color"]').setAttribute('content', '${META_THEME_COLORS.dark}')
                }
              } catch (_) {}
            `,
          }}
        />
        <JsonLd data={getSiteJsonLd()} />
      </head>

      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
