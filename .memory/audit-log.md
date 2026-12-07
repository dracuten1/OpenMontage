# HAM Audit Log

## 2026-12-04 — Initial Setup (`/hierarchical-agent-memory init`)
- **Implementation status:** No external `ham` CLI or localhost dashboard is installed (`which ham` not found); initialized directly as scoped `AGENTS.md` files + `.memory/` Markdown store per `hierarchical-agent-memory` skill.
- **Token estimation note:** `~Tokens` values below use the `ceil(chars / 4)` approximation only, not a real tokenizer or measured session delta.
- **Route integrity:** All 11 routes in root `AGENTS.md` (`## Context Routing`) resolved `OK` on disk.
- **Contract doc tests:** `.venv/bin/pytest tests/test_video_contract_docs.py -q` -> `12 passed`, `1 failed` (`test_kept_pipelines_and_agents_skills_match_contract` due to pre-existing `.agents/skills/gemini-web-search` drift, unrelated to `AGENTS.md`).

| File | Lines | Chars | ~Tokens (`chars/4`) | Role |
|---|---:|---:|---:|---|
| `AGENTS.md` | 32 | 1239 | 310 | Root entry + Context Routing (existing rules preserved) |
| `.memory/decisions.md` | 36 | 3246 | 812 | Canonical ADRs (ADR-001..ADR-007) |
| `.memory/patterns.md` | 28 | 2673 | 669 | Reusable engineering & production patterns |
| `.memory/inbox.md` | 7 | 1108 | 277 | Unconfirmed inferences (`INF-001..INF-003`) |
| `.memory/audit-log.md` | — | — | — | Setup & audit history (this file) |
| `channels/AGENTS.md` | 19 | 1402 | 351 | Channel packs & scaffolder CLIs |
| `tools/AGENTS.md` | 17 | 1563 | 391 | `BaseTool` contract & registry packages |
| `tools/qc/AGENTS.md` | 19 | 1885 | 472 | Fail-closed QC gates & `ship_episode.py` order |
| `lib/AGENTS.md` | 15 | 1137 | 285 | Persistence/validation infrastructure boundary |
| `remotion-composer/AGENTS.md` | 16 | 1795 | 449 | Shared primitives, Safe Zone v3.2, TSX pitfalls |
| `skills/AGENTS.md` | 12 | 1130 | 283 | Layer 2 skills & `ORCHESTRATION_DOCTRINE.md` sync |
| `tests/AGENTS.md` | 10 | 1065 | 267 | Pytest layout & Remotion layout/event suites |
| `backlot/AGENTS.md` | 8 | 576 | 144 | Read-only Backlot observer contract |

## 2026-12-06 — Sync Audit (`ky-chu-diem-tin` v3.0 & Gemini Web Task-Mode Skill Sync)
- **Changes synced:** Revised `ADR-004`, `ADR-005`, `ADR-007` in `.memory/decisions.md` (`Safe Zone v3.3`, `45`-frame bumper, `65–95s` retention sweet spot, `visceral_3s` CTA + Pinned Comment, `S01` motion backdrop via Google Flow / Gemini Video, ban on `MINH HỌA AI` / `<AiBadge />`); updated `.memory/patterns.md` (Section 6 Task-mode Skill updates via chat + Section 7 `mediaBackdrop` & TikTok Studio virtualized scraping); synced `channels/AGENTS.md` and `remotion-composer/AGENTS.md`.
- **Route integrity:** All routes in root `AGENTS.md` resolved `OK` on disk; all subdirectory `AGENTS.md` files stay `<= 46` lines (within the 75-line limit).

| File | Lines | Chars | ~Tokens (`ceil(chars/4)`) | Role |
|---|---:|---:|---:|---|
| `AGENTS.md` | 30 | 1384 | 346 | Root entry + Context Routing |
| `.memory/decisions.md` | 36 | 4510 | 1128 | Canonical ADRs (ADR-001..ADR-007) |
| `.memory/patterns.md` | 34 | 4185 | 1047 | Reusable engineering & production patterns |
| `.memory/inbox.md` | 7 | 1108 | 277 | Unconfirmed inferences (`INF-001..INF-003`) |
| `channels/ky-chu-diem-tin/AGENTS.md` | 46 | 7419 | 1855 | Scoped `ky-chu-diem-tin` v3.0 runbook |
| `channels/AGENTS.md` | 19 | 1538 | 385 | Channel packs & scaffolder CLIs |
| `tools/AGENTS.md` | 17 | 1563 | 391 | `BaseTool` contract & registry packages |
| `tools/qc/AGENTS.md` | 19 | 1885 | 472 | Fail-closed QC gates & `ship_episode.py` order |
| `lib/AGENTS.md` | 15 | 1137 | 285 | Persistence/validation infrastructure boundary |
| `remotion-composer/AGENTS.md` | 17 | 2846 | 712 | Shared primitives, Safe Zone v3.2/v3.3, TSX pitfalls |
| `skills/AGENTS.md` | 12 | 1130 | 283 | Layer 2 skills & `ORCHESTRATION_DOCTRINE.md` sync |
| `tests/AGENTS.md` | 10 | 1065 | 267 | Pytest layout & Remotion layout/event suites |
| `backlot/AGENTS.md` | 8 | 576 | 144 | Read-only Backlot observer contract |

## 2026-12-07 — Sync Audit (Remotion 3D-Toon Engine, `vn-myth` Upgrade & HyperFrames Retirement)
- **Changes synced:** Added `ADR-008` (Remotion 3D-Toon engine/skills + `vn-myth` hybrid folklore + evidence workflow) and `ADR-009` (HyperFrames retirement — Remotion + FFmpeg only) in `.memory/decisions.md`; appended Pattern Section 8 in `.memory/patterns.md`; created `channels/vn-myth/AGENTS.md`; updated `AGENTS.md`, `channels/AGENTS.md`, `remotion-composer/AGENTS.md`, `skills/AGENTS.md`, and `tools/AGENTS.md`.
- **Route integrity:** All 14 routes in root `AGENTS.md` resolved `OK` on disk; root is 31 lines (`<= 60`) and all subdirectory `AGENTS.md` files stay `<= 46` lines (`<= 75`).
- **Token estimation note:** `~Tokens` uses the `ceil(chars / 4)` approximation (no external `ham` CLI or tokenizer installed).

| File | Lines | Chars | ~Tokens (`ceil(chars/4)`) | Role |
|---|---:|---:|---:|---|
| `AGENTS.md` | 31 | 1426 | 357 | Root entry + Context Routing |
| `.memory/decisions.md` | 46 | 6234 | 1559 | Canonical ADRs (ADR-001..ADR-009) |
| `.memory/patterns.md` | 39 | 5372 | 1343 | Reusable engineering & production patterns |
| `.memory/inbox.md` | 7 | 1108 | 277 | Unconfirmed inferences (`INF-001..INF-003`) |
| `channels/ky-chu-diem-tin/AGENTS.md` | 46 | 7419 | 1855 | Scoped `ky-chu-diem-tin` v3.0 runbook |
| `channels/vn-myth/AGENTS.md` | 15 | 2042 | 511 | Scoped `vn-myth` 3D-toon folklore + evidence runbook |
| `channels/AGENTS.md` | 20 | 1805 | 452 | Channel packs & scaffolder CLIs |
| `tools/AGENTS.md` | 17 | 1527 | 382 | `BaseTool` contract & registry packages |
| `tools/qc/AGENTS.md` | 19 | 1885 | 472 | Fail-closed QC gates & `ship_episode.py` order |
| `lib/AGENTS.md` | 15 | 1137 | 285 | Persistence/validation infrastructure boundary |
| `remotion-composer/AGENTS.md` | 18 | 3118 | 780 | Shared primitives, `src/three-toon/`, Safe Zones, pitfalls |
| `skills/AGENTS.md` | 12 | 1150 | 288 | Layer 2 skills & `ORCHESTRATION_DOCTRINE.md` sync |
| `tests/AGENTS.md` | 10 | 1065 | 267 | Pytest layout & Remotion layout/event suites |
| `backlot/AGENTS.md` | 8 | 576 | 144 | Read-only Backlot observer contract |
