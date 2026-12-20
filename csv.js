// Đọc sao kê CSV của các ngân hàng: tự nhận dấu phân cách, dòng tiêu đề, cột ghi nợ/ghi có.
import { deburr, pad } from './finance.js';
export function rowsOf(text) {
  text = text.replace(/^\uFEFF/, '');
  const head = text.split('\n').slice(0, 15).join('\n'), sep = [';', '\t', ','].map(c => [c, head.split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
  const out = [[]]; let cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === sep) { out.at(-1).push(cell.trim()); cell = ''; }
    else if (c === '\n') { out.at(-1).push(cell.trim()); cell = ''; out.push([]); }
    else if (c !== '\r') cell += c;
  }
  out.at(-1).push(cell.trim());
  return out.filter(r => r.some(Boolean));
}
export function amountOf(s) {
  let t = String(s || '').replace(/[^\d.,()-]/g, ''); if (!/\d/.test(t)) return 0;
  const neg = /^[-(]/.test(t); t = t.replace(/[()-]/g, '');
  const dec = /[.,](\d{1,2})$/.exec(t);
  const n = dec ? +(t.slice(0, dec.index).replace(/[.,]/g, '') + '.' + dec[1]) : +t.replace(/[.,]/g, '');
  return neg ? -n : n;
}
export function dateOf(s) {
  let m = /(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s), y, mo, d;
  if (m) [, y, mo, d] = m; else { m = /(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/.exec(s); if (!m) return null; [, d, mo, y] = m; }
  if (+mo > 12 || +d > 31) return null;
  const t = /(\d{1,2}):(\d{2})/.exec(s);
  return `${y}-${pad(+mo)}-${pad(+d)}T${t ? pad(+t[1]) + ':' + t[2] : '00:00'}`;
}
export function parseStatement(text) {
  const rows = rowsOf(text), find = (r, re) => r.findIndex(c => re.test(deburr(c)));
  for (let i = 0; i < Math.min(rows.length, 40); i++) {
    const r = rows[i], c = { d: find(r, /ngay|date/), no: find(r, /ghi no|debit|rut|tien ra/), co: find(r, /ghi co|credit|tien vao/), st: find(r, /so tien|amount|phat sinh/), nd: find(r, /noi dung|dien giai|mo ta|description|content|remark/) };
    if (c.d < 0 || (c.st < 0 && (c.no < 0 || c.co < 0))) continue;
    const out = []; let skipped = 0;
    for (const x of rows.slice(i + 1)) {
      const ts = dateOf(x[c.d] || ''), amount = c.no >= 0 && c.co >= 0 ? Math.abs(amountOf(x[c.co])) - Math.abs(amountOf(x[c.no])) : amountOf(x[c.st]);
      if (ts && amount) out.push({ ts, amount, content: x[c.nd] || '' }); else skipped++;
    }
    return { rows: out, skipped };
  }
  return null;
}
