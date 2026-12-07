import React from "react";
import { Composition, registerRoot } from "remotion";
import { RuaVaTho3D, TOTAL_FRAMES } from "./Episode";

const RuaVaTho3DRoot: React.FC = () => (
  <Composition
    id="RuaVaTho3D"
    component={RuaVaTho3D}
    durationInFrames={TOTAL_FRAMES}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(RuaVaTho3DRoot);
