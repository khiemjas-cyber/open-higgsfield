import React from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { CHAPTERS, CUTS, END, FPS, INTRO, STICKERS, VLOG } from "./theme";
import { Intro, IntroProps, PAGE_END } from "./Intro";
import { Chapter, EndCard, Sticker, TowerOutro } from "./Overlays";

const sec = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Vlog footage with beat-punch zooms + flash at every cut. */
const VlogFootage: React.FC = () => {
  const frame = useCurrentFrame();
  let punch = 0;
  let flash = 0;
  for (const c of CUTS) {
    const d = frame - sec(c);
    if (d >= 0 && d < 12) {
      punch = Math.max(punch, Math.exp(-d / 3.5));
      flash = Math.max(flash, d < 3 ? 0.18 * (1 - d / 3) : 0);
    }
  }
  // gentle fade-in from the intro's white flash
  const inFlash = interpolate(frame, [0, 10], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${1 + punch * 0.06})` }}>
        <OffthreadVideo src={staticFile("vlog.mp4")} muted />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 75% at 50% 50%, transparent 62%, rgba(10,0,25,0.45) 100%)" }} />
      <AbsoluteFill style={{ background: "#fff", opacity: Math.max(flash, inFlash) }} />
    </AbsoluteFill>
  );
};

type Props = IntroProps & { outro1: string; outro2: string; endBig: string; endSmall: string; sfx: number };

export const Main: React.FC<Props> = (p) => {
  const towerStart = sec(86.4);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* INTRO */}
      <Sequence durationInFrames={INTRO}>
        <Intro typed={p.typed} kicker={p.kicker} big={p.big} sub={p.sub} dur={INTRO} />
      </Sequence>

      {/* VLOG + overlays */}
      <Sequence from={INTRO} durationInFrames={VLOG}>
        <VlogFootage />
        <Audio src={staticFile("vlog.wav")} />
        {STICKERS.map((s, i) => (
          <React.Fragment key={i}>
            <Sequence from={sec(s.t)} durationInFrames={sec(s.d)}>
              <Sticker s={s} dur={sec(s.d)} seed={i} />
            </Sequence>
            <Sequence from={sec(s.t)} durationInFrames={10}>
              <Audio src={staticFile("sfx/pop.wav")} volume={0.45 * p.sfx} />
            </Sequence>
          </React.Fragment>
        ))}
        {CHAPTERS.map((c, i) => (
          <React.Fragment key={`ch${i}`}>
            <Sequence from={sec(c.t)} durationInFrames={sec(c.d)}>
              <Chapter title={c.title} sub={c.sub} dur={sec(c.d)} />
            </Sequence>
            <Sequence from={sec(c.t) - 8} durationInFrames={30}>
              <Audio src={staticFile(`sfx/whoosh${(i % 3) + 1}.wav`)} volume={0.7 * p.sfx} />
            </Sequence>
            <Sequence from={sec(c.t) + 14} durationInFrames={60}>
              <Audio src={staticFile("sfx/impact.wav")} volume={0.35 * p.sfx} />
            </Sequence>
          </React.Fragment>
        ))}
        <Sequence from={towerStart} durationInFrames={VLOG - towerStart}>
          <TowerOutro l1={p.outro1} l2={p.outro2} dur={VLOG - towerStart} />
        </Sequence>
        <Sequence from={towerStart - 6} durationInFrames={30}>
          <Audio src={staticFile("sfx/whoosh2.wav")} volume={0.6 * p.sfx} />
        </Sequence>
        <Sequence from={towerStart + 48 - 4} durationInFrames={30}>
          <Audio src={staticFile("sfx/whoosh3.wav")} volume={0.6 * p.sfx} />
        </Sequence>
      </Sequence>

      {/* END CARD */}
      <Sequence from={INTRO + VLOG} durationInFrames={END}>
        <EndCard big={p.endBig} small={p.endSmall} dur={END} />
      </Sequence>
      <Sequence from={INTRO + VLOG + 14} durationInFrames={60}>
        <Audio src={staticFile("sfx/impact.wav")} volume={0.6 * p.sfx} />
      </Sequence>
      <Sequence from={INTRO + VLOG + 30} durationInFrames={10}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.5 * p.sfx} />
      </Sequence>

      {/* INTRO SOUND DESIGN */}
      <Sequence durationInFrames={INTRO + 10}>
        <Audio
          src={staticFile("sfx/pad.wav")}
          volume={(f) => interpolate(f, [0, 20, 200, 245], [0, 0.55, 0.55, 0], clamp) * p.sfx}
        />
      </Sequence>
      {[0, 15, 30, 45, 60].map((f) => (
        <Sequence key={`tk${f}`} from={f} durationInFrames={6}>
          <Audio src={staticFile("sfx/tick.wav")} volume={0.5 * p.sfx} />
        </Sequence>
      ))}
      {Array.from({ length: 14 }).map((_, i) => (
        <Sequence key={`k${i}`} from={Math.round(12 + i * 3.6)} durationInFrames={4}>
          <Audio src={staticFile("sfx/key.wav")} volume={0.45 * p.sfx} />
        </Sequence>
      ))}
      <Sequence from={PAGE_END - 22} durationInFrames={30}>
        <Audio src={staticFile("sfx/whoosh1.wav")} volume={0.9 * p.sfx} />
      </Sequence>
      <Sequence from={74 + 4} durationInFrames={10}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.6 * p.sfx} />
      </Sequence>
      <Sequence from={74 + 28} durationInFrames={70}>
        <Audio src={staticFile("sfx/impact.wav")} volume={1.0 * p.sfx} />
      </Sequence>
      <Sequence from={74 + 52} durationInFrames={10}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.6 * p.sfx} />
      </Sequence>
      <Sequence from={INTRO - 90} durationInFrames={90}>
        <Audio src={staticFile("sfx/riser3.wav")} volume={0.55 * p.sfx} />
      </Sequence>
      <Sequence from={INTRO - 10} durationInFrames={30}>
        <Audio src={staticFile("sfx/whoosh3.wav")} volume={0.8 * p.sfx} />
      </Sequence>
      <Sequence from={INTRO} durationInFrames={60}>
        <Audio src={staticFile("sfx/impact.wav")} volume={0.7 * p.sfx} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const MyComposition = () => (
  <Composition
    id="ChillVlog"
    component={Main}
    durationInFrames={INTRO + VLOG + END}
    fps={FPS}
    width={1920}
    height={1080}
    defaultProps={{
      typed: "Sau những giờ học căng não...",
      kicker: "...là lúc tụi mình",
      big: "ĐI CHILL!",
      sub: "Hạ Môn · sau giờ học",
      outro1: "HỌC HẾT MÌNH",
      outro2: "CHƠI HẾT SỨC",
      endBig: "HẸN GẶP BẠN",
      endSmall: "ở Hạ Môn nhé! ✈️",
      sfx: 1,
    }}
  />
);
