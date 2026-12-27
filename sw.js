/* Guarda o jogo no aparelho para ele abrir sem internet. Com internet, a versão nova sempre vem primeiro.
   A carreira não passa por aqui: ela fica no localStorage do navegador. */
const CAIXA = 'promessa-jogo', FONTES = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CAIXA), r = await fetch('./', { cache: 'no-cache' }), h = await r.clone().text(); if (!r.ok) throw new Error('página ' + r.status); await c.put('./', r);
  const l = [...h.matchAll(/<(?:script|link)\b[^>]*?(?:src|href)="([^"]+)"/g)].map(m => m[1].replace(/&amp;/g, '&')), meus = l.filter(u => !/^https?:/.test(u)).concat('icone-192.png', 'icone-512.png');
  await Promise.all(meus.map(async u => { const q = await fetch(u, { cache: 'no-cache' }); if (!q.ok) throw new Error(u + ' ' + q.status); await c.put(u, q); }));
  /* letras: se falharem, o jogo abre com as do aparelho */
  try { for (const u of l.filter(u => FONTES.test(u) && u.includes('css'))) { const q = await fetch(u), t = await q.clone().text(); await c.put(u, q); await Promise.all([...t.matchAll(/url\((https:[^)]+)\)/g)].map(async m => c.put(m[1], await fetch(m[1])))); } } catch { }
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url), meu = u.origin === location.origin; if (q.method !== 'GET' || !(meu || FONTES.test(q.url)) || q.headers.has('range')) return;
  const chave = q.mode === 'navigate' ? './' : q;
  e.respondWith((async () => {
    const c = await caches.open(CAIXA); if (!meu) { const g = await c.match(q.url); if (g) return g; }
    try { const r = await fetch(q.mode === 'navigate' ? q : new Request(q, { cache: 'no-cache' })); if (r.ok && !r.redirected && r.type !== 'opaque' && (q.mode !== 'navigate' || u.pathname === new URL('./', location).pathname)) e.waitUntil(c.put(chave, r.clone())); return r; }
    catch (x) { const g = await c.match(chave, { ignoreSearch: true }); if (g) return g; throw x; }
  })());
});
