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
      <body className="antialiased bg-black text-[#f5f5f5] overflow-x-clip selection:bg-cyan-400/25">
        {children}
      </body>
    </html>
  );
}
