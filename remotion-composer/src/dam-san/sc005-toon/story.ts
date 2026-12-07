// Timeline, battle choreography, and 16:9 (1920x1080) camera grammar for Dam San Scene 5 (sc005).
// Locked to s05 narration beats (689 frames / 22.967 s @ 30 fps).
import type { ToonLight } from "../../three-toon/lights";
import type { ThreeToonDof } from "../../three-toon/ThreeToonStage";

export const FPS = 30;
export const TOTAL_FRAMES = 689;

export type V3 = [number, number, number];
export type ShotDef = { id: number; a: number; b: number; light: ToonLight };

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * clamp01(u);
export const smooth = (x: number) => {
  const u = clamp01(x);
  return u * u * (3 - 2 * u);
};
export const glide = (u: number) => {
  const x = clamp01(u);
  return x * x * x * (x * (6 * x - 15) + 10);
};

export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 200, light: "day" },
  { id: 2, a: 200, b: 276, light: "day" },
  { id: 3, a: 276, b: 408, light: "golden" },
  { id: 4, a: 408, b: 551, light: "golden" },
  { id: 5, a: 551, b: 689, light: "golden" },
];

export const XFADE: Record<number, number> = { 3: 8 };
export const FLASH_AT = 551;

// Key battle & FX frame beats
export const GRAB_F = 145;
export const CLASH1_F = 235;
export const CLASH2_F = 435;
export const YANG_AURA_A = 485;
export const YANG_AURA_B = 530;
export const WINDUP_F = 505;
export const PESTLE_A = 516;
export const PESTLE_B = 550;
export const SHATTER_B = 598;
export const GONG_RING_F = 566;

export const shotAt = (f: number): ShotDef =>
  SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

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

// ---------------- Village Geography Constants ----------------
export const LONGHOUSE_Z = -12;
export const GONG_POS: V3 = [0, 0, -2.5];
export const ARENA_R = 9;

// ---------------- Character & Prop Motion Helpers ----------------
export type ActorState = {
  visible: boolean;
  x: number;
  y: number;
  z: number;
  mirror: boolean;
};

export function hNhiState(f: number): ActorState {
  if (f < 200) {
    // Steps out of Nhà Dài deck (y = 1.6, z = -8.2), descends notched ladder, then abducted right
    if (f < 66) {
      const u = smooth(f / 66);
      return {
        visible: true,
        x: lerp(0.0, -0.4, u),
        y: lerp(1.6, 0.0, clamp01((f - 18) / 48)),
        z: lerp(-8.2, -5.4, u),
        mirror: false,
      };
    }
    if (f < GRAB_F) {
      const u = smooth((f - 66) / 36);
      return {
        visible: true,
        x: lerp(-0.4, -0.45, u),
        y: 0,
        z: lerp(-5.4, -4.0, u),
        mirror: false,
      };
    }
    const u = smooth((f - GRAB_F) / 55);
    return {
      visible: true,
      x: lerp(-0.45, 2.25, u),
      y: 0,
      z: lerp(-4.0, -3.0, u),
      mirror: false,
    };
  }
  if (f < 276) {
    // Freed behind the Shot 2 clash
    const u = smooth((f - 200) / 30);
    return { visible: true, x: lerp(2.7, 3.2, u), y: 0, z: lerp(-2.2, -1.7, u), mirror: true };
  }
  if (f < 408) {
    return { visible: true, x: -5.3, y: 0, z: 0.45, mirror: false };
  }
  if (f < 551) {
    return { visible: true, x: -4.9, y: 0, z: -0.45, mirror: false };
  }
  const u = smooth((f - 556) / 42);
  return {
    visible: true,
    x: lerp(-4.9, -2.45, u),
    y: 0,
    z: lerp(-0.45, 0.4, u),
    mirror: false,
  };
}

export function mtaoGruState(f: number): ActorState {
  if (f >= 276) return { visible: false, x: 0, y: 0, z: 0, mirror: true };
  if (f < 200) {
    if (f < 60) {
      const u = smooth(f / 60);
      return { visible: true, x: lerp(5.6, 4.4, u), y: 0, z: lerp(-3.3, -3.5, u), mirror: true };
    }
    if (f < GRAB_F) {
      const u = smooth((f - 60) / (GRAB_F - 60));
      return { visible: true, x: lerp(4.4, 0.72, u), y: 0, z: lerp(-3.5, -3.9, u), mirror: true };
    }
    const u = smooth((f - GRAB_F) / 55);
    return { visible: true, x: lerp(0.72, 3.45, u), y: 0, z: lerp(-3.9, -2.9, u), mirror: false };
  }
  // Shot 2: turns to defend, then knocked down at CLASH1_F = 235
  if (f < CLASH1_F) {
    const u = smooth((f - 200) / 30);
    return { visible: true, x: lerp(1.5, 1.05, u), y: 0, z: 0.45, mirror: true };
  }
  const kd = smooth((f - CLASH1_F) / 18);
  return { visible: true, x: lerp(1.05, 2.85, kd), y: 0, z: lerp(0.45, 0.6, kd), mirror: true };
}

export function damSanState(f: number): ActorState {
  if (f < 200) return { visible: false, x: -7.5, y: 0, z: 0.6, mirror: false };
  if (f < 276) {
    if (f < CLASH1_F) {
      const u = smooth((f - 200) / (CLASH1_F - 200));
      return { visible: true, x: lerp(-7.4, -0.75, u), y: 0, z: lerp(0.65, 0.45, u), mirror: false };
    }
    const u = smooth((f - CLASH1_F) / 28);
    return { visible: true, x: lerp(-0.75, -0.35, u), y: 0, z: 0.45, mirror: false };
  }
  if (f < 408) {
    const u = smooth((f - 276) / 36);
    return { visible: true, x: lerp(-4.4, -3.7, u), y: 0, z: lerp(1.3, 1.05, u), mirror: false };
  }
  if (f < 551) {
    // Fierce duel around x = -2.8, lunging at CLASH2_F = 435
    if (f < CLASH2_F) {
      const u = smooth((f - 408) / (CLASH2_F - 408));
      return { visible: true, x: lerp(-2.8, -1.05, u), y: 0, z: 0.8, mirror: false };
    }
    if (f < 476) {
      const u = smooth((f - CLASH2_F) / 41);
      return { visible: true, x: lerp(-1.05, -2.8, u), y: 0, z: 0.8, mirror: false };
    }
    return { visible: true, x: -2.8, y: 0, z: 0.8, mirror: false };
  }
  // Shot 5: triumphant step toward center
  const u = smooth((f - 558) / 48);
  return { visible: true, x: lerp(-2.8, -0.95, u), y: 0, z: lerp(0.8, 0.5, u), mirror: false };
}

export type ElephantState = {
  visible: boolean;
  x: number;
  z: number;
  yaw: number;
  step: number;
};

export function elephantState(f: number): ElephantState {
  if (f < 276) return { visible: false, x: 14, z: -1.5, yaw: -1.75, step: 0 };
  if (f < 408) {
    const u = smooth((f - 276) / 118);
    return {
      visible: true,
      x: lerp(11.6, 3.6, u),
      z: lerp(-1.5, -0.55, u),
      yaw: lerp(-1.68, -1.85, u),
      step: u < 0.98 ? ((f - 276) / 24) : 0,
    };
  }
  return {
    visible: true,
    x: 6.9,
    z: -1.55,
    yaw: -1.96,
    step: 0,
  };
}

export function mtaoMxayState(f: number): ActorState {
  if (f < 276) return { visible: false, x: 14, y: 0, z: 0, mirror: true };
  if (f < 408) {
    const el = elephantState(f);
    // Seated/standing in the wooden howdah atop the War Elephant
    return { visible: true, x: el.x, y: 2.65, z: el.z + 0.05, mirror: true };
  }
  if (f < 551) {
    if (f < CLASH2_F) {
      const u = smooth((f - 408) / (CLASH2_F - 408));
      return { visible: true, x: lerp(2.8, 1.05, u), y: 0, z: 0.8, mirror: true };
    }
    if (f < 476) {
      const u = smooth((f - CLASH2_F) / 41);
      return { visible: true, x: lerp(1.05, 2.8, u), y: 0, z: 0.8, mirror: true };
    }
    return { visible: true, x: 2.8, y: 0, z: 0.8, mirror: true };
  }
  // Shot 5: armor shattered, knocked back & defeated
  const u = smooth((f - 551) / 32);
  return { visible: true, x: lerp(2.8, 3.75, u), y: 0, z: lerp(0.8, 1.05, u), mirror: true };
}

export function pestleArc(f: number): { active: boolean; x: number; y: number; z: number; u: number } {
  if (f < PESTLE_A || f > PESTLE_B) return { active: false, x: 0, y: 0, z: 0, u: 0 };
  const u = clamp01((f - PESTLE_A) / (PESTLE_B - PESTLE_A));
  const x = lerp(-2.5, 2.72, u);
  const y = lerp(1.52, 1.76, u) + Math.sin(u * Math.PI) * 0.72;
  const z = 0.86;
  return { active: true, x, y, z, u };
}

// ---------------- 16:9 Widescreen Camera Choreography ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type ShotCam = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => ShotCam };

const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3,
  look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k,
  roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: ShotCam): Cam => ({ fov: 41, roll: 0, ...c });
const run = (keys: Key[], f: number): Cam => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};

const CAMS: Record<number, Key[]> = {
  // Shot 1 (0..200): Nhà Dài reveal -> H'Nhị descends ladder -> Mtao Grứ sneaks up & abducts her
  1: [
    {
      f: 0,
      s: (f) => {
        const u = clamp01(f / 200);
        return {
          pos: [lerp(-1.4, 0.75, u), lerp(2.85, 2.15, u), lerp(7.8, 4.4, u)],
          look: [lerp(-0.2, 1.35, smooth(u)), lerp(2.25, 1.35, u), lerp(-7.2, -3.5, u)],
          fov: lerp(43, 39, u),
          roll: lerp(-0.01, 0.012, u),
        };
      },
    },
  ],
  // Shot 2 (200..276): Đăm Săn charges across village square, clashes shields, knocks Mtao Grứ down
  2: [
    {
      f: 200,
      s: (f) => {
        const u = clamp01((f - 200) / 76);
        const ds = damSanState(f);
        return {
          pos: [lerp(-2.8, 0.5, smooth(u)), lerp(1.78, 1.62, u), lerp(8.1, 6.4, u)],
          look: [lerp(ds.x * 0.45, 0.75, smooth(u)), lerp(1.3, 1.18, u), 0.35],
          fov: lerp(42, 39, u),
          roll: lerp(-0.025, 0.015, u),
        };
      },
    },
  ],
  // Shot 3 (276..408): Sunset golden shift; War Elephant stomps into square with Mtao Mxây in howdah
  3: [
    {
      f: 276,
      s: (f) => {
        const u = clamp01((f - 276) / 132);
        const el = elephantState(f);
        return {
          pos: [lerp(-2.4, 1.15, smooth(u)), lerp(1.45, 1.95, u), lerp(10.6, 8.8, u)],
          look: [lerp(el.x * 0.42, 0.85, smooth(u)), lerp(2.1, 2.2, u), -0.35],
          fov: lerp(44, 41, u),
          roll: lerp(0.02, -0.012, u),
        };
      },
    },
  ],
  // Shot 4 (408..551): Duel before bronze gong -> Yàng's golden aura -> pestle flies into Mtao Mxây's ear
  4: [
    {
      f: 408,
      s: (f) => {
        const u = clamp01((f - 408) / 80);
        return {
          pos: [lerp(0.25, -0.55, u), lerp(1.88, 1.72, u), lerp(9.8, 8.6, u)],
          look: [lerp(0.0, -0.35, u), lerp(1.55, 1.62, u), -0.3],
          fov: lerp(42, 40, u),
          roll: lerp(-0.012, 0.01, u),
        };
      },
    },
    {
      f: 486,
      dur: 24,
      s: (f) => {
        const u = clamp01((f - 486) / 65);
        const trackX = f >= PESTLE_A ? lerp(-1.3, 1.65, smooth((f - PESTLE_A) / 34)) : lerp(-0.6, -1.35, u);
        return {
          pos: [lerp(-0.95, 0.85, smooth(u)), lerp(1.92, 1.78, u), lerp(8.1, 7.6, u)],
          look: [trackX, lerp(1.75, 1.65, u), 0.75],
          fov: lerp(40, 38.5, u),
          roll: lerp(0.015, -0.018, u),
        };
      },
    },
  ],
  // Shot 5 (551..689): White flash -> Armor shatter -> Triumphant hero sweep around gong & village
  5: [
    {
      f: 551,
      s: (f) => {
        const u = clamp01((f - 551) / 48);
        return {
          pos: [lerp(1.2, 0.4, u), lerp(1.72, 1.82, u), lerp(8.0, 8.8, u)],
          look: [lerp(1.5, 0.4, u), lerp(1.5, 1.55, u), 0.4],
          fov: lerp(39, 41, u),
          roll: lerp(-0.025, 0.0, u),
        };
      },
    },
    {
      f: 590,
      dur: 48,
      s: (f) => {
        const u = clamp01((f - 590) / 99);
        return {
          pos: [lerp(0.2, -1.6, smooth(u)), lerp(1.92, 2.35, u), lerp(9.4, 11.8, u)],
          look: [lerp(-0.2, -0.15, u), lerp(1.6, 1.75, u), lerp(-0.4, -1.8, u)],
          fov: lerp(41, 44, u),
          roll: lerp(0.01, 0.018, u),
        };
      },
    },
  ],
};

const KICKS: [number, number][] = [
  [CLASH1_F, 0.16],
  [CLASH2_F, 0.15],
  [WINDUP_F, 0.11],
  [FLASH_AT + 1, 0.2],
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
  if (id === 1) {
    return {
      cInf: 7,
      focus: (fr) => {
        const h = hNhiState(fr);
        return [h.x, h.y + 1.0, h.z];
      },
    };
  }
  if (id === 2) {
    return {
      cInf: 9,
      focus: (fr) => {
        const ds = damSanState(fr);
        return [ds.x * 0.5, 1.15, 0.45];
      },
    };
  }
  if (id === 3) {
    return {
      cInf: 7,
      focus: (fr) => {
        const el = elephantState(fr);
        return [el.x * 0.55, 2.0, el.z];
      },
    };
  }
  if (id === 4) {
    return {
      cInf: 9,
      focus: (fr) => {
        if (fr >= PESTLE_A) {
          const p = pestleArc(fr);
          return [p.x, p.y, p.z];
        }
        return [0, 1.4, 0.6];
      },
    };
  }
  return {
    cInf: 7,
    focus: (fr) => {
      const ds = damSanState(fr);
      return [ds.x, 1.35, ds.z];
    },
  };
};
