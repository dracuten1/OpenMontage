import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeToonStage, type ThreeToonStageProps } from "../../three-toon/ThreeToonStage";
import { COLORS, FONTS, FPS, H, SAFE, W } from "./theme";

export const VN_MYTH_STAGE_DEFAULTS = {
  width: W,
  height: H,
  background: COLORS.surfaceAlt,
} as const;

export type RawTimedCaption = {
  text: string;
  start: number;
  end: number;
  speaker?: string;
};

export type VnMythCaptionCue = {
  text: string;
  a: number;
  b: number;
  speaker?: string;
  speakerLabel?: string;
  accent?: string;
};

export function sliceEpisodeCaptions(
  captions: RawTimedCaption[],
  startSec: number,
  endSec: number,
  totalFrames: number,
  fps = FPS,
): VnMythCaptionCue[] {
  return captions
    .filter((c) => c.start >= startSec - 0.1 && c.start < endSec - 0.2)
    .map((c) => ({
      text: c.text,
      a: Math.max(0, Math.round((c.start - startSec) * fps)),
      b: Math.min(totalFrames, Math.round((c.end - startSec) * fps)),
      ...(c.speaker ? { speaker: c.speaker } : {}),
    }));
}

export const VnMythSubtitleBar: React.FC<{
  captions: VnMythCaptionCue[];
  paddingBottom?: number;
  maxWidth?: number;
}> = ({ captions, paddingBottom = 52, maxWidth }) => {
  const f = useCurrentFrame();
  const cap = captions.find((c) => f >= c.a && f < c.b);
  if (!cap) return null;

  const borderColor = cap.accent ?? COLORS.amber;
  const resolvedMaxWidth = Math.min(SAFE.subWidth, maxWidth ?? 1420);

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom,
      }}
    >
      <div
        style={{
          background: "rgba(16, 12, 10, 0.84)",
          border: `3px solid ${borderColor}`,
          borderRadius: 14,
          padding: "12px 28px",
          maxWidth: resolvedMaxWidth,
          textAlign: "center",
          boxShadow: "0 8px 24px rgba(0, 0, 0, 0.55)",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
        }}
      >
        {cap.speakerLabel && (
          <span
            style={{
              background: cap.accent ?? COLORS.vermilion,
              color: COLORS.white,
              fontFamily: FONTS.body,
              fontWeight: 800,
              fontSize: 22,
              lineHeight: 1.2,
              letterSpacing: 0.6,
              textTransform: "uppercase",
              padding: "4px 12px",
              borderRadius: 8,
              flexShrink: 0,
            }}
          >
            {cap.speakerLabel}
          </span>
        )}
        <span
          style={{
            fontFamily: FONTS.body,
            fontWeight: 700,
            fontSize: 34,
            lineHeight: 1.35,
            color: COLORS.white,
            textShadow: "0 2px 4px rgba(0, 0, 0, 0.8)",
          }}
        >
          {cap.text}
        </span>
      </div>
    </AbsoluteFill>
  );
};

export type VnMythThreeToonSceneProps = Omit<
  ThreeToonStageProps,
  "width" | "height" | "background"
> & {
  width?: number;
  height?: number;
  background?: string;
  captions?: VnMythCaptionCue[];
};

export const VnMythThreeToonScene: React.FC<VnMythThreeToonSceneProps> = ({
  width = VN_MYTH_STAGE_DEFAULTS.width,
  height = VN_MYTH_STAGE_DEFAULTS.height,
  background = VN_MYTH_STAGE_DEFAULTS.background,
  captions,
  children,
  ...stageProps
}) => (
  <ThreeToonStage
    width={width}
    height={height}
    background={background}
    {...stageProps}
  >
    {captions && captions.length > 0 && <VnMythSubtitleBar captions={captions} />}
    {children}
  </ThreeToonStage>
);
