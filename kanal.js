/* Telefon ile akıllı tahta arasındaki kısa mesaj kanalı (kâğıt piyano).
   Yalnız nota numarası ve parmak yeri geçer. Görüntü geçmez, bir şey kaydedilmez. */
import { DurableObject } from 'cloudflare:workers';

const KOD = /^[1-9]\d{4}$/, ANAHTAR = /^[\w-]{16,64}$/, OMUR = 3 * 36e5;
const sayi = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
// Geçmesine izin verilen mesajlar. Başka alanlar atılır.
const TEL = {
  n: m => sayi(m.m, 0, 127) && { t: 'n', m: m.m | 0 },
  b: () => ({ t: 'b' }),
  p: m => sayi(m.x, -500, 2000) && sayi(m.y, -500, 800) && { t: 'p', x: Math.round(m.x), y: Math.round(m.y) },
  s: m => Array.isArray(m.k) && m.k.length <= 5 && m.k.every(v => sayi(v, 0, 4)) && { t: 's', k: m.k.map(v => v | 0) },
};

export class Kanal extends DurableObject {
  sayac = new Map();
  constructor(ctx, env) { super(ctx, env); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); }
  acik(rol) { return this.ctx.getWebSockets(rol).filter(s => s.readyState === 1); }
  yolla(rol, v) { for (const s of this.acik(rol)) try { s.send(JSON.stringify(v)); } catch { } }
  // Ret sebebi tarayıcıya ancak bağlantı kurulup kapatılarak iletilir
  ret(kod, sebep) { const [a, b] = Object.values(new WebSocketPair()); b.accept(); b.close(kod, sebep); return new Response(null, { status: 101, webSocket: a, headers: { 'x-kanal': String(kod) } }); }
  async fetch(istek) {
    const u = new URL(istek.url), rol = u.searchParams.get('rol'), k = u.searchParams.get('anahtar'), st = this.ctx.storage, sahip = await st.get('tahta');
    if (rol === 'tahta') {
      if (sahip && sahip !== k) return this.ret(4409, 'dolu');
      await st.put('tahta', k); await st.setAlarm(Date.now() + OMUR);
    } else {
      if (!sahip) return this.ret(4404, 'yok');
      if (this.acik('telefon').some(s => s.deserializeAttachment()?.k !== k)) return this.ret(4409, 'dolu');
    }
    for (const s of this.acik(rol)) s.close(4000, 'yenilendi');
    const [a, b] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(b, [rol]); b.serializeAttachment({ rol, k });
    const diger = rol === 'tahta' ? 'telefon' : 'tahta';
    b.send(JSON.stringify({ t: 'hazir', es: this.acik(diger).length > 0 })); this.yolla(diger, { t: 'geldi' });
    return new Response(null, { status: 101, webSocket: a });
  }
  async webSocketMessage(ws, veri) {
    const { rol } = ws.deserializeAttachment() || {}, sn = Date.now() / 1000 | 0, c = this.sayac.get(rol);
    if (typeof veri !== 'string' || veri.length > 200) return ws.close(4400, 'istek');
    if (c?.sn === sn) { if (++c.n > 60) return ws.close(4429, 'sinir'); } else this.sayac.set(rol, { sn, n: 1 });
    let m; try { m = JSON.parse(veri); } catch { return; }
    if (rol === 'telefon') { const v = Object.hasOwn(TEL, m?.t) && TEL[m.t](m); if (v) this.yolla('tahta', v); }
    else if (m?.t === 'son') await this.bitir();
  }
  async bitir() { for (const s of this.ctx.getWebSockets()) try { s.close(4410, 'bitti'); } catch { } await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
  webSocketClose(ws, kod) {
    const { rol } = ws.deserializeAttachment() || {}; try { ws.close(kod === 1005 || kod === 1006 ? 1000 : kod); } catch { }
    if (rol && !this.acik(rol).some(s => s !== ws)) this.yolla(rol === 'tahta' ? 'telefon' : 'tahta', { t: 'gitti' });
  }
  webSocketError(ws) { this.webSocketClose(ws, 1011); }
  async alarm() { await this.bitir(); }
}

/* Yanlış kod deneme sınırı. Yalnızca bellekte durur. */
export class KanalSinir extends DurableObject {
  m = new Map();
  oku(a) { const t = Date.now(); if (this.m.size > 5000) this.m.clear(); let x = this.m.get(a); if (!x || x.bit < t) this.m.set(a, x = { n: 0, bit: t + 6e5 }); return x; }
  async dolu(a, en) { return this.oku(a).n >= en; }
  async say(a) { this.oku(a).n++; }
}

export async function kanalIstegi(istek, env, u) {
  const kod = u.searchParams.get('kod') || '', rol = u.searchParams.get('rol');
  if (istek.headers.get('upgrade') !== 'websocket') return new Response('websocket gerekir', { status: 426 });
  if (istek.headers.get('origin') !== u.origin) return new Response(null, { status: 403 });
  if (!KOD.test(kod) || !ANAHTAR.test(u.searchParams.get('anahtar') || '') || !['tahta', 'telefon'].includes(rol)) return new Response(null, { status: 400 });
  // Aynı okul tek adresten çıkabilir, sınır ona göre geniş
  const ip = rol + ':' + (istek.headers.get('cf-connecting-ip') || '-'), sinir = env.KANAL_SINIR.get(env.KANAL_SINIR.idFromName('tek'));
  if (await sinir.dolu(ip, rol === 'tahta' ? 200 : 40)) return new Response(null, { status: 429 });
  const c = await env.KANAL.get(env.KANAL.idFromName(kod)).fetch(istek);
  if (rol === 'tahta' || c.headers.get('x-kanal') === '4404') await sinir.say(ip);
  return c;
}
