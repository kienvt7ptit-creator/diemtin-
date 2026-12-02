/**
 * QUÉT MẠNG XÃ HỘI -> thêm khách vào CRM (chạy tự động 2 giờ/lần qua trigger scanAll).
 *
 * Script properties cần điền (Project Settings -> Script properties):
 *   FB_PAGE_ID          id Fanpage
 *   FB_PAGE_TOKEN       Page access token dài hạn (quyền: pages_show_list, pages_read_engagement,
 *                       pages_read_user_content, pages_manage_metadata, leads_retrieval, pages_messaging,
 *                       instagram_manage_messages nếu muốn quét Instagram)
 *   FB_API_VERSION      (tuỳ chọn) mặc định v23.0
 *   YT_API_KEY          API key YouTube Data API v3 (Google Cloud Console)
 *   YT_CHANNEL_ID       id kênh YouTube (bắt đầu bằng UC...)
 * Thiếu cái nào thì nguồn đó tự bỏ qua.
 *
 * TikTok: TikTok không mở API đọc comment/tin nhắn cho tài khoản thường. Lead từ form quảng cáo TikTok:
 *   tải CSV ở Leads Center rồi dán vào tab "NhapTay", hoặc dùng Make/Zapier POST về web app với origin=tiktok_leadgen.
 */

function scanAll() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return;
  const res = {};
  try {
    [["Form QC Facebook", scanFbLeadForms], ["Comment Facebook", scanFbComments], ["Tin nhắn Page", scanFbInbox],
     ["Comment YouTube", scanYouTube], ["Nhập tay", importManual]].forEach(([name, fn]) => {
      try { res[name] = fn(); } catch (err) { res[name] = "lỗi: " + err.message; console.error(name, err); }
    });
  } finally { lock.releaseLock(); }
  setProp_("LAST_SCAN", JSON.stringify({ at: new Date().toISOString(), res: res }));
  console.log(JSON.stringify(res));
  return res;
}

/* ---------- Facebook Graph API ---------- */
function fb_(path, params) {
  const token = prop_("FB_PAGE_TOKEN", ""); if (!token) throw new Error("chưa có FB_PAGE_TOKEN");
  const q = Object.keys(params || {}).map(k => k + "=" + encodeURIComponent(params[k])).join("&");
  const url = (path.indexOf("https://") === 0 ? path : "https://graph.facebook.com/" + prop_("FB_API_VERSION", "v23.0") + "/" + path + "?" + q + (q ? "&" : "") + "access_token=" + encodeURIComponent(token));
  const r = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  const j = JSON.parse(r.getContentText() || "{}");
  if (j.error) throw new Error(j.error.message);
  return j;
}
/** Lấy hết các trang kết quả (tối đa maxPages) */
function fbAll_(path, params, maxPages) {
  let j = fb_(path, params), out = (j.data || []).slice(), n = 1;
  while (j.paging && j.paging.next && n < (maxPages || 5)) { j = fb_(j.paging.next); out = out.concat(j.data || []); n++; }
  return out;
}
function since_(key, defaultHours) {
  const v = prop_(key, ""); return v ? new Date(v) : new Date(Date.now() - (defaultHours || 72) * 3600e3);
}

/** 1) Lead từ form quảng cáo Facebook/Instagram (Instant Form) — chắc chắn là QC */
function scanFbLeadForms() {
  const page = prop_("FB_PAGE_ID", ""); if (!page || !prop_("FB_PAGE_TOKEN", "")) return "bỏ qua (chưa cấu hình)";
  const since = since_("SCAN_FB_LEADS", 24 * 7), started = new Date();
  const forms = fbAll_(page + "/leadgen_forms", { fields: "id,name,status", limit: 50 }, 3);
  let added = 0;
  forms.forEach(f => {
    const leads = fbAll_(f.id + "/leads", {
      fields: "id,created_time,ad_id,ad_name,adset_name,campaign_name,form_id,platform,field_data", limit: 100,
      filtering: JSON.stringify([{ field: "time_created", operator: "GREATER_THAN", value: Math.floor(since.getTime() / 1000) }])
    }, 10);
    leads.forEach(l => {
      const fd = {}; (l.field_data || []).forEach(x => fd[noAccent_(x.name)] = (x.values || []).join(", "));
      const get = (...keys) => { for (const k of keys) for (const n in fd) if (n.indexOf(k) >= 0 && fd[n]) return fd[n]; return ""; };
      const others = Object.keys(fd).filter(n => !/name|ten|phone|sdt|dien_thoai|email/.test(n)).map(n => n + ": " + fd[n]).join(" | ");
      const r = upsertLead_({
        origin: "fb_leadgen", platform: l.platform, extId: "fbl:" + l.id, time: l.created_time,
        name: get("full_name", "ho_ten", "name", "ten"), phone: get("phone", "sdt", "dien_thoai", "so_dien"),
        need: get("loai_can", "san_pham", "quan_tam", "nhu_cau"), budget: get("ngan_sach", "tai_chinh", "budget"),
        message: others, detail: [l.campaign_name, l.adset_name, l.ad_name, f.name].filter(Boolean).join(" › ")
      });
      if (r.created) { added++; notifyNewLead_(r.kh, {}); }
    });
  });
  setProp_("SCAN_FB_LEADS", started.toISOString());
  return added + " khách mới từ " + forms.length + " form";
}

/** 2) Comment trên bài quảng cáo (QC) và bài đăng thường (Organic) — chỉ lấy comment có SĐT hoặc có ý hỏi mua */
function scanFbComments() {
  const page = prop_("FB_PAGE_ID", ""); if (!page || !prop_("FB_PAGE_TOKEN", "")) return "bỏ qua (chưa cấu hình)";
  const since = since_("SCAN_FB_COMMENTS", 72), started = new Date();
  const recentCut = new Date(Date.now() - 60 * 864e5); // chỉ xét bài trong 60 ngày
  let ads = [];
  try { ads = fbAll_(page + "/ads_posts", { fields: "id,created_time,message,permalink_url", include_inline_create: true, limit: 50 }, 2); } catch (err) { console.warn("ads_posts", err.message); }
  const adIds = {}; ads.forEach(p => adIds[p.id] = true);
  const posts = fbAll_(page + "/published_posts", { fields: "id,created_time,message,permalink_url", limit: 50 }, 2)
    .filter(p => new Date(p.created_time) >= recentCut);
  const all = ads.concat(posts.filter(p => !adIds[p.id]));
  let added = 0, seen = 0;
  all.forEach(post => {
    let comments = [];
    try { comments = fbAll_(post.id + "/comments", { fields: "id,from,message,created_time,permalink_url", filter: "stream", order: "reverse_chronological", limit: 100 }, 3); }
    catch (err) { console.warn(post.id, err.message); return; }
    comments.filter(c => new Date(c.created_time) > since && c.from && c.from.id !== page).forEach(c => {
      seen++;
      if (!findPhone_(c.message) && !hasIntent_(c.message)) return;
      const r = upsertLead_({
        origin: adIds[post.id] ? "fb_ad_comment" : "fb_comment", extId: "fbc:" + c.id, time: c.created_time,
        name: c.from.name, message: c.message, profile: c.permalink_url || post.permalink_url,
        detail: String(post.message || "").slice(0, 60)
      });
      if (r.created) { added++; notifyNewLead_(r.kh, {}); }
    });
  });
  setProp_("SCAN_FB_COMMENTS", started.toISOString());
  return added + " khách mới / " + seen + " comment mới (" + ads.length + " bài QC, " + posts.length + " bài thường)";
}

/** 3) Tin nhắn Messenger (+ Instagram nếu có quyền) — người nhắn mới hoặc có để SĐT */
function scanFbInbox() {
  const page = prop_("FB_PAGE_ID", ""); if (!page || !prop_("FB_PAGE_TOKEN", "")) return "bỏ qua (chưa cấu hình)";
  const since = since_("SCAN_FB_INBOX", 72), started = new Date();
  let added = 0;
  ["messenger", "instagram"].forEach(platform => {
    let convs = [];
    try { convs = fbAll_(page + "/conversations", { platform: platform, fields: "id,updated_time,link,participants,messages.limit(10){message,from,created_time}", limit: 50 }, 3); }
    catch (err) { if (platform === "messenger") throw err; return; }
    convs.filter(c => new Date(c.updated_time) > since).forEach(c => {
      const msgs = ((c.messages && c.messages.data) || []).filter(m => m.from && m.from.id !== page);
      if (!msgs.length) return;
      const text = msgs.map(m => m.message).filter(Boolean).reverse().join(" / ");
      const who = msgs[0].from;
      const r = upsertLead_({
        origin: "messenger", platform: platform, extId: "fbm:" + c.id, time: msgs[msgs.length - 1].created_time,
        name: who.name || who.username, message: text.slice(0, 500), profile: c.link ? "https://www.facebook.com" + c.link : ""
      });
      if (r.created) { added++; notifyNewLead_(r.kh, {}); }
    });
  });
  setProp_("SCAN_FB_INBOX", started.toISOString());
  return added + " khách mới";
}

/* ---------- YouTube ---------- */
function yt_(path, params) {
  const key = prop_("YT_API_KEY", "");
  const q = Object.keys(params).map(k => k + "=" + encodeURIComponent(params[k])).join("&");
  const j = JSON.parse(UrlFetchApp.fetch("https://www.googleapis.com/youtube/v3/" + path + "?" + q + "&key=" + key, { muteHttpExceptions: true }).getContentText() || "{}");
  if (j.error) throw new Error(j.error.message);
  return j;
}
/** 4) Comment trên 15 video mới nhất của kênh (Organic) */
function scanYouTube() {
  const ch = prop_("YT_CHANNEL_ID", ""); if (!ch || !prop_("YT_API_KEY", "")) return "bỏ qua (chưa cấu hình)";
  const since = since_("SCAN_YT", 72), started = new Date();
  const uploads = "UU" + ch.slice(2);
  const vids = (yt_("playlistItems", { part: "contentDetails,snippet", playlistId: uploads, maxResults: 15 }).items || []);
  let added = 0, seen = 0;
  vids.forEach(v => {
    const vid = v.contentDetails.videoId;
    let items = [];
    try { items = yt_("commentThreads", { part: "snippet", videoId: vid, maxResults: 100, order: "time", textFormat: "plainText" }).items || []; }
    catch (err) { return; } // video tắt bình luận
    items.forEach(t => {
      const s = t.snippet.topLevelComment.snippet;
      if (new Date(s.publishedAt) <= since || s.authorChannelId && s.authorChannelId.value === ch) return;
      seen++;
      if (!findPhone_(s.textDisplay) && !hasIntent_(s.textDisplay)) return;
      const r = upsertLead_({
        origin: "yt_comment", extId: "ytc:" + t.id, time: s.publishedAt, name: s.authorDisplayName, message: s.textDisplay,
        profile: "https://www.youtube.com/watch?v=" + vid + "&lc=" + t.id, detail: v.snippet.title
      });
      if (r.created) { added++; notifyNewLead_(r.kh, {}); }
    });
  });
  setProp_("SCAN_YT", started.toISOString());
  return added + " khách mới / " + seen + " comment mới trên " + vids.length + " video";
}

/* ---------- Nhập tay / TikTok / Zalo / giới thiệu ---------- */
/** 5) Dòng trong tab "NhapTay" chưa đánh dấu "Đã nhập" -> đưa vào CRM */
function importManual() {
  const T = table_(CRM.SHEET_IMPORT, IMPORT_COLS);
  let added = 0;
  T.rows.forEach(r => {
    if (r["Đã nhập"] || (!r["Họ tên"] && !r["SĐT"])) return;
    const type = String(r["Loại nguồn (QC/Organic/Giới thiệu)"] || "").trim();
    const channel = String(r["Kênh"] || "Khác").trim();
    const res = upsertLead_({
      origin: /tiktok/i.test(channel) && /^qc$/i.test(type) ? "tiktok_leadgen" : "",
      channel: channel, type: /^qc$/i.test(type) ? "QC" : /gi/i.test(type) ? "Giới thiệu" : type ? "Organic" : "Chưa rõ",
      detail: r["Chi tiết nguồn"] || "Nhập tay", name: r["Họ tên"], phone: r["SĐT"], need: r["Sản phẩm quan tâm"],
      message: r["Lời nhắn"], profile: r["Link hồ sơ"]
    });
    r["Đã nhập"] = res.created ? "✔ " + res.id : res.returning ? "↺ gộp " + res.id : "bỏ qua (trùng)";
    T.save(r);
    if (res.created) added++;
  });
  return added + " khách mới";
}
