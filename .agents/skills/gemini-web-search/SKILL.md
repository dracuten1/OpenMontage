---
name: gemini-web-search
description: >-
  Run Google-grounded news and explainer research through Gemini Web (gemini.google.com/app)
  via OpenMontage's gemini_web_search tool (Tier 1 script), agy-browser MCP (Tier 2 fallback),
  agent-desktop (Tier 3 fallback/unblock), and headless search fallback, with URL extraction and
  primary-source verification. Use before calling gemini_web_search in the research stage of
  animated-explainer or news pipelines.
---

# Gemini Web Search (`gemini_web_search`)

Follow the **4-tier execution & fallback priority** (~0 Antigravity tokens on Tiers 1–3):

1. **Tier 1 — Existing Python Script First:** Run `tools/analysis/gemini_web_search.py` (which delegates to `chrome_ax_helper.py` with automatic rotation across the 3 personal Chrome profiles: `Default` / `tuyennguyenleminh` → `Profile 2` / `nguyenleminhtuyen99` → `Profile 5` / `dracuten`). Supports `--query` or `--prompt-file`, `--mode raw`, **`--task` (prioritize Task mode for tool-backed web research & Skill management)**, and `--skill <name>`.
2. **Tier 2 — `agy-browser` MCP Fallback (`browser_*`):** If `gemini_web_search.py` fails/times out or background-tab execution is needed, run the same prompt on `https://gemini.google.com/app` via `browser_list_profiles` → `browser_open_tab` (`tuyennguyenleminh` → `nguyenleminhtuyen99` → `dracuten`) → `browser_type({ ..., slowly: true, pressEnter: true })` → `browser_wait_for({ selector: "button[aria-label='Stop response']", state: "absent", timeoutMs: 240000 })` → `browser_extract_text({ format: "markdown" })` (preserves verbatim URLs and JSON blocks without clipboard copy) → `browser_detach_debugger`.
3. **Tier 3 — `agent-desktop` Surgical Unblock & Fallback:** Only for unconnected profiles or OS/Chrome UI dialogs (detach debugger first). **Never** bypass login walls or CAPTCHAs — detach debugger, focus the tab, stop, and ask the user to verify manually (or fall through to Tier 4 Headless Fallback).
4. **Tier 4 — Headless / Locked-Screen Fallback:** If Chrome GUI is unavailable or all 3 personal profiles fail, immediately fall back to `searxng_web_search` (`time_range="day"`) + `web_url_read` (or `web_search` via 9Router / native `search_web`).

## CLI & Tool Usage (Tier 1)

### A. Generic News Research
```bash
.venv/bin/python tools/analysis/gemini_web_search.py \
  --query "diễn biến thuế quan Mỹ tác động xuất khẩu Việt Nam" \
  --freshness YYYY-MM-DD \
  --language vi \
  --output projects/<channel>/<slug>/research/gemini_raw.md
```

### B. Ký Chủ Điểm Tin Single Deep-Dive Skill (`@kcdt-deep-researcher`)
Use `--prompt-file` with `--mode raw --task --skill kcdt-deep-researcher` (see prompt SSOT and runtime template in `channels/ky-chu-diem-tin/gemini-web-skill-prompt.md`):
```bash
.venv/bin/python tools/analysis/gemini_web_search.py \
  --mode raw --task --skill kcdt-deep-researcher \
  --prompt-file <scratch>/kcdt_research_prompt.txt \
  --timeout 240 \
  --output <scratch>/gemini_research.md
```

### C. Creating / Updating Gemini Web Skills via Chat (No Manual UI)
To update (or create) a saved Skill inside Gemini Web without manual UI editing, **always enable Task mode (`--task`)** so Gemini can use its Skill-management tools, pass `--mode raw --no-copy-code`, name the exact Skill (e.g., `kcdt-deep-researcher`) and the exact changes/spec in the prompt, and run sequentially per personal profile (`Default`, `Profile 2`, `Profile 5`) so every rotation profile stays in sync:
```bash
for prof in "Default" "Profile 2" "Profile 5"; do
  .venv/bin/python tools/analysis/gemini_web_search.py \
    --mode raw --task --no-copy-code \
    --profile "$prof" \
    --prompt-file <scratch>/update_skill_prompt.txt \
    --timeout 180 \
    --output "<scratch>/skill_update_${prof// /_}.md"
done
```

- **Profile rotation (automatic):** `Default` (`tuyennguyenleminh`) → `Profile 2` (`nguyenleminhtuyen99`) → `Profile 5` (`dracuten`) on rate-limit, empty output, or helper error. Pass `--window-id <id>` (from `chrome_ax_helper.py find-window`) to pin an existing tab without rotating. Do not target work profiles.
- **Prompt modes:** `news_research` (default — enforces `freshness_anchor`, ≥2 independent sources, and a fenced full-URL block for `--prefer-copy-code`) or `raw` (sends `--query` or `--prompt-file` verbatim; pair with `--skill <name>` / `--task` when invoking installed Gemini Web skills like `kcdt-deep-researcher`).
- **Output formats:** `.md` (formatted report + extracted URL list) or `.json` (structured payload with `response`, `urls`, `profile`, `attempts`).

## Mandatory Primary Verification Rule

1. **Never treat Gemini Web text alone as `PRIMARY_FETCHED`:** Extract the JSON / `source_urls` from the response and read/verify exact numbers, dates, quotes, and entity names on original publisher pages using `web_url_read` (SearXNG MCP) or `curl -sL` before writing `artifacts/fact_whitelist.json`.

## Quick Health Check

```bash
.venv/bin/python -c "from tools.tool_registry import registry; registry.discover(); print(registry.get('gemini_web_search').get_status())"
```
