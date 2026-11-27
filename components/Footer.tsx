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
    <footer className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pt-6 pb-8">
      <div className="border-t border-white/[0.08] pt-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-center sm:text-left">
          <span className="font-display text-xs font-medium tracking-wide text-white">
            {BRAND.name}
          </span>
          <span className="hidden sm:inline text-zinc-700">·</span>
          <span className="font-mono-tech text-[10px] text-zinc-500">
            {BRAND.title} · {BRAND.location}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-zinc-500">
          {CHAMBERS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => onNavigate(ch.id)}
              className="hover:text-white transition-colors"
            >
              {ch.shortLabel}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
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
              className="text-zinc-500 hover:text-cyan-300 transition-colors p-1"
            >
              <Icon size={15} />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
