---
name: skill-edit-mrkien
description: "Skill Edit MrKien — skill tổng dựng video cho Kiên Bán Nhà (môi giới BĐS), gộp toàn bộ kỹ năng đã huấn luyện. (1) Bay map / map flying: bản đồ vệ tinh, vẽ ranh dự án, ghim, tháp 3D, khoanh chạy viền, hạ tầng, metro, vành đai (baymapAI). (2) Giới thiệu căn / tour căn hộ: cắt đúng phách nhạc, chữ bật theo từng từ Kiên nói, chữ nằm sau người, dải dọc, khung lồng khói, whip sáng, zoom xuyên cửa (học từ video Blanca). (3) Trailer kiểu Marvel / epic, xen kẽ talking head với ảnh phối cảnh. Kèm kho 5 nhạc nền và luật trộn nhạc, logo Kiên Bán Nhà, script chép lời Whisper, tách nền MODNet, tải Drive file lớn, render -14 LUFS. Dùng khi Kiên nói: Skill Edit MrKien, edit video, dựng clip, làm video dự án, bay map, map flying, video bản đồ, giới thiệu căn, tour căn, review căn mẫu, clip theo nhạc / khớp beat, chạy chữ như clip mẫu, chữ sau người, trailer Marvel, video epic, chèn nhạc nền, đổi số điện thoại, đổi giọng, cắt khoảng lặng."
---

# Skill Edit MrKien

Xưng **"em – anh"**. Stack: **Remotion 4** (1080×1920, 30 fps) + ffmpeg + Python. Mọi video giao cho Kiên
đi qua `scripts/render-final.sh` (render → chuẩn hoá **-14 LUFS** → nén crf 27).

## 0. Chọn quy trình
| Kiên muốn | Đọc | Template chính |
|---|---|---|
| Phân tích vị trí, kết nối, hạ tầng, quy hoạch trên bản đồ | `references/bay-map/huong-dan-baymapai.md`, `mau-map-flying.md`, `mau-palm-river.md` | `core/MapFx.tsx`, `examples/ProjectFly.khuon-bay-map.tsx` (khuôn 7 cảnh theo config), `examples/SG3.bay-map-voice.tsx` |
| Tour căn, căn mẫu, clip theo nhạc, chữ chạy theo lời | `references/gioi-thieu-can/huong-dan-gioi-thieu-can.md`, `mau-blanca.md`, `shot-list.md` | `core/CanFx.tsx`, `examples/TheGrand.gioi-thieu-can.tsx` |
| Trailer epic kiểu Marvel, talking head xen phối cảnh | `references/marvel/huong-dan-marvel.md`, `ngu-phap-marvel.md`, `mau-xen-ke-talking-head-bds.md` | `core/MarvelTitle.tsx`, `Letterbox.tsx`, `BrandFlip.tsx`, `TextFx.tsx` |
| Chuyên gia nói thẳng camera (chính sách, tin tức), hiệu ứng Glass-blur, sửa câu nói nhầm | `references/chung/chuyen-gia-noi-glass.md` | `examples/NinhGiap.chuyen-gia-noi-glass.tsx` |
| Bất kỳ video nào | `references/chung/quy-tac-kien.md` (**bắt buộc**), `nhac-nen.md`, `quy-trinh.md`, `ban-do-skill-plugin.md` | `core/MusicBed.tsx`, `fonts.ts` |

## 1. Luật cứng (mọi video)
1. **Quy tắc Kiên** (`references/chung/quy-tac-kien.md`): không zoom/rung A-roll, **không chớp trắng toàn khung**,
   không icon neon, chữ không che mặt/miệng, vùng an toàn TikTok (trên 0–230, dưới 1440–1920, cột phải x940–1080
   y900–1440), voice -14 LUFS.
2. **Thương hiệu**: logo `assets/brand/logo-kien-ban-nha.png` góc trên phải (`top:70, right:24, width:400`), logo đã có
   số 0983 773 316. Số CTA mặc định **0983.773.316** (trừ khi Kiên đưa số khác cho clip).
3. **Nhạc nền luôn có**, chọn trong kho `assets/music` theo `nhac-nen.md`, dùng `<MusicBed>`: nhạc + bass **luôn nhỏ hơn
   giọng**, đầu nhỏ → sau to dần → CTA đẩy lên → **cuối gần ngắt nhạc**; cắt cảnh **đúng phách**; cao trào/drop của bài
   rơi vào CTA (`offsetForClimax` hoặc tự tính offset theo phách).
4. **Số liệu, chính sách** phải khớp tài liệu chủ đầu tư; chính sách có hạn → thêm dòng "theo chính sách CĐT tại thời
   điểm giao dịch"; ảnh phối cảnh → "Hình ảnh phối cảnh … mang tính minh hoạ".
5. **Không dùng watermark người khác**: né/cắt watermark House Now, kênh khác; chỉ học kỹ thuật từ video mẫu.
6. **Giấy phép model/nhạc**: chỉ dùng model cho phép thương mại (MODNet Apache-2.0, Whisper MIT). Nhạc "no copyright" →
   nhắc Kiên ghi nguồn ở mô tả.

## 2. Quy trình chung (chi tiết: `references/chung/quy-trinh.md`)
1. **Nguồn**: ảnh Kiên gửi trong chat, Drive (`scripts/tai-drive.sh` cho file lớn), tài liệu CĐT. Không truy cập được
   máy Kiên thì nói rõ và xin up Drive.
2. **Kịch bản + voice**: giọng Kiên thật, hoặc ElevenLabs (Adam `pNInz6obpgDQGcFmaJgB`, eleven_v4) tạo cả bài một lần rồi
   tách theo khoảng lặng; voice clone Voicestudio do Kiên tự xuất.
3. **Chép lời / mốc từng từ**: `scripts/chep-loi.py` (faster-whisper medium) → chữ bật theo lời, phụ đề, cắt khoảng lặng.
4. **Tách nền người** (chữ sau người): `scripts/tach-nen.py` (MODNet) → WEBP alpha, Img đè lên chữ theo frame.
5. **Nhạc**: `scripts/them-nhac.sh` (thêm bài + đo BPM), `scripts/beats.py`; dựng lưới phách `beatGrid` (CanFx) hoặc
   `snapToBeat` (MusicBed).
6. **Dựng Remotion**: copy `templates/core/*` vào `src/kien/` (CanFx vào `src/can/`), `loadFxFonts()` ở Root; mở ví dụ
   gần nhất trong `templates/examples/` làm khung. Kiểm tra `npm run typecheck`, xem still từng cảnh trước khi render.
7. **Render**: `./render-final.sh <CompId> <ten-file>` (concurrency 3, timeout 240000). Chỉ đổi tiếng → render audio
   `AUDIO_ONLY=1 npx remotion render <Comp> out/a.wav --codec=wav` rồi ghép vào hình cũ (nhanh hơn nhiều).
8. **Soát**: contact sheet, đo LUFS, in điểm cắt so với phách. Gửi `SendUserFile` (display render), commit + push.

## 3. Checklist giao
- [ ] Quy tắc Kiên đủ; không chớp trắng; chữ đủ dấu tiếng Việt (gradient/serif: `lineHeight ≥ 1.25`).
- [ ] Logo + SĐT đúng clip; CTA cuối.
- [ ] Có nhạc nền từ kho, nhỏ hơn giọng, cuối gần ngắt; cắt đúng phách; drop vào CTA.
- [ ] Không khoảng lặng thừa ở phần Kiên nói; chữ khớp từng từ.
- [ ] Không watermark người khác; có dòng minh hoạ/chính sách khi cần.
- [ ] -14 LUFS; render xong đã xem lại khung hình.
