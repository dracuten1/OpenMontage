# Ink Theater examples

## `mocap-figure/` — the canonical runnable example

A self-contained SVG + GSAP composition: a pencil line **draws itself into a
stick figure**, which then walks / runs / dances / kicks / sits / waves using
**real CMU motion capture** (zero hand-tuning) via `InkPuppet.choreograph(...)`.

It bundles everything it needs (`ink-theater.js`, `ink-puppet.js`, `clips.js`,
`assets/patrickhand.ttf`) and can be opened directly via `index.html` or wrapped in an atelier project.

To reuse the engine in your own project, copy `ink-theater.js` (+ `ink-puppet.js`
and `mocap/clips.js` for characters, `assets/patrickhand.ttf` for handwriting)
into the project root — see `../README.md`.
