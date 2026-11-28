"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  MessageCircle,
  RotateCcw,
} from "lucide-react";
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
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<string>(INQUIRY_TOPICS[0]);
  const [senderName, setSenderName] = useState("");
  const [senderNote, setSenderNote] = useState("");
  const [statusMessage, setStatusMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [hoveredChannel, setHoveredChannel] = useState<string | null>(null);

  const sanitizedName = senderName.replace(/[\r\n<>]/g, " ").trim();
  const sanitizedNote = senderNote.replace(/[\r\n<>]/g, " ").trim();

  const validateCustomFields = (): boolean => {
    if (sanitizedNote.length > 0 && sanitizedNote.length < 10) {
      setStatusMessage({
        type: "error",
        text: "Please enter at least 10 characters in your brief (or leave it blank to send the topic directly).",
      });
      return false;
    }
    if (sanitizedName.length > 80 || sanitizedNote.length > 500) {
      setStatusMessage({
        type: "error",
        text: "Name must be under 80 characters and brief under 500 characters.",
      });
      return false;
    }
    setStatusMessage(null);
    return true;
  };

  const composedText = [
    `Hi Parijaat, I'd like to discuss a ${selectedTopic} project.`,
    sanitizedName ? `From: ${sanitizedName}` : "",
    sanitizedNote ? `Details: ${sanitizedNote}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const handleCopyEmail = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(BRAND.email);
      setCopiedEmail(true);
      setStatusMessage({
        type: "success",
        text: `Copied ${BRAND.email} to clipboard.`,
      });
      spatialAudio.playConfirm(0);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setStatusMessage({
        type: "error",
        text: `Clipboard blocked by browser. Direct address: ${BRAND.email}`,
      });
    }
  };

  const handleCopyBrief = async () => {
    if (!validateCustomFields()) return;
    try {
      await navigator.clipboard.writeText(
        `To: ${BRAND.email}\nSubject: Project Inquiry: ${selectedTopic}\n\n${composedText}`
      );
      setCopiedBrief(true);
      setStatusMessage({
        type: "success",
        text: "Brief + recipient email copied cleanly—paste into any mail or chat app.",
      });
      spatialAudio.playConfirm(0.15);
      setTimeout(() => setCopiedBrief(false), 2500);
    } catch {
      setStatusMessage({
        type: "error",
        text: `Clipboard unavailable in this browser. Email directly: ${BRAND.email}`,
      });
    }
  };

  const whatsappTopicUrl = `https://wa.me/919701137948?text=${encodeURIComponent(
    composedText
  )}`;

  const mailtoTopicUrl = `mailto:${BRAND.email}?subject=${encodeURIComponent(
    `Project Inquiry: ${selectedTopic}${sanitizedName ? ` — ${sanitizedName}` : ""}`
  )}&body=${encodeURIComponent(composedText)}`;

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
      data-chamber="contact"
      aria-labelledby="contact-heading"
      className="relative py-20 sm:py-28 px-5 sm:px-8 scroll-mt-16"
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
          <h2
            id="contact-heading"
            className="font-display text-3xl sm:text-5xl md:text-[3.7rem] font-medium tracking-[-0.03em] text-white leading-[1.03]"
          >
            When architecture matters,{" "}
            <span className="font-editorial italic font-normal text-gradient">
              open a direct channel.
            </span>
          </h2>
        </motion.div>

        {/* Interactive Scope & Dispatch Composer */}
        <div className="border-y border-white/[0.12] bg-[#050505]/92 py-6 px-5 sm:px-7 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div className="space-y-2.5">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-zinc-400 block">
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
                          setStatusMessage(null);
                          spatialAudio.playConfirm(-0.25);
                        }}
                        className={`min-h-[36px] px-3 py-1.5 rounded text-xs transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 ${
                          active
                            ? "bg-white text-black font-semibold"
                            : "bg-transparent text-zinc-300 border border-white/[0.14] hover:text-white hover:border-white/30"
                        }`}
                      >
                        {topic}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Name + Brief Composer Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <label className="block space-y-1">
                  <span className="font-mono-tech text-[9px] uppercase tracking-[0.18em] text-zinc-400 block">
                    Your Name (Optional)
                  </span>
                  <input
                    type="text"
                    maxLength={80}
                    value={senderName}
                    onChange={(e) => {
                      setSenderName(e.target.value);
                      if (statusMessage?.type === "error") setStatusMessage(null);
                    }}
                    placeholder="Recruiter / Founder name"
                    className="w-full min-h-[40px] px-3 py-2 rounded bg-black border border-white/[0.14] focus:border-cyan-400/70 focus:outline-none text-xs text-white placeholder-zinc-500"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="font-mono-tech text-[9px] uppercase tracking-[0.18em] text-zinc-400 block">
                    Project or Role Note (Optional)
                  </span>
                  <input
                    type="text"
                    maxLength={500}
                    value={senderNote}
                    onChange={(e) => {
                      setSenderNote(e.target.value);
                      if (statusMessage?.type === "error") setStatusMessage(null);
                    }}
                    placeholder="Role, timeline, or problem scope..."
                    className="w-full min-h-[40px] px-3 py-2 rounded bg-black border border-white/[0.14] focus:border-cyan-400/70 focus:outline-none text-xs text-white placeholder-zinc-500"
                  />
                </label>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-2.5 lg:pt-6">
              <MagneticWrap strength={0.16}>
                <a
                  href={whatsappTopicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    if (!validateCustomFields()) e.preventDefault();
                  }}
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-cyan-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  <MessageCircle size={13} />
                  <span>WhatsApp</span>
                  <ArrowUpRight size={12} />
                </a>
              </MagneticWrap>
              <a
                href={mailtoTopicUrl}
                onClick={(e) => {
                  if (!validateCustomFields()) e.preventDefault();
                }}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/25 text-white text-xs font-medium hover:border-cyan-400/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <Mail size={13} />
                <span>Mail Client</span>
              </a>
              <button
                type="button"
                onClick={() => void handleCopyBrief()}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-white/[0.16] text-zinc-200 hover:text-white hover:border-cyan-400/55 text-xs font-mono-tech transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                {copiedBrief ? (
                  <Check size={12} className="text-emerald-400" />
                ) : (
                  <Copy size={12} />
                )}
                <span>{copiedBrief ? "Copied" : "Copy Brief"}</span>
              </button>
            </div>
          </div>

          {statusMessage && (
            <p
              role="status"
              aria-live="polite"
              className={`font-mono-tech text-[11px] pt-2 border-t border-white/[0.06] ${
                statusMessage.type === "error" ? "text-amber-300" : "text-emerald-300"
              }`}
            >
              {statusMessage.text}
            </p>
          )}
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
                className={`flex items-center justify-between gap-2 transition-opacity duration-200 ${
                  dimmed ? "opacity-40" : "opacity-100"
                }`}
              >
                <a
                  href={ch.href}
                  target={ch.external ? "_blank" : undefined}
                  rel={ch.external ? "noopener noreferrer" : undefined}
                  className="group flex-1 flex items-center justify-between gap-4 py-4 px-2 min-w-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 rounded"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <Icon
                      size={16}
                      className="text-zinc-400 group-hover:text-cyan-300 transition-colors shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="font-mono-tech text-[9px] uppercase tracking-[0.2em] text-zinc-400 block">
                        {ch.label}
                      </span>
                      <p className="font-display text-base sm:text-xl font-medium text-white group-hover:text-cyan-200 transition-colors truncate">
                        {ch.value}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={16}
                    className="text-zinc-400 group-hover:text-cyan-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                  />
                </a>

                {ch.copyable && (
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="min-w-[42px] min-h-[42px] px-2.5 rounded border border-white/[0.12] hover:border-cyan-400/55 inline-flex items-center justify-center gap-1.5 text-zinc-300 hover:text-white transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    {copiedEmail ? (
                      <>
                        <Check size={13} className="text-emerald-400" />
                        <span className="hidden sm:inline font-mono-tech text-[10px] text-emerald-300">
                          Copied
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        <span className="hidden sm:inline font-mono-tech text-[10px]">
                          Copy
                        </span>
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Closing Chamber Loop Reset */}
        {onNavigate && (
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-zinc-400">
            <span>{BRAND.location} · Open to AI &amp; Full-Stack Opportunities</span>
            <button
              type="button"
              onClick={() => onNavigate("home")}
              className="min-h-[36px] inline-flex items-center gap-1.5 hover:text-cyan-300 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 rounded px-1.5"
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
