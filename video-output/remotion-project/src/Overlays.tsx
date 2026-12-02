import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, FONT } from "./brand";
import { Text3D } from "./Text3D";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Lower-third caption: optional chapter chip + main line, wipes in from the left. */
export const LowerThird: React.FC<{ section?: string; text: string; dur: number }> = ({ section, text, dur }) => {
  const frame = useCurrentFrame();
  const inP = interpolate(frame, [0, 18], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const textP = interpolate(frame, [6, 24], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const outP = interpolate(frame, [dur - 14, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const reveal = (1 - outP) * 100;

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", padding: "0 0 110px 110px" }}>
      <div style={{ display: "flex", alignItems: "stretch", gap: 0, clipPath: `inset(-20px ${100 - reveal}% -20px 0)` }}>
        <div style={{ width: 8, background: BRAND.cyan, transform: `scaleY(${inP})`, transformOrigin: "bottom" }} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            padding: "18px 34px 20px 28px",
            background: `linear-gradient(90deg, ${BRAND.navyDeep}E6, ${BRAND.navy}B3 70%, ${BRAND.navy}00)`,
            clipPath: `inset(0 ${(1 - inP) * 100}% 0 0)`,
          }}
        >
          {section && (
            <div
              style={{
                fontFamily: FONT,
                fontWeight: 700,
                fontSize: 26,
                letterSpacing: "0.16em",
                color: BRAND.cyan,
                opacity: textP,
              }}
            >
              {section}
            </div>
          )}
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 54,
              color: BRAND.white,
              lineHeight: 1.1,
              opacity: textP,
              transform: `translateX(${(1 - textP) * -30}px)`,
              textShadow: "0 2px 18px rgba(0,0,0,0.35)",
            }}
          >
            {text}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** End card: 3D CTA on the left, QR card on the right with a scan-line sweep. */
export const OutroCTA: React.FC<{ kicker: string; cta: string; sub: string; dur: number }> = ({
  kicker,
  cta,
  sub,
  dur,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rotY = interpolate(frame, [0, dur], [12, 4]);
  const kIn = interpolate(frame, [4, 22], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const subIn = interpolate(frame, [40, 60], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const qr = spring({ frame: frame - 18, fps, config: { damping: 13, stiffness: 110 } });
  const scanY = interpolate((frame - 40) % 60, [0, 60], [0, 100], clamp);
  const scanOn = frame > 40 && frame < 160 ? 1 : 0;
  const pulse = 0.5 + 0.5 * Math.sin(frame / 8);
  const fadeOut = interpolate(frame, [dur - 10, dur], [1, 0], clamp);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 80% 75% at 35% 45%, ${BRAND.navy}, ${BRAND.navyDeep} 75%)`,
        opacity: fadeOut,
      }}
    >
      {/* subtle grid */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${BRAND.cyan}14 1px, transparent 1px), linear-gradient(90deg, ${BRAND.cyan}14 1px, transparent 1px)`,
          backgroundSize: "80px 80px",
          backgroundPosition: `${frame * 0.6}px 0`,
        }}
      />
      <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 120 }}>
        {/* left */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 26 }}>
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: 32,
              letterSpacing: "0.18em",
              color: BRAND.cyan,
              opacity: kIn,
              transform: `translateY(${(1 - kIn) * 16}px)`,
            }}
          >
            {kicker}
          </div>
          <div style={{ perspective: 1300 }}>
            <div style={{ transformStyle: "preserve-3d", transform: `rotateX(8deg) rotateY(${rotY}deg)` }}>
              <Text3D text={cta} fontSize={104} delay={6} stagger={2} depth={22} step={2} />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 20, opacity: subIn }}>
            <div style={{ height: 4, width: 90 * subIn, background: BRAND.cyan }} />
            <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 38, color: BRAND.ice }}>{sub}</div>
          </div>
        </div>

        {/* QR card */}
        <div
          style={{
            position: "relative",
            transform: `scale(${0.6 + 0.4 * qr}) rotate(${(1 - qr) * -8}deg)`,
            opacity: Math.min(1, qr * 1.5),
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: -18,
              borderRadius: 34,
              border: `4px solid ${BRAND.cyan}`,
              boxShadow: `0 0 ${30 + pulse * 30}px ${BRAND.cyan}88`,
            }}
          />
          <div
            style={{
              position: "relative",
              width: 400,
              height: 400,
              padding: 26,
              background: "#fff",
              borderRadius: 22,
              overflow: "hidden",
              boxSizing: "border-box",
            }}
          >
            <Img src={staticFile("qr.png")} style={{ width: "100%", height: "100%", imageRendering: "pixelated" }} />
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: `${scanY}%`,
                height: 6,
                background: `linear-gradient(90deg, transparent, ${BRAND.cyan}, transparent)`,
                boxShadow: `0 0 20px ${BRAND.cyan}`,
                opacity: scanOn * 0.9,
              }}
            />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
