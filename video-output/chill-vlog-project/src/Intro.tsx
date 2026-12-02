import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { C, FONT } from "./theme";
import { Text3D } from "./Text3D";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type IntroProps = { typed: string; kicker: string; big: string; sub: string };

/* ---------- Phase A: notebook page with typed line + ticking clock ---------- */
const Clock: React.FC = () => {
  const frame = useCurrentFrame();
  const minute = frame * 18; // time flies
  const hour = frame * 1.5;
  return (
    <svg width={220} height={220} viewBox="-110 -110 220 220">
      <circle r={96} fill="#fff" stroke={C.ink} strokeWidth={8} />
      {Array.from({ length: 12 }).map((_, i) => (
        <line
          key={i}
          x1={0}
          y1={-80}
          x2={0}
          y2={i % 3 === 0 ? -64 : -72}
          stroke={C.ink}
          strokeWidth={i % 3 === 0 ? 6 : 3}
          transform={`rotate(${i * 30})`}
        />
      ))}
      <line x1={0} y1={0} x2={0} y2={-48} stroke={C.ink} strokeWidth={9} strokeLinecap="round" transform={`rotate(${hour})`} />
      <line x1={0} y1={0} x2={0} y2={-72} stroke={C.pink} strokeWidth={5} strokeLinecap="round" transform={`rotate(${minute})`} />
      <circle r={8} fill={C.ink} />
    </svg>
  );
};

const Notebook: React.FC<{ typed: string }> = ({ typed }) => {
  const frame = useCurrentFrame();
  const chars = Math.floor(interpolate(frame, [12, 62], [0, typed.length], clamp));
  const cursorOn = Math.floor(frame / 8) % 2 === 0;
  const zoom = interpolate(frame, [0, 90], [1, 1.06]);
  return (
    <AbsoluteFill
      style={{
        background: C.paper,
        backgroundImage: `linear-gradient(transparent 54px, #BBD3EE 54px, #BBD3EE 56px)`,
        backgroundSize: "100% 56px",
        transform: `scale(${zoom})`,
      }}
    >
      <div style={{ position: "absolute", left: 230, top: 0, bottom: 0, width: 3, background: "#F2A0A0" }} />
      <div style={{ position: "absolute", right: 140, top: 110, transform: `rotate(-6deg)` }}>
        <Clock />
      </div>
      {/* doodles */}
      <div
        style={{
          position: "absolute",
          left: 300,
          top: 250,
          fontFamily: FONT,
          fontSize: 34,
          fontWeight: 600,
          color: "#7A879C",
          letterSpacing: "0.04em",
        }}
      >
        E = mc² · ∫ f(x) dx · F = ma
      </div>
      <AbsoluteFill style={{ justifyContent: "center", paddingLeft: 300 }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 104, color: C.ink, lineHeight: 1.15, maxWidth: 1400 }}>
          {typed.slice(0, chars)}
          <span style={{ opacity: cursorOn ? 1 : 0, color: C.pink }}>|</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- Phase C: neon party background ---------- */
const SNIPPETS = [11.5, 2.9, 23.3, 6.2, 29.6, 71.5, 9.0, 88.0]; // seconds in the vlog

const FootageMontage: React.FC = () => {
  const len = 20; // ~1 beat at 88 BPM
  return (
    <AbsoluteFill>
      {SNIPPETS.map((s, i) => (
        <Sequence key={i} from={i * len} durationInFrames={len}>
          <AbsoluteFill style={{ transform: "scale(1.15)", filter: "blur(7px) saturate(1.4) brightness(0.55)" }}>
            <OffthreadVideo src={staticFile("vlog.mp4")} trimBefore={Math.round(s * 30)} muted />
          </AbsoluteFill>
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const Shapes: React.FC = () => {
  const frame = useCurrentFrame();
  const items = [
    { x: 12, y: 20, s: 120, c: C.cyan, k: "ring", sp: 0.6 },
    { x: 85, y: 18, s: 90, c: C.yellow, k: "star", sp: -0.9 },
    { x: 80, y: 76, s: 150, c: C.pink, k: "ring", sp: 0.4 },
    { x: 16, y: 78, s: 80, c: C.yellow, k: "dot", sp: 1.1 },
    { x: 50, y: 10, s: 60, c: C.pink, k: "star", sp: 0.8 },
    { x: 92, y: 48, s: 56, c: C.cyan, k: "dot", sp: -0.7 },
    { x: 6, y: 48, s: 70, c: C.pink, k: "star", sp: 1.3 },
  ];
  return (
    <AbsoluteFill>
      {items.map((it, i) => {
        const pop = spring({ frame: frame - 6 - i * 3, fps: 30, config: { damping: 10 } });
        const bob = Math.sin((frame + i * 20) / 14) * 14;
        const style: React.CSSProperties = {
          position: "absolute",
          left: `${it.x}%`,
          top: `${it.y}%`,
          width: it.s,
          height: it.s,
          transform: `translate(-50%, calc(-50% + ${bob}px)) scale(${pop}) rotate(${frame * it.sp * 3}deg)`,
          filter: `drop-shadow(0 0 16px ${it.c})`,
        };
        if (it.k === "ring") return <div key={i} style={{ ...style, borderRadius: "50%", border: `10px solid ${it.c}` }} />;
        if (it.k === "dot") return <div key={i} style={{ ...style, borderRadius: "50%", background: it.c }} />;
        return (
          <svg key={i} style={style} viewBox="-50 -50 100 100">
            <path d="M0,-48 L12,-12 L48,0 L12,12 L0,48 L-12,12 L-48,0 L-12,-12 Z" fill={it.c} />
          </svg>
        );
      })}
    </AbsoluteFill>
  );
};

const NeonStage: React.FC<{ kicker: string; big: string; sub: string; dur: number }> = ({ kicker, big, sub, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame: frame - 4, fps, config: { damping: 12 } });
  const subS = spring({ frame: frame - 52, fps, config: { damping: 9, stiffness: 140 } });
  // camera shake on impact
  const shake = interpolate(frame, [26, 30, 40], [0, 1, 0], clamp);
  const sx = Math.sin(frame * 2.3) * 14 * shake;
  const sy = Math.cos(frame * 3.1) * 10 * shake;
  const rotY = interpolate(frame, [0, 90], [-26, -8], { ...clamp, easing: Easing.out(Easing.cubic) }) + Math.sin(frame / 20) * 3;
  const rotX = interpolate(frame, [0, 90], [16, 6], { ...clamp, easing: Easing.out(Easing.cubic) });
  // push through at the end
  const exit = interpolate(frame, [dur - 24, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const camZ = exit * 1100;

  return (
    <AbsoluteFill style={{ background: C.deep, overflow: "hidden" }}>
      <FootageMontage />
      <AbsoluteFill
        style={{
          background: `linear-gradient(125deg, ${C.purple}CC 0%, ${C.pink}88 45%, ${C.cyan}66 100%)`,
          mixBlendMode: "multiply",
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 55% at 50% 50%, transparent 30%, ${C.deep}CC 100%)` }} />
      <Shapes />

      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
        {/* kicker */}
        <AbsoluteFill style={{ alignItems: "center", top: 250, opacity: 1 - exit }}>
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 56,
              color: C.deep,
              background: "#fff",
              padding: "10px 34px",
              borderRadius: 999,
              transform: `scale(${k}) rotate(${(1 - k) * -12 - 2}deg)`,
              boxShadow: `8px 8px 0 ${C.pink}`,
            }}
          >
            {kicker}
          </div>
        </AbsoluteFill>

        {/* big 3D title */}
        <AbsoluteFill style={{ perspective: 1300, perspectiveOrigin: "50% 50%", justifyContent: "center", alignItems: "center" }}>
          <div
            style={{
              transformStyle: "preserve-3d",
              transform: `translateZ(${camZ}px) translateY(20px) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
            }}
          >
            <Text3D text={big} fontSize={250} delay={12} stagger={3} depth={34} step={3} letterSpacing={0} glow={`${C.yellow}88`} />
          </div>
        </AbsoluteFill>

        {/* sub sticker */}
        <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 200, opacity: 1 - exit }}>
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 48,
              color: C.deep,
              background: C.cyan,
              padding: "12px 36px",
              borderRadius: 18,
              border: "5px solid #fff",
              transform: `scale(${subS}) rotate(${3 - (1 - subS) * 20}deg)`,
              boxShadow: `0 0 40px ${C.cyan}AA`,
            }}
          >
            {sub}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(frame, [26, 28, 36], [0, 0.5, 0], clamp) }} />
      <AbsoluteFill style={{ background: "#fff", opacity: exit }} />
    </AbsoluteFill>
  );
};

/* ---------- Full intro ---------- */
export const PAGE_END = 92; // frame the notebook page has fully flipped away

export const Intro: React.FC<IntroProps & { dur: number }> = ({ typed, kicker, big, sub, dur }) => {
  const frame = useCurrentFrame();
  const flip = interpolate(frame, [72, PAGE_END], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const stageStart = 74;
  return (
    <AbsoluteFill style={{ background: C.deep }}>
      <Sequence from={stageStart} durationInFrames={dur - stageStart}>
        <NeonStage kicker={kicker} big={big} sub={sub} dur={dur - stageStart} />
      </Sequence>
      {frame < PAGE_END + 1 && (
        <AbsoluteFill style={{ perspective: 1600 }}>
          <AbsoluteFill
            style={{
              transformOrigin: "50% 0%",
              transform: `rotateX(${flip * 105}deg) translateY(${-flip * 200}px)`,
              boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
              overflow: "hidden",
            }}
          >
            <Notebook typed={typed} />
            <AbsoluteFill style={{ background: "#000", opacity: flip * 0.4 }} />
          </AbsoluteFill>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
