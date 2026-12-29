/* Regras da carreira: clubes, calendário, evolução, contratos, prêmios. Estado S é JSON puro. */
const Career = (() => {
  const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[ri(0, a.length - 1)];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) / .58;
  const pois = l => { let k = 0, p = Math.exp(-l), s = p, u = Math.random(); while (u > s && k < 9) { k++; p *= l / k; s += p; } return k; };

  const RV = () => typeof Rivais !== 'undefined' ? Rivais : require('./rivais.js'), XT = () => typeof ExTime !== 'undefined' ? ExTime : require('./extime.js'), CL = () => typeof Classicos !== 'undefined' ? Classicos : require('./classicos.js'), FN = () => typeof Funcao !== 'undefined' ? Funcao : require('./funcao.js'), VD = () => typeof Vida !== 'undefined' ? Vida : require('./vida.js'), EN = () => typeof Entrosa !== 'undefined' ? Entrosa : require('./entrosa.js');
  const RM = () => typeof Rumor !== 'undefined' ? Rumor : require('./rumor.js');
  const MK = () => typeof Mercado !== 'undefined' ? Mercado : require('./mercado.js');
  const GO = () => typeof Ego !== 'undefined' ? Ego : require('./ego.js');
  const MC = () => typeof Marcas !== 'undefined' ? Marcas : require('./marcas.js'), D = typeof DATA !== 'undefined' ? DATA : require('./data.js'), LEAGUES = D.LEAGUES, NAC = D.NAC;
  // L = rodada da liga, N = copa nacional, I = copa internacional; semanas sem jogo são puladas
  const EL = () => typeof Elenco !== 'undefined' ? Elenco : require('./elenco.js'), EG = () => typeof Engine !== 'undefined' ? Engine : require('./engine.js');
  const PR = () => typeof Premios !== 'undefined' ? Premios : require('./premios.js');
  const CP = () => typeof Copas !== 'undefined' ? Copas : require('./copas.js'), CT = () => typeof Contrato !== 'undefined' ? Contrato : require('./contrato.js'), RC = () => typeof Recordes !== 'undefined' ? Recordes : require('./recordes.js');
  /* dificuldade: v vale na partida jogada; op muda a força do adversário na simulada; g é o ritmo da evolução */
  const DIF = [{ v: .84, n: 'Fácil', d: 'Marcação frouxa e evolução rápida', op: -3, g: 1.15 }, { v: .93, n: 'Normal', d: 'O equilíbrio do jogo', op: 0, g: 1 }, { v: 1.03, n: 'Difícil', d: 'Adversários fortes, evolução mais lenta', op: 3, g: .92 }, { v: 1.1, n: 'Lenda', d: 'Quase sem espaço para errar', op: 5.5, g: .85 }]; let dif = DIF[1]; const dificulta = v => { dif = DIF.reduce((a, x) => Math.abs(x.v - v) < Math.abs(a.v - v) ? x : a); };
  const TL = () => typeof Talentos !== 'undefined' ? Talentos : require('./talentos.js');
  const SEQ = 'LLLNLLLILLNLLILLLNLLILLLNLI'.split('');
  const FASE = ['Oitavas de final', 'Quartas de final', 'Semifinal', 'Final'];
  /* g e a = chance de cada gol do time sair com gol ou assistência sua */
  const POS = {
    GOL: { nome: 'Goleiro', sig: 'GOL', d: 'Defesas e reposição', gk: 1, w: { rit: .08, fin: 0, pas: .16, dri: .02, def: .58, fis: .16 }, g: 0, a: .01, base: { rit: 46, fin: 25, pas: 50, dri: 34, def: 63, fis: 60 } },
    LD: { nome: 'Lateral direito', sig: 'LD', d: 'Marca e apoia pela direita', w: { rit: .24, fin: .03, pas: .2, dri: .13, def: .27, fis: .13 }, g: .04, a: .16, base: { rit: 64, fin: 38, pas: 56, dri: 53, def: 58, fis: 55 } },
    LE: { nome: 'Lateral esquerdo', sig: 'LE', d: 'Marca e apoia pela esquerda', w: { rit: .24, fin: .03, pas: .2, dri: .13, def: .27, fis: .13 }, g: .04, a: .16, base: { rit: 64, fin: 38, pas: 56, dri: 53, def: 58, fis: 55 } },
    ZAG: { nome: 'Zagueiro', sig: 'ZAG', d: 'Desarme e força', w: { rit: .12, fin: .02, pas: .13, dri: .04, def: .43, fis: .26 }, g: .05, a: .03, base: { rit: 52, fin: 34, pas: 50, dri: 40, def: 62, fis: 63 } },
    VOL: { nome: 'Volante', sig: 'VOL', d: 'Rouba e sai jogando', w: { rit: .12, fin: .06, pas: .26, dri: .1, def: .3, fis: .16 }, g: .07, a: .13, base: { rit: 54, fin: 44, pas: 59, dri: 51, def: 61, fis: 59 } },
    MC: { nome: 'Meio-campista', sig: 'MC', d: 'Liga defesa e ataque', w: { rit: .14, fin: .12, pas: .32, dri: .18, def: .14, fis: .1 }, g: .13, a: .23, base: { rit: 56, fin: 50, pas: 62, dri: 57, def: 50, fis: 54 } },
    MEI: { nome: 'Meia armador', sig: 'MEI', d: 'Passe e criação', w: { rit: .12, fin: .16, pas: .34, dri: .22, def: .08, fis: .08 }, g: .18, a: .32, base: { rit: 54, fin: 53, pas: 63, dri: 58, def: 42, fis: 50 } },
    MD: { nome: 'Meia direita', sig: 'MD', d: 'Vai e volta pela direita', w: { rit: .24, fin: .12, pas: .24, dri: .22, def: .1, fis: .08 }, g: .16, a: .27, base: { rit: 63, fin: 50, pas: 58, dri: 60, def: 43, fis: 52 } },
    ME: { nome: 'Meia esquerda', sig: 'ME', d: 'Vai e volta pela esquerda', w: { rit: .24, fin: .12, pas: .24, dri: .22, def: .1, fis: .08 }, g: .16, a: .27, base: { rit: 63, fin: 50, pas: 58, dri: 60, def: 43, fis: 52 } },
    PD: { nome: 'Ponta direita', sig: 'PD', d: 'Velocidade e drible', w: { rit: .28, fin: .18, pas: .16, dri: .28, def: .03, fis: .07 }, g: .24, a: .26, base: { rit: 65, fin: 53, pas: 54, dri: 62, def: 32, fis: 48 } },
    PE: { nome: 'Ponta esquerda', sig: 'PE', d: 'Velocidade e drible', w: { rit: .28, fin: .18, pas: .16, dri: .28, def: .03, fis: .07 }, g: .24, a: .26, base: { rit: 65, fin: 53, pas: 54, dri: 62, def: 32, fis: 48 } },
    SA: { nome: 'Segundo atacante', sig: 'SA', d: 'Chega de trás e finaliza', w: { rit: .2, fin: .28, pas: .18, dri: .26, def: .02, fis: .06 }, g: .31, a: .23, base: { rit: 60, fin: 59, pas: 57, dri: 61, def: 30, fis: 50 } },
    ATA: { nome: 'Centroavante', sig: 'CA', d: 'Gols e pressão', w: { rit: .2, fin: .38, pas: .08, dri: .16, def: .02, fis: .16 }, g: .4, a: .13, base: { rit: 60, fin: 62, pas: 50, dri: 57, def: 28, fis: 56 } }
  };
  const ATTR = { rit: 'Ritmo', fin: 'Finalização', pas: 'Passe', dri: 'Drible', def: 'Defesa', fis: 'Físico' };
  const ovr = S => Math.round(Object.entries(POS[S.pos].w).reduce((s, [k, w]) => s + S.attrs[k] * w, 0));
  const club = (S, id = S.clubId) => S.clubs.find(c => c.id === id);
  const league = S => LEAGUES[club(S).lg];
  const inLg = (S, lg) => S.clubs.filter(c => c.lg === lg);

  function create(o) {
    const base = POS[o.pos].base;
    const S = {
      v: 1, ...o, age: 17, year: 2027, season: 1, week: 0, attrs: { ...base }, money: 0, r: { energia: 85, moral: 65, tecnico: 34, torcida: 15, familia: 75, vestiario: 45, amigo: 70, davi: 70, fama: 4, ego: 0 },
      flags: {}, done: {}, mem: {}, tal: { l: [], p: 1, x: 0 }, rival: null, endings: [], titles: [], hist: [], log: [], phase: 'event', ev: null, rafa: { ovr: 58, club: null, gols: 0 }, out: 0, outWhy: '', objDone: [], desb: [], patro: null, fila: [], results: [], train: POS[o.pos].gk ? 'def' : 'fin', msgs: []
    };
    S.clubs = D.CLUBS.map(c => ({ ...c }));
    if (o.clubeId === 'novo') { // clube inventado entra no lugar do mais fraco da Série B
      const i = S.clubs.reduce((m, c, j) => c.lg === 'B' && (m < 0 || c.lvl < S.clubs[m].lvl) ? j : m, -1), L = o.clube.replace(/[^A-Za-zÀ-ÿ ]/g, '').toUpperCase(), w = L.split(' ').filter(x => x.length > 2);
      S.clubs[i] = { id: 'NOVO', lg: 'B', nome: o.clube, sig: (w.length > 2 ? w.map(x => x[0]).join('') : L.replace(/ /g, '')).slice(0, 3) || 'CLB', lvl: 58, c1: '#14523b', c2: '#f1f1ec' }; S.homeId = 'NOVO';
    } else { S.homeId = o.clubeId; S.clube = club(S, o.clubeId).nome; }
    S.clubId = S.homeId; S.salary = 3; S.rafa.club = S.homeId; S.intl = {}; newSeason(S, true); return S;
  }
  function migrate(S) { // carreiras salvas antes das ligas e posições novas
    VD().migra(S); if (S.pos === 'PON') S.pos = 'PE'; S.par = S.par || 'irmao'; S.alt = S.alt || Math.round((Elenco.MED[S.pos] || 180) - (S.gen === 'f' ? 11 : 0)); if (S.desb === undefined) { S.desb = 1; S.done.primeiroGol = S.done.titularidade = 1; } /* quem já jogava com tudo aberto continua com tudo */ S.irmao = S.irmao || 'Davi'; S.famNome = S.famNome || { avo: 'Dona Cida', mae: 'Sônia', pai: 'Seu Jorge' }[S.fam]; S.barba = S.barba || 'nada'; S.msgs = S.msgs || [];
    if (!S.ditas) { /* carreiras de antes: mensagem repetida sai do celular, fica a respondida */ const m = S.msgs; S.msgs = m.filter((x, k) => !m.some((y, j) => y.i === x.i && j !== k && (y.r !== undefined) >= (x.r !== undefined) && ((y.r !== undefined) > (x.r !== undefined) || j < k))); S.ditas = [...new Set(m.map(x => x.i))]; }
    if (!S.cenas) S.cenas = S.season > 1 || S.results.length > 3 ? { vitoria: 1, empate: 1, derrota: 1 } : {}; if (!S.aberto) S.aberto = S.season > 1 || S.results.length > 3 ? { t: 1, ['p:' + S.clubId]: 1 } : {};
    MC().muda(S); acertaMando(S); if (!S.eli) CP().ciclo(S); if (!S.tal) S.tal = { l: [], p: Math.min(12, 1 + Math.floor(MC().tot(S, 'j') / 6)), x: 0 }; if (!S.rivais) S.rivais = []; XT().acerta(S); if (!S.rival && (S.season > 1 || S.done.rivalFim)) criaRival(S); if (S.done.ingrid && !S.mem.ingC && LEAGUES[club(S).lg].eu) S.mem.ingC = S.clubId;
    const nomes = new Map(S.clubs.map(c => [c.nome, c]));
    for (const c of D.CLUBS) { const v = nomes.get(c.nome); if (!v) S.clubs.push({ ...c, id: S.clubs.some(x => x.id === c.id) ? c.id + '2' : c.id }); else if ((v.lg === 'SUL' || v.lg === 'EUR') && v.lg !== c.lg) v.lg = c.lg; }
    return S;
  }
  /* mando na copa: o contrário do jogo de liga que vem logo antes */
  function mandoCopa(S, k) {
    const c = S.cups && S.cups[k]; if (!c || !c.alive || !S.fix) return; const l = c.left.at(-1), i = l.indexOf(S.clubId); if (i < 0 || l.length < 2) return; let o = c.left.length - 1 + 4 - Math.log2(c.left[0].length), w = 0; for (; w < SEQ.length; w++) if (SEQ[w] === k && !o--) break;
    const r = SEQ.slice(0, w).filter(x => x === 'L').length - 1, g = S.fix[Math.max(0, Math.min(r, S.fix.length - 1))].find(x => x.includes(S.clubId)); if (g && (i % 2 === 0) === (g[0] === S.clubId)) { [l[i], l[i ^ 1]] = [l[i ^ 1], l[i]]; }
  }
  /* carreiras salvas com a tabela antiga: os jogos que faltam passam a alternar casa e fora */
  function acertaMando(S) {
    if (S.mando || !S.fix || !S.fix.length) return; const r0 = round(S), me = S.clubId, meu = g => g.find(x => x.includes(me)); let nv = S.fix.map((g, r) => g.map((p, i) => { const [a, b] = (r + i) % 2 ? p : [p[1], p[0]]; return (i || r) % 2 ? [a, b] : [b, a]; })); const u = r0 && meu(S.fix[r0 - 1]), p = nv[r0] && meu(nv[r0]); if (u && p && (u[0] === me) === (p[0] === me)) nv = nv.map(g => g.map(q => [q[1], q[0]]));
    S.fix = S.fix.map((g, r) => r < r0 ? g : nv[r]); const m = {}; for (const g of S.fix) { const x = meu(g); if (x) m[x[0] === me ? x[1] : x[0]] = x[0] === me ? 1 : 0; } S.mando = { c: me, m }; for (const k in S.cups) mandoCopa(S, k);
  }
  function newSeason(S, first) {
    if (!first) { RM().fecha(S); S.season++; S.year++; S.age++; EL().trocas(S); }
    S.week = 0; S.ritmo = 0; S.stats = { j: 0, g: 0, a: 0, nota: 0, am: 0, z: 0 }; S.results = []; { const o = {}; for (const k in S.olho || {}) if (k !== S.clubId && S.olho[k] > 1) o[k] = S.olho[k] / 2 | 0; S.olho = o; } S.r.energia = 90; S.yellow = 0; S.susp = 0; S.sus1 = 0;
    S.rafa.gols = 0; S.art = {}; S.rod = null; let ids = inLg(S, club(S).lg).map(c => c.id).sort(() => Math.random() - .5); const n = ids.length;
    // turno e returno pelo método do círculo
    const gira = ids => { const rot = ids.slice(1), rounds = []; for (let r = 0; r < n - 1; r++) { const l = [ids[0], ...rot], g = []; for (let i = 0; i < n / 2; i++) g.push((i || r) % 2 ? [l[i], l[n - 1 - i]] : [l[n - 1 - i], l[i]]); rounds.push(g); rot.unshift(rot.pop()); } return rounds.slice(0, 19); };
    /* quem recebeu você no ano passado agora visita: entre vários sorteios, fica o que mais inverte o mando */
    const mapa = f => { const o = {}; for (const g of f) { const x = g.find(q => q.includes(S.clubId)); if (x) o[x[0] === S.clubId ? x[1] : x[0]] = x[0] === S.clubId ? 1 : 0; } return o; }, ant = S.mando && S.mando.c === S.clubId ? S.mando.m : null; let bom = -1; S.fix = null; for (let k = 0; k < (ant ? 30 : 1); k++) { const f = gira(ids), m = mapa(f); let v = 0; if (ant) for (const o in m) if (ant[o] === 1 - m[o]) v++; if (v > bom) { bom = v; S.fix = f; } ids = ids.slice().sort(() => Math.random() - .5); } S.mando = { c: S.clubId, m: mapa(S.fix) }; S.table = Object.fromEntries(ids.map(i => [i, { p: 0, j: 0, v: 0, gp: 0, gc: 0 }]));
    const lg = club(S).lg, L = LEAGUES[lg], me = S.clubId; S.cups = { N: null, I: null };
    const par = Object.keys(LEAGUES).find(k => LEAGUES[k].sub === lg) || LEAGUES[lg].sub, pool = S.clubs.filter(c => c.id !== me && (c.lg === lg || c.lg === par)).map(c => [c, c.lvl + rnd(0, 14)]).sort((a, b) => b[1] - a[1]).slice(0, Math.min(15, ids.length < 16 ? 7 : 15)).map(x => x[0].id);
    S.cups.N = cup(L.copa, [me, ...pool]);
    const q = S.intl[me]; if (q) { const eu = L.cont === 'EU', src = S.clubs.filter(c => c.id !== me && (eu ? LEAGUES[c.lg] && LEAGUES[c.lg].cont && LEAGUES[c.lg].intl || c.lg === 'EUR' : lg === 'SAU' ? c.lg === 'SAU' : c.lg === 'SUL' || c.lg === 'A' || c.lg === 'ARG')), top = /Libert|Champions/.test(q); const l = src.map(c => [c, (top ? c.lvl : -Math.abs(c.lvl - (eu ? 79 : 71))) + rnd(0, 7)]).sort((a, b) => b[1] - a[1]).slice(0, lg === 'SAU' ? 7 : 15).map(x => x[0].id); S.cups.I = cup(q, [me, ...l]); }
    for (const k in S.cups) mandoCopa(S, k); S.wc = null; S.done.week = null; if (!first) { viraRival(S, 1); if (!S.rival) criaRival(S); else { S.rival.club = null; S.rival.moveu = 0; S.rival.dif = rnd(-2, 3) + (RV().de(S).dif || 0); } }
    CT().garante(S); CP().comeco(S); S.dt = null; CP().ciclo(S);
  }
  /* rivais em sequência (ver rivais.js). q = qual deles; visto = já foi apresentado; fim = como a rivalidade acabou; S.rivais guarda os anteriores */
  const temRival = S => !!S.rival && !S.rival.time && !S.rival.fim && !(S.rival.q && !S.rival.visto), numRival = S => { const n = RV().de(S).num || 9; return n === S.num ? n + 10 : n; }, nomeRival = (S, todo) => RV().de(S)[todo ? 'n' : 'c'];
  /* rivalidade vencida, ou rival que virou companheiro no ano passado: sai de cena e o próximo começa a aparecer */
  function viraRival(S, ano) { const a = S.rival; if (!a || !(a.fim || ano && a.time)) return; (S.rivais = S.rivais || []).push({ q: a.q || 0, v: a.v, p: a.p, e: a.d - a.v - a.p, d: a.d, resp: a.resp, fim: a.fim || 'time' }); S.mem.camisaNando = 0; S.rival = null; criaRival(S); }
  /* o rival (Nando): sai do seu clube na primeira temporada e volta sempre do outro lado. resp vai de -100 (guerra) a 100 (respeito); time = virou companheiro */
  function criaRival(S) { const m = S.mem, q = (S.rivais || []).length; if (q >= RV().R.length) { S.rival = null; return; } S.rival = { q, visto: q ? 0 : 1, ini: [S.season, S.week], club: null, d: 0, v: 0, p: 0, dif: rnd(-1, 2) + (RV().R[q].dif || 0), moveu: 0, novo: 0, resp: q ? 0 : ({ paz: 20, defendeu: 35, duelo: -15 }[m.nandoFim] || 0) + (m.nando === 'guerra' ? -15 : m.nando2 ? 10 : 0) }; }
  function poeRival(S, evita) { // um clube que você ainda enfrenta nesta liga, de preferência logo
    const me = S.clubId, r0 = round(S), prox = S.fix.map((g, i) => i > r0 && g.find(x => x.includes(me))).filter(Boolean).map(g => g[0] === me ? g[1] : g[0]).filter(i => i !== S.rafa.club && i !== evita);
    S.rival.club = prox.length ? prox[Math.min(prox.length - 1, ri(1, 5))] : null;
  }
  function rival(S) { const r = S.rival; if (!temRival(S)) return null; const c = r.club && club(S, r.club); if (!c || c.lg !== club(S).lg || r.club === S.clubId || r.club === S.rafa.club) poeRival(S); return r; }
  const forcaRival = S => clamp(ovr(S) + (S.rival.dif || 0), 45, 94);
  /* duelo: placar individual contra ele. devolve o texto para a tela do jogo */
  function duelou(S, du) {
    const r = S.rival, [a, b] = du, q = a > b ? 'v' : a < b ? 'p' : 'e'; r.d++; r.camisa = r.club; if (q !== 'e') r[q]++; r.seq = r.ult === q ? (r.seq || 1) + 1 : 1; r.ult = q; r.novo = 1; fx(S, q === 'v' ? { moral: 5, torcida: 4, fama: 1 } : q === 'p' ? { moral: -4, torcida: -2 } : {});
    let t = q === 'v' ? 'Você venceu o duelo com ' + nomeRival(S) : q === 'p' ? nomeRival(S) + ' venceu o duelo' : 'Duelo empatado com ' + nomeRival(S); t += ": " + a + " a " + b; let foi = '';
    if (!r.moveu && rounds(S) - round(S) > 5) { r.moveu = 1; poeRival(S, r.club); if (r.club) foi = "Janela: " + nomeRival(S, 1) + " agora joga em outro clube, o " + club(S, r.club).nome; } return { q, a, b, t, foi };
  }
  const cup = (nome, l) => ({ nome, alive: true, won: false, left: [l.sort(() => Math.random() - .5)] }); // 16 ou 8 times
  const count = (S, k) => SEQ.slice(0, S.week).filter(x => x === k).length;
  const rounds = S => S.fix.length, round = S => count(S, 'L');
  const kind = S => S.wc || S.dt && !S.ex ? 'W' : S.ex ? 'E' : SEQ[S.week];
  const stage = (S, k) => count(S, k) - (4 - Math.log2(S.cups[k].left[0].length)); // copas menores começam mais tarde
  const has = S => { const k = SEQ[S.week]; return k === 'L' ? round(S) < rounds(S) : !!(S.cups[k] && S.cups[k].alive && stage(S, k) >= 0); };
  const faseCup = (S, k, st) => FASE[st + 4 - Math.log2(S.cups[k].left[0].length)];
  const BR = { id: 'N', nome: 'Brasil', sig: 'BRA', lvl: 88, c1: '#ffdf00', c2: '#0a7d45' };
  /* condições do jogo: sempre as mesmas para a mesma semana, então dá para avisar antes */
  function clima(S, m) {
    const h = (Math.imul(S.season * 131 + S.week * 37 + S.results.length * 17 + (S.wc ? S.wc.i * 53 + 7 : 0) + m.opp.nome.length * 7 + 11, 2654435761) >>> 0) % 100, chuva = h < 10 ? 1 : h < 27 ? .55 : 0, casa = m.k === 'W' && !m.elim || m.neutro ? null : !!m.home, dono = m.home ? m.my : m.opp, pub = clamp(.28 + (dono.lvl - 55) / 90 + (m.big || CL().de(S, m) ? .3 : 0) + (m.k === 'L' ? 0 : .08), .15, 1);
    return { chuva, casa, pub, calma: clamp(MC().efeito(S).calma + .2 + S.r.moral / 230 + (S.age - 17) * .035, 0, 1), txt: [chuva === 1 ? 'Chuva forte: a bola desliza e é fácil escorregar' : chuva ? 'Chuva fraca: a bola corre mais no gramado' : '', casa === null ? '' : pub > .62 ? (casa ? 'Casa cheia empurrando o seu time' : 'Estádio cheio contra você') : ''].filter(Boolean) };
  }
  function match(S) { EL().trocas(S); const m = jogo1(S), r = m && m.k !== 'W' && rival(S); if (r && r.club === m.opp.id) m.duelo = forcaRival(S); return m; } // próximo jogo do usuário
  function jogo1(S) {
    const me = S.clubId, k = kind(S);
    if (k === 'W' && !S.wc) return CP().jogoEli(S, BR);
    if (k === 'W') { const n = NAC.find(x => x.nome === S.wc.opp[S.wc.i]), g = S.wc.i < 3; return { k, grupo: g, comp: S.wc.nome, fase: g ? `Fase de grupos, jogo ${S.wc.i + 1} de 3` : S.wc.fases[S.wc.i - 3], home: true, opp: { id: 'N', ...n }, my: BR, big: true }; }
    if (k === 'E') return CP().jogo(S); if (S.week >= SEQ.length) return null;
    if (k === 'L') { const r = round(S), g = S.fix[r].find(x => x.includes(me)), home = g[0] === me; return { k, comp: league(S).nome, fase: `${r + 1}ª rodada de ${rounds(S)}`, home, opp: club(S, home ? g[1] : g[0]), my: club(S), big: r === rounds(S) - 1 }; }
    const c = S.cups[k], st = stage(S, k), l = c.left[st], i = l.indexOf(me); return { k, comp: c.nome, fase: faseCup(S, k, st), home: i % 2 === 0, opp: club(S, l[i ^ 1]), my: club(S), big: l.length <= 4 };
  }
  /* o que está em jogo: 3 vale taça, 2 decide muita coisa, 1 merece destaque; nulo é jogo comum */
  function peso(S, m) {
    if (!m) return null; const d = (n, t, s, taca = null) => ({ n, t, s, taca });
    if (m.fase === 'Final') return d(3, 'Grande final', 'Quem vencer levanta a taça', m.comp);
    if (m.fase === 'Semifinal') return d(2, 'Semifinal', 'Só um dos dois chega à final');
    if (m.elim) { const p = CP().lugar(S), r = S.eli.r; return r === 17 && p > 3 ? d(3, 'Vaga na Copa', 'Última rodada: é hoje que o Brasil carimba ou perde o passaporte') : r >= 12 && p > 4 ? d(2, 'Vaga na Copa em jogo', `Brasil em ${p}º, e só seis vão direto`) : m.opp.nome === 'Argentina' ? d(2, 'Superclássico das Américas', 'Brasil e Argentina valendo ponto') : d(1, 'Dia de Seleção', `Brasil em ${p}º nas Eliminatórias`); }
    if (m.k === 'W') return m.grupo ? S.wc.i === 0 ? d(1, 'A estreia', `O Brasil começa a ${m.comp}`) : S.wc.i === 2 && S.wc.pts < 4 ? d(2, 'Última rodada do grupo', 'Hoje se decide quem segue') : null : d(2, m.fase, 'Quem perder volta para casa');
    if (m.k === 'L') {
      const tb = standings(S), i = tb.findIndex(t => t.id === S.clubId), rest = rounds(S) - round(S), max = rest * 3, L = LEAGUES[club(S).lg], cima = Object.values(LEAGUES).find(x => x.sub === club(S).lg), eu = tb[i], falta = rest === 1 ? 'Última rodada' : `Faltam ${rest} rodadas`;
      if (eu && rest <= 3) {
        const lead = i ? eu.p - tb[0].p : eu.p - tb[1].p;
        if (i ? -lead <= max - (rest > 1 ? 2 : 0) : lead <= max) { if (!i && lead > (rest - 1) * 3) return d(3, 'Jogo do título', 'Uma vitória hoje vale a taça', m.comp); return rest === 1 ? d(3, 'Jogo do título', 'Vencer e torcer: a taça ainda é possível', m.comp) : d(2, 'Reta final pelo título', `${falta}, ${i ? `${-lead} ${lead === -1 ? 'ponto' : 'pontos'} atrás do líder` : `${lead} ${lead === 1 ? 'ponto' : 'pontos'} de vantagem`}`); }
        if (rest <= 2) { const perto = rest === 1 ? 3 : 4; // perto da linha: quem está de um lado olha para o primeiro do outro
          if (cima) { const o = i < cima.n ? tb[cima.n] : tb[cima.n - 1]; if (Math.abs(eu.p - o.p) <= perto) return d(2, 'Jogo do acesso', `${falta} e uma vaga na divisão de cima`); }
          if (L.sub) { const c = tb.length - L.n, o = i < c ? tb[c] : tb[c - 1]; if (Math.abs(eu.p - o.p) <= perto) return d(2, 'Luta contra a queda', `${falta} para escapar do rebaixamento`); } }
      }
    }
    { const x = CL().de(S, m); if (x) return d(x.n, x.nome, CL().conta(x)); }
    return m.duelo ? d(2, 'Duelo com ' + nomeRival(S), 'Os dois em campo, em lados opostos') : null;
  }
  function role(S, m) { // titular, reserva ou fora
    if (S.out > 0 || S.susp > 0 && m.k === 'L') return 'fora'; if (m.k === 'W') return ovr(S) >= 80 || S.r.fama > 70 ? 'titular' : 'reserva';
    const s = CT().vaga(S, m).s; return s >= 42 ? 'titular' : s >= 20 || S.r.tecnico > 45 ? 'reserva' : 'reserva-fim';
  }
  const startMin = r => r === 'titular' ? 0 : r === 'reserva' ? 58 : 74;
  const facesRafa = (S, m) => m.k === 'W' ? 0 : S.rafa.club === m.opp.id ? 1 : S.rafa.club === S.clubId ? 0 : null;
  function lambda(a, b, home) { return clamp(1.35 * Math.exp((a - b) * .05) * (home ? 1.12 : .95), .15, 5); }
  const effAttrs = S => { const bn = MC().bonus(S), eg = GO().faixa(S).at, k = .86 + clamp(S.r.energia, 0, 80) / 80 * .14 + (S.r.moral - 50) / 900 - (S.ritmo || 0) * .0015; return Object.fromEntries(Object.entries(S.attrs).map(([a, v]) => [a, v * k + ((S.forma || {})[a] || 0) + (bn[a] || 0) + (eg[a] || 0)])); };
  function partial(m, min) { return [pois(lambda(m.my.lvl, m.opp.lvl, m.home) * min / 90), pois(lambda(m.opp.lvl, m.my.lvl, !m.home) * min / 90)]; }
  function quick(S, m, r) { // simula o jogo inteiro com o usuário
    const st0 = startMin(r), fr = r === 'fora' ? 0 : (90 - st0) / 90, o = ovr(S) + TL().de(S).l.length * .35, P = POS[S.pos], opl = m.opp.lvl + dif.op, diff = o - opl;
    const a = m.my.lvl + (fr ? (o - m.my.lvl) * .14 * fr : 0), g = [pois(lambda(a, opl, m.home)), pois(lambda(opl, a, !m.home))];
    const st = { goals: 0, assists: 0, passes: 0, passOk: 0, tackles: 0, inter: 0, shots: 0, sot: 0, lost: 0, fouls: 0, yellow: 0, red: 0, key: 0, saves: 0, fn: Math.random() < .5 + (S.r.tecnico - 50) / 180 ? 1 : 0 };
    if (!fr) return { score: g, st, rating: 0, min: 0 };
    const mult = clamp(Math.exp((o - m.my.lvl) * .035), .5, 1.7) * (.8 + S.r.energia / 400) * fr;
    for (let i = 0; i < g[0]; i++) { const u = Math.random(); if (u < P.g * mult) st.goals++; else if (u < (P.g + P.a * (.9 + EN().media(S) / 300)) * mult) st.assists++; }
    st.shots = st.goals + pois(P.g * 4 * fr); st.sot = st.goals + Math.floor((st.shots - st.goals) / 2); st.passes = Math.round(rnd(9, 24) * fr) + 1; st.passOk = Math.round(st.passes * clamp(.6 + S.attrs.pas / 400 + rnd(-.1, .1), .4, .98)); st.tackles = pois(S.attrs.def / 30 * fr); st.inter = pois(S.attrs.def / 40 * fr); st.yellow = Math.random() < .09 * fr ? 1 : 0; st.saves = P.gk ? pois(2.6 * fr) + (g[1] < 2 ? 1 : 0) : 0;
    const du = m.duelo ? [pois(2.2 * fr * Math.exp((o - m.duelo) * .05)), pois(2.2 * fr * Math.exp((m.duelo - o) * .05))] : null;
    const rating = clamp(6.25 + (du ? clamp(du[0] - du[1], -3, 3) * .08 : 0) + diff * .028 + gauss() * .5 + st.goals * .95 + st.assists * .7 + st.tackles * .08 + (P.gk || P.w.def > .25 ? (g[1] === 0 ? .7 : g[1] === 1 ? .15 : -.3 * (g[1] - 1)) * fr + (st.saves || 0) * .12 : 0) + (g[0] > g[1] ? .3 : g[0] < g[1] ? -.35 : 0) + (S.r.moral - 60) * .007 + (S.r.energia - 60) * .006, 3.5, 10);
    return { score: g, st, rating, min: 90 - st0, duelo: du };
  }
  const addTable = (S, a, b, x, y) => { const A = S.table[a], B = S.table[b]; A.j++; B.j++; A.gp += x; A.gc += y; B.gp += y; B.gc += x; if (x > y) { A.p += 3; A.v++; } else if (y > x) { B.p += 3; B.v++; } else { A.p++; B.p++; } };
  /* autores dos gols da rodada: '@' é você, '#' o amigo, '!' o rival */
  const autores = (S, id, n, fora) => { const c = club(S, id), o = []; for (let i = 0; i < n; i++) { const j = EL().goleador(c, fora); o.push(id === S.rafa.club && id !== S.clubId && Math.random() < .4 ? '#' : S.rival && !S.rival.time && S.rival.club === id && Math.random() < .35 ? '!' : j ? j.nome : ''); } return o; };
  const marca = (S, id, l) => { S.art = S.art || {}; for (const n of l) if (n) { const k = id + '|' + n; S.art[k] = (S.art[k] || 0) + 1; } };
  const artilheiros = S => Object.entries(S.art || {}).map(([k, g]) => { const i = k.indexOf('|'); return { id: k.slice(0, i), n: k.slice(i + 1), g }; }).sort((a, b) => b.g - a.g || (a.n === '@' ? -1 : b.n === '@' ? 1 : a.n < b.n ? -1 : 1));
  const standings = S => Object.entries(S.table).map(([id, t]) => ({ id, ...t, sg: t.gp - t.gc })).sort((a, b) => b.p - a.p || b.sg - a.sg || b.gp - a.gp);

  const ageK = S => S.age < 20 ? 1.25 : S.age < 24 ? 1 : S.age < 28 ? .6 : S.age < 31 ? .3 : 0;
  function grow(S, k, v) { const cap = 97, x = S.attrs[k]; S.attrs[k] = clamp(x + v * dif.g * ageK(S) * clamp((cap - x) / 38, .1, 1), 20, 98); }
  const ACT = {
    treino: { nome: 'Treino', d: 'Vá para o campo: o seu placar decide a evolução e pesa na escalação' }, descanso: { nome: 'Descansar', d: 'Recupera energia' }, familia: { nome: 'Ficar com a família', d: 'Família e moral. Acalma o ego' },
    elenco: { nome: 'Tempo com o elenco', d: 'Vestiário e moral. Aproxima o ego do grupo' }, tecnico: { nome: 'Sala de vídeo', d: 'Leia os lances e ganhe a confiança da comissão' }, midia: { nome: 'Gravar publicidade', d: 'Dinheiro, fama e confiança das marcas. Cansa e aumenta o ego' }
  };
  function fx(S, o) { const out = []; for (const [k, v] of Object.entries(o)) { if (!v) continue; if (k === 'dinheiro') { S.money = Math.round(S.money + v); } else S.r[k] = clamp(S.r[k] + v, k === 'ego' ? -100 : 0, 100); out.push([k, v]); } return out; }
  /* p = placar do treino, 0 a 100: decide quanto evolui, a confiança da comissão, a forma no próximo jogo e a escalação */
  function treina(S, k, p) {
    const o = [], notas = [], pt = TL().ganha(S, p * .12); if (pt) notas.push('Ponto de talento novo');
    const video = k === 'video'; S.mem.treino = (S.mem.treino ?? 50) * .65 + p * .35; S.mem.serieT = p >= 65 ? Math.max(0, S.mem.serieT || 0) + 1 : p < 40 ? Math.min(0, S.mem.serieT || 0) - 1 : 0;
    if (video) { S.forma = { pas: clamp(p / 22, 0, 4.5), def: clamp(p / 22, 0, 4.5) }; o.push(...fx(S, { tecnico: Math.round(p / 18), energia: -4 })); return { fx: o, notas }; }
    const a0 = S.attrs[k]; grow(S, k, (.3 + p / 100 * 1.8) * (CT().tem(S, 'personal') ? 1.2 : 1)); S.forma = { [k]: clamp((p - 42) / 8, -3, 7) }; o.push(...fx(S, { energia: -13, tecnico: p >= 85 ? 4 : p >= 65 ? 2 : p >= 40 ? 0 : -3, moral: p >= 85 ? 3 : p < 30 ? -3 : 0 })); if (Math.floor(S.attrs[k]) > Math.floor(a0)) notas.push(`${ATTR[k]} subiu para ${Math.floor(S.attrs[k])}`);
    if (S.r.energia < 22 && !S.out && Math.random() < .2) { S.out = 1; S.outWhy = 'Lesão no treino'; notas.push('Você treinou no limite e sentiu a coxa: um jogo fora'); } return { fx: o, notas };
  }
  /* desafios: a história marca um objetivo para o próximo jogo e cobra depois */
  const DESAFIO = {
    gol: { t: 'Marcar um gol', ok: s => s.goals > 0 }, part: { t: 'Participar de um gol', ok: s => s.goals + s.assists > 0 }, trava: { t: 'Recuperar 3 bolas e sofrer no máximo um gol', ok: (s, x) => s.tackles + s.inter > 2 && x[1] < 2 },
    muro: { t: 'Fazer 2 defesas e sofrer no máximo um gol', ok: (s, x) => s.saves > 1 && x[1] < 2 }, vence: { t: 'Vencer a partida', ok: (s, x) => x[0] > x[1] }, nota: { t: 'Terminar com nota 7 ou mais', ok: (s, x, n) => n >= 7 }, duelo: { t: 'Vencer o duelo com o seu rival', ok: (s, x, n, d) => d[0] > d[1] }
  };
  const metaPos = S => S.pos === 'GOL' ? 'muro' : ['ZAG', 'LD', 'LE', 'VOL'].includes(S.pos) ? 'trava' : ['ATA', 'SA'].includes(S.pos) ? 'gol' : 'part';
  function desafia(S, id, de, p, sim, nao, k) { S.desafio = { k: k || metaPos(S), id, de, p, sim: sim[0], fs: sim[1], nao: nao[0], fn: nao[1] }; }
  function cobra(S, res) { const d = S.desafio; if (!d || !(res.min > 0)) return null; S.desafio = null; if (d.k === 'duelo' && !res.duelo) return null; const D1 = DESAFIO[d.k], ok = !!D1.ok(res.st, res.score, res.rating, res.duelo); fx(S, ok ? d.fs : d.fn); S.mem['dz_' + d.id] = ok ? 1 : 2; if (ok) S.mem.desafios = (S.mem.desafios || 0) + 1; return { ok, id: d.id, de: d.de, t: D1.t, sim: d.sim, nao: d.nao }; }
  function activity(S, a) {
    if (a === 'treino') return treina(S, S.train, Math.round(rnd(36, 62))).fx;
    if (a === 'descanso') return fx(S, { energia: 28, moral: 2 });
    if (a === 'familia' && !LG().junto(S).f) return fx(S, { familia: 6, moral: 3, energia: 7, davi: 2, ego: S.r.ego > 0 ? -3 : 0 }); // de longe, por chamada de vídeo
    if (a === 'familia') return fx(S, { familia: 9, moral: 4, energia: 6, davi: 2, ego: S.r.ego > 0 ? -4 : 0 });
    if (a === 'elenco') return fx(S, { vestiario: 9, moral: 4, energia: 2, ego: S.r.ego > 0 ? -3 : S.r.ego < -12 ? 2 : 0 });
    if (a === 'tecnico') return treina(S, 'video', Math.round(rnd(38, 62))).fx;
    MC().grava(S); return fx(S, { dinheiro: Math.round((5 + S.r.fama * S.r.fama * .12)), fama: 2, torcida: 1, energia: -9, tecnico: -2, ego: 4 });
  }
  /* mata-mata que tem prorrogação: Copa do Mundo e demais torneios de seleções, copas europeias, Mundial e final continental. Copa do Brasil, estaduais e supercopas vão direto aos pênaltis */
  const prorroga = m => m.k !== 'L' && !m.grupo && (m.k === 'W' || m.k === 'E' && m.tipo === 'mun' || m.k === 'N' && (LEAGUES[m.my.lg] || {}).cont === 'EU' || m.k === 'I' && ((LEAGUES[m.my.lg] || {}).cont === 'EU' || m.fase === 'Final'));
  /* a rodada decidiu a temporada? título, acesso, queda ou vaga que ninguém mais tira, uma vez só cada */
  function selou(S) {
    const lg = club(S).lg, L = LEAGUES[lg], tb = standings(S), i = tb.findIndex(t => t.id === S.clubId), p = tb[i].p, r3 = 3 * (rounds(S) - round(S)), fim = !r3, longe = j => fim || p - (tb[j] ? tb[j].p : -99) > r3, sobe = Object.values(LEAGUES).find(x => x.sub === lg), z = L.sub ? tb.length - L.n : 99, Q = L.intl, l = [];
    if (i === 0 && longe(1)) l.push({ t: 'titulo', para: L.nome }); if (sobe && i < sobe.n && longe(sobe.n)) l.push({ t: 'acesso', para: sobe.nome }); if (i >= z && (fim || tb[z - 1].p - p > r3)) l.push({ t: 'queda', para: LEAGUES[L.sub].nome });
    if (fim && Q && !l.length) { const v = lg === 'SAU' ? i < 4 && Q[0] : i < Q[1] ? Q[0] : i < Q[3] ? Q[2] : ''; if (v) l.push({ t: 'vaga', para: v }); } if (fim && !l.length && i < z && i >= z - 2) l.push({ t: 'salvou', para: L.nome });
    const M0 = S.mem.selo && S.mem.selo.y === S.year ? S.mem.selo : S.mem.selo = { y: S.year, l: [] }, n = l.filter(x => !M0.l.includes(x.t)); M0.l.push(...n.map(x => x.t)); return n[0] ? { ...n[0], sobe: n.length > 1 && n[1].t === 'acesso' ? n[1].para : '' } : null;
  }
  /* aplica o resultado do jogo e avança o resto da rodada */
  function finish(S, m, r, res) {
    const won = res.score[0] > res.score[1], lost = res.score[0] < res.score[1], notes = [], rec0 = RC().foto(S); let score = res.score, pens = null, duelo = null, tal = null; if (S.rival) S.rival.novo = 0;
    if (m.k !== 'L' && !m.grupo && !won && !lost) { const p = res.pens; pens = p ? p[0] > p[1] : Math.random() < .5 + (S.r.moral - 60) / 400; notes.push(`${pens ? 'Vitória' : 'Derrota'} nos pênaltis${p ? `, ${p[0]} a ${p[1]}` : ''}`); if (res.cobrou) { notes.push(res.cobrou > 0 ? 'Você converteu a sua cobrança' : 'Você perdeu a sua cobrança'); fx(S, res.cobrou > 0 ? { torcida: 3, moral: 3 } : { torcida: pens ? -1 : -5, moral: pens ? -2 : -6 }); } }
    const pass = won || pens === true, played = res.min > 0, sus = !played && m.k === 'L' && S.susp > 0; S.sus1 = sus ? 1 : 0; if (sus) { S.susp = 0; notes.push('Suspensão cumprida: você volta a ficar à disposição na liga'); }
    const rk = facesRafa(S, m), olh = MK().olheiro(S); if (olh) notes.push(MK().relata(S, olh, res.rating, played));
    if (played) {
      { const v = Math.round(TL().jogo(res.rating, res.min) + (res.duelo && res.duelo[0] > res.duelo[1] ? 25 : 0)); tal = { v, p: TL().ganha(S, v) }; }
      if (res.duelo && S.rival && !S.rival.time) { duelo = duelou(S, res.duelo); if (duelo.foi) notes.push(duelo.foi); }
      notes.push(...RC().passo(S, m, res)); S.ritmo = Math.max(0, (S.ritmo || 0) - 14 * res.min / 90); if (score[1] === 0 && res.min >= 45) S.stats.z = (S.stats.z || 0) + 1; if (m.k !== 'W') { const v = CT().recebe(S, res); if (v) notes.push(`Bônus de contrato: ${fmt(v)}`); }
      S.stats.j++; S.stats.g += res.st.goals; S.stats.a += res.st.assists; S.stats.nota += res.rating; const d = res.rating - 6.4;
      fx(S, GO().reage(S, { tecnico: Math.round(d * (d > 0 ? 4 : 2.6)), torcida: Math.round(d * 2 + res.st.goals * 2 + (m.big && pass ? 5 : 0)), moral: Math.round(d * 3 + (won ? 4 : lost ? -5 : 0)), fama: clamp(Math.round(d * .7 + res.st.goals * .5) + (league(S).tier - 1) * .2, -2, 3), energia: -Math.round(17 * res.min / 90), vestiario: res.st.assists * 2 + (won ? 1 : -1) }, res, won, lost));
      for (const [k, w] of Object.entries(POS[S.pos].w)) grow(S, k, w * clamp(res.rating - 5, .2, 4) * .33 * (.4 + .6 * res.min / 90));
      /* gol seu nos minutos finais que valeu o resultado */
      { const EN = typeof Engine !== 'undefined' ? Engine : require('./engine.js'), h = (res.gols || []).map((q, i) => q.n === '@' && q.t === 0 && !q.c ? EN.tardio(res.gols, i) : null).filter(Boolean).pop(), foi = h && (h.k === 'empate' ? !lost : h.k !== 'fim' && won); if (foi) { S.mem.heroi = (S.mem.heroi || 0) + 1; fx(S, { torcida: 6, moral: 5, vestiario: 3, fama: 2 }); notes.push(`${{ virada: 'Você virou o jogo', vitoria: 'Você decidiu o jogo', empate: 'Você evitou a derrota' }[h.k]} aos ${h.m}: a torcida não vai esquecer`); } }
      S.last = { rating: res.rating, g: res.st.goals, a: res.st.assists, won, lost, k: m.k, big: m.big };
      if (res.rating >= 7) S.mem.boas = (S.mem.boas || 0) + 1; if (S.flags.voltando) S.mem.volta = (S.mem.volta || 0) + 1;
      if (rk === 1) { S.mem.duelos = (S.mem.duelos || 0) + 1; if (won) { S.mem.vRafa = (S.mem.vRafa || 0) + 1; notes.push(`Você venceu o time de ${S.amigo}`); } }
      if (rk === 0 && won && m.k !== 'W') S.mem.juntos = (S.mem.juntos || 0) + 1;
      /* três amarelos na liga tiram você do jogo seguinte da liga. Na expulsão por dois amarelos, vale só o vermelho */
      if (m.k === 'L' && res.st.yellow && !res.st.red) { S.yellow = (S.yellow || 0) + 1; if (S.yellow >= 3) { S.yellow = 0; S.susp = 1; notes.push('Terceiro cartão amarelo: você está suspenso do próximo jogo da liga'); } else notes.push(S.yellow === 2 ? 'Segundo amarelo na liga: você está pendurado' : 'Primeiro amarelo na liga'); }
      if (res.st.red) { S.out = 1; S.outWhy = 'Suspensão por cartão vermelho'; notes.push('Expulsão: um jogo de suspensão'); fx(S, { tecnico: -8 }); }
      const fis = CT().tem(S, 'fisio'), risk = (.012 + (S.r.energia < 30 ? .05 : 0) + (S.flags.joelho ? .04 : 0) + (S.ritmo > 15 ? .015 : 0)) * (fis ? .6 : 1); if (!S.out && m.k !== 'W' && Math.random() < risk) { const [w, a, b] = pick([['Lesão muscular', 1, 3], ['Lesão muscular', 1, 3], ['Entorse no tornozelo', 1, 2], ['Lesão na coxa', 2, 4], ['Lesão na panturrilha', 1, 3], ['Lesão no pé', 2, 3], ['Lesão no joelho', 4, 6]]); S.out = Math.max(1, ri(a, b) - (fis ? 1 : 0)); S.outWhy = w; S.mem.gravidade = S.out; notes.push(`${w}: ${S.out} ${S.out > 1 ? 'jogos' : 'jogo'} fora`); fx(S, { moral: -8 }); }
    } else { fx(S, { moral: -2 }); if (S.out > 0) S.ritmo = Math.min(45, (S.ritmo || 0) + 13); if (S.out > 0 && --S.out === 0 && S.mem.recaida && !(S.mem.recaida = 0) && Math.random() < .35) { S.out = 2; S.outWhy = 'Recaída da lesão'; notes.push('Recaída: você voltou cedo demais e perde mais 2 jogos'); } else if (S.out === 0 && S.outWhy) { if ((S.mem.gravidade || 0) >= 2) S.mem.retorno = 1; S.mem.gravidade = 0; notes.push(S.ritmo > 20 ? 'Você está de volta, mas sem ritmo de jogo: a vaga vai ter de ser reconquistada' : 'Você está de volta para o próximo jogo'); S.outWhy = ''; } }
    if (!played && !S.out && !sus && GO().idx(S) > 2) { fx(S, { tecnico: -2, moral: -2 }); notes.push('Você não escondeu a irritação no banco'); } { const e = GO().anda(S, res, { jogou: played, won, lost, big: m.big, duelo: duelo && duelo.q }); if (e) notes.push(e); }
    { const e = EN().passo(S, m, res); if (e) notes.push(e); }
    S.forma = null; S.results.push({ c: m.comp, f: m.fase, o: m.opp.nome, s: score, pen: pens, n: played ? +res.rating.toFixed(1) : null, g: res.st.goals, a: res.st.assists });
    const rl = club(S, S.rafa.club); S.rafa.gols += pois(clamp(.55 + (S.rafa.ovr - rl.lvl) * .025, .2, 1.1));
    const [meus, deles] = [0, 1].map(t => { const l = (res.gols || []).filter(x => x.t === t).map(x => x.c ? '' : x.n); if (t === 0) { const ja = l.filter(x => x === '@').length; for (let i = ja; i < res.st.goals; i++) l.push('@'); } const f = score[t] - l.length; if (f > 0) { const c = t ? m.opp : m.my, F = EG().FORMAS[D.forma(c)], v = t ? -1 : EG().vagaDe(S.pos, F).k; for (let i = 0; i < f; i++) { const j = EL().goleador(c, v); l.push(j ? j.nome : ''); } } return l.slice(0, score[t]); });
    S.ult1 = { k: m.k, comp: m.comp, fase: m.fase, my: m.my.id, opp: m.opp.id, on: m.opp.nome, s: score, pen: pens, au: [meus, deles], home: m.home, n: played ? +res.rating.toFixed(1) : null, g: res.st.goals, a: res.st.assists, d: res.st.saves || 0, big: m.big ? 1 : 0 }; { const x = XT().fecha(S, m, res, pass, !pass && (lost || pens === false)); if (x) { S.ult1.ex = x[0]; notes.push(x[1]); } } { const x = CL().fecha(S, m, res, pass, !pass && (lost || pens === false)); if (x) { S.ult1.cl = x[0]; notes.push(x[1]); } }
    if (m.k === 'L') { const g = S.fix[round(S)], J = []; g.forEach(([a, b]) => { let x, y, p, q; if (a === S.clubId) { [x, y, p, q] = [score[0], score[1], meus, deles]; } else if (b === S.clubId) { [x, y, p, q] = [score[1], score[0], deles, meus]; } else { x = pois(lambda(club(S, a).lvl, club(S, b).lvl, 1)); y = pois(lambda(club(S, b).lvl, club(S, a).lvl, 0)); p = autores(S, a, x); q = autores(S, b, y); } addTable(S, a, b, x, y); marca(S, a, p); marca(S, b, q); J.push([a, b, x, y, p, q]); }); S.rod = { n: round(S) + 1, y: S.year, j: J }; }
    if (m.k === 'N' || m.k === 'I') { const c = S.cups[m.k]; playCup(S, m.k, pass); if (!pass) { c.alive = false; notes.push(m.fase === 'Final' ? `Vice: ${m.comp}` : `Eliminação: ${m.comp}`); } else if (m.fase === 'Final') { c.won = true; title(S, m.comp, S.clubId, m.k); notes.push(`Título: ${m.comp}`); } else notes.push(`Classificação para a próxima fase: ${m.comp}`); }
    if (m.elim) notes.push(...CP().andaEli(S, score)); else if (m.k === 'W') { const w = S.wc; w.i++; if (m.grupo) { w.pts += won ? 3 : lost ? 0 : 1; if (w.i === 3) { if (w.pts >= 4 || (w.pts === 3 && Math.random() < .5)) notes.push(`O Brasil passou de fase com ${w.pts} pontos`); else { w.over = true; notes.push(`O Brasil caiu na fase de grupos com ${w.pts} pontos`); } } } else if (!pass) { w.over = true; notes.push(`O Brasil está fora: ${w.nome}`); } else if (w.i === 3 + w.fases.length) { w.over = true; w.won = true; title(S, w.nome, 'BRA', 'W'); notes.push(`Brasil campeão: ${w.nome}`); } }
    if (m.k === 'E') { const e = CP().anda(S, m, won, lost, pass); notes.push(...e.n); if (e.taca) title(S, m.comp, S.clubId, m.tipo); }
    notes.push(...RC().avisa(S, m, rec0)); tick(S); if (!'WE'.includes(m.k)) { advance(S); notes.push(...CP().dataFifa(S)); } notes.push(...MC().confere(S, res, { won, lost })); if (m.k !== 'W') notes.push(...RM().passo(S)); if (m.k !== 'W' && S.r.fama >= 25) { const M = MK().momento(S), a = S.mem.jejum || 0; S.mem.jejum = M.jejum; if (M.atk && M.jejum > a && [4, 7, 10].includes(M.jejum)) notes.push(`${M.jejum} jogos sem marcar: a seleção e o mercado estão de olho`); } if (res.pro) notes.unshift(`Jogo decidido ${pens === null ? 'na prorrogação' : 'depois da prorrogação'}`); return { notes, pass, pens, duelo, tal, selo: m.k === 'L' ? selou(S) : null };
  }
  function title(S, nome, cid, k) { S.titles.push({ nome, k, year: S.year, club: cid, rafa: cid !== 'BRA' && S.rafa.club === cid }); fx(S, { torcida: 12, fama: 6, moral: 15, vestiario: 6 }); }
  const LG = () => typeof Longe !== 'undefined' ? Longe : require('./longe.js');
  function tick(S) { LG().passa(S); const T = k => CT().tem(S, k); const ef = MC().efeito(S), vd = VD().semana(S); S.money = Math.max(0, S.money + S.salary + MC().renda(S) + CT().semana(S) + Math.min(S.money * ef.rende, S.salary * 1.5)); S.r.fama = Math.min(100, S.r.fama + ef.fama + vd.fama); S.r.moral = Math.min(100, S.r.moral + ef.moral + vd.moral); S.r.torcida = Math.min(100, S.r.torcida + ef.torcida + vd.torcida); if (T('assessor')) S.r.fama = Math.min(100, S.r.fama + .3); fx(S, { energia: (T('nutri') ? 14 : 11) + ef.energia + vd.energia + (typeof Veterano !== 'undefined' ? Veterano : require('./veterano.js')).recupera(S), familia: (T('casa') ? -.6 : -1.2) + vd.familia, vestiario: -.45, davi: -.3 }); S.r.moral += (58 - S.r.moral) * .04; const teto = LEAGUES[club(S).lg].eu ? 100 : { B: 30, A: 58, POR: 75, SAU: 62 }[club(S).lg] || 45; if (S.r.fama > teto) S.r.fama -= (S.r.fama - teto) * .12; }
  function playCup(S, k, pass) { const c = S.cups[k], l = c.left.at(-1), n = []; for (let i = 0; i < l.length; i += 2) { const a = l[i], b = l[i + 1]; if (a === S.clubId || b === S.clubId) n.push(pass ? S.clubId : a === S.clubId ? b : a); else n.push(Math.random() < 1 / (1 + Math.exp((club(S, b).lvl - club(S, a).lvl) * .12)) ? a : b); } c.left.push(n); if (pass) mandoCopa(S, k); }
  function advance(S) { S.week++; while (S.week < SEQ.length && !has(S)) S.week++; }
  const over = S => S.week >= SEQ.length;
  /* o que vem depois deste jogo: segue a liga, abre o Mundial, abre a Copa ou fecha o ano */
  function segue(S) { if (S.ex || S.dt) return 'joga'; if (S.wc) return S.wc.over ? 'fim' : 'joga'; if (!over(S)) return 'liga'; if (CP().mundial(S)) return 'mundial'; if (called(S)) { startWC(S); return 'copa'; } return 'fim'; }

  const torneio = S => S.year % 4 === 2 ? CP().temCopa(S) ? 'Copa do Mundo' : null : S.year % 4 === 0 ? 'Copa América' : null;
  function called(S) { return torneio(S) && !S.wcDone && !CP().falta(S, torneio(S) === 'Copa do Mundo' ? 73 : 71, 30, 2).length; }
  function startWC(S) {
    const nome = torneio(S), am = nome === 'Copa América'; S.wcDone = S.year; S.out = 0; S.r.energia = 90; const semVaga = am ? [] : CP().foraDaCopa(S), l = NAC.filter(n => (!am || 'SC'.includes(n.conf)) && !semVaga.includes(n.nome)).sort(() => Math.random() - .5);
    const g = [], conf = {}; for (const n of l) if (g.length < 3 && (am || (n.conf !== 'S' && !(conf[n.conf]))) && (g.length || n.lvl < 86)) { conf[n.conf] = 1; g.push(n); } // rivais do grupo de continentes diferentes na Copa
    const mata = l.filter(n => !g.includes(n)).map(n => [n, n.lvl + rnd(0, 12)]).sort((a, b) => b[1] - a[1]).slice(0, am ? 3 : 5).map(x => x[0]).sort((a, b) => a.lvl - b.lvl + rnd(-4, 4));
    S.wc = { nome, i: 0, pts: 0, fases: am ? FASE.slice(1) : ['Segunda fase', ...FASE], opp: [...g, ...mata].map(n => n.nome) }; if (!am) S.mem.copa = (S.mem.copa || 0) + 1;
  }

  /* quem disputa o prêmio com você: os craques de hoje até 2037; depois, uma geração inventada */
  const RIVAIS = y => { const l = y < 2032 ? ['Kylian Mbappé', 'Lamine Yamal', 'Erling Haaland', 'Vinícius Júnior', 'Jude Bellingham', 'Ousmane Dembélé', 'Pedri', 'Raphinha'] : y < 2038 ? ['Lamine Yamal', 'Jude Bellingham', 'Pau Cubarsí', 'Endrick', 'Désiré Doué', 'Estêvão'] : ['Matteo Ferrante', 'Jonas Lindqvist', 'Ibrahim Keita']; return [0, 1, 2].map(i => l[(y * 5 + i * (l.length > 6 ? 3 : 1)) % l.length]); };
  function endSeason(S) { // fecha a temporada: títulos, prêmio, acesso, evolução dos clubes
    S.wcDone = null; const tb = standings(S), lg = club(S).lg, pos = tb.findIndex(t => t.id === S.clubId) + 1, n = S.stats.j, avg = n ? S.stats.nota / n : 0, champ = pos === 1;
    if (champ) title(S, LEAGUES[lg].nome, S.clubId, lg); CP().fecha(S, champ); RC().fecha(S); const metas = CT().fecha(S), selec = CP().selecoes(S);
    S.mem.rafaAbaixo = pos < tb.findIndex(t => t.id === S.rafa.club) + 1 && S.rafa.club !== S.clubId;
    PR().fecha(S); const AS = PR().astro(S, avg, ovr(S), tb), mine = AS.v;
    const naEuropa = id => LEAGUES[id] && LEAGUES[id].cont === 'EU', joga = naEuropa(lg); // o prêmio mundial só olha para quem joga na Europa
    const rank = [{ n: S.nome, v: n >= 8 ? mine * (LEAGUES[lg].eu ? 1 : .8) : 0, me: 1 }, { n: S.amigo, v: (S.rafa.ovr - 80) * 1.6 + S.rafa.gols * 1.3 + rnd(28, 48) + (LEAGUES[club(S, S.rafa.club).lg].eu ? 12 : 0) }, ...RIVAIS(S.year).map(x => ({ n: x, v: rnd(70, 98) }))].filter(r => r.me ? joga : r.n !== S.amigo || naEuropa(club(S, S.rafa.club).lg)).sort((a, b) => b.v - a.v);
    if (rank[0].me && !AS.abre && rank[1]) { rank[0].v = rank[1].v - 1; rank.sort((a, b) => b.v - a.v); } // sem um feito dos grandes, a taça fica com outro
    const astro = rank[0].me === 1; if (astro) { S.titles.push({ nome: 'Troféu Astro', k: 'astro', year: S.year, club: S.clubId, solo: true }); fx(S, { fama: 20, moral: 15 }); }
    const sobe = Object.values(LEAGUES).find(L => L.sub === lg), up = !!sobe && pos <= sobe.n, down = !!LEAGUES[lg].sub && pos > tb.length - LEAGUES[lg].n;
    const Q = LEAGUES[lg].intl, vaga = up || down || !Q ? null : lg === 'SAU' ? (pos <= 4 ? Q[0] : null) : pos <= Q[1] || (S.cups.N && S.cups.N.won) || (S.cups.I && S.cups.I.won) ? Q[0] : pos <= Q[3] ? Q[2] : null;
    S.intl = {}; for (const c of S.clubs) { const X = LEAGUES[c.lg]; if (!X || !X.intl || c.lg === lg) continue; const p = inLg(S, c.lg).sort((a, b) => b.lvl - a.lvl).indexOf(c) + 1; if (p <= (X.intl[1] || 3)) S.intl[c.id] = X.intl[0]; else if (p <= X.intl[3]) S.intl[c.id] = X.intl[2]; }
    if (Q) tb.forEach((x, i) => { const p = i + 1; if (p <= (Q[1] || 4)) S.intl[x.id] = Q[0]; else if (p <= Q[3]) S.intl[x.id] = Q[2]; }); if (vaga) S.intl[S.clubId] = vaga;
    const rec = { year: S.year, club: club(S).nome, lg: LEAGUES[lg].nome, pos, j: n, g: S.stats.g, a: S.stats.a, nota: +avg.toFixed(2), ovr: ovr(S), tit: S.titles.filter(t => t.year === S.year).map(t => t.nome) }; rec.p = MK().porte(club(S)); S.hist.push(rec);
    // acesso e queda em todos os pares de divisões; a liga do usuário usa a tabela real, as outras são sorteadas pela força
    for (const [sup, L] of Object.entries(LEAGUES)) if (L.sub) {
      const ord = k => k === lg ? tb.map(x => club(S, x.id)) : inLg(S, k).map(c => [c, c.lvl + rnd(-4, 4)]).sort((a, b) => b[1] - a[1]).map(x => x[0]), downs = ord(sup).slice(-L.n), ups = ord(L.sub).slice(0, L.n);
      ups.forEach(c => { c.lg = sup; c.lvl = Math.max(c.lvl + 2, L.r[0] + 1); }); downs.forEach(c => { c.lg = L.sub; c.lvl = Math.min(c.lvl, LEAGUES[L.sub].r[1] - 1); });
    }
    for (const c of S.clubs) { if (!LEAGUES[c.lg]) continue; const [a, b] = LEAGUES[c.lg].r; c.lvl = clamp(c.lvl + rnd(-1.6, 1.6) + (c.id === S.clubId ? 1 + (pos <= 3 ? 1 : 0) + (ovr(S) - c.lvl) * .06 : 0), a, b); c.lvl = Math.round(c.lvl * 10) / 10; }
    S.rafa.ovr = clamp(S.rafa.ovr + rnd(3, 6) * (S.season < 5 ? 1.15 : S.season < 9 ? .45 : -.1), 50, 93);
    if (S.age >= 31) for (const k in S.attrs) S.attrs[k] = Math.max(20, S.attrs[k] - (typeof Veterano !== 'undefined' ? Veterano : require('./veterano.js')).cai(S, k));
    S.review = { ...rec, patro: MC().vira(S), metas, selec, champ, up, down, para: up ? sobe.nome : down ? LEAGUES[LEAGUES[lg].sub].nome : '', vaga, astro, joga, feitos: joga ? AS.f.filter(x => x.ok).map(x => [x.n, x.p]) : null, abre: AS.abre, rank: rank.map(r => ({ n: r.n, v: Math.round(r.v), me: r.me })) }; return S.review;
  }
  /* o que cada clube exige para contratar: um geral mínimo ligado ao nível do elenco dele, que sobe ou desce conforme notas, idade, vitrine, ambiente e carência na posição. Nada disso passa por cima do limite duro */
  const carente = (S, c) => { if (S.vagas && S.vagas[c.id] === S.year) return true; let h = 7; for (const k of c.id + S.year + (POS[S.pos].gk ? 'G' : S.pos)) h = (h * 31 + k.charCodeAt(0)) >>> 0; return (h >>> 5) % 100 < 45; };
  function exige(S, c) {
    const L = c.lvl, X = LEAGUES[c.lg], agora = S.results && S.results.length >= 12, j = agora ? S.stats.j : S.review && S.review.j !== undefined ? S.review.j : 20, id = S.age, quer = carente(S, c), pulo = c.lg === 'SAU' ? 0 : MK().salto(S, c);
    let g = L - (L >= 86 ? 3 : L >= 80 ? 3.5 : 4);
    g += clamp(-MK().fase(S) * .75, -2.5, 2.5) + (j < 8 ? 1.5 : 0); // a fase ajuda ou atrapalha, pouco jogo atrapalha
    g += id <= 19 ? -2 : id <= 21 ? -1.5 : id <= 23 ? -.5 : id >= 31 && L >= 72 ? (id - 30) * .8 : 0; // promessa vale aposta; veterano precisa provar
    g += X.tier - LEAGUES[club(S).lg].tier > 1.3 ? 2 : 0; // quem joga longe da vitrine é menos visto
    g += (S.r.vestiario < 25 ? 1 : 0) + (quer ? -1 : 1);
    g = Math.max(g, L - (L >= 86 ? 5 : L >= 80 ? 6 : 7)); if (pulo) g = Math.max(g, L + (pulo > 2 ? 4 : 2) - (MK().fase(S) > 2.4 ? 1 : 0)); // pular um degrau pede futebol acima do clube if (c.lg === 'SAU') g = Math.max(g, id >= 30 ? 70 : 73);
    return { geral: Math.ceil(g), fama: c.lg === 'SAU' ? 40 : L >= 88 ? 45 : L >= 84 ? 28 : L >= 80 ? 12 : 0, quer, pulo };
  }
  const aceita = (S, c, folga = 0) => { const e = exige(S, c), o = ovr(S); return o + folga >= e.geral && (S.r.fama >= e.fama || (c.lg !== 'SAU' && o >= c.lvl)); };
  const wage = (S, c) => Math.max(3, Math.round(LEAGUES[c.lg].sal * Math.pow(1.055, c.lvl - LEAGUES[c.lg].base) * (1 + Math.max(0, ovr(S) - c.lvl) * .06) * (1 + S.r.fama / 120) * (S.flags.valeria ? 1.2 : 1) * rnd(.9, 1.15)));
  function offers(S) { // propostas do mercado
    const ct = CT().garante(S), o = ovr(S), me = club(S, ct.emp ? ct.emp.de : S.clubId), res = [], ol = S.olho || {}, nota = S.review.nota || 6, vence = CT().vence(S), W = c => wage(S, c);
    const porque = c => { const e = exige(S, c); return S.vagas && S.vagas[c.id] === S.year ? 'A dança das cadeiras abriu uma vaga na sua posição' : (ol[c.id] || 0) >= 2 ? 'O olheiro deles acompanhou os seus jogos' : o >= c.lvl + 3 ? 'Quer você como estrela do time' : S.age <= 21 && o < c.lvl - 2 ? 'Aposta no seu futuro' : e.quer ? `Procura ${POS[S.pos].nome.toLowerCase()}` : o >= c.lvl ? 'Chega para ser titular' : 'Chega para disputar posição'; }, junta = (c, x) => ({ id: c.id, sal: W(c), luva: Math.round(W(c) * rnd(4, 9) * (S.leilao && S.leilao === S.season ? 1.35 : 1)), pede: exige(S, c).geral, pq: porque(c), ...x });
    const mundo = S.clubs.filter(c => c.id !== me.id && LEAGUES[c.lg]), grau = MK().degrau(S);
    res.push(...MK().interessados(S, me).filter(c => !(GO().assusta(S) && MK().porte(c) > 2)).map(c => { const o = junta(c); if (o && o.sal) o.sal = Math.max(1, Math.round(o.sal * GO().faixa(S).sal)); return o; }));
    const home = club(S, S.homeId); if (me.id !== home.id && !res.some(r => r.id === home.id) && (S.obj === 'casa' || S.age >= 29 || o - home.lvl <= 10)) res.push({ id: home.id, sal: Math.max(3, Math.round(W(home) * .7)), luva: 0, home: true });
    if (S.flags.amigoChama && S.rafa.club !== me.id && !res.some(r => r.id === S.rafa.club)) { const c = club(S, S.rafa.club); if (LEAGUES[c.lg] && aceita(S, c, 3) && o >= c.lvl - 9) res.unshift(junta(c, { luva: W(c) * 3, rafa: true, pq: 'Indicação de quem joga lá' })); } // a indicação ajuda, mas não faz milagre
    /* o clube que você pediu ao empresário entra na lista assim que você cumpre o que ele exige */
    if (S.alvo && S.alvo !== me.id) { const c = club(S, S.alvo), r = res.find(x => x.id === S.alvo); if (r) r.alvo = true; else if (c && LEAGUES[c.lg] && aceita(S, c)) res.unshift(junta(c, { alvo: true, pq: 'O clube que você pediu ao seu empresário' })); }
    /* clubes maiores que já observam: o que falta para cada um */
    const lg = {}, olho = mundo.filter(c => c.lg !== 'SAU' && c.lvl > me.lvl && MK().porte(c) <= grau + 1 && !res.some(r => r.id === c.id) && !aceita(S, c)).map(c => ({ id: c.id, l: c.lvl, ...exige(S, c) })).filter(x => x.geral - o <= 7).sort((a, b) => MK().vitrine(S, club(S, b.id)) - MK().vitrine(S, club(S, a.id)) || a.geral - b.geral || b.l - a.l).filter(x => { const k = club(S, x.id).lg; return lg[k] ? false : lg[k] = 1; }).slice(0, 3).map(({ id, geral, fama }) => ({ id, geral, fama }));
    /* o empresário sempre traz três clubes novos: se o mercado não completar, entram times do seu tamanho ou um pouco menores */
    if (res.length < 3) { const pais = c => c.lg === me.lg ? 0 : LEAGUES[c.lg].eu === league(S).eu ? 2 : 6; res.push(...mundo.filter(c => c.lg !== 'SAU' && c.lvl <= Math.max(o, me.lvl) + 1 && !res.some(r => r.id === c.id)).map(c => [Math.abs(c.lvl - Math.min(o, me.lvl)) + pais(c) + rnd(4), c]).sort((a, b) => a[0] - b[0]).slice(0, 3 - res.length).map(q => junta(q[1]))); }
    const lista = res.map(x => CT().situa(S, x)); { let f = 3 - lista.filter(x => x.situ !== 'barrada').length; for (const x of lista) if (f > 0 && x.situ === 'barrada') { x.situ = 'aceita'; f--; } } const em = CT().emprestimo(S, lista); if (em) lista.push(em); return { fase: +MK().fase(S).toFixed(2), grau, stay: { id: me.id, sal: vence ? Math.max(Math.round(S.salary * (nota < 5.9 ? .85 : 1)), W(me)) : Math.max(S.salary, W(me)), luva: 0, vig: !vence, emp: !!ct.emp, quer: !vence || !!ct.emp || nota >= 5.8 || o >= me.lvl - 4 || !lista.length }, list: lista, olho };
  }
  function sign(S, of) {
    const moved = of.id !== S.clubId; S.salary = of.sal; S.money += of.luva;
    if (moved) { const from = S.clubId; XT().saiu(S, from); if (from === S.homeId) S.mem.saiuDeCasa = S.year + 1; if (of.id === S.homeId) S.mem.voltouPraCasa = S.year + 1; S.clubId = of.id; S.r.tecnico = clamp(38 + (ovr(S) - club(S).lvl) * 2, 25, 65); S.r.vestiario = 40; S.r.torcida = of.id === S.homeId ? 60 : 30; S.mem.clubes = (S.mem.clubes || 1) + 1; MC().muda(S); FN().zera(S); EN().zera(S); }
    return moved;
  }
  function placeRafa(S) { // o amigo sempre acaba no seu caminho
    const lg = club(S).lg; if (S.flags.dupla) { S.rafa.club = S.clubId; return; }
    if (S.season === 1 && !S.flags.rafaSaiu) return; const c = inLg(S, lg).filter(x => x.id !== S.clubId).sort((a, b) => Math.abs(a.lvl - S.rafa.ovr) - Math.abs(b.lvl - S.rafa.ovr)); S.rafa.club = c[ri(0, 2)].id;
  }
  const fmt = k => k >= 1000 ? `R$ ${(k / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mi` : `R$ ${Math.round(k)} mil`;
  return { prorroga, selou, DIF, dificulta, segue, wage, criaRival, viraRival, temRival, numRival, nomeRival, rival, forcaRival, clima, peso, migrate, LEAGUES, NAC, torneio, faseCup, POS, ATTR, ACT, SEQ, FASE, create, newSeason, rounds, ovr, club, league, match, role, startMin, facesRafa, effAttrs, partial, quick, finish, standings, artilheiros, activity, treina, DESAFIO, metaPos, desafia, cobra, fx, over, called, startWC, endSeason, offers, exige, aceita, sign, placeRafa, fmt, round, clamp, ri, pick, kind };
})();
if (typeof module !== 'undefined') module.exports = Career;
