/* Giriş sayfası: canlı gösteri (gerçek kâğıt ve gerçek 3D motoru), sınıf kartları, konu arama */
(() => {
const $ = i => document.getElementById(i), az = matchMedia('(prefers-reduced-motion:reduce)').matches, resim = no => `${Kagit.KOK}resim/${no}.jpg`, bekle = ms => new Promise(r => setTimeout(r, ms));
const HEPSI = Object.entries(KONU.sinif).flatMap(([s, L]) => L.filter(k => k.no).map(k => ({ s: +s, k })));

/* ---------- Gösteri ---------- */
const ORNEK = [[5, 11, 'Kelebekler'], [4, 0, 'Küpler'], [3, 0, 'Balık'], [10, 0, 'Dağlar'], [21, 0, 'Hız treni']], SURE = [1700, 3000, 2300, 9000], st = $('sahne'); let no = 0, adim = 0, oto = !az, saat = 0, tur = 0, gorunur = true, hazir = null;
let motor; const motorYukle = () => motor ||= new Promise((ok, ol) => { const s = document.createElement('script'); s.src = Kagit.KOK + 'sahne.js'; s.onload = ok; s.onerror = ol; document.head.append(s); }).then(() => { Sahne.kur($('uc')); return true; }).catch(e => { console.warn('3D açılamadı', e); return false; });
const AD = [...$('adimlar').querySelectorAll('button')], OR = ORNEK.map(([, , ad], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = ad; b.onclick = () => { oto = !az; durYaz(); konuGec(i, az ? 3 : 0); }; $('ornekler').append(b); return b; });
const durYaz = () => { $('dur').textContent = oto ? 'Durdur' : 'Oynat'; };
function planla() { clearTimeout(saat); if (oto && gorunur && !document.hidden) saat = setTimeout(() => adim < 3 ? gec(adim + 1) : konuGec((no + 1) % ORNEK.length, 0), SURE[adim]); }
async function gec(a) {
  const t = tur; clearTimeout(saat); if (a === 3 && hazir) { await hazir; if (t !== tur) return; }
  adim = a; st.dataset.adim = a; AD.forEach((b, i) => i === a ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
  if (a === 3) { if (window.Sahne && st.veri) { const { k, v } = st.veri; Sahne.birikenSil(k.tip); Sahne.goster(k, v, { don: '0', doku: 'renk' }); if (gorunur) Sahne.basla(); } } else window.Sahne?.dur?.();
  planla();
}
async function konuGec(i, a) {
  const t = ++tur; no = i; clearTimeout(saat); OR.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); const [kno, v] = ORNEK[i], k = { ...KONU.bul(kno), v };
  st.veri = null; await document.fonts.load('800 20px "Baloo 2"', 'Kâğıt şığ'); await Kagit.hazirla(k); if (t !== tur) return; const c = await Kagit.ornek(k); if (t !== tur) return;
  window.Sahne?.dur?.(); st.dataset.adim = 0; $('bos').replaceChildren(Kagit.sayfaTuval(k, 4)); $('boyali').replaceChildren(c); $('yedek').src = resim(kno);
  hazir = (async () => { const im = c.getContext('2d').getImageData(0, 0, c.width, c.height), [ok, ve] = await Promise.all([motorYukle(), Kagit.oku(im, k)]); if (t !== tur) return; $('yedek').hidden = ok; if (ok) st.veri = { k, v: ve }; })().catch(e => { console.warn(e); $('yedek').hidden = false; });
  gec(a);
}
AD.forEach((b, i) => { b.onclick = () => { oto = false; durYaz(); gec(i); }; });
$('dur').onclick = () => { oto = !oto; durYaz(); oto ? adim === 3 ? konuGec((no + 1) % ORNEK.length, 0) : planla() : clearTimeout(saat); };
const gorus = () => { if (gorunur && !document.hidden) { if (adim === 3 && st.veri) window.Sahne?.basla?.(); planla(); } else { clearTimeout(saat); window.Sahne?.dur?.(); } };
new IntersectionObserver(([e]) => { gorunur = e.isIntersecting; gorus(); }, { threshold: .15 }).observe(st); document.addEventListener('visibilitychange', gorus); durYaz();

/* ---------- Sınıflar: üstüne gelince öteki konuların resimleri döner ---------- */
const KAPAK = { 1: [3, 1, 28, 67], 2: [31, 5, 4, 34], 3: [36, 9, 7, 40], 4: [41, 10, 42, 43], 5: [46, 49, 47, 16], 6: [18, 84, 51, 53], 7: [21, 58, 22, 57], 8: [62, 24, 61, 94] };
for (let i = 1; i < 9; i++) {
  const L = HEPSI.filter(h => h.s === i), D = [...new Set(L.map(h => h.k.ders))], a = document.createElement('a'); a.href = i + '-sinif/'; a.innerHTML = `<div class="resimler"></div><div class="yazi"><b>${i}. sınıf</b><strong>${L.length} konu, ${D.length} ders</strong><small></small></div>`; a.querySelector('small').textContent = D.slice(0, 3).join(', ') + (D.length > 3 ? ` ve ${D.length - 3} ders daha` : '');
  const r = a.querySelector('.resimler'), ekle = n => { const m = new Image(540, 304); m.alt = ''; m.src = resim(n); r.append(m); return m; }, M = [ekle(KAPAK[i][0])]; M[0].className = 'acik'; let z = 0, n = 0; const goster = j => { M.forEach((m, t) => m.classList.toggle('acik', t === j)); n = j; };
  const gir = () => { if (z || az) return; if (M.length < 2) KAPAK[i].slice(1).forEach(q => M.push(ekle(q))); z = setInterval(() => goster((n + 1) % M.length), 1100); }, cik = () => { clearInterval(z); z = 0; goster(0); }; a.onmouseenter = a.onfocus = gir; a.onmouseleave = a.onblur = cik; $(i < 5 ? 'ilk' : 'orta').append(a);
}

/* ---------- Konu arama ---------- */
const duz = s => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i'), ILK = [3, 5, 9, 42, 47, 18, 21, 62];
$('dersS').append(...[...new Set(HEPSI.map(h => h.k.ders))].sort((a, b) => a.localeCompare(b, 'tr')).map(d => new Option(d, d)));
function ara() {
  const q = duz($('q').value.trim()).split(/\s+/).filter(Boolean), d = $('dersS').value, bos = !q.length && !d, L = bos ? ILK.map(n => HEPSI.find(h => h.k.no === n)).filter(Boolean) : HEPSI.filter(h => (!d || h.k.ders === d) && q.every(w => duz(`${h.s}. sınıf ${h.k.ders} ${h.k.ad} ${h.k.is}`).includes(w)));
  $('sayi').textContent = bos ? `${HEPSI.length} konudan birkaçı` : L.length ? `${L.length} konu bulundu` : 'Bu aramaya uyan konu yok. Daha kısa bir sözcük dene ya da dersi değiştir.';
  $('bulunan').classList.toggle('ilkler', bos); $('bulunan').replaceChildren(...L.map(({ s, k }) => { const a = document.createElement('a'), m = new Image(540, 304); a.className = 'kart'; a.href = `${s}-sinif/#${k.no}`; m.loading = 'lazy'; m.alt = ''; m.src = resim(k.no); a.innerHTML = '<span><i></i><b></b><small></small></span>'; a.querySelector('i').textContent = `${s}. sınıf, ${k.ders}`; a.querySelector('b').textContent = k.ad; a.querySelector('small').textContent = k.is; a.prepend(m); return a; }));
}
$('q').oninput = $('dersS').onchange = ara; ara(); konuGec(0, az ? 3 : 0);
})();
