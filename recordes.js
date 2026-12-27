/* Recordes: suas marcas por clube, por campeonato e pela Seleção, com aviso quando falta pouco.
   As marcas a bater dos clubes e das ligas são do jogo, na escala desta temporada curta. A da Copa do Mundo é a real: 15 gols pelo Brasil. */
const Recordes = (() => {
  const C = () => typeof Career !== 'undefined' ? Career : require('./career.js'), D = typeof DATA !== 'undefined' ? DATA : require('./data.js');
  const hash = t => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h >>> 4; }, ATRAS = ['GOL', 'ZAG', 'LD', 'LE', 'VOL'], defende = S => ATRAS.includes(S.pos), base = new Map(D.CLUBS.map(c => [c.nome, c.lvl]));
  const som = (o, k, x) => { const q = o[k] = o[k] || { j: 0, g: 0, a: 0, z: 0 }; for (const i in x) q[i] = (q[i] || 0) + x[i]; };
  /* primeira vez: soma o que já está no histórico da carreira */
  function de(S) {
    if (S.rc) return S.rc; const r = S.rc = { c: {}, l: {}, s: { j: 0, g: 0, copa: 0 }, seq: 0, mseq: 0, hat: 0, bat: {} }; const ids = new Map(S.clubs.map(c => [c.nome, c.id]));
    for (const h of S.hist || []) { const id = ids.get(h.club); if (id) som(r.c, id, { j: h.j, g: h.g, a: h.a }); som(r.l, h.lg, { j: h.j, g: h.g }); }
    const l = (S.results || []).filter(x => x.n != null), L = C().league(S).nome; if (l.length) som(r.c, S.clubId, { j: S.stats.j, g: S.stats.g, a: S.stats.a }); for (const x of l) if (x.c === L) som(r.l, L, { j: 1, g: x.g }); return r;
  }
  const naLiga = S => (S.art || {})[S.clubId + '|@'] || 0;
  function lista(S) {
    const r = de(S), c = S.clubs.find(x => x.id === S.clubId), h = hash(c.nome), L = C().league(S), hl = hash(L.nome), q = r.c[c.id] || {}, z = r.l[L.nome] || {}, d = defende(S), nv = base.get(c.nome) || c.lvl, o = [];
    if (d) o.push({ k: 'cz' + c.id, n: `Jogos sem sofrer gol pelo ${c.nome}`, u: ['jogo', 'jogos'], v: q.z || 0, a: 28 + h % 16 }); else o.push({ k: 'cg' + c.id, n: `Maior artilheiro do ${c.nome}`, u: ['gol', 'gols'], v: q.g || 0, a: Math.round(24 + (nv - 50) * 1.2 + h % 22) });
    o.push({ k: 'cj' + c.id, n: `Quem mais jogou pelo ${c.nome}`, u: ['jogo', 'jogos'], v: q.j || 0, a: 110 + h % 50 });
    if (!d) { o.push({ k: 'le' + L.nome + S.year, x: 'le' + L.nome, n: `Mais gols numa edição: ${L.nome}`, u: ['gol', 'gols'], v: naLiga(S), a: Math.max(16 + hl % 5, r.ed && r.ed[L.nome] || 0) }); o.push({ k: 'lt' + L.nome, n: `Maior artilheiro da história: ${L.nome}`, u: ['gol', 'gols'], v: z.g || 0, a: 58 + hl % 24 }); }
    o.push({ k: 'copa', n: 'Mais gols pelo Brasil em Copas do Mundo', u: ['gol', 'gols'], v: r.s.copa, a: 15 }); return o.map(x => ({ ...x, falta: x.a + 1 - x.v, bat: x.v > x.a }));
  }
  /* depois de cada jogo: atualiza e devolve os avisos */
  function passo(S, m, res) {
    const r = de(S), antes = new Map(lista(S).map(x => [x.k, x.v])); if (!(res.min > 0)) return []; const g = res.st.goals, x = { j: 1, g, a: res.st.assists, z: res.score[1] === 0 && res.min >= 45 ? 1 : 0 }, o = [];
    if (m.k === 'W') { r.s.j++; r.s.g += g; if (m.comp === 'Copa do Mundo') r.s.copa += g; } else som(r.c, S.clubId, x); if (m.k === 'L') som(r.l, m.comp, { j: 1, g });
    if (g) { r.seq++; if (r.seq > r.mseq) r.mseq = r.seq; } else r.seq = 0; if (g > 2) { r.hat++; o.push(r.hat === 1 ? 'Seu primeiro jogo com três gols' : `${r.hat} jogos com três gols na carreira`); }
    return o;
  }
  /* chamado depois que a tabela e a artilharia já contaram o jogo */
  function avisa(S, m, antes) {
    const r = de(S), o = []; for (const x of lista(S)) { const v0 = antes[x.k] || 0; if (x.v === v0 || r.bat[x.k]) continue; const f = x.falta;
      if (f <= 0) { r.bat[x.k] = S.year; o.push(`Recorde quebrado! ${x.n}: ${x.v} ${x.u[1]}`); S.recNovo = { n: x.n, v: x.v, u: x.u[1], q: S.results.length, y: S.year }; S.log.push({ y: S.year, t: `Recorde: ${x.n.replace(/^./, l => l.toLowerCase())}, com ${x.v} ${x.u[1]}.` }); C().fx(S, { fama: 4, torcida: 7, moral: 7 }); }
      else if (f === 1) o.push(`Recorde igualado: ${x.n}`); else if (f <= 4) o.push(`Falta${f > 2 ? 'm' : ''} ${f - 1} ${x.u[f > 2 ? 1 : 0]} para igualar o recorde: ${x.n}`); }
    return o;
  }
  const foto = S => Object.fromEntries(lista(S).map(x => [x.k, x.v]));
  /* no fim do ano, a sua melhor edição vira a marca a bater */
  function fecha(S) { const r = de(S); if (defende(S)) return; const L = C().league(S).nome, v = naLiga(S); r.ed = r.ed || {}; const a = lista(S).find(x => x.x); if (a && v > a.a) r.ed[L] = v; }
  return { de, lista, passo, avisa, foto, fecha };
})();
if (typeof module !== 'undefined') module.exports = Recordes;
