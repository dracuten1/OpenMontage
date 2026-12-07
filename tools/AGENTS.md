# `tools/` — Scoped Context

Deterministic Python tools and capability wrappers. All orchestration decisions stay in agent instructions, never in `tools/`.

## Tool Contract & Discovery
- Base class: `tools/base_tool.py` (`BaseTool`). Class names use PascalCase **without** a `Tool` suffix (`MusicGen`, `VideoCompose`, `AudioMixer`).
- Invoke via `.execute(params_dict) -> ToolResult` (`.success`, `.data`, `.error`, `.artifacts`).
- Discover runtime availability via `tools/tool_registry.py` (`registry.provider_menu_summary()` / `registry.capability_catalog()`). Never maintain hardcoded tool lists.

## Package Map
- `tools/qc/` — Fail-closed QC gates, audio mixdown, guarded render, Gate C (`tools/qc/AGENTS.md`).
- `tools/audio/` — `build_episode_audio.py` (VieNeu TTS chunking + Whisper word/cue alignment + `timing.ts`), `audio_mixer.py`, `music_gen.py`, `refresh_manifest.py`.
- `tools/media/` — `harvest_photos.py` (Wikimedia Commons CC/PD fetcher + `provenance.json`).
- `tools/analysis/` — `gemini_web_search.py` (4-tier Gemini Web search), `transcriber.py`, `video_analyzer.py`.
- `tools/analytics/` — `tiktok_strategy_analyzer.py` (weekly strategy optimization & rule revert).
- `tools/video/` — `video_compose.py`, `video_stitch.py`, `video_trimmer.py` (`remotion` & `ffmpeg` runtimes).
- `tools/graphics/`, `tools/avatar/`, `tools/character/`, `tools/enhancement/`, `tools/subtitle/`, `tools/publishers/`, `tools/channels/` — Domain providers & channel scaffolder; `tools/cost_tracker.py` for budget governance.
