# `channels/` — Scoped Context

Self-contained channel packs defining platform canvas, theme, TTS, BGM, mix profile, and editorial contracts.

## Active Channel Packs
- `ky-chu-diem-tin/` (`channels/ky-chu-diem-tin/AGENTS.md`) — TikTok 9:16 (`1080x1920`, `30fps`), `archival-editorial`, Safe Zone v3.3 (`y:282..1450`), VieNeu TTS (`1.15x`), `65–95s` single deep-dive, bright motion `S01` (no `MINH HỌA AI`), `45`-frame bumper, `visceral_3s` CTA + Pinned Comment.
- `ky-chu-phap-luat/` — TikTok 9:16 (`1080x1920`, `30fps`), `archival-editorial`, Vietnamese legal dossier (`legal_counsel.yaml`, `legal_audit_gate`).
- `vn-myth/` (`channels/vn-myth/AGENTS.md`) — YouTube 16:9 (`1920x1080`, `30fps`), `vn-myth-3d-toon`, `>5 min` playful 3D-toon folklore + dark-basalt evidence cards, Gemini Web research (`vieneu_tts` `1.0x`).
- `toon-3d-lab/` — TikTok 9:16 (`1080x1920`, `30fps`), `cartoon-3d-toon`, `cartoon-3d-short`, VieNeu `"Adam bựa"` (`1.15x`).
- `_template/` — Starter scaffold for new channels.

## Key Files Inside Each Pack
- `channel.yaml` — Canonical config read automatically by `lib/channels.py`, `tools/audio/build_episode_audio.py`, and `tools/qc/ship_episode.py`.
- `editorial-rules.md` — Hard channel visual, duration, sourcing, and CTA constraints.
- `tts_lexicon.json` / `mix_profile.json` / `assets/` — Phonetic replacements, LUFS targets, BGM beds, brand bumpers/stings.
- `profile-kit.md`, `strategy_state.yaml`, `daily_digest_log.json` — Publishing identity, active strategy rules/backlog, and dedup run history (`ky-chu-diem-tin`).

## CLI Workflows
- Scaffold channel: `.venv/bin/python tools/channels/new_channel.py <id> --name "<Name>" --platform youtube|tiktok`
- Stage & verify channel assets/tests: `.venv/bin/python tools/channels/sync_channels.py --stage-assets --run-tests`
