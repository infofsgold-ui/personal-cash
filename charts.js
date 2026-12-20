// Biểu đồ SVG thuần. Mỗi hàm vẽ vào phần tử el theo đúng bề rộng thật, nên chữ không bị co giãn.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const niceStep = v => { const p = 10 ** Math.floor(Math.log10(v || 1)), r = v / p; return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 5 ? 5 : 10) * p; };
function hover(el, n, at, show, start) {
  const svg = el.querySelector('svg'); let i = start;
  const go = k => { i = Math.max(0, Math.min(n - 1, k)); show(i); };
  const pt = e => go(at(e.clientX - svg.getBoundingClientRect().left));
  svg.addEventListener('pointermove', pt); svg.addEventListener('pointerdown', pt);
  svg.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(i + d); } });
  go(start);
}
function tip(el, x, y, w, html) {
  const t = el.querySelector('.tip'); t.innerHTML = html;
  t.style.left = Math.max(0, Math.min(w - t.offsetWidth, x - t.offsetWidth / 2)) + 'px'; t.style.top = Math.max(0, y - t.offsetHeight - 12) + 'px';
}
export function dots(el, data, fmt) {
  const w = el.clientWidth, H = 270, top = 74, base = H - 26, n = data.length, slot = w / n, max = Math.max(...data.map(d => d.v), 1);
  const gap = Math.max(8, Math.min(12, slot)), rows = Math.floor((base - top) / gap), step = niceStep(max / rows), r = Math.min(3.6, gap * .33);
  const cols = slot >= 22 ? 2 : 1, every = Math.ceil(44 / slot); // cột rộng thì vẽ hai hàng chấm, mỗi hàng chấm = một bước giá trị
  let s = '';
  data.forEach((d, i) => {
    const k = d.v > 0 ? Math.max(1, Math.round(d.v / step)) : 0, cx = slot * (i + .5);
    s += `<g data-i="${i}" fill="var(--dot)">`;
    for (let j = 0; j < k; j++) for (let c = 0; c < cols; c++) s += `<circle cx="${(cx + (c - (cols - 1) / 2) * gap).toFixed(1)}" cy="${base - r - j * gap}" r="${r}"/>`;
    s += '</g>';
    if ((n - 1 - i) % every === 0) s += `<text x="${i === n - 1 ? w : cx}" y="${H - 5}" text-anchor="${i === n - 1 ? 'end' : 'middle'}">${esc(d.l)}</text>`;
  });
  el.innerHTML = `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" role="img" tabindex="0" aria-label="Biểu đồ chấm, dùng phím mũi tên để xem từng cột"><line x1="0" x2="${w}" y1="${base + 3}" y2="${base + 3}" stroke="var(--line)"/>${s}</svg><div class="tip"></div>`;
  const peak = data.reduce((m, d, i) => d.v > data[m].v ? i : m, 0);
  hover(el, n, x => Math.floor(x / slot), i => {
    el.querySelectorAll('g[data-i]').forEach(g => g.setAttribute('fill', +g.dataset.i === i ? 'var(--dot-on)' : 'var(--dot)'));
    const k = data[i].v > 0 ? Math.max(1, Math.round(data[i].v / step)) : 0;
    tip(el, slot * (i + .5), base - k * gap, w, `<b>${fmt(data[i].v)}</b>${esc(data[i].t || data[i].l)}`);
  }, peak);
  return step;
}
function scaleY(lo, hi, top, base, fmt, w, left) {
  const st = niceStep((hi - lo) / 4 || 1), a = Math.floor(lo / st) * st, b = Math.ceil(hi / st) * st, y = v => base - (v - a) / (b - a || 1) * (base - top);
  let g = ''; for (let v = a; v <= b + st / 2; v += st) g += `<line x1="${left}" x2="${w}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="0" y="${y(v) + 4}">${fmt(v)}</text>`;
  return [y, g];
}
export function lines(el, series, labels, floor, fmt) {
  const w = el.clientWidth, H = 290, L = 58, top = 66, base = H - 26, n = labels.length, all = series.flatMap(s => s.v).concat(floor || 0);
  const [y, g] = scaleY(Math.min(0, ...all), Math.max(...all), top, base, fmt, w, L), x = i => L + 8 + i * (w - L - 18) / (n - 1), every = Math.ceil(48 / ((w - L) / n));
  el.innerHTML = `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" role="img" tabindex="0" aria-label="Số dư cuối tháng dự báo, dùng phím mũi tên để xem từng tháng">${g}
  ${labels.map((l, i) => i % every ? '' : `<text x="${i === n - 1 ? w : x(i)}" y="${H - 5}" text-anchor="${i === n - 1 ? 'end' : 'middle'}">${esc(l)}</text>`).join('')}
  ${floor ? `<line x1="${L}" x2="${w}" y1="${y(floor)}" y2="${y(floor)}" stroke="var(--ink2)" stroke-width="1.5" stroke-dasharray="6 4"/><text x="${w}" y="${y(floor) - 6}" text-anchor="end">Mức sàn ${fmt(floor)}</text>` : ''}
  <line class="cr" y1="${top}" y2="${base}" stroke="var(--ink2)" stroke-opacity=".5"/>
  ${series.map(s => `<path d="M${s.v.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('L')}" fill="none" stroke="${s.c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}
  ${series.map(s => `<circle class="pt" r="5" fill="${s.c}" stroke="var(--card)" stroke-width="2"/>`).join('')}</svg><div class="tip"></div>`;
  const pts = el.querySelectorAll('.pt'), cr = el.querySelector('.cr'), low = series.at(-1).v.reduce((m, v, i, a) => v < a[m] ? i : m, 0);
  hover(el, n, px => Math.round((px - L - 8) / ((w - L - 18) / (n - 1))), i => {
    cr.setAttribute('x1', x(i)); cr.setAttribute('x2', x(i));
    series.forEach((s, k) => { pts[k].setAttribute('cx', x(i)); pts[k].setAttribute('cy', y(s.v[i])); });
    tip(el, x(i), top + 4, w, `Cuối tháng ${esc(labels[i])}${series.map(s => `<br>${esc(s.n)}: <strong>${fmt(s.v[i])}</strong>`).join('')}`);
  }, low);
}
export function pairs(el, data, fmt) { // thu và chi theo tháng
  const w = el.clientWidth, H = 270, L = 58, top = 70, base = H - 26, n = data.length, slot = (w - L) / n, bw = Math.min(18, slot * .36), every = Math.ceil(40 / slot);
  const [y, g] = scaleY(0, Math.max(...data.flatMap(d => [d.in, d.out]), 1), top, base, fmt, w, L);
  const bar = (x, v, c) => { const h = Math.max(v > 0 ? 2 : 0, base - y(v)), r = Math.min(4, h); return h ? `<path d="M${x},${base}v${-(h - r)}q0,${-r} ${r},${-r}h${bw - 2 * r}q${r},0 ${r},${r}v${h - r}z" fill="${c}"/>` : ''; };
  el.innerHTML = `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" role="img" tabindex="0" aria-label="Thu và chi theo tháng">${g}<rect class="hl" y="${top}" width="${slot}" height="${base - top}" fill="var(--ink)" opacity=".06"/>${data.map((d, i) => { const c = L + slot * (i + .5); return bar(c - bw - 1, d.in, 'var(--c3)') + bar(c + 1, d.out, 'var(--c2)') + ((n - 1 - i) % every ? '' : `<text x="${c}" y="${H - 5}" text-anchor="middle">${esc(d.l)}</text>`); }).join('')}</svg><div class="tip"></div>`;
  const hl = el.querySelector('.hl');
  hover(el, n, px => Math.floor((px - L) / slot), i => { hl.setAttribute('x', L + slot * i); const d = data[i]; tip(el, L + slot * (i + .5), top + 4, w, `Tháng ${esc(d.l)}<br>Thu <strong>${fmt(d.in)}</strong> · Chi <strong>${fmt(d.out)}</strong><br>Ròng <strong>${fmt(d.in - d.out)}</strong>`); }, n - 1);
}
export function donut(parts, center, sub) {
  const tot = parts.reduce((a, p) => a + p.v, 0) || 1, R = 62, C = 2 * Math.PI * R; let o = 0;
  return `<svg viewBox="0 0 170 170" width="180" height="180" role="img" aria-label="${esc(parts.map(p => `${p.n} ${Math.round(p.v / tot * 100)}%`).join(', '))}" style="flex:none"><g transform="rotate(-90 85 85)" fill="none" stroke-width="20"><circle cx="85" cy="85" r="${R}" stroke="var(--track)"/>${parts.filter(p => p.v > 0).map(p => { const len = p.v / tot * C, s = `<circle cx="85" cy="85" r="${R}" stroke="${p.c}" stroke-dasharray="${Math.max(1, len - (len < C - 3 ? 2.5 : 0))} ${C}" stroke-dashoffset="${-o}"><title>${esc(p.n)}</title></circle>`; o += len; return s; }).join('')}</g><text x="85" y="86" text-anchor="middle" style="font-size:19px;font-weight:600;fill:var(--ink)">${esc(center)}</text><text x="85" y="104" text-anchor="middle" style="font-size:12px;fill:var(--ink2)">${esc(sub)}</text></svg>`;
}
