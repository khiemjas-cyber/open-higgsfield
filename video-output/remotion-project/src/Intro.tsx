import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, FONT } from "./brand";
import { Text3D } from "./Text3D";

export type IntroProps = {
  line1: string;
  line2: string;
  tagline: string;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const GridFloor: React.FC = () => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [0, 25], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ perspective: 900, perspectiveOrigin: "50% 38%", opacity: op }}>
      <div
        style={{
          position: "absolute",
          left: "-100%",
          width: "300%",
          top: "52%",
          height: "160%",
          transformOrigin: "50% 0%",
          transform: "rotateX(78deg)",
          backgroundImage: `linear-gradient(${BRAND.cyan}55 2px, transparent 2px), linear-gradient(90deg, ${BRAND.cyan}40 2px, transparent 2px)`,
          backgroundSize: "120px 120px",
          backgroundPosition: `0 ${frame * 6}px`,
          maskImage: "linear-gradient(to bottom, transparent 0%, black 30%, black 60%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 25%, black 55%, transparent 100%)",
        }}
      />
      {/* horizon glow */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "46%",
          height: 160,
          background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${BRAND.cyan}66, transparent 70%)`,
          filter: "blur(10px)",
        }}
      />
    </AbsoluteFill>
  );
};

const Streaks: React.FC = () => {
  const frame = useCurrentFrame();
  const items = Array.from({ length: 14 }).map((_, i) => {
    const seed = (i * 9301 + 49297) % 233280;
    const r = seed / 233280;
    const y = 8 + ((i * 37) % 84);
    const speed = 14 + r * 26;
    const len = 120 + r * 320;
    const x = ((frame * speed + i * 517) % 2600) - 400;
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          top: `${y}%`,
          left: x,
          width: len,
          height: 2,
          background: `linear-gradient(90deg, transparent, ${i % 3 === 0 ? BRAND.cyan : "#ffffff"}${i % 2 ? "66" : "33"})`,
        }}
      />
    );
  });
  return <AbsoluteFill style={{ opacity: 0.6 }}>{items}</AbsoluteFill>;
};

export const Intro: React.FC<IntroProps> = ({ line1, line2, tagline }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // camera orbit
  const rotY = interpolate(frame, [0, 120], [-34, -16], { ...clamp, easing: Easing.out(Easing.cubic) });
  const rotX = interpolate(frame, [0, 120], [20, 10], { ...clamp, easing: Easing.out(Easing.cubic) });
  const drift = interpolate(frame, [0, durationInFrames], [0, 8]);

  // push-out at the end
  const exit = interpolate(frame, [durationInFrames - 22, durationInFrames], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const camZ = interpolate(exit, [0, 1], [0, 700]);

  // impact flash when line 1 lands
  const flash = interpolate(frame, [26, 30, 48], [0, 0.35, 0], clamp);

  // tagline
  const tagIn = interpolate(frame, [70, 92], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const lineW = interpolate(frame, [64, 96], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 80% 70% at 50% 40%, ${BRAND.navy} 0%, ${BRAND.navyDeep} 70%, #001A1E 100%)`,
        overflow: "hidden",
      }}
    >
      <GridFloor />
      <Streaks />

      {/* 3D stage */}
      <AbsoluteFill
        style={{
          perspective: 1400,
          perspectiveOrigin: "50% 45%",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div
          style={{
            transformStyle: "preserve-3d",
            transform: `translateZ(${camZ}px) translateY(-40px) rotateX(${rotX}deg) rotateY(${rotY + drift}deg)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
          }}
        >
          <Text3D text={line1} fontSize={120} delay={6} stagger={2} depth={24} step={2.2} />
          <Text3D text={line2} fontSize={168} delay={20} stagger={3} depth={32} step={2.6} />
        </div>
      </AbsoluteFill>

      {/* tagline */}
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 190, opacity: 1 - exit }}>
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <div style={{ height: 3, width: 160 * lineW, background: BRAND.cyan }} />
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 500,
              fontSize: 40,
              letterSpacing: "0.12em",
              color: BRAND.ice,
              textTransform: "uppercase",
              opacity: tagIn,
              transform: `translateY(${(1 - tagIn) * 24}px)`,
            }}
          >
            {tagline}
          </div>
          <div style={{ height: 3, width: 160 * lineW, background: BRAND.cyan }} />
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: BRAND.cyan, opacity: flash, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "#ffffff", opacity: exit * 0.85 }} />
    </AbsoluteFill>
  );
};
