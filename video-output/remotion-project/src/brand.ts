// Brand palette sampled from the HAECO Career Launch Pad poster (teal identity).
export const BRAND = {
  navyDeep: "#00252A", // deep teal (shadows / backgrounds)
  navy: "#00606B", // primary teal
  blue: "#008C99", // mid teal
  cyan: "#01BFC8", // accent turquoise
  ice: "#DCFCFC",
  coral: "#FF7A59",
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
export const OUTRO_DUR = 195;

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

// On-screen text per clip (same order as CLIPS). `section` shows a chapter chip.
export const CAPTIONS: { section?: string; text: string }[] = [
  { section: "01 · KHÔNG GIAN", text: "Hangar đạt chuẩn LEED Platinum" },
  { text: "Hangar bảo dưỡng tàu bay" },
  { section: "02 · HOẠT ĐỘNG THƯỜNG NGÀY", text: "Giao ban an toàn đầu ca" },
  { text: "Kiểm tra theo quy trình chuẩn" },
  { text: "An toàn · Chính xác · Tuân thủ" },
  { section: "03 · MÔI TRƯỜNG LÀM VIỆC", text: "Tinh thần đồng đội" },
  { text: "Đào tạo & kèm cặp" },
  { text: "Sẵn sàng cho mỗi chuyến bay" },
];
