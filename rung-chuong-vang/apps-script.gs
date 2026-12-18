/**
 * Bảng xếp hạng Mas Rung Chuông Vàng — chạy trên Google Sheets (miễn phí).
 *
 * Cài một lần:
 * 1. Tạo Google Sheet mới, đặt tên tuỳ ý (VD "RCV - Bảng xếp hạng").
 * 2. Menu Tiện ích mở rộng (Extensions) > Apps Script. Xoá code mẫu, dán toàn bộ file này, bấm Lưu.
 * 3. Bấm Triển khai (Deploy) > Tùy chọn triển khai mới (New deployment) > chọn loại "Ứng dụng web" (Web app):
 *      - Thực thi dưới dạng (Execute as): Tôi (Me)
 *      - Ai có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 *    Bấm Triển khai, cho phép quyền truy cập, rồi copy "URL ứng dụng web" (kết thúc bằng /exec).
 * 4. Dán URL đó vào rung-chuong-vang/config.js.
 *
 * Mỗi dòng trong sheet "results" = 1 người x 1 bộ đề, chỉ giữ lượt điểm cao nhất
 * (bằng điểm thì giữ lượt có tổng thời gian trả lời ít hơn).
 */
var SHEET = 'results';
var HEAD = ['id', 'name', 'courseId', 'points', 'score', 'total', 'timeMs', 'at', 'attempts'];
var MAX_POINTS = 40 * 1250; // tối đa 40 câu x (1000 + thưởng chuỗi tối đa 250)

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
  if (sh.getLastRow() === 0) sh.appendRow(HEAD);
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function clean_(s, max) {
  return String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function num_(x, lo, hi) {
  var n = Math.round(Number(x));
  if (!isFinite(n)) n = 0;
  return Math.max(lo, Math.min(hi, n));
}

function doGet() {
  var values = sheet_().getDataRange().getValues();
  var byId = {};
  for (var i = 1; i < values.length; i++) {
    var r = values[i], id = String(r[0]);
    if (!id) continue;
    var p = byId[id] || (byId[id] = { id: id, name: String(r[1]), games: {} });
    p.name = String(r[1]) || p.name;
    p.games[String(r[2])] = { points: +r[3], score: +r[4], total: +r[5], timeMs: +r[6], at: +r[7], attempts: +r[8] };
  }
  var rows = Object.keys(byId).map(function (k) { return byId[k]; });
  return json_({ ok: true, rows: rows });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var b = JSON.parse(e.postData.contents || '{}');
    var id = clean_(b.id, 40);
    if (!/^p_[a-z0-9]{12,}$/.test(id)) return json_({ ok: false, error: 'bad id' });
    var name = clean_(b.name, 40) || 'Người chơi';
    var sh = sheet_(), values = sh.getDataRange().getValues();

    if (b.action === 'rename') {
      for (var i = 1; i < values.length; i++) if (String(values[i][0]) === id) sh.getRange(i + 1, 2).setValue(name);
      return json_({ ok: true });
    }
    if (b.action !== 'submit') return json_({ ok: false, error: 'bad action' });

    var courseId = clean_(b.courseId, 60);
    if (!/^[a-z0-9-]+$/.test(courseId)) return json_({ ok: false, error: 'bad course' });
    var total = num_(b.total, 1, 40);
    var entry = [id, name, courseId, num_(b.points, 0, MAX_POINTS), num_(b.score, 0, total), total,
                 num_(b.timeMs, 0, total * 30000), Date.now(), 1];

    for (var j = 1; j < values.length; j++) {
      var r = values[j];
      if (String(r[0]) === id && String(r[2]) === courseId) {
        var better = entry[3] > +r[3] || (entry[3] === +r[3] && entry[6] < +r[6]);
        var attempts = (+r[8] || 0) + 1;
        if (better) { entry[8] = attempts; sh.getRange(j + 1, 1, 1, HEAD.length).setValues([entry]); }
        else { sh.getRange(j + 1, 2).setValue(name); sh.getRange(j + 1, 9).setValue(attempts); }
        return json_({ ok: true, better: better });
      }
    }
    sh.appendRow(entry);
    return json_({ ok: true, better: true });
  } finally {
    lock.releaseLock();
  }
}
