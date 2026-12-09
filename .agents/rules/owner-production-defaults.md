---
trigger: always_on
description: "OpenMontage owner standing production defaults (remotion, atelier, hybrid visual mix, no Pixabay, flexible duration)."
---

# OpenMontage — Owner Standing Production Defaults

These workspace-level owner preferences refine default proposal behavior while preserving full `decision_log` auditability and QC gates:

1. **Default Render Runtime = `remotion` (Do Not Re-Ask):**
   - Treat `render_runtime: "remotion"` as the owner's standing default unless the user explicitly asks for `ffmpeg`.
   - Do **not** pause proposals to re-ask the user to choose a runtime. Still record `remotion` and `ffmpeg` in `decision_log` (`render_runtime_selection`, noting owner standing default) so governance auditability stays intact.

2. **Default Authoring Mode & Hybrid Visual Mix (News / Explainers):**
   - Default to **`atelier`** (bespoke project-local scenes in `remotion-composer/src/<slug>/`) for news and explainer work.
   - Prefer a **hybrid visual mix**: verified real press/archival photographs (`source_photo_gate`, visible `NGUỒN:` / `ẢNH TƯ LIỆU <year>` badge) **paired with** short (`~8–10s`) generated AI video B-roll (`MINH HỌA AI`, muted inside split frames) and bespoke data visuals (`EditorialBarChart`, `ComparisonSplit`, SVG diagrams).

3. **News Storytelling Hook & Natural Debate / Open-Question Standard:**
   - Never produce dry, robotic legal or press-release readouts.
   - Hook viewers in seconds 0–3 with concrete real-world friction, stakes, or contrast, deliver complete verified facts from `fact_whitelist.json`, and—whenever the topic has genuine public tension—weave in a fair two-sided perspective (steelmanning both sides) and close with a **natural, thought-provoking open question** (no gimmicky clickbait or shouty social clichés).

4. **Do Not Use Pixabay (`pixabay_image` / `pixabay_video` / `pixabay_music`):**
   - Do **not** rely on Pixabay tools or pitch Pixabay in proposals/plans — the Pixabay API consistently hits `429 Too Many Requests` on this machine.
   - For verified real/archival photographs (`source_photo_gate`), source directly from Vietnamese official portals or press articles (via `gemini_web_search` / `searxng_web_search` / `search_web` with explicit credit & citation), verified Wikimedia Commons files (using a descriptive `User-Agent` header when downloading), or previously verified CC-licensed archive assets in the workspace (preserving full provenance).
   - For conceptual visuals or motion B-roll, use `openai_image` (`MINH HỌA AI`) or Browser AI Video B-roll (`gemini-video-asset` → `google-flow-asset`, muted inside split frames).
   - For background music, use channel `assets/bgm/` or `music_library/bgm/` (or `google-flow-music`), not `pixabay_music`.

5. **Content-Driven Flexible Duration (No Hard Time Limit):**
   - Never impose an arbitrary total duration limit or scene-count ceiling (no `60s`, `90s`, `120s`, or `300s` cap) on any pipeline or channel (including TikTok).
   - Let topic depth, factual completeness, and balanced arguments determine video length and scene count; never trim essential facts or pad filler to hit a default time box.
   - Only enforce a strict duration target (`±10%`) when the **user explicitly requests a fixed time limit**.
   - Preserve technical safeguards: keep individual spoken sentences `≤ 140` chars (TTS chunk safety `≤ 150` chars), keep individual sections around `15–25s` (soft drift cap — split into additional sections rather than cutting content), and keep visual beat changes every `4–7s` so longer videos stay visually dynamic.

6. **Vietnamese-Audience-Centered Debate Framing (All 3 Active Channels):**
   - All 3 current channels (`ky-chu-diem-tin`, `ky-chu-phap-luat`, `vn-myth`) serve a **Vietnamese audience**.
   - Every debate angle, opening hook, mid-roll `friction_beats` prompt, `steelman_sides` framing, and `closing_dilemma` MUST center on **Vietnamese stakes, tradeoffs, choices, or perspectives** (Vietnamese citizens, workers, businesses, exporters, consumers, legal rights/obligations, or Vietnamese history/culture).
   - **Never** ask Vietnamese viewers to take sides on another country's domestic interests (e.g., never *"bảo vệ nhà máy Mỹ hay lo hóa đơn người dân Mỹ?"*). Present foreign internal debates or reactions strictly as factual context acting on Vietnam, and pivot every open question back to Vietnam's impact or decision.

7. **Default Research Backend = Hybrid Gemini Web Search (`gemini_web_search`) + Mandatory Primary Verification:**
   - On an unlocked macOS desktop with Chrome, default to **`gemini_web_search`** (`tools/analysis/gemini_web_search.py` → `gemini.google.com/app` via Tier 1 `chrome_ax_helper.py`, falling back to Tier 2 `agy-browser` MCP then Tier 3 `agent-desktop`, rotating `Default` → `Profile 2` → `Profile 5` with `--prefer-copy-code`) for Google-grounded multi-source news & explainer discovery (~0 Antigravity tokens). Do **not** re-ask which search engine to use.
   - **Mandatory verification guardrail:** Never mark a Gemini Web summary alone as `PRIMARY_FETCHED` — always fetch and cross-verify exact figures, publication dates, and entity names on original publisher URLs via `web_url_read` (SearXNG MCP) or `curl -sL` before locking `artifacts/fact_whitelist.json`.
   - **Official-issuer precedence & suspect-figure ban:** When primary verification shows an official issuer statement superseding initial press counts (e.g., `9` signatories vs press `8`) or exposes a mistranslated/unverified press figure, use the official statement, omit numbers from unreachable/SSL-failed pages, and add rejected suspect strings to `artifacts/fact_whitelist.json` `banned_strings`.
   - **Headless / quota fallback:** When Chrome GUI is unavailable (locked screen / headless cron) or all 3 profiles hit rate limits, fall back automatically to `searxng_web_search` + `web_url_read` (or 9Router `web_search` / native `search_web`).

8. **YouTube Upload Defaults (Public Scheduled @ Next 6:30 PM + No Links in Description):**
   - **Visibility & Schedule:** Always set YouTube uploads to **Public** scheduled for the **next 6:30 PM (`18:30` local time / `GMT+0700`)** (today at `18:30` if before `18:30`, or tomorrow at `18:30` if past `18:30`), unless the user explicitly requests another visibility or time.
   - **No Links in Description:** Never put URLs or web links (`http://`, `https://`, or bare domain links) in YouTube video descriptions when uploading (strip any license/source URLs from `YOUTUBE_DESCRIPTION.md`, keeping text-only attribution such as `Licensed under CC BY 4.0`).
   - **YouTube Studio Formatting:** Replace `->` / `<` / `>` with `→` before pasting descriptions into YouTube Studio (YouTube Studio rejects `<` and `>` as invalid characters).

9. **Visual-to-Narration Order, Complete Clauses & Full Script/TTS Audit (Pre-Render Mandatory):**
   - **Strict Order Alignment:** Whenever a scene presents numbered items, `FlowTimeline` cards, stat grids, or bar/comparison rows, both the **spoken narration** (`script.json`) and **visual cue activations** (`enterFrames` / `cueFrame`) MUST progress strictly in the visible display order (top-to-bottom, left-to-right, `1 → 2 → 3 → 4`). Never narrate or highlight item 4 before items 2–3, or chart rows out of vertical order.
   - **Complete Semantic Clauses (No Clipped Fragments):** Never use bare telegraphic noun fragments in narration (e.g., never *"45 robot bưu cục"*); every summary item or sentence must contain a clear subject + verb/action + impact so listeners immediately understand what happened and why it matters.
   - **Display vs. Spoken Parity & Phonetic Overrides:** Keep every whitelisted metric shown visually in `S*.tsx` aligned with `delivery_cues.provider_text` (never silently drop a visual percentage like `70%` from speech), respect channel `tts_lexicon.json` overrides (e.g., `CPTPP` → *"Hiệp định xi bi, ti ti bi"*; avoid repeating *"Hiệp định CPTPP"*), and break ambiguous Vietnamese consonant-number merges (`"chỉ 12%"` merges toward *"chín hai"* in VieNeu → use `"chỉ là 12%"` / `"chỉ còn 12%"`) before final render.
   - **Legal Citation Exception:** For Vietnamese legal episodes, statutory codes (`Nghị định 174/2026/NĐ-CP`, `Điều 95`, `Khoản 2`, `Điểm a`) are exempt from spoken parity when shown on screen — follow **Rule 10** below.

10. **Concise Spoken Legal Narration (Visual-Only Decree / Article / Clause Citations):**
    - **Spoken narration (`script.json` & `delivery_cues.provider_text`):** Do NOT read verbose statutory chains (`"Theo Điểm a Khoản 1 Điều 95 Nghị định 174/2026/NĐ-CP..."`). Speak concisely for listeners: state the **effective date (`ngày áp dụng`)**, short **law name** when needed (*"theo Bộ luật Dân sự"*, *"theo quy định mới từ 01/07/2026"*), exact **penalties / compensation / prison ranges**, and practical rules/exceptions.
    - **On-screen & Audit Artifacts (`S*.tsx`, `research_brief.md`, `fact_whitelist.json`, `DESCRIPTION.md`):** Keep full, exact statutory citations (`Số hiệu văn bản`, `Điều`, `Khoản`, `Điểm`, `ngày hiệu lực`) visible on screen (masthead kicker, statutory badges, evidence cards) and registered in `fact_whitelist.json` so legal audit and `fact_whitelist_gate.py` remain strictly verified.
    - **Speech-Lock (`cueFrame`) Guardrail:** Bind `cueFrame(sectionId, phrase, fallback)` strictly to phrases actually spoken in `script.json` (dates, penalty numbers, action phrases) — never to visual-only article/clause labels.
