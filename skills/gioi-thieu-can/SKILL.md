---
name: gioi-thieu-can
description: Dựng clip "giới thiệu căn" (house/apartment tour) 25–45 s dọc 9:16 cho Kiên Bán Nhà, kiểu TikTok môi giới cao cấp. Hook có người với chữ bật từng từ khối 3D, rồi tour từng phòng bằng shot gimbal cắt đúng phách nhạc, chuỗi cận cảnh khung lồng khói mỗi phách, chuyển cảnh dải dọc, whip sáng, zoom xuyên cửa vòm, light leak, cảnh đêm mở và kết. Học từ video Blanca City. Dùng khi Kiên nói: giới thiệu căn, tour căn, review căn mẫu, quay căn hộ/biệt thự/nhà phố, clip căn mẫu theo nhạc, edit footage căn khớp beat, làm giống video Blanca.
---

# Giới thiệu căn — clip tour căn khớp nhạc

Xưng **"em – anh"**. Tài liệu:
- `references/mau-blanca.md` — **phân tích video mẫu theo từng giây và từng phách**: vì sao khớp nhạc,
  độ dài shot theo phách, 9 hiệu ứng GC1–GC9, thông số chữ. **Đọc trước khi dựng.**
- `references/shot-list.md` — danh sách shot cần quay, cách quay gimbal, ánh sáng.
- `templates/CanFx.tsx` — Remotion: `beatGrid` (lưới phách), `KineticWords` (GC1 chữ bật từng từ, chữ sau
  người), `StripReveal` (GC4 dải dọc), `SmokeInset` (GC5 khung lồng khói), `WhipBright` (GC3 lia nhanh + cháy
  sáng), `ZoomThrough` (GC6/GC7 zoom blur xuyên), `LightLeak` (GC8), `LensStreak` (GC9), `SoftMark` (watermark
  viết tay mờ).
- Nhạc nền: kho của baymapAI (`baymapai/references/nhac-nen.md`, `MusicBed`). Clip tour căn cần nhạc
  **có nhịp rõ 95–130 BPM**: `destiny` (cuốn ngay), `lastHero`, `ascension`; hoặc bài TikTok trending Kiên gửi.

## 1. Khung clip (30–35 s)
| Đoạn | Phách (≈) | Nội dung | Hiệu ứng |
|---|---|---|---|
| Hook | 0–8 | Kiên trong khung cảnh dự án nói 1 câu giới thiệu | GC1 chữ bật từng từ; GC2 (tuỳ chọn) |
| Mở màn | 8–14 | Cảnh đêm/flycam toàn dự án | GC3 → GC4 strip reveal |
| Tour chính | 14–26 | 3 shot không gian chung, 4 phách/shot | Cắt thẳng trên phách |
| Dồn nhịp | 26–30 | 4–5 cận cảnh vật liệu/decor, 1 phách/shot | GC5 khung lồng khói |
| Tour tiếp | 30–56 | Thang, ban công, phòng ngủ, phòng trẻ, master, tắm; 2–4 phách/shot | GC6/GC7 qua cửa, GC3, GC8 xen kẽ |
| Kết | 56–64 | Cận decor → cảnh đêm mở màn lặp lại | GC4 → GC9; CTA Kiên |

## 2. Luật khớp nhạc (bắt buộc)
1. Đo nhạc trước: `librosa.beat.beat_track` → BPM + phách đầu (xem `baymapai/scripts/them-nhac.sh`). Tạo
   `const B = beatGrid(bpm, firstBeat)`.
2. **Mọi điểm cắt = `B.f(n)`**. Độ dài shot là bội số phách: 4 (thở), 2 (chuyển), 1 (dồn). Không để shot lẻ phách.
3. Chuyển cảnh có hiệu ứng: điểm giữa hiệu ứng nằm đúng phách; dài 6–12 frame.
4. Đoạn dồn 1 phách/shot đặt vào **đầu câu nhạc thứ 3 hoặc 4** (sau khoảng 24–32 phách), 4–5 shot rồi thở lại.
5. Hướng chuyển động nối tiếp: shot đẩy vào thì shot sau cũng đẩy vào hoặc trượt cùng hướng.
6. Nhạc liền mạch, không cắt nhạc giữa chừng. Hook có giọng thì nhạc nhỏ hơn giọng (luật MusicBed). Cuối clip
   kết đúng một phách mạnh rồi gần ngắt.

## 3. Quy trình
1. Nhận footage của Kiên (Drive/upload). Xem contact sheet, phân loại: rộng / trung / cận / có người / đêm.
2. Chọn nhạc, đo phách, dựng **bảng shot theo phách** (shot nào, phách bắt đầu, số phách, chuyển cảnh).
3. Hook: tách người (media-use remove background / rembg từng frame) nếu cần chữ sau người. Chữ theo lời
   thoại: phiên âm (ElevenLabs transcribe) để lấy mốc từng từ.
4. Dựng Remotion: `OffthreadVideo` cho từng shot, `startFrom` chọn đoạn đẹp nhất, bọc hiệu ứng `CanFx`.
5. Màu: cân trắng về kem, đẩy nhẹ cam ở highlight; cảnh đêm ấm. Áp đồng nhất mọi shot.
6. Logo Kiên Bán Nhà góc trên phải; CTA cuối: tên, SĐT.
7. Render (`render-final.sh`), soát contact sheet và kiểm tra **cắt trúng phách** (in danh sách điểm cắt so với phách).

## 4. Quy tắc của Kiên
- Không chớp trắng toàn khung; whip chỉ cháy sáng ≤ 55%.
- Không zoom/rung A-roll khi Kiên nói (hook); hiệu ứng chỉ ở chuyển cảnh và B-roll.
- Số liệu (diện tích, giá, chính sách) phải khớp tài liệu chủ đầu tư.
- Chỉ học kỹ thuật từ video mẫu, không dùng lại cảnh, nhạc, thương hiệu của người khác.

## 5. Checklist
- [ ] 100% điểm cắt nằm trên phách (lệch ≤ 1 frame); shot dài bội số phách.
- [ ] Có đoạn dồn 1 phách/shot; mở và kết bằng cùng một cảnh đẹp nhất.
- [ ] Không shot đứng yên; hướng chuyển động nối tiếp.
- [ ] Chữ hook đủ dấu tiếng Việt, khớp lời; không chớp trắng.
- [ ] Logo + CTA Kiên; nhạc ghi nguồn nếu cần.
