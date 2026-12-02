#!/usr/bin/env node
/**
 * Tạo khung bài mới từ kế hoạch từ khóa (content/keyword-plan.csv).
 *   node scripts/new-post.mjs                 -> lấy 1 từ khóa "todo" kế tiếp, hẹn đăng ngày mai 07:30
 *   node scripts/new-post.mjs 2               -> tạo 2 bài (07:30 và 17:30)
 *   node scripts/new-post.mjs 14 --from 2026-12-10   -> lên lịch 14 bài (7 ngày × 2 bài) từ ngày chỉ định
 *   node scripts/new-post.mjs --keyword "giá căn hộ X" -> tạo bài cho từ khóa tự nhập
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CSV = path.join(ROOT, "content", "keyword-plan.csv");
const POSTS = path.join(ROOT, "content", "posts");
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const count = Math.max(1, parseInt(args.find(a => /^\d+$/.test(a)) || "1", 10));
const SLOTS = ["07:30", "17:30"];
const C = JSON.parse(fs.readFileSync(path.join(ROOT, "site.config.json"), "utf8"));

const slugify = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const parseCsv = t => t.replace(/\r/g, "").split("\n").filter(Boolean).map(l => { const o = []; let c = "", q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === "," && !q) { o.push(c); c = ""; } else c += ch; } o.push(c); return o.map(x => x.trim()); });
const toCsv = rows => rows.map(r => r.map(c => /[",]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c).join(",")).join("\n") + "\n";

let rows = fs.existsSync(CSV) ? parseCsv(fs.readFileSync(CSV, "utf8")) : [["keyword", "intent", "cluster", "title_goi_y", "status", "file"]];
const H = rows[0], idx = n => H.indexOf(n);
const manual = opt("--keyword");
const todo = manual ? [[manual, "", "", "", "todo", ""]] : rows.slice(1).filter(r => (r[idx("status")] || "todo") === "todo").slice(0, count);
if (!todo.length) { console.log("Hết từ khóa 'todo' trong content/keyword-plan.csv → bổ sung kế hoạch (xem references/keyword-clusters.md)."); process.exit(0); }

// ngày bắt đầu: --from hoặc ngày sau bài hẹn giờ muộn nhất / ngày mai
const existing = fs.readdirSync(POSTS).filter(f => f.endsWith(".md"));
const lastDate = existing.map(f => (fs.readFileSync(path.join(POSTS, f), "utf8").match(/^date:\s*(\S+)/m) || [])[1]).filter(Boolean).sort().pop();
const vnToday = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
let day = opt("--from") || (lastDate && lastDate > vnToday ? lastDate : vnToday);
const addDay = d => new Date(new Date(d + "T00:00:00Z").getTime() + 864e5).toISOString().slice(0, 10);
if (!opt("--from")) day = addDay(day);
const perDay = count >= 2 || args.includes("--twice") ? 2 : 1;

const P = C.project, A = C.agent;
todo.forEach((r, i) => {
  const kw = r[idx("keyword")], slot = SLOTS[i % perDay];
  if (i > 0 && i % perDay === 0) day = addDay(day);
  const title = r[idx("title_goi_y")] || `${kw.charAt(0).toUpperCase() + kw.slice(1)}: cập nhật mới nhất`;
  const slug = slugify(kw);
  const file = `${day}-${slug}.md`;
  const body = `---
title: ${title}
slug: ${slug}
description: [120–160 ký tự, chứa "${kw}", nêu lợi ích + con số + lời mời đọc]
keyword: ${kw}
date: ${day} ${slot}
cover: img/hero.jpg
coverAlt: [Mô tả ảnh có chứa tên dự án]
tags: ${r[idx("cluster")] || "Tin dự án"}
status: publish
---

[Đoạn mở 2–3 câu: trả lời thẳng câu hỏi "${kw}" ngay câu đầu, có con số cụ thể. Nhắc ${P.name}.]

## [H2 chứa cụm "${kw}"]

[Nội dung. Dẫn về [trang dự án ${P.shortName || P.name}](/) và 1 bài liên quan (/tin-tuc/slug/).]

## [H2 thứ hai]

## [H2 thứ ba – so sánh/bảng số liệu]

| Hạng mục | Thông tin |
|---|---|
| | |

[[CTA]]

## Câu hỏi thường gặp

### [Câu hỏi 1 người mua hay hỏi về ${kw}?]

[Trả lời 2–3 câu.]

### [Câu hỏi 2?]

[Trả lời.]

---

*Thông tin tổng hợp bởi ${A.name}. Giá và chính sách thay đổi theo từng đợt mở bán, liên hệ ${A.phone} để nhận bảng hàng mới nhất.*
`;
  if (fs.existsSync(path.join(POSTS, file))) { console.log("Đã có: " + file); return; }
  fs.writeFileSync(path.join(POSTS, file), body);
  if (!manual) { r[idx("status")] = "drafted"; if (idx("file") >= 0) r[idx("file")] = file; }
  console.log(`+ content/posts/${file}   (${day} ${slot})  ← "${kw}"`);
});
if (!manual) fs.writeFileSync(CSV, toCsv(rows));
