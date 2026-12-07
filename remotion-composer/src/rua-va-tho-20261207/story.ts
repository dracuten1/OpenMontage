// Timeline & physics locked strictly to OpenMontage's VieNeu TTS timing (./timing.ts).
// Reuses the measured smootherstep camera grammar, creeping push-ins, 7-frame impact kicks, and thin-lens DOF.
import { SCENES, TOTAL_FRAMES, FPS } from "./timing";
import type { ToonLight } from "../three-toon/lights";
import type { ThreeToonDof } from "../three-toon/ThreeToonStage";

export { FPS, TOTAL_FRAMES };
export const TREE_Z = 48;
export const FINISH_Z = 90;
export type V3 = [number, number, number];
export type Speaker = "narrator" | "hare" | "tortoise";

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => {
  const u = clamp01(x);
  return u * u * (3 - 2 * u);
};
export const glide = (u: number) => {
  const x = clamp01(u);
  return x * x * x * (x * (6 * x - 15) + 10);
};

export type ShotDef = {
  id: number;
  sectionId: "s01" | "s02" | "s03" | "s04" | "s05" | "s06" | "s07";
  a: number;
  b: number;
  light: ToonLight;
  speaker: Speaker;
};

const S1 = SCENES["scene-1"];
const S2 = SCENES["scene-2"];
const S3 = SCENES["scene-3"];
const S4 = SCENES["scene-4"];
const S5 = SCENES["scene-5"];
const S6 = SCENES["scene-6"];
const S7 = SCENES["scene-7"];

export const SHOTS: ShotDef[] = [
  { id: 1, sectionId: "s01", a: S1.start_frame, b: S2.start_frame, light: "day", speaker: "narrator" },
  { id: 2, sectionId: "s02", a: S2.start_frame, b: S3.start_frame, light: "candy", speaker: "hare" },
  { id: 3, sectionId: "s03", a: S3.start_frame, b: S4.start_frame, light: "day", speaker: "narrator" },
  { id: 4, sectionId: "s04", a: S4.start_frame, b: S5.start_frame, light: "candy", speaker: "hare" },
  { id: 5, sectionId: "s05", a: S5.start_frame, b: S6.start_frame, light: "golden", speaker: "tortoise" },
  { id: 6, sectionId: "s06", a: S6.start_frame, b: S7.start_frame, light: "golden", speaker: "hare" },
  { id: 7, sectionId: "s07", a: S7.start_frame, b: TOTAL_FRAMES, light: "party", speaker: "tortoise" },
];

// Beat timestamps derived directly from scene boundaries + captions.json
export const GO_T = S3.start_seconds + 0.1;         // f = 420 ("Còi vang lên...")
export const WAKE_T = S6.start_seconds + 0.77;      // f = 1057 ("Thỏ giật mình bật dậy...")
export const SPRINT2_T = S6.start_seconds + 1.5;    // f = 1079
export const FINISH_T = S7.start_seconds + 1.33;    // f = 1301 ("Rùa cắt băng đỏ...")
export const FLASH_AT = S3.start_frame + 2;         // 4-frame white whistle flash

export const XFADE: Record<number, number> = { 5: 8, 7: 8 };

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) {
      return [
        { id: s.id - 1, alpha: 1 },
        { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) },
      ];
    }
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- race physics (t in seconds) ----------------
export const tortoiseX = () => -0.85;

/** Tortoise crawls steadily from z = 0 (at GO_T) to z = 48 (during S05) to z = 90 (at FINISH_T). */
export const tortoiseZ = (t: number) => {
  if (t <= GO_T) return 0;
  if (t <= FINISH_T) return ((t - GO_T) / (FINISH_T - GO_T)) * FINISH_Z;
  const extra = clamp01((t - FINISH_T) / 1.4);
  return FINISH_Z + 2.2 * smooth(extra);
};

export type HareState = { x: number; z: number; mode: "idle" | "sprint" | "nap" | "shock" | "exhausted"; speed: number };

export const hareState = (t: number): HareState => {
  if (t < GO_T) return { x: 0.85, z: 0, mode: "idle", speed: 0 };
  if (t < S4.start_seconds + 0.6) {
    const u = (t - GO_T) / (S4.start_seconds + 0.6 - GO_T);
    const z = 47.6 * smooth(clamp01(u));
    const lane = u > 0.78 ? 0.85 + 1.0 * smooth((u - 0.78) / 0.22) : 0.85;
    return { x: lane, z, mode: u > 0.88 ? "idle" : "sprint", speed: u > 0.88 ? 0.2 : 1.1 };
  }
  if (t < WAKE_T) {
    return { x: 1.85, z: TREE_Z, mode: "nap", speed: 0 };
  }
  if (t < SPRINT2_T) {
    return { x: 1.85, z: TREE_Z, mode: "shock", speed: 0 };
  }
  if (t < FINISH_T + 1.2) {
    const u = (t - SPRINT2_T) / (FINISH_T + 1.2 - SPRINT2_T);
    const x = 1.85 - 1.0 * smooth(clamp01(u / 0.25));
    const z = TREE_Z + (85.2 - TREE_Z) * (1 - (1 - clamp01(u)) ** 1.35);
    return { x, z, mode: u > 0.94 ? "exhausted" : "sprint", speed: u > 0.94 ? 0.1 : 1.3 };
  }
  return { x: 0.85, z: 85.2, mode: "exhausted", speed: 0 };
};

export const ribbonBroken = (t: number) => clamp01((t - FINISH_T) / 0.35);

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type ShotCam = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => ShotCam };

const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3,
  look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k,
  roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: ShotCam): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number): Cam => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};

const T = (f: number) => f / FPS;

const CAMS: Record<number, Key[]> = {
  // S01: Wide START arch + both racers, gentle push-in
  1: [
    { f: S1.start_frame, s: (f) => { const u = (f - S1.start_frame) / S1.duration_frames; return { pos: [-0.25 + 0.3 * u, 1.9 - 0.15 * u, 10.8 - 1.2 * u], look: [0, 1.45, 0], fov: 42 }; } },
  ],
  // S02: Candy carnival — close-up on Hare holding boba tea & sunglasses boasting
  2: [
    { f: S2.start_frame, s: (f) => { const u = (f - S2.start_frame) / S2.duration_frames; return { pos: [0.1 + 0.25 * u, 1.38 - 0.06 * u, 4.9 - 0.7 * u], look: [0.85, 1.15, 0], fov: 36, roll: -0.02 }; } },
  ],
  // S03: Whistle flash -> Hare rockets forward along rainbow track
  3: [
    { f: S3.start_frame, s: (f) => { const h = hareState(T(f)); return { pos: [h.x - 1.8, 1.2, h.z + 6.4], look: [h.x - 0.2, 0.98, h.z - 1.2], fov: 42, roll: -0.045 }; } },
  ],
  // S04: Candy shade tree — Hare boasts then slips on sleep mask and snores
  4: [
    { f: S4.start_frame, s: (f) => { const u = (f - S4.start_frame) / S4.duration_frames; return { pos: [0.55 + 0.35 * u, 1.22 - 0.06 * u, 53.8 - 1.4 * u], look: [1.85, 1.0, TREE_Z], fov: 36 }; } },
  ],
  // S05: Golden hour — low tracking shot as Tortoise quietly passes & talks
  5: [
    { f: S5.start_frame, s: (f) => { const tz = tortoiseZ(T(f)); return { pos: [-2.05, 0.96, tz + 5.6], look: [0.05, 0.85, tz - 0.7], fov: 40, roll: 0.02 }; } },
    { f: S5.start_frame + 125, dur: 26, s: (f) => { const tz = tortoiseZ(T(f)); return { pos: [-1.45, 1.02, tz + 4.8], look: [-0.65, 0.75, tz - 0.4], fov: 36, roll: 0 }; } },
  ],
  // S06: Golden hour shock wake-up -> frantic chase
  6: [
    { f: S6.start_frame, s: (f) => { const u = clamp01((f - S6.start_frame) / 45); return { pos: [0.8, 1.15, 53.0 - 0.7 * u], look: [1.85, 1.08, TREE_Z], fov: 36 }; } },
    { f: S6.start_frame + 60, dur: 20, s: (f) => { const h = hareState(T(f)); return { pos: [h.x - 1.9, 1.15, h.z + 6.5], look: [h.x - 0.15, 0.98, h.z], fov: 44, roll: -0.055 }; } },
  ],
  // S07: Party twilight finish arch — Tortoise cuts tape, holds trophy, confetti falls!
  7: [
    { f: S7.start_frame, s: (f) => { const u = (f - S7.start_frame) / S7.duration_frames; return { pos: [-1.15 + 0.65 * u, 1.38 + 0.08 * u, 99.0 - 1.8 * u], look: [-0.05, 1.35, FINISH_Z - 1.4], fov: 42, roll: 0.025 }; } },
  ],
};

const KICKS: [number, number][] = [
  [FLASH_AT, 0.14],
  [Math.round(WAKE_T * FPS), 0.18],
  [Math.round(FINISH_T * FPS), 0.16],
];

export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id] ?? CAMS[1], f);
  let dy = 0;
  let dr = 0;
  for (const [f0, a] of KICKS) {
    const k = f - f0;
    if (k >= 0 && k < 7) {
      const s = (k % 2 ? -1 : 1) * a * Math.exp(-k * 0.45);
      dy += s * 0.45;
      dr += s * 0.18;
    }
  }
  return { pos: [c.pos[0], c.pos[1] + dy, c.pos[2]], look: c.look, fov: c.fov, roll: c.roll + dr };
};

export const dofAt = (f: number): ThreeToonDof => {
  const id = shotAt(f).id;
  if (id === 1) return { cInf: 6, focus: () => [0, 1.1, 0] };
  if (id === 2) return { cInf: 13, focus: () => [0.85, 1.15, 0] };
  if (id === 3) return { cInf: 10, focus: (fr) => { const h = hareState(T(fr)); return [h.x, 1.0, h.z]; } };
  if (id === 4) return { cInf: 13, focus: () => [1.85, 0.95, TREE_Z] };
  if (id === 5) return { cInf: 13, focus: (fr) => [tortoiseX(), 0.72, tortoiseZ(T(fr))] };
  if (id === 6) return { cInf: 11, focus: (fr) => { const h = hareState(T(fr)); return [h.x, 1.0, h.z]; } };
  return { cInf: 9, focus: (fr) => [tortoiseX(), 0.85, tortoiseZ(T(fr))] };
};
