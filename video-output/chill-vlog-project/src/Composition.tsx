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
import { CHAPTERS, END, FPS, INTRO, STICKERS, VLOG } from "./theme";
import { Intro, IntroProps } from "./Intro";
import { Chapter, EndCard, Sticker, TowerOutro } from "./Overlays";

const sec = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const XF = 15; // crossfade intro -> vlog (frames)

const VlogFootage: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("vlog.mp4")} muted />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 75% at 50% 50%, transparent 62%, rgba(10,0,25,0.45) 100%)" }} />
  </AbsoluteFill>
);

const IntroFade: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [INTRO - XF, INTRO], [1, 0], clamp);
  return <AbsoluteFill style={{ opacity: op }}>{children}</AbsoluteFill>;
};

type Props = IntroProps & { outro1: string; outro2: string; endBig: string; endSmall: string };

export const Main: React.FC<Props> = (p) => {
  const towerStart = sec(86.4);
  const endStart = sec(91.3);
  const vlogStart = INTRO - XF;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* VLOG + overlays (original audio only) */}
      <Sequence from={vlogStart} durationInFrames={VLOG}>
        <VlogFootage />
        <Audio src={staticFile("vlog.wav")} volume={(f) => interpolate(f, [0, XF], [0, 1], clamp)} />
        {STICKERS.map((s, i) => (
          <Sequence key={i} from={sec(s.t)} durationInFrames={sec(s.d)}>
            <Sticker s={s} dur={sec(s.d)} seed={i} />
          </Sequence>
        ))}
        {CHAPTERS.map((c, i) => (
          <Sequence key={`ch${i}`} from={sec(c.t)} durationInFrames={sec(c.d)}>
            <Chapter title={c.title} sub={c.sub} dur={sec(c.d)} />
          </Sequence>
        ))}
        <Sequence from={towerStart} durationInFrames={endStart - towerStart}>
          <TowerOutro l1={p.outro1} l2={p.outro2} dur={endStart - towerStart} />
        </Sequence>
        <Sequence from={endStart} durationInFrames={VLOG - endStart}>
          <EndCard big={p.endBig} small={p.endSmall} dur={VLOG - endStart} />
        </Sequence>
      </Sequence>

      {/* INTRO on top, fades into the vlog. Audio: original music from the towers scene. */}
      <Sequence durationInFrames={INTRO}>
        <IntroFade>
          <Intro typed={p.typed} kicker={p.kicker} big={p.big} sub={p.sub} dur={INTRO} />
        </IntroFade>
        <Audio
          src={staticFile("vlog.wav")}
          trimBefore={sec(86.2)}
          volume={(f) => interpolate(f, [0, 20, INTRO - XF, INTRO], [0, 0.9, 0.9, 0], clamp)}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

export const MyComposition = () => (
  <Composition
    id="ChillVlog"
    component={Main}
    durationInFrames={INTRO - XF + VLOG + END}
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
    }}
  />
);
