/* Prêmios individuais da temporada: a seleção do campeonato, a Bola de Prata (melhor do Brasileirão) e o Rei da América (melhor da Libertadores).
   Tudo sai do que aconteceu na carreira: gols da artilharia, tabela, defesa menos vazada e as suas notas. */
const Premios = (() => {
  const G = (n, f) => () => n() || require(f), C = G(() => typeof Career !== 'undefined' && Career, './career.js'), EL = G(() => typeof Elenco !== 'undefined' && Elenco, './elenco.js'), EG = G(() => typeof Engine !== 'undefined' && Engine, './engine.js'), D = G(() => typeof DATA !== 'undefined' && DATA, './data.js');
  const rnd = (a, b) => a + Math.random() * (b - a), pois = l => { let k = 0, p = Math.exp(-l), s = p; const u = Math.random(); while (u > s && k < 12) { k++; p *= l / k; s += p; } return k; };
  const vaga = s => s.r === 'LAT' ? (s.y < .5 ? 'LE' : 'LD') : s.r === 'PON' ? (s.y < .5 ? 'PE' : 'PD') : s.r;
  /* onde cada posição do jogador concorre na seleção, que entra em campo no 4-3-3 */
  const GRUPO = { MC: 'MEI', MD: 'MEI', ME: 'MEI', SA: 'ATA' }, grupo = p => GRUPO[p] || p, DEFESA = { GOL: 1, ZAG: 1, LD: .8, LE: .8, VOL: .5 }, PASSE = { GOL: 0, ZAG: .02, LD: .08, LE: .08, VOL: .06, MEI: .13, PD: .12, PE: .12, ATA: .07 };
  const XI = ['GOL', 'LE', 'ZAG', 'ZAG', 'LD', 'VOL', 'MEI', 'MEI', 'PE', 'ATA', 'PD'];
  /* os titulares de um clube, já com você, o amigo e o rival nos lugares que ocupam de verdade */
  function onze(S, c, eu) {
    const l = EL().de(c); if (l.length < 11) return []; const F = EG().FORMAS[D().forma(c)], meu = eu && c.id === S.clubId ? EG().vagaDe(S.pos, F).k : -1, o = F.map((s, i) => ({ n: l[i].nome, id: c.id, pos: vaga(s) })).filter((x, i) => i !== meu), nove = q => { const i = o.findIndex(x => x.pos === 'ATA' && !x.am && !x.rv); if (i >= 0) o[i] = { ...o[i], ...q }; };
    if (c.id === S.rafa.club) nove({ n: S.amigo, am: 1 }); if (S.rival && !S.rival.time && !S.rival.fim && !(S.rival.q && !S.rival.visto) && S.rival.club === c.id) nove({ n: (typeof Rivais !== 'undefined' ? Rivais : require('./rivais.js')).de(S).n, rv: 1 }); return o;
  }
  const media = l => l.reduce((a, x) => a + x, 0) / (l.length || 1), meus = (S, comp) => { const l = S.results.filter(r => r.c === comp && r.n != null); return { j: l.length, g: l.reduce((a, r) => a + r.g, 0), a: l.reduce((a, r) => a + r.a, 0), nota: media(l.map(r => r.n)) }; };
  const eu = (S, m, v) => ({ n: S.nome, me: 1, id: S.clubId, pos: grupo(S.pos), p: S.pos, j: m.j, g: m.g, a: m.a, nota: +m.nota.toFixed(2), v });
  /* todos os candidatos do campeonato que você disputou */
  function liga(S) {
    const tb = C().standings(S), nome = C().league(S).nome, m = meus(S, nome), joga = m.j >= Math.ceil(C().rounds(S) / 2), l = [];
    for (const t of tb) { const c = C().club(S, t.id); if (!t.j) continue;
      for (const x of onze(S, c, joga)) { const g = (S.art || {})[c.id + '|' + (x.am ? '#' : x.rv ? '!' : x.n)] || 0, a = pois(t.gp * PASSE[x.pos]), nota = 6.1 + (t.p / t.j - 1.35) * .42 + g / t.j * 1.25 + a / t.j * .85 + (DEFESA[x.pos] || 0) * (1.35 - t.gc / t.j) * .6 + rnd(0, .42); l.push({ ...x, j: t.j, g, a, nota: +Math.min(9.4, Math.max(5.2, nota)).toFixed(2) }); } }
    l.forEach(x => x.v = x.nota); if (joga) l.push(eu(S, m, m.nota)); l.sort((a, b) => b.v - a.v);
    const livre = l.slice(), xi = XI.map(p => { const i = livre.findIndex(x => x.pos === p); return i < 0 ? null : livre.splice(i, 1)[0]; }); if (xi.includes(null)) return null; return { nome, top: l.slice(0, 5), xi, meu: xi.findIndex(x => x.me) };
  }
  /* Libertadores: se você caiu antes, o resto da chave é jogado agora; concorre quem chegou à semifinal */
  function america(S) {
    const c = S.cups && S.cups.I; if (!c || c.nome !== 'Libertadores') return null; const F = c.left.map(l => l.slice()); let u = F.at(-1), z = 0;
    while (u.length > 1 && z++ < 6) { const n = []; for (let i = 0; i < u.length; i += 2) { const a = C().club(S, u[i]), b = C().club(S, u[i + 1]); n.push(Math.random() < 1 / (1 + Math.exp((b.lvl - a.lvl) * .12)) ? a.id : b.id); } F.push(u = n); }
    const semi = F.find(l => l.length === 4), fim = F.find(l => l.length === 2); if (!semi || !fim) return null; const camp = u[0], m = meus(S, c.nome), l = [];
    for (const id of semi) { const k = C().club(S, id), fase = id === camp ? .55 : fim.includes(id) ? .3 : .02, j = fim.includes(id) ? 4 : 3, joga = id === S.clubId && m.j >= 3, o = onze(S, k, joga), r = S.results.filter(x => x.c === c.nome), n = id === S.clubId ? Math.max(0, r.reduce((a, x) => a + x.s[0], 0) - m.g) : pois(j * (id === camp ? 1.9 : 1.4)), g = {};
      for (let i = 0; i < n; i++) { const q = EL().goleador(k); if (q) g[q.nome] = (g[q.nome] || 0) + 1; }
      for (const x of o) { const f = x.am || x.rv ? pois(j * .5) : g[x.n] || 0, a = pois(j * 1.6 * PASSE[x.pos]); l.push({ ...x, j, g: f, a, nota: +Math.min(9.4, 6.35 + fase + f * .3 + a * .2 + (DEFESA[x.pos] || 0) * rnd(0, .3) + rnd(0, .4)).toFixed(2) }); }
      l.forEach(x => x.v = x.nota); if (joga) l.push(eu(S, m, m.nota + (id === camp ? .4 : fase ? fase * .5 : 0))); }
    l.forEach(x => x.nota = +Math.min(10, x.v).toFixed(2)); /* aqui a campanha entra na nota */ l.sort((a, b) => b.v - a.v); return { nome: c.nome, camp, vice: fim.find(x => x !== camp), top: l.slice(0, 5) };
  }
  const NOME = { prata: () => 'Bola de Prata', xi: () => 'Seleção do campeonato', rei: S => S.gen === 'f' ? 'Rainha da América' : 'Rei da América' };
  /* fecha o ano: guarda os resultados e entrega o que for seu */
  function fecha(S) {
    const lg = C().club(S).lg, A = liga(S), R = america(S), P = S.premios = { y: S.year, lg, xi: A && { nome: A.nome, l: A.xi }, prata: A && lg === 'A' ? A.top : null, rei: R }, ganha = (k, f) => { S.titles.push({ nome: NOME[k](S), k, year: S.year, club: S.clubId, solo: true }); C().fx(S, f); };
    if (A && A.meu >= 0) ganha('xi', { fama: 3, moral: 5, torcida: 3 }); if (P.prata && P.prata[0].me) ganha('prata', { fama: 8, moral: 10, torcida: 6 }); if (R && R.top[0].me) ganha('rei', { fama: 11, moral: 12, torcida: 8 }); return P;
  }
  /* Troféu Astro: o ano é medido pela bola jogada e por feitos com peso. Sem um feito dos grandes (g), dá para ser finalista, mas não para ganhar */
  const FEITOS = [
    { k: 'copa', n: 'Ganhar a Copa do Mundo', p: 30, g: 1 }, { k: 'ucl', n: 'Ganhar a Champions League', p: 28, g: 1 }, { k: 'art', n: 'Ser artilheiro de uma das cinco grandes ligas', p: 20, g: 1 }, { k: 'def', n: 'Ter a defesa menos vazada de uma grande liga', p: 20, g: 1, tras: 1 },
    { k: 'liga', n: 'Ser campeão de uma grande liga', p: 14 }, { k: 'dupla', n: 'Ganhar a liga e a copa do país no mesmo ano', p: 6, g: 1 }, { k: 'uel', n: 'Ganhar a Liga Europa', p: 8 }, { k: 'ca', n: 'Ganhar a Copa América', p: 8 }, { k: 'mun', n: 'Ganhar o Mundial de Clubes', p: 6 }, { k: 'xi', n: 'Entrar na seleção do campeonato', p: 6 }, { k: 'cn', n: 'Ganhar a copa do país', p: 5 }];
  function feitos(S, tb = C().standings(S)) {
    const L = C().league(S), t = new Set(S.titles.filter(x => x.year === S.year).map(x => x.nome)), xi = S.titles.some(x => x.year === S.year && x.k === 'xi'), eu = tb.find(x => x.id === S.clubId), a = C().artilheiros(S)[0], tras = (DEFESA[grupo(S.pos)] || 0) >= .8, joga = S.stats.j >= 8, liga = !!L.eu && t.has(L.nome), cn = !!L.copa && t.has(L.copa);
    const ok = { copa: t.has('Copa do Mundo'), ucl: t.has('Champions League'), art: !!L.eu && joga && !!a && a.n === '@' && a.g > 0, def: !!L.eu && joga && !!eu && eu.j > 0 && tb.every(x => x.id === eu.id || x.gc > eu.gc), liga, dupla: liga && cn, uel: t.has('Liga Europa'), ca: t.has('Copa América'), mun: t.has('Mundial de Clubes'), xi, cn };
    return FEITOS.filter(f => !f.tras || tras).map(f => ({ ...f, ok: !!ok[f.k] }));
  }
  function astro(S, media, ovr, tb) { const f = feitos(S, tb), g = S.stats.g + S.stats.a, v = Math.max(0, (media - 6) * 16 + g * .7 + (ovr - 80) * .8) + f.reduce((s, x) => s + (x.ok ? x.p : 0), 0); return { v: Math.min(130, v), abre: f.some(x => x.ok && x.g), f }; }
  const lugar = l => l ? l.findIndex(x => x.me) : -1;
  /* cerimônias a que você é convidado, na ordem em que acontecem */
  function convites(S) { const P = S.premios, o = []; if (!P || P.y !== S.year) return o; const p = lugar(P.prata), r = P.rei ? lugar(P.rei.top) : -1; if (P.prata) o.push(p === 0 ? 'prataVence' : p > 0 && p < 3 ? 'prataPerde' : lugar(P.xi.l) >= 0 ? 'onzeIdeal' : ''); o.push(r === 0 ? 'reiVence' : r > 0 && r < 3 ? 'reiPerde' : ''); return o.filter(Boolean); }
  const look = (S, x) => { const c = C().club(S, x.id), j = c && EL().de(c).find(q => q.nome === x.n); return j && j.look ? { ...j.look, num: j.num } : null; };
  const curto = n => { const l = n.split(' '); return l.length < 2 || n.length < 12 ? n : /^(Júnior|Jr\.?|Neto|Filho|Silva|Santos)$/.test(l.at(-1)) ? l.slice(-2).join(' ') : l.at(-1); };
  return { fecha, astro, feitos, FEITOS, convites, liga, america, XI, NOME, look, curto, lugar, grupo };
})();
if (typeof module !== 'undefined') module.exports = Premios;
