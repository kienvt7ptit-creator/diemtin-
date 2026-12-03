# Kho nhạc nền & luật trộn nhạc (clip bay map)

Kiên cung cấp 5 bài nhạc nền cinematic (bản gốc trong `assets/music/`). Bản dùng để dựng nằm ở
`video/remotion/public/music/`: đã **cắt bass -6 dB ở 120 Hz** và **chuẩn hoá -20 LUFS** để mức nhạc
giữa các bài đồng đều và bass không đè giọng. Thêm bài mới: chạy `scripts/them-nhac.sh <file.mp3> <ten>`.
`public/music/` không đưa lên git. Máy mới chưa có thư mục này thì tạo lại bằng:
`for f in skills/baymapai/assets/music/*.mp3; do skills/baymapai/scripts/them-nhac.sh "$f" "$(basename "$f" .mp3)"; done`

## Luật trộn của Kiên (bắt buộc)
1. **Nhạc và bass luôn nhỏ hơn giọng.** Khi có giọng, nhạc thấp hơn giọng khoảng 10–14 dB.
2. **Đầu nhỏ, sau to dần.** Vào clip nhạc nhỏ (~0.10), to dần (~0.20) tới trước đoạn kết.
3. **Khoảng nghỉ giữa câu** nhạc nhích lên (×1.6) để lấp chỗ trống, có giọng thì hạ lại (×0.75).
4. **Đoạn kết/CTA** đẩy nhạc lên (0.38 nếu không còn giọng, 0.26 nếu vẫn đọc).
5. **Cuối clip gần ngắt nhạc:** tụt nhanh xuống gần im (0.06) trong khoảng 0.35 s, rồi tắt hẳn, không fade dài.
6. **Hợp beat thì tốt nhất:** đặt điểm cắt cảnh, chữ đập, SFX boom vào phách bằng `snapToBeat()`;
   canh **cao trào của bài rơi đúng lúc CTA** bằng `offsetForClimax()`.
7. Sau khi render, chuẩn hoá cả bản trộn về -14 LUFS (`render-final.sh` đã làm).

Tất cả các luật trên đã nằm sẵn trong `templates/MusicBed.tsx`, chỉ cần truyền các đoạn có giọng và mốc CTA.

## Danh mục
| Mã (`TRACKS.`) | Bài | Dài | BPM | Tính chất / đường năng lượng | Hợp với clip |
|---|---|---|---|---|---|
| `lastHero` | The Last Hero | 2:21 | 95.7 | Mở tối, 25 s bùng mạnh, **cao trào 63 s** (to nhất), lặng dần từ 110 s | Dự án lớn, hùng tráng: đại đô thị, khu đô thị biển, mở bán lớn |
| `ascension` | Ascension | 2:30 | 99.4 | Mở rất nhẹ, phách vào 8.2 s, leo đều tới **45 s rồi giữ đỉnh** tới 125 s | Clip dài 60–90 s cần lên đều: hạ tầng, quy hoạch, kết nối vùng |
| `liberation` | Lux-Inspira – Liberation | 2:15 | 95.7 | Cảm xúc, piano + dây, lên dần từ 15 s, **ổn định đỉnh từ 70 s** | Căn hộ cao cấp, sống xanh, câu chuyện khách hàng |
| `destiny` | Amir Marcus – Destiny | 1:57 | ~81 (máy đo 161, là nhịp đôi) | Có nhịp ngay từ 0.4 s, nghỉ ngắn ở 49–54 s, **drop 55 s**, cuối 105 s tắt | Clip ngắn 30–60 s cần cuốn ngay từ đầu, TikTok/Reels |
| `miracle` | Roman P – Miracle | 2:06 | 103.4 | Nhẹ, đều, ít cao trào (bản gốc nhỏ: -20 LUFS), nhích lên ở 102 s | Lifestyle, tiện ích, căn mẫu, nhịp chậm, giọng đọc nhiều |

Gợi ý nhanh: hùng tráng chọn `lastHero`/`ascension`, cảm xúc chọn `liberation`, cuốn nhanh chọn `destiny`, nhẹ nhàng chọn `miracle`.
Không lặp một bài cho hai clip liền nhau của cùng dự án.

## Dùng trong composition
```tsx
import { MusicBed, TRACKS, offsetForClimax, snapToBeat } from "./kien/MusicBed";

const T = TRACKS.lastHero;
const CTA = starts[6];                       // giây bắt đầu cảnh CTA
const OFF = offsetForClimax(T, CTA);         // cao trào rơi đúng CTA
// điểm cắt cảnh khớp phách (mỗi 2 phách): const cut = snapToBeat(starts[3], T, OFF, 2);

<MusicBed track={T} offset={OFF} ctaAt={CTA}
  voice={DUR.map((d, i) => ({ from: starts[i], to: starts[i] + d }))} />
```
- Nếu `offset + thời lượng clip > T.dur` thì chọn bài dài hơn hoặc bớt offset (nhạc hết sớm là lỗi).
- Clip ngắn hơn 40 s với bài mở chậm (`ascension`, phách vào 8.2 s): nên có offset ≥ 8 để vào phách ngay.
- Bỏ `pad.wav` khi đã dùng MusicBed. SFX (whoosh/boom) đặt ở mốc `snapToBeat` để đập cùng nhạc.

## Bản quyền
Các bài do Kiên cung cấp, đều là nhạc nền dạng "free/no copyright" trên YouTube. Một số tác giả
(như Lux-Inspira, Roman P) yêu cầu ghi nguồn. Khi đăng thì ghi tên bài và tác giả ở mô tả video.
