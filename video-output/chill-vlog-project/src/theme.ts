export const FONT = "Inter, 'Inter Display', sans-serif";
export const FPS = 30;

// Neon night-street palette (taken from the LED towers / street signs in the footage)
export const C = {
  pink: "#FF3D8B",
  yellow: "#FFE45C",
  cyan: "#2EE6FF",
  purple: "#7B2FFF",
  deep: "#14062B",
  ink: "#1E2A44",
  paper: "#F7F2E8",
};

export const INTRO = 240; // frames before the vlog starts
export const VLOG = 2844; // vlog length in frames (94.8 s)
export const END = 105; // end card

// Cut points inside the vlog (seconds) — used for beat "punch" zooms.
export const CUTS = [2.733, 5.567, 8.1, 10.7, 13.867, 16.5, 18.767, 21.933, 24.4, 26.733, 29.367, 32.633, 49.3, 57.933, 65.867, 70.4, 78.033, 86.133];

export type StickerSpec = { t: number; d: number; text: string; bg: string; fg?: string; pos: "tl" | "bl" | "tr" | "br" };

export const STICKERS: StickerSpec[] = [
  { t: 0.3, d: 2.3, text: "Tan học là lên đường!", bg: C.yellow, pos: "bl" },
  { t: 2.9, d: 2.5, text: "Ăn vặt trước đã 😋", bg: C.pink, fg: "#fff", pos: "tr" },
  { t: 5.7, d: 2.3, text: "Bia tươi tự rót", bg: C.cyan, pos: "bl" },
  { t: 8.25, d: 2.3, text: "Phố hải sản", bg: C.yellow, pos: "tl" },
  { t: 10.85, d: 2.8, text: "Xiên mực siêu to khổng lồ", bg: C.pink, fg: "#fff", pos: "bl" },
  { t: 14.0, d: 2.3, text: "Đặc sản phải thử", bg: C.cyan, pos: "tr" },
  { t: 16.65, d: 5.0, text: "Phố lên đèn", bg: C.yellow, pos: "bl" },
  { t: 22.05, d: 2.2, text: "Kiến trúc phố cổ", bg: C.pink, fg: "#fff", pos: "tl" },
  { t: 24.55, d: 2.0, text: "Cạ cứng đây!", bg: C.cyan, pos: "bl" },
  { t: 26.85, d: 2.3, text: "Hoàng hôn Hạ Môn", bg: C.yellow, pos: "tl" },
  { t: 29.5, d: 2.9, text: "Tháp đôi rực rỡ", bg: C.pink, fg: "#fff", pos: "bl" },
  { t: 41.0, d: 4.0, text: "Chill nhẹ nhàng thôi", bg: C.cyan, pos: "bl" },
  { t: 49.6, d: 5.0, text: "Vừa đi vừa “chém gió”", bg: C.yellow, pos: "tl" },
  { t: 66.1, d: 4.0, text: "Thử thách: xiên mực!", bg: C.pink, fg: "#fff", pos: "tl" },
  { t: 70.6, d: 4.5, text: "Ngon xỉu!", bg: C.yellow, pos: "tr" },
  { t: 78.3, d: 5.0, text: "Kỷ niệm khó quên", bg: C.cyan, pos: "tl" },
];

export const CHAPTERS = [
  { t: 33.0, d: 4.6, title: "DẠO PHỐ CỔ", sub: "Hạ Môn · Trung Quốc" },
  { t: 58.2, d: 4.3, title: "SĂN ĐỒ ĂN ĐÊM", sub: "Ăn hết cả con phố" },
];
