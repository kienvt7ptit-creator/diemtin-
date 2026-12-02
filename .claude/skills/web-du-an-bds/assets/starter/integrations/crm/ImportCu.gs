/**
 * NHẬP DATA KHÁCH CŨ từ 1 Google Sheet khác vào CRM (chạy 1 lần).
 * Tự nhận cột theo tên tiêu đề (không cần đúng thứ tự). BỎ QUA ngày tháng và tên sales/người chăm.
 *
 * Cách dùng: sửa IMPORT_CU bên dưới -> chọn hàm importOldSheet -> ▶ Chạy.
 * Chạy lại nhiều lần cũng không tạo trùng (trùng SĐT thì bỏ qua, ghi thêm ghi chú).
 */
const IMPORT_CU = {
  sheetUrl: "[dán link Google Sheet data cũ]",
  tab: "",                   // để trống = tab đầu tiên
  channel: "Facebook",       // kênh của data này
  type: "QC",                // QC | Organic | Giới thiệu | Chưa rõ
  detail: "",                // vd tên chiến dịch; trống = lấy tên file
  // Tên cột trong sheet cũ (không dấu, chữ thường, chỉ cần chứa cụm này)
  cols: {
    name: ["ten kh", "ho ten", "ten khach", "khach hang", "name"],
    phone: ["sdt", "so dien thoai", "dien thoai", "phone"],
    kind: ["loai"],
    need: ["nhu cau", "san pham", "loai can"],
    state: ["tinh trang khach", "tinh trang", "phan loai"],
    stateLast: ["tinh trang cuoi"],
    notes: ["note", "ghi chu", "noi dung"]
  },
  // Tình trạng cũ -> mức quan tâm A–E
  levelMap: [
    [/\b(tiem nang|net|nong|hot)\b/, "A"],
    [/khai thac|quan tam vua|dang tu van/, "B"],
    [/du an khac|san pham khac|hoi hot/, "C"],
    [/cham soc dai|chua lien he|khong nghe|knm|can cham/, "D"],
    [/kqtam|khong quan tam|khong co nhu cau|rac|sai so|nham so/, "E"]
  ]
};

function importOldSheet() {
  const C = IMPORT_CU;
  const ss = SpreadsheetApp.openByUrl(C.sheetUrl);
  const sh = C.tab ? ss.getSheetByName(C.tab) : ss.getSheets()[0];
  const values = sh.getDataRange().getValues();
  // tìm dòng tiêu đề (dòng đầu có cột tên + SĐT)
  let hi = values.findIndex(r => { const h = r.map(noAccent_); return h.some(x => C.cols.phone.some(k => x.indexOf(k) >= 0)) && h.some(x => C.cols.name.some(k => x.indexOf(k) >= 0)); });
  if (hi < 0) throw new Error("Không tìm thấy dòng tiêu đề có cột Tên + SĐT");
  const head = values[hi].map(x => noAccent_(x).trim());
  const find = keys => head.findIndex(h => keys.some(k => h === k || h.indexOf(k) === 0));
  const findAll = keys => head.map((h, i) => keys.some(k => h.indexOf(k) >= 0) ? i : -1).filter(i => i >= 0);
  const ix = { name: find(C.cols.name), phone: find(C.cols.phone), kind: find(C.cols.kind), need: find(C.cols.need), state: find(C.cols.state), stateLast: find(C.cols.stateLast), notes: findAll(C.cols.notes) };
  const T = table_(CRM.SHEET_KH, KH_COLS);
  const byPhone = {}; T.rows.forEach(r => { const p = String(r["SĐT"]).replace(/^'/, ""); if (p) byPhone[p] = r; });
  const detail = C.detail || ss.getName();
  let added = 0, merged = 0, skipped = 0;
  values.slice(hi + 1).forEach(r => {
    const get = i => i >= 0 ? String(r[i] == null ? "" : r[i]).replace(/&#13;|\r/g, "").trim() : "";
    const name = get(ix.name), phone = normPhone_(get(ix.phone).replace(/[oO]/g, "0"));
    if (!name && !phone) return;
    const notes = ix.notes.map(get).filter(Boolean);
    const last = lastNote_(notes);
    const level = guessLevel_(get(ix.stateLast) || get(ix.state), notes.join(" "));
    const status = guessStatus_(get(ix.kind), notes.length ? lastPart_(notes[notes.length - 1]) : "");
    if (phone && byPhone[phone]) {
      const kh = byPhone[phone];
      if (notes.length && String(kh["Lời nhắn đầu"]).indexOf(notes[0].slice(0, 30)) < 0) { kh["Lời nhắn đầu"] = (kh["Lời nhắn đầu"] + "\n" + notes.join("\n")).trim(); T.save(kh); merged++; } else skipped++;
      return;
    }
    const lv = levelOf_(level);
    const next = lv && (lv.code === "A" || lv.code === "B") ? today_() : addDays_(today_(), lv ? lv.days : 0);
    const kh = T.add({
      "ID": newId_(), "Ngày vào": "", "Họ tên": name || "(chưa có tên)", "SĐT": phone ? "'" + phone : "",
      "Kênh": C.channel, "Loại nguồn": C.type, "Chi tiết nguồn": detail, "Sản phẩm quan tâm": get(ix.need), "Ngân sách": "",
      "Lời nhắn đầu": notes.join("\n"), "Mức quan tâm": level, "Trạng thái": status, "Lần chăm cuối": "", "Nhắc tiếp": next,
      "Số lần chăm": Math.max(1, (notes.join(" ").match(/lần\s*\d/gi) || []).length), "Ghi chú gần nhất": last, "Link hồ sơ": "", "Mã ngoài": "import:" + (phone || noAccent_(name))
    });
    if (phone) byPhone[phone] = kh;
    log_(kh, "Nhập data cũ · " + detail, "Tình trạng cũ: " + (get(ix.stateLast) || get(ix.state) || "trống") + " → mức " + (level || "?"));
    added++;
  });
  const msg = "Nhập xong: " + added + " khách mới, " + merged + " gộp ghi chú vào khách trùng SĐT, " + skipped + " bỏ qua (trùng).";
  Logger.log(msg);
  return msg;
}

/** Ghi chú gần nhất: phần cuối của từng cột note nối lại (vd "Lần 2: muốn mua 2PN… → Sale 2: knm") */
function lastPart_(n) { const parts = String(n).split(/(?=lần\s*\d+\s*:)/i).map(s => s.trim()).filter(Boolean); return parts.length ? parts[parts.length - 1] : ""; }
function lastNote_(notes) { return notes.map(lastPart_).filter(Boolean).join(" → ").slice(0, 400); }

/** Mức quan tâm từ tình trạng cũ; nếu trống thì đoán từ ghi chú */
function guessLevel_(state, text) {
  const s = noAccent_(state).trim(), t = noAccent_(text);
  for (const [re, lv] of IMPORT_CU.levelMap) if (s && re.test(s)) return lv;
  if (/khong co nhu cau|tat may luon|khong nghiem tuc|nham roi|lay so linh tinh/.test(t)) return "E";
  if (/vin ?1|chuyen nhuong|du an khac|cao xa la|chung cu cu|noi thanh|smart city|eco ?park/.test(t)) return "C";
  if (/chua cho mua|nao (co nhu cau|can)|chu dong nhan/.test(t)) return "D";
  if (/quan tam|tim hieu|muon mua|mua o|mua dau tu|gui thong tin|ket ban zalo/.test(t)) return "B";
  return "D";
}
function guessStatus_(kind, last) {
  const k = noAccent_(kind), l = noAccent_(last);
  if (/khong nghe|knm/.test(k) || /^(lan \d+\s*:\s*)?(khong nghe may|thue bao|nguoi dung ban|knm)\b/.test(l)) return "Không nghe máy";
  if (/zalo/.test(k)) return "Đã nhắn Zalo";
  return "Đã gọi";
}
