# Ký Chủ Điểm Tin — Single Deep-Dive Playbook (v3.0)

Playbook biên tập và sản xuất tự động trọn gói cho tuyến **Phân Tích Chuyên Sâu 1 Chủ Đề** (Kinh tế – Công nghệ – Hạ tầng – Đời sống) trên kênh **Ký Chủ Điểm Tin** (`channels/ky-chu-diem-tin/`).

---

## 1. Phạm vi & Rubric Tự Chốt ĐÚNG 1 Chủ Đề Chuyên Sâu

Mỗi tập tập trung **DUY NHẤT 1 chủ đề/sự kiện** có đủ chiều sâu nguyên nhân – cơ chế – hệ quả, nhưng phải **dịch sang góc nhìn túi tiền, nỗi lo, sự bất công hoặc hạn chót sát sườn của người dân/chủ shop/người lao động Việt**. Mô hình tự chấm điểm các ứng viên theo 4 tiêu chí:

1. **Nghịch lý / Đảo chiều mạnh + 1 Con số mỏ neo dễ nhớ:** Sự kiện có bước ngoặt bất ngờ (mất tiền oan, đổi luật từ ngày X, hủy/lùi dự án, bẫy thủ tục) đi kèm 1 con số đối chiếu rõ ràng (làm tròn dễ nghe, tránh đọc dãy số chi chít).
2. **Chạm trực tiếp ví tiền / đời sống người Việt (Rule #8):** Hạn chót thuế/hóa đơn, phí phạt mới, nhà ở/chung cư, giá vàng/ngân hàng, sân bay/đi lại, AI/việc làm, lừa đảo công nghệ, thực thể quen thuộc (`VNeID`, `eTax`, `Viettel`, `VinFast`, `PNJ`, `ChatGPT`, `Outlook`).
3. **Mạch kể chuyện 3 hồi rõ ràng:** Hook chạm nỗi đau (`0–3.5s`) → Dữ kiện lõi & Cơ chế vận hành (`4–20s`) → **Re-hook bẻ lái (`20–25s`)** & Cú Twist/Đối chiếu (`25–55s`) → Tác động trực tiếp người Việt & CTA 3 giây (`55–85s`).
4. **Quy tắc loại trừ cứng (Anti-Patterns):**
   - **Cấm** ghép 3–5 tin rời rạc thành bản tin tổng hợp.
   - **Cấm** viết theo văn phong "thông cáo báo chí / văn phòng Chính phủ" (liệt kê ngày văn bản, tên mã gói thầu khô khan ở 15 giây đầu).
   - **Cấm** tin vĩ mô thuần túy thiếu sợi dây chạm đời sống; loại trừ showbiz, tin đồn chưa kiểm chứng.

---

## 2. Quy trình Tìm Nguồn & Vòng Lặp Bình Luận (Dual-Layer Sourcing)

### Bước 0 — Kiểm tra Vòng lặp Comment → Tập tiếp theo
- Đọc `comment_topic_backlog` trong `channels/ky-chu-diem-tin/strategy_state.yaml`.
- Nếu có mục `status: pending` được khán giả hỏi/nghi vấn nhiều (hoặc có diễn biến mới khớp câu hỏi từ tập trước), ưu tiên thẩm định và chọn làm chủ đề cho tập này.

### Lớp 1 — Seed cùng ngày (tùy chọn)
- Kiểm tra `mtime` của `/Users/tuyennguyen/.hermes/cron/output/news-daily/latest-vn.md` và `latest-world.md`. Chỉ đọc nếu cập nhật đúng ngày chạy (`YYYY-MM-DD`, `Asia/Ho_Chi_Minh`).

### Lớp 2 — 4-Tier Research & Analysis (`@kcdt-deep-researcher` + Fallback)
- **Tầng 1 (Ưu tiên — 0 token Antigravity, xoay vòng 3 Chrome profile cá nhân):**
  - Tạo `<scratch>/kcdt_research_prompt.txt` qua `tools/channels/kcdt_brief_context.py --write-prompt ...`, rồi gọi Skill Gemini Web **`@kcdt-deep-researcher`** (luôn bật `--task`):
    ```bash
    cd /Users/tuyennguyen/project/OpenMontage && /Users/tuyennguyen/project/OpenMontage/.venv/bin/python tools/analysis/gemini_web_search.py \
      --mode raw --task --skill kcdt-deep-researcher \
      --prompt-file <scratch>/kcdt_research_prompt.txt \
      --timeout 240 \
      --output <scratch>/gemini_research.md
    ```
  - Tự động xoay vòng `Default` (`tuyennguyenleminh`) → `Profile 2` (`nguyenleminhtuyen99`) → `Profile 5` (`dracuten`).
- **Tầng 2 (Fallback `agy-browser` MCP):** Mở `https://gemini.google.com/app` trên 3 profile cá nhân, gửi `@kcdt-deep-researcher` (`slowly: true`), chờ `button[aria-label='Stop response']` biến mất, trích qua `browser_extract_text(format="markdown")`, rồi `browser_detach_debugger`.
- **Tầng 3 (Fallback `agent-desktop`):** Chỉ xử lý hộp thoại OS/Chrome hoặc profile chưa nối extension (tuyệt đối không vượt CAPTCHA/login).
- **Tầng 4 (Headless Fallback):** Dùng `searxng_web_search` (`time_range="day"`) + `web_url_read` (hoặc `search_web` + đọc báo VN cấp 1: `vnexpress.net`, `thanhnien.vn`, `cafef.vn`, `tuoitre.vn`, `dantri.com.vn`, `baochinhphu.vn`).
- **Cổng Xác minh Bài Gốc Bắt Buộc (Mọi tầng):** Dùng `web_url_read` hoặc `curl -sL` đọc trực tiếp `>= 2` URL trong `source_urls` trước khi khóa `artifacts/fact_whitelist.json`.

---

## 3. Cho Phép Chạy Nhiều Lần Trong Ngày & Chống Trùng Lặp (Same-Day + 7 Ngày)

- **Slug động (`Asia/Ho_Chi_Minh`):** `projects/ky-chu-diem-tin/<topic-slug>-<YYYYMMDD>`.
- **Dedup:** Đọc toàn bộ `runs` 7 ngày qua + hôm nay trong `daily_digest_log.json` và thư mục `projects/ky-chu-diem-tin/`. Không trùng chủ đề đã phủ sóng (trừ khi tách **Phần 2** trả lời câu hỏi lớn hoặc có diễn biến đột phá mới trong 24h).

---

## 4. Kiến Trúc Phân Cảnh v3.0 (`65–95s` · `11–15` Cảnh Ngắn · Motion Cover)

> **Sweet spot bắt buộc:** Tổng thời lượng mục tiêu **`65–95 giây`** gồm **`11–15` cảnh ngắn (`4–8s`/cảnh)**, đổi visual beat mỗi **`2–3.5s`** qua `cueFrame`. Nếu nội dung quá dày, tách làm **Phần 1 (`70s`) + Phần 2 (`70s`)** thay vì dồn `130–160s`. Mật độ số liệu tối đa **`<= 2` con số / 10 giây**; mỗi cảnh hiển thị tối đa **`<= 25–35` từ** trên màn hình (tối đa 2 khối chữ/đồ họa).

1. **`S01` (`0–3.5s`) — Bright Motion Cover + Hook 15 Chữ:**
   - **Lời đọc (`0–3.5s`):** Tối đa **15 từ**, **0 hoặc 1 con số làm tròn**, đánh thẳng vào túi tiền/rủi ro/bất công cá nhân. Tuyệt đối không chào hỏi, không đọc 3–5 con số ở `S01`.
   - **Thị giác `t=0`:**
     - **Ưu tiên 1 (Chủ đề hạ tầng, chính sách, tài chính, công nghệ, đời sống):** Tạo clip **4–6s Google Flow (`Omni 1.2 Flash`)** (hoặc **Gemini Video** trước theo thứ tự skill, fallback Google Flow) có **hành động ngay từ frame 1** (cảnh đời thực/3D sa bàn sáng rõ, không quay lờ đờ tối đen, không chữ/logo). Đưa vào `SceneShell` qua `mediaBackdrop={{ src, scale: 1.16..1.24, transformOrigin: "42% 36%", brightness: 1.04, contrast: 1.08, loopDurationInFrames: 120..180, scrimStyle: "bright-cinema" }}`.
     - **Ưu tiên 2 (Chủ đề nhân vật thật / phiên tòa / chân dung):** KHÔNG dùng AI vẽ mặt người thật — dùng **ảnh báo chí thật cutout + mũi tên đỏ/vàng** hoặc **Blender 3D maquette** + nhân vật host (`channels/ky-chu-diem-tin/assets/characters/`).
     - **Bố cục `t=0`:** Chỉ hiển thị **1 Headline lớn (`2–5` từ, `>=68px`, 1 từ khóa highlight `#FFD100`/`#E11D2E`) + tối đa 1 con số mỏ neo**. **Cấm bìa đen 3 hộp KPI và bỏ hoàn toàn nhãn `MINH HỌA AI` / `<AiBadge />`.**
2. **Các cảnh thân bài (`S02..S(N-1)`, mỗi cảnh `4–8s`):**
   - Chia nhỏ từng ý (1 ý = 1 cảnh 4–8s, tối đa `25–35` chữ hiển thị, dùng từ khóa động `cueFrame` đồng bộ lời đọc).
   - **Re-hook bắt buộc ở giây `20–25`:** 1 cảnh ngắn `3–5s` bẻ lái (*"Nhưng cú lật thật sự nằm ở chi tiết này..."*) đổi nền sang tương phản (đỏ/đen) kèm tiếng `sub-drop` để giữ người xem qua mốc 30s.
   - Tận dụng **ảnh thật có ngữ cảnh**, **biểu đồ SVG đơn giản 1 thông điệp**, **Blender 3D / Flow B-roll**, hoặc **sprite nhân vật Host 2D** (`male_host_*` / `female_expert_*` trong `assets/characters/`) để phá vỡ cảm giác slide đọc tin.
3. **`SN` — CTA Phản Xạ 3 Giây + `<BrandBumper />` (`45 frames / 1.5s`):**
   - Kết video trong **4–5s** ở nhịp cao trào cuối bằng **CTA 3 giây** (trải nghiệm cá nhân / chọn phe `1 hay 2` gắn tiền thật / cảnh báo *"Gửi ngay cho người thân..."*), không hỏi kiểu bài thi chính sách.
   - `<BrandBumper />` (`45 frames` = `1.5s`) chỉ đặt ở cuối `SN`, không bao giờ đặt ở `from={0}`.

---

## 5. Chuẩn Kỹ Thuật Audio, TTS Tự Nhiên & Remotion

- **Voice & TTS tự nhiên:** Viết lời đọc theo văn nói tự nhiên; **loại bỏ** các phiên âm gượng gạo (`"Việt-nam E-lai"`, `"I-gờ-rúp"`, `"p-pồ"`, `"Ô-rát"`) bằng từ thuần Việt tương đương khi không cần đọc tên riêng tiếng Anh, hoặc giữ cách đọc tự nhiên mượt tai. Chèn khoảng lặng **`0.35s`** trước cú twist lớn.
- **BGM 3 hồi & SFX:** Dùng `tech-news-broadcast-bed.m4a` hoặc `data-and-systems.m4a`, phối 5 SFX chuẩn (`impact-cine.mp3`, `pop.mp3`, `swoosh-quick.mp3`, `transition-snap.mp3`, `transition-soft.mp3`) khớp chính xác từng `cueFrame` (`pop` khi số/highlight bật, `swoosh` khi đổi cảnh, `impact-cine` ở Hook và Re-hook `20–25s`).
- **Audio Lock CLI:**
  ```bash
  cd /Users/tuyennguyen/project/OpenMontage && PYTHONPATH=/Users/tuyennguyen/project/OpenMontage /Users/tuyennguyen/project/OpenMontage/.venv/bin/python tools/audio/build_episode_audio.py --project projects/ky-chu-diem-tin/<slug> --channel ky-chu-diem-tin --bgm tech-news-broadcast-bed.m4a --write-entry
  ```
- **Remotion Safe Zone v3.3:** Masthead `y: 0..264`, stage `y: 282..1450`, `x: 90..940`, subtitles `y: 1490..1605`, lower-third `y: 1468..1920`, `<BrandBumper />` `45` frames, không `<AiBadge />`.
- **Ship & Gate C:** Chạy `tools/qc/ship_episode.py --project projects/ky-chu-diem-tin/<slug> --comp <slug>-FINAL` và kiểm tra toàn bộ PNG trong `qc/gate_c_frames/` bằng `read_file` trước khi đăng.

---

## 6. Đăng Bài, Pinned Comment Mồi & Vòng Lặp Tối Ưu (`strategy_state.yaml`)

1. Sau khi đăng thành công lên `Profile 2`, **tự ghim ngay 1 Pinned Comment mồi** (câu hỏi trắc nghiệm 1 chữ cái hoặc ý kiến gây tranh luận nhẹ) để kích hoạt comment trong 60 phút đầu.
2. Đọc `channels/ky-chu-diem-tin/strategy_state.yaml` trước mỗi tập; tuân thủ `active_rules` (`CHG-20261206-01..04`) và cập nhật `comment_topic_backlog` khi sản xuất phần nối tiếp.
3. Revert 1 lệnh khi cần qua `tools/analytics/tiktok_strategy_analyzer.py revert --channel ky-chu-diem-tin --target <id> --reason "..."`.
