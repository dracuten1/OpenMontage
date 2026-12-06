# Architecture Decision Records (OpenMontage)

## ADR-001: Instruction-Driven Agent-First Architecture
- **Status:** Accepted (Canonical)
- **Decision:** AI agents hold orchestration, creative decisions, review, and stage transitions via Markdown skills (`skills/`) and YAML manifests (`pipeline_defs/*.yaml`). Python exists strictly for deterministic tools (`tools/`) and persistence/validation (`lib/`).
- **Source:** `AGENT_GUIDE.md`, `PROJECT_CONTEXT.md`

## ADR-002: Antigravity / `agy` CLI v3.0 Native Orchestration
- **Status:** Accepted (Canonical)
- **Decision:** `docs/ORCHESTRATION_DOCTRINE.md` (v3.0) is the single source of truth. Execution uses native subagents (`invoke_subagent`), workflows (`run_workflow`), terminal execution, and multimodal Vision (`read_file` on PNG/MP4) — not `cc_wrapper`, `tmux`, or Hermes wrappers.
- **Source:** `AGENTS.md`, `docs/ORCHESTRATION_DOCTRINE.md`

## ADR-003: Multi-Channel Self-Contained Packs
- **Status:** Accepted (Canonical)
- **Decision:** Channel configs, editorial rules, TTS lexicons, mix profiles, brand assets, and strategy logs live under `channels/<channel-id>/` and are read via `lib/channels.py` and shared `remotion-composer/src/core/` primitives.
- **Source:** `AGENT_GUIDE.md`, `lib/channels.py`

## ADR-004: Thumbnail-as-Scene-1 & Outro-Only Brand Bumper
- **Status:** Accepted (Canonical; revised 2026-12-06 for `ky-chu-diem-tin` v3.0)
- **Decision:** Frame `t=0` of Scene 1 (`S01`) serves as the cover card (`2–5` punchy words + 1 highlighted keyword + max 1 anchor stat). Delivery is Video + Copyable Description (no standalone thumbnail PNG). `<BrandBumper />` is outro-only, never at `from={0}` (`ky-chu-diem-tin` uses `bumper.frames = 45` / `1.5s`; `ky-chu-phap-luat` keeps `90`). For `ky-chu-diem-tin`, `S01` prioritizes a bright 4–6s motion clip (`mediaBackdrop` with `scrimStyle="bright-cinema"` via Google Flow / Gemini Video, or real photo cutout / Blender 3D for real-person cases), bans pitch-black 3-box KPI covers, and **removes all `MINH HỌA AI` / `<AiBadge />` overlays**.
- **Source:** `AGENT_GUIDE.md`, `docs/ORCHESTRATION_DOCTRINE.md`, `channels/ky-chu-diem-tin/editorial-rules.md`

## ADR-005: Broadcast Photojournalism × Swiss Split & Safe Zone v3.2 / v3.3
- **Status:** Accepted (Canonical; Safe Zone v3.3 active for `ky-chu-diem-tin` as of 2026-12-06)
- **Decision:** Editorial news/explainer episodes use Broadcast Carbon (`#0B0C0E` masthead/lower-third) + Swiss Gallery (`#F5F5F2`, or `full-bleed`) + Signal accents (`#E11D2E`, `#FFD100`, `#FF5500`), `Barlow Condensed` + `Plus Jakarta Sans`, min font `24px`, and zero `1px`-bordered Card-itis or `·` middots. `ky-chu-diem-tin` uses **Safe Zone v3.3** (`masthead 0..264`, stage `y: 282..1450`, `x: 90..940`, subtitles `y: 1490..1605`, `<= 25–35` displayed words/scene, `scrimStyle="bright-cinema"` for motion covers); `ky-chu-phap-luat` retains Safe Zone v3.2 (`y: 350..1420`, subtitles `y: 1480..1600`).
- **Source:** `AGENT_GUIDE.md`, `docs/ORCHESTRATION_DOCTRINE.md`, `channels/ky-chu-diem-tin/editorial-rules.md`, `remotion-composer/src/channels/ky-chu-diem-tin/theme.ts`

## ADR-006: Fail-Closed Render & QC Path
- **Status:** Accepted (Canonical)
- **Decision:** All final renders MUST go through `tools/qc/ship_episode.py` / `tools/qc/render_episode.py --agy` and `tools/qc/gate_c_verify.py`. Raw `npx remotion render` to bypass mechanical gates is forbidden; `NON_OVERRIDABLE_CODES` cannot be waived.
- **Source:** `docs/ORCHESTRATION_DOCTRINE.md`, `tools/qc/ship_episode.py`, `tools/qc/render_episode.py`

## ADR-007: Channel Pacing & Vietnamese-Centric CTA Policy (`ky-chu-diem-tin` v3.0)
- **Status:** Accepted (Revised 2026-12-06 from live TikTok Studio retention audit)
- **Decision:** General pipelines have no arbitrary duration ceiling unless locked by the owner, while **`ky-chu-diem-tin` enforces the `65–95s` retention sweet spot** (`11–15` short scenes @ `4–8s`/scene, `S01 <= 15` words & `0–1` number, mandatory `20–25s` re-hook, `<= 2` numbers/10s; split deeper topics into Part 1 + Part 2). Formal policy-exam `open_tension` CTAs (`rule-open-tension-cta`) were reverted on `2026-12-06` and replaced by **3-second visceral Vietnamese CTAs (`visceral_3s`: lived experience, real-stakes `"1 hay 2"` choice, or DM-share warnings) + Pinned Comment bait**, paired with `200–350` char Search SEO captions and zero `MINH HỌA AI` overlays.
- **Source:** `channels/ky-chu-diem-tin/editorial-rules.md`, `channels/ky-chu-diem-tin/strategy_state.yaml`
