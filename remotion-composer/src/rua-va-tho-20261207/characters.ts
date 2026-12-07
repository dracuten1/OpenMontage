// Multicolor 2D cartoon cast & comedic FX for "Rùa và Thỏ: Đại Chiến Đường Đua Cầu Vồng"
// Built with src/three-toon/toon.ts Pen API on the 600 x 1000 canvas (soles at y = 975).
import { Pen, INK, shade } from "../three-toon/toon";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 44): P2[] => {
  const r = rad(rot);
  const pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n);
    const x = rx * Math.cos(a);
    const y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 6): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]]) {
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  }
  return pts;
};

const LIGHT = rad(-120);

export type TortoiseExpr = "calm" | "determined" | "sideeye" | "smirk" | "happy" | "proud";
export type TortoiseOpts = { step?: number; expr?: TortoiseExpr; celebrate?: boolean; blink?: boolean; talking?: boolean };

/** Multicolor Tortoise: emerald-teal shell with gold/lime hex trim, yellow headband, neon-orange sneakers. */
export const drawTortoise = (p: Pen, opts: TortoiseOpts = {}) => {
  const { step = 0, expr = "calm", celebrate = false, blink = false, talking = false } = opts;
  const bob = celebrate ? -14 * Math.abs(Math.sin(step * Math.PI)) : 8 * Math.abs(Math.sin(step * Math.PI * 2));
  const sw = Math.sin(step * Math.PI * 2);

  // Back leg + neon-orange sneaker
  p.stroke([[250, 818 + bob], [235 - sw * 34, 902], [228 - sw * 42, 954]], 22, INK);
  p.poly(rrect(192 - sw * 42, 944, 252 - sw * 42, 974, 10), "#ff6b35", 8);
  p.poly(rrect(192 - sw * 42, 964, 252 - sw * 42, 975, 4), "#ffffff", 5);

  // Tail
  p.poly([[165, 812 + bob], [116, 830 + bob], [168, 842 + bob]], "#2ec4b6", 9);

  // Domed emerald-teal shell with gold-tinted highlight plates
  const shellPts = ellPts(270, 765 + bob, 146, 138, 175, 365);
  shellPts.push([414, 792 + bob], [126, 792 + bob]);
  p.shadedFill(shellPts, "#10b981", "#047857", LIGHT, 146);
  p.clip(shellPts, () => {
    p.ell(255, 705 + bob, 64, 42, "#34d399", 0);
    p.stroke([[205, 645 + bob], [240, 710 + bob], [300, 710 + bob], [335, 645 + bob]], 8, "#065f46");
    p.stroke([[240, 710 + bob], [205, 785 + bob]], 8, "#065f46");
    p.stroke([[300, 710 + bob], [335, 785 + bob]], 8, "#065f46");
    p.stroke([[130, 742 + bob], [205, 742 + bob]], 8, "#065f46");
    p.stroke([[335, 742 + bob], [410, 742 + bob]], 8, "#065f46");
  });
  p.inkRing(shellPts, 12, rad(65), 0.35);

  // Gold-cream plastron rim
  const rimPts = rrect(120, 776 + bob, 418, 824 + bob, 20);
  p.gradFill(rimPts, "#fde68a", "#d97706", LIGHT);
  p.poly(rimPts, null, 10);

  // Neck + Head
  p.line([[375, 755 + bob], [405, 675 + bob]], "#38bdf8", 38, true);
  const hx = 425;
  const hy = 612 + bob + (celebrate ? -10 : 0);
  const headPts = ellPts(hx, hy, 88, 78, 0, 360, -8);
  p.shadedFill(headPts, "#6ee7b7", "#10b981", LIGHT, 88);
  p.inkRing(headPts, 11, rad(65), 0.35);

  // Bright yellow headband + trailing ribbons
  p.clip(headPts, () => {
    p.poly(rrect(hx - 95, hy - 48, hx + 95, hy - 18, 6), "#facc15", 8);
  });
  p.poly([[hx - 82, hy - 34], [hx - 138, hy - 56 + sw * 8], [hx - 124, hy - 24 + sw * 8]], "#facc15", 7);

  // Eyes
  const ex1 = hx + 16;
  const ex2 = hx + 56;
  const ey = hy - 2;
  if (blink) {
    p.stroke([[ex1 - 10, ey], [ex1 + 10, ey]], 7);
    p.stroke([[ex2 - 8, ey], [ex2 + 8, ey]], 7);
  } else if (expr === "happy" || expr === "proud") {
    p.arc(ex1, ey + 2, 11, 10, 195, 345, 7);
    p.arc(ex2, ey + 2, 9, 9, 195, 345, 7);
  } else if (expr === "sideeye" || expr === "smirk") {
    p.ell(ex1, ey, 12, 13, "#ffffff", 5);
    p.ell(ex2, ey, 10, 12, "#ffffff", 5);
    p.dot(ex1 - 4, ey, 5.5, INK);
    p.dot(ex2 - 3, ey, 5, INK);
    p.stroke([[ex1 - 12, ey - 14], [ex1 + 12, ey - 9]], 6);
  } else {
    p.ell(ex1, ey, 5.5, 8, INK, 0);
    p.ell(ex2, ey, 5, 7.5, INK, 0);
    if (expr === "determined") {
      p.stroke([[ex1 - 10, ey - 14], [ex1 + 10, ey - 8]], 6);
      p.stroke([[ex2 - 6, ey - 8], [ex2 + 10, ey - 14]], 6);
    }
  }

  // Mouth (animated lip-flap when talking!)
  if (talking) {
    p.ell(hx + 34, hy + 28, 17, 15, "#5a1e28", 6);
    p.ell(hx + 34, hy + 36, 10, 6, "#fb7185", 0);
  } else if (expr === "happy" || expr === "proud") {
    p.arc(hx + 34, hy + 22, 24, 16, 10, 170, 7);
  } else if (expr === "sideeye" || expr === "smirk") {
    p.arc(hx + 34, hy + 25, 20, 10, 5, 145, 6);
  } else {
    p.arc(hx + 34, hy + 24, 18, 9, 15, 165, 6);
  }

  // Front leg + neon-orange sneaker
  p.stroke([[325, 818 + bob], [342 + sw * 34, 902], [352 + sw * 42, 954]], 22, INK);
  p.poly(rrect(328 + sw * 42, 944, 388 + sw * 42, 974, 10), "#ff6b35", 8);
  p.poly(rrect(328 + sw * 42, 964, 388 + sw * 42, 975, 4), "#ffffff", 5);

  if (celebrate) {
    p.stroke([[380, 775 + bob], [485, 675 + bob], [532, 565 + bob]], 13, INK);
    p.dot(532, 565 + bob, 14, INK);
    // Golden trophy held out clear of the face!
    p.poly([[508, 490 + bob], [556, 490 + bob], [546, 540 + bob], [518, 540 + bob]], "#facc15", 7);
    p.stroke([[532, 540 + bob], [532, 562 + bob]], 8, "#ca8a04");
    p.stroke([[175, 785 + bob], [115, 705 + bob], [92, 625 + bob]], 13, INK);
    p.dot(92, 625 + bob, 14, INK);
  }
};

export type HareExpr = "smug" | "boast" | "laugh" | "sleep" | "shock" | "panic" | "dizzy";
export type HareMode = "idle" | "sprint" | "nap" | "shock" | "exhausted";
export type HareOpts = {
  phase?: number;
  mode?: HareMode;
  expr?: HareExpr;
  blink?: boolean;
  shades?: boolean;
  holdBoba?: boolean;
  sleepMask?: boolean;
  talking?: boolean;
};

/** Funny Multicolor Hare: cream fur, neon-red singlet + gold lightning bolt, sunglasses, boba cup, sleep mask. */
export const drawHare = (p: Pen, opts: HareOpts = {}) => {
  const { phase = 0, mode = "idle", expr = "smug", blink = false, shades = false, holdBoba = false, sleepMask = false, talking = false } = opts;
  const fur = "#fff7ed";
  const furSh = "#fed7aa";
  const earIn = "#fb7185";

  if (mode === "nap") {
    p.ell(226, 888, 42, 34, "#ffffff", 9);
    const body = ellPts(310, 830, 86, 118, 0, 360, 14);
    p.gradFill(body, fur, furSh, LIGHT);
    p.clip(body, () => p.poly(rrect(230, 730, 390, 900, 16), "#e11d48", 8));
    p.inkRing(body, 11, rad(65), 0.35);

    p.stroke([[320, 915], [405, 945], [465, 955]], 14, INK);
    p.ell(475, 952, 26, 13, fur, 8, 0, 360, -15);
    p.stroke([[275, 795], [335, 838], [375, 825]], 12, INK);

    const ear1 = ellPts(245, 675, 22, 85, 0, 360, 42);
    p.gradFill(ear1, fur, furSh, LIGHT);
    p.poly(ear1, null, 9);
    const ear2 = ellPts(375, 670, 22, 85, 0, 360, -35);
    p.gradFill(ear2, fur, furSh, LIGHT);
    p.poly(ear2, null, 9);

    const head = ellPts(318, 665, 96, 86, 0, 360, 12);
    p.shadedFill(head, fur, furSh, LIGHT, 96);
    p.clip(head, () => { p.poly(rrect(210, 610, 420, 636, 5), "#e11d48", 7); });
    p.inkRing(head, 11, rad(65), 0.35);

    if (sleepMask) {
      p.poly(rrect(252, 650, 382, 692, 16), "#a855f7", 7);
      p.arc(288, 672, 14, 7, 15, 165, 5, "#ffffff");
      p.arc(348, 672, 14, 7, 15, 165, 5, "#ffffff");
    } else {
      p.arc(298, 668, 13, 8, 10, 170, 6);
      p.arc(348, 676, 13, 8, 10, 170, 6);
    }
    p.ell(322, 708, talking ? 16 : 12, talking ? 18 : 14, "#5a1e28", 5);
    p.ell(326, 688, 9, 6, "#fb7185", 4);
    return;
  }

  const sprint = mode === "sprint";
  const shock = mode === "shock";
  const exh = mode === "exhausted";
  const cyc = Math.sin(phase * Math.PI * 2);
  const bob = sprint ? -22 * Math.abs(cyc) : shock ? -46 : exh ? 28 : 4 * Math.sin(phase * Math.PI * 2);
  const lean = sprint ? 0.24 : exh ? 0.26 : shock ? -0.06 : 0;

  p.rot = [lean, 300, 820];

  p.ell(215, 765 + bob, 32, 28, "#ffffff", 9);

  // Back leg
  if (sprint) {
    p.stroke([[285, 785 + bob], [225 - cyc * 65, 865 + bob], [160 - cyc * 75, 920]], 14, INK);
    p.ell(148 - cyc * 75, 926, 30, 14, "#38bdf8", 8, 0, 360, -25);
  } else {
    p.stroke([[275, 795 + bob], [262, 888], [254, 962]], 14, INK);
    p.ell(270, 965, 28, 12, "#38bdf8", 8);
  }

  // Back arm
  if (sprint) {
    p.stroke([[315, 625 + bob], [385 + cyc * 40, 650 + bob], [420 + cyc * 50, 615 + bob]], 12, INK);
    p.dot(420 + cyc * 50, 615 + bob, 13, INK);
  } else if (shock) {
    p.stroke([[270, 620 + bob], [205, 555 + bob], [190, 495 + bob]], 12, INK);
    p.dot(190, 495 + bob, 13, INK);
  }

  // Torso (neon-red singlet with gold lightning bolt)
  const torso = ellPts(300, 690 + bob, 68, 122);
  p.gradFill(torso, fur, furSh, LIGHT);
  p.clip(torso, () => {
    p.poly(rrect(225, 590 + bob, 375, 760 + bob, 16), "#e11d48", 8);
    p.poly(rrect(270, 580 + bob, 330, 620 + bob, 10), fur, 7);
    p.poly([[308, 636 + bob], [286, 682 + bob], [306, 682 + bob], [292, 728 + bob], [326, 672 + bob], [306, 672 + bob]], "#facc15", 5);
  });
  p.inkRing(torso, 11, rad(65), 0.35);

  // Front leg
  if (sprint) {
    p.stroke([[315, 785 + bob], [385 + cyc * 65, 855 + bob], [435 + cyc * 75, 925]], 14, INK);
    p.ell(448 + cyc * 75, 932, 30, 14, "#38bdf8", 8, 0, 360, 18);
  } else {
    p.stroke([[325, 795 + bob], [336, 888], [344, 962]], 14, INK);
    p.ell(360, 965, 28, 12, "#38bdf8", 8);
  }

  // Ears
  const earTiltL = sprint ? -52 : shock ? -6 : exh ? -115 : -16;
  const earTiltR = sprint ? -38 : shock ? 8 : exh ? 115 : 12;
  const e1x = sprint ? 235 : exh ? 215 : 265;
  const e2x = sprint ? 275 : exh ? 385 : 335;
  const eyBase = (exh ? 435 : 345) + bob;
  const e1 = ellPts(e1x, eyBase, 24, 105, 0, 360, earTiltL);
  p.gradFill(e1, fur, furSh, LIGHT);
  p.clip(e1, () => p.ell(e1x, eyBase + 10, 12, 74, earIn, 0, 0, 360, earTiltL));
  p.poly(e1, null, 10);

  const e2 = ellPts(e2x, eyBase - 5, 24, 105, 0, 360, earTiltR);
  p.gradFill(e2, fur, furSh, LIGHT);
  p.clip(e2, () => p.ell(e2x, eyBase + 5, 12, 74, earIn, 0, 0, 360, earTiltR));
  p.poly(e2, null, 10);

  // Head
  const hy = 492 + bob;
  const head = ellPts(300, hy, 96, 88);
  p.shadedFill(head, fur, furSh, LIGHT, 96);
  p.clip(head, () => {
    p.poly(rrect(195, hy - 64, 405, hy - 34, 4), "#e11d48", 7);
  });
  p.inkRing(head, 12, rad(65), 0.35);
  p.poly([[206, hy - 48], [136 - (sprint ? 38 : 0), hy - 64 + cyc * 10], [148 - (sprint ? 38 : 0), hy - 34 + cyc * 10]], "#e11d48", 7);

  // Eyes or Cool Sunglasses!
  const exL = 276;
  const exR = 332;
  const ey = hy - 4;
  if (shades) {
    p.poly(rrect(240, ey - 18, 298, ey + 18, 8), "#1e1b4b", 7);
    p.poly(rrect(306, ey - 18, 366, ey + 18, 8), "#1e1b4b", 7);
    p.stroke([[298, ey - 4], [306, ey - 4]], 7);
    p.stroke([[252, ey - 10], [272, ey + 10]], 5, "#38bdf8");
    p.stroke([[318, ey - 10], [338, ey + 10]], 5, "#38bdf8");
  } else if (blink) {
    p.stroke([[exL - 11, ey], [exL + 11, ey]], 7);
    p.stroke([[exR - 11, ey], [exR + 11, ey]], 7);
  } else if (expr === "dizzy") {
    for (const cx of [exL, exR]) {
      p.ell(cx, ey, 14, 16, "#ffffff", 5);
      p.arc(cx, ey, 9, 9, 0, 260, 4, INK);
      p.dot(cx, ey, 3.5, INK);
    }
  } else if (expr === "shock" || expr === "panic") {
    p.ell(exL, ey, 15, 19, "#ffffff", 6);
    p.ell(exR, ey, 15, 19, "#ffffff", 6);
    p.dot(exL + 2, ey, 5.5, INK);
    p.dot(exR + 2, ey, 5.5, INK);
    p.stroke([[exL - 14, ey - 24], [exL + 12, ey - 28]], 7);
    p.stroke([[exR - 12, ey - 28], [exR + 14, ey - 24]], 7);
  } else if (expr === "laugh") {
    p.arc(exL, ey + 2, 12, 10, 195, 345, 7);
    p.arc(exR, ey + 2, 12, 10, 195, 345, 7);
  } else {
    p.ell(exL, ey + 2, 11, 8, INK, 0, 0, 180);
    p.stroke([[exL - 12, ey + 1], [exL + 12, ey + 1]], 6);
    p.ell(exR, ey + 2, 11, 8, INK, 0, 0, 180);
    p.stroke([[exR - 12, ey + 1], [exR + 12, ey + 1]], 6);
  }

  // Nose & whiskers
  p.ell(308, hy + 16, 10, 7, "#fb7185", 5);
  p.stroke([[242, hy + 14], [210, hy + 10]], 4);
  p.stroke([[242, hy + 22], [208, hy + 26]], 4);
  p.stroke([[366, hy + 14], [398, hy + 10]], 4);
  p.stroke([[366, hy + 22], [398, hy + 26]], 4);

  // Mouth (lip-flap when talking!)
  if (talking) {
    p.ell(310, hy + 42, 19, 17, "#5a1e28", 6);
    p.ell(312, hy + 51, 11, 6, "#fb7185", 0);
  } else if (expr === "shock") {
    p.ell(308, hy + 44, 18, 24, "#5a1e28", 6);
  } else if (expr === "panic") {
    p.poly(rrect(286, hy + 30, 330, hy + 50, 8), "#ffffff", 6);
    p.stroke([[286, hy + 40], [330, hy + 40]], 4);
  } else if (expr === "dizzy") {
    p.ell(308, hy + 40, 20, 16, "#5a1e28", 6);
    p.ell(314, hy + 52, 11, 13, "#fb7185", 5);
  } else if (expr === "laugh" || expr === "boast") {
    p.poly([[282, hy + 30], [336, hy + 30], [326, hy + 54], [292, hy + 54]], "#5a1e28", 6);
  } else {
    p.arc(312, hy + 30, 20, 12, 15, 160, 6);
  }

  // Front arm (plus optional Boba Tea Cup prop!)
  if (holdBoba) {
    p.stroke([[250, 615 + bob], [208, 678 + bob], [242, 725 + bob]], 12, INK);
    p.stroke([[350, 615 + bob], [405, 650 + bob], [428, 622 + bob]], 12, INK);
    p.dot(428, 622 + bob, 13, INK);
    // Boba cup!
    p.poly([[406, 548 + bob], [462, 548 + bob], [452, 646 + bob], [416, 646 + bob]], "#f9a8d4", 7);
    p.poly(rrect(400, 536 + bob, 468, 554 + bob, 6), "#ffffff", 6);
    p.stroke([[438, 536 + bob], [452, 492 + bob]], 8, "#22c55e");
    for (const [bx, by] of [[426, 632], [440, 634], [433, 620]] as const) p.dot(bx, by + bob, 5.5, INK);
  } else if (sprint) {
    p.stroke([[285, 625 + bob], [225 - cyc * 45, 675 + bob], [260 - cyc * 35, 710 + bob]], 12, INK);
    p.dot(260 - cyc * 35, 710 + bob, 13, INK);
  } else if (shock) {
    p.stroke([[330, 620 + bob], [395, 555 + bob], [410, 495 + bob]], 12, INK);
    p.dot(410, 495 + bob, 13, INK);
  } else if (exh) {
    p.stroke([[325, 640 + bob], [340, 745 + bob], [335, 830 + bob]], 12, INK);
    p.dot(335, 830 + bob, 13, INK);
  } else {
    p.stroke([[250, 615 + bob], [208, 678 + bob], [242, 725 + bob]], 12, INK);
    p.stroke([[350, 615 + bob], [392, 678 + bob], [358, 725 + bob]], 12, INK);
  }

  p.rot = null;
};

/** Vibrant rainbow spectator behind the fence on a 600 x 1000 canvas. */
export const drawSpectator = (p: Pen, seed: number, cheer = 0) => {
  const coats = ["#ff5e7e", "#38bdf8", "#a855f7", "#facc15", "#34d399", "#fb923c"];
  const skins = ["#ffe2c2", "#f4c8a2", "#e8c4a6", "#c99067"];
  const coat = coats[seed % coats.length];
  const skin = skins[seed % skins.length];
  const hop = Math.abs(Math.sin(cheer * Math.PI * 2 + seed)) * -32;

  p.stroke([[275, 800 + hop], [268, 895], [264, 962]], 14, INK);
  p.stroke([[325, 800 + hop], [332, 895], [336, 962]], 14, INK);
  p.ell(258, 965, 22, 11, INK, 0);
  p.ell(342, 965, 22, 11, INK, 0);

  const torso = ellPts(300, 690 + hop, 76, 128);
  p.gradFill(torso, coat, shade(coat, 0.7), LIGHT);
  p.inkRing(torso, 11, rad(65), 0.35);

  const wave = Math.sin(cheer * Math.PI * 2 + seed) * 28;
  p.stroke([[235, 625 + hop], [178, 565 + hop + wave], [158, 495 + hop + wave]], 12, INK);
  p.dot(158, 495 + hop + wave, 12, INK);
  p.stroke([[365, 625 + hop], [422, 565 + hop - wave], [442, 495 + hop - wave]], 12, INK);
  p.dot(442, 495 + hop - wave, 12, INK);

  const head = ellPts(300, 480 + hop, 94, 86);
  p.shadedFill(head, skin, shade(skin, 0.86), LIGHT, 94);
  p.inkRing(head, 11, rad(65), 0.35);
  // Party cone hat!
  if (seed % 2 === 0) {
    p.poly([[252, 410 + hop], [300, 305 + hop], [348, 410 + hop]], coats[(seed + 2) % coats.length], 8);
    p.dot(300, 300 + hop, 14, "#facc15");
  }
  p.arc(276, 476 + hop, 10, 9, 195, 345, 6);
  p.arc(324, 476 + hop, 10, 9, 195, 345, 6);
  p.arc(300, 502 + hop, 20, 14, 15, 165, 6);
};

// ---------------- Multicolor 2D FX cards ----------------
export const fxZzz = (p: Pen, phase: number) => {
  const g = p.g;
  const cols = ["#a78bfa", "#f472b6", "#38bdf8"];
  ["Z", "z", "z"].forEach((ch, i) => {
    const u = (phase + i * 0.33) % 1;
    const x = 110 + i * 52 + Math.sin(u * Math.PI * 2) * 14;
    const y = 250 - u * 185;
    const sz = 46 - i * 8;
    g.save();
    g.globalAlpha = Math.sin(u * Math.PI);
    g.font = `900 ${sz}px sans-serif`;
    g.lineWidth = 10;
    g.strokeStyle = INK;
    g.strokeText(ch, x, y);
    g.fillStyle = cols[i];
    g.fillText(ch, x, y);
    g.restore();
  });
};

export const fxExclaim = (p: Pen, t: number) => {
  const s = 0.75 + 0.35 * Math.sin(Math.min(1, t * 2.5) * Math.PI * 0.5);
  p.poly(rrect(150 - 24 * s, 42, 150 + 24 * s, 215, 14), "#facc15", 9);
  p.ell(150, 276, 23 * s, 23 * s, "#ef4444", 9);
};

export const fxFlyingShades = (p: Pen, t: number) => {
  p.rot = [t * 9, 150, 100];
  p.poly(rrect(75, 76, 142, 122, 8), "#1e1b4b", 7);
  p.poly(rrect(156, 76, 225, 122, 8), "#1e1b4b", 7);
  p.stroke([[142, 92], [156, 92]], 7);
  p.rot = null;
};

export const fxRainbowSpeed = (p: Pen, t: number) => {
  const cols = ["#ff5e7e", "#facc15", "#34d399", "#38bdf8", "#a855f7"];
  cols.forEach((c, i) => {
    const y = 42 + i * 52;
    const len = 160 + ((i * 73 + Math.floor(t * 24) * 53) % 175);
    const x0 = 30 + ((i * 37) % 60);
    p.stroke([[x0, y], [x0 + len, y]], 13, "#ffffff");
    p.stroke([[x0 + 10, y], [x0 + len - 10, y]], 8, c);
  });
};

export const fxConfetti = (p: Pen, t: number) => {
  const cols = ["#ff5e7e", "#facc15", "#34d399", "#38bdf8", "#a855f7", "#fb923c"];
  for (let i = 0; i < 22; i++) {
    const x = 50 + ((i * 97) % 500) + Math.sin(t * 6 + i) * 18;
    const y = ((30 + i * 47 + t * 290) % 450) + 20;
    p.rot = [t * 4.5 + i, x, y];
    p.poly(rrect(x - 14, y - 8, x + 14, y + 8, 3), cols[i % cols.length], 4);
    p.rot = null;
  }
};
