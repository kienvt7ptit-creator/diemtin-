/* Giao diện + hệ thống lead. Dữ liệu lấy từ window.SITE (build.mjs chèn từ site.config.json). */
(() => {
  const S = window.SITE || {};
  const AGENT = S.agent || {};
  const LEAD = S.lead || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const digits = v => String(v || "").replace(/\D/g, "");
  const track = (name, params = {}) => { try { if (window.gtag) gtag("event", name, params); } catch (e) {} };

  /* ---------- Nguồn lead: UTM, trang vào đầu tiên, referrer ---------- */
  const SRC_KEY = "lead_src";
  try {
    if (!sessionStorage.getItem(SRC_KEY)) {
      const q = new URLSearchParams(location.search);
      sessionStorage.setItem(SRC_KEY, JSON.stringify({
        utm_source: q.get("utm_source") || "", utm_medium: q.get("utm_medium") || "",
        utm_campaign: q.get("utm_campaign") || "", utm_content: q.get("utm_content") || "",
        gclid: q.get("gclid") || "", gbraid: q.get("gbraid") || "", wbraid: q.get("wbraid") || "",
        fbclid: q.get("fbclid") || "", ttclid: q.get("ttclid") || "",
        landing: location.pathname, referrer: document.referrer || ""
      }));
    }
  } catch (e) {}
  const getSrc = () => { try { return JSON.parse(sessionStorage.getItem(SRC_KEY)) || {}; } catch (e) { return {}; } };

  /* Gửi lead về Google Sheet (Apps Script). Không chặn người dùng nếu lỗi mạng. */
  const sendLead = async data => {
    const payload = { ...getSrc(), ...data, page: location.pathname, title: document.title, time: new Date().toISOString(), project: S.projectName || "" };
    track("generate_lead", { form: data.form || "main", page: location.pathname });
    if (!LEAD.endpoint) return false;
    try {
      await fetch(LEAD.endpoint, { method: "POST", mode: "no-cors", body: new URLSearchParams(payload) });
      return true;
    } catch (e) { return false; }
  };
  const phoneOk = v => /^(0|\+?84)(3|5|7|8|9)\d{8}$/.test(String(v).replace(/[\s.\-]/g, ""));

  /* Đo click gọi / Zalo */
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]"); if (!a) return;
    const h = a.getAttribute("href");
    if (h.startsWith("tel:")) track("click_call", { page: location.pathname });
    else if (h.includes("zalo.me")) track("click_zalo", { page: location.pathname });
  });

  /* ---------- Ảnh: skeleton đến khi tải xong ---------- */
  const markLoaded = img => { const m = img.closest(".media"); if (m) m.classList.add("ok"); };
  const watchImgs = root => $$(".media img", root).forEach(img => {
    if (img.complete && img.naturalWidth) markLoaded(img);
    else { img.addEventListener("load", () => markLoaded(img), { once: true }); img.addEventListener("error", () => markLoaded(img), { once: true }); }
  });
  watchImgs(document);

  /* ---------- Menu ---------- */
  const burger = $(".burger"), overlay = $("#overlay");
  const setMenu = open => {
    if (!burger) return;
    document.body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Đóng menu" : "Mở menu");
    overlay.setAttribute("aria-hidden", String(!open));
  };
  if (burger) {
    burger.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
    $$("a", overlay).forEach(a => a.addEventListener("click", () => setMenu(false)));
  }

  /* ---------- Reveal + đếm số ---------- */
  const fmt = (n, sep, pad) => { let s = sep ? Math.round(n).toLocaleString("vi-VN") : String(Math.round(n)); if (pad) s = s.padStart(+pad, "0"); return s; };
  const countUp = el => {
    const to = +el.dataset.to, sep = !!el.dataset.sep, pad = el.dataset.pad;
    if (reduce) { el.textContent = fmt(to, sep, pad); return; }
    const t0 = performance.now(), d = 1600;
    const step = t => { const p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 4); el.textContent = fmt(to * e, sep, pad); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add("in");
    $$(".count", en.target).forEach(c => { if (!c.dataset.done) { c.dataset.done = 1; countUp(c); } });
    io.unobserve(en.target);
  }), { threshold: .15, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal").forEach(el => io.observe(el));

  /* Nav active (chỉ trang chủ) */
  const links = $$(".nav-links a[href^='#']");
  if (links.length) {
    const secIO = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
    }), { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(a => { const el = document.getElementById(a.getAttribute("href").slice(1)); if (el) secIO.observe(el); });
  }

  /* Spotlight + nút từ tính */
  $$(".st").forEach(c => c.addEventListener("pointermove", e => { const r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px"); }));
  if (matchMedia("(hover:hover) and (pointer:fine)").matches && !reduce) {
    $$(".mag").forEach(b => {
      let raf = 0;
      b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); const x = (e.clientX - r.left - r.width / 2) * .16, y = (e.clientY - r.top - r.height / 2) * .26; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => b.style.transform = `translate(${x}px,${y}px)`); });
      b.addEventListener("pointerleave", () => { cancelAnimationFrame(raf); b.style.transform = ""; });
    });
  }
  const movePill = (pill, btn) => { if (!pill || !btn) return; pill.style.width = btn.offsetWidth + "px"; pill.style.transform = `translateX(${btn.offsetLeft}px)`; };

  /* ---------- Tiện ích: tabs + mũi tên ---------- */
  const amTabs = $$(".am-tabs [role=tab]"), amPill = $(".am-tabs .pill");
  const selectAm = t => {
    amTabs.forEach(x => { const on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; });
    $$(".rail").forEach(r => { r.hidden = r.id !== t.getAttribute("aria-controls"); if (!r.hidden) r.scrollLeft = 0; });
    movePill(amPill, t);
  };
  amTabs.forEach((t, i) => {
    t.addEventListener("click", () => selectAm(t));
    t.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const n = amTabs[(i + (e.key === "ArrowRight" ? 1 : amTabs.length - 1)) % amTabs.length]; n.focus(); selectAm(n); } });
  });
  $$(".am-arrows button").forEach(b => b.addEventListener("click", () => {
    const r = $$(".rail").find(x => !x.hidden); if (!r) return; const s = r.querySelector(".slide");
    r.scrollBy({ left: (+b.dataset.dir) * (s.offsetWidth + 14), behavior: reduce ? "auto" : "smooth" });
  }));

  /* Kéo để cuộn mặt bằng tổng thể */
  const mp = $("#mpScroll"); let drag = null;
  if (mp) {
    mp.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; drag = { x: e.clientX, s: mp.scrollLeft, moved: false }; });
    addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 4) drag.moved = true; mp.scrollLeft = drag.s - dx; });
    addEventListener("pointerup", () => { setTimeout(() => drag = null, 0); });
  }

  /* ---------- Lightbox ---------- */
  const lb = $("#lb"); let lastFocus = null;
  const openLb = (src, cap, alt) => { if (!lb) return; lastFocus = document.activeElement; $("img", lb).src = src; $("img", lb).alt = alt || cap || ""; $("p", lb).textContent = cap || ""; lb.classList.add("open"); lb.setAttribute("aria-hidden", "false"); $(".x", lb).focus(); };
  const closeLb = () => { if (!lb || !lb.classList.contains("open")) return; lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); if (lastFocus) lastFocus.focus(); };
  function bindZoom(root) {
    $$(".zoomable", root).forEach(z => {
      if (z.dataset.bound) return; z.dataset.bound = 1;
      if (!z.hasAttribute("tabindex")) { z.tabIndex = 0; z.setAttribute("role", "button"); }
      const go = () => { if (drag && drag.moved) return; const img = $("img", z); openLb(img.currentSrc || img.src, z.dataset.cap, img.alt); };
      z.addEventListener("click", go);
      z.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
  }
  bindZoom(document);
  if (lb) { $(".x", lb).addEventListener("click", closeLb); lb.addEventListener("click", e => { if (e.target === lb) closeLb(); }); }
  addEventListener("keydown", e => { if (e.key === "Escape") { closeLb(); setMenu(false); } });

  /* ---------- Căn hộ ---------- */
  const TOWERS = (S.units && S.units.towers) || [];
  const tabsEl = $("#unitTabs"), panel = $("#unitPanel");
  let tower = TOWERS[0] && TOWERS[0].id, unit = null;
  const ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  const allIds = () => { const seen = []; TOWERS.forEach(t => t.items.forEach(u => { if (!seen.find(x => x.id === u.id)) seen.push({ id: u.id, name: u.name }); })); return seen; };
  const renderTabs = () => {
    const T = TOWERS.find(t => t.id === tower); const avail = T.items.map(u => u.id);
    if (!avail.includes(unit)) unit = avail[Math.min(1, avail.length - 1)];
    tabsEl.innerHTML = allIds().map(({ id, name }) => {
      const ok = avail.includes(id), on = id === unit;
      return `<button role="tab" type="button" data-u="${id}" aria-selected="${on}" tabindex="${on ? 0 : -1}" ${ok ? "" : `disabled title="Không có tại ${T.name}"`}>${name}</button>`;
    }).join("");
  };
  const renderPanel = () => {
    const T = TOWERS.find(t => t.id === tower), u = T.items.find(x => x.id === unit);
    panel.innerHTML = `
      <div class="plan-box unit-anim zoomable" data-cap="Mặt bằng căn ${u.name} · ${T.name}" role="button" tabindex="0" aria-label="Phóng to mặt bằng căn ${u.name}">
        <div class="media"><img src="${S.base}${u.img}" alt="Mặt bằng bố trí căn hộ ${u.name}, ${T.name}"></div>
        <span class="zoom-ic" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/></svg></span>
      </div>
      <div class="unit-info unit-anim" style="animation-delay:.06s">
        <h3>Căn hộ ${u.name}</h3>
        <div class="tw">${T.name} · Mặt bằng điển hình</div>
        <div class="area"><div><b>${u.tt} m²</b><span>Diện tích tim tường</span></div><div><b>${u.th} m²</b><span>Diện tích thông thủy</span></div></div>
        <p class="fit">${u.fit || ""}</p>
        <a class="btn btn-dark mag" href="#lien-he" data-pick="${u.name}">Nhận báo giá căn ${u.name} <span class="ic">${ARROW}</span></a>
      </div>`;
    watchImgs(panel); bindZoom(panel);
    $("[data-pick]", panel).addEventListener("click", e => pickNeed(e.currentTarget.dataset.pick));
  };
  const twBtns = $$(".tw-toggle button"), twPill = $(".tw-toggle .pill");
  if (tabsEl && TOWERS.length) {
    tabsEl.addEventListener("click", e => { const b = e.target.closest("button[data-u]"); if (!b || b.disabled) return; unit = b.dataset.u; renderTabs(); renderPanel(); tabsEl.querySelector(`[data-u="${unit}"]`).focus(); });
    tabsEl.addEventListener("keydown", e => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const ids = TOWERS.find(t => t.id === tower).items.map(u => u.id); let i = ids.indexOf(unit);
      i = (i + (e.key === "ArrowRight" ? 1 : ids.length - 1)) % ids.length; unit = ids[i];
      renderTabs(); renderPanel(); tabsEl.querySelector(`[data-u="${unit}"]`).focus();
    });
    twBtns.forEach(b => b.addEventListener("click", () => {
      tower = b.dataset.tw; twBtns.forEach(x => x.setAttribute("aria-pressed", x === b));
      movePill(twPill, b); renderTabs(); renderPanel();
    }));
    renderTabs(); renderPanel();
  }

  /* ---------- Thanh toán ---------- */
  const PAY = (S.payment && S.payment.plans) || [];
  const payList = $("#payList"), payCard = $("#payCard");
  if (payList && PAY.length) {
    let payId = PAY[0].id;
    payList.innerHTML = PAY.map(p => `<button type="button" class="pay-opt" data-p="${p.id}" aria-pressed="${p.id === payId}"><span><b>${p.name}</b><span>${p.note || ""}</span></span>${p.badge ? `<span class="badge">${p.badge}</span>` : ""}</button>`).join("");
    const renderPay = () => {
      const p = PAY.find(x => x.id === payId);
      payCard.innerHTML = `
        <h3>${p.name}</h3>
        <p class="sub">Tỷ lệ thanh toán theo từng đợt, tính trên giá trị căn hộ.</p>
        <div class="stack" aria-hidden="true">${(p.bar || []).map(([w, o]) => `<i class="${o === "bank" ? "bank" : ""}" style="flex:${w};--o:${o === "bank" ? 1 : o}"></i>`).join("")}</div>
        <ol class="steps">${p.steps.map((s, i) => `<li class="${s[3] || ""}" style="--i:${i}"><span><b>${s[0]}</b>${s[2] ? `<small>${s[2]}</small>` : ""}</span><em>${s[1]}</em></li>`).join("")}</ol>
        ${S.payment.perk ? `<div class="perk"><span>${S.payment.perk}</span></div>` : ""}
        <p class="legal">${S.payment.legal || ""} Liên hệ ${AGENT.name} để nhận chính sách hiện hành và bảng tính chi tiết.</p>`;
    };
    payList.addEventListener("click", e => {
      const b = e.target.closest(".pay-opt"); if (!b) return;
      payId = b.dataset.p; $$(".pay-opt").forEach(x => x.setAttribute("aria-pressed", x === b)); renderPay();
    });
    renderPay();
  }

  /* ---------- Form lead chính ---------- */
  function pickNeed(name) { const c = $(`#needChips input[value="${name}"]`); if (c) c.checked = true; }
  const form = $("#leadForm"), done = $("#done");
  if (form) {
    const check = () => {
      const okN = $("#name").value.trim().length >= 2, okP = phoneOk($("#phone").value.trim());
      $("#f-name").classList.toggle("bad", !okN); $("#f-phone").classList.toggle("bad", !okP);
      return okN && okP;
    };
    ["name", "phone"].forEach(id => $("#" + id).addEventListener("input", () => { if ($("#f-" + id).classList.contains("bad")) check(); }));
    form.addEventListener("submit", async e => {
      e.preventDefault();
      if ($("#hp", form) && $("#hp", form).value) return; // bot
      if (!check()) { (form.querySelector(".bad input") || $("#name")).focus(); return; }
      const consent = $("#consent"); if (consent && !consent.checked) { consent.focus(); consent.closest(".consent").style.color = "#9F2F2D"; return; }
      const btn = $(".submit", form); btn.classList.add("loading");
      const picked = $$("#needChips input:checked").map(i => i.value);
      const data = {
        form: "main", name: $("#name").value.trim(), phone: $("#phone").value.trim(),
        need: picked.join(", "), pay: $("#payPick") ? $("#payPick").value : "", budget: $("#budget").value, note: $("#note").value.trim()
      };
      await sendLead(data);
      btn.classList.remove("loading");
      $("#msgOut").textContent = [
        "Đăng ký tư vấn " + (S.projectName || ""),
        "Họ tên: " + data.name, "Điện thoại: " + data.phone,
        "Loại căn: " + (data.need || "Chưa xác định"),
        data.pay ? "Thanh toán: " + data.pay : "", "Ngân sách: " + data.budget,
        data.note ? "Ghi chú: " + data.note : ""
      ].filter(Boolean).join("\n");
      $("#zaloLink").href = "https://zalo.me/" + digits(AGENT.zalo || AGENT.phone);
      $("#copyNote").textContent = "";
      form.hidden = true; done.classList.add("show");
    });
    $("#copyBtn").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText($("#msgOut").textContent); $("#copyNote").textContent = "Đã sao chép. Dán vào Zalo gửi " + AGENT.name + "."; }
      catch (e) { $("#copyNote").textContent = "Trình duyệt chặn sao chép. Hãy bôi đen nội dung phía trên để sao chép."; }
    });
    $("#editBtn").addEventListener("click", () => { done.classList.remove("show"); form.hidden = false; $("#name").focus(); });
  }

  /* ---------- Form lead nhỏ trong bài viết ---------- */
  $$(".mini-lead form").forEach(f => f.addEventListener("submit", async e => {
    e.preventDefault();
    const name = $("[name=name]", f).value.trim(), phone = $("[name=phone]", f).value.trim();
    if ($("[name=hp]", f).value) return;
    if (name.length < 2) { $("[name=name]", f).focus(); return; }
    if (!phoneOk(phone)) { $("[name=phone]", f).focus(); $("[name=phone]", f).setCustomValidity("Số di động 10 số, ví dụ 0912 345 678"); $("[name=phone]", f).reportValidity(); return; }
    $("[name=phone]", f).setCustomValidity("");
    await sendLead({ form: "post", name, phone, note: "Từ bài: " + document.title });
    f.closest(".mini-lead").classList.add("sent");
  }));

  /* ---------- Khởi tạo pill ---------- */
  const initPills = () => { movePill(amPill, $(".am-tabs [aria-selected=true]")); movePill(twPill, $(".tw-toggle [aria-pressed=true]")); };
  addEventListener("resize", initPills);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(initPills);
  initPills();
})();
