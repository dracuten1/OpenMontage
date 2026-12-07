// Stylized painted 3D Tây Nguyên / Ê Đê village gong square for Dam San Scene 5 (sc005).
// Features warm red-basalt earth, stone-rimmed gong arena, Ede Stilt Longhouse (Nhà Dài),
// central Chiêng Đồng timber gong frame, Cây Nêu ritual poles, and a stylized 3D painted War Elephant.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../../three-toon/build";
import { ctex, cloudHD } from "../../three-toon/paint";
import { twoTone, untone, TONE, CHAR } from "../../three-toon/shade";
import { LIGHTS, LOOK, LightPreset, ToonLight } from "../../three-toon/lights";
import { NOINK } from "../../three-toon/ink";
import { Pool, Actor, Fx } from "../../three-toon/cast";
import { fxBurst, fxContact, fxPuff, fxShadow, Pen } from "../../three-toon/toon";
import {
  ARENA_R,
  CLASH1_F,
  CLASH2_F,
  FLASH_AT,
  FPS,
  GONG_POS,
  GONG_RING_F,
  GRAB_F,
  SHATTER_B,
  SHOTS,
  WINDUP_F,
  YANG_AURA_A,
  YANG_AURA_B,
  camAt,
  clamp01,
  damSanState,
  elephantState,
  hNhiState,
  mtaoGruState,
  mtaoMxayState,
  pestleArc,
} from "./story";
import {
  DamSanExpr,
  DamSanPose,
  HNhiMode,
  MtaoGruMode,
  MtaoMxayMode,
  drawDamSan,
  drawEdeVillager,
  drawHNhi,
  drawMtaoGru,
  drawMtaoMxay,
  fxArmorShatter,
  fxGongRing,
  fxPestle,
  fxShieldClash,
  fxYangAura,
} from "./characters";

// ---------------- Painted Tây Nguyên Procedural Textures ----------------
const basaltGroundHD = () =>
  ctex("dsBasaltGroundHD", 1024, 1024, (g, r) => {
    g.fillStyle = "#94462c";
    g.fillRect(0, 0, 1024, 1024);
    const cols = ["#a85336", "#813922", "#b35e3e", "#73301c", "#9d5034"];
    for (let i = 0; i < 420; i++) {
      g.fillStyle = cols[i % cols.length];
      g.globalAlpha = 0.25 + r() * 0.28;
      g.beginPath();
      g.ellipse(r() * 1024, r() * 1024, 18 + r() * 68, 10 + r() * 42, r() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
    // Painted dry grass strokes & basalt pebbles
    g.globalAlpha = 0.35;
    for (let i = 0; i < 240; i++) {
      const x = r() * 1024;
      const y = r() * 1024;
      g.fillStyle = i % 3 === 0 ? "#5a2819" : "#b87a48";
      g.beginPath();
      g.arc(x, y, 2.5 + r() * 5.5, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
  });

const stoneRingHD = () =>
  ctex("dsStoneRingHD", 512, 512, (g, r) => {
    g.fillStyle = "#5c504a";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 180; i++) {
      g.fillStyle = i % 2 === 0 ? "rgba(255,236,214,0.12)" : "rgba(25,18,16,0.22)";
      g.beginPath();
      g.ellipse(r() * 512, r() * 512, 12 + r() * 34, 8 + r() * 20, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
  });

const edeTimberHD = () =>
  ctex("dsEdeTimberHD", 512, 512, (g, r) => {
    g.fillStyle = "#3f2416";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 42; i++) {
      const y = (i / 42) * 512;
      g.fillStyle = i % 2 === 0 ? "rgba(98,56,32,0.42)" : "rgba(26,14,8,0.42)";
      g.fillRect(0, y, 512, 5 + r() * 7);
    }
    // Subtle carved Ede geometric crimson & gold accent band along bottom
    g.fillStyle = "#b91c1c";
    g.fillRect(0, 444, 512, 46);
    g.fillStyle = "#facc15";
    for (let x = 0; x < 512; x += 32) {
      g.beginPath();
      g.moveTo(x, 490);
      g.lineTo(x + 16, 448);
      g.lineTo(x + 32, 490);
      g.closePath();
      g.fill();
    }
  });

const thatchRoofHD = () =>
  ctex("dsThatchRoofHD", 512, 512, (g, r) => {
    g.fillStyle = "#483324";
    g.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 32; row++) {
      const y = row * 16;
      g.fillStyle = row % 2 === 0 ? "#5a402d" : "#3a281b";
      g.fillRect(0, y, 512, 12);
      for (let x = 0; x < 512; x += 10) {
        g.strokeStyle = r() > 0.5 ? "rgba(214,172,118,0.22)" : "rgba(22,14,9,0.35)";
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(x + r() * 4, y);
        g.lineTo(x + r() * 6 - 2, y + 15);
        g.stroke();
      }
    }
  });

const longhouseWallHD = () =>
  ctex("dsLonghouseWallHD", 512, 512, (g, r) => {
    g.fillStyle = "#523726";
    g.fillRect(0, 0, 512, 512);
    // Woven split-bamboo lattice
    for (let y = 0; y < 512; y += 16) {
      g.fillStyle = y % 32 === 0 ? "rgba(128,88,56,0.38)" : "rgba(32,19,12,0.35)";
      g.fillRect(0, y, 512, 10);
    }
    for (let x = 0; x < 512; x += 24) {
      g.fillStyle = r() > 0.5 ? "rgba(145,102,65,0.22)" : "rgba(28,16,10,0.22)";
      g.fillRect(x, 0, 8, 512);
    }
    // Warm carved red-gold Ede frieze strip
    g.fillStyle = "#991b1b";
    g.fillRect(0, 0, 512, 34);
    g.fillStyle = "#fbbf24";
    for (let x = 8; x < 512; x += 32) {
      g.fillRect(x, 10, 16, 14);
    }
  });

const bronzeGongHD = () =>
  ctex("dsBronzeGongHD", 512, 512, (g) => {
    const gr = g.createRadialGradient(256, 256, 16, 256, 256, 250);
    gr.addColorStop(0, "#fef08a");
    gr.addColorStop(0.24, "#eab308");
    gr.addColorStop(0.6, "#b45309");
    gr.addColorStop(0.88, "#78350f");
    gr.addColorStop(1, "#451a03");
    g.fillStyle = gr;
    g.fillRect(0, 0, 512, 512);
    for (const r of [96, 145, 198, 228]) {
      g.strokeStyle = "rgba(254,240,138,0.45)";
      g.lineWidth = 4;
      g.beginPath();
      g.arc(256, 256, r, 0, Math.PI * 2);
      g.stroke();
    }
  });

const elephantSkinHD = () =>
  ctex("dsElephantSkinHD", 512, 512, (g, r) => {
    g.fillStyle = "#4b5260";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 160; i++) {
      g.fillStyle = i % 2 === 0 ? "rgba(110,120,138,0.25)" : "rgba(30,34,42,0.25)";
      g.beginPath();
      g.ellipse(r() * 512, r() * 512, 16 + r() * 44, 10 + r() * 26, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
  });

const foliageHD = (key: string, hex: string) =>
  ctex(key, 256, 128, (g, r) => {
    const base = new THREE.Color(hex);
    const top = base.clone().offsetHSL(0.02, 0.05, 0.1);
    const bot = base.clone().offsetHSL(-0.02, 0, -0.1);
    const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, "#" + top.getHexString());
    gr.addColorStop(0.5, "#" + base.getHexString());
    gr.addColorStop(1, "#" + bot.getHexString());
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 128);
    for (let k = 0; k < 44; k++) {
      const x = r() * 256;
      const y = 10 + r() * 108;
      const rad = 5 + r() * 9;
      g.strokeStyle = y < 64 ? "rgba(255,250,220,0.22)" : "rgba(18,32,22,0.2)";
      g.lineWidth = 2.5;
      g.lineCap = "round";
      g.beginPath();
      g.arc(x, y + rad * 0.6, rad, Math.PI * 1.15, Math.PI * 1.85);
      g.stroke();
    }
  });

const discTex = () =>
  ctex("dsSunDisc", 128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });

const haloTex = () =>
  ctex("dsSunHalo", 256, 256, (g) => {
    const im = g.createImageData(256, 256);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const u = Math.hypot(x - 127.5, y - 127.5) / 128;
        const a =
          (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) *
          (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
        const i = (y * 256 + x) * 4;
        im.data[i] = im.data[i + 1] = im.data[i + 2] = 255;
        im.data[i + 3] = Math.round(Math.max(0, a) * 255);
      }
    }
    g.putImageData(im, 0, 0);
  });

function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}

type VillagerSpot = { x: number; z: number; seed: number; mirror?: boolean };
const VILLAGERS: VillagerSpot[] = [
  { x: -7.6, z: -2.2, seed: 1 },
  { x: -7.9, z: 1.4, seed: 2 },
  { x: -6.4, z: -5.4, seed: 3 },
  { x: 7.4, z: -2.8, seed: 4, mirror: true },
  { x: 7.8, z: 1.8, seed: 5, mirror: true },
  { x: 6.1, z: -5.6, seed: 6, mirror: true },
  { x: -5.8, z: 4.5, seed: 7 },
  { x: 5.9, z: 4.3, seed: 8, mirror: true },
];

export class DamSanBattleWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 340);
  private sunDisc: THREE.Sprite;
  private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<ToonLight, THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];

  // Dynamic hero props: hanging Chiêng Đồng & War Elephant
  private gongPivot: THREE.Group;
  private elephantGroup: THREE.Group;
  private elephantHead: THREE.Group;
  private elephantEarL: THREE.Mesh;
  private elephantEarR: THREE.Mesh;
  private elephantTrunk: THREE.Group;
  private elephantLegs: THREE.Mesh[] = [];
  private tassels: { m: THREE.Mesh; phase: number; baseZ: number }[] = [];

  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4();
  private v = new THREE.Vector3();
  private sph = new THREE.Sphere();

  constructor() {
    const R = this.root;

    // ---- Sky Dome & Sun Rig ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: {
        c0: { value: new THREE.Color() },
        c1: { value: new THREE.Color() },
        c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() },
        c4: { value: new THREE.Color() },
        e: { value: new THREE.Vector4() },
      },
      vertexShader:
        "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1;
    this.sky.frustumCulled = false;
    this.sky.layers.set(NOINK);
    R.add(this.sky);

    this.sunDisc = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: discTex(),
        color: new THREE.Color(6.0, 4.4, 2.4),
        fog: false,
        depthWrite: false,
      }),
    );
    this.sunHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: haloTex(),
        color: new THREE.Color(1, 1, 1),
        fog: false,
        depthWrite: false,
        depthTest: true,
        transparent: true,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.sunDisc.renderOrder = -0.5;
    this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) {
      m.frustumCulled = false;
      m.layers.set(NOINK);
      R.add(m);
    }

    this.hemi = new THREE.HemisphereLight("#dcecff", "#9a5f42", 1.0);
    this.sun = new THREE.DirectionalLight("#fff3e0", 2.8);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);

    this.cloudMaps = {
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
      candy: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.candy.cloud)),
      golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)),
      party: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.party.cloud)),
    };
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      const d = 540 + (i % 3) * 70;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({
          map: this.cloudMaps.day[i % 4],
          color: new THREE.Color(1.08, 1.06, 1.04),
          transparent: true,
          depthWrite: false,
          fog: false,
        }),
      );
      const w = 135 + (i % 3) * 32;
      m.position.set(Math.cos(a) * d, 118 + (i % 4) * 30, Math.sin(a) * d);
      m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m);
      R.add(m);
    }

    // ---- Static Tây Nguyên Village Architecture & Highland Landscape ----
    const b = new Batch();
    const mBasalt = lam("dsBasalt", () => ({ map: basaltGroundHD() }));
    const mArenaDust = lam("dsArenaDust", () => ({ color: "#a55336" }));
    const mStone = lam("dsStone", () => ({ map: stoneRingHD() }));
    const mTimber = lam("dsTimber", () => ({ map: edeTimberHD() }));
    const mDarkWood = lam("dsDarkWood", () => ({ color: "#361e12" }));
    const mThatch = lam("dsThatch", () => ({ map: thatchRoofHD() }));
    const mWall = lam("dsWall", () => ({ map: longhouseWallHD() }));
    const mRed = lam("dsRed", () => ({ color: "#b91c1c" }));
    const mGold = lam("dsGold", () => ({ color: "#eab308" }));
    const mBamboo = lam("dsBamboo", () => ({ color: "#c2a266" }));
    const mBark = lam("dsBark", () => ({ color: "#4e3422" }));
    const mRidgeNear = lam("dsRidgeNear", () => ({ color: "#2d5a42" }));
    const mRidgeFar = lam("dsRidgeFar", () => ({ color: "#3e6268" }));

    const leafMats = [
      ["dsLeafDeep", "#2d6a4f"],
      ["dsLeafMid", "#40916c"],
      ["dsLeafBright", "#52b788"],
      ["dsLeafWarm", "#7a9e43"],
    ].map(([k, hex]) => lam(k, () => ({ map: foliageHD(k, hex) })));

    // 1. Warm painted red-basalt highland earth + circular ceremonial stone-rimmed gong arena (r = 9m)
    b.add(quadUp(-500, 500, -350, 350, 120, 84, 0), mBasalt);
    const arenaDisc = new THREE.CylinderGeometry(ARENA_R - 0.15, ARENA_R - 0.15, 0.03, 48);
    arenaDisc.translate(0, 0.015, 0);
    b.add(arenaDisc, mArenaDust);

    const innerRing = new THREE.RingGeometry(4.1, 4.45, 48);
    innerRing.rotateX(-Math.PI / 2);
    innerRing.translate(0, 0.032, 0);
    b.add(innerRing, mStone);

    const rimCount = 26;
    for (let i = 0; i < rimCount; i++) {
      const a = (i / rimCount) * Math.PI * 2;
      const sx = Math.cos(a) * ARENA_R;
      const sz = Math.sin(a) * ARENA_R;
      const blk = boxGeo(V(-0.62, 0, -0.34), V(0.62, 0.24, 0.34));
      const mat4 = new THREE.Matrix4().makeTranslation(sx, 0, sz).multiply(new THREE.Matrix4().makeRotationY(-a + Math.PI / 2));
      b.add(blk, mStone, mat4);
    }

    // 2. Iconic Ede Stilt Longhouse (Nhà Dài) at z = LONGHOUSE_Z (-12)
    // Raised platform (y = 1.60), main body z: -17.0..-9.5, front veranda z: -9.5..-8.0
    b.add(boxGeo(V(-7.6, 1.42, -17.0), V(7.6, 1.62, -8.0), 1), mTimber);
    // Support stilts under deck
    for (const sx of [-6.8, -3.4, 0.0, 3.4, 6.8]) {
      for (const sz of [-16.4, -12.8, -9.6, -8.3]) {
        const stilt = new THREE.CylinderGeometry(0.17, 0.2, 1.5, 10);
        stilt.translate(0, 0.75, 0);
        b.add(stilt, mDarkWood, new THREE.Matrix4().makeTranslation(sx, 0, sz));
      }
    }
    // Front veranda side railings (leaving central gap x: -0.9..0.9 for notched ladder)
    for (const [x0, x1] of [
      [-7.4, -0.95],
      [0.95, 7.4],
    ] as const) {
      b.add(boxGeo(V(x0, 2.25, -8.12), V(x1, 2.38, -7.96)), mTimber);
      b.add(boxGeo(V(x0, 1.85, -8.12), V(x1, 1.96, -7.96)), mDarkWood);
    }
    for (const rx of [-7.35, -5.2, -3.0, -0.95, 0.95, 3.0, 5.2, 7.35]) {
      b.add(boxGeo(V(rx - 0.08, 1.6, -8.14), V(rx + 0.08, 2.46, -7.94)), mDarkWood);
    }
    // Main longhouse walls (with dark doorway recess in front center)
    b.add(boxGeo(V(-6.8, 1.62, -16.6), V(-0.85, 4.15, -9.5), 1), mWall);
    b.add(boxGeo(V(0.85, 1.62, -16.6), V(6.8, 4.15, -9.5), 1), mWall);
    b.add(boxGeo(V(-0.9, 3.45, -16.6), V(0.9, 4.15, -9.5), 1), mWall);
    b.add(boxGeo(V(-0.9, 1.62, -16.6), V(0.9, 3.5, -10.8), 1), mDarkWood); // deep shadowed interior

    // Boat-prow curved dark-thatch roof (pitched wings + upturned prow eaves)
    const ridgeY = 7.15;
    const eaveY = 3.85;
    const roofZ0 = -17.5;
    const roofZ1 = -8.4;
    const roofW = 7.9;
    // Left roof slope
    const slopeL = new THREE.BufferGeometry();
    slopeL.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        [
          -roofW, eaveY, roofZ1,
          0, ridgeY, roofZ1,
          0, ridgeY, roofZ0,
          -roofW, eaveY, roofZ1,
          0, ridgeY, roofZ0,
          -roofW, eaveY, roofZ0,
        ],
        3,
      ),
    );
    slopeL.computeVertexNormals();
    slopeL.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 2, 0, 2, 2, 0, 0, 2, 2, 0, 2], 2));
    b.add(slopeL, mThatch);

    // Right roof slope
    const slopeR = new THREE.BufferGeometry();
    slopeR.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        [
          0, ridgeY, roofZ1,
          roofW, eaveY, roofZ1,
          roofW, eaveY, roofZ0,
          0, ridgeY, roofZ1,
          roofW, eaveY, roofZ0,
          0, ridgeY, roofZ0,
        ],
        3,
      ),
    );
    slopeR.computeVertexNormals();
    slopeR.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 2, 0, 2, 2, 0, 0, 2, 2, 0, 2], 2));
    b.add(slopeR, mThatch);

    // Front & back gable infill triangles
    for (const gz of [roofZ1 + 0.02, roofZ0 - 0.02]) {
      const gab = new THREE.BufferGeometry();
      const verts =
        gz > -12
          ? [-roofW + 0.4, eaveY + 0.15, gz, roofW - 0.4, eaveY + 0.15, gz, 0, ridgeY, gz]
          : [roofW - 0.4, eaveY + 0.15, gz, -roofW + 0.4, eaveY + 0.15, gz, 0, ridgeY, gz];
      gab.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
      gab.computeVertexNormals();
      gab.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
      b.add(gab, mTimber);
    }

    // Upturned boat-prow ridge crest & carved timber eaves
    b.add(boxGeo(V(-0.2, ridgeY - 0.15, roofZ0 - 0.7), V(0.2, ridgeY + 0.25, roofZ1 + 0.7)), mDarkWood);
    for (const [pz, tilt] of [
      [roofZ1 + 0.65, -0.55],
      [roofZ0 - 0.65, 0.55],
    ] as const) {
      const hornL = boxGeo(V(-0.1, -0.1, -0.8), V(0.1, 0.1, 0.8));
      const m1 = new THREE.Matrix4()
        .makeTranslation(-0.22, ridgeY + 0.35, pz)
        .multiply(new THREE.Matrix4().makeRotationX(tilt))
        .multiply(new THREE.Matrix4().makeRotationZ(0.25));
      const m2 = new THREE.Matrix4()
        .makeTranslation(0.22, ridgeY + 0.35, pz)
        .multiply(new THREE.Matrix4().makeRotationX(tilt))
        .multiply(new THREE.Matrix4().makeRotationZ(-0.25));
      b.add(hornL, mGold, m1);
      b.add(hornL.clone(), mGold, m2);
    }

    // Carved wooden notched ladder descending from veranda (0, 1.62, -8.0) to (0, 0, -5.45)
    const ladderLen = Math.hypot(1.65, 2.55);
    const ladderAngle = Math.atan2(1.65, 2.55);
    const ladderPlank = boxGeo(V(-0.36, -0.1, -ladderLen / 2), V(0.36, 0.1, ladderLen / 2));
    const ladderMat = new THREE.Matrix4()
      .makeTranslation(0, 0.82, -6.75)
      .multiply(new THREE.Matrix4().makeRotationX(ladderAngle));
    b.add(ladderPlank, mTimber, ladderMat);
    for (let st = 0; st < 7; st++) {
      const u = (st + 0.5) / 7;
      const sy = THREE.MathUtils.lerp(0.18, 1.52, u);
      const sz = THREE.MathUtils.lerp(-5.6, -7.85, u);
      b.add(boxGeo(V(-0.34, sy - 0.04, sz - 0.08), V(0.34, sy + 0.08, sz + 0.08)), mDarkWood);
    }
    // Ladder side handrail posts
    for (const lx of [-0.46, 0.46]) {
      b.add(boxGeo(V(lx - 0.07, 0, -5.55), V(lx + 0.07, 1.08, -5.41)), mDarkWood);
      b.add(boxGeo(V(lx - 0.07, 1.55, -8.12), V(lx + 0.07, 2.65, -7.96)), mRed);
    }

    // 3. Central Timber Gong Frame (Giá Chiêng) at GONG_POS (0, 0, -2.5)
    const [gx, , gz] = GONG_POS;
    for (const dx of [-1.4, 1.4]) {
      b.add(boxGeo(V(gx + dx - 0.14, 0, gz - 0.14), V(gx + dx + 0.14, 3.65, gz + 0.14)), mTimber);
      b.add(boxGeo(V(gx + dx - 0.22, 0, gz - 0.22), V(gx + dx + 0.22, 0.35, gz + 0.22)), mStone);
      b.add(boxGeo(V(gx + dx - 0.18, 3.65, gz - 0.18), V(gx + dx + 0.18, 3.92, gz + 0.18)), mRed);
      b.add(boxGeo(V(gx + dx - 0.12, 3.92, gz - 0.12), V(gx + dx + 0.12, 4.18, gz + 0.12)), mGold);
    }
    b.add(boxGeo(V(gx - 1.75, 3.25, gz - 0.16), V(gx + 1.75, 3.55, gz + 0.16)), mTimber);
    b.add(boxGeo(V(gx - 1.55, 3.16, gz - 0.19), V(gx + 1.55, 3.26, gz + 0.19)), mRed);

    // 4. Carved Cây Nêu Ritual Poles around the square perimeter
    const cayNeuSpots: [number, number][] = [
      [-8.8, -4.4],
      [8.8, -4.4],
      [-9.5, 1.1],
      [9.5, 1.1],
      [-7.0, -7.4],
      [7.0, -7.4],
    ];
    cayNeuSpots.forEach(([px, pz], idx) => {
      const pole = new THREE.CylinderGeometry(0.08, 0.13, 6.2, 10);
      pole.translate(0, 3.1, 0);
      b.add(pole, mBamboo, new THREE.Matrix4().makeTranslation(px, 0, pz));
      b.add(boxGeo(V(px - 0.26, 0, pz - 0.26), V(px + 0.26, 0.32, pz + 0.26)), mStone);
      for (let band = 0; band < 4; band++) {
        const by = 1.1 + band * 1.15;
        b.add(boxGeo(V(px - 0.13, by, pz - 0.13), V(px + 0.13, by + 0.36, pz + 0.13)), band % 2 === 0 ? mRed : mGold);
      }
      // Woven bamboo crown arms at top (y = 5.45)
      b.add(boxGeo(V(px - 0.95, 5.4, pz - 0.06), V(px + 0.95, 5.52, pz + 0.06)), mGold);
      b.add(boxGeo(V(px - 0.06, 5.4, pz - 0.95), V(px + 0.06, 5.52, pz + 0.95)), mRed);
      b.add(new THREE.SphereGeometry(0.22, 12, 10), mGold, new THREE.Matrix4().makeTranslation(px, 6.25, pz));

      // Hanging animated red & gold ceremonial tassels
      for (const [tx, col] of [
        [-0.85, "#dc2626"],
        [0.85, "#facc15"],
      ] as const) {
        const tas = new THREE.Mesh(
          new THREE.ConeGeometry(0.13, 0.65, 8),
          twoTone(new THREE.MeshLambertMaterial({ color: col })),
        );
        tas.position.set(px + tx, 5.05, pz);
        tas.rotation.x = Math.PI;
        R.add(tas);
        this.tassels.push({ m: tas, phase: idx * 0.9 + tx, baseZ: pz });
      }
    });

    // 5. Lush Tây Nguyên Highland Trees & Distant Mountain Ridges
    const treePlacements: [number, number, number][] = [
      [-14.5, -13.0, 1.3],
      [-16.5, -4.5, 1.15],
      [-15.0, 5.5, 1.25],
      [-19.5, -19.0, 1.5],
      [14.5, -12.5, 1.35],
      [16.8, -4.2, 1.1],
      [15.2, 6.0, 1.2],
      [19.5, -18.5, 1.55],
      [-26.0, -9.0, 1.6],
      [26.0, -8.5, 1.55],
      [-11.0, -23.0, 1.4],
      [11.5, -22.5, 1.45],
    ];
    treePlacements.forEach(([tx, tz, sc], i) => {
      const trunk = new THREE.CylinderGeometry(0.25 * sc, 0.44 * sc, 2.9 * sc, 10);
      trunk.translate(0, 1.45 * sc, 0);
      b.add(trunk, mBark, new THREE.Matrix4().makeTranslation(tx, 0, tz));
      for (const [dx, dy, dz, r] of [
        [0, 3.6, 0, 1.75],
        [-1.05, 3.0, 0.45, 1.25],
        [1.05, 3.1, -0.35, 1.3],
      ] as const) {
        b.add(
          new THREE.SphereGeometry(r * sc, 14, 10),
          leafMats[(i + Math.abs(Math.round(dx * 2))) % leafMats.length],
          new THREE.Matrix4().makeTranslation(tx + dx * sc, dy * sc, tz + dz * sc),
        );
      }
    });

    // Distant layered Tây Nguyên mountain ridges
    for (const [mx, my, mz, sx, sy, sz, far] of [
      [-95, -8, -125, 92, 34, 52, false],
      [88, -10, -132, 98, 38, 56, false],
      [0, -12, -168, 138, 46, 65, true],
      [-145, -14, -185, 118, 44, 68, true],
      [142, -14, -190, 124, 48, 70, true],
    ] as const) {
      b.add(
        new THREE.SphereGeometry(1, 22, 14),
        far ? mRidgeFar : mRidgeNear,
        new THREE.Matrix4().compose(V(mx, my, mz), new THREE.Quaternion(), V(sx, sy, sz)),
      );
    }

    b.build(R, false);

    // ---- Dynamic Hanging Bronze Gong (Chiêng Đồng) ----
    this.gongPivot = new THREE.Group();
    this.gongPivot.position.set(gx, 3.25, gz);
    const mRope = twoTone(new THREE.MeshLambertMaterial({ color: "#5c4028" }));
    for (const rx of [-0.45, 0.45]) {
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), mRope);
      rope.position.set(rx, -0.45, 0);
      this.gongPivot.add(rope);
    }
    const gongDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.84, 0.84, 0.11, 36),
      twoTone(new THREE.MeshLambertMaterial({ map: bronzeGongHD() })),
    );
    gongDisc.rotation.x = Math.PI / 2;
    gongDisc.position.set(0, -1.2, 0);
    gongDisc.castShadow = true;
    const gongBoss = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 20, 14),
      twoTone(new THREE.MeshLambertMaterial({ color: "#fde047" })),
    );
    gongBoss.scale.set(1, 1, 0.65);
    gongBoss.position.set(0, -1.2, 0.06);
    this.gongPivot.add(gongDisc, gongBoss);
    R.add(this.gongPivot);

    // ---- Stylized 3D Painted War Elephant (Voi Chiến) ----
    this.elephantGroup = new THREE.Group();
    const mEleSkin = twoTone(new THREE.MeshLambertMaterial({ map: elephantSkinHD() }));
    const mEleIvory = twoTone(new THREE.MeshLambertMaterial({ color: "#fef3c7" }));
    const mEleGold = twoTone(new THREE.MeshLambertMaterial({ color: "#facc15" }));
    const mEleRed = twoTone(new THREE.MeshLambertMaterial({ color: "#b91c1c" }));
    const mEleWood = twoTone(new THREE.MeshLambertMaterial({ color: "#451a03" }));
    const mEleEye = twoTone(new THREE.MeshLambertMaterial({ color: "#fbbf24" }));

    // Rounded barrel torso & rump
    const torso = new THREE.Mesh(new THREE.SphereGeometry(1.12, 24, 18), mEleSkin);
    torso.scale.set(1.02, 0.96, 1.48);
    torso.position.set(0, 1.72, -0.05);
    torso.castShadow = true;
    torso.receiveShadow = true;
    this.elephantGroup.add(torso);

    // Tail
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.95, 8), mEleSkin);
    tail.position.set(0, 1.38, -1.68);
    tail.rotation.x = 0.28;
    this.elephantGroup.add(tail);

    // 4 Sturdy Pillar Legs
    const legOffsets: [number, number][] = [
      [-0.58, 0.88],
      [0.58, 0.88],
      [-0.58, -0.92],
      [0.58, -0.92],
    ];
    for (const [lx, lz] of legOffsets) {
      const legGeo = new THREE.CylinderGeometry(0.28, 0.31, 1.42, 14);
      legGeo.translate(0, -0.71, 0);
      const leg = new THREE.Mesh(legGeo, mEleSkin);
      leg.position.set(lx, 1.42, lz);
      leg.castShadow = true;
      leg.receiveShadow = true;
      this.elephantGroup.add(leg);
      this.elephantLegs.push(leg);
    }

    // Head group (domed skull + war paint brow + floppy ears + tusks + articulated trunk)
    this.elephantHead = new THREE.Group();
    this.elephantHead.position.set(0, 2.08, 1.45);
    this.elephantGroup.add(this.elephantHead);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.72, 20, 16), mEleSkin);
    skull.scale.set(0.96, 1.05, 0.98);
    skull.castShadow = true;
    this.elephantHead.add(skull);

    // Crimson & gold war-paint forehead crown
    const browPlate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.36, 0.22), mEleRed);
    browPlate.position.set(0, 0.32, 0.58);
    browPlate.rotation.x = -0.35;
    const browGem = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), mEleGold);
    browGem.position.set(0, 0.34, 0.68);
    this.elephantHead.add(browPlate, browGem);

    // Fierce golden eyes
    for (const ex of [-0.36, 0.36]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), mEleEye);
      eye.position.set(ex, 0.14, 0.58);
      this.elephantHead.add(eye);
    }

    // Floppy ears
    const earGeo = new THREE.SphereGeometry(0.66, 16, 12);
    earGeo.scale(0.18, 1.1, 0.85);
    this.elephantEarL = new THREE.Mesh(earGeo, mEleSkin);
    this.elephantEarL.position.set(-0.74, 0.08, -0.15);
    this.elephantEarL.rotation.y = 0.45;
    this.elephantEarR = new THREE.Mesh(earGeo, mEleSkin);
    this.elephantEarR.position.set(0.74, 0.08, -0.15);
    this.elephantEarR.rotation.y = -0.45;
    this.elephantHead.add(this.elephantEarL, this.elephantEarR);

    // Curved ivory tusks with gold war rings
    for (const tx of [-0.32, 0.32]) {
      const tuskGroup = new THREE.Group();
      tuskGroup.position.set(tx, -0.22, 0.55);
      tuskGroup.rotation.y = tx < 0 ? -0.16 : 0.16;
      const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.72, 10), mEleIvory);
      t1.rotation.x = 1.18;
      t1.position.set(0, -0.12, 0.32);
      const t2 = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.65, 10), mEleIvory);
      t2.rotation.x = 0.55;
      t2.position.set(0, 0.02, 0.84);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.09, 10), mEleGold);
      band.rotation.x = 1.18;
      band.position.set(0, -0.09, 0.25);
      tuskGroup.add(t1, t2, band);
      this.elephantHead.add(tuskGroup);
    }

    // Articulated curved trunk
    this.elephantTrunk = new THREE.Group();
    this.elephantTrunk.position.set(0, -0.12, 0.64);
    this.elephantHead.add(this.elephantTrunk);
    const trunkSegs: [number, number, number, number, number][] = [
      [0.24, 0.19, 0.55, 0.35, 0.22],
      [0.19, 0.15, 0.52, 0.12, 0.36],
      [0.15, 0.11, 0.45, -0.35, 0.42],
      [0.11, 0.07, 0.36, -1.05, 0.26],
    ];
    let ty = -0.22;
    let tz = 0.12;
    for (const [rTop, rBot, len, rx, dz] of trunkSegs) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, 12), mEleSkin);
      seg.position.set(0, ty, tz);
      seg.rotation.x = rx;
      seg.castShadow = true;
      this.elephantTrunk.add(seg);
      ty -= len * 0.65 * Math.cos(rx);
      tz += dz;
    }

    // Ceremonial red-gold blanket & carved wooden howdah saddle on back
    const saddleBlanket = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.95, 1.75), mEleRed);
    saddleBlanket.position.set(0, 2.25, -0.05);
    const howdahBase = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.2, 1.38), mEleWood);
    howdahBase.position.set(0, 2.75, -0.05);
    this.elephantGroup.add(saddleBlanket, howdahBase);
    for (const [hx, hz] of [
      [-0.68, -0.62],
      [0.68, -0.62],
      [-0.68, 0.52],
      [0.68, 0.52],
    ] as const) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.72, 8), mEleGold);
      post.position.set(hx, 3.12, hz);
      this.elephantGroup.add(post);
    }
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.38, 1.24), mEleRed);
    railL.position.set(-0.68, 3.04, -0.05);
    const railR = railL.clone();
    railR.position.x = 0.68;
    const railBack = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.42, 0.12), mEleRed);
    railBack.position.set(0, 3.06, -0.62);
    this.elephantGroup.add(railL, railR, railBack);

    this.elephantGroup.visible = false;
    R.add(this.elephantGroup);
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

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const t = f / FPS;
    const s = SHOTS[id - 1] ?? SHOTS[0];
    const L = LIGHTS[s.light];

    // ---- Camera Update ----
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

    // ---- Sun, TONE, CHAR, Sky, Fog & Clouds ----
    const K = LOOK[s.light];
    const sunDir = this.shotSun(id, L);
    this.hemi.color.set(L.sky);
    this.hemi.groundColor.set(L.ground);
    this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol);
    this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.3 + 10, 14, 85);
    if (s.light === "golden") Rr = Math.max(Rr, 28);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220);
    this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr;
    sc.right = Rr;
    sc.top = Rr;
    sc.bottom = -Rr;
    sc.near = 20;
    sc.far = 480;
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
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value as THREE.Color));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    (su.e.value as THREE.Vector4).set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color);
    this.fog.near = L.fogNear;
    this.fog.far = L.fogFar;
    scene.fog = this.fog;
    scene.background = null;

    const showSun = s.light === "golden";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.8)));
      this.sunHalo.position.copy(this.sunDisc.position);
      this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i];
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[s.light][i % 4];
    }

    // ---- Dynamic Environment Props: Cây Nêu Tassels, Chiêng Đồng & War Elephant ----
    for (const tas of this.tassels) {
      tas.m.rotation.z = Math.sin(t * 2.4 + tas.phase) * 0.12;
      tas.m.position.z = tas.baseZ + Math.cos(t * 1.8 + tas.phase) * 0.03;
    }

    // Bronze gong vibrates & swings gently after victory strike in Shot 5
    if (f >= GONG_RING_F) {
      const gt = (f - GONG_RING_F) / FPS;
      this.gongPivot.rotation.x = Math.sin(gt * 7.5) * 0.08 * Math.exp(-gt * 0.55);
      const pulse = 1 + 0.025 * Math.sin(gt * 18) * Math.exp(-gt * 0.9);
      this.gongPivot.scale.set(pulse, pulse, 1);
    } else {
      this.gongPivot.rotation.x = Math.sin(t * 1.4) * 0.01;
      this.gongPivot.scale.set(1, 1, 1);
    }

    // War Elephant stomp & idle sway
    const el = elephantState(f);
    this.elephantGroup.visible = el.visible;
    if (el.visible) {
      const stompBob = el.step > 0 ? Math.abs(Math.sin(el.step * Math.PI * 2)) * 0.11 : 0.025 * Math.sin(t * 2.1);
      this.elephantGroup.position.set(el.x, stompBob, el.z);
      this.elephantGroup.rotation.y = el.yaw;
      this.elephantHead.rotation.x = Math.sin(t * 2.6) * 0.05;
      this.elephantEarL.rotation.y = 0.45 + Math.sin(t * 3.1) * 0.14;
      this.elephantEarR.rotation.y = -0.45 - Math.sin(t * 3.1) * 0.14;
      this.elephantTrunk.rotation.x = Math.sin(t * 2.8) * 0.16 - 0.08;
      this.elephantLegs.forEach((leg, li) => {
        const sign = li === 0 || li === 3 ? 1 : -1;
        leg.rotation.x = el.step > 0 ? Math.sin(el.step * Math.PI * 2) * 0.28 * sign : 0;
      });
    }

    // ---- Cast Placements (Pooled Billboard Actors) ----
    type ActorSpec = {
      key: string;
      draw: (p: Pen) => void;
      x: number;
      y: number;
      z: number;
      scale: number;
      mirror?: boolean;
      size: [number, number, number];
    };
    const places: ActorSpec[] = [];
    const tier = (d: number): [number, number, number] =>
      d < 4.5 ? [1200, 2000, 2.0] : d < 10.5 ? [720, 1200, 1.2] : [360, 600, 0.6];

    // 1. Đăm Săn
    const ds = damSanState(f);
    if (ds.visible) {
      let dsPose: DamSanPose = "clash";
      let dsExpr: DamSanExpr = "fierce";
      let dsPhase = (t * 1.4) % 1;
      if (f < CLASH1_F) {
        dsPose = "run";
        dsExpr = "shout";
        dsPhase = (t * 3.4) % 1;
      } else if (f < 276) {
        dsPose = f >= CLASH1_F + 14 ? "victory" : "clash";
        dsExpr = f >= CLASH1_F + 14 ? "proud" : "fierce";
      } else if (f < 408) {
        dsPose = "clash";
        dsExpr = "focus";
      } else if (f < 551) {
        if (f >= WINDUP_F) {
          dsPose = "throw";
          dsExpr = "shout";
          dsPhase = clamp01((f - WINDUP_F) / 22);
        } else {
          dsPose = "clash";
          dsExpr = f >= CLASH2_F - 8 && f <= CLASH2_F + 12 ? "shout" : "fierce";
          dsPhase = (t * 2.2) % 1;
        }
      } else {
        dsPose = "victory";
        dsExpr = "proud";
        dsPhase = (t * 1.1) % 1;
      }
      const dsQ = Math.round(dsPhase * 16);
      const dsBlink = ((f + 17) % 73) < 4 && dsExpr !== "shout";
      const d = cam.position.distanceTo(V(ds.x, ds.y + 1.0, ds.z));
      places.push({
        key: `ds|${dsPose}|${dsExpr}|${dsQ}|${dsBlink ? 1 : 0}`,
        draw: (p) => drawDamSan(p, { phase: dsQ / 16, pose: dsPose, expr: dsExpr, blink: dsBlink }),
        x: ds.x,
        y: ds.y,
        z: ds.z,
        scale: 1.04,
        mirror: ds.mirror,
        size: tier(d),
      });
    }

    // 2. H'Nhị
    const hn = hNhiState(f);
    if (hn.visible) {
      const hnMode: HNhiMode =
        f < GRAB_F ? "pipe" : f >= 556 || (f >= CLASH1_F + 14 && f < 276) ? "cheer" : "scared";
      const hnPhase = hnMode === "cheer" ? (t * 2.2) % 1 : (t * 1.1) % 1;
      const hnQ = Math.round(hnPhase * 14);
      const d = cam.position.distanceTo(V(hn.x, hn.y + 0.9, hn.z));
      places.push({
        key: `hnhi|${hnMode}|${hnQ}`,
        draw: (p) => drawHNhi(p, { phase: hnQ / 14, mode: hnMode }),
        x: hn.x,
        y: hn.y,
        z: hn.z,
        scale: 0.94,
        mirror: hn.mirror,
        size: tier(d),
      });
    }

    // 3. Mtao Grứ (Shots 1 & 2)
    const mg = mtaoGruState(f);
    if (mg.visible) {
      const mgMode: MtaoGruMode =
        f >= CLASH1_F + 6 ? "defeated" : f >= GRAB_F && f < 200 ? "abduct" : "sneak";
      const mgPhase = (t * 1.6) % 1;
      const mgQ = Math.round(mgPhase * 14);
      const d = cam.position.distanceTo(V(mg.x, mg.y + 1.0, mg.z));
      places.push({
        key: `mgru|${mgMode}|${mgQ}`,
        draw: (p) => drawMtaoGru(p, { phase: mgQ / 14, mode: mgMode }),
        x: mg.x,
        y: mg.y,
        z: mg.z,
        scale: 1.02,
        mirror: mg.mirror,
        size: tier(d),
      });
    }

    // 4. Mtao Mxây (Shots 3, 4, 5)
    const mm = mtaoMxayState(f);
    if (mm.visible) {
      let mmMode: MtaoMxayMode = "clash";
      let shatter = 0;
      if (f < 408) {
        mmMode = "ride";
      } else if (f < 551) {
        mmMode = "clash";
      } else if (f < SHATTER_B) {
        mmMode = "shatter";
        shatter = clamp01((f - 551) / (SHATTER_B - 551));
      } else {
        mmMode = "defeated";
        shatter = 1;
      }
      const mmPhase = (t * 1.8) % 1;
      const mmQ = Math.round(mmPhase * 14);
      const shQ = Math.round(shatter * 12);
      const d = cam.position.distanceTo(V(mm.x, mm.y + 1.0, mm.z));
      places.push({
        key: `mmxay|${mmMode}|${mmQ}|${shQ}`,
        draw: (p) => drawMtaoMxay(p, { phase: mmQ / 14, mode: mmMode, shatter: shQ / 12 }),
        x: mm.x,
        y: mm.y,
        z: mm.z,
        scale: f < 408 ? 0.92 : 1.08,
        mirror: mm.mirror,
        size: tier(d),
      });
    }

    // 5. Ede Villagers around the Gong Arena
    const cheerFactor = f >= 560 ? (t * 1.7) % 1 : f >= 245 && f < 276 ? (t * 1.3) % 1 : 0;
    const cheerQ = Math.round(cheerFactor * 10);
    for (const v of VILLAGERS) {
      const d = cam.position.distanceTo(V(v.x, 0.9, v.z));
      if (d > 38) continue;
      places.push({
        key: `vill|${v.seed}|${cheerQ}`,
        draw: (p) => drawEdeVillager(p, v.seed, cheerQ / 10),
        x: v.x,
        y: 0,
        z: v.z,
        scale: 0.92,
        mirror: v.mirror,
        size: tier(d),
      });
    }

    // ---- 2D Battle & Mythology FX Cards ----
    type FxSpec = {
      key: string;
      cw: number;
      ch: number;
      draw: (p: Pen) => void;
      x: number;
      y: number;
      z: number;
      w: number;
      h: number;
      flat?: boolean;
      rot?: number;
      soft?: boolean;
    };
    const fxList: FxSpec[] = [];
    const blobHex = "#" + new THREE.Color(...L.blob).getHexString();
    const sunYaw = Math.atan2(-sunDir.x, -sunDir.z);

    // Grounded contact/shadow blobs under characters
    const addBlob = (x: number, y: number, z: number, w: number) => {
      if (y > 0.15) return;
      fxList.push({
        key: `blob|${s.light}`,
        cw: 128,
        ch: 128,
        draw: (p) => (s.light === "golden" ? fxShadow(p, blobHex) : fxContact(p, blobHex)),
        x,
        y: 0.035,
        z,
        w,
        h: s.light === "golden" ? w * 2.2 : w,
        flat: true,
        rot: s.light === "golden" ? sunYaw : 0,
      });
    };
    if (ds.visible) addBlob(ds.x, ds.y, ds.z, 1.25);
    if (hn.visible) addBlob(hn.x, hn.y, hn.z, 1.0);
    if (mg.visible) addBlob(mg.x, mg.y, mg.z, 1.2);
    if (mm.visible) addBlob(mm.x, mm.y, mm.z, 1.3);

    // Shot 2: Đăm Săn charge dust + shield clash at f = 235
    if (f >= 202 && f <= CLASH1_F) {
      const pu = (t * 3.8) % 1;
      fxList.push({
        key: `dsPuff|${Math.round(pu * 10)}`,
        cw: 300,
        ch: 300,
        draw: (p) => fxPuff(p, Math.round(pu * 10) / 10),
        x: ds.x - 0.55,
        y: 0.35,
        z: ds.z + 0.05,
        w: 1.15,
        h: 1.15,
        soft: true,
      });
    }
    if (f >= CLASH1_F - 1 && f <= CLASH1_F + 16) {
      const u = clamp01((f - (CLASH1_F - 1)) / 17);
      fxList.push({
        key: `clash1|${Math.round(u * 12)}`,
        cw: 500,
        ch: 500,
        draw: (p) => fxShieldClash(p, Math.round(u * 12) / 12),
        x: 0.15,
        y: 1.25,
        z: 0.55,
        w: 2.3,
        h: 2.3,
      });
    }

    // Shot 4: Shield clash at f = 435
    if (f >= CLASH2_F - 1 && f <= CLASH2_F + 18) {
      const u = clamp01((f - (CLASH2_F - 1)) / 19);
      fxList.push({
        key: `clash2|${Math.round(u * 12)}`,
        cw: 500,
        ch: 500,
        draw: (p) => fxShieldClash(p, Math.round(u * 12) / 12),
        x: 0.0,
        y: 1.38,
        z: 0.92,
        w: 2.6,
        h: 2.6,
      });
    }

    // Shot 4: Yàng's golden sky aura shining above Đăm Săn (f = 485..530)
    if (f >= YANG_AURA_A && f <= YANG_AURA_B) {
      const yt = (f - YANG_AURA_A) / FPS;
      fxList.push({
        key: `yang|${Math.round(yt * 20)}`,
        cw: 500,
        ch: 500,
        draw: (p) => fxYangAura(p, yt),
        x: -2.4,
        y: 2.95,
        z: 0.45,
        w: 2.6,
        h: 2.6,
        soft: true,
      });
    }

    // Shot 4: Flying worn wooden pestle (chày mòn) from Đăm Săn (-2.8) into Mtao Mxây's ear (+2.8)
    const pa = pestleArc(f);
    if (pa.active) {
      const pt = pa.u * 1.4;
      fxList.push({
        key: `pestle|${Math.round(pa.u * 24)}`,
        cw: 360,
        ch: 180,
        draw: (p) => fxPestle(p, pt),
        x: pa.x,
        y: pa.y,
        z: pa.z,
        w: 1.35,
        h: 0.68,
      });
    }

    // Shot 5: Armor shatter + golden impact burst (f = 551..598)
    if (f >= FLASH_AT && f <= SHATTER_B) {
      const su2 = clamp01((f - FLASH_AT) / (SHATTER_B - FLASH_AT));
      fxList.push({
        key: `shatter|${Math.round(su2 * 18)}`,
        cw: 600,
        ch: 600,
        draw: (p) => fxArmorShatter(p, Math.round(su2 * 18) / 18),
        x: mm.x - 0.15,
        y: 1.35,
        z: mm.z + 0.15,
        w: 3.1,
        h: 3.1,
      });
      if (f <= FLASH_AT + 18) {
        const bu = clamp01((f - FLASH_AT) / 18);
        fxList.push({
          key: `shatterBurst|${Math.round(bu * 12)}`,
          cw: 500,
          ch: 500,
          draw: (p) => fxBurst(p, bu, "#fde047", 14, 55, 235),
          x: mm.x,
          y: 1.45,
          z: mm.z + 0.2,
          w: 2.6,
          h: 2.6,
        });
      }
    }

    // Shot 5: Central bronze gong ringing waves (f = 566..689)
    if (f >= GONG_RING_F) {
      const gt = ((f - GONG_RING_F) / 36) % 1;
      fxList.push({
        key: `gongRing|${Math.round(gt * 18)}`,
        cw: 500,
        ch: 500,
        draw: (p) => fxGongRing(p, Math.round(gt * 18) / 18),
        x: GONG_POS[0],
        y: 2.05,
        z: GONG_POS[2] + 0.18,
        w: 3.1,
        h: 3.1,
        soft: true,
      });
    }

    // ---- Frustum Cull & Pool Flush ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    for (const p of places) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * p.scale, p.z), 3.6))) continue;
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
    for (const p of fxList) {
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
