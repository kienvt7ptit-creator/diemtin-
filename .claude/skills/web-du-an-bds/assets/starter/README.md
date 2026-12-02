# Web dự án BĐS + Lead số + SEO hằng ngày

Bộ khung dùng chung. **Chỉ cần sửa `site.config.json` và bỏ ảnh vào `public/img/`.**

## Cấu trúc
```
site.config.json        ← thông tin chuyên viên + dự án (thay hết chỗ [ĐIỀN])
public/img/             ← ảnh (nén ≤ 250KB, tên không dấu)
content/posts/*.md      ← bài viết (date trong tương lai = hẹn giờ; status: draft = chưa đăng)
content/keyword-plan.csv← kế hoạch từ khóa (todo → drafted)
content/brief.md        ← quy chuẩn viết 1 bài
content/facts.md        ← số liệu đã kiểm chứng (giá, chính sách, pháp lý, tiến độ)
theme/                  ← giao diện (styles.css, app.js)
scripts/build.mjs       ← build ra dist/ (web + blog + sitemap + rss + schema)
scripts/new-post.mjs    ← tạo khung bài từ kế hoạch từ khóa, tự xếp lịch 07:30/17:30
scripts/generate-post.mjs ← (tuỳ chọn) Claude viết nháp
scripts/indexnow.mjs    ← báo URL mới cho Bing/Copilot/ChatGPT search
integrations/lead-apps-script.gs ← bản đơn giản: lead về Google Sheet + Telegram
integrations/crm/       ← mini CRM: quét Facebook/YouTube, phân loại QC/Organic, nhắc chăm A–E, mini app (xem README trong đó)
.github/workflows/daily.yml      ← tự build + đăng bài 2 lần/ngày lên GitHub Pages
```

## Bắt đầu (cần Node 18+)
```bash
node scripts/build.mjs --lint     # build + kiểm tra
npm run preview                   # xem thử tại http://localhost:4321
```

## Mỗi ngày / mỗi tuần
```bash
node scripts/new-post.mjs 14 --from 2026-12-08   # lên lịch 1 tuần, 2 bài/ngày
# viết nội dung từng file theo content/brief.md
node scripts/build.mjs --lint                     # sửa đến khi sạch cảnh báo
git add . && git commit -m "Bài tuần 08/12" && git push
```
GitHub Actions tự đăng đúng giờ hẹn và báo IndexNow.

## Kết nối lead
Mở `integrations/lead-apps-script.gs`, làm theo 5 bước ở đầu file, dán URL `/exec` vào `lead.endpoint`.
