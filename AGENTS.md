# OpenMontage

**Context Routing First (HAM):**
- For **channel-scoped production runs** (e.g., `ky-chu-diem-tin`, `ky-chu-phap-luat`, `vn-myth`), load ONLY the target channel's `AGENTS.md` (e.g., `channels/ky-chu-diem-tin/AGENTS.md`) instead of reading all of `AGENT_GUIDE.md` upfront.
- For **general, new, or interactive production requests** where no channel `AGENTS.md` covers the workflow, **MANDATORY: Read `AGENT_GUIDE.md` before acting.**

**Production contract authority:** `docs/ORCHESTRATION_DOCTRINE.md` is the canonical
production contract (v3.0 Antigravity-native). Production runs execute inside
**Antigravity / `agy` CLI** using native subagents/workflows (`invoke_subagent`,
`run_workflow`, multimodal Vision `read_file`) and deterministic Python QC gates
(`tools/qc/`). `skills/pipelines/*` directors and `pipeline_defs/*.yaml` are synced
mirrors of that contract.

---

## Context Routing

Load only the scoped `AGENTS.md` for the directory/channel you are working in:

- → ky-chu-diem-tin: `channels/ky-chu-diem-tin/AGENTS.md`
- → vn-myth: `channels/vn-myth/AGENTS.md`
- → channels: `channels/AGENTS.md`
- → tools: `tools/AGENTS.md`
- → qc: `tools/qc/AGENTS.md`
- → lib: `lib/AGENTS.md`
- → remotion: `remotion-composer/AGENTS.md`
- → skills: `skills/AGENTS.md`
- → tests: `tests/AGENTS.md`
- → backlot: `backlot/AGENTS.md`
- → memory: `.memory/decisions.md` | `.memory/patterns.md` | `.memory/inbox.md`

