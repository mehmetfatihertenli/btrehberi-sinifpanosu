// 25 MB sınırı yüzünden parçalı duran kurulum dosyasını indirirken birleştirir. Silme.
const DOSYA = { '/indir/sinif-panosu_4.9.0_all.deb': { yol: '/indir/v4.9.0.parca', parca: 4, boy: 33522692 } };
import { kanalIstegi } from './kanal.js';
export { Kanal, KanalSinir } from './kanal.js';
export default {
  async fetch(istek, env, ctx) {
    const u = new URL(istek.url); if (u.pathname === '/kagit-piyano/kanal' || u.pathname === '/kagittan-3d/kanal') return kanalIstegi(istek, env, u);
    const d = Object.hasOwn(DOSYA, u.pathname) && DOSYA[u.pathname]; if (!d) return env.ASSETS.fetch(istek);
    if (istek.method !== 'GET' && istek.method !== 'HEAD') return new Response(null, { status: 405 });
    const headers = { 'Content-Type': 'application/vnd.debian.binary-package', 'Content-Length': String(d.boy), 'Content-Disposition': 'attachment; filename="' + u.pathname.split('/').pop() + '"', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=86400' };
    if (istek.method === 'HEAD') return new Response(null, { headers });
    const { readable, writable } = new FixedLengthStream(d.boy);
    ctx.waitUntil((async () => { try { for (let i = 0; i < d.parca; i++) { const r = await env.ASSETS.fetch(new Request(new URL(d.yol + i, u.origin))); if (!r.ok) throw new Error('parça ' + i); await r.body.pipeTo(writable, { preventClose: true }); } await writable.close(); } catch (e) { await writable.abort(e).catch(() => {}); } })());
    return new Response(readable, { headers });
  },
};
