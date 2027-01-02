/* Kâğıttan 3D'ye: sınıf programı. Sayfadaki data-sinif hangi sınıfın programı olduğunu söyler. */
'use strict';
const $ = id => document.getElementById(id), SINIF = +document.body.dataset.sinif, LISTE = KONU.sinif[SINIF];
const IKON = {
  web: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9.5" r="6.5"/><circle cx="12" cy="9.5" r="2"/><path d="M12 16v3M7 21h10"/></svg>',
  tel: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.3h3"/></svg>',
};
document.body.insertAdjacentHTML('beforeend', `
<header>
  <a class="ana" href="../index.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 11.5 12 4l8.5 7.5M6 10v9.5h12V10"/></svg>Ana ekran</a>
  <div class="brand"><a href="https://btrehberilab.com.tr" target="_blank" rel="noopener">btrehberilab</a><span aria-hidden="true">/</span><h1>kâğıttan 3D'ye, ${SINIF}. sınıf</h1></div>
  <div class="actions" id="islem">
    <button id="pdfBtn">Çıktı al (PDF)</button>
    <button id="camBtn">${IKON.web}<span>Bilgisayarın kamerasını aç</span></button>
    <button class="btn-pro" id="goBtn">${IKON.tel}<span>Telefonu kamera yap</span></button>
  </div>
</header>
<aside id="yan">
  <section><button class="geri" id="geriBtn">← Konulara dön</button></section>
  <section id="joinBox">
    <h2><label for="codeIn">Bu telefonu kamera yap</label></h2>
    <form id="joinForm"><input id="codeIn" inputmode="numeric" autocomplete="off" maxlength="5" pattern="[0-9]{5}" placeholder="12345" required><button class="btn-pro wide">Bağlan ve kamerayı aç</button></form>
    <p class="hint">Kod, tahtada "Telefonu kamera yap"a basınca çıkar.</p>
  </section>
  <section><h2 id="konuAd"></h2><p id="konuIs" style="font-weight:600;font-size:16px"></p><button class="wide" id="ornekBtn">Örneği göster</button></section>
  <section id="ayarlar"></section>
  <section>
    <h2>Kâğıt nasıl okunsun?</h2>
    <div class="seg" id="okuma"><button data-v="tek">Her kâğıdı bir kez</button><button data-v="canli">Sürekli</button></div>
    <p class="hint" id="okumaNot"></p>
    <div id="devBox" hidden><h2 style="margin-top:16px"><label for="dev">Kamera</label></h2><select id="dev"></select></div>
    <label class="hint" for="foto" style="display:block">Kamera yoksa kâğıdın fotoğrafını seç:</label><input type="file" id="foto" accept="image/*" style="width:100%;margin-top:6px;font-size:14px">
  </section>
  <section>
    <h2>Nasıl yapılır?</h2>
    <ol class="steps"><li>Çıktıyı A4 yatay al. Yazıcıda "gerçek boyut" seçili olsun.</li><li>Öğrenci kâğıdı boyasın. Köşelerdeki siyah karelerin üstüne çizmesin.</li><li>Kâğıdı düz bir yere koy, dört köşesi de kamerada görünsün. Telefonu dik de yan da tutabilirsin.</li><li>Kâğıt kendiliğinden okunur. Okunmazsa "Fotoğraf çek"e bas.</li></ol>
    <a class="site" href="https://btrehberilab.com.tr" target="_blank" rel="noopener">btrehberilab.com.tr</a>
  </section>
</aside>
<main id="main">
  <div id="telBar"><span id="telMsg" role="status">Bağlanıyor</span><button id="telOff">Bağlantıyı kes</button></div>
  <div class="stage">
    <div id="kagit"></div>
    <div id="sahne3d" role="img" aria-label="Kâğıdın üç boyutlu hâli" hidden></div>
    <div class="chip" id="chip"><button id="fullBtn">Tam ekran</button><button id="kagitBtn" hidden>Boş kâğıdı göster</button><button id="yeniBtn" hidden>Yeniden oku</button></div>
    <div id="pair" hidden><div class="card"><h2>Telefonu kamera yap</h2><div id="qr"></div><div><p>Karekodu telefonla okut. Ya da aynı sayfayı telefonda açıp bu kodu yaz:</p><div id="code" aria-live="polite">.....</div><p id="pairMsg"></p><p class="hint"><a href="../#tripod" target="_blank">Telefon için tripod (3D baskı)</a></p></div><div class="wide duo"><button id="cutTel" hidden>Bağlantıyı kes</button><button id="noTel">Kapat</button></div></div></div>
    <div id="cam" hidden><canvas id="view" aria-label="Kamera görüntüsü"></canvas></div>
    <div id="info" role="status"><p id="msg" hidden></p></div>
  </div>
  <div id="telAlt"><div id="telKucuk"><div id="yonSec" role="group" aria-label="Kâğıdın duruşu"><button data-y="0" aria-pressed="true">Yatay</button><button data-y="1" aria-pressed="false">Dikey</button></div><button id="isikBtn" hidden aria-pressed="false">Işık</button><button id="kamBtn" hidden>Kamera değiştir</button></div><div id="telCek"><button class="btn-pro" id="cekBtn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.5h4.200L9 5.500h6l1.800 3H21v11H3z"/><circle cx="12" cy="13.500" r="3.700"/></svg>Fotoğraf çek</button><button id="yukleBtn">Fotoğraf yükle</button></div></div>
  <div class="block" id="sonuc"><p id="sonucYazi" role="status"></p><div id="ek"></div></div>
</main>
<main id="menu"><h2 class="buyuk">${SINIF}. sınıf</h2><p class="altyazi">Dersi ve konuyu seç. Çıktıyı boyat, kameraya göster, tahtada üç boyutlu olsun.</p><h3>Ders</h3><div class="dersler" id="dersler"></div><h3 id="konuBas">Konu</h3><div class="konular" id="konular"></div><div id="yakinKutu"><h3>Hazırlanan konular</h3><ul class="yakin" id="yakin"></ul></div></main>
<video id="video" playsinline muted hidden></video>`);

/* ---------- Ayarlar: konu türüne göre değişir ---------- */
const DON = { k: 'don', ad: 'Kendiliğinden dönsün', s: [['0', 'Hayır'], ['1', 'Evet']] }, ABART = { k: 'abarti', ad: 'Yükseklik', kay: [10, 150], v: 50 };
const BAK = (...s) => ({ k: 'bakis', ad: 'Bakış', s: [['ilk', 'Serbest'], ...s] });
const SES = { k: 'ses', ad: 'Ses', s: [['1', 'Açık'], ['0', 'Kapalı']] }, HIZ = { k: 'hiz', ad: 'Hız', kay: [0, 150], v: 50 };
const AYAR = {
  turkiye: [{ k: 'harita', ad: 'Hangi harita?', s: [['ben', 'Benim haritam'], ['gercek', 'Gerçek Türkiye'], ['fark', 'Farkları göster']] }, { k: 'doku', ad: 'Renkler', s: [['boya', 'Benim boyam'], ['renk', 'Düz renk']] }, ABART, DON],
  cephe: [{ k: 'doku', ad: 'Renkler', s: [['boya', 'Benim boyam'], ['renk', 'Düz renk']] }, ABART, DON],
  arazi: [{ k: 'doku', ad: 'Renkler', s: [['renk', 'Doğal'], ['boya', 'Benim boyam']] }, ABART, DON],
  ton: [{ k: 'ton', ad: 'Hangi yerler yükselsin?', s: [['acik', 'Açık yerler'], ['koyu', 'Koyu yerler']] }, ABART, DON],
  kup: [BAK(['on', 'Önden'], ['sol', 'Soldan'], ['sag', 'Sağdan'], ['ust', 'Üstten']), DON], bahce: [DON], grafik: [DON],
  kule: [BAK(['on', 'Önden'], ['sol', 'Soldan'], ['sag', 'Sağdan'], ['ust', 'Üstten']), DON],
  balik: [], kelebek: [], cini: [],
  vazo: [{ k: 'bicim', ad: 'Vazonun biçimi', s: [['0', 'Küp'], ['1', 'Amfora'], ['2', 'Sürahi'], ['3', 'Yuvarlak'], ['4', 'Uzun'], ['5', 'Lale']], sart: k => (k.v || 0) < Kagit.SN }, { k: 'cicek', ad: 'Vazonun içi', s: [['0', 'Boş'], ['1', 'Çiçekli']] }],
  geometri: [BAK(['ic', 'Karakterin arkasından']), DON], cizim: [DON],
  gezegen: [{ k: 'ortam', ad: 'Nerede görünsün?', s: [['uzay', 'Uzayda'], ['sinif', 'Sınıfta']] }, { k: 'yuzey', ad: 'Yüzeyler', s: [['boya', 'Benim boyam'], ['gercek', 'Gerçeğe benzer']] }, { k: 'hiz', ad: 'Dönme hızı', kay: [0, 150], v: 50 }, { k: 'ad', ad: 'Adlar', s: [['1', 'Görünsün'], ['0', 'Gizlensin']] }, DON],
  acinim: [{ k: 'kat', ad: 'Katla', kay: [0, 100], v: 100 }, DON],
  labirent: [BAK(['ic', 'Robotun arkasından']), DON], plan: [BAK(['ic', 'İçinde gez']), DON], tren: [BAK(['ic', 'Arabanın arkasından']), DON], mahalle: [DON], yer: [DON],
  sayi: [DON], nota: [SES, HIZ, DON], hoyuk: [DON], alan: [DON], dna: [DON], harf: [DON], mevsim: [DON], kilim: [DON], calgi: [SES], yerkatman: [DON], ayevre: [DON], mevsim8: [DON], hava: [{ k: 'boy', ad: 'Güneş, bulut ve yağmurun boyu', kay: [50, 200], v: 100 }, DON], ayna: [DON], mercek: [DON], olay: [DON], kavsak: [DON], gurluk: [SES, HIZ, DON],
  yansima: [{ k: 'islem', ad: 'Ne yapalım?', s: [['oteleme', 'Ötele'], ['x', 'x eksenine göre yansıt'], ['y', 'y eksenine göre yansıt']] }, { k: 'dx', ad: 'Sağa ya da sola ötele', kay: [-12, 12], v: -6 }, { k: 'dy', ad: 'Yukarı ya da aşağı ötele', kay: [-8, 8], v: -4 }, DON],
  simetri: [{ k: 'kat', ad: 'Ortadan katla', kay: [0, 100], v: 0 }, DON], parca: [{ k: 'ayir', ad: 'Parçaları ayır', kay: [0, 100], v: 30 }, { k: 'ad', ad: 'Adlar', s: [['1', 'Görünsün'], ['0', 'Gizlensin']] }, DON],
  katman: [{ k: 'fosil', ad: 'Fosiller', s: [['1', 'Öne çıksın'], ['0', 'Yerinde kalsın']] }, DON], devre: [{ k: 'anahtar', ad: 'Anahtar', s: [['kapali', 'Kapalı'], ['acik', 'Açık']] }, DON],
  golge: [{ k: 'uzak', ad: 'Cismin ışığa uzaklığı', kay: [0, 100], v: 35 }, DON], torna: [{ k: 'malzeme', ad: 'Malzeme', s: [['seramik', 'Seramik'], ['metal', 'Metal'], ['cam', 'Cam'], ['ahsap', 'Ahşap']] }, { k: 'ust', ad: 'Üstü', s: [['acik', 'Açık'], ['kapali', 'Kapalı']] }, DON],
  yapi: [{ k: 'ad', ad: 'Adlar', s: [['1', 'Görünsün'], ['0', 'Gizlensin']] }, DON], kubbe: [{ k: 'bakis', ad: 'Bakış', s: [['ic', 'Kubbenin altından'], ['ilk', 'Serbest']] }, DON], motif: [], dunya: [{ k: 'bicim', ad: 'Biçim', s: [['kure', 'Küre'], ['duz', 'Düz harita']] }, { k: 'ad', ad: 'Adlar', s: [['1', 'Görünsün'], ['0', 'Gizlensin']] }, HIZ], zekat: [DON], seksek: [DON], rota: [DON], kosu: [{ k: 'oyna', ad: 'Koşuyu baştan oynat', dug: 1, v: 0 }, HIZ, DON], parkur: [BAK(['ic', 'Karakterin arkasından']), DON], hikaye: [DON], sokak: [DON], gun: [DON], turizm: [DON],
  donem: [{ k: 'donem', ad: 'Hangi dönem?', s: [['hep', 'Sırayla'], ['1', '1453\'e kadar'], ['2', '1512\'ye kadar'], ['3', '1520\'ye kadar'], ['4', '1566\'ya kadar']] }, { k: 'harita', ad: 'Hangi harita?', s: [['ben', 'Benim haritam'], ['gercek', 'Doğru harita']] }, DON],
  il: [{ k: 'harita', ad: 'Hangi harita?', s: [['ben', 'Benim haritam'], ['gercek', 'Gerçek yükselti']] }, ABART, DON],
  kap: [{ k: 'su', ad: 'Su seviyesi', kay: [0, 100], v: 80 }, DON], afet: [{ k: 'sars', ad: 'Depremi başlat', dug: 1, v: 0 }, SES, DON],
};
for (const [t, e] of Object.entries(Kagit.EK)) if (e.yeni) AYAR[t] = [...(e.ayar || []), DON];
for (const L of Object.values(AYAR)) if (!L.includes(SES)) L.push(SES);
let konu = null, ayar = {}, veri = null, okuma = 'tek';
try { if (localStorage.getItem('kagittan-3d-okuma') === 'canli') okuma = 'canli'; } catch { }
function okumaSec(v) { okuma = v; try { localStorage.setItem('kagittan-3d-okuma', v); } catch { } for (const b of $('okuma').children) b.setAttribute('aria-pressed', b.dataset.v === v); $('okumaNot').textContent = v === 'tek' ? 'Kâğıdı kaldırıp yenisini koyunca o okunur.' : 'Öğrenci kâğıdı boyadıkça sahne yenilenir.'; }
for (const b of $('okuma').children) b.onclick = () => okumaSec(b.dataset.v); okumaSec(okuma);

const secim = (bas, liste, deger, geri) => { const d = document.createElement('div'), h = document.createElement('h2'), s = document.createElement('div'); d.className = 'blok'; h.textContent = bas; s.className = 'seg'; for (const [v, t] of liste) { const b = document.createElement('button'); b.textContent = t; b.setAttribute('aria-pressed', v === deger); b.onclick = () => { for (const q of s.children) q.setAttribute('aria-pressed', q === b); geri(v); }; s.append(b); } d.append(h, s); return d; };
function ayarKur() {
  const L = []; if (konu.cisim) L.push(secim(konu.secim || 'Hangi cisim?', konu.cisim.map((c, i) => [i, c]), konu.v || 0, v => cesit(v))); if (konu.kagit) L.push(secim(konu.secim || 'Hangi kâğıt?', konu.kagit.map((c, i) => [i, c]), konu.v || 0, v => cesit(v)));
  if (konu.sutun) { const S = [...konu.sutun].sort((a, b) => a - b), d = document.createElement('div'), n = () => S.indexOf(konu.sutun[konu.v || 0]), git = y => { const i = clampS(n() + y, S.length); cesit(konu.sutun.indexOf(S[i])); ciz(); }, ciz = () => { d.querySelector('b').textContent = `${S[n()]} sütun`; const [a, b] = d.querySelectorAll('button'); a.disabled = !n(); b.disabled = n() === S.length - 1; }; d.className = 'blok'; d.innerHTML = '<h2>Sütun sayısı</h2><div class="sayac"><button aria-label="Sütunu azalt">−</button><b role="status"></b><button aria-label="Sütunu artır">+</button></div>'; const [a, b] = d.querySelectorAll('button'); a.onclick = () => git(-1); b.onclick = () => git(1); ciz(); L.push(d); }
  const AD_ = konu.kagit && (Kagit.EK[konu.tip]?.adlar || konu.takimlar) ? konu.kagit : konu.cisim; if (AD_ && AD_.length > 2) { const b = document.createElement('button'); b.className = 'wide'; b.style.margin = '10px 0 12px'; b.textContent = `${AD_.length} kâğıdın hepsini al (PDF)`; b.onclick = async () => { b.disabled = true; await pdfIndir(AD_.map((_, v) => ({ ...konu, v })), 'hepsi'); b.disabled = false; }; L.push(b); }
  if (konu.il) { const d = document.createElement('div'); d.className = 'blok'; d.innerHTML = '<h2><label for="ilSec">Hangi il?</label></h2><select id="ilSec"></select>'; const q = d.querySelector('select'); Kagit.hazirla(konu).then(() => { q.append(...Kagit.iller().map(([ad, i]) => new Option(ad, i))); q.value = konu.v || 0; }); q.onchange = () => cesit(+q.value); L.push(d); }
  if (konu.sehirli) L.push(sehirSec());
  for (const a of AYAR[konu.tip]) { if (a.sart && !a.sart(konu)) continue; if (a.s) L.push(secim(a.ad, a.s, ayar[a.k], v => { ayar[a.k] = v; a.k === 'bakis' ? window.Sahne?.bakis(v) : window.Sahne?.ayarla(ayar); })); else if (a.dug) { const b = document.createElement('button'); b.className = 'wide'; b.style.margin = '0 0 12px'; b.textContent = a.ad; b.onclick = () => { ayar[a.k]++; window.Sahne?.ayarla(ayar); }; L.push(b); } else { const d = document.createElement('div'); d.className = 'blok'; d.innerHTML = `<h2><label for="a-${a.k}">${a.ad}</label></h2><input type="range" id="a-${a.k}" min="${a.kay[0]}" max="${a.kay[1]}" value="${ayar[a.k]}">`; d.querySelector('input').oninput = e => { ayar[a.k] = +e.target.value; window.Sahne?.ayarla(ayar); }; L.push(d); } }
  const SIL = { balik: 'Akvaryumu boşalt', kelebek: 'Kelebekleri gönder', cizim: 'Bahçeyi boşalt', gezegen: konu.takimlar && 'Uzayı boşalt' }[konu.tip] || Kagit.EK[konu.tip]?.biriken; if (SIL) { const b = document.createElement('button'); b.className = 'wide'; b.style.marginTop = '10px'; b.textContent = SIL; b.onclick = () => { window.Sahne?.birikenSil(konu.tip); kagitGoster(); }; L.push(b); }
  if (['turkiye', 'cephe', 'il', 'dunya', 'donem'].includes(konu.tip)) { const h = document.createElement('p'); h.className = 'hint'; h.textContent = konu.tip === 'dunya' || konu.tip === 'donem' ? 'Harita verisi: Natural Earth.' : 'Harita verisi: geoBoundaries, OpenStreetMap, Natural Earth, Mapzen Terrain.'; L.push(h); } $('ayarlar').replaceChildren(...L); $('ayarlar').hidden = !L.length;
}
/* Hava olayları: en çok 7 şehir seçilir, seçim bu bilgisayarda saklanır */
const sehirKur = k => { if (!k.sehirli || k.sehir) return; try { const s = JSON.parse(localStorage.getItem('kagittan-3d-sehir')); if (Array.isArray(s) && s.length && s.length < 8) k.sehir = s; } catch { } k.sehir ||= [...Kagit.EK.hava.VARS]; k.v = sehirV(k); };
const sehirV = k => { const V = Kagit.EK.hava.VARS; return k.sehir.length === 7 && V.every(a => k.sehir.includes(a)) ? 0 : 1; };
function sehirSec() {
  const d = document.createElement('div'); d.className = 'blok'; const ciz = async () => { await Kagit.hazirla(konu); const A = Kagit.EK.hava.ilAd(), S = konu.sehir = (konu.v ? konu.sehir : Kagit.EK.hava.VARS).filter(a => A.includes(a)), kur = L => { konu.sehir = L; konu.v = sehirV(konu); try { localStorage.setItem('kagittan-3d-sehir', JSON.stringify(L)); } catch { } ciz(); kagitGoster(); };
    d.innerHTML = '<h2><label for="sehirEkle">Hangi şehirler?</label></h2><div class="sehirler"></div><select id="sehirEkle"></select><p class="hint"></p><button class="wide" style="margin-top:8px">İlk 7 şehre dön</button>'; d.querySelector('.sehirler').append(...S.map(a => { const b = document.createElement('button'); b.textContent = `${a} ×`; b.setAttribute('aria-label', `${a} şehrini çıkar`); b.disabled = S.length === 1; b.onclick = () => kur(S.filter(q => q !== a)); return b; }));
    const q = d.querySelector('select'); q.append(new Option(S.length > 6 ? '7 şehir seçili' : 'Şehir ekle', ''), ...A.filter(a => !S.includes(a)).map(a => new Option(a, a))); q.disabled = S.length > 6; q.onchange = () => q.value && kur([...S, q.value]); d.querySelector('p').textContent = S.length > 6 ? 'En çok 7 şehir olur. Başka şehir eklemek için birini çıkar.' : 'Şehirleri seçtikten sonra çıktıyı al.'; const b = d.querySelector('.wide'); b.hidden = !konu.v; b.onclick = () => kur([...Kagit.EK.hava.VARS]); }; ciz(); return d;
}
const clampS = (i, n) => Math.max(0, Math.min(n - 1, i));
function cesit(v) { konu.v = v; kagitGoster(); }

/* ---------- Menü ---------- */
let ders = '';
function menuKur() {
  const D = [...new Set(LISTE.map(k => k.ders))].sort((a, b) => LISTE.some(k => k.no && k.ders === b) - LISTE.some(k => k.no && k.ders === a));
  $('dersler').replaceChildren(...['', ...D].map(d => { const b = document.createElement('button'); b.textContent = d || 'Hepsi'; b.setAttribute('aria-pressed', d === ders); b.onclick = () => { ders = d; menuKur(); }; return b; }));
  const s = LISTE.filter(k => !ders || k.ders === ders), h = s.filter(k => k.no), y = s.filter(k => !k.no);
  $('konuBas').hidden = !h.length; $('konular').replaceChildren(...h.map(k => { const b = document.createElement('button'); b.className = 'kart'; b.innerHTML = '<span><i></i><b></b><small></small></span>'; b.querySelector('i').textContent = ders ? KONU.YOL[k.yol] : k.ders; b.querySelector('b').textContent = k.ad; b.querySelector('small').textContent = k.is; b.onclick = () => { location.hash = k.no; }; const r = new Image(540, 304); r.src = `${Kagit.KOK}resim/${k.no}.jpg`; r.alt = ''; b.prepend(r); return b; }));
  $('yakinKutu').hidden = !y.length; $('yakin').replaceChildren(...y.map(k => { const l = document.createElement('li'), b = document.createElement('b'); b.textContent = k.ad; l.append(b, `${k.ders}. ${k.is}`); return l; }));
}
function sayfaSec() {
  const no = +location.hash.slice(1), k = LISTE.find(a => a.no === no); const m = !k; document.body.classList.toggle('menu', m); $('menu').hidden = !m; $('yan').hidden = $('main').hidden = m; $('islem').hidden = m;
  if (m) { konu = null; if (cam.on) stopCam(); window.Sahne?.dur(); document.title = `btrehberilab / kâğıttan 3D'ye, ${SINIF}. sınıf`; scrollTo(0, 0); return; }
  if (k !== konu) konuAc(k);
}
function konuAc(k) { sehirKur(k); konu = k; ayar = {}; for (const a of AYAR[k.tip]) ayar[a.k] = a.v ?? a.s[0][0]; $('konuAd').textContent = k.ad; $('konuIs').textContent = k.is; document.title = `${k.ad} / btrehberilab`; ayarKur(); kagitGoster(); }
addEventListener('hashchange', sayfaSec); $('geriBtn').onclick = () => { location.hash = ''; };

async function kagitGoster() {
  const k = konu; veri = null; window.Sahne?.dur(); $('sahne3d').hidden = true; $('kagit').hidden = false; $('kagitBtn').hidden = true; if (cam.on) $('cam').classList.remove('pip'); $('ek').replaceChildren(); $('sonucYazi').textContent = 'Önce çıktıyı al ve boyat. Nasıl olacağını görmek için "Örneği göster"e bas.'; await document.fonts.load('800 20px "Baloo 2"', 'Kâğıt şığ'); await Kagit.hazirla(k); if (k === konu) $('kagit').replaceChildren(Kagit.sayfaTuval(k, 4));
}
$('kagitBtn').onclick = () => { kagitGoster(); ayarKur(); };
const pdfIndir = async (L, ek = '') => { const n = konu.no, b = await Kagit.pdf(L), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${SINIF}-sinif-${n}${ek && '-' + ek}.pdf`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4); };
$('pdfBtn').onclick = () => pdfIndir([konu]);
let bekleyen = 0; function say(t, cls = '', sure = 0) { clearTimeout(bekleyen); const m = $('msg'); m.hidden = !t; if (m.textContent !== t) m.textContent = t; m.className = cls; if (sure) { susma = performance.now() + sure; bekleyen = setTimeout(() => say(''), sure); } } let susma = 0;

/* ---------- Okunan kâğıt -> sahne ---------- */
let sahneJs, mesgul = false; const sahneYukle = () => sahneJs ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = Kagit.KOK + 'sahne.js'; s.onload = ok; s.onerror = () => { sahneJs = null; no(new Error('sahne.js')); }; document.head.append(s); }).then(() => { $('sahne3d').hidden = false; Sahne.kur($('sahne3d')); Sahne.dinle(olcer); });
/* Döner: 'ok' ya da hata kodu. 1 kimlik okunmadı, 2 başka sınıfın kâğıdı, 3 boş kâğıt, 4 sahne açılmadı */
async function okut(im, ayni) {
  if (mesgul) return 'mesgul'; mesgul = true;
  try {
    Kagit.isikDuzelt(im); const id = Kagit.kimlikOku(im); if (!id) { say('Kâğıdın üstündeki küçük kareler okunamadı. Işığı artır, kâğıdı düz tut.', 'err', 5000); return 1; }
    const k = LISTE.find(a => a.no === id.no); if (!k) { const d = KONU.bul(id.no); say(d ? `Bu kâğıt ${d.sinif}. sınıf programının.` : 'Bu kâğıt tanınmadı.', 'err', 6000); return 2; }
    const degisti = k !== konu || (k.v || 0) !== id.v; sehirKur(k); k.v = id.v; if (k !== konu) { history.replaceState(null, '', '#' + k.no); document.body.classList.remove('menu'); $('menu').hidden = true; $('yan').hidden = $('main').hidden = $('islem').hidden = false; konu = k; ayar = {}; for (const a of AYAR[k.tip]) ayar[a.k] = a.v ?? a.s[0][0]; $('konuAd').textContent = k.ad; $('konuIs').textContent = k.is; document.title = `${k.ad} / btrehberilab`; } if (degisti) ayarKur();
    await document.fonts.load('800 20px "Baloo 2"', 'Kâğıt şığ'); const sh = k.sehir + '', v = await Kagit.oku(im, k); if (k.sehirli && sh !== k.sehir + '') ayarKur(); if (v.bos) { say('Kâğıtta boya ya da çizim bulunamadı. Kâğıdı yaklaştır, ışığı artır.', 'err', 5000); return 3; }
    try { await sahneYukle(); } catch (e) { console.error(e); say('3D sahne açılamadı. Bu tarayıcı ya da ekran kartı desteklemiyor olabilir.', 'err'); return 4; }
    veri = v; v.ayni = ayni; $('kagit').hidden = true; $('sahne3d').hidden = false; $('kagitBtn').hidden = false; if (cam.on) $('cam').classList.add('pip'); Sahne.goster(k, v, ayar); if (ayar.bakis && ayar.bakis !== 'ilk') Sahne.bakis(ayar.bakis); Sahne.basla(); $('sonucYazi').textContent = v.sonuc; ekKur(k, v); say(''); return 'ok';
  } catch (e) { console.error(e); say('Kâğıt okunurken bir sorun çıktı. Yeniden dene.', 'err', 5000); return 4; } finally { mesgul = false; }
}
$('ornekBtn').onclick = async () => { say('Örnek hazırlanıyor.'); const c = await Kagit.ornek(konu); await okut(c.getContext('2d').getImageData(0, 0, c.width, c.height)); if (innerWidth <= 820) $('main').scrollIntoView(); };
$('foto').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f) fotoIsle(f); }; $('yukleBtn').onclick = () => $('foto').click();
const resimAc = async f => { try { return await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch { const i = new Image(), a = URL.createObjectURL(f); try { i.src = a; await i.decode(); return i; } finally { setTimeout(() => URL.revokeObjectURL(a), 5000); } } };
const nefes = () => new Promise(r => setTimeout(r, 30));
/* Tek fotoğraftan kâğıt: birkaç boyda arar. Döner: { d } ya da { hata } */
async function fotoOku(b) {
  const W = b.naturalWidth || b.width, H = b.naturalHeight || b.height, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); let n = 0, iyi = null;
  for (const en of [1600, 2600, 1000]) { const s = Math.min(1, en / Math.max(W, H)); c.width = Math.round(W * s); c.height = Math.round(H * s); g.imageSmoothingQuality = 'medium'; g.drawImage(b, 0, 0, c.width, c.height); await nefes(); const im = g.getImageData(0, 0, c.width, c.height), m = Kagit.bul(im.data, c.width, c.height); n = Math.max(n, m.n); if (!m.H) continue; const d = Kagit.duzelt(im, m.H); if (Kagit.kimlikOku(d)) return { d }; iyi = d; }
  return iyi ? { hata: 'Kâğıdın üstündeki küçük kareler okunamadı. Biraz yaklaşıp yeniden çek.' } : { hata: n ? `Köşedeki siyah karelerden ${n} tanesi bulundu. Dördü de görünsün, parmağın kapatmasın.` : 'Fotoğrafta kâğıt bulunamadı. Kâğıdın tamamı görünsün.' };
}
async function fotoIsle(f) { let b; say('Fotoğraf okunuyor.'); cam.bek = true; await nefes(); try { b = await resimAc(f); } catch { cam.bek = false; return say('Bu dosya açılamadı. JPG ya da PNG seç.', 'err', 5000); } const s = await fotoOku(b); b.close?.(); cam.bek = false; if (s.hata) return say(s.hata, 'err', 6000); cam.kurulu = false; cam.okT = performance.now(); document.body.classList.contains('tel') ? telYolla(s.d) : okut(s.d); }

/* Sonucun yanındaki küçük araçlar */
function olcer(b) { if (b.tip === 'enerji') { const p = $('eP'), k = $('eK'); if (p) { p.style.transform = `scaleX(${b.p})`; k.style.transform = `scaleX(${b.k})`; } } }
function ekKur(k, v) {
  const e = $('ek'); e.replaceChildren();
  if (k.tip === 'tren') e.innerHTML = '<div class="cubuk"><span>Potansiyel enerji</span><div><i id="eP"></i></div><span>Kinetik enerji</span><div><i id="eK"></i></div></div>';
  if (k.gorunus) { const z = v.z, at = (x, y) => v.hucre[y * z.c + x], enb = (n, m, f) => Array.from({ length: n }, (_, i) => Math.max(...Array.from({ length: m }, (_, j) => f(i, j)))), ciz = (ad, n, m, dolu) => { const f = document.createElement('figure'), c = document.createElement('canvas'), u = 26; c.width = n * u + 4; c.height = m * u + 4; const g = c.getContext('2d'); g.strokeStyle = '#0f1b3d'; g.lineWidth = 3; for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) if (dolu(x, y)) { g.fillStyle = '#ffc928'; g.fillRect(x * u + 2, y * u + 2, u, u); g.strokeRect(x * u + 2, y * u + 2, u, u); } f.append(c, ad); return f; }, on = enb(z.c, z.r, (i, j) => at(i, j)), sol = enb(z.r, z.c, (i, j) => at(j, i)), sag = [...sol].reverse(); const b = document.createElement('button'), d = [ciz('Önden', z.c, 5, (x, y) => on[x] >= 5 - y), ciz('Soldan', z.r, 5, (x, y) => sol[x] >= 5 - y), ciz('Sağdan', z.r, 5, (x, y) => sag[x] >= 5 - y), ciz('Üstten', z.c, z.r, (x, y) => at(x, y) > 0)]; d.forEach(f => f.hidden = true); b.textContent = 'Görünüşleri göster'; b.onclick = () => { const h = !d[0].hidden; d.forEach(f => f.hidden = h); b.textContent = h ? 'Görünüşleri göster' : 'Görünüşleri gizle'; }; e.append(...d, b); }
  if (k.tip === 'yer') soru(v);
  if (k.tip === 'acinim') { const b = document.createElement('button'); let a = true; b.textContent = 'Aç'; b.onclick = () => { a = !a; ayar.kat = a ? 100 : 0; const s = $('a-kat'); if (s) s.value = ayar.kat; Sahne.ayarla(ayar); b.textContent = a ? 'Aç' : 'Katla'; }; e.append(b); ayar.kat = 100; const s = $('a-kat'); if (s) s.value = 100; }
}
function soru(v) {
  const AD = { daire: 'Top', ucgen: 'Ağaç', kare: 'Ev', carpi: 'Çiçek' }, kim = konu.yon ? 'Pusulanın' : 'Çocuğun', kucuk_ = kim.toLocaleLowerCase('tr'), YON = konu.yon ? [['kuzeyinde', 1, 0], ['güneyinde', 1, 2], ['batısında', 0, 1], ['doğusunda', 2, 1], ['kuzeydoğusunda', 2, 0], ['güneybatısında', 0, 2]] : [['önünde', 1, 0], ['arkasında', 1, 2], ['solunda', 0, 1], ['sağında', 2, 1]], L = YON.map(([y, i, j]) => ({ y, i, j, t: v.kutu.find(k => k.i === i && k.j === j)?.t })).filter(s => s.t); let n = -1;
  const sor = () => { n = (n + 1) % L.length; const s = L[n]; $('sonucYazi').textContent = `${kim} ${s.y} ne var?`; $('ek').replaceChildren(...Object.entries(AD).map(([t, a]) => { const b = document.createElement('button'); b.textContent = a; b.onclick = () => { const d = t === s.t; Sahne.sonucSesi?.(d); if (d) Sahne.vurgula(s.i, s.j); $('sonucYazi').textContent = d ? `Doğru, ${kucuk_} ${s.y} ${AD[s.t].toLocaleLowerCase('tr')} var.` : konu.yon ? 'Bir daha bak. Önce kuzeyi bul.' : 'Bir daha bak. Çocuğun baktığı yöne sen de bak.'; if (d) { const y = document.createElement('button'); y.className = 'btn-pro'; y.textContent = 'Sıradaki soru'; y.onclick = sor; $('ek').replaceChildren(y); } }; return b; })); };
  if (!L.length) return; const b = document.createElement('button'); b.textContent = 'Soru sor'; b.onclick = sor; $('ek').append(b);
}

/* ---------- Kamera ---------- */
const video = $('video'), view = $('view'), vg = view.getContext('2d'), work = document.createElement('canvas'), wg = work.getContext('2d', { willReadFrequently: true });
const cam = { on: false, run: 0, son: null, kurulu: true, kayip: 0, t: 0, kucuk: null, okT: 0, bek: false, aday: null, no: 0, yon: 0, iz: null, arka: [] }, tamT = document.createElement('canvas'), tamG = tamT.getContext('2d', { willReadFrequently: true }), kucuk = matchMedia('(max-width:820px),(pointer:coarse) and (max-height:500px)'), link = { rol: '', no: 0, tek: 0, es: false };
const camLabel = () => { $('camBtn').querySelector('span').textContent = `${kucuk.matches ? 'Bu cihazın' : 'Bilgisayarın'} kamerasını ${cam.on ? 'kapat' : 'aç'}`; }; kucuk.onchange = camLabel;
$('camBtn').onclick = () => cam.on ? stopCam() : startCam(); $('dev').onchange = () => startCam($('dev').value);
async function startCam(id) {
  stopCam(); const run = ++cam.run; cam.on = true; Object.assign(cam, { son: null, kurulu: true, kucuk: null, aday: null, bek: false, no: 0, iz: null }); camLabel(); $('cam').hidden = false; $('cam').classList.toggle('pip', !!veri && link.rol !== 'telefon'); say('Kamera açılıyor.');
  const fail = t => { if (run === cam.run) { stopCam(); say(t, 'err'); } }; if (!navigator.mediaDevices?.getUserMedia) return fail('Kamera burada açılmıyor. Sayfayı https ile başlayan bir adresten aç.'); let st;
  try { st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { width: { ideal: 2560 }, height: { ideal: 1440 }, ...(id ? { deviceId: { exact: id } } : { facingMode: 'environment' }) } }); }
  catch (e) { return fail(e.name === 'NotAllowedError' ? 'Kameraya izin verilmedi. Tarayıcının adres çubuğundan izin ver.' : e.name === 'NotFoundError' ? 'Kamera bulunamadı. Takılı olduğuna bak.' : 'Kamera açılamadı. Başka bir program kullanıyor olabilir.'); }
  if (run !== cam.run) return st.getTracks().forEach(t => t.stop()); video.srcObject = st; try { await video.play(); } catch { return fail('Kamera görüntüsü başlatılamadı. Yeniden dene.'); } st.getVideoTracks()[0].onended = () => fail('Kamera bağlantısı koptu.');
  { const z = cam.iz = st.getVideoTracks()[0], y = z.getCapabilities?.() || {}; if (y.focusMode?.includes('continuous')) z.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => { }); $('isikBtn').hidden = !y.torch; $('isikBtn').setAttribute('aria-pressed', 'false'); }
  navigator.mediaDevices.enumerateDevices().then(l => { { const A = l.filter(d => d.kind === 'videoinput' && !/front|ön|user|facetime/i.test(d.label)); cam.arka = A.map(d => d.deviceId); $('kamBtn').hidden = A.length < 2; } const v = l.filter(d => d.kind === 'videoinput'); $('devBox').hidden = v.length < 2; const cur = st.getVideoTracks()[0].getSettings().deviceId; $('dev').replaceChildren(...v.map((d, i) => new Option(d.label || `Kamera ${i + 1}`, d.deviceId, false, d.deviceId === cur))); });
  $('yeniBtn').hidden = link.rol === 'telefon'; say(''); cam.acT = cam.basT = performance.now(); const tick = () => { if (run !== cam.run) return; try { kare(); } catch (e) { console.error(e); } requestAnimationFrame(tick); }; tick();
}
function stopCam() { cam.run++; cam.on = false; video.srcObject?.getTracks().forEach(t => { t.onended = null; t.stop(); }); video.srcObject = null; $('cam').hidden = true; $('yeniBtn').hidden = true; camLabel(); say(''); }
const yeniden = () => { cam.kurulu = true; cam.aday = null; cam.kucuk = null; cam.no = 0; cam.basT = performance.now(); say('Kâğıt aranıyor.'); }; $('yeniBtn').onclick = yeniden;
for (const b of $('yonSec').children) b.onclick = () => { cam.yon = +b.dataset.y; for (const a of $('yonSec').children) a.setAttribute('aria-pressed', a === b); };
$('isikBtn').onclick = async () => { const a = $('isikBtn').getAttribute('aria-pressed') !== 'true'; try { await cam.iz.applyConstraints({ advanced: [{ torch: a }] }); $('isikBtn').setAttribute('aria-pressed', a); } catch { say('Bu telefonda ışık buradan açılmıyor.', 'err', 3000); } };
$('kamBtn').onclick = () => { const L = cam.arka, i = L.indexOf(cam.iz?.getSettings().deviceId); startCam(L[(i + 1) % L.length]); };
/* Düğmeyle çekim: telefon izin verirse tam boy fotoğraf, vermezse kameranın en net karesi */
$('cekBtn').onclick = async () => {
  if (!cam.on) return startCam(); if (cam.bek) return; cam.bek = true; $('cekBtn').disabled = true; say('Çekiliyor.'); $('cam').classList.add('flas'); setTimeout(() => $('cam').classList.remove('flas'), 180); let s = { hata: '' };
  try {
    let iyi_ = 0; for (let i = 0, iyi = 0; i < 6; i++) { await nefes(); if (!video.videoWidth) break; const q = tamKare(1280), m = Kagit.bul(q.im.data, q.im.width, q.im.height); if (!m.H) continue; const d = q.duzelt(m.H), n = Kagit.netlik(d); if (Kagit.kimlikOku(d) && n > iyi) { iyi = iyi_ = n; s = { d }; if (n > .55) break; } }
    if (iyi_ < .36) s = { hata: '' };
    if (!s.d && window.ImageCapture) { try { const b = await Promise.race([new ImageCapture(cam.iz).takePhoto(), new Promise((_, no) => setTimeout(no, 5000))]), r = await resimAc(b); s = await fotoOku(r); r.close?.(); } catch { } }
    if (!s.d && !s.hata) { await nefes(); s = await fotoOku(tamT); }
  } catch (e) { console.error(e); } finally { cam.bek = false; $('cekBtn').disabled = false; }
  if (!s.d) return say(s.hata || 'Fotoğraf çekilemedi. Yeniden dene.', 'err', 6000); oku_(s.d, false);
};
/* Aramayla düzeltme aynı kareden yapılır, bu yüzden elin titremesi kaymaya yol açmaz */
const bosK = [];   // düzeltilmiş kâğıt için yeniden kullanılan yerler: telefonun belleği dolmasın
function tamKare(en) {
  const W = video.videoWidth, H = video.videoHeight, a = Math.min(1, 2200 / Math.max(W, H)), tw = W * a | 0, th = H * a | 0; if (tamT.width !== tw || tamT.height !== th) { tamT.width = tw; tamT.height = th; } tamG.drawImage(video, 0, 0, tw, th); const s = Math.min(1, en / Math.max(tw, th)), w = Math.round(tw * s), h = Math.round(th * s); if (work.width !== w || work.height !== h) { work.width = w; work.height = h; } wg.drawImage(tamT, 0, 0, w, h);
  return { im: wg.getImageData(0, 0, w, h), duzelt(H_) {   // yalnız kâğıdın bulunduğu yer okunur
    const x = tw / w, y = th / h, P = [[0, 0], [297, 0], [297, 210], [0, 210]].map(p => Kagit.map(H_, ...p)), al = (i, m, t) => { const l = P.map(p => p[i] * m); return [Math.max(0, Math.floor(Math.min(...l)) - 3), Math.min(t, Math.ceil(Math.max(...l)) + 3)]; }, [x0, x1] = al(0, x, tw), [y0, y1] = al(1, y, th), q = H_.map((v, i) => i < 3 ? v * x - x0 * H_[i + 6] : i < 6 ? v * y - y0 * H_[i + 3] : v);
    return Kagit.duzelt(tamG.getImageData(x0, y0, Math.max(2, x1 - x0), Math.max(2, y1 - y0)), q, bosK.pop()); } };
}
function oku_(d, ayni) { const id = Kagit.kimlikOku(d); cam.no = id ? id.no * 64 + id.v : 0; cam.okT = performance.now(); cam.kurulu = false; cam.aday = null; link.rol === 'telefon' ? telYolla(d, ayni) : okut(d, ayni).then(s => { if (s === 1) setTimeout(() => { cam.kurulu = true; }, 1000); }); }
function cerceve(W, H) {   // kâğıdı nereye denk getireceğini gösteren köşeler
  const o = cam.yon ? 210 / 297 : 297 / 210, w = Math.min(W * .9, H * .8 * o), h = w / o, x = (W - w) / 2, y = (H - h) / 2, L = Math.min(w, h) * .14; vg.beginPath(); for (const [a, b, p, q] of [[x, y, 1, 1], [x + w, y, -1, 1], [x + w, y + h, -1, -1], [x, y + h, 1, -1]]) { vg.moveTo(a + p * L, b); vg.lineTo(a, b); vg.lineTo(a, b + q * L); } vg.lineCap = vg.lineJoin = 'round'; for (const [c, g] of [['#07080b', 70], ['#fff', 130]]) { vg.strokeStyle = c; vg.lineWidth = Math.max(W, H) / g; vg.stroke(); }
}
function kare() {
  const VW = video.videoWidth, VH = video.videoHeight; if (!VW || video.readyState < 2) return; const o = Math.min(1, 1280 / Math.max(VW, VH)), W = VW * o | 0, H = VH * o | 0; if (view.width !== W || view.height !== H) { view.width = W; view.height = H; cam.son = null; } vg.drawImage(video, 0, 0, W, H); const now = performance.now();
  if (cam.son) { vg.beginPath(); cam.son.forEach(([x, y], i) => vg[i ? 'lineTo' : 'moveTo'](x * W, y * H)); vg.closePath(); vg.lineWidth = Math.max(W, H) / 160; vg.lineJoin = 'round'; vg.strokeStyle = cam.kurulu ? '#ffc928' : '#3fc46a'; vg.stroke(); } else if (link.rol === 'telefon') cerceve(W, H);
  if (now < cam.t || mesgul || cam.bek) return; ara(now); cam.t = performance.now() + Math.max(70, Math.min(250, (performance.now() - now) * .6));
}
function ara(now) {
  const q = tamKare((cam.tur = (cam.tur || 0) + 1) % 3 || cam.son ? 1100 : 1700), im = q.im, m = Kagit.bul(im.data, im.width, im.height), canli = okuma === 'canli' && link.rol !== 'telefon', tel = link.rol === 'telefon', soyle_ = t => { if (now > susma && cam.kurulu) say(t); };
  if (!m.H) { if (now - cam.kayip > 400) cam.son = null; if (now - cam.kayip > 900) { cam.aday = null; if (!cam.kurulu) { cam.kurulu = true; cam.basT = now; } soyle_(now - cam.basT > 9000 && tel ? 'Okunmuyorsa "Fotoğraf çek"e bas.' : m.n ? 'Kâğıdın dört köşesi de görünsün.' : 'Kâğıt aranıyor. Köşedeki siyah kareler görünsün.'); } return; }
  cam.kayip = now; const k = cam.son = m.kose.map(([x, y]) => [x / im.width, y / im.height]); if (k.some(([x, y]) => x < -.06 || y < -.06 || x > 1.06 || y > 1.06)) return soyle_('Kâğıdın tamamı görünsün.');
  const boy = Math.hypot((k[1][0] - k[0][0]) * tamT.width, (k[1][1] - k[0][1]) * tamT.height); if (boy < 400) return soyle_('Kâğıt uzakta kaldı. Biraz yaklaştır.');
  if (!cam.kurulu && now - cam.okT < (canli ? 1500 : 1200)) return;
  const d = q.duzelt(m.H), id = Kagit.kimlikOku(d), no = id ? id.no * 64 + id.v : 0;
  if (!no) bosK.push(d); if (!cam.kurulu && !canli) { cam.okT = now; if (!no || no === cam.no) { cam.yeni = 0; if (no) bosK.push(d); return; } if (cam.yeni !== no) { cam.yeni = no; bosK.push(d); return; } cam.kurulu = true; cam.yeni = 0; }   // başka bir kâğıt kondu
  /* Kimliği okunan karelerin en neti seçilir. Sabit durmak gerekmez */
  if (no) { const n = Kagit.netlik(d), a = cam.aday; if (!a) cam.aday = { no, n, d, k: 1, t: now }; else { a.say = a.no === no ? 0 : (a.say || 0) + 1; if (a.no === no) { a.k++; if (n > a.n) { if (n > a.n * 1.08) a.art = now; bosK.push(a.d); a.n = n; a.d = d; } else bosK.push(d); } else if (a.say > 1) cam.aday = { no, n, d, k: 1, t: now }; } }
  const a = cam.aday; if (!a || a.k < 2 || now - cam.acT < 900 || now - (a.art || 0) < 260 || !(a.n > .5 && a.k > 2 || now - a.t > (a.n > .42 ? 500 : a.n > .36 ? 2000 : 4000))) /* netleme sürerken okunmaz */ return soyle_(now - cam.basT > 9000 && tel ? 'Okunmuyorsa "Fotoğraf çek"e bas.' : 'Kâğıt görüldü, okunuyor.');
  cam.aday = null; if (canli && !cam.kurulu && !farkli(a.d)) { cam.okT = now; return; } farkli(a.d); oku_(a.d, canli && !cam.kurulu);
}
/* Sürekli okurken kâğıt değişmediyse sahne yeniden kurulmaz */
function farkli(d) {   // k: hücrenin rengi, i: hücredeki en koyu ince iz (tükenmez çizgi de değişiklik sayılsın)
  const A = { k: [], i: [] }, e = cam.kucuk, W = d.width, en = 85; for (let y = 130; y < 700; y += 12) for (let x = 84; x < 1104; x += 12) { let t = 0; for (let q = 0; q < 3; q++) t += d.data[((y + q * 3) * W + x + q * 3) * 4 + q]; A.k.push(t); let top = 0, az = 1e9; for (let v = 0; v < 12; v += 2) for (let u = 0; u < 12; u += 2) { const p = ((y + v) * W + x + u) * 4, g = (d.data[p] + d.data[p + 4] + d.data[p + W * 4] + d.data[p + W * 4 + 4]) / 4; top += g; if (g < az) az = g; } A.i.push(1 - az / Math.max(1, top / 36)); }
  cam.kucuk = A; if (!e) return true; const n = A.k.length, a = A.k.reduce((s, v) => s + v, 0) / n, b = e.k.reduce((s, v) => s + v, 0) / n; let c = 0, z = 0; for (let i = 0; i < n; i++) { if (Math.abs(A.k[i] / a - e.k[i] / b) > .16) c++; let m = 1; for (const q of [0, -1, 1, -en, en, -en - 1, -en + 1, en - 1, en + 1]) { const v = e.i[i + q]; if (v !== undefined) m = Math.min(m, Math.abs(A.i[i] - v)); } if (m > .13) z++; } if (c <= n * .006 && z < 7) { cam.kucuk = e; return false; } return true;
}

/* ---------- Tam ekran ---------- */
$('fullBtn').onclick = () => document.fullscreenElement ? document.exitFullscreen() : $('main').requestFullscreen?.().catch(() => { }); document.addEventListener('fullscreenchange', () => { $('fullBtn').textContent = document.fullscreenElement ? 'Tam ekrandan çık' : 'Tam ekran'; });

/* ---------- Telefon ile tahta arasındaki bağlantı ----------
   Telefon yalnız düzeltilmiş kâğıdı gönderir. Kameradaki oda ve kişiler gönderilmez. */
const CLOSE = { 4404: 'Bu kodla açık bir tahta yok. Kodu kontrol et.', 4409: 'Bu tahtaya başka bir telefon bağlı.', 4410: 'Tahta bağlantıyı kapattı.' }, HATA = { 1: 'Kâğıdın kimliği okunamadı. Işığı artır, biraz yaklaş.', 2: 'Bu kâğıt başka bir sınıfın programına ait.', 3: 'Kâğıtta boya bulunamadı.', 4: 'Tahtada 3D açılamadı.', 5: 'Tahta önceki kâğıdı açıyor. Yeniden gönderiliyor.' };
link.baglan = function (rol, kod) {
  this.kes(true); this.rol = rol; this.kod = kod; const no = ++this.no; if (!this.key || this.keyFor !== rol + kod) { this.key = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); this.keyFor = rol + kod; }
  const ws = this.ws = new WebSocket(`${location.origin.replace(/^http/, 'ws')}/kagittan-3d/kanal?rol=${rol}&kod=${kod}&anahtar=${this.key}`); ws.binaryType = 'arraybuffer'; let nabiz, cevap = 0;
  ws.onopen = () => { cevap = Date.now(); nabiz = setInterval(() => { if (Date.now() - cevap > 25000) return ws.close(); ws.send('ping'); }, 10000); };
  ws.onmessage = e => { cevap = Date.now(); if (e.data === 'pong' || no !== this.no) return; if (typeof e.data !== 'string') return tahtaAl(e.data); let m; try { m = JSON.parse(e.data); } catch { return; } this.tek = 0; this.al(m); };
  ws.onclose = e => { clearInterval(nabiz); if (no !== this.no) return; this.es = false; linkState(); if (rol === 'tahta' && e.code === 4409 && !this.hazir) return openPair(); if (CLOSE[e.code]) { const t = CLOSE[e.code]; this.kes(true); return rol === 'telefon' ? telStop(t) : pairSay(t); } this.tek++; const s = Math.min(8000, 600 * 2 ** this.tek); if (rol === 'telefon') $('telMsg').textContent = 'Bağlantı koptu, yeniden deneniyor'; else pairSay('Bağlantı kurulamadı, yeniden deneniyor. İnternetini kontrol et.'); this.saat = setTimeout(() => no === this.no && this.baglan(rol, kod), s); };
};
link.al = function (m) {
  if (m.t === 'hazir') { this.hazir = true; this.es = m.es; if (this.rol === 'tahta') pairSay('Telefon bekleniyor.'); } else if (m.t === 'geldi') this.es = true; else if (m.t === 'gitti') this.es = false;
  else if (this.rol === 'telefon') { clearTimeout(this.cevapS); if (m.t === 'ok') { say('Tahtada göründü. Yeni kâğıt koyabilirsin.', 'ok', 3000); navigator.vibrate?.(60); } else if (m.t === 'hata') { say(HATA[m.k] || HATA[4], 'err', m.k === 5 ? 1200 : 4000); if (m.k === 5 && this.sonB) setTimeout(() => this.ws?.readyState === 1 && this.ws.send(this.sonB), 1300); if (m.k === 1) setTimeout(() => { cam.kurulu = true; }, 1500); } return; }
  linkState();
};
link.kes = function (sessiz) { this.no++; clearTimeout(this.saat); if (this.ws?.readyState === 1 && !sessiz && this.rol === 'tahta') this.ws.send('{"t":"son"}'); this.ws?.close(); this.ws = null; this.rol = ''; this.es = this.hazir = false; linkState(); };
const soyle = v => { if (link.ws?.readyState === 1) link.ws.send(JSON.stringify(v)); };
async function tahtaAl(b) { if (link.rol !== 'tahta') return; let im; try { const r = await createImageBitmap(new Blob([b], { type: 'image/jpeg' })), c = document.createElement('canvas'); c.width = Kagit.PW * Kagit.K; c.height = Kagit.PH * Kagit.K; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(r, 0, 0, c.width, c.height); im = g.getImageData(0, 0, c.width, c.height); } catch { return soyle({ t: 'hata', k: 1 }); } const s = await okut(im, new Uint8Array(b).at(-1) === 1); soyle(s === 'ok' ? { t: 'ok' } : { t: 'hata', k: s === 'mesgul' ? 5 : s }); }
/* Bağlantı o an yoksa kâğıt bekletilir, tahta gelince gider */
function telYolla(d) {
  const c = document.createElement('canvas'); c.width = d.width; c.height = d.height; c.getContext('2d').putImageData(d, 0, 0); const jpg = q => new Promise(r => c.toBlob(r, 'image/jpeg', q));
  (async () => { let b = await jpg(.88); for (const q of [.75, .6, .45]) if (b.size > 640 * 1024) b = await jpg(q); link.sonB = await b.arrayBuffer(); link.bekler = true; telGonder(); })();
}
function telGonder() { if (!link.bekler || link.rol !== 'telefon') return; if (!link.es || link.ws?.readyState !== 1) return say('Kâğıt hazır. Tahta bağlanınca gönderilecek.'); link.bekler = false; say('Kâğıt tahtaya gönderiliyor.'); link.ws.send(link.sonB); clearTimeout(link.cevapS); link.cevapS = setTimeout(() => { if (link.rol !== 'telefon') return; say('Tahtadan cevap gelmedi. Yeniden çek.', 'err', 4000); cam.kurulu = true; }, 9000); }
const pairSay = t => { $('pairMsg').textContent = t; };
function linkState() {
  if (link.rol === 'telefon' && link.es && link.bekler) setTimeout(telGonder, 50);
  if (link.rol === 'telefon') $('telMsg').textContent = link.es ? 'Tahtaya bağlı' : 'Tahta bekleniyor'; $('goBtn').querySelector('span').textContent = link.es && link.rol === 'tahta' ? 'Telefon bağlı' : 'Telefonu kamera yap'; $('cutTel').hidden = !link.es; if (link.rol === 'tahta' && link.hazir) pairSay(link.es ? 'Telefon bağlı.' : 'Telefon bekleniyor.');
  if (link.rol === 'tahta' && link.es && !$('pair').hidden) { $('pair').hidden = true; say('Telefon bağlandı. Kâğıdı telefona göster.', 'ok', 5000); }
}
$('goBtn').onclick = openPair; $('noTel').onclick = () => { $('pair').hidden = true; }; $('cutTel').onclick = () => { $('pair').hidden = true; link.kes(); };
function openPair() {
  $('pair').hidden = false; if (!/^https?:/.test(location.protocol)) { $('qr').textContent = ''; $('code').textContent = '-----'; return pairSay('Telefon bağlantısı için sayfayı sitedeki adresinden aç.'); } if (link.rol === 'tahta' && link.hazir) return;
  const kod = String(10000 + crypto.getRandomValues(new Uint32Array(1))[0] % 90000); $('code').textContent = kod; $('qr').innerHTML = karekod(`${location.origin}${location.pathname}?kod=${kod}`); pairSay('Hazırlanıyor.'); link.baglan('tahta', kod);
}
let lock; const wake = async () => { try { lock = await navigator.wakeLock?.request('screen'); } catch { } }; document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && link.rol === 'telefon') { wake(); setTimeout(() => { const z = video.srcObject?.getVideoTracks()[0]; if (!cam.bek && (!z || z.readyState === 'ended')) startCam(); else video.play().catch(() => { }); }, 600); } });
$('joinForm').onsubmit = e => { e.preventDefault(); const k = $('codeIn').value.trim(); if (!/^[1-9]\d{4}$/.test(k)) { $('codeIn').focus(); return say('Kod 5 rakamdan oluşur.', 'err', 4000); } $('codeIn').blur(); document.body.classList.add('tel'); try { sessionStorage.setItem('kagittan-3d-kod', k); } catch { } window.Sahne?.dur(); link.baglan('telefon', k); wake(); startCam(); };
function telStop(t) { document.body.classList.remove('tel'); stopCam(); lock?.release().catch(() => { }); if (t) say(t, 'err'); } $('telOff').onclick = () => { try { sessionStorage.removeItem('kagittan-3d-kod'); } catch { } link.kes(); telStop(''); };

/* ---------- Başlangıç ---------- */
{ let eski = ''; try { eski = sessionStorage.getItem('kagittan-3d-kod') || ''; } catch { } const k = new URLSearchParams(location.search).get('kod') || eski; if (/^[1-9]\d{4}$/.test(k || '')) { $('codeIn').value = k; history.replaceState(null, '', location.pathname + '#' + LISTE.find(a => a.no).no); setTimeout(() => { say('Kod hazır. "Bağlan ve kamerayı aç"a bas.', 'ok'); $('joinForm').scrollIntoView({ block: 'center' }); }, 80); } }
camLabel(); document.fonts.load('800 20px "Baloo 2"', 'Kâğıt şığ').catch(() => { }).then(() => { menuKur(); sayfaSec(); });
