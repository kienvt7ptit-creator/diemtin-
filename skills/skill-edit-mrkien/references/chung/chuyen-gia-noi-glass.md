# Chuyên gia nói + Glass-blur (học từ clip Ninh Giáp – chính sách Seasons Garden)

Mẫu: `templates/examples/NinhGiap.chuyen-gia-noi-glass.tsx`.

## Bố cục
- A-roll giữ nguyên (không zoom), cắt khoảng lặng > 0.38 s theo mốc Whisper, có thể tăng tốc toàn clip (`RATE = 1.15`: `playbackRate` cho video, `atempo` cho voice đã ghép sẵn).
- Thẻ kính (`GlassCard`) đặt vùng ngực `top 1040`, không che mặt; dòng chữ chỉ hiện khi tới mốc từ (thẻ nở dần, không để thẻ trống).
- B-roll kính (`GlassBroll`): nền ảnh làm nhoè SẴN bằng PIL (`ng/bg_*.jpg`, nhanh gấp đôi so với CSS blur), ảnh nét trong khung kính bo 32.
- Chuyển cảnh `GlassWipe`: tấm kính nghiêng quét ngang 16 frame (backdrop-filter blur 42px).
- Bật chữ nhẹ: scale 1.1→1 trong 8 frame, gap 10 để không chồng dòng.

## Sửa câu nói nhầm bằng giọng thật
1. Mốc âm tiết: Whisper từng cửa sổ ngắn + đường bao RMS 10 ms để tìm điểm cắt.
2. Ghép mảnh (fade 8 ms) mượn âm tiết từ chỗ khác (vd "hai" từ "thứ hai", "năm" từ "năm 2019"), thử nhiều phương án và cho Whisper nghe lại, chọn phương án đọc đúng.
3. Hình đoạn đó PHỦ B-roll (ảnh thông báo chính thức) để không lộ khẩu hình.
4. Chữ trên màn hình luôn theo tài liệu CĐT, không theo lời nói nhầm.

## Lưu ý tốc độ render
backdrop-filter rất nặng trên máy 4 nhân (~1 khung/0.6 s). Hạn chế số lớp kính cùng lúc; nền nhoè làm sẵn.
