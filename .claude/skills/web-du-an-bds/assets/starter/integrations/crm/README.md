# Mini CRM khách BĐS: Google Sheet + Apps Script (miễn phí, không cần server)

## Làm được gì
| Việc | Cách chạy |
|---|---|
| Nhận lead từ website, phân loại **QC / Organic / Giới thiệu / Chưa rõ** và kênh (Facebook, Google, TikTok, YouTube, Zalo…) | Tức thì (web gửi về) |
| Quét **form quảng cáo Facebook/Instagram** → QC, kèm tên chiến dịch › nhóm QC › mẫu QC | 2 giờ/lần |
| Quét **comment bài quảng cáo** (QC) và **bài thường** (Organic) trên Fanpage, chỉ lấy comment có SĐT hoặc hỏi giá/xin thông tin | 2 giờ/lần |
| Quét **tin nhắn Messenger** (+ Instagram nếu có quyền) | 2 giờ/lần |
| Quét **comment YouTube** trên 15 video mới nhất | 2 giờ/lần |
| **TikTok (hộp thư + Leads Center), trang web có đăng nhập**: bộ quét chạy trên máy tính dùng phiên đăng nhập sẵn (`../local-scanner`) | 8:00 và 14:00 trên máy anh |
| **Zalo, khách giới thiệu**: dán vào tab `NhapTay` hoặc thêm trên mini app | 2 giờ/lần, hoặc ngay khi bấm |
| Gộp khách trùng SĐT. Khách cũ quay lại thì ghi "Quay lại" và đẩy lên danh sách hôm nay | Tự động |
| **Nhắc chăm theo mức quan tâm** (bảng dưới) | Telegram 8:00 và 15:00 |
| **Báo cáo** khách mới theo nguồn, khách chưa tương tác, tình trạng khách đã gọi, khách nét | Telegram 8:00 hằng ngày |
| **Hiệu quả nguồn 7/30 ngày**: QC hay Organic ra khách nét, hẹn xem, đặt cọc | Telegram 8:00 thứ Hai |
| **Mini app trên điện thoại**: danh sách cần gọi, bấm Gọi/Zalo, ghi kết quả, chọn mức A–E, hẹn ngày | Mở link |

### Quy tắc nhắc
| Mức | Ý nghĩa | Nhắc |
|---|---|---|
| A | Nét, quan tâm sâu | Mỗi ngày |
| B | Quan tâm vừa | 3 ngày/lần |
| C | Hời hợt / quan tâm sản phẩm khác | 5 ngày/lần |
| D | Cần chăm thêm | 10 ngày/lần |
| E | Rác / chưa có nhu cầu | 20 ngày/lần |
| (trống) | Khách mới chưa tương tác | Mỗi ngày, tới khi gọi được |
| Đã mua / Dừng chăm | | Không nhắc |

Mỗi lần ghi chăm, ngày "Nhắc tiếp" được tính lại bằng hôm nay cộng số ngày của mức (hoặc ngày hẹn cụ thể nếu chọn). Muốn đổi số ngày: sửa `CRM.LEVELS` trong `Code.gs` (vd D = 15 ngày).

## Cài đặt (~20 phút)
1. Tạo **Google Sheet** mới, đặt tên "CRM – <tên bạn>".
2. **Tiện ích mở rộng → Apps Script**. Tạo đủ 6 file, đúng tên và dán nội dung tương ứng: `Code.gs`, `Scan.gs`, `Remind.gs`, `Api.gs`, `ImportCu.gs`. File HTML thì bấm **+ → HTML**, đặt tên `App` và dán `App.html`.
3. ⚙️ **Cài đặt dự án**: chọn múi giờ `(GMT+07:00) Bangkok/Hà Nội`.
4. Chọn hàm `setup` → ▶ Chạy → cấp quyền. Bước này tạo 3 tab `KhachHang`, `NhatKy`, `NhapTay` và các lịch chạy tự động.
5. **Thuộc tính tập lệnh** (Cài đặt dự án → Script properties), thêm những gì bạn có:
   | Thuộc tính | Lấy ở đâu |
   |---|---|
   | `TELEGRAM_TOKEN`, `TELEGRAM_CHAT_ID` | @BotFather tạo bot; thêm bot vào nhóm; mở `https://api.telegram.org/bot<TOKEN>/getUpdates` lấy `chat.id` |
   | `FB_PAGE_ID`, `FB_PAGE_TOKEN` | Xem mục Facebook bên dưới |
   | `YT_API_KEY`, `YT_CHANNEL_ID` | Google Cloud Console → bật YouTube Data API v3 → tạo API key; ID kênh ở YouTube Studio → Cài đặt → Kênh → Cài đặt nâng cao |
6. **Triển khai → Triển khai mới → Ứng dụng web**: Thực thi với **Tôi**, Ai có quyền truy cập **Bất kỳ ai** → Triển khai.
7. Copy URL `/exec`:
   - Dán vào `site.config.json` → `lead.endpoint` của website, rồi build lại.
   - Chạy hàm `showAppLink` để lấy **link mini app** (URL + `?k=khoá-bí-mật`). Mở link trên điện thoại → Chia sẻ → **Thêm vào màn hình chính** để dùng như app.
8. Thử: chạy `scanAll` một lần, rồi `dailyReport`, và kiểm tra Telegram.
9. **Nhập data khách cũ** (sheet lead QC trước đây): mở `ImportCu.gs`, dán link sheet cũ vào `sheetUrl`, chọn `channel`/`type` (vd Facebook · QC), đặt `detail` = tên chiến dịch → chạy `importOldSheet`.
   - Tự nhận cột theo tên: Tên KH, SĐT, Loại, Nhu cầu, Tình trạng khách, Tình trạng cuối, các cột Note. **Bỏ qua ngày tháng và tên sales.**
   - Tình trạng cũ → mức: Tiềm năng = A · Khai thác = B · Tìm dự án khác = C · Chăm sóc dài / Chưa liên hệ được = D · Kqtam / Rác = E. Dòng để trống tình trạng thì đoán theo ghi chú. Sửa `levelMap` nếu sheet của anh dùng chữ khác.
   - Khách A, B hiện ngay trong danh sách hôm nay; C/D/E được hẹn sau 5/10/20 ngày. Số điện thoại trùng thì gộp ghi chú vào một khách. Chạy lại nhiều lần cũng không tạo trùng.

> 🔒 Link mini app có khoá bí mật, giữ như mật khẩu. Ai có link là xem được danh sách khách. Lộ link thì xoá thuộc tính `CRM_KEY`, chạy lại `setup` để có khoá mới.

## Kết nối Facebook (Fanpage + quảng cáo)
1. Vào developers.facebook.com → Tạo ứng dụng (loại **Business**).
2. Mở Graph API Explorer → chọn ứng dụng → **Get Page Access Token** → chọn Fanpage và tích các quyền: `pages_show_list`, `pages_read_engagement`, `pages_read_user_content`, `pages_manage_metadata`, `leads_retrieval`, `pages_messaging` (thêm `instagram_basic`, `instagram_manage_messages` nếu muốn quét Instagram).
3. Đổi sang **token dài hạn**: Access Token Debugger → Extend. Nên dùng token của System User trong Business Manager để không bị hết hạn.
4. `FB_PAGE_ID`: Fanpage → Giới thiệu → ID trang.
5. Với form quảng cáo: Business Settings → Integrations → **Leads Access** → cho phép ứng dụng/người dùng truy cập lead.
6. Ứng dụng để ở chế độ Development vẫn đọc được Page của chính bạn (bạn là admin). Muốn dùng cho nhiều người thì cần App Review.

## Làm sao biết khách từ QC hay Organic?
- **Chắc chắn QC**: lead từ form quảng cáo Facebook/TikTok, comment trên bài quảng cáo, link có `gclid` (Google Ads), `ttclid` (TikTok Ads), hoặc `utm_medium=paid|cpc|ads`.
- **Organic**: đến từ Google/Bing tìm kiếm (SEO), link chia sẻ có `utm_medium=social|organic`, comment bài thường, comment YouTube.
- **Chưa rõ**: tin nhắn Messenger (API không cho biết khách bấm từ quảng cáo "Gửi tin nhắn" hay tự nhắn), khách gõ thẳng tên miền. Khi gọi, hỏi khách "anh chị thấy bên em ở đâu ạ?" rồi sửa trong mini app (mục "sửa nguồn").
- **Bắt buộc với mọi quảng cáo trỏ về web**: thêm tham số URL `utm_source=facebook&utm_medium=paid&utm_campaign={{campaign.name}}` (Facebook) và bật tự động gắn thẻ (Google Ads). Thiếu bước này, khách QC sẽ bị tính là Organic hoặc Chưa rõ.

## Giới hạn
- **TikTok** không mở API đọc comment hay tin nhắn cho tài khoản thường → dùng **bộ quét trên máy tính** `../local-scanner` (dùng phiên đăng nhập sẵn của anh). Cách khác: tải CSV ở Leads Center rồi dán vào `NhapTay`.
- **Zalo cá nhân** không có API. Zalo OA có API nhưng phải đăng ký riêng. Hiện tại nhập tay trên mini app.
- Comment không để SĐT chỉ có tên và link. CRM tạo khách "Chưa có SĐT" kèm nút **Mở hội thoại** để bạn rep, xin số.
- Apps Script miễn phí giới hạn khoảng 20.000 lần gọi URL/ngày và 6 phút/lần chạy. Đủ cho vài trăm khách mỗi ngày.
- Dữ liệu cá nhân của khách: chỉ chia sẻ Sheet cho người cần, và không bán hay chia sẻ danh sách (Nghị định 13/2023/NĐ-CP).
