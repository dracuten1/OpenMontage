# `channels/vn-myth/` — Scoped Context (`vn-myth` v2.0)

YouTube 16:9 (`1920x1080`, `30fps`) Vietnamese mythology & history channel using `vn-myth-3d-toon` (`styles/vn-myth-3d-toon.yaml`, `lane: myth-3d-toon`).

## Format & Episode Spec (`>5 minutes`)
- **Hybrid Story + Evidence Structure:** Alternate playful **3D-toon folklore story acts** (Layer A: bean/chibi plum-inked 2D Vietnamese characters + snappy acting inside painted 3D Three.js sets) with **dark-basalt (`#1A1512`) archival evidence cards** (Layer B `#38665E` language/institution, Layer C `#D49B38` archaeology/data).
- **Palette & Fonts:** Bazan Đêm `#1A1512`, Sáp Đen `#100C0A`, Giấy Dó Ngà `#F2EAD8`, Đồng Chiêng `#D49B38`, Gỗ Trầm `#6B4226`; `Playfair Display` + `Be Vietnam Pro` + `JetBrains Mono`.
- **16:9 Safe Zone:** Margin `96px` horizontal, `54px` vertical; stage `y: 140..910` (`maxW: 1728`), lower-third subtitles `y: 940..1030` (`maxW: 1600`).

## Engine, Skills & Research Protocol
- **Required Skills:** Read `skills/creative/remotion-3d-toon.md` (Layer 2) + `.agents/skills/remotion-3d-toon/SKILL.md` (Layer 3) + `gemini-web-search`.
- **3D-Toon Stage:** Import `VnMythThreeToonScene`, `VnMythSubtitleBar`, `sliceEpisodeCaptions` from `remotion-composer/src/channels/vn-myth` (built on `src/three-toon/`; ref scene: `remotion-composer/src/dam-san/sc005-toon/`). Legacy `diorama.tsx` remains untouched for older Blender loop episodes.
- **Research (Gemini Web First):** Always run historical, archaeological, and folklore research via `tools/analysis/gemini_web_search.py` and verify exact dates/sites/quotes on primary URLs before writing `script.json`.
- **Audio & Render:** `vieneu_tts` (`speed: 1.0`, `language: vi`, target `-14.0 LUFS`, `qc_gates: [bgm_gate]`), canonical respellings in `tts_lexicon.json`. Drive character lip-flap and optional speaker pill from `captions.json`. Render macOS scenes with `--gl=angle`.
- **Vietnamese Perspective:** Frame open questions and cultural commentary around Vietnamese heritage, identity, and collective memory.
