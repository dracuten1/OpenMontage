---
name: gemini-video-asset
description: Generate short AI video B-roll and motion assets via Gemini Web (gemini.google.com) in the user's real Chrome profile using agy-browser MCP (primary, with agent-desktop fallback/unblock), and ingest them into OpenMontage news/explainer projects with proper aspect ratio, provenance, and Remotion disclosure wiring.
---

# Gemini Web Video Asset Generation (via `agy-browser` MCP, `agent-desktop` fallback)

Use this skill when the user wants to generate **short video clips (`~10s`, `16:9`, `720p`) as B-roll or motion assets** using **Gemini Web** (`gemini.google.com/app`) in their real Google Chrome profile via **`agy-browser` MCP (`browser_*` tools)** — running in background tabs without stealing OS focus or triggering macOS Save sheets — with **`agent-desktop`** as Tier 3 fallback/unblock.

**Why Gemini Web in Chrome instead of the native Gemini macOS app (`com.google.GeminiMacOS`):**
- In the native macOS Gemini app, the generated video card's download control is a hover-only overlay not exposed to headless accessibility actions, and the app's local video cache (`~/Library/Caches/com.google.GeminiMacOS/.../Videos/`) is encrypted (`data`).
- In **Google Chrome** (`gemini.google.com/app`), `agy-browser` MCP can drive multiple signed-in profiles in background tabs and save the generated `.mp4` straight to `projects/<slug>/assets/video/` via `browser_download_media` without macOS `NSSavePanel` dialogs.

**Provider Priority & Profile Fallback:**
- **`gemini-video-asset` is the primary Browser AI Video B-Roll provider.** Check `browser_list_profiles` (and `Local State` if falling back to `agent-desktop`) and try each signed-in Chrome profile first.
- If a Chrome profile hits Gemini Web video quota/rate limits, fall back to the next signed-in Chrome profile.
- Once all Chrome profiles' Gemini Web quotas are exhausted, fall back to **`google-flow-asset`** (`.agents/skills/google-flow-asset/SKILL.md`) across all Chrome profiles.
- **Parallel Multi-Profile & Hybrid Gemini + Flow Strategy (2+ Clips):** Run jobs concurrently in background tabs instead of serially — call `browser_open_tab` across two connected profiles (e.g., `tuyennguyenleminh` and `nguyenleminhtuyen99`) OR run Gemini Web on one profile/tab while running **Google Flow** (`labs.google/fx/tools/flow`) on another profile/tab simultaneously.
- **Fast Quota Detection:** After submitting a prompt, inspect the tab title in `browser_snapshot`. If it changes to `"Video Generation Limit Reached - Google Gemini"`, immediately switch to the next signed-in Chrome profile or fall back to `google-flow-asset` without waiting for a timeout.

**Scope guardrail — Assets only:**
- Gemini video clips are **supporting visual assets** for scenes inside a larger OpenMontage composition (`SceneShell`, split panels, animated backdrops) — **never** treat a raw generated clip as a finished standalone video.
- For news explainers (`archival-editorial`), generated clips supplement (never replace) verified real press photos/footage of actual people or events, and **must** carry an on-screen `MINH HỌA AI / <Concept>` disclosure badge *(unless the active channel runbook explicitly disables `<AiBadge />` / `MINH HỌA AI` overlays — e.g. `ky-chu-diem-tin` v3.0 — in which case the channel runbook takes precedence)*.

---

## Prerequisites

| Requirement | Purpose | How to Check |
|---|---|---|
| `agy-browser` MCP server *(Tier 2 primary)* | Background-tab CDP control of connected Chrome profiles & direct media download | `browser_list_profiles` → lists `alias`, `email`, `allowFileAccess` |
| `agent-desktop` MCP/CLI *(Tier 3 fallback/unblock)* | Fallback for unconnected profiles (e.g., `Profile 5`) or OS/Chrome UI dialogs | `desktop_status` → `accessibility: "granted"` |
| Signed-in Chrome profile(s) | Holds the user's Google/Gemini subscription | `browser_list_profiles` or `~/Library/Application Support/Google/Chrome/Local State` |
| `ffmpeg` / `ffprobe` | Inspect resolution/duration/fps and extract frames for Vision QA | `which ffprobe ffmpeg` |
| Target OpenMontage project (optional) | Destination for ingested asset (`projects/<slug>/assets/video/`) | `ls projects/<slug>/` |

> **3-Tier Rule & CAPTCHA Guardrail:** Read `~/.gemini/config/plugins/agy-browser-plugin/skills/agy-browser/SKILL.md`. Use `agy-browser` MCP first; only drop to `agent-desktop` if a profile isn't connected to `agy-browser` or an OS/Chrome dialog blocks the flow (call `browser_detach_debugger` first). **Never** bypass login walls, CAPTCHAs, or `"verify you are human"` gates — detach debugger, focus the tab, stop, and ask the user to verify manually.

---

## Default Output Characteristics

| Property | Typical Value | Notes |
|---|---|---|
| **Aspect ratio** | **`16:9`** (explicitly specify `16:9` in prompt) | Fits `top-split` / card frames cleanly (`9:16` only if requested for `full-bleed`) |
| **Resolution** | **`1280×720` (720p)** | Standard Gemini Web video export |
| **Frame rate / Duration** | **`24 fps` · `~10.0s`** | H.264 (`yuv420p`) + AAC audio |
| **Watermark & audio** | Small bottom-right Gemini spark mark + AAC track | Always mute in Remotion (`<OffthreadVideo muted />`) or strip audio (`ffmpeg -an`), and let `top-split` framing / slight `objectFit: "cover"` crop mask the corner |

---

## Tier 1 Fast-Path CLI (`tools/media/gemini_video_gen.py`)

When running inside OpenMontage with the `Agy Browser Bridge` Hub (`127.0.0.1:19222`) active, prefer the deterministic Python CLI first — it handles Neon `"Create video"` activation, background polling (zero LLM tokens), automatic profile quota rotation, `session_fetch` download, `ffmpeg` trim/mute (`s01_flow.mp4`), Remotion `public/<slug>/video/` staging, and 4-frame QA extraction in **1 command**:

```bash
PYTHONPATH=. .venv/bin/python tools/media/gemini_video_gen.py \
  --project projects/<channel>/<slug> \
  --prompt "<s01_motion_prompt>" \
  --trim-start 1.2 --duration 5.0
```

- **Fail-closed:** Exits `2` (`AUTH_OR_CAPTCHA_BLOCKED`) if a login wall or CAPTCHA appears (focuses the tab and stops; never bypasses).
- **Mandatory Vision QA:** After exit `0`, inspect the returned `qa_frames` PNG/JPG paths via `read_file` before wiring into Remotion.
- If the script returns a structured `step` error (e.g. Gemini UI selector changed), fall back to **Tier 2 (`agy-browser` MCP)** below.

---

## Step-by-Step Execution Workflow (Tier 2 `agy-browser` MCP)

### Step 1: Discover Connected Chrome Profiles

Call `browser_list_profiles()` first to inspect connected profiles (`alias`, `email`, `tabCount`). Confirm with the user which profile to use if multiple accounts are signed in.

*(If the target profile — e.g., `Profile 5` — is not listed in `browser_list_profiles`, inspect `~/Library/Application Support/Google/Chrome/Local State` and jump to **Tier 3 Fallback (`agent-desktop`)** below.)*

### Step 2: Open `gemini.google.com/app` in a Fresh Background Tab

1. Call `browser_open_tab({ profile: "<alias>", url: "https://gemini.google.com/app", active: false })` (omit `reuseIfOpen` so each video generation gets a clean chat without hijacking OS focus).
2. Wait briefly if needed, then call `browser_snapshot({ profile: "<alias>", tabId })` to inspect interactive refs (`e1`, `e2`, ...).
3. In Gemini's Neon UI, ensure Video mode is active before submitting: click `"Upload & tools"` (`+`) → `"More tools"` → `"Create video"`, then confirm `"Deselect Videos"` and `"Aspect ratio, Landscape (16:9)"` appear in `browser_snapshot`.

### Step 3: Craft Prompt & Submit via `browser_type`

Author prompts with explicit `16:9` framing and documentary/editorial restraint:
- **Do include:** `16:9`, concrete subject, multi-beat or camera trajectory (aerial tracking, slow push-in, locked telephoto), lighting (golden hour, natural daylight, overcast), `35mm film grain texture`, realistic architectural/documentary detail.
- **Do exclude:** `no text, no subtitles, no logos, no watermarks, no neon glow, no glossy 3D plastic`.

**Prompt submission:**
1. Locate the Gemini prompt box ref in `browser_snapshot` and submit via `browser_type({ profile: "<alias>", tabId, ref, text: "<prompt>", pressEnter: true })`.
2. If `pressEnter` did not submit, re-snapshot and click `"Send message"` with `browser_click`.

### Step 4: Poll to Completion & Check Quota

1. Call `browser_wait_for({ profile: "<alias>", tabId, text: "Download video", state: "present", timeoutMs: 120000 })`.
2. Also check `browser_snapshot` if generation finishes early or errors: if the page title is `"Video Generation Limit Reached - Google Gemini"`, immediately switch to the next profile or fall back to `google-flow-asset`.

### Step 5: Download Directly to Project Path & Detach

1. Locate the `"Download video"` button `ref` in `browser_snapshot` and call:
   ```json
   browser_download_media({
     "profile": "<alias>",
     "tabId": <tabId>,
     "triggerRef": "<ref>",
     "outputPath": "projects/<project-id>/assets/video/<asset-slug>.mp4",
     "timeoutMs": 120000
   })
   ```
   *(Downloads through `chrome.downloads` and moves straight to `outputPath` — **no macOS Save sheet**.)*
   - **Fast fallback if `triggerRef`/`triggerSelector` times out (hover-only button):** Extract `document.querySelector('video')?.currentSrc || document.querySelector('video')?.src` via `browser_evaluate` and call `browser_download_media({ profile, tabId, url, outputPath })` (`session_fetch` mode).
2. Call `browser_detach_debugger({ profile: "<alias>", tabId })` when finished.

### Tier 3 Fallback & Surgical Unblock (`agent-desktop`)

Use `agent-desktop` (following `~/.gemini/config/skills/agent-desktop-web/SKILL.md`, scoped by `window_id`) ONLY if:
- The target profile is not connected to `agy-browser` (e.g., `Profile 5`): launch/focus that profile, open `https://gemini.google.com/app`, snapshot with `max_depth: 25`, inject via `desktop_set_value` (never `desktop_type`), click `"Send message"`, wait for `"Download video"`, click it, and handle the macOS `save` sheet (`Where: Downloads` → `Save`).
- A Chrome permission `alertdialog` or OS `save` sheet blocks `agy-browser`: call `browser_detach_debugger` first, click `"Allow"`/`"Save"` with `agent-desktop`, then resume.
- **CAPTCHA / Login wall:** Call `browser_detach_debugger`, focus the tab (`browser_activate_tab({ focusWindow: true })`), stop immediately, and ask the user to sign in or complete verification manually.

### Step 6: Technical + Vision QA & Project Ingestion

1. Locate the newest `.mp4` in `~/Downloads/` (`gemini_generated_video_*.mp4`) and inspect with `ffprobe`:
   ```bash
   latest=$(ls -t ~/Downloads/*.mp4 | head -n 1)
   ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate -of json "$latest"
   ```
2. Extract 3–4 frames into the conversation scratch directory and inspect them with `read_file` to verify subject accuracy, scene progression, motion coherence, and absence of garbled text:
   ```bash
   ffmpeg -y -i "$latest" -vf "fps=0.35,scale=480:-1" "<scratch_dir>/frame_%02d.jpg"
   ```
3. If ingesting into an OpenMontage project:
   - Copy/move to `projects/<project-id>/assets/video/<asset-slug>.mp4` (and `remotion-composer/public/<project-id>/video/<asset-slug>.mp4` if rendering with Remotion).
   - Strip audio if needed: `ffmpeg -y -i src.mp4 -c:v copy -an dst.mp4`.
   - Record provenance (`provider: "gemini_web"`, `chrome_profile`, `aspect_ratio: "16:9"`, `resolution: "1280x720"`, `duration_sec`, `prompt`) in `asset_manifest.json` / `provenance.json`.
   - Render with `<OffthreadVideo muted />` and, unless overridden by the channel runbook, an explicit `MINH HỌA AI / <Concept>` badge.

---

## Common Pitfalls

- **Forgetting `browser_detach_debugger`:** Leaves Chrome's debugging infobar active (or blocks handoff to `agent-desktop` / the user); always detach when done.
- **Attempting to bypass CAPTCHAs or login prompts:** Strictly prohibited — detach debugger, focus the tab, stop, and ask the user to complete verification manually.
- **Tier 3 `agent-desktop` fallback pitfalls:** Always pass `max_depth: 25` to `desktop_snapshot` on Gemini Web, use `desktop_set_value` (never `desktop_type`), and handle the native macOS `save` sheet (`Save As:` / `Save`) when not using `browser_download_media`.
- **Trying to download from the native Gemini macOS app:** The native app's video card lacks an accessible Download button in headless mode and encrypts its local cache. Always use Chrome (`gemini.google.com/app`).
