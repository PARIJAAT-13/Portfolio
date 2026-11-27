"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, Copy, Mail, MessageCircle, RotateCcw } from "lucide-react";
import { BRAND } from "@/lib/portfolio-data";
import type { ChamberId } from "@/lib/chambers";
import { GitHubIcon, LinkedInIcon } from "./ui/BrandIcons";
import { ATELIER_EASE, MagneticWrap } from "./ui/MotionPrimitives";
import { spatialAudio } from "@/lib/spatial-audio";

const INQUIRY_TOPICS = [
  "AI Agent / RAG System",
  "Full-Stack Web App",
  "E-Commerce / Business Site",
  "ML / Analytics Pipeline",
];

interface ContactSectionProps {
  onNavigate?: (id: ChamberId) => void;
}

export default function ContactSection({ onNavigate }: ContactSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<string>(INQUIRY_TOPICS[0]);
  const [hoveredChannel, setHoveredChannel] = useState<string | null>(null);

  const handleCopyEmail = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(BRAND.email);
      setCopiedEmail(true);
      spatialAudio.playConfirm(0);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  const whatsappTopicUrl = `https://wa.me/919701137948?text=${encodeURIComponent(
    `Hi Parijaat, I'd love to connect regarding a ${selectedTopic} project.`
  )}`;

  const mailtoTopicUrl = `mailto:${BRAND.email}?subject=${encodeURIComponent(
    `Project Inquiry: ${selectedTopic}`
  )}`;

  const channels = [
    {
      label: "Email",
      value: BRAND.email,
      href: `mailto:${BRAND.email}`,
      icon: Mail,
      copyable: true,
      external: false,
    },
    {
      label: "WhatsApp",
      value: BRAND.whatsappNumber,
      href: BRAND.whatsappUrl,
      icon: MessageCircle,
      copyable: false,
      external: true,
    },
    {
      label: "LinkedIn",
      value: "linkedin.com/in/parijaat-srivastava",
      href: BRAND.linkedinUrl,
      icon: LinkedInIcon,
      copyable: false,
      external: true,
    },
    {
      label: "GitHub",
      value: "github.com/PARIJAAT-13",
      href: BRAND.githubUrl,
      icon: GitHubIcon,
      copyable: false,
      external: true,
    },
  ];

  return (
    <section
      id="contact"
      className="relative min-h-[100dvh] pt-28 pb-24 px-5 sm:px-8 flex flex-col justify-center"
    >
      <div className="max-w-5xl mx-auto w-full relative z-10 space-y-10">
        {/* Quiet Architectural Signal Header */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: ATELIER_EASE }}
          className="space-y-3"
        >
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.24em] text-cyan-300 block">
            08 // Direct Signal — Closing Environment
          </span>
          <h2 className="font-display text-3xl sm:text-5xl md:text-[3.7rem] font-medium tracking-[-0.03em] text-white leading-[1.03]">
            When architecture matters,{" "}
            <span className="font-editorial italic font-normal text-gradient">
              open a direct channel.
            </span>
          </h2>
        </motion.div>

        {/* Scope Intent Composer */}
        <div className="border-y border-white/[0.12] bg-black/75 backdrop-blur-md py-6 px-5 sm:px-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-zinc-500 block">
                Transmission Scope
              </span>
              <div className="flex flex-wrap gap-2">
                {INQUIRY_TOPICS.map((topic) => {
                  const active = selectedTopic === topic;
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => {
                        setSelectedTopic(topic);
                        spatialAudio.playConfirm(-0.25);
                      }}
                      className={`px-3 py-1.5 rounded text-xs transition-colors ${
                        active
                          ? "bg-white text-black font-semibold"
                          : "bg-transparent text-zinc-400 border border-white/[0.1] hover:text-white hover:border-white/25"
                      }`}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-3">
              <MagneticWrap strength={0.18}>
                <a
                  href={whatsappTopicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-cyan-300 transition-colors"
                >
                  <MessageCircle size={13} />
                  <span>WhatsApp Dispatch</span>
                  <ArrowUpRight size={12} />
                </a>
              </MagneticWrap>
              <a
                href={mailtoTopicUrl}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/20 text-white text-xs font-medium hover:border-cyan-400/60 transition-colors"
              >
                <Mail size={13} />
                <span>Mail Client</span>
              </a>
            </div>
          </div>
        </div>

        {/* Direct Interactive Channels */}
        <div className="border-t border-white/[0.1] divide-y divide-white/[0.08]">
          {channels.map((ch) => {
            const Icon = ch.icon;
            const dimmed = hoveredChannel !== null && hoveredChannel !== ch.label;
            return (
              <div
                key={ch.label}
                onMouseEnter={() => setHoveredChannel(ch.label)}
                onMouseLeave={() => setHoveredChannel(null)}
                className={`transition-opacity duration-200 ${
                  dimmed ? "opacity-35" : "opacity-100"
                }`}
              >
                <a
                  href={ch.href}
                  target={ch.external ? "_blank" : undefined}
                  rel={ch.external ? "noopener noreferrer" : undefined}
                  className="group flex items-center justify-between gap-4 py-4 px-2"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <Icon
                      size={16}
                      className="text-zinc-500 group-hover:text-cyan-300 transition-colors shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="font-mono-tech text-[9px] uppercase tracking-[0.2em] text-zinc-500 block">
                        {ch.label}
                      </span>
                      <p className="font-display text-base sm:text-xl font-medium text-white group-hover:text-cyan-200 transition-colors truncate">
                        {ch.value}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {ch.copyable && (
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        aria-label="Copy email address"
                        className="p-2 rounded text-zinc-400 hover:text-white transition-colors"
                      >
                        {copiedEmail ? (
                          <Check size={14} className="text-emerald-400" />
                        ) : (
                          <Copy size={14} />
                        )}
                      </button>
                    )}
                    <ArrowUpRight
                      size={16}
                      className="text-zinc-500 group-hover:text-cyan-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                    />
                  </div>
                </a>
              </div>
            );
          })}
        </div>

        {/* Closing Chamber Loop Reset */}
        {onNavigate && (
          <div className="pt-2 flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.18em] text-zinc-500">
            <span>{BRAND.location} · Open to Selected Collaborations</span>
            <button
              type="button"
              onClick={() => onNavigate("home")}
              className="inline-flex items-center gap-1.5 hover:text-cyan-300 transition-colors"
            >
              <RotateCcw size={11} />
              <span>Return to 00 Aperture</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
