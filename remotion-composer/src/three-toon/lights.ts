// Light presets per mood/time of day: day, candy (pastel carnival), golden (sunset), party (festive twilight).
// The sun is CAMERA-RELATIVE and frozen per shot.
export type ToonLight = "day" | "candy" | "golden" | "party";
type C3 = [number, number, number];

export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3;
  blob: C3; actorShadow: boolean;
  top: string; hor: string; skyCurve: C3; fog: string; fogNear: number; fogFar: number; sunDisc: string;
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;
  bias: number; normalBias: number;
};

export const LIGHTS: Record<ToonLight, LightPreset> = {
  day: {
    az: 75, el: 48,
    lit: [1.58, 1.5, 1.33], shade: [0.3, 0.29, 0.36], lift: [0.05, 0.06, 0.11], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.94, 0.92], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.90, 0.96],
    blob: [0.62, 0.58, 0.58], actorShadow: false,
    top: "#3e7fd2", hor: "#b8d0ec", skyCurve: [0.0, 0.5, 0.6], fog: "#b8d0ec", fogNear: 25, fogFar: 300, sunDisc: "#000000",
    sunCol: "#fff3e0", sunI: 2.8, sky: "#dcecff", ground: "#b49a78", hemiI: 0.55,
    bias: -0.00025, normalBias: 0.015,
  },
  candy: {
    az: 62, el: 52,
    lit: [1.62, 1.46, 1.48], shade: [0.34, 0.30, 0.44], lift: [0.08, 0.07, 0.14], lambert: 0.32, sideK: 0.86, term: 0.22,
    charTint: [1.0, 0.96, 0.98], charShade: 0.88, charGrad: 0.06, bodyGrad: 0.18, sideTint: [0.93, 0.90, 0.98],
    blob: [0.62, 0.58, 0.66], actorShadow: false,
    top: "#4db8e8", hor: "#ffd6eb", skyCurve: [0.0, 0.5, 0.6], fog: "#f5d7ec", fogNear: 35, fogFar: 320, sunDisc: "#000000",
    sunCol: "#fff5f9", sunI: 2.7, sky: "#ffe6f4", ground: "#b8d9c8", hemiI: 0.6,
    bias: -0.00025, normalBias: 0.015,
  },
  golden: {
    az: 6, el: 7,
    lit: [1.5, 0.68, 0.24], shade: [0.15, 0.15, 0.3], lift: [0.04, 0.06, 0.17], lambert: 0.35, sideK: 0.82, term: 0.07,
    charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.80, 0.95],
    blob: [0.75, 0.74, 0.9], actorShadow: true,
    top: "#6a4f8c", hor: "#ffd08a", skyCurve: [0.05, 0.6, 1.0], fog: "#efb489", fogNear: 50, fogFar: 380, sunDisc: "#ffcf9e",
    sunCol: "#ffab5e", sunI: 5.5, sky: "#d8b0b8", ground: "#8a6a60", hemiI: 0.5,
    bias: -0.0006, normalBias: 0.03,
  },
  party: {
    az: 24, el: 22,
    lit: [1.62, 1.26, 0.98], shade: [0.24, 0.20, 0.44], lift: [0.08, 0.06, 0.20], lambert: 0.34, sideK: 0.84, term: 0.14,
    charTint: [1.0, 0.90, 0.86], charShade: 0.88, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.88, 0.84, 0.98],
    blob: [0.68, 0.64, 0.84], actorShadow: true,
    top: "#2d2875", hor: "#ff90b8", skyCurve: [0.05, 0.6, 1.0], fog: "#d992c0", fogNear: 55, fogFar: 360, sunDisc: "#ffe19c",
    sunCol: "#ffd08a", sunI: 4.2, sky: "#e8b4e0", ground: "#5c4a78", hemiI: 0.58,
    bias: -0.0004, normalBias: 0.02,
  },
};

export type WorldLook = {
  sky: { c: string[]; e: number[] };
  water: { near: string; mid: string; far: string; crest: string; trough: string; glint: string; shade: C3 };
  bounce: C3;
  sat: number;
  cloud: { lit: string; mid: string; shade: string };
};

export const LOOK: Record<ToonLight, WorldLook> = {
  day: {
    sky: { c: ["#b8d0ec", "#9cbfea", "#6a9fe0", "#4f8cdb", "#3373cc"], e: [0, 3, 8, 16, 40] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0, 0, 0],
    sat: 1.08,
  },
  candy: {
    sky: { c: ["#ffd9eb", "#c7eef4", "#7ce2e8", "#55b8e8", "#4f86df"], e: [0, 4, 10, 18, 40] },
    water: { near: "#38d9c0", mid: "#28a6d6", far: "#4668c4", crest: "#b4fff0", trough: "#1e508f", glint: "#ffffff", shade: [0.55, 0.60, 0.78] },
    cloud: { lit: "#fff9fc", mid: "#f7d9eb", shade: "#c9c4eb" },
    bounce: [0.02, 0.01, 0.02],
    sat: 1.15,
  },
  golden: {
    sky: { c: ["#ffc47c", "#f7ae78", "#e8967c", "#c4848e", "#8a6f8a"], e: [0, 4, 10, 20, 40] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" },
    bounce: [0.04, 0.02, 0.0],
    sat: 1.1,
  },
  party: {
    sky: { c: ["#ff9ec6", "#e884be", "#9b6bc9", "#5c4ba8", "#2d2875"], e: [0, 4, 11, 22, 42] },
    water: { near: "#38529a", mid: "#5c4ba8", far: "#d484b4", crest: "#f8b4dc", trough: "#221e54", glint: "#ffe8b0", shade: [0.45, 0.44, 0.76] },
    cloud: { lit: "#ffe0ee", mid: "#e8a8d8", shade: "#7c68b8" },
    bounce: [0.04, 0.02, 0.05],
    sat: 1.16,
  },
};
