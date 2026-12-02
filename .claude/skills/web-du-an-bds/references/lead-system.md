# Hệ thống Lead số (miễn phí, ~10 phút cài đặt)

```
Khách điền form (trang chủ / form nhỏ trong bài)
   │  kèm: trang vào đầu, utm_source/medium/campaign, referrer, bài đang đọc
   ▼
Google Apps Script (integrations/lead-apps-script.gs)
   ├─► Google Sheet tab "Leads"  (cột Trạng thái / Người chăm để theo dõi)
   ├─► Telegram báo ngay cho chuyên viên/nhóm
   └─► chống trùng số trong 10 phút, chặn bot (ô ẩn)
Màn hình cảm ơn ► nút "Mở Zalo" + nội dung soạn sẵn để khách gửi luôn
GA4 ► sự kiện generate_lead, click_call, click_zalo
```

## Bước 1 — Google Sheet + Apps Script
1. Tạo Google Sheet mới (vd "Leads – <tên dự án>").
2. Tiện ích mở rộng → Apps Script → xoá code mẫu → dán toàn bộ `integrations/lead-apps-script.gs` → Lưu.
3. Chạy hàm `testLead` 1 lần (nút ▶) → cấp quyền → sheet "Leads" xuất hiện 1 dòng thử.
4. Triển khai → Triển khai mới → loại **Ứng dụng web** → Thực thi với: **Tôi** → Ai có quyền truy cập: **Bất kỳ ai** → Triển khai.
5. Copy URL `https://script.google.com/macros/s/…/exec` → dán vào `site.config.json` → `lead.endpoint` → build lại.

## Bước 2 — Telegram (báo lead tức thì)
1. Telegram tìm `@BotFather` → `/newbot` → lấy token.
2. Tạo nhóm "Lead <dự án>", thêm bot vào nhóm, nhắn 1 tin bất kỳ.
3. Mở `https://api.telegram.org/bot<TOKEN>/getUpdates` → lấy `chat.id` (số âm với nhóm).
4. Apps Script → Cài đặt dự án → Thuộc tính tập lệnh: `TELEGRAM_TOKEN`, `TELEGRAM_CHAT_ID`.
5. Chạy lại `testLead` → nhóm nhận tin là xong.
6. (Tuỳ chọn) Trình kích hoạt → `weeklyReport` → theo tuần, sáng thứ Hai → báo cáo lead theo nguồn.

## Bước 3 — GA4 (tuỳ chọn nhưng nên có)
1. Tạo property GA4 → luồng web → lấy mã `G-XXXX` → điền `site.ga4`.
2. GA4 → Quản trị → Sự kiện → đánh dấu `generate_lead`, `click_call`, `click_zalo` là **Sự kiện chính**.
3. Liên kết GA4 với Search Console để xem truy vấn → trang → lead.

## Gắn UTM khi chia sẻ link
Mỗi kênh một UTM để biết lead từ đâu:
- Facebook: `?utm_source=facebook&utm_medium=social&utm_campaign=<ten-bai>`
- Zalo OA: `?utm_source=zalo&utm_medium=social`
- Google Business Profile: `?utm_source=gbp&utm_medium=organic`
- YouTube mô tả video: `?utm_source=youtube&utm_medium=video`
Lead từ Google tìm kiếm tự nhiên sẽ có `referrer` google.com và không có UTM.

## Quy trình chăm lead (gợi ý)
- Gọi trong 5 phút đầu (tỷ lệ chốt cao nhất); không nghe → nhắn Zalo ngay.
- Cập nhật cột Trạng thái: Mới → Đã gọi → Hẹn xem → Đặt cọc / Không nhu cầu.
- Lead hỏi điều gì mà web chưa có → thêm vào `keyword-plan.csv` làm bài mới.

## Lưu ý pháp lý
- Giữ ô đồng ý liên hệ (`lead.consent`). Chỉ dùng dữ liệu để tư vấn dự án; không bán/chia sẻ; xoá khi khách yêu cầu (Nghị định 13/2023/NĐ-CP).
- Chia sẻ Google Sheet tối thiểu người cần thiết.
