# Ký Chủ Điểm Tin — TikTok Profile & Publishing Kit (v3.0)

## 1. Thông tin kênh (Channel Identity)
- **Tên hiển thị (Display Name):** `Ký Chủ Điểm Tin`
- **Tuyến nội dung:** Giải mã 1 chủ đề Kinh tế – Công nghệ – Hạ tầng – Đời sống trong **65–95 giây** theo góc chạm sát sườn túi tiền và trải nghiệm người Việt
- **Chrome Profile đăng tải (TikTok Studio):** `Profile 2` (`Tuyên` / `nguyenleminhtuyen99@gmail.com`)
- **URL Upload:** `https://www.tiktok.com/tiktokstudio/upload`

---

## 2. Quy chuẩn Caption TikTok SEO v3.0 (`description_tiktok_final.txt`)

TikTok Search SEO 2026 đọc đồng thời **50–80 ký tự đầu caption**, **lời thoại 5 giây đầu**, **chữ trên màn hình**, và **3–4 hashtag**. Không viết caption kiểu bài tóm tắt báo chí 1.500 ký tự — giữ **tổng độ dài `200–350` ký tự**:

1. **50–80 ký tự đầu (Dòng 1 — Search Keyword + Hook):** Đặt đúng cụm từ khóa tìm kiếm chính + nghịch lý/hạn chót/con số mỏ neo ngay đầu dòng (vd: `"Thuế hộ kinh doanh trước 31/12: chạm mốc 1 tỷ sẽ đổi luật chơi thế nào?"`).
2. **1–2 câu ngắn (Dòng 2 — Nút thắt + CTA 3 giây):** Tóm gọn hệ quả sát sườn người Việt trong 1 câu, kết bằng **CTA phản xạ 3 giây** (hỏi trải nghiệm thật, chọn phe `1 hay 2` gắn tiền thật, hoặc nhắc gửi cho người thân — **cấm** câu hỏi kiểu bài thi chính sách dài dòng).
3. **Hashtags (Dòng 3):** Chọn **3–4 hashtag** đúng ngách tìm kiếm (luôn có `#KyChuDiemTin`, tối đa 4). **Cấm tuyệt đối** `#fyp`, `#foryou`, `#foryoupage`, `#xuhuong`.
4. **Pinned Comment mồi (Sau khi đăng xong):** Tự bình luận và ghim ngay 1 câu mồi ngắn (vd: *"Gõ 1 nếu bạn giữ vàng, 2 nếu giữ tiền mặt!"* hoặc *"Bạn đã kiểm tra trên eTax Mobile chưa?"*) để kéo 10 bình luận đầu trong 60 phút đầu.

### Mẫu khung chuẩn (`200–350` ký tự)
```text
[50–80 ký tự Từ khóa Search SEO + Hook nghịch lý / hạn chót / 1 con số mỏ neo]

[1 câu ngắn chạm trực tiếp túi tiền/rủi ro người Việt.] [CTA phản xạ 3 giây: hỏi trải nghiệm / chọn 1 hay 2 / nhắc gửi người thân]?

#TuKhoaChinh #ChuDe #VietNam #KyChuDiemTin
```

---

## 3. Chính sách đăng bài Fail-Closed (`tiktok_studio_upload.py`)
- Chỉ gọi đăng tự động lên `Profile 2` khi **100% QC gates** (`ship_episode.py` + `gate_c_verify.py` + Vision QA `qc/gate_c_frames/`) đều đạt `PASS`.
- Nếu video có cảnh AI photorealistic mô phỏng sự kiện công cộng (Google Flow / Gemini Video), bật công tắc **AI-generated content** của TikTok trong màn hình upload nếu cần tuân thủ AIGC (vẫn **không** đặt chữ `MINH HỌA AI` lên khung hình video).
- Nếu helper báo `AUTH_OR_CAPTCHA_BLOCKED` (chưa đăng nhập hoặc hiện CAPTCHA) hoặc `ACCESSIBILITY_UNAVAILABLE` (màn hình đang khóa), **dừng đăng ngay lập tức** — tuyệt đối không vượt CAPTCHA; giữ nguyên `renders/final.mp4` và `description_tiktok_final.txt` để owner đăng thủ công.
