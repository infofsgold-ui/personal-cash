import * as F from './finance.js';
import { dots, lines, pairs, donut, niceStep } from './charts.js';
import { parseStatement } from './csv.js';
const { CATS, BUCKETS, PRESETS } = F;
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = { get: (k, d) => { try { return JSON.parse(localStorage['kq-' + k]); } catch { return d; } }, set: (k, v) => { localStorage['kq-' + k] = JSON.stringify(v); } };
const P = { card: 'M4 6h16a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V7a1 1 0 011-1zM3 10h18M6.500 14.500h4', coins: 'M12 5c4 0 7 1.100 7 2.500S16 10 12 10 5 8.900 5 7.500 8 5 12 5zM5 7.500v4.500c0 1.400 3 2.500 7 2.500s7-1.100 7-2.500V7.500M5 12v4.500C5 17.900 8 19 12 19s7-1.100 7-2.500V12', home: 'M4 11l8-7 8 7v8a1 1 0 01-1 1H5a1 1 0 01-1-1zM10 20v-5h4v5', list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', cal: 'M5 6h14a1 1 0 011 1v12a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1zM4 10h16M8 3v4M16 3v4', chart: 'M4 4v16h16M8 15l4-5 3 3 5-7', pie: 'M12 3v9h9M20.5 15A9 9 0 119 3.5', chat: 'M4 5h16v11H9l-5 4z', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', bars: 'M6 20v-7M12 20V4M18 20v-10', plus: 'M12 5v14M5 12h14', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z', eyeoff: 'M3 3l18 18M10 5.2A10 10 0 0112 5c6 0 10 7 10 7a17 17 0 01-3 3.6M6 7C3.500 8.800 2 12 2 12s4 7 10 7a10 10 0 004-.9', bell: 'M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4', inn: 'M17 7L7 17M7 9v8h8', outt: 'M7 17L17 7M9 7h8v8', swap: 'M4 8h15l-4-4M20 16H5l4 4', briefcase: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16', building: 'M6 20V4h12v16M4 20h16M10 8h1M14 8h1M10 12h1M14 12h1M10 16h4', bank: 'M4 10l8-6 8 6zM6 10v7M10 10v7M14 10v7M18 10v7M4 20h16', receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', book: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14', user: 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 20c1-4 4-5 8-5s7 1 8 5', car: 'M4 16v-4l2-5h12l2 5v4zM4 12h16M7 16v2M17 16v2', plane: 'M3 13l18-8-6 16-3-7zM12 14l9-9', heart: 'M12 20S4 15 4 9a4 4 0 018-1 4 4 0 018 1c0 6-8 11-8 11z', gift: 'M4 9h16v4H4zM6 13v7h12v-7M12 9v11M12 9S8 9 8 6s4-1 4 3c0-4 4-6 4-3s-4 3-4 3z', star: 'M12 4l2.500 5 5.500.8-4 3.900 1 5.500-5-2.700-5 2.700 1-5.500-4-3.900 5.500-.8z', question: 'M9 9a3 3 0 116 0c0 2-3 2-3 5M12 18h.01', x: 'M6 6l12 12M18 6L6 18', check: 'M5 12l5 5 9-10', bksp: 'M9 6h11v12H9l-6-6zM12 10l4 4M16 10l-4 4', more: 'M4 6h7v5H4zM13 6h7v5h-7zM4 14h7v5H4zM13 14h7v5h-7z', warn: 'M12 4l9 16H3zM12 10v4M12 17h.01', info: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 11v5M12 8h.01', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3', send: 'M4 12l16-8-6 16-3-6z' };
const I = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.question}"/></svg>`;

/* ---------- Định dạng ---------- */
let S = null, hidden = ls.get('hidden', false), view = 'home', session = {};
const MASK = '•••••';
const nf = (n, d = 2) => n.toLocaleString('vi-VN', { maximumFractionDigits: d });
const rawShort = n => { const a = Math.abs(n); return a >= 1e9 ? nf(n / 1e9) + ' tỷ' : a >= 1e6 ? nf(n / 1e6, 1) + ' tr' : a >= 1e3 ? nf(n / 1e3, 0) + ' ng' : nf(n, 0); };
const short = n => hidden ? MASK : rawShort(n);
const full = (n, c = 'VND') => hidden ? MASK : nf(n, c === 'VND' ? 0 : 2) + (c === 'VND' ? ' ₫' : ' ' + c);
const pct = n => `${Math.round(n * 100)}%`;
const now = () => new Date();
const dmy = s => `${+s.slice(8, 10)}/${+s.slice(5, 7)}/${s.slice(0, 4)}`;
const dayName = s => { const t = F.iso(now()), y = F.iso(F.addDays(now(), -1)), d = s.slice(0, 10); return d === t ? 'Hôm nay' : d === y ? 'Hôm qua' : dmy(d); };
const acc = id => S.accounts.find(a => a.id === +id);
const until = d => { const n = Math.round((F.parse(d) - F.parse(F.iso(now()))) / 864e5); return n < 0 ? `Quá hạn ${-n} ngày` : n === 0 ? 'Đến hạn hôm nay' : `Còn ${n} ngày`; };
const isBoss = () => S.user.role === 'chu_tich';
const opts = (o, v) => o.map(([k, n]) => `<option value="${esc(k)}"${String(k) === String(v) ? ' selected' : ''}>${esc(n)}</option>`).join('');
const catOpts = (k, v) => opts(Object.entries(CATS).filter(([, c]) => c.k === k || c.k === 'both').map(([i, c]) => [i, c.n]), v);
const accOpts = (v, f = () => true) => opts(S.accounts.filter(f).map(a => [a.id, `${F.isCard(a) && !/^thẻ/i.test(a.name) ? 'Thẻ ' : ''}${a.name}${a.number ? ' ••' + a.number.slice(-4) : ''}`]), v);
const seg = (name, o, v) => `<div class="seg" role="group">${o.map(([k, n]) => `<button type="button" data-act="${name}" data-v="${k}" aria-pressed="${k === v}">${n}</button>`).join('')}</div>`;

/* ---------- Kết nối ---------- */
const GAS = globalThis.google?.script || null; // đang chạy trong trang của Google Apps Script
const EXEC = document.querySelector('meta[name=may-chu]')?.content || ''; // đang chạy trên GitHub Pages, gọi máy chủ Apps Script từ xa
const CLOUD = !!(GAS || EXEC);
let token = ls.get('token', '');
const gas = (...a) => new Promise((ok, no) => GAS.run.withSuccessHandler(r => ok(JSON.parse(r))).withFailureHandler(() => no(new Error('Không kết nối được Google. Vui lòng thử lại.'))).goi(...a));
// Gửi dạng text/plain để trình duyệt không hỏi trước (Apps Script không trả lời OPTIONS); không gửi cookie Google.
async function exec(...a) {
  for (let i = a[1] === 'GET' ? 0 : 1; ; i++) try { return await (await fetch(EXEC, { method: 'POST', body: JSON.stringify(a), credentials: 'omit', redirect: 'follow' })).json(); } catch { if (i) throw new Error('Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.'); }
}
async function api(m, p, b) {
  if (CLOUD) {
    const r = await (GAS ? gas : exec)(token, m, p, JSON.stringify(b || {}));
    if ('token' in r.b) { token = r.b.token; try { ls.set('token', token); } catch {} }
    if (r.s === 401 && S) { S = null; closeSheet(); boot(); }
    if (r.s !== 200) throw new Error(r.b.error || 'Có lỗi xảy ra.');
    return r.b;
  }
  let r; try { r = await fetch('/api/' + p, { method: m, headers: { 'Content-Type': 'application/json' }, body: m === 'GET' ? undefined : JSON.stringify(b || {}) }); } catch { throw new Error('Không kết nối được máy chủ Personal Cash.'); }
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && S) { S = null; closeSheet(); boot(); }
  if (!r.ok) throw new Error(d.error || 'Có lỗi xảy ra.');
  return d;
}
const reload = async () => { S = await api('GET', 'state'); render(); };
async function act(f, msg) { try { const r = await f(); await reload(); if (msg) toast(typeof msg === 'function' ? msg(r) : msg); return r; } catch (e) { toast(e.message); } }
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200); }
setInterval(async () => { if (!S || document.hidden) return; try { if ((await api('GET', 'version')).version !== S.version) await reload(); } catch {} }, CLOUD ? 60000 : 15000);
let away = 0, touched = Date.now();
const lock = async () => { if (!S) return; try { await api('POST', 'auth/lock'); } catch {} S = null; closeSheet(); boot(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) away = Date.now(); else if (S && away && Date.now() - away > 5 * 60e3) lock(); });
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { touched = Date.now(); }, { passive: true });
setInterval(() => { if (S && Date.now() - touched > 15 * 60e3) lock(); }, 30000);

/* ---------- Đăng nhập ---------- */
const failed = m => { $('#app').innerHTML = `<div class="gate"><div class="card"><h1>Chưa mở được sổ</h1><p class="mut" style="margin:10px 0 20px">${esc(m)}</p><button class="btn wide" data-act="reboot">Thử lại</button></div></div>`; };
async function openBook() {
  if (CLOUD) gate('<h1>Đang mở sổ</h1><p class="mut" role="status">Đang đọc dữ liệu từ Google Sheets.</p>');
  try { await reload(); } catch (e) { return failed(e.message); }
  if (CLOUD) api('POST', 'rates').then(r => { if (S && r.at && r.at !== S.rates.at) reload(); }).catch(() => {});
}
async function boot() {
  applyTheme();
  if (EXEC && !$('#app').innerHTML) gate('<h1>Personal Cash</h1><p class="mut" role="status">Đang kết nối.</p>');
  try { session = await api('GET', 'session'); } catch (e) { $('#app').innerHTML = `<div class="gate"><div class="card"><h1>Chưa kết nối được</h1><p class="mut" style="margin:10px 0 20px">${esc(e.message)}${CLOUD ? '' : ' Kiểm tra máy tính chạy Personal Cash đang bật.'}</p><button class="btn wide" data-act="reboot">Thử lại</button></div></div>`; return; }
    const mid = window.KQ_MOI || (EXEC && /[?&]moi=(\w{1,64})/.exec(location.search)?.[1]) || /^#\/moi\/([\w-]+)$/.exec(location.hash)?.[1]; if (mid) { sessionStorage.setItem('moi', mid); window.KQ_MOI = ''; home(); }
  const bad = /^#loi=(\w+)$/.exec(location.hash)?.[1]; if (bad) home();
  await ({ pin_new: gatePin, locked: gateLock, book: gateBook, ready: () => sessionStorage.getItem('moi') ? gateInvite() : openBook().then(() => bad && toast(LOI[bad])) }[session.stage] || gateLogin)(bad && LOI[bad]);
}
const home = () => { if (!GAS) history.replaceState(null, '', location.pathname); };
const LOI = { huy: 'Bạn đã huỷ đăng nhập.', hethan: 'Phiên đăng nhập đã hết hạn. Vui lòng thử lại.', trung: 'Cách đăng nhập này đã thuộc một tài khoản khác.', loi: 'Chưa đăng nhập được. Vui lòng thử lại.' };
const BRAND = { google: '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z"/><path fill="#4285F4" d="M46.980 24.550c0-1.570-.150-3.090-.380-4.550H24v9.020h12.940c-.580 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z"/><path fill="#FBBC05" d="M10.530 28.590c-.480-1.450-.760-2.990-.760-4.590s.270-3.140.760-4.590l-7.980-6.190C.920 16.460 0 20.120 0 24c0 3.880.920 7.540 2.560 10.780l7.970-6.190z"/><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z"/></svg>',
  apple: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.960-1.040-2.040.027-3.910 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.090 1.013 1.454 2.208 3.090 3.792 3.039 1.520-.065 2.090-.987 3.935-.987 1.831 0 2.350.987 3.960.948 1.637-.026 2.676-1.480 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.220-4.857-.026-3.040 2.480-4.494 2.597-4.559-1.429-2.090-3.623-2.324-4.390-2.376-2-.156-3.675 1.090-4.610 1.090zM15.530 3.830c.843-1.012 1.400-2.427 1.245-3.830-1.207.052-2.662.805-3.532 1.818-.780.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>' };
const PN = { google: 'Google', apple: 'Apple', phone: 'Số điện thoại', email: 'Email' };
const gate = h => { $('#app').innerHTML = `<div class="gate"><div class="card form"><img class="logo" src="icon-96.png" alt="" style="margin-bottom:6px">${h}</div></div>`; const a = $('.gate [autofocus]'); a?.focus(); };
const pinF = (n, l, auto = 'new-password', f = '') => `<label class="f">${l}<input class="pin" name="${n}" type="password" inputmode="numeric" pattern="\\d{6}" maxlength="6" autocomplete="${auto}" required ${f}></label>`;
const ERR = '<p class="err" role="alert"></p>', outBtn = '<button type="button" class="link" data-act="logout">Dùng tài khoản khác</button>';
const contactF = p => { const any = p.terminal, ph = p.phone || any, em = p.email || any; return ph || em ? `<label class="f">${ph && em ? 'Số điện thoại hoặc email' : ph ? 'Số điện thoại' : 'Email (Gmail, iCloud…)'}<input name="contact" type="text" inputmode="${ph && !em ? 'tel' : 'email'}" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="254" required><span class="sm neg" data-telex role="status"></span></label>` : ''; };
function gateLogin(msg) {
  const p = session.providers, f = contactF(p), one = k => p[k] ? `<a class="btn ghost oid" href="/api/auth/${k}/start">${BRAND[k]}Tiếp tục với ${k === 'google' ? 'Google (Gmail)' : 'Apple (iCloud)'}</a>` : session.local ? `<button class="btn ghost oid" disabled>${BRAND[k]}${PN[k]}: chưa cấu hình</button>` : '';
  gate(`<h1>Đăng nhập Personal Cash</h1><p class="mut">${sessionStorage.getItem('moi') ? 'Bạn được mời làm trợ lý. Đăng nhập hoặc đăng ký để nhận lời mời.' : 'Chưa có tài khoản thì hệ thống tự tạo. Mỗi người có một sổ dữ liệu riêng.'}</p>${session.google ? `<button class="btn ghost oid" data-act="gmail">${BRAND.google}<span class="ell">Tiếp tục với ${esc(session.google)}</span></button>` : ''}${one('google')}${one('apple')}${f ? `<form class="form" data-form="code">${p.google || p.apple || session.local || session.google ? '<p class="or"><span>hoặc</span></p>' : ''}${f}${ERR}<button class="btn">Nhận mã đăng nhập</button></form>` : ''}${!f && !p.google && !p.apple ? '<p class="mut">Máy chủ chưa bật cách đăng nhập nào. Xem mục Đăng nhập trong README.</p>' : ''}${msg ? `<p class="err" role="alert">${msg}</p>` : ''}`);
}
const codeF = (contact, r, link) => `<form class="form" data-form="verify" data-link="${link ? 1 : ''}"><input type="hidden" name="contact" value="${esc(contact)}"><p class="mut">${r.terminal ? 'Máy chủ chưa kết nối dịch vụ gửi tin, nên mã hiện trong cửa sổ Terminal đang chạy Personal Cash.' : `Mã gồm 6 số đã gửi tới ${esc(r.label)}, có hiệu lực 5 phút.`}</p><label class="f">Mã đăng nhập<input class="pin" name="code" type="text" inputmode="numeric" pattern="\\d{6}" maxlength="6" autocomplete="one-time-code" required autofocus></label>${ERR}<button class="btn">Xác nhận</button></form>`;
const gatePin = () => gate(`<form class="form" data-form="newpin"><h1>Đặt mã PIN</h1><p class="mut">PIN dùng để mở khoá mỗi lần vào ứng dụng trên thiết bị này.</p><label class="f">Tên hiển thị<input name="name" maxlength="60" value="${esc(session.name)}" autocomplete="name" required></label>${pinF('pin', 'Mã PIN 6 số')}${pinF('pin2', 'Nhập lại mã PIN')}${ERR}<button class="btn">Tiếp tục</button></form>${outBtn}`);
const gateLock = () => gate(`<form class="form" data-form="unlock"><h1>Xin chào, ${esc(session.name)}</h1>${pinF('pin', 'Mã PIN', 'current-password', 'autofocus')}${ERR}<button class="btn">Mở khoá</button></form><button type="button" class="link" data-act="forgot">Quên mã PIN</button>${outBtn}`);
const newBook = () => `<form class="form" data-form="book"><label class="f">Bắt đầu với<select name="demo"><option value="1">Dữ liệu mẫu, để xem thử</option><option value="">Sổ trống, để dùng thật</option></select></label>${ERR}<button class="btn">Tạo sổ của tôi</button></form>`;
const joinF = code => `<form class="form" data-form="join"><label class="f">Liên kết hoặc mã mời<input name="code" autocomplete="off" value="${esc(code || '')}" required></label>${ERR}<button class="btn ghost">Vào sổ được mời</button></form>`;
const gateInvite = () => gate(`<form class="form" data-form="join"><h1>Lời mời làm trợ lý</h1><p class="mut">Bạn sẽ ghi sổ giúp người đã gửi lời mời. Họ thấy tên của bạn. Sổ riêng của bạn, nếu có, vẫn tách biệt.</p><input type="hidden" name="code" value="${esc(sessionStorage.getItem('moi'))}">${ERR}<button class="btn">Nhận lời mời</button></form><button type="button" class="link" data-act="noinvite">Bỏ qua</button>`);
const gateBook = () => sessionStorage.getItem('moi') ? gateInvite() : gate(`<h1>${session.hasBook ? 'Chọn sổ' : 'Tạo sổ dữ liệu'}</h1><p class="mut">${session.hasBook ? 'Bạn không còn quyền vào sổ vừa mở.' : 'Sổ nằm trong một database riêng, chỉ bạn và trợ lý bạn mời mới vào được.'}</p>${session.hasBook ? '<button class="btn" data-act="ownbook">Mở sổ của tôi</button>' : newBook()}<p class="or"><span>hoặc</span></p>${joinF()}${outBtn}`);
const applyTheme = () => { const t = ls.get('theme', 'auto'); document.documentElement.dataset.theme = t === 'auto' ? (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light') : t; };
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', applyTheme);

/* ---------- Khung ---------- */
const NAV = [['home', 'home', 'Tổng quan'], ['tx', 'list', 'Giao dịch'], ['bills', 'cal', 'Lịch tiền'], ['forecast', 'chart', 'Dự báo'], ['assets', 'building', 'Tài sản'], ['plan', 'pie', 'Ngân sách'], ['stats', 'bars', 'Phân tích'], ['ask', 'chat', 'Hỏi CFO'], ['settings', 'gear', 'Cài đặt']];
const navs = () => NAV.filter(n => n[0] !== 'assets' || isBoss());
const V = {};
function render(keep = true) {
  if (!S) return;
  const y = scrollY, nb = (k, ic, n) => `<button data-go="${k}"${view === k ? ' aria-current="page"' : ''}>${I(ic)}<span>${n}</span></button>`;
  if (!$('.shell')) $('#app').innerHTML = `<div class="shell"><aside class="rail"><img class="logo" src="icon-96.png" alt="Personal Cash"><nav class="nav" aria-label="Chính"></nav><button class="ib" data-act="lock" aria-label="Khoá ứng dụng" title="Khoá">${I('lock')}</button></aside><main></main><aside class="panel" aria-label="Ghi nhanh" data-ctx="panel"></aside></div><nav class="tabbar" aria-label="Chính"></nav>`;
  $('.nav').innerHTML = navs().map(n => nb(...n)).join('');
  $('.tabbar').innerHTML = nb('home', 'home', 'Tổng quan') + nb('bills', 'cal', 'Lịch tiền') + `<button class="fab" data-act="add" aria-label="Ghi giao dịch">${I('plus')}</button>` + nb('forecast', 'chart', 'Dự báo') + `<button data-act="more"${['tx', 'assets', 'plan', 'stats', 'ask', 'settings'].includes(view) ? ' aria-current="page"' : ''}>${I('more')}<span>Thêm</span></button>`;
  const m = $('main'), focus = document.activeElement?.closest('main') && document.activeElement.id; m.className = 'is-' + view; m.innerHTML = V[view](); V[view].after?.();
  const p = $('.panel'); if (!p.contains(document.activeElement) || !p.innerHTML) drawEntry('panel');
  if (focus) { const e = document.getElementById(focus); e?.focus(); if (e?.value) e.setSelectionRange?.(e.value.length, e.value.length); }
  scrollTo(0, keep ? y : 0);
}
const show = v => { view = V[v] ? v : 'home'; closeSheet(); render(false); };
if (GAS) GAS.history.setChangeHandler(e => { if (S) show(e.state?.v || 'home'); });
const go = v => { if (GAS) { if (v !== view) GAS.history.push({ v }, {}, ''); show(v); } else if (location.hash === '#/' + v) render(false); else location.hash = '#/' + v; };
addEventListener('hashchange', () => { if (/^#(\/moi\/|loi=)/.test(location.hash)) { S = null; closeSheet(); return boot(); } if (!S) return; show(location.hash.slice(2)); });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => S && V[view].after?.(), 150); });
const title = (t, sub, extra = '') => `<header class="top row sp wrap"><div class="grow"><h1>${t}</h1>${sub ? `<p class="mut">${sub}</p>` : ''}</div>${extra}</header>`;
const sheet = (t, html, ctx = '') => { const d = $('#sheet'); d.innerHTML = `<div class="dl" data-ctx="${ctx}"><div class="head"><h2>${esc(t)}</h2><button class="ib" style="background:var(--soft)" data-act="close" aria-label="Đóng">${I('x')}</button></div><div class="body">${html}</div></div>`; if (!d.open) d.showModal(); };
const closeSheet = () => $('#sheet').open && $('#sheet').close();
$('#sheet').addEventListener('click', e => { if (e.target === e.currentTarget) closeSheet(); });

/* ---------- Dòng giao dịch, cảnh báo ---------- */
const txRow = t => {
  const a = acc(t.account_id), tr = t.type === 'transfer', c = CATS[t.category];
  const amt = `${tr ? '' : t.type === 'in' ? '+' : '−'}${a.currency === 'VND' ? short(t.amount) : full(t.amount, a.currency)}`;
  return `<button class="tx" data-act="tx" data-id="${t.id}"><span class="av">${I(tr ? 'swap' : c.ic)}</span><span class="grow"><span class="ell" style="display:block;font-weight:500">${esc(t.party || (tr ? 'Chuyển nội bộ' : c.n))}</span><span class="mut sm ell" style="display:block">${dayName(t.ts)} · ${tr ? `${esc(a.name)} → ${esc(acc(t.to_account_id)?.name)}` : esc(c.n)}</span></span><span style="text-align:right"><span class="num ${tr ? '' : t.type === 'in' ? 'in' : 'out'}" style="font-size:17px;font-weight:500;display:block">${amt}</span>${t.status === 'pending' ? '<span class="tag warn">Chờ duyệt</span>' : t.status === 'rejected' ? '<span class="tag bad">Từ chối</span>' : t.category === 'chuaro' ? '<span class="tag">Cần phân loại</span>' : ''}</span></button>`;
};
const aText = a => esc(a.text.tpl).replace('{v}', short(a.text.vnd ?? 0));
const alertRow = a => `<button class="alert ${a.sev}" data-go="${a.view}">${I(a.sev === 'info' ? 'info' : 'warn')}<span><strong style="font-weight:600;display:block">${esc(a.title)}</strong><span class="sm">${aText(a)}</span></span></button>`;
const empty = (t, b = '') => `<div class="card" style="text-align:center;padding:38px 22px"><p class="mut" style="margin-bottom:${b ? 16 : 0}px">${t}</p>${b}</div>`;

/* ---------- Tổng quan ---------- */
const ui = { range: 'w', metric: 'song', q: '', ft: '', fa: '', fc: '', fs: '', lim: 60, sc: 'than_trong', custom: { divCut: .5, divDelay: 0, rentCut: 0, spend: 0, rateUp: 0, shock: 0, shockMonth: 3 }, per: 'm', msgs: [], atab: 'list', aq: '', at: '', as: '', asc: 'bds', acus: { bds: -.2, vang: 0, ck: 0, vacant: 3, rateUp: .01, divCut: 0, sellId: '', sellCut: .1, sellMonth: 3 } };
function series(range, metric) {
  const t = now(), f = { song: F.isLiving, out: F.isOut, in: F.isIn }[metric], out = [], Y = t.getFullYear(), M = t.getMonth(), D = t.getDate();
  if (range === 'h') {
    const a = F.iso(F.addDays(t, -29)), b = F.iso(F.addDays(t, 1));
    for (let h = 0; h < 24; h++) out.push({ l: `${h}h`, t: `${h}–${h + 1} giờ, 30 ngày qua`, v: F.sum(S, a, b, x => f(x) && +x.ts.slice(11, 13) === h) });
  } else if (range === 'd') for (let i = 29; i >= 0; i--) { const a = F.addDays(t, -i); out.push({ l: `${a.getDate()}/${a.getMonth() + 1}`, t: dmy(F.iso(a)), v: F.sum(S, F.iso(a), F.iso(F.addDays(a, 1)), f) }); }
  else if (range === 'w') { const mon = new Date(Y, M, D - (t.getDay() + 6) % 7); for (let i = 25; i >= 0; i--) { const a = F.addDays(mon, -7 * i); out.push({ l: `${a.getDate()}/${a.getMonth() + 1}`, t: `Tuần từ ${dmy(F.iso(a))}`, v: F.sum(S, F.iso(a), F.iso(F.addDays(a, 7)), f) }); } }
  else for (let i = 12; i >= 0; i--) { const a = new Date(Y, M - i, 1); out.push({ l: `${a.getMonth() + 1}/${String(a.getFullYear()).slice(2)}`, t: `Tháng ${F.label(F.iso(a))}`, v: F.sum(S, F.iso(a), F.iso(new Date(Y, M - i + 1, 1)), f) }); }
  return out;
}
const tableOf = (heads, rows) => `<details><summary>Xem dạng bảng</summary><div class="tw"><table><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
/* ---------- Thẻ tín dụng ---------- */
const cardTag = c => c.remain > 0 ? (c.pending >= c.remain ? '<span class="tag warn">Chờ duyệt trả thẻ</span>' : `<span class="tag ${c.late ? 'bad' : F.parse(c.lastDue) - F.parse(F.iso(now())) <= 7 * 864e5 ? 'warn' : ''}">${until(c.lastDue)}</span>`) : c.stmt > 0 ? '<span class="tag">Đã trả sao kê</span>' : '<span class="tag">Không có nợ đến hạn</span>';
const useBar = c => `<div class="meter ${c.used > 1 ? 'bad' : c.used >= .8 ? 'warn' : ''}" role="meter" aria-label="Đã dùng hạn mức" aria-valuenow="${Math.round(c.used * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.min(100, c.used * 100)}%"></i></div>`;
const cardBox = c => `<section class="card"><button class="row sp" style="width:100%;text-align:left;align-items:flex-start" data-act="card" data-id="${c.a.id}"><span class="av">${I('card')}</span><span class="grow"><span class="ell" style="display:block;font-weight:600;font-size:16px">${esc(c.a.name)}</span><span class="sm mut">${esc(c.a.bank)}${c.a.number ? ` ••${esc(c.a.number)}` : ''}</span></span>${cardTag(c)}</button>
  <div class="grid g2 keep stat" style="margin:14px 0 12px;gap:10px"><div><div class="sm mut">${c.remain > 0 || !c.stmt ? 'Sao kê cần trả' : 'Sao kê đã trả'}</div><div class="v">${short(c.remain > 0 ? c.remain : c.stmt)}</div><div class="sm mut">${c.stmt ? `Hạn ${dmy(c.lastDue)}` : `Chốt ${dmy(c.last)}`}</div></div><div><div class="sm mut">Kỳ này đã chi</div><div class="v">${short(c.spent)}</div><div class="sm mut">Chốt ${dmy(c.close)}</div></div></div>
  ${useBar(c)}<div class="row sp sm" style="margin-top:8px"><span class="mut">Dư nợ ${short(Math.max(0, c.debt))} / ${short(c.a.climit)}</span><button class="btn s ${c.remain > 0 ? '' : 'ghost'}" data-act="cardpay" data-id="${c.a.id}" ${c.debt > 0 && !c.pending ? '' : 'disabled'}>Thanh toán thẻ</button></div></section>`;
const cardsHtml = () => { const L = F.cards(S, now()); return L.length || isBoss() ? `<section class="full" style="margin-bottom:18px"><div class="head"><h2>Thẻ tín dụng</h2>${isBoss() ? '<button class="link" data-act="newcard">Thêm thẻ</button>' : ''}</div>${L.length ? `<div class="grid g2">${L.map(cardBox).join('')}</div>` : '<p class="mut">Thêm thẻ để theo dõi sao kê, hạn thanh toán và nhắc trả nợ.</p>'}</section>` : ''; };
function cardView(id) {
  const a = acc(id), c = F.cardInfo(S, a, now()), line = (l, v) => `<div class="row sp" style="padding:8px 0;border-bottom:1px solid var(--line)"><span class="mut">${l}</span><span class="num" style="text-align:right">${v}</span></div>`;
  const part = (t, from, to) => {
    const L = S.tx.filter(x => F.isOk(x) && x.account_id === a.id && x.type === 'out' && x.ts.slice(0, 10) >= from && x.ts.slice(0, 10) <= to), by = {}; for (const x of L) by[x.category] = (by[x.category] || 0) + x.vnd;
    return `<h3 style="margin:20px 0 4px">${t}</h3><p class="sm mut">${dmy(from)} đến ${dmy(to)}</p>${L.length ? Object.entries(by).sort((x, y) => y[1] - x[1]).map(([k, v]) => line(CATS[k].n, short(v))).join('') + line('<strong>Tổng chi</strong>', `<strong>${full(L.reduce((n, x) => n + x.vnd, 0))}</strong>`) + `<details style="margin-top:8px"><summary>Xem ${L.length} giao dịch</summary><div class="stack" style="margin-top:8px">${L.slice(0, 100).map(txRow).join('')}</div></details>` : '<p class="mut" style="margin-top:6px">Chưa có khoản chi nào.</p>'}`;
  };
  sheet(a.name, `<div class="row sp" style="margin-bottom:10px"><span class="mut">${esc(a.bank)}${a.number ? ` ••${esc(a.number)}` : ''}</span>${cardTag(c)}</div>${useBar(c)}<div style="margin-top:8px">${line('Tổng dư nợ', full(Math.max(0, c.debt)))}${line('Hạn mức còn lại', full(c.left))}${line(`Sao kê chốt ${dmy(c.last)}`, full(c.stmt))}${c.paid ? line('Đã trả sau khi chốt', full(c.paid)) : ''}${line('Còn phải trả', `<strong>${full(c.remain)}</strong>`)}${line('Hạn thanh toán', dmy(c.lastDue))}${line('Kỳ sau chốt, hạn trả', `${dmy(c.close)}, ${dmy(c.due)}`)}${line('Trả từ', esc(acc(a.pay_from)?.name || 'Chưa chọn'))}</div>
  <div class="grid g2 keep" style="gap:10px;margin-top:16px"><button class="btn" data-act="cardpay" data-id="${a.id}" ${c.debt > 0 && !c.pending ? '' : 'disabled'}>Thanh toán thẻ</button><button class="btn ghost" data-act="cardtx" data-id="${a.id}">Ghi chi qua thẻ</button></div>${isBoss() ? `<button class="link" style="margin-top:12px" data-act="acct" data-id="${a.id}">Sửa thông tin thẻ</button>` : ''}
  ${part('Kỳ đang mở', c.from, F.iso(now()))}${part('Kỳ sao kê gần nhất', c.lastFrom, c.last)}<p class="sm mut" style="margin-top:14px">Khoản quẹt thẻ được trừ vào ngân sách ngay ngày chi. Trả thẻ chỉ là chuyển tiền nên không tính chi lần nữa.</p>`);
}
function cardPayForm(id) {
  const a = acc(id), c = F.cardInfo(S, a, now()), banks = x => !F.isCard(x) && x.currency === 'VND'; if (c.pending) return toast('Khoản trả thẻ đang chờ duyệt.'); if (!S.accounts.some(banks)) return toast('Cần có tài khoản ngân hàng tiền đồng để trả thẻ.');
  sheet(`Thanh toán ${a.name}`, `<p class="mut" style="margin-bottom:14px">${c.remain > 0 ? `Sao kê chốt ${dmy(c.last)} còn ${full(c.remain)}, hạn ${dmy(c.lastDue)}.` : 'Sao kê gần nhất không còn nợ. Bạn đang trả trước cho kỳ này.'} Hãy trả tại ngân hàng trước; ứng dụng chỉ ghi sổ.</p><form class="form" data-form="cardpay" data-id="${a.id}">${moneyF('Số tiền đã trả (đồng)', 'amount', c.remain > 0 ? c.remain : c.debt, 'required')}${c.remain > 0 && c.debt > c.remain ? `<div class="row wrap" style="gap:8px"><button type="button" class="btn s ghost" data-act="cardamt" data-v="${c.remain}">Trả hết sao kê</button><button type="button" class="btn s ghost" data-act="cardamt" data-v="${c.debt}">Trả toàn bộ dư nợ</button></div>` : ''}<label class="f">Trả từ tài khoản<select name="account_id">${accOpts(a.pay_from, banks)}</select></label><p class="err" role="alert"></p><button class="btn wide">Xác nhận đã trả</button></form>`);
}
V.home = () => {
  const t = now(), L = F.liquid(S), m0 = F.iso(new Date(t.getFullYear(), t.getMonth(), 1)), nx = F.iso(new Date(t.getFullYear(), t.getMonth() + 1, 1));
  const inn = F.sum(S, m0, nx, F.isIn), out = F.sum(S, m0, nx, F.isOut), A = F.alerts(S, t), r = S.rates, h = t.getHours();
  const tile = (n, v, p, sub) => `<div class="card"><div class="sm mut">${n}</div><div class="v num">${v}</div><div class="sm mut">${p ? (p > 0 ? '▲ ' : '▼ ') + nf(Math.abs(p) * 100) + '%' : sub}</div></div>`;
  const ch = c => r.prev?.[c] ? r.fx[c] / r.prev[c] - 1 : 0, bills = S.bills.filter(b => b.due <= F.iso(F.addDays(t, 45))).slice(0, 10);
  const ser = series(ui.range, ui.metric);
  return `<header class="top row sp"><div class="grow"><h1 class="ell">Chào ${h < 11 ? 'buổi sáng' : h < 14 ? 'buổi trưa' : h < 18 ? 'buổi chiều' : 'buổi tối'}, ${esc(S.user.name)}</h1><p class="mut sm">${['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][t.getDay()]}, ${dmy(F.iso(t))}${S.settings.demo ? ' · Dữ liệu mẫu' : ''}</p></div><button class="ib" data-act="alerts" aria-label="Lưu ý của CFO, ${A.length} mục">${I('bell')}${A.length ? `<b>${A.length}</b>` : ''}</button></header>
  ${S.accounts.length ? '' : empty('Thêm tài khoản đầu tiên để bắt đầu theo dõi dòng tiền.', '<button class="btn" data-act="acct">Thêm tài khoản</button>') + '<br>'}
  <div class="home"><div class="grid"><section class="bal"><div class="hero"><div class="row sp"><span style="width:40px"></span><span class="lab">Tiền khả dụng</span><button class="ib" data-act="hide" aria-label="${hidden ? 'Hiện' : 'Ẩn'} số tiền">${I(hidden ? 'eyeoff' : 'eye')}</button></div><div class="big">${short(L.total)}</div><div class="sub sm num">${full(L.total)}</div><div style="font-weight:600;margin-top:8px">${inn - out >= 0 ? '+' : '−'}${short(Math.abs(inn - out))} <span class="sub" style="font-weight:400">trong tháng này</span></div>${F.cardDebt(S) ? `<div class="sub sm" style="margin-top:4px">Chưa trừ nợ thẻ ${short(F.cardDebt(S))}</div>` : ''}</div>
   <div class="acts"><button data-act="add" data-v="out">${I('outt')}Ghi chi</button><button data-act="add" data-v="in">${I('inn')}Ghi thu</button><button data-act="add" data-v="transfer">${I('swap')}Chuyển</button></div></section>
   ${A[0] ? `<div class="strip"><span class="av">${I(A[0].sev === 'info' ? 'info' : 'warn')}</span><span class="grow"><strong style="font-weight:600;display:block">${esc(A[0].title)}</strong><span class="sm mut">${aText(A[0])}</span></span><button class="btn s" data-go="${A[0].view}">Xem</button></div>` : ''}
   <div class="fx"><div class="grid g3">${tile('Đô la Mỹ', r.fx.USD ? nf(r.fx.USD, 0) : '—', ch('USD'), '₫')}${tile('Euro', r.fx.EUR ? nf(r.fx.EUR, 0) : '—', ch('EUR'), '₫')}${tile('Vàng', r.gold ? nf(r.gold, 0) : '—', 0, 'USD/oz')}</div><p class="mut sm" style="margin:8px 4px 0">${r.at ? `${esc(r.source)} · ${r.at.slice(11)} ${dmy(r.at)}` : 'Chưa lấy được tỷ giá'}</p></div></div>
  <section><div class="head"><h2>Giao dịch gần đây</h2><button class="link" data-go="tx">Xem tất cả</button></div><div class="stack">${S.tx.slice(0, 7).map(txRow).join('') || empty('Chưa có giao dịch.')}</div></section>
  ${isBoss() && S.assets.length ? (() => { const w = F.wealth(S), P = parts(w); return `<button class="card full asset" data-go="assets"><span class="row sp wrap" style="margin-bottom:12px"><span><span class="mut sm" style="display:block">Tài sản ròng, gồm tiền và trừ nợ</span><strong style="font-size:25px;font-weight:600;letter-spacing:-.02em">${short(w.net)}</strong></span><span class="mut" style="font-weight:500">Xem danh mục</span></span>${bar(P)}<span class="lg" style="margin-top:12px">${P.map(p => `<span><i style="background:${p.c}"></i>${p.n} ${short(p.v)}</span>`).join('')}</span></button>`; })() : ''}
  <section class="card full"><div class="row sp wrap" style="margin-bottom:12px"><h2>Nhịp thu chi</h2><div class="row wrap" style="gap:8px">${seg('metric', [['song', 'Chi sinh hoạt'], ['out', 'Tổng chi'], ['in', 'Tổng thu']], ui.metric)}${seg('range', [['h', 'Giờ'], ['d', 'Ngày'], ['w', 'Tuần'], ['m', 'Tháng']], ui.range)}</div></div><div class="ch" id="dots"></div><p class="sm mut" id="dotnote" style="margin-top:8px"></p>${tableOf(['Thời gian', 'Số tiền'], ser.map(d => [esc(d.t), full(d.v)]))}</section>
  ${S.accounts.some(F.isCard) ? cardsHtml() : ''}
  <section class="full"><div class="head"><h2>Sắp đến hạn, 45 ngày tới</h2><button class="link" data-go="bills">Xem lịch</button></div><div class="cards">${bills.map((b, i) => `<button class="due k${b.kind === 'in' ? 2 : b.category === 'novay' || b.category === 'thue' || b.category === 'gopvon' ? 0 : 1}" data-act="pay" data-id="${b.id}"><span class="row sp" style="align-items:flex-start"><span style="font-weight:500">${esc(b.name)}</span><span class="tag">${until(b.due)}</span></span><span class="row sp"><span class="sm">${b.kind === 'in' ? 'Sẽ thu' : 'Phải trả'}<br>${dmy(b.due)}</span><span class="n">${short(b.amount)}</span></span></button>`).join('') || '<p class="mut">Không có khoản nào.</p>'}</div></section></div>`;
};
V.home.after = () => { const e = $('#dots'); if (e) { const step = dots(e, series(ui.range, ui.metric), short); $('#dotnote').textContent = hidden ? '' : `Mỗi hàng chấm tương ứng ${rawShort(step)}.`; } };

/* ---------- Giao dịch ---------- */
const filtered = () => { const q = F.deburr(ui.q); return S.tx.filter(t => (!ui.ft || t.type === ui.ft) && (!ui.fa || t.account_id === +ui.fa || t.to_account_id === +ui.fa) && (!ui.fc || t.category === ui.fc) && (!ui.fs || t.status === ui.fs) && (!q || F.deburr(`${t.party} ${t.note} ${CATS[t.category]?.n}`).includes(q))); };
V.tx = () => {
  const L = filtered(), pend = S.tx.filter(t => t.status === 'pending'), ok = L.filter(F.isOk), tot = f => ok.filter(f).reduce((n, t) => n + t.vnd, 0); let last = '';
  return title('Giao dịch', `${nf(L.length)} giao dịch · Thu ${short(tot(F.isIn))} · Chi ${short(tot(F.isOut))}`, `<button class="btn" data-act="add">Ghi giao dịch</button>`) +
  (pend.length ? `<section class="card" style="margin-bottom:16px"><h2 style="margin-bottom:6px">Chờ duyệt</h2>${pend.map(t => `<div>${txRow(t)}${t.note ? `<p class="sm mut">${esc(t.note)}</p>` : ''}${isBoss() ? `<div class="row" style="padding:6px 0 10px"><button class="btn s" data-act="approve" data-ok="1" data-id="${t.id}">Duyệt chi</button><button class="btn s danger" data-act="approve" data-id="${t.id}">Từ chối</button></div>` : ''}</div>`).join('')}</section>` : '') +
  `<div class="card grid g4 keep" style="margin-bottom:16px;gap:10px"><input class="inp full" id="q" type="search" placeholder="Tìm theo tên, ghi chú, nhóm" aria-label="Tìm giao dịch" value="${esc(ui.q)}"><label class="f">Loại<select data-f="ft">${opts([['', 'Tất cả'], ['out', 'Chi'], ['in', 'Thu'], ['transfer', 'Chuyển nội bộ']], ui.ft)}</select></label><label class="f">Tài khoản<select data-f="fa"><option value="">Tất cả</option>${accOpts(ui.fa)}</select></label><label class="f">Nhóm<select data-f="fc"><option value="">Tất cả</option>${opts(Object.entries(CATS).map(([k, c]) => [k, c.n]), ui.fc)}</select></label><label class="f">Trạng thái<select data-f="fs">${opts([['', 'Tất cả'], ['ok', 'Đã ghi'], ['pending', 'Chờ duyệt'], ['rejected', 'Từ chối']], ui.fs)}</select></label></div>` +
  (L.length ? `<div class="stack">${L.slice(0, ui.lim).map(t => { const d = dayName(t.ts), h = d !== last ? `<h3 class="mut" style="margin:10px 4px 0">${d}</h3>` : ''; last = d; return h + txRow(t); }).join('')}</div>${L.length > ui.lim ? '<button class="btn ghost wide" style="margin-top:14px" data-act="morex">Xem thêm</button>' : ''}` : empty('Không có giao dịch phù hợp.'));
};

/* ---------- Lịch tiền ---------- */
const RECUR = { once: 'Một lần', monthly: 'Hằng tháng', quarterly: 'Hằng quý', yearly: 'Hằng năm' };
V.bills = () => {
  const t = now(), lim = F.iso(F.addDays(t, 90)), g = {}; let i90 = 0, o90 = 0;
  for (const b of S.bills) { g[F.monthKey(b.due)] ??= []; g[F.monthKey(b.due)].push(b); const n = F.occurrences(b, lim).length * b.amount; b.kind === 'in' ? i90 += n : o90 += n; }
  o90 += F.cardDebt(S);
  return title('Lịch tiền', 'Mọi khoản biết trước sẽ thu hoặc phải trả', `<button class="btn" data-act="bill">Thêm khoản</button>`) +
  `<div class="grid g3" style="margin-bottom:18px">${[['Sẽ thu trong 90 ngày', i90], ['Phải trả trong 90 ngày', o90], ['Chênh lệch', i90 - o90]].map(([n, v]) => `<div class="card stat"><div class="mut sm">${n}</div><div class="v">${short(v)}</div></div>`).join('')}</div>` + cardsHtml() +
  (Object.keys(g).sort().map(k => `<section class="card" style="margin-bottom:14px"><h2>Tháng ${F.label(k)}</h2>${g[k].map(b => { const p = S.tx.some(x => x.bill_id === b.id && x.status === 'pending'), late = b.due < F.iso(t); return `<div class="tx"><span class="av">${I(CATS[b.category].ic)}</span><button class="grow" style="text-align:left" data-act="bill" data-id="${b.id}"><span style="font-weight:500;display:block">${esc(b.name)}</span><span class="sm mut">${dmy(b.due)} · ${RECUR[b.recur]}</span> ${late ? '<span class="tag bad">Quá hạn</span>' : ''}${b.kind === 'in' && !b.firm ? ' <span class="tag">Chưa chắc chắn</span>' : ''}</button><span class="num ${b.kind}" style="font-weight:500;font-size:17px">${b.kind === 'in' ? '+' : '−'}${short(b.amount)}</span>${p ? '<span class="tag warn">Chờ duyệt</span>' : `<button class="btn s ghost" data-act="pay" data-id="${b.id}">${b.kind === 'in' ? 'Đã thu' : 'Đã trả'}</button>`}</div>`; }).join('')}</section>`).join('') || empty('Thêm lương, cổ tức, tiền thuê, học phí, khoản vay để dự báo được chính xác.', '<button class="btn" data-act="bill">Thêm khoản đầu tiên</button>'));
};

/* ---------- Dự báo ---------- */
const SL = [['divCut', 'Cổ tức giảm', 0, 1, .05, pct], ['divDelay', 'Cổ tức chậm', 0, 6, 1, v => `${v} tháng`], ['rentCut', 'Tiền thuê giảm', 0, 1, .05, pct], ['spend', 'Chi sinh hoạt thay đổi', -.5, .5, .05, v => (v > 0 ? '+' : '') + pct(v)], ['rateUp', 'Lãi vay tăng', 0, .06, .005, v => `${nf(v * 100, 1)} điểm`], ['shock', 'Khoản chi đột xuất', 0, 30e9, 5e8, v => rawShort(v)], ['shockMonth', 'Phát sinh sau', 0, 11, 1, v => `${v} tháng`]];
const scOf = k => k === 'custom' ? { n: 'Tự chỉnh', ...ui.custom } : PRESETS[k];
V.forecast = () => title('Dự báo 12 tháng', 'Thử trước những tình huống xấu để quyết định sớm') +
  `<div class="grid g4 keep" style="margin-bottom:16px;gap:10px">${['co_so', 'than_trong', 'cang_thang', 'custom'].map(k => `<button class="pick" data-act="sc" data-v="${k}" aria-pressed="${ui.sc === k}"><span style="font-weight:600">${scOf(k).n}</span><span class="v" data-low="${k}"></span><span class="sm mut" data-lowm="${k}"></span></button>`).join('')}</div>` +
  (ui.sc === 'custom' ? `<section class="card grid g2" style="margin-bottom:16px;gap:8px 26px">${SL.map(([k, n, a, b, s, f]) => `<label class="sm"><span class="row sp"><span>${n}</span><strong class="num" data-sv="${k}">${f(ui.custom[k])}</strong></span><input type="range" data-sl="${k}" min="${a}" max="${b}" step="${s}" value="${ui.custom[k]}"></label>`).join('')}</section>` : '') + '<div id="fc"></div>';
V.forecast.after = () => {
  const t = now(), sc = scOf(ui.sc), b = F.forecast(S, {}, t), f = F.forecast(S, sc, t), floor = S.settings.min_cash || 0;
  for (const k of ['co_so', 'than_trong', 'cang_thang', 'custom']) { const l = F.forecast(S, scOf(k), t).low; $(`[data-low=${k}]`).textContent = short(l.end); $(`[data-lowm=${k}]`).innerHTML = `Thấp nhất, tháng ${F.label(l.key)}${floor && l.end < floor ? ' <span class="tag bad">Dưới sàn</span>' : ''}`; }
  const gap = floor - f.low.end, lt = f.months.findIndex(m => m === f.low), upto = F.iso(new Date(t.getFullYear(), t.getMonth() + lt + 1, 0));
  const cap = S.bills.filter(x => x.category === 'gopvon').reduce((n, x) => n + F.occurrences(x, upto).length * x.amount, 0), cut = F.avgLiving(S, t, x => !x.bill_id) * .2 * (lt + 1), R = [];
  if (cap) R.push(['Giãn tiến độ góp vốn, đầu tư', cap, 'Thương lượng trước hạn ít nhất 60 ngày.']);
  if (cut) R.push([`Giảm 20% chi tiêu linh hoạt trong ${lt + 1} tháng`, cut, 'Ưu tiên đối ngoại, du lịch, sở thích.']);
  const adv = F.metrics(S, t).advances; if (adv) R.push(['Yêu cầu công ty hoàn ứng', adv, 'Đây là tiền của Chủ tịch.']);
  const got = R.reduce((n, x) => n + x[1], 0), ser = ui.sc === 'co_so' ? [{ n: 'Cơ sở', c: 'var(--c1)', v: b.months.map(m => m.end) }] : [{ n: 'Cơ sở', c: 'var(--c1)', v: b.months.map(m => m.end) }, { n: sc.n, c: 'var(--c2)', v: f.months.map(m => m.end) }];
  $('#fc').innerHTML = `<section class="card" style="margin-bottom:16px"><div class="row sp wrap"><h2>Số dư cuối mỗi tháng</h2>${ser.length > 1 ? `<div class="lg">${ser.map(s => `<span><i style="background:${s.c}"></i>${esc(s.n)}</span>`).join('')}</div>` : ''}</div>${sc.d ? `<p class="sm mut" style="margin:6px 0">${sc.d}</p>` : ''}<div class="ch" id="fl"></div>${tableOf(['Tháng', 'Thu', 'Chi', 'Cuối tháng'], f.months.map(m => [F.label(m.key), short(m.in), short(m.out), short(m.end)]))}</section>
  <section class="card"><h2 style="margin-bottom:10px">${floor && gap > 0 ? `Thiếu ${short(gap)} so với mức sàn` : 'Khuyến nghị của CFO'}</h2>${!floor ? '<p class="mut">Đặt mức sàn tiền mặt trong Cài đặt để nhận khuyến nghị.</p>' : gap > 0 ? `${R.map(([n, v, d], i) => `<div class="tx"><span class="av" style="font-weight:600">${i + 1}</span><span class="grow"><span style="font-weight:500;display:block">${n}</span><span class="sm mut">${d}</span></span><span class="num in" style="font-weight:500">+${short(v)}</span></div>`).join('')}<p style="margin-top:12px">${got >= gap ? `Các bước trên bù được ${short(got)}, đủ để giữ mức sàn.` : `Các bước trên chỉ bù được ${short(got)}. Còn thiếu ${short(gap - got)}, cần thu xếp hạn mức tín dụng hoặc thoái một phần tài sản trước tháng ${F.label(f.low.key)}.`}</p>` : `<p>Điểm thấp nhất là ${short(f.low.end)} vào tháng ${F.label(f.low.key)}, vẫn cao hơn mức sàn ${short(-gap)}. Trong kịch bản này chưa cần hành động.</p>`}</section>`;
  lines($('#fl'), ser, b.months.map(m => `${+m.key.slice(5)}/${m.key.slice(2, 4)}`), floor, short);
};

/* ---------- Ngân sách & 4 túi ---------- */
V.plan = () => {
  const t = now(), m0 = F.iso(new Date(t.getFullYear(), t.getMonth(), 1)), nx = F.iso(new Date(t.getFullYear(), t.getMonth() + 1, 1)), L = F.liquid(S).by, T = F.targets(S, t), dim = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate(), day = t.getDate() / dim;
  const rows = Object.entries(CATS).filter(([, c]) => c.g === 'song' && c.k === 'out').map(([k, c]) => ({ k, c, lim: S.budgets[k] || 0, used: F.sum(S, m0, nx, x => F.isOut(x) && x.category === k) })).filter(r => r.lim || r.used).sort((a, b) => (b.lim ? b.used / b.lim : 9) - (a.lim ? a.used / a.lim : 9));
  const tl = rows.reduce((n, r) => n + r.lim, 0), tu = rows.reduce((n, r) => n + r.used, 0), cls = r => !r ? '' : r > 1 ? 'bad' : r >= .9 ? 'warn' : '';
  const mt = r => `<div class="meter ${cls(r)}" role="meter" aria-valuenow="${Math.round(r * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.min(100, r * 100)}%"></i></div>`;
  return title('Ngân sách', `Tháng ${F.label(F.iso(t))}, đã qua ${pct(day)} thời gian`, isBoss() ? '<button class="btn" data-act="budget">Sửa ngân sách</button>' : '') +
  `<section style="margin-bottom:18px"><div class="head"><h2>Bốn túi tiền</h2></div><div class="grid g4">${Object.entries(BUCKETS).map(([k, b]) => { const tg = T[k], d = tg ? L[k] - tg : 0; return `<div class="card"><div style="font-weight:600">${b.n}</div><div class="sm mut" style="min-height:40px">${b.d}</div><div class="stat"><div class="v">${short(L[k])}</div></div>${tg ? `<div style="margin:8px 0">${mt(Math.min(1, L[k] / tg)).replace('warn', '')}</div><div class="sm mut">${d >= 0 ? `Dư ${short(d)}` : `<span class="tag bad">Thiếu ${short(-d)}</span>`} · mục tiêu ${short(tg)}</div>` : ''}</div>`; }).join('')}</div></section>
  <section class="card"><div class="row sp" style="margin-bottom:6px"><h2>Chi sinh hoạt tháng này</h2><span class="num"><strong>${short(tu)}</strong> <span class="mut">/ ${short(tl)}</span></span></div>${tl ? mt(tu / tl) : ''}<div style="margin-top:14px">${rows.map(r => `<div style="padding:12px 0;border-top:1px solid var(--line)"><div class="row" style="margin-bottom:8px">${I(r.c.ic)}<span class="grow" style="font-weight:500">${r.c.n}</span><span class="sm num mut">${short(r.used)}${r.lim ? ` / ${short(r.lim)}` : ''}</span>${r.lim ? `<span class="tag ${cls(r.used / r.lim)}">${pct(r.used / r.lim)}</span>` : '<span class="tag">Chưa đặt hạn mức</span>'}</div>${r.lim ? mt(r.used / r.lim) : ''}</div>`).join('') || '<p class="mut">Chưa có ngân sách.</p>'}</div></section>`;
};

/* ---------- Phân tích ---------- */
const period = k => { const t = now(), Y = t.getFullYear(), M = t.getMonth(), e = F.iso(F.addDays(t, 1)), back = (a, n) => [F.iso(a), e, F.iso(new Date(a.getFullYear(), a.getMonth() - n, 1)), F.iso(new Date(t.getFullYear(), t.getMonth() - n, Math.min(t.getDate(), new Date(Y, M - n + 1, 0).getDate()) + 1))]; return k === 'm' ? back(new Date(Y, M, 1), 1) : k === 'q' ? back(new Date(Y, M - M % 3, 1), 3) : back(new Date(Y, 0, 1), 12); };
const GR = [['song', 'Sinh hoạt', 'var(--c1)'], ['nghiavu', 'Thuế & nợ', 'var(--c2)'], ['dautu', 'Đầu tư', 'var(--c3)'], ['congty', 'Ứng cho công ty', 'var(--c4)']];
V.stats = () => {
  const [a, b, pa, pb] = period(ui.per), M = F.metrics(S, now()), g = GR.map(([k, n, c]) => ({ n, c, v: F.sum(S, a, b, t => F.isOut(t) && F.group(t) === k) })), tot = g.reduce((n, x) => n + x.v, 0), inn = F.sum(S, a, b, F.isIn);
  const cats = Object.entries(CATS).filter(([, c]) => c.k !== 'in').map(([k, c]) => ({ c, v: F.sum(S, a, b, t => F.isOut(t) && t.category === k), p: F.sum(S, pa, pb, t => F.isOut(t) && t.category === k) })).filter(x => x.v).sort((x, y) => y.v - x.v), mx = cats[0]?.v || 1;
  const st = (n, v, d, bad) => `<div class="card stat"><div class="mut sm">${n}</div><div class="v">${v}</div><div class="sm mut">${d}</div>${bad ? `<span class="tag warn" style="margin-top:6px">${bad}</span>` : ''}</div>`;
  return title('Phân tích', '', seg('per', [['m', 'Tháng này'], ['q', 'Quý này'], ['y', 'Năm nay']], ui.per)) +
  `<div class="grid g4 keep" style="margin-bottom:16px">${st('Số tháng cầm cự', M.runway ? nf(M.runway, 1) : '—', 'Nếu ngừng mọi nguồn thu', M.runway && M.runway < 12 ? 'Dưới 12 tháng' : '')}${st('Sức trả 90 ngày', M.cover90 ? nf(M.cover90, 1) + ' lần' : '—', 'Tiền có / phải trả', M.cover90 && M.cover90 < 1.5 ? 'Dưới 1,5 lần' : '')}${st('Trả nợ / thu nhập', M.debt != null ? pct(M.debt) : '—', '12 tháng tới', M.debt > .35 ? 'Trên 35%' : '')}${st('Phụ thuộc cổ tức', M.concentration != null ? pct(M.concentration) : '—', 'Trong thu nhập 12 tháng tới', M.concentration > .6 ? 'Trên 60%' : '')}</div>
  <div class="grid g2"><section class="card"><h2>Tiền đi đâu</h2><div class="row wrap" style="gap:24px;margin-top:14px">${donut(g, short(tot), 'tổng chi')}<div class="grow" style="min-width:180px">${g.map(x => `<div class="row sp" style="padding:7px 0"><span class="row" style="gap:9px"><i style="width:12px;height:12px;border-radius:4px;background:${x.c}"></i>${x.n}</span><span class="num">${short(x.v)} <span class="mut sm">${pct(tot ? x.v / tot : 0)}</span></span></div>`).join('')}<div class="row sp" style="padding:9px 0 0;border-top:1px solid var(--line);font-weight:600"><span>Thu trừ chi</span><span class="num">${short(inn - tot)}</span></div></div></div></section>
  <section class="card"><h2>Theo nhóm chi</h2><p class="sm mut" style="margin-bottom:8px">So với cùng số ngày của kỳ trước</p>${cats.slice(0, 9).map(x => `<div style="padding:6px 0"><div class="row sp sm" style="margin-bottom:5px"><span>${x.c.n}</span><span class="num"><strong>${short(x.v)}</strong> <span class="mut">${x.p ? (x.v >= x.p ? '▲ ' : '▼ ') + pct(Math.abs(x.v / x.p - 1)) : 'mới'}</span></span></div><div class="meter"><i style="width:${x.v / mx * 100}%;background:var(--c1)"></i></div></div>`).join('') || '<p class="mut">Chưa có khoản chi.</p>'}</section>
  <section class="card full"><div class="row sp wrap"><h2>Thu và chi 12 tháng qua</h2><div class="lg"><span><i style="background:var(--c3)"></i>Thu</span><span><i style="background:var(--c2)"></i>Chi</span></div></div><div class="ch" id="pr"></div>${tableOf(['Tháng', 'Thu', 'Chi', 'Ròng'], months12().map(d => [d.l, short(d.in), short(d.out), short(d.in - d.out)]))}</section></div>`;
};
const months12 = () => Array.from({ length: 12 }, (_, i) => { const t = now(), a = new Date(t.getFullYear(), t.getMonth() - 11 + i, 1), b = F.iso(new Date(a.getFullYear(), a.getMonth() + 1, 1)); return { l: `${a.getMonth() + 1}/${String(a.getFullYear()).slice(2)}`, in: F.sum(S, F.iso(a), b, F.isIn), out: F.sum(S, F.iso(a), b, F.isOut) }; });
V.stats.after = () => pairs($('#pr'), months12(), short);

/* ---------- Hỏi CFO (theo luật, tính trên dữ liệu tại chỗ) ---------- */
const QA = ['Tôi có thể chi 3 tỷ lúc này không?', 'Vì sao số dư giảm?', 'Sắp phải trả những gì?', 'Nếu cổ tức không về thì sao?', 'Tháng này chi nhiều nhất vào đâu?', 'Công ty còn nợ tôi bao nhiêu?', 'Tài sản nào đang thế chấp?'];
function answer(q) {
  const t = now(), d = F.deburr(q), amt = F.parseMoney(q), m0 = F.iso(new Date(t.getFullYear(), t.getMonth(), 1)), e = F.iso(F.addDays(t, 1)), p = x => `<p>${x}</p>`, btn = (v, n) => `<p><button class="btn s ghost" data-go="${v}">${n}</button></p>`;
  if (amt) {
    const A = F.affordability(S, amt, t), fl = A.floor;
    return p(`<strong>${{ yes: 'Được.', wait: 'Nên cân nhắc.', no: 'Chưa nên.' }[A.verdict]}</strong> Chi ${short(amt)} ngay thì còn ${short(A.now)}.`) + p(`Trong 12 tháng tới, điểm thấp nhất là ${short(A.base.end)} (tháng ${F.label(A.base.key)}). Nếu cổ tức chậm và giảm 30%, còn ${short(A.cautious.end)} (tháng ${F.label(A.cautious.key)}).`) +
      p(!fl ? 'Chủ tịch chưa đặt mức sàn tiền mặt trong Cài đặt, nên tôi chỉ so với 0.' : A.verdict === 'yes' ? `Cả hai đều trên mức sàn ${short(fl)}.` : A.verdict === 'wait' ? `Mức sàn là ${short(fl)}. Nên chia nhiều đợt, hoặc chờ cổ tức về tài khoản rồi mới chi.` : `Khoản này đẩy tiền mặt xuống dưới mức sàn ${short(fl)} ngay cả khi mọi khoản thu đúng lịch.`) + btn('forecast', 'Xem dự báo');
  }
  if (isBoss() && /tai san|the chap|bat dong san|\bvang\b|nha dat/.test(d)) {
    const w = F.wealth(S), pl = F.held(S).filter(a => a.pledged);
    return p(`Tài sản ròng là <strong>${short(w.net)}</strong>: tiền ${short(w.cash)}, tài sản ${short(w.assets)}, trừ nợ ${short(w.debt)}.`) + Object.entries(ATYPES).filter(([k]) => w.by[k]).map(([k, x]) => p(`${x.n}: ${short(w.by[k])}`)).join('') + p(pl.length ? `Đang thế chấp: ${pl.map(a => `${esc(a.code)} (vay ${short(a.loan)}, bằng ${pct(F.ltv(a, S.rates))} giá trị)`).join(', ')}.` : 'Không có tài sản nào đang thế chấp.') + btn('assets', 'Mở danh mục tài sản');
  }
  if (/vi sao|tai sao|giam/.test(d) && !/co tuc|thue/.test(d)) {
    const a = F.iso(F.addDays(t, -29)), i = F.sum(S, a, e, F.isIn), o = F.sum(S, a, e, F.isOut), top = S.tx.filter(x => F.isOk(x) && F.isOut(x) && x.ts >= a && x.ts < e).sort((x, y) => y.vnd - x.vnd).slice(0, 3);
    return p(`30 ngày qua thu ${short(i)}, chi ${short(o)}, nên số dư ${i >= o ? 'tăng' : 'giảm'} ${short(Math.abs(i - o))}.`) + (top.length ? p('Ba khoản chi lớn nhất:') + `<div class="stack">${top.map(txRow).join('')}</div>` : '');
  }
  if (/the tin dung|no the|\bthe\b|sao ke/.test(d) && S.accounts.some(F.isCard)) return F.cards(S, t).map(c => p(`${esc(c.a.name)}: ${c.remain > 0 ? `cần trả <strong>${short(c.remain)}</strong>, hạn ${dmy(c.lastDue)}` : 'sao kê gần nhất không còn nợ'}. Kỳ này đã chi ${short(c.spent)}, chốt ngày ${dmy(c.close)}. Hạn mức còn ${short(c.left)}.`)).join('') + btn('bills', 'Mở lịch tiền');
  if (/den han|phai tra|hoa don|lich/.test(d)) {
    const l = F.iso(F.addDays(t, 30)), b = S.bills.filter(x => x.kind === 'out' && x.due <= l);
    return p(b.length ? `${b.length} khoản trong 30 ngày tới, tổng ${short(b.reduce((n, x) => n + x.amount, 0))}:` : 'Không có khoản nào trong 30 ngày tới.') + b.slice(0, 6).map(x => p(`${dmy(x.due)}: ${esc(x.name)}, <strong>${short(x.amount)}</strong>`)).join('') + btn('bills', 'Mở lịch tiền');
  }
  if (/co tuc|xau nhat|kich ban|khung hoang/.test(d)) { const f = F.forecast(S, { divCut: 1 }, t).low, c = F.forecast(S, PRESETS.cang_thang, t).low, fl = S.settings.min_cash || 0; return p(`Nếu 12 tháng tới không có cổ tức, tiền mặt thấp nhất còn ${short(f.end)} vào tháng ${F.label(f.key)}.`) + p(`Trong kịch bản căng thẳng (thêm tiền thuê giảm, lãi vay tăng, phát sinh 5 tỷ), còn ${short(c.end)}${fl ? `, ${c.end < fl ? 'dưới' : 'trên'} mức sàn ${short(fl)}` : ''}.`) + btn('forecast', 'Xem và chỉnh kịch bản'); }
  if (/nhieu nhat|vao dau|chi gi|nhom/.test(d)) { const c = Object.entries(CATS).map(([k, x]) => [x.n, F.sum(S, m0, e, y => F.isOut(y) && y.category === k)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 5); return p(c.length ? 'Chi nhiều nhất từ đầu tháng:' : 'Tháng này chưa có khoản chi.') + c.map(([n, v]) => p(`${n}: <strong>${short(v)}</strong>`)).join('') + btn('stats', 'Xem phân tích'); }
  if (/cong ty|hoan ung|tam ung/.test(d)) { const n = F.metrics(S, t).advances; return p(n ? `Công ty còn phải hoàn <strong>${short(n)}</strong>. Nên lập giấy đề nghị hoàn ứng và đối chiếu với kế toán trước ngày chốt sổ tháng.` : 'Không còn khoản ứng hộ nào chưa hoàn.'); }
  if (/thue/.test(d)) { const y = t.getFullYear(), paid = F.sum(S, `${y}-01-01`, e, x => x.category === 'thue'), nx = S.bills.filter(x => x.category === 'thue'); return p(`Từ đầu năm đã nộp ${short(paid)} thuế cá nhân.`) + nx.map(x => p(`Kỳ tới: ${esc(x.name)}, ${dmy(x.due)}, ${short(x.amount)}`)).join(''); }
  if (/so du|bao nhieu tien|con bao nhieu/.test(d)) { const L = F.liquid(S); return p(`Tiền khả dụng là <strong>${short(L.total)}</strong>.`) + Object.entries(BUCKETS).map(([k, b]) => p(`${b.n}: ${short(L.by[k])}`)).join(''); }
  return p('Tôi chưa hiểu câu này. Tôi trả lời được về: khả năng chi một khoản (kèm số tiền), lý do số dư thay đổi, khoản sắp đến hạn, kịch bản xấu, nhóm chi lớn, thuế, tài sản và tiền công ty còn nợ.');
}
V.ask = () => title('Hỏi CFO', 'Trả lời bằng công thức trên dữ liệu tại máy, không gửi đi đâu') + `<div class="chat" aria-live="polite">${ui.msgs.map(m => `<div class="msg${m.me ? ' me' : ''}">${m.me ? esc(m.me) : answer(m.q)}</div>`).join('') || '<div class="msg"><p>Chủ tịch muốn biết điều gì? Ví dụ hỏi xem có nên chi một khoản lớn lúc này.</p></div>'}</div><div class="chips">${QA.map(q => `<button data-act="q" data-v="${esc(q)}">${q}</button>`).join('')}</div><form class="askbar" data-form="ask"><input id="askq" name="q" placeholder="Hỏi về dòng tiền" aria-label="Câu hỏi" autocomplete="off" maxlength="200"><button class="btn s" aria-label="Gửi">${I('send')}</button></form>`;

/* ---------- Tài sản ---------- */
const { ATYPES, ASTATUS, APRESETS } = F;
const asset = id => S.assets.find(a => a.id === +id);
const assetOpts = v => opts([['', 'Không gắn'], ...S.assets.filter(a => a.status !== 'da_ban' || a.id === +v).map(a => [a.id, `${a.code} · ${a.name}`])], v || '');
const assetF = v => S.assets.length ? `<label class="f">Gắn với tài sản<select name="asset_id">${assetOpts(v)}</select></label>` : '';
const ltvTag = a => { if (!a.pledged) return '<span class="tag">Không thế chấp</span>'; const l = F.ltv(a, S.rates), m = (a.ltv_max || 70) / 100; return `<span class="tag ${l > m ? 'bad' : 'warn'}">Thế chấp${a.loan ? ` · vay ${l === Infinity ? '—' : pct(l)} giá trị` : ''}</span>`; };
const parts = w => [{ n: 'Tiền', c: 'var(--c1)', v: w.cash }, ...Object.entries(ATYPES).map(([k, t]) => ({ n: t.n, c: t.c, v: w.by[k] }))].filter(p => p.v > 0);
const bar = P => { const t = P.reduce((n, p) => n + p.v, 0) || 1; return `<div class="sbar" role="img" aria-label="${esc(P.map(p => `${p.n} ${pct(p.v / t)}`).join(', '))}">${P.map(p => `<i style="flex:${p.v / t} 1 0;background:${p.c}" title="${esc(p.n)} ${pct(p.v / t)}"></i>`).join('')}</div>`; };
const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + short(Math.abs(n));
const scA = () => ui.asc === 'custom' ? { n: 'Tự chỉnh', ...ui.acus } : APRESETS[ui.asc];
V.assets = () => {
  if (!isBoss()) return title('Tài sản') + empty('Chỉ Chủ tịch xem được danh mục tài sản.');
  const w = F.wealth(S), t = now(), all = S.assets, q = F.deburr(ui.aq);
  const head = title('Tài sản', `${F.held(S).length} tài sản đang giữ`, `<div class="row wrap">${seg('atab', [['list', 'Danh mục'], ['sc', 'Kịch bản']], ui.atab)}<button class="btn" data-act="asset">Thêm tài sản</button></div>`);
  if (!all.length) return head + empty('Thêm nhà đất, vàng, cổ phần, xe... để theo dõi giá trị, nơi cất giữ, thế chấp và dòng tiền của từng tài sản.', '<button class="btn" data-act="asset">Thêm tài sản đầu tiên</button>');
  if (ui.atab === 'sc') return head + scenarioHTML();
  const L = all.filter(a => (!ui.at || a.type === ui.at) && (ui.as === 'pl' ? a.pledged && a.status !== 'da_ban' : ui.as === 'sold' ? a.status === 'da_ban' : a.status !== 'da_ban') && (!q || F.deburr(`${a.code} ${a.name} ${a.location} ${a.holder} ${a.lender}`).includes(q)));
  const flow = F.held(S).reduce((n, a) => n + F.assetFlow(S, a.id, t).next.net, 0), P = parts(w);
  return head + `<section class="card" style="margin-bottom:16px"><div class="grid g4 keep stat" style="margin-bottom:16px">${[['Tài sản ròng', w.net, 'Tiền + tài sản − nợ'], ['Giá trị tài sản', w.assets, 'Phần Chủ tịch sở hữu'], ['Dư nợ vay', w.debt, 'Gồm nợ thẻ, nợ khác'], ['Dòng tiền từ tài sản', flow, '12 tháng tới, sau trả nợ']].map(([n, v, d]) => `<div><div class="mut sm">${n}</div><div class="v">${short(v)}</div><div class="sm mut">${d}</div></div>`).join('')}</div>${bar(P)}<div class="lg" style="margin-top:12px">${P.map(p => `<span><i style="background:${p.c}"></i>${p.n} ${short(p.v)}</span>`).join('')}</div></section>
  <div class="card grid g3" style="margin-bottom:16px;gap:10px"><input class="inp" id="aq" type="search" placeholder="Tìm mã, tên, nơi giữ" aria-label="Tìm tài sản" value="${esc(ui.aq)}"><select class="inp" data-f="at" aria-label="Loại tài sản">${opts([['', 'Mọi loại'], ...Object.entries(ATYPES).map(([k, x]) => [k, x.n])], ui.at)}</select><select class="inp" data-f="as" aria-label="Tình trạng">${opts([['', 'Đang giữ'], ['pl', 'Đang thế chấp'], ['sold', 'Đã bán']], ui.as)}</select></div>
  ${L.length ? `<div class="grid g2">${L.map(a => { const f = F.assetFlow(S, a.id, t).next; return `<button class="card asset" data-act="assetv" data-id="${a.id}"><span class="row" style="align-items:flex-start"><span class="av">${I(ATYPES[a.type].ic)}</span><span class="grow"><span class="sm mut num">${esc(a.code)}</span><span class="ell" style="display:block;font-weight:600;font-size:16px">${esc(a.name)}</span><span class="sm mut ell" style="display:block">${esc(a.location || 'Chưa ghi nơi giữ')}</span></span><span style="text-align:right"><span class="num" style="font-weight:600;font-size:19px;display:block">${short(F.assetOwn(a, S.rates))}</span>${(a.share ?? 100) < 100 ? `<span class="sm mut">sở hữu ${nf(a.share)}%</span>` : ''}</span></span><span class="row sp wrap" style="gap:8px;margin-top:12px">${a.status === 'dang_giu' ? ltvTag(a) : `<span class="tag">${ASTATUS[a.status]}</span>`}<span class="sm num">${f.in || f.run || f.debt ? `${[f.in && `<span class="in">${signed(f.in)}</span>`, f.run + f.debt && `<span class="out">${signed(-f.run - f.debt)}</span>`].filter(Boolean).join(' · ')} <span class="mut">/ 12 tháng tới</span>` : '<span class="mut">Không phát sinh dòng tiền</span>'}</span></span></button>`; }).join('')}</div>` : empty('Không có tài sản phù hợp.')}
  <button class="btn ghost" style="margin-top:16px" data-act="aexport">Xuất danh mục ra Excel</button>`;
};
const ASL = [['bds', 'Giá bất động sản', -.6, .3, .05], ['vang', 'Giá vàng', -.5, .5, .05], ['ck', 'Giá cổ phần, chứng khoán', -.8, .5, .05], ['vacant', 'Mất tiền thuê', 0, 12, 1], ['rateUp', 'Lãi vay tăng', 0, .06, .005], ['divCut', 'Cổ tức giảm', 0, 1, .05]];
const aFmt = (k, v) => k === 'vacant' ? `${v} tháng` : k === 'rateUp' ? `${nf(v * 100, 1)} điểm` : (v > 0 && k !== 'divCut' ? '+' : '') + pct(v);
function scenarioHTML() {
  const c = ui.acus, rg = (k, n, a, b, s, f) => `<label class="sm"><span class="row sp"><span>${n}</span><strong class="num" data-av="${k}">${f}</strong></span><input type="range" data-al="${k}" min="${a}" max="${b}" step="${s}" value="${c[k]}"></label>`;
  return `<div class="grid g4 keep" style="margin-bottom:16px;gap:10px">${['bds', 'kep', 'ban', 'custom'].map(k => `<button class="pick" data-act="asc" data-v="${k}" aria-pressed="${ui.asc === k}"><span style="font-weight:600">${k === 'custom' ? 'Tự chỉnh' : APRESETS[k].n}</span><span class="v" data-an="${k}"></span><span class="sm mut">Tài sản ròng</span></button>`).join('')}</div>
  ${ui.asc === 'custom' ? `<section class="card" style="margin-bottom:16px"><div class="grid g2" style="gap:8px 26px">${ASL.map(([k, n, a, b, s]) => rg(k, n, a, b, s, aFmt(k, c[k]))).join('')}</div><div class="grid g3" style="margin-top:14px;gap:8px 26px;border-top:1px solid var(--line);padding-top:14px"><label class="f">Bán thử tài sản<select data-asell>${opts([['', 'Không bán'], ...F.held(S).map(a => [a.id, `${a.code} · ${a.name}`])], c.sellId)}</select></label>${rg('sellCut', 'Bán thấp hơn định giá', 0, .5, .05, pct(c.sellCut))}${rg('sellMonth', 'Bán sau', 0, 11, 1, `${c.sellMonth} tháng`)}</div></section>` : ''}<div id="as"></div>`;
}
V.assets.after = () => {
  if (!$('#as')) return;
  const t = now(), floor = S.settings.min_cash || 0, sc = scA(), p = F.assetPlan(S, sc, t), b = F.forecast(S, {}, t), low = p.fc.low, gap = floor - low.end, row = (n, v, c = '') => `<div class="row sp" style="padding:8px 0;border-bottom:1px solid var(--line)"><span class="mut">${n}</span><span class="num ${c}" style="font-weight:500">${v}</span></div>`, R = [];
  for (const k of ['bds', 'kep', 'ban', 'custom']) $(`[data-an=${k}]`).textContent = short(F.assetPlan(S, k === 'custom' ? ui.acus : APRESETS[k], t).after);
  const tu = p.rows.filter(r => r.topup > 0);
  if (tu.length) R.push(`<strong>Chuẩn bị ${short(p.topup)} để bổ sung bảo đảm</strong> cho ${tu.map(r => esc(r.a.code)).join(', ')}. Nên hỏi trước ngân hàng về cách định giá lại và thời hạn bổ sung.`);
  const free = p.rows.filter(r => !r.a.pledged && r.a.type !== 'khac' && r.after > 0 && r.a !== p.sale?.a);
  if (tu.length && free.length) R.push(`Tài sản chưa thế chấp có thể dùng thay tiền mặt: ${free.slice(0, 4).map(r => esc(r.a.code)).join(', ')}. Cân nhắc kỹ, không đưa nhà đang ở vào bảo đảm.`);
  if (p.sale) R.push(p.sale.net >= 0 ? `Bán ${esc(p.sale.a.code)} giải phóng <strong>${short(p.sale.net)}</strong> tiền ròng${p.sale.loan ? ` và xoá ${short(p.sale.loan)} dư nợ` : ''}.` : `Bán ${esc(p.sale.a.code)} <strong>không đủ trả nợ, thiếu ${short(-p.sale.net)}</strong>. Không nên bán với giá này.`);
  if (sc.vacant) { const lost = S.bills.filter(x => x.category === 'chothue').reduce((n, x) => n + F.occurrences(x, F.iso(new Date(t.getFullYear(), t.getMonth() + sc.vacant, 0))).length * x.amount, 0); if (lost) R.push(`Mất khoảng ${short(lost)} tiền thuê. Nên chốt gia hạn với khách trước khi hợp đồng hết hạn 90 ngày.`); }
  if (floor) R.push(gap > 0 ? `Tiền mặt xuống còn ${short(low.end)} vào tháng ${F.label(low.key)}, <strong>thiếu ${short(gap)} so với mức sàn</strong>. Cần bán bớt tài sản dễ bán hoặc chốt hạn mức tín dụng trước tháng đó.` : `Tiền mặt thấp nhất ${short(low.end)}, vào tháng ${F.label(low.key)}, vẫn trên mức sàn ${short(floor)}.`);
  const g = p.sale, rows = p.rows.map(r => [`<strong style="font-weight:600">${esc(r.a.code)}</strong> ${esc(r.a.name)}`, short(r.before), short(r.after), r.loan ? pct(r.ltv) : '', r.topup ? short(r.topup) : '']);
  $('#as').innerHTML = `<div class="grid g2"><section class="card"><h2>${esc(sc.n)}</h2>${sc.d ? `<p class="sm mut" style="margin:4px 0 8px">${sc.d}</p>` : ''}${row('Tài sản ròng hiện tại', short(p.before))}${row('Tài sản ròng sau kịch bản', short(p.after))}${row('Thay đổi', `${signed(p.after - p.before)}${p.before ? ` (${pct((p.after - p.before) / Math.abs(p.before))})` : ''}`, p.after < p.before ? 'out' : 'in')}${row('Phải bổ sung bảo đảm', short(p.topup), p.topup ? 'out' : '')}<p class="sm mut" style="margin-top:8px">Tài sản ròng chỉ tính thay đổi giá và chi phí bán. Phần tiền thuê, cổ tức mất đi nằm ở biểu đồ tiền mặt.</p></section>
  <section class="card"><h2 style="margin-bottom:8px">${g ? `Bán ${esc(g.a.code)}` : 'Khuyến nghị của CFO'}</h2>${g ? row('Giá bán dự kiến', short(g.price)) + row('Thuế thu nhập cá nhân', '−' + short(g.tax)) + row('Môi giới, công chứng (1%)', '−' + short(g.fee)) + (g.loan ? row('Trả dư nợ', '−' + short(g.loan)) : '') + row('Tiền ròng nhận về', short(g.net), g.net < 0 ? 'out' : 'in') + (g.a.type === 'vang' ? '<p class="sm mut" style="margin-top:8px">Thuế vàng miếng chờ Chính phủ quy định, nên tạm tính 0.</p>' : '') : R.map(x => `<p style="margin-bottom:9px">${x}</p>`).join('') || '<p class="mut">Kịch bản này chưa cần hành động.</p>'}</section>
  ${g ? `<section class="card full"><h2 style="margin-bottom:8px">Khuyến nghị của CFO</h2>${R.map(x => `<p style="margin-bottom:9px">${x}</p>`).join('')}</section>` : ''}
  <section class="card full"><div class="row sp wrap"><h2>Tiền mặt cuối mỗi tháng</h2><div class="lg"><span><i style="background:var(--c1)"></i>Không đổi</span><span><i style="background:var(--c2)"></i>${esc(sc.n)}</span></div></div><div class="ch" id="al"></div>${tableOf(['Tháng', 'Không đổi', esc(sc.n)], b.months.map((m, i) => [F.label(m.key), short(m.end), short(p.fc.months[i].end)]))}</section>
  <section class="card full"><h2 style="margin-bottom:8px">Tác động lên từng tài sản</h2><div class="tw"><table><thead><tr><th>Tài sản</th><th>Hiện tại</th><th>Sau kịch bản</th><th>Vay / giá trị</th><th>Bổ sung</th></tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="sm mut" style="margin-top:8px">Giá trị tính cho 100% tài sản. Xe và đồ sưu tầm giữ nguyên giá.</p></section></div>`;
  lines($('#al'), [{ n: 'Không đổi', c: 'var(--c1)', v: b.months.map(m => m.end) }, { n: sc.n, c: 'var(--c2)', v: p.fc.months.map(m => m.end) }], b.months.map(m => `${+m.key.slice(5)}/${m.key.slice(2, 4)}`), floor, short);
};
const filesOf = id => (S.files || []).filter(f => f.asset_id === id);
async function upload(inp) {
  const id = +inp.dataset.up, L = [...inp.files]; let n = 0; inp.disabled = true;
  try {
    for (const f of L) {
      if (f.size > 10 * 1048576) throw new Error(`${f.name} lớn hơn 10 MB.`);
      toast(`Đang tải ${f.name}`); const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => no(new Error('Không đọc được tệp.')); r.readAsDataURL(f); });
      await api('POST', 'files', { asset_id: id, name: f.name, data }); n++;
    }
    toast(`Đã lưu ${n} tệp.`);
  } catch (e) { toast(e.message); }
  if (S && n) { await reload(); if ($('#sheet').open) assetView(asset(id)); } else inp.disabled = false;
}
async function openFile(id) {
  const meta = S.files.find(f => f.id === +id); toast('Đang mở tệp');
  try {
    const f = await api('GET', `files/${id}`), u = URL.createObjectURL(new Blob([Uint8Array.from(atob(f.data), c => c.charCodeAt(0))], { type: f.mime })), img = /jpeg|png|webp/.test(f.mime);
    sheet(f.name, `${img ? `<img src="${u}" alt="${esc(f.name)}" style="width:100%;border-radius:16px">` : `<p class="mut">${f.mime === 'application/pdf' ? 'Tệp PDF đã sẵn sàng.' : 'Trình duyệt có thể không hiển thị được ảnh HEIC. Hãy tải về để xem.'}</p>`}<div class="form" style="margin-top:16px">${img ? '' : `<a class="btn wide" href="${u}" target="_blank" rel="noopener">Mở</a>`}<a class="btn ghost wide" href="${u}" download="${esc(f.name)}">Tải về</a><button class="btn ghost wide" data-act="assetv" data-id="${meta.asset_id}">Quay lại tài sản</button></div>`);
  } catch (e) { toast(e.message); }
}
function assetView(a) {
  const t = now(), f = F.assetFlow(S, a.id, t), v = F.assetValue(a, S.rates), own = F.assetOwn(a, S.rates), line = (l, x) => x ? `<div class="row sp" style="padding:8px 0;border-bottom:1px solid var(--line);align-items:flex-start"><span class="mut" style="flex:none">${l}</span><span style="text-align:right;overflow-wrap:anywhere">${x}</span></div>` : '', h = (n, x) => x ? `<h3 style="margin:18px 0 4px">${n}</h3>${x}` : '';
  const fr = (l, k, s) => f.past[k] || f.next[k] ? [l, s * f.past[k], s * f.next[k]] : null, fl = [fr('Thu vào', 'in', 1), fr('Chi vận hành', 'run', -1), fr('Trả nợ vay', 'debt', -1), fr('Ròng', 'net', 1), fr('Góp vốn thêm', 'invest', -1)].filter(Boolean);
  const bills = S.bills.filter(b => b.asset_id === a.id), hist = S.asset_values.filter(x => x.asset_id === a.id).slice(-5).reverse(), gain = a.cost ? own - a.cost : 0;
  sheet(`${a.code} · ${a.name}`, `<div style="text-align:center"><div style="font-size:32px;font-weight:600;letter-spacing:-.02em">${short(own)}</div><p class="mut sm">${(a.share ?? 100) < 100 ? `${nf(a.share)}% của ${short(v)} · ` : ''}${a.auto_price ? `${nf(a.qty)} lượng, theo giá thế giới` : `Định giá ngày ${dmy(a.valued_at)}`}</p><p style="margin-top:8px">${ltvTag(a)}</p></div>
  ${h('Thông tin', line('Loại', ATYPES[a.type].n) + line('Tình trạng', ASTATUS[a.status]) + line('Tài sản ở đâu', esc(a.location)) + line('Đứng tên', esc(a.holder)) + line('Giấy tờ', esc(a.doc)) + line('Nơi giữ bản gốc', esc(a.doc_place)) + line('Ngày mua', a.acquired && dmy(a.acquired)) + line('Giá mua', a.cost && short(a.cost)) + line('Lãi/lỗ so với giá mua', gain && `<span class="${gain > 0 ? 'in' : 'out'}">${signed(gain)} (${pct(gain / a.cost)})</span>`) + line('Bảo hiểm đến', a.ins_until && dmy(a.ins_until)) + line('Hợp đồng thuê đến', a.lease_until && dmy(a.lease_until)) + line('Ghi chú', esc(a.note)))}
  ${a.pledged ? h('Thế chấp', line('Nơi nhận thế chấp', esc(a.lender)) + line('Dư nợ', short(a.loan)) + line('Vay / giá trị', `${v ? pct(a.loan / v) : '—'}, tối đa ${nf(a.ltv_max)}%`) + line('Lãi suất', a.loan_rate && `${nf(a.loan_rate)}% một năm`) + line('Đáo hạn', a.loan_due && dmy(a.loan_due))) : ''}
  ${h('Dòng tiền của tài sản', fl.length ? `<table><thead><tr><th></th><th>12 tháng qua</th><th>12 tháng tới</th></tr></thead><tbody>${fl.map(([n, p, x]) => `<tr><td${n === 'Ròng' ? ' style="font-weight:600"' : ''}>${n}</td><td>${signed(p)}</td><td>${signed(x)}</td></tr>`).join('')}</tbody></table>${own && f.next.in ? `<p class="sm mut" style="margin-top:6px">Thu trừ chi vận hành bằng ${nf((f.next.in - f.next.run) / own * 100, 1)}% giá trị mỗi năm.</p>` : ''}` : '<p class="mut">Chưa phát sinh dòng tiền vào hoặc ra.</p>')}
  ${h('Khoản định kỳ', bills.map(b => `<button class="row sp wide" style="padding:8px 0;border-bottom:1px solid var(--line);text-align:left" data-act="bill" data-id="${b.id}"><span>${esc(b.name)}<span class="sm mut" style="display:block">${RECUR[b.recur]}, kỳ tới ${dmy(b.due)}</span></span><span class="num ${b.kind}">${b.kind === 'in' ? '+' : '−'}${short(b.amount)}</span></button>`).join(''))}
  ${S.settings.files ? h('Hồ sơ, hình ảnh', filesOf(a.id).map(f => `<div class="row sp" style="padding:8px 0;border-bottom:1px solid var(--line)"><button class="grow" style="text-align:left" data-act="file" data-id="${f.id}"><span class="ell" style="display:block">${esc(f.name)}</span><span class="sm mut">${f.mime === 'application/pdf' ? 'PDF' : 'Ảnh'} · ${f.size < 104858 ? `${Math.ceil(f.size / 1024)} KB` : `${nf(f.size / 1048576, 1)} MB`} · ${dmy(f.created_at)}</span></button><button class="link" data-act="delfile" data-id="${f.id}" aria-label="Xoá ${esc(f.name)}">Xoá</button></div>`).join('') + `<label class="btn ghost wide" style="display:flex;align-items:center;justify-content:center;margin-top:12px;cursor:pointer">Thêm PDF hoặc ảnh<input type="file" data-up="${a.id}" accept="application/pdf,image/jpeg,image/png,image/webp,image/heic,.pdf,.heic" multiple hidden></label><p class="sm mut" style="margin-top:6px">Mỗi tệp tối đa 10 MB, lưu trong Google Drive. Trợ lý không xem được.</p>`) : ''}
  ${h('Lịch sử định giá', hist.length > 1 ? hist.map(x => line(dmy(x.day), short(x.value))).join('') : '')}
  <div class="grid g2 keep" style="margin-top:20px;gap:8px"><button class="btn ghost" data-act="abill" data-id="${a.id}">Thêm khoản định kỳ</button><button class="btn ghost" data-act="atx" data-id="${a.id}">Ghi thu chi</button><button class="btn" data-act="asset" data-id="${a.id}">Sửa</button><button class="btn danger" data-act="delasset" data-id="${a.id}">Xoá</button></div>`);
}
const nextCode = type => { const p = ATYPES[type].p, n = Math.max(0, ...S.assets.map(a => +(new RegExp(`^${p}-(\\d+)$`).exec(a.code)?.[1] || 0))); return `${p}-${String(n + 1).padStart(3, '0')}`; };
function assetForm(a) {
  const x = a || { type: 'bds', code: nextCode('bds'), status: 'dang_giu', share: 100, holder: S.user.name, valued_at: F.iso(now()), auto_price: 1, ltv_max: 70 }, two = (...f) => `<div class="grid g2 keep" style="gap:10px">${f.join('')}</div>`;
  const tx = (n, k, p = '', m = 200) => `<label class="f">${n}<input name="${k}" maxlength="${m}" value="${esc(x[k])}" placeholder="${p}" autocomplete="off"></label>`, dt = (n, k) => `<label class="f">${n}<input type="date" name="${k}" value="${x[k] || ''}"></label>`, nu = (n, k) => `<label class="f">${n}<input name="${k}" inputmode="decimal" value="${x[k] ? nf(x[k], 3) : ''}" autocomplete="off"></label>`, h = t => `<h3 style="margin-top:8px">${t}</h3>`;
  sheet(a ? `Sửa ${a.code}` : 'Thêm tài sản', `<form class="form" data-form="asset" data-id="${a?.id || ''}" data-auto="${a ? '' : '1'}"><label class="f">Loại tài sản<select name="type">${opts(Object.entries(ATYPES).map(([k, t]) => [k, t.n]), x.type)}</select></label>${two(tx('Mã tài sản', 'code', 'BDS-001', 20), `<label class="f">Tình trạng<select name="status">${opts(Object.entries(ASTATUS), x.status)}</select></label>`)}${tx('Tên tài sản', 'name', 'Ví dụ: Nhà phố Thảo Điền')}${tx('Tài sản ở đâu', 'location', 'Địa chỉ, hoặc nơi cất giữ')}${two(tx('Đứng tên', 'holder'), nu('Tỷ lệ sở hữu (%)', 'share'))}${two(tx('Giấy tờ', 'doc', 'Loại, số giấy tờ'), tx('Nơi giữ bản gốc', 'doc_place'))}
  ${h('Giá trị')}<div data-if="vang" class="form">${two(nu('Số lượng (lượng)', 'qty'), `<label class="f">Cách định giá<select name="auto_price">${opts([[1, 'Theo giá thế giới'], [0, 'Tự nhập']], x.auto_price ? 1 : 0)}</select></label>`)}<p class="sm mut">Giá thế giới ${F.goldLuong(S.rates) ? `khoảng ${rawShort(F.goldLuong(S.rates))} một lượng` : 'chưa lấy được'}. Giá vàng trong nước thường khác, nên chọn Tự nhập nếu cần sát giá bán.</p></div><div data-if="manual">${two(moneyF('Giá trị hiện tại, 100% (đồng)', 'value', x.value), dt('Ngày định giá', 'valued_at'))}</div>${two(moneyF('Giá mua, phần của mình (đồng)', 'cost', x.cost), dt('Ngày mua', 'acquired'))}
  ${h('Thế chấp')}<label class="f">Tài sản có đang thế chấp không?<select name="pledged">${opts([[0, 'Không'], [1, 'Có']], x.pledged ? 1 : 0)}</select></label><div data-if="pledged" class="form">${two(tx('Nơi nhận thế chấp', 'lender'), moneyF('Dư nợ còn lại (đồng)', 'loan', x.loan))}${two(nu('Lãi suất (% năm)', 'loan_rate'), nu('Vay tối đa (% giá trị)', 'ltv_max'))}${dt('Ngày đáo hạn', 'loan_due')}${S.settings.loan_principal ? `<p class="sm mut">Trong Cài đặt đang có ${short(S.settings.loan_principal)} dư nợ vay khác. Nếu đã gồm khoản này, hãy giảm bớt để không tính hai lần.</p>` : ''}</div>
  ${h('Theo dõi')}${two(dt('Bảo hiểm đến ngày', 'ins_until'), dt('Hợp đồng thuê đến ngày', 'lease_until'))}${tx('Ghi chú', 'note', '', 1000)}<p class="sm mut">Tiền thuê, trả nợ, phí bảo trì: lưu tài sản trước, rồi chọn Thêm khoản định kỳ.</p>${foot()}</form>`);
  syncAsset($('#sheet form'));
}
function syncAsset(f) { const g = f.type.value === 'vang', on = { vang: g, manual: !g || f.auto_price.value === '0', pledged: f.pledged.value === '1' }; for (const e of $$('[data-if]', f)) e.style.display = on[e.dataset.if] ? '' : 'none'; }

/* ---------- Cài đặt ---------- */
V.settings = () => {
  const b = F.balances(S), s = S.settings, row = (n, d, a, v, x = '') => `<button class="tx" data-act="${a}" ${x}><span class="grow"><span style="font-weight:500;display:block">${n}</span><span class="sm mut">${d}</span></span><span class="num">${v}</span></button>`;
  return title('Cài đặt') + `<div class="grid g2 settings" style="align-items:start"><section class="card"><div class="head" style="margin:0"><h2>Tài khoản</h2>${isBoss() ? '<button class="link" data-act="acct">Thêm</button>' : ''}</div>${S.accounts.map(a => row(esc(a.name), `${esc(a.bank)} ${a.number ? '••' + esc(a.number.slice(-4)) : ''} · ${F.isCard(a) ? `Thẻ tín dụng, chốt ngày ${a.close_day}, trả ngày ${a.pay_day}` : `Túi ${BUCKETS[a.bucket].n}`}`, isBoss() ? 'acct' : '', full(b[a.id], a.currency), `data-id="${a.id}"`)).join('') || '<p class="mut">Chưa có tài khoản.</p>'}</section>
  ${isBoss() ? `<section class="card"><h2>Nguyên tắc chi tiêu</h2>${row('Mức sàn tiền mặt', 'Cảnh báo khi dự báo xuống dưới mức này', 'set', short(s.min_cash), 'data-k="min_cash"')}${row('Hạn mức của trợ lý', 'Cộng dồn mỗi ngày, vượt thì chờ Chủ tịch duyệt', 'set', short(s.assistant_limit), 'data-k="assistant_limit"')}${row('Dư nợ vay thả nổi khác', 'Không gồm khoản vay đã ghi trong Tài sản', 'set', short(s.loan_principal), 'data-k="loan_principal"')}</section>
  <section class="card"><h2>Nguồn dữ liệu</h2>${!s.hook ? '' : row('Kết nối ngân hàng qua SePay', s.sepay ? (s.sepay_last ? `Nhận gần nhất ${s.sepay_last.slice(11)} ${dmy(s.sepay_last)}` : 'Đã bật, chưa nhận giao dịch') : 'Tự ghi mọi biến động số dư', 'sepay', s.sepay ? '<span class="tag">Đã bật</span>' : 'Thiết lập')}${row('Nhập sao kê CSV', 'Tải từ ngân hàng điện tử, tự bỏ dòng trùng', 'csv', 'Chọn tệp')}${row('Xuất giao dịch ra Excel', 'Tệp CSV gồm toàn bộ giao dịch', 'export', 'Tải về')}</section>
  <section class="card"><h2>Người cùng dùng sổ này</h2>${row('Trợ lý', s.assistant ? 'Được ghi giao dịch, không được duyệt hay xoá' : 'Mời thư ký ghi sổ giúp, bằng tài khoản riêng của họ', 'aide', s.assistant ? esc(s.assistant) : 'Mời')}</section>` : ''}
  <section class="card"><h2>Tài khoản của tôi</h2>${S.me.identities.map(i => row(PN[i.provider], esc(i.label), S.me.identities.length > 1 ? 'unlink' : '', S.me.identities.length > 1 ? 'Gỡ' : '', `data-p="${i.provider}" data-s="${esc(i.subject)}" data-l="${esc(i.label)}"`)).join('')}${row('Thêm cách đăng nhập', 'Để vào lại được khi mất số điện thoại hoặc quên PIN', 'link', 'Thêm')}${row('Đổi tên và mã PIN', 'Các thiết bị khác sẽ phải đăng nhập lại', 'pin', '')}${row('Đăng xuất các thiết bị khác', 'Dùng khi mất điện thoại', 'others', '')}${row('Xoá tài khoản', 'Xoá vĩnh viễn tài khoản và sổ của bạn', 'delme', '')}</section>
  <section class="card"><h2>Sổ của tôi</h2>${S.me.books.map(b => row(b.role === 'chu_tich' ? 'Sổ của tôi' : `Sổ của ${esc(b.owner)}`, b.role === 'chu_tich' ? 'Chủ sổ, toàn quyền' : 'Trợ lý', b.id === S.user.book ? '' : 'openbook', b.id === S.user.book ? '<span class="tag">Đang mở</span>' : 'Mở', `data-id="${b.id}"`)).join('')}${S.me.books.some(b => b.role === 'chu_tich') ? '' : row('Tạo sổ riêng', 'Database riêng, tách khỏi sổ đang giúp', 'mkbook', 'Tạo')}${row('Nhận lời mời', 'Vào sổ của người khác với vai trò trợ lý', 'joinbook', '')}</section>
  <section class="card"><h2 style="margin-bottom:12px">Hiển thị</h2>${seg('theme', [['auto', 'Theo máy'], ['light', 'Sáng'], ['dark', 'Tối']], ls.get('theme', 'auto'))}<p class="sm mut" style="margin-top:14px">${CLOUD ? `Mở trên điện thoại hoặc máy khác: <strong style="overflow-wrap:anywhere">${esc(s.remote)}</strong>. Chọn Chia sẻ, Thêm vào Màn hình chính để dùng như app.` : s.remote ? `Mở trên điện thoại ở bất kỳ đâu, khi đã bật Tailscale: <strong>${esc(s.remote)}</strong>. Chọn Chia sẻ, Thêm vào Màn hình chính để dùng như app.` : s.lan ? `Mở trên điện thoại cùng Wi-Fi: <strong>${esc(s.lan)}</strong>, rồi chọn Chia sẻ, Thêm vào Màn hình chính.` : 'Ứng dụng đang chỉ mở được trên máy này. Để dùng trên điện thoại, chạy tệp “Khoi-dong-dung-ngoai-nha.command”.'}</p></section>
  <section class="card">${s.demo && isBoss() ? `<h2>Đang dùng dữ liệu mẫu</h2><p class="mut" style="margin:6px 0 14px">Toàn bộ số liệu hiện tại là hư cấu. Khi sẵn sàng, xoá để nhập số thật.</p><button class="btn danger" data-act="clear">Xoá dữ liệu mẫu</button> ` : ''}<button class="btn ghost" data-act="lock">Khoá ứng dụng</button> <button class="btn ghost" data-act="logout">Đăng xuất</button></section></div>`;
};

/* ---------- Ghi nhanh ---------- */
const blank = type => ({ type: type || 'out', amt: '', account_id: S.accounts[0]?.id, to_account_id: S.accounts[1]?.id, category: type === 'in' ? 'luong' : 'giadinh', party: '', note: '', ts: '' });
const E = {};
const amtNum = s => +String(s).replace(/\./g, '').replace(',', '.') || 0;
const fmtAmt = (s, cur) => { let [a, d] = String(s).replace(/[^\d,]/g, '').split(','); a = a.replace(/^0+(?=\d)/, '').slice(0, 13).replace(/\B(?=(\d{3})+$)/g, '.'); return cur !== 'VND' && d !== undefined ? `${a || 0},${d.slice(0, 2)}` : a; };
function drawEntry(ctx) {
  const root = $(`[data-ctx=${ctx}]`); if (!root) return;
  const e = E[ctx] ??= blank(), host = ctx === 'sheet' ? $('.body', root) : root;
  if (!S.accounts.length) { host.innerHTML = '<p class="mut">Cần có ít nhất một tài khoản trước khi ghi giao dịch.</p><br><button class="btn wide" data-act="acct">Thêm tài khoản</button>'; return; }
  if (!acc(e.account_id)) e.account_id = S.accounts[0].id; if (!acc(e.to_account_id)) e.to_account_id = S.accounts[1]?.id;
  const cur = acc(e.account_id).currency;
  host.innerHTML = `${ctx === 'panel' ? '<h2 style="text-align:center;margin-bottom:14px">Ghi nhanh</h2>' : ''}<form class="form" data-form="entry">${seg('etype', [['out', 'Chi'], ['in', 'Thu'], ['transfer', 'Chuyển']], e.type).replace('class="seg"', 'class="seg" style="display:flex"')}
  <div><input class="amt" name="amt" inputmode="${cur === 'VND' ? 'numeric' : 'decimal'}" placeholder="0" autocomplete="off" aria-label="Số tiền ${cur}" value="${esc(e.amt)}"><p class="mut sm" data-words style="text-align:center;min-height:20px"></p></div>
  <label class="f">${e.type === 'in' ? 'Vào tài khoản' : 'Từ tài khoản'}<select name="account_id">${accOpts(e.account_id)}</select></label>
  ${e.type === 'transfer' ? `<label class="f">Đến tài khoản<select name="to_account_id">${accOpts(e.to_account_id)}</select></label>` : `<label class="f">Nhóm<select name="category">${catOpts(e.type, e.category)}</select></label>`}
  <label class="f">${e.type === 'in' ? 'Nhận từ' : e.type === 'out' ? 'Chi cho' : 'Nội dung'}<input name="party" maxlength="200" placeholder="Không bắt buộc" value="${esc(e.party)}" autocomplete="off"></label>
  ${ctx === 'sheet' ? `<div class="grid g2" style="gap:10px"><label class="f">Thời gian<input type="datetime-local" name="ts" value="${esc(e.ts || F.isoT(now()))}"></label><label class="f">Ghi chú<input name="note" maxlength="500" value="${esc(e.note)}"></label></div>${e.type === 'transfer' ? '' : assetF(e.asset_id)}` : `<div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, cur === 'VND' ? '000' : ',', 0, '<'].map(k => `<button type="button" data-act="key" data-v="${k}" aria-label="${k === '<' ? 'Xoá một số' : k}">${k === '<' ? I('bksp') : k}</button>`).join('')}</div>`}
  <div class="sm" data-after></div><p class="err" role="alert"></p><button class="btn wide">${e.id ? 'Lưu thay đổi' : 'Ghi nhận'}</button>${ctx === 'panel' ? '<p class="sm mut" style="text-align:center">Chỉ ghi sổ, không chuyển tiền thật.</p>' : ''}</form>`;
  liveEntry(ctx);
}
function liveEntry(ctx) {
  const e = E[ctx], root = $(`[data-ctx=${ctx}]`), a = acc(e.account_id), n = amtNum(e.amt), vnd = F.toVnd(n, a.currency, S.rates), b = F.balances(S)[a.id] - (e.id ? 0 : n) * (e.type === 'in' ? -1 : 1);
  $('[data-words]', root).textContent = n ? (a.currency === 'VND' ? (n >= 1e6 ? `${rawShort(n)} đồng` : 'đồng') : `${a.currency}, khoảng ${rawShort(vnd)} đồng`) : '';
  const line = (l, v, c = '') => `<div class="row sp" style="padding:3px 0"><span class="mut">${l}</span><span class="num ${c}">${v}</span></div>`; const cd = F.isCard(a); let h = e.id ? '' : cd ? line('Dư nợ thẻ sau khi ghi', full(Math.max(0, -b))) + line('Hạn mức còn lại', full(a.climit + b), a.climit + b < 0 ? 'out' : '') : line('Số dư sau khi ghi', full(b, a.currency), b < 0 ? 'out' : '');
  const lim = S.budgets[e.category]; if (!e.id && e.type === 'out' && lim) { const t = now(), left = lim - F.sum(S, F.iso(new Date(t.getFullYear(), t.getMonth(), 1)), F.iso(new Date(t.getFullYear(), t.getMonth() + 1, 1)), x => F.isOut(x) && x.category === e.category) - vnd; h += line('Ngân sách tháng còn lại', short(left), left < 0 ? 'out' : ''); }
  $('[data-after]', root).innerHTML = h;
}
const openEntry = (type, t, asset_id) => {
  E.sheet = t ? { ...t, amt: fmtAmt(String(t.amount).replace('.', ','), acc(t.account_id).currency) } : { ...blank(type), asset_id };
  sheet(t ? 'Sửa giao dịch' : 'Ghi giao dịch', '', 'sheet'); drawEntry('sheet'); if (!t) $('#sheet .amt')?.focus();
};

/* ---------- Biểu mẫu ---------- */
const moneyF = (n, name, v, req = '') => `<label class="f">${n}<input name="${name}" inputmode="numeric" data-money value="${v ? fmtAmt(String(Math.round(v)), 'VND') : ''}" ${req}></label>`;
const foot = (del, id) => `<p class="err" role="alert"></p><button class="btn wide">Lưu</button>${del ? `<button type="button" class="btn danger wide" data-act="${del}" data-id="${id}">Xoá</button>` : ''}`;
function billForm(b = { kind: 'out', category: 'novay', recur: 'monthly', due: F.iso(F.addDays(now(), 7)), firm: 1 }) {
  const c = k => catOpts(k, b.category).replace(/<option value="chuaro".*?<\/option>/, '');
  sheet(b.id ? 'Sửa khoản định kỳ' : 'Thêm khoản biết trước', `<form class="form" data-form="bill" data-id="${b.id || ''}"><label class="f">Loại<select name="kind" data-kind>${opts([['out', 'Phải trả'], ['in', 'Sẽ thu']], b.kind)}</select></label><label class="f">Tên khoản<input name="name" required maxlength="200" value="${esc(b.name)}"></label>${moneyF('Số tiền (đồng)', 'amount', b.amount, 'required')}<label class="f">Nhóm<select name="category">${c(b.kind)}</select></label><div class="grid g2 keep" style="gap:10px"><label class="f">Ngày đến hạn<input type="date" name="due" required value="${b.due}"></label><label class="f">Lặp lại<select name="recur">${opts(Object.entries(RECUR), b.recur)}</select></label></div><label class="f">Tài khoản<select name="account_id">${accOpts(b.account_id)}</select></label><label class="f">Mức chắc chắn<select name="firm">${opts([[1, 'Chắc chắn'], [0, 'Chưa chắc chắn, bỏ khỏi kịch bản xấu']], b.firm)}</select></label>${assetF(b.asset_id)}${foot(b.id && isBoss() && 'delbill', b.id)}</form>`);
}
const akind = v => `<div class="f"><span>Loại tài khoản</span>${seg('akind', [['bank', 'Ngân hàng, tiền mặt'], ['the', 'Thẻ tín dụng']], v).replace('class="seg"', 'class="seg" style="display:flex"')}</div>`;
function cardForm(a = { close_day: 25, pay_day: 10, pay_from: S.accounts.find(x => !F.isCard(x) && x.currency === 'VND')?.id }) {
  const d = (n, l, v) => `<label class="f">${l}<input name="${n}" type="number" inputmode="numeric" min="1" max="31" step="1" required value="${v}" data-cday></label>`;
  sheet(a.id ? 'Sửa thẻ tín dụng' : 'Thêm thẻ tín dụng', `<form class="form" data-form="acct" data-kind2="the" data-id="${a.id || ''}">${a.id ? '' : akind('the')}<label class="f">Tên thẻ<input name="name" required maxlength="60" value="${esc(a.name)}" placeholder="Ví dụ: Visa Platinum"></label><div class="grid g2 keep" style="gap:10px"><label class="f">Ngân hàng<input name="bank" maxlength="60" value="${esc(a.bank)}"></label><label class="f">4 số cuối thẻ<input name="number" inputmode="numeric" maxlength="4" pattern="\\d{4}" value="${esc(a.number)}" autocomplete="off"></label></div>${moneyF('Hạn mức tín dụng (đồng)', 'climit', a.climit, 'required')}
  <div class="grid g2 keep" style="gap:10px">${d('from_day', 'Ngày bắt đầu sao kê', a.close_day >= 31 ? 1 : a.close_day + 1)}${d('close_day', 'Ngày kết thúc sao kê', a.close_day)}</div>${d('pay_day', 'Ngày thanh toán thẻ', a.pay_day)}<p class="sm mut" data-cprev role="status"></p>
  <label class="f">Trả từ tài khoản<select name="pay_from"><option value="">Chọn sau</option>${accOpts(a.pay_from, x => !F.isCard(x) && x.currency === 'VND')}</select></label>${moneyF(a.id ? 'Dư nợ lúc khai báo thẻ (đồng)' : 'Dư nợ hiện tại (đồng)', 'opening', Math.max(0, -(a.opening || 0)))}<p class="sm mut">Nhập theo ứng dụng ngân hàng, để trống nếu không nợ. Không nhập đủ số thẻ, mã CVV hay mã OTP.</p>${foot(a.id && 'delacct', a.id)}</form>`);
  cardPrev($('#sheet form'));
}
function cardPrev(f) {
  const c = +f.close_day.value, p = +f.pay_day.value, ok = n => Number.isInteger(n) && n >= 1 && n <= 31; let h = '';
  if (ok(c) && ok(p)) { const k = F.cardCycle({ close_day: c, pay_day: p }, now()); h = c === p ? 'Ngày thanh toán phải khác ngày kết thúc sao kê.' : `Kỳ này từ ${dmy(k.from)} đến ${dmy(k.close)}, hạn thanh toán ${dmy(k.due)}.`; }
  $('[data-cprev]', f).textContent = h;
}
function acctForm(a = { currency: 'VND', bucket: 'van_hanh', opening: 0 }) {
  if (F.isCard(a)) return cardForm(a);
  sheet(a.id ? 'Sửa tài khoản' : 'Thêm tài khoản', `<form class="form" data-form="acct" data-id="${a.id || ''}">${a.id ? '' : akind('bank')}<label class="f">Tên gọi<input name="name" required maxlength="60" value="${esc(a.name)}" placeholder="Ví dụ: Thanh toán chính"></label><div class="grid g2 keep" style="gap:10px"><label class="f">Ngân hàng<input name="bank" maxlength="60" value="${esc(a.bank)}"></label><label class="f">Loại tiền<select name="currency">${opts(['VND', 'USD', 'EUR', 'GBP', 'CHF', 'JPY', 'SGD', 'CNY', 'AUD'].map(c => [c, c]), a.currency)}</select></label></div><label class="f">Số tài khoản<input name="number" inputmode="numeric" maxlength="30" value="${esc(a.number)}" placeholder="Để khớp giao dịch từ ngân hàng" autocomplete="off"></label><label class="f">Thuộc túi<select name="bucket">${opts(Object.entries(BUCKETS).map(([k, b]) => [k, `${b.n}: ${b.d}`]), a.bucket)}</select></label><label class="f">Số dư ban đầu, trước giao dịch đầu tiên<input name="opening" inputmode="text" value="${a.opening ? nf(a.opening) : ''}" placeholder="0"></label>${foot(a.id && 'delacct', a.id)}</form>`);
}
const confirmBox = (t, d, yes, f) => { sheet(t, `<p style="margin-bottom:20px">${d}</p><button class="btn danger wide" data-yes>${yes}</button><button class="btn ghost wide" style="margin-top:8px" data-act="close">Giữ lại</button>`); $('[data-yes]').onclick = () => { closeSheet(); f(); }; };
function txDetail(t) {
  const a = acc(t.account_id), line = (l, v) => v ? `<div class="row sp" style="padding:9px 0;border-bottom:1px solid var(--line);align-items:flex-start"><span class="mut">${l}</span><span style="text-align:right">${v}</span></div>` : '';
  sheet(t.type === 'in' ? 'Khoản thu' : t.type === 'out' ? 'Khoản chi' : 'Chuyển nội bộ', `<div style="text-align:center;font-size:32px;font-weight:600;letter-spacing:-.02em">${full(t.amount, a.currency)}</div>${a.currency !== 'VND' ? `<p class="mut" style="text-align:center">${full(t.vnd)} theo tỷ giá lúc ghi</p>` : ''}<div style="margin:14px 0 18px">${line('Nội dung', esc(t.party))}${line('Thời gian', `${t.ts.slice(11)} ${dmy(t.ts)}`)}${line('Tài khoản', esc(a.name) + (t.type === 'transfer' ? ` → ${esc(acc(t.to_account_id)?.name)}` : ''))}${line('Nhóm', t.category && CATS[t.category].n)}${line('Tài sản', t.asset_id && esc(`${asset(t.asset_id)?.code} · ${asset(t.asset_id)?.name}`))}${line('Ghi chú', esc(t.note))}${line('Nguồn', { manual: 'Nhập tay', bank: 'Ngân hàng', csv: 'Sao kê' }[t.source])}${line('Người ghi', t.created_by === 'tro_ly' ? 'Trợ lý' : 'Chủ tịch')}${line('Trạng thái', { ok: 'Đã ghi sổ', pending: 'Chờ duyệt', rejected: 'Từ chối' }[t.status])}</div>
  ${t.status === 'pending' && isBoss() ? `<div class="grid g2 keep"><button class="btn" data-act="approve" data-ok="1" data-id="${t.id}">Duyệt chi</button><button class="btn danger" data-act="approve" data-id="${t.id}">Từ chối</button></div>` : isBoss() ? `<div class="grid g2 keep"><button class="btn" data-act="edit" data-id="${t.id}">Sửa</button><button class="btn danger" data-act="deltx" data-id="${t.id}">Xoá</button></div>` : `<form class="form" data-form="label" data-id="${t.id}">${t.category ? `<label class="f">Nhóm<select name="category">${catOpts(t.type, t.category)}</select></label>` : ''}<label class="f">Nội dung<input name="party" value="${esc(t.party)}"></label><label class="f">Ghi chú<input name="note" value="${esc(t.note)}"></label>${foot()}</form>`}`);
}
function payForm(b) {
  if (S.tx.some(x => x.bill_id === b.id && x.status === 'pending')) return toast('Khoản này đang chờ duyệt.');
  sheet(b.name, `<p class="mut" style="margin-bottom:14px">Hạn ${dmy(b.due)}. ${b.kind === 'in' ? 'Xác nhận tiền đã về tài khoản.' : 'Xác nhận đã trả tại ngân hàng. Ứng dụng chỉ ghi sổ, không chuyển tiền.'}</p><form class="form" data-form="pay" data-id="${b.id}" data-due="${b.due}">${moneyF('Số tiền thực tế (đồng)', 'amount', b.amount, 'required')}<label class="f">Tài khoản<select name="account_id">${accOpts(b.account_id)}</select></label><p class="err" role="alert"></p><button class="btn wide">${b.kind === 'in' ? 'Xác nhận đã thu' : 'Xác nhận đã trả'}</button></form>`);
}

/* ---------- Sự kiện ---------- */
const A = {
  reboot: boot, lock, close: closeSheet, add: (d) => innerWidth >= 1240 && !$('#sheet').open && view === 'home' ? (E.panel = { ...blank(d.v), amt: E.panel?.amt || '' }, drawEntry('panel'), $('.panel .amt').focus()) : openEntry(d.v),
  hide() { hidden = !hidden; ls.set('hidden', hidden); render(); },
  more: () => sheet('Thêm', `<div class="stack">${navs().filter(n => ['tx', 'assets', 'plan', 'stats', 'ask', 'settings'].includes(n[0])).map(([k, ic, n]) => `<button class="tx" style="background:var(--soft)" data-go="${k}"><span class="av" style="background:var(--card)">${I(ic)}</span><span style="font-weight:500">${n}</span></button>`).join('')}</div>`),
  card: d => cardView(+d.id), cardpay: d => cardPayForm(+d.id), newcard: () => cardForm(), akind: d => d.v === 'the' ? cardForm() : acctForm(), cardamt: d => { $('#sheet [name=amount]').value = fmtAmt(d.v, 'VND'); },
  cardtx: d => { openEntry('out'); E.sheet.account_id = +d.id; drawEntry('sheet'); $('#sheet .amt')?.focus(); },
  alerts: () => { const a = F.alerts(S, now()); sheet('Lưu ý của CFO', `<div class="stack">${a.map(alertRow).join('') || '<p class="mut">Không có điều gì cần chú ý.</p>'}</div>`); },
  range: d => { ui.range = d.v; render(); }, metric: d => { ui.metric = d.v; render(); }, per: d => { ui.per = d.v; render(); }, sc: d => { ui.sc = d.v; render(); },
  theme: d => { ls.set('theme', d.v); applyTheme(); render(); }, morex: () => { ui.lim += 100; render(); },
  tx: d => txDetail(S.tx.find(t => t.id === +d.id)), edit: d => openEntry(null, S.tx.find(t => t.id === +d.id)),
  approve: async d => { closeSheet(); await act(() => api('POST', `approve/${d.id}`, { ok: !!d.ok }), d.ok ? 'Đã duyệt.' : 'Đã từ chối.'); },
  deltx: d => confirmBox('Xoá giao dịch?', 'Giao dịch bị xoá khỏi sổ và số dư thay đổi theo. Không thể khôi phục.', 'Xoá giao dịch', () => act(() => api('DELETE', `tx/${d.id}`), 'Đã xoá giao dịch.')),
  bill: d => S.accounts.length ? billForm(d.id ? S.bills.find(b => b.id === +d.id) : undefined) : acctForm(), pay: d => payForm(S.bills.find(b => b.id === +d.id)),
  delbill: d => confirmBox('Xoá khoản này?', 'Khoản này không còn được tính vào dự báo. Giao dịch đã ghi vẫn giữ nguyên.', 'Xoá khoản', () => act(() => api('DELETE', `bills/${d.id}`), 'Đã xoá.')),
  acct: d => acctForm(d.id ? acc(d.id) : undefined),
  delacct: d => confirmBox('Xoá tài khoản?', `Xoá luôn ${S.tx.filter(t => t.account_id === +d.id || t.to_account_id === +d.id).length} giao dịch của tài khoản này, kể cả phía bên kia của các khoản chuyển nội bộ. Không thể khôi phục.`, 'Xoá tài khoản và giao dịch', () => act(() => api('DELETE', `accounts/${d.id}`), 'Đã xoá tài khoản.')),
  budget: () => sheet('Ngân sách mỗi tháng', `<form class="form" data-form="budget">${Object.entries(CATS).filter(([, c]) => c.g === 'song' && c.k === 'out').map(([k, c]) => moneyF(c.n, k, S.budgets[k])).join('')}${foot()}</form>`),
  set: d => sheet({ min_cash: 'Mức sàn tiền mặt', assistant_limit: 'Hạn mức của trợ lý mỗi ngày', loan_principal: 'Dư nợ vay thả nổi khác' }[d.k], `<form class="form" data-form="set">${moneyF('Số tiền (đồng)', d.k, S.settings[d.k])}${foot()}</form>`),
  pin: () => sheet('Đổi tên và mã PIN', `<form class="form" data-form="pin"><label class="f">Tên hiển thị<input name="name" required maxlength="60" value="${esc(S.user.name)}"></label>${pinF('old', 'Mã PIN hiện tại', 'current-password')}${pinF('pin', 'Mã PIN mới, 6 số')}${foot()}</form>`),
  aide: async () => { if (S.settings.assistant) return sheet('Trợ lý', `<p>${esc(S.settings.assistant)} đang ghi sổ giúp bằng tài khoản riêng.</p><button type="button" class="btn danger wide" style="margin-top:18px" data-act="delaide">Gỡ quyền trợ lý</button>`);
    try { const { url } = await api('POST', 'invite'); sheet('Mời trợ lý', `<p>Gửi liên kết này cho trợ lý. Liên kết dùng một lần, hết hạn sau 48 giờ. Ai có liên kết đều nhận được lời mời, nên chỉ gửi riêng.</p><label class="f" style="margin:16px 0">Liên kết mời<input class="inp" id="inv" readonly value="${esc(url)}"></label>${/localhost|127\.0\.0\.1/.test(url) ? '<p class="sm mut" style="margin-bottom:14px">Liên kết này chỉ mở được trên máy này. Để mời từ xa, chạy ứng dụng với địa chỉ công khai.</p>' : ''}<button class="btn wide" data-act="copyinv">Sao chép</button>`); } catch (e) { toast(e.message); } },
  copyinv: async () => { const i = $('#inv'); try { await navigator.clipboard.writeText(i.value); toast('Đã sao chép.'); } catch { i.select(); toast('Chọn và sao chép liên kết.'); } },
  link: () => { const p = S.me.providers, has = k => S.me.identities.some(i => i.provider === k); sheet('Thêm cách đăng nhập', `<div class="form">${['google', 'apple'].filter(k => p[k] && !has(k)).map(k => `<a class="btn ghost oid" href="/api/auth/${k}/start?link=1">${BRAND[k]}Liên kết ${PN[k]}</a>`).join('')}${contactF(p) ? `<form class="form" data-form="code" data-link="1">${contactF(p)}${ERR}<button class="btn">Nhận mã</button></form>` : ''}</div>`); },
  unlink: d => confirmBox('Gỡ cách đăng nhập?', `Bạn sẽ không đăng nhập được bằng ${PN[d.p]} ${esc(d.l)} nữa.`, 'Gỡ', () => act(() => api('POST', 'auth/unlink', { provider: d.p, subject: d.s }), 'Đã gỡ.')),
  others: () => confirmBox('Đăng xuất các thiết bị khác?', 'Các thiết bị khác phải đăng nhập lại từ đầu.', 'Đăng xuất', () => act(() => api('POST', 'auth/logout-others'), 'Đã đăng xuất các thiết bị khác.')),
  delme: () => sheet('Xoá tài khoản', `<form class="form" data-form="delme"><p>Xoá vĩnh viễn tài khoản và toàn bộ sổ riêng của bạn. Trợ lý cũng mất quyền vào sổ. Không thể khôi phục. Nên xuất giao dịch và tài sản ra Excel trước.</p>${pinF('pin', 'Nhập mã PIN để xác nhận', 'current-password')}${ERR}<button class="btn danger">Xoá tài khoản và dữ liệu</button></form>`),
  openbook: d => enter(() => api('POST', 'books/open', { id: d.id })), ownbook: () => enter(async () => { const me = await api('GET', 'session'); await api('POST', 'books/open', { id: me.own }); }),
  mkbook: () => sheet('Tạo sổ riêng', newBook()), joinbook: () => sheet('Nhận lời mời', joinF()), noinvite: () => { sessionStorage.removeItem('moi'); boot(); },
  logout: () => enter(() => api('POST', 'auth/logout')),
  forgot: () => confirmBox('Quên mã PIN?', 'Đăng nhập lại bằng Google, Apple hoặc email. Trong 10 phút sau đó, vào Cài đặt, Đổi tên và mã PIN để đặt PIN mới. Nếu chỉ đăng ký bằng số điện thoại, hãy liên hệ người quản trị máy chủ.', 'Đăng nhập lại', () => enter(() => api('POST', 'auth/logout'))),
  delaide: () => confirmBox('Gỡ quyền trợ lý?', 'Trợ lý bị đăng xuất ngay và không vào được nữa. Các giao dịch đã ghi vẫn giữ nguyên.', 'Gỡ quyền', () => act(() => api('DELETE', 'assistant'), 'Đã gỡ quyền trợ lý.')),
  sepay: () => sheet('Kết nối ngân hàng qua SePay', `<ol style="padding-left:20px;margin:0 0 16px;display:grid;gap:8px"><li>Đăng ký tại sepay.vn và liên kết tài khoản ngân hàng của Chủ tịch.</li><li>Tạo webhook, chọn sự kiện cả tiền vào và tiền ra, kiểu chứng thực HMAC-SHA256.</li><li>Điền địa chỉ riêng của sổ này: <strong style="overflow-wrap:anywhere">${esc(S.settings.hook)}</strong>${/^https:/.test(S.settings.hook) ? '' : '. SePay chỉ gửi được khi Personal Cash chạy ở tên miền HTTPS công khai'}</li><li>Dán khoá bí mật SePay cấp vào ô dưới.</li></ol><form class="form" data-form="set"><label class="f">Khoá bí mật webhook<input name="sepay_secret" type="password" autocomplete="off" placeholder="${S.settings.sepay ? 'Đã lưu. Để trống rồi Lưu để tắt kết nối' : ''}"></label>${foot()}</form>`),
  csv: () => S.accounts.length ? sheet('Nhập sao kê CSV', `<form class="form" data-form="csv"><p class="mut">Nếu ngân hàng cho tệp Excel, hãy mở và lưu lại dạng CSV. Cần có cột ngày, số tiền (hoặc ghi nợ, ghi có) và nội dung.</p><label class="f">Vào tài khoản<select name="account_id">${accOpts()}</select></label><label class="f">Tệp CSV<input type="file" name="file" accept=".csv,text/csv,text/plain" required></label><div data-prev class="sm"></div><p class="err" role="alert"></p><button class="btn wide">Nhập</button></form>`) : acctForm(),
  export() {
    download('kim-quy', [['Thời gian', 'Loại', 'Số tiền', 'Loại tiền', 'Quy đổi VND', 'Tài khoản', 'Đến tài khoản', 'Nhóm', 'Nội dung', 'Ghi chú', 'Trạng thái', 'Nguồn'], ...S.tx.map(t => [t.ts.replace('T', ' '), { in: 'Thu', out: 'Chi', transfer: 'Chuyển' }[t.type], t.amount, acc(t.account_id).currency, t.vnd, acc(t.account_id).name, acc(t.to_account_id)?.name, CATS[t.category]?.n, t.party, t.note, t.status, t.source])]);
  },
  clear: () => confirmBox('Xoá dữ liệu mẫu?', 'Xoá toàn bộ tài khoản, giao dịch, lịch tiền, tài sản và ngân sách hiện có, gồm cả những gì đã nhập thêm. Mã PIN được giữ lại. Không thể khôi phục.', 'Xoá và bắt đầu sổ mới', () => act(() => api('POST', 'clear-demo'), 'Đã xoá dữ liệu mẫu.')),
  atab: d => { ui.atab = d.v; render(); }, asc: d => { ui.asc = d.v; render(); }, assetv: d => assetView(asset(d.id)), asset: d => assetForm(d.id ? asset(d.id) : undefined),
  abill: d => S.accounts.length ? billForm({ kind: asset(d.id).type === 'bds' ? 'in' : 'out', category: asset(d.id).type === 'bds' ? 'chothue' : 'nhacua', recur: 'monthly', due: F.iso(F.addDays(now(), 7)), firm: 1, asset_id: +d.id }) : acctForm(), atx: d => openEntry('out', null, +d.id),
  file: d => openFile(d.id), gmail: () => enter(() => api('POST', 'auth/google')),
  delfile: d => { const f = S.files.find(x => x.id === +d.id); confirmBox('Xoá tệp?', `${esc(f.name)} được chuyển vào thùng rác của Google Drive.`, 'Xoá tệp', async () => { await act(() => api('DELETE', `files/${d.id}`), 'Đã xoá tệp.'); if (S) assetView(asset(f.asset_id)); }); },
  delasset: d => confirmBox('Xoá tài sản?', 'Xoá thông tin, tệp PDF, ảnh và lịch sử định giá. Giao dịch và khoản định kỳ được giữ lại nhưng không còn gắn với tài sản. Nếu đã bán, nên sửa tình trạng thành Đã bán thay vì xoá.', 'Xoá tài sản', () => act(() => api('DELETE', `assets/${d.id}`), 'Đã xoá tài sản.')),
  aexport: () => download('tai-san', [['Mã', 'Tên', 'Loại', 'Tình trạng', 'Nơi giữ', 'Đứng tên', 'Sở hữu %', 'Giấy tờ', 'Nơi giữ bản gốc', 'Ngày mua', 'Giá mua', 'Giá trị 100%', 'Giá trị sở hữu', 'Ngày định giá', 'Thế chấp', 'Nơi nhận thế chấp', 'Dư nợ', 'Lãi suất %', 'Đáo hạn', 'Thu 12 tháng tới', 'Chi 12 tháng tới', 'Trả nợ 12 tháng tới', 'Ghi chú'], ...S.assets.map(a => { const f = F.assetFlow(S, a.id, now()).next; return [a.code, a.name, ATYPES[a.type].n, ASTATUS[a.status], a.location, a.holder, a.share, a.doc, a.doc_place, a.acquired, a.cost, F.assetValue(a, S.rates), F.assetOwn(a, S.rates), a.auto_price ? 'Tự động' : a.valued_at, a.pledged ? 'Có' : 'Không', a.lender, a.loan, a.loan_rate, a.loan_due, f.in, f.run, f.debt, a.note]; })]),
  q: d => askCfo(d.v),
  etype: (d, el) => { const c = el.closest('[data-ctx]').dataset.ctx, e = E[c]; e.type = d.v; if (CATS[e.category]?.k !== d.v) e.category = d.v === 'in' ? 'luong' : 'giadinh'; drawEntry(c); },
  key: (d, el) => { const c = el.closest('[data-ctx]').dataset.ctx, e = E[c], cur = acc(e.account_id).currency; e.amt = fmtAmt(d.v === '<' ? (e.amt.endsWith(',') ? e.amt : e.amt).slice(0, -1) : e.amt + d.v, cur); $('.amt', el.closest('form')).value = e.amt; liveEntry(c); },
};
const enter = async f => { try { await f(); } catch (e) { return toast(e.message); } S = null; closeSheet(); view = 'home'; home(); await boot(); };
function download(name, rows) {
  const q = v => { v = String(v ?? ''); if (/^[=+\-@\t]/.test(v) && isNaN(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\uFEFF' + rows.map(r => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = `${name}-${F.iso(now())}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function askCfo(q) { if (!q.trim()) return; ui.msgs.push({ me: q }, { q }); render(); scrollTo({ top: document.body.scrollHeight }); }
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { closeSheet(); return go(g.dataset.go); }
  const b = e.target.closest('[data-act]'); if (b && A[b.dataset.act]) A[b.dataset.act](b.dataset, b);
});
document.addEventListener('input', e => {
  const t = e.target, c = t.closest('[data-ctx]')?.dataset.ctx;
  if (t.name === 'contact') { const w = t.parentNode.querySelector('[data-telex]'); if (w) w.textContent = /[^\x00-\x7f]/.test(t.value) ? 'Bộ gõ tiếng Việt đang thêm dấu vào địa chỉ. Chuyển sang bàn phím tiếng Anh rồi gõ lại.' : ''; }
  if (t.matches('[data-cday]')) { const f = t.form, v = +t.value; if (v >= 1 && v <= 31) { if (t.name === 'from_day') f.close_day.value = v === 1 ? 31 : v - 1; if (t.name === 'close_day') f.from_day.value = v >= 31 ? 1 : v + 1; } cardPrev(f); }
  if (t.matches('[data-money]')) t.value = fmtAmt(t.value, 'VND');
  else if (t.id === 'aq') { ui.aq = t.value; render(); }
  else if (t.dataset.al) { const k = t.dataset.al; ui.acus[k] = +t.value; $(`[data-av=${k}]`).textContent = k === 'sellMonth' ? `${t.value} tháng` : k === 'sellCut' ? pct(+t.value) : aFmt(k, +t.value); V.assets.after(); }
  else if (t.id === 'q') { ui.q = t.value; ui.lim = 60; render(); }
  else if (t.dataset.sl) { ui.custom[t.dataset.sl] = +t.value; $(`[data-sv=${t.dataset.sl}]`).textContent = SL.find(s => s[0] === t.dataset.sl)[5](+t.value); V.forecast.after(); }
  else if (c && E[c] && t.form?.dataset.form === 'entry') { const ed = E[c]; if (t.name === 'amt') { ed.amt = t.value = fmtAmt(t.value, acc(ed.account_id).currency); liveEntry(c); } else { ed[t.name] = t.value; if (t.name === 'account_id') { ed.amt = fmtAmt(ed.amt, acc(t.value).currency); drawEntry(c); } else liveEntry(c); } }
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.f) { ui[t.dataset.f] = t.value; ui.lim = 60; render(); }
  if (t.dataset.up) return void upload(t);
  if (t.matches('[data-asell]')) { ui.acus.sellId = t.value; V.assets.after(); }
  if (t.form?.dataset.form === 'asset') { if (t.name === 'type' && t.form.dataset.auto) t.form.code.value = nextCode(t.value); if (t.name === 'code') t.form.dataset.auto = ''; syncAsset(t.form); }
  if (t.matches('[data-kind]')) t.form.category.innerHTML = catOpts(t.value).replace(/<option value="chuaro".*?<\/option>/, '');
  if (t.name === 'file' && t.files[0]) { const p = parseStatement(await t.files[0].text()); t.form._rows = p?.rows; $('[data-prev]', t.form).innerHTML = p?.rows.length ? `<p>Đọc được <strong>${nf(p.rows.length)}</strong> giao dịch${p.skipped ? `, bỏ qua ${p.skipped} dòng không phải giao dịch` : ''}. Ví dụ:</p>${p.rows.slice(0, 3).map(r => `<p class="mut">${dmy(r.ts)} · ${r.amount > 0 ? '+' : '−'}${nf(Math.abs(r.amount))} · ${esc(r.content.slice(0, 50))}</p>`).join('')}` : '<p class="err">Không tìm thấy cột ngày và số tiền trong tệp này.</p>'; }
});
const SUB = {
  async code(f, el) { const r = await api('POST', 'auth/code', f), h = codeF(f.contact, r, el.dataset.link); if (el.dataset.link) sheet('Nhập mã', h); else gate(`<h1>Nhập mã</h1>${h}<button type="button" class="link" data-act="reboot">Đổi số hoặc email</button>`); },
  async verify(f, el) { const link = !!el.dataset.link; await api('POST', 'auth/verify', { ...f, link }); if (link) { closeSheet(); await reload(); toast('Đã thêm cách đăng nhập.'); } else await boot(); },
  async newpin(f) { if (f.pin !== f.pin2) throw new Error('Hai mã PIN không khớp.'); await api('POST', 'auth/pin', f); await boot(); },
  async unlock(f) { await api('POST', 'auth/unlock', f); await boot(); },
  async book(f) { await api('POST', 'books', { demo: !!f.demo }); S = null; closeSheet(); await boot(); },
  async join(f) { await api('POST', 'join', f); sessionStorage.removeItem('moi'); S = null; closeSheet(); view = 'home'; await boot(); },
  async delme(f) { await api('DELETE', 'me', f); S = null; closeSheet(); await boot(); toast('Đã xoá tài khoản.'); },

  async entry(f, el) {
    const c = el.closest('[data-ctx]').dataset.ctx, e = E[c], n = amtNum(e.amt); if (!n) throw new Error('Nhập số tiền.');
    const b = { type: e.type, amount: n, account_id: +e.account_id, to_account_id: e.type === 'transfer' ? +e.to_account_id : null, to_amount: null, category: e.type === 'transfer' ? null : e.category, party: e.party, note: e.note, ts: e.ts || undefined, asset_id: e.type === 'transfer' ? null : +e.asset_id || null };
    if (e.id && n === e.amount && b.account_id === e.account_id && b.to_account_id === e.to_account_id) b.to_amount = e.to_amount;
    const r = await api(e.id ? 'PATCH' : 'POST', e.id ? `tx/${e.id}` : 'tx', b); delete E[c]; if (c === 'sheet') closeSheet(); document.activeElement?.blur(); await reload(); if (c === 'panel') drawEntry('panel'); toast(r.status === 'pending' ? 'Vượt hạn mức, đã gửi Chủ tịch duyệt.' : e.id ? 'Đã lưu.' : 'Đã ghi nhận.');
  },
  bill: (f, el) => save(el.dataset.id ? 'PATCH' : 'POST', 'bills' + (el.dataset.id ? '/' + el.dataset.id : ''), { ...f, amount: amtNum(f.amount), account_id: +f.account_id, firm: f.firm === '1', asset_id: +f.asset_id || null }),
  cardpay: (f, el) => save('POST', 'tx', { type: 'transfer', account_id: +f.account_id, to_account_id: +el.dataset.id, amount: amtNum(f.amount), party: `Thanh toán ${acc(el.dataset.id).name}` }),
  acct: (f, el) => { if (el.dataset.kind2) return save(el.dataset.id ? 'PATCH' : 'POST', 'accounts' + (el.dataset.id ? '/' + el.dataset.id : ''), { name: f.name, bank: f.bank, number: f.number, currency: 'VND', bucket: 'the', climit: amtNum(f.climit), close_day: +f.close_day, pay_day: +f.pay_day, pay_from: +f.pay_from || null, opening: -amtNum(f.opening) || 0 }); const neg = /^\s*[-−]/.test(f.opening); return save(el.dataset.id ? 'PATCH' : 'POST', 'accounts' + (el.dataset.id ? '/' + el.dataset.id : ''), { ...f, opening: (neg ? -1 : 1) * amtNum(f.opening.replace(/[^\d.,]/g, '')) }); },
  asset: (f, el) => save(el.dataset.id ? 'PATCH' : 'POST', 'assets' + (el.dataset.id ? '/' + el.dataset.id : ''), { ...f, ...Object.fromEntries(['share', 'qty', 'loan_rate', 'ltv_max', 'value', 'cost', 'loan'].map(k => [k, amtNum(f[k])])), share: f.share.trim() ? amtNum(f.share) : 100, auto_price: f.auto_price === '1', pledged: f.pledged === '1' }),
  pay: async (f, el) => { const r = await api('POST', `pay/${el.dataset.id}`, { due: el.dataset.due, amount: amtNum(f.amount), account_id: +f.account_id }); closeSheet(); await reload(); toast(r.status === 'pending' ? 'Vượt hạn mức, đã gửi Chủ tịch duyệt.' : 'Đã ghi nhận.'); },
  budget: f => save('POST', 'budgets', Object.fromEntries(Object.entries(f).map(([k, v]) => [k, amtNum(v)]))),
  set: f => save('POST', 'settings', 'sepay_secret' in f ? f : Object.fromEntries(Object.entries(f).map(([k, v]) => [k, amtNum(v)]))),
  label: (f, el) => save('PATCH', `tx/${el.dataset.id}`, f),
  async pin(f) { await api('POST', 'auth/pin', f); closeSheet(); await reload(); toast('Đã đổi mã PIN.'); },
  async csv(f, el) { if (!el._rows?.length) throw new Error('Chọn tệp sao kê hợp lệ.'); const r = await api('POST', 'import', { account_id: +f.account_id, rows: el._rows }); closeSheet(); await reload(); toast(`Thêm ${r.new}, khớp ${r.matched}, bỏ trùng ${r.dup}.`); },
  async ask(f) { askCfo(f.q); $('#askq').value = ''; $('#askq').focus(); },
};
async function save(m, p, b) { await api(m, p, b); closeSheet(); await reload(); toast('Đã lưu.'); }
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, btn = $('button:not([type=button])', f), er = $('.err[role=alert]', f); if (btn.disabled) return;
  btn.disabled = true; if (er) er.textContent = '';
  try { await SUB[f.dataset.form](Object.fromEntries(new FormData(f)), f); } catch (x) { if (er) er.textContent = x.message; else toast(x.message); if (f.pin) { f.pin.value = ''; f.pin.focus(); } } finally { btn.disabled = false; }
});
view = !GAS && V[location.hash.slice(2)] ? location.hash.slice(2) : 'home';
if (!GAS && 'serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
boot();
