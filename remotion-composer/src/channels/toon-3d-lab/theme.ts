import { createChannelTheme } from "../../core/theme";

export const toon3dLabTheme = createChannelTheme("clean-minimal", {
  id: "toon-3d-lab",
  name: "Toon 3D Lab",
  platform: "tiktok",
  canvas: { width: 1080, height: 1920, fps: 30 },
});

export const FPS = toon3dLabTheme.canvas.fps;
export const WIDTH = toon3dLabTheme.canvas.width;
export const HEIGHT = toon3dLabTheme.canvas.height;
export const COLORS = toon3dLabTheme.colors;
export const FONTS = toon3dLabTheme.fonts;
export const SAFE = toon3dLabTheme.safe;
export const MOTION = toon3dLabTheme.motion;
export const ensureFonts = toon3dLabTheme.ensureFonts;
export const waitForFonts = toon3dLabTheme.waitForFonts;
