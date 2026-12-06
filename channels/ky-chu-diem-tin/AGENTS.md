# `ky-chu-diem-tin/` — Scoped Production Runbook (Single Deep-Dive v3.0)

Canonical defaults: `channel=ky-chu-diem-tin`, `render_runtime="remotion"`, `composition_mode="atelier"`, `tts_provider="vieneu_tts"` (`1.15x`), `format_type="single_deep_dive"`, `cta_type="visceral_3s"`, `1080x1920` 30fps, Safe Zone v3.3 (`y:282..1450`, `x:90..940`, `maxW:850`, compact masthead `0..264`, lower-third `1468..1920`; subtitles `y:1490..1605`). Palette: `#0B0C0E` compact header/footer, `#F5F5F2` stage, `#E11D2E`/`#FFD100`/`#FF5500`, `Barlow Condensed` + `Plus Jakarta Sans`, `>=24px`, no `1px` card-itis, no stacked text walls (`<=25–35` displayed words/scene), **NO `MINH HỌA AI` / `<AiBadge />` overlays**, `<BrandBumper />` outro-only (`45 frames` / `1.5s`), static `captions.json` import.

## 1. Dedup & 4-Tier Research (Tier 1 First)
1. **Gather compact context (1 command):**
   `.venv/bin/python tools/channels/kcdt_brief_context.py --write-prompt <scratch>/kcdt_research_prompt.txt`
   Emits `today` (`Asia/Ho_Chi_Minh`), 7-day + same-day `exclude_topics` + existing project slugs, `active_rules` (`CHG-20261206-01..04`), `pending` backlog, and today's `seed_candidates` (if `mtime == today`).
2. **Run `@kcdt-deep-researcher` (Tier 1 Task Mode):**
   `.venv/bin/python tools/analysis/gemini_web_search.py --mode raw --task --skill kcdt-deep-researcher --prompt-file <scratch>/kcdt_research_prompt.txt --timeout 240 --output <scratch>/gemini_research.md`
3. **Primary Source Gate (Mandatory):** Read `>=2` Tier-1 `source_urls` via `searxng-web_url_read` (or `curl -sL`) before writing `artifacts/fact_whitelist.json`. Pick **1** topic translated into **direct Vietnamese personal wallet/risk/deadline/unfairness stakes** (no 3–5 item digests; no dry macro or government-memo tone).

## 2. Script, Audio Lock & Motion/Visual Assets (v3.0 Retention Contract)
- **Script & timing (`65–95s` sweet spot):** `11–15` short scenes (**`4–8s`/scene**), visual beat every **`2–3.5s`** via `cueFrame`, `<=2` numbers per `10s`, sentences `<=140` chars. If a topic requires >95s, split into Part 1 + Part 2.
  - **`S01` (`0–3.5s`):** Spoken hook **<= 15 words**, **0–1 rounded number** hitting personal stakes immediately. Cover `t=0` shows ONLY 1 punchy `2–5` word headline (1 highlighted keyword) + max `1` anchor stat — **NO pitch-black 3-box KPI dashboards, NO `MINH HỌA AI` badge**.
  - **Mid-video Re-hook (`20–25s`):** Dedicated 3–5s pivot scene with contrast palette + `impact-cine.mp3` / `sub-drop`.
  - **`SN` (`4–5s` CTA + `1.5s` Bumper):** Visceral 3-second comment/share trigger (personal experience, `"1 hay 2"` money choice, or `"Gửi ngay cho người thân..."` DM-share warning — NEVER formal policy-exam questions), followed by `45`-frame `<BrandBumper />`.
- **Natural Vietnamese TTS (`provider_text`):** Avoid awkward phoneticized English (`"Việt-nam E-lai"`, `"I-gờ-rúp"`, `"p-pồ"`, `"Ô-rát"`); prefer natural Vietnamese phrasing and insert a `0.35s` pause before the main twist.
- **Artifacts:** Write `project.json`, `research/research_brief.md`, `artifacts/research_brief.json`, `artifacts/fact_whitelist.json`, `tts_lexicon.json`, `script.json`, `artifacts/script.json`, `scene_manifest.json`, `artifacts/scene_manifest.json`, `decision_log.json` (`"unattended": true` if unattended).
- **Audio & SFX:** Copy 5 SFX (`impact-cine.mp3`, `pop.mp3`, `swoosh-quick.mp3`, `transition-snap.mp3`, `transition-soft.mp3`) from `music_library/sfx/` to `remotion-composer/public/<slug>/sfx/`. Run:
  `PYTHONPATH=. .venv/bin/python tools/audio/build_episode_audio.py --project projects/ky-chu-diem-tin/<slug> --channel ky-chu-diem-tin --bgm data-and-systems.m4a --write-entry`
  (or `tech-news-broadcast-bed.m4a`). Verify `artifacts/tts_completeness.json` (`ok: true`) & inspect `remotion-composer/public/<slug>/cues.json`.
- **Media (`S01` Motion Backdrop + Real Photos/Characters):**
  - For infrastructure/policy/finance/tech/civic topics, generate a **4–6s bright action clip** (action from frame 1, no text/logos) via `.agents/skills/gemini-video-asset/SKILL.md` first or `.agents/skills/google-flow-asset/SKILL.md` (`Omni 1.2 Flash`, `x1`), copy to `remotion-composer/public/<slug>/video/s01_flow.mp4`, and wire `SceneShell` `mediaBackdrop={{ src, scale: 1.16..1.24, transformOrigin: "42% 36%", brightness: 1.04, contrast: 1.08, loopDurationInFrames: 120..180, scrimStyle: "bright-cinema" }}` (mutes audio + crops bottom-right spark mark).
  - For real people/courtroom topics, do **NOT** generate AI human faces; use verified press photos (`tools/media/harvest_photos.py`, `read_file` inspect, `provenance.json` `vision_verified: true`, `source_photo_gate.py`), Blender 3D maquettes, and/or host sprites from `channels/ky-chu-diem-tin/assets/characters/`.

## 3. Remotion Atelier, QC Gates & Gate B/C
- Author `remotion-composer/src/<slug>/scenes/S01..SNN.tsx` + `Episode.tsx`. Keep each scene lean (`<=25–35` displayed words, max 2 blocks, `2–3.5s` `cueFrame` beats, NO `<AiBadge />`).
- **QC Gate Rules:**
  - `fact_whitelist_gate`: whitelist archive years (`2008..2026`, `allowed_scenes: ["*"]`) and exact displayed numbers/dates.
  - `editorial_language_gate`: NO `role: "hero"`, raster `<85%` canvas, `>=1` graphic-native layer per scene matching a declared component in that scene's TSX, and all 4 contract sections (`speech_lock_contract`, `camera_rig`, `physics`, `global_overlays`).
  - `cue_sync_gate`: every `cueFrame(sec, phrase, fb)` must exist in `cues.json`; no hardcoded `enter`/`enterFrame > 30`.
- **Gate B & Ship/Gate C:** Probe with `npx remotion still`, check isolated TS (`npx tsc --noEmit 2>&1 | grep <slug>`), run `PYTHONPATH=. .venv/bin/python tools/qc/ship_episode.py --project projects/ky-chu-diem-tin/<slug> --comp <slug>-FINAL`, and inspect every PNG in `qc/gate_c_frames/` via `read_file`.

## 4. TikTok SEO, Fail-Closed Publish & Pinned Comment
- Write `DESCRIPTION.md` & `description_tiktok_final.txt`: **`200–350` chars total**, first `50–80` chars = Search SEO keyword + hook, 1 concise twist sentence, visceral 3-second CTA, `3–4` niche hashtags (incl. `#KyChuDiemTin`, NO `#fyp`/`#foryou`/`#xuhuong`).
- **Publish ONLY on 100% QC + Vision PASS:**
  `python3 ~/.gemini/config/skills/agent-desktop-web/scripts/tiktok_studio_upload.py --video .../renders/final.mp4 --caption-file .../description_tiktok_final.txt --profile-dir "Profile 2" --post --timeout-s 240`
  Stop immediately on exit `2` (`AUTH_OR_CAPTCHA_BLOCKED`), `3` (`ACCESSIBILITY_UNAVAILABLE`), or `4` (`CAPTION_VERIFICATION_FAILED`).
- Immediately after posting, post & pin **1 Pinned Comment bait** on the video, append 1-topic entry to `channels/ky-chu-diem-tin/daily_digest_log.json`, and update `strategy_state.yaml` if a `comment_topic_backlog` item was produced.

## 5. Lazy-Load Fallbacks (Read ONLY if Tier 1 Fails)
- **Gemini Web Tier 2/4:** `.agents/skills/gemini-web-search/SKILL.md` + `~/.gemini/config/plugins/agy-browser-plugin/skills/agy-browser/SKILL.md` (or `searxng-searxng_web_search` + `searxng-web_url_read`).
- **Video Asset Skills:** `.agents/skills/gemini-video-asset/SKILL.md` & `.agents/skills/google-flow-asset/SKILL.md`.
- **TikTok Upload Tier 2/3:** `~/.gemini/config/plugins/agy-browser-plugin/skills/agy-browser/SKILL.md` or `~/.gemini/config/skills/agent-desktop-web/SKILL.md`.
- **Full channel policy text (if needed):** `editorial-rules.md`, `profile-kit.md`, `daily-digest-playbook.md`.
