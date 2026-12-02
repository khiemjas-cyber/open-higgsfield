// Brand palette (approximation of HAECO's navy / blue identity).
// Replace with the official HEX codes from the brand guideline when available.
export const BRAND = {
  navyDeep: "#000F2E",
  navy: "#00205B",
  blue: "#0057B8",
  cyan: "#00A9E0",
  ice: "#DCEBFA",
  white: "#FFFFFF",
};

export const FONT = "Inter, 'Inter Display', sans-serif";

export const FPS = 30;
export const T = 16; // transition overlap in frames

export type TransitionKind = "zoom" | "push" | "panel";

export type ClipSpec = {
  src: string;
  from: number; // trim start (frames)
  dur: number; // segment length (frames)
};

export const INTRO_DUR = 180;
export const OUTRO_DUR = 96;

export const CLIPS: ClipSpec[] = [
  { src: "clips/c1.mp4", from: 15, dur: 150 },
  { src: "clips/c6.mp4", from: 60, dur: 165 },
  { src: "clips/c10.mp4", from: 60, dur: 150 },
  { src: "clips/c7.mp4", from: 15, dur: 140 },
  { src: "clips/c8.mp4", from: 30, dur: 150 },
  { src: "clips/c2.mp4", from: 60, dur: 150 },
  { src: "clips/c3.mp4", from: 0, dur: 132 },
  { src: "clips/c5.mp4", from: 0, dur: 150 },
];

// Transition used at each boundary: intro->c1, c1->c6, ..., c5->outro
export const TRANSITIONS: TransitionKind[] = [
  "zoom",
  "push",
  "panel",
  "push",
  "zoom",
  "panel",
  "push",
  "panel",
  "zoom",
];
