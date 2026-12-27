// Video ancak tıklanınca YouTube'dan yüklenir.
(() => {
  const $ = (x) => document.getElementById(x), d = $('oynatici');
  document.querySelectorAll('[data-video]').forEach((b) => { b.onclick = () => {
    const f = document.createElement('iframe'), v = b.dataset; f.src = 'https://www.youtube-nocookie.com/embed/' + v.video + '?autoplay=1&rel=0&playsinline=1&hl=tr'; f.title = v.ad;
    f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
    $('ekran').replaceChildren(f); $('oad').textContent = v.ad; $('odis').href = 'https://www.youtube.com/watch?v=' + v.video; d.showModal();
  }; });
  d.addEventListener('close', () => $('ekran').replaceChildren()); d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); $('kapat').onclick = () => d.close();
})();
