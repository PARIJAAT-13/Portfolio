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
