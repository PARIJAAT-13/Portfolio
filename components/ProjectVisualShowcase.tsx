"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Activity,
  BarChart3,
  Cpu,
  ExternalLink,
  HeartPulse,
  Languages,
  Lock,
  Maximize2,
  MapPin,
  Mic,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";
import type { ProjectItem } from "@/lib/portfolio-data";
import { ATELIER_EASE } from "./ui/MotionPrimitives";
import { spatialAudio } from "@/lib/spatial-audio";

interface VisualStageProps {
  project: ProjectItem;
  onExpand?: () => void;
  inModal?: boolean;
}

export function ProjectVisualShowcase({ project, onExpand, inModal = false }: VisualStageProps) {
  if (project.screens && project.screens.length > 0) {
    return (
      <BrowserScreenshotFrame
        project={project}
        onExpand={onExpand}
        inModal={inModal}
      />
    );
  }

  if (project.mockupType === "friday") {
    return <FridayDeviceMockup onExpand={onExpand} inModal={inModal} />;
  }

  return (
    <InteractiveMockupBrowserFrame
      project={project}
      onExpand={onExpand}
      inModal={inModal}
    />
  );
}

function BrowserScreenshotFrame({
  project,
  onExpand,
  inModal,
}: VisualStageProps) {
  const screens = project.screens!;
  const [activeIdx, setActiveIdx] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  const current = screens[activeIdx] || screens[0];

  return (
    <div className="group/frame relative rounded-2xl bg-[#030303] border border-white/[0.12] overflow-hidden shadow-2xl">
      {/* Studio Browser Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-black border-b border-white/[0.08]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]/80" />
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#050505] border border-white/[0.08] font-mono-tech text-[10px] text-zinc-400 truncate max-w-[230px] sm:max-w-xs">
            <Lock size={10} className="text-emerald-400 shrink-0" />
            <span className="truncate">{current.urlPath}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {project.liveUrl && !inModal && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-400/30 font-mono-tech text-[10px] text-emerald-300 hover:bg-emerald-500/25 transition-colors"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>LIVE</span>
              <ExternalLink size={10} />
            </a>
          )}
          {onExpand && !inModal && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onExpand();
              }}
              aria-label={`Expand ${project.title} preview`}
              className="p-1.5 rounded-md bg-white/[0.05] hover:bg-white/[0.12] text-[#b7b7c4] hover:text-white transition-colors"
            >
              <Maximize2 size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Screen Switcher Bar when multiple real screenshots exist */}
      {screens.length > 1 && (
        <div className="flex items-center gap-1 px-3 py-2 bg-[#030303] border-b border-white/[0.08] overflow-x-auto">
          {screens.map((scr, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={scr.label}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx(idx);
                  spatialAudio.playConfirm(e.currentTarget);
                }}
                className={`relative px-2.5 py-1 rounded-md font-mono-tech text-[10px] whitespace-nowrap transition-colors ${
                  active
                    ? "text-white bg-white/[0.12] border border-white/20"
                    : "text-zinc-500 hover:text-zinc-200"
                }`}
              >
                {scr.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Real Screenshot Viewport */}
      <div className="relative aspect-[16/10] w-full bg-black overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.src}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0.35, scale: 1.015 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0.35 }}
            transition={{ duration: 0.28, ease: ATELIER_EASE }}
            className="relative w-full h-full"
          >
            <Image
              src={current.src}
              alt={current.alt}
              fill
              sizes={inModal ? "(max-width: 1024px) 92vw, 760px" : "(max-width: 1024px) 95vw, 56vw"}
              className="object-cover object-top transition-transform duration-700 ease-out group-hover/frame:scale-[1.025]"
              priority={project.tier === "flagship"}
            />
          </motion.div>
        </AnimatePresence>

        {/* Subtle bottom edge vignette for polish */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/45 to-transparent"
        />
      </div>
    </div>
  );
}

function InteractiveMockupBrowserFrame({
  project,
  onExpand,
  inModal,
}: VisualStageProps) {
  return (
    <div className="group/frame relative rounded-2xl bg-[#030303] border border-white/[0.12] overflow-hidden shadow-2xl">
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-black border-b border-white/[0.08]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]/80" />
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#050505] border border-white/[0.08] font-mono-tech text-[10px] text-zinc-400 truncate">
            <Terminal size={10} className="text-cyan-400 shrink-0" />
            <span className="truncate">{project.domainLabel}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded bg-[#050505] border border-cyan-400/25 font-mono-tech text-[9px] uppercase text-cyan-300">
            UI Simulation
          </span>
          {onExpand && !inModal && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onExpand();
              }}
              aria-label={`Expand ${project.title} preview`}
              className="p-1.5 rounded-md bg-white/[0.05] hover:bg-white/[0.12] text-[#b7b7c4] hover:text-white transition-colors"
            >
              <Maximize2 size={12} />
            </button>
          )}
        </div>
      </div>

      <div className="relative aspect-[16/10] w-full overflow-hidden">
        {project.mockupType === "aarogrya" && <AarogryaAuthenticUI />}
        {project.mockupType === "civicmind" && <CivicMindAuthenticUI />}
        {project.mockupType === "llm-bench" && <LlmBenchAuthenticUI />}
        {project.mockupType === "olist" && <OlistStreamlitAuthenticUI />}
      </div>
    </div>
  );
}

/* 1:1 Fidelity Mockup of Aarogrya-Seva (#FAF9FC + #352447/#A879E8 clinical portal) */
function AarogryaAuthenticUI() {
  const [lang, setLang] = useState<"EN" | "HI" | "TE" | "TA">("EN");
  const [role, setRole] = useState<"Patient" | "Health Worker" | "Admin">("Health Worker");

  const localized = {
    EN: {
      heading: "Primary Health Analytics",
      sub: "Rural Clinical Records · 6 Languages Active",
      metrics: ["1,248 Patients", "412 Prescriptions", "98 Docs Vaulted", "6 Languages"],
    },
    HI: {
      heading: "प्राथमिक स्वास्थ्य डैशबोर्ड",
      sub: "ग्रामीण क्लिनिकल रिकॉर्ड · 6 भाषाएँ सक्रिय",
      metrics: ["1,248 मरीज़", "412 नुस्खे", "98 दस्तावेज़", "6 भाषाएँ"],
    },
    TE: {
      heading: "ప్రాథమిక ఆరోగ్య డాష్‌బోర్డ్",
      sub: "గ్రామీణ క్లినికల్ రికార్డులు · 6 భాషలు",
      metrics: ["1,248 రోగులు", "412 ప్రిస్క్రిప్షన్లు", "98 రికార్డులు", "6 భాషలు"],
    },
    TA: {
      heading: "ஆரம்ப சுகாதார பலகை",
      sub: "கிராமப்புற மருத்துவப் பதிவுகள் · 6 மொழிகள்",
      metrics: ["1,248 நோயாளிகள்", "412 மருந்துகள்", "98 ஆவணங்கள்", "6 மொழிகள்"],
    },
  }[lang];

  return (
    <div className="w-full h-full bg-[#FAF9FC] text-[#171923] flex flex-col sm:flex-row text-xs select-none">
      {/* Sidebar matching Sidebar.tsx */}
      <div className="hidden sm:flex w-44 bg-white border-r border-[#E9DDF8] p-3 flex-col justify-between shrink-0">
        <div className="space-y-3">
          <div className="flex items-center gap-2 px-1.5">
            <div className="w-6 h-6 rounded-lg bg-[#A879E8] flex items-center justify-center text-white">
              <HeartPulse size={13} />
            </div>
            <span className="font-semibold text-xs text-[#352447]">Aarogrya-Seva</span>
          </div>
          <div className="space-y-1 text-[10px]">
            {["Dashboard", "Patients Registry", "Medical Records", "Prescriptions", "Lab Reports", "AI Assistant Hub"].map((item, idx) => (
              <div
                key={item}
                className={`px-2.5 py-1.5 rounded-lg font-medium ${
                  idx === 0
                    ? "bg-[#E9DDF8]/70 text-[#352447]"
                    : "text-slate-500"
                }`}
              >
                {item}
              </div>
            ))}
          </div>
        </div>
        <div className="px-2 py-1.5 rounded-lg bg-[#FAF9FC] border border-[#E9DDF8] text-[9px] text-[#352447]">
          RBAC: <span className="font-semibold">{role}</span>
        </div>
      </div>

      {/* Main Clinical Canvas */}
      <div className="flex-1 p-3.5 sm:p-4 flex flex-col justify-between overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#352447]">{localized.heading}</p>
            <p className="text-[10px] text-slate-500">{localized.sub}</p>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-white border border-[#E9DDF8]">
              <Languages size={11} className="text-[#A879E8] mx-1" />
              {(["EN", "HI", "TE", "TA"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLang(code);
                  }}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-semibold transition-colors ${
                    lang === code ? "bg-[#352447] text-white" : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Role Switcher */}
        <div className="flex items-center gap-1.5 my-2">
          {(["Patient", "Health Worker", "Admin"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setRole(r);
              }}
              className={`px-2 py-0.5 rounded-full text-[9px] font-medium border transition-colors ${
                role === r
                  ? "bg-[#A879E8] text-white border-[#A879E8]"
                  : "bg-white text-slate-600 border-[#E9DDF8]"
              }`}
            >
              {r} View
            </button>
          ))}
        </div>

        {/* 4 Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {localized.metrics.map((m, i) => (
            <div
              key={m}
              className="p-2.5 rounded-xl bg-white border border-[#E9DDF8]/80 shadow-xs"
            >
              <p className="text-[9px] text-slate-400 uppercase">Metric 0{i + 1}</p>
              <p className="text-[11px] font-bold text-[#352447] mt-0.5 truncate">{m}</p>
            </div>
          ))}
        </div>

        {/* Mini Area Chart SVG representing Recharts Dashboard */}
        <div className="mt-2 p-2.5 rounded-xl bg-white border border-[#E9DDF8]/80 flex-1 flex flex-col justify-between min-h-[70px]">
          <div className="flex items-center justify-between text-[9px] text-slate-500">
            <span className="font-semibold text-[#352447]">Clinical Consultation Volume</span>
            <span className="text-emerald-600 font-medium">FastAPI · PostgreSQL</span>
          </div>
          <svg viewBox="0 0 320 52" className="w-full h-11 overflow-visible">
            <defs>
              <linearGradient id="aarogryaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#A879E8" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#A879E8" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <path
              d="M0,44 C40,38 70,18 110,24 C150,30 190,10 230,16 C270,22 295,6 320,8 L320,52 L0,52 Z"
              fill="url(#aarogryaGrad)"
            />
            <path
              d="M0,44 C40,38 70,18 110,24 C150,30 190,10 230,16 C270,22 295,6 320,8"
              fill="none"
              stroke="#A879E8"
              strokeWidth="2"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

/* 1:1 Fidelity Mockup of CivicMind (from KAGGLE PROJECT 2026/apps/frontend/src/components/home/) */
function CivicMindAuthenticUI() {
  const [view, setView] = useState<"ops" | "hero">("ops");

  return (
    <div className="w-full h-full bg-[#090d16] text-slate-100 flex flex-col justify-between p-3.5 sm:p-4 select-none">
      {/* Top Navbar matching CivicMind */}
      <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Activity size={14} className="text-blue-400" />
          <span className="text-xs font-semibold">CivicMind AI Core</span>
          <span className="hidden sm:inline px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 font-mono-tech text-[9px]">
            12 ADK Agents
          </span>
        </div>

        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-900 border border-white/10">
          {(["ops", "hero"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setView(tab);
              }}
              className={`px-2 py-0.5 rounded font-mono-tech text-[9px] uppercase transition-colors ${
                view === tab ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              {tab === "ops" ? "Live Ops Center" : "Landing View"}
            </button>
          ))}
        </div>
      </div>

      {view === "ops" ? (
        <div className="grid grid-cols-12 gap-3 flex-1 pt-3 overflow-hidden">
          {/* Left Intake Feed from InteractiveDemo.tsx */}
          <div className="col-span-5 space-y-1.5">
            <p className="font-mono-tech text-[9px] uppercase tracking-wider text-slate-400">
              Live Intake Stream
            </p>
            {[
              { id: "T-8921", title: "Pothole on 4th Ave", agent: "Vision Agent", risk: "Medium" },
              { id: "T-8922", title: "Streetlight Outage", agent: "Supervisor", risk: "Low" },
              { id: "T-8923", title: "Water Main Break", agent: "Priority Agent", risk: "High" },
            ].map((item) => (
              <div
                key={item.id}
                className="p-2 rounded-lg bg-slate-900/90 border border-white/10 border-l-2 border-l-blue-500"
              >
                <div className="flex items-center justify-between text-[9px]">
                  <span className="font-mono-tech text-slate-400">{item.id}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded font-mono-tech ${
                      item.risk === "High"
                        ? "bg-red-500/20 text-red-300"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {item.risk}
                  </span>
                </div>
                <p className="text-[10px] font-semibold text-white truncate mt-0.5">{item.title}</p>
                <p className="text-[9px] text-blue-300 truncate">{item.agent}</p>
              </div>
            ))}
          </div>

          {/* Right Map + Stats */}
          <div className="col-span-7 flex flex-col gap-2">
            <div className="relative flex-1 rounded-xl bg-slate-950 border border-white/10 overflow-hidden flex items-center justify-center">
              <div className="absolute inset-0 grid-pattern opacity-40" />
              <span className="absolute top-5 left-8 w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
              <span className="absolute bottom-6 right-10 w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
              <span className="absolute top-1/2 left-1/2 w-2.5 h-2.5 rounded-full bg-blue-400" />
              <div className="relative z-10 text-center">
                <MapPin size={18} className="text-blue-400 mx-auto mb-1" />
                <p className="font-mono-tech text-[10px] text-slate-300">
                  Interactive Geo-Spatial Layer
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { v: "24", l: "Open Issues", c: "text-orange-400" },
                { v: "12", l: "Active Officers", c: "text-blue-400" },
                { v: "99%", l: "AI Confidence", c: "text-emerald-400" },
              ].map((s) => (
                <div key={s.l} className="p-2 rounded-lg bg-slate-900 border border-white/10">
                  <p className={`text-sm font-bold ${s.c}`}>{s.v}</p>
                  <p className="text-[9px] text-slate-400">{s.l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/15 border border-blue-400/25 text-[10px] text-blue-300 mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            CivicMind AI Core v1.0 is Live
          </span>
          <h4 className="text-base sm:text-xl font-bold text-white leading-tight max-w-md">
            Making Cities Smarter Through{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
              Autonomous AI Agents
            </span>
          </h4>
          <p className="text-[11px] text-slate-400 max-w-md mt-2">
            Supervisor, Vision, Geo-Spatial, Policy &amp; Priority agents working in deterministic concert.
          </p>
          <div className="flex gap-2 mt-4">
            <span className="px-3.5 py-1.5 rounded-full bg-blue-600 text-white text-[10px] font-semibold">
              Report an Issue
            </span>
            <span className="px-3.5 py-1.5 rounded-full border border-white/15 text-slate-200 text-[10px]">
              Agent Architecture
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

/* 1:1 Fidelity Mockup of F.R.I.D.A.Y. Android Compose HUD (from design_tokens.json) */
function FridayDeviceMockup({
  onExpand,
  inModal,
}: {
  onExpand?: () => void;
  inModal?: boolean;
}) {
  const [orbState, setOrbState] = useState<"idle" | "listening" | "thinking" | "speaking">("listening");
  const orbColors = {
    idle: { primary: "#00E5FF", secondary: "#0070F3", label: "IDLE · STANDBY" },
    listening: { primary: "#00E5FF", secondary: "#22D3EE", label: "LISTENING · MIC RMS" },
    thinking: { primary: "#8B5CF6", secondary: "#00E5FF", label: "THINKING · GEMINI STREAM" },
    speaking: { primary: "#00F5A0", secondary: "#00E5FF", label: "SPEAKING · TTS SYNC" },
  }[orbState];

  return (
    <div className="relative rounded-2xl bg-[#030303] border border-white/[0.12] p-4 sm:p-5 overflow-hidden shadow-2xl">
      <div className="flex items-center justify-between mb-3">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#00E5FF]">
          F.R.I.D.A.Y. · Jetpack Compose HUD
        </span>
        <div className="flex items-center gap-1.5">
          {onExpand && !inModal && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onExpand();
              }}
              aria-label="Expand F.R.I.D.A.Y. preview"
              className="p-1.5 rounded-md bg-white/[0.06] hover:bg-white/[0.14] text-[#b7b7c4] hover:text-white transition-colors"
            >
              <Maximize2 size={12} />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        {/* Android Phone Frame */}
        <div className="sm:col-span-6 mx-auto w-full max-w-[230px] rounded-[26px] border-2 border-[#232734] bg-[#08090C] p-3 shadow-xl">
          <div className="w-12 h-1 rounded-full bg-[#232734] mx-auto mb-3" />
          <div className="flex items-center justify-between text-[9px] font-mono-tech text-[#8A94A6] mb-3">
            <span>STARK HUD</span>
            <span style={{ color: orbColors.primary }}>ONLINE</span>
          </div>

          {/* Kinetic AI Orb */}
          <div className="relative h-28 flex items-center justify-center">
            <motion.div
              animate={{ scale: [1, 1.12, 1], opacity: [0.35, 0.7, 0.35] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              className="absolute w-24 h-24 rounded-full blur-xl"
              style={{ backgroundColor: orbColors.primary }}
            />
            <div
              className="relative w-16 h-16 rounded-full border-2 flex items-center justify-center bg-[#12141A]"
              style={{ borderColor: orbColors.primary }}
            >
              <Mic size={18} style={{ color: orbColors.primary }} />
            </div>
          </div>

          <div className="text-center space-y-1 mt-1 mb-3">
            <p className="font-mono-tech text-[9px]" style={{ color: orbColors.primary }}>
              {orbColors.label}
            </p>
            <p className="text-[10px] text-[#F0F4F8] bg-[#12141A] border border-[#232734] rounded-lg px-2 py-1.5">
              &ldquo;Analyze telemetry &amp; launch vision scan&rdquo;
            </p>
          </div>

          <div className="grid grid-cols-3 gap-1 font-mono-tech text-[8px] text-[#8A94A6] text-center">
            <div className="py-1 rounded bg-[#12141A] border border-[#232734]">Voice</div>
            <div className="py-1 rounded bg-[#12141A] border border-[#232734]">Vision</div>
            <div className="py-1 rounded bg-[#12141A] border border-[#232734]">Memory</div>
          </div>
        </div>

        {/* Interactive Orb State Controller */}
        <div className="sm:col-span-6 space-y-2.5">
          <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#8A94A6]">
            Toggle Kinetic Orb State
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {(["idle", "listening", "thinking", "speaking"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOrbState(st);
                }}
                className={`px-2.5 py-2 rounded-xl border font-mono-tech text-[10px] uppercase transition-colors ${
                  orbState === st
                    ? "bg-[#1A1D26] border-[#00E5FF] text-[#F0F4F8]"
                    : "bg-[#12141A] border-[#232734] text-[#8A94A6] hover:text-white"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-[#12141A] border border-[#232734] space-y-1 text-[10px] text-[#8A94A6]">
            <p className="text-[#F0F4F8] font-medium">10 Native HUD Screens</p>
            <p>Command Center · SSE Chat · CameraX ML Kit · Room Vault · Cloud Run FastAPI</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 1:1 Fidelity Mockup of LLM Reliability Ranking v2.0 */
function LlmBenchAuthenticUI() {
  const [family, setFamily] = useState<"All" | "Llama" | "Qwen" | "DeepSeek">("All");

  const rows = [
    { model: "qwen2.5:7b-instruct", fam: "Qwen", success: "94.2%", fault: "91.0%", status: "Stable" },
    { model: "llama3.1:8b-instruct", fam: "Llama", success: "91.8%", fault: "88.4%", status: "Stable" },
    { model: "deepseek-r1:7b", fam: "DeepSeek", success: "89.5%", fault: "84.2%", status: "Memory Guard" },
  ].filter((r) => family === "All" || r.fam === family);

  return (
    <div className="w-full h-full bg-[#090b10] text-slate-100 p-3.5 sm:p-4 flex flex-col justify-between select-none">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Cpu size={14} className="text-violet-400" />
          <span className="font-mono-tech text-[11px] font-semibold">
            LLM Reliability Matrix · 54 Models / 14 Families
          </span>
        </div>
        <div className="flex gap-1">
          {(["All", "Llama", "Qwen", "DeepSeek"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setFamily(f);
              }}
              className={`px-2 py-0.5 rounded font-mono-tech text-[9px] transition-colors ${
                family === f ? "bg-violet-500 text-white" : "bg-white/[0.06] text-slate-400"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5 my-2">
        {rows.map((r) => (
          <div
            key={r.model}
            className="grid grid-cols-12 items-center gap-2 px-3 py-2 rounded-lg bg-[#111520] border border-white/[0.06] font-mono-tech text-[10px]"
          >
            <span className="col-span-5 text-white truncate">{r.model}</span>
            <span className="col-span-2 text-emerald-300">{r.success}</span>
            <span className="col-span-2 text-cyan-300">{r.fault}</span>
            <span className="col-span-3 text-right text-violet-300 truncate">{r.status}</span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between font-mono-tech text-[10px] text-slate-400 pt-1 border-t border-white/10">
        <span>920+ Pytest Suite · OllamaMemoryError Guard</span>
        <span className="text-violet-300">MD · LaTeX · HTML · PDF</span>
      </div>
    </div>
  );
}

/* 1:1 Fidelity Mockup of E-Commerce Executive Insights Dashboard (Streamlit + Flask) */
function OlistStreamlitAuthenticUI() {
  const [page, setPage] = useState<"Overview" | "Categories" | "Risk">("Overview");

  return (
    <div className="w-full h-full bg-[#0e1117] text-slate-100 flex select-none">
      {/* Streamlit Sidebar */}
      <div className="hidden sm:flex w-40 bg-[#161b22] border-r border-white/10 p-3 flex-col justify-between shrink-0">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-amber-300 font-semibold text-[11px]">
            <BarChart3 size={13} />
            <span>Olist BI Suite</span>
          </div>
          <div className="space-y-1">
            {(["Overview", "Categories", "Risk"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPage(tab);
                }}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[10px] transition-colors ${
                  page === tab
                    ? "bg-amber-400/15 text-amber-200 border border-amber-400/30"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {tab === "Overview"
                  ? "Executive Overview"
                  : tab === "Categories"
                  ? "Sales & Products"
                  : "Customer & Risk"}
              </button>
            ))}
          </div>
        </div>
        <span className="font-mono-tech text-[9px] text-slate-500">Flask API :5000</span>
      </div>

      {/* Main Streamlit Panel */}
      <div className="flex-1 p-3.5 sm:p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-white">E-Commerce Executive Insights</p>
            <p className="font-mono-tech text-[9px] text-slate-400">
              Page: {page} · 25-Month Olist Dataset
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-mono-tech text-[9px]">
            <ShieldCheck size={10} /> 8 Endpoints
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-2">
          {[
            { k: "Total Revenue", v: "R$16M" },
            { k: "Total Orders", v: "99,441" },
            { k: "Avg Order Val", v: "R$160.99" },
            { k: "Review Score", v: "4.03 / 5" },
          ].map((kpi) => (
            <div key={kpi.k} className="p-2 rounded-lg bg-[#161b22] border border-white/10">
              <p className="text-[9px] text-slate-400">{kpi.k}</p>
              <p className="text-xs font-bold text-amber-200 mt-0.5">{kpi.v}</p>
            </div>
          ))}
        </div>

        <div className="p-2.5 rounded-xl bg-[#161b22] border border-white/10 flex items-center justify-between gap-2">
          <div className="space-y-0.5">
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-white">
              <Sparkles size={11} className="text-amber-300" />
              {page === "Overview"
                ? "Monthly Revenue & Category Velocity"
                : page === "Categories"
                ? "Top Revenue Categories & Seller Concentration"
                : "3 Delivery Risks · 3 Opportunities · 5 Actions"}
            </span>
            <p className="text-[9px] text-slate-400">
              Interactive Plotly charts + one-click python-docx Executive Brief export
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
