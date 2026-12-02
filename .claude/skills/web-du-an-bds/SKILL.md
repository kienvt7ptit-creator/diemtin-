---
name: web-du-an-bds
description: Dựng website tư vấn dự án bất động sản theo phong cách cao cấp (nền kem, chữ serif, thẻ bo tròn, form lead → Google Sheet + Telegram + Zalo) kèm blog SEO đăng 1–2 bài/ngày tự động, sitemap, schema, IndexNow, để lên top Google không cần chạy quảng cáo. Dùng khi người dùng nói: làm web dự án, landing page bất động sản, web tư vấn căn hộ, hệ thống lead số, SEO web dự án, đăng tin hằng ngày, viết bài SEO dự án, lên lịch đăng bài, kế hoạch từ khóa, web lên top không chạy ads, thay thông tin dự án mới vào web, CRM khách hàng, quét Facebook/YouTube/TikTok tìm khách, phân biệt khách QC hay organic, nhắc chăm khách, báo cáo nguồn khách — kể cả khi chỉ gửi brochure/ảnh dự án và bảo "làm web cho dự án này".
---

# Web dự án BĐS + hệ thống Lead số + SEO hằng ngày

Bộ khung dùng chung: mỗi người thay thông tin của mình + dự án vào `site.config.json` là có web. Không chứa tên/số điện thoại của ai.

Gồm 3 phần chạy cùng nhau:
1. **Web dự án** (1 trang, đầy đủ: hero + thẻ chuyên viên, tổng quan, vị trí, mặt bằng tổng thể, tiện ích, mặt bằng căn hộ tương tác, bàn giao, phương án thanh toán, tin mới, hỏi đáp, form lead).
2. **Hệ thống lead + mini CRM** (`assets/starter/integrations/crm/`): form web + quét Facebook (form QC, comment bài QC/thường, Messenger) + comment YouTube + nhập tay TikTok/Zalo → Google Sheet, tự phân loại QC/Organic theo kênh, nhắc chăm theo mức A (mỗi ngày) · B (3 ngày) · C (5 ngày) · D (10 ngày) · E (20 ngày), báo cáo Telegram hằng ngày, mini app trên điện thoại. Bản đơn giản: form → Google Sheet (lưu nguồn UTM, trang phát sinh lead) → báo Telegram tức thì → màn hình chuyển Zalo; nút gọi nổi; đo GA4 `generate_lead`, `click_call`, `click_zalo`; báo cáo lead theo nguồn mỗi tuần.
3. **Máy SEO**: blog `/tin-tuc/`, 1–2 bài/ngày hẹn giờ tự đăng, lint SEO từng bài, schema (RealEstateAgent, FAQPage, BlogPosting, Breadcrumb), sitemap, RSS, llms.txt, IndexNow, GitHub Actions build + deploy mỗi sáng/chiều.

Bộ khung nằm ở `assets/starter/` (cạnh file này). Đọc `assets/starter/README.md` để biết cấu trúc.

## Quy trình A — Dựng web cho dự án mới

1. **Thu thập dữ liệu** (hỏi gọn trong 1 lượt nếu thiếu; nếu người dùng gửi brochure/PDF/ảnh thì tự trích):
   - Chuyên viên: tên, thương hiệu cá nhân, SĐT/Zalo, khu vực, link Facebook/YouTube/TikTok (nếu có).
   - Dự án: tên, chủ đầu tư, vị trí, quy mô, mật độ, loại căn + diện tích, tiện ích, tiêu chuẩn bàn giao, phương án thanh toán, FAQ.
   - Tên miền (nếu chưa có: dùng `https://<user>.github.io/<repo>` trước).
   - Ảnh: phối cảnh, mặt bằng, tiện ích. Nén về ≤ 250 KB, rộng ≤ 2000px, tên file không dấu.
2. **Tạo dự án**: copy nguyên thư mục `assets/starter/` sang repo/thư mục mới của người dùng (vd `web-<ten-du-an>/`).
3. **Điền `site.config.json`**: thay mọi `[ĐIỀN]`. Mục nào không có dữ liệu thì xoá cả khối (web tự ẩn phần đó). Tiêu đề section dùng `<em>…</em>` để tạo chữ nghiêng màu nhấn như mẫu. Đổi `site.theme.accent` theo màu thương hiệu dự án nếu muốn.
4. **Không bịa số liệu.** Số nào không có nguồn → hỏi lại hoặc bỏ. Luôn giữ `disclaimer` "trang tư vấn cá nhân, không phải website chính thức của chủ đầu tư" — không đặt tên miền/tiêu đề gây hiểu là trang CĐT.
5. **Build + xem thử**: `node scripts/build.mjs --lint` → sửa hết cảnh báo (thiếu ảnh, còn `[ĐIỀN]`). Mở `dist/index.html` bằng server tĩnh (`npm run preview`) và chụp màn hình desktop + mobile kiểm tra.
6. **Kết nối lead**: làm theo `references/lead-system.md` (Google Sheet + Apps Script + Telegram, ~10 phút) → dán URL vào `lead.endpoint`.
7. **Đưa lên mạng + khai báo Google**: theo `references/deploy.md` (GitHub Pages hoặc Cloudflare Pages, tên miền, Search Console, Bing Webmaster, IndexNow, Google Business Profile).
8. **Lập kế hoạch từ khóa 30–60 ngày**: theo `references/keyword-clusters.md`, ghi vào `content/keyword-plan.csv`, thay `[tên dự án]` bằng tên thật. Điền `content/facts.md` (giá, chính sách, pháp lý có nguồn).

## Quy trình B — Đăng tin hằng ngày (việc lặp lại)

Khi người dùng nói "viết bài hôm nay", "lên lịch tuần này", "đăng 2 tin":
1. `node scripts/new-post.mjs 2` (hoặc `14 --from YYYY-MM-DD` cho cả tuần) → tạo khung bài, hẹn giờ 07:30/17:30, đánh dấu từ khóa `drafted`.
2. Viết từng bài theo **`content/brief.md`** (quy chuẩn bắt buộc: mở bài trả lời thẳng, H2 chứa từ khóa, bảng số liệu, `[[CTA]]`, mục "Câu hỏi thường gặp", ≥ 2 link nội bộ, 900–1.600 chữ). Chỉ dùng số liệu trong `site.config.json` + `content/facts.md`; thiếu ghi `[CẦN KIỂM TRA]` và báo người dùng.
3. Trước khi viết, đọc tiêu đề các bài đã có để **không trùng ý định tìm kiếm**; nếu trùng → cập nhật bài cũ (sửa nội dung + `updated: <ngày>`) thay vì viết bài mới.
4. `node scripts/build.mjs --lint` → sửa đến khi bài sạch cảnh báo.
5. Commit + push. GitHub Actions tự xuất bản đúng giờ hẹn và ping IndexNow. (Nếu làm trong Claude Code: commit lên nhánh làm việc; chỉ push nhánh chính khi người dùng cho phép.)
6. Nhắc người dùng: bài quan trọng (bảng giá tháng, chính sách mới) → vào Search Console → Kiểm tra URL → "Yêu cầu lập chỉ mục"; chia sẻ link lên Facebook/Zalo OA/Google Business Profile.

Tuỳ chọn tự động hoá hoàn toàn: `scripts/generate-post.mjs` gọi Claude API viết nháp (mặc định `status: draft` để người duyệt). Bật trên GitHub Actions bằng biến `AI_DRAFTS=1` + secret `ANTHROPIC_API_KEY`. Khuyến nghị luôn có người đọc lại trước khi đổi sang `publish` — nội dung AI hàng loạt không qua biên tập dễ bị Google đánh giá "scaled content" và hạ thứ hạng cả site.

## Quy trình D — Cài mini CRM chăm khách
Khi người dùng muốn quản lý khách, biết khách từ QC hay organic, nhắc chăm khách:
1. Làm theo `assets/starter/integrations/crm/README.md`: 5 file Apps Script, chạy `setup`, điền token Telegram/Facebook/YouTube, triển khai web app, dán URL vào `lead.endpoint`.
2. TikTok (hộp thư, Leads Center) và các trang web cần đăng nhập → cài **bộ quét trên máy tính** `assets/starter/integrations/local-scanner/` (Playwright + phiên đăng nhập lưu sẵn, đặt lịch 8:00/14:00, đẩy về CRM bằng `src_key`). Nhắc rủi ro điều khoản nền tảng, giữ tần suất thấp, không chia sẻ thư mục `profile/`. Zalo cá nhân không có API → nhập tay; Messenger không phân biệt được QC/organic → hỏi khách khi gọi rồi sửa nguồn trên mini app.
3. Nhắc gắn UTM cho mọi quảng cáo trỏ về web (`utm_medium=paid`) và bật tự động gắn thẻ Google Ads, không thì CRM không phân loại được QC.
4. Muốn đổi chu kỳ nhắc → sửa `CRM.LEVELS` trong `Code.gs`. Thêm từ khoá nhận diện khách có nhu cầu → `CRM.INTENT_WORDS`.
5. Khi người dùng dán báo cáo CRM/Telegram: phân tích nguồn nào ra khách A/B, đề xuất dồn nội dung/ngân sách, gợi ý kịch bản gọi cho từng mức.

Muốn xem ngay / dùng một mình không cần cài: `assets/starter/integrations/crm-offline/crm.html`, 1 file HTML có tổng quan A–E, nhắc chăm, dán bảng từ Sheet để nhập khách. Khi tạo bản có sẵn data khách cho người dùng, chèn JSON vào `/*DATA*/[]/*END*/` và gửi file trực tiếp. Không commit, không publish data khách.

## Quy trình C — Rà soát SEO hằng tuần (thứ Hai)

Người dùng dán số liệu Search Console (Hiệu suất → Truy vấn/Trang, 28 ngày) hoặc ảnh chụp:
1. Truy vấn vị trí 5–20 có hiển thị cao → cập nhật bài đang xếp hạng (thêm mục, số liệu mới, FAQ, đổi title có CTR tốt hơn), đổi `updated:`.
2. Truy vấn có hiển thị nhưng chưa có bài riêng → thêm vào `keyword-plan.csv`.
3. Trang có CTR < 2% ở top 10 → viết lại title/description.
4. Đối chiếu tab "Leads" trong Google Sheet: bài nào ra lead → viết thêm bài cùng cụm, gắn link nội bộ về bài đó.
5. Báo cáo ngắn: bài đã đăng, số trang được lập chỉ mục, top truy vấn, lead theo nguồn, việc tuần tới.

Chi tiết chiến lược lên top không chạy Ads: **`references/seo-playbook.md`** (đọc khi lập kế hoạch hoặc khi người dùng hỏi "làm sao lên top").

## Nguyên tắc nói thật với người dùng
- Không ai cam kết được "chắc chắn top 1". Nói rõ: web mới thường mất 4–12 tuần để có thứ hạng ổn định cho từ khóa dài (tên dự án + giá/mặt bằng/chính sách); từ khóa ngắn cạnh tranh cần nhiều tháng + uy tín (backlink, thương hiệu).
- Google đã bỏ "ping sitemap" từ 2023 và không dùng IndexNow; với Google chỉ có: sitemap trong Search Console, yêu cầu lập chỉ mục thủ công, link nội bộ từ trang chủ (mục "Tin mới"), và link từ bên ngoài. Google Indexing API chỉ dành cho tin tuyển dụng/livestream — không dùng cho bài BĐS.
- Lead phải có đồng ý liên hệ (ô consent đã có sẵn) — dữ liệu cá nhân theo Nghị định 13/2023/NĐ-CP; không bán/chia sẻ danh sách khách.

## Lệnh nhanh
| Việc | Lệnh |
|---|---|
| Build + kiểm tra SEO | `node scripts/build.mjs --lint` |
| Xem thử bài hẹn giờ | `BUILD_NOW="2026-12-10 18:00" node scripts/build.mjs` |
| Tạo 2 khung bài | `node scripts/new-post.mjs 2` |
| Lên lịch 1 tuần (2 bài/ngày) | `node scripts/new-post.mjs 14 --from 2026-12-08` |
| Bài cho từ khóa tự nhập | `node scripts/new-post.mjs --keyword "giá căn 2pn ..."` |
| AI viết nháp | `npm install && node scripts/generate-post.mjs 2` |
| Ping IndexNow lần đầu | `node scripts/indexnow.mjs --all` |
