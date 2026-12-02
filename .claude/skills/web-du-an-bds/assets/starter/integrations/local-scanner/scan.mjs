#!/usr/bin/env node
/**
 * BỘ QUÉT TRÊN MÁY TÍNH – dùng phiên đăng nhập sẵn (TikTok, trang quản trị web…) để lấy khách mới đẩy vào CRM.
 *   node scan.mjs login   -> mở trình duyệt riêng của bộ quét, anh đăng nhập TikTok/web 1 lần (lưu trong ./profile)
 *   node scan.mjs         -> quét tất cả nguồn, gửi khách mới về CRM
 *   node scan.mjs --dry   -> quét thử, chỉ in ra màn hình, không gửi
 * Chỉ ĐỌC trang, không bấm gửi tin/không trả lời ai. Mỗi lần chạy mở trang chậm rãi như người thật.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const CFG = JSON.parse(fs.readFileSync(path.resolve(DIR, process.env.SOURCES || "sources.json"), "utf8"));
const SEEN_F = path.join(DIR, "seen.json");
const seen = fs.existsSync(SEEN_F) ? JSON.parse(fs.readFileSync(SEEN_F, "utf8")) : {};
const DRY = process.argv.includes("--dry");
const LOGIN = process.argv[2] === "login";
const PROFILE = path.join(DIR, "profile");
const SHOTS = path.join(DIR, "screenshots");
fs.mkdirSync(SHOTS, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const jitter = (a, b) => sleep(a + Math.random() * (b - a));
const log = (...a) => { const line = `[${new Date().toLocaleString("vi-VN")}] ` + a.join(" "); console.log(line); fs.appendFileSync(path.join(DIR, "scan.log"), line + "\n"); };

/* ---------- tách khách từ chữ trên trang ---------- */
const PHONE_RE = /(\+?84|0)[\s.\-]?(3|5|7|8|9)(?:[\s.\-]?\d){8}/g;
const normPhone = s => { let d = String(s).replace(/[^\d+]/g, ""); if (d.startsWith("+84")) d = "0" + d.slice(3); else if (d.startsWith("84") && d.length === 11) d = "0" + d.slice(2); return /^0(3|5|7|8|9)\d{8}$/.test(d) ? d : ""; };
const noAccent = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase();
const INTENT = ["gia", "bao nhieu", "ib", "inbox", "tu van", "quan tam", "sdt", "zalo", "xin", "con can", "bang gia", "chinh sach", "xem nha", "nha mau", "vay", "dien tich", "mat bang", "lien he"];
const hasIntent = t => { const x = noAccent(t); return INTENT.some(w => x.includes(w)); };
const SKIP_NAME = /^(\d|tin nh|message|hôm nay|today|yesterday|hôm qua|đã xem|seen|gửi|send|search|tìm|lead|form|ngày|date|trạng thái|status|tên|name|phone|số điện thoại|email)/i;
const nameOk = l => l && l.length <= 32 && l.split(/\s+/).length <= 5 && !SKIP_NAME.test(l) && !/[@:/?!]|\d{3,}/.test(l) && !hasIntent(l);
const guessName = (lines, i) => { for (const j of [i - 1, i - 2, i - 3, i - 4, i]) { if (j < 0 || j >= lines.length) continue; const l = lines[j].replace(PHONE_RE, "").trim(); if (nameOk(l)) return l; } return ""; };

/** Từ 1 khối chữ (1 dòng bảng hoặc cả trang) -> danh sách {name, phone, text} */
function extract(text, src) {
  const lines = text.split(/\n|\t/).map(s => s.trim()).filter(Boolean), out = [];
  lines.forEach((l, i) => {
    const phones = [...l.matchAll(PHONE_RE)].map(m => normPhone(m[0])).filter(Boolean);
    phones.forEach(phone => out.push({ phone, name: guessName(lines, i) || guessName(lines, i + 1), text: lines.slice(Math.max(0, i - 2), i + 3).join(" | ").slice(0, 400) }));
  });
  if (!out.length && !src.needPhone && (!src.intentOnly || hasIntent(text))) {
    const name = lines.find(nameOk);
    if (name) out.push({ phone: "", name, text: lines.slice(0, 6).join(" | ").slice(0, 400) });
  }
  return out;
}

async function scrollAll(page) {
  for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 900); await jitter(600, 1400); }
  await page.evaluate(() => scrollTo(0, 0));
}
function looksLoggedOut(url, text) {
  return /login|signin|sign-in|passport|dang-nhap/i.test(url) || /(log in|đăng nhập)\s*(to|vào)?\s*(tiktok|tài khoản)?/i.test(text.slice(0, 800)) && text.length < 3000;
}

async function send(item, src) {
  const body = new URLSearchParams({
    src_key: CFG.key, name: item.name || "(chưa rõ tên)", phone: item.phone || "", message: item.text || "",
    channel: src.channel || "Khác", type: src.type || "Chưa rõ", origin: src.origin || "", detail: src.name,
    profile: item.profile || src.url, extId: item.extId
  });
  if (DRY) { log("  [thử] " + JSON.stringify(Object.fromEntries(body)).replace(CFG.key, "***")); return true; }
  const r = await fetch(CFG.endpoint, { method: "POST", body, redirect: "follow" });
  const t = await r.text();
  try { return JSON.parse(t).ok; } catch { return r.ok; }
}
async function warn(msg) { log("⚠️ " + msg); if (DRY || !CFG.endpoint.startsWith("http")) return; try { await fetch(CFG.endpoint, { method: "POST", body: new URLSearchParams({ src_key: CFG.key, warn: msg }) }); } catch {} }

/* ---------- chạy ---------- */
const sources = CFG.sources.filter(s => s.enabled && /^https?:/.test(s.url));
const ctx = await chromium.launchPersistentContext(PROFILE, {
  headless: LOGIN ? false : !!CFG.headless, channel: CFG.browser === "chrome" ? "chrome" : undefined,
  viewport: { width: 1366, height: 860 }, locale: "vi-VN", timezoneId: "Asia/Ho_Chi_Minh"
}).catch(async err => {
  if (CFG.browser === "chrome") { log("Không mở được Chrome (" + err.message.split("\n")[0] + ") → dùng Chromium của Playwright"); return chromium.launchPersistentContext(PROFILE, { headless: LOGIN ? false : !!CFG.headless, viewport: { width: 1366, height: 860 } }); }
  throw err;
});

if (LOGIN) {
  const pages = sources.length ? sources : [{ url: "https://www.tiktok.com/login" }];
  for (const s of pages) { const p = await ctx.newPage(); await p.goto(s.url).catch(() => {}); }
  console.log("\n👉 Đăng nhập trên các tab vừa mở (TikTok, Ads Manager, trang web…). Xong thì ĐÓNG trình duyệt, phiên sẽ được lưu.\n");
  await new Promise(r => ctx.on("close", r));
  process.exit(0);
}

let totalNew = 0;
for (const src of sources) {
  const page = await ctx.newPage();
  try {
    log("→ " + src.name);
    await page.goto(src.url, { waitUntil: "domcontentloaded", timeout: 60000 });
    await jitter(4000, 7000);
    await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    const bodyText = await page.innerText("body").catch(() => "");
    if (looksLoggedOut(page.url(), bodyText)) { await warn(`${src.name}: đã bị đăng xuất – chạy "npm run login" để đăng nhập lại.`); continue; }
    await scrollAll(page);
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
    await page.screenshot({ path: path.join(SHOTS, `${stamp}-${src.name.replace(/[^\w]+/g, "_").slice(0, 30)}.png`) }).catch(() => {});
    let blocks = [];
    if (src.rowSelector) blocks = await page.$$eval(src.rowSelector, els => els.map(e => ({ text: e.innerText, href: (e.querySelector("a[href]") || {}).href || "" }))).catch(() => []);
    if (!blocks.length) blocks = [{ text: await page.innerText("body").catch(() => ""), href: "" }];
    const items = [];
    blocks.forEach(b => extract(b.text, src).forEach(it => items.push({ ...it, profile: b.href || "" })));
    // gộp trùng trong 1 lần quét
    const uniq = {}; items.forEach(it => { const k = it.phone || noAccent(it.name); if (k && !uniq[k]) uniq[k] = it; });
    let n = 0;
    for (const it of Object.values(uniq)) {
      it.extId = (src.origin || src.channel) + ":" + (it.phone || noAccent(it.name).replace(/\s+/g, "-"));
      if (seen[it.extId]) continue;
      const ok = await send(it, src).catch(e => { log("  lỗi gửi: " + e.message); return false; });
      if (ok) { if (!DRY) seen[it.extId] = new Date().toISOString(); n++; log(`  + ${it.name || "?"} ${it.phone || "(chưa có SĐT)"}`); }
      await jitter(300, 800);
    }
    log(`  ${n} khách mới / ${Object.keys(uniq).length} tìm thấy`);
    totalNew += n;
    if (!Object.keys(uniq).length && src.rowSelector) log("  (không thấy dòng nào – kiểm tra rowSelector hoặc xem ảnh chụp trong screenshots/)");
  } catch (err) {
    await warn(`${src.name}: lỗi ${err.message.split("\n")[0]}`);
  } finally { await page.close().catch(() => {}); await jitter(2000, 5000); }
}
fs.writeFileSync(SEEN_F, JSON.stringify(seen, null, 1));
log(`Xong: ${totalNew} khách mới gửi về CRM.`);
await ctx.close();
