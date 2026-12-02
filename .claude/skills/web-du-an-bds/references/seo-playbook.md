# SEO lên top không chạy Google Ads — playbook cho web dự án BĐS

Mục tiêu thực tế: chiếm top cho **nhóm từ khóa dài quanh tên dự án** (giá, bảng giá, mặt bằng, chính sách, tiến độ, pháp lý, review, so sánh, cho thuê…). Người gõ những từ này là người đang cân nhắc mua → lead chất lượng cao. Từ khóa ngắn chung chung ("căn hộ Hà Nội") để sau.

## 1. Nền kỹ thuật (bộ khung đã làm sẵn — chỉ cần kiểm tra)
- [x] HTML tĩnh, tải nhanh, không cần máy chủ → Core Web Vitals tốt. Giữ ảnh ≤ 250 KB.
- [x] `title`, `description`, `canonical`, Open Graph từng trang.
- [x] Schema: `RealEstateAgent` (người tư vấn), `WebSite`, `FAQPage` (trang chủ + từng bài), `BlogPosting` + `BreadcrumbList` (bài viết).
- [x] `sitemap.xml` có `lastmod`, `robots.txt`, `rss.xml`, `llms.txt` (cho công cụ AI), trang 404.
- [x] Trang chủ có mục **Tin mới** (6 bài) → mỗi lần Google ghé trang chủ là thấy bài mới.
- [x] Mỗi bài có bài liên quan + breadcrumb → link nội bộ dày.
- [ ] Việc của bạn: HTTPS + tên miền riêng (nên chứa từ khóa thương hiệu cá nhân, KHÔNG giả tên miền chủ đầu tư), khai báo Search Console & Bing.

## 2. Kiến trúc nội dung: "trụ cột + cụm"
- **Trang trụ cột** = trang chủ (bao quát dự án).
- **Cụm** (xem `keyword-clusters.md`): Giá bán · Chính sách · Sản phẩm (từng loại căn) · Pháp lý · Tiến độ · Vị trí/Hạ tầng · Tiện ích · Tài chính/Vay · Đầu tư/Cho thuê · So sánh · Chủ đầu tư · Khu vực.
- Mỗi cụm: 1 bài tổng của cụm + 4–10 bài con; bài con link lên bài tổng và trang chủ; bài tổng link xuống các bài con.
- 1 từ khóa chính = 1 URL. Trùng ý → gộp/cập nhật, không viết bài thứ hai.

## 3. Nhịp đăng 1–2 bài/ngày
| Tuần | Trọng tâm |
|---|---|
| 1–2 | 20 bài lõi: tổng quan, giá, bảng giá, mặt bằng từng loại căn, chính sách, thanh toán, pháp lý, vị trí, tiện ích, chủ đầu tư |
| 3–4 | Bài điều tra: có nên mua, review, so sánh với 2–3 dự án lân cận, cho thuê được bao nhiêu, vay cần bao nhiêu vốn |
| 5–8 | Long-tail theo nhu cầu: "căn 2PN view hồ", "căn góc", "tầng cao hay thấp", "phí quản lý", "chỗ đỗ xe", "trường học gần"… + tin thị trường khu vực |
| Hằng tuần | 1 bài dữ liệu mới (bảng giá tháng, ảnh tiến độ thật, chính sách mới) + cập nhật 1–2 bài cũ |

Đăng đều giờ cố định quan trọng hơn đăng dồn. Viết trước cả tuần rồi để GitHub Actions tự xuất bản theo `date`.

## 4. Chất lượng mỗi bài (E-E-A-T)
- Trả lời thẳng ở câu đầu, có con số → tăng cơ hội được trích ở đoạn nổi bật và AI Overview.
- Kinh nghiệm thật: ảnh tự chụp nhà mẫu/công trường (đặt tên file + alt có tên dự án), phép tính dòng tiền, câu hỏi khách hay hỏi.
- Tác giả rõ ràng (tên chuyên viên, số điện thoại, mạng xã hội trong `agent`).
- Cập nhật ngày `updated` khi đổi số liệu — Google ưu tiên nội dung giá/chính sách mới.

## 5. Tín hiệu bên ngoài (phần quyết định top từ khóa cạnh tranh)
1. **Google Business Profile** tên "<Thương hiệu> – Tư vấn <dự án>" (nếu có văn phòng/điểm hẹn thật) → đăng bài GBP 2–3 lần/tuần, link về bài mới; xin đánh giá từ khách đã giao dịch.
2. **YouTube/TikTok/Facebook**: mỗi bài → 1 video ngắn/1 post, link về bài. Kênh mạng xã hội cùng tên thương hiệu, điền vào `agent.facebook/youtube/tiktok` (đi vào schema `sameAs`).
3. **Backlink sạch**: hồ sơ trên các trang rao vặt BĐS lớn (link về web), bài khách mời trên blog/diễn đàn địa phương, báo PR nếu có ngân sách. Tránh mua link hàng loạt/PBN — dễ bị phạt.
4. **Đăng lại trên Zalo OA/nhóm cư dân** → traffic thật + tín hiệu thương hiệu (người tìm "<thương hiệu> + dự án").

## 6. Lập chỉ mục nhanh
- Search Console: gửi `sitemap.xml` 1 lần; bài quan trọng → Kiểm tra URL → Yêu cầu lập chỉ mục (giới hạn vài URL/ngày).
- Bing Webmaster: nhập từ Search Console 1 cú nhấp; IndexNow (đã tự động trong workflow) báo URL mới cho Bing/Yandex/Naver/Seznam → Copilot, ChatGPT search… thấy bài sớm.
- Chia sẻ link bài mới lên mạng xã hội trong ngày đăng.

## 7. Đo lường (mỗi thứ Hai, 20 phút)
- Search Console: số trang được lập chỉ mục, truy vấn vị trí 5–20 (ưu tiên đẩy), trang CTR thấp.
- Google Sheet "Leads": lead theo nguồn & theo bài → nhân bản chủ đề ra lead.
- GA4: sự kiện `generate_lead`, `click_call`, `click_zalo` (đánh dấu là "Key event").
- Mốc kỳ vọng thường gặp với web mới: tuần 2–4 có lập chỉ mục và hiển thị cho từ khóa tên dự án dài; tháng 2–3 có lead tự nhiên đều; từ khóa ngắn cạnh tranh: 6 tháng+. Không cam kết thứ hạng cụ thể.

## 8. Những thứ KHÔNG làm
- Copy bài đối thủ/bài báo; nhồi từ khóa; trang ẩn chữ; đổi slug bài đã lên top.
- Tự nhận là "trang chính thức", dùng logo/tên miền gây nhầm chủ đầu tư.
- Đăng hàng loạt bài AI không biên tập, không số liệu riêng.
- Đưa thông tin giá/chính sách chưa có văn bản.
