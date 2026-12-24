// Tạo mã QR ngay trên máy (kiểu byte, mức sửa lỗi M, tối đa 180 ký tự). Không gửi đường dẫn ra dịch vụ ngoài.
const EC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22], BL = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5], TOTAL = [0, 26, 44, 70, 100, 134, 172, 196, 242, 292];
const mul = (a, b) => { let r = 0; for (; b; b >>= 1) { if (b & 1) r ^= a; a = a << 1 ^ (a > 127 ? 0x11d : 0); } return r; };
function remainder(data, n) { // mã sửa lỗi Reed-Solomon
  let g = [1]; for (let i = 0, r = 1; i < n; i++, r = mul(r, 2)) g = [...g, 0].map((c, k) => c ^ (k ? mul(g[k - 1], r) : 0));
  const out = [...data, ...Array(n).fill(0)]; for (let i = 0; i < data.length; i++) { const f = out[i]; g.forEach((c, k) => { out[i + k] ^= mul(c, f); }); } return out.slice(data.length);
}
const bch = (v, poly, n) => { let r = v << n; const top = Math.floor(Math.log2(poly)); while (r && Math.floor(Math.log2(r)) >= top) r ^= poly << Math.floor(Math.log2(r)) - top; return v << n | r; };
const MASK = [(r, c) => (r + c) % 2, r => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2, (r, c) => r * c % 2 + r * c % 3, (r, c) => (r * c % 2 + r * c % 3) % 2, (r, c) => ((r + c) % 2 + r * c % 3) % 2];
function score(m) {
  const n = m.length; let s = 0, dark = 0;
  for (const g of [m, m.map((_, i) => m.map(r => r[i]))]) for (const r of g) { const t = r.join(''); for (const x of t.match(/0{5,}|1{5,}/g) || []) s += x.length - 2; for (let i = 0; i + 11 <= n; i++) if (/^(10111010000|00001011101)/.test(t.slice(i, i + 11))) s += 40; }
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { dark += m[r][c]; if (r && c && m[r][c] === m[r - 1][c] && m[r][c] === m[r][c - 1] && m[r][c] === m[r - 1][c - 1]) s += 3; }
  return s + Math.floor(Math.abs(dark * 20 / (n * n) - 10)) * 10;
}
// Trả về lưới 0/1, chưa gồm viền trắng 4 ô.
export function qr(text) {
  const b = [...new TextEncoder().encode(text)], v = TOTAL.findIndex((t, i) => i && t - EC[i] * BL[i] >= b.length + 2); if (v < 1) throw new Error('Đường dẫn quá dài để tạo mã QR.');
  const cap = TOTAL[v] - EC[v] * BL[v], n = 17 + 4 * v, bits = '0100' + b.length.toString(2).padStart(8, '0') + b.map(x => x.toString(2).padStart(8, '0')).join('') + '0000';
  const data = bits.match(/.{8}/g).map(x => parseInt(x, 2)); for (let i = 0; data.length < cap; i++) data.push(i % 2 ? 17 : 236);
  const blocks = []; for (let i = 0, p = 0; i < BL[v]; i++) { const len = Math.floor(cap / BL[v]) + (i >= BL[v] - cap % BL[v] ? 1 : 0); blocks.push(data.slice(p, p += len)); }
  const mix = a => Array.from({ length: Math.max(...a.map(x => x.length)) }, (_, i) => a.map(x => x[i])).flat().filter(x => x !== undefined);
  const stream = [...mix(blocks), ...mix(blocks.map(x => remainder(x, EC[v])))].map(x => x.toString(2).padStart(8, '0')).join('');
  const m = Array.from({ length: n }, () => Array(n).fill(null)), set = (r, c, x) => { if (r >= 0 && c >= 0 && r < n && c < n) m[r][c] = +x; };
  for (const [R, C] of [[0, 0], [0, n - 7], [n - 7, 0]]) for (let r = -1; r < 8; r++) for (let c = -1; c < 8; c++) { const d = Math.max(Math.abs(r - 3), Math.abs(c - 3)); set(R + r, C + c, d !== 2 && d < 4); }
  const at = v < 2 ? [] : v < 7 ? [6, 4 * v + 10] : [6, 2 * v + 8, 4 * v + 10];
  for (const R of at) for (const C of at) if (m[R][C] === null) for (let r = -2; r < 3; r++) for (let c = -2; c < 3; c++) set(R + r, C + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
  for (let i = 8; i < n - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  if (v > 6) { const w = bch(v, 0x1f25, 12); for (let i = 0; i < 18; i++) { const x = w >> i & 1; set(Math.floor(i / 3), n - 11 + i % 3, x); set(n - 11 + i % 3, Math.floor(i / 3), x); } }
  const info = (g, k) => { const w = bch(k, 0x537, 10) ^ 0x5412; for (let i = 0; i < 15; i++) { const x = w >> i & 1; g[i < 6 ? i : i < 8 ? i + 1 : n - 15 + i][8] = x; g[8][i < 8 ? n - 1 - i : i < 9 ? 7 : 14 - i] = x; } g[n - 8][8] = 1; };
  info(m, 0); const free = m.map(r => r.map(x => x === null)); let i = 0;
  for (let c = n - 1, up = true; c > 0; c -= 2, up = !up) { if (c === 6) c--; for (let k = 0; k < n; k++) for (const x of [c, c - 1]) { const r = up ? n - 1 - k : k; if (free[r][x]) m[r][x] = +(stream[i++] || 0); } }
  return MASK.map((f, k) => { const g = m.map((r, y) => r.map((x, z) => free[y][z] ? x ^ (f(y, z) === 0 ? 1 : 0) : x)); info(g, k); return [score(g), g]; }).reduce((a, b) => b[0] < a[0] ? b : a)[1];
}
