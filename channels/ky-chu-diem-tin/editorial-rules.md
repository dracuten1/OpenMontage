# Ký Chủ Điểm Tin — Channel Editorial & Visual Contract (v3.0)

- **Platform:** TikTok (`1080x1920`, 9:16, 30 fps)
- **Playbook / Theme:** `archival-editorial` / `ky-chu-diem-tin` (Bright Motion Cover + Swiss Editorial Split)

## Visual & Safe Zone Rules (TikTok Safe Zone v3.3)

1. **Palette & Compact Framing:** Broadcast Carbon `#0B0C0E` compact masthead (`y: 0..264`) & cinema lower-third (`y: 1468..1920`) framing a Swiss Gallery `#F5F5F2` stage (or bright `layoutMode="full-bleed"` with `scrimStyle="bright-cinema"`), accented by Signal Red `#E11D2E`, Signal Yellow `#FFD100`, and Signal Orange `#FF5500` with 12fps 35mm film grain.
2. **Typography & Screen Density:** `Barlow Condensed` (headings/numbers) + `Plus Jakarta Sans` / `Be Vietnam Pro` (body/captions). Minimum font size `24px` (`27px` labels); headlines `58–82px`. Keep **<= 25–35 displayed words per scene** (max 2 graphic/text blocks — no stacked card walls).
3. **Safe Zones:** Core content stays within `y: 282..1450`, `x: 90..940` (`maxW: 850`, right rail `>= 140px`). Subtitles sit borderless in `y: 1490..1605` (`42–45px` bold, `<= 2` lines, 3–6 words per cue, numbers highlighted in `#FFD100`).
4. **Bright Motion Cover & 3-Second Hook (`S01`):**
   - Frame `t=0` MUST be bright, high-contrast, and visually readable at a glance: **only 1 punchy headline (`2–5` words, 1 highlighted keyword) + max 1 anchor number** (or 1 red callout). **BAN pitch-black 3-box KPI dashboard covers.**
   - Prefer a **4–6s motion video backdrop** (`mediaBackdrop` with `scrimStyle="bright-cinema"`, watermark-cropped `scale: 1.16–1.24`, `transformOrigin: "42% 36%"` or `"18% 18%"`, `<OffthreadVideo muted />` via Google Flow `Omni 1.2 Flash` or Gemini Video) showing immediate action from frame 1 — or a bright real-photo cutout / Blender 3D flyover for real-person/courtroom topics.
   - Spoken hook in `S01` (`0–3.5s`): **<= 15 words** and **0 or at most 1 rounded number** hitting personal money, risk, or unfairness directly.
   - `<BrandBumper />` plays **only at the end (outro)** and is capped at **`45 frames` (`1.5s`)**.
5. **Sourcing & Disclosure Policy (No `MINH HỌA AI` Badge):**
   - Prefer verified press photos (`source_photo_gate.py`) with `NGUỒN: ...` / `ẢNH TƯ LIỆU <year>` badges and 3D renders labeled `MÔ PHỎNG 3D`.
   - **Do NOT render `MINH HỌA AI` or `<AiBadge />` overlays** on any scene or cover in `ky-chu-diem-tin`.
   - Never generate AI synthetic faces/deepfakes of real people or real courtroom scenes (use real press photo cutouts or metaphorical motion B-roll instead; enable TikTok's native AIGC disclosure toggle when publishing photorealistic AI scenes of public events).
   - No `1px` bordered card-itis, no stacked multi-card text walls, no toast subtitle boxes, and no `·` middots.
6. **TikTok Search SEO & Short Caption:** `200–350` chars total; first `50–80` chars carry the exact search keyword + paradox hook; `3–4` relevant niche hashtags (max 4; never `#fyp` / `#foryou`); end with a 3-second comment/share prompt + immediately post 1 Pinned Comment bait after upload.
7. **Sweet-Spot Duration & Visual Rhythm (`65–95s`):**
   - Target **`65–95s`** total runtime (**`11–15` fast scenes**, **`4–8s` per scene**, visual beat updates every **`2–3.5s`** via `cueFrame`). If a topic has enough depth for >95s, split into **Part 1 (`65–85s`) + Part 2 (`65–85s`)** rather than cramming a `130–160s` monologue.
   - Keep spoken sentences `<= 140` chars, **<= 2 numbers per 10s** (round/contrast numbers cleanly instead of reciting 5-digit decimals), insert a **mandatory Re-hook at `20–25s`**, and insert a **`0.35s` dramatic pause** before the main twist.
8. **CTA phản xạ 3 giây gắn đời sống người Việt (Visceral 3-Second Vietnamese CTA):**
   - Mọi câu kết phải kéo người xem bình luận hoặc chia sẻ trong **3 giây** mà không cần suy nghĩ như "đề thi chính sách": ưu tiên **(a)** trải nghiệm thật (*"Chỗ bạn có đang gặp cảnh này không?"*), **(b)** chọn phe 1 hay 2 gắn túi tiền thật (*"Bạn chọn giữ vàng hay gửi tiết kiệm? Gõ 1 hoặc 2"*), hoặc **(c)** cảnh báo gửi người thân (*"Gửi ngay cho người thân sắp bay / sắp kê khai thuế trước 31/12"*). Kèm **1 Pinned Comment mồi** ngay khi đăng.
