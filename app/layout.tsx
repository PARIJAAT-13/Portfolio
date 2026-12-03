import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Space_Grotesk, Instrument_Serif } from "next/font/google";
import "./globals.css";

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

export const metadata: Metadata = {
  title: "Parijaat Srivastava — Cognitive AI & Web Systems Environment",
  description:
    "Independent AI & Web Developer building intelligent systems, multi-agent orchestration, RAG architectures, and modern digital experiences.",
  keywords: [
    "Parijaat Srivastava",
    "Independent AI Developer",
    "Web Developer",
    "Agentic AI",
    "Multi-Agent Systems",
    "RAG",
    "Next.js",
    "FastAPI",
    "Machine Learning",
  ],
  authors: [{ name: "Parijaat Srivastava", url: "https://github.com/PARIJAAT-13" }],
  creator: "Parijaat Srivastava",
  openGraph: {
    title: "Parijaat Srivastava — AI & Web Systems Developer",
    description:
      "I engineer intelligent systems & full-stack software built for real-world impact.",
    type: "website",
    locale: "en_IN",
  },
  robots: { index: true, follow: true },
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
      </head>
      <body className="antialiased bg-black text-[#f5f5f5] overflow-x-clip selection:bg-cyan-400/25">
        {children}
        <script dangerouslySetInnerHTML={{ __html: VIDEO_EARLY_BOOT_SCRIPT }} />
      </body>
    </html>
  );
}
