import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { FONT } from "./theme";

type Props = {
  text: string;
  fontSize: number;
  depth?: number; // number of extrusion layers
  step?: number; // px between layers
  delay?: number; // frame when first letter starts
  stagger?: number;
  letterSpacing?: number;
  face?: string; // CSS gradient stops for the front face (light sweep runs across it)
  sideFront?: string; // hex colour of extrusion nearest the face
  sideBack?: string; // hex colour of extrusion furthest back
  glow?: string;
};

const lerpColor = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

/**
 * Extruded 3D text built from stacked layers in a preserve-3d context.
 * Each letter flips in from depth with a spring, and a light sweep runs across the face.
 */
export const Text3D: React.FC<Props> = ({
  text,
  fontSize,
  depth = 22,
  step = 1.6,
  delay = 0,
  stagger = 3,
  letterSpacing = 0.02,
  face = "#FFF6C9 0%, #ffffff 35%, #FFE45C 47%, #ffffff 53%, #ffffff 65%, #FFF6C9 100%",
  sideFront = "#FF3D8B",
  sideBack = "#3A0F6B",
  glow,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chars = Array.from(text);

  return (
    <div
      style={{
        display: "flex",
        transformStyle: "preserve-3d",
        fontFamily: FONT,
        fontWeight: 900,
        fontSize,
        lineHeight: 1,
        letterSpacing: `${letterSpacing}em`,
      }}
    >
      {chars.map((ch, idx) => {
        if (ch === " ") {
          return <span key={idx} style={{ width: fontSize * 0.3 }} />;
        }
        const s = spring({
          frame: frame - delay - idx * stagger,
          fps,
          config: { damping: 14, stiffness: 120, mass: 0.9 },
        });
        const rotX = interpolate(s, [0, 1], [-95, 0]);
        const z = interpolate(s, [0, 1], [-900, 0]);
        const y = interpolate(s, [0, 1], [fontSize * 0.6, 0]);
        const op = interpolate(s, [0, 0.15], [0, 1], { extrapolateRight: "clamp" });

        // light sweep across the face
        const sweep = interpolate(
          frame - delay - idx * 1.5,
          [40, 85],
          [130, -30],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) },
        );

        return (
          <span
            key={idx}
            style={{
              position: "relative",
              display: "inline-block",
              transformStyle: "preserve-3d",
              transformOrigin: "50% 100%",
              transform: `translate3d(0, ${y}px, ${z}px) rotateX(${rotX}deg)`,
              opacity: op,
            }}
          >
            {Array.from({ length: depth }).map((_, i) => {
              const layer = depth - i; // back to front
              const t = layer / depth;
              return (
                <span
                  key={i}
                  aria-hidden
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    color: lerpColor(sideFront, sideBack, t),
                    transform: `translateZ(${-layer * step}px)`,
                  }}
                >
                  {ch}
                </span>
              );
            })}
            <span
              style={{
                position: "relative",
                display: "inline-block",
                transform: "translateZ(0.5px)",
                backgroundImage: `linear-gradient(100deg, ${face})`,
                backgroundSize: "300% 100%",
                backgroundPosition: `${sweep}% 0`,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
                filter: glow ? `drop-shadow(0 0 18px ${glow})` : undefined,
              }}
            >
              {ch}
            </span>
          </span>
        );
      })}
    </div>
  );
};
