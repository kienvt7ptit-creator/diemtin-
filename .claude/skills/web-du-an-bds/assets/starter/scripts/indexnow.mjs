#!/usr/bin/env node
/**
 * Báo URL mới cho Bing, Yandex, Naver, Seznam qua IndexNow (Copilot, ChatGPT search… cũng dựa vào chỉ mục Bing).
 * (Google KHÔNG dùng IndexNow và đã bỏ "sitemap ping" từ 2023 → Google dùng Search Console + sitemap + link nội bộ.)
 *   node scripts/indexnow.mjs            -> gửi các bài đăng/cập nhật trong 36 giờ qua + trang chủ + /tin-tuc/
 *   node scripts/indexnow.mjs --all      -> gửi toàn bộ URL trong sitemap (dùng lần đầu)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const C = JSON.parse(fs.readFileSync(path.join(ROOT, "site.config.json"), "utf8"));
const key = C.site.indexNowKey;
if (!key) { console.log("Bỏ qua IndexNow: chưa điền site.indexNowKey (chuỗi 8–128 ký tự a-z0-9, tự đặt)."); process.exit(0); }
const site = C.site.url.replace(/\/+$/, "");
try { new URL(site); } catch { console.log("Bỏ qua IndexNow: site.url chưa hợp lệ."); process.exit(0); }
const pub = JSON.parse(fs.readFileSync(path.join(ROOT, "dist", "published.json"), "utf8"));
const since = Date.now() - 36 * 3600e3;
const fresh = process.argv.includes("--all") ? pub : pub.filter(p => Date.parse(p.date) >= since || Date.parse(p.updated) >= since);
const urls = [...new Set([...(fresh.length || process.argv.includes("--all") ? [site + "/", site + "/tin-tuc/"] : []), ...fresh.map(p => p.url)])];
if (!urls.length) { console.log("Không có URL mới trong 36 giờ qua."); process.exit(0); }
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(site).hostname, key, keyLocation: `${site}/${key}.txt`, urlList: urls })
});
console.log(`IndexNow ${res.status} ${res.statusText} – ${urls.length} URL`);
urls.forEach(u => console.log("  " + u));
if (res.status >= 400) process.exitCode = 1;
