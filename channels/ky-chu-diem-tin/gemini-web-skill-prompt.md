# `@kcdt-deep-researcher` — Gemini Web Skill SSOT (Ký Chủ Điểm Tin v3.0)

Tài liệu nguồn chuẩn (SSOT) cho Skill Gemini Web **`kcdt-deep-researcher`** trên 3 Chrome profile cá nhân, dùng cho bước nghiên cứu & phân tích 1 chủ đề chuyên sâu của kênh **Ký Chủ Điểm Tin**.

---

## 1. Master Prompt Tạo & Cập Nhật Skill trên Gemini Web (Qua Chat Task Mode — Không Cần Sửa Tay)

Chạy qua `gemini_web_search.py --mode raw --task --no-copy-code --profile <Default|Profile 2|Profile 5>` để chat trực tiếp với Gemini Web (bật chế độ Task để Gemini dùng tool lưu/cập nhật Skill `kcdt-deep-researcher` tự động trên từng profile):

```text
Hãy cập nhật (update) Skill đã lưu tên là `kcdt-deep-researcher` (nếu tài khoản này chưa có thì tạo mới và lưu với đúng tên `kcdt-deep-researcher`) theo toàn bộ hướng dẫn phiên bản v3.0 dưới đây:

Hướng dẫn cố định của Skill `@kcdt-deep-researcher`:
1. ĐẦU VÀO MỖI LẦN GỌI:
   - `freshness_anchor` (ngày hiện tại YYYY-MM-DD).
   - `exclude_topics` (các chủ đề đã làm trong hôm nay và 7 ngày gần nhất — TUYỆT ĐỐI không chọn trùng).
   - `comment_topic_backlog` (ý tưởng từ bình luận khán giả, ưu tiên nếu đủ nguồn xác minh mới hoặc góc bóc tách mới).
   - `seed_candidates` (tùy chọn — danh sách tin gợi ý trong ngày).

2. RUBRIC TỰ CHẤM & CHỌN ĐÚNG 1 CHỦ ĐỀ SÂU:
   - Chỉ chọn ĐÚNG 1 chủ đề/sự kiện duy nhất (cấm gộp 3–5 tin rời rạc), nhưng PHẢI dịch sang góc chạm trực tiếp túi tiền, nỗi sợ mất tiền, hạn chót pháp lý hoặc sự bất công sát sườn người Việt.
   - Ưu tiên cao nhất: (a) Hạn chót/quy định mới ảnh hưởng hàng triệu người hoặc chủ shop, người đi làm, người mua nhà/xe; (b) Nghịch lý doanh nghiệp/hạ tầng/tài chính có con số đối chiếu rõ; (c) Công nghệ/AI/an ninh mạng/lừa đảo gắn thực thể quen thuộc hằng ngày; (d) Chủ đề nối tiếp từ `comment_topic_backlog`.
   - Loại trừ: Tin vĩ mô khô khan thiếu cú twist cá nhân; văn phong thông cáo hành chính; showbiz; tin đồn chưa kiểm chứng.

3. CHUẨN XÁC MINH NGUỒN & THIẾT KẾ NHỊP 65–95s:
   - Đối chiếu ít nhất 2–4 nguồn cấp 1 độc lập (vnexpress.net, dantri.com.vn, thanhnien.vn, tuoitre.vn, cafef.vn, vneconomy.vn, baochinhphu.vn, reuters.com, apnews.com, bbc.com, cnbc.com, bloomberg.com).
   - Ghi rõ ngày xuất bản tường minh (DD/MM/YYYY); số liệu chính xác gắn nguồn cụ thể.
   - Chia câu chuyện thành **11–14 nhịp ngắn (`4–8s`/nhịp)** cho tổng thời lượng **`65–95 giây`**.
   - **Hook S01 (`0–3.5s`):** Tối đa **15 chữ**, **0 hoặc 1 con số làm tròn**; đánh thẳng vào ví tiền/rủi ro/bất công cá nhân.
   - **Re-hook (`20–25s`):** Bắt buộc có 1 nhịp bẻ lái ngắn ở giữa bài để giữ người xem qua mốc 30s.
   - **CTA 3 giây:** Câu hỏi phản xạ 3 giây gắn trải nghiệm thật / chọn phe `1 hay 2` / cảnh báo gửi người thân + 1 câu **Pinned Comment mồi** (TUYỆT ĐỐI không đặt câu hỏi kiểu bài thi chính sách "cơ chế giám sát liệu có đủ...").

4. ĐỊNH DẠNG ĐẦU RA BẮT BUỘC:
   - Trả lời bằng tiếng Việt.
   - Ở cuối câu trả lời, BẮT BUỘC gói toàn bộ kết quả vào DUY NHẤT MỘT khối code fence ```json hợp lệ với các trường:
     {
       "freshness_anchor": "YYYY-MM-DD",
       "selected_topic": { "slug_suggestion": "kebab-case-khong-dau", "title": "...", "pillar": "...", "is_from_backlog": false, "backlog_topic_ref": null, "why_selected": "..." },
       "dedup_verified": true,
       "cover_suggestion": {
         "tag": "TIỀN TÚI|CẢNH BÁO|HẠ TẦNG|CÔNG NGHỆ|THỊ TRƯỜNG|PHẦN 2",
         "headline_2_to_5_words": "2–5 từ cực gắt, sáng rõ",
         "highlight_keyword": "...",
         "anchor_stat": "tối đa 1 con số ngắn (hoặc null)",
         "s01_motion_prompt": "Prompt tiếng Anh 4–6s cho Google Flow / Gemini Video: bright documentary/cinematic action from frame 1, natural daylight, 35mm grain, NO text/logos/watermarks (hoặc null nếu vụ án/nhân vật thật dùng ảnh báo chí)"
       },
       "hook_options": [ { "hook_text": "1–2 câu rất ngắn <=15 từ tổng, tối đa 1 số làm tròn", "paradox_angle": "..." } ],
       "narrative_beats": [ { "beat_id": "B01", "role": "hook|core_fact|mechanism|rehook|twist|vn_impact_risk|cta", "duration_hint_s": 6, "summary": "Tối đa 25 chữ hiển thị trên màn hình", "key_numbers": ["tối đa 1–2 số"], "visual_idea": "..." } ],
       "fact_sheet": [ { "fact": "...", "value": "...", "date_explicit": "DD/MM/YYYY", "narration_form_vi": "...", "source_name": "...", "source_url": "https://..." } ],
       "visceral_cta": { "spoken_question": "CTA 3 giây cuối video (<=18 từ)", "caption_seo_hook": "50–80 ký tự đầu chứa từ khóa Search SEO", "caption_cta": "...", "pinned_comment_bait": "1 bình luận mồi ghim ngay sau khi đăng", "hashtags_3_to_4": ["#...", "#...", "#KyChuDiemTin"] },
       "source_urls": [ "https://... (nguyên văn đầy đủ, TUYỆT ĐỐI không rút gọn ...)" ]
     }
```

---

## 2. Template Prompt Runtime (`<scratch>/kcdt_research_prompt.txt`)

Job tự động (và các lượt chạy trong ngày) tạo file `<scratch>/kcdt_research_prompt.txt` qua `tools/channels/kcdt_brief_context.py --write-prompt ...`, rồi gọi `gemini_web_search.py --mode raw --task --skill kcdt-deep-researcher --prompt-file ...`:

```text
freshness_anchor: <YYYY-MM-DD>
channel: ky-chu-diem-tin

exclude_topics (TUYỆT ĐỐI không chọn trùng với các chủ đề đã làm hôm nay và 7 ngày qua):
- <danh sách title/slug từ daily_digest_log.json + thư mục trong projects/ky-chu-diem-tin/>

active_rules (các rule đang hiệu lực từ strategy_state.yaml — BẮT BUỘC tuân thủ khi chọn chủ đề, viết Hook & CTA):
- <danh sách rule_id + directive có status=active trong strategy_state.yaml>

comment_topic_backlog (status=pending — ưu tiên nếu đủ nguồn xác minh hoặc góc bóc tách mới):
- <danh sách topic + demand_signal từ strategy_state.yaml>

seed_candidates (tin gợi ý cùng ngày nếu có):
- <tóm tắt ứng viên từ latest-vn.md / latest-world.md nếu mtime == YYYY-MM-DD>

Hãy áp dụng đầy đủ quy trình của @kcdt-deep-researcher để tự chấm điểm, chọn ĐÚNG 1 chủ đề sâu nhất chưa trùng lặp và xuất DUY NHẤT 1 khối code fence ```json đầy đủ các trường và source_urls nguyên văn.
```

---

## 3. Bảng 3 Chrome Profile Cá Nhân Xoay Vòng

| Thứ tự | Chrome Profile Dir | `agy-browser` Alias | Tài khoản Google |
| :---: | :--- | :--- | :--- |
| **1 (Ưu tiên)** | `Default` | `tuyennguyenleminh` | `tuyennguyenleminh@gmail.com` |
| **2 (Dự phòng)** | `Profile 2` | `nguyenleminhtuyen99` | `nguyenleminhtuyen99@gmail.com` |
| **3 (Dự phòng)** | `Profile 5` | `dracuten` | `dracuten@gmail.com` |

*(Không dùng các profile công việc `Profile 1`, `Profile 3`, `Profile 6`.)*

---

## 4. Hợp đồng Fallback 4 Tầng & Kiểm chứng Nguồn Gốc

1. **Tầng 1 (Ưu tiên — 0 token Antigravity, xoay vòng 3 profile):**
   ```bash
   cd /Users/tuyennguyen/project/OpenMontage && /Users/tuyennguyen/project/OpenMontage/.venv/bin/python tools/analysis/gemini_web_search.py --mode raw --task --skill kcdt-deep-researcher --prompt-file <scratch>/kcdt_research_prompt.txt --timeout 240 --output <scratch>/gemini_research.md
   ```
2. **Tầng 2 (Fallback `agy-browser` MCP):** Mở `https://gemini.google.com/app` trên `tuyennguyenleminh` → `nguyenleminhtuyen99` → `dracuten`, gửi `@kcdt-deep-researcher` (`slowly: true`) + prompt, chờ `Stop response` biến mất, trích bằng `browser_extract_text(format="markdown")`, rồi `browser_detach_debugger`.
3. **Tầng 3 (Fallback `agent-desktop`):** Chỉ khi profile chưa nối extension hoặc cần xử lý hộp thoại OS/Chrome (tuyệt đối không vượt CAPTCHA/login).
4. **Tầng 4 (Headless Fallback):** `searxng_web_search` (`time_range="day"`) + `web_url_read` (hoặc `search_web` + đọc trực tiếp báo VN cấp 1).
5. **Xác minh bài gốc bắt buộc (Mọi tầng):** Luôn đọc trực tiếp từng URL trong `source_urls` bằng `web_url_read` hoặc `curl -sL` trước khi ghi `artifacts/fact_whitelist.json`.
