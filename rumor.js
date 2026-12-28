/* Rumores: boatos que crescem ou morrem (como no FIFA e no PES) e a dança das cadeiras (como na F1).
   Um boato pode ser verdadeiro, quando um olheiro gostou mesmo de você, ou inventado. Cada fonte tem a sua taxa de acerto.
   Na dança, a saída de um jogador abre vaga em outro clube; na virada do ano a troca acontece ou não, e os elencos mudam de verdade. */
const Rumor = (() => {
  const rq = (g, f) => () => typeof window !== 'undefined' ? g() : require(f), C = rq(() => Career, './career.js'), MK = rq(() => Mercado, './mercado.js'), EL = rq(() => Elenco, './elenco.js'), EG = rq(() => Engine, './engine.js'), D = rq(() => DATA, './data.js');
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, um = l => l[Math.floor(Math.random() * l.length)];
  const FONTE = { je: ['jê', 88], placa: ['Placá', 76], tnte: ['TNTê Sports', 64], relance: ['Relance!', 45], grupo: ['Grupo de mensagens', 20] }, NV = ['', 'Olheiro visto na arquibancada', 'Acompanha os seus jogos', 'Sondou o seu empresário', 'Prepara uma proposta', 'Proposta pronta para a janela'];
  const fonte = real => { const l = Object.entries(FONTE).map(([k, f]) => [k, real ? f[1] : 100 - f[1]]); let s = Math.random() * l.reduce((a, x) => a + x[1], 0); return (l.find(x => (s -= x[1]) <= 0) || l[0])[0]; };
  const base = S => S.rum || (S.rum = { l: [], d: null, h: [], ja: {}, y: S.year });

  /* ---------- a dança das cadeiras ---------- */
  const papel = (c, i) => EG().FORMAS[D().forma(c)][i].r, lugar = S => ({ LD: 'LAT', LE: 'LAT', SA: 'ATA', MC: 'MEI', MD: 'MEI', ME: 'MEI', PD: 'PON', PE: 'PON' })[S.pos] || S.pos, vale = c => C().LEAGUES[c.lg] && EL().de(c).length > 10;
  function roda(S, meu, usados) {
    const todos = S.clubs.filter(c => c.id !== S.clubId && !usados.has(c.id) && c.lg !== 'SAU' && vale(c)), o = C().ovr(S), r0 = meu ? lugar(S) : null, acha = (c, r) => { const l = []; for (let i = 0; i < 11; i++) if (papel(c, i) === r) l.push(i); return l.length ? um(l) : -1; };
    for (let t = 0; t < 30; t++) {
      const fim = meu ? um(todos.filter(c => Math.abs(c.lvl - o - 1) < 4)) : null, c0 = um(todos.filter(c => meu && fim ? c.lvl > fim.lvl + 4 && c.lvl < fim.lvl + 16 : c.lvl >= 78)); if (!c0 || meu && !fim) continue; const r = r0 || papel(c0, 1 + Math.floor(Math.random() * 10));
      const c2 = fim || um(todos.filter(c => c.lvl < c0.lvl - 5 && c.lvl > c0.lvl - 14)); if (!c2) continue; const c1 = um(todos.filter(c => c !== c0 && c !== c2 && c.lvl <= c0.lvl && c.lvl >= c2.lvl)); if (!c1) continue;
      const p = [c0, c1, c2].map(c => { const i = acha(c, r); return i < 0 ? null : { c: c.id, i, n: EL().de(c)[i].nome }; }); if (p.some(x => !x) || new Set(p.map(x => x.c)).size < 3) continue; p.forEach(x => usados.add(x.c)); return { p, r, v: 25 + Math.floor(Math.random() * 25), meu: meu ? 1 : 0 };
    } return null;
  }
  const abre = S => { const u = new Set(); return [roda(S, 1, u), roda(S, 0, u), roda(S, 0, u)].filter(Boolean); };
  /* virada do ano: cada dança se confirma ou desanda. Quem troca de clube aparece no elenco novo, em campo e no jornal */
  function fecha(S) {
    const R = base(S), h = []; for (const d of R.d || []) { const foi = Math.random() * 100 < d.v; h.push({ p: d.p, foi: foi ? 1 : 0 }); if (foi) { const [a, b, c] = d.p; S.trocas = [...(S.trocas || []), [a.c, a.i, b.c, b.i], [b.c, b.i, c.c, c.i]].slice(-60); } }
    S.rum = { l: [], d: null, h, ja: {}, y: S.year }; S.leilao = 0;
  }

  /* ---------- semana a semana ---------- */
  function passo(S) {
    const R = base(S), n = [], me = S.clubId, olho = S.olho || {}, f = MK().fase(S); if (!R.d) R.d = abre(S);
    for (const d of R.d) d.v = clamp(Math.round(d.v + Math.random() * 13 - 5), 5, 96);
    { const d = R.d.find(x => x.meu); if (d && d.v >= 55) { const id = d.p[2].c; if (!S.vagas || S.vagas[id] !== S.year) { S.vagas = { ...(S.vagas || {}), [id]: S.year }; n.push(`Dança das cadeiras: o ${C().club(S, id).nome} pode ficar sem ${C().POS[S.pos].nome.toLowerCase()}`); } } }
    for (const x of R.l.slice()) {
      if (x.c === me) { R.l = R.l.filter(y => y !== x); continue; }
      if (x.real) { const v = olho[x.c] || 0; if (v < 1) { R.l = R.l.filter(y => y !== x); n.push(`Rumor: o interesse do ${C().club(S, x.c).nome} esfriou`); } else x.v = clamp(Math.round(v + (f > .8 ? 1 : f < -.8 ? -1 : 0)), 1, 5); }
      else { x.v = clamp(x.v + um([-1, 0, 0, 1, 1]), 1, 4); if (--x.j <= 0) { R.l = R.l.filter(y => y !== x); n.push(`Rumor: o ${C().club(S, x.c).nome} negou. Era boato`); } }
    }
    if (R.l.length < 4) {
      const v = Object.entries(olho).filter(([id, q]) => q >= 2 && id !== me && !R.ja[id] && C().club(S, id)), r = Math.random(); let x = null;
      if (v.length && r < .5) { const [id, q] = um(v); x = { c: id, v: clamp(Math.round(q), 1, 5), real: 1, f: fonte(1), j: 0, r: '' }; }
      else if (r > .84 && (S.results || []).length > 2) { const g = MK().degrau(S), o = C().ovr(S), l = S.clubs.filter(c => c.id !== me && C().LEAGUES[c.lg] && !olho[c.id] && !R.ja[c.id] && MK().porte(c) >= g - (g > 2 ? 1 : 0) && MK().porte(c) <= g + 1 && c.lvl > o - 7); if (l.length) x = { c: um(l).id, v: 1 + Math.floor(Math.random() * 2), real: 0, f: fonte(0), j: 3 + Math.floor(Math.random() * 4), r: '' }; }
      if (x) { R.ja[x.c] = 1; R.l.unshift(x); n.push(`Rumor novo: ${C().club(S, x.c).nome}, segundo ${x.f === 'grupo' ? 'um grupo de mensagens' : FONTE[x.f][0]}`); }
    }
    return n;
  }
  /* a sua resposta: uma por rumor */
  const RESP = { confirma: { b: 'Confirmar', d: 'Quem gostou mesmo avança. A torcida sente' }, nega: { b: 'Negar', d: 'Acalma a torcida e esfria o clube' }, deixa: { b: 'Deixar no ar', d: 'Mais fama, e as propostas podem subir' } };
  function responde(S, i, k) {
    const R = base(S), x = R.l[i]; if (!x || x.r || !RESP[k]) return null; x.r = k; const nome = C().club(S, x.c).nome, o = S.olho = S.olho || {};
    if (k === 'confirma') { if (x.real) { o[x.c] = Math.min(5, (o[x.c] || 0) + 1); x.v = Math.min(5, x.v + 1); return { t: `O ${nome} gostou de ouvir. O interesse aumentou.`, fx: C().fx(S, { fama: 2, ego: 3, torcida: -8, vestiario: -4 }) }; } R.l.splice(i, 1); return { t: `O ${nome} respondeu que nunca procurou você. Era boato.`, fx: C().fx(S, { moral: -5, torcida: -6 }) }; }
    if (k === 'nega') { if (x.real) { o[x.c] = Math.max(1, (o[x.c] || 1) - 1); x.v = Math.max(1, x.v - 1); } else x.j = Math.min(x.j, 1); return { t: 'Você disse que está feliz onde está. A arquibancada cantou o seu nome.', fx: C().fx(S, { torcida: 6, tecnico: 3, ego: -2 }) }; }
    const sobe = x.real && Math.random() < .6; if (sobe) S.leilao = S.season; return { t: sobe ? 'O silêncio virou disputa: as propostas do fim do ano terão luvas maiores.' : 'Você sorriu e não respondeu. O assunto rendeu a semana inteira.', fx: C().fx(S, { fama: 2, torcida: -3 }) };
  }
  const forte = S => base(S).l.slice().sort((a, b) => b.v - a.v)[0] || null;
  const calor = v => `<span class="term" role="img" aria-label="Força do rumor: ${v} de 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= v ? 'on' : ''}"></i>`).join('')}</span>`;

  /* ---------- a central do mercado, no alto das notícias ---------- */
  function central(S, esc) {
    const R = base(S), cl = id => C().club(S, id), P = C().POS, br = c => `<i class="rbr">${Art.crest(c)}</i>`;
    const meu = R.l.map((x, i) => { const c = cl(x.c), F = FONTE[x.f]; return `<li>${br(c)}<div><b>${esc(c.nome)}</b><span class="mut">${MK().PORTE[MK().porte(c)]} · ${C().LEAGUES[c.lg].nome}</span><p>${NV[x.v]}</p>${calor(x.v)}<small>Fonte: ${F[0]}, acerta ${F[1]}% das vezes</small></div>${x.r ? `<p class="rfim">Você ${{ confirma: 'confirmou', nega: 'negou', deixa: 'deixou no ar' }[x.r]}</p>` : `<div class="rbt">${Object.entries(RESP).map(([k, r]) => `<button type="button" data-rr="${i}:${k}"><b>${r.b}</b><small>${r.d}</small></button>`).join('')}</div>`}</li>`; }).join('');
    const danca = (R.d || []).slice().sort((a, b) => b.meu - a.meu || b.v - a.v).map(d => { const [a, b, c] = d.p.map(x => cl(x.c)); return `<li><p class="dv nums"><b>${d.v}%</b><span>${d.v >= 75 ? 'Quase certo' : d.v >= 50 ? 'Provável' : d.v >= 30 ? 'Em conversa' : 'Só conversa'}</span></p><ol><li>${br(b)}<span><b>${esc(d.p[1].n)}</b> troca o ${esc(b.nome)} pelo ${esc(a.nome)}</span></li><li>${br(c)}<span><b>${esc(d.p[2].n)}</b> sai do ${esc(c.nome)} para a vaga no ${esc(b.nome)}</span></li><li class="${d.meu ? 'vc' : ''}">${br(a)}<span>${d.meu ? `Sobra uma vaga no ${esc(c.nome)} na sua posição. ${d.v >= 55 ? 'Eles já procuram alguém como você.' : 'Se a troca andar, o nome pode ser o seu.'}` : `<b>${esc(d.p[0].n)}</b> faz o caminho até o ${esc(c.nome)}`}</span></li></ol></li>`; }).join('');
    const h = !R.d || (S.results || []).length < 8 ? R.h || [] : [];
    return `<section class="rmr"><div><h2>Rumores sobre você</h2>${meu ? `<ul class="rml">${meu}</ul>` : `<p class="mut">Ninguém falou o seu nome nesta semana. Boas atuações atraem olheiros, e olheiro na arquibancada vira assunto.</p>`}</div><div><h2>Dança das cadeiras</h2>${h.length ? `<ul class="rmh">${h.map(d => `<li class="${d.foi ? 'ok' : ''}"><b>${d.foi ? 'Fechado' : 'Melou'}</b> ${esc(d.p[1].n)} ${d.foi ? 'agora é do' : 'não foi para o'} ${esc(cl(d.p[0].c).nome)}${d.foi ? `, e ${esc(d.p[2].n)} chegou ao ${esc(cl(d.p[1].c).nome)}` : ''}</li>`).join('')}</ul>` : ''}${danca ? `<ul class="rmd">${danca}</ul>` : '<p class="mut">As conversas do ano começam depois do primeiro jogo.</p>'}</div></section>`;
  }
  return { FONTE, NV, RESP, base, passo, responde, fecha, forte, calor, central };
})();
if (typeof module !== 'undefined') module.exports = Rumor;
