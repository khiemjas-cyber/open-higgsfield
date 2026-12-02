import React from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Easing,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { BRAND, CLIPS, FONT, FPS, INTRO_DUR, OUTRO_DUR, T, TRANSITIONS, TransitionKind } from "./brand";
import { Intro, IntroProps } from "./Intro";
import { Text3D } from "./Text3D";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);

type Segment = { kind: "intro" | "clip" | "outro"; start: number; dur: number; clipIdx?: number };

const buildTimeline = () => {
  const durs = [INTRO_DUR, ...CLIPS.map((c) => c.dur), OUTRO_DUR];
  const segs: Segment[] = [];
  let t = 0;
  durs.forEach((d, i) => {
    segs.push({
      kind: i === 0 ? "intro" : i === durs.length - 1 ? "outro" : "clip",
      start: t,
      dur: d,
      clipIdx: i === 0 || i === durs.length - 1 ? undefined : i - 1,
    });
    t += d - T;
  });
  return { segs, total: t + T };
};

const { segs, total } = buildTimeline();

/** Style for a segment entering (p 0->1) or leaving (p 0->1) via a transition kind. */
const enterStyle = (kind: TransitionKind, p: number): React.CSSProperties => {
  const e = ease(p);
  if (kind === "push") {
    const blur = Math.sin(p * Math.PI) * 14;
    return { transform: `translateX(${(1 - e) * 100}%)`, filter: `blur(${blur}px)` };
  }
  if (kind === "zoom") {
    return {
      transform: `scale(${1.35 - 0.35 * e})`,
      opacity: e,
      filter: `blur(${(1 - e) * 16}px)`,
    };
  }
  // panel: hard cut under cover at mid-point
  return { opacity: p >= 0.5 ? 1 : 0 };
};

const exitStyle = (kind: TransitionKind, p: number): React.CSSProperties => {
  const e = ease(p);
  if (kind === "push") {
    const blur = Math.sin(p * Math.PI) * 14;
    return { transform: `translateX(${-e * 100}%)`, filter: `blur(${blur}px)` };
  }
  if (kind === "zoom") {
    return { transform: `scale(${1 + 0.6 * e})`, opacity: 1 - e, filter: `blur(${e * 16}px)` };
  }
  return { opacity: p >= 0.5 ? 0 : 1 };
};

const SegmentWrap: React.FC<{ seg: Segment; idx: number; children: React.ReactNode }> = ({
  seg,
  idx,
  children,
}) => {
  const frame = useCurrentFrame(); // local to the Sequence
  let style: React.CSSProperties = {};
  if (idx > 0 && frame < T) {
    style = enterStyle(TRANSITIONS[idx - 1], frame / T);
  }
  if (idx < segs.length - 1 && frame >= seg.dur - T) {
    style = exitStyle(TRANSITIONS[idx], (frame - (seg.dur - T)) / T);
  }
  return <AbsoluteFill style={{ ...style, overflow: "hidden" }}>{children}</AbsoluteFill>;
};

const ClipScene: React.FC<{ clipIdx: number; dur: number }> = ({ clipIdx, dur }) => {
  const frame = useCurrentFrame();
  const c = CLIPS[clipIdx];
  const dir = clipIdx % 2 === 0 ? 1 : -1;
  const scale = interpolate(frame, [0, dur], [1.02, 1.09]);
  const tx = interpolate(frame, [0, dur], [0, 14 * dir]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${scale}) translateX(${tx}px)` }}>
        <OffthreadVideo src={staticFile(c.src)} trimBefore={c.from} muted style={{ width: "100%", height: "100%" }} />
      </AbsoluteFill>
      {/* brand tint + vignette */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${BRAND.navy}26 0%, transparent 35%, transparent 70%, ${BRAND.navyDeep}55 100%)`,
        }}
      />
      <AbsoluteFill
        style={{ background: "radial-gradient(ellipse 75% 70% at 50% 50%, transparent 60%, rgba(0,10,30,0.45) 100%)" }}
      />
    </AbsoluteFill>
  );
};

/** Brand-coloured diagonal bars that sweep across the frame (panel transition). */
const PanelWipe: React.FC = () => {
  const frame = useCurrentFrame();
  const bars = [
    { color: BRAND.cyan, delay: 0, w: 0.5 },
    { color: BRAND.blue, delay: 2, w: 0.9 },
    { color: BRAND.navy, delay: 4, w: 1.6 },
  ];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {bars.map((b, i) => {
        const p = interpolate(frame - b.delay, [0, T - 4], [0, 1], { ...clamp, easing: ease });
        const x = interpolate(p, [0, 1], [-170, 170]);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: "-30%",
              height: "160%",
              width: `${b.w * 100}%`,
              left: `${x - b.w * 50 + 50}%`,
              background: b.color,
              transform: "skewX(-18deg)",
              boxShadow: i === 0 ? `0 0 60px ${BRAND.cyan}` : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const ZoomFlash: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [T * 0.3, T * 0.5, T], [0, 0.55, 0], clamp);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 50%, #ffffff, ${BRAND.cyan} 60%, ${BRAND.blue})`,
        opacity: o,
        mixBlendMode: "screen",
      }}
    />
  );
};

const Outro: React.FC<{ title: string; sub: string }> = ({ title, sub }) => {
  const frame = useCurrentFrame();
  const sIn = interpolate(frame, [46, 66], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const rotY = interpolate(frame, [0, OUTRO_DUR], [12, -6]);
  const fadeOut = interpolate(frame, [OUTRO_DUR - 14, OUTRO_DUR], [1, 0], clamp);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 80% 70% at 50% 45%, ${BRAND.navy}, ${BRAND.navyDeep} 75%)`,
        justifyContent: "center",
        alignItems: "center",
        opacity: fadeOut,
      }}
    >
      <div style={{ perspective: 1400 }}>
        <div style={{ transformStyle: "preserve-3d", transform: `rotateX(8deg) rotateY(${rotY}deg)` }}>
          <Text3D text={title} fontSize={110} delay={2} stagger={1} depth={22} step={2} />
        </div>
      </div>
      <div
        style={{
          marginTop: 40,
          fontFamily: FONT,
          fontSize: 36,
          fontWeight: 500,
          letterSpacing: "0.14em",
          color: BRAND.ice,
          textTransform: "uppercase",
          opacity: sIn,
          transform: `translateY(${(1 - sIn) * 20}px)`,
        }}
      >
        {sub}
      </div>
      <div style={{ marginTop: 24, height: 3, width: 260 * sIn, background: BRAND.cyan }} />
    </AbsoluteFill>
  );
};

type MainProps = IntroProps & { outroTitle: string; outroSub: string; sfxVolume: number };

export const Main: React.FC<MainProps> = (props) => {
  const whooshes = ["whoosh1.wav", "whoosh2.wav", "whoosh3.wav"];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {segs.map((seg, idx) => (
        <Sequence key={idx} from={seg.start} durationInFrames={seg.dur} premountFor={30}>
          <SegmentWrap seg={seg} idx={idx}>
            {seg.kind === "intro" && <Intro line1={props.line1} line2={props.line2} tagline={props.tagline} />}
            {seg.kind === "clip" && <ClipScene clipIdx={seg.clipIdx!} dur={seg.dur} />}
            {seg.kind === "outro" && <Outro title={props.outroTitle} sub={props.outroSub} />}
          </SegmentWrap>
        </Sequence>
      ))}

      {/* transition overlays + whoosh SFX at every boundary */}
      {segs.slice(1).map((seg, i) => {
        const kind = TRANSITIONS[i];
        return (
          <React.Fragment key={`t${i}`}>
            <Sequence from={seg.start} durationInFrames={T}>
              {kind === "panel" && <PanelWipe />}
              {kind === "zoom" && <ZoomFlash />}
            </Sequence>
            <Sequence from={Math.max(0, seg.start - 8)} durationInFrames={40}>
              <Audio src={staticFile(`sfx/${whooshes[i % 3]}`)} volume={props.sfxVolume} />
            </Sequence>
          </React.Fragment>
        );
      })}

      {/* intro SFX: riser into impact when the 3D title lands, swish on tagline */}
      <Sequence from={0} durationInFrames={80}>
        <Audio src={staticFile("sfx/riser.wav")} volume={props.sfxVolume * 0.7} trimBefore={Math.round(2.2 * FPS) - 28} />
      </Sequence>
      <Sequence from={26} durationInFrames={80}>
        <Audio src={staticFile("sfx/impact.wav")} volume={props.sfxVolume} />
      </Sequence>
      <Sequence from={66} durationInFrames={20}>
        <Audio src={staticFile("sfx/swish.wav")} volume={props.sfxVolume * 0.6} />
      </Sequence>
      {/* outro impact */}
      <Sequence from={segs[segs.length - 1].start + 8} durationInFrames={70}>
        <Audio src={staticFile("sfx/impact.wav")} volume={props.sfxVolume * 0.7} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const MyComposition = () => {
  return (
    <>
      <Composition
        id="AviationIntro"
        component={Main}
        durationInFrames={total}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{
          line1: "KỸ THUẬT",
          line2: "HÀNG KHÔNG",
          tagline: "Không gian · Hoạt động · Môi trường làm việc",
          outroTitle: "KỸ THUẬT HÀNG KHÔNG",
          outroSub: "Cùng nhau vươn xa",
          sfxVolume: 0.9,
        }}
      />
      <Composition
        id="IntroOnly"
        component={Intro}
        durationInFrames={INTRO_DUR}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{
          line1: "KỸ THUẬT",
          line2: "HÀNG KHÔNG",
          tagline: "Không gian · Hoạt động · Môi trường làm việc",
        }}
      />
    </>
  );
};
