# Reusable Engineering & Production Patterns

## 1. BaseTool + Registry Discovery (`tools/`)
- Every tool subclasses `BaseTool` (`tools/base_tool.py`), uses PascalCase without a `Tool` suffix (e.g., `MusicGen`, `VideoCompose`), and implements `.execute(params_dict) -> ToolResult`.
- Query `tools/tool_registry.py` (`registry.provider_menu_summary()`) rather than hardcoding available tools; use `tts_selector`, `image_selector`, `video_selector` for multi-provider routing.

## 2. Disk-as-State Project Workspace
- Write all episode outputs explicitly under `projects/<channel>/<slug>/` (or `projects/<slug>/`): `research/`, `artifacts/`, `assets/{images,audio,music}/`, `qc/`, `renders/`, and `decision_log.json`.
- For `> 5` scenes, split Remotion scenes into `remotion-composer/src/<slug>/scenes/S01.tsx..SNN.tsx` and keep `Episode.tsx` as assembly + audio + captions.

## 3. Audio Lock & Speech-Locked Animation (`cues.json`)
- Run `tools/audio/build_episode_audio.py --project <proj> --channel <ch> --bgm <track> --write-entry`.
- Split Vietnamese TTS segments `<= 150` chars along punctuation so VieNeu Turbo does not truncate tails at its 300-frame ceiling; verify `artifacts/tts_completeness.json` (`tail_matched: true`).
- Lock visual transitions/reveals to spoken words via `cueFrame(sectionId, phrase, fallback)` from `timing.ts` (avoid magic `> 30f` enter delays).
- Prefer 2-word phrases or numeric tokens in `cueFrame()` (single Latin words can false-match 2-char Vietnamese words like `"Cơ"` → `"co"` in `"Bitcoin"`) and spot-check `qc/cue_sync.json` `matched_word`.

## 4. Static Captions Import in Remotion
- Always import captions statically in `Episode.tsx`:
  `import captionsData from "../../public/<slug>/captions.json";`
- Never use `delayRender() + fetch()` into module-level `let` variables (causes missing subtitles during render).

## 5. Three Mandatory Probe Gates (A / B / C)
- **Gate A (TTS Probe):** Test risky acronyms/brands/numbers with VieNeu + `faster-whisper` before batching; keep display (`fact_whitelist.json`) vs `narration_form` (`tts_lexicon.json`) consistent.
- **Gate B (Still Vision Probe):** Render representative frames via `npx remotion still <entry> <CompId> <out.png> --frame=<n>` and inspect directly with `read_file` before full render.
- **Gate C (Final Verify):** Run `tools/qc/gate_c_verify.py` and visually inspect all PNGs in `qc/gate_c_frames/` via `read_file` before delivery/publishing.

## 6. 4-Tier Gemini Web Research, Task-Mode Skill Sync & Primary Fetch Gate
- Priority order: `tools/analysis/gemini_web_search.py` (Tier 1) → `agy-browser` MCP (Tier 2) → `agent-desktop` unblock (Tier 3) → headless `searxng_web_search` / `search_web` + `web_url_read` (Tier 4).
- **Prioritize `--task` (Task mode):** Always pass `--task` for tool-backed web research and Skill management. To create/update saved Gemini Web Skills without manual UI edits, run `gemini_web_search.py --mode raw --task --no-copy-code --profile <prof> --prompt-file <prompt.txt>` sequentially across `Default`, `Profile 2`, and `Profile 5`.
- Never treat Gemini Web text as `PRIMARY_FETCHED`; always fetch and verify exact numbers/dates directly on publisher URLs before locking `artifacts/fact_whitelist.json`.

## 7. `S01` Motion Backdrops & TikTok Studio Analytics Scraping
- **Google Flow / Gemini Video `S01` backdrops:** Pass `mediaBackdrop={{ src, scale: 1.16..1.24, transformOrigin: "42% 36%", brightness: 1.04, contrast: 1.08, loopDurationInFrames: 120..180, scrimStyle: "bright-cinema" }}` to `SceneShell` (mutes native audio, loops smoothly, crops bottom-right spark watermark, and keeps frame-1 motion bright without dark KPI box overlays).
- **TikTok Studio virtualized scraping (`@kychudiemtin`):** On `tiktokstudio/content`, scroll `div.css-snthx` incrementally (not `window`) and collect rows into a `Map` keyed by `video_id`. Fetch per-video retention (`avg_watch_time_s`, `watched_full_pct`, `shares`, `saves`, `new_followers`, drop-off second, traffic sources) directly at `https://www.tiktok.com/tiktokstudio/analytics/<video_id>/overview?qa_enter_from=analytics` using synchronous `browser_evaluate` (never multi-second async loops).

## 8. Remotion 3D-Toon (`src/three-toon/`) & Single-TTS Character Acting
- **R3F v8 & Postprocessing safety (`ThreeToonStage.tsx`):** Build a filtered `ReactElement[]` array inside `<EffectComposer>` (no `null` children for `@react-three/postprocessing@2`), and clean up `InkPass` on unmount via `InkPass.prototype.dispose.call(fx.ink)` because `<primitive dispose={null}>` overwrites `fx.ink.dispose = null` in R3F v8.
- **Layering & Shading:** Run `InkPass` before `LensBlur` so world ink outlines defocus with background geometry; place all 2D characters (`Actor`), FX cards (`Fx`), sky dome, and clouds on `NOINK` (`layer 3`) + call `noInkFallback(world.root)` per frame; render painted text banners with unlit `THREE.MeshBasicMaterial` (never `twoTone`).
- **Channel wrapper & Single-TTS acting:** For `vn-myth` (`1920x1080`), wrap scenes in `VnMythThreeToonScene` + `VnMythSubtitleBar` (`remotion-composer/src/channels/vn-myth/threeToon.tsx`); drive speaker `talking` lip-flap, `dofAt` focus target, and optional speaker pill/color from `captions.json` + `words.json` under a single VieNeu TTS narrator; render macOS scenes with `--gl=angle` and mux audio (`-c:v copy -c:a aac`).
