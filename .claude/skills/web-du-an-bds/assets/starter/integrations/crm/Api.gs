/** Hàm cho mini app (gọi qua google.script.run). Mọi hàm đều kiểm tra khoá CRM_KEY. */

function auth_(k) { if (!k || k !== prop_("CRM_KEY", "")) throw new Error("Sai khoá truy cập"); }
function pub_(r) {
  const o = {}; KH_COLS.forEach(h => { const v = r[h]; o[h] = v instanceof Date ? v.toISOString() : v; });
  o["SĐT"] = String(o["SĐT"] || "").replace(/^'/, "");
  const due = dueDate_(r); o._due = due.toISOString(); o._late = daysBetween_(due, today_());
  o._interval = intervalDays_(r); o._active = isActive_(r);
  return o;
}

function apiBoot(k) {
  auth_(k);
  const rows = table_(CRM.SHEET_KH, KH_COLS).rows.filter(r => r["ID"]);
  const c = careList_(rows, today_());
  const since = new Date(Date.now() - 24 * 3600e3), week = new Date(Date.now() - 7 * 864e5);
  const st = sourceStats_(rows.filter(r => new Date(r["Ngày vào"]) >= week));
  return {
    levels: CRM.LEVELS, statuses: CRM.STATUSES, channels: CRM.CHANNELS, sourceTypes: CRM.SOURCE_TYPES,
    untouched: c.untouched.map(pub_), due: c.due.map(pub_),
    hot: rows.filter(r => isActive_(r) && levelOf_(r["Mức quan tâm"]) && levelOf_(r["Mức quan tâm"]).code === "A").map(pub_),
    stats: { total: rows.length, active: rows.filter(isActive_).length, new24: rows.filter(r => new Date(r["Ngày vào"]) >= since).length, week: st },
    lastScan: prop_("LAST_SCAN", "")
  };
}

function apiSearch(k, q) {
  auth_(k);
  const s = noAccent_(q).trim(), digits = String(q).replace(/\D/g, "");
  return table_(CRM.SHEET_KH, KH_COLS).rows.filter(r => r["ID"] && (
    (digits.length >= 3 && String(r["SĐT"]).indexOf(digits) >= 0) || (s && noAccent_(r["Họ tên"] + " " + r["Kênh"] + " " + r["Chi tiết nguồn"] + " " + r["Sản phẩm quan tâm"]).indexOf(s) >= 0)
  )).slice(-60).reverse().map(pub_);
}

function apiHistory(k, id) {
  auth_(k);
  return table_(CRM.SHEET_LOG, LOG_COLS).rows.filter(l => l["ID khách"] === id).slice(-30).reverse()
    .map(l => ({ t: new Date(l["Thời gian"]).toISOString(), a: l["Hành động"], s: l["Trạng thái"], lv: l["Mức quan tâm"], n: l["Ghi chú"] }));
}

/**
 * Ghi 1 lần chăm sóc: d = {id, status, level, note, nextDate?(yyyy-mm-dd), need?, name?, source?{channel,type}}
 * -> cập nhật khách, tính lại "Nhắc tiếp" theo mức quan tâm (hoặc ngày hẹn cụ thể).
 */
function apiLog(k, d) {
  auth_(k);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try { return logCare_(d); } finally { lock.releaseLock(); }
}
function logCare_(d) {
    const T = table_(CRM.SHEET_KH, KH_COLS);
    const kh = T.rows.filter(r => r["ID"] === d.id)[0]; if (!kh) throw new Error("Không tìm thấy khách");
    const now = new Date();
    if (d.status) kh["Trạng thái"] = d.status;
    if (d.level !== undefined && d.level !== null) kh["Mức quan tâm"] = d.level;
    if (d.need) kh["Sản phẩm quan tâm"] = d.need;
    if (d.name) kh["Họ tên"] = d.name;
    if (d.phone && normPhone_(d.phone)) kh["SĐT"] = "'" + normPhone_(d.phone);
    if (d.source && d.source.type) { kh["Loại nguồn"] = d.source.type; if (d.source.channel) kh["Kênh"] = d.source.channel; }
    if (!d.onlyEdit) { kh["Lần chăm cuối"] = now; kh["Số lần chăm"] = (Number(kh["Số lần chăm"]) || 0) + 1; if (d.note) kh["Ghi chú gần nhất"] = d.note; }
    if (kh["Trạng thái"] === "Mới" && !d.onlyEdit) kh["Trạng thái"] = "Đã gọi";
    kh["Nhắc tiếp"] = !isActive_(kh) ? "" : d.nextDate ? addDays_(new Date(d.nextDate + "T00:00:00"), 0) : addDays_(now, intervalDays_(kh));
    T.save(kh);
    log_(kh, d.onlyEdit ? "Sửa thông tin" : "Chăm sóc", d.note || "", d.by || "mini app");
    return pub_(kh);
}

function apiAdd(k, d) {
  auth_(k);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const r = upsertLead_({ channel: d.channel, type: d.type, detail: d.detail || "Nhập từ mini app", name: d.name, phone: d.phone, need: d.need, message: d.note, profile: d.profile });
    if (r.created && d.level) logCare_({ id: r.id, level: d.level, onlyEdit: true });
    return r.created ? { ok: true, id: r.id } : r.returning ? { ok: true, id: r.id, msg: "Khách đã có – đã ghi nhận quay lại" } : { ok: false, msg: "Trùng" };
  } finally { lock.releaseLock(); }
}

function apiScanNow(k) { auth_(k); return scanAll(); }
