# `remotion-composer/` — Scoped Context

Remotion React composition workspace (`1080x1920`, `30fps` TikTok 9:16 default; `1920x1080` 16:9 for YouTube).

## Shared Primitives (Single Source of Truth)
- `src/core/` — `EpisodeShell.tsx`, `SceneShell.tsx` (supports `mediaBackdrop` with `scrimStyle: "dark" | "bright-cinema" | "clean"`, `scale`, `transformOrigin`, `loopDurationInFrames`), `BrandBumper.tsx` (`BRAND_BUMPER_FRAMES = 90` default; `ky-chu-diem-tin` overrides to `45`, **outro-only**), `timingCues.ts`.
- `src/channels/` — Channel themes & helpers (`ky-chu-diem-tin`, `ky-chu-phap-luat`, `vn-myth` incl. `threeToon.tsx`, `toon-3d-lab`, `registry.ts`).
- `src/three-toon/` — Shared 3D-toon VFX engine (`ThreeToonStage`, `InkPass` before `LensBlur`, `NOINK` layer `3`, unlit `MeshBasicMaterial` signs, R3F v8 `InkPass.prototype.dispose` cleanup; render macOS with `--gl=angle`).
- `src/components/news/` — Re-exports bound to `ky-chu-diem-tin` (`HeroTitle`, `SourceBadge`, `SimulationBadge`, `ArchiveLabelBadge`, `CtaBand`, `COLORS`, `FONTS`, `MOTION`, `ensureFonts`; `AiBadge` is legacy-only — do NOT use in `ky-chu-diem-tin`).
- `src/components/editorial/` & `src/components/charts/` — `EditorialMap`, `ArchivalSpotlight`, `FlowTimeline`, `ComparisonSplit`, `EditorialBarChart`, `EditorialLineChart`.

## Authoring Rules & Common Pitfalls
- **Static captions import:** `import captionsData from "../../public/<slug>/captions.json";` in `Episode.tsx` (never `delayRender() + fetch()` into module-level `let`).
- **Speech-lock (`cueFrame` collision guardrail):** Use 2-word phrases or distinctive numeric tokens in `cueFrame(sectionId, phrase, fallback)` instead of single Latin words containing common 2-char Vietnamese syllables (`co`, `an`, `in`, `la`, `ra`, `tu`) — e.g. `"Bitcoin"` false-matches `"Cơ"` (`"co"`). Always inspect `qc/cue_sync.json` `matched_word` and `word_start_frame` even when `cue_sync_gate.py` returns `PASS`.
- **SVG 24px text budget & landmark framing:** Inside `850px` SVGs, keep `24px` text `<= 26` chars in `410px` half-cards, `<= 16` chars in `~270px` left bar-label columns, and total bar+value+sublabel width `<= 840px`. For 4:3 `ArchivalSpotlight` photos whose key sign/header sits near the top edge, use `objectPosition="center top"`.
- **Color pitfall:** `COLORS.slate` is `#F5F5F2` (light background!); for muted dark text on `#F5F5F2`, always use `COLORS.textMuted` (`#52565E`) or `COLORS.ink` (`#0B0C0E`).
- **Safe Zones:** `ky-chu-diem-tin` uses **v3.3** (`y: 282..1450`, `sub: 1490..1605`, `<=25–35` displayed words/scene, no `MINH HỌA AI` badge); `ky-chu-phap-luat` keeps **v3.2** (`y: 350..1420`, `sub: 1480..1600`). Always keep `x: 90..940` (`maxW: 850`), min font `24px`, **no** `1px`-bordered Card-itis or `·` middots, and guard `interpolate(frame, [a, Math.max(a + 1, b)], ...)`.
- **Verification:** Check isolated episode `npx tsc --noEmit 2>&1 | grep "src/<slug>/"` (pre-existing legacy Oct/Nov files fail global `tsc`), inspect Gate B frames via `npx remotion still` + `read_file`, and render only via `tools/qc/ship_episode.py` / `tools/qc/render_episode.py`.
