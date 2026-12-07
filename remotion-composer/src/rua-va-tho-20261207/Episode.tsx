// "Rùa và Thỏ: Đại Chiến Đường Đua Cầu Vồng" — OpenMontage 3D-Toon Episode
// Combines ThreeToonStage (InkPass + LensBlur + GradeEffect), VieNeu TTS audio stems, and speaker-coded captions.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import captionsJson from "../../public/rua-va-tho-20261207/captions.json";
import { ThreeToonStage } from "../three-toon/ThreeToonStage";
import { RainbowRaceWorld } from "./world";
import { ASSET_BASE, FPS, SCENES, SCENE_ORDER, TOTAL_FRAMES } from "./timing";
import { FLASH_AT, SHOTS, Speaker, dofAt, layersAt, shotAt } from "./story";
import { ensureFonts, FONTS } from "../channels/toon-3d-lab/theme";

export { TOTAL_FRAMES };
ensureFonts();

type CaptionPhrase = { text: string; global_start: number; global_end: number };
const ALL_PHRASES: { sectionId: string; text: string; a: number; b: number }[] = Object.entries(
  (captionsJson as { captions: Record<string, CaptionPhrase[]> }).captions,
).flatMap(([sid, arr]) =>
  arr.map((p) => ({
    sectionId: sid,
    text: p.text,
    a: Math.round(p.global_start * FPS),
    b: Math.round(p.global_end * FPS),
  })),
);

const SPEAKER_UI: Record<Speaker, { badge?: string; bg: string; highlight: string }> = {
  narrator: { bg: "rgba(15, 23, 42, 0.78)", highlight: "#fde047" },
  hare: { badge: "🐰 THỎ", bg: "#e11d48", highlight: "#ff9eb6" },
  tortoise: { badge: "🐢 RÙA", bg: "#059669", highlight: "#fde047" },
};

const SpeakerCaptions: React.FC = () => {
  const f = useCurrentFrame();
  const shot = shotAt(f);
  const phrase = ALL_PHRASES.find((p) => f >= p.a && f < p.b);
  if (!phrase) return null;

  // Show character badge only during their quoted dialogue, otherwise narrator style
  const sp: Speaker =
    shot.id === 2 && f >= 256 ? "hare"
    : shot.id === 4 && f >= 675 ? "hare"
    : shot.id === 5 && f >= 954 ? "tortoise"
    : shot.id === 6 && f >= 1104 && f < 1154 ? "hare"
    : shot.id === 7 && f >= 1370 ? "tortoise"
    : "narrator";
  const ui = SPEAKER_UI[sp];

  return (
    <AbsoluteFill style={{ pointerEvents: "none", justifyContent: "flex-end", alignItems: "center", paddingBottom: 230 }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          maxWidth: 920,
          padding: "0 36px",
        }}
      >
        {ui.badge && (
          <div
            style={{
              background: ui.bg,
              color: "#ffffff",
              fontFamily: FONTS.heading,
              fontWeight: 900,
              fontSize: 30,
              letterSpacing: "0.04em",
              padding: "8px 24px",
              borderRadius: 999,
              border: "4px solid #241726",
              boxShadow: "0 6px 0 #241726",
            }}
          >
            {ui.badge}
          </div>
        )}
        <div
          style={{
            background: "rgba(18, 16, 28, 0.82)",
            border: `4px solid ${sp === "narrator" ? "#241726" : ui.bg}`,
            borderRadius: 24,
            padding: "16px 30px",
            textAlign: "center",
            boxShadow: "0 8px 0 rgba(36, 23, 38, 0.9)",
          }}
        >
          <span
            style={{
              fontFamily: FONTS.heading,
              fontWeight: 800,
              fontSize: 44,
              lineHeight: 1.3,
              color: sp === "narrator" ? "#ffffff" : ui.highlight,
              textShadow: "0 3px 0 #120e1c",
            }}
          >
            {phrase.text}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const RuaVaTho3D: React.FC = () => {
  const f = useCurrentFrame();
  const createWorld = useMemo(() => () => new RainbowRaceWorld(), []);
  const flash = f >= FLASH_AT && f < FLASH_AT + 4 ? [1, 0.75, 0.45, 0.2][f - FLASH_AT] : 0;

  return (
    <AbsoluteFill>
      <ThreeToonStage
        layers={layersAt(f)}
        createWorld={createWorld}
        lightFor={(id) => SHOTS[id - 1].light}
        dofAt={dofAt}
        flashOpacity={flash}
      >
        <SpeakerCaptions />
      </ThreeToonStage>

      {SCENE_ORDER.map((key) => {
        const sc = SCENES[key];
        return (
          <Sequence key={key} from={sc.start_frame} durationInFrames={sc.duration_frames}>
            <Audio src={staticFile(`${ASSET_BASE}/audio/voice_${sc.sectionId}.wav`)} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
