/* Competições fora do calendário da liga: estaduais no começo do ano, supercopas, Recopa e Mundial de Clubes.
   S.ex é a que está sendo disputada, S.exq a fila das próximas e S.exf o que já terminou nesta temporada.
   Também resolve quem ganhou Copa do Mundo, Copa América e Eurocopa quando o Brasil não leva. */
const Copas = (() => {
  const C = () => typeof Career !== 'undefined' ? Career : require('./career.js'), D = typeof DATA !== 'undefined' ? DATA : require('./data.js');
  const rnd = (a, b) => a + Math.random() * (b - a), mistura = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  /* estado de cada clube das duas divisões; o clube inventado joga o Paulista */
  const UF = { SP: 'A-PAL A-COR A-SAO A-SAN A-RBB A-MIR A-NOV B-SBE B-BSP B-AFE B-INL NOVO', RJ: 'A-FLA A-FLU A-VAS B-BOT', MG: 'A-CRU A-CAM B-ATH', RS: 'A-GRE A-JUV B-INT', PR: 'A-CAP A-CFC B-OPE B-MAR', BA: 'A-BAH A-VIT', CE: 'A-FOR B-CEA', GO: 'A-VIL B-ACG B-GOI', SC: 'B-CHA B-CRI', PA: 'B-REM', MT: 'B-CUI', AL: 'B-CRB', PE: 'B-SPT B-NAU B-STA' }, DE = {}; for (const k in UF) UF[k].split(' ').forEach(i => DE[i] = k);
  const EST = { SP: 'Campeonato Paulista', RJ: 'Campeonato Carioca', MG: 'Campeonato Mineiro', RS: 'Campeonato Gaúcho', PR: 'Campeonato Paranaense', BA: 'Campeonato Baiano', CE: 'Campeonato Cearense', GO: 'Campeonato Goiano', SC: 'Campeonato Catarinense', PA: 'Campeonato Paraense', MT: 'Campeonato Mato-Grossense', AL: 'Campeonato Alagoano', PE: 'Campeonato Pernambucano' };
  const SUPER = { A: 'Supercopa do Brasil', ENG: 'Supercopa da Inglaterra', ESP: 'Supercopa da Espanha', ITA: 'Supercopa da Itália', GER: 'Supercopa da Alemanha', FRA: 'Supercopa da França', POR: 'Supercopa de Portugal', ARG: 'Supercopa Argentina', SAU: 'Supercopa Saudita' };
  const estado = c => DE[c.id] || (c.id === 'NOVO' ? 'SP' : null);
  /* os outros clubes do estado: os das duas divisões e os que só existem no estadual */
  const vizinhos = (S, uf, eu) => S.clubs.filter(c => c.id !== eu && (DE[c.id] === uf || c.uf === uf));
  const melhor = (S, l, folga = 8) => l.map(c => [c, c.lvl + rnd(0, folga)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const nova = (nome, tipo, opp, o = {}) => ({ nome, tipo, grupo: 0, fases: ['Final'], neutro: 1, casa: [], ...o, opp: opp.map(c => c.id), i: 0, pts: 0, over: false, won: false });

  function estadual(S) {
    const me = C().club(S), uf = estado(me); if (!uf || !C().LEAGUES[me.lg] || !'AB'.includes(me.lg)) return null; const l = melhor(S, vizinhos(S, uf, me.id), 10); if (l.length < 5) return null;
    const [a, b] = l, grupo = mistura(l.slice(2)).slice(0, 3); /* os dois mais fortes esperam no mata-mata */ return nova(EST[uf], 'est', [...grupo, ...(a.lvl > b.lvl ? [b, a] : [a, b])], { grupo: 3, fases: ['Semifinal', 'Final'], neutro: 0, casa: (c => [c, 1 - c, c, 1 - c, c])(Math.random() < .5 ? 1 : 0) });
  }
  /* o que o seu clube ganhou no ano passado abre estas portas */
  function comeco(S) {
    const f = S.feitos, me = C().club(S), q = []; S.ex = null; S.exq = []; S.exf = []; if (S.season < 2) return;
    if (f && f.y === S.year - 1 && f.club === me.id) {
      if ((f.liga || f.copa) && SUPER[f.lg]) { const r = melhor(S, S.clubs.filter(c => c.lg === f.lg && c.id !== me.id), 9)[0]; if (r) q.push(nova(SUPER[f.lg], 'sup', [r])); }
      if (/Libertadores|Sul-Americana/.test(f.cont || '')) { const r = melhor(S, S.clubs.filter(c => ['A', 'ARG', 'SUL'].includes(c.lg) && c.id !== me.id), 9)[0]; q.push(nova('Recopa Sul-Americana', 'sup', [r], { inter: 1, neutro: 0, casa: [1] })); }
      if (/^(Champions League|Liga Europa)$/.test(f.cont || '')) { const r = melhor(S, S.clubs.filter(c => (C().LEAGUES[c.lg] || {}).cont === 'EU' && c.id !== me.id), 7)[0]; q.push(nova('Supercopa da Europa', 'sup', [r], { inter: 1 })); }
    }
    const e = estadual(S); if (e) q.push(e); S.exq = q; S.ex = S.exq.shift() || null;
  }
  /* campeão continental joga o Mundial no fim do ano; quem vem de fora da Europa passa pela semifinal */
  function mundial(S) {
    const c = S.cups && S.cups.I; if (S.munY === S.year || !c || !c.won || !/Libertadores|^Champions/.test(c.nome)) return false; S.munY = S.year; const me = S.clubId, topo = (l, n) => melhor(S, S.clubs.filter(x => x.id !== me && l(x)), n)[0], eu = c.nome === 'Champions League', sul = c.nome === 'Libertadores';
    const europa = () => topo(x => (C().LEAGUES[x.lg] || {}).eu, 6), am = () => topo(x => ['A', 'ARG', 'SUL'].includes(x.lg), 8), asia = () => topo(x => x.lg === 'SAU', 6); const o = eu ? [Math.random() < .75 ? am() : asia()] : [sul ? asia() : am(), europa()];
    S.ex = nova('Mundial de Clubes', 'mun', o, { inter: 1, fases: eu ? ['Final'] : ['Semifinal', 'Final'] }); return true;
  }
  const club = (S, id) => S.clubs.find(c => c.id === id);
  function jogo(S) { const x = S.ex, g = x.i < x.grupo; return { k: 'E', tipo: x.tipo, inter: x.inter, grupo: g, neutro: !!x.neutro, comp: x.nome, fase: g ? `Primeira fase, jogo ${x.i + 1} de ${x.grupo}` : x.fases[x.i - x.grupo], home: x.neutro ? true : !!x.casa[x.i], opp: club(S, x.opp[x.i]), my: club(S, S.clubId), big: !g }; }
  /* depois do jogo: devolve o aviso para a tela e se levantou a taça */
  function anda(S, m, won, lost, pass) {
    const x = S.ex, n = []; x.i++; let taca = false;
    if (m.grupo) { x.pts += won ? 3 : lost ? 0 : 1; if (x.i === x.grupo) { if (x.pts >= 4 || (x.pts === 3 && Math.random() < .6)) n.push(`Vaga na semifinal: ${x.nome}`); else { x.over = true; n.push(`Eliminação na primeira fase: ${x.nome}`); } } }
    else if (!pass) { x.over = true; n.push(m.fase === 'Final' ? `Vice: ${x.nome}` : `Eliminação: ${x.nome}`); }
    else if (m.fase === 'Final') { x.over = true; x.won = true; taca = true; n.push(`Título: ${x.nome}`); } else n.push(`Classificação para a final: ${x.nome}`);
    if (x.over) { S.exf = S.exf || []; S.exf.push({ nome: x.nome, r: x.won ? 'Título' : m.grupo ? 'Primeira fase' : m.fase === 'Final' ? 'Vice' : m.fase }); S.ex = (S.exq || []).shift() || null; } return { n, taca };
  }
  /* guarda o que o clube ganhou, para as supercopas do ano seguinte */
  const fecha = (S, champ) => { const c = C().club(S), N = S.cups.N, I = S.cups.I; S.feitos = { y: S.year, club: c.id, lg: c.lg, liga: !!champ && !!SUPER[c.lg], copa: !!(N && N.won), cont: I && I.won ? I.nome : '' }; };
  /* torneios de seleções: um campeão e um vice pela força, com a zebra possível */
  function selecoes(S) {
    const o = [], corre = (nome, l) => { const r = l.map(n => [n, n.lvl + rnd(0, 13)]).sort((a, b) => b[1] - a[1]).map(x => x[0].nome); o.push({ nome, camp: r[0], vice: r[1] }); }, T = C().torneio(S) || (S.year % 4 === 2 ? 'Copa do Mundo' : null), br = { nome: 'Brasil', conf: 'S', lvl: 88 }, foi = S.wc && S.wc.nome === T;
    if (T) { const l = D.NAC.filter(n => T === 'Copa do Mundo' || 'SC'.includes(n.conf)); if (foi && S.wc.won) o.push({ nome: T, camp: 'Brasil', vice: S.wc.opp.at(-1) }); else corre(T, (foi || T === 'Copa do Mundo' && !temCopa(S) ? l : [...l, br]).filter(n => T !== 'Copa do Mundo' || !foraDaCopa(S).includes(n.nome))); if (foi && !S.wc.won && S.wc.i === 3 + S.wc.fases.length) { o.at(-1).camp = S.wc.opp.at(-1); o.at(-1).vice = 'Brasil'; } }
    if (S.year % 4 === 0) corre('Eurocopa', D.NAC.filter(n => n.conf === 'E')); S.selec = { y: S.year, l: o }; return o;
  }
  /* Eliminatórias da Copa: dez seleções, turno e returno, 18 rodadas em três anos. Seis vagas diretas e o sétimo vai à repescagem.
     S.eli guarda a tabela até a Copa; S.dt é a data FIFA aberta quando você foi convocado */
  const ELI = 'Eliminatórias da Copa', DATAS = [6, 13, 20], poi = l => { let k = 0, p = Math.exp(-l), s = p; const u = Math.random(); while (u > s && k < 8) { k++; p *= l / k; s += p; } return k; };
  const forca = n => n === 'Brasil' ? 84 : D.NAC.find(x => x.nome === n).lvl, golsN = (a, b, casa) => poi(Math.max(.25, Math.min(3.4, 1.2 + (a - b) * .055 + (casa ? .3 : 0))));
  function rodada(e, r) { const o = e.ord, n = o.length, v = r % (n - 1), rot = o.slice(1); for (let i = 0; i < v; i++) rot.unshift(rot.pop()); const l = [o[0], ...rot], g = []; for (let i = 0; i < n / 2; i++) { const p = (i || v) % 2 ? [l[i], l[n - 1 - i]] : [l[n - 1 - i], l[i]]; g.push(r >= n - 1 ? [p[1], p[0]] : p); } return g; }
  const MK = () => typeof Mercado !== 'undefined' ? Mercado : require('./mercado.js');
  const soma = (e, a, b, x, y) => { for (const [n, p, c] of [[a, x, y], [b, y, x]]) { const t = e.tb[n]; t.j++; t.gp += p; t.gc += c; t.v += p > c; t.p += p > c ? 3 : p === c ? 1 : 0; } };
  const tabela = e => Object.entries(e.tb).map(([nome, t]) => ({ nome, ...t, sg: t.gp - t.gc })).sort((a, b) => b.p - a.p || b.v - a.v || b.sg - a.sg || b.gp - a.gp);
  const lugar = S => tabela(S.eli).findIndex(t => t.nome === 'Brasil') + 1;
  function joga(S, meu) { const e = S.eli; for (const [a, b] of rodada(e, e.r)) { const eu = a === 'Brasil' || b === 'Brasil'; if (eu && meu) { const [x, y] = a === 'Brasil' ? meu : [meu[1], meu[0]]; soma(e, a, b, x, y); } else soma(e, a, b, golsN(forca(a), forca(b), 1), golsN(forca(b), forca(a), 0)); } e.r++; }
  /* o sorteio de um novo ciclo; carreira que chega no meio dele encontra as rodadas anteriores já disputadas */
  function ciclo(S) { const y = S.year + ((2 - S.year % 4) + 4) % 4; if (y === S.year) return; if (!S.eli || S.eli.copa !== y) { S.eli = { copa: y, r: 0, ord: mistura(['Brasil', ...D.NAC.filter(n => n.conf === 'S').map(n => n.nome)]), tb: {} }; for (const n of S.eli.ord) S.eli.tb[n] = { p: 0, j: 0, v: 0, gp: 0, gc: 0 }; } const c = S.year - (y - 3), ja = c * 6 + 2 * DATAS.filter(w => w < S.week).length; while (S.eli.r < ja) joga(S); }
  /* a lista olha geral e momento juntos: quem está voando entra com até 2 pontos a menos, quem está mal precisa de até 5 a mais.
     Atacante em jejum longo, defensor vazado e quem não joga no clube ficam fora, a não ser que sejam fora de série */
  const falta = (S, g = 71, fm = 22, dm = 0) => {
    const l = [], K = MK(), f = K.fase(S), o = C().ovr(S), M = K.momento(S), pede = Math.round(g - (f > 0 ? Math.min(2, f * .7) : Math.max(-5, f * 1.4))), craque = o >= 88;
    if (o < pede) l.push(`geral ${pede} no seu momento atual (você tem ${o})`); if (S.r.fama < fm) l.push(`fama ${fm} (você tem ${Math.floor(S.r.fama)})`);
    if (M.n >= 5 && !craque) { if (M.atk && M.jejum >= 6) l.push(`voltar a marcar (${M.jejum} jogos sem gol)`); else if (M.def && M.gc >= 2.2) l.push(`uma defesa mais firme (${M.gc.toFixed(1).replace('.', ',')} gols sofridos por jogo)`); else if (M.nota < 6.2) l.push(`notas melhores (média ${M.nota.toFixed(1).replace('.', ',')} nos últimos jogos)`); }
    if (S.results.length >= 6 && S.results.slice(-6).filter(x => x.n !== null).length < 3) l.push('jogar mais no seu clube'); if (S.out > dm) l.push('estar em condições de jogo'); return l;
  };
  /* chamada a cada semana: abre a data FIFA ou resolve sem você. Devolve os avisos */
  function dataFifa(S) {
    const n = []; if (S.dt || S.year % 4 === 2) return n; if (!S.eli || S.eli.copa <= S.year) ciclo(S); const e = S.eli, c = S.year - (e.copa - 3), ate = c * 6 + 2 * DATAS.filter(w => w <= S.week).length; if (e.r >= ate) return n;
    const falta0 = falta(S); if (!falta0.length) { S.dt = { ate }; S.mem.selJogos = S.mem.selJogos || 0; if (!S.done.primeiraSel) { S.fila = S.fila || []; if (!S.fila.includes('primeiraSel')) S.fila.push('primeiraSel'); } n.push('Data FIFA: você está na lista do Brasil para as Eliminatórias'); }
    else { while (e.r < ate) joga(S); if (S.r.fama >= 15) n.push(`Data FIFA sem você. Faltou ${falta0[0] || 'convencer a comissão'}. O Brasil está em ${lugar(S)}º nas Eliminatórias`); fechaEli(S, n); } return n;
  }
  function fechaEli(S, n) { const e = S.eli; if (e.r < 18 || e.vaga !== undefined) return; const p = lugar(S); e.vaga = p <= 6 || (p === 7 && Math.random() < .65); n.push(p <= 6 ? `Brasil classificado para a Copa de ${e.copa} em ${p}º lugar` : p === 7 ? `Brasil em 7º: ${e.vaga ? 'a vaga na Copa veio na repescagem' : 'derrota na repescagem, e o Brasil está fora da Copa'}` : `Brasil em ${p}º: fora da Copa de ${e.copa}`); }
  function jogoEli(S, BR) { const e = S.eli, [a, b] = rodada(e, e.r).find(g => g.includes('Brasil')), casa = a === 'Brasil', o = D.NAC.find(n => n.nome === (casa ? b : a)); return { k: 'W', elim: 1, grupo: true, comp: ELI, fase: `${e.r + 1}ª rodada de 18`, home: casa, opp: { id: 'N', ...o }, my: BR, big: true }; }
  function andaEli(S, score) { const n = []; joga(S, score); S.mem.selJogos = (S.mem.selJogos || 0) + 1; const p = lugar(S), t = S.eli.tb.Brasil; n.push(`Brasil em ${p}º nas Eliminatórias, com ${t.p} pontos`); if (S.eli.r >= S.dt.ate) S.dt = null; fechaEli(S, n); return n; }
  const temCopa = S => !(S.eli && S.eli.copa === S.year && S.eli.vaga === false);
  /* os sul-americanos que se classificaram; sem eliminatória disputada, todos podem ir */
  const foraDaCopa = S => S.eli && S.eli.copa === S.year && S.eli.r >= 18 ? tabela(S.eli).slice(7).map(t => t.nome) : [];
  return { ELI, DATAS, ciclo, dataFifa, jogoEli, andaEli, tabela, lugar, falta, temCopa, foraDaCopa, UF, DE, EST, SUPER, comeco, mundial, jogo, anda, fecha, selecoes, estado };
})();
if (typeof module !== 'undefined') module.exports = Copas;
