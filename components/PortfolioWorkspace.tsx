"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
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
import ChamberStage from "@/components/ChamberStage";
import ScrollProgress from "@/components/ScrollProgress";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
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

  // Scroll emergence progress across Hero runway (0 = pure video open -> 1 = interface awakened)
  const [heroEmergence, setHeroEmergence] = useState<number>(0);

  // Independent Background Video Controls
  const [videoState, setVideoState] = useState<VideoPlaybackState>("paused");
  const [videoMuted, setVideoMuted] = useState<boolean>(true);
  const backgroundVideoRef = useRef<HTMLVideoElement | null>(null);
  const userPausedRef = useRef(false);

  // Real-time Spatial Audio State
  const [audioSnap, setAudioSnap] = useState<SpatialAudioSnapshot>(() =>
    spatialAudio.getSnapshot()
  );

  // Core Kinetic State Machine
  const [isAwakening, setIsAwakening] = useState<boolean>(false);
  const [isStandby, setIsStandby] = useState<boolean>(false);
  const [isTransitioningState, setIsTransitioningState] = useState<boolean>(false);
  const [hoveredAzimuth, setHoveredAzimuth] = useState<number | null>(null);

  const isTransitioningRef = useRef(false);
  const boundaryRestAtRef = useRef<number>(0);
  const activeChamberRef = useRef<ChamberId>("home");
  const awakenTimerRef = useRef<number | null>(null);
  const scrollAwakenTriggeredRef = useRef<boolean>(false);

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
    (id: ChamberId, viaScroll?: -1 | 1) => {
      const prevMeta = CHAMBERS.find((c) => c.id === activeChamberRef.current);
      const targetMeta = CHAMBERS.find((c) => c.id === id);

      if (targetMeta && prevMeta && prevMeta.id !== targetMeta.id) {
        if (viaScroll) {
          spatialAudio.playScrollTransition(
            targetMeta.spatialPan,
            prevMeta.spatialPan,
            viaScroll
          );
        } else {
          spatialAudio.playNavigate(targetMeta.spatialPan, prevMeta.spatialPan);
        }
      }

      if (activeChamberRef.current === "home" && id !== "home") {
        triggerAwakeningPulse();
      }
      if (id === "home") {
        setHeroEmergence(0);
        scrollAwakenTriggeredRef.current = false;
      }

      setIsStandby(false);
      setFocusedProjectId(null);
      setVisitedChambers((prev) => (prev.includes(id) ? prev : [...prev, id]));

      setActiveChamber((prev) => {
        if (prev === id) return prev;
        isTransitioningRef.current = true;
        setIsTransitioningState(true);
        return id;
      });

      if (typeof window !== "undefined") {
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

      setActiveChamber((prev) => {
        if (prev === "work") return prev;
        isTransitioningRef.current = true;
        setIsTransitioningState(true);
        return "work";
      });

      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", "#work");
      }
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
    if (activeChamber !== "home" || heroEmergence >= 0.35) return "exploring";
    return "idle";
  }, [
    activeChamber,
    focusedProjectId,
    heroEmergence,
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

  const stepChamber = useCallback(
    (delta: 1 | -1, viaScroll?: -1 | 1) => {
      const nextIdx = activeIndex + delta;
      if (nextIdx >= 0 && nextIdx < CHAMBERS.length) {
        navigateToChamber(CHAMBERS[nextIdx].id, viaScroll);
      }
    },
    [activeIndex, navigateToChamber]
  );

  const handleScrollAwaken = useCallback(() => {
    if (typeof window === "undefined") return;
    spatialAudio.playConfirm(0);
    window.scrollTo({
      top: Math.max(240, window.innerHeight * 0.72),
      behavior: "smooth",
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
    if (!nextMuted) {
      video.volume = 1;
    }
    setVideoMuted(nextMuted);
    spatialAudio.playConfirm(0.8);
  }, []);

  // Reconcile deep-link #hash navigation cleanly after mount without hydration mismatch
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (isValidChamberId(hash)) {
        setActiveChamber(hash);
        setVisitedChambers((prev) =>
          prev.includes(hash) ? prev : [...prev, hash]
        );
      }
    };
    const timer = window.setTimeout(syncFromHash, 0);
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
        stepChamber(1);
      } else if (e.key === "ArrowLeft") {
        if (focusedProjectId) {
          e.preventDefault();
          const curIdx = PROJECTS.findIndex((p) => p.id === focusedProjectId);
          if (curIdx >= 0) {
            const prev =
              PROJECTS[(curIdx - 1 + PROJECTS.length) % PROJECTS.length];
            spatialAudio.playStep(-1, -0.25);
            openProjectSystem(prev, -0.25);
          }
          return;
        }
        e.preventDefault();
        stepChamber(-1);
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
    stepChamber,
  ]);

  // Continuous Scroll-Driven Hero Emergence + Boundary-Debounced Chamber Stepping
  useEffect(() => {
    const onScroll = () => {
      boundaryRestAtRef.current = performance.now();

      if (activeChamberRef.current === "home" && !isTransitioningRef.current) {
        const runway = Math.max(120, window.innerHeight * 0.72);
        const progress = Math.max(0, Math.min(1, window.scrollY / runway));
        setHeroEmergence(progress);

        // Subtle awakening cue when crossing initial emergence threshold
        if (progress >= 0.35 && !scrollAwakenTriggeredRef.current) {
          scrollAwakenTriggeredRef.current = true;
          spatialAudio.playScrollTransition(-0.4, 0, 1);
        } else if (progress < 0.15) {
          scrollAwakenTriggeredRef.current = false;
        }

        // Complete emergence glides seamlessly into About / interactive stage
        if (progress >= 0.88) {
          navigateToChamber("about", 1);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (
        activeChamberRef.current === "home" ||
        commandOpen ||
        focusedProjectId !== null ||
        isTransitioningRef.current
      ) {
        return;
      }
      if (Math.abs(e.deltaY) < 28) return;

      const target = e.target as HTMLElement | null;
      if (target?.closest(".overflow-x-auto, .overflow-y-auto")) return;

      const doc = document.documentElement;
      const atTop = window.scrollY <= 4;
      const atBottom =
        window.scrollY + window.innerHeight >= doc.scrollHeight - 4;
      const settledMs = performance.now() - boundaryRestAtRef.current;

      if (settledMs < 240) return;

      if (e.deltaY > 36 && atBottom && activeIndex < CHAMBERS.length - 1) {
        stepChamber(1, 1);
      } else if (e.deltaY < -36 && atTop && activeIndex > 0) {
        stepChamber(-1, -1);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
    };
  }, [activeIndex, commandOpen, focusedProjectId, navigateToChamber, stepChamber]);

  const handleChamberExitComplete = () => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    boundaryRestAtRef.current = performance.now();
    window.setTimeout(() => {
      isTransitioningRef.current = false;
      setIsTransitioningState(false);
    }, 200);
  };

  const showAwakenedChrome = activeChamber !== "home" || heroEmergence >= 0.35;

  return (
    <div className="relative min-h-[100dvh] bg-black text-[#f5f5f5] overflow-x-clip">
      {/* Persistent Layer 1: Continuous Video + Scroll-Synchronized Atmosphere */}
      <CinematicVideoBackground
        videoRef={backgroundVideoRef}
        userPausedRef={userPausedRef}
        playbackState={videoState}
        isMuted={videoMuted}
        activeChamberIndex={activeIndex}
        emergenceProgress={heroEmergence}
        onStateChange={setVideoState}
        onMutedChange={setVideoMuted}
      />

      {/* Persistent Layer 2: Procedural Eigen-Manifold AI Core Emerging with Scroll */}
      <InteractiveAiCore
        coreState={coreState}
        activeChamber={activeChamber}
        targetAzimuthDeg={targetAzimuthDeg}
        voiceAmplitude={voice.amplitude}
        isProjectFocused={focusedProjectId !== null}
        emergenceProgress={heroEmergence}
      />

      {/* Persistent Layer 3: Subtle Ambient Texture */}
      <div aria-hidden="true" className="noise-overlay" />

      {/* Spatial Wayfinding UI (Nav Rail & Telemetry emerge smoothly as user scrolls past clean Hero) */}
      <ScrollProgress activeIndex={activeIndex} />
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

      {/* Bottom-Left Genuine Telemetry (Emerges gently on scroll) */}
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

      {/* Bottom-Right Independent Video Playback & Video Audio Controls */}
      <BackgroundVideoToggle
        playbackState={videoState}
        isMuted={videoMuted}
        onTogglePlayPause={handleToggleBackgroundVideo}
        onToggleMute={handleToggleVideoMute}
      />

      {/* Active Interactive Stage Over Continuous Video */}
      <main className="relative z-10">
        <AnimatePresence
          mode="wait"
          initial={false}
          onExitComplete={handleChamberExitComplete}
        >
          {activeChamber === "home" && (
            <ChamberStage key="home" chamberId="home">
              <HeroSection
                emergenceProgress={heroEmergence}
                onNavigate={(id) => navigateToChamber(id)}
                onScrollAwaken={handleScrollAwaken}
              />
            </ChamberStage>
          )}

          {activeChamber === "about" && (
            <ChamberStage key="about" chamberId="about">
              <AboutSection />
            </ChamberStage>
          )}

          {activeChamber === "work" && (
            <ChamberStage key="work" chamberId="work">
              <ProjectsSection
                focusedProjectId={focusedProjectId}
                onFocusProject={openProjectSystem}
                onHoverAzimuth={handleHoverAzimuth}
              />
            </ChamberStage>
          )}

          {activeChamber === "experience" && (
            <ChamberStage key="experience" chamberId="experience">
              <ExperienceSection onNavigate={(id) => navigateToChamber(id)} />
            </ChamberStage>
          )}

          {activeChamber === "skills" && (
            <ChamberStage key="skills" chamberId="skills">
              <SkillsSection
                onSelectProject={(proj) => openProjectSystem(proj, 0.45)}
              />
            </ChamberStage>
          )}

          {activeChamber === "services" && (
            <ChamberStage key="services" chamberId="services">
              <ServicesSection onNavigate={(id) => navigateToChamber(id)} />
            </ChamberStage>
          )}

          {activeChamber === "certifications" && (
            <ChamberStage key="certifications" chamberId="certifications">
              <CertificationsSection />
            </ChamberStage>
          )}

          {activeChamber === "achievements" && (
            <ChamberStage key="achievements" chamberId="achievements">
              <AchievementsSection
                onSelectProject={(proj) => openProjectSystem(proj, 0.25)}
              />
            </ChamberStage>
          )}

          {activeChamber === "contact" && (
            <ChamberStage key="contact" chamberId="contact">
              <ContactSection onNavigate={(id) => navigateToChamber(id)} />
            </ChamberStage>
          )}
        </AnimatePresence>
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
