# Quy trình kỹ thuật chi tiết (rút ra từ các clip đã làm cho Kiên)

## Môi trường
- Remotion 4.0.250, chromium `/opt/pw-browsers/chromium`. `remotion.config.ts`: h264, crf 25 (bỏ crf khi
  `AUDIO_ONLY=1` để render wav).
- Render: concurrency 3 (máy 4 nhân), `--timeout=240000` tránh lỗi delayRender với ảnh lớn.
- Mạng cloud cần mở: `drive.usercontent.google.com` (tải Drive), `server.arcgisonline.com` (ảnh vệ tinh Esri),
  `elevenlabsusercontent.com` (tải voice), `huggingface.co`, `us.aws.cdn.hf.co`, `cdn-lfs.hf.co`,
  `cas-bridge.xethub.hf.co` (model Whisper, MODNet). Gói pip/npm mặc định được phép.

## Voice
- ElevenLabs gói free hay bận: tạo **cả kịch bản trong một lần**, rồi tách theo các khoảng lặng dài nhất thành N đoạn
  (`highpass`, `acompressor`, `atempo=1.12`). Đặt `DUR[]` đúng thời lượng từng đoạn, cảnh tối thiểu `MIN_SCENE`.
- Giọng Kiên thật: giữ tiếng gốc, `volume≈1.4` trong Remotion; cuối cùng loudnorm cả bản trộn.
- Cắt khoảng lặng phần Kiên nói: lấy mốc từ `chep-loi.py`, chia thành các đoạn `OffthreadVideo startFrom`, ánh xạ thời
  gian chữ và frame tách nền qua hàm `mapT()` / `srcFrame()` (xem `examples/TheGrand.gioi-thieu-can.tsx`). Tổng độ dài
  hook làm tròn lên **bội số phách** để phần sau vẫn cắt đúng phách.

## Chữ bật theo lời (kiểu clip Blanca)
- Chia lời thành **thẻ** 1–3 dòng: dòng nhỏ (Be Vietnam Pro 700, 72px) + dòng to (Montserrat 900, 110–200px, khối 3D
  9 lớp màu tối) + từ phụ serif nghiêng (Cormorant). Từ khoá (con số, cảm xúc) màu nhấn vàng đồng `#E7C987`.
- Mỗi từ vào đúng mốc Whisper: scale 1.5→0.93→1 trong 8 frame (back easing) + blur 12→0; thẻ ra khi thẻ sau tới
  (fade + scale 0.9 trong 5 frame).
- Thứ tự đọc từ trên xuống: từ đến sau mà nằm phía trên dòng trước sẽ đọc ngược → đặt sang bên (cạnh vai) dưới dòng to.
- Chữ sau người: dòng to đặt sát đỉnh đầu (y≈790 khi đầu ở y≈800) để đầu che một phần; Img người tách nền đè lên.

## Bay map
- Ảnh vệ tinh Esri ghép z13/z17, `MapCamera` keyframe; ranh/tuyến vẽ `DrawPath`; khối tháp theo hình chiếu bằng
  `Prism3D`, khoanh chạy viền `TraceZone`; giữ dòng ghi nguồn ảnh vệ tinh.
- Tên đường, ga, tuyến metro phải kiểm tra nguồn chính thức (vd Metro số 10 chạy theo Vành đai 2,5, dự kiến 2030).

## Ảnh tĩnh làm clip (khi chưa có footage)
- Ảnh ≥ 1500px ngang: phủ kín khung (`full`), lia ngang + đẩy nhẹ như gimbal.
- Ảnh nhỏ (< 1000px): đặt trong **khung card** rộng full ngang, nền là chính ảnh nhoè tối, tránh vỡ hình.
- Né watermark bằng chọn góc lia `fx` / zoom; bỏ ảnh collage nhiều ô, ảnh chụp mờ.

## Nhạc
- Kho: `assets/music` (bản gốc). Bản dựng cắt bass -6 dB @120 Hz, chuẩn -20 LUFS ở `public/music/` (tạo bằng
  `them-nhac.sh`). Bài có phách mạnh xen kẽ (vd Destiny: phách lẻ mạnh) → lưới U = 2 phách.
- Nhạc tạo mới khi cần: vidIQ `generate_music` (25 credit/bài, instrumental, đặt durationSeconds = độ dài clip).

## Lỗi đã gặp
- Chữ gradient/serif cắt dấu tiếng Việt → `lineHeight ≥ 1.25` + `paddingTop`.
- `ffmpeg -ss` trước `-i` lấy khung lệch keyframe khi soát → đặt `-ss` sau `-i` để chính xác.
- faster-whisper lỗi `av.open(metadata_errors)` → truyền mảng numpy (librosa 16 kHz) thay vì đường dẫn.
- Huggingface 429 (giới hạn IP chung) → tải thẳng `resolve/main/<file>` bằng curl, không qua API.
- ElevenLabs transcribe/voice-isolator không nhận video → dùng Whisper cục bộ.
