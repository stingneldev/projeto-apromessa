/* As abas Notícias e Social: desenho de cada veículo e da rede. O texto vem de midia.js. */
const Jornal = (() => {
  const M = Midia, C = Career, A = Art, esc = A.esc; let lendo = -1, visto = '';
  const marca = v => `<span class="lg lg-${M.VEI[v].cls}">${esc(M.VEI[v].n)}</span>`;
  /* campinho com a formação */
  function campo(form, c) { const F = Engine.FORMAS[form], claro = h => { const n = parseInt(String(h).slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 150; }; return `<svg class="mc" viewBox="0 0 150 100" role="img" aria-label="Formação ${form}"><path d="M1 1H149V99H1ZM75 1V99M1 26H20V74H1M149 26H130V74H149" fill="none" stroke="currentColor" stroke-opacity=".35"/>${F.map(s => `<rect x="${Math.round(6 + s.x * 165) - 5}" y="${Math.round(s.y * 100) - 5}" width="10" height="10" fill="${esc(c.c1)}" stroke="${claro(c.c1) ? '#222' : '#fff'}" stroke-width="1.5"/>`).join('')}</svg>`; }
  const foto = (S, x) => x.eu ? `<div class="ft">${A.who('eu', S, x.eu)}</div>` : x.cena ? `<div class="ft lar">${A.cena(x.cena)}</div>` : x.campo ? campo(x.campo, x.cor) : '';
  const tab = x => x.tab ? `<table class="jt nums"><tbody>${x.tab.map(l => `<tr><td>${esc(l[0])}</td><td>${l[1]}</td><td>${esc(l[2])}</td></tr>`).join('')}</tbody></table>` : '';
  const rank = x => x.rank ? `<ol class="rk nums">${x.rank.map(l => `<li><b>${esc(l[0])}</b><span>${esc(l[1])}</span><i>${l[2]}</i></li>`).join('')}</ol>` : '';
  function noticias(S) {
    const k = M.chave(S); if (visto !== k) { visto = k; lendo = -1; } const N = M.noticias(S);
    if (lendo >= 0 && N[lendo]) { const x = N[lendo], v = M.VEI[x.v]; return `<div class="wrap jornal"><p class="jv"><button id="jvolta" data-volta>Voltar às notícias</button></p><article class="mat ve-${v.cls}"><header>${marca(x.v)}<small>${esc(v.s)}</small></header><h1>${esc(x.h)}</h1>${foto(S, x)}${x.t.map(p => `<p>${esc(p)}</p>`).join('')}${tab(x)}${rank(x)}</article></div>`; }
    return `<div class="wrap jornal">${S.wc ? '' : Rumor.central(S, esc)}<div class="banca">${N.map((x, i) => `<article class="nt ve-${M.VEI[x.v].cls} ${i === 0 ? 'capa1' : ''} ${x.tab || x.rank ? 'alta' : ''}"><header>${marca(x.v)}</header>${i === 0 || x.v === 'placa' || x.campo ? foto(S, x) : ''}<h2><button data-n="${i}">${esc(x.h)}</button></h2>${x.t.slice(0, x.rank || x.campo ? 1 : x.prox ? 3 : i ? 2 : 3).map(p => `<p>${esc(p)}</p>`).join('')}${x.tab ? tab({ tab: x.tab.slice(0, x.t.length ? 3 : 9) }) : ''}${x.rank ? rank({ rank: x.rank.slice(0, 4) }) : ''}</article>`).join('')}</div></div>`;
  }
  const mil = n => n >= 1e6 ? `${(n / 1e6).toFixed(1).replace('.', ',')} mi` : n >= 1e4 ? `${Math.round(n / 1e3)} mil` : M.num(n);
  const selo = '<svg class="verif" viewBox="0 0 14 14" role="img" aria-label="verificado"><path d="M2 2h10v10H2z" fill="#6fb7e8"/><path d="M4 7l2 2 4-4" fill="none" stroke="#0c1013" stroke-width="1.800"/></svg>';
  const cora = '<svg viewBox="0 0 14 12" aria-hidden="true"><path d="M2 1h3v1h1v1h2V2h1V1h3v1h1v4h-1v1h-1v1h-1v1H9v1H8v1H6v-1H5V9H4V8H3V7H2V6H1V2h1z" fill="currentColor"/></svg>', bal = '<svg viewBox="0 0 14 12" aria-hidden="true"><path d="M1 1h12v8H6v2H4V9H1z" fill="currentColor"/></svg>';
  const liked = S => S.rede2 && S.rede2.k === M.chave(S) ? S.rede2.l : [];
  function post(S, p, l) { const on = l.includes(p.i); return `<article class="po"><div class="av">${p.q.who ? A.who(p.q.who, S, 'serio', 'casual') : A.retrato(p.q.o)}</div><div><p class="pq"><b>${esc(p.q.n)}</b>${p.q.ok ? selo : ''} <span>@${esc(p.q.u)} · ${p.h}</span></p>${p.q.t ? `<p class="pt">${esc(p.q.t)}</p>` : ''}<p class="px">${esc(p.t)}</p><p class="pa"><button class="ga ${on ? 'on' : ''}" data-c="${p.i}" aria-pressed="${on}" aria-label="Curtir a publicação de ${esc(p.q.n)}">${cora}<span class="nums">${mil(p.li + (on ? 1 : 0))}</span></button><span class="nums">${bal}${mil(p.rp)}</span></p></div></article>`; }
  function social(S) {
    const P = M.posts(S), l = liked(S), pb = M.publicou(S), c = C.club(S), tag = '#' + S.apelido.replace(/\s/g, ''), alta = [[tag, P.filter(p => p.t.includes(S.apelido)).length], [`#${c.nome.replace(/[^A-Za-zÀ-ÿ]/g, '')}`, P.filter(p => p.t.includes(c.nome)).length + 2], ['#Rodada' + (S.rod ? S.rod.n : 1), 6], ['#EuJáSabia', 3]].sort((a, b) => b[1] - a[1]);
    const eu = pb ? `<article class="po meu"><div class="av">${A.who('eu', S, 'feliz', 'casual')}</div><div><p class="pq"><b>${esc(S.apelido)}</b>${selo} <span>agora</span></p><p class="px">${esc(pb.t)}</p><p class="pa"><span class="nums">${cora}${mil(pb.li)}</span></p>${M.reacoes(S, pb.o).map(x => `<p class="re"><b>${esc(x.n)}</b> ${esc(x.t)}</p>`).join('')}</div></article>` : `<section class="pub"><h3>Publicar uma vez até o próximo jogo</h3><div class="pubs">${M.opcoes(S).map(o => `<button data-p="${o.k}"><b>${o.b}</b><span>${esc(o.t)}</span><small>${o.d}</small></button>`).join('')}</div></section>`;
    return `<div class="wrap rede"><section class="feed"><h2 class="lgr">Arquiba</h2>${eu}${P.map(p => post(S, p, l)).join('')}</section><aside><div class="perf"><div class="av">${A.who('eu', S)}</div><div><b>${esc(S.apelido)}</b><p class="mut nums">${mil(M.seguidores(S))} seguidores</p></div></div><section class="sec"><h3>Assuntos do momento</h3><ul class="lista">${alta.map(([t, n]) => `<li><b>${esc(t)}</b><span class="mut nums">${mil(n * 1400 + S.r.fama * 220 | 0)} posts</span></li>`).join('')}</ul></section></aside></div>`;
  }
  /* liga os botões; refaz(foco) redesenha a aba e devolve o foco */
  function liga(app, S, aba, refaz, salva, avisa = () => {}) {
    const on = (q, f) => app.querySelectorAll(q).forEach(b => b.onclick = () => f(b));
    if (aba === 'noticias') { on('[data-n]', b => { lendo = +b.dataset.n; refaz('#jvolta'); scrollTo(0, 0); }); on('#jvolta', () => { const i = lendo; lendo = -1; refaz(`[data-n="${i}"]`); }); }
    if (aba === 'noticias') on('[data-rr]', b => { const [i, k] = b.dataset.rr.split(':'), q = Rumor.responde(S, +i, k); if (!q) return; Som.toca('msg'); salva(); visto = null; refaz('.rmr h2'); avisa(q); });
    if (aba === 'social') { on('[data-c]', b => { const k = M.chave(S), i = +b.dataset.c; if (!S.rede2 || S.rede2.k !== k) S.rede2 = { k, l: [] }; const l = S.rede2.l, j = l.indexOf(i); j < 0 ? l.push(i) : l.splice(j, 1); if (j < 0) Som.toca('passo'); salva(); refaz(`[data-c="${i}"]`); }); on('[data-p]', b => { M.publica(S, b.dataset.p); Som.toca('msg'); salva(); refaz('.abas [aria-selected=true]'); }); }
  }
  return { noticias, social, liga, volta: () => lendo >= 0 };
})();
