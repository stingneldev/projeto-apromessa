/* Baixar o jogo: instala pelo próprio navegador e deixa tudo guardado para abrir sem internet */
const Instalar = (() => {
  const SITE = 'https://projeto-apromessa.vercel.app', modo = q => matchMedia(`(display-mode: ${q})`).matches, app = () => modo('standalone') || modo('fullscreen') && !document.fullscreenElement || navigator.standalone === true;
  const casa = /(^|\.)vercel\.app$|^localhost$|^127\.0\.0\.1$/.test(location.hostname) && window.top === window; let pedido = null, feito = false;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedido = e; }); window.addEventListener('appinstalled', () => { feito = true; pedido = null; });
  if (casa && 'serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(e => console.warn('Sem modo offline:', e.message)));
  /* no jogo instalado, pede ao aparelho para não apagar a carreira quando faltar espaço */
  if (app() && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
  const passos = () => { const a = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(a) || (/Macintosh/.test(a) && navigator.maxTouchPoints > 1);
    if (ios) return ['Abra o site no Safari.', 'Toque em Compartilhar, o quadrado com a seta para cima.', 'Escolha "Adicionar à Tela de Início" e confirme.'];
    if (/Android/.test(a)) return ['Abra o site no Chrome.', 'Toque nos três pontos, no canto de cima.', 'Escolha "Instalar app" ou "Adicionar à tela inicial".'];
    return ['Abra o site no Chrome ou no Edge.', 'Clique no ícone de instalar, no fim da barra de endereço.', 'Confirme em "Instalar". O jogo ganha ícone próprio, como um programa.']; };
  /* devolve 'sim', 'nao' ou, quando o navegador não oferece o botão, 'passos' */
  async function pede() { if (!pedido) return 'passos'; const p = pedido; pedido = null; p.prompt(); const r = await p.userChoice; return r.outcome === 'accepted' ? 'sim' : 'nao'; }
  return { SITE, app, casa, pede, passos, get feito() { return feito; } };
})();
