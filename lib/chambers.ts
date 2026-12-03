import type { Transition, Variants } from "framer-motion";

export type ChamberId =
  | "home"
  | "about"
  | "work"
  | "experience"
  | "skills"
  | "services"
  | "certifications"
  | "achievements"
  | "contact";

export type CoreState =
  | "awakening"
  | "idle"
  | "listening"
  | "processing"
  | "exploring"
  | "transitioning"
  | "active"
  | "shutdown";

export interface ChamberMeta {
  id: ChamberId;
  code: string;
  shortLabel: string;
  label: string;
  subtitle: string;
  /** Azimuth angle (degrees) for AI Core vector orientation & orbital resonance */
  azimuthDeg: number;
  /** Stereo pan (-0.75 to +0.75) for spatialized Web Audio feedback */
  spatialPan: number;
}

export const CHAMBERS: ChamberMeta[] = [
  {
    id: "home",
    code: "00",
    shortLabel: "Home",
    label: "Core Aperture",
    subtitle: "Central AI Interface",
    azimuthDeg: -90,
    spatialPan: 0,
  },
  {
    id: "about",
    code: "01",
    shortLabel: "About",
    label: "Identity Matrix",
    subtitle: "Narrative & Focus",
    azimuthDeg: -65,
    spatialPan: -0.65,
  },
  {
    id: "work",
    code: "02",
    shortLabel: "Projects",
    label: "Orbital Nexus",
    subtitle: "10 Deployed Systems",
    azimuthDeg: -35,
    spatialPan: -0.42,
  },
  {
    id: "experience",
    code: "03",
    shortLabel: "Experience",
    label: "Chronology Trajectory",
    subtitle: "5 Internships",
    azimuthDeg: -10,
    spatialPan: -0.2,
  },
  {
    id: "skills",
    code: "04",
    shortLabel: "Skills",
    label: "Ecosystem Topology",
    subtitle: "Connected Stack Graph",
    azimuthDeg: 18,
    spatialPan: 0.1,
  },
  {
    id: "services",
    code: "05",
    shortLabel: "Services",
    label: "Solution Architecture",
    subtitle: "AI & Web Scope",
    azimuthDeg: 45,
    spatialPan: 0.3,
  },
  {
    id: "certifications",
    code: "06",
    shortLabel: "Certifications",
    label: "Credential Folios",
    subtitle: "9 Verified Records",
    azimuthDeg: 72,
    spatialPan: 0.5,
  },
  {
    id: "achievements",
    code: "07",
    shortLabel: "Achievements",
    label: "Honors & Research",
    subtitle: "6 Milestones",
    azimuthDeg: 102,
    spatialPan: 0.65,
  },
  {
    id: "contact",
    code: "08",
    shortLabel: "Contact",
    label: "Direct Signal",
    subtitle: "Open Transmission",
    azimuthDeg: 135,
    spatialPan: 0.75,
  },
];

export function isValidChamberId(id: string): id is ChamberId {
  return CHAMBERS.some((c) => c.id === id);
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_IN: [number, number, number, number] = [0.64, 0, 0.78, 0];

const enterTransition = (duration = 0.58): Transition => ({
  duration,
  ease: EASE_OUT,
});

const exitTransition = (duration = 0.3): Transition => ({
  duration,
  ease: EASE_IN,
});

/**
 * Nine bespoke architectural entrance & exit motion signatures, one per module.
 */
export const CHAMBER_VARIANTS: Record<ChamberId, Variants> = {
  home: {
    initial: {
      opacity: 0,
      scale: 0.96,
      filter: "blur(6px)",
    },
    animate: {
      opacity: 1,
      scale: 1,
      filter: "blur(0px)",
      transition: enterTransition(0.65),
    },
    exit: {
      opacity: 0,
      scale: 1.04,
      filter: "blur(5px)",
      transition: exitTransition(0.3),
    },
  },

  about: {
    initial: {
      opacity: 0,
      clipPath: "inset(0% 50% 0% 50%)",
    },
    animate: {
      opacity: 1,
      clipPath: "inset(0% 0% 0% 0%)",
      transition: enterTransition(0.62),
    },
    exit: {
      opacity: 0,
      clipPath: "inset(16% 0% 16% 0%)",
      transition: exitTransition(0.28),
    },
  },

  work: {
    initial: {
      opacity: 0,
      scale: 0.93,
      y: 16,
    },
    animate: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: enterTransition(0.6),
    },
    exit: {
      opacity: 0,
      scale: 0.96,
      y: -12,
      transition: exitTransition(0.28),
    },
  },

  experience: {
    initial: {
      opacity: 0,
      x: 42,
    },
    animate: {
      opacity: 1,
      x: 0,
      transition: enterTransition(0.56),
    },
    exit: {
      opacity: 0,
      x: -36,
      transition: exitTransition(0.26),
    },
  },

  skills: {
    initial: {
      opacity: 0,
      scale: 1.05,
      filter: "blur(8px)",
    },
    animate: {
      opacity: 1,
      scale: 1,
      filter: "blur(0px)",
      transition: enterTransition(0.58),
    },
    exit: {
      opacity: 0,
      scale: 0.95,
      filter: "blur(6px)",
      transition: exitTransition(0.26),
    },
  },

  services: {
    initial: {
      opacity: 0,
      clipPath: "polygon(0 0, 100% 0, 100% 0%, 0 0%)",
    },
    animate: {
      opacity: 1,
      clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
      transition: enterTransition(0.62),
    },
    exit: {
      opacity: 0,
      clipPath: "polygon(0 100%, 100% 100%, 100% 100%, 0 100%)",
      transition: exitTransition(0.28),
    },
  },

  certifications: {
    initial: {
      opacity: 0,
      y: 26,
      rotateX: 4,
    },
    animate: {
      opacity: 1,
      y: 0,
      rotateX: 0,
      transition: enterTransition(0.56),
    },
    exit: {
      opacity: 0,
      y: -18,
      rotateX: -3,
      transition: exitTransition(0.26),
    },
  },

  achievements: {
    initial: {
      opacity: 0,
      clipPath: "circle(14% at 50% 50%)",
    },
    animate: {
      opacity: 1,
      clipPath: "circle(110% at 50% 50%)",
      transition: enterTransition(0.64),
    },
    exit: {
      opacity: 0,
      scale: 0.96,
      transition: exitTransition(0.28),
    },
  },

  contact: {
    initial: {
      opacity: 0,
      scale: 0.98,
      filter: "blur(4px)",
    },
    animate: {
      opacity: 1,
      scale: 1,
      filter: "blur(0px)",
      transition: enterTransition(0.62),
    },
    exit: {
      opacity: 0,
      scale: 1.03,
      transition: exitTransition(0.3),
    },
  },
};

export const REDUCED_CHAMBER_VARIANTS: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.16 } },
  exit: { opacity: 0, transition: { duration: 0.12 } },
};
