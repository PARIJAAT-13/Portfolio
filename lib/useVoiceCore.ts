"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CHAMBERS, type ChamberId } from "@/lib/chambers";
import { PROJECTS, type ProjectItem } from "@/lib/portfolio-data";
import { spatialAudio } from "@/lib/spatial-audio";

export type VoiceModeStatus =
  | "off"
  | "requesting"
  | "listening"
  | "processing"
  | "unsupported"
  | "denied";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

interface UseVoiceCoreOptions {
  onNavigateChamber: (id: ChamberId) => void;
  onSelectProject: (project: ProjectItem) => void;
  onCommandFeedback?: (label: string) => void;
}

function getSpeechCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function useVoiceCore({
  onNavigateChamber,
  onSelectProject,
  onCommandFeedback,
}: UseVoiceCoreOptions) {
  const [status, setStatus] = useState<VoiceModeStatus>("off");
  const [supported] = useState<boolean>(() => Boolean(getSpeechCtor()));
  const [transcript, setTranscript] = useState<string>("");
  const [lastMatched, setLastMatched] = useState<string>("");
  const [statusNote, setStatusNote] = useState<string>("");
  const [amplitude, setAmplitude] = useState<number>(0);

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number>(0);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const activeRef = useRef<boolean>(false);

  const teardownMedia = useCallback(() => {
    activeRef.current = false;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        void audioCtxRef.current.close();
      } catch {
        // Ignore close errors
      }
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    setAmplitude(0);
  }, []);

  const stopVoice = useCallback(() => {
    teardownMedia();
    setStatus("off");
    setStatusNote("");
    spatialAudio.playVoiceCue("end");
  }, [teardownMedia]);

  const parseVoiceCommand = useCallback(
    (raw: string): boolean => {
      const normalized = raw.toLowerCase().trim();
      if (!normalized) return false;

      if (
        normalized.includes("stop listening") ||
        normalized.includes("voice off") ||
        normalized.includes("close voice")
      ) {
        setLastMatched("Voice Standby");
        stopVoice();
        return true;
      }

      // Direct match to a specific project title
      for (const proj of PROJECTS) {
        const key = proj.title.toLowerCase().split(" ")[0].replace(/[^a-z0-9]/g, "");
        if (
          normalized.includes(proj.title.toLowerCase()) ||
          (key.length >= 5 && normalized.includes(key))
        ) {
          setStatus("processing");
          setLastMatched(`Project · ${proj.title}`);
          spatialAudio.playVoiceCue("match");
          onSelectProject(proj);
          onCommandFeedback?.(`Project: ${proj.title}`);
          window.setTimeout(() => {
            if (activeRef.current) setStatus("listening");
          }, 550);
          return true;
        }
      }

      // Match to any of the 9 portfolio sections
      const aliases: Record<ChamberId, string[]> = {
        home: ["home", "return home", "core", "start", "aperture"],
        about: ["about", "who are you", "bio", "identity", "intro", "yourself"],
        work: ["project", "projects", "work", "portfolio", "systems"],
        experience: ["experience", "internship", "internships", "career", "flyrank"],
        skills: ["skill", "skills", "stack", "tech", "technologies", "ecosystem"],
        services: ["service", "services", "offer", "solutions", "build", "hire"],
        certifications: ["certification", "certifications", "certificate", "credentials"],
        achievements: ["achievement", "achievements", "award", "awards", "recognition", "honors"],
        contact: ["contact", "email", "reach", "connect", "whatsapp", "talk"],
      };

      for (const chamber of CHAMBERS) {
        const terms = aliases[chamber.id];
        if (terms.some((t) => normalized.includes(t))) {
          setStatus("processing");
          setLastMatched(`Module ${chamber.code} · ${chamber.shortLabel}`);
          spatialAudio.playVoiceCue("match");
          onNavigateChamber(chamber.id);
          onCommandFeedback?.(`Opened ${chamber.shortLabel}`);
          window.setTimeout(() => {
            if (activeRef.current) setStatus("listening");
          }, 550);
          return true;
        }
      }

      setStatusNote(`Unrecognized phrase: "${raw.trim()}" — try "Open Projects" or "Show Skills".`);
      return false;
    },
    [onCommandFeedback, onNavigateChamber, onSelectProject, stopVoice]
  );

  const startVoice = useCallback(async () => {
    if (typeof window === "undefined") return;
    const SpeechCtor = getSpeechCtor();

    if (!SpeechCtor || !navigator.mediaDevices?.getUserMedia) {
      setStatus("unsupported");
      setStatusNote(
        "Voice command recognition requires a Chromium/WebKit browser with Web Speech API support. Navigation & ⌘K remain fully active."
      );
      return;
    }

    teardownMedia();
    setStatus("requesting");
    setStatusNote("Requesting explicit microphone permission...");
    setTranscript("");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.72;
        source.connect(analyser);
        audioCtxRef.current = ctx;
        analyserRef.current = analyser;

        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          if (!analyserRef.current || !activeRef.current) return;
          analyserRef.current.getByteTimeDomainData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) {
            const v = (data[i] - 128) / 128;
            sum += v * v;
          }
          const rms = Math.min(1, Math.sqrt(sum / data.length) * 3.8);
          setAmplitude(rms);
          rafRef.current = requestAnimationFrame(tick);
        };
        activeRef.current = true;
        rafRef.current = requestAnimationFrame(tick);
      } else {
        activeRef.current = true;
      }

      const recognition = new SpeechCtor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onresult = (event) => {
        let livePhrase = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          const text = res[0]?.transcript || "";
          livePhrase += text;
          if (res.isFinal) {
            setTranscript(text.trim());
            parseVoiceCommand(text);
          }
        }
        if (livePhrase.trim()) {
          setTranscript(livePhrase.trim());
        }
      };

      recognition.onerror = (event) => {
        const err = event.error || "";
        if (err === "not-allowed" || err === "service-not-allowed") {
          teardownMedia();
          setStatus("denied");
          setStatusNote("Microphone access was denied. Enable mic access to use voice commands.");
        } else if (err === "no-speech") {
          setStatusNote("Listening for commands — say \"Open Projects\" or \"Return Home\".");
        }
      };

      recognition.onend = () => {
        if (activeRef.current) {
          teardownMedia();
          setStatus("off");
          setStatusNote("Voice session ended.");
        }
      };

      recognition.start();
      recognitionRef.current = recognition;
      setStatus("listening");
      setStatusNote(
        "Mic active · Say \"Open Projects\", \"Explore About\", \"Show Skills\", or \"Return Home\"."
      );
      spatialAudio.playVoiceCue("start");
    } catch {
      teardownMedia();
      setStatus("denied");
      setStatusNote("Microphone permission denied or unavailable. Use spatial navigation or ⌘K.");
    }
  }, [parseVoiceCommand, teardownMedia]);

  const toggleVoice = useCallback(() => {
    if (status === "listening" || status === "processing" || status === "requesting") {
      stopVoice();
    } else {
      void startVoice();
    }
  }, [startVoice, status, stopVoice]);

  useEffect(() => {
    return () => {
      teardownMedia();
    };
  }, [teardownMedia]);

  return {
    status,
    supported,
    transcript,
    lastMatched,
    statusNote,
    amplitude,
    toggleVoice,
    stopVoice,
    dismissNote: () => {
      setStatusNote("");
      if (status === "unsupported" || status === "denied") {
        setStatus("off");
      }
    },
  };
}
