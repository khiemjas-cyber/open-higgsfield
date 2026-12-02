import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, StickerSpec } from "./theme";
import { Text3D } from "./Text3D";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Pop-in sticker label with a 3D wobble. */
export const Sticker: React.FC<{ s: StickerSpec; dur: number; seed: number }> = ({ s, dur, seed }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pin = spring({ frame, fps, config: { damping: 9, stiffness: 160 } });
  const pout = interpolate(frame, [dur - 8, dur], [1, 0], { ...clamp, easing: Easing.in(Easing.back(2)) });
  const sc = pin * pout;
  const baseRot = seed % 2 === 0 ? -4 : 3;
  const wobY = Math.sin(frame / 9 + seed) * 10;
  const wobX = Math.cos(frame / 11 + seed) * 6;
  const pos: React.CSSProperties =
    s.pos === "tl"
      ? { top: 90, left: 90 }
      : s.pos === "tr"
        ? { top: 90, right: 90 }
        : s.pos === "bl"
          ? { bottom: 110, left: 90 }
          : { bottom: 110, right: 90 };
  return (
    <AbsoluteFill style={{ perspective: 900 }}>
      <div
        style={{
          position: "absolute",
          ...pos,
          transformStyle: "preserve-3d",
          transform: `scale(${sc}) rotate(${baseRot + (1 - pin) * 25}deg) rotateY(${wobY}deg) rotateX(${wobX}deg)`,
        }}
      >
        <div
          style={{
            fontFamily: `${FONT}, 'Noto Color Emoji'`,
            fontWeight: 900,
            fontSize: 62,
            color: s.fg ?? C.deep,
            background: s.bg,
            padding: "14px 34px 16px",
            borderRadius: 20,
            border: "6px solid #fff",
            boxShadow: `10px 10px 0 ${C.deep}, 0 0 40px ${s.bg}99`,
            whiteSpace: "nowrap",
          }}
        >
          {s.text}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Pin: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 100 130">
    <path d="M50 4C26 4 8 22 8 46c0 32 42 78 42 78s42-46 42-78C92 22 74 4 50 4z" fill={C.pink} stroke="#fff" strokeWidth={6} />
    <circle cx={50} cy={46} r={16} fill="#fff" />
  </svg>
);

/** Full-screen 3D chapter title. */
export const Chapter: React.FC<{ title: string; sub: string; dur: number }> = ({ title, sub, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dim = interpolate(frame, [0, 8, dur - 10, dur], [0, 0.45, 0.45, 0], clamp);
  const pin = spring({ frame: frame - 2, fps, config: { damping: 8, stiffness: 120 } });
  const bounce = Math.abs(Math.sin(frame / 7)) * 14 * (frame < 40 ? 1 : 0.3);
  const subS = spring({ frame: frame - 22, fps, config: { damping: 11 } });
  const out = interpolate(frame, [dur - 14, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const rotY = interpolate(frame, [0, dur], [-18, 10]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: C.deep, opacity: dim }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: 1 - out, transform: `scale(${1 + out * 0.6})` }}>
        <div style={{ transform: `translateY(${-bounce}px) scale(${pin})`, marginBottom: 10 }}>
          <Pin size={90} />
        </div>
        <div style={{ perspective: 1200 }}>
          <div style={{ transformStyle: "preserve-3d", transform: `rotateX(10deg) rotateY(${rotY}deg)` }}>
            <Text3D
              text={title}
              fontSize={170}
              delay={4}
              stagger={2}
              depth={28}
              step={2.6}
              letterSpacing={0}
              sideFront={C.cyan}
              sideBack={C.purple}
              face="#E8FDFF 0%, #ffffff 35%, #2EE6FF 47%, #ffffff 53%, #ffffff 65%, #E8FDFF 100%"
            />
          </div>
        </div>
        <div
          style={{
            marginTop: 34,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 46,
            color: C.deep,
            background: C.yellow,
            padding: "8px 30px",
            borderRadius: 999,
            transform: `scale(${subS}) rotate(-2deg)`,
            boxShadow: `6px 6px 0 ${C.pink}`,
          }}
        >
          {sub}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Two-line 3D sign-off over the LED towers. */
export const TowerOutro: React.FC<{ l1: string; l2: string; dur: number }> = ({ l1, l2, dur }) => {
  const frame = useCurrentFrame();
  const rotY = interpolate(frame, [0, dur], [14, -10]);
  const fade = interpolate(frame, [dur - 16, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 90, opacity: fade }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent 45%, ${C.deep}DD 100%)` }} />
      <div style={{ perspective: 1300 }}>
        <div
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateX(12deg) rotateY(${rotY}deg)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
          }}
        >
          <Text3D text={l1} fontSize={120} delay={2} stagger={2} depth={22} step={2.2} letterSpacing={0} />
          <Text3D
            text={l2}
            fontSize={150}
            delay={48}
            stagger={2}
            depth={28}
            step={2.6}
            letterSpacing={0}
            sideFront={C.cyan}
            sideBack={C.purple}
            face="#E8FDFF 0%, #ffffff 35%, #2EE6FF 47%, #ffffff 53%, #ffffff 65%, #E8FDFF 100%"
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const EndCard: React.FC<{ big: string; small: string; dur: number }> = ({ big, small, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 30, fps, config: { damping: 10 } });
  const fade = interpolate(frame, [0, 10, dur - 12, dur], [0, 1, 1, 0], clamp);
  const rotY = interpolate(frame, [0, dur], [-12, 8]);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 70% 70% at 50% 50%, #3A0F6B, ${C.deep} 75%)`,
        justifyContent: "center",
        alignItems: "center",
        opacity: fade,
      }}
    >
      <div style={{ perspective: 1300 }}>
        <div style={{ transformStyle: "preserve-3d", transform: `rotateX(10deg) rotateY(${rotY}deg)` }}>
          <Text3D text={big} fontSize={180} delay={4} stagger={2} depth={30} step={2.6} letterSpacing={0} glow={`${C.yellow}66`} />
        </div>
      </div>
      <div
        style={{
          marginTop: 40,
          fontFamily: `${FONT}, 'Noto Color Emoji'`,
          fontWeight: 800,
          fontSize: 56,
          color: C.deep,
          background: C.cyan,
          padding: "10px 36px",
          borderRadius: 999,
          transform: `scale(${s}) rotate(-2deg)`,
          boxShadow: `8px 8px 0 ${C.pink}`,
        }}
      >
        {small}
      </div>
    </AbsoluteFill>
  );
};
