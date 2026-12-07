// Vibrant multicolor 3D racecourse for "Rùa và Thỏ: Đại Chiến Đường Đua Cầu Vồng".
// Features a rainbow-striped painted track, pastel/vivid blossom oak tree, party balloons, unlit crisp signs,
// dynamic split finish ribbon, 4 lighting worlds (day/candy/golden/party), and word-synced character lip-flap.
import * as THREE from "three";
import wordsData from "../../public/rua-va-tho-20261207/words.json";
import { Batch, boxGeo, V, lam } from "../three-toon/build";
import { ctex, grassHD, stoneHD, planksHD, cloudHD, facadeHD, roofHD } from "../three-toon/paint";
import { twoTone, untone, TONE, CHAR } from "../three-toon/shade";
import { LIGHTS, LOOK, LightPreset, ToonLight } from "../three-toon/lights";
import { NOINK } from "../three-toon/ink";
import { Pool, Actor, Fx } from "../three-toon/cast";
import { fxBurst, fxPuff, fxContact, fxShadow, fxStars, Pen } from "../three-toon/toon";
import {
  FPS, TREE_Z, FINISH_Z, GO_T, WAKE_T, SPRINT2_T, FINISH_T, FLASH_AT,
  SHOTS, V3, camAt, tortoiseX, tortoiseZ, hareState, ribbonBroken, clamp01,
} from "./story";
import {
  drawTortoise, drawHare, drawSpectator, fxZzz, fxExclaim, fxFlyingShades, fxRainbowSpeed, fxConfetti,
  TortoiseExpr, HareExpr,
} from "./characters";

// Precompute word-active intervals from Whisper alignment so lip-flaps sync tightly to spoken syllables.
type WordEntry = { start_frame: number; end_frame: number };
const ALL_WORD_SPANS: [number, number][] = Object.values(
  wordsData as Record<string, { words?: WordEntry[] }>,
).flatMap((sec) => (sec.words ?? []).map((w) => [w.start_frame, w.end_frame] as [number, number]));

const isWordActive = (f: number) => {
  for (let i = 0; i < ALL_WORD_SPANS.length; i++) {
    const [a, b] = ALL_WORD_SPANS[i];
    if (f >= a && f <= b) return true;
  }
  return false;
};

const rainbowTrackHD = () =>
  ctex("rainbowTrackHD", 1024, 1024, (g, r) => {
    // 5 colorful painted track lanes (coral, gold, mint, sky, lavender)
    const lanes = ["#ffb3ba", "#ffe08a", "#a8f0c6", "#9bdcff", "#d8b4fe"];
    const lw = 1024 / lanes.length;
    lanes.forEach((col, i) => {
      g.fillStyle = col;
      g.fillRect(i * lw, 0, lw + 1, 1024);
    });
    // Subtle organic brush dabs
    for (let i = 0; i < 160; i++) {
      g.fillStyle = i % 2 ? "rgba(255,255,255,0.16)" : "rgba(40,20,60,0.06)";
      g.beginPath();
      g.ellipse(r() * 1024, r() * 1024, 24 + r() * 64, 14 + r() * 38, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
    // Crisp white lane dashes + dark painted border curbs
    g.fillStyle = "rgba(255,255,255,0.68)";
    for (let l = 1; l < lanes.length; l++) {
      for (let y = 20; y < 1024; y += 128) g.fillRect(l * lw - 6, y, 12, 68);
    }
    g.fillStyle = "rgba(255,244,218,0.85)";
    g.fillRect(0, 0, 22, 1024);
    g.fillRect(1002, 0, 22, 1024);
  });

const bannerTex = (key: string, label: string, bg: string, fg: string, checkered = false) =>
  ctex(key, 1024, 256, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 1024, 256);
    if (checkered) {
      const sq = 42;
      for (let x = 0; x < 1024; x += sq) {
        for (const y of [0, 256 - sq]) {
          g.fillStyle = ((x / sq + y / sq) | 0) % 2 ? "#1e1b24" : "#f7f3ea";
          g.fillRect(x, y, sq, sq);
        }
      }
    }
    g.strokeStyle = "#241726";
    g.lineWidth = 14;
    g.strokeRect(10, 10, 1004, 236);
    g.font = "900 108px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineWidth = 16;
    g.strokeStyle = "#241726";
    g.strokeText(label, 512, 132);
    g.fillStyle = fg;
    g.fillText(label, 512, 132);
  });

const discTex = () =>
  ctex("raceSunDisc", 128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });

const haloTex = () =>
  ctex("raceSunHalo", 256, 256, (g) => {
    const im = g.createImageData(256, 256);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const u = Math.hypot(x - 127.5, y - 127.5) / 128;
        const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
        const i = (y * 256 + x) * 4;
        im.data[i] = im.data[i + 1] = im.data[i + 2] = 255;
        im.data[i + 3] = Math.round(Math.max(0, a) * 255);
      }
    }
    g.putImageData(im, 0, 0);
  });

const leafPaletteTex = (key: string, hex: string) =>
  ctex(key, 256, 128, (g, r) => {
    const base = new THREE.Color(hex);
    const top = base.clone().offsetHSL(0.015, 0.04, 0.09);
    const bot = base.clone().offsetHSL(-0.015, 0, -0.09);
    const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, "#" + top.getHexString());
    gr.addColorStop(0.45, "#" + base.getHexString());
    gr.addColorStop(1, "#" + bot.getHexString());
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 128);
    for (let k = 0; k < 40; k++) {
      const x = r() * 256, y = 10 + r() * 108, rad = 5 + r() * 9;
      g.strokeStyle = y < 64 ? "rgba(255,255,240,0.22)" : "rgba(20,30,50,0.16)";
      g.lineWidth = 2.5;
      g.lineCap = "round";
      g.beginPath();
      g.arc(x, y + rad * 0.6, rad, Math.PI * 1.15, Math.PI * 1.85);
      g.stroke();
    }
  });

function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}

const SPECTATORS: { x: number; z: number; seed: number }[] = [
  { x: -5.4, z: -2.0, seed: 1 },
  { x: -5.6, z: 1.5, seed: 2 },
  { x: 5.4, z: -1.8, seed: 3 },
  { x: 5.6, z: 2.0, seed: 4 },
  { x: -5.4, z: 86.2, seed: 5 },
  { x: -5.6, z: 89.2, seed: 6 },
  { x: -5.5, z: 92.2, seed: 7 },
  { x: 5.4, z: 86.8, seed: 8 },
  { x: 5.6, z: 90.0, seed: 9 },
  { x: 5.4, z: 92.8, seed: 10 },
];

export class RainbowRaceWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 380);
  private sunDisc: THREE.Sprite;
  private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<ToonLight, THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private ribbonL: THREE.Mesh;
  private ribbonR: THREE.Mesh;
  private balloons: { m: THREE.Mesh; y0: number; phase: number }[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4();
  private v = new THREE.Vector3();
  private sph = new THREE.Sphere();

  constructor() {
    const R = this.root;

    // ---- Sky & Lights ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: {
        c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() },
      },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1;
    this.sky.frustumCulled = false;
    this.sky.layers.set(NOINK);
    R.add(this.sky);

    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true, transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5;
    this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) {
      m.frustumCulled = false;
      m.layers.set(NOINK);
      R.add(m);
    }

    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);

    this.cloudMaps = {
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
      candy: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.candy.cloud)),
      golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)),
      party: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.party.cloud)),
    };
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.35;
      const d = 560 + (i % 3) * 60;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }),
      );
      const w = 120 + (i % 4) * 28;
      m.position.set(Math.cos(a) * d, 110 + (i % 4) * 32, Math.sin(a) * d);
      m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m);
      R.add(m);
    }

    // ---- Static Rainbow Racecourse & Countryside ----
    const b = new Batch();
    const mGrass = lam("omGrass", () => ({ map: grassHD() }));
    const mTrack = lam("omRainbowTrack", () => ({ map: rainbowTrackHD() }));
    const mWood = lam("omWood", () => ({ map: planksHD() }));
    const mWhite = lam("omWhite", () => ({ color: "#fffdf7" }));
    const mGold = lam("omGold", () => ({ color: "#facc15" }));
    const mBark = lam("omBark", () => ({ color: "#855233" }));
    const mStone = lam("omStone", () => ({ map: stoneHD("omStone") }));
    const mRoofRed = lam("omRoofR", () => ({ map: roofHD("#ff5e7e") }));
    const mRoofTeal = lam("omRoofT", () => ({ map: roofHD("#2ec4b6", true) }));

    const blossomMats = [
      ["leafPink", "#ff7eb6"],
      ["leafMint", "#34d399"],
      ["leafGold", "#fbbf24"],
      ["leafGreen", "#4ade80"],
      ["leafSky", "#38bdf8"],
    ].map(([k, hex]) => lam(k, () => ({ map: leafPaletteTex(k, hex) })));

    // Meadow + Rainbow Dirt Track
    b.add(quadUp(-600, 600, -300, 450, 300, 187.5, 0), mGrass);
    b.add(quadUp(-4.1, 4.1, -18, 115, 1, 16, 0.015), mTrack);
    b.add(boxGeo(V(-3.95, 0.016, -0.16), V(3.95, 0.03, 0.16)), mWhite);
    b.add(boxGeo(V(-3.95, 0.016, FINISH_Z - 0.16), V(3.95, 0.03, FINISH_Z + 0.16)), mWhite);

    // White fences with colorful post caps
    const postCols = ["#ff5e7e", "#facc15", "#34d399", "#38bdf8", "#a855f7"].map((c, i) => lam("postCap" + i, () => ({ color: c })));
    for (const sx of [-4.45, 4.45]) {
      b.add(boxGeo(V(sx - 0.06, 0.72, -16), V(sx + 0.06, 0.84, 112)), mWhite);
      b.add(boxGeo(V(sx - 0.06, 0.34, -16), V(sx + 0.06, 0.45, 112)), mWhite);
      let idx = 0;
      for (let z = -16; z <= 112; z += 1.6) {
        const big = z % 8 === 0;
        b.add(boxGeo(V(sx - (big ? 0.11 : 0.08), 0, z - (big ? 0.11 : 0.06)), V(sx + (big ? 0.11 : 0.08), big ? 1.12 : 0.96, z + (big ? 0.11 : 0.06))), mWhite);
        if (big) b.add(boxGeo(V(sx - 0.14, 1.12, z - 0.14), V(sx + 0.14, 1.24, z + 0.14)), postCols[idx++ % postCols.length]);
      }
    }

    // START & FINISH Arches with Unlit Crisp Banners
    for (const [z, key, label, bg, fg, chk] of [
      [0, "omStartBanner", "XUẤT PHÁT!", "#facc15", "#ffffff", false],
      [FINISH_Z, "omFinishBanner", "VỀ ĐÍCH!", "#e11d48", "#ffffff", true],
    ] as const) {
      for (const sx of [-4.25, 4.25]) {
        b.add(boxGeo(V(sx - 0.22, 0, z - 0.22), V(sx + 0.22, 4.4, z + 0.22), 2), mWood);
        b.add(boxGeo(V(sx - 0.3, 0, z - 0.3), V(sx + 0.3, 0.45, z + 0.3), 1), mStone);
        b.add(boxGeo(V(sx - 0.26, 4.4, z - 0.26), V(sx + 0.26, 4.65, z + 0.26)), mGold);
      }
      b.add(boxGeo(V(-4.5, 4.15, z - 0.18), V(4.5, 4.55, z + 0.18), 2), mWood);

      const tex = bannerTex(key, label, bg, fg, chk);
      const signMat = new THREE.MeshBasicMaterial({ map: tex });
      for (const [dz, ry] of [[0.19, 0], [-0.19, Math.PI]] as const) {
        const plane = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 1.35), signMat);
        plane.position.set(0, 3.65, z + dz);
        plane.rotation.y = ry;
        R.add(plane);
      }
    }

    // Giant Blossom Oak Tree at (5.4, 0, TREE_Z) + "50m" sign
    const trunk = new THREE.CylinderGeometry(0.48, 0.85, 4.6, 12);
    trunk.translate(0, 2.3, 0);
    b.add(trunk, mBark, new THREE.Matrix4().makeTranslation(5.4, 0, TREE_Z));
    const bough = new THREE.CylinderGeometry(0.22, 0.38, 3.4, 10);
    bough.rotateZ(1.05);
    b.add(bough, mBark, new THREE.Matrix4().makeTranslation(4.1, 3.7, TREE_Z));

    const oakLobes: [number, number, number, number][] = [
      [5.3, 5.8, TREE_Z, 2.45],
      [3.6, 5.2, TREE_Z + 0.6, 1.95],
      [6.9, 5.1, TREE_Z - 0.5, 1.95],
      [5.1, 5.4, TREE_Z + 1.8, 1.85],
      [5.2, 5.3, TREE_Z - 1.7, 1.85],
      [4.5, 6.9, TREE_Z + 0.2, 1.85],
    ];
    oakLobes.forEach(([x, y, z, r], i) => {
      b.add(new THREE.SphereGeometry(r, 20, 14), blossomMats[i % blossomMats.length], new THREE.Matrix4().makeTranslation(x, y, z));
    });

    b.add(boxGeo(V(-4.1, 0, TREE_Z - 0.08), V(-3.95, 1.3, TREE_Z + 0.08)), mWood);
    const mFace = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.52), new THREE.MeshBasicMaterial({ map: bannerTex("om50m", "50m", "#fde68a", "#ffffff") }));
    mFace.position.set(-4.02, 1.25, TREE_Z + 0.09);
    R.add(mFace);

    // Colorful trees & storybook cottages along the valley
    const treePlacements: [number, number, number][] = [
      [-12, -10, 1.1], [-16, 16, 1.3], [-14, 34, 0.95], [-18, 56, 1.25], [-13, 76, 1.1], [-15, 102, 1.2],
      [14, -8, 1.2], [17, 18, 1.0], [15, 36, 1.15], [16, 68, 1.3], [14, 88, 1.05], [18, 108, 1.25],
      [-28, 25, 1.4], [-32, 65, 1.5], [29, 28, 1.4], [30, 74, 1.5],
    ];
    treePlacements.forEach(([x, z, sc], i) => {
      const tr = new THREE.CylinderGeometry(0.24 * sc, 0.42 * sc, 2.5 * sc, 10);
      tr.translate(0, 1.25 * sc, 0);
      b.add(tr, mBark, new THREE.Matrix4().makeTranslation(x, 0, z));
      for (const [dx, dy, dz, r] of [[0, 3.2, 0, 1.55], [-0.9, 2.7, 0.4, 1.1], [0.9, 2.8, -0.3, 1.15]] as const) {
        b.add(
          new THREE.SphereGeometry(r * sc, 14, 10),
          blossomMats[(i + Math.round(dx + 2)) % blossomMats.length],
          new THREE.Matrix4().makeTranslation(x + dx * sc, dy * sc, z + dz * sc),
        );
      }
    });

    for (const [x, y, z, rx, ry, rz] of [
      [-85, -8, 180, 95, 28, 60], [75, -10, 195, 105, 34, 65], [0, -12, 235, 150, 36, 70],
      [-95, -10, -85, 100, 26, 65], [95, -10, -90, 105, 30, 65],
    ] as const) {
      b.add(new THREE.SphereGeometry(1, 20, 14), mGrass, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion(), V(rx, ry, rz)));
    }

    for (const [cx, cz, wall, roof] of [
      [-25, 44, "#fde68a", mRoofRed],
      [25, 62, "#fbcfe8", mRoofTeal],
      [-24, 118, "#bae6fd", mRoofRed],
    ] as const) {
      const mFac = lam("omFac_" + cx, () => ({ map: facadeHD("omFac_" + cx, 8, 5, { wall, shutter: "#7c3aed", door: true }) }));
      b.add(boxGeo(V(cx - 4, 0, cz - 3), V(cx + 4, 5, cz + 3), 0), mFac);
      const rg = new THREE.ConeGeometry(5.8, 3.2, 4);
      rg.rotateY(Math.PI / 4);
      b.add(rg, roof, new THREE.Matrix4().makeTranslation(cx, 6.6, cz));
    }

    b.build(R, false);

    // ---- Dynamic Finish Ribbon ----
    const ribMat = twoTone(new THREE.MeshLambertMaterial({ color: "#e11d48", side: THREE.DoubleSide }));
    this.ribbonL = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.3), ribMat);
    this.ribbonR = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.3), ribMat);
    R.add(this.ribbonL, this.ribbonR);

    // ---- Floating Party Balloons around FINISH arch ----
    const bCols = ["#ff5e7e", "#facc15", "#34d399", "#38bdf8", "#a855f7", "#fb923c"];
    [
      [-3.9, 3.3, FINISH_Z - 0.5],
      [-3.4, 3.8, FINISH_Z + 0.6],
      [3.9, 3.4, FINISH_Z - 0.4],
      [3.4, 3.9, FINISH_Z + 0.5],
      [-2.1, 4.7, FINISH_Z - 0.2],
      [2.1, 4.8, FINISH_Z - 0.2],
    ].forEach(([bx, by, bz], i) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 16, 12),
        twoTone(new THREE.MeshLambertMaterial({ color: bCols[i % bCols.length] })),
      );
      m.position.set(bx, by, bz);
      m.scale.set(0.92, 1.15, 0.92);
      R.add(m);
      this.balloons.push({ m, y0: by, phase: i * 1.1 });
    });
  }

  private actor(i: number) {
    while (this.actors.length <= i) this.actors.push(new Actor(this.root));
    return this.actors[i];
  }
  private fx(i: number) {
    while (this.fxs.length <= i) this.fxs.push(new Fx(this.root));
    return this.fxs[i];
  }

  private shotSun(id: number, L: LightPreset) {
    let dir = this.sunCache.get(id);
    if (!dir) {
      const s = SHOTS[id - 1];
      const f = Math.floor((s.a + s.b) / 2);
      const c = camAt(id, f);
      const fwd = V(c.look[0] - c.pos[0], 0, c.look[2] - c.pos[2]);
      if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, -1);
      fwd.normalize();
      const az = THREE.MathUtils.degToRad(L.az);
      const el = THREE.MathUtils.degToRad(L.el);
      const hor = fwd.clone().multiplyScalar(Math.cos(az)).addScaledVector(V(-fwd.z, 0, fwd.x), Math.sin(az));
      dir = hor.multiplyScalar(Math.cos(el)).add(V(0, Math.sin(el), 0)).normalize();
      this.sunCache.set(id, dir);
    }
    return dir;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS;
    const s = SHOTS[id - 1];
    const L = LIGHTS[s.light];

    const c = camAt(id, f);
    cam.position.set(...c.pos);
    cam.up.set(0, 1, 0);
    cam.lookAt(...c.look);
    cam.rotateZ(c.roll);
    cam.fov = c.fov;
    cam.near = 0.2;
    cam.far = 1500;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    const focus = V(...c.look);
    const dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);

    const K = LOOK[s.light];
    const sunDir = this.shotSun(id, L);
    this.hemi.color.set(L.sky);
    this.hemi.groundColor.set(L.ground);
    this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol);
    this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.3 + 8, 12, 85);
    if (s.light === "golden" || s.light === "party") Rr = Math.max(Rr, 28);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220);
    this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr;
    sc.near = 20; sc.far = 480;
    sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias;
    this.sun.shadow.normalBias = L.normalBias * (Rr / 12);

    TONE.uLitCol.value.set(...L.lit);
    TONE.uShadeCol.value.set(...L.shade);
    TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert;
    TONE.uSideK.value = L.sideK;
    TONE.uTerm.value = L.term;
    TONE.uBounce.value.set(...K.bounce);
    TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint);
    CHAR.uCharShade.value = L.charShade;
    CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad;
    CHAR.uSideTint.value.set(...L.sideTint);

    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    this.fog.near = L.fogNear;
    this.fog.far = L.fogFar;
    scene.fog = this.fog;
    scene.background = null;

    const showSun = s.light === "golden" || s.light === "party";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position);
      this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i];
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[s.light][i % 4];
    }

    for (const b of this.balloons) {
      b.m.position.y = b.y0 + 0.16 * Math.sin(t * 2.5 + b.phase);
    }

    const rb = ribbonBroken(t);
    this.ribbonL.position.set(-2.1 - rb * 1.4, 0.92 - rb * 0.45, FINISH_Z);
    this.ribbonL.rotation.set(0, -rb * 0.85, -rb * 0.5);
    this.ribbonR.position.set(2.1 + rb * 1.4, 0.92 - rb * 0.45, FINISH_Z);
    this.ribbonR.rotation.set(0, rb * 0.85, rb * 0.5);

    // ---- Cast & Word-Synced Lip-Flap ----
    const tz = tortoiseZ(t);
    const tx = tortoiseX();
    const h = hareState(t);

    const activeSpeech = isWordActive(f) && (f % 6 < 4);
    const hareTalking =
      activeSpeech && ((id === 2 && f >= 256) || (id === 4 && f >= 675 && f < 755) || (id === 6 && f >= 1104 && f < 1154));
    const tortTalking =
      activeSpeech && ((id === 5 && f >= 954) || (id === 7 && f >= 1370));

    const tMoving = t >= GO_T && t <= FINISH_T + 1.4;
    const tStep = tMoving ? ((t - GO_T) * 1.6) % 1 : 0;
    const tExpr: TortoiseExpr =
      t >= FINISH_T ? "proud" : id === 5 && f >= 880 ? (f >= 954 ? "smirk" : "sideeye") : t >= GO_T ? "determined" : "calm";
    const tCelebrate = t >= FINISH_T;
    const tBlink = ((f + 12) % 67) < 4;

    const hPhase = h.mode === "sprint" ? (t * 4.0 * h.speed) % 1 : (t * 0.5) % 1;
    const hExpr: HareExpr =
      h.mode === "nap" ? "sleep"
      : h.mode === "shock" ? "shock"
      : h.mode === "exhausted" ? "dizzy"
      : id === 6 ? "panic"
      : id === 3 ? "laugh"
      : id === 2 ? "boast"
      : "smug";
    const hShades = id === 1 || id === 2 || id === 3;
    const hBoba = id === 2 || (id === 4 && f < 745);
    const hMask = id === 4 && f >= 745;
    const hBlink = !hShades && h.mode !== "nap" && h.mode !== "shock" && h.mode !== "exhausted" && ((f + 35) % 59) < 4;

    type ActorSpec = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; scale: number; mirror?: boolean; size: [number, number, number] };
    const places: ActorSpec[] = [];
    const tier = (d: number): [number, number, number] => (d < 3.8 ? [1200, 2000, 2.0] : d < 8.5 ? [720, 1200, 1.2] : [360, 600, 0.6]);

    const tDist = cam.position.distanceTo(V(tx, 0.7, tz));
    const tQ = Math.round(tStep * 16);
    places.push({
      key: `tort|${tQ}|${tExpr}|${tCelebrate ? 1 : 0}|${tBlink ? 1 : 0}|${tortTalking ? 1 : 0}`,
      draw: (p) => drawTortoise(p, { step: tQ / 16, expr: tExpr, celebrate: tCelebrate, blink: tBlink, talking: tortTalking }),
      x: tx, y: 0, z: tz, scale: 0.92, mirror: true, size: tier(tDist),
    });

    const hDist = cam.position.distanceTo(V(h.x, 1.0, h.z));
    const hQ = Math.round(hPhase * 16);
    places.push({
      key: `hare|${h.mode}|${hQ}|${hExpr}|${hBlink ? 1 : 0}|${hShades ? 1 : 0}|${hBoba ? 1 : 0}|${hMask ? 1 : 0}|${hareTalking ? 1 : 0}`,
      draw: (p) => drawHare(p, {
        phase: hQ / 16, mode: h.mode, expr: hExpr, blink: hBlink,
        shades: hShades, holdBoba: hBoba, sleepMask: hMask, talking: hareTalking,
      }),
      x: h.x, y: 0, z: h.z, scale: 1.05, mirror: false, size: tier(hDist),
    });

    const cheer = (t * 1.5) % 1;
    const cheerQ = Math.round(cheer * 10);
    for (const sp of SPECTATORS) {
      const sd = cam.position.distanceTo(V(sp.x, 1.0, sp.z));
      if (sd > 35) continue;
      places.push({
        key: `spec|${sp.seed}|${t >= GO_T ? cheerQ : 0}`,
        draw: (p) => drawSpectator(p, sp.seed, t >= GO_T ? cheerQ / 10 : 0),
        x: sp.x, y: 0, z: sp.z, scale: 0.95, size: tier(sd),
      });
    }

    // ---- Multicolor 2D FX Cards ----
    type FxSpec = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
    const fxs: FxSpec[] = [];
    const blobHex = "#" + new THREE.Color(...L.blob).getHexString();
    const sunYaw = Math.atan2(-sunDir.x, -sunDir.z);

    for (const [x, z, w, hh] of [[tx, tz, 1.25, 1.25], [h.x, h.z, 1.0, 1.0]] as const) {
      fxs.push({
        key: `blob|${s.light}`, cw: 128, ch: 128,
        draw: (p) => (s.light === "golden" || s.light === "party" ? fxShadow(p, blobHex) : fxContact(p, blobHex)),
        x, y: 0.03, z, w, h: s.light === "golden" || s.light === "party" ? hh * 2.4 : hh, flat: true, rot: s.light === "golden" || s.light === "party" ? sunYaw : 0,
      });
    }

    if (f >= FLASH_AT - 2 && f <= FLASH_AT + 18) {
      const u = clamp01((f - (FLASH_AT - 2)) / 18);
      fxs.push({
        key: `startBurst|${Math.round(u * 12)}`, cw: 500, ch: 500,
        draw: (p) => fxBurst(p, u, "#fde047", 12, 50, 220),
        x: 0.85, y: 1.0, z: 0.2, w: 2.2, h: 2.2,
      });
    }

    if (h.mode === "sprint") {
      const pu = (t * 3.5) % 1;
      fxs.push({
        key: `puff|${Math.round(pu * 10)}`, cw: 300, ch: 300,
        draw: (p) => fxPuff(p, Math.round(pu * 10) / 10),
        x: h.x, y: 0.35, z: h.z - 0.9, w: 1.2, h: 1.2, soft: true,
      });
      fxs.push({
        key: `rbSpeed|${f % 8}`, cw: 500, ch: 300,
        draw: (p) => fxRainbowSpeed(p, t),
        x: h.x - 0.15, y: 1.05, z: h.z - 0.85, w: 1.9, h: 1.15,
      });
    }

    if (h.mode === "nap") {
      const zp = (t * 0.45) % 1;
      fxs.push({
        key: `zzz|${Math.round(zp * 18)}`, cw: 300, ch: 300,
        draw: (p) => fxZzz(p, Math.round(zp * 18) / 18),
        x: h.x - 0.25, y: 1.55, z: h.z + 0.15, w: 1.05, h: 1.05, soft: true,
      });
    }

    // Wake-up "!" + flying sunglasses!
    if (t >= WAKE_T - 0.05 && t <= SPRINT2_T + 0.35) {
      const eu = clamp01((t - WAKE_T) / 0.35);
      fxs.push({
        key: `excl|${Math.round(eu * 10)}`, cw: 300, ch: 360,
        draw: (p) => fxExclaim(p, eu),
        x: h.x, y: 2.35, z: h.z + 0.15, w: 0.85, h: 1.0,
      });
      fxs.push({
        key: `shades|${Math.round(eu * 12)}`, cw: 300, ch: 200,
        draw: (p) => fxFlyingShades(p, eu),
        x: h.x + 0.35 + eu * 0.9, y: 1.65 + Math.sin(eu * Math.PI) * 1.1, z: h.z + 0.2, w: 0.8, h: 0.55,
      });
    }

    if (t >= FINISH_T) {
      const fu = clamp01((t - FINISH_T) / 0.45);
      if (fu < 1) {
        fxs.push({
          key: `winBurst|${Math.round(fu * 12)}`, cw: 500, ch: 500,
          draw: (p) => fxBurst(p, fu, "#ffe066", 14, 55, 235),
          x: tx, y: 1.05, z: FINISH_Z + 0.1, w: 2.4, h: 2.4,
        });
      }
      fxs.push({
        key: `winStars|${f % 15}`, cw: 420, ch: 210,
        draw: (p) => fxStars(p, (f % 30) / 30),
        x: tx, y: 1.95, z: tz + 0.1, w: 1.3, h: 0.65,
      });
      fxs.push({
        key: `confetti|${f % 24}`, cw: 600, ch: 500,
        draw: (p) => fxConfetti(p, t - FINISH_T),
        x: 0, y: 2.2, z: FINISH_Z + 0.5, w: 4.5, h: 3.8,
      });
    }

    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    for (const p of places) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * p.scale, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, hh, k] = p.size;
      a.r = this.pool.req(p.key, w, hh, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
      a.mesh.scale.set(p.mirror ? -p.scale : p.scale, p.scale, p.scale);
      a.mesh.castShadow = L.actorShadow;
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;

    let fi = 0;
    for (const p of fxs) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else {
        e.mesh.quaternion.copy(cam.quaternion);
        e.mesh.rotateZ(p.rot ?? 0);
      }
      e.mesh.scale.set(p.w, p.h, 1);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;

    this.pool.flush();
    for (let i = 0; i < ai; i++) this.actors[i].bind();
    for (let i = 0; i < fi; i++) this.fxs[i].bind();
    return focus;
  }
}
