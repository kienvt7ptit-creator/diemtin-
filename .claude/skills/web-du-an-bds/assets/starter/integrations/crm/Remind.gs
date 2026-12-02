/**
 * NHẮC CHĂM KHÁCH + BÁO CÁO (Telegram)
 * Quy tắc nhắc (sửa trong CRM.LEVELS ở Code.gs):
 *   A Nét – quan tâm sâu ............ mỗi ngày
 *   B Quan tâm vừa .................. 3 ngày/lần
 *   C Hời hợt / quan tâm SP khác .... 5 ngày/lần
 *   D Cần chăm thêm ................. 10 ngày/lần
 *   E Rác / chưa có nhu cầu ......... 20 ngày/lần
 *   Chưa phân loại / trạng thái "Mới" (chưa tương tác) -> nhắc mỗi ngày tới khi gọi được
 *   "Đã mua", "Dừng chăm" -> không nhắc
 * Mỗi lần ghi chăm sóc (mini app hoặc sửa sheet) -> Nhắc tiếp = hôm nay + số ngày theo mức.
 */

function telegram_(text) {
  const token = prop_("TELEGRAM_TOKEN", ""), chat = prop_("TELEGRAM_CHAT_ID", "");
  if (!token || !chat) { console.log("[telegram]\n" + text); return; }
  // Telegram giới hạn 4096 ký tự/tin -> cắt theo dòng
  const parts = []; let cur = "";
  String(text).split("\n").forEach(l => { if ((cur + "\n" + l).length > 3800) { parts.push(cur); cur = l; } else cur = cur ? cur + "\n" + l : l; });
  if (cur) parts.push(cur);
  parts.forEach(t => { try { UrlFetchApp.fetch("https://api.telegram.org/bot" + token + "/sendMessage", { method: "post", payload: { chat_id: chat, text: t, disable_web_page_preview: "true" }, muteHttpExceptions: true }); } catch (err) { console.error(err); } });
}

function intervalDays_(kh) {
  const l = levelOf_(kh["Mức quan tâm"]);
  return l ? l.days : CRM.NEW_DAYS;
}
function isActive_(kh) { return CRM.STOP_STATUSES.indexOf(String(kh["Trạng thái"])) < 0; }
/** Ngày cần chăm: ưu tiên cột "Nhắc tiếp" (có thể sửa tay để hẹn ngày cụ thể); nếu trống tính từ lần chăm cuối */
function dueDate_(kh) {
  const n = kh["Nhắc tiếp"];
  if (n instanceof Date && !isNaN(n)) return addDays_(n, 0);
  const last = kh["Lần chăm cuối"] instanceof Date ? kh["Lần chăm cuối"] : (kh["Ngày vào"] instanceof Date ? kh["Ngày vào"] : new Date());
  return addDays_(last, intervalDays_(kh));
}

/** Danh sách cần chăm tại 1 ngày, đã nhóm. */
function careList_(rows, day) {
  day = day || today_();
  const active = rows.filter(r => r["ID"] && isActive_(r));
  const untouched = active.filter(r => !Number(r["Số lần chăm"]) || r["Trạng thái"] === "Mới");
  const touchedIds = {}; untouched.forEach(r => touchedIds[r["ID"]] = 1);
  const due = active.filter(r => !touchedIds[r["ID"]] && dueDate_(r) <= day);
  const byLevel = {}; CRM.LEVELS.forEach(l => byLevel[l.code] = []); byLevel["?"] = [];
  due.forEach(r => { const l = levelOf_(r["Mức quan tâm"]); (byLevel[l ? l.code : "?"]).push(r); });
  Object.keys(byLevel).forEach(k => byLevel[k].sort((a, b) => dueDate_(a) - dueDate_(b)));
  untouched.sort((a, b) => new Date(a["Ngày vào"]) - new Date(b["Ngày vào"]));
  return { untouched, due, byLevel, overdue: due.filter(r => dueDate_(r) < day) };
}

function line_(r, day) {
  const phone = String(r["SĐT"] || "").replace(/^'/, "");
  const late = daysBetween_(dueDate_(r), day || today_());
  const last = r["Lần chăm cuối"] instanceof Date ? " · chăm " + daysBetween_(r["Lần chăm cuối"], today_()) + " ngày trước" : "";
  return "• " + r["Họ tên"] + (phone ? " " + phone : "") + " [" + r["Kênh"] + "/" + r["Loại nguồn"] + "]" + " – " + (r["Trạng thái"] || "Mới") + last + (late > 0 ? " ⚠️trễ " + late + "n" : "") +
    (r["Ghi chú gần nhất"] ? "\n   ↳ " + String(r["Ghi chú gần nhất"]).slice(0, 90) : (r["Lời nhắn đầu"] ? "\n   ↳ \"" + String(r["Lời nhắn đầu"]).slice(0, 90) + "\"" : ""));
}

function sourceStats_(rows) {
  const by = {}, byType = { "QC": 0, "Organic": 0, "Giới thiệu": 0, "Chưa rõ": 0 };
  rows.forEach(r => { const k = r["Kênh"] + " · " + r["Loại nguồn"]; by[k] = (by[k] || 0) + 1; byType[r["Loại nguồn"]] = (byType[r["Loại nguồn"]] || 0) + 1; });
  return { by, byType };
}

/** Báo cáo 8:00 sáng */
function dailyReport() {
  const T = table_(CRM.SHEET_KH, KH_COLS), rows = T.rows.filter(r => r["ID"]), day = today_();
  const since = new Date(Date.now() - 24 * 3600e3);
  const fresh = rows.filter(r => new Date(r["Ngày vào"]) >= since);
  const st = sourceStats_(fresh);
  const c = careList_(rows, day);
  const logs = table_(CRM.SHEET_LOG, LOG_COLS).rows.filter(l => new Date(l["Thời gian"]) >= since && l["Người ghi"] !== "hệ thống");
  const res = {}; logs.forEach(l => res[l["Trạng thái"]] = (res[l["Trạng thái"]] || 0) + 1);
  const statusCount = {}; rows.filter(isActive_).forEach(r => statusCount[r["Trạng thái"] || "Mới"] = (statusCount[r["Trạng thái"] || "Mới"] || 0) + 1);
  const lvlCount = {}; rows.filter(isActive_).forEach(r => { const l = levelOf_(r["Mức quan tâm"]); lvlCount[l ? l.code : "?"] = (lvlCount[l ? l.code : "?"] || 0) + 1; });
  const app = appLink_();
  const out = [];
  out.push("☀️ BÁO CÁO KHÁCH " + Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "dd/MM/yyyy"));
  out.push("\n📥 KHÁCH MỚI 24H: " + fresh.length + (fresh.length ? "  (QC " + st.byType["QC"] + " · Organic " + st.byType["Organic"] + " · Giới thiệu " + (st.byType["Giới thiệu"] || 0) + " · Chưa rõ " + st.byType["Chưa rõ"] + ")" : ""));
  Object.keys(st.by).sort((a, b) => st.by[b] - st.by[a]).forEach(k => out.push("   " + k + ": " + st.by[k]));
  const qcDetail = {}; fresh.filter(r => r["Loại nguồn"] === "QC").forEach(r => { const k = String(r["Chi tiết nguồn"]).slice(0, 70); qcDetail[k] = (qcDetail[k] || 0) + 1; });
  if (Object.keys(qcDetail).length) { out.push("   Chiến dịch QC:"); Object.keys(qcDetail).forEach(k => out.push("    – " + k + ": " + qcDetail[k])); }
  out.push("\n☎️ CHƯA TƯƠNG TÁC (" + c.untouched.length + ") – gọi ngay:");
  c.untouched.slice(0, 25).forEach(r => out.push(line_(r, day) + " · chờ " + Math.max(0, Math.round((Date.now() - new Date(r["Ngày vào"])) / 3600e3)) + "h"));
  if (c.untouched.length > 25) out.push("   … và " + (c.untouched.length - 25) + " khách nữa");
  out.push("\n🔁 CẦN CHĂM HÔM NAY (" + c.due.length + (c.overdue.length ? ", " + c.overdue.length + " quá hạn" : "") + "):");
  CRM.LEVELS.concat([{ code: "?", name: "Chưa phân loại" }]).forEach(l => {
    const list = c.byLevel[l.code]; if (!list || !list.length) return;
    out.push((l.code === "A" ? "🔥 " : l.code === "B" ? "🟠 " : l.code === "C" ? "🟡 " : l.code === "D" ? "🔵 " : l.code === "E" ? "⚪ " : "❔ ") + l.name + (l.days ? " (" + l.days + " ngày/lần)" : "") + ":");
    list.slice(0, 20).forEach(r => out.push(line_(r, day)));
    if (list.length > 20) out.push("   … +" + (list.length - 20));
  });
  out.push("\n📊 24H QUA ĐÃ CHĂM " + logs.length + " lượt" + (logs.length ? ": " + Object.keys(res).map(k => k + " " + res[k]).join(" · ") : " – chưa ghi nhận cuộc gọi nào!"));
  out.push("📌 Tình trạng khách đang chăm: " + Object.keys(statusCount).map(k => k + " " + statusCount[k]).join(" · "));
  out.push("🎯 Phân loại: " + CRM.LEVELS.map(l => l.code + " " + (lvlCount[l.code] || 0)).join(" · ") + " · chưa phân loại " + (lvlCount["?"] || 0));
  const hot = rows.filter(r => isActive_(r) && levelOf_(r["Mức quan tâm"]) && levelOf_(r["Mức quan tâm"]).code === "A");
  if (hot.length) { out.push("\n🔥 KHÁCH NÉT (" + hot.length + "):"); hot.slice(0, 15).forEach(r => out.push(line_(r, day))); }
  const scan = prop_("LAST_SCAN", ""); if (scan) { try { const s = JSON.parse(scan); out.push("\n🛰 Quét MXH lúc " + Utilities.formatDate(new Date(s.at), "Asia/Ho_Chi_Minh", "HH:mm dd/MM") + ": " + Object.keys(s.res).map(k => k + " → " + s.res[k]).join("; ")); } catch (e) {} }
  if (app) out.push("\n📱 Mở CRM: " + app);
  telegram_(out.join("\n"));
  return out.join("\n");
}

/** 15:00: nhắc lại những khách còn tồn trong ngày (chưa gọi + khách nét chưa chăm) */
function afternoonReminder() {
  const rows = table_(CRM.SHEET_KH, KH_COLS).rows.filter(r => r["ID"]);
  const c = careList_(rows, today_());
  const hotLeft = c.byLevel["A"] || [];
  if (!c.untouched.length && !hotLeft.length && !c.overdue.length) return "ok";
  const out = ["⏰ CÒN TỒN CHIỀU NAY"];
  if (c.untouched.length) { out.push("☎️ Chưa gọi (" + c.untouched.length + "):"); c.untouched.slice(0, 15).forEach(r => out.push(line_(r))); }
  if (hotLeft.length) { out.push("🔥 Khách nét chưa chăm hôm nay (" + hotLeft.length + "):"); hotLeft.slice(0, 15).forEach(r => out.push(line_(r))); }
  const lateOthers = c.overdue.filter(r => !levelOf_(r["Mức quan tâm"]) || levelOf_(r["Mức quan tâm"]).code !== "A");
  if (lateOthers.length) out.push("⚠️ " + lateOthers.length + " khách khác đã quá hạn chăm.");
  const app = appLink_(); if (app) out.push("📱 " + app);
  telegram_(out.join("\n"));
  return out.join("\n");
}

/** Thứ Hai 8:00: hiệu quả nguồn 7 ngày & 30 ngày — QC hay Organic ra khách tốt hơn */
function weeklyReport() {
  const rows = table_(CRM.SHEET_KH, KH_COLS).rows.filter(r => r["ID"]);
  const good = ["Hẹn xem nhà mẫu", "Đã xem nhà mẫu", "Đặt cọc", "Đã mua"];
  const block = days => {
    const since = new Date(Date.now() - days * 864e5), list = rows.filter(r => new Date(r["Ngày vào"]) >= since);
    const g = {};
    list.forEach(r => {
      const k = r["Kênh"] + " · " + r["Loại nguồn"]; g[k] = g[k] || { n: 0, called: 0, hot: 0, good: 0 };
      g[k].n++; if (Number(r["Số lần chăm"]) > 0) g[k].called++;
      const l = levelOf_(r["Mức quan tâm"]); if (l && (l.code === "A" || l.code === "B")) g[k].hot++;
      if (good.indexOf(r["Trạng thái"]) >= 0) g[k].good++;
    });
    return ["📅 " + days + " NGÀY: " + list.length + " khách"].concat(Object.keys(g).sort((a, b) => g[b].n - g[a].n).map(k =>
      "• " + k + ": " + g[k].n + " khách · đã chăm " + g[k].called + " · nét/vừa " + g[k].hot + " (" + Math.round(100 * g[k].hot / g[k].n) + "%) · hẹn/xem/cọc " + g[k].good));
  };
  const out = ["📈 HIỆU QUẢ NGUỒN KHÁCH"].concat(block(7), [""], block(30));
  out.push("\nGợi ý: nguồn có tỷ lệ nét/vừa cao nhưng ít khách → tăng nội dung/ngân sách; nguồn nhiều khách mà toàn D/E → xem lại target QC hoặc nội dung.");
  telegram_(out.join("\n"));
  return out.join("\n");
}

function appLink_() { try { const u = ScriptApp.getService().getUrl(); return u ? u + "?k=" + prop_("CRM_KEY", "") : ""; } catch (e) { return ""; } }

/** Khi sửa tay trên sheet (Mức quan tâm / Trạng thái) -> tự tính lại ngày nhắc. Tạo trigger: setup() không cần, onEdit là trigger đơn giản. */
function onEdit(e) {
  try {
    const sh = e.range.getSheet(); if (sh.getName() !== CRM.SHEET_KH || e.range.getRow() < 2) return;
    const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
    const col = head[e.range.getColumn() - 1];
    if (["Mức quan tâm", "Trạng thái", "Ghi chú gần nhất"].indexOf(col) < 0) return;
    const row = sh.getRange(e.range.getRow(), 1, 1, head.length).getValues()[0], kh = {};
    head.forEach((h, i) => kh[h] = row[i]);
    const now = new Date();
    kh["Lần chăm cuối"] = now; kh["Số lần chăm"] = (Number(kh["Số lần chăm"]) || 0) + (col === "Mức quan tâm" ? 0 : 1);
    if (kh["Trạng thái"] === "Mới" && col !== "Mức quan tâm") kh["Trạng thái"] = "Đã gọi";
    kh["Nhắc tiếp"] = isActive_(kh) ? addDays_(now, intervalDays_(kh)) : "";
    ["Lần chăm cuối", "Số lần chăm", "Nhắc tiếp", "Trạng thái"].forEach(h => sh.getRange(e.range.getRow(), head.indexOf(h) + 1).setValue(kh[h]));
    log_(kh, "Sửa trên sheet: " + col, String(e.value || ""), (Session.getActiveUser().getEmail() || "sheet"));
  } catch (err) { console.error(err); }
}
