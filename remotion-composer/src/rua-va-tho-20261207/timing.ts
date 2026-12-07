// Frozen timing contract derived strictly from projects/rua-va-tho-20261207/assets/scene_timing.json
import cuesData from "../../public/rua-va-tho-20261207/cues.json";
import { BRAND_BUMPER_FRAMES } from "../components/news";
import { CuesMap, resolveCueFrame } from "../core/timingCues";

export const FPS = 30 as const;
export const ASSET_BASE = "rua-va-tho-20261207" as const;
export const ARCHIVAL_IMG_FILTER = "contrast(1.08) brightness(0.92)" as const;

const ALIGNED_CUES: CuesMap = (cuesData as { cues?: CuesMap }).cues ?? {};

export function cueFrame(
  sectionId: string,
  phrase: string,
  fallbackFrame = 0,
  leadFrames = 3,
): number {
  return resolveCueFrame(ALIGNED_CUES, sectionId, phrase, fallbackFrame, leadFrames);
}

export function after(frame: number, start: number): boolean {
  return frame >= start;
}

export function between(frame: number, start: number, end: number): boolean {
  return frame >= start && frame < end;
}

export interface SceneTimingEntry {
  scene_id: string;
  sectionId: string;
  start_frame: number;
  duration_frames: number;
  start_seconds: number;
  end_seconds: number;
  speech_seconds: number;
}

export const SCENES: Record<string, SceneTimingEntry> = {
  "scene-1": { scene_id: "scene-1", sectionId: "s01", start_frame: 0, duration_frames: 217, start_seconds: 0.0, end_seconds: 7.233, speech_seconds: 6.98 },
  "scene-2": { scene_id: "scene-2", sectionId: "s02", start_frame: 217, duration_frames: 200, start_seconds: 7.233, end_seconds: 13.9, speech_seconds: 6.406 },
  "scene-3": { scene_id: "scene-3", sectionId: "s03", start_frame: 417, duration_frames: 189, start_seconds: 13.9, end_seconds: 20.2, speech_seconds: 6.061 },
  "scene-4": { scene_id: "scene-4", sectionId: "s04", start_frame: 606, duration_frames: 194, start_seconds: 20.2, end_seconds: 26.667, speech_seconds: 6.203 },
  "scene-5": { scene_id: "scene-5", sectionId: "s05", start_frame: 800, duration_frames: 234, start_seconds: 26.667, end_seconds: 34.467, speech_seconds: 7.539 },
  "scene-6": { scene_id: "scene-6", sectionId: "s06", start_frame: 1034, duration_frames: 227, start_seconds: 34.467, end_seconds: 42.034, speech_seconds: 7.307 },
  "scene-7": { scene_id: "scene-7", sectionId: "s07", start_frame: 1261, duration_frames: 208, start_seconds: 42.034, end_seconds: 48.967, speech_seconds: 6.682 },
};

export const SCENE_ORDER = ["scene-1", "scene-2", "scene-3", "scene-4", "scene-5", "scene-6", "scene-7"] as const;
export const SCENES_END_FRAME = 1469;
export const TOTAL_FRAMES = 1469;
export { BRAND_BUMPER_FRAMES };
