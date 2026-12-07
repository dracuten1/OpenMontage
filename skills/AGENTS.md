# `skills/` — Scoped Context

Layer 2 OpenMontage project conventions, stage directors, and meta protocols. (Layer 3 generic tool/API skills live separately in `.agents/skills/`.)

## Structure
- `skills/INDEX.md` — Authoritative mapping between tools (`agent_skills[]`), pipelines, and skills.
- `skills/meta/` — Cross-pipeline protocols: `agent-orchestrator.md`, `reviewer.md`, `checkpoint-protocol.md`, `taste-direction.md`, `bespoke-composition.md`, `animation-runtime-selector.md`, `voice-performance-director.md`, `video-reference-analyst.md`, `onboarding.md`, `skill-creator.md`.
- `skills/pipelines/` — Stage directors (`idea` → `research` → `proposal` → `script` → `scene_plan` → `assets` → `edit` → `compose` → `publish`) for `explainer/`, `animation/`, and `documentary-montage/`.
- `skills/core/` & `skills/creative/` — Core runtime guides (e.g., `remotion.md`) and creative playbooks (e.g., `remotion-3d-toon.md`, `3d-world-generation.md`).

## Sync Authority
`docs/ORCHESTRATION_DOCTRINE.md` (v3.0) is primary; `skills/pipelines/*/*.md` and `pipeline_defs/*.yaml` are synced mirrors. Read each stage director before running that stage.
