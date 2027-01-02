/* Karekod çizer: kısa bağlantılar için sürüm 1-6, orta düzey hata düzeltme. window.karekod(yazi) -> svg metni */
(function () {
  const US = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { US[i] = x; LOG[x] = i; x = x << 1 ^ (x & 128 ? 285 : 0); }
  const carp = (a, b) => a && b ? US[(LOG[a] + LOG[b]) % 255] : 0;
  function duzeltme(veri, n) { let g = [1]; for (let i = 0; i < n; i++) { const y = Array(g.length + 1).fill(0); g.forEach((c, j) => { y[j] ^= c; y[j + 1] ^= carp(c, US[i]); }); g = y; } const r = [...veri, ...Array(n).fill(0)]; for (let i = 0; i < veri.length; i++) { const c = r[i]; if (c) g.forEach((q, j) => r[i + j] ^= carp(q, c)); } return r.slice(veri.length); }
  // [bir bloktaki veri, düzeltme, blok sayısı]
  const SURUM = [, [16, 10, 1], [28, 16, 1], [44, 26, 1], [32, 18, 2], [43, 24, 2], [27, 16, 4]];
  const MASKE = [(y, x) => (y + x) % 2, y => y % 2, (y, x) => x % 3, (y, x) => (y + x) % 3, (y, x) => ((y >> 1) + Math.floor(x / 3)) % 2, (y, x) => y * x % 2 + y * x % 3, (y, x) => (y * x % 2 + y * x % 3) % 2, (y, x) => ((y + x) % 2 + y * x % 3) % 2];
  function matris(yazi) {
    const b = [...new TextEncoder().encode(yazi)], s = SURUM.findIndex(x => x && x[0] * x[2] - 2 >= b.length); if (s < 0) return null;
    const [vn, en, bn] = SURUM[s], top = vn * bn, bit = []; const ekle = (v, n) => { for (let i = n - 1; i >= 0; i--) bit.push(v >> i & 1); };
    ekle(4, 4); ekle(b.length, 8); b.forEach(x => ekle(x, 8)); ekle(0, Math.min(4, top * 8 - bit.length)); while (bit.length % 8) bit.push(0);
    const v = []; for (let i = 0; i < bit.length; i += 8) v.push(parseInt(bit.slice(i, i + 8).join(""), 2)); for (let i = 0; v.length < top; i++) v.push(i % 2 ? 17 : 236);
    const bl = Array.from({ length: bn }, (_, i) => v.slice(i * vn, (i + 1) * vn)), du = bl.map(x => duzeltme(x, en)), son = [];
    for (let i = 0; i < vn; i++) bl.forEach(x => son.push(x[i])); for (let i = 0; i < en; i++) du.forEach(x => son.push(x[i]));
    const n = 17 + 4 * s, M = Array.from({ length: n }, () => Array(n).fill(null)), sabit = (y, x, q) => { if (y >= 0 && x >= 0 && y < n && x < n) M[y][x] = q ? 3 : 2; }; // 2-3: değişmez açık/koyu
    for (const [Y, X] of [[0, 0], [0, n - 7], [n - 7, 0]]) for (let y = -1; y < 8; y++) for (let x = -1; x < 8; x++) { const d = Math.max(Math.abs(y - 3), Math.abs(x - 3)); sabit(Y + y, X + x, d !== 2 && d < 4); }
    if (s > 1) for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) sabit(n - 7 + y, n - 7 + x, Math.max(Math.abs(y), Math.abs(x)) !== 1);
    for (let i = 8; i < n - 8; i++) { sabit(6, i, i % 2 === 0); sabit(i, 6, i % 2 === 0); }
    const bicim = (m, K) => { let r = m; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 0x537; const f = (m << 10 | r) ^ 0x5412, q = i => f >> i & 1, yaz = (y, x, i) => K[y][x] = q(i) ? 3 : 2; for (let i = 0; i < 6; i++) yaz(i, 8, i); yaz(7, 8, 6); yaz(8, 8, 7); yaz(8, 7, 8); for (let i = 9; i < 15; i++) yaz(8, 14 - i, i); for (let i = 0; i < 8; i++) yaz(8, n - 1 - i, i); for (let i = 8; i < 15; i++) yaz(n - 15 + i, 8, i); K[n - 8][8] = 3; };
    bicim(0, M); const akis = son.flatMap(x => [7, 6, 5, 4, 3, 2, 1, 0].map(i => x >> i & 1)), yer = [];
    for (let x = n - 1, yuk = true; x > 0; x -= 2) { if (x === 6) x--; for (let i = 0; i < n; i++) { const y = yuk ? n - 1 - i : i; for (const c of [x, x - 1]) if (M[y][c] === null) yer.push([y, c]); } yuk = !yuk; }
    let iyi = null; MASKE.forEach((f, m) => {
      const K = M.map(r => [...r]); yer.forEach(([y, x], i) => K[y][x] = (akis[i] || 0) ^ (f(y, x) === 0 ? 1 : 0)); bicim(m, K); const D = K.map(r => r.map(q => q & 1)), T = D[0].map((_, i) => D.map(r => r[i])); let p = 0;
      for (const r of [...D, ...T]) { let k = 1; for (let i = 1; i <= n; i++) if (r[i] === r[i - 1]) k++; else { if (k > 4) p += k - 2; k = 1; } const y = r.join(""); for (const q of ["10111010000", "00001011101"]) for (let i = y.indexOf(q); i >= 0; i = y.indexOf(q, i + 1)) p += 40; }
      for (let y = 1; y < n; y++) for (let x = 1; x < n; x++) if (D[y][x] === D[y - 1][x] && D[y][x] === D[y][x - 1] && D[y][x] === D[y - 1][x - 1]) p += 3;
      p += Math.floor(Math.abs(D.flat().reduce((a, q) => a + q, 0) / (n * n) * 100 - 50) / 5) * 10; if (!iyi || p < iyi.p) iyi = { p, D };
    });
    return iyi.D;
  }
  window.karekod = yazi => { const D = matris(yazi); if (!D) return ""; const n = D.length + 8; return `<svg viewBox="0 0 ${n} ${n}" role="img" aria-label="Karekod" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path fill="#000" d="${D.map((r, y) => r.map((q, x) => q ? `M${x + 4} ${y + 4}h1v1h-1z` : "").join("")).join("")}"/></svg>`; };
})();
