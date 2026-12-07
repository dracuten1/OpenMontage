// Reusable Remotion + Three.js 3D-toon stage wrapper with R3F v8 / @react-three/postprocessing@2 compatibility.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import type { ToonLight } from "./lights";

export type ThreeToonDof = {
  cInf: number;
  focus?: (f: number) => [number, number, number];
};

export type ThreeToonController = {
  root: THREE.Object3D;
  update: (id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => THREE.Vector3;
};

export type ThreeToonStageProps = {
  layers: { id: number; alpha: number }[];
  createWorld: () => ThreeToonController;
  lightFor: (id: number) => ToonLight;
  dofAt: (f: number) => ThreeToonDof;
  width?: number;
  height?: number;
  flashOpacity?: number;
  background?: string;
  children?: React.ReactNode;
};

const makeBloom = (baseHeight = 1920) => {
  const b = new BloomEffect({
    blendFunction: BlendFunction.ADD,
    intensity: 0.5,
    luminanceThreshold: 1.0,
    luminanceSmoothing: 0.2,
    mipmapBlur: true,
    levels: 6,
    radius: 0.6,
  });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((baseHeight * w) / Math.max(h, 1)), baseHeight);
  return b;
};

const fwd = new THREE.Vector3();
const fpt = new THREE.Vector3();

const Inner: React.FC<{
  id: number;
  baseHeight: number;
  createWorld: () => ThreeToonController;
  lightFor: (id: number) => ToonLight;
  dofAt: (f: number) => ThreeToonDof;
}> = ({ id, baseHeight, createWorld, lightFor, dofAt }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => createWorld(), [createWorld]);
  const target = useMemo(() => new THREE.Vector3(), []);
  const fx = useMemo(
    () => ({
      ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
      lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
      bloom: makeBloom(baseHeight),
      tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
      grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
    }),
    [baseHeight, camera, scene],
  );
  // R3F v8 overwrites `dispose` on <primitive object={...} dispose={null} />; invoke prototype method directly.
  useEffect(() => () => InkPass.prototype.dispose.call(fx.ink), [fx]);

  const post = useMemo(
    () => (
      <EffectComposer multisampling={4}>
        <primitive key="ink" object={fx.ink} dispose={null} />
        <primitive key="pre" object={fx.lens.pre} dispose={null} />
        <primitive key="lens" object={fx.lens.main} dispose={null} />
        <primitive key="bloom" object={fx.bloom} dispose={null} />
        <primitive key="tone" object={fx.tone} dispose={null} />
        <primitive key="grade" object={fx.grade} dispose={null} />
      </EffectComposer>
    ),
    [fx],
  );

  const cam = camera as THREE.PerspectiveCamera;
  target.copy(world.update(id, f, cam, scene));
  noInkFallback(world.root);

  const d = dofAt(f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus(f));
  else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  gradeFor(fx.grade, lightFor(id));

  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

const ShotView: React.FC<{
  id: number;
  alpha: number;
  width: number;
  height: number;
  createWorld: () => ThreeToonController;
  lightFor: (id: number) => ToonLight;
  dofAt: (f: number) => ThreeToonDof;
}> = ({ id, alpha, width, height, createWorld, lightFor, dofAt }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.2, far: 1500 }}
    >
      <Inner id={id} baseHeight={height} createWorld={createWorld} lightFor={lightFor} dofAt={dofAt} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const ThreeToonStage: React.FC<ThreeToonStageProps> = ({
  layers,
  createWorld,
  lightFor,
  dofAt,
  width = 1080,
  height = 1920,
  flashOpacity = 0,
  background = "#cfe3f2",
  children,
}) => (
  <AbsoluteFill style={{ background }}>
    {layers.map((l, i) => (
      <ShotView
        key={i ? "over" : "base"}
        id={l.id}
        alpha={l.alpha}
        width={width}
        height={height}
        createWorld={createWorld}
        lightFor={lightFor}
        dofAt={dofAt}
      />
    ))}
    {children}
    {flashOpacity > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flashOpacity }} />}
  </AbsoluteFill>
);
