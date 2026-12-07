# Remotion 3D-Toon Storytelling (`three-toon`)

Use this Layer 2 skill when an episode renders stylized **2D plum-inked Canvas2D characters inside painted 3D Three.js worlds** through OpenMontage's Remotion composer (`remotion-composer/src/three-toon/`).

> **Strict Activation Scope:** Load ONLY for `vn-myth` (16:9 hybrid folklore + evidence), `toon-3d-lab` (9:16 cartoon shorts), or channels explicitly configured with `style_playbook: vn-myth-3d-toon` / `cartoon-3d-toon`. Do **NOT** load or mix into standard 2D news/explainer channels (`ky-chu-diem-tin`, `ky-chu-phap-luat`, etc.).

## Layer 3 Dependency
Read [`.agents/skills/remotion-3d-toon/SKILL.md`](../../.agents/skills/remotion-3d-toon/SKILL.md) before authoring scenes for exact Three.js / Postprocessing / R3F v8 contracts (`ThreeToonStage`, `InkPass`, `LensBlur`, `twoTone`, `NOINK`, `GradeEffect`, `unlit` painted signs).

## Reusable Code & Channel Profiles
- **Shared 3D-Toon Engine (`remotion-composer/src/three-toon/`):**
  - `ThreeToonStage.tsx` (configurable `width`/`height`, R3F v8 cleanup, filtered `<EffectComposer>` nodes)
  - `ink.ts` (`InkPass` + `NOINK` layer `3` + `noInkFallback`)
  - `lensblur.ts` (`LensBlur` thin-lens DOF running after `InkPass`)
  - `shade.ts` / `cardshade.ts` / `paint.ts` (`twoTone` toon shading + Canvas2D seam textures)
  - `lights.ts` / `grade.ts` (`day`, `candy`, `golden`, `party` camera-relative presets + `untone()`)
  - `toon.ts`, `build.ts`, `cast.ts` (2D billboard `Actor` & `Fx` helpers)
- **`vn-myth` (YouTube 16:9, `1920x1080`, `>5 min` Hybrid Folklore + Evidence):**
  - Playbook: `styles/vn-myth-3d-toon.yaml` | Contract: `channels/vn-myth/editorial-rules.md`
  - Channel stage helper: `remotion-composer/src/channels/vn-myth/threeToon.tsx` (`VnMythThreeToonScene`, `VnMythSubtitleBar`, `sliceEpisodeCaptions`)
  - Reference 16:9 scene: `remotion-composer/src/dam-san/sc005-toon/`
  - Tone & format: playful bean/chibi plum-inked Vietnamese folklore characters with snappy acting in painted 3D sets, alternated with dark-basalt (`#1A1512`) historical/archaeological/linguistic evidence cards (`#38665E`, `#D49B38`).
- **`toon-3d-lab` (TikTok/Shorts 9:16, `1080x1920` Cartoon Fables):**
  - Playbook: `styles/cartoon-3d-toon.yaml` | Pipeline: `pipeline_defs/cartoon-3d-short.yaml`
  - Reference episode: `remotion-composer/src/rua-va-tho-20261207/`

## Artifact & Pipeline Mapping
| Stage | OpenMontage Contract |
|-------|----------------------|
| `research` | For `vn-myth`, run folklore + historical/archaeological research via **Gemini Web** (`tools/analysis/gemini_web_search.py` per `gemini-web-search`), then verify key dates, sites, and quotes on primary URLs before writing `fact_whitelist.json`. |
| `script` | Author `script.json` with section `id`, `text`, optional `speaker` (`narrator` or character ID for dialogue highlight/lip-flap), and `light` preset (`day` / `candy` / `golden` / `party`). |
| `audio` | Run `tools/audio/build_episode_audio.py` with a single `vieneu_tts` narrator voice (`vn-myth`: `speed: 1.0`; `toon-3d-lab`: `speed: 1.15`) + Whisper word alignment to emit `captions.json`, `words.json`, and locked `timing.ts`. |
| `scene_plan` | Plan continuous 3D-toon camera beats, DOF focus targets, character acting, SFX cues, and (for `vn-myth`) dark-basalt evidence card inserts. |
| `compose` | Author per-episode Remotion atelier entry `remotion-composer/src/<slug>/index.tsx` (`VnMythThreeToonScene` or `ThreeToonStage`). Render on macOS with `--gl=angle`. |
| `mix_and_ship` | Mix BGM + SFX + narration to `-14.0 LUFS` (`mix_profile.json`) and mux cleanly via FFmpeg (`-c:v copy -c:a aac`). |

## Review & QA Checklist
1. `InkPass` executes **before** `LensBlur`; all 2D character billboards, FX sprites, sky dome, and clouds sit on `NOINK` (`layer 3`) with `noInkFallback(world.root)` called every frame.
2. Painted signs/banners use unlit `THREE.MeshBasicMaterial` (never `twoTone`) so directional light never greys out text.
3. No static holds `>= 4` frames inside 3D-toon acts; camera maintains continuous push/glide and duels/impacts use short decaying kicks.
4. Under single-TTS dialogue, active word timestamps in `captions.json` drive speaker lip-flap, `dofAt` focus target, and caption highlight/pill.
5. Visually inspect representative stills (`render_stills.mjs` via `read_file`) before full render, verify zero black/frozen frames, and confirm `-14.0 LUFS` mix loudness.
