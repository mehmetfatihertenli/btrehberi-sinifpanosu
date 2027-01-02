/* Kâğıt: A4 çıktı sayfaları ve boyanmış kâğıdın okunması. Ölçüler mm. Baskı ile okuma aynı sayıları kullanır. */
(function () {
'use strict';
const EK = {};   // kagit2.js'teki çalışma türleri buraya eklenir
const KOK = document.currentScript.src.replace(/[^/]*$/, '');
const PW = 297, PH = 210, M = 18, MARK = [[8, 8], [271, 8], [8, 184], [271, 184]];
const B = { x: 20.5, y: 32, w: 256, h: 144 };              // çalışma alanı
const KIM = { x: 203, y: 9, u: 4, n: 16 };                  // kâğıdın kimliği, 16 kare
const LEJ = i => ({ x: 31 + i * 47, y: 184.5, w: 17, h: 14 });   // renk anahtarı kutuları
const INK = '#0f1b3d', SOLUK = '#b4bccb', K = 4;            // okurken 1 mm = 4 nokta

/* ---------- Köşe işaretleri ---------- */
const rot = c => { let r = 0; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (c >> (y * 4 + x) & 1) r |= 1 << (x * 4 + 3 - y); return r; };
const bits = v => { let n = 0; while (v) { v &= v - 1; n++; } return n; };
const CODES = (() => {
  const out = []; let s = 777;
  while (out.length < 4) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; const c = s >>> 16, n = bits(c); if (n < 6 || n > 10) continue; const r = [c]; for (let i = 0; i < 3; i++) r.push(rot(r[i])); if (r.slice(1).some(v => bits(v ^ c) < 6) || out.some(o => r.some(v => bits(v ^ o) < 6))) continue; out.push(c); }
  return out;
})();
function solve(A, b) {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    if (Math.abs(A[p][i]) < 1e-12) return null;
    [A[i], A[p]] = [A[p], A[i]];[b[i], b[p]] = [b[p], b[i]];
    for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; }
  }
  for (let i = n - 1; i >= 0; i--) { for (let c = i + 1; c < n; c++) b[i] -= A[i][c] * b[c]; b[i] /= A[i][i]; }
  return b;
}
function fitH(src, dst, sa = 300, sb = 1000) {   // en küçük kareler, src -> dst
  const A = Array.from({ length: 8 }, () => new Float64Array(8)), b = new Float64Array(8);
  const add = (r, v) => { for (let i = 0; i < 8; i++) { b[i] += r[i] * v; for (let j = 0; j < 8; j++) A[i][j] += r[i] * r[j]; } };
  src.forEach(([x, y], i) => { x /= sa; y /= sa; const u = dst[i][0] / sb, v = dst[i][1] / sb; add([x, y, 1, 0, 0, 0, -u * x, -u * y], u); add([0, 0, 0, x, y, 1, -v * x, -v * y], v); });
  const h = solve(A, b); if (!h) return null;
  return [h[0] * sb / sa, h[1] * sb / sa, h[2] * sb, h[3] * sb / sa, h[4] * sb / sa, h[5] * sb, h[6] / sa, h[7] / sa, 1];
}
const map = (H, x, y) => { const w = H[6] * x + H[7] * y + H[8]; return [(H[0] * x + H[1] * y + H[2]) / w, (H[3] * x + H[4] * y + H[5]) / w]; };
const inv = m => { const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, D = a * A + b * B + c * C; return [A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d].map(v => v / D); };
let FM = { N: 0 };   // kamera saniyede birkaç kez arar, diziler yeniden kullanılır
function findMarks(rgba, W, H) {
  const N = W * H; if (FM.N < N || FM.N > N * 4) FM = { N, gray: new Uint8Array(N), sum: new Uint32Array(N + W * 2 + H * 2 + 9), dark: new Uint8Array(N), q: new Int32Array(N) }; const { gray, sum, dark, q } = FM; if (sum.length < (W + 1) * (H + 1)) FM.sum = new Uint32Array((W + 1) * (H + 1)); return ara_(rgba, W, H, N, gray, FM.sum, dark, q);
}
function ara_(rgba, W, H, N, gray, sum, dark, q) {
  dark.fill(0); sum.fill(0, 0, W + 2);
  for (let i = 0, j = 0; i < N; i++, j += 4) gray[i] = (rgba[j] * 77 + rgba[j + 1] * 150 + rgba[j + 2] * 29) >> 8;
  for (let y = 0; y < H; y++) for (let x = 0, r = 0; x < W; x++) { if (!x) sum[(y + 1) * (W + 1)] = 0; r += gray[y * W + x]; sum[(y + 1) * (W + 1) + x + 1] = sum[y * (W + 1) + x + 1] + r; }
  const R = Math.round(Math.max(W, H) / 32);
  for (let y = 0; y < H; y++) {
    const y0 = Math.max(0, y - R) * (W + 1), yy = Math.min(H, y + R + 1), y1 = yy * (W + 1), hh = yy - Math.max(0, y - R);
    for (let x = 0; x < W; x++) { const x0 = Math.max(0, x - R), x1 = Math.min(W, x + R + 1); if (gray[y * W + x] * (x1 - x0) * hh < .82 * (sum[y1 + x1] - sum[y1 + x0] - sum[y0 + x1] + sum[y0 + x0])) dark[y * W + x] = 1; }
  }
  const found = new Map();
  for (let s = 0; s < N; s++) {
    if (dark[s] !== 1) continue;
    let a = 0, b = 0, sx = 0, sy = 0, x0 = W, x1 = 0, y0 = H, y1 = 0; q[b++] = s; dark[s] = 2;
    while (a < b) {
      const i = q[a++], x = i % W, y = (i / W) | 0; sx += x; sy += y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x > 0 && dark[i - 1] === 1) { dark[i - 1] = 2; q[b++] = i - 1; } if (x < W - 1 && dark[i + 1] === 1) { dark[i + 1] = 2; q[b++] = i + 1; }
      if (y > 0 && dark[i - W] === 1) { dark[i - W] = 2; q[b++] = i - W; } if (y < H - 1 && dark[i + W] === 1) { dark[i + W] = 2; q[b++] = i + W; }
    }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1; if (bw < 12 || bh < 9 || bw > W / 3 || bh > H / 2 || b < bw * bh * .2) continue;
    const far = (f) => { let m = -1e9, k = 0; for (let i = 0; i < b; i++) { const v = f(q[i] % W, (q[i] / W) | 0); if (v > m) { m = v; k = q[i]; } } return [k % W, (k / W) | 0]; };
    const cx = sx / b, cy = sy / b, A = far((x, y) => (x - cx) ** 2 + (y - cy) ** 2), B = far((x, y) => (x - A[0]) ** 2 + (y - A[1]) ** 2);
    const side = (x, y) => (B[0] - A[0]) * (y - A[1]) - (B[1] - A[1]) * (x - A[0]), C = far(side), D = far((x, y) => -side(x, y));
    const mx = (A[0] + B[0] + C[0] + D[0]) / 4, my = (A[1] + B[1] + C[1] + D[1]) / 4;
    const Q = [A, B, C, D].sort((p, r) => Math.atan2(p[1] - my, p[0] - mx) - Math.atan2(r[1] - my, r[0] - mx)).map(p => [p[0] + .5, p[1] + .5]);
    const h = fitH([[0, 0], [6, 0], [6, 6], [0, 6]], Q, 6); if (!h) continue;
    const v = []; let lo = 255, hi = 0, bad = false;
    for (let r = 0; r < 6 && !bad; r++) for (let c = 0; c < 6; c++) {
      let t = 0; for (const [dx, dy] of [[.5, .5], [.35, .35], [.65, .35], [.35, .65], [.65, .65]]) { const [x, y] = map(h, c + dx, r + dy), g = x < 0 || y < 0 || x >= W || y >= H ? undefined : gray[(y | 0) * W + (x | 0)]; if (g === undefined) { bad = true; break; } t += g / 5; }
      v.push(t); lo = Math.min(lo, t); hi = Math.max(hi, t);
    }
    if (bad || hi - lo < 40) continue;
    const mid = (lo + hi) / 2; let code = 0, leke = 0;
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const w = v[r * 6 + c] > mid; if (r % 5 === 0 || c % 5 === 0) { if (w && ++leke > 1) bad = true; } else if (w) code |= 1 << ((r - 1) * 4 + c - 1); }
    if (bad) continue;
    let es = null; for (let k = 0; k < 4; k++, code = rot(code)) CODES.forEach((o, id) => { const f = bits(o ^ code) + leke; if (f < 2 && (!es || f < es.f)) es = { f, id, k }; });   // tek kare hatası bağışlanır, kodlar en az 6 kare farklı
    if (es && !(found.get(es.id)?.f <= es.f)) found.set(es.id, Object.assign([0, 1, 2, 3].map(i => Q[(i - es.k + 4) % 4]), { f: es.f }));
  }
  return found;
}

/* ---------- Açınımlar: yüzler, bağlı olduğu yüz, kat yeri ve kat açısı ---------- */
function acinim(v) {
  const d = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f = (p, ata, a, b, aci) => ({ p, ata, a, b, aci });
  if (v === 1) { const w = 60, h = 46, c = 34, x = 34, y = 49;   // dikdörtgen prizma
    return { yuz: [f(d(x, y, w, h)), f(d(x + w, y, c, h), 0, [x + w, y], [x + w, y + h], 90), f(d(x + w + c, y, w, h), 1, [x + w + c, y], [x + w + c, y + h], 90), f(d(x - c + 2 * w + 2 * c, y, c, h), 2, [x + 2 * w + c, y], [x + 2 * w + c, y + h], 90), f(d(x, y - c, w, c), 0, [x, y], [x + w, y], 90), f(d(x, y + h, w, c), 0, [x, y + h], [x + w, y + h], 90)], boy: c }; }
  if (v === 2) { const a = 42, L = 62, h = a * .8660254, x = 65, y = 41;
    return { yuz: [f(d(x + a, y, a, L)), f(d(x, y, a, L), 0, [x + a, y], [x + a, y + L], 120), f(d(x + 2 * a, y, a, L), 0, [x + 2 * a, y], [x + 2 * a, y + L], 120), f([[x + a, y], [x + 1.5 * a, y - h], [x + 2 * a, y]], 0, [x + a, y], [x + 2 * a, y], 90), f([[x + a, y + L], [x + 2 * a, y + L], [x + 1.5 * a, y + L + h]], 0, [x + a, y + L], [x + 2 * a, y + L], 90)], boy: h }; }
  if (v === 3) { const a = 52, s = 43, x = 102, y = 46, aci = 180 - Math.acos(a / 2 / s) * 180 / Math.PI;
    return { yuz: [f(d(x, y, a, a)), f([[x, y], [x + a / 2, y - s], [x + a, y]], 0, [x, y], [x + a, y], aci), f([[x + a, y], [x + a + s, y + a / 2], [x + a, y + a]], 0, [x + a, y], [x + a, y + a], aci), f([[x + a, y + a], [x + a / 2, y + a + s], [x, y + a]], 0, [x + a, y + a], [x, y + a], aci), f([[x, y + a], [x - s, y + a / 2], [x, y]], 0, [x, y + a], [x, y], aci)], boy: Math.sqrt(s * s - a * a / 4), ters: true }; }
  if (v === 4) return { silindir: { r: 20, h: 54, x: 65, y: 45, L: 2 * Math.PI * 20 } };
  if (v === 5) return { koni: { R: 74, r: 24, x: 128, y: 9, aci: 2 * Math.PI * 24 / 74 } };
  const a = 42, x = 44, y = 51;   // küp
  return { yuz: [f(d(x + a, y, a, a)), f(d(x, y, a, a), 0, [x + a, y], [x + a, y + a], 90), f(d(x + 2 * a, y, a, a), 0, [x + 2 * a, y], [x + 2 * a, y + a], 90), f(d(x + 3 * a, y, a, a), 2, [x + 3 * a, y], [x + 3 * a, y + a], 90), f(d(x + a, y - a, a, a), 0, [x + a, y], [x + 2 * a, y], 90), f(d(x + a, y + a, a, a), 0, [x + a, y + a], [x + 2 * a, y + a], 90)], boy: a };
}

/* ---------- Hazır şekiller (çalışma alanı içinde) ---------- */
const TAKIM = {
  gda: [['Güneş', 62, 70, 52], ['Dünya', 163, 74, 36], ['Ay', 227, 82, 16]],
  ic: [['Merkür', 46, 66, 38], ['Venüs', 128, 66, 40], ['Mars', 210, 66, 38]], gaz: [['Jüpiter', 68, 66, 60], ['Satürn', 192, 66, 54]], buz: [['Uranüs', 68, 66, 54], ['Neptün', 192, 66, 54]],
  sistem: [['Merkür', 22, 40, 13], ['Venüs', 62, 38, 19], ['Dünya', 108, 38, 20], ['Mars', 150, 38, 15], ['Jüpiter', 211, 52, 41], ['Satürn', 43, 102, 31], ['Uranüs', 105, 104, 24], ['Neptün', 161, 110, 23]],
};
const VAZO = { x: 8, y: 32, w: 240, h: 80 }, KARO = { x: 60, y: 4, a: 136 }, YER_KUTU = [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2]];
const yerKutu = ([i, j]) => ({ x: 62 + i * 45, y: 4.5 + j * 45, w: 42, h: 42 }), MAH = { nx: 7, ny: 4, u: 36, x: 2, y: 0 };
const kelebekYol = () => new Path2D('M128 30C118 8 76 0 46 10C16 20 22 58 52 72C24 82 30 124 62 134C94 142 120 116 128 92C136 116 162 142 194 134C226 124 232 82 204 72C234 58 240 20 210 10C180 0 138 8 128 30Z');
const IZ = k => { if (k.tip === 'bahce' && k.v) return { c: 16, r: 8, w: 15, h: 15, x: 8, y: 20 }; const c = k.sutun ? k.sutun[k.v || 0] : k.izgara[0], w = k.sutun ? 216 / c : k.izgara[2]; return { c, r: k.izgara[1], w, h: k.izgara[3], x: (B.w - c * w) / 2, y: (B.h - k.izgara[1] * k.izgara[3]) / 2 }; }, takim = k => k.takimlar ? k.takimlar[k.v || 0] : k.takim;
const TR = { x: 3, y: 16.5, w: 250, h: 250 / 2.25988 };
const TREN = { x0: 14, x1: 242, y0: 30, taban: 134 };

/* Türkiye verisi: 256x144 ızgarada yükselti (m) ve alan (0 dışarı, 1 Türkiye, 2 komşu kara) */
let TRV; const yukle = ad => new Promise((ok, no) => { const e = document.createElement('script'); e.src = KOK + ad; e.onload = ok; e.onerror = no; document.head.append(e); });
async function turkiye() {
  if (TRV) return TRV; if (!window.TURKIYE) await yukle('turkiye.js'); const im = new Image(); im.src = TURKIYE.resim; await im.decode();
  const c = document.createElement('canvas'); c.width = B.w; c.height = B.h; const g = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' }); g.fillStyle = '#000'; g.fillRect(0, 0, B.w, B.h); g.drawImage(im, TR.x, TR.y, TR.w, TR.h);
  const d = g.getImageData(0, 0, B.w, B.h).data, n = B.w * B.h, yuk = new Float32Array(n), alan = new Uint8Array(n);
  for (let i = 0; i < n; i++) { yuk[i] = d[i * 4] * 20; alan[i] = d[i * 4 + 1] > 127 ? 1 : d[i * 4 + 2] > 127 ? 2 : 0; }
  const sinif = m => m < 500 ? 1 : m < 1000 ? 2 : m < 2000 ? 3 : 4, yum = bulanik(yuk, alan, 2); let s = new Uint8Array(n); for (let i = 0; i < n; i++) s[i] = alan[i] === 1 ? sinif(yum[i]) : 0;
  for (let i = 0; i < 3; i++) s = cogunluk(s, 3, alan); kucukAt(s, 45);
  const coz = t => t.split(';').map(p => { const a = p.split(','), o = []; for (let i = 0; i < a.length; i += 2) o.push([TR.x + a[i] / 4000 * TR.w, TR.y + a[i + 1] / 4000 * TR.h]); return o; });
  return TRV = { yuk, alan, sinif: s, dis: coz(TURKIYE.dis), ic: coz(TURKIYE.ic), su: TURKIYE.su.map(([a, t]) => [a, coz(t)]), il: TURKIYE.il.map(([a, x, y]) => [a, TR.x + x * TR.w, TR.y + y * TR.h]) };
}
function bulanik(a, maske, r) {   // maskenin içinde kalan ortalama
  const W = B.w, H = B.h, o = new Float32Array(a.length); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (maske && maske[i] !== 1) continue; let t = 0, n = 0; for (let v = Math.max(0, y - r); v <= Math.min(H - 1, y + r); v++) for (let u = Math.max(0, x - r); u <= Math.min(W - 1, x + r); u++) { const j = v * W + u; if (!maske || maske[j] === 1) { t += a[j]; n++; } } o[i] = t / n; } return o;
}
function cogunluk(s, r, maske) {
  const W = B.w, H = B.h, o = new Uint8Array(s.length), c = new Uint16Array(256); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (maske && maske[i] !== 1) continue; c.fill(0); let b = s[i], m = 0; for (let v = Math.max(0, y - r); v <= Math.min(H - 1, y + r); v++) for (let u = Math.max(0, x - r); u <= Math.min(W - 1, x + r); u++) { const j = v * W + u; if (maske && maske[j] !== 1 || s[j] === 255) continue; const k = ++c[s[j]]; if (k > m) { m = k; b = s[j]; } } o[i] = b; } return o;
}
/* Aynı sınıftan birleşik parçalar. geri(hücreler, sınıf) */
function parcalar(s, W, H, geri) { const g = new Uint8Array(s.length), q = []; for (let i = 0; i < s.length; i++) { if (g[i]) continue; const k = s[i], h = [i]; g[i] = 1; for (let a = 0; a < h.length; a++) { const j = h[a], x = j % W; for (const t of [x > 0 ? j - 1 : -1, x < W - 1 ? j + 1 : -1, j - W, j + W]) if (t >= 0 && t < s.length && !g[t] && s[t] === k) { g[t] = 1; h.push(t); } } geri(h, k); } }
function kucukAt(s, en) { parcalar(s.slice(), B.w, B.h, (h, k) => { if (!k || h.length >= en) return; const c = {}; for (const j of h) for (const t of [j - 1, j + 1, j - B.w, j + B.w]) { const v = s[t]; if (v && v !== k) c[v] = (c[v] || 0) + 1; } const e = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; if (e) for (const j of h) s[j] = +e[0]; }); }

/* ---------- Şablonlar: çalışma alanına çizilir ---------- */
const yazi = (g, t, x, y, mm, w = 700, hiza = 'center', renk = INK) => { g.font = `${w} ${mm}px "Baloo 2",sans-serif`; g.textAlign = hiza; g.fillStyle = renk; g.fillText(t, x, y); };
const cizgi = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); };
const izgara = (g, k, renk = '#8a95ad') => { const z = IZ(k); g.strokeStyle = renk; g.lineWidth = .35; g.beginPath(); for (let i = 0; i <= z.c; i++) { g.moveTo(z.x + i * z.w, z.y); g.lineTo(z.x + i * z.w, z.y + z.r * z.h); } for (let j = 0; j <= z.r; j++) { g.moveTo(z.x, z.y + j * z.h); g.lineTo(z.x + z.c * z.w, z.y + j * z.h); } g.stroke(); return z; };
const SABLON = {
  turkiye(g, k, v) {
    g.lineJoin = 'round'; if (v === 0) {   // kolay kâğıt: yükselti bölgeleri çizili ve numaralı
      const s = TRV.sinif; g.strokeStyle = '#9aa4b8'; g.lineWidth = .3; g.beginPath(); for (let y = 0; y < B.h - 1; y++) for (let x = 0; x < B.w - 1; x++) { const i = y * B.w + x, a = s[i]; if (!a) continue; if (s[i + 1] && s[i + 1] !== a) { g.moveTo(x + 1, y); g.lineTo(x + 1, y + 1); } if (s[i + B.w] && s[i + B.w] !== a) { g.moveTo(x, y + 1); g.lineTo(x + 1, y + 1); } } g.stroke();
      parcalar(s, B.w, B.h, (h, c) => { if (!c || h.length < 90) return; const K = new Set(h); let b = h[0], m = 0; for (const i of h) { let r = 1; while (r < 12 && K.has(i - r) && K.has(i + r) && K.has(i - r * B.w) && K.has(i + r * B.w) && K.has(i - r * B.w - r) && K.has(i + r * B.w + r)) r++; if (r > m) { m = r; b = i; } } if (m > 2) yazi(g, c, b % B.w + .5, (b / B.w | 0) + 2, Math.min(5, 2.2 + m * .5), 700, 'center', '#6b7690'); });
    }
    g.strokeStyle = INK; g.lineWidth = .7; for (const p of TRV.dis) { cizgi(g, p); g.stroke(); }
    yazi(g, 'KARADENİZ', 150, 12, 6, 700, 'center', SOLUK); yazi(g, 'AKDENİZ', 92, 137, 6, 700, 'center', SOLUK);
  },
  cephe(g) { g.lineJoin = 'round'; g.strokeStyle = '#8a95ad'; g.lineWidth = .3; for (const p of TRV.ic) { cizgi(g, p); g.stroke(); } g.strokeStyle = INK; g.lineWidth = .7; for (const p of TRV.dis) { cizgi(g, p); g.stroke(); } for (const [a, x, y] of TRV.il) yazi(g, a, x, y + .8, 2.1, 600, 'center', '#6b7690'); },
  arazi(g, k) { (k.metin || []).forEach((t, i) => yazi(g, t, 128, 8.5 + i * 7, 5, 700)); }, ton(g) { yazi(g, 'Açık', 4, 140, 4, 600, 'left', SOLUK); },
  kup(g, k) { izgara(g, k); }, bahce(g, k) { izgara(g, k); const q = Kagit.BAHCE?.G[k.v]; if (q) yazi(g, q.t, 128, 11, 7.6, 800); },
  grafik(g, k) { const z = izgara(g, k); for (let j = 1; j <= z.r; j++) yazi(g, j, z.x - 5, z.y + (z.r - j) * z.h + z.h / 2 + 2, 5.5); (k.metin || []).forEach((t, i) => yazi(g, t, 128, 6 + i * 7, 5, 700)); (k.adlar || []).forEach((t, i) => yazi(g, t, z.x + (i + .5) * z.w, z.y + z.r * z.h + 6.5, 5.5, 700)); g.strokeStyle = INK; g.lineWidth = .8; cizgi(g, [[z.x, z.y], [z.x, z.y + z.r * z.h], [z.x + z.c * z.w, z.y + z.r * z.h]]); g.stroke(); },
  gezegen(g, k) { g.strokeStyle = INK; g.lineWidth = .7; for (const [ad, x, y, r] of TAKIM[takim(k)]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); yazi(g, ad, x, y + r + 7, 5.5); } },
  kelebek(g) { g.strokeStyle = INK; g.lineWidth = .9; g.stroke(kelebekYol()); g.lineWidth = .6; g.stroke(new Path2D('M128 34C108 60 80 68 52 72M128 34C148 60 176 68 204 72M58 24C40 30 42 48 58 50C74 48 76 26 58 24ZM70 92C52 96 54 118 72 118C86 114 86 94 70 92Z')); g.setLineDash([3, 2]); cizgi(g, [[128, 2], [128, 142]]); g.stroke(); g.setLineDash([]); yazi(g, 'Burayı boya', 20, 140, 5, 700, 'left'); yazi(g, 'Burası boş kalsın', 236, 140, 5, 700, 'right', '#6b7690'); },
  vazo(g) { const v = VAZO; g.strokeStyle = INK; g.lineWidth = .7; g.strokeRect(v.x, v.y, v.w, v.h); g.lineWidth = .35; g.strokeStyle = '#8a95ad'; for (let i = 0; i < 8; i++) { const x = v.x + i * 30, y = v.y; g.stroke(new Path2D(`M${x} ${y + 16}H${x + 30}M${x} ${y + 64}H${x + 30}M${x + 15} ${y + 20}L${x + 27} ${y + 40}L${x + 15} ${y + 60}L${x + 3} ${y + 40}Z`)); } yazi(g, 'Vazonun ağzı bu taraf', 128, 26, 5); yazi(g, 'Hazır çizgilerin dışına kendi motifini de çizebilirsin.', 128, 123, 5, 600); },
  cini(g) { const { x, y, a } = KARO, m = [x + a / 2, y + a / 2]; g.strokeStyle = INK; g.lineWidth = .8; g.strokeRect(x, y, a, a); g.lineWidth = .5; g.save(); g.translate(...m); for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.stroke(new Path2D('M0 0C14 -12 14 -34 0 -50C-14 -34 -14 -12 0 0M0 -50C7 -56 7 -62 0 -66')); } g.beginPath(); g.arc(0, 0, 9, 0, 7); g.stroke(); g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 52 : 66, t = i * Math.PI / 8 + Math.PI / 8 * 0; g[i ? 'lineTo' : 'moveTo'](Math.sin(t) * r, -Math.cos(t) * r); } g.closePath(); g.stroke(); g.restore(); for (const [sx, sy] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { g.beginPath(); const p = Math.PI / 2, b = [0, p, 2 * p, 3 * p][[[0, 0], [1, 0], [1, 1], [0, 1]].findIndex(q => q[0] === sx && q[1] === sy)]; g.arc(x + sx * a, y + sy * a, 20, b, b + p); g.stroke(); } },
  acinim(g, k, v) {
    const a = acinim(v); g.strokeStyle = INK; g.lineWidth = .7; g.lineJoin = 'round';
    if (a.silindir) { const s = a.silindir; g.strokeRect(s.x, s.y, s.L, s.h); for (const y of [s.y - s.r, s.y + s.h + s.r]) { g.beginPath(); g.arc(s.x + s.L / 2, y, s.r, 0, 7); g.stroke(); } return; }
    if (a.koni) { const c = a.koni, o = Math.PI / 2; g.beginPath(); g.moveTo(c.x, c.y); g.arc(c.x, c.y, c.R, o - c.aci / 2, o + c.aci / 2); g.closePath(); g.stroke(); g.beginPath(); g.arc(c.x, c.y + c.R + c.r, c.r, 0, 7); g.stroke(); return; }
    for (const f of a.yuz) { cizgi(g, f.p); g.closePath(); g.stroke(); }
  },
  labirent(g, k) { const z = IZ(k); g.setLineDash([1.6, 1.6]); izgara(g, k, SOLUK); g.setLineDash([]); g.fillStyle = '#e3e7ee'; g.fillRect(z.x + 3, z.y + 3, z.w - 6, z.h - 6); g.fillRect(z.x + (z.c - 1) * z.w + 3, z.y + (z.r - 1) * z.h + 3, z.w - 6, z.h - 6); yazi(g, 'BAŞLA', z.x + z.w / 2, z.y + z.h / 2 + 1.3, 3.4, 800, 'center', '#8a95ad'); yazi(g, 'ÇIKIŞ', z.x + (z.c - .5) * z.w, z.y + (z.r - .5) * z.h + 1.3, 3.4, 800, 'center', '#8a95ad'); },
  plan(g, k) { g.setLineDash([1.6, 1.6]); izgara(g, k, SOLUK); g.setLineDash([]); },
  tren(g) { const t = TREN; g.strokeStyle = SOLUK; g.lineWidth = .35; g.setLineDash([2, 2]); cizgi(g, [[t.x0, t.y0], [t.x1, t.y0]]); g.stroke(); g.setLineDash([]); cizgi(g, [[4, t.taban], [252, t.taban]]); g.stroke(); g.fillStyle = '#c3cad6'; for (const [x, y] of [[t.x0, t.y0], [t.x1, t.taban - 6]]) { g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); } yazi(g, 'Başla', t.x0 + 1, t.y0 - 6, 5, 700, 'center', '#8a95ad'); yazi(g, 'Bitir', t.x1, t.taban - 13, 5, 700, 'center', '#8a95ad'); yazi(g, 'Başlangıç yüksekliği', 232, t.y0 - 2.5, 4, 600, 'right', SOLUK); },
  mahalle(g) { const m = MAH; g.strokeStyle = '#8a95ad'; g.lineWidth = .4; for (let j = 0; j < m.ny; j++) for (let i = 0; i < m.nx; i++) g.strokeRect(m.x + i * m.u + 1, m.y + j * m.u + 1, m.u - 2, m.u - 2); },
  yer(g, k) { g.strokeStyle = '#8a95ad'; g.lineWidth = .5; for (const q of YER_KUTU) { const r = yerKutu(q); g.strokeRect(r.x, r.y, r.w, r.h); } const r = yerKutu([1, 1]), x = r.x + 21, y = r.y; if (k.yon) { g.strokeStyle = g.fillStyle = INK; g.lineWidth = .7; g.beginPath(); g.arc(x, y + 21, 19, 0, 7); g.stroke(); g.stroke(new Path2D(`M${x} ${y + 10}L${x + 4} ${y + 21}L${x} ${y + 32}L${x - 4} ${y + 21}Z`)); g.fill(new Path2D(`M${x} ${y + 10}L${x + 4} ${y + 21}H${x - 4}Z`)); yazi(g, 'K', x, y + 8.5, 6, 800); yazi(g, 'G', x, y + 38, 6, 800); yazi(g, 'D', x + 14, y + 23, 6, 800); yazi(g, 'B', x - 14, y + 23, 6, 800); return; } g.strokeStyle = INK; g.lineWidth = .8; { const C = (d, r) => { const p = new Path2D(d); g.fillStyle = r || '#fff'; g.fill(p); g.stroke(p); }; g.save(); g.translate(x, y); g.lineJoin = g.lineCap = 'round'; C('M-5.4 32V39.2H-.6V32ZM.6 32V39.2H5.4V32Z'); C('M-6.5 38.4h6.1v2.4h-6.1ZM.4 38.4h6.1v2.4H.4Z', '#c3cad6'); C('M-7 19C-11 21 -12 27 -11 31H-8.4L-7 24ZM7 19C11 21 12 27 11 31H8.4L7 24Z'); C('M-7 19C-4 17.4 4 17.4 7 19L8 33H-8Z'); C('M-5 20.5H5Q6 20.5 6 22V30Q6 31.5 4.5 31.5H-4.5Q-6 31.5 -6 30V22Q-6 20.5 -5 20.5Z'); C('M-4 25.5H4V30H-4ZM-2 20.5V18.6H2V20.5'); C('M-8.2 10a1.7 1.9 0 1 0 0 3.6M8.2 10a1.7 1.9 0 1 1 0 3.6'); C('M-8 11C-9 2.5 -4 1 0 1C4 1 9 2.5 8 11C8 15.5 4.5 17.8 0 17.8C-4.5 17.8 -8 15.5 -8 11Z', '#e3e7ee'); g.lineWidth = .4; g.stroke(new Path2D('M0 1.2C-1 5 -1 10 0 13M-4 2.4C-6 6 -6 10 -5 14M4 2.4C6 6 6 10 5 14')); g.restore(); } yazi(g, 'Sağ ve sol, sana göre sağ ve soldur.', 128, 142.5, 4, 600, 'center', '#6b7690'); },
};
const ISARET = { mahalle: [['ucgen', 'Ev'], ['kare', 'Okul'], ['carpi', 'Hastane'], ['daire', 'Ağaç'], ['cizgi', 'Yol']], yer: [['daire', 'Top'], ['ucgen', 'Ağaç'], ['kare', 'Ev'], ['carpi', 'Çiçek']] };
function isaretCiz(g, t, x, y, r) { g.beginPath(); if (t === 'daire') g.arc(x, y, r, 0, 7); else if (t === 'kare') g.rect(x - r * .9, y - r * .9, r * 1.8, r * 1.8); else if (t === 'ucgen') { g.moveTo(x, y - r); g.lineTo(x + r, y + r * .8); g.lineTo(x - r, y + r * .8); g.closePath(); } else if (t === 'carpi') { g.moveTo(x - r * .9, y - r * .9); g.lineTo(x + r * .9, y + r * .9); g.moveTo(x + r * .9, y - r * .9); g.lineTo(x - r * .9, y + r * .9); } else { g.moveTo(x - r * 1.1, y); g.lineTo(x + r * 1.1, y); } g.stroke(); }

/* ---------- Kâğıt sayfası ---------- */
const kimlik = (no, v) => { const a = no | v << 7, t = (no * 7 + v * 5 + 9) & 31; return a | t << 11; };   // 7 bit konu, 4 bit çeşit, 5 bit sağlama
function sayfa(g, k, olcek) {
  const v = k.v || 0; if (EK[k.tip]?.yeni) EK[k.tip].alan(v, k); /* renk anahtarı çeşide göre kurulur */ g.save(); g.scale(olcek, olcek); g.fillStyle = '#fff'; g.fillRect(0, 0, PW, PH); g.textBaseline = 'alphabetic';
  MARK.forEach(([x, y], c) => { const u = M / 6; g.fillStyle = '#000'; g.fillRect(x, y, M, M); g.fillStyle = '#fff'; for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) if (CODES[c] >> (r * 4 + q) & 1) g.fillRect(x + (q + 1) * u, y + (r + 1) * u, u, u); });
  const kn = k.il || k.cok, yeni = k.no > 127, kod = kn ? kimlik(kn + (v >> 4), v & 15) : yeni ? kimlik(127, v) : kimlik(k.no, v), cs = k.il ? EK.il.adi(v) : k.cisim?.[v]; g.fillStyle = '#000'; for (let i = 0; i < KIM.n; i++) if (kod >> i & 1) g.fillRect(KIM.x + i * KIM.u, KIM.y, KIM.u, KIM.u); if (yeni) { const e = kimlik(k.no - 127, v); for (let i = 0; i < KIM.n; i++) if (e >> i & 1) g.fillRect(KIM.x + i * KIM.u, KIM.y + 5, KIM.u, 3.2); }
  { const bas = k.ad + (cs ? `: ${cs}` : ''); let by = k.ad.length > 30 ? 7 : 8; for (; by > 4; by -= .25) { g.font = `800 ${by}px "Baloo 2",sans-serif`; if (g.measureText(bas).width < 162) break; } /* uzun ad kimlik karelerine değmesin */ yazi(g, bas, 31, 15, by, 800, 'left'); } yazi(g, `${k.sinif}. sınıf, ${k.ders}. ${k.is}`, 31, 21.3, 4, 600, 'left'); yazi(g, 'Adı soyadı: ......................................................', 31, 27.3, 4, 600, 'left'); yazi(g, 'btrehberilab.com.tr', 267, 21.5, 5, 700, 'right');
  g.strokeStyle = SOLUK; g.lineWidth = .4; if (['turkiye', 'cephe', 'arazi', 'ton', 'tren'].includes(k.tip) || EK[k.tip]?.cerceve) g.strokeRect(B.x, B.y, B.w, B.h);
  const isr = k.isaret || EK[k.tip]?.isaret || ISARET[k.tip];
  if (k.anahtar) { k.anahtar.forEach(([ad, , ac], i) => { const r = LEJ(i), n = k.anahtar.length, dar = n > 4; g.strokeStyle = INK; g.lineWidth = .7; g.strokeRect(r.x, r.y, r.w, r.h); const no = k.tip === 'turkiye' ? `${i + 1}. ` : ''; yazi(g, no + ad, r.x + r.w + 2, r.y + 6, 4.6, 800, 'left'); yazi(g, ac, r.x + r.w + 2, r.y + 11.4, dar ? 4.2 : 4, 600, 'left'); }); yazi(g, 'Önce bu kutuları kendi kalemlerinle boya. Bilgisayar renkleri buradan öğrenir.', 31, 204, 4, 600, 'left'); }
  else if (isr) { isr.forEach(([t, ad], i) => { g.strokeStyle = INK; g.lineWidth = .9; const x = 40 + i * 47; isaretCiz(g, t, x, 191, 5.5); yazi(g, ad, x + 9, 193, 5.5, 800, 'left'); }); if (k.masal && v) yazi(g, `Görev: ${Kagit.MASAL.gorev(v)}`, 31, 204, 5, 800, 'left'); else yazi(g, 'Her kutuya bir işaret çiz. Büyük çiz, içini boyama. Kutu boş da kalabilir.', 31, 204, 4, 600, 'left'); }
  else yazi(g, { labirent: 'Kalın, koyu kalem kullan. Çizgiler kesik çizgilerin üstünden gitsin.', plan: 'Kalın, koyu kalem kullan. Çizgiler kesik çizgilerin üstünden gitsin.', tren: 'Kalın, koyu kalem kullan. Ray geriye dönmesin, kopmasın.', ton: 'Açık yerlerde az, koyu yerlerde çok bastır. Hiç boş yer kalmasın.', acinim: 'Her yüzü ayrı renge boya ya da üstüne desen çiz.' }[k.tip] || (typeof EK[k.tip]?.not === 'function' ? EK[k.tip].not(v, k) : EK[k.tip]?.not) || 'Keçeli kalem ya da canlı boya kullanırsan ekranda daha güzel görünür.', 31, 194, 5, 600, 'left');
  g.beginPath(); g.rect(B.x - 8, B.y - 1, B.w + 10, B.h + 2); g.clip(); g.translate(B.x, B.y); g.setLineDash([]); (EK[k.tip]?.sablon || SABLON[k.tip])(g, k, v); g.restore();
}
const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const sayfaTuval = (k, olcek) => { const c = tuval(Math.round(PW * olcek), Math.round(PH * olcek)); sayfa(c.getContext('2d'), k, olcek); return c; };

/* ---------- Fotoğraftan düz kâğıda ---------- */
function bul(rgba, W, H) {   // köşe işaretleri -> kâğıttan fotoğrafa dönüşüm
  const m = findMarks(rgba, W, H), a = [], b = []; let n = 0; MARK.forEach(([x, y], c) => { const q = m.get(c); if (!q) return; n++; a.push([x, y], [x + M, y], [x + M, y + M], [x, y + M]); b.push(...q); });
  if (n < 3) return { n }; const h = fitH(a, b); if (!h) return { n: 0 };
  { const s = Math.hypot(h[0], h[3]) * M; if (a.some((p, i) => { const q = map(h, ...p); return !(Math.hypot(q[0] - b[i][0], q[1] - b[i][1]) < 3 + s * .25); })) return { n: 1 }; }   // rastgele koyu lekeler kâğıt sanılmasın
  return { n, H: h, kose: [[0, 0], [PW, 0], [PW, PH], [0, PH]].map(p => map(h, ...p)) };
}
function duzelt(img, H, o) {   // fotoğrafı düz A4 görüntüsüne çevirir
  const w = PW * K, h = PH * K; o ||= new ImageData(w, h); const s = img.data, W = img.width, Y = img.height, d = o.data, px = Math.hypot(H[0], H[3]) / K, cok = px > 1.6;
  for (let y = 0, j = 0; y < h; y++) for (let x = 0; x < w; x++, j += 4) {
    const X = (x + .5) / K, V = (y + .5) / K, z = H[6] * X + H[7] * V + 1, u = (H[0] * X + H[1] * V + H[2]) / z - .5, v = (H[3] * X + H[4] * V + H[5]) / z - .5; d[j + 3] = 255;
    if (u < 0 || v < 0 || u >= W - 1 || v >= Y - 1) { d[j] = d[j + 1] = d[j + 2] = 255; continue; }
    const x0 = u | 0, y0 = v | 0, fx = u - x0, fy = v - y0, i = (y0 * W + x0) * 4, r = i + W * 4; if (cok && x0 && y0 && x0 < W - 2 && y0 < Y - 2) { const q = ((fy > .5 ? y0 + 1 : y0) * W + (fx > .5 ? x0 + 1 : x0)) * 4; for (let c = 0; c < 3; c++) d[j + c] = (s[q + c] * 4 + (s[q - 4 + c] + s[q + 4 + c] + s[q - W * 4 + c] + s[q + W * 4 + c]) * 2 + s[q - W * 4 - 4 + c] + s[q - W * 4 + 4 + c] + s[q + W * 4 - 4 + c] + s[q + W * 4 + 4 + c]) / 16; continue; } for (let c = 0; c < 3; c++) d[j + c] = (s[i + c] * (1 - fx) + s[i + 4 + c] * fx) * (1 - fy) + (s[r + c] * (1 - fx) + s[r + 4 + c] * fx) * fy;
  }
  return o;
}
let GRI_ = 80;   // rengi olmayan yer bundan koyuysa boyalı sayılır. Kâğıtta parlama varsa düşer, gölgede kalan boş kâğıt boyalı sanılmaz
/* Kâğıdın boş kenarlarından ışığı ölçer, gölgeyi ve sarı ışığı temizler */
function isikDuzelt(im) {
  GRI_ = 80;
  const w = im.width, d = im.data, N = [], al = (x, y) => { let r = 0, g = 0, b = 0; const X = Math.round(x * K), Y = Math.round(y * K); for (let j = -4; j < 4; j++) for (let i = -4; i < 4; i++) { const q = ((Y + j) * w + X + i) * 4; r += d[q]; g += d[q + 1]; b += d[q + 2]; } N.push([x / PW * 2 - 1, y / PH * 2 - 1, r / 64, g / 64, b / 64]); };
  for (let x = 30; x < 268; x += 7) { al(x, 29.6); al(x, 179.8); al(x, 5.5); } for (let y = 32; y < 178; y += 6) { al(10, y); al(5, y); al(287, y); al(292, y); }
  const T = (x, y) => [1, x, y, x * x, y * y, x * y], kat = []; let l = N.filter(n => n[2] + n[3] + n[4] > 90);
  for (let t = 0; t < 4; t++) {
    for (let c = 0; c < 3; c++) { const A = Array.from({ length: 6 }, () => new Float64Array(6)), b = new Float64Array(6); for (const n of l) { const f = T(n[0], n[1]); for (let i = 0; i < 6; i++) { b[i] += f[i] * n[2 + c]; for (let j = 0; j < 6; j++) A[i][j] += f[i] * f[j]; } } for (let i = 0; i < 6; i++) A[i][i] += .02; kat[c] = solve(A, b); if (!kat[c]) return im; }
    const fark = l.map(n => { const f = T(n[0], n[1]); return n[3] - f.reduce((s, v, i) => s + v * kat[1][i], 0); }), sd = Math.sqrt(fark.reduce((s, v) => s + v * v, 0) / l.length); if (sd < 3) break; const y = l.filter((_, i) => fark[i] > -1.2 * sd); if (y.length < 40) break; l = y;
  }
  { let e = 0, m = 0; for (const n of N) { const f = T(n[0], n[1]), b = f.reduce((s, v, i) => s + v * kat[1][i], 0); e += (n[3] - b) ** 2; m += b; } im.parlama = Math.sqrt(e / N.length) / (m / N.length); GRI_ = im.parlama > .08 ? 64 : 80; }
  for (let y = 0, j = 0; y < im.height; y++) { const Y = y / im.height * 2 - 1; for (let x = 0; x < w; x++, j += 4) { const X = x / w * 2 - 1; for (let c = 0; c < 3; c++) { const q = kat[c], b = q[0] + q[1] * X + q[2] * Y + q[3] * X * X + q[4] * Y * Y + q[5] * X * Y; d[j + c] = Math.min(255, d[j + c] * 250 / Math.max(40, b)); } } }
  return kumAyikla(im);
}
/* Loş ışıkta kamera kumlu görür, kumlar kalem izi sanılabilir. Kum boş kenardan ölçülür, yalnız çoksa yakın tondaki komşularla yumuşatılır */
function kumAyikla(im) {
  const w = im.width, h = im.height, d = im.data, O = []; for (const [x0, y0, yatay] of [...Array.from({ length: 30 }, (_, i) => [32 + i * 8, 5.5, 1]), ...Array.from({ length: 30 }, (_, i) => [32 + i * 8, 179.8, 1]), ...Array.from({ length: 22 }, (_, i) => [6, 34 + i * 6, 0]), ...Array.from({ length: 22 }, (_, i) => [290, 34 + i * 6, 0])]) { let s = 0, n = 0; const X = Math.round(x0 * K), Y = Math.round(y0 * K); for (let j = -5; j < 5; j++) for (let i = -8; i < 8; i++) { const q = ((Y + j) * w + X + i) * 4 + 1, f = d[q] - d[q + (yatay ? 12 : w * 12)]; s += f * f; n++; } O.push(Math.sqrt(s / n / 2)); }
  O.sort((a, b) => a - b); const sg = im.kum = O[O.length * .6 | 0]; if (sg < 4.5) return im;
  const yak = Math.min(75, sg * 3), R = 3, e = new Uint8ClampedArray(d), kom = []; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= 10) kom.push((j * w + i) * 4);
  for (let y = R; y < h - R; y++) for (let x = R; x < w - R; x++) { const q = (y * w + x) * 4; /* orta ton tek kum tanesine takılmasın diye küçük bir ortalama */ const c = (e[q + 1] * 2 + e[q - 3] + e[q + 5] + e[q + 1 - w * 4] + e[q + 1 + w * 4]) / 6; let r = 0, g = 0, b = 0, n = 0; for (const o of kom) { const v = e[q + o + 1]; if (v - c < yak && c - v < yak) { r += e[q + o]; g += v; b += e[q + o + 2]; n++; } } if (n) { d[q] = r / n; d[q + 1] = g / n; d[q + 2] = b / n; } }
  return im;
}
/* Üst sırada konu, çeşit ve sağlama var. Konu 127 ise asıl numara ikinci sıradadır: 127 + n */
function kimlikOku(im) {
  let ak = 0, n = 0; for (let x = 200; x < 268; x += 2) for (const y of [5.2, 6.2]) { ak += im.data[(Math.round(y * K) * im.width + Math.round(x * K)) * 4 + 1]; n++; } const esik = Math.min(125, ak / n * .55);   // kâğıdın o andaki beyazına göre
  const sira = y0 => { let a = 0; for (let i = 0; i < KIM.n; i++) { let t = 0; const X = Math.round((KIM.x + (i + .5) * KIM.u) * K), Y = Math.round(y0 * K); for (let j = -3; j < 3; j++) for (let q = -3; q < 3; q++) t += im.data[((Y + j) * im.width + X + q) * 4 + 1]; if (t / 36 < esik) a |= 1 << i; } const no = a & 127, v = a >> 7 & 15; return no && kimlik(no, v) === a ? { no, v } : null; };
  const a = sira(KIM.y + KIM.u / 2); if (!a) return null; if (a.no === 127) { const b = sira(KIM.y + 6.6); return b && b.v === a.v ? { no: 127 + b.no, v: a.v } : null; } const { no, v } = a, il = KONU.ilKonu(no); return il ? { no: il.no, v: (no - (il.il || il.cok)) * 16 + v } : { no, v }; }

/* Düzeltilmiş kâğıt ne kadar net: köşe işaretlerindeki siyah-beyaz geçişin dikliği, 0-1 */
function netlik(im) {
  const d = im.data, w = im.width, u = M / 6 * K; let t = 0, n = 0;
  for (const [mx, my] of MARK) for (let r = 1; r < 6; r += 2) { const y = Math.round((my + (r - .5) * M / 6) * K); for (const yatay of [1, 0]) { const o = Math.round((yatay ? mx : my) * K), s = Math.round(((yatay ? my : mx) + (r - .5) * M / 6) * K); let lo = 255, hi = 0, dik = 0, e = 0; const al = i => d[(yatay ? s * w + o + i : (o + i) * w + s) * 4 + 1]; for (let i = -6; i < M * K + 6; i++) { const v = al(i); if (v < lo) lo = v; if (v > hi) hi = v; e = Math.abs(v - al(i - 2)); if (e > dik) dik = e; } if (hi - lo > 30) { t += dik / (hi - lo); n++; } } }
  return n ? t / n : 0;
}

/* ---------- Renk okuma ---------- */
const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, LIN = Float64Array.from({ length: 256 }, (_, i) => lin(i)), cb = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
function lab(r, g, b) { r = LIN[r | 0]; g = LIN[g | 0]; b = LIN[b | 0]; const x = cb((.4124 * r + .3576 * g + .1805 * b) / .9505), y = cb(.2126 * r + .7152 * g + .0722 * b), z = cb((.0193 * r + .1192 * g + .9505 * b) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; }
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), fark = (a, b) => Math.hypot((a[0] - b[0]) * .6, a[1] - b[1], a[2] - b[2]);
function ort(im, x, y, w, h, maske) { let r = 0, g = 0, b = 0, n = 0; for (let Y = Math.round(y * K); Y < Math.round((y + h) * K); Y++) for (let X = Math.round(x * K); X < Math.round((x + w) * K); X++) { const i = Y * im.width + X; if (maske && maske[i]) continue; r += im.data[i * 4]; g += im.data[i * 4 + 1]; b += im.data[i * 4 + 2]; n++; } return n ? [r / n, g / n, b / n] : null; }
/* Renk anahtarı: kutu boyanmamışsa hazır renk kullanılır */
function anahtarOku(im, k) { return k.anahtar.map(([ad, renk], i) => { const r = LEJ(i), c = ort(im, r.x + 3, r.y + 3, r.w - 6, r.h - 6), l = lab(...c), boyali = Math.hypot(l[1], l[2]) > 12 || l[0] < 72; const s = boyali ? c : hex(renk); return { ad, rgb: s, lab: lab(...s), boyali }; }); }
function renkNo(c, A) { const l = lab(...c), doy = Math.hypot(l[1], l[2]); if (doy < 9 && l[0] > GRI_) return 0; let b = 0, m = 1e9; A.forEach((a, i) => { const d = fark(l, a.lab); if (d < m) { m = d; b = i + 1; } }); return fark(l, [98, 0, 0]) < m * .55 ? 0 : b; }

/* Çalışma alanındaki baskı çizgileri: okurken sayılmaz */
const onbellek = new Map();
function baski(k) { const a = k.no + '/' + (k.v || 0) + (k.sehir || ''); if (onbellek.has(a)) return onbellek.get(a); const c = sayfaTuval(k, K), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, w = c.width, n = w * c.height, m = new Uint8Array(n); for (let i = 0; i < n; i++) if (d[i * 4 + 1] < 236) for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) { const j = i + y * w + x; if (j >= 0 && j < n) m[j] = 1; } if (onbellek.size > 5) onbellek.clear(); onbellek.set(a, m); return m; }

/* Renk bölgeleri: 1 mm aralıklı ızgara */
function bolgeler(im, k, A, alan) {
  const mas = baski(k), s = new Uint8Array(B.w * B.h); for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) { const i = y * B.w + x; if (alan && alan[i] !== 1) continue; const c = ort(im, B.x + x, B.y + y, 1, 1, mas); s[i] = c ? renkNo(c, A) : 255; }
  const t = Uint8Array.from({ length: s.length }, (_, i) => +(!alan || alan[i] === 1)); let o = cogunluk(s, 2, t); for (let i = 0; i < o.length; i++) if (o[i] === 255) o[i] = 0; o = cogunluk(o, 2, t);
  parcalar(o.slice(), B.w, B.h, (h, c) => { if (c && h.length < 25 || !c && h.length < 60) { const say = {}; for (const j of h) for (const q of [j - 1, j + 1, j - B.w, j + B.w]) { const v = o[q]; if (v !== undefined && v !== c && t[q]) say[v] = (say[v] || 0) + 1; } const e = Object.entries(say).sort((a, b) => b[1] - a[1])[0]; if (e) for (const j of h) if (t[j]) o[j] = +e[0]; } });
  return o;
}
/* Boyanan alanın görüntüsü: beyaz kâğıt tam beyaz olur */
function resim(im, r, olcek = K) { const c = tuval(Math.round(r.w * K), Math.round(r.h * K)), g = c.getContext('2d'), x = Math.round((B.x + r.x) * K), y = Math.round((B.y + r.y) * K), o = new ImageData(c.width, c.height); for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) { const a = ((y + j) * im.width + x + i) * 4, b = (j * c.width + i) * 4; for (let q = 0; q < 3; q++) o.data[b + q] = Math.min(255, Math.max(0, (im.data[a + q] - 14) * 1.13)); o.data[b + 3] = 255; } g.putImageData(o, 0, 0); return c; }
/* Öğrencinin kalem izi. Koyu iz doğrudan sayılır. İnce ve soluk iz (tükenmez, kurşun kalem) çevresindeki kâğıttan ne kadar koyu olduğuna bakılarak bulunur:
   çevresinden koyu ve 3 mm'den dar olan, kâğıdın baskısında o yerde bulunmayan ve en az 3 mm uzayan izler alınır. */
let OKUNAN = null; const izler = new WeakMap();
const gri = d => { const a = new Float32Array(d.length / 4); for (let i = 0; i < a.length; i++) a[i] = Math.min(d[i * 4] * .5 + d[i * 4 + 1] * .5, d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11); return a; };
function yumusat(a, w) { const h = a.length / w, t = new Float32Array(a.length), o = new Float32Array(a.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; t[i] = (a[x ? i - 1 : i] + 2 * a[i] + a[x < w - 1 ? i + 1 : i]) / 4; } for (let i = 0; i < a.length; i++) o[i] = (t[i >= w ? i - w : i] + 2 * t[i] + t[i + w < a.length ? i + w : i]) / 4; return o; }
function uc(a, w, r, enb) {   // r yarıçaplı karede en büyük ya da en küçük değer
  const n = a.length, h = n / w, L = 2 * r + 1, gec = (src, N, M, adim, sat) => { const o = new Float32Array(n), A = new Float32Array(N + 2 * r), P = new Float32Array(N + 2 * r), Q = new Float32Array(N + 2 * r), T = N + 2 * r, f = enb ? Math.max : Math.min; for (let m = 0; m < M; m++) { const b = m * sat; for (let i = 0; i < T; i++) A[i] = src[b + Math.min(N - 1, Math.max(0, i - r)) * adim]; for (let i = 0; i < T; i++) P[i] = i % L ? f(P[i - 1], A[i]) : A[i]; for (let i = T - 1; i >= 0; i--) Q[i] = i === T - 1 || (i + 1) % L === 0 ? A[i] : f(Q[i + 1], A[i]); for (let i = 0; i < N; i++) o[b + i * adim] = f(Q[i], P[i + 2 * r]); } return o; };
  return gec(gec(a, w, h, 1, w), h, w, w, 1);
}
const baskiGri = new Map(); function baskiTon(k) { const a = k.no + '/' + (k.v || 0) + (k.sehir || ''); if (baskiGri.has(a)) return baskiGri.get(a); const c = sayfaTuval(k, K), g = gri(c.getContext('2d').getImageData(0, 0, c.width, c.height).data), t = uc(yumusat(yumusat(g, c.width), c.width), c.width, 3, false); if (baskiGri.size > 2) baskiGri.clear(); baskiGri.set(a, t); return t; }
function kalem(im) {
  if (izler.has(im)) return izler.get(im).slice(); const w = im.width, n = w * im.height, m = new Uint8Array(n), d = im.data; for (let i = 0; i < n; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], e = Math.min(r, g, b), f = Math.max(r, g, b); if (r * .3 + g * .59 + b * .11 < 138 || e < 125 && f - e > 50) m[i] = 1; }
  if (OKUNAN && w === PW * K) {
    const g = yumusat(gri(d), w), T = baskiTon(OKUNAN), kap = uc(uc(g, w, 6, true), w, 6, false), s = new Uint8Array(n), X0 = Math.round(B.x * K), X1 = Math.round((B.x + B.w) * K), Y0 = Math.round(B.y * K), Y1 = Math.round((B.y + B.h) * K);
    let t = 0, c = 0; for (let y = Y0; y < Y1; y += 3) for (let x = X0; x < X1; x += 3) { const i = y * w + x; if (T[i] > 244) { const f = kap[i] - g[i]; if (f < 14) { t += f; c++; } } } const kum = c ? t / c : 3, az = Math.max(13, kum * 2.6), cok = az * 1.7;
    for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) { const i = y * w + x, f = kap[i] - g[i]; if (f > az && g[i] < T[i] * kap[i] / 250 - az) s[i] = f > cok ? 2 : 1; }
    const q = []; for (let i = 0; i < n; i++) { if (!s[i] || s[i] === 3) continue; q.length = 0; q.push(i); let guc = 0, x0 = w, x1 = 0, y0 = 1e9, y1 = 0; if (s[i] === 2) guc++; s[i] = 3; for (let a = 0; a < q.length; a++) { const p = q[a], x = p % w, y = p / w | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; for (let v = -2; v < 3; v++) for (let u = -2; u < 3; u++) { const z = p + v * w + u; if (s[z] && s[z] !== 3) { if (s[z] === 2) guc++; s[z] = 3; q.push(z); } } } if (Math.max(x1 - x0, y1 - y0) >= 3 * K && guc > q.length * .2) for (const p of q) m[p] = 1; }
  }
  izler.set(im, m); return m.slice();
}

/* El çizimi işaret: dış çevresinin biçimine ve ortasındaki çizgiye bakılır, açık kalmış çizgi sorun olmaz */
function isaretOku(mk, w, r, izin) {
  const P = [], x0 = Math.round((B.x + r.x + 2.5) * K), y0 = Math.round((B.y + r.y + 2.5) * K), x1 = Math.round((B.x + r.x + r.w - 2.5) * K), y1 = Math.round((B.y + r.y + r.h - 2.5) * K); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (mk[y * w + x]) P.push([x, y]); if (P.length < 90) return null;
  P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const yar = L => { const h = []; for (const p of L) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(p); } return h; }, a = yar(P), b = yar([...P].reverse()), Z = a.slice(0, -1).concat(b.slice(0, -1));
  let al = 0; Z.forEach((p, i) => { const q = Z[(i + 1) % Z.length]; al += p[0] * q[1] - q[0] * p[1]; }); al = Math.abs(al) / 2;
  let en = [1e9]; for (let t = 0; t < 90; t += 3) { const c = Math.cos(t * Math.PI / 180), s = Math.sin(t * Math.PI / 180); let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const [x, y] of Z) { const u = x * c + y * s, v = y * c - x * s; a0 = Math.min(a0, u); a1 = Math.max(a1, u); b0 = Math.min(b0, v); b1 = Math.max(b1, v); } const A = (a1 - a0) * (b1 - b0); if (A < en[0]) en = [A, a1 - a0, b1 - b0]; }
  const uz = Math.max(en[1], en[2]), kisa = Math.min(en[1], en[2]); if (uz < 6 * K) return null; const var_ = t => izin.includes(t); if (kisa < uz * .3) return var_('cizgi') ? 'cizgi' : null;
  let cx = 0, cy = 0; for (const [x, y] of Z) { cx += x; cy += y; } cx = P.reduce((s, p) => s + p[0], 0) / P.length; cy = P.reduce((s, p) => s + p[1], 0) / P.length; const ic = P.filter(p => Math.hypot(p[0] - cx, p[1] - cy) < uz * .14).length, dolu = P.length / al, oran = al / en[0];
  if (ic > uz * .14 * 2 && dolu < .6) return var_('carpi') ? 'carpi' : null; const b_ = oran < .665 ? 'ucgen' : oran < .885 ? 'daire' : 'kare'; return var_(b_) ? b_ : null;
}

/* Kesik çizgi üstündeki duvarlar. dik[y][x]: hücrenin solundaki, yat[y][x]: üstündeki duvar */
function duvarlar(im, k) {
  const z = IZ(k), m = kalem(im), w = im.width, dol = (x, y, yatay, L) => { let n = 0, t = 0; for (let s = L * .14; s < L * .86; s += .5) { t++; for (let e = -3; e <= 3; e += .5) { const X = Math.round((B.x + x + (yatay ? s : e)) * K), Y = Math.round((B.y + y + (yatay ? e : s)) * K); if (m[Y * w + X]) { n++; break; } } } return n / t > .62; };
  const dik = [], yat = []; for (let j = 0; j < z.r; j++) { dik.push([]); for (let i = 0; i <= z.c; i++) dik[j].push(dol(z.x + i * z.w, z.y + j * z.h, false, z.h)); } for (let j = 0; j <= z.r; j++) { yat.push([]); for (let i = 0; i < z.c; i++) yat[j].push(dol(z.x + i * z.w, z.y + j * z.h, true, z.w)); } return { z, dik, yat };
}
function yolBul({ z, dik, yat }) {   // enine arama: en kısa yol ve bakılan hücrelerin sırası
  const ac = (x, y, i) => i === 0 ? x + 1 < z.c && !dik[y][x + 1] : i === 1 ? y + 1 < z.r && !yat[y + 1][x] : i === 2 ? x > 0 && !dik[y][x] : y > 0 && !yat[y][x], on = new Map([['0,0', null]]), sira = [[0, 0]];
  for (let a = 0; a < sira.length; a++) { const [x, y] = sira[a]; if (x === z.c - 1 && y === z.r - 1) break; [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([p, q], i) => { const n = `${x + p},${y + q}`; if (ac(x, y, i) && !on.has(n)) { on.set(n, [x, y]); sira.push([x + p, y + q]); } }); }
  const son = `${z.c - 1},${z.r - 1}`; if (!on.has(son)) return { sira, yol: null }; const yol = []; for (let p = [z.c - 1, z.r - 1]; p; p = on.get(p.join())) yol.unshift(p); return { sira, yol };
}
function rayBul(im) {   // soldan sağa tek çizgi: her sütunda izin en uygun yeri
  const m = kalem(im), w = im.width, t = TREN, X = [], son = t.x1 - t.x0, ad = []; let y = null, bos = 0;
  for (let y = Math.round(B.y * K), g = new Uint8Array(m.length), q = []; y < (B.y + B.h) * K; y++) for (let x = Math.round(B.x * K); x < (B.x + B.w) * K; x++) { const i = y * w + x; if (!m[i] || g[i]) continue; q.length = 0; q.push(i); g[i] = 1; for (let a = 0; a < q.length; a++) for (const v of [-w, 0, w]) for (const u of [-1, 0, 1]) { const z = q[a] + v + u; if (m[z] && !g[z]) { g[z] = 1; q.push(z); } } if (q.length < 18) for (const z of q) m[z] = 0; }   // tek tük noktalar çizgi sayılmaz
  for (let i = 0; i <= son; i++) { const px = Math.round((B.x + t.x0 + i) * K), l = [], var_ = v => { const a = Math.round((B.y + v) * K) * w + px; return m[a] || m[a - 1] || m[a + 1]; }; for (let v = 2; v < 142;) { if (var_(v)) { let u = v, son_ = v; while (u < 142 && u - son_ < 1.2) { if (var_(u)) son_ = u; u += .25; } l.push([v, son_]); v = u; } v += .25; } ad.push(l); }
  /* Her sütunda önceki parçaya en yakın parça: dik inen çizgi tek sütunda uzun bir parçadır, uçlarından ölçülür */
  for (let i = 0; i <= son; i++) { const o = y || [t.y0, t.y0]; let b = null, e = 1e9; for (const v of ad[i]) { const d = Math.max(0, v[0] - o[1], o[0] - v[1]); if (d < e) { e = d; b = v; } } if (b && (e < 10 + bos * 2 || !y)) { const on = y ? (y[0] + y[1]) / 2 : t.y0; y = b; bos = 0; X.push(b[1] - b[0] > 6 ? (Math.abs(b[0] - on) > Math.abs(b[1] - on) ? b[0] : b[1]) * .6 + (b[0] + b[1]) * .2 : (b[0] + b[1]) / 2); } else { bos++; X.push(null); } }
  const dolu = X.filter(v => v !== null).length / X.length; if (dolu < .55) return null; for (let i = 0; i < X.length; i++) if (X[i] === null) { let a = i - 1, b = i; while (b < X.length && X[b] === null) b++; const p = X[a] ?? X[b], q = X[b] ?? p; for (let j = i; j < b; j++) X[j] = p + (q - p) * (j - a) / (b - a); i = b; }
  const o = X.map((_, i) => { let s = 0, n = 0; for (let j = Math.max(0, i - 3); j <= Math.min(X.length - 1, i + 3); j++) { s += X[j]; n++; } return s / n; }); return o.map(v => Math.max(0, t.taban - v));
}

/* ---------- Kâğıdı okuma: konu türüne göre sahnenin kullanacağı veri ---------- */
function kareOku(im, k, o) {
  const z = o.z = IZ(k), mas = baski(k); o.hucre = []; o.renk = []; for (let j = 0; j < z.r; j++) for (let i = 0; i < z.c; i++) { const e = Math.min(z.w, z.h) * .16, x = B.x + z.x + i * z.w + e, y = B.y + z.y + j * z.h + e, w = z.w - 2 * e, h = z.h - 2 * e, oy = {}; let t = 0; for (let q = 0; q < 6; q++) for (let p = 0; p < 6; p++) { const c = ort(im, x + p * w / 6, y + q * h / 6, w / 6, h / 6, mas); if (!c) continue; t++; let s; if (o.anahtar) s = renkNo(c, o.anahtar); else { const l = lab(...c); s = Math.hypot(l[1], l[2]) > 9 || l[0] < GRI_ ? 1 : 0; } oy[s] = (oy[s] || 0) + 1; } const [s, c] = Object.entries(oy).sort((a, b) => b[1] - a[1])[0]; o.hucre.push(c > t * .4 ? +s : 0); o.renk.push(ort(im, x, y, w, h, mas) || [255, 255, 255]); } return z;
}
const sayiTR = n => n.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
async function oku(im, k) { OKUNAN = k; try { return await oku_(im, k); } finally { OKUNAN = null; } }
async function oku_(im, k) {
  const v = k.v || 0, o = { tip: k.tip, v }, W = B.w, n = W * B.h; if (EK[k.tip]?.yeni) EK[k.tip].alan(v, k); if (k.anahtar) o.anahtar = anahtarOku(im, k); const uyari = k.anahtar && o.anahtar.some(a => !a.boyali) ? ' Renk kutularından boş kalan var, hazır renkler kullanıldı.' : '';
  if (EK[k.tip]) { await EK[k.tip].oku(im, k, o); o.sonuc += uyari; return o; }
  if (k.tip === 'turkiye' || k.tip === 'cephe') {
    const T = await turkiye(); Object.assign(o, { yuk: T.yuk, alan: T.alan, gercek: T.sinif, sinif: bolgeler(im, k, o.anahtar, T.alan), resim: resim(im, { x: 0, y: 0, w: B.w, h: B.h }) }); let top = 0, boya = 0, dog = 0; for (let i = 0; i < n; i++) if (T.alan[i] === 1) { top++; if (o.sinif[i]) { boya++; if (o.sinif[i] === T.sinif[i]) dog++; } }
    o.bos = boya < top * .02; o.sonuc = k.tip === 'turkiye' ? `Haritanın %${Math.round(boya / top * 100)} kadarı boyandı. Boyanan yerin %${Math.round(dog / Math.max(1, boya) * 100)} kadarı gerçek yükseltiyle aynı.` : o.anahtar.map((a, i) => { let c = 0; for (const s of o.sinif) if (s === i + 1) c++; return `${k.anahtar[i][2]}: haritanın %${Math.round(c / top * 100)} kadarı`; }).join('. ') + '.';
  } else if (k.tip === 'arazi') {
    o.sinif = bolgeler(im, k, o.anahtar); o.resim = resim(im, { x: 0, y: 0, w: B.w, h: B.h }); const c = k.anahtar.map((a, i) => { let t = 0; for (const s of o.sinif) if (s === i + 1) t++; return t; }); o.bos = c.every(t => t < n * .005); o.sonuc = c.map((t, i) => t ? `${k.anahtar[i][2]} %${Math.round(t / n * 100)}` : '').filter(Boolean).join(', ') + '.';
    if (k.kontrol) o.sonuc = k.kontrol.map(([ad, ix, iy, yer]) => { const i = k.anahtar.findIndex(a => a[2] === ad) + 1; let x = 0, y = 0, t = 0; o.sinif.forEach((s, j) => { if (s === i) { x += j % W; y += j / W | 0; t++; } }); if (t < 150) return `${ad} boyanmamış`; x /= t * W; y /= t * B.h; const d = (ix < 0 ? x < .42 : ix > 0 ? x > .58 : 1) && (iy < 0 ? y < .45 : iy > 0 ? y > .55 : 1) && (ix || iy || Math.abs(x - .5) < .2 && Math.abs(y - .5) < .25); return `${ad} ${yer}${d ? ', doğru' : ' olmalıydı'}`; }).join('. ') + '.';
  } else if (k.tip === 'ton') {
    const h = new Float32Array(n); let t = 0; for (let y = 0; y < B.h; y++) for (let x = 0; x < W; x++) { const c = ort(im, B.x + x, B.y + y, 1, 1); t += h[y * W + x] = Math.max(0, 1 - (c[0] * .3 + c[1] * .59 + c[2] * .11) / 244); } const s = [...h].sort((a, b) => a - b), e = Math.max(.25, s[n * .985 | 0]); o.koyu = bulanik(h.map(a => Math.min(1, a / e)), null, 1); o.resim = resim(im, { x: 0, y: 0, w: B.w, h: B.h }); o.bos = t / n < .015; let a = 0, b = 0; for (const q of o.koyu) q < .33 ? a++ : q < .66 ? b++ : 0; o.sonuc = `Açık ton %${Math.round(a / n * 100)}, orta ton %${Math.round(b / n * 100)}, koyu ton %${Math.round((n - a - b) / n * 100)}.`;
  } else if (['kup', 'bahce', 'grafik'].includes(k.tip)) {
    const z = kareOku(im, k, o);
    o.bos = !o.hucre.some(Boolean); const at = (x, y) => x < 0 || y < 0 || x >= z.c || y >= z.r ? 0 : o.hucre[y * z.c + x];
    if (k.tip === 'kup') { let hac = 0, yuz = 0; for (let y = 0; y < z.r; y++) for (let x = 0; x < z.c; x++) { const h = at(x, y); hac += h; if (!h) continue; yuz += 2; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) yuz += Math.max(0, h - at(x + a, y + b)); } o.hacim = hac; o.sonuc = k.gorunus ? `Yapıda ${hac} birimküp var. Hacmi ${hac} birimküp, yüzey alanı ${yuz} birimkare.` : `Yapıda ${hac} küp var. En yüksek kule ${Math.max(...o.hucre)} küp.`; }
    else if (k.tip === 'bahce') { o.bahce = []; parcalar(Uint8Array.from(o.hucre), z.c, z.r, (h, s) => { if (!s) return; let c = 0; for (const j of h) { const x = j % z.c, y = j / z.c | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!at(x + a, y + b)) c++; } const xs = h.map(j => j % z.c), ys = h.map(j => j / z.c | 0), en = Math.max(...xs) - Math.min(...xs) + 1, boy = Math.max(...ys) - Math.min(...ys) + 1; o.bahce.push({ h, alan: h.length, cevre: c, en, boy, dik: en * boy === h.length, x: (Math.min(...xs) + Math.max(...xs) + 1) / 2, y: (Math.min(...ys) + Math.max(...ys) + 1) / 2 }); }); o.sonuc = o.bahce.slice(0, 4).map((b, i) => `${i + 1}. bahçe: ${b.dik ? `${b.en} x ${b.boy}, ` : ''}alanı ${b.alan} m², çevresi ${b.cevre} m`).join('. ') + (o.bahce.length > 4 ? ` ve ${o.bahce.length - 4} bahçe daha.` : '.'); Kagit.BAHCE?.sina(o); }
    else { o.sutun = []; let acik = false; for (let x = 0; x < z.c; x++) { let h = 0; while (h < z.r && at(x, z.r - 1 - h)) h++; for (let y = 0; y < z.r - h; y++) if (at(x, y)) acik = true; const r = o.renk[(z.r - 1) * z.c + x]; o.sutun.push({ n: h, renk: r }); } const d = o.sutun.filter(s => s.n), t = d.reduce((a, s) => a + s.n, 0); o.bos = !d.length; o.sonuc = `Sütunlar: ${o.sutun.map(s => s.n).join(', ')}. Toplam ${t}, en çok ${Math.max(0, ...o.sutun.map(s => s.n))}.` + (acik ? ' Arada boş kalan kare var, sütunu alttan başlayarak doldur.' : ''); if (k.hedef) { o.adlar = k.adlar; const y = o.sutun.flatMap((s, i) => s.n === k.hedef[i] ? [] : [k.adlar[i].toLocaleLowerCase('tr')]); o.sonuc = (y.length ? `Metne yeniden bak: ${y.join(', ')}.` : `Beş gün de metinle aynı. Toplam ${t} kitap.`) + (acik ? ' Arada boş kare var.' : ''); } }
  } else if (k.tip === 'labirent') { Object.assign(o, duvarlar(im, k)); Object.assign(o, yolBul(o)); const d = o.dik.flat().filter(Boolean).length + o.yat.flat().filter(Boolean).length; o.bos = !d; o.sonuc = o.yol ? `Çıkış bulundu. En kısa yol ${o.yol.length - 1} adım${k.arama ? `, robot bunun için ${o.sira.length} kareye baktı` : ''}.` : 'Çıkışa giden yol yok. Bir duvarda kapı aç.'; }
  else if (k.tip === 'plan') { Object.assign(o, duvarlar(im, k)); const d = o.dik.flat().filter(Boolean).length + o.yat.flat().filter(Boolean).length; o.bos = !d; const z = o.z, g = new Uint8Array(z.c * z.r); let oda = 0; for (let s = 0; s < g.length; s++) { if (g[s]) continue; const h = [s]; g[s] = 1; let dis = false; for (let a = 0; a < h.length; a++) { const x = h[a] % z.c, y = h[a] / z.c | 0; for (const [p, q, e] of [[1, 0, o.dik[y][x + 1]], [-1, 0, o.dik[y][x]], [0, 1, o.yat[y + 1][x]], [0, -1, o.yat[y][x]]]) { if (e) continue; const X = x + p, Y = y + q; if (X < 0 || Y < 0 || X >= z.c || Y >= z.r) { dis = true; continue; } if (!g[Y * z.c + X]) { g[Y * z.c + X] = 1; h.push(Y * z.c + X); } } } if (!dis) oda++; } o.sonuc = `${d * 1} metre duvar çizildi${oda ? `. Hiç kapısı olmayan ${oda} bölüm var` : ''}.`; }
  else if (k.tip === 'tren') { o.ray = rayBul(im); o.bos = !o.ray; if (o.ray) { const h0 = o.ray[0], i = o.ray.findIndex((h, j) => j > 4 && h > h0 - .4); o.takil = i < 0 ? null : i; o.sonuc = i < 0 ? `Araba bitişe ulaşır. En hızlı yeri en alçak nokta: ${sayiTR((h0 - Math.min(...o.ray)) / 5)} metre aşağısı.` : 'Araba takılır, çünkü önündeki tepe başlangıç kadar yüksek. Sürtünme olmasa bile başladığı yükseklikten yukarı çıkamaz.'; } }
  else if (k.tip === 'mahalle' || k.tip === 'yer') { const m = kalem(im), isr = k.isaret || ISARET[k.tip], izin = isr.map(a => a[0]), ad = Object.fromEntries(isr); const kutu = k.tip === 'mahalle' ? Array.from({ length: MAH.nx * MAH.ny }, (_, i) => ({ i: i % MAH.nx, j: i / MAH.nx | 0, x: MAH.x + i % MAH.nx * MAH.u, y: MAH.y + (i / MAH.nx | 0) * MAH.u, w: MAH.u, h: MAH.u })) : YER_KUTU.map(q => ({ i: q[0], j: q[1], ...yerKutu(q) })); o.kutu = kutu.map(r => ({ i: r.i, j: r.j, t: isaretOku(m, im.width, r, izin) })); o.bos = !o.kutu.some(a => a.t); const c = {}; for (const a of o.kutu) if (a.t) c[ad[a.t]] = (c[ad[a.t]] || 0) + 1; o.sonuc = Object.entries(c).map(([a, s]) => k.en ? `${s} ${a.toLowerCase()}${s > 1 ? 's' : ''}` : `${s} ${a.toLocaleLowerCase('tr')}`).join(', ') + '.'; EK.mahalleEk?.(k, o); }
  else { const r = k.tip === 'vazo' ? VAZO : k.tip === 'cini' ? { x: KARO.x, y: KARO.y, w: KARO.a, h: KARO.a } : { x: 0, y: 0, w: B.w, h: B.h }; o.resim = resim(im, r); const d = o.resim.getContext('2d').getImageData(0, 0, o.resim.width, o.resim.height).data; let c = 0; for (let i = 0; i < d.length; i += 4) { const e = Math.max(d[i], d[i + 1], d[i + 2]); if (e > 110 && e - Math.min(d[i], d[i + 1], d[i + 2]) > 40) c++; } o.bos = c < d.length / 4 * .004; if (k.tip === 'kelebek') o.resim = kirp(o.resim); if (k.tip === 'acinim') o.net = acinim(v); o.sonuc = { kelebek: 'Sol kanat aynalandı, sağ kanat oldu.', vazo: 'Motif vazoya sarıldı.', cini: 'Karo duvara döşendi.', gezegen: takim(k) === 'gda' ? 'Ay hem kendi çevresinde hem Dünya\'nın çevresinde döner. İki turu da aynı sürede tamamlar, bu yüzden Dünya\'dan hep aynı yüzü görünür. Boyutlar gerçek oranda değil.' : 'Gezegenler Güneş\'in çevresinde dolanıyor. Boyutlar ve uzaklıklar gerçek oranda değil.', acinim: `Açınım katlandı: ${k.cisim ? k.cisim[v].toLocaleLowerCase('tr') : ''}.` }[k.tip]; }
  o.sonuc += uyari; return o;
}
function kirp(c) { const o = tuval(c.width, c.height), g = o.getContext('2d'); g.save(); g.scale(K, K); g.clip(kelebekYol()); g.scale(1 / K, 1 / K); g.drawImage(c, 0, 0); { g.translate(c.width, 0); g.scale(-1, 1); g.beginPath(); g.rect(0, 0, c.width / 2, c.height); g.clip(); g.drawImage(c, 0, 0); } g.restore(); return o; }

/* ---------- Örnek: öğrenci boyamış gibi ---------- */
async function ornek(k) {
  await hazirla(k); const c = sayfaTuval(k, K), g = c.getContext('2d'), v = k.v || 0; let s = 7; const R = () => (s = Math.imul(s, 48271) % 2147483647, (s >>> 0) % 1000 / 1000); g.scale(K, K); g.globalCompositeOperation = 'multiply'; const boya = (r, f) => { g.fillStyle = r; g.beginPath(); f(); g.fill(); };
  if (k.anahtar) k.anahtar.forEach(([, r], i) => { const l = LEJ(i); boya(r, () => g.rect(l.x + .6, l.y + .6, l.w - 1.2, l.h - 1.2)); }); g.translate(B.x, B.y); const z = k.izgara && IZ(k), kare = (i, j, r) => boya(r, () => g.rect(z.x + i * z.w + .8, z.y + j * z.h + .8, z.w - 1.6, z.h - 1.6)), ciz = (w, f) => { g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#1b2440'; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; f(); };
  const RENK = ['#ff6b3d', '#ffd21f', '#3fa34d', '#2f7fd6', '#b04bc9', '#f2619c', '#35c2c9', '#8a5a2b'], el = (cx, cy, rx, ry, r) => boya(r, () => { for (let i = 0; i < 26; i++) { const t = i / 26 * 6.283, q = 1 + .12 * Math.sin(t * 3 + cx) + .06 * Math.sin(t * 7); g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(t) * rx * q, cy + Math.sin(t) * ry * q); } });
  const T = k.tip; if (EK[T]) { EK[T].ornek(g, k, v, { R, boya, kare, ciz, RENK, el, z }); return c; }
  if (T === 'turkiye') for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) { let q = TRV.sinif[y * B.w + x]; if (!q) continue; if (x > 150 && x < 190 && y > 55 && y < 78) q = 2; g.fillStyle = k.anahtar[q - 1][1]; g.fillRect(x, y, 1.02, 1.02); }
  if (T === 'cephe') { const kod = { 0: ['Kars', 'Ardahan', 'Artvin', 'Iğdır', 'Erzurum', 'Ağrı'], 1: ['Adana', 'Gaziantep', 'Şanlıurfa', 'Kahramanmaraş', 'Hatay', 'Mersin', 'Osmaniye', 'Kilis'], 2: ['İzmir', 'Manisa', 'Aydın', 'Uşak', 'Kütahya', 'Afyonkarahisar', 'Eskişehir', 'Balıkesir', 'Bursa', 'Denizli', 'Bilecik'] }, L = TRV.il; for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) { if (TRV.alan[y * B.w + x] !== 1) continue; let b, m = 1e9; for (const i of L) { const d = (i[1] - x) ** 2 + (i[2] - y) ** 2; if (d < m) { m = d; b = i[0]; } } for (const c in kod) if (kod[c].includes(b)) { g.fillStyle = k.anahtar[c][1]; g.fillRect(x, y, 1.02, 1.02); } } }
  if (T === 'arazi') { const A = k.anahtar.map(a => a[1]), ad = Object.fromEntries(k.anahtar.map(a => [a[4] || a[2].split(',')[0], a[1]])); g.globalCompositeOperation = 'source-over'; boya(ad.Ova || ad.Orman, () => g.rect(1, 1, 254, 142)); if (k.kontrol) { el(128, 32, 84, 18, ad['Dağ']); el(40, 88, 34, 40, ad.Orman); el(214, 88, 34, 40, ad.Plato); el(128, 84, 26, 15, ad['Göl']); } else el(196, 100, 52, 36, ad.Plato || ad['Çöl'] || ad.Ova), el(72, 50, 50, 34, ad['Dağ']), el(150, 40, 30, 18, ad['Dağ']), el(108, 108, 34, 20, ad['Göl']); }
  if (T === 'ton') { g.globalCompositeOperation = 'source-over'; const q = g.createLinearGradient(0, 0, 256, 0); q.addColorStop(0, '#dcdcdc'); q.addColorStop(1, '#a8a8a8'); g.fillStyle = q; g.fillRect(1, 1, 254, 142); const t = g.createRadialGradient(104, 52, 6, 124, 70, 56); t.addColorStop(0, '#fafafa'); t.addColorStop(.5, '#9a9a9a'); t.addColorStop(1, '#2c2c2c'); boya(t, () => g.arc(124, 70, 54, 0, 7)); g.globalAlpha = .7; boya('#333', () => g.ellipse(170, 126, 60, 9, 0, 0, 7)); g.globalAlpha = 1; }
  if (T === 'kup') { const H = [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 5, 4, 3, 2, 1, 0, 0, 0, 0], [0, 4, 0, 0, 0, 1, 0, 3, 3, 0], [0, 3, 0, 0, 0, 1, 0, 3, 5, 0], [0, 2, 1, 1, 1, 1, 0, 0, 2, 0], [0, 0, 0, 0, 0, 0, 0, 0, 1, 0]]; H.forEach((r, j) => r.forEach((h, i) => h && kare(i, j, k.anahtar[h - 1][1]))); }
  if (T === 'bahce' && k.v) Kagit.BAHCE.G[k.v].o.forEach(([a, b], n) => { for (let j = 1; j <= b; j++) for (let i = 1 + n * 9; i <= a + n * 9 && i < 16; i++) kare(i, j, ['#3fa34d', '#2f7fd6'][n]); });
  else if (T === 'bahce') { for (let j = 1; j < 4; j++) for (let i = 1; i < 7; i++) kare(i, j, '#3fa34d'); for (let j = 1; j < 3; j++) for (let i = 8; i < 15; i++) kare(i, j, '#2f7fd6'); for (let j = 5; j < 8; j++) for (let i = 3; i < 6; i++) kare(i, j, '#f58220'); kare(9, 5, '#dc2f3a'); kare(9, 6, '#dc2f3a'); kare(10, 6, '#dc2f3a'); kare(11, 6, '#dc2f3a'); }
  if (T === 'grafik') (k.hedef || [3, 6, 8, 5, 2, 7, 4]).forEach((n, i) => { for (let j = 0; j < n; j++) kare(i, z.r - 1 - j, RENK[i]); });
  if (T === 'gezegen') TAKIM[takim(k)].forEach(([ad, x, y, r], i) => { const q = { 'Güneş': ['#ffc21f', '#ff8a2a'], 'Dünya': ['#3d8fe0', '#3fa34d'], Ay: ['#c9ced8', '#98a0b0'], 'Merkür': ['#a99a8a', '#857566'], 'Venüs': ['#f0c46a', '#d79a3e'], Mars: ['#dc5b3a', '#a83c26'], 'Jüpiter': ['#e8b787', '#b9743f'], 'Satürn': ['#ecd08c', '#c69f55'], 'Uranüs': ['#8fdbe0', '#5fb9c6'], 'Neptün': ['#3d6be0', '#2747a8'] }[ad]; g.save(); g.beginPath(); g.arc(x, y, r - .6, 0, 7); g.clip(); boya(q[0], () => g.rect(x - r, y - r, 2 * r, 2 * r)); g.globalCompositeOperation = 'source-over'; if (ad === 'Jüpiter' || ad === 'Satürn') for (let t = -3; t < 4; t += 2) boya(q[1], () => g.rect(x - r, y + t * r * .25, 2 * r, r * .2)); else for (let t = 0; t < 6; t++) el(x + (R() - .5) * r * 1.5, y + (R() - .5) * r * 1.5, r * (.15 + R() * .2), r * (.12 + R() * .15), q[1]); g.restore(); g.globalCompositeOperation = 'multiply'; });
  if (T === 'kelebek') { g.save(); g.beginPath(); g.rect(0, 0, 127, 144); g.clip(); g.clip(kelebekYol()); boya('#f58220', () => g.rect(0, 0, 128, 72)); boya('#2f7fd6', () => g.rect(0, 72, 128, 72)); el(58, 37, 15, 12, '#ffd21f'); el(70, 105, 13, 12, '#f2619c'); el(98, 30, 8, 7, '#dc2f3a'); g.restore(); }
  if (T === 'vazo') for (let i = 0; i < 8; i++) { const x = VAZO.x + i * 30, y = VAZO.y; boya('#2f7fd6', () => g.rect(x, y + 1, 30, 15)); boya('#2f7fd6', () => g.rect(x, y + 64, 30, 15)); boya(RENK[i % 2 ? 0 : 1], () => { g.moveTo(x + 15, y + 20); g.lineTo(x + 27, y + 40); g.lineTo(x + 15, y + 60); g.lineTo(x + 3, y + 40); }); }
  if (T === 'cini') { const m = [KARO.x + 68, KARO.y + 68]; g.globalCompositeOperation = 'source-over'; g.save(); g.beginPath(); g.rect(KARO.x + .5, KARO.y + .5, 135, 135); g.clip(); boya('#1f4fa3', () => g.rect(KARO.x, KARO.y, 136, 136)); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) boya('#dc2f3a', () => g.arc(KARO.x + a * 136, KARO.y + b * 136, 20, 0, 7)); g.translate(...m); boya('#35c2c9', () => { for (let i = 0; i < 16; i++) { const r = i % 2 ? 52 : 66, t = i * Math.PI / 8; g[i ? 'lineTo' : 'moveTo'](Math.sin(t) * r, -Math.cos(t) * r); } }); for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.fillStyle = i % 2 ? '#fff' : '#dc2f3a'; g.fill(new Path2D('M0 0C14 -12 14 -34 0 -50C-14 -34 -14 -12 0 0')); } boya('#ffd21f', () => g.arc(0, 0, 9, 0, 7)); g.restore(); }
  if (T === 'acinim') { const a = acinim(v); if (a.yuz) a.yuz.forEach((f, i) => boya(RENK[i], () => f.p.forEach(([x, y], j) => g[j ? 'lineTo' : 'moveTo'](x, y)))); else if (a.silindir) { const q = a.silindir; for (let i = 0; i < 6; i++) boya(RENK[i], () => g.rect(q.x + i * q.L / 6, q.y, q.L / 6, q.h)); boya('#ffd21f', () => g.arc(q.x + q.L / 2, q.y - q.r, q.r, 0, 7)); boya('#f2619c', () => g.arc(q.x + q.L / 2, q.y + q.h + q.r, q.r, 0, 7)); } else { const q = a.koni, o = Math.PI / 2; for (let i = 0; i < 5; i++) boya(RENK[i], () => { g.moveTo(q.x, q.y); g.arc(q.x, q.y, q.R, o - q.aci / 2 + i * q.aci / 5, o - q.aci / 2 + (i + 1) * q.aci / 5); }); boya('#35c2c9', () => g.arc(q.x, q.y + q.R + q.r, q.r, 0, 7)); } }
  if (T === 'labirent' || T === 'plan') ciz(1.8, () => {
    const L = (a, b, c, d) => { cizgi(g, [[z.x + a * z.w, z.y + b * z.h + R() - .5], [z.x + c * z.w, z.y + d * z.h + R() - .5]]); g.stroke(); };
    if (T === 'labirent') [[0, 0, 14, 0], [0, 0, 0, 8], [14, 0, 14, 8], [0, 8, 14, 8], [1, 0, 1, 3], [1, 4, 3, 4], [2, 1, 2, 4], [2, 1, 5, 1], [3, 2, 6, 2], [6, 2, 6, 5], [3, 2, 3, 6], [1, 5, 1, 7], [1, 7, 5, 7], [5, 3, 5, 7], [4, 3, 4, 5], [7, 0, 7, 4], [6, 6, 9, 6], [7, 7, 7, 8], [8, 1, 8, 5], [8, 5, 11, 5], [9, 0, 9, 3], [10, 1, 10, 4], [10, 4, 12, 4], [11, 1, 13, 1], [12, 2, 12, 6], [13, 1, 13, 5], [9, 7, 12, 7], [13, 6, 13, 7], [11, 6, 11, 7]].forEach(q => L(...q));
    else [[1, 1, 13, 1], [13, 1, 13, 7], [1, 1, 1, 7], [1, 7, 6, 7], [7, 7, 13, 7], [5, 1, 5, 3], [5, 4, 5, 7], [1, 4, 3, 4], [4, 4, 5, 4], [8, 1, 8, 3], [8, 4, 8, 7], [8, 4, 10, 4], [11, 4, 13, 4]].forEach(q => L(...q));
  });
  if (T === 'tren') ciz(1.8, () => { const t = TREN; g.beginPath(); for (let x = t.x0; x <= t.x1; x++) { const q = (x - t.x0) / (t.x1 - t.x0), y = t.y0 + (t.taban - 8 - t.y0) * Math.min(1, q * 3.2) ** 1.6 * (1 - .62 * Math.exp(-(((q - .5) / .085) ** 2)) - .4 * Math.exp(-(((q - .78) / .07) ** 2))); g[x === t.x0 ? 'moveTo' : 'lineTo'](x, y); } g.stroke(); });
  if (T === 'mahalle') ciz(1.5, () => (k.masal && v ? k.masal[v - 1] : k.duzen || ['ucgen,ucgen,,daire,daire,kare,', 'cizgi,cizgi,cizgi,cizgi,cizgi,cizgi,cizgi', 'daire,ucgen,carpi,cizgi,ucgen,ucgen,daire', ',ucgen,daire,cizgi,daire,ucgen,']).forEach((r, j) => r.split(',').forEach((t, i) => t && isaretCiz(g, t, MAH.x + (i + .5) * 36 + R() * 2 - 1, MAH.y + (j + .5) * 36 + R() * 2 - 1, 9 + R() * 3))));
  if (T === 'yer') ciz(1.5, () => ['ucgen', 'kare', 'daire', 'carpi', 'daire', '', 'ucgen', 'carpi'].forEach((t, i) => { if (!t) return; const r = yerKutu(YER_KUTU[i]); isaretCiz(g, t, r.x + 21, r.y + 21, 11); }));
  return c;
}
const hazirla = async k => { await EK[k.tip]?.hazir?.(k); if (k.tip === 'turkiye' || k.tip === 'cephe' || EK[k.tip]?.turkiye) await turkiye(); };

/* ---------- PDF ---------- */
async function pdf(liste) {
  await document.fonts.load('800 20px "Baloo 2"', 'Kâğıt şığ'); const enc = new TextEncoder(), parts = [], off = []; let len = 0; const put = d => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); len += b.length; }, obj = (id, body, data) => { off[id] = len; put(`${id} 0 obj\n${body}\n`); if (data) { put('stream\n'); put(data); put('\nendstream\n'); } put('endobj\n'); };
  put('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>'); obj(2, `<</Type/Pages/Count ${liste.length}/Kids[${liste.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
  for (let i = 0; i < liste.length; i++) { await hazirla(liste[i]); const c = sayfaTuval(liste[i], 200 / 25.4), id = 3 + i * 3, jpg = new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/jpeg', .92))).arrayBuffer()), draw = enc.encode('q 841.89 0 0 595.28 0 0 cm /I Do Q'); obj(id, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 841.89 595.28]/Resources<</XObject<</I ${id + 2} 0 R>>>>/Contents ${id + 1} 0 R>>`); obj(id + 1, `<</Length ${draw.length}>>`, draw); obj(id + 2, `<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>`, jpg); }
  const x = len; put(`xref\n0 ${off.length}\n0000000000 65535 f \n` + off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${off.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`); return new Blob(parts, { type: 'application/pdf' });
}
const U = { B, K, INK, SOLUK, IZ, yazi, cizgi, izgara, isaretCiz, ort, lab, hex, renkNo, baski, resim, kalem, isaretOku, rayBul, kareOku, parcalar, bolgeler, bulanik, duvarlar, turkiye, TR, yukle, tuval, sayiTR, TRV: () => TRV };
window.Kagit = { EK, U, KOK, fitH, PW, PH, B, K, TAKIM, takim, VAZO, KARO, MAH, TREN, ISARET, bul, duzelt, isikDuzelt, kimlikOku, netlik, oku, sayfa, sayfaTuval, ornek, pdf, hazirla, acinim, map, sayiTR };
})();
