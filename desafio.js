/* Desafios: uma situação de jogo pronta, dois minutos de bola e três medalhas. Não mexe na carreira.
   Todos usam o mesmo atleta, a mesma força e a mesma dificuldade, para a medalha valer igual para todo mundo. */
const Desafio = (() => {
  const guardado = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
  const MED = ['Sem medalha', 'Bronze', 'Prata', 'Ouro'], KM = 'promessa.desafios', KD = 'promessa.diario';
  const v = r => r.score[0] - r.score[1], eu = r => r.st.goals, pa = r => r.st.assists, bola = r => r.st.tackles + r.st.inter;
  const vence = ['Vencer', r => v(r) > 0], naoPerde = ['Não perder', r => v(r) >= 0];
  /* pos, minuto, placar, força dos dois times, clubes, onde e como; metas do bronze ao ouro */
  const L = [
    { id: 'virada', n: 'Vinte minutos', d: 'Um a zero para eles, estádio impaciente e você acabou de tirar o agasalho.', pos: 'ATA', min: 70, pl: [0, 1], lvl: [78, 77], t: ['Corinthians', 'Santos'], casa: true, m: [['Empatar', r => v(r) >= 0], vence, ['Vencer com 2 gols seus', r => v(r) > 0 && eu(r) > 1]] },
    { id: 'garcom', n: 'O garçom', d: 'Hoje o técnico quer o seu passe. O gol pode ser de qualquer um.', pos: 'MEI', min: 55, pl: [0, 0], lvl: [80, 77], t: ['Cruzeiro', 'Botafogo'], casa: true, m: [['Dar 1 assistência', r => pa(r) > 0], ['Vencer com 1 assistência', r => v(r) > 0 && pa(r) > 0], ['Vencer com 2 assistências', r => v(r) > 0 && pa(r) > 1]] },
    { id: 'muralha', n: 'Muralha', d: 'Um gol de vantagem e meia hora de pressão. As luvas são suas.', pos: 'GOL', min: 62, pl: [1, 0], lvl: [74, 82], t: ['Grêmio', 'Flamengo'], casa: false, m: [naoPerde, vence, ['Vencer sem sofrer gol', r => v(r) > 0 && !r.score[1]]] },
    { id: 'xerife', n: 'O xerife', d: 'Eles precisam do empate e vão jogar a bola na sua área até o fim.', pos: 'ZAG', min: 64, pl: [1, 0], lvl: [74, 84], t: ['Internacional', 'Palmeiras'], casa: true, m: [naoPerde, vence, ['Vencer sem sofrer gol, com 3 bolas roubadas', r => v(r) > 0 && !r.score[1] && bola(r) > 2]] },
    { id: 'penaltis', n: 'Onze metros', d: 'Final empatada. Cinco cobranças para cada lado, e uma delas é sua.', pos: 'ATA', min: 90, pl: [1, 1], lvl: [78, 78], t: ['Fluminense', 'Boca Juniors'], casa: true, serie: 1, m: [['Converter a sua cobrança', r => r.cobrou > 0], ['Vencer a disputa', r => r.pens && r.pens[0] > r.pens[1]], ['Vencer convertendo a sua, com 2 de vantagem', r => r.cobrou > 0 && r.pens && r.pens[0] - r.pens[1] > 1]] },
    { id: 'dez', n: 'Dez contra onze', d: 'Seu zagueiro foi expulso e o jogo está aberto. Alguém vai ter de correr por dois.', pos: 'VOL', min: 58, pl: [0, 0], lvl: [80, 78], t: ['São Paulo', 'River Plate'], casa: true, menos: 0, m: [naoPerde, vence, ['Vencer sem sofrer gol', r => v(r) > 0 && !r.score[1]]] },
    { id: 'zebra', n: 'Ninguém apostou', d: 'O time da casa veio da Série B. Do outro lado, um gigante da Europa.', pos: 'PD', min: 50, pl: [0, 0], lvl: [70, 82], t: ['Náutico', 'Real Madrid'], casa: true, m: [['Empatar', r => v(r) >= 0], vence, ['Vencer com gol seu', r => v(r) > 0 && eu(r) > 0]] },
    { id: 'diluvio', n: 'Dilúvio', d: 'O gramado virou piscina. A bola corre, o pé escorrega e o juiz mandou seguir.', pos: 'SA', min: 60, pl: [1, 1], lvl: [77, 77], t: ['Porto', 'Benfica'], casa: true, chuva: 1, m: [naoPerde, vence, ['Vencer com gol seu', r => v(r) > 0 && eu(r) > 0]] },
    { id: 'caldeirao', n: 'Caldeirão', d: 'Fora de casa, arquibancada cheia e um gol atrás. O empate já calaria todo mundo.', pos: 'PE', min: 60, pl: [0, 1], lvl: [78, 77], t: ['Atlético-MG', 'Boca Juniors'], casa: false, m: [['Empatar', r => v(r) >= 0], vence, ['Vencer participando de 2 gols', r => v(r) > 0 && eu(r) + pa(r) > 1]] },
    { id: 'trinca', n: 'A bola do jogo', d: 'Quem faz três leva a bola para casa. Você tem um tempo inteiro.', pos: 'ATA', min: 46, pl: [0, 0], lvl: [81, 76], t: ['Bayern de Munique', 'Borussia Dortmund'], casa: true, m: [['Marcar 1 gol', r => eu(r) > 0], ['Marcar 2 gols', r => eu(r) > 1], ['Marcar 3 gols', r => eu(r) > 2]] },
    { id: 'final', n: 'A última final', d: 'Um a um aos 75. Se ninguém resolver, vem a prorrogação, e depois os pênaltis.', pos: 'MC', min: 75, pl: [1, 1], lvl: [78, 83], t: ['Liverpool', 'Barcelona'], casa: null, mata: 1, m: [['Levar a decisão além dos 90', r => r.alem || v(r) > 0], ['Ser campeão', r => v(r) > 0 || r.pens && r.pens[0] > r.pens[1]], ['Ser campeão sem pênaltis', r => v(r) > 0]] },
    { id: 'milagre', n: 'Três atrás', d: 'Intervalo, três a zero e gente indo embora. Eles vão ouvir o resto pelo rádio.', pos: 'SA', min: 46, pl: [0, 3], lvl: [83, 76], t: ['Milan', 'Liverpool'], casa: null, m: [['Marcar 2 gols com o time', r => r.score[0] > 1], ['Empatar', r => v(r) >= 0], vence] }
  ];
  const medalhas = () => guardado(KM, {}), nota = (d, r) => d.m.reduce((q, [, f], i) => f(r) ? i + 1 : q, 0);
  /* o ouro exige o que os degraus de baixo pedem, então a maior meta cumprida é a que vale */
  const pontos = () => { const m = medalhas(); return L.reduce((s, d) => s + (m[d.id] || 0), 0); };
  /* ---------- desafio do dia: a data escolhe a situação, os clubes e a posição; igual para todos ---------- */
  const dia = (t = new Date()) => t.getFullYear() * 10000 + (t.getMonth() + 1) * 100 + t.getDate(), vesp = () => { const t = new Date(); t.setDate(t.getDate() - 1); return dia(t); };
  function doDia(n = dia()) {
    let s = Math.imul(n, 2654435761) >>> 0; const r = k => { s = (Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9) >>> 0; return s % k; }, bases = L.filter(d => !d.serie && !d.mata), b = bases[r(bases.length)], D = typeof DATA !== 'undefined' ? DATA : require('./data.js');
    const lg = ['A', 'ENG', 'ESP', 'ITA', 'GER', 'ARG'].filter(k => D.CLUBS.some(c => c.lg === k)), x = D.CLUBS.filter(c => c.lg === lg[r(lg.length)]), i = r(x.length), j = (i + 1 + r(x.length - 1)) % x.length, ataque = ['ATA', 'SA', 'PE', 'PD', 'MEI'], pos = ataque.includes(b.pos) && b.id !== 'garcom' ? ataque[r(5)] : b.pos;
    return { ...b, id: 'dia', dia: n, n: 'Desafio do dia', base: b.n, pos, t: [x[i].nome, x[j].nome], chuva: b.chuva || (r(4) === 0 ? 1 : 0) };
  }
  const diario = () => { const g = guardado(KD, { d: 0, m: 0, s: 0, r: 0 }), h = dia(); return { m: g.d === h ? g.m : 0, s: g.d === h || g.d === vesp() ? g.s : 0, r: g.r || 0 }; };
  function registra(d, q) {
    if (d.id === 'dia') { if (!q) return 0; const g = guardado(KD, { d: 0, m: 0, s: 0, r: 0 }), novo = g.d !== d.dia, s = novo ? g.d === vesp() ? g.s + 1 : 1 : g.s, antes = novo ? 0 : g.m; guarda(KD, { d: d.dia, m: Math.max(antes, q), s, r: Math.max(g.r || 0, s) }); return q > antes; }
    const m = medalhas(), sobe = q > (m[d.id] || 0); if (sobe) { m[d.id] = q; guarda(KM, m); } return sobe;
  }
  /* ---------- partida ---------- */
  const AT = { ATA: [84, 86, 76, 83, 45, 80], SA: [84, 84, 81, 85, 45, 76], PE: [88, 81, 79, 86, 45, 74], PD: [88, 81, 79, 86, 45, 74], MEI: [79, 80, 87, 85, 55, 74], MC: [79, 78, 85, 81, 74, 79], VOL: [80, 74, 81, 77, 83, 83], ZAG: [80, 60, 74, 68, 86, 85], GOL: [60, 30, 66, 45, 85, 80] };
  const attrs = p => Object.fromEntries(['rit', 'fin', 'pas', 'dri', 'def', 'fis'].map((k, i) => [k, (AT[p] || AT.MC)[i]]));
  const dur = d => Math.round(105 * 90 / Math.max(15, 90 - d.min)); /* o trecho inteiro dura perto de 1min45 de bola rolando */
  function monta(d, S) {
    const cl = n => S.clubs.find(c => c.nome === n), my = cl(d.t[0]) || S.clubs[0], opp = cl(d.t[1]) || S.clubs.find(c => c !== my), m = { k: 'F', comp: d.id === 'dia' ? 'Desafio do dia' : 'Desafio', fase: d.base || d.n, my, opp, home: d.casa !== false, big: true, grupo: true };
    return { S, m, direto: true, serie: !!d.serie, desafio: d, dur: dur(d), dif: .93, menos: d.menos, clima: { chuva: d.chuva || 0, casa: d.casa, pub: .95, calma: .7, txt: [] }, eng: { casa: d.casa, mata: !!(d.mata || d.serie), prorr: !!d.mata, imped: true, var: false, form: [DATA.forma(my), DATA.forma(opp)], pos: d.pos, num: S.num, alt: S.alt, attrs: attrs(d.pos), lvl: d.lvl, start: d.min, score: [...d.pl], userPen: true, rafa: null, tal: [], rival: null } };
  }
  return { L, MED, medalhas, nota, pontos, doDia, diario, registra, monta, dur, dia };
})();
if (typeof module !== 'undefined') module.exports = Desafio;
