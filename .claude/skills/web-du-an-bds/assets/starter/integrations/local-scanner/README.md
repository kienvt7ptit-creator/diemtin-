# Bộ quét trên máy tính: TikTok, Leads Center, trang web có đăng nhập

Dùng phiên đăng nhập sẵn trên máy anh để **mỗi ngày tự mở hộp thư TikTok, TikTok Leads Center (form QC) và các trang quản trị web**, lấy khách mới (tên, SĐT, lời nhắn) rồi đẩy vào mini CRM. CRM tự phân loại QC/Organic, báo Telegram và đưa khách vào lịch nhắc A–E.

Bộ quét chỉ **đọc** trang, không trả lời và không gửi tin cho ai. Lần đầu đăng nhập bằng tay, sau đó chạy tự động.

## Cài đặt (1 lần, khoảng 10 phút)
1. Cài **Node.js 18+** (nodejs.org) và **Google Chrome**.
2. Copy thư mục `local-scanner` về máy (vd `C:\crm-scanner` hoặc `~/crm-scanner`). Mở Terminal/PowerShell tại thư mục đó rồi chạy:
   ```bash
   npm install
   npx playwright install chromium
   ```
3. Sửa `sources.json`:
   - `endpoint`: URL web app của CRM (kết thúc bằng `/exec`).
   - `key`: CRM_KEY (chạy hàm `showAppLink` trong Apps Script, lấy phần sau `?k=`).
   - Mỗi nguồn: mở trang đó trên Chrome, **copy URL** dán vào `url`.
     - TikTok Leads Center: Ads Manager → Tools/Công cụ → Leads Center → chọn khoảng thời gian 7 ngày → copy URL.
     - TikTok tin nhắn: `https://www.tiktok.com/messages` (hoặc hộp thư TikTok Business Suite nếu anh dùng).
     - Trang web khác (rao vặt, form web khác): trang danh sách khách/liên hệ.
   - `type`: `QC` cho form quảng cáo, `Organic` / `Chưa rõ` cho tin nhắn.
4. Đăng nhập 1 lần:
   ```bash
   npm run login
   ```
   Một cửa sổ Chrome riêng của bộ quét mở ra. Đăng nhập TikTok, Ads Manager và các trang web, xong thì **đóng cửa sổ**. Phiên được lưu trong thư mục `profile/`.
5. Chạy thử, chỉ in kết quả ra màn hình, không gửi về CRM:
   ```bash
   npm run test-run
   ```
   Thấy đúng tên và SĐT thì chạy thật:
   ```bash
   npm run scan
   ```

## Đặt lịch chạy hằng ngày (8:00 và 14:00)
**Windows**: Task Scheduler → Create Basic Task → Daily 8:00 → Start a program:
- Program: `cmd.exe`
- Arguments: `/c cd /d C:\crm-scanner && npm run scan`

Tạo thêm 1 task lúc 14:00. Tích "Run only when user is logged on" để Chrome dùng được phiên đăng nhập.

**macOS**: `crontab -e` rồi thêm dòng sau (sửa đường dẫn tới thư mục của anh):
```
0 8,14 * * * cd ~/crm-scanner && /usr/local/bin/npm run scan >> scan.log 2>&1
```
Máy phải bật và đang đăng nhập tài khoản người dùng vào giờ chạy.

## Khi có trục trặc
| Hiện tượng | Cách xử lý |
|---|---|
| Telegram báo "đã bị đăng xuất" | Chạy `npm run login`, đăng nhập lại |
| Leads Center "không thấy dòng nào" | Xem ảnh chụp trong `screenshots/`. TikTok đổi giao diện thì sửa `rowSelector` (để trống = đọc cả trang) |
| Tên khách bị sai | Sửa trong mini app. Hoặc nhập `rowSelector` đúng khối của từng khách để tách chính xác hơn |
| Khách bị lặp | Không xảy ra: `seen.json` nhớ khách đã gửi và CRM gộp theo SĐT/mã |

## Lưu ý quan trọng
- Thư mục `profile/` chứa **phiên đăng nhập** của anh. Không chia sẻ, không đưa lên GitHub (đã có trong `.gitignore`).
- Mỗi ngày quét 1–2 lần là đủ. Quét dày dễ bị TikTok coi là bot và yêu cầu xác minh. Bộ quét đã chạy chậm, cuộn trang như người thật, nhưng **tự động hoá vẫn có thể trái điều khoản của nền tảng**. Anh tự cân nhắc rủi ro với tài khoản của mình.
- Tin nhắn không để SĐT: CRM tạo khách "chưa có SĐT" kèm link. Vào hộp thư rep và xin số, rồi cập nhật trên mini app.
- Nếu TikTok đổi giao diện: bộ quét đọc chữ trên trang (tên + SĐT) chứ không phụ thuộc cấu trúc trang, nên thường vẫn chạy. Chỉ cần sửa `rowSelector` khi muốn tách khách chính xác hơn.
