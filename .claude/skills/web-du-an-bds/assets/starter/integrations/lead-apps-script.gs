/**
 * (BẢN ĐƠN GIẢN – chỉ lưu lead.) Muốn có CRM đầy đủ: quét Facebook/YouTube, phân loại QC/Organic, nhắc chăm A–E, mini app
 * → dùng bộ integrations/crm/ thay cho file này (xem integrations/crm/README.md).
 * NHẬN LEAD TỪ WEBSITE -> GOOGLE SHEET + BÁO TELEGRAM (miễn phí)
 * 1. Tạo Google Sheet mới -> Tiện ích mở rộng -> Apps Script -> dán toàn bộ file này.
 * 2. Project Settings -> Script properties -> thêm:
 *      TELEGRAM_TOKEN   = token bot (tạo bằng @BotFather)          (tuỳ chọn)
 *      TELEGRAM_CHAT_ID = id nhóm/người nhận (lấy qua @userinfobot)  (tuỳ chọn)
 * 3. Deploy -> New deployment -> Web app -> Execute as: Me, Who has access: Anyone -> Deploy.
 * 4. Copy URL kết thúc bằng /exec dán vào site.config.json -> lead.endpoint.
 * 5. Mỗi lần sửa code: Deploy -> Manage deployments -> Edit -> Version: New version (giữ nguyên URL).
 */
const SHEET = "Leads";
const COLS = ["Thời gian", "Họ tên", "Điện thoại", "Sản phẩm", "Thanh toán", "Ngân sách", "Ghi chú", "Form", "Trang", "Tiêu đề trang", "Trang vào đầu", "Nguồn (utm_source)", "Kênh (utm_medium)", "Chiến dịch", "Referrer", "Dự án", "Trạng thái", "Người chăm", "Ghi chú chăm sóc"];

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.hp) return out({ ok: true });                                   // bot điền ô ẩn
  const phone = String(p.phone || "").replace(/[^\d+]/g, "");
  if (!/^(0|\+?84)(3|5|7|8|9)\d{8}$/.test(phone)) return out({ ok: false, error: "phone" });

  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const sh = sheet_();
    // chống trùng: cùng số điện thoại trong 10 phút -> bỏ qua
    const last = sh.getLastRow();
    if (last > 1) {
      const n = Math.min(50, last - 1);
      const recent = sh.getRange(last - n + 1, 1, n, 3).getValues();
      const dup = recent.some(r => String(r[2]).replace(/\D/g, "") === phone.replace(/\D/g, "") && (new Date() - new Date(r[0])) < 10 * 60 * 1000);
      if (dup) return out({ ok: true, dup: true });
    }
    sh.appendRow([new Date(), p.name, "'" + phone, p.need, p.pay, p.budget, p.note, p.form, p.page, p.title, p.landing, p.utm_source, p.utm_medium, p.utm_campaign, p.referrer, p.project, "Mới", "", ""]);
  } finally { lock.releaseLock(); }

  notify_(["🔔 LEAD MỚI – " + (p.project || ""),
    "👤 " + (p.name || "") + "  📞 " + phone,
    p.need ? "🏠 " + p.need : "", p.budget ? "💰 " + p.budget : "", p.note ? "📝 " + p.note : "",
    "📄 " + (p.title || p.page || ""), p.utm_source ? "🔗 " + p.utm_source + " / " + (p.utm_medium || "") : (p.referrer ? "🔗 " + p.referrer : "🔗 Trực tiếp / SEO")
  ].filter(String).join("\n"));
  return out({ ok: true });
}

function doGet() { return out({ ok: true, msg: "Lead endpoint đang chạy" }); }

function sheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) { sh = ss.insertSheet(SHEET); sh.appendRow(COLS); sh.setFrozenRows(1); sh.getRange(1, 1, 1, COLS.length).setFontWeight("bold"); }
  return sh;
}
function notify_(text) {
  const pr = PropertiesService.getScriptProperties();
  const token = pr.getProperty("TELEGRAM_TOKEN"), chat = pr.getProperty("TELEGRAM_CHAT_ID");
  if (!token || !chat) return;
  try { UrlFetchApp.fetch("https://api.telegram.org/bot" + token + "/sendMessage", { method: "post", payload: { chat_id: chat, text: text }, muteHttpExceptions: true }); } catch (err) {}
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** Chạy tay 1 lần trong editor để cấp quyền + thử Telegram. */
function testLead() { doPost({ parameter: { name: "Khách thử", phone: "0912345678", need: "2PN", page: "/", title: "Test", project: "Test" } }); }

/** Báo cáo lead theo nguồn mỗi sáng thứ Hai: Triggers -> Add trigger -> weeklyReport -> Time-driven -> Week timer. */
function weeklyReport() {
  const rows = sheet_().getDataRange().getValues().slice(1);
  const since = new Date(Date.now() - 7 * 864e5);
  const week = rows.filter(r => new Date(r[0]) >= since);
  const by = {};
  week.forEach(r => { const k = r[11] || (r[14] ? "Referral" : (String(r[8]).indexOf("/tin-tuc/") >= 0 ? "SEO – bài viết" : "SEO/Trực tiếp – trang chủ")); by[k] = (by[k] || 0) + 1; });
  const pages = {};
  week.forEach(r => { pages[r[9] || r[8]] = (pages[r[9] || r[8]] || 0) + 1; });
  const top = Object.entries(pages).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => "  " + v + " · " + k).join("\n");
  notify_("📊 LEAD 7 NGÀY: " + week.length + "\n" + Object.entries(by).map(([k, v]) => "• " + k + ": " + v).join("\n") + "\nTrang ra lead nhiều nhất:\n" + top);
}
