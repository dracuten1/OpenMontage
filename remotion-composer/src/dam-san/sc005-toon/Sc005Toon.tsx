// Widescreen (1920x1080) 3D-toon remake of Dam San Scene 5 (sc005: Chiến trận Mtao Grứ & Mtao Mxây).
// Uses shared VnMythThreeToonScene + original dam-san sc005 narration audio + vn-myth lower-third captions.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import captionsJson from "../../../public/dam-san/captions.json";
import {
  VnMythThreeToonScene,
  sliceEpisodeCaptions,
  type RawTimedCaption,
} from "../../channels/vn-myth";
import { DamSanBattleWorld } from "./world";
import { FLASH_AT, FPS, SHOTS, TOTAL_FRAMES, dofAt, layersAt } from "./story";

export { TOTAL_FRAMES };

const S05_START_S = 72.8;
const S05_END_S = 95.7667;

const S05_CAPTIONS = sliceEpisodeCaptions(
  captionsJson as RawTimedCaption[],
  S05_START_S,
  S05_END_S,
  TOTAL_FRAMES,
  FPS,
);

export const Sc005Toon: React.FC = () => {
  const f = useCurrentFrame();
  const createWorld = useMemo(() => () => new DamSanBattleWorld(), []);
  const flash = f >= FLASH_AT && f < FLASH_AT + 4 ? [1, 0.75, 0.45, 0.2][f - FLASH_AT] : 0;

  return (
    <AbsoluteFill>
      <VnMythThreeToonScene
        layers={layersAt(f)}
        createWorld={createWorld}
        lightFor={(id) => SHOTS[id - 1].light}
        dofAt={dofAt}
        flashOpacity={flash}
        captions={S05_CAPTIONS}
      />

      <Audio src={staticFile("dam-san/sc005_3d_toon_voice.wav")} />
    </AbsoluteFill>
  );
};
