// 2D cartoon cast & epic Central Highlands FX for Đăm Săn Scene 5 ("Chiến trận Mtao Grứ & Mtao Mxây").
// Built with src/three-toon/toon.ts Pen API on the 600 x 1000 design canvas (soles at y = 975).
// Style: shadedFill / gradFill, thick-thin plum inkRing (#241726), stick limbs with ink-dot hands,
// deadpan/heroic eyes (no blush, no eye catchlights), authentic Ê Đê thổ cẩm & bronze/iron gear.
import { Pen, INK, shade } from "../../three-toon/toon";

type P2 = [number, number];

const rad = (d: number): number => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));

const LIGHT = rad(-120);
const THICK = rad(64);

const rnd = (seed: number, k: number): number => {
  const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const ellPts = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  a0 = 0,
  a1 = 360,
  rot = 0,
  n = 44
): P2[] => {
  const r = rad(rot);
  const cr = Math.cos(r);
  const sr = Math.sin(r);
  const full = Math.abs(a1 - a0) >= 359.99;
  const count = full ? n - 1 : n;
  const pts: P2[] = [];
  for (let i = 0; i <= count; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n);
    const x = rx * Math.cos(a);
    const y = ry * Math.sin(a);
    pts.push([cx + x * cr - y * sr, cy + x * sr + y * cr]);
  }
  return pts;
};

const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 6): P2[] => {
  const pts: P2[] = [];
  const corners: Array<[number, number, number]> = [
    [x1 - r, y0 + r, -90],
    [x1 - r, y1 - r, 0],
    [x0 + r, y1 - r, 90],
    [x0 + r, y0 + r, 180],
  ];
  for (const [cx, cy, a] of corners) {
    for (let i = 0; i <= n; i++) {
      const ang = rad(a + (90 * i) / n);
      pts.push([cx + r * Math.cos(ang), cy + r * Math.sin(ang)]);
    }
  }
  return pts;
};

/** Tapered stroke (thick end at `a`), used for heroic/fierce brows. */
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK): void => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  const nx = -dy / l;
  const ny = dx / l;
  p.poly(
    [
      [a[0] + (nx * wa) / 2, a[1] + (ny * wa) / 2],
      [b[0] + (nx * wb) / 2, b[1] + (ny * wb) / 2],
      [b[0] - (nx * wb) / 2, b[1] - (ny * wb) / 2],
      [a[0] - (nx * wa) / 2, a[1] - (ny * wa) / 2],
    ],
    col,
    0
  );
  p.dot(a[0], a[1], wa / 2, col);
  p.dot(b[0], b[1], wb / 2, col);
};

/** Draw Ê Đê geometric thổ cẩm stripe band (red/gold/white zigzags & diamonds). */
const drawThoCamBand = (
  p: Pen,
  x0: number,
  x1: number,
  y: number,
  h: number,
  red = "#c82333",
  gold = "#facc15"
): void => {
  p.poly(rrect(x0, y, x1, y + h, 3), red, 5);
  p.stroke(
    [
      [x0 + 4, y + 5],
      [x1 - 4, y + 5],
    ],
    4,
    gold
  );
  p.stroke(
    [
      [x0 + 4, y + h - 5],
      [x1 - 4, y + h - 5],
    ],
    4,
    gold
  );
  const step = 22;
  for (let x = x0 + 14; x < x1 - 10; x += step) {
    const cy = y + h * 0.5;
    p.poly(
      [
        [x, cy - 6],
        [x + 6, cy],
        [x, cy + 6],
        [x - 6, cy],
      ],
      gold,
      0
    );
    p.dot(x, cy, 2.2, "#fef3c7");
  }
};

/** Round gleaming bronze shield (#d49b28) with embossed center boss. */
const drawBronzeShield = (p: Pen, cx: number, cy: number, r: number): void => {
  const rim = ellPts(cx, cy, r, r);
  p.shadedFill(rim, "#e2ad34", "#8a5a10", LIGHT, r);
  p.clip(rim, () => {
    p.ell(cx - r * 0.25, cy - r * 0.25, r * 0.55, r * 0.4, "#fde047", 0, 0, 360, -25);
    p.ell(cx, cy, r * 0.78, r * 0.78, null, 6);
    p.ell(cx, cy, r * 0.52, r * 0.52, null, 4);
    for (let i = 0; i < 8; i++) {
      const a = rad(i * 45);
      p.dot(cx + Math.cos(a) * r * 0.65, cy + Math.sin(a) * r * 0.65, 3.8, INK);
    }
  });
  p.inkRing(rim, 10, THICK, 0.38);

  const boss = ellPts(cx, cy, r * 0.28, r * 0.28);
  p.shadedFill(boss, "#fde047", "#b45309", LIGHT, r * 0.28);
  p.inkRing(boss, 7, THICK, 0.35);
};

/** Hardwood spear with gold-bronze leaf blade tip & crimson tassel. */
const drawHardwoodSpear = (p: Pen, tail: P2, tip: P2, shaftCol = "#6b3e26"): void => {
  const dx = tip[0] - tail[0];
  const dy = tip[1] - tail[1];
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  const bladeBase: P2 = [tip[0] - ux * 86, tip[1] - uy * 86];
  p.band([tail, bladeBase], shaftCol, 12, 4.5, "round");

  // Crimson-gold binding collar at spearhead socket
  p.poly(
    [
      [bladeBase[0] - ux * 10 + nx * 11, bladeBase[1] - uy * 10 + ny * 11],
      [bladeBase[0] + ux * 10 + nx * 11, bladeBase[1] + uy * 10 + ny * 11],
      [bladeBase[0] + ux * 10 - nx * 11, bladeBase[1] + uy * 10 - ny * 11],
      [bladeBase[0] - ux * 10 - nx * 11, bladeBase[1] - uy * 10 - ny * 11],
    ],
    "#c82333",
    5
  );

  // Leaf-shaped gold-bronze blade
  const mid: P2 = [tip[0] - ux * 54, tip[1] - uy * 54];
  const bladePts: P2[] = [
    tip,
    [mid[0] + nx * 21, mid[1] + ny * 21],
    [bladeBase[0] + nx * 8, bladeBase[1] + ny * 8],
    [bladeBase[0] - nx * 8, bladeBase[1] - ny * 8],
    [mid[0] - nx * 21, mid[1] - ny * 21],
  ];
  p.gradFill(bladePts, "#fef08a", "#b45309", LIGHT);
  p.poly(bladePts, null, 7);
  p.stroke([bladeBase, [tip[0] - ux * 12, tip[1] - uy * 12]], 4, INK);
};

// ============================================================================
// 1. ĐĂM SĂN
// ============================================================================

export type DamSanPose = "run" | "clash" | "throw" | "victory";
export type DamSanExpr = "fierce" | "focus" | "shout" | "proud";

export const drawDamSan = (
  p: Pen,
  opts: { phase?: number; pose?: DamSanPose; expr?: DamSanExpr; blink?: boolean } = {}
): void => {
  const { phase = 0, pose = "clash", expr = "fierce", blink = false } = opts;
  const skin = "#d99b66";
  const skinSh = shade(skin, 0.84);
  const tunic = "#1f1c24";
  const tunicSh = "#100e14";
  const red = "#c82333";
  const gold = "#facc15";

  const cyc = Math.sin(phase * Math.PI * 2);
  const bob =
    pose === "run"
      ? -18 * Math.abs(cyc)
      : pose === "clash"
      ? 6 * Math.sin(phase * Math.PI * 2)
      : pose === "throw"
      ? -8 * Math.sin(phase * Math.PI)
      : -10 * Math.abs(Math.sin(phase * Math.PI));

  const lean =
    pose === "run" ? 0.22 : pose === "clash" ? 0.08 : pose === "throw" ? -0.14 + phase * 0.34 : -0.03;

  p.rot = [lean, 300, 820];

  // Trailing thổ cẩm headband tails (behind head)
  const tailWave = pose === "run" ? cyc * 14 : Math.sin(phase * Math.PI * 2) * 7;
  p.poly(
    [
      [212, 424 + bob],
      [112 - (pose === "run" ? 36 : 0), 406 + bob + tailWave],
      [130 - (pose === "run" ? 32 : 0), 438 + bob + tailWave],
    ],
    red,
    7
  );
  p.poly(
    [
      [214, 434 + bob],
      [126 - (pose === "run" ? 28 : 0), 446 + bob - tailWave * 0.7],
      [142 - (pose === "run" ? 24 : 0), 470 + bob - tailWave * 0.7],
    ],
    gold,
    6
  );

  // Back leg + ankle wrap + sole at y = 975
  if (pose === "run") {
    const bx = 225 - cyc * 58;
    const fx = 172 - cyc * 72;
    p.stroke(
      [
        [282, 785 + bob],
        [bx, 868 + bob * 0.5],
        [fx, 938],
      ],
      16,
      INK
    );
    p.ell(fx - 12, 944, 26, 12, skinSh, 7, 0, 360, -24);
  } else if (pose === "clash") {
    p.stroke(
      [
        [272, 785 + bob],
        [232, 878 + bob * 0.4],
        [208, 962],
      ],
      16,
      INK
    );
    p.poly(rrect(176, 950, 232, 975, 8), skinSh, 7);
  } else {
    p.stroke(
      [
        [274, 785 + bob],
        [262, 878],
        [254, 962],
      ],
      16,
      INK
    );
    p.poly(rrect(226, 950, 278, 975, 8), skinSh, 7);
  }

  // Back arm / Spear pose setup (drawn behind torso for throw/victory/run)
  if (pose === "throw") {
    const cock = clamp(phase, 0, 1);
    const ex = 215 - cock * 30;
    const ey = 540 + bob - cock * 36;
    const hx = 175 + cock * 145;
    const hy = 468 + bob - cock * 26;
    p.stroke(
      [
        [252, 610 + bob],
        [ex, ey],
        [hx, hy],
      ],
      14,
      INK
    );
    drawHardwoodSpear(p, [hx - 155, hy + 55], [hx + 185, hy - 72]);
    p.dot(hx, hy, 14, INK);
  }

  // Warrior Torso: sleeveless dark tunic with red & gold geometric border stripes
  const torsoPts = ellPts(300, 686 + bob, 78, 124);
  p.gradFill(torsoPts, tunic, tunicSh, LIGHT);
  p.clip(torsoPts, () => {
    // Exposed bronze neck/chest V-notch
    p.poly(
      [
        [266, 560 + bob],
        [334, 560 + bob],
        [300, 622 + bob],
      ],
      skin,
      7
    );
    // Horizontal thổ cẩm chest band & hem band
    drawThoCamBand(p, 215, 385, 650 + bob, 32, red, gold);
    drawThoCamBand(p, 215, 385, 756 + bob, 28, red, gold);
  });
  p.inkRing(torsoPts, 11, THICK, 0.38);

  // Flowing Ede warrior loincloth (khố) front flap
  const flapSw = pose === "run" ? cyc * 14 : 0;
  const flapPts: P2[] = [
    [274, 780 + bob],
    [326, 780 + bob],
    [336 + flapSw, 892 + bob],
    [300 + flapSw, 912 + bob],
    [264 + flapSw, 892 + bob],
  ];
  p.gradFill(flapPts, tunic, tunicSh, LIGHT);
  p.clip(flapPts, () => {
    p.stroke(
      [
        [278, 780 + bob],
        [282 + flapSw, 900 + bob],
      ],
      7,
      red
    );
    p.stroke(
      [
        [322, 780 + bob],
        [318 + flapSw, 900 + bob],
      ],
      7,
      gold
    );
  });
  p.poly(flapPts, null, 8);

  // Front leg + sole at y = 975
  if (pose === "run") {
    const fx = 398 + cyc * 62;
    p.stroke(
      [
        [318, 785 + bob],
        [374 + cyc * 52, 858 + bob * 0.5],
        [fx, 940],
      ],
      16,
      INK
    );
    p.ell(fx + 14, 948, 28, 12, skin, 7, 0, 360, 14);
  } else if (pose === "clash") {
    p.stroke(
      [
        [328, 785 + bob],
        [372, 876 + bob * 0.4],
        [394, 962],
      ],
      16,
      INK
    );
    p.poly(rrect(370, 950, 428, 975, 8), skin, 7);
  } else {
    p.stroke(
      [
        [326, 785 + bob],
        [338, 878],
        [346, 962],
      ],
      16,
      INK
    );
    p.poly(rrect(322, 950, 376, 975, 8), skin, 7);
  }

  // Head & Warrior Topknot
  const hy = 486 + bob;
  // Dark hair topknot
  p.ell(284, hy - 96, 32, 24, "#1a1420", 8, 0, 360, -18);
  const headPts = ellPts(300, hy, 96, 90);
  p.shadedFill(headPts, skin, skinSh, LIGHT, 96);
  p.clip(headPts, () => {
    // Hair cap
    p.poly(rrect(198, hy - 102, 402, hy - 48, 8), "#1a1420", 6);
    // Red-black-gold thổ cẩm headband
    p.poly(rrect(196, hy - 64, 404, hy - 28, 4), red, 7);
    p.stroke(
      [
        [200, hy - 54],
        [400, hy - 54],
      ],
      5,
      tunic
    );
    p.stroke(
      [
        [200, hy - 38],
        [400, hy - 38],
      ],
      5,
      gold
    );
    for (let x = 232; x <= 372; x += 28) {
      p.poly(
        [
          [x, hy - 52],
          [x + 6, hy - 46],
          [x, hy - 40],
          [x - 6, hy - 46],
        ],
        gold,
        0
      );
    }
  });
  p.inkRing(headPts, 12, THICK, 0.38);

  // Heroic/deadpan eyes (NO blush, NO eye catchlights)
  const exL = 278;
  const exR = 336;
  const ey = hy - 4;
  if (blink) {
    p.stroke(
      [
        [exL - 12, ey],
        [exL + 12, ey],
      ],
      7
    );
    p.stroke(
      [
        [exR - 12, ey],
        [exR + 12, ey],
      ],
      7
    );
  } else {
    // Crisp lidded eyes without catchlights
    for (const cx of [exL, exR]) {
      p.ell(cx, ey + 2, 12, 10, "#ffffff", 5);
      p.dot(cx + 2, ey + 2, 5, INK);
      p.poly(
        [
          [cx - 14, ey - 10],
          [cx + 14, ey - 10],
          [cx + 14, ey - 1],
          [cx - 14, ey - 1],
        ],
        skinSh,
        0
      );
      p.stroke(
        [
          [cx - 13, ey - 1],
          [cx + 13, ey - 1],
        ],
        6
      );
    }
  }

  // Heroic brows
  if (expr === "fierce" || expr === "shout") {
    taper(p, [exL - 16, ey - 20], [exL + 14, ey - 12], 10, 6);
    taper(p, [exR + 16, ey - 20], [exR - 14, ey - 12], 10, 6);
  } else if (expr === "proud") {
    taper(p, [exL - 15, ey - 18], [exL + 13, ey - 19], 9, 5);
    taper(p, [exR + 15, ey - 18], [exR - 13, ey - 19], 9, 5);
  } else {
    taper(p, [exL - 15, ey - 14], [exL + 13, ey - 14], 9, 5);
    taper(p, [exR + 15, ey - 14], [exR - 13, ey - 14], 9, 5);
  }

  // Nose bridge line
  p.stroke(
    [
      [310, hy + 2],
      [315, hy + 18],
      [308, hy + 22],
    ],
    5
  );

  // Mouth
  if (expr === "shout") {
    p.poly(
      [
        [286, hy + 34],
        [334, hy + 34],
        [326, hy + 58],
        [294, hy + 58],
      ],
      "#5a1e28",
      6
    );
    p.stroke(
      [
        [292, hy + 39],
        [328, hy + 39],
      ],
      6,
      "#ffffff"
    );
    p.ell(310, hy + 52, 11, 6, "#e86e78", 0);
  } else if (expr === "proud") {
    p.arc(312, hy + 34, 22, 11, 10, 155, 6);
  } else if (expr === "fierce") {
    p.stroke(
      [
        [292, hy + 42],
        [310, hy + 38],
        [330, hy + 43],
      ],
      6
    );
  } else {
    p.stroke(
      [
        [295, hy + 40],
        [326, hy + 40],
      ],
      6
    );
  }

  // Foreground arms, Bronze Shield & Hardwood Spear
  if (pose === "run") {
    // Spear in right hand angled forward
    const handR: P2 = [374 + cyc * 24, 672 + bob];
    p.stroke(
      [
        [345, 608 + bob],
        [366, 650 + bob],
        handR,
      ],
      14,
      INK
    );
    drawHardwoodSpear(p, [handR[0] - 195, handR[1] + 24], [handR[0] + 185, handR[1] - 24]);
    p.dot(handR[0], handR[1], 14, INK);

    // Shield held on left arm
    p.stroke(
      [
        [248, 610 + bob],
        [218 - cyc * 20, 668 + bob],
        [246 - cyc * 14, 700 + bob],
      ],
      14,
      INK
    );
    drawBronzeShield(p, 242 - cyc * 14, 686 + bob, 74);
  } else if (pose === "clash") {
    const thrust = Math.sin(phase * Math.PI * 2) * 18;
    // Left arm raising bronze shield forward
    p.stroke(
      [
        [246, 610 + bob],
        [208, 654 + bob],
        [238, 686 + bob],
      ],
      14,
      INK
    );
    drawBronzeShield(p, 224, 664 + bob, 82);

    // Right arm thrusting spear horizontally forward
    const handR: P2 = [398 + thrust, 668 + bob];
    p.stroke(
      [
        [348, 612 + bob],
        [384, 654 + bob],
        handR,
      ],
      14,
      INK
    );
    drawHardwoodSpear(p, [handR[0] - 190, handR[1] + 10], [handR[0] + 188, handR[1] - 10]);
    p.dot(handR[0], handR[1], 14, INK);
  } else if (pose === "throw") {
    // Front aiming arm + shield tucked on side
    p.stroke(
      [
        [345, 612 + bob],
        [415, 588 + bob],
        [454, 566 + bob],
      ],
      14,
      INK
    );
    p.dot(454, 566 + bob, 14, INK);
    drawBronzeShield(p, 218, 688 + bob, 72);
  } else {
    // "victory": heroic raised spear + raised shield
    const lift = Math.sin(phase * Math.PI * 2) * 10;
    const handR: P2 = [428, 496 + bob + lift];
    p.stroke(
      [
        [348, 608 + bob],
        [406, 566 + bob],
        handR,
      ],
      14,
      INK
    );
    drawHardwoodSpear(p, [handR[0] - 8, handR[1] + 240], [handR[0] + 12, handR[1] - 250]);
    p.dot(handR[0], handR[1], 14, INK);

    p.stroke(
      [
        [250, 612 + bob],
        [188, 578 + bob - lift],
        [164, 534 + bob - lift],
      ],
      14,
      INK
    );
    p.dot(164, 534 + bob - lift, 14, INK);
    drawBronzeShield(p, 178, 594 + bob - lift, 78);
  }

  p.rot = null;
};

// ============================================================================
// 2. MTAO GRỨ ("tù trưởng Kền Kền")
// ============================================================================

export type MtaoGruMode = "sneak" | "abduct" | "defeated";

export const drawMtaoGru = (
  p: Pen,
  opts: { phase?: number; mode?: MtaoGruMode } = {}
): void => {
  const { phase = 0, mode = "sneak" } = opts;
  const skin = "#b89b82";
  const skinSh = shade(skin, 0.82);
  const cloakDark = "#3b3348";
  const cloakMid = "#574b68";
  const cloakSh = "#241e2e";
  const cyc = Math.sin(phase * Math.PI * 2);

  if (mode === "defeated") {
    const wob = Math.sin(phase * Math.PI * 2) * 4;
    // Slumped/crumpled seated silhouette anchored at y = 975
    p.stroke(
      [
        [240, 892],
        [176, 932],
        [148, 964],
      ],
      15,
      INK
    );
    p.ell(140, 964, 24, 11, cloakDark, 7);
    p.stroke(
      [
        [350, 892],
        [418, 934],
        [454, 964],
      ],
      15,
      INK
    );
    p.ell(462, 964, 24, 11, cloakDark, 7);

    // Rumpled vulture cloak mound
    const moundPts = ellPts(300, 868, 122, 92);
    p.gradFill(moundPts, cloakMid, cloakSh, LIGHT);
    p.clip(moundPts, () => {
      p.stroke(
        [
          [200, 845],
          [255, 882],
          [300, 855],
          [348, 886],
          [402, 848],
        ],
        8,
        cloakDark
      );
    });
    p.inkRing(moundPts, 11, THICK, 0.35);

    // Drooping arms
    p.stroke(
      [
        [224, 836],
        [188, 902],
        [174, 956],
      ],
      13,
      INK
    );
    p.dot(174, 956, 13, INK);
    p.stroke(
      [
        [376, 836],
        [412, 902],
        [426, 956],
      ],
      13,
      INK
    );
    p.dot(426, 956, 13, INK);

    // Tilted dazed head + drooping vulture feathers
    p.rot = [-0.2 + wob * 0.015, 300, 740];
    const hx = 304;
    const hy = 720;
    for (const [ang, len, col] of [
      [-65, 115, cloakDark],
      [-28, 125, cloakMid],
      [15, 118, cloakDark],
      [52, 106, cloakMid],
    ] as Array<[number, number, string]>) {
      const f = ellPts(hx + Math.sin(rad(ang)) * 45, hy - 78, 17, len * 0.55, 0, 360, ang);
      p.poly(f, col, 7);
    }

    const head = ellPts(hx, hy, 88, 82);
    p.shadedFill(head, skin, skinSh, LIGHT, 88);
    p.clip(head, () => {
      p.poly(rrect(hx - 95, hy - 66, hx + 95, hy - 34, 5), cloakDark, 7);
    });
    p.inkRing(head, 11, THICK, 0.35);

    // Dizzy spiral eyes (no blush, no catchlights)
    for (const ex of [hx - 24, hx + 28]) {
      p.ell(ex, hy - 4, 15, 16, "#ffffff", 5);
      p.arc(ex, hy - 4, 10, 10, 0, 275, 4, INK);
      p.dot(ex, hy - 4, 3.5, INK);
    }
    // Wavy dazed mouth
    p.stroke(
      [
        [hx - 22, hy + 34],
        [hx - 8, hy + 28],
        [hx + 8, hy + 38],
        [hx + 24, hy + 31],
      ],
      6
    );
    p.rot = null;
    return;
  }

  const sneak = mode === "sneak";
  const bob = sneak ? 34 + Math.abs(cyc) * 14 : -14 * Math.abs(cyc);
  const lean = sneak ? 0.34 : 0.24;

  p.rot = [lean, 300, 825];

  // Legs (crouched sneak vs lunging abduct)
  if (sneak) {
    p.stroke(
      [
        [264, 780 + bob],
        [232 - cyc * 24, 875 + bob * 0.3],
        [242 - cyc * 32, 962],
      ],
      15,
      INK
    );
    p.ell(258 - cyc * 32, 965, 26, 11, cloakDark, 7);
    p.stroke(
      [
        [324, 780 + bob],
        [368 + cyc * 24, 875 + bob * 0.3],
        [342 + cyc * 32, 962],
      ],
      15,
      INK
    );
    p.ell(358 + cyc * 32, 965, 26, 11, cloakDark, 7);
  } else {
    p.stroke(
      [
        [266, 785 + bob],
        [220 - cyc * 45, 875],
        [192 - cyc * 52, 962],
      ],
      15,
      INK
    );
    p.ell(182 - cyc * 52, 965, 26, 11, cloakDark, 7);
    p.stroke(
      [
        [328, 785 + bob],
        [376 + cyc * 45, 872],
        [398 + cyc * 52, 962],
      ],
      15,
      INK
    );
    p.ell(412 + cyc * 52, 965, 26, 11, cloakDark, 7);
  }

  // Flowing ragged vulture cloak behind torso
  const capePts: P2[] = [
    [226, 588 + bob],
    [354, 588 + bob],
    [388, 792 + bob],
    [336, 828 + bob],
    [296, 796 + bob],
    [252, 834 + bob],
    [194, 798 + bob],
  ];
  p.gradFill(capePts, cloakMid, cloakSh, LIGHT);
  p.clip(capePts, () => {
    // Scalloped feather-cloak layering
    for (let i = 0; i < 4; i++) {
      const y = 638 + i * 38 + bob;
      p.stroke(
        [
          [204, y],
          [256, y + 18],
          [300, y + 4],
          [344, y + 18],
          [380, y],
        ],
        6,
        cloakDark
      );
    }
  });
  p.inkRing(capePts, 11, THICK, 0.36);

  // Inner tunic & purple-crimson sash
  const chest = ellPts(302, 678 + bob, 66, 108);
  p.gradFill(chest, cloakDark, cloakSh, LIGHT);
  p.clip(chest, () => {
    p.poly(rrect(230, 720 + bob, 375, 748 + bob, 6), "#7e22ce", 6);
  });
  p.inkRing(chest, 10, THICK, 0.35);

  // Vulture-feather headdress + hunched head
  const hx = 316;
  const hy = (sneak ? 506 : 488) + bob;
  for (const [dx, dy, ang, col] of [
    [-58, -74, -46, cloakDark],
    [-28, -94, -22, cloakMid],
    [4, -102, 4, "#6d5e82"],
    [36, -92, 28, cloakMid],
    [62, -70, 48, cloakDark],
  ] as Array<[number, number, number, string]>) {
    p.poly(ellPts(hx + dx, hy + dy, 16, 62, 0, 360, ang), col, 7);
  }

  const head = ellPts(hx, hy, 86, 82);
  p.shadedFill(head, skin, skinSh, LIGHT, 86);
  p.clip(head, () => {
    p.poly(rrect(hx - 94, hy - 64, hx + 94, hy - 32, 4), cloakDark, 7);
    p.stroke(
      [
        [hx - 90, hy - 42],
        [hx + 90, hy - 42],
      ],
      5,
      "#a855f7"
    );
  });
  p.inkRing(head, 11, THICK, 0.38);

  // Sly eyes + hooked brow + predatory smirk (no blush, no catchlights)
  const exL = hx - 8;
  const exR = hx + 44;
  const ey = hy - 2;
  for (const ex of [exL, exR]) {
    p.ell(ex, ey, 12, 10, "#ffffff", 5);
    p.dot(ex + 4, ey, 4.5, INK);
  }
  // Sharp hooked brows
  taper(p, [exL - 16, ey - 18], [exL + 12, ey - 8], 9, 5);
  taper(p, [exR + 14, ey - 20], [exR - 12, ey - 8], 9, 5);

  // Hooked nose & sly smirk
  p.stroke(
    [
      [hx + 22, hy + 2],
      [hx + 34, hy + 18],
      [hx + 18, hy + 24],
    ],
    5
  );
  if (sneak) {
    p.arc(hx + 18, hy + 34, 24, 11, 10, 150, 6);
  } else {
    p.poly(
      [
        [hx - 4, hy + 30],
        [hx + 46, hy + 28],
        [hx + 36, hy + 52],
        [hx + 2, hy + 50],
      ],
      "#5a1e28",
      6
    );
    p.stroke(
      [
        [hx + 2, hy + 34],
        [hx + 40, hy + 33],
      ],
      5,
      "#ffffff"
    );
  }

  // Arms: sneaky claw-rubbing vs reaching/abducting
  if (sneak) {
    p.stroke(
      [
        [258, 616 + bob],
        [324, 668 + bob],
        [366, 650 + bob + cyc * 8],
      ],
      12,
      INK
    );
    p.dot(366, 650 + bob + cyc * 8, 12, INK);
    p.stroke(
      [
        [340, 616 + bob],
        [388, 664 + bob],
        [376, 652 + bob - cyc * 8],
      ],
      12,
      INK
    );
    p.dot(376, 652 + bob - cyc * 8, 12, INK);
  } else {
    const reach = cyc * 20;
    p.stroke(
      [
        [256, 614 + bob],
        [356, 588 + bob],
        [448 + reach, 566 + bob],
      ],
      13,
      INK
    );
    p.dot(448 + reach, 566 + bob, 13, INK);
    p.stroke(
      [
        [342, 618 + bob],
        [406, 636 + bob],
        [468 - reach * 0.5, 620 + bob],
      ],
      13,
      INK
    );
    p.dot(468 - reach * 0.5, 620 + bob, 13, INK);
  }

  p.rot = null;
};

// ============================================================================
// 3. MTAO MXÂY ("tù trưởng Sắt mặc áo giáp kín mít")
// ============================================================================

export type MtaoMxayMode = "ride" | "clash" | "shatter" | "defeated";

const drawSteelPlate = (
  p: Pen,
  pts: P2[],
  rivets: P2[] = [],
  ol = 10
): void => {
  p.gradFill(pts, "#cbd5e1", "#475569", LIGHT, 0.28);
  p.clip(pts, () => {
    // Crisp specular steel highlight sheen
    const cx = pts.reduce((s, q) => s + q[0], 0) / pts.length;
    const cy = pts.reduce((s, q) => s + q[1], 0) / pts.length;
    p.ell(cx - 24, cy - 26, 44, 24, "#f1f5f9", 0, 0, 360, -24);
  });
  p.inkRing(pts, ol, THICK, 0.38);
  for (const [rx, ry] of rivets) {
    p.dot(rx, ry, 4.5, "#334155");
  }
};

export const drawMtaoMxay = (
  p: Pen,
  opts: { phase?: number; mode?: MtaoMxayMode; shatter?: number } = {}
): void => {
  const { phase = 0, mode = "clash", shatter = 0 } = opts;
  const skin = "#b58d72";
  const skinSh = shade(skin, 0.82);
  const sh = mode === "shatter" ? clamp(shatter, 0, 1) : mode === "defeated" ? 1 : 0;
  const cyc = Math.sin(phase * Math.PI * 2);

  if (mode === "defeated") {
    // Sitting slumped on ground, broken armor, dazed eyes, dropped shield
    p.stroke(
      [
        [244, 886],
        [176, 932],
        [152, 964],
      ],
      18,
      INK
    );
    p.poly(rrect(120, 948, 176, 975, 8), "#64748b", 7);
    p.stroke(
      [
        [356, 886],
        [422, 932],
        [448, 964],
      ],
      18,
      INK
    );
    p.poly(rrect(424, 948, 480, 975, 8), "#64748b", 7);

    // Cracked torso armor sitting slumped
    const torso = rrect(222, 738, 378, 910, 34);
    drawSteelPlate(p, torso, [[244, 764], [356, 764], [244, 884], [356, 884]], 11);
    p.stroke(
      [
        [278, 742],
        [304, 796],
        [282, 848],
        [324, 906],
      ],
      7,
      INK
    );
    p.stroke(
      [
        [304, 796],
        [362, 818],
      ],
      6,
      INK
    );

    // Dazed slumped arms
    p.stroke(
      [
        [224, 768],
        [182, 855],
        [192, 948],
      ],
      15,
      INK
    );
    p.dot(192, 948, 14, INK);
    p.stroke(
      [
        [376, 768],
        [418, 855],
        [408, 948],
      ],
      15,
      INK
    );
    p.dot(408, 948, 14, INK);

    // Tilted head with askew cracked iron helmet
    p.rot = [0.16, 300, 660];
    const head = ellPts(300, 646, 92, 84);
    p.shadedFill(head, skin, skinSh, LIGHT, 92);
    p.inkRing(head, 11, THICK, 0.35);

    const helm = ellPts(300, 608, 98, 56, 175, 365);
    p.gradFill(helm, "#94a3b8", "#475569", LIGHT);
    p.poly(helm, null, 9);
    p.stroke(
      [
        [282, 558],
        [304, 594],
        [292, 622],
      ],
      6,
      INK
    );

    for (const ex of [272, 328]) {
      p.ell(ex, 648, 15, 16, "#ffffff", 5);
      p.arc(ex, 648, 10, 10, 0, 270, 4, INK);
      p.dot(ex, 648, 3.5, INK);
    }
    p.stroke(
      [
        [278, 692],
        [296, 686],
        [312, 694],
        [328, 688],
      ],
      6
    );
    p.rot = null;
    return;
  }

  const bob =
    mode === "ride"
      ? -12 * Math.abs(cyc)
      : mode === "clash"
      ? 6 * Math.sin(phase * Math.PI * 2)
      : -18 * Math.sin(sh * Math.PI);
  const lean = mode === "ride" ? 0.12 : mode === "clash" ? 0.08 : -0.14 * sh;

  p.rot = [lean, 300, 820];

  // Armored Legs + Iron Greaves (soles at y = 975)
  const legSpread = mode === "clash" ? 56 : 38;
  const legSw = mode === "ride" ? cyc * 24 : 0;
  p.stroke(
    [
      [272, 780 + bob],
      [256 - legSpread * 0.4 - legSw, 872 + bob * 0.4],
      [246 - legSpread * 0.5 - legSw, 956],
    ],
    22,
    INK
  );
  p.poly(rrect(210 - legSpread * 0.5 - legSw, 944, 274 - legSpread * 0.5 - legSw, 975, 8), "#64748b", 8);

  p.stroke(
    [
      [328, 780 + bob],
      [344 + legSpread * 0.4 + legSw, 872 + bob * 0.4],
      [354 + legSpread * 0.5 + legSw, 956],
    ],
    22,
    INK
  );
  p.poly(rrect(326 + legSpread * 0.5 + legSw, 944, 390 + legSpread * 0.5 + legSw, 975, 8), "#94a3b8", 8);

  // Heavy Iron Breastplate Torso ("áo giáp kín mít")
  const torsoPts = rrect(216, 566 + bob, 384, 792 + bob, 38);
  drawSteelPlate(
    p,
    torsoPts,
    [
      [238, 594 + bob],
      [362, 594 + bob],
      [238, 764 + bob],
      [362, 764 + bob],
      [300, 770 + bob],
    ],
    12
  );
  // Central chest plate ridge & belt
  p.stroke(
    [
      [300, 578 + bob],
      [300, 756 + bob],
    ],
    6,
    "#475569"
  );
  p.poly(rrect(218, 738 + bob, 382, 772 + bob, 8), "#334155", 8);
  p.poly(rrect(282, 734 + bob, 318, 776 + bob, 6), "#cbd5e1", 7);

  // Shoulder Pauldrons (fly outward as `shatter` increases!)
  const pOff = sh * 115;
  const pRot = sh * 0.85;
  p.rot = [lean - pRot, 210 - pOff, 588 + bob - pOff * 0.5];
  drawSteelPlate(
    p,
    ellPts(210 - pOff, 588 + bob - pOff * 0.5, 48, 36, 0, 360, -18),
    [
      [186 - pOff, 584 + bob - pOff * 0.5],
      [230 - pOff, 592 + bob - pOff * 0.5],
    ],
    9
  );
  p.rot = [lean + pRot, 390 + pOff, 588 + bob - pOff * 0.5];
  drawSteelPlate(
    p,
    ellPts(390 + pOff, 588 + bob - pOff * 0.5, 48, 36, 0, 360, 18),
    [
      [370 + pOff, 592 + bob - pOff * 0.5],
      [414 + pOff, 584 + bob - pOff * 0.5],
    ],
    9
  );
  p.rot = [lean, 300, 820];

  // Shatter cracks & flying steel shards on chest when shattering
  if (sh > 0.05) {
    const glow = sh > 0.35 ? "#facc15" : "#475569";
    p.stroke(
      [
        [254, 598 + bob],
        [296, 654 + bob],
        [268, 718 + bob],
        [314, 766 + bob],
      ],
      7 + sh * 4,
      glow
    );
    p.stroke(
      [
        [348, 608 + bob],
        [296, 654 + bob],
        [356, 694 + bob],
      ],
      6 + sh * 3,
      INK
    );
    // Flying chest shards
    for (let i = 0; i < 6; i++) {
      const a = rad(-145 + i * 58);
      const d = sh * (75 + (i % 3) * 45);
      const sx = 300 + Math.cos(a) * d;
      const sy = 656 + bob + Math.sin(a) * d;
      p.poly(
        [
          [sx - 14, sy - 9],
          [sx + 16, sy - 4],
          [sx + 6, sy + 14],
        ],
        "#cbd5e1",
        5
      );
    }
  }

  // Head & Iron-plated Helmet
  const hy = 468 + bob;
  const head = ellPts(300, hy, 92, 86);
  p.shadedFill(head, skin, skinSh, LIGHT, 92);
  p.inkRing(head, 11, THICK, 0.38);

  // Iron Helmet Dome + Nose Guard + Riveted Rim
  const helm = ellPts(300, hy - 22, 98, 72, 178, 362);
  helm.push([396, hy - 14], [204, hy - 14]);
  drawSteelPlate(
    p,
    helm,
    [
      [224, hy - 28],
      [262, hy - 28],
      [338, hy - 28],
      [376, hy - 28],
    ],
    10
  );
  // Helmet nose-guard plate
  p.poly(rrect(288, hy - 26, 312, hy + 20, 4), "#94a3b8", 7);
  // Dark iron helmet crest
  p.poly(
    [
      [284, hy - 94],
      [300, hy - 134],
      [316, hy - 94],
    ],
    "#475569",
    7
  );

  // Eyes & Scowl (no blush, no catchlights)
  const exL = 266;
  const exR = 334;
  const ey = hy + 4;
  if (sh > 0.25) {
    // Shocked wide eyes as iron armor breaks!
    for (const ex of [exL, exR]) {
      p.ell(ex, ey, 14, 17, "#ffffff", 6);
      p.dot(ex, ey, 5.5, INK);
    }
    p.poly(rrect(276, hy + 34, 324, hy + 56, 8), "#5a1e28", 6);
  } else {
    for (const ex of [exL, exR]) {
      p.ell(ex, ey, 12, 9, "#ffffff", 5);
      p.dot(ex + 2, ey, 4.5, INK);
    }
    taper(p, [exL - 14, ey - 16], [exL + 12, ey - 8], 10, 6);
    taper(p, [exR + 14, ey - 16], [exR - 12, ey - 8], 10, 6);
    p.arc(300, hy + 44, 22, 11, 195, 345, 7);
  }

  // Heavy Iron Spear + Heavy Iron Shield
  const clashPush = mode === "clash" ? Math.sin(phase * Math.PI * 2) * 14 : 0;
  if (mode === "shatter") {
    p.stroke(
      [
        [220, 608 + bob],
        [174 - sh * 30, 560 + bob - sh * 25],
        [152 - sh * 40, 504 + bob - sh * 35],
      ],
      14,
      INK
    );
    p.dot(152 - sh * 40, 504 + bob - sh * 35, 14, INK);
    p.stroke(
      [
        [380, 608 + bob],
        [432 + sh * 30, 562 + bob - sh * 25],
        [454 + sh * 40, 508 + bob - sh * 35],
      ],
      14,
      INK
    );
    p.dot(454 + sh * 40, 508 + bob - sh * 35, 14, INK);
  } else {
    // Right arm holding heavy iron spear
    const handR: P2 = [416 + clashPush, 654 + bob];
    p.stroke(
      [
        [374, 608 + bob],
        [406, 646 + bob],
        handR,
      ],
      15,
      INK
    );
    drawHardwoodSpear(
      p,
      [handR[0] - 180, handR[1] + 55],
      [handR[0] + 165, handR[1] - 55],
      "#334155"
    );
    p.dot(handR[0], handR[1], 15, INK);

    // Left arm with heavy riveted iron shield
    p.stroke(
      [
        [224, 608 + bob],
        [182, 650 + bob],
        [204, 686 + bob],
      ],
      15,
      INK
    );
    const sx = 192 - clashPush * 0.5;
    const sy = 674 + bob;
    const shieldPts: P2[] = [
      [sx, sy - 86],
      [sx + 74, sy - 42],
      [sx + 68, sy + 52],
      [sx, sy + 92],
      [sx - 68, sy + 52],
      [sx - 74, sy - 42],
    ];
    drawSteelPlate(
      p,
      shieldPts,
      [
        [sx, sy - 64],
        [sx + 52, sy - 30],
        [sx + 48, sy + 36],
        [sx, sy + 68],
        [sx - 48, sy + 36],
        [sx - 52, sy - 30],
      ],
      10
    );
    p.ell(sx, sy, 22, 22, "#475569", 7);
  }

  p.rot = null;
};

// ============================================================================
// 4. H'NHỊ
// ============================================================================

export type HNhiMode = "pipe" | "scared" | "cheer";

export const drawHNhi = (
  p: Pen,
  opts: { phase?: number; mode?: HNhiMode } = {}
): void => {
  const { phase = 0, mode = "pipe" } = opts;
  const skin = "#e3ad7c";
  const skinSh = shade(skin, 0.85);
  const indigo = "#1e293b";
  const indigoSh = "#0f172a";
  const red = "#c82333";
  const gold = "#facc15";
  const cyc = Math.sin(phase * Math.PI * 2);

  const bob =
    mode === "cheer"
      ? -18 * Math.abs(cyc)
      : mode === "scared"
      ? Math.sin(phase * Math.PI * 10) * 3
      : 4 * cyc;

  // Bare/sandaled feet at y = 975
  p.stroke(
    [
      [272, 860 + bob * 0.4],
      [268, 924],
      [262, 962],
    ],
    13,
    INK
  );
  p.ell(250, 965, 22, 10, skinSh, 7);
  p.stroke(
    [
      [328, 860 + bob * 0.4],
      [332, 924],
      [338, 962],
    ],
    13,
    INK
  );
  p.ell(350, 965, 22, 10, skin, 7);

  // Traditional Ede indigo-red-gold woven skirt
  const skirtPts: P2[] = [
    [244, 712 + bob],
    [356, 712 + bob],
    [386, 916 + bob * 0.5],
    [214, 916 + bob * 0.5],
  ];
  p.gradFill(skirtPts, indigo, indigoSh, LIGHT);
  p.clip(skirtPts, () => {
    drawThoCamBand(p, 210, 390, 716 + bob, 26, red, gold);
    drawThoCamBand(p, 210, 390, 846 + bob * 0.5, 44, red, gold);
  });
  p.inkRing(skirtPts, 10, THICK, 0.36);

  // Ede dark bodice with red-gold trim & beaded necklace
  const torsoPts = ellPts(300, 646 + bob, 58, 88);
  p.gradFill(torsoPts, "#1f1c24", "#100e14", LIGHT);
  p.clip(torsoPts, () => {
    p.poly(
      [
        [272, 560 + bob],
        [328, 560 + bob],
        [300, 608 + bob],
      ],
      skin,
      6
    );
    drawThoCamBand(p, 236, 364, 672 + bob, 22, red, gold);
  });
  p.inkRing(torsoPts, 10, THICK, 0.36);

  // Multi-strand Ede beaded necklace
  const beadCols = [gold, red, "#fef3c7"];
  for (let i = -3; i <= 3; i++) {
    p.dot(300 + i * 11, 594 + bob + (10 - Math.abs(i) * 2.5), 5.5, beadCols[Math.abs(i) % 3]);
  }

  // Hair bun behind head + Head
  const hy = 482 + bob;
  p.ell(232, hy + 18, 30, 34, "#1a1420", 8);
  p.poly(rrect(240, hy - 4, 258, hy + 38, 4), red, 5);

  const head = ellPts(300, hy, 86, 82);
  p.shadedFill(head, skin, skinSh, LIGHT, 86);
  p.clip(head, () => {
    p.poly(
      [
        [208, hy - 92],
        [392, hy - 92],
        [392, hy - 26],
        [342, hy - 44],
        [300, hy - 28],
        [258, hy - 44],
        [208, hy - 26],
      ],
      "#1a1420",
      6
    );
    // Red-gold hairband
    p.stroke(
      [
        [218, hy - 44],
        [300, hy - 58],
        [382, hy - 44],
      ],
      10,
      red
    );
    p.stroke(
      [
        [222, hy - 44],
        [300, hy - 58],
        [378, hy - 44],
      ],
      4,
      gold
    );
  });
  p.inkRing(head, 11, THICK, 0.36);

  // Clean eyes (no blush, no catchlights)
  const exL = 274;
  const exR = 328;
  const ey = hy - 2;
  if (mode === "cheer") {
    p.arc(exL, ey + 2, 11, 9, 195, 345, 6);
    p.arc(exR, ey + 2, 11, 9, 195, 345, 6);
    p.arc(301, hy + 26, 20, 14, 15, 165, 6);
  } else if (mode === "scared") {
    for (const ex of [exL, exR]) {
      p.ell(ex, ey, 13, 15, "#ffffff", 5);
      p.dot(ex, ey, 4.5, INK);
    }
    p.stroke(
      [
        [exL - 12, ey - 18],
        [exL + 10, ey - 24],
      ],
      6
    );
    p.stroke(
      [
        [exR - 10, ey - 24],
        [exR + 12, ey - 18],
      ],
      6
    );
    p.ell(301, hy + 34, 12, 15, "#5a1e28", 5);
  } else {
    // "pipe": calm poised gaze
    for (const ex of [exL, exR]) {
      p.ell(ex, ey + 1, 10, 8, "#ffffff", 5);
      p.dot(ex + 2, ey + 1, 4, INK);
      p.stroke(
        [
          [ex - 11, ey - 2],
          [ex + 11, ey - 2],
        ],
        5
      );
    }
    p.arc(302, hy + 28, 16, 8, 10, 160, 5);
  }

  // Arms & optional bamboo ống điếu pipe
  if (mode === "pipe") {
    // Left arm resting at waist
    p.stroke(
      [
        [248, 594 + bob],
        [218, 654 + bob],
        [246, 692 + bob],
      ],
      11,
      INK
    );
    p.dot(246, 692 + bob, 11, INK);

    // Right arm holding bamboo ống điếu pipe
    const handR: P2 = [374, 622 + bob];
    p.stroke(
      [
        [352, 594 + bob],
        [378, 646 + bob],
        handR,
      ],
      11,
      INK
    );
    // Bamboo pipe stem & bowl
    p.band(
      [
        [324, hy + 34],
        [386, 608 + bob],
        [406, 642 + bob],
      ],
      "#ca8a04",
      11,
      4,
      "round"
    );
    p.poly(rrect(396, 628 + bob, 424, 660 + bob, 6), "#a16207", 6);
    p.dot(handR[0], handR[1], 11, INK);

    // Gentle bamboo pipe smoke wisps
    const puff = (phase * 1.4) % 1;
    p.g.save();
    p.g.globalAlpha = 0.65 * (1 - puff);
    p.ell(412 + Math.sin(puff * 6) * 8, 606 + bob - puff * 55, 11 + puff * 8, 9 + puff * 6, "#e2e8f0", 0);
    p.ell(422 - Math.cos(puff * 5) * 6, 578 + bob - puff * 65, 8 + puff * 6, 7 + puff * 5, "#f1f5f9", 0);
    p.g.restore();
  } else if (mode === "scared") {
    p.stroke(
      [
        [248, 596 + bob],
        [214, 616 + bob],
        [242, 566 + bob],
      ],
      11,
      INK
    );
    p.dot(242, 566 + bob, 11, INK);
    p.stroke(
      [
        [352, 596 + bob],
        [386, 616 + bob],
        [358, 566 + bob],
      ],
      11,
      INK
    );
    p.dot(358, 566 + bob, 11, INK);
  } else {
    const wave = cyc * 18;
    p.stroke(
      [
        [248, 594 + bob],
        [192, 536 + bob + wave],
        [176, 472 + bob + wave],
      ],
      11,
      INK
    );
    p.dot(176, 472 + bob + wave, 11, INK);
    p.stroke(
      [
        [352, 594 + bob],
        [408, 536 + bob - wave],
        [424, 472 + bob - wave],
      ],
      11,
      INK
    );
    p.dot(424, 472 + bob - wave, 11, INK);
  }
};

// ============================================================================
// 5. EDE VILLAGERS
// ============================================================================

export const drawEdeVillager = (p: Pen, seed: number, cheer = 0): void => {
  const tunics = ["#c82333", "#1f1c24", "#1e3a5f", "#d97706"];
  const trims = ["#facc15", "#c82333", "#facc15", "#1f1c24"];
  const skins = ["#d99b66", "#e3ad7c", "#c68652", "#cc9262"];

  const idx = Math.abs(Math.floor(seed)) % 4;
  const tunic = tunics[idx];
  const trim = trims[idx];
  const skin = skins[Math.abs(Math.floor(seed * 3 + rnd(seed, 1) * 4)) % skins.length];
  const ch = clamp(cheer, 0, 1);

  const hop = ch > 0 ? Math.abs(Math.sin(ch * Math.PI * 2 + seed)) * -28 : 0;
  const wave = ch > 0 ? Math.sin(ch * Math.PI * 2 + seed) * 26 : 0;

  // Legs + soles at y = 975
  p.stroke(
    [
      [274, 800 + hop],
      [268, 892],
      [264, 962],
    ],
    14,
    INK
  );
  p.ell(254, 965, 22, 10, shade(skin, 0.85), 7);
  p.stroke(
    [
      [326, 800 + hop],
      [332, 892],
      [336, 962],
    ],
    14,
    INK
  );
  p.ell(346, 965, 22, 10, skin, 7);

  // Torso in thổ cẩm tunic
  const torso = ellPts(300, 690 + hop, 74, 126);
  p.gradFill(torso, tunic, shade(tunic, 0.72), LIGHT);
  p.clip(torso, () => {
    drawThoCamBand(p, 218, 382, 650 + hop, 28, trim, "#fef3c7");
    drawThoCamBand(p, 218, 382, 746 + hop, 26, trim, "#fef3c7");
  });
  p.inkRing(torso, 11, THICK, 0.36);

  // Arms cheering or relaxed
  if (ch > 0.05) {
    p.stroke(
      [
        [236, 624 + hop],
        [182, 560 + hop + wave],
        [164, 492 + hop + wave],
      ],
      12,
      INK
    );
    p.dot(164, 492 + hop + wave, 12, INK);
    p.stroke(
      [
        [364, 624 + hop],
        [418, 560 + hop - wave],
        [436, 492 + hop - wave],
      ],
      12,
      INK
    );
    p.dot(436, 492 + hop - wave, 12, INK);
  } else {
    p.stroke(
      [
        [236, 624 + hop],
        [206, 686 + hop],
        [226, 738 + hop],
      ],
      12,
      INK
    );
    p.dot(226, 738 + hop, 12, INK);
    p.stroke(
      [
        [364, 624 + hop],
        [394, 686 + hop],
        [374, 738 + hop],
      ],
      12,
      INK
    );
    p.dot(374, 738 + hop, 12, INK);
  }

  // Head + Ede headband / hair bun variety
  const hy = 482 + hop;
  const head = ellPts(300, hy, 90, 84);
  p.shadedFill(head, skin, shade(skin, 0.85), LIGHT, 90);
  p.clip(head, () => {
    p.poly(rrect(202, hy - 92, 398, hy - 42, 6), "#1a1420", 6);
    if (seed % 2 === 0) {
      p.poly(rrect(202, hy - 54, 398, hy - 28, 4), trim, 6);
    }
  });
  p.inkRing(head, 11, THICK, 0.36);

  // Clean eyes & mouth (no blush, no catchlights)
  if (ch > 0.15) {
    p.arc(276, hy - 4, 10, 9, 195, 345, 6);
    p.arc(324, hy - 4, 10, 9, 195, 345, 6);
    p.arc(300, hy + 24, 20, 13, 15, 165, 6);
  } else {
    p.ell(276, hy - 2, 5.5, 7, INK, 0);
    p.ell(324, hy - 2, 5.5, 7, INK, 0);
    p.arc(300, hy + 26, 16, 9, 15, 165, 5);
  }
};

// ============================================================================
// 6. EPIC MYTHOLOGY 2D FX CARDS
// ============================================================================

/** 500x500 golden sun-spirit aura (Yang) in the sky. */
export const fxYangAura = (p: Pen, t: number): void => {
  const cx = 250;
  const cy = 250;
  const g = p.g;

  // Pulsing outer concentric sacred aura rings
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.8 + i * 0.33) % 1;
    const r = 95 + u * 135;
    g.save();
    g.globalAlpha = (1 - u) * 0.55;
    p.ell(cx, cy, r, r, null, 7);
    p.stroke(ellPts(cx, cy, r, r, 0, 360, 0, 48), 5, "#facc15");
    g.restore();
  }

  // Rotating sun-spirit rays
  const rays = 12;
  for (let i = 0; i < rays; i++) {
    const a = rad(i * (360 / rays)) + t * 1.4;
    const r0 = 84;
    const r1 = 165 + Math.sin(t * 6 + i) * 18;
    const da = 0.14;
    p.poly(
      [
        [cx + Math.cos(a - da) * r0, cy + Math.sin(a - da) * r0],
        [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1],
        [cx + Math.cos(a + da) * r0, cy + Math.sin(a + da) * r0],
      ],
      i % 2 === 0 ? "#facc15" : "#fb923c",
      5
    );
  }

  // Radiant golden Yang sun core
  const core = ellPts(cx, cy, 78, 78);
  p.shadedFill(core, "#fef08a", "#d97706", LIGHT, 78);
  p.inkRing(core, 8, THICK, 0.35);
  p.ell(cx, cy, 46, 46, "#fef9c3", 0);
};

/** 360x180 spinning worn wooden pestle (chày mòn) with gold motion streak. */
export const fxPestle = (p: Pen, t: number): void => {
  const cx = 180;
  const cy = 90;
  const g = p.g;

  // Gold motion streak arcs
  g.save();
  g.globalAlpha = 0.8;
  p.arc(cx, cy, 138, 64, -35, 130, 12, "#facc15");
  p.arc(cx, cy, 118, 52, 145, 310, 9, "#fef08a");
  g.restore();

  // Spinning worn hourglass hardwood pestle
  p.rot = [t * 14, cx, cy];
  const pestlePts: P2[] = [
    [cx - 102, cy - 22],
    [cx - 32, cy - 13],
    [cx, cy - 11],
    [cx + 32, cy - 13],
    [cx + 102, cy - 22],
    [cx + 114, cy],
    [cx + 102, cy + 22],
    [cx + 32, cy + 13],
    [cx, cy + 11],
    [cx - 32, cy + 13],
    [cx - 102, cy + 22],
    [cx - 114, cy],
  ];
  p.gradFill(pestlePts, "#92400e", "#451a03", LIGHT);
  p.clip(pestlePts, () => {
    // Wood grain & worn chipped notches
    p.stroke(
      [
        [cx - 75, cy - 6],
        [cx + 75, cy - 5],
      ],
      4,
      "#78350f"
    );
    p.stroke(
      [
        [cx - 60, cy + 7],
        [cx + 68, cy + 6],
      ],
      4,
      "#451a03"
    );
    p.ell(cx - 98, cy, 12, 16, "#b45309", 0);
    p.ell(cx + 98, cy, 12, 16, "#b45309", 0);
  });
  p.inkRing(pestlePts, 8, THICK, 0.35);
  p.rot = null;
};

/** 600x600 flying steel armor shards + gold sparks. */
export const fxArmorShatter = (p: Pen, t: number): void => {
  const cx = 300;
  const cy = 300;
  const u = clamp(t, 0, 1);
  const g = p.g;

  // Center impact flash
  if (u < 0.5) {
    g.save();
    g.globalAlpha = 1 - u * 2;
    p.ell(cx, cy, 85 * (1 - u), 85 * (1 - u), "#fef08a", 0);
    p.g.restore();
  }

  // Flying steel armor shards
  for (let i = 0; i < 14; i++) {
    const ang = rad(i * (360 / 14) + (i % 2) * 12);
    const dist = 36 + u * (160 + (i % 3) * 48);
    const sx = cx + Math.cos(ang) * dist;
    const sy = cy + Math.sin(ang) * dist + u * u * 65;
    p.rot = [u * (6 + (i % 4) * 2) + i, sx, sy];
    const sz = 20 + (i % 3) * 10;
    const shard: P2[] = [
      [sx - sz, sy - sz * 0.55],
      [sx + sz * 0.9, sy - sz * 0.35],
      [sx + sz * 0.4, sy + sz * 0.75],
      [sx - sz * 0.65, sy + sz * 0.45],
    ];
    p.gradFill(shard, "#e2e8f0", "#475569", LIGHT);
    p.poly(shard, null, 6);
    if (i % 2 === 0) p.dot(sx, sy, 3.5, "#334155");
    p.rot = null;
  }

  // Sharp gold impact sparks
  for (let i = 0; i < 12; i++) {
    const ang = rad(i * 30 + 15);
    const r0 = 40 + u * 140;
    const r1 = r0 + 36 * (1 - u * 0.5);
    p.stroke(
      [
        [cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0],
        [cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1],
      ],
      7,
      i % 2 === 0 ? "#facc15" : "#fb923c"
    );
  }
};

/** 500x500 shockwave clash sparks. */
export const fxShieldClash = (p: Pen, t: number): void => {
  const cx = 250;
  const cy = 250;
  const u = clamp(t, 0, 1);
  const g = p.g;

  // Expanding shockwave rings
  g.save();
  g.globalAlpha = Math.max(0, 1 - u);
  p.stroke(ellPts(cx, cy, 40 + u * 185, 40 + u * 185, 0, 360, 0, 44), 11, "#facc15");
  p.stroke(ellPts(cx, cy, 22 + u * 135, 22 + u * 135, 0, 360, 0, 44), 7, "#ffffff");
  g.restore();

  // Starburst clash core
  const starPts: P2[] = [];
  const spikes = 10;
  for (let i = 0; i < spikes * 2; i++) {
    const a = rad(i * (180 / spikes)) + u * 0.8;
    const r = i % 2 === 0 ? 78 * (1 - u * 0.35) : 30 * (1 - u * 0.35);
    starPts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  p.poly(starPts, "#fef08a", 7);

  // Jagged outward sparks
  for (let i = 0; i < 10; i++) {
    const a = rad(i * 36 + 18);
    const d0 = 48 + u * 110;
    const d1 = d0 + 46;
    const mid: P2 = [cx + Math.cos(a + 0.08) * (d0 + 22), cy + Math.sin(a + 0.08) * (d0 + 22)];
    p.stroke(
      [
        [cx + Math.cos(a) * d0, cy + Math.sin(a) * d0],
        mid,
        [cx + Math.cos(a) * d1, cy + Math.sin(a) * d1],
      ],
      6,
      i % 2 === 0 ? "#fb923c" : "#facc15"
    );
  }
};

/** 500x500 concentric golden gong soundwave rings. */
export const fxGongRing = (p: Pen, t: number): void => {
  const cx = 250;
  const cy = 250;
  const g = p.g;
  const cols = ["#fef08a", "#facc15", "#f59e0b", "#d97706"];

  for (let i = 0; i < 4; i++) {
    const u = (t + i * 0.25) % 1;
    const r = 34 + u * 198;
    const w = 13 * (1 - u * 0.65);
    g.save();
    g.globalAlpha = Math.sin(u * Math.PI);
    const ringPts = ellPts(cx, cy, r, r, 0, 360, 0, 48);
    p.stroke(ringPts, w + 6, INK);
    p.stroke(ringPts, w, cols[i]);
    g.restore();
  }
};
