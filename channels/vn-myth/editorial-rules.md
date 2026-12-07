# VN-Myth — Channel Editorial & Visual Contract

- **Platform:** YouTube (`1920x1080`, 16:9, 30 fps, full episodes `>5 minutes`)
- **Playbook / Theme:** `vn-myth-3d-toon` / `vn-myth` (Playful 3D-Toon Folklore + Dark-Basalt Evidence)

## Visual & Storytelling Rules

1. **Palette:** Bazan Đêm (`#1A1512`), Sáp Đen (`#100C0A`), Giấy Dó Ngà (`#F2EAD8`), Đồng Chiêng (`#D49B38`), Gỗ Trầm (`#6B4226`).
   - **Layer A (Sử thi / Folklore):** Thổ cẩm đỏ đô (`#9E3B24`)
   - **Layer B (Ngôn ngữ & Thiết chế):** Xanh đại ngàn (`#38665E`)
   - **Layer C (Khảo cổ & Dữ liệu):** Đồng chiêng (`#D49B38`)
2. **Typography:** `Playfair Display` / `Noto Serif` (display headings), `Be Vietnam Pro` / `Noto Sans` (body & captions), `JetBrains Mono` (archival metadata/coordinates).
3. **16:9 Safe Zone:** Margin `96px` horizontal, `54px` vertical; content band `y: 140..910` (`maxW: 1728`), burned-in subtitles in `y: 940..1030` (`maxW: 1600`).
4. **Hybrid Story + Evidence Architecture & 3D-Toon Engine:**
   - **Myth Story Acts (Primary — Layer A):** Use a playful, accessible folklore tone with bean/chibi plum-inked 2D Vietnamese characters and snappy acting inside painted 3D Three.js sets (`remotion-composer/src/channels/vn-myth/threeToon.tsx`: `VnMythThreeToonScene`, `VnMythSubtitleBar`, `sliceEpisodeCaptions`, built on `src/three-toon/`, following `skills/creative/remotion-3d-toon.md` + `.agents/skills/remotion-3d-toon/SKILL.md`; reference scene: `remotion-composer/src/dam-san/sc005-toon/`). Render on macOS with `--gl=angle`. When characters speak under single-TTS narration, drive lip-flap, DOF focus, and optional speaker pill from `captions.json`.
   - **Archival Evidence Cards (Layers B & C):** Alternate 3D-toon story acts with dark-basalt (`#1A1512`) historical, archaeological, linguistic, or scientific evidence cards (`#38665E` for language/institution, `#D49B38` for archaeology/data) so viewers immediately distinguish folklore storytelling from real-world evidence.
   - **Legacy Blender Diorama & Tracked Callouts:** `remotion-composer/src/channels/vn-myth/diorama.tsx` (`CrossfadeLoopVideo`, `SceneTrackedCallouts`) remains supported for older Blender loop episodes instead of duplicating per-episode `common.tsx`.
5. **Audio & Lexicon:** Documentary pacing (`speed: 1.0`, target `-14.0 LUFS`). Maintain canonical Vietnamese folklore & historical chronicle respellings in `tts_lexicon.json`.
6. **Audience & Debate Framing (Vietnamese Perspective):** Kênh hướng tới khán giả Việt Nam; mọi câu hỏi mở hoặc góc phản biện văn hóa – lịch sử – dân gian đều xoay quanh góc nhìn, ký ức, bản sắc và giá trị đối với người Việt, không đặt câu hỏi chọn phe theo lợi ích của quốc gia hoặc khán giả khác.
7. **Research Workflow (Gemini Web First):** Always run historical, archaeological, folklore, and scientific research through Gemini Web (`tools/analysis/gemini_web_search.py` per the `gemini-web-search` skill) rather than ad-hoc manual searches, then verify key dates, numbers, and quotes against primary source URLs before finalizing `script.json`.
