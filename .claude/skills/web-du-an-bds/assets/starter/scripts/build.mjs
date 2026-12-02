#!/usr/bin/env node
/**
 * Build web dự án + blog SEO. Không cần cài thư viện (Node 18+).
 *   node scripts/build.mjs            -> build ra thư mục dist/
 *   node scripts/build.mjs --lint     -> build + in cảnh báo SEO từng bài
 *   BUILD_NOW="2026-12-05 08:00" node scripts/build.mjs   -> giả lập thời điểm (xem trước bài hẹn giờ)
 * Bài có ngày (date) trong tương lai hoặc status: draft sẽ KHÔNG được xuất bản -> hẹn giờ đăng tự động.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "dist");
const LINT = process.argv.includes("--lint");
const C = JSON.parse(fs.readFileSync(path.join(ROOT, "site.config.json"), "utf8"));
let SITE_URL = String(C.site.url || "").replace(/\/+$/, ""), URL_OK = true;
try { new URL(SITE_URL); } catch { URL_OK = false; console.log(`⚠ site.url "${SITE_URL}" chưa hợp lệ → tạm dùng https://example.com (nhớ sửa trước khi đăng!)`); SITE_URL = "https://example.com"; }
const BASE = (new URL(SITE_URL + "/").pathname).replace(/\/?$/, "/");
const abs = p => SITE_URL + BASE.replace(/\/$/, "") + "/" + String(p).replace(/^\/+/, "");
const rel = p => BASE + String(p).replace(/^\/+/, "");
const TZ = "+07:00";
const NOW = process.env.BUILD_NOW ? toDate(process.env.BUILD_NOW) : new Date();
const A = C.agent, P = C.project, L = C.lead || {};
const PER_PAGE = 12;
const warnings = [];

/* ---------------- tiện ích ---------------- */
function toDate(s) { s = String(s).trim().replace(" ", "T"); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) s += "T07:00"; if (!/[zZ]|[+-]\d\d:\d\d$/.test(s)) s += TZ; return new Date(s); }
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const strip = s => String(s ?? "").replace(/<[^>]+>/g, "");
const slugify = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const viDate = d => d.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric" });
const iso = d => d.toISOString();
const write = (p, s) => { const f = path.join(OUT, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const copyDir = (src, dst) => { if (!fs.existsSync(src)) return; fs.mkdirSync(dst, { recursive: true }); for (const e of fs.readdirSync(src, { withFileTypes: true })) { const s = path.join(src, e.name), d = path.join(dst, e.name); e.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d); } };
const imgExists = p => p && (/^https?:/.test(p) || fs.existsSync(path.join(ROOT, "public", p)));
const imgSrc = p => /^https?:/.test(p) ? p : rel(p);
const initial = (A.initial || A.name || "?").trim().charAt(0).toUpperCase();
const tel = "tel:" + String(A.phone).replace(/[^\d+]/g, "");
const zalo = "https://zalo.me/" + String(A.zalo || A.phone).replace(/\D/g, "");
const ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17 17 7M8 7h9v9"/></svg>';
const PHONE_IC = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>';
const CHECK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M20 6 9 17l-5-5"/></svg>';

/* ---------------- markdown tối giản (đủ dùng cho bài BĐS) ---------------- */
function inline(s) {
  return esc(s)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) => `<img src="${/^https?:|^\//.test(src) ? src : rel(src)}" alt="${alt}" loading="lazy">`)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, h) => `<a href="${h.startsWith("/") ? rel(h) : h}"${/^https?:/.test(h) && !h.startsWith(SITE_URL) ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}
function md(src) {
  const lines = src.replace(/\r/g, "").split("\n"), out = [], toc = [], faq = [];
  let i = 0, inFaq = false, curQ = null;
  const para = [];
  const flush = () => { if (para.length) { const t = para.join(" "); out.push(`<p>${inline(t)}</p>`); if (curQ) { curQ.a += (curQ.a ? " " : "") + strip(inline(t)); } para.length = 0; } };
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { flush(); i++; continue; }
    let m;
    if ((m = l.match(/^(#{2,3})\s+(.*)$/))) {
      flush();
      const lvl = m[1].length, text = m[2].trim(), id = slugify(text);
      if (lvl === 2) { toc.push([id, text]); inFaq = /câu hỏi thường gặp|faq|hỏi đáp/i.test(text); curQ = null; }
      if (lvl === 3 && inFaq) { curQ = { q: text, a: "" }; faq.push(curQ); }
      out.push(`<h${lvl} id="${id}">${inline(text)}</h${lvl}>`); i++; continue;
    }
    if (/^---+$/.test(l.trim())) { flush(); out.push("<hr>"); i++; continue; }
    if (l.trim() === "[[CTA]]") { flush(); out.push("%%CTA%%"); i++; continue; }
    if (l.startsWith(">")) { flush(); const b = []; while (i < lines.length && lines[i].startsWith(">")) b.push(lines[i++].replace(/^>\s?/, "")); out.push(`<blockquote>${inline(b.join(" "))}</blockquote>`); continue; }
    if (/^\s*[-*+]\s+/.test(l)) { flush(); const b = []; while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) b.push(`<li>${inline(lines[i++].replace(/^\s*[-*+]\s+/, ""))}</li>`); out.push(`<ul>${b.join("")}</ul>`); continue; }
    if (/^\s*\d+[.)]\s+/.test(l)) { flush(); const b = []; while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) b.push(`<li>${inline(lines[i++].replace(/^\s*\d+[.)]\s+/, ""))}</li>`); out.push(`<ol>${b.join("")}</ol>`); continue; }
    if (l.trim().startsWith("|")) {
      flush(); const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(lines[i++].trim().replace(/^\||\|$/g, "").split("|").map(c => c.trim()));
      const hasHead = rows[1] && rows[1].every(c => /^:?-{2,}:?$/.test(c));
      const head = hasHead ? `<thead><tr>${rows[0].map(c => `<th>${inline(c)}</th>`).join("")}</tr></thead>` : "";
      const body = (hasHead ? rows.slice(2) : rows).map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join("")}</tr>`).join("");
      out.push(`<div style="overflow-x:auto"><table>${head}<tbody>${body}</tbody></table></div>`); continue;
    }
    para.push(l.trim()); i++;
  }
  flush();
  return { html: out.join("\n"), toc, faq: faq.filter(f => f.a) };
}

/* ---------------- đọc bài viết ---------------- */
function parseFront(raw) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return [{}, raw];
  const fm = {};
  for (const line of m[1].split("\n")) { const mm = line.match(/^([A-Za-z_]+):\s*(.*)$/); if (mm) fm[mm[1]] = mm[2].trim().replace(/^["']|["']$/g, ""); }
  return [fm, m[2]];
}
const POST_DIR = path.join(ROOT, "content", "posts");
const allPosts = (fs.existsSync(POST_DIR) ? fs.readdirSync(POST_DIR) : []).filter(f => f.endsWith(".md")).map(f => {
  const [fm, body] = parseFront(fs.readFileSync(path.join(POST_DIR, f), "utf8").replace(/\r/g, ""));
  const date = toDate(fm.date || f.slice(0, 10));
  const slug = fm.slug || slugify(fm.title || f.replace(/^\d{4}-\d{2}-\d{2}-/, "").replace(/\.md$/, ""));
  const r = md(body);
  const words = strip(r.html).split(/\s+/).filter(Boolean).length;
  return { file: f, ...fm, slug, date, updated: fm.updated ? toDate(fm.updated) : date, tags: (fm.tags || "").split(",").map(s => s.trim()).filter(Boolean), body, ...r, words, url: `tin-tuc/${slug}/` };
});
const posts = allPosts.filter(p => (p.status || "publish") !== "draft" && p.date <= NOW).sort((a, b) => b.date - a.date);
const scheduled = allPosts.filter(p => (p.status || "publish") !== "draft" && p.date > NOW).sort((a, b) => a.date - b.date);
const slugs = new Set();
for (const p of allPosts) { if (slugs.has(p.slug)) warnings.push(`[TRÙNG SLUG] ${p.file}: "${p.slug}"`); slugs.add(p.slug); }

/* ---------------- SEO lint ---------------- */
function lint(p) {
  const w = [], t = p.title || "", d = p.description || "", kw = (p.keyword || "").toLowerCase();
  if (!t) w.push("thiếu title");
  if (t.length > 65) w.push(`title dài ${t.length} ký tự (nên ≤ 60–65)`);
  if (t.length && t.length < 30) w.push(`title ngắn ${t.length} ký tự`);
  if (!d) w.push("thiếu description"); else if (d.length < 110 || d.length > 165) w.push(`description ${d.length} ký tự (nên 120–160)`);
  if (!kw) w.push("thiếu keyword");
  else {
    if (!t.toLowerCase().includes(kw)) w.push("title chưa chứa keyword");
    const first = strip(p.html.split("</p>")[0] || "").toLowerCase();
    if (!first.includes(kw)) w.push("đoạn mở đầu chưa chứa keyword");
    if (!p.toc.some(([, h]) => h.toLowerCase().includes(kw.split(" ").slice(0, 2).join(" ")))) w.push("chưa có H2 nào chứa cụm từ khóa");
  }
  if (p.words < 700) w.push(`bài ngắn ${p.words} chữ (nên ≥ 900)`);
  if (p.toc.length < 3) w.push("ít hơn 3 mục H2");
  const internal = (p.body.match(/\]\(\/[^)]*\)/g) || []).length;
  if (internal < 2) w.push(`chỉ ${internal} link nội bộ (nên ≥ 2: trang chủ + 1 bài liên quan)`);
  if (/!\[\]\(/.test(p.body)) w.push("có ảnh thiếu alt");
  if (!p.cover) w.push("thiếu ảnh cover");
  else if (!imgExists(p.cover)) w.push(`không thấy ảnh cover public/${p.cover}`);
  if (!p.faq.length) w.push("chưa có mục 'Câu hỏi thường gặp' (### câu hỏi) – mất cơ hội FAQ/AI Overview");
  return w;
}

/* ---------------- khung trang ---------------- */
const th = C.site.theme || {};
const themeCss = `:root{${th.accent ? `--accent:${th.accent};` : ""}${th.accentSoft ? `--accent-soft:${th.accentSoft};` : ""}${th.accent2 ? `--accent-2:${th.accent2};` : ""}${th.ink ? `--ink:${th.ink};` : ""}${th.bg ? `--bg:${th.bg};` : ""}}`;
const logo = `<svg viewBox="0 0 40 40" width="36" height="36"><rect width="40" height="40" rx="12" fill="var(--ink)"/><path d="M11 21.5 20 13l9 8.5" fill="none" stroke="var(--accent-2)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M14.5 19.5V28h11v-8.5" fill="none" stroke="#F6F3EC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><text x="20" y="26.6" text-anchor="middle" font-family="Georgia,serif" font-size="8.5" fill="#F6F3EC">${esc(initial)}</text></svg>`;
const favicon = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='10' fill='${th.ink || "#12212A"}'/><text x='16' y='22' text-anchor='middle' font-family='Georgia' font-size='17' fill='#F6F3EC'>${initial}</text></svg>`)}`;
const agentLd = {
  "@type": "RealEstateAgent", "@id": SITE_URL + BASE + "#agent", name: A.brand || A.name, url: SITE_URL + BASE, telephone: A.phone,
  ...(A.email ? { email: A.email } : {}), areaServed: A.area || P.city,
  ...(P.heroImage ? { image: abs(P.heroImage) } : {}),
  sameAs: [A.facebook, A.youtube, A.tiktok].filter(Boolean)
};
const SITE_JS = { base: BASE, projectName: P.name, agent: { name: A.name, phone: A.phone, zalo: A.zalo }, lead: { endpoint: L.endpoint || "" }, units: C.units, payment: C.payment };

function head({ title, desc, url, image, type = "website", ld = [], extra = "" }) {
  const img = image && imgExists(image) ? abs(image) : (P.heroImage && imgExists(P.heroImage) ? abs(P.heroImage) : "");
  return `<!DOCTYPE html>
<html lang="${C.site.lang || "vi"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${abs(url)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="${type}">
<meta property="og:locale" content="vi_VN">
<meta property="og:site_name" content="${esc(A.brand || A.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${abs(url)}">
${img ? `<meta property="og:image" content="${img}">\n<meta name="twitter:card" content="summary_large_image">` : ""}
${C.site.gscVerification ? `<meta name="google-site-verification" content="${esc(C.site.gscVerification)}">` : ""}
${C.site.bingVerification ? `<meta name="msvalidate.01" content="${esc(C.site.bingVerification)}">` : ""}
<meta name="theme-color" content="${th.bg || "#F6F3EC"}">
<link rel="icon" href="${favicon}">
<link rel="alternate" type="application/rss+xml" title="Tin ${esc(P.name)}" href="${rel("rss.xml")}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+Display:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap&subset=vietnamese" rel="stylesheet">
<link rel="stylesheet" href="${rel("assets/styles.css")}">
<style>${themeCss}</style>
${extra}
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": [agentLd, ...ld] }).replace(/</g, "\\u003c")}</script>
${C.site.ga4 ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(C.site.ga4)}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${esc(C.site.ga4)}");</script>` : ""}
</head>
<body>
<a class="skip" href="#main">Bỏ qua, đến nội dung chính</a>`;
}

const NAV_HOME = [["tong-quan", "Tổng quan", C.overview], ["vi-tri", "Vị trí", C.location], ["tien-ich", "Tiện ích", C.amenities], ["can-ho", "Căn hộ", C.units], ["thanh-toan", "Thanh toán", C.payment]].filter(x => x[2]);
function nav(home) {
  const h = id => (home ? "" : BASE) + "#" + id;
  const items = [...NAV_HOME.map(([id, t]) => [h(id), t]), [rel("tin-tuc/"), "Tin tức"]];
  return `<nav class="nav" aria-label="Điều hướng chính">
  <a class="brand" href="${BASE}" aria-label="Về trang chủ">
    <span class="logo-mark" aria-hidden="true">${logo}</span>
    <span><b class="wordmark">${esc(A.brand || A.name)}</b><small>${esc(P.name)}</small></span>
  </a>
  <div class="nav-links">${items.map(([u, t]) => `<a href="${u}">${t}</a>`).join("")}</div>
  <a class="btn btn-accent mag" href="${h("lien-he")}">${esc(L.ctaLabel || "Nhận bảng hàng")} <span class="ic">${ARROW}</span></a>
  <button class="burger" aria-label="Mở menu" aria-expanded="false" aria-controls="overlay"><span></span><span></span></button>
</nav>
<div class="overlay" id="overlay" aria-hidden="true">
  ${items.map(([u, t]) => `<a href="${u}">${t}</a>`).join("\n  ")}
  <a href="${h("lien-he")}"><em>Liên hệ ${esc(A.name)}</em></a>
</div>`;
}
function footer(home) {
  const h = id => (home ? "" : BASE) + "#" + id;
  return `<footer>
  <div class="wrap">
    <div class="f-big">${esc(P.shortName || P.name)}, <em>cùng ${esc(A.name)}.</em></div>
    <p style="margin:18px 0 0;font-size:14px;color:var(--muted)">${esc(A.brand || A.name)} · Hotline, Zalo <a href="${tel}">${esc(A.phone)}</a></p>
    <div class="f-grid">
      <div><h4>Về trang này</h4><p class="disc">${esc(C.disclaimer || "")}</p></div>
      <div><h4>Khám phá</h4><ul>${NAV_HOME.map(([id, t]) => `<li><a href="${h(id)}">${t}</a></li>`).join("")}<li><a href="${rel("tin-tuc/")}">Tin tức ${esc(P.shortName || P.name)}</a></li></ul></div>
      <div><h4>Liên hệ</h4><ul><li>${esc(A.name)}</li><li>Hotline, Zalo: <a href="${tel}">${esc(A.phone)}</a></li><li><a href="${zalo}" target="_blank" rel="noopener">Nhắn Zalo</a></li>${P.developerUrl ? `<li><a href="${esc(P.developerUrl)}" target="_blank" rel="noopener nofollow">Trang chủ đầu tư</a></li>` : ""}${[["facebook", "Facebook"], ["youtube", "YouTube"], ["tiktok", "TikTok"]].filter(([k]) => A[k]).map(([k, t]) => `<li><a href="${esc(A[k])}" target="_blank" rel="noopener me">${t}</a></li>`).join("")}</ul></div>
    </div>
    <div class="f-bottom"><span>Cập nhật ${esc(C.site.updated || "")}</span><a href="#top">Lên đầu trang</a></div>
  </div>
</footer>
<a class="fab" href="${tel}" aria-label="Gọi ${esc(A.name)}"><span class="ic">${PHONE_IC}</span>Gọi ${esc(A.name)}</a>
<div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="Xem ảnh lớn" aria-hidden="true">
  <button class="x" type="button" aria-label="Đóng"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
  <div><img alt=""><p></p></div>
</div>
<script>window.SITE=${JSON.stringify(SITE_JS).replace(/</g, "\\u003c")};</script>
<script src="${rel("assets/app.js")}" defer></script>
</body>
</html>`;
}
const media = (src, alt, cls = "", cap = "", lazy = true) => `<div class="media zoomable ${cls}" data-cap="${esc(cap || alt)}"><img src="${imgSrc(src)}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'}></div>`;
const secHead = s => `<div class="head reveal${s.lead ? "" : " solo"}"><div><span class="eyebrow rv"><i></i>${esc(s.eyebrow || "")}</span><h2 class="rv" style="--i:1">${s.title || ""}</h2></div>${s.lead ? `<p class="lead rv" style="--i:2">${s.lead}</p>` : ""}</div>`;
const card = p => `<a class="card reveal" href="${rel(p.url)}"><div class="media"><img src="${imgSrc(p.cover || P.heroImage)}" alt="${esc(p.coverAlt || p.title)}" loading="lazy"></div><div class="body"><time datetime="${iso(p.date)}">${viDate(p.date)}</time><h3>${esc(p.title)}</h3><p>${esc(p.description || "")}</p></div></a>`;

/* ---------------- trang chủ ---------------- */
function landing() {
  const O = C.overview, Lc = C.location, M = C.masterplan, Am = C.amenities, U = C.units, H = C.handover, Pay = C.payment;
  const statV = s => s.text ? esc(s.text) : `<span class="count" data-to="${s.v}"${s.sep ? ' data-sep="1"' : ""}${s.pad ? ` data-pad="${s.pad}"` : ""}>0</span>${esc(s.suffix || "")}`;
  const latest = posts.slice(0, 6);
  const sections = [];
  sections.push(`<header class="hero" id="top">
  <div class="bg media">${`<img src="${imgSrc(P.heroImage)}" alt="${esc(P.heroAlt || P.name)}" fetchpriority="high">`}</div>
  <div class="wrap hero-grid">
    <div>
      <span class="eyebrow"><i></i>${esc(P.eyebrow || P.location)}</span>
      <h1><span class="ln"><span>${P.headline?.[0] || esc(P.name)}</span></span>${P.headline?.[1] ? `<span class="ln"><span>${P.headline[1]}</span></span>` : ""}</h1>
      <p>${esc(P.intro || "")}</p>
      <div class="hero-actions">
        ${U ? `<a class="btn btn-light mag" href="#can-ho">Xem mặt bằng căn hộ <span class="ic">${ARROW}</span></a>` : `<a class="btn btn-light mag" href="#lien-he">${esc(L.ctaLabel || "Nhận bảng hàng")} <span class="ic">${ARROW}</span></a>`}
        ${Pay ? `<a class="link" href="#thanh-toan">Phương án thanh toán ${ARROW}</a>` : ""}
      </div>
    </div>
    <aside class="agent-card" aria-label="Thông tin chuyên viên tư vấn">
      <div class="agent-core">
        <div class="agent-top"><span class="av">${esc(initial)}</span><div><b>${esc(A.name)}</b><span>${esc(A.title || "")}</span></div></div>
        <ul>${(A.promises || []).map(t => `<li>${CHECK}${esc(t)}</li>`).join("")}</ul>
        <a class="btn btn-dark" href="${tel}"><span>Gọi ${esc(A.phone)}</span><span class="ic">${PHONE_IC}</span></a>
      </div>
    </aside>
  </div>
  <span class="scroll-cue" aria-hidden="true"></span>
</header>`);
  if (P.marquee?.length) { const sp = P.marquee.map(t => `<span>${esc(t)}</span>`).join(""); sections.push(`<div class="marquee" aria-hidden="true"><div class="marquee-track">${sp}${sp}</div></div>`); }
  if (O) sections.push(`<section class="sec" id="tong-quan"><div class="wrap">${secHead(O)}
    <div class="ov reveal">
      <div class="bezel rv">${media(O.image, O.imageAlt || P.name)}</div>
      <div class="ov-stats">
        ${(O.stats || []).map((s, i) => `<div class="st ${s.style || ""} rv" style="--i:${i + 1}"><span class="k">${esc(s.k)}</span><div class="v">${statV(s)}<small>${esc(s.small || "")}</small></div></div>`).join("\n        ")}
        ${O.types?.length ? `<div class="st dark wide rv" style="--i:5"><span class="k">Loại hình sản phẩm</span><div class="types-line">${O.types.map(t => `<span>${esc(t)}</span>`).join("")}</div></div>` : ""}
      </div>
    </div></div></section>`);
  if (Lc) sections.push(`<section class="sec loc" id="vi-tri"><div class="wrap loc-grid">
    <div class="reveal"><span class="eyebrow rv"><i></i>${esc(Lc.eyebrow)}</span><h2 class="rv" style="--i:1;margin-top:20px">${Lc.title}</h2><p class="lead rv" style="--i:2;margin-top:20px">${esc(Lc.lead || "")}</p>
      <ol class="reasons rv" style="--i:3">${(Lc.reasons || []).map(r => `<li>${esc(r)}</li>`).join("")}</ol></div>
    <div class="loc-media reveal">
      ${Lc.images?.[0] ? `<div class="bezel rv">${media(Lc.images[0].src, Lc.images[0].alt, "par")}</div>` : ""}
      ${Lc.images?.length > 1 ? `<div class="row">${Lc.images.slice(1, 3).map((m, i) => media(m.src, m.alt, "rv").replace('class="media', `style="--i:${i + 1}" class="media`)).join("")}</div>` : ""}
    </div></div></section>`);
  if (M) sections.push(`<section class="sec" id="mat-bang"><div class="wrap">${secHead(M)}
    <div class="mp-wrap reveal"><div class="mp-scroll rv" id="mpScroll">${media(M.image, "Mặt bằng tổng thể " + P.name)}</div><span class="mp-hint">Vuốt ngang để xem</span></div>
    <div class="mp-stats reveal">${(M.stats || []).map((s, i) => `<div class="rv" style="--i:${i}"><b>${statV(s)}</b><span>${esc(s.label)}</span></div>`).join("")}</div>
  </div></section>`);
  if (Am?.groups?.length) sections.push(`<section class="sec loc" id="tien-ich"><div class="wrap">${secHead(Am)}
    <div class="am-bar">
      <div class="am-tabs" role="tablist" aria-label="Nhóm tiện ích"><span class="pill" aria-hidden="true"></span>${Am.groups.map((g, i) => `<button role="tab" aria-selected="${i === 0}" aria-controls="rail${i}" id="tab${i}"${i ? ' tabindex="-1"' : ""}>${esc(g.name)}</button>`).join("")}</div>
      <div class="am-arrows"><button type="button" data-dir="-1" aria-label="Ảnh trước"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg></button><button type="button" data-dir="1" aria-label="Ảnh tiếp"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg></button></div>
    </div>
    ${Am.groups.map((g, i) => `<div class="rail" id="rail${i}" role="tabpanel" aria-labelledby="tab${i}"${i ? " hidden" : ""}>${g.items.map(it => `<figure class="slide">${media(it.src, it.alt || it.title, "", it.title)}<figcaption>${esc(it.title)}<span>${esc(it.tag || g.name)}</span></figcaption></figure>`).join("")}</div>`).join("\n")}
  </div></section>`);
  if (U?.towers?.length) sections.push(`<section class="sec units" id="can-ho"><div class="wrap">${secHead(U)}
    <div class="unit-top">
      ${U.towers.length > 1 ? `<div class="tw-toggle" role="group" aria-label="Chọn tòa"><span class="pill" aria-hidden="true"></span>${U.towers.map((t, i) => `<button type="button" aria-pressed="${i === 0}" data-tw="${esc(t.id)}">${esc(t.name)}</button>`).join("")}</div>` : `<div></div>`}
      <div class="unit-tabs" role="tablist" aria-label="Loại căn hộ" id="unitTabs"></div>
    </div>
    <div class="unit-panel" id="unitPanel" role="tabpanel" aria-live="polite"></div>
    <noscript><ul>${U.towers.flatMap(t => t.items.map(u => `<li>${esc(t.name)} – ${esc(u.name)}: tim tường ${esc(u.tt)} m², thông thủy ${esc(u.th)} m²</li>`)).join("")}</ul></noscript>
    ${U.note ? `<div class="unit-note"><span>${esc(U.note)}</span></div>` : ""}
  </div></section>`);
  if (H) {
    const cls = ["a", "b", "c", "d", "e", "f"];
    sections.push(`<section class="sec" id="ban-giao"><div class="wrap">${secHead(H)}
    <div class="ho reveal">${(H.images || []).slice(0, 6).map((m, i) => media(m.src, m.alt, `${cls[i]} rv`).replace('class="media', `style="--i:${i}" class="media`)).join("")}</div>
    <div class="specs reveal">${(H.specs || []).map(([b, p], i) => `<div class="rv" style="--i:${i}"><b>${esc(b)}</b><p>${esc(p)}</p></div>`).join("")}</div>
  </div></section>`);
  }
  if (Pay?.plans?.length) sections.push(`<section class="sec pay" id="thanh-toan"><div class="wrap pay-grid">
    <div class="reveal"><span class="eyebrow rv"><i></i>${esc(Pay.eyebrow)}</span><h2 class="rv" style="--i:1;margin-top:20px">${Pay.title}</h2><p class="lead rv" style="--i:2;margin-top:20px">${esc(Pay.lead || "")}</p><div class="pay-list rv" style="--i:3" id="payList"></div></div>
    <div class="pay-card reveal" id="payCard" aria-live="polite"></div>
  </div></section>`);
  if (latest.length) sections.push(`<section class="sec news" id="tin-moi"><div class="wrap">
    ${secHead({ eyebrow: "Tin mới cập nhật", title: `Tin tức <em>${esc(P.shortName || P.name)}</em>`, lead: `Giá bán, chính sách, tiến độ và phân tích mới nhất do ${esc(A.name)} cập nhật hằng ngày.` })}
    <div class="news-grid">${latest.map(card).join("")}</div>
    <div class="news-more"><a class="btn btn-dark mag" href="${rel("tin-tuc/")}">Xem tất cả tin <span class="ic">${ARROW}</span></a></div>
  </div></section>`);
  if (C.faq?.length) sections.push(`<section class="sec" id="hoi-dap" style="padding-top:0"><div class="wrap" style="max-width:980px">
    ${secHead({ eyebrow: "Hỏi đáp", title: `Câu hỏi thường gặp về <em>${esc(P.shortName || P.name)}</em>`, lead: "" })}
    <div class="faq prose" style="max-width:none">${C.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
  </div></section>`);
  sections.push(contactSection());
  const ld = [
    { "@type": "WebSite", "@id": SITE_URL + BASE + "#website", url: SITE_URL + BASE, name: A.brand || A.name, inLanguage: "vi-VN" },
    { "@type": "WebPage", url: abs(""), name: P.seoTitle || P.name, about: { "@type": "Place", name: P.name, address: P.location + ", " + P.city, ...(P.geo?.lat ? { geo: { "@type": "GeoCoordinates", latitude: P.geo.lat, longitude: P.geo.lng } } : {}) } },
    ...(C.faq?.length ? [{ "@type": "FAQPage", mainEntity: C.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }] : [])
  ];
  return head({ title: P.seoTitle || P.name, desc: P.seoDescription, url: "", image: P.heroImage, ld }) + nav(true) + `\n<main id="main">\n${sections.join("\n\n")}\n</main>\n` + footer(true);
}

function contactSection() {
  return `<section class="sec" id="lien-he"><div class="wrap contact-grid reveal">
    <div class="k-left rv">
      ${P.heroImage ? `<div class="bgimg"><img src="${imgSrc(P.heroImage)}" alt="" loading="lazy"></div>` : ""}
      <span class="eyebrow"><i></i>Đồng hành cùng ${esc(A.name)}</span>
      <h2>Một người tư vấn, <em>từ đầu</em> đến khi nhận nhà</h2>
      <ul class="why">${(A.why || []).map(([b, t], i) => `<li><span class="n">${String(i + 1).padStart(2, "0")}</span><span><b>${esc(b)}</b>${esc(t)}</span></li>`).join("")}</ul>
      <div class="k-contact"><span class="av">${esc(initial)}</span><div><b>${esc(A.name)}</b><span>Hotline, Zalo: <a href="${tel}">${esc(A.phone)}</a></span></div></div>
    </div>
    <div class="k-right rv" style="--i:1">
      <form id="leadForm" novalidate>
        <div><h3 style="font-family:var(--serif);font-weight:300;font-size:clamp(28px,2.8vw,38px);letter-spacing:-.015em;line-height:1.1">${esc(L.formTitle || "Nhận bảng hàng")}</h3>
          <p class="help" style="font-size:14px;margin:8px 0 0">${esc(A.name)} phản hồi qua Zalo hoặc điện thoại.</p></div>
        <div class="f2">
          <div class="field" id="f-name"><label for="name">Họ và tên</label><input id="name" autocomplete="name" placeholder="Ví dụ: Nguyễn Văn An"><span class="help">Để xưng hô cho đúng.</span><span class="err">Vui lòng nhập họ tên, tối thiểu 2 ký tự.</span></div>
          <div class="field" id="f-phone"><label for="phone">Số điện thoại</label><input id="phone" inputmode="tel" autocomplete="tel" placeholder="09xx xxx xxx"><span class="help">Số di động Việt Nam, 10 chữ số.</span><span class="err">Số chưa đúng định dạng, ví dụ 0912 345 678.</span></div>
        </div>
        ${L.needs?.length ? `<div class="field"><span class="lb" id="needLbl">Sản phẩm quan tâm</span><div class="chips" role="group" aria-labelledby="needLbl" id="needChips">${L.needs.map(n => `<label><input type="checkbox" name="need" value="${esc(n)}"><span>${esc(n)}</span></label>`).join("")}</div></div>` : ""}
        <div class="f2">
          ${C.payment?.plans?.length ? `<div class="field"><label for="payPick">Phương án thanh toán</label><select id="payPick"><option>Chưa chọn</option>${C.payment.plans.map(p => `<option>${esc(p.name)}</option>`).join("")}</select></div>` : ""}
          <div class="field"><label for="budget">Ngân sách dự kiến</label><select id="budget"><option>Chưa xác định</option>${(L.budgets || []).map(b => `<option>${esc(b)}</option>`).join("")}</select></div>
        </div>
        <div class="field"><label for="note">Ghi chú</label><textarea id="note" placeholder="Hướng view mong muốn, thời gian xem nhà mẫu..."></textarea></div>
        <input class="hp" id="hp" name="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
        ${L.consent ? `<label class="consent"><input type="checkbox" id="consent" checked><span>${esc(L.consent)}</span></label>` : ""}
        <button class="btn btn-dark submit mag" type="submit"><span style="display:inline-flex;align-items:center;gap:14px">Gửi cho ${esc(A.name)} <span class="ic">${ARROW}</span></span><span class="sk" aria-hidden="true"></span></button>
      </form>
      <div class="done" id="done" aria-live="polite">
        <span class="eyebrow" style="justify-self:start"><i></i>Đã nhận thông tin</span>
        <h3>${esc(A.name)} sẽ liên hệ sớm. Muốn nhanh hơn, gửi tin này qua Zalo:</h3>
        <pre id="msgOut"></pre>
        <div class="row"><button class="btn btn-dark" type="button" id="copyBtn">Sao chép nội dung <span class="ic">${ARROW}</span></button><a class="link" id="zaloLink" href="${zalo}" target="_blank" rel="noopener">Mở Zalo của ${esc(A.name)}</a><button class="link" type="button" id="editBtn">Sửa thông tin</button></div>
        <span class="note" id="copyNote"></span>
      </div>
    </div>
  </div></section>`;
}

/* ---------------- trang bài viết ---------------- */
function related(p) {
  const score = q => (q.tags.filter(t => p.tags.includes(t)).length * 3) + ((q.keyword || "").split(" ").filter(w => (p.keyword || "").includes(w)).length);
  return posts.filter(q => q.slug !== p.slug).map(q => [score(q), q]).sort((a, b) => b[0] - a[0] || b[1].date - a[1].date).slice(0, 3).map(x => x[1]);
}
function postPage(p) {
  const cta = `<div class="cta-inline"><b>Cần bảng giá và quỹ căn mới nhất?</b><a class="btn btn-accent" href="${zalo}" target="_blank" rel="noopener">Nhắn Zalo ${esc(A.name)} <span class="ic">${ARROW}</span></a></div>`;
  let body = p.html;
  if (body.includes("%%CTA%%")) body = body.replace("%%CTA%%", cta).replace(/%%CTA%%/g, "");
  else { let n = 0; body = body.replace(/<h2 /g, m => (++n === 3 ? cta + "\n" + m : m)); if (n < 3) body += cta; }
  const rel3 = related(p);
  const ld = [
    { "@type": "BlogPosting", headline: p.title, description: p.description, datePublished: iso(p.date), dateModified: iso(p.updated), inLanguage: "vi-VN", mainEntityOfPage: abs(p.url), ...(p.cover && imgExists(p.cover) ? { image: abs(p.cover) } : {}), author: { "@type": "Person", name: A.name, url: SITE_URL + BASE }, publisher: { "@id": SITE_URL + BASE + "#agent" }, keywords: [p.keyword, ...p.tags].filter(Boolean).join(", ") },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Trang chủ", item: abs("") }, { "@type": "ListItem", position: 2, name: "Tin tức", item: abs("tin-tuc/") }, { "@type": "ListItem", position: 3, name: p.title, item: abs(p.url) }] },
    ...(p.faq.length ? [{ "@type": "FAQPage", mainEntity: p.faq.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }] : [])
  ];
  return head({ title: p.seoTitle || p.title, desc: p.description, url: p.url, image: p.cover, type: "article", ld, extra: `<meta property="article:published_time" content="${iso(p.date)}">\n<meta property="article:modified_time" content="${iso(p.updated)}">` }) + nav(false) + `
<main id="main">
<div class="wrap page-top">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="${BASE}">Trang chủ</a><span>/</span><a href="${rel("tin-tuc/")}">Tin tức</a><span>/</span><span>${esc(p.title)}</span></nav>
  <header class="post-head">
    ${p.tags[0] ? `<span class="eyebrow" style="margin-top:22px"><i></i>${esc(p.tags[0])}</span>` : ""}
    <h1>${esc(p.title)}</h1>
    <div class="post-meta"><span>${esc(A.name)}</span><time datetime="${iso(p.date)}">Đăng ${viDate(p.date)}</time>${+p.updated > +p.date ? `<time datetime="${iso(p.updated)}">Cập nhật ${viDate(p.updated)}</time>` : ""}<span>${Math.max(1, Math.round(p.words / 220))} phút đọc</span></div>
  </header>
  ${p.cover ? `<figure class="post-cover">${media(p.cover, p.coverAlt || p.title, "", "", false)}</figure>` : ""}
  <div class="post-layout">
    <article class="prose">
      ${p.toc.length >= 3 ? `<nav class="toc" aria-label="Mục lục"><b>Mục lục</b><ol>${p.toc.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join("")}</ol></nav>` : ""}
      ${body}
      <p style="margin-top:2em;font-size:14px;color:var(--muted)">${esc(C.disclaimer || "")}</p>
    </article>
    <aside class="aside">
      <div class="mini-lead">
        <h3>Nhận bảng giá ${esc(P.shortName || P.name)}</h3>
        <p>${esc(A.name)} gửi bảng hàng, chính sách và quỹ căn mới nhất qua Zalo.</p>
        <form novalidate>
          <input name="name" autocomplete="name" placeholder="Họ và tên" aria-label="Họ và tên">
          <input name="phone" inputmode="tel" autocomplete="tel" placeholder="Số điện thoại" aria-label="Số điện thoại">
          <input class="hp" name="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
          <button class="btn btn-accent" type="submit">Nhận bảng giá <span class="ic">${ARROW}</span></button>
        </form>
        <p class="ok">Đã nhận. ${esc(A.name)} sẽ liên hệ trong ít phút. Gọi ngay: <a href="${tel}">${esc(A.phone)}</a></p>
      </div>
      <a class="btn btn-dark" href="${tel}" style="justify-content:space-between"><span>Gọi ${esc(A.phone)}</span><span class="ic">${PHONE_IC}</span></a>
    </aside>
  </div>
</div>
${rel3.length ? `<section class="related"><div class="wrap"><h2>Bài <em>liên quan</em></h2><div class="news-grid">${rel3.map(card).join("")}</div></div></section>` : ""}
${contactSection()}
</main>
` + footer(false);
}

function listPage(page, total) {
  const items = posts.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const url = page === 1 ? "tin-tuc/" : `tin-tuc/trang/${page}/`;
  const title = `Tin tức ${P.name}${page > 1 ? ` – Trang ${page}` : ""} | ${A.brand || A.name}`;
  return head({ title, desc: `Tin tức ${P.name} cập nhật hằng ngày: giá bán, chính sách, tiến độ, pháp lý, phân tích đầu tư.`, url, ld: [{ "@type": "CollectionPage", name: title, url: abs(url) }] }) + nav(false) + `
<main id="main"><div class="wrap">
  <div class="list-head"><span class="eyebrow"><i></i>Cập nhật hằng ngày</span><h1>Tin tức <em style="color:var(--accent)">${esc(P.shortName || P.name)}</em></h1></div>
  <div class="news-grid">${items.map(card).join("") || "<p>Chưa có bài viết.</p>"}</div>
  ${total > 1 ? `<nav class="pager" aria-label="Phân trang">${Array.from({ length: total }, (_, i) => i + 1).map(n => n === page ? `<span>${n}</span>` : `<a href="${rel(n === 1 ? "tin-tuc/" : `tin-tuc/trang/${n}/`)}">${n}</a>`).join("")}</nav>` : ""}
</div>
${contactSection()}
</main>` + footer(false);
}

/* ---------------- chạy build ---------------- */
fs.rmSync(OUT, { recursive: true, force: true });
copyDir(path.join(ROOT, "public"), OUT);
copyDir(path.join(ROOT, "theme"), path.join(OUT, "assets"));
write("index.html", landing());
const pages = Math.max(1, Math.ceil(posts.length / PER_PAGE));
for (let n = 1; n <= pages; n++) write(n === 1 ? "tin-tuc/index.html" : `tin-tuc/trang/${n}/index.html`, listPage(n, pages));
for (const p of posts) write(p.url + "index.html", postPage(p));
write("404.html", head({ title: "Không tìm thấy trang", desc: "Trang không tồn tại.", url: "404.html" }).replace('content="index,follow,max-image-preview:large"', 'content="noindex"') + nav(false) + `<main id="main"><div class="wrap list-head"><h1>Không tìm thấy trang</h1><p class="lead" style="margin-top:20px">Có thể bài đã đổi địa chỉ. Về <a class="link" href="${BASE}">trang chủ</a> hoặc <a class="link" href="${rel("tin-tuc/")}">xem tin mới</a>.</p></div></main>` + footer(false));

const lastmod = posts[0] ? iso(posts[0].updated > posts[0].date ? posts[0].updated : posts[0].date) : iso(NOW);
const urls = [["", lastmod, "1.0"], ["tin-tuc/", lastmod, "0.8"], ...posts.map(p => [p.url, iso(p.updated), "0.7"]), ...Array.from({ length: pages - 1 }, (_, i) => [`tin-tuc/trang/${i + 2}/`, lastmod, "0.3"])];
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, m, pr]) => `  <url><loc>${abs(u)}</loc><lastmod>${m}</lastmod><priority>${pr}</priority></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${abs("sitemap.xml")}\n`);
write("rss.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>\n<title>${esc("Tin tức " + P.name)}</title><link>${abs("tin-tuc/")}</link><description>${esc(P.seoDescription || "")}</description><language>vi</language>\n<atom:link href="${abs("rss.xml")}" rel="self" type="application/rss+xml"/>\n${posts.slice(0, 30).map(p => `<item><title>${esc(p.title)}</title><link>${abs(p.url)}</link><guid>${abs(p.url)}</guid><pubDate>${p.date.toUTCString()}</pubDate><description>${esc(p.description || "")}</description></item>`).join("\n")}\n</channel></rss>\n`);
write("llms.txt", `# ${P.name} – ${A.brand || A.name}\n\n> ${strip(P.seoDescription || "")}\n\nChuyên viên: ${A.name} · Hotline/Zalo: ${A.phone}\nChủ đầu tư: ${P.developer || ""} · Vị trí: ${P.location || ""}, ${P.city || ""}\n\n## Trang chính\n- [Tổng quan dự án](${abs("")})\n- [Tin tức](${abs("tin-tuc/")})\n\n## Bài viết\n${posts.slice(0, 100).map(p => `- [${p.title}](${abs(p.url)}): ${p.description || ""}`).join("\n")}\n`);
if (C.site.indexNowKey) write(`${C.site.indexNowKey}.txt`, C.site.indexNowKey);
const host = new URL(SITE_URL).hostname;
if (URL_OK && !/github\.io$/.test(host) && !fs.existsSync(path.join(ROOT, "public", "CNAME"))) write("CNAME", host + "\n");
write(".nojekyll", "");
fs.writeFileSync(path.join(OUT, "published.json"), JSON.stringify(posts.map(p => ({ url: abs(p.url), date: iso(p.date), updated: iso(p.updated) })), null, 1));

/* báo cáo */
const missing = [];
const checkImg = (p, where) => { if (p && !imgExists(p)) missing.push(`${p} (${where})`); };
checkImg(P.heroImage, "hero"); checkImg(C.overview?.image, "overview"); checkImg(C.masterplan?.image, "masterplan");
C.location?.images?.forEach(m => checkImg(m.src, "location")); C.amenities?.groups?.forEach(g => g.items.forEach(m => checkImg(m.src, "tiện ích")));
C.units?.towers?.forEach(t => t.items.forEach(u => checkImg(u.img, "mặt bằng " + u.name))); C.handover?.images?.forEach(m => checkImg(m.src, "bàn giao"));
const placeholders = JSON.stringify({ ...C, _huong_dan: "" }).match(/\[[^\]"]{2,40}\]/g) || [];
console.log(`✔ Build xong: ${posts.length} bài đã đăng, ${scheduled.length} bài hẹn giờ, ${allPosts.length - posts.length - scheduled.length} bản nháp → dist/`);
if (scheduled.length) console.log("  Lịch đăng tiếp theo:\n" + scheduled.slice(0, 7).map(p => `   • ${p.date.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}  ${p.title}`).join("\n"));
if (placeholders.length) console.log(`⚠ Còn ${placeholders.length} chỗ [ĐIỀN] trong site.config.json, ví dụ: ${[...new Set(placeholders)].slice(0, 5).join(", ")}`);
if (missing.length) console.log(`⚠ Thiếu ${missing.length} ảnh trong public/: ${missing.slice(0, 6).join("; ")}${missing.length > 6 ? "…" : ""}`);
if (!L.endpoint) console.log("⚠ lead.endpoint trống: form vẫn chạy (chuyển sang Zalo) nhưng lead KHÔNG được lưu về Google Sheet. Làm theo hướng dẫn đầu file integrations/lead-apps-script.gs");
warnings.forEach(w => console.log("⚠ " + w));
if (LINT) {
  let bad = 0;
  for (const p of [...posts, ...scheduled]) { const w = lint(p); if (w.length) { bad++; console.log(`\n✎ ${p.file}\n   - ${w.join("\n   - ")}`); } }
  console.log(bad ? `\n${bad} bài cần sửa theo gợi ý trên.` : "\n✔ Tất cả bài đạt chuẩn SEO cơ bản.");
}
