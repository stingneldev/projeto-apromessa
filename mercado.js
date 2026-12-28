/* Mercado da bola: o porte de cada clube, a fase do jogador, os olheiros na arquibancada e quem faz proposta.
   A carreira sobe um degrau por vez (pequeno, médio, grande, gigante). Pular um degrau só com futebol acima do clube e fase muito boa. */
const Mercado = (() => {
  const G = (n, f) => () => n() || require(f), C = G(() => typeof Career !== 'undefined' && Career, './career.js'), CP = G(() => typeof Copas !== 'undefined' && Copas, './copas.js'), D = G(() => typeof DATA !== 'undefined' && DATA, './data.js');
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, DEF = ['GOL', 'ZAG', 'LD', 'LE', 'VOL'];
  const PORTE = ['Pequeno', 'Médio', 'Grande', 'Gigante'], CORTE = [66, 72, 82], porteDe = l => CORTE.filter(x => l >= x).length, porte = c => porteDe(c.lvl);
  const TOPO = /^(Libertadores|Champions League)$/, cont = (S, c) => (S.intl || {})[c.id] || '';
  /* 2 = Libertadores ou Champions, 1 = segunda copa do continente, 0 = nenhuma */
  const vitrine = (S, c) => { const q = cont(S, c); return !q ? 0 : TOPO.test(q) ? 2 : 1; };
  /* as copas que o clube joga no ano seguinte, da maior para a menor */
  function copas(S, c) {
    const L = C().LEAGUES[c.lg], l = []; if (!L) return l; const q = cont(S, c), f = S.feitos; if (q) l.push(q); l.push(L.copa);
    if (f && f.club === c.id && f.lg === c.lg && (f.liga || f.copa) && CP().SUPER[c.lg]) l.push(CP().SUPER[c.lg]); const uf = 'AB'.includes(c.lg) && CP().estado(c); if (uf) l.push(CP().EST[uf]); return l;
  }
  /* ---------- a fase ---------- */
  /* de -4 a 4: notas do ano, últimos jogos, gols e passes, taças e quanto jogou. Antes de cinco jogos vale o ano passado, com menos peso */
  /* o que se cobra de cada posição nos últimos 8 jogos: gol de quem ataca, defesa firme de quem defende, participação de quem arma */
  function momento(S) {
    const l = (S.results || []).filter(x => x.n !== null && x.n !== undefined), u = l.slice(-8), n = u.length, P = C().POS[S.pos], atk = ['ATA', 'SA', 'PD', 'PE'].includes(S.pos), def = ['GOL', 'ZAG', 'LD', 'LE'].includes(S.pos); let jejum = 0; for (let i = l.length - 1; i >= 0 && !l[i].g; i--) jejum++;
    const g = u.reduce((a, x) => a + (x.g || 0), 0), as = u.reduce((a, x) => a + (x.a || 0), 0), gc = n ? u.reduce((a, x) => a + x.s[1], 0) / n : 1.2, limpo = u.filter(x => !x.s[1]).length, nota = n ? u.reduce((a, x) => a + x.n, 0) / n : 0; let v = 0;
    if (n >= 3) v = atk ? clamp((g + as * .5) / (n * (P.g * 1.05 + P.a * .3)) - 1, -1, 1) - clamp((jejum - 3) * .3, 0, 1.2) : def ? clamp((1.25 - gc) * .9 + limpo / n * .7 - .2 + (g + as) * .12, -1.3, 1.3) : clamp((g + as) / (n * (P.g + P.a) * .9) - 1, -.8, 1);
    const pl = (q, a, b) => `${q} ${q === 1 ? a : b}`, txt = !n ? 'Ainda sem jogos neste ano' : atk ? jejum >= 4 ? `${jejum} jogos sem marcar` : `${pl(g, 'gol', 'gols')} nos últimos ${pl(n, 'jogo', 'jogos')}` : def ? `${pl(limpo, 'jogo', 'jogos')} sem sofrer gol nos últimos ${n}, ${gc.toFixed(1).replace('.', ',')} sofridos por jogo` : `${pl(g + as, 'participação', 'participações')} em gols nos últimos ${pl(n, 'jogo', 'jogos')}`;
    return { v, n, atk, def, jejum, g, as, gc, limpo, nota, txt };
  }
  function fase(S) {
    const l = (S.results || []).filter(x => x.n !== null && x.n !== undefined).map(x => x.n), n = l.length, med = a => a.reduce((x, y) => x + y, 0) / a.length;
    if (n < 5) { const v = S.review; return v && v.nota ? clamp((v.nota - 6.7) * 1.7 - (v.j < 8 ? 1.2 : 0), -3, 3) : 0; }
    const prod = momento(S).v, jogos = S.results.length, taca = S.titles.filter(t => t.year === S.year).length;
    return clamp((med(l) - 6.7) * 1.5 + (med(l.slice(-6)) - 6.7) * 1.3 + prod + Math.min(1, taca * .5) - (jogos > 10 && n / jogos < .4 ? 1 : 0), -4, 4);
  }
  const FASES = [[2.4, 'Voando'], [.9, 'Em alta'], [-.7, 'Regular'], [-2, 'Em baixa'], [-9, 'Fase ruim']], nomeFase = v => FASES.find(f => v >= f[0])[1];
  /* ---------- os degraus ---------- */
  /* o maior porte em que você já se firmou nos últimos três anos; passado isso, o mercado esquece */
  function degrau(S) {
    const c = C().club(S), nome = n => S.clubs.find(x => x.nome === n), h = (S.hist || []).slice(-3).filter(x => x.j >= 10).map(x => { const k = nome(x.club); return x.p ?? (k ? porte(k) : 0); }); return Math.max(porte(c), ...h, 0);
  }
  /* o que o degrau acrescenta ao pedido: até um acima é o caminho normal; dois acima exige sobrar e estar voando */
  function salto(S, c, d = degrau(S)) { const p = porte(c) - d; return p <= 1 ? 0 : p; }

  /* ---------- olheiros ---------- */
  const sorte = (...k) => { let h = 2166136261; for (const c of k.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  const perto = (S, folga) => { const me = C().club(S), d = degrau(S), o = C().ovr(S); return S.clubs.filter(c => c.id !== me.id && C().LEAGUES[c.lg] && c.lg !== 'SAU' && porte(c) - d <= 1 && c.lvl >= Math.min(me.lvl - 1, o - 5) && C().exige(S, c).geral - o <= folga); };
  /* quem está na arquibancada neste jogo: o mesmo jogo tem sempre a mesma resposta */
  function olheiro(S) {
    const m = C().match(S); if (!m || m.k === 'W' || S.season < 2 && S.results.length < 5) return null; const k = [S.season, S.week, S.results.length, S.nome], v = fase(S), ch = clamp(.2 + v * .07 + (m.big ? .15 : 0) + (m.k === 'I' ? .1 : 0), .06, .55);
    if (sorte(...k, 'vem') > ch) return null; const l = perto(S, 2).map(c => [c, sorte(...k, c.id) + vitrine(S, c) * .22 + ((S.olho || {})[c.id] ? .3 : 0)]).sort((a, b) => b[1] - a[1]); return l.length ? l[0][0] : null;
  }
  /* depois do jogo: o relatório dele. Devolve a frase para a tela */
  function relata(S, c, nota, jogou) {
    S.olho = S.olho || {}; const de = D().concorda(`O olheiro do ${c.nome}`); if (!jogou) return `${de} veio ver você e voltou sem anotar nada`;
    const p = nota >= 7.6 ? 2 : nota >= 6.8 ? 1 : nota < 6 ? -1 : 0; S.olho[c.id] = clamp((S.olho[c.id] || 0) + p, -2, 6); return p === 2 ? `${de} saiu do estádio ao telefone: gostou muito` : p === 1 ? `${de} gostou do que viu` : p < 0 ? `${de} foi embora antes do fim` : `${de} fez anotações e não disse nada`;
  }
  const viram = S => Object.entries(S.olho || {}).filter(([id, v]) => v > 0 && id !== S.clubId).sort((a, b) => b[1] - a[1]).map(([id, v]) => ({ c: C().club(S, id), v })).filter(x => x.c && C().LEAGUES[x.c.lg]);

  /* ---------- quem faz proposta ---------- */
  /* lista de clubes na ordem em que ligam. Copas continentais vêm primeiro entre clubes do mesmo tamanho */
  function interessados(S, me) {
    const o = C().ovr(S), f = fase(S), d = degrau(S), alvo = o + f * .8, olho = S.olho || {}, max = clamp(Math.round(3 + f * .55 + (S.r.fama >= 45 ? .5 : 0)), 1, 5), lg = {}, pt = {}, res = [], sau = Math.random() < (S.age >= 30 ? .5 : .12);
    const l = S.clubs.filter(c => c.id !== me.id && C().LEAGUES[c.lg] && (c.lg !== 'SAU' || sau) && C().aceita(S, c, (olho[c.id] || 0) >= 3 ? 1 : 0) && (f > -1.2 || porte(c) <= porte(me)) && (c.lg === 'SAU' || c.lvl >= Math.min(alvo - 9, S.age >= 30 ? 78 : 83)));
    const nota = c => Math.random() * .9 + vitrine(S, c) * .45 - Math.abs(c.lvl - alvo + 1) * .09 + (olho[c.id] || 0) * .3 + (C().exige(S, c).quer ? .3 : 0) + (S.vagas && S.vagas[c.id] === S.year ? .8 : 0) + (f > .9 ? (c.lvl > me.lvl ? .5 : -.4) : f < -.7 ? (c.lvl < me.lvl ? .5 : -.5) : 0) + (C().LEAGUES[c.lg].cont === 'EU' && d >= 1 ? .15 : 0) + (c.lg === 'SAU' ? .8 : 0);
    for (const [c] of l.map(c => [c, nota(c)]).sort((a, b) => b[1] - a[1])) { const p = porte(c); if (res.length >= max) break; if ((lg[c.lg] || 0) >= (c.lg === 'SAU' ? 1 : 2) || (pt[p] || 0) >= (p > 2 ? 4 : 3)) continue; lg[c.lg] = (lg[c.lg] || 0) + 1; pt[p] = (pt[p] || 0) + 1; res.push(c); }
    return res.sort((a, b) => porte(b) - porte(a) || vitrine(S, b) - vitrine(S, a) || b.lvl - a.lvl);
  }
  /* selos das copas do ano que vem, com a continental em destaque */
  const selos = (S, c) => { const q = cont(S, c); return `<span class="cpa"><b>Disputa em ${S.year + (S.phase === 'offers' || S.offers ? 1 : 0)}</b><i>${C().LEAGUES[c.lg].nome}</i>${copas(S, c).map(n => `<i class="${n === q ? vitrine(S, c) > 1 ? 'top' : 'seg' : ''}">${n}</i>`).join('')}</span>`; };
  /* a escada: onde você já se firmou e o próximo passo */
  const escada = S => { const d = degrau(S), p = porte(C().club(S)); return `<ol class="degr" aria-label="Porte dos clubes">${PORTE.map((n, i) => `<li class="${i <= d ? 'ok' : i === d + 1 ? 'prox' : ''}" ${i === p ? 'aria-current="step"' : ''}><b>${n}</b><small>${i === p ? 'onde você está' : i < d ? '' : i === d ? 'já se firmou' : i === d + 1 ? 'próximo passo' : 'depois'}</small></li>`).join('')}</ol>`; };
  return { selos, escada, PORTE, porte, porteDe, vitrine, copas, fase, momento, nomeFase, degrau, salto, olheiro, relata, viram, interessados, sorte };
})();
if (typeof module !== 'undefined') module.exports = Mercado;
