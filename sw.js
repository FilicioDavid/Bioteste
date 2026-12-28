// Deixa o jogo abrir sem internet no iPhone (registrado por iphone/iphone.js).
// Com internet, sempre busca a versão nova; a cópia guardada só entra quando a rede falha ou demora.
const CACHE = 'bioteste-1';
const ARQUIVOS = ['./', 'alerta.mp3', 'manifest.webmanifest', 'iphone/iphone.js', 'iphone/icone-180.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'reload' })))));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('bioteste-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const r = e.request, url = new URL(r.url);
  const fonte = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (r.method !== 'GET' || (url.origin !== location.origin && !fonte)) return;
  e.respondWith(responder(e, r, fonte));
});

async function responder(e, r, fonte) {
  const cache = await caches.open(CACHE);
  const guardado = await cache.match(r, { ignoreSearch: !fonte });
  if (r.headers.has('range')) return guardado ? trecho(r, guardado) : fetch(r);
  if (fonte && guardado) return guardado;
  const rede = fetch(r).then(async resp => {
    if (resp.ok || (fonte && resp.type === 'opaque')) await cache.put(r, resp.clone());
    return resp;
  });
  if (!guardado) return rede;
  e.waitUntil(rede.catch(() => {}));
  const demora = new Promise(ok => setTimeout(ok, 4000, guardado));
  return Promise.race([rede.catch(() => guardado), demora]).then(x => x.clone());
}

// O Safari pede áudio em trechos e recusa uma resposta inteira.
async function trecho(r, resp) {
  const buf = await resp.arrayBuffer(), total = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(r.headers.get('range')) || [];
  const ini = m[1] ? +m[1] : m[2] ? Math.max(0, total - m[2]) : 0;
  const fim = m[1] && m[2] ? Math.min(+m[2], total - 1) : total - 1;
  if (ini > fim) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${total}` } });
  return new Response(buf.slice(ini, fim + 1), { status: 206, headers: {
    'Content-Type': resp.headers.get('Content-Type') || 'audio/mpeg', 'Accept-Ranges': 'bytes',
    'Content-Length': String(fim - ini + 1), 'Content-Range': `bytes ${ini}-${fim}/${total}` } });
}
