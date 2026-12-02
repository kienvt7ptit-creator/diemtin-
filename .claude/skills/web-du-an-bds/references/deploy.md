# Đưa web lên mạng + khai báo công cụ tìm kiếm

## Cách 1 — GitHub Pages (miễn phí, có sẵn lịch đăng tự động)
1. Tạo repo GitHub (nên **private** nếu chứa `facts.md` nội bộ; Pages với repo private cần gói trả phí — nếu dùng gói free thì để public và không ghi thông tin nhạy cảm).
2. Đẩy toàn bộ thư mục dự án (đã gồm `.github/workflows/daily.yml`) lên nhánh `main`.
3. Settings → Pages → Source: **GitHub Actions**.
4. Actions → "Daily publish" → Run workflow. Xong sẽ có link `https://<user>.github.io/<repo>/`.
5. Tên miền riêng: mua tên miền → DNS tạo CNAME `www` → `<user>.github.io` (và 4 bản ghi A cho tên miền gốc theo hướng dẫn GitHub) → Settings → Pages → Custom domain → bật Enforce HTTPS. Đổi `site.url` cho khớp; build tự tạo file `CNAME`.
6. Workflow chạy 07:35 và 17:35 giờ VN mỗi ngày + mỗi lần push → bài hẹn giờ tự lên.

## Cách 2 — Cloudflare Pages / Netlify
- Build command: `node scripts/build.mjs` · Output: `dist`.
- Lịch đăng: tạo Deploy Hook rồi gọi bằng cron (cron-job.org hoặc GitHub Actions) 2 lần/ngày.

## Google Search Console
1. Thêm thuộc tính → loại "Tiền tố URL" → xác minh bằng thẻ HTML: copy giá trị `content` vào `site.gscVerification` → build + deploy → bấm Xác minh.
2. Sơ đồ trang web → gửi `sitemap.xml`.
3. Kiểm tra URL trang chủ → Yêu cầu lập chỉ mục. Làm tương tự với bài quan trọng.

## Bing Webmaster Tools (+ Copilot, ChatGPT search)
1. Đăng nhập → Import từ Google Search Console (nhanh nhất) hoặc xác minh bằng `site.bingVerification`.
2. Đặt `site.indexNowKey` = chuỗi 8–128 ký tự (a–z, 0–9), vd `k7f3a9...`. Build tạo file `<key>.txt` ở gốc web.
3. Lần đầu: `node scripts/indexnow.mjs --all`. Sau đó workflow tự ping bài mới.

## Google Business Profile (nếu có địa điểm tư vấn thật)
- Danh mục: "Đại lý bất động sản". Website: link web. Đăng bài cập nhật kèm link bài mới (có UTM `gbp`).
- Không tạo hồ sơ tại địa chỉ dự án/nhà mẫu của chủ đầu tư nếu không phải văn phòng của bạn (vi phạm chính sách GBP).

## Checklist trước khi công bố
- [ ] `node scripts/build.mjs --lint` không còn cảnh báo `[ĐIỀN]`, thiếu ảnh.
- [ ] Gửi thử form → có dòng trong Sheet + tin Telegram.
- [ ] Bấm thử nút gọi, Zalo trên điện thoại.
- [ ] Xem trên mobile: menu, bảng căn hộ, form.
- [ ] Kiểm tra schema: https://search.google.com/test/rich-results
- [ ] Kiểm tra tốc độ: https://pagespeed.web.dev
