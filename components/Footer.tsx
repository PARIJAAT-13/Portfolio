"use client";

import { Mail, MessageCircle } from "lucide-react";
import { BRAND } from "@/lib/portfolio-data";
import { CHAMBERS, type ChamberId } from "@/lib/chambers";
import { GitHubIcon, LinkedInIcon } from "./ui/BrandIcons";

interface FooterProps {
  onNavigate: (id: ChamberId) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pt-6 pb-20 md:pb-10">
      <div className="border-t border-white/[0.08] pt-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-center sm:text-left">
          <span className="font-display text-xs font-medium tracking-wide text-white">
            {BRAND.name}
          </span>
          <span className="hidden sm:inline text-zinc-600" aria-hidden="true">·</span>
          <span className="font-mono-tech text-[10px] text-zinc-400">
            {BRAND.title} · {BRAND.location}
          </span>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-zinc-400"
        >
          {CHAMBERS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => onNavigate(ch.id)}
              className="min-h-[36px] px-1.5 hover:text-white transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 rounded"
            >
              {ch.shortLabel}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {[
            { icon: GitHubIcon, href: BRAND.githubUrl, label: "GitHub", external: true },
            { icon: LinkedInIcon, href: BRAND.linkedinUrl, label: "LinkedIn", external: true },
            { icon: MessageCircle, href: BRAND.whatsappUrl, label: "WhatsApp", external: true },
            { icon: Mail, href: `mailto:${BRAND.email}`, label: "Email", external: false },
          ].map(({ icon: Icon, href, label, external }) => (
            <a
              key={label}
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              aria-label={label}
              className="min-w-[40px] min-h-[40px] sm:min-w-[34px] sm:min-h-[34px] rounded-full text-zinc-400 hover:text-cyan-300 transition-colors flex items-center justify-center focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400"
            >
              <Icon size={15} />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
