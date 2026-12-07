import React from "react";
import { Composition, registerRoot } from "remotion";
import { Sc005Toon, TOTAL_FRAMES } from "./Sc005Toon";

const DamSanSc005ToonRoot: React.FC = () => (
  <Composition
    id="DamSanSc005Toon"
    component={Sc005Toon}
    durationInFrames={TOTAL_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);

registerRoot(DamSanSc005ToonRoot);
