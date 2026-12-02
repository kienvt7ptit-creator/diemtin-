(function(){
const SETS = window.QUIZ.sets, PASS = 0.8;
const BYID = {};
SETS.forEach(s => s.questions.forEach(q => { q.set = s.id; q.sec = s.seconds; BYID[q.id] = q; }));
const SETMAP = Object.fromEntries(SETS.map(s => [s.id, s]));
const MODES = SETS.map(s => ({ id: s.id, title: s.title, desc: s.desc, ids: s.questions.map(q => q.id),
  meta: s.questions.length + ' câu · ' + s.seconds + ' giây/câu' }));
const totalMin = Math.round(SETS.reduce((t, s) => t + s.questions.length * s.seconds, 0) / 60);
MODES.push({ id: 'all', title: 'Tổng hợp · Cả 90 câu', desc: 'Làm lần lượt cả 3 bộ. Có thể thoát giữa chừng và làm tiếp sau.',
  ids: SETS.flatMap(s => s.questions.map(q => q.id)), meta: '90 câu · tối đa khoảng ' + totalMin + ' phút' });
const MODEMAP = Object.fromEntries(MODES.map(m => [m.id, m]));

const KEY = 'salesTest:v2', OLDKEY = 'salesTest:game-basic-v3:3.0';
const $ = id => document.getElementById(id);
const store = {
  get(){ try { return JSON.parse(localStorage.getItem(KEY)); } catch(e){ return null; } },
  set(v){ try { localStorage.setItem(KEY, JSON.stringify(v)); } catch(e){} },
  clear(){ try { localStorage.removeItem(KEY); } catch(e){} }
};
try { localStorage.removeItem(OLDKEY); } catch(e){}
$('ver').textContent = 'Phiên bản bộ câu: ' + SETS.map(s => s.version).join(' / ') + '.';

let S = null, tick = null;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const show = id => { ['start','quiz','result'].forEach(s => $(s).hidden = s !== id); window.scrollTo(0,0); };
const toast = msg => { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => t.hidden = true, 2200); };
const need = n => Math.ceil(n * PASS);

// set picker (?bo=1|2|3|all preselects)
const pre = (new URLSearchParams(location.search).get('bo') || '').toLowerCase();
const preId = { '1':'g1', '2':'g2', '3':'g3', 'all':'all', '90':'all' }[pre] || 'g1';
$('setList').innerHTML = MODES.map(m =>
  '<label class="set"><input type="radio" name="mode" value="' + m.id + '"' + (m.id === preId ? ' checked' : '') + '>' +
  '<span><b>' + esc(m.title) + '</b><small>' + esc(m.desc) + '</small><span class="meta">' + esc(m.meta) + '</span></span></label>').join('');

const saved = store.get();
if (saved) { $('name').value = saved.name || ''; $('team').value = saved.team || ''; }
if (saved && saved.status === 'doing') {
  $('resumeBtn').hidden = false;
  $('resumeBtn').textContent = 'Làm tiếp: ' + saved.label + ' (câu ' + (saved.i + 1) + '/' + saved.order.length + ')';
}
$('resumeBtn').onclick = () => { S = saved; render(); };

$('startForm').onsubmit = e => {
  e.preventDefault();
  const name = $('name').value.trim();
  if (!name) { $('name').focus(); return; }
  const mode = MODEMAP[document.querySelector('input[name=mode]:checked').value];
  if (saved && saved.status === 'doing' && !confirm('Bài đang làm dở sẽ bị xóa. Bắt đầu bài mới?')) return;
  begin(name, $('team').value.trim(), mode.ids, mode.id, mode.title, false);
};

function begin(name, team, ids, mode, label, review){
  S = { name, team, mode, label, review, status:'doing', i:0, started:Date.now(), order: ids.slice(), shuf:{}, answers:[] };
  ids.forEach(id => S.shuf[id] = shuffle(BYID[id].c.map(c => c[0])));
  store.set(S); render();
}

function render(){
  clearInterval(tick);
  if (S.i >= S.order.length) return finish();
  show('quiz');
  const q = BYID[S.order[S.i]], n = S.order.length, done = S.answers[S.i];
  $('qnum').textContent = 'Câu ' + (S.i + 1) + '/' + n + (S.review ? ' · ôn câu sai' : '');
  $('scorePill').textContent = S.answers.filter(a => a && a.ok).length + ' đúng';
  $('prog').style.width = (S.i / n * 100) + '%';
  $('qcat').textContent = (S.mode === 'all' || S.review ? SETMAP[q.set].title.split(' · ')[0] + ' · ' : '') + q.cat;
  $('qtext').textContent = q.q;
  const map = Object.fromEntries(q.c);
  $('choices').innerHTML = S.shuf[q.id].map((id, k) =>
    '<button class="choice" data-id="' + id + '"><span class="k">' + 'ABCD'[k] + '</span><span>' + esc(map[id]) + '</span></button>').join('');
  $('choices').querySelectorAll('.choice').forEach(b => b.onclick = () => answer(b.dataset.id));
  $('fb').hidden = true; $('nextBtn').hidden = true;
  if (done) return reveal(done);
  if (!S.deadline || S.deadlineFor !== S.i) { S.deadline = Date.now() + q.sec * 1000; S.deadlineFor = S.i; store.set(S); }
  $('timer').hidden = false; $('timerTxt').hidden = false;
  const step = () => {
    const left = Math.max(0, S.deadline - Date.now());
    $('timerBar').style.width = (left / (q.sec * 1000) * 100) + '%';
    $('timer').classList.toggle('low', left < 10000);
    $('timerTxt').textContent = 'Còn ' + Math.ceil(left / 1000) + ' giây';
    if (left <= 0) answer(null);
  };
  step(); tick = setInterval(step, 200);
}

function answer(id){
  if (S.answers[S.i]) return;
  clearInterval(tick);
  const q = BYID[S.order[S.i]];
  S.answers[S.i] = { id: q.id, pick: id, ok: id === q.a };
  store.set(S); reveal(S.answers[S.i]);
}

function reveal(a){
  const q = BYID[S.order[S.i]];
  $('timer').hidden = true; $('timerTxt').hidden = true;
  $('choices').querySelectorAll('.choice').forEach(b => {
    b.disabled = true;
    if (b.dataset.id === q.a) b.classList.add('ok');
    else if (b.dataset.id === a.pick) b.classList.add('bad');
    else b.classList.add('dim');
  });
  const fb = $('fb');
  fb.className = 'feedback' + (a.ok ? '' : ' bad');
  let html = '<h3>' + (a.ok ? 'Chính xác!' : (a.pick ? 'Chưa đúng' : 'Hết giờ')) + '</h3><p>' + esc(q.e) + '</p>';
  if (q.law) html += '<div class="law">Căn cứ: ' + esc(q.law) + '</div>';
  q.src.forEach(([t, u]) => html += '<div class="law">Nguồn: <a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(t) + '</a></div>');
  fb.innerHTML = html; fb.hidden = false;
  $('scorePill').textContent = S.answers.filter(x => x && x.ok).length + ' đúng';
  const nb = $('nextBtn');
  nb.textContent = S.i + 1 >= S.order.length ? 'Xem kết quả →' : 'Câu tiếp theo →';
  nb.hidden = false;
  setTimeout(() => fb.scrollIntoView({ behavior:'smooth', block:'nearest' }), 50);
}
$('nextBtn').onclick = () => { S.i++; store.set(S); render(); };

function tally(keyFn){
  const g = {};
  S.order.forEach((id, k) => { const key = keyFn(BYID[id]); g[key] = g[key] || [0, 0]; g[key][1]++; if (S.answers[k].ok) g[key][0]++; });
  return g;
}
const barHtml = g => Object.entries(g).map(([k, [o, t]]) => {
  const p = o / t, col = p >= .8 ? 'var(--ok)' : p >= .5 ? 'var(--warn)' : 'var(--bad)';
  return '<div class="bar-row"><div class="lbl"><span>' + esc(k) + '</span><b>' + o + '/' + t + '</b></div><div class="bar"><i style="width:' + (p * 100) + '%;background:' + col + '"></i></div></div>';
}).join('');

function finish(){
  clearInterval(tick);
  S.status = 'done'; S.finished = S.finished || Date.now(); store.set(S);
  show('result');
  const n = S.order.length, ok = S.answers.filter(a => a.ok).length, pass = ok >= need(n);
  $('rName').textContent = S.name + (S.team ? ' · ' + S.team : '');
  $('rScore').textContent = ok + '/' + n;
  $('rPct').textContent = S.label + ' · ' + Math.round(ok / n * 100) + '% đúng' + (S.review ? ' (lượt ôn câu sai)' : '');
  const b = $('rBadge');
  b.className = 'badge ' + (pass ? 'pass' : 'fail');
  b.textContent = S.review ? (ok === n ? 'Đã nắm hết các câu sai' : 'Cần ôn thêm') : (pass ? 'ĐẠT' : 'CHƯA ĐẠT · cần ≥ ' + need(n) + '/' + n);
  $('rMeta').textContent = 'Hoàn thành ' + new Date(S.finished).toLocaleString('vi-VN') + ' · ' + Math.round((S.finished - S.started) / 60000) + ' phút';

  const sets = tally(q => SETMAP[q.set].title);
  let bars = '';
  if (Object.keys(sets).length > 1) bars += '<div class="bars">' + barHtml(sets) + '</div><h2 style="margin-top:20px">Chi tiết theo chủ đề</h2>';
  bars += '<div class="bars">' + barHtml(tally(q => (Object.keys(sets).length > 1 ? 'B' + q.set.slice(1) + ' · ' : '') + q.g)) + '</div>';
  $('rBars').outerHTML = '<div id="rBars">' + bars + '</div>';

  const wrong = S.order.map((id, k) => ({ q: BYID[id], a: S.answers[k], k })).filter(x => !x.a.ok);
  $('rWrongTitle').textContent = wrong.length ? 'Câu cần xem lại (' + wrong.length + ')' : 'Không sai câu nào 🎉';
  $('rWrong').innerHTML = wrong.map(({q, a, k}) => {
    const m = Object.fromEntries(q.c);
    return '<details class="wrong"><summary>Câu ' + (k + 1) + '. ' + esc(q.q) + '</summary>' +
      '<p><b>Bạn chọn:</b> ' + (a.pick ? esc(m[a.pick]) : '<i>Hết giờ</i>') + '</p>' +
      '<p style="color:var(--ok)"><b>Đáp án đúng:</b> ' + esc(m[q.a]) + '</p>' +
      '<p class="muted">' + esc(q.e) + '</p></details>';
  }).join('');
  $('reviewBtn').hidden = !wrong.length;
  S._wrong = wrong.map(x => x.q.id);
}

$('restartBtn').onclick = () => { store.clear(); location.href = location.pathname + (S && S.mode ? '?bo=' + (S.mode === 'all' ? 'all' : S.mode.slice(1)) : ''); };
$('reviewBtn').onclick = () => begin(S.name, S.team, shuffle(S._wrong), S.mode, S.label, true);
$('shareBtn').onclick = async () => {
  const n = S.order.length, ok = S.answers.filter(a => a.ok).length;
  const wrongList = S.order.map((id, k) => S.answers[k].ok ? null : (k + 1)).filter(Boolean);
  const sets = tally(q => SETMAP[q.set].title);
  const txt = '📋 KẾT QUẢ TEST SALES\nBài: ' + S.label + (S.review ? ' (ôn câu sai)' : '') + '\n' +
    'Họ tên: ' + S.name + (S.team ? '\nNhóm: ' + S.team : '') + '\n' +
    'Điểm: ' + ok + '/' + n + ' (' + Math.round(ok / n * 100) + '%) – ' + (S.review ? 'lượt ôn' : (ok >= need(n) ? 'ĐẠT' : 'CHƯA ĐẠT')) + '\n' +
    (Object.keys(sets).length > 1 ? Object.entries(sets).map(([k, [o, t]]) => '• ' + k + ': ' + o + '/' + t).join('\n') + '\n' : '') +
    (wrongList.length && !S.review ? 'Câu sai: ' + wrongList.join(', ') + '\n' : '') +
    'Thời gian: ' + new Date(S.finished).toLocaleString('vi-VN');
  if (navigator.share) { try { await navigator.share({ text: txt }); return; } catch(e){ if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(txt); toast('Đã sao chép – dán vào Zalo gửi quản lý'); }
  catch(e){ prompt('Sao chép nội dung này:', txt); }
};

if (saved && saved.status === 'done' && !pre) { S = saved; finish(); }
})();
