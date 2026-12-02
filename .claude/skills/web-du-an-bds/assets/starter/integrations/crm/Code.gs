/**
 * MINI CRM BĐS — lõi: cấu hình, bảng dữ liệu, phân loại nguồn, nhận lead từ web.
 * Cài đặt: xem README.md cùng thư mục.
 */

/* ===================== CẤU HÌNH (sửa được) ===================== */
const CRM = {
  SHEET_KH: "KhachHang",
  SHEET_LOG: "NhatKy",
  SHEET_IMPORT: "NhapTay",
  // Mức quan tâm -> số ngày giữa 2 lần nhắc
  LEVELS: [
    { code: "A", name: "A · Nét – quan tâm sâu",        days: 1 },
    { code: "B", name: "B · Quan tâm vừa",              days: 3 },
    { code: "C", name: "C · Hời hợt / quan tâm SP khác", days: 5 },
    { code: "D", name: "D · Cần chăm thêm",             days: 10 },
    { code: "E", name: "E · Rác / chưa có nhu cầu",     days: 20 }
  ],
  NEW_DAYS: 1, // khách chưa phân loại: nhắc mỗi ngày cho tới khi gọi được
  STATUSES: ["Mới", "Đã gọi", "Không nghe máy", "Đã nhắn Zalo", "Đã gửi bảng giá", "Hẹn xem nhà mẫu", "Đã xem nhà mẫu", "Đặt cọc", "Đã mua", "Dừng chăm"],
  STOP_STATUSES: ["Đã mua", "Dừng chăm"],
  CHANNELS: ["Website", "Facebook", "Instagram", "Messenger", "TikTok", "YouTube", "Zalo", "Google", "Giới thiệu", "Khác"],
  SOURCE_TYPES: ["QC", "Organic", "Giới thiệu", "Chưa rõ"],
  // Từ khoá trong comment/tin nhắn cho thấy khách có nhu cầu (không dấu, chữ thường)
  INTENT_WORDS: ["gia", "bao nhieu", "ib", "inbox", "check", "tu van", "quan tam", "sdt", "zalo", "xin", "con can", "bang gia", "chinh sach", "dat coc", "xem nha", "nha mau", "phap ly", "vay", "cho thue", "dien tich", "mat bang", "lien he", "goi", "?"]
};

const KH_COLS = ["ID", "Ngày vào", "Họ tên", "SĐT", "Kênh", "Loại nguồn", "Chi tiết nguồn", "Sản phẩm quan tâm", "Ngân sách",
  "Lời nhắn đầu", "Mức quan tâm", "Trạng thái", "Lần chăm cuối", "Nhắc tiếp", "Số lần chăm", "Ghi chú gần nhất", "Người chăm", "Link hồ sơ", "Mã ngoài"];
const LOG_COLS = ["Thời gian", "ID khách", "Họ tên", "Hành động", "Trạng thái", "Mức quan tâm", "Ghi chú", "Người ghi"];
const IMPORT_COLS = ["Họ tên", "SĐT", "Kênh", "Loại nguồn (QC/Organic/Giới thiệu)", "Chi tiết nguồn", "Sản phẩm quan tâm", "Lời nhắn", "Link hồ sơ", "Đã nhập"];

/* ===================== TIỆN ÍCH ===================== */
function prop_(k, def) { const v = PropertiesService.getScriptProperties().getProperty(k); return v == null || v === "" ? def : v; }
function setProp_(k, v) { PropertiesService.getScriptProperties().setProperty(k, String(v)); }
function noAccent_(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase(); }
function normPhone_(s) {
  let d = String(s || "").replace(/[^\d+]/g, "");
  if (d.indexOf("+84") === 0) d = "0" + d.slice(3); else if (d.indexOf("84") === 0 && d.length === 11) d = "0" + d.slice(2);
  return /^0(3|5|7|8|9)\d{8}$/.test(d) ? d : "";
}
/** Tìm SĐT Việt Nam trong 1 đoạn văn (comment, tin nhắn): chấp nhận 0912 345 678, 0912.345.678, +84 912345678 */
function findPhone_(text) {
  const m = String(text || "").match(/(\+?84|0)[\s.\-]?(3|5|7|8|9)(?:[\s.\-]?\d){8}/);
  return m ? normPhone_(m[0]) : "";
}
function hasIntent_(text) { const t = noAccent_(text); return CRM.INTENT_WORDS.some(w => t.indexOf(w) >= 0); }
function today_() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
function addDays_(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); x.setHours(0, 0, 0, 0); return x; }
function daysBetween_(a, b) { return Math.round((addDays_(b, 0) - addDays_(a, 0)) / 864e5); }
function levelOf_(v) { const c = String(v || "").trim().charAt(0).toUpperCase(); return CRM.LEVELS.filter(l => l.code === c)[0] || null; }
function levelName_(code) { const l = levelOf_(code); return l ? l.name : "Chưa phân loại"; }
function fmtDate_(d) { return d instanceof Date && !isNaN(d) ? Utilities.formatDate(d, Session.getScriptTimeZone() || "Asia/Ho_Chi_Minh", "dd/MM") : ""; }
function newId_() { return "KH" + Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "yyMMdd") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase(); }

/* ===================== BẢNG ===================== */
function sheet_(name, cols) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(cols); sh.setFrozenRows(1); sh.getRange(1, 1, 1, cols.length).setFontWeight("bold"); }
  return sh;
}
/** Đọc bảng thành mảng object (theo tên cột) + hàm ghi lại 1 dòng. */
function table_(name, cols) {
  const sh = sheet_(name, cols);
  const values = sh.getDataRange().getValues();
  const head = values[0].map(String);
  const rows = values.slice(1).map((r, i) => { const o = { _row: i + 2 }; head.forEach((h, j) => o[h] = r[j]); return o; });
  return {
    sh, head, rows,
    save(o) { sh.getRange(o._row, 1, 1, head.length).setValues([head.map(h => o[h] === undefined ? "" : o[h])]); },
    add(o) { const r = head.map(h => o[h] === undefined ? "" : o[h]); sh.appendRow(r); o._row = sh.getLastRow(); rows.push(o); return o; }
  };
}
function log_(kh, action, note, by) {
  sheet_(CRM.SHEET_LOG, LOG_COLS).appendRow([new Date(), kh["ID"], kh["Họ tên"], action, kh["Trạng thái"], kh["Mức quan tâm"], note || "", by || "hệ thống"]);
}

/* ===================== PHÂN LOẠI NGUỒN ===================== */
/**
 * Trả về {channel, type, detail}. type: QC | Organic | Giới thiệu | Chưa rõ
 * Quy tắc (ưu tiên từ trên xuống):
 *  1. Lead từ form quảng cáo (Facebook/TikTok Lead Ads), comment trên bài quảng cáo -> QC
 *  2. gclid -> QC Google; ttclid -> QC TikTok; wbraid/gbraid -> QC Google
 *  3. utm_medium là cpc/ppc/paid/ads/cpm/paid_social/sponsored -> QC (kênh theo utm_source)
 *  4. utm_medium là social/organic/video/referral -> Organic (kênh theo utm_source)
 *  5. referrer: google/bing/coccoc -> Organic (SEO); facebook/instagram/tiktok/youtube/zalo -> Organic MXH
 *  6. không có gì -> Website · Chưa rõ (khách gõ thẳng tên miền / mở từ Zalo, Messenger không mang referrer)
 */
function classify_(p) {
  p = p || {};
  const src = noAccent_(p.utm_source), med = noAccent_(p.utm_medium), ref = noAccent_(p.referrer);
  const camp = p.utm_campaign ? " · " + p.utm_campaign : "";
  const chanOf = s => { const t = String(s || "").split(/[^a-z0-9]+/), has = function () { return [].slice.call(arguments).some(w => t.indexOf(w) >= 0); };
    return has("fb", "facebook", "meta", "messenger") ? "Facebook" : has("ig", "instagram") ? "Instagram" : has("tiktok", "tt") ? "TikTok" : has("youtube", "yt", "youtu") ? "YouTube" : has("zalo") ? "Zalo" : has("gbp", "maps") ? "Google" : has("google", "gg", "adwords") ? "Google" : ""; };
  if (p.origin === "fb_leadgen") return { channel: p.platform === "ig" ? "Instagram" : "Facebook", type: "QC", detail: "Form QC" + (p.detail ? " · " + p.detail : "") };
  if (p.origin === "fb_ad_comment") return { channel: "Facebook", type: "QC", detail: "Comment bài QC" + (p.detail ? " · " + p.detail : "") };
  if (p.origin === "tiktok_leadgen") return { channel: "TikTok", type: "QC", detail: "Form QC TikTok" + (p.detail ? " · " + p.detail : "") };
  if (p.gclid || p.gbraid || p.wbraid) return { channel: "Google", type: "QC", detail: "Google Ads" + camp };
  if (p.ttclid) return { channel: "TikTok", type: "QC", detail: "TikTok Ads" + camp };
  if (/^(cpc|ppc|paid|ads?|cpm|cpa|paid[_ -]?social|sponsored|boost)$/.test(med)) return { channel: chanOf(src) || "Khác", type: "QC", detail: (p.utm_source || "") + " / " + p.utm_medium + camp };
  if (med) return { channel: chanOf(src) || (src === "gioi-thieu" || src === "referral" ? "Giới thiệu" : "Khác"), type: /referral|gioi/.test(med + src) ? "Giới thiệu" : "Organic", detail: (p.utm_source || "") + " / " + p.utm_medium + camp };
  if (/google\.|bing\.|coccoc|yahoo|duckduckgo/.test(ref)) return { channel: "Google", type: "Organic", detail: "SEO" + (p.page ? " · " + p.page : "") };
  const rc = chanOf(ref.replace(/^https?:\/\//, "").split("/")[0]);
  if (rc) return { channel: rc, type: "Organic", detail: "Bài đăng/hồ sơ " + rc + (p.fbclid ? " (fbclid)" : "") };
  if (p.fbclid) return { channel: "Facebook", type: "Chưa rõ", detail: "Có fbclid nhưng thiếu UTM – gắn utm_medium=paid cho link QC" };
  if (p.origin === "fb_comment") return { channel: "Facebook", type: "Organic", detail: "Comment bài thường" + (p.detail ? " · " + p.detail : "") };
  if (p.origin === "messenger") return { channel: p.platform === "instagram" ? "Instagram" : "Messenger", type: "Chưa rõ", detail: "Tin nhắn Page (QC click-to-message hay tự nhắn: xác nhận khi gọi)" };
  if (p.origin === "yt_comment") return { channel: "YouTube", type: "Organic", detail: "Comment video" + (p.detail ? " · " + p.detail : "") };
  if (p.channel) return { channel: p.channel, type: p.type || "Chưa rõ", detail: p.detail || "" };
  return { channel: "Website", type: "Chưa rõ", detail: "Truy cập trực tiếp" + (p.landing ? " · vào từ " + p.landing : "") };
}

/* ===================== THÊM / GỘP KHÁCH ===================== */
/**
 * Thêm khách mới hoặc gộp vào khách cũ (trùng SĐT hoặc trùng Mã ngoài).
 * Khách cũ quay lại -> ghi nhật ký "Quay lại", đẩy lịch nhắc về hôm nay.
 */
function upsertLead_(p) {
  const T = table_(CRM.SHEET_KH, KH_COLS);
  const phone = normPhone_(p.phone) || findPhone_(p.message);
  const ext = p.extId || "";
  if (ext && T.rows.some(r => String(r["Mã ngoài"]).split(" ").indexOf(ext) >= 0)) return { dup: true };
  const src = classify_(p);
  let kh = phone ? T.rows.filter(r => String(r["SĐT"]).replace(/^'/, "") === phone)[0] : null;
  if (!kh && !phone && p.profile) kh = T.rows.filter(r => r["Link hồ sơ"] && r["Link hồ sơ"] === p.profile)[0];
  if (kh) {
    kh["Nhắc tiếp"] = today_();
    if (ext) kh["Mã ngoài"] = (String(kh["Mã ngoài"] || "") + " " + ext).trim();
    T.save(kh);
    log_(kh, "Quay lại từ " + src.channel + " (" + src.type + ")", p.message || p.note || src.detail);
    return { id: kh["ID"], returning: true };
  }
  kh = T.add({
    "ID": newId_(), "Ngày vào": p.time ? new Date(p.time) : new Date(), "Họ tên": p.name || "(chưa có tên)", "SĐT": phone ? "'" + phone : "",
    "Kênh": src.channel, "Loại nguồn": src.type, "Chi tiết nguồn": src.detail, "Sản phẩm quan tâm": p.need || "", "Ngân sách": p.budget || "",
    "Lời nhắn đầu": [p.message, p.note, p.pay ? "TT: " + p.pay : ""].filter(Boolean).join(" | "), "Mức quan tâm": "", "Trạng thái": "Mới",
    "Lần chăm cuối": "", "Nhắc tiếp": today_(), "Số lần chăm": 0, "Ghi chú gần nhất": "", "Người chăm": "", "Link hồ sơ": p.profile || "", "Mã ngoài": ext
  });
  log_(kh, "Khách mới · " + src.channel + " · " + src.type, src.detail);
  return { id: kh["ID"], created: true, kh: kh };
}

/* ===================== NHẬN LEAD TỪ WEBSITE ===================== */
function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.hp) return json_({ ok: true });
  // Bộ quét trên máy tính (local-scanner) gửi kèm src_key = CRM_KEY -> được tự khai kênh/loại nguồn, cho phép khách chưa có SĐT
  const trusted = !!p.src_key && p.src_key === prop_("CRM_KEY", "");
  if (!trusted) ["origin", "channel", "type", "detail", "extId", "warn"].forEach(k => delete p[k]);
  if (trusted && p.warn) { telegram_("⚠️ Bộ quét máy tính: " + p.warn); return json_({ ok: true }); }
  if (!normPhone_(p.phone) && !(trusted && p.name && (p.profile || p.extId))) return json_({ ok: false, error: "phone" });
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  let r;
  try { r = upsertLead_(p); } finally { lock.releaseLock(); }
  if (r && r.created) notifyNewLead_(r.kh, p);
  if (r && r.returning) telegram_("🔁 Khách cũ liên hệ lại: " + (p.name || "") + " · " + (normPhone_(p.phone) || "") + "\n📄 " + (p.title || p.page || p.detail || ""));
  return json_({ ok: true, created: !!(r && r.created), dup: !!(r && r.dup) });
}

/** Mở mini app: <URL web app>?k=<CRM_KEY> */
function doGet(e) {
  const k = e && e.parameter && e.parameter.k;
  if (!k || k !== prop_("CRM_KEY", "")) return HtmlService.createHtmlOutput("<p style='font-family:sans-serif;padding:24px'>Lead endpoint đang chạy.</p>");
  const t = HtmlService.createTemplateFromFile("App");
  t.key = k;
  return t.evaluate().setTitle("CRM khách hàng").addMetaTag("viewport", "width=device-width, initial-scale=1").setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function notifyNewLead_(kh, p) {
  telegram_(["🔔 KHÁCH MỚI · " + kh["Kênh"] + " · " + kh["Loại nguồn"],
    "👤 " + kh["Họ tên"] + (kh["SĐT"] ? "  📞 " + String(kh["SĐT"]).replace(/^'/, "") : ""),
    kh["Sản phẩm quan tâm"] ? "🏠 " + kh["Sản phẩm quan tâm"] : "", kh["Ngân sách"] ? "💰 " + kh["Ngân sách"] : "",
    kh["Lời nhắn đầu"] ? "📝 " + String(kh["Lời nhắn đầu"]).slice(0, 300) : "",
    "🔗 " + kh["Chi tiết nguồn"], kh["Link hồ sơ"] ? "👉 " + kh["Link hồ sơ"] : "",
    "➡️ Gọi trong 5 phút đầu!"].filter(Boolean).join("\n"));
}

/* ===================== CÀI ĐẶT 1 LẦN ===================== */
/** Chạy hàm này 1 lần sau khi dán code: tạo bảng, khoá mini app, lịch chạy tự động. */
function setup() {
  sheet_(CRM.SHEET_KH, KH_COLS); sheet_(CRM.SHEET_LOG, LOG_COLS); sheet_(CRM.SHEET_IMPORT, IMPORT_COLS);
  if (!prop_("CRM_KEY", "")) setProp_("CRM_KEY", Utilities.getUuid().replace(/-/g, ""));
  const sh = SpreadsheetApp.getActive().getSheetByName(CRM.SHEET_KH);
  const col = n => KH_COLS.indexOf(n) + 1;
  sh.getRange(2, col("Mức quan tâm"), 1000).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(CRM.LEVELS.map(l => l.code), true).setAllowInvalid(true).build());
  sh.getRange(2, col("Trạng thái"), 1000).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(CRM.STATUSES, true).setAllowInvalid(true).build());
  sh.getRange(2, col("Loại nguồn"), 1000).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(CRM.SOURCE_TYPES, true).setAllowInvalid(true).build());
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("scanAll").timeBased().everyHours(2).create();
  ScriptApp.newTrigger("dailyReport").timeBased().atHour(8).nearMinute(0).everyDays(1).inTimezone("Asia/Ho_Chi_Minh").create();
  ScriptApp.newTrigger("afternoonReminder").timeBased().atHour(15).everyDays(1).inTimezone("Asia/Ho_Chi_Minh").create();
  ScriptApp.newTrigger("weeklyReport").timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(8).inTimezone("Asia/Ho_Chi_Minh").create();
  Logger.log("Xong. Mini app: <URL web app>?k=" + prop_("CRM_KEY"));
}
/** Xem lại link mini app (sau khi Deploy). */
function showAppLink() { Logger.log(ScriptApp.getService().getUrl() + "?k=" + prop_("CRM_KEY")); }
