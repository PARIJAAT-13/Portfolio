import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Space_Grotesk, Instrument_Serif } from "next/font/google";
import { BRAND } from "@/lib/portfolio-data";
import "./globals.css";

const SITE_URL = "https://portfolio.parijaatsrivastav.workers.dev";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

const TITLE = `${BRAND.name} — ${BRAND.title}`;
const DESCRIPTION =
  "Portfolio of Parijaat Srivastava — AI & Web Developer building multi-agent AI orchestration, RAG architectures, ML benchmarks, and Next.js / FastAPI web systems.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  keywords: [
    "Parijaat Srivastava",
    "AI Developer",
    "AI & Web Developer",
    "Agentic AI",
    "Multi-Agent Systems",
    "Retrieval-Augmented Generation",
    "Next.js",
    "FastAPI",
    "Machine Learning",
  ],
  authors: [{ name: BRAND.name, url: BRAND.githubUrl }],
  creator: BRAND.name,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: BRAND.name,
    type: "profile",
    locale: "en_IN",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: `${BRAND.name} — ${BRAND.title}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: TITLE,
      description: DESCRIPTION,
      publisher: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profile`,
      url: `${SITE_URL}/`,
      name: TITLE,
      mainEntity: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: BRAND.name,
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/og-image.png`,
      jobTitle: BRAND.title,
      description: DESCRIPTION,
      email: `mailto:${BRAND.email}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Hyderabad",
        addressCountry: "IN",
      },
      sameAs: [BRAND.githubUrl, BRAND.linkedinUrl],
      knowsAbout: [
        "Agentic AI",
        "Multi-Agent Systems",
        "Retrieval-Augmented Generation",
        "Machine Learning",
        "Python",
        "TypeScript",
        "Next.js",
        "FastAPI",
        "PostgreSQL",
      ],
    },
  ],
};

/**
 * Synchronous pre-hydration media boot script:
 * Starts background video playback immediately during initial HTML parse
 * (attempts unmuted first; immediately falls back to muted autoplay if blocked)
 * without waiting for React hydration or component effects.
 */
const VIDEO_EARLY_BOOT_SCRIPT = `
(function(){
  try {
    var v = document.getElementById('bg-hero-video');
    if (!v) return;
    v.playsInline = true;
    v.defaultMuted = false;
    v.muted = false;
    v.volume = 1;
    window.__bgAudioBlocked = false;
    var p = v.play();
    if (p && typeof p.then === 'function') {
      p.then(function(){
        window.__bgVideoPlaying = !v.paused;
        window.__bgAudioBlocked = Boolean(v.muted);
      }).catch(function(){
        window.__bgAudioBlocked = true;
        v.defaultMuted = true;
        v.muted = true;
        var p2 = v.play();
        if (p2 && typeof p2.then === 'function') {
          p2.catch(function(){});
        }
      });
    }
  } catch(e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} ${instrumentSerif.variable} dark`}
    >
      <head>
        <link rel="preload" as="image" href="/video/parijaat-poster.jpg" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
      </head>
      <body className="antialiased bg-black text-[#f5f5f5] overflow-x-clip selection:bg-cyan-400/25">
        {children}
        <script dangerouslySetInnerHTML={{ __html: VIDEO_EARLY_BOOT_SCRIPT }} />
      </body>
    </html>
  );
}
