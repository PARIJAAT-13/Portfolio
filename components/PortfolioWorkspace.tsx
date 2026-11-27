"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PROJECTS, type ProjectItem } from "@/lib/portfolio-data";
import {
  CHAMBERS,
  isValidChamberId,
  type ChamberId,
  type CoreState,
} from "@/lib/chambers";
import { spatialAudio, type SpatialAudioSnapshot } from "@/lib/spatial-audio";
import { useVoiceCore } from "@/lib/useVoiceCore";
import CinematicVideoBackground, {
  type VideoPlaybackState,
} from "@/components/CinematicVideoBackground";
import BackgroundVideoToggle from "@/components/BackgroundVideoToggle";
import InteractiveAiCore from "@/components/InteractiveAiCore";
import SystemTelemetry from "@/components/SystemTelemetry";
import ScrollProgress from "@/components/ScrollProgress";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import ProjectsSection from "@/components/ProjectsSection";
import ExperienceSection from "@/components/ExperienceSection";
import SkillsSection from "@/components/SkillsSection";
import ServicesSection from "@/components/ServicesSection";
import CertificationsSection from "@/components/CertificationsSection";
import AchievementsSection from "@/components/AchievementsSection";
import ContactSection from "@/components/ContactSection";
import NeuralCommandPalette from "@/components/NeuralCommandPalette";

export default function PortfolioWorkspace() {
  const [activeChamber, setActiveChamber] = useState<ChamberId>("home");
  const [focusedProjectId, setFocusedProjectId] = useState<string | null>(null);
  const [visitedChambers, setVisitedChambers] = useState<ChamberId[]>(["home"]);
  const [commandOpen, setCommandOpen] = useState(false);

  // Quantized Hero scroll emergence step (0 | 0.25 | 0.5 | 1) — prevents 60fps React tree rerenders on scroll
  const [heroEmergenceStep, setHeroEmergenceStep] = useState<number>(0);

  // Independent Background Video Controls
  const [videoState, setVideoState] = useState<VideoPlaybackState>("paused");
  const [videoMuted, setVideoMuted] = useState<boolean>(true);
  const [videoVolume, setVideoVolume] = useState<number>(1);
  const [soundBlocked, setSoundBlocked] = useState<boolean>(false);

  const backgroundVideoRef = useRef<HTMLVideoElement | null>(null);
  const userPausedRef = useRef(false);
  const userMutedRef = useRef(false);

  // Real-time Spatial Audio State
  const [audioSnap, setAudioSnap] = useState<SpatialAudioSnapshot>(() =>
    spatialAudio.getSnapshot()
  );

  // Core Kinetic State Machine
  const [isAwakening, setIsAwakening] = useState<boolean>(false);
  const [isStandby, setIsStandby] = useState<boolean>(false);
  const [isTransitioningState, setIsTransitioningState] = useState<boolean>(false);
  const [hoveredAzimuth, setHoveredAzimuth] = useState<number | null>(null);

  const awakenTimerRef = useRef<number | null>(null);
  const scrollAwakenTriggeredRef = useRef<boolean>(false);
  const activeChamberRef = useRef<ChamberId>("home");
  const lastScrollSoundRef = useRef<number>(0);

  useEffect(() => {
    activeChamberRef.current = activeChamber;
  }, [activeChamber]);

  useEffect(() => {
    return spatialAudio.subscribe(setAudioSnap);
  }, []);

  useEffect(() => {
    return () => {
      if (awakenTimerRef.current !== null) {
        window.clearTimeout(awakenTimerRef.current);
      }
    };
  }, []);

  const triggerAwakeningPulse = useCallback(() => {
    if (awakenTimerRef.current !== null) {
      window.clearTimeout(awakenTimerRef.current);
    }
    setIsAwakening(true);
    awakenTimerRef.current = window.setTimeout(() => {
      setIsAwakening(false);
      awakenTimerRef.current = null;
    }, 950);
  }, []);

  const activeIndex = Math.max(
    0,
    CHAMBERS.findIndex((c) => c.id === activeChamber)
  );
  const activeMeta = CHAMBERS[activeIndex] || CHAMBERS[0];

  const navigateToChamber = useCallback(
    (id: ChamberId) => {
      const prevMeta = CHAMBERS.find((c) => c.id === activeChamberRef.current);
      const targetMeta = CHAMBERS.find((c) => c.id === id);

      if (targetMeta && prevMeta && prevMeta.id !== targetMeta.id) {
        spatialAudio.playNavigate(targetMeta.spatialPan, prevMeta.spatialPan);
      }

      if (activeChamberRef.current === "home" && id !== "home") {
        triggerAwakeningPulse();
      }

      setIsStandby(false);
      setFocusedProjectId(null);
      setVisitedChambers((prev) => (prev.includes(id) ? prev : [...prev, id]));
      setActiveChamber(id);
      setIsTransitioningState(true);
      setTimeout(() => setIsTransitioningState(false), 600);

      if (typeof window !== "undefined") {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        } else if (id === "home") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        const targetHash = id === "home" ? window.location.pathname : `#${id}`;
        window.history.replaceState(null, "", targetHash);
      }
    },
    [triggerAwakeningPulse]
  );

  const openProjectSystem = useCallback(
    (project: ProjectItem | null, pan = 0) => {
      if (!project) {
        setFocusedProjectId(null);
        spatialAudio.playProjectExit();
        return;
      }

      const projIdx = PROJECTS.findIndex((p) => p.id === project.id);
      setIsStandby(false);
      spatialAudio.playProjectEnter(pan, projIdx >= 0 ? projIdx : 0);
      setVisitedChambers((prev) =>
        prev.includes("work") ? prev : [...prev, "work"]
      );
      setFocusedProjectId(project.id);
      setActiveChamber("work");
    },
    []
  );

  const voice = useVoiceCore({
    onNavigateChamber: (id) => navigateToChamber(id),
    onSelectProject: (proj) => openProjectSystem(proj, 0),
  });

  // Real-time AI Core State across all 8 states
  const coreState: CoreState = useMemo(() => {
    if (isStandby) return "shutdown";
    if (voice.status === "processing") return "processing";
    if (voice.status === "listening" || voice.status === "requesting") {
      return "listening";
    }
    if (isAwakening) return "awakening";
    if (isTransitioningState) return "transitioning";
    if (focusedProjectId !== null || hoveredAzimuth !== null) return "active";
    if (activeChamber !== "home" || heroEmergenceStep >= 0.5) return "exploring";
    return "idle";
  }, [
    activeChamber,
    focusedProjectId,
    heroEmergenceStep,
    hoveredAzimuth,
    isAwakening,
    isStandby,
    isTransitioningState,
    voice.status,
  ]);

  const targetAzimuthDeg =
    hoveredAzimuth !== null ? hoveredAzimuth : activeMeta.azimuthDeg;

  const focusedProjectTitle = useMemo(() => {
    if (!focusedProjectId) return undefined;
    return PROJECTS.find((p) => p.id === focusedProjectId)?.title;
  }, [focusedProjectId]);

  const handleHoverAzimuth = useCallback(
    (deg: number | null, pan = 0, el?: HTMLElement | null) => {
      setHoveredAzimuth(deg);
      if (deg !== null) {
        spatialAudio.playFocus(el ?? pan);
      }
    },
    []
  );

  const handleToggleStandby = useCallback(() => {
    setIsStandby((prev) => {
      const next = !prev;
      spatialAudio.playStandby(next);
      if (!next) {
        triggerAwakeningPulse();
      }
      return next;
    });
  }, [triggerAwakeningPulse]);

  const handleOpenCommand = useCallback(() => {
    setCommandOpen((prev) => {
      const next = !prev;
      spatialAudio.playMenuToggle(next);
      return next;
    });
  }, []);

  // Independent Background Video Play/Pause & Video Audio Mute Handlers
  const handleToggleBackgroundVideo = useCallback(() => {
    const video = backgroundVideoRef.current;
    if (!video) return;

    if (video.paused || video.ended) {
      userPausedRef.current = false;
      video.playsInline = true;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setVideoState("playing"))
          .catch(() => setVideoState("paused"));
      }
    } else {
      userPausedRef.current = true;
      video.pause();
    }
    spatialAudio.playConfirm(0.75);
  }, []);

  const handleToggleVideoMute = useCallback(() => {
    const video = backgroundVideoRef.current;
    if (!video) return;

    const nextMuted = !video.muted;
    video.muted = nextMuted;
    video.defaultMuted = nextMuted;
    userMutedRef.current = nextMuted;
    if (!nextMuted) {
      video.volume = videoVolume > 0 ? videoVolume : 1;
      if (video.volume === 0) setVideoVolume(1);
    }
    setVideoMuted(nextMuted);
    spatialAudio.playConfirm(0.8);
  }, [videoVolume]);

  const handleVideoVolumeChange = useCallback((vol: number) => {
    const video = backgroundVideoRef.current;
    if (!video) return;
    setVideoVolume(vol);
    if (vol > 0 && video.muted) {
      video.muted = false;
      userMutedRef.current = false;
      setVideoMuted(false);
      setSoundBlocked(false);
    }
    video.volume = vol;
  }, []);

  const handleEnableSound = useCallback(() => {
    const video = backgroundVideoRef.current;
    if (!video) return;
    video.muted = false;
    video.defaultMuted = false;
    userMutedRef.current = false;
    video.volume = 1;
    setVideoMuted(false);
    setVideoVolume(1);
    setSoundBlocked(false);
    if (video.paused) {
      void video.play().catch(() => {});
    }
    spatialAudio.playConfirm(0.5);
  }, []);

  // Reconcile deep-link #hash navigation cleanly after mount
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (isValidChamberId(hash)) {
        setActiveChamber(hash);
        setVisitedChambers((prev) =>
          prev.includes(hash) ? prev : [...prev, hash]
        );
        const el = document.getElementById(hash);
        if (el) {
          setTimeout(() => el.scrollIntoView({ behavior: "auto", block: "start" }), 100);
        }
      }
    };
    const timer = window.setTimeout(syncFromHash, 80);
    window.addEventListener("hashchange", syncFromHash);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", syncFromHash);
    };
  }, []);

  // Keyboard Navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        handleOpenCommand();
        return;
      }

      if (commandOpen) return;

      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "Escape" && focusedProjectId) {
        e.preventDefault();
        openProjectSystem(null);
        return;
      }

      if (e.key === "ArrowRight") {
        if (focusedProjectId) {
          e.preventDefault();
          const curIdx = PROJECTS.findIndex((p) => p.id === focusedProjectId);
          if (curIdx >= 0) {
            const next = PROJECTS[(curIdx + 1) % PROJECTS.length];
            spatialAudio.playStep(1, 0.25);
            openProjectSystem(next, 0.25);
          }
          return;
        }
        e.preventDefault();
        const nextIdx = activeIndex + 1;
        if (CHAMBERS[nextIdx]) navigateToChamber(CHAMBERS[nextIdx].id);
      } else if (e.key === "ArrowLeft") {
        if (focusedProjectId) {
          e.preventDefault();
          const curIdx = PROJECTS.findIndex((p) => p.id === focusedProjectId);
          if (curIdx >= 0) {
            const prev = PROJECTS[(curIdx - 1 + PROJECTS.length) % PROJECTS.length];
            spatialAudio.playStep(-1, -0.25);
            openProjectSystem(prev, -0.25);
          }
          return;
        }
        e.preventDefault();
        const prevIdx = activeIndex - 1;
        if (CHAMBERS[prevIdx]) navigateToChamber(CHAMBERS[prevIdx].id);
      } else if (/^[1-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const idx = Number(e.key) - 1;
        if (CHAMBERS[idx]) navigateToChamber(CHAMBERS[idx].id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    commandOpen,
    focusedProjectId,
    handleOpenCommand,
    navigateToChamber,
    openProjectSystem,
    activeIndex,
  ]);

  // Lightweight RAF-throttled scroll tracker — updates React state ONLY on coarse threshold changes
  useEffect(() => {
    const heroEl = document.getElementById("home");
    const sectionIds = CHAMBERS.map((c) => c.id);
    let rafId = 0;

    const evaluateScroll = () => {
      rafId = 0;
      const now = performance.now();

      if (heroEl) {
        const heroH = heroEl.offsetHeight || window.innerHeight;
        const rawProg = Math.max(0, Math.min(1, window.scrollY / Math.max(1, heroH * 0.75)));
        const quantized =
          rawProg >= 0.75 ? 1 : rawProg >= 0.35 ? 0.5 : rawProg >= 0.12 ? 0.25 : 0;
        setHeroEmergenceStep((prev) => (prev === quantized ? prev : quantized));

        if (rawProg >= 0.35 && !scrollAwakenTriggeredRef.current) {
          scrollAwakenTriggeredRef.current = true;
          if (now - lastScrollSoundRef.current > 350) {
            lastScrollSoundRef.current = now;
            spatialAudio.playScrollTransition(-0.4, 0, 1);
          }
        } else if (rawProg < 0.15) {
          scrollAwakenTriggeredRef.current = false;
        }
      }

      let bestId: ChamberId = activeChamberRef.current;
      let bestVisibility = -1;

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const visibleH =
          Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
        if (visibleH > bestVisibility) {
          bestVisibility = visibleH;
          bestId = id as ChamberId;
        }
      }

      if (bestId !== activeChamberRef.current) {
        const prevIdx = CHAMBERS.findIndex((c) => c.id === activeChamberRef.current);
        const nextIdx = CHAMBERS.findIndex((c) => c.id === bestId);
        const prevMeta = CHAMBERS[prevIdx];
        const nextMeta = CHAMBERS[nextIdx];
        if (prevMeta && nextMeta) {
          if (now - lastScrollSoundRef.current > 350) {
            lastScrollSoundRef.current = now;
            const dir = nextIdx > prevIdx ? 1 : -1;
            spatialAudio.playScrollTransition(
              nextMeta.spatialPan,
              prevMeta.spatialPan,
              dir as 1 | -1
            );
          }
        }
        setActiveChamber(bestId);
        setVisitedChambers((prev) =>
          prev.includes(bestId) ? prev : [...prev, bestId]
        );
        if (typeof window !== "undefined") {
          const targetHash = bestId === "home" ? window.location.pathname : `#${bestId}`;
          window.history.replaceState(null, "", targetHash);
        }
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(evaluateScroll);
    };

    evaluateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const showAwakenedChrome = activeChamber !== "home" || heroEmergenceStep >= 0.5;

  return (
    <div className="relative bg-black text-[#f5f5f5] overflow-x-clip">
      {/* Persistent Layer 1: Continuous Video Background */}
      <CinematicVideoBackground
        videoRef={backgroundVideoRef}
        userPausedRef={userPausedRef}
        userMutedRef={userMutedRef}
        playbackState={videoState}
        activeChamberIndex={activeIndex}
        emergenceStep={heroEmergenceStep}
        onStateChange={setVideoState}
        onMutedChange={setVideoMuted}
        onVolumeChange={setVideoVolume}
        onAutoplaySoundBlocked={setSoundBlocked}
      />

      {/* Persistent Layer 2: Procedural AI Core */}
      <InteractiveAiCore
        coreState={coreState}
        activeChamber={activeChamber}
        targetAzimuthDeg={targetAzimuthDeg}
        voiceAmplitude={voice.amplitude}
        isProjectFocused={focusedProjectId !== null}
        emergenceProgress={heroEmergenceStep}
      />

      {/* Spatial Wayfinding UI */}
      <ScrollProgress />
      <CustomCursor />
      <Navbar
        activeChamber={activeChamber}
        coreState={coreState}
        showNavRail={showAwakenedChrome}
        voiceStatus={voice.status}
        voiceTranscript={voice.transcript}
        voiceLastMatched={voice.lastMatched}
        voiceNote={voice.statusNote}
        onNavigate={(id) => navigateToChamber(id)}
        onHoverAzimuth={handleHoverAzimuth}
        onOpenCommand={handleOpenCommand}
        onToggleVoice={voice.toggleVoice}
        onDismissVoiceNote={voice.dismissNote}
      />

      {/* Bottom-Left Genuine Telemetry */}
      <SystemTelemetry
        coreState={coreState}
        activeChamber={activeChamber}
        focusedProjectTitle={focusedProjectTitle}
        visitedCount={visitedChambers.length}
        spatialAudioEnabled={audioSnap.enabled && !audioSnap.muted}
        voiceStatus={voice.status}
        voiceAmplitude={voice.amplitude}
        visible={showAwakenedChrome}
        onToggleStandby={handleToggleStandby}
      />

      {/* Bottom-Right Independent Video Playback & Audio Controls */}
      <BackgroundVideoToggle
        playbackState={videoState}
        isMuted={videoMuted}
        volume={videoVolume}
        soundBlocked={soundBlocked}
        onEnableSound={handleEnableSound}
        onTogglePlayPause={handleToggleBackgroundVideo}
        onToggleMute={handleToggleVideoMute}
        onVolumeChange={handleVideoVolumeChange}
      />

      {/* Continuous document-flow sections */}
      <main className="relative z-10">
        <HeroSection onNavigate={(id) => navigateToChamber(id)} />

        <section id="about" data-chamber="about" className="scroll-mt-16">
          <AboutSection />
        </section>

        <section id="work" data-chamber="work" className="scroll-mt-16">
          <ProjectsSection
            focusedProjectId={focusedProjectId}
            onFocusProject={openProjectSystem}
            onHoverAzimuth={handleHoverAzimuth}
          />
        </section>

        <section id="experience" data-chamber="experience" className="scroll-mt-16">
          <ExperienceSection onNavigate={(id) => navigateToChamber(id)} />
        </section>

        <section id="skills" data-chamber="skills" className="scroll-mt-16">
          <SkillsSection
            onSelectProject={(proj) => openProjectSystem(proj, 0.45)}
          />
        </section>

        <section id="services" data-chamber="services" className="scroll-mt-16">
          <ServicesSection onNavigate={(id) => navigateToChamber(id)} />
        </section>

        <section id="certifications" data-chamber="certifications" className="scroll-mt-16">
          <CertificationsSection />
        </section>

        <section id="achievements" data-chamber="achievements" className="scroll-mt-16">
          <AchievementsSection
            onSelectProject={(proj) => openProjectSystem(proj, 0.25)}
          />
        </section>

        <section id="contact" data-chamber="contact" className="scroll-mt-16">
          <ContactSection onNavigate={(id) => navigateToChamber(id)} />
        </section>

        <Footer onNavigate={(id) => navigateToChamber(id)} />
      </main>

      <NeuralCommandPalette
        open={commandOpen}
        onClose={() => {
          setCommandOpen(false);
          spatialAudio.playMenuToggle(false);
        }}
        onSelectProject={(proj) => openProjectSystem(proj, 0)}
        onNavigateChamber={(id) => navigateToChamber(id)}
      />
    </div>
  );
}
