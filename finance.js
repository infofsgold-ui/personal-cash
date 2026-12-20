// Công thức tài chính dùng chung cho giao diện, máy chủ và kiểm thử. Không có phụ thuộc.
export const CATS = {
  luong:     { n: 'Lương & thù lao HĐQT', k: 'in', ic: 'briefcase' },
  cotuc:     { n: 'Cổ tức & lợi nhuận', k: 'in', ic: 'chart' },
  chothue:   { n: 'Cho thuê bất động sản', k: 'in', ic: 'building' },
  laigui:    { n: 'Lãi tiền gửi, trái phiếu', k: 'in', ic: 'bank' },
  thoaivon:  { n: 'Thoái vốn, bán tài sản', k: 'in', ic: 'swap' },
  thuhoi:    { n: 'Công ty hoàn ứng', k: 'in', ic: 'receipt' },
  thukhac:   { n: 'Thu khác', k: 'in', ic: 'plus' },
  giadinh:   { n: 'Sinh hoạt gia đình', k: 'out', g: 'song', ic: 'home' },
  giaoduc:   { n: 'Học phí các con', k: 'out', g: 'song', ic: 'book' },
  nhansu:    { n: 'Nhân sự riêng', k: 'out', g: 'song', ic: 'user' },
  nhacua:    { n: 'Nhà cửa & bảo trì', k: 'out', g: 'song', ic: 'building' },
  xe:        { n: 'Xe & di chuyển', k: 'out', g: 'song', ic: 'car' },
  dulich:    { n: 'Du lịch & nghỉ dưỡng', k: 'out', g: 'song', ic: 'plane' },
  suckhoe:   { n: 'Sức khoẻ & bảo hiểm', k: 'out', g: 'song', ic: 'heart' },
  doingoai:  { n: 'Đối ngoại & quà tặng', k: 'out', g: 'song', ic: 'gift' },
  canhan:    { n: 'Cá nhân & sở thích', k: 'out', g: 'song', ic: 'star' },
  thiennguyen:{ n: 'Thiện nguyện', k: 'out', g: 'song', ic: 'heart' },
  thue:      { n: 'Thuế cá nhân', k: 'out', g: 'nghiavu', ic: 'receipt' },
  novay:     { n: 'Trả nợ vay', k: 'out', g: 'nghiavu', ic: 'bank' },
  gopvon:    { n: 'Góp vốn & đầu tư', k: 'out', g: 'dautu', ic: 'chart' },
  ungcty:    { n: 'Ứng chi cho công ty', k: 'out', g: 'congty', ic: 'briefcase' },
  chuaro:    { n: 'Chưa phân loại', k: 'both', g: 'song', ic: 'question' },
};
// Nhóm chi do người dùng tự đặt, riêng từng sổ. Đặt lại mỗi lần mở sổ để sổ này không thấy nhóm của sổ khác.
export const BICONS = ['star', 'cup', 'bag', 'music', 'heart', 'gift', 'car', 'plane', 'home', 'building', 'book', 'user', 'users', 'phone', 'camera', 'sun', 'shield', 'briefcase', 'coins', 'receipt'];
const catName = s => String(s || '').replace(/[<>"'`\u0000-\u001f]/g, '').trim().slice(0, 40);
export function useCats(list) {
  const { chuaro } = CATS; for (const k of Object.keys(CATS)) if (CATS[k].own || k === 'chuaro') delete CATS[k];
  for (const c of list || []) if (/^r\d+$/.test(c.k)) CATS[c.k] = { n: catName(c.n), k: 'out', g: 'song', ic: BICONS.includes(c.ic) ? c.ic : 'star', own: true };
  CATS.chuaro = chuaro;
}
// Thêm hoặc sửa một dòng ngân sách. Trả về danh sách nhóm riêng mới, mã nhóm và hạn mức (0 là bỏ hạn mức).
export function budgetFields(cats, b, need) {
  const amount = Math.round(Number(b.amount) || 0), k = String(b.category || ''), old = cats.find(c => c.k === k);
  need(amount >= 0 && amount < 1e15, 'Hạn mức không hợp lệ.');
  if (k && !old) { need(Object.keys(CATS).includes(k) && CATS[k].k === 'out' && CATS[k].g === 'song', 'Không tìm thấy ngân sách.', 404); return { cats, k, amount }; }
  const n = catName(b.name), ic = BICONS.includes(b.ic) ? b.ic : 'star'; need(n, 'Nhập tên ngân sách.');
  need(!Object.keys(CATS).some(x => x !== k && deburr(CATS[x].n) === deburr(n)), 'Tên này đã có. Hãy chọn tên khác.', 409);
  if (old) return { cats: cats.map(c => c === old ? { k, n, ic } : c), k, amount };
  need(amount > 0, 'Nhập hạn mức mỗi tháng.'); need(cats.length < 30, 'Mỗi sổ tối đa 30 ngân sách tự đặt.');
  const id = 'r' + (cats.reduce((m, c) => Math.max(m, +c.k.slice(1)), 0) + 1); return { cats: [...cats, { k: id, n, ic }], k: id, amount };
}
export const BUCKETS = {
  van_hanh: { n: 'Vận hành', d: '3 tháng chi sinh hoạt' },
  du_phong: { n: 'Dự phòng', d: '9 tháng chi sinh hoạt tiếp theo' },
  nghia_vu: { n: 'Nghĩa vụ', d: 'Thuế, nợ vay, góp vốn trong 90 ngày' },
  co_hoi:   { n: 'Cơ hội', d: 'Phần còn lại, dành cho đầu tư' },
};
export const PRESETS = {
  co_so:      { n: 'Cơ sở', d: 'Mọi khoản thu chi diễn ra đúng lịch.' },
  than_trong: { n: 'Thận trọng', d: 'Cổ tức giảm 30% và chậm 2 tháng, tiền thuê giảm 10%, lãi vay tăng 1 điểm, bỏ các khoản thu chưa chắc chắn.',
                divCut: .3, divDelay: 2, rentCut: .1, rateUp: .01, firmOnly: true },
  cang_thang: { n: 'Căng thẳng', d: 'Không có cổ tức, tiền thuê giảm 30%, lãi vay tăng 3 điểm và phát sinh 5 tỷ ở tháng thứ 4.',
                divCut: 1, rentCut: .3, rateUp: .03, firmOnly: true, shock: 5e9, shockMonth: 3 },
};
export const pad = n => String(n).padStart(2, '0');
export const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const isoT = d => `${iso(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const parse = s => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const monthKey = s => s.slice(0, 7);
export const deburr = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

const STEP = { monthly: 1, quarterly: 3, yearly: 12 };
// Giữ đúng ngày gốc: hạn 31/1 -> 28/2 -> 31/3, không bị trôi.
export function nextDue(due, recur, anchor) {
  const [y, m] = due.split('-').map(Number), t = new Date(y, m - 1 + STEP[recur], 1);
  const last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  return iso(new Date(t.getFullYear(), t.getMonth(), Math.min(anchor || +due.slice(8), last)));
}
export function occurrences(bill, until) {
  const out = []; let d = bill.due;
  while (d <= until && out.length < 400) {
    out.push(d);
    if (!STEP[bill.recur]) break;
    d = nextDue(d, bill.recur, bill.anchor);
  }
  return out;
}
export const toVnd = (amt, cur, rates) => cur === 'VND' ? amt : Math.round(amt * (rates?.fx?.[cur] || 0));
export const isOk = t => t.status === 'ok';

export function balances(s) {
  const b = Object.fromEntries(s.accounts.map(a => [a.id, a.opening]));
  for (const t of s.tx) if (isOk(t)) {
    if (t.type === 'in') b[t.account_id] += t.amount;
    else { b[t.account_id] -= t.amount; if (t.type === 'transfer') b[t.to_account_id] += t.to_amount ?? t.amount; }
  }
  return b;
}
export function liquid(s) {
  const b = balances(s), by = { van_hanh: 0, du_phong: 0, nghia_vu: 0, co_hoi: 0 };
  for (const a of s.accounts) if (isCash(a)) by[a.bucket] += toVnd(b[a.id], a.currency, s.rates); // nợ thẻ và tiền đang gửi tiết kiệm không phải tiền có sẵn
  return { total: Object.values(by).reduce((x, y) => x + y, 0), by };
}

/* ---------- Thẻ tín dụng ---------- */
// Quẹt thẻ là khoản chi (tính ngân sách ngay ngày quẹt). Trả thẻ là chuyển tiền từ ngân hàng sang thẻ, không phải khoản chi thứ hai.
export const isCard = a => a?.bucket === 'the';
export const isSave = a => a?.bucket === 'tietkiem';
export const isCash = a => !isCard(a) && !isSave(a);
const onDay = (y, m, d) => iso(new Date(y, m, Math.min(d, new Date(y, m + 1, 0).getDate()))); // ngày 31 của tháng 30 ngày -> ngày 30
export const cardDue = (a, close) => { const d = parse(close), p = onDay(d.getFullYear(), d.getMonth(), a.pay_day); return p > close ? p : onDay(d.getFullYear(), d.getMonth() + 1, a.pay_day); };
export function cardCycle(a, today) { // ngày chốt vẫn thuộc kỳ đang mở, sang hôm sau mới là đã chốt
  const y = today.getFullYear(), m = today.getMonth(), i = onDay(y, m, a.close_day) >= iso(today) ? 0 : 1, C = k => onDay(y, m + i + k, a.close_day), after = d => iso(addDays(parse(d), 1));
  return { from: after(C(-1)), close: C(0), due: cardDue(a, C(0)), lastFrom: after(C(-2)), last: C(-1), lastDue: cardDue(a, C(-1)) };
}
export function cardInfo(s, a, today) {
  const c = cardCycle(a, today), opening = -(a.opening || 0); let stmt = 0, paid = 0, debt = opening, spent = 0, pending = 0;
  // Dư nợ có sẵn lúc khai báo thẻ thuộc kỳ sao kê gần nhất còn chưa tới hạn vào ngày khai báo.
  if (!a.opened || c.lastDue >= a.opened) stmt = opening;
  for (const t of s.tx) {
    const from = t.account_id === a.id, to = t.type === 'transfer' && t.to_account_id === a.id; if (!from && !to) continue;
    if (to && t.status === 'pending') pending += t.to_amount ?? t.amount; if (!isOk(t)) continue;
    const d = t.ts.slice(0, 10), v = to ? -(t.to_amount ?? t.amount) : t.type === 'in' ? -t.amount : t.amount;
    debt += v; if (d <= c.last) stmt += v; else if (v < 0) paid -= v; else spent += v;
  }
  stmt = Math.max(0, stmt); const remain = Math.max(0, Math.min(stmt - paid, debt));
  return { ...c, stmt, paid, remain, spent, debt, unbilled: Math.max(0, debt - remain), pending, left: (a.climit || 0) - debt, used: a.climit ? Math.max(0, debt) / a.climit : 0, late: remain > 0 && c.lastDue < iso(today) };
}
export const cards = (s, today) => s.accounts.filter(isCard).map(a => ({ a, ...cardInfo(s, a, today) }));
export const cardDebt = s => { const b = balances(s); return s.accounts.reduce((n, a) => isCard(a) ? n + Math.max(0, -b[a.id]) : n, 0); };
// Kiểm tra thông tin thẻ, dùng chung cho hai máy chủ. Chỉ giữ 4 số cuối, không bao giờ lưu đủ số thẻ.
export function cardFields(b, need) {
  const d = (v, m) => { need(Number.isInteger(v) && v >= 1 && v <= 31, m); return v; };
  need(Number.isFinite(b.climit) && b.climit > 0 && b.climit < 1e15, 'Nhập hạn mức tín dụng.');
  const r = { number: String(b.number || '').replace(/\D/g, '').slice(-4), currency: 'VND', climit: Math.round(b.climit), close_day: d(b.close_day, 'Ngày chốt sao kê từ 1 đến 31.'), pay_day: d(b.pay_day, 'Ngày thanh toán từ 1 đến 31.') };
  need(r.close_day !== r.pay_day, 'Ngày thanh toán phải khác ngày chốt sao kê.'); return r;
}
// Dòng "thanh toán thẻ" trong sao kê: trả về [tài khoản trả, thẻ] để ghi là chuyển tiền, không ghi thành khoản chi mới.
export function cardPayment(content, account, type, accounts, remains = {}, amount = 0) {
  const t = deburr(content), say = /the tin dung|credit card|\b(thanh toan|tra no|tra|tt|nop tien) (du no |no |sao ke )?the\b(?! ghi no)(?! tai)/.test(t);
  if (isCard(account)) { const from = accounts.find(a => a.id === account.pay_from && !isCard(a)); return type === 'in' && from && (say || /thanh toan|payment|nop tien/.test(t)) ? [from, account] : null; }
  if (type !== 'out' || !say || account.currency !== 'VND') return null;
  const L = accounts.filter(isCard), n = L.filter(a => a.number && new RegExp(`(^|\\D)(\\d*[x*]+\\d*)?\\d*${a.number}(\\D|$)`).test(t)), same = L.filter(a => amount && remains[a.id] === amount), hit = n.length === 1 ? n[0] : L.length === 1 ? L[0] : same.length === 1 ? same[0] : null;
  return hit ? [account, hit] : null;
}
/* ---------- Sổ tiết kiệm ---------- */
// Mỗi sổ là một tài khoản riêng: mở sổ là chuyển tiền vào, tất toán là chuyển tiền ra, chỉ tiền lãi mới là khoản thu.
// Vì vậy gốc hiện tại của sổ luôn bằng số dư của tài khoản đó.
export const PAYS = { cuoi_ky: 'Cuối kỳ', hang_thang: 'Hằng tháng', hang_quy: 'Hằng quý', dau_ky: 'Đầu kỳ' };
export const RENEWS = { tat_toan: 'Tất toán, nhận gốc và lãi', goc: 'Gửi tiếp gốc, nhận lãi', goc_lai: 'Gửi tiếp cả gốc và lãi' };
export const daysTo = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
export const addMonths = (d, n) => { const x = parse(d); return onDay(x.getFullYear(), x.getMonth() + n, x.getDate()); };
// Các kỳ trả lãi trong kỳ hạn hiện tại: gốc × lãi suất năm × số ngày thực tế / 365.
export function saveSched(a, P) {
  const lai = (f, t) => Math.round(P * a.rate / 100 * daysTo(f, t) / 365), step = { hang_thang: 1, hang_quy: 3 }[a.pay] || a.term, out = [];
  if (a.pay === 'dau_ky') return [{ date: a.start, amount: lai(a.start, a.matures) }];
  let from = a.start; for (let k = step; k < a.term; k += step) { const d = addMonths(a.start, k); out.push({ date: d, amount: lai(from, d) }); from = d; }
  out.push({ date: a.matures, amount: lai(from, a.matures) }); return out;
}
export function saveInfo(s, a, today, bal = balances(s)) {
  const t0 = iso(today), P = bal[a.id], all = saveSched(a, P), rest = all.filter(x => x.date > (a.paid_to || '')), sum_ = L => L.reduce((n, x) => n + x.amount, 0);
  const matured = !a.closed && a.matures <= t0, next = rest[0], held_ = Math.max(0, Math.min(daysTo(a.start, t0), daysTo(a.start, a.matures)));
  const got = s.tx.reduce((n, t) => isOk(t) && t.type === 'in' && t.account_id === a.id ? n + t.amount : n, 0);
  // Rút trước hạn: cả kỳ chỉ được lãi không kỳ hạn, ngân hàng trừ lại phần lãi đã trả trước đó.
  const early = P + Math.round(P * (a.early_rate || 0) / 100 * held_ / 365) - sum_(all.filter(x => x.date <= (a.paid_to || '')));
  return { P, all, rest, next, matured, got, total: sum_(all), left: daysTo(t0, a.matures), done: held_ / (daysTo(a.start, a.matures) || 1), payable: !a.closed && next && next.date <= t0 && next.date < a.matures ? next : null, owed: sum_(rest), receive: matured ? P + sum_(rest) : Math.max(0, early) };
}
// Dòng tiền dự kiến tới ngày "until": lai = lãi về tài khoản, nhap = lãi nhập gốc, goc = gốc trả về. Giả định gửi tiếp với lãi suất cũ.
export function saveFlows(a, P, until) {
  const out = []; let c = a; if (a.closed) return out;
  for (let i = 0; i < 400 && c.start <= until; i++) {
    const keep = c.renew === 'goc_lai' && c.pay === 'cuoi_ky';
    for (const x of saveSched(c, P)) if (x.date > (c.paid_to || '') && x.date <= until) out.push({ ...x, k: keep ? 'nhap' : 'lai' });
    if (c.matures > until) break;
    if (c.renew === 'tat_toan') { out.push({ date: c.matures, amount: P, k: 'goc' }); break; }
    if (keep) P += saveSched(c, P)[0].amount;
    c = { ...c, start: c.matures, matures: addMonths(c.matures, c.term), paid_to: c.pay === 'dau_ky' ? '' : c.matures };
  }
  return out;
}
export const saves = s => s.accounts.filter(a => isSave(a) && !a.closed);
export const saveTotal = s => { const b = balances(s); return saves(s).reduce((n, a) => n + b[a.id], 0); };
// Lãi dự kiến 12 tháng tới, gồm tháng này, xếp theo tháng.
export function saveIncome(s, today) {
  const y = today.getFullYear(), m = today.getMonth(), until = iso(new Date(y, m + 12, 0)), b = balances(s), items = [];
  for (const a of saves(s)) for (const x of saveFlows(a, b[a.id], until)) if (x.k !== 'goc') items.push({ ...x, a });
  items.sort((p, q) => p.date < q.date ? -1 : 1);
  const months = Array.from({ length: 12 }, (_, i) => ({ key: monthKey(iso(new Date(y, m + i, 1))), v: 0 }));
  for (const x of items) (months.find(z => z.key === monthKey(x.date)) || months[0]).v += x.amount;
  return { items, months, total: items.reduce((n, x) => n + x.amount, 0) };
}
// Bốn thao tác với sổ, dùng chung cho hai máy chủ: trả về dữ liệu cần ghi, máy chủ chỉ việc lưu.
const mv = (type, date, amount, from, to, party, got) => ({ ts: `${date}T09:00`, type, amount, vnd: amount, account_id: from, to_account_id: to || null, to_amount: to ? got ?? amount : null, category: type === 'in' ? 'laigui' : null, party, note: '' });
const okDay = d => /^\d{4}-\d\d-\d\d$/.test(d || '') && iso(parse(d)) === d;
const bankOf = (s, id, need, m) => { const a = s.accounts.find(x => x.id === +id); need(a && isCash(a) && a.currency === 'VND', m); return a.id; };
const bookOf = (s, id, need) => { const a = s.accounts.find(x => x.id === +id && isSave(x)); need(a, 'Không tìm thấy sổ tiết kiệm.', 404); return a; };
const openBook = (s, id, need) => { const a = bookOf(s, id, need); need(!a.closed, 'Sổ này đã tất toán.', 409); return a; };
const cash = (v, need, m, min = 0) => { need(typeof v === 'number' && Number.isFinite(v) && v >= min && v < 1e15, m); return Math.round(v); };
const rateTerm = (b, need) => { need(typeof b.rate === 'number' && b.rate > 0 && b.rate <= 30, 'Lãi suất từ trên 0 đến 30% một năm.'); need(Number.isInteger(b.term) && b.term >= 1 && b.term <= 120, 'Kỳ hạn từ 1 đến 120 tháng.'); return { rate: b.rate, term: b.term }; };
function saveFields(s, b, need, today) {
  const t = (v, n = 60) => String(v ?? '').trim().slice(0, n), r = rateTerm(b, need), bank = t(b.bank); need(bank, 'Nhập tên ngân hàng.');
  need(Object.keys(PAYS).includes(b.pay), 'Chọn cách trả lãi.'); need(Object.keys(RENEWS).includes(b.renew), 'Chọn cách xử lý khi đáo hạn.'); need(okDay(b.start) && b.start <= iso(today), 'Ngày gửi không hợp lệ hoặc ở tương lai.');
  const early = b.early_rate || 0; need(typeof early === 'number' && early >= 0 && early <= r.rate, 'Lãi rút trước hạn phải từ 0 đến bằng lãi suất của sổ.');
  const matures = addMonths(b.start, r.term); need(matures > iso(today), `Sổ này đã đáo hạn ngày ${matures.split('-').reverse().join('/')}. Hãy nhập ngày gửi của kỳ hiện tại.`);
  return { name: t(b.name) || `Tiết kiệm ${bank}`.slice(0, 60), bank, number: t(b.number, 30), currency: 'VND', bucket: 'tietkiem', holder: t(b.holder), place: t(b.place, 200), ...r, early_rate: early, start: b.start, matures, pay: b.pay, renew: b.renew, to_id: b.to_id ? bankOf(s, b.to_id, need, 'Chọn tài khoản tiền đồng để nhận lãi và gốc.') : null, note: t(b.note, 500) };
}
// Sổ có sẵn: các kỳ lãi trước hôm nay coi như đã nhận, đã nằm trong số dư ngân hàng.
const paidBefore = (r, P, today) => r.pay === 'dau_ky' ? r.start : saveSched(r, P).filter(x => x.date < iso(today)).pop()?.date || r.start;
export function saveOpen(s, b, need, today) {
  const P = cash(b.amount, need, 'Nhập số tiền gửi.', 1), r = saveFields(s, b, need, today), from = b.from_id ? bankOf(s, b.from_id, need, 'Chọn tài khoản trích tiền.') : null, adv = r.pay === 'dau_ky' ? saveSched(r, P)[0].amount : 0;
  if (from && adv) need(r.to_id, 'Chọn tài khoản nhận lãi đầu kỳ.');
  return { row: { ...r, opening: from ? 0 : P, opened: iso(today), closed: '', paid_to: from ? r.start : paidBefore(r, P, today) },
    tx: id => from ? [mv('transfer', r.start, P, from, id, `Gửi ${r.name}`), ...(adv ? [mv('in', r.start, adv, id, 0, `Lãi ${r.name}`), mv('transfer', r.start, adv, id, r.to_id, `Nhận lãi ${r.name}`)] : [])] : [] };
}
export function saveEdit(s, id, b, need, today) {
  const a = openBook(s, id, need), r = saveFields(s, b, need, today), same = ['rate', 'term', 'start', 'pay'].every(k => r[k] === a[k]);
  if (!same) { need(!s.tx.some(t => t.type === 'in' && t.account_id === a.id), 'Sổ đã ghi nhận lãi nên không đổi được lãi suất, kỳ hạn, ngày gửi và cách trả lãi.', 409); r.paid_to = a.opening ? paidBefore(r, balances(s)[a.id], today) : r.start; }
  else r.matures = a.matures;
  return { id: a.id, row: r, tx: () => [] };
}
export function saveInterest(s, id, b, need, today) {
  const a = openBook(s, id, need), x = saveInfo(s, a, today).payable; need(x, 'Sổ này chưa đến kỳ nhận lãi.', 409); need(b.date === x.date, 'Kỳ lãi này vừa được ghi ở thiết bị khác.', 409);
  const v = cash(b.amount, need, 'Nhập số tiền lãi.', 1), to = bankOf(s, b.account_id, need, 'Chọn tài khoản nhận lãi.');
  return { id: a.id, row: { paid_to: x.date }, tx: () => [mv('in', x.date, v, a.id, 0, `Lãi ${a.name}`), mv('transfer', x.date, v, a.id, to, `Nhận lãi ${a.name}`)] };
}
export function saveClose(s, id, b, need, today) {
  const a = openBook(s, id, need), P = balances(s)[a.id], v = cash(b.amount, need, 'Nhập số tiền thực nhận.', 1), to = bankOf(s, b.account_id, need, 'Chọn tài khoản nhận tiền.');
  need(okDay(b.date) && b.date >= a.start && b.date <= iso(today), 'Ngày tất toán không hợp lệ.'); need(v >= P * .5 && v <= P * 2, 'Số tiền thực nhận lệch quá nhiều so với tiền gốc. Kiểm tra lại.');
  // Nhận ít hơn gốc khi ngân hàng thu lại lãi đã trả trước: ghi thẳng vào số tiền nhận, không tạo khoản chi.
  return { id: a.id, row: { closed: b.date, paid_to: b.date }, tx: () => [...(v > P ? [mv('in', b.date, v - P, a.id, 0, `Lãi ${a.name}`)] : []), mv('transfer', b.date, Math.max(P, v), a.id, to, `Tất toán ${a.name}`, v)] };
}
export function saveRenew(s, id, b, need, today) {
  const a = openBook(s, id, need), P = balances(s)[a.id]; need(a.matures <= iso(today), 'Sổ chưa đáo hạn.', 409); need(b.matures === a.matures, 'Sổ này vừa được cập nhật ở thiết bị khác.', 409);
  const v = cash(b.amount, need, 'Nhập số tiền lãi.'), all = b.how === 'goc_lai', r = { ...a, ...rateTerm(b, need), start: a.matures, matures: addMonths(a.matures, b.term), paid_to: a.matures }, d = a.matures, adv = r.pay === 'dau_ky' ? saveSched(r, P + (all ? v : 0))[0].amount : 0;
  const to = (!all && v) || adv ? bankOf(s, b.account_id, need, 'Chọn tài khoản nhận lãi.') : 0;
  return { id: a.id, row: { rate: r.rate, term: r.term, start: r.start, matures: r.matures, paid_to: r.paid_to }, tx: () => [...(v ? [mv('in', d, v, a.id, 0, `Lãi ${a.name}`)] : []), ...(v && !all ? [mv('transfer', d, v, a.id, to, `Nhận lãi ${a.name}`)] : []), ...(adv ? [mv('in', d, adv, a.id, 0, `Lãi ${a.name}`), mv('transfer', d, adv, a.id, to, `Nhận lãi ${a.name}`)] : [])] };
}
export const SAVE_OPS = { lai: saveInterest, tat: saveClose, tiep: saveRenew };
export const touchSave = (s, t) => s.accounts.some(a => isSave(a) && (a.id === t.account_id || a.id === t.to_account_id));
// Ảnh đại diện: trình duyệt đã thu nhỏ thành JPEG vuông, phải vừa một ô Google Sheets (50.000 ký tự).
export const photoOk = p => p === '' || (typeof p === 'string' && p.length <= 45000 && /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(p));
export const group = t => CATS[t.category]?.g;
export function sum(s, from, to, f) { // [from, to) theo chuỗi ngày ISO
  return s.tx.reduce((n, t) => isOk(t) && t.ts >= from && t.ts < to && f(t) ? n + t.vnd : n, 0);
}
export const isOut = t => t.type === 'out', isIn = t => t.type === 'in';
export const isLiving = t => isOut(t) && group(t) === 'song';

// Bình quân tháng của 3 tháng trọn vẹn gần nhất; chưa có thì lấy tổng ngân sách.
export function avgLiving(s, today, f = () => true) {
  let total = 0, n = 0;
  for (let i = 1; i <= 3; i++) {
    const a = iso(new Date(today.getFullYear(), today.getMonth() - i, 1)), b = iso(new Date(today.getFullYear(), today.getMonth() - i + 1, 1));
    if (s.tx.some(t => isOk(t) && t.ts >= a && t.ts < b)) { n++; total += sum(s, a, b, t => isLiving(t) && f(t)); }
  }
  return n ? total / n : Object.values(s.budgets).reduce((x, y) => x + y, 0);
}
export function targets(s, today) {
  const m = avgLiving(s, today);
  return { van_hanh: 3 * m, du_phong: 9 * m, nghia_vu: due(s, today, 90, b => ['nghiavu', 'dautu'].includes(CATS[b.category]?.g)) };
}
export function due(s, today, days, f = () => true) {
  const until = iso(addDays(today, days));
  return s.bills.filter(b => b.kind === 'out' && f(b)).reduce((n, b) => n + occurrences(b, until).length * b.amount, 0);
}

export function forecast(s, sc = {}, today = new Date(), n = 12) {
  const y = today.getFullYear(), m = today.getMonth();
  const months = Array.from({ length: n }, (_, i) => ({ key: monthKey(iso(new Date(y, m + i, 1))), in: 0, out: 0, items: [] }));
  const until = iso(new Date(y, m + n, 0)), base = y * 12 + m;
  const put = (i, kind, amount, name) => { if (amount && i >= 0 && i < n) { months[i][kind] += amount; months[i].items.push({ kind, amount, name }); } };
  for (const b of s.bills) for (const d of occurrences(b, until)) {
    let i = Math.max(0, +d.slice(0, 4) * 12 + +d.slice(5, 7) - 1 - base), amt = b.amount; // quá hạn -> dồn vào tháng này
    if (b.kind === 'in') {
      if (sc.firmOnly && !b.firm) continue;
      if (b.category === 'cotuc') { amt *= 1 - (sc.divCut || 0); i += sc.divDelay || 0; }
      if (b.category === 'chothue') { if (i < (sc.vacant || 0)) continue; amt *= 1 - (sc.rentCut || 0); }
    } else if (CATS[b.category]?.g === 'song') amt *= 1 + (sc.spend || 0);
    if (sc.sell && b.asset_id === sc.sell.id && i >= sc.sell.month) continue; // đã bán thì hết thu, hết chi
    put(i, b.kind, amt, b.name);
  }
  // Chi sinh hoạt không nằm trong lịch định kỳ (giao dịch gắn bill_id đã được tính ở trên).
  const rest = avgLiving(s, today, t => !t.bill_id) * (1 + (sc.spend || 0));
  const dim = new Date(y, m + 1, 0).getDate(), left = (dim - today.getDate()) / dim;
  for (let i = 0; i < n; i++) {
    put(i, 'out', rest * (i ? 1 : left), 'Chi sinh hoạt khác');
    put(i, 'out', i ? debts(s, sc.sell && i >= sc.sell.month ? sc.sell.id : 0) * (sc.rateUp || 0) / 12 : 0, 'Lãi vay tăng thêm');
  }
  for (const c of cards(s, today)) { // nợ thẻ trả vào tháng đến hạn
    const at = d => Math.max(0, +d.slice(0, 4) * 12 + +d.slice(5, 7) - 1 - base);
    put(at(c.lastDue), 'out', c.remain, `Thanh toán ${c.a.name}`); put(at(c.due), 'out', c.unbilled, `Thanh toán ${c.a.name}`);
  }
  const sb = balances(s); let back = 0;
  for (const a of saves(s)) for (const x of saveFlows(a, sb[a.id], until)) if (x.k !== 'nhap') { if (x.k === 'goc') back += x.amount; put(Math.max(0, +x.date.slice(0, 4) * 12 + +x.date.slice(5, 7) - 1 - base), 'in', x.amount, `${x.k === 'goc' ? 'Gốc' : 'Lãi'} ${a.name}`); }
  if (sc.shock) put(sc.shockMonth || 0, 'out', sc.shock, sc.shockName || 'Khoản phát sinh');
  if (sc.topup) put(1, 'out', sc.topup, 'Bổ sung tài sản bảo đảm');
  if (sc.sell) put(sc.sell.month, sc.sell.net >= 0 ? 'in' : 'out', Math.abs(sc.sell.net), 'Tiền ròng từ bán tài sản');
  let bal = liquid(s).total, low = null;
  const start = bal;
  for (const x of months) { bal += x.in - x.out; x.end = bal; if (!low || bal < low.end) low = x; }
  return { start, months, low, totalIn: months.reduce((a, x) => a + x.in, 0) - back, // gốc tiết kiệm trả về không phải thu nhập
    totalOut: months.reduce((a, x) => a + x.out, 0) };
}

export function metrics(s, today) {
  const l = liquid(s), f = forecast(s, {}, today), d90 = due(s, today, 90) + cardDebt(s), item = (k, c) => {
    const until = iso(new Date(today.getFullYear(), today.getMonth() + 12, 0));
    return s.bills.filter(b => b.kind === k && b.category === c).reduce((n, b) => n + occurrences(b, until).length * b.amount, 0);
  };
  const advances = s.tx.reduce((n, t) => !isOk(t) ? n : t.category === 'ungcty' && isOut(t) ? n + t.vnd : t.category === 'thuhoi' && isIn(t) ? n - t.vnd : n, 0);
  return {
    runway: f.totalOut ? l.total / (f.totalOut / 12) : null,
    cover90: d90 ? l.total / d90 : null,
    debt: f.totalIn ? item('out', 'novay') / f.totalIn : null,
    concentration: f.totalIn ? item('in', 'cotuc') / f.totalIn : null,
    advances: Math.max(0, advances), low: f.low, due90: d90,
  };
}

export function affordability(s, amount, today, monthIdx = 0) {
  const floor = s.settings.min_cash || 0;
  const run = p => forecast(s, { ...p, shock: (p.shock || 0) + amount, shockMonth: p.shock ? p.shockMonth : monthIdx }, today).low;
  const base = run(PRESETS.co_so), cautious = run(PRESETS.than_trong);
  const now = liquid(s).total - amount;
  const verdict = now < 0 || base.end < floor ? 'no' : cautious.end < floor ? 'wait' : 'yes';
  return { verdict, now, base, cautious, floor };
}

export function alerts(s, today) {
  const A = [], t0 = iso(today), m0 = t0.slice(0, 8) + '01', next = iso(new Date(today.getFullYear(), today.getMonth() + 1, 1));
  const add = (sev, title, text, view) => A.push({ sev, title, text, view });
  const pend = s.tx.filter(t => t.status === 'pending');
  if (pend.length) add('warn', `${pend.length} khoản chờ duyệt`, { vnd: pend.reduce((n, t) => n + t.vnd, 0), tpl: 'Tổng cộng {v}.' }, 'tx');
  const late = s.bills.filter(b => b.due < t0);
  if (late.length) add('bad', `${late.length} khoản đã quá hạn`, { vnd: late.reduce((n, b) => n + b.amount, 0), tpl: late.map(b => b.name).join(', ') + '. Tổng {v}.' }, 'bills');
  const bal = balances(s), dm = d => `${+d.slice(8)}/${+d.slice(5, 7)}`;
  for (const c of cards(s, today)) {
    const n = c.a.name, days = Math.round((parse(c.lastDue) - parse(t0)) / 864e5), from = s.accounts.find(a => a.id === c.a.pay_from);
    if (c.remain > 0) {
      if (c.pending >= c.remain) add('info', `${n}: khoản trả thẻ đang chờ duyệt`, { vnd: c.pending, tpl: `{v}, hạn ${dm(c.lastDue)}.` }, 'tx');
      else if (c.late) add('bad', `${n}: quá hạn thanh toán`, { vnd: c.remain, tpl: `Còn phải trả {v}, hạn ${dm(c.lastDue)}. Trả ngay để giảm lãi và phí phạt.` }, 'bills');
      else add(days <= 7 ? 'warn' : 'info', days === 0 ? `${n}: hôm nay là hạn thanh toán` : days <= 7 ? `${n}: còn ${days} ngày đến hạn thanh toán` : `${n}: đã chốt sao kê ngày ${dm(c.last)}`, { vnd: c.remain, tpl: `Cần trả {v} trước ngày ${dm(c.lastDue)}.` }, 'bills');
      if (days <= 10 && from && from.currency === 'VND' && bal[from.id] < c.remain) add('bad', `${from.name} không đủ tiền trả ${n}`, { vnd: c.remain - bal[from.id], tpl: 'Cần chuyển thêm {v} vào tài khoản này.' }, 'bills');
    }
    const left = Math.round((parse(c.close) - parse(t0)) / 864e5);
    if (left <= 3 && c.unbilled > 0) add('info', `${n}: ${left ? `còn ${left} ngày nữa` : 'hôm nay'} chốt sao kê`, { vnd: c.unbilled, tpl: `Kỳ này đã chi {v}, hạn trả ${dm(c.due)}.` }, 'bills');
    if (c.used >= .8) add(c.used > 1 ? 'bad' : 'warn', `${n}: đã dùng ${Math.round(c.used * 100)}% hạn mức`, { vnd: Math.abs(c.left), tpl: c.left < 0 ? 'Vượt hạn mức {v}.' : 'Còn dùng được {v}.' }, 'bills');
  }
  for (const a of saves(s)) {
    const i = saveInfo(s, a, today, bal), n = a.name;
    if (i.matured) add('warn', `${n}: ${i.left ? 'đã' : 'hôm nay'} đáo hạn`, { vnd: i.receive, tpl: 'Gốc và lãi {v}. Ghi nhận tất toán hoặc gửi tiếp.' }, 'save');
    else if (i.left <= 10) add('warn', `${n}: còn ${i.left} ngày đáo hạn`, { vnd: i.P + i.owed, tpl: `Gốc và lãi {v}, ngày ${dm(a.matures)}. Quyết định gửi tiếp hay rút.` }, 'save');
    if (i.payable) add('info', `${n}: đến kỳ nhận lãi`, { vnd: i.payable.amount, tpl: `Lãi dự kiến {v}, ngày ${dm(i.payable.date)}.` }, 'save');
  }
  const floor = s.settings.min_cash || 0, f = forecast(s, {}, today), c = forecast(s, PRESETS.than_trong, today);
  if (f.low.end < floor) add('bad', 'Dự báo xuống dưới mức sàn', { vnd: f.low.end, tpl: `Tháng ${label(f.low.key)} chỉ còn {v}, kể cả khi thu đúng lịch.` }, 'forecast');
  else if (c.low.end < floor) add('warn', 'Kịch bản thận trọng xuống dưới mức sàn', { vnd: c.low.end, tpl: `Nếu cổ tức chậm, tháng ${label(c.low.key)} còn {v}.` }, 'forecast');
  for (const [k, lim] of Object.entries(s.budgets)) {
    const used = sum(s, m0, next, t => isOut(t) && t.category === k);
    if (lim && used >= lim * .9) add(used > lim ? 'bad' : 'warn', `${CATS[k].n}: ${Math.round(used / lim * 100)}% ngân sách tháng`, { vnd: Math.abs(lim - used), tpl: used > lim ? 'Vượt {v}.' : 'Còn {v}.' }, 'plan');
  }
  const un = s.tx.filter(t => isOk(t) && t.category === 'chuaro').length;
  if (un) add('info', `${un} giao dịch chưa phân loại`, { tpl: 'Chọn nhóm để báo cáo chính xác.' }, 'tx');
  const M = metrics(s, today);
  if (M.concentration > .6) add('info', `${Math.round(M.concentration * 100)}% thu nhập 12 tháng tới là cổ tức`, { tpl: 'Phụ thuộc một nguồn. Nên giữ dự phòng dày hơn.' }, 'forecast');
  if (M.advances > 0) add('info', 'Công ty còn nợ Chủ tịch', { vnd: M.advances, tpl: 'Khoản ứng chi hộ chưa hoàn: {v}.' }, 'tx');
  const soon = (d, n) => d && d <= iso(addDays(today, n)), when = d => d < t0 ? 'đã hết hạn' : 'sắp hết hạn';
  for (const a of held(s)) {
    const l = ltv(a, s.rates), d = k => a[k].split('-').reverse().join('/');
    if (a.pledged && a.loan > 0 && l > (a.ltv_max || 70) / 100) add('bad', `${a.code}: vay vượt tỷ lệ cho phép`, { tpl: `Dư nợ bằng ${Math.round(l * 100)}% giá trị, mức tối đa ${a.ltv_max || 70}%. Ngân hàng có thể yêu cầu bổ sung.` }, 'assets');
    if (a.pledged && a.loan > 0 && soon(a.loan_due, 90)) add('warn', `${a.code}: khoản vay thế chấp sắp đáo hạn`, { vnd: a.loan, tpl: `Dư nợ {v}, đến hạn ${d('loan_due')}.` }, 'assets');
    if (soon(a.ins_until, 60)) add('warn', `${a.code}: bảo hiểm ${when(a.ins_until)}`, { tpl: `${a.name}, ngày ${d('ins_until')}.` }, 'assets');
    if (soon(a.lease_until, 90)) add('warn', `${a.code}: hợp đồng thuê ${when(a.lease_until)}`, { tpl: `${a.name}, ngày ${d('lease_until')}. Nên chốt gia hạn sớm.` }, 'assets');
  }
  const old = held(s).filter(a => a.valued_at && !(a.type === 'vang' && a.auto_price) && a.valued_at < iso(addDays(today, -180)));
  if (old.length) add('info', `${old.length} tài sản chưa định giá lại quá 6 tháng`, { tpl: old.map(a => a.code).join(', ') + '.' }, 'assets');
  const gone = (s.assets || []).filter(a => a.status === 'da_ban' && s.bills.some(b => b.asset_id === a.id));
  if (gone.length) add('warn', 'Tài sản đã bán vẫn còn khoản định kỳ', { tpl: gone.map(a => a.code).join(', ') + '. Xoá các khoản này để dự báo đúng.' }, 'bills');
  const L = liquid(s), T = targets(s, today);
  if (L.by.nghia_vu < T.nghia_vu) add('warn', 'Túi Nghĩa vụ đang thiếu', { vnd: T.nghia_vu - L.by.nghia_vu, tpl: 'Cần bổ sung {v} cho thuế, nợ và góp vốn trong 90 ngày tới.' }, 'plan');
  if (T.van_hanh && L.by.van_hanh > T.van_hanh * 1.5) add('info', 'Tiền nhàn rỗi ở túi Vận hành', { vnd: L.by.van_hanh - T.van_hanh, tpl: 'Có thể chuyển {v} sang túi sinh lãi.' }, 'plan');
  const rank = { bad: 0, warn: 1, info: 2 };
  return A.sort((a, b) => rank[a.sev] - rank[b.sev]);
}
export const label = k => `${+k.slice(5, 7)}/${k.slice(0, 4)}`;

// "1,5 tỷ", "500 triệu", "2 tỷ 300 triệu", "20.000.000"
export function parseMoney(text) {
  const t = deburr(text); let n = 0, hit = false;
  for (const m of t.matchAll(/(\d+(?:[.,]\d+)*)\s*(ty|trieu|tr|nghin|ngan|k)\b/g)) {
    hit = true; n += parseFloat(m[1].replace(',', '.')) * { ty: 1e9, trieu: 1e6, tr: 1e6, nghin: 1e3, ngan: 1e3, k: 1e3 }[m[2]];
  }
  if (hit) return Math.round(n);
  const m = t.match(/\d{1,3}(?:[.,]\d{3})+|\d{5,}/);
  return m ? +m[0].replace(/[.,]/g, '') : null;
}

const RULES = [['luong', /\b(luong|thu lao)\b/, 'in'], ['cotuc', /co tuc|loi nhuan/, 'in'], ['chothue', /tien thue|thue nha|thue mat bang|thue van phong/, 'in'], ['laigui', /\blai\b|tat toan/, 'in'], ['thuhoi', /hoan ung/, 'in'],
  ['thue', /nop thue|thue tncn|kho bac|cuc thue/, 'out'], ['novay', /tra no|khoan vay|goc lai|thu no/, 'out'], ['giaoduc', /hoc phi|truong|school/, 'out'], ['suckhoe', /benh vien|bao hiem|phong kham|hospital/, 'out'],
  ['dulich', /vietnam airlines|vietjet|khach san|hotel|resort|booking|agoda/, 'out'], ['xe', /xang|petrolimex|garage|bao duong|grab|dang kiem/, 'out'], ['nhansu', /luong (tai xe|lai xe|giup viec|bao ve|tro ly)/, 'out'],
  ['nhacua', /evn|tien dien|tien nuoc|phi quan ly|internet|sua nha/, 'out'], ['gopvon', /gop von|mua co phan/, 'out'], ['ungcty', /tam ung cong ty|ung cong ty|chi ho cong ty/, 'out'], ['giadinh', /sieu thi|winmart|an gi|annam/, 'out']];
export function classify(content, type) {
  const t = deburr(content);
  return RULES.find(([, re, k]) => k === type && re.test(t))?.[0] || 'chuaro';
}

/* ---------- Tài sản ---------- */
export const ATYPES = {
  bds:      { n: 'Bất động sản', p: 'BDS', ic: 'building', c: 'var(--c2)' },
  vang:     { n: 'Vàng & kim loại quý', p: 'VANG', ic: 'coins', c: 'var(--c4)' },
  cophan:   { n: 'Cổ phần, vốn góp', p: 'CP', ic: 'briefcase', c: 'var(--c3)' },
  taichinh: { n: 'Chứng khoán, trái phiếu, quỹ', p: 'TC', ic: 'chart', c: 'var(--c5)' },
  khac:     { n: 'Xe, sưu tầm, khác', p: 'TS', ic: 'star', c: 'var(--c6)' },
};
export const ASTATUS = { dang_giu: 'Đang giữ', dang_ban: 'Đang rao bán', da_ban: 'Đã bán' };
export const APRESETS = {
  bds: { n: 'Bất động sản đóng băng', d: 'Giá bất động sản giảm 30%, mất tiền thuê 6 tháng, lãi vay tăng 2 điểm.', bds: -.3, vacant: 6, rateUp: .02 },
  kep: { n: 'Khủng hoảng kép', d: 'Bất động sản giảm 30%, cổ phần và chứng khoán giảm 40%, vàng tăng 10%, mất tiền thuê 6 tháng, không có cổ tức, lãi vay tăng 3 điểm.', bds: -.3, ck: -.4, vang: .1, vacant: 6, divCut: 1, rateUp: .03 },
  ban: { n: 'Bán để giảm nợ', d: 'Bán tài sản đang thế chấp có dư nợ lớn nhất sau 3 tháng, chấp nhận thấp hơn định giá 10%.', sellId: 'auto', sellMonth: 3, sellCut: .1 },
};
export const held = s => (s.assets || []).filter(a => a.status !== 'da_ban');
export const goldLuong = r => r?.gold && r.fx?.USD ? r.gold * r.fx.USD * 37.5 / 31.1034768 : 0; // giá thế giới, đồng/lượng
export const assetValue = (a, r) => a.type === 'vang' && a.auto_price && goldLuong(r) ? Math.round(a.qty * goldLuong(r)) : a.value || 0; // 100% tài sản
export const assetOwn = (a, r) => assetValue(a, r) * (a.share ?? 100) / 100;
export const ltv = (a, r) => { const v = assetValue(a, r); return a.pledged && a.loan > 0 ? (v ? a.loan / v : Infinity) : 0; };
export const debts = (s, except = 0) => (s.settings.loan_principal || 0) + held(s).reduce((n, a) => a.pledged && a.id !== except ? n + (a.loan || 0) : n, 0);
export function wealth(s) {
  const by = Object.fromEntries(Object.keys(ATYPES).map(k => [k, 0])), cash = liquid(s).total;
  for (const a of held(s)) by[a.type] += assetOwn(a, s.rates);
  const assets = Object.values(by).reduce((x, y) => x + y, 0), card = cardDebt(s), debt = debts(s) + card, save = saveTotal(s);
  return { cash, save, by, assets, card, debt, net: cash + save + assets - debt };
}
// Dòng tiền của một tài sản: 12 tháng đã qua theo giao dịch, 12 tháng tới theo lịch tiền.
export function assetFlow(s, id, today) {
  const from = iso(new Date(today.getFullYear() - 1, today.getMonth(), today.getDate() + 1)), to = iso(addDays(today, 1)), until = iso(new Date(today.getFullYear() + 1, today.getMonth(), today.getDate()));
  const mk = () => ({ in: 0, run: 0, debt: 0, invest: 0 }), past = mk(), next = mk();
  const put = (o, kind, cat, v) => { o[kind === 'in' ? 'in' : cat === 'novay' ? 'debt' : cat === 'gopvon' ? 'invest' : 'run'] += v; };
  for (const t of s.tx) if (t.asset_id === id && isOk(t) && t.type !== 'transfer' && t.category !== 'thoaivon' && t.ts >= from && t.ts < to) put(past, t.type, t.category, t.vnd);
  for (const b of s.bills) if (b.asset_id === id) put(next, b.kind, b.category, b.amount * occurrences(b, until).length);
  for (const o of [past, next]) o.net = o.in - o.run - o.debt;
  return { past, next };
}
export function saleTax(a, price) { // Luật 109/2025/QH15, cá nhân cư trú; vàng chờ quy định của Chính phủ
  if (a.type === 'bds') return price * .02;
  if (a.type === 'cophan') return a.cost ? Math.max(0, price - a.cost) * .2 : price * .02;
  return a.type === 'taichinh' ? price * .001 : 0;
}
export function assetPlan(s, sc = {}, today = new Date()) {
  const f = t => 1 + (sc[{ bds: 'bds', vang: 'vang', cophan: 'ck', taichinh: 'ck' }[t]] || 0), list = held(s);
  const pick = sc.sellId === 'auto' ? list.filter(a => a.pledged && a.loan > 0).sort((a, b) => b.loan - a.loan)[0] : list.find(a => a.id === +sc.sellId);
  const rows = list.map(a => { const before = assetValue(a, s.rates), after = before * f(a.type), loan = a.pledged ? a.loan || 0 : 0; return { a, before, after, loan, ltv: loan ? loan / after : 0, topup: loan && a !== pick ? Math.max(0, loan - after * (a.ltv_max || 70) / 100) : 0 }; });
  let sale = null;
  if (pick) {
    const r = rows.find(x => x.a === pick), sh = (pick.share ?? 100) / 100, full = r.after * (1 - (sc.sellCut || 0)), price = full * sh, tax = saleTax(pick, full) * sh, fee = price * (sc.fee ?? .01);
    sale = { a: pick, price, tax, fee, loan: r.loan, net: price - tax - fee - r.loan, month: sc.sellMonth || 0 };
  }
  const topup = rows.reduce((n, r) => n + r.topup, 0);
  const fc = forecast(s, { divCut: sc.divCut, vacant: sc.vacant, rateUp: sc.rateUp, topup, sell: sale && { id: pick.id, month: sale.month, net: sale.net } }, today);
  const w = wealth(s), assets = rows.reduce((n, r) => n + (sale && r.a === pick ? 0 : r.after * (r.a.share ?? 100) / 100), 0);
  return { rows, sale, topup, fc, before: w.net, after: w.cash + w.save + assets - w.card - debts(s, sale ? pick.id : 0) + (sale ? sale.net : 0) };
}
