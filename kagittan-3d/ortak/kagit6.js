/* Form altyapısı: yeni konuların kâğıtları alanlardan kurulur. Her alan kendini çizer, okur ve örneğini boyar. Ölçüler mm. */
(function () {
'use strict';
const { EK, U } = Kagit, { B, K, INK, SOLUK, GRI, TUM, yazi, resim, tuval, kucuk, yol, daire, kutu, yuvKutu, kes, kalem, baski, lab, renkNo, isaretCiz, isaretOku, cizimAyir } = U, N0 = '#6b7690';
/* Bir bölgedeki boyanmış noktalar. ic(x, y): nokta bölgede mi */
function boyali(im, mas, r, ic) { let n = 0, t = 0; const c = [0, 0, 0], W = im.width, d = im.data; for (let y = Math.round((B.y + r.y) * K); y < (B.y + r.y + r.h) * K; y += 2) for (let x = Math.round((B.x + r.x) * K); x < (B.x + r.x + r.w) * K; x += 2) { if (ic && !ic(x / K - B.x, y / K - B.y)) continue; const i = y * W + x; if (mas[i]) continue; t++; const a = d[i * 4], b = d[i * 4 + 1], e = d[i * 4 + 2], u = Math.max(a, b, e), v = Math.min(a, b, e); if (u - v > 22 || u < 205) { n++; c[0] += a; c[1] += b; c[2] += e; } } return { oran: n / Math.max(1, t), rgb: n ? c.map(q => q / n) : null }; }
/* Soluk boyayı sahnede canlı gösterir */
const canli = c => { const u = Math.max(...c), v = Math.min(...c); if (u - v < 18) return c; const k = Math.min(2.2, Math.max(1, 150 / (u - v))), o = (u + v) / 2; return c.map(q => Math.max(0, Math.min(255, o + (q - o) * k))); };
const onY = new Map(), yolP = d => { if (!onY.has(d)) { if (onY.size > 400) onY.clear(); onY.set(d, new Path2D(d)); } return onY.get(d); };
const sinirD = d => { const c = tuval(256, 144), g = c.getContext('2d', { willReadFrequently: true }); g.fill(yolP(d)); return g.getImageData(0, 0, 256, 144).data; }, sinirO = new Map();
const maske = d => { if (!sinirO.has(d)) { const m = sinirD(d); let x0 = 256, x1 = 0, y0 = 144, y1 = 0; for (let i = 0; i < 256 * 144; i++) if (m[i * 4 + 3] > 200) { const x = i % 256, y = i / 256 | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (sinirO.size > 400) sinirO.clear(); sinirO.set(d, { m, r: { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 } }); } return sinirO.get(d); };
const renkS = (a, k) => typeof a === 'number' ? k.anahtar[a - 1][1] : a;
const F = {
  /* Kareler. d(i, j): örnek rengi ya da anahtar numarası */
  kare: { ciz(g, f) { const { x, y, c, r, w, h } = f; g.strokeStyle = f.cizgi || '#8a95ad'; g.lineWidth = .45; g.beginPath(); for (let i = 0; i <= c; i++) { g.moveTo(x + i * w, y); g.lineTo(x + i * w, y + r * h); } for (let j = 0; j <= r; j++) { g.moveTo(x, y + j * h); g.lineTo(x + c * w, y + j * h); } g.stroke(); g.lineWidth = .9; g.strokeStyle = INK; g.strokeRect(x, y, c * w, r * h); f.sol?.forEach((t, j) => yazi(g, t, x - 2, y + (j + .5) * h + 1.6, f.ys || 4.6, 700, 'right')); f.ust?.forEach((t, i) => yazi(g, t, x + (i + .5) * w, y - 2, f.ys || 4.6, 700)); f.alt?.forEach((t, i) => yazi(g, t, x + (i + .5) * w, y + r * h + 5.4, f.ys || 4.6, 700)); },
    oku(im, f, k, o, q) { const L = []; for (let j = 0; j < f.r; j++) for (let i = 0; i < f.c; i++) { const e = Math.min(f.w, f.h) * .15, a = boyali(im, q.mas, { x: f.x + i * f.w + e, y: f.y + j * f.h + e, w: f.w - 2 * e, h: f.h - 2 * e }); L.push(a.oran > .36 ? o.anahtar && !f.serbest ? renkNo(a.rgb, o.anahtar) : canli(a.rgb) : 0); } return L; }, bos: d => !d.some(Boolean),
    ornek(g, f, k, { boya }, d) { for (let j = 0; j < f.r; j++) for (let i = 0; i < f.c; i++) { const a = typeof d === 'function' ? d(i, j) : Array.isArray(d) && typeof d[j] === 'string' ? +d[j][i] || 0 : d?.[j * f.c + i]; if (a) boya(renkS(a, k), () => g.rect(f.x + i * f.w + .7, f.y + j * f.h + .7, f.w - 1.4, f.h - 1.4)); } } },
  /* Boyanan bölgeler. L: [{ad, d, r, yx, yy}] */
  bol: { ciz(g, f) { f.L.forEach(b => { yol(g, yolP(b.d), b.kal || .8); if (b.ic) yol(g, yolP(b.ic), .5); if (b.ad && !b.gizli) yazi(g, b.ad, b.yx, b.yy, b.ys || f.ys || 4.6, 700, b.hiza || 'center'); }); },
    oku(im, f, k, o, q) { return f.L.map(b => { const s = maske(b.d), a = boyali(im, q.mas, s.r, (x, y) => s.m[((y | 0) * 256 + (x | 0)) * 4 + 3] > 200); if (a.oran < (f.esik || .22)) return 0; return o.anahtar && !f.serbest ? renkNo(a.rgb, o.anahtar) : { rgb: canli(a.rgb), oran: a.oran, ...(f.doku ? { resim: kes(q.resim(), b.d) } : 0) }; }); }, bos: d => !d.some(Boolean),
    ornek(g, f, k, { boya }, d) { f.L.forEach((b, i) => { const a = d ? d[i] : b.r; if (!a) return; g.save(); g.clip(yolP(b.d)); boya(renkS(a, k), () => g.rect(0, 0, 256, 144)); if (b.susle) { g.globalCompositeOperation = 'source-over'; b.susle(g, boya); } g.restore(); if (b.susle) { yol(g, yolP(b.d), b.kal || .8); if (b.ic) yol(g, yolP(b.ic), .5); } }); } },
  /* Tek seçim: bir kutuya çarpı */
  sec: { yer: (f, i) => ({ x: f.x + (f.bw ?? 50) + i * (f.en ?? 50), y: f.y, w: f.k ?? 11, h: f.k ?? 11 }),
    ciz(g, f) { if (f.bas) yazi(g, f.bas, f.x, f.y + (f.k ?? 11) / 2 + (f.bs || 5.4) * .34, f.bs || 5.4, 800, 'left'); f.L.forEach((t, i) => { const r = F.sec.yer(f, i); yol(g, kutu(r.x, r.y, r.w, r.h), .8); yazi(g, t, r.x + r.w + 2, r.y + r.h / 2 + (f.ys || 4.8) * .34, f.ys || 4.8, 700, 'left'); }); },
    oku(im, f, k, o, q) { const n = f.L.map((_, i) => F.cok.say(im, F.sec.yer(f, i), q)), e = Math.max(...n); return e > 70 ? n.indexOf(e) : -1; }, bos: d => d < 0,
    ornek(g, f, k, { ciz }, d) { if (d == null || d < 0) return; const r = F.sec.yer(f, d); ciz(1.3, () => isaretCiz(g, 'carpi', r.x + r.w / 2, r.y + r.h / 2, r.w * .36)); } },
  /* Çok seçim: L: [{x, y, k}] */
  cok: { say(im, r, q) { let n = 0; for (let y = Math.round((B.y + r.y + 1.2) * K); y < (B.y + r.y + r.h - 1.2) * K; y++) for (let x = Math.round((B.x + r.x + 1.2) * K); x < (B.x + r.x + r.w - 1.2) * K; x++) { const i = y * im.width + x; if (q.iz[i] && !q.mas[i]) n++; } return n; },
    ciz(g, f) { f.L.forEach(b => { const s = b.k || f.k || 11; yol(g, kutu(b.x, b.y, s, s), .8); if (b.ad) yazi(g, b.ad, b.x + s + 2, b.y + s * .67, b.ys || f.ys || 4.8, 700, 'left'); }); }, oku(im, f, k, o, q) { return f.L.map(b => { const s = b.k || f.k || 11; return F.cok.say(im, { x: b.x, y: b.y, w: s, h: s }, q) > 70; }); }, bos: d => !d.some(Boolean),
    ornek(g, f, k, { ciz }, d) { (d || []).forEach((v, i) => { if (!v) return; const b = f.L[i], s = b.k || f.k || 11; ciz(1.3, () => isaretCiz(g, 'carpi', b.x + s / 2, b.y + s / 2, s * .36)); }); } },
  /* İşaretli kutular: k.isaret ile */
  isr: { ciz(g, f) { f.L.forEach(r => { yol(g, yuvKutu(r.x + .5, r.y + .5, r.w - 1, r.h - 1, 2.5), .5, GRI); }); }, oku(im, f, k, o, q) { const izin = (f.izin || k.isaret.map(a => a[0])); return f.L.map(r => isaretOku(q.kalemS, im.width, r, izin)); }, bos: d => !d.some(Boolean),
    ornek(g, f, k, { ciz, R }, d) { (typeof d === 'string' ? d.split(',') : d || []).forEach((t, i) => { if (!t) return; const r = f.L[i]; ciz(1.5, () => isaretCiz(g, t, r.x + r.w / 2 + R() - .5, r.y + r.h / 2 + R() - .5, Math.min(r.w, r.h) * .29)); }); } },
  /* Serbest çizim kutusu */
  ciz: { ciz(g, f) { yol(g, yuvKutu(f.x, f.y, f.w, f.h, 3), .6, GRI); if (f.yazi) yazi(g, f.yazi, f.x + f.w / 2, f.y + f.h + 5.4, f.ys || 4.4, 700, 'center', N0); if (f.kilavuz) { g.setLineDash([2, 2]); yol(g, yolP(f.kilavuz), .4, SOLUK); g.setLineDash([]); } }, oku: (im, f) => cizimAyir(im, { x: f.x + 2, y: f.y + 2, w: f.w - 4, h: f.h - 4 }), bos: d => !d, ornek(g, f, k, a, d) { if (typeof d !== 'function') return; g.save(); g.globalCompositeOperation = 'source-over'; g.translate(f.x + f.w / 2, f.y + f.h / 2); const s = Math.min(f.w, f.h) / 100 * .9; g.scale(s, s); d(g, a); g.restore(); } },
  /* Kalemle çizilen yol. bas: başlangıç noktası. Değer: {p: [[x, y]], boy} */
  yol: { ciz(g, f) { if (f.cerceve !== 0) yol(g, kutu(f.x, f.y, f.w, f.h), .5, SOLUK); }, bos: d => !d,
    oku(im, f, k, o, q) {
      const W = f.w | 0, H = f.h | 0, a = new Uint8Array(W * H), w = im.width; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let n = 0; for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) { const p = Math.round((B.y + f.y + y) * K + j) * w + Math.round((B.x + f.x + x) * K) + i; if (q.iz[p] && !q.mas[p]) n++; } if (n > 1) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < W && Y < H) a[Y * W + X] = 1; } }
      /* Baskı çizgilerinin kestiği yerlerde 3 mm'lik boşluk köprülenir */
      const b = a.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (b[y * W + x]) continue; for (const [i, j] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { let u = 0, v = 0; for (let t = 1; t < 4; t++) { if (b[(y + j * t) * W + x + i * t]) u = 1; if (b[(y - j * t) * W + x - i * t]) v = 1; } if (u && v) { a[y * W + x] = 1; break; } } }
      let s = -1, e = 1e9; const P = f.bas ? [f.bas[0] - f.x, f.bas[1] - f.y] : [-9, H / 2]; for (let i = 0; i < a.length; i++) if (a[i]) { const d = Math.hypot(i % W - P[0], (i / W | 0) - P[1]); if (d < e) { e = d; s = i; } } if (s < 0 || f.bas && e > 20) return null;
      const on = new Int32Array(a.length).fill(-1), uz = new Float32Array(a.length).fill(1e9), Q = [s]; uz[s] = 0; on[s] = s; for (let t = 0; t < Q.length; t++) { const i = Q[t], x = i % W, y = i / W | 0; for (const [p, r, d] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.41], [1, -1, 1.41], [-1, 1, 1.41], [-1, -1, 1.41]]) { const X = x + p, Y = y + r, n = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= H || !a[n]) continue; if (uz[i] + d < uz[n] - .01) { const yeni = uz[n] > 1e8; uz[n] = uz[i] + d; on[n] = i; if (yeni || uz[i] + d < uz[n] - 1) Q.push(n); } } if (Q.length > 4e5) break; }
      let z = s, m = -1; for (let i = 0; i < a.length; i++) if (uz[i] < 1e8) { const d = f.son ? 1e4 - Math.hypot(i % W - f.son[0] + f.x, (i / W | 0) - f.son[1] + f.y) : uz[i]; if (d > m) { m = d; z = i; } } if (uz[z] < (f.enaz || 15)) return null;
      let p = []; for (let i = z, t = 0; t < 5000; t++) { p.unshift([f.x + i % W + .5, f.y + (i / W | 0) + .5]); if (on[i] === i) break; i = on[i]; } const du = p.map((_, i) => { const r = Math.min(4, i, p.length - 1 - i); let x = 0, y = 0; for (let j = -r; j <= r; j++) { x += p[i + j][0]; y += p[i + j][1]; } return [x / (2 * r + 1), y / (2 * r + 1)]; }); let boy = 0; for (let i = 1; i < du.length; i++) boy += Math.hypot(du[i][0] - du[i - 1][0], du[i][1] - du[i - 1][1]); const uzak = (x, y) => { let d = 1e9; for (let i = 0; i < a.length; i++) if (uz[i] < 1e8) d = Math.min(d, Math.hypot(f.x + i % W + .5 - x, f.y + (i / W | 0) + .5 - y)); return d; }; return { p: du, boy, son: du.at(-1), uzak };
    }, ornek(g, f, k, { ciz }, d) { if (!d) return; ciz(1.8, () => { g.beginPath(); d.forEach(([x, y], i) => { if (!i) return g.moveTo(x, y); const [a, b] = d[i - 1]; f.duz ? g.lineTo(x, y) : i < d.length - 1 ? g.quadraticCurveTo(x, y, (x + d[i + 1][0]) / 2, (y + d[i + 1][1]) / 2) : g.lineTo(x, y); }); g.stroke(); }); } },
  /* Soldan sağa giden çizgi: her mm için tabandan yükseklik */
  fon: { ciz(g, f) { const { x, y, w, h } = f; g.setLineDash([1, 1.6]); for (let i = f.ax || 20; i < w; i += f.ax || 20) yol(g, `M${x + i} ${y}V${y + h}`, .3, SOLUK); for (let j = f.ay || 20; j < h; j += f.ay || 20) yol(g, `M${x} ${y + h - j}H${x + w}`, .3, SOLUK); g.setLineDash([]); yol(g, `M${x} ${y}V${y + h}H${x + w}`, .9); }, bos: d => !d,
    oku(im, f, k, o, q) { const L = [], w = im.width; let son = null; for (let x = 1; x < f.w; x++) { const A = []; for (let y = 0; y < f.h - .6; y += .25) { const Y = Math.round((B.y + f.y + y) * K), X = Math.round((B.x + f.x + x) * K); let v = 0; for (let i = 0; i < K; i++) { const p = Y * w + X + i; if (q.iz[p] && !q.mas[p]) v = 1; } if (v) A.push(y); } const gr = []; for (const y of A) { if (gr.length && y - gr.at(-1).at(-1) < 1.2) gr.at(-1).push(y); else gr.push([y]); } const M = gr.map(a => (a[0] + a.at(-1)) / 2); let b = null; if (M.length) { b = son === null ? M.at(-1) : M.reduce((a, c) => Math.abs(c - son) < Math.abs(a - son) ? c : a); son = b; } L.push(b === null ? null : f.h - b); } const n = L.filter(a => a !== null).length; if (n < f.w * (f.enaz || .5)) return null; const i0 = L.findIndex(a => a !== null), i1 = L.findLastIndex(a => a !== null); for (let i = 0; i < L.length; i++) if (L[i] === null) { if (i < i0) L[i] = L[i0]; else if (i > i1) L[i] = L[i1]; else { let j = i; while (L[j] === null) j++; L[i] = L[i - 1] + (L[j] - L[i - 1]) / (j - i + 1); } } const y = L.map((_, i) => { let s = 0, t = 0; for (let j = Math.max(0, i - 2); j <= Math.min(L.length - 1, i + 2); j++) { s += L[j]; t++; } return s / t; }); y.i0 = i0; y.i1 = i1; return y; },
    ornek(g, f, k, { ciz }, d) { if (d) ciz(1.8, () => { g.beginPath(); d.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](f.x + x, f.y + f.h - y)); g.stroke(); }); } },
  /* Bir noktadan çıkan ışınlar: saat kolları, açı. Değer: [{a: derece (yukarısı 0, saat yönü), r}] */
  isin: { ciz(g, f) { g.fillStyle = INK; g.beginPath(); g.arc(f.x, f.y, 1.6, 0, 7); g.fill(); }, bos: d => !d.length,
    oku(im, f, k, o, q) { const w = im.width, D = Array(720).fill(0); for (let a = 0; a < 720; a++) { const t = a * Math.PI / 360, sx = Math.sin(t), sy = -Math.cos(t); let bos = 0, son = 0; for (let r = 4.5; r < f.r; r += .4) { const X = Math.round((B.x + f.x + sx * r) * K), Y = Math.round((B.y + f.y + sy * r) * K); let v = 0; for (let j = -1; j < 2 && !v; j++) for (let i = -1; i < 2; i++) if (q.iz[(Y + j) * w + X + i]) { v = 1; break; } if (v) { son = r; bos = 0; } else if ((bos += .4) > 2.6) break; } D[a] = son; }
      const A = [], kul = new Uint8Array(720); for (let t = 0; t < 4; t++) { let e = 0, b = -1; for (let a = 0; a < 720; a++) if (!kul[a] && D[a] > e) { e = D[a]; b = a; } if (b < 0 || e < f.r * (f.enaz || .22)) break; let c = b, n = 1, l = 0, s = 0; while (l < 30 && D[(b - l - 1 + 720) % 720] > e * .86) l++; while (s < 30 && D[(b + s + 1) % 720] > e * .86) s++; c = b + (s - l) / 2; for (let j = -24; j <= 24; j++) kul[(Math.round(c) + j + 720) % 720] = 1; A.push({ a: (c / 2 + 360) % 360, r: e }); } return A; },
    ornek(g, f, k, { ciz }, d) { (d || []).forEach(({ a, r, w }) => ciz(w || 1.8, () => { const t = a * Math.PI / 180; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x + Math.sin(t) * r, f.y - Math.cos(t) * r); g.stroke(); })); } },
  /* Noktalı kâğıtta cetvelle çizim. Değer: {P: [[[i, j], ...] kapalı şekiller], C: [[a, b] doğru parçaları]} */
  nok: { xy: (f, i, j) => [f.x + i * f.a, f.y + j * f.a], ciz(g, f) { g.fillStyle = '#9aa4b8'; for (let j = 0; j < f.r; j++) for (let i = 0; i < f.c; i++) { g.beginPath(); g.arc(f.x + i * f.a, f.y + j * f.a, .9, 0, 7); g.fill(); } }, bos: d => !d.C.length,
    oku(im, f, k, o, q) {
      const w = im.width, N = []; for (let j = 0; j < f.r; j++) for (let i = 0; i < f.c; i++) N.push([i, j]); const var_ = (x, y) => { const X = Math.round((B.x + x) * K), Y = Math.round((B.y + y) * K), e = Math.round(Math.min(2.2, f.a * .17) * K); for (let j = -e; j <= e; j += 1) for (let i = -e; i <= e; i += 1) if (q.iz[(Y + j) * w + X + i]) return true; return false; };
      const obeb = (a, b) => b ? obeb(b, a % b) : a, S = []; for (let a = 0; a < N.length; a++) for (let b = a + 1; b < N.length; b++) { const [x0, y0] = N[a], [x1, y1] = N[b], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) * f.a; let t = 0, v = 0, iska = 0, ust = 0; const ad = Math.ceil(L / 1.6), bosl = Math.max(2, f.a * .35 / 1.6); for (let s = 1; s < ad; s++) { t++; if (var_(f.x + (x0 + dx * s / ad) * f.a, f.y + (y0 + dy * s / ad) * f.a)) { v++; ust = 0; } else if (++iska > ad * .14 + 1 || ++ust > bosl) { v = 0; break; } } if (v / t >= .86 && iska <= ad * .14 + 1) S.push([N[a], N[b], L, obeb(Math.abs(dx), Math.abs(dy))]); }
      S.sort((a, b) => b[2] - a[2]); const C = [], icinde = (p, [a, b]) => Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) < .01 && Math.min(a[0], b[0]) <= p[0] && p[0] <= Math.max(a[0], b[0]) && Math.min(a[1], b[1]) <= p[1] && p[1] <= Math.max(a[1], b[1]), ac = (s, c) => { const a = [s[1][0] - s[0][0], s[1][1] - s[0][1]], b = [c[1][0] - c[0][0], c[1][1] - c[0][1]]; return Math.abs(a[0] * b[1] - a[1] * b[0]) / Math.hypot(...a) / Math.hypot(...b); }, uzak = (p, [a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t); };
      for (const s of S) if (!C.some(c => icinde(s[0], c) && icinde(s[1], c) || uzak(s[0], c) < .45 && uzak(s[1], c) < .45 && ac(s, c) < .35)) C.push(s);
      /* Kapalı şekiller: her köşeden iki çizgi çıkar */
      const key = p => p.join(), kom = new Map(); const ekle = (a, b) => { const t = kom.get(key(a)) || kom.set(key(a), []).get(key(a)); t.push(b); }; for (const [a, b] of C) { ekle(a, b); ekle(b, a); } const P = [], gor = new Set(); for (const [a] of C) { if (gor.has(key(a))) continue; const y = [a]; let on = null, s = a, kapali = false; for (let t = 0; t < 40; t++) { const n = (kom.get(key(s)) || []).find(p => key(p) !== (on && key(on)) && (key(p) === key(a) ? y.length > 2 : !y.some(u => key(u) === key(p)))); if (!n) break; if (key(n) === key(a)) { kapali = true; break; } y.push(n); on = s; s = n; } if (kapali) { y.forEach(p => gor.add(key(p))); P.push(y); } }
      return { P, C: C.map(c => [c[0], c[1]]) };
    }, ornek(g, f, k, { ciz }, d) { if (!d) return; ciz(1.5, () => d.forEach(p => { g.beginPath(); p.forEach(([i, j], n) => g[n ? 'lineTo' : 'moveTo'](f.x + i * f.a, f.y + j * f.a)); g.stroke(); })); } },
};
const alanlar = (t, v, k) => { const L = t.alan(v, k); return Array.isArray(L) ? L : [L]; };
/* Konu türü tanımı. t: {adlar, not, alan(v, k), ek(g, v, k), sonuc(d, v, o, k) -> metin ya da [metin, doğru mu], ayar, biriken} */
function form(tip, t) {
  EK[tip] = { ...t, adlar: t.adlar, not: t.not, yeni: true,
    sablon(g, k, v) { for (const f of alanlar(t, v, k)) F[f.t].ciz(g, f); t.ek?.(g, v, k); },
    oku(im, k, o) {
      const km = kalem(im), iz = km.slice(), d = im.data; for (let i = 0; i < iz.length; i++) if (!iz[i]) { const a = d[i * 4], b = d[i * 4 + 1], c = d[i * 4 + 2], e = Math.max(a, b, c); if (e - Math.min(a, b, c) > 42 || e < 168) iz[i] = 1; }
      let rs; const q = { kalem: km, iz, mas: baski(k), resim: () => rs ||= resim(im, TUM), get kalemS() { const a = km.slice(); for (let i = 0; i < a.length; i++) if (q.mas[i]) a[i] = 0; return a; } }; o.d = {}; const L = alanlar(t, o.v, k); for (const f of L) o.d[f.n || f.t] = F[f.t].oku(im, f, k, o, q); o.bos = L.every(f => F[f.t].bos(o.d[f.n || f.t], f)); if (o.bos) { o.sonuc = ''; return; }
      const s = t.sonuc(o.d, o.v, o, k); if (Array.isArray(s)) [o.sonuc, o.dogru] = s; else o.sonuc = s;
    },
    ornek(g, k, v, a) { const y = Kagit.yanlis; for (const f of alanlar(t, v, k)) { g.globalCompositeOperation = 'multiply'; F[f.t].ornek(g, f, k, a, y && f.yn !== undefined ? f.yn : f.d); } } };
}
/* Yeni konu: kimliği 128 ve üstü, kâğıtta ikinci kare sırasıyla */
const ekle = (sinif, no, ders, ad, yol, tip, is, ek) => { const k = { sinif, no, ders, ad, yol, tip, is, ...ek }; if (EK[tip].adlar && !k.kagit) k.kagit = EK[tip].adlar; if (KONU.bul(no)) throw Error('Numara iki kez verilmiş: ' + no); KONU.sinif[sinif].push(k); };
const say = (n, b) => `${n} ${b}`, virgul = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' ve ' + L.at(-1), karistir = (g, f) => { g.save(); f(); g.restore(); };
/* Çizilmiş örnek adam, hayvan vb. için küçük kalem: 100 birimlik kutu, ortası 0,0 */
const C = (g, d, r, w = 1.6, c = '#1b2440') => { const p = typeof d === 'string' ? new Path2D(d) : d; if (r) { g.fillStyle = r; g.fill(p); } if (w) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke(p); } };

/* ---------- Simgeler: 40 x 40 kutuda çizili, boyanacak dış çizgi (d), süs çizgisi (ic), örnek rengi (r) ---------- */
const o_ = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const SIMGE = {
  elma: ['M20 11C14 5 3 8 3 20C3 31 10 38 16 37C18 36.5 22 36.5 24 37C30 38 37 31 37 20C37 8 26 5 20 11Z', 'M20 11C20 7 21 4 24 2M21 8C24 9 29 8 31 4C27 3 23 4 21 8Z', '#dc2f3a'],
  armut: ['M20 6C15 6 14 11 13 16C11 21 5 23 5 30C5 36 12 38 20 38C28 38 35 36 35 30C35 23 29 21 27 16C26 11 25 6 20 6Z', 'M20 6C20 4 21 2 23 1', '#a9c934'],
  muz: ['M6 6C6 24 18 35 36 32L37 28C24 28 14 18 11 5Z', 'M9 6C11 20 22 30 36 30', '#ffd21f'],
  portakal: [o_(20, 21, 16), 'M20 5C22 1 27 1 29 3C27 7 22 7 20 5ZM14 14h1M26 16h1M12 24h1M21 28h1M28 25h1', '#ff8a2a'],
  cilek: ['M20 38C12 34 4 24 5 15C6 9 14 9 20 11C26 9 34 9 35 15C36 24 28 34 20 38Z', 'M20 11C16 8 12 8 9 9M20 11C24 8 28 8 31 9M20 11V4M13 18v2M20 20v2M27 18v2M16 26v2M24 26v2', '#e0203a'],
  uzum: [o_(20, 33, 4.6) + o_(14.5, 25, 4.6) + o_(25.5, 25, 4.6) + o_(9, 17, 4.6) + o_(20, 17, 4.6) + o_(31, 17, 4.6), 'M20 12V4C24 3 28 4 30 7', '#7a3fb0'],
  karpuz: ['M2 16A18 18 0 0 0 38 16Z', 'M6 16A14 14 0 0 0 34 16M14 20v2M20 22v2M26 20v2', '#e8384a'],
  havuc: ['M14 12C20 8 28 14 26 20L6 37C4 38 2 36 3 34Z', 'M22 12C22 6 25 3 29 2M24 13C28 9 33 8 37 9M12 24l3 2M9 29l3 2M18 18l3 2', '#ff8a2a'],
  domates: ['M20 10C10 7 3 13 3 22C3 31 11 37 20 37C29 37 37 31 37 22C37 13 30 7 20 10Z', 'M20 10L14 7M20 10L26 7M20 10L13 13M20 10L27 13M20 10V4', '#e23327'],
  brokoli: ['M15 38L16 25C10 27 4 24 5 18C2 13 7 7 12 8C15 2 25 2 28 8C33 7 38 13 35 18C36 24 30 27 24 25L25 38Z', 'M16 25C18 23 22 23 24 25M12 16q3 -3 6 0M22 14q3 -3 6 0', '#3fa34d'],
  ekmek: ['M5 14C5 7 35 7 35 14C37 18 34 20 33 21V34H7V21C6 20 3 18 5 14Z', 'M13 13l4 4M20 12l4 4M27 13l3 3', '#c9853c'],
  peynir: ['M3 24L30 8C35 10 37 16 37 22V34H3Z', 'M3 24H37M12 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M25 30a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M25 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0', '#ffd05a'],
  yumurta: ['M20 4C28 4 34 17 34 25C34 33 28 38 20 38C12 38 6 33 6 25C6 17 12 4 20 4Z', 'M14 14q2 -4 5 -5', '#f0cf94'],
  sut: ['M9 6H31L28 37H12Z', 'M10 14H30', '#a9d4f2'],
  balikP: ['M3 20C10 8 24 8 30 18L38 10V30L30 22C24 32 10 32 3 20Z', 'M10 18a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0M17 13Q21 20 17 27', '#6f93b8'],
  but: ['M4 16C4 7 14 4 21 8C28 12 27 21 23 25L31 32C35 31 38 35 35 37C34 40 29 39 30 35L21 27C14 32 4 27 4 16Z', 'M9 13q3 -4 8 -3', '#b5651d'],
  pilav: ['M3 20H37C37 30 30 36 20 36C10 36 3 30 3 20ZM6 20C8 10 32 10 34 20Z', 'M14 15l2 1M20 13l2 1M26 16l2 -1', '#f0e2b8'],
  yogurt: ['M8 10H32L29 37H11ZM6 6H34V10H6Z', 'M10 18H30M11 28H29', '#9fd0f0'],
  cikolata: ['M6 8H34V32H6Z', 'M6 16H34M6 24H34M15.3 8V32M24.6 8V32', '#6b3b1e'],
  kola: ['M10 5H30V36H10Z', 'M10 9H30M10 32H30M10 16L30 22', '#dc2f3a'],
  cips: ['M9 18H31L28 38H12Z', 'M12 18V6H16V18M17 18V3H21V18M22 18V5H26V18M27 18V8H30V18', '#ffb020'],
  hamburger: ['M4 17C4 5 36 5 36 17ZM4 27H36C36 35 32 36 28 36H12C8 36 4 35 4 27Z', 'M3 20Q8 24 12 20T20 20T28 20T37 20M4 24H36M13 11h1M20 9h1M26 12h1', '#e0a04a'],
  zeytin: [o_(13, 24, 8) + o_(28, 20, 8), 'M13 16C16 8 22 4 30 4M28 12C28 9 29 6 30 4', '#55702a'],
  simit: [o_(20, 20, 17) + 'M13 20a7 7 0 1 1 14 0a7 7 0 1 1 -14 0Z', 'M9 12h1M15 7h1M27 8h1M33 17h1M31 28h1M20 34h1M10 29h1', '#b5651d'],
  top: [o_(20, 20, 16), 'M4 20H36M20 4C10 14 10 26 20 36M20 4C30 14 30 26 20 36', '#2f7fd6'],
  balon: ['M20 3C29 3 34 10 34 17C34 25 26 31 20 31C14 31 6 25 6 17C6 10 11 3 20 3Z', 'M20 31L17 34H23ZM20 34C23 37 18 38 20 40', '#dc2f3a'],
  araba: ['M3 27V20L9 19L14 11H27L32 19L37 20V27ZM7 27a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM23 27a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z', 'M13 18L16 13H20V18ZM22 13H26L29 18H22Z', '#dc2f3a'],
};
/* Yol metnini kaydırıp büyütür */
function tasi(d, x, y, s = 1) { let o = '', m; const re = /([a-zA-Z])([^a-zA-Z]*)/g; while ((m = re.exec(d))) { const c = m[1], a = (m[2].match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number), b = c === c.toUpperCase(), n = v => +v.toFixed(3); o += c; if (c === 'H') o += a.map(v => n(v * s + x)).join(' '); else if (c === 'V') o += a.map(v => n(v * s + y)).join(' '); else if (c === 'h' || c === 'v') o += a.map(v => n(v * s)).join(' '); else if (c === 'A' || c === 'a') o += a.map((v, i) => { const q = i % 7; return q < 2 ? n(v * s) : q < 5 ? v : n(v * s + (b ? q === 5 ? x : y : 0)); }).join(' '); else o += a.map((v, i) => n(v * s + (b ? i % 2 ? y : x : 0))).join(' '); } return o; }
/* Simgeyi boyanacak bölge yapar. b: kenar boyu (mm) */
const simge = (ad, x, y, b = 30, ek) => { const [d, ic, r] = SIMGE[ad], s = b / 40; return { d: tasi(d, x, y, s), ic: ic && tasi(ic, x, y, s), r, tur: ad, ...ek }; };
Object.assign(U, { o_, SIMGE, tasi, simge, canli, form, ekle, virgul, C, N0, FORM: F });
})();
