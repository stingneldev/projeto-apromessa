/* Pedidos da comissão: a cada jogo, um principal e um bônus. Cada um sabe se já foi cumprido e, quando dá, quanto falta.
   fim: só se decide no apito final. n: [feito, meta] para mostrar o andamento. */
const Pedidos = (() => {
  const conta = (t, f, n) => ({ t, ok: (s, x) => f(s, x) >= n, n: (s, x) => [Math.min(f(s, x), n), n] }), fim = (t, ok) => ({ t, ok, fim: 1 });
  const rec = s => s.tackles + s.inter, gol = s => s.goals, ass = s => s.assists, par = s => s.goals + s.assists;
  const P = {
    gol1: conta('Marcar um gol', gol, 1), gol2: conta('Marcar dois gols', gol, 2), ass1: conta('Dar uma assistência', ass, 1), part: conta('Participar de um gol', par, 1), part2: conta('Participar de dois gols', par, 2),
    alvo1: conta('Acertar um chute no alvo', s => s.sot, 1), alvo2: conta('Acertar 2 chutes no alvo', s => s.sot, 2), alvo3: conta('Acertar 3 chutes no alvo', s => s.sot, 3), chuta2: conta('Finalizar 2 vezes', s => s.shots, 2), chuta4: conta('Finalizar 4 vezes', s => s.shots, 4),
    pas5: conta('Acertar 5 passes', s => s.passOk, 5), pas8: conta('Acertar 8 passes', s => s.passOk, 8), pas12: conta('Acertar 12 passes', s => s.passOk, 12), rec1: conta('Recuperar uma bola', rec, 1), rec2: conta('Recuperar 2 bolas', rec, 2), rec3: conta('Recuperar 3 bolas', rec, 3), rec5: conta('Recuperar 5 bolas', rec, 5), des2: conta('Ganhar 2 divididas', s => s.tackles, 2), int1: conta('Interceptar um passe', s => s.inter, 1), int2: conta('Interceptar 2 passes', s => s.inter, 2),
    def2: conta('Fazer 2 defesas', s => s.saves, 2), def4: conta('Fazer 4 defesas', s => s.saves, 4),
    zero: fim('Não sofrer gol', (s, x) => x[1] === 0), um: fim('Não sofrer mais de um gol', (s, x) => x[1] < 2), semc: fim('Não levar cartão', s => !s.yellow && !s.red), vence: fim('Vencer o jogo', (s, x) => x[0] > x[1]), naop: fim('Não perder o jogo', (s, x) => x[0] >= x[1]), dois: fim('Ajudar o time a fazer 2 gols', (s, x) => x[0] > 1), venc2: fim('Vencer por dois gols ou mais', (s, x) => x[0] - x[1] > 1),
    cert: fim('Acertar 6 em cada 10 passes', s => s.passes > 3 && s.passOk / s.passes >= .6), cert2: fim('Acertar 7 em cada 10 passes', s => s.passes > 3 && s.passOk / s.passes >= .7)
  };
  const ZAGA = ['rec3 um rec5 des2 int2 zero', 'pas8 semc zero int1 naop cert vence des2'], LADO = ['rec2 pas8 um rec3 ass1 int1', 'part semc cert vence zero des2 chuta2'], VOLA = ['rec3 pas8 des2 int2 pas12 rec5', 'semc cert2 um ass1 vence alvo1 naop'], MEIO = ['pas8 part pas12 ass1 alvo2 rec2', 'cert2 rec1 dois vence chuta2 semc alvo1 int1'], PONTA = ['part alvo2 ass1 gol1 pas8 chuta2', 'dois rec2 vence part2 cert chuta4 semc pas5'], ATAQ = ['gol1 alvo2 part gol1 alvo3 chuta4', 'gol2 ass1 vence pas5 rec1 dois part2 venc2'];
  const POS = { GOL: ['def2 um zero def4', 'pas5 naop vence cert zero venc2'], ZAG: ZAGA, LD: LADO, LE: LADO, VOL: VOLA, MC: VOLA, MEI: MEIO, MD: PONTA, ME: PONTA, PD: PONTA, PE: PONTA, SA: ATAQ, ATA: ATAQ };
  /* quem entra no fim do jogo recebe pedidos que cabem no tempo que tem */
  const CURTO = { GOL: ['um naop', 'pas5 semc'], def: ['rec1 int1 semc', 'pas5 naop'], ata: ['alvo1 chuta2 pas5', 'naop part semc'] };
  const QUEM = ['A comissão quer', 'O treinador pediu', 'O auxiliar anotou'];
  /* o mesmo jogo sempre devolve os mesmos pedidos, sem repetir os do jogo anterior */
  function doJogo(S, r) { const k = S.season * 11 + S.results.length + (S.wc ? S.wc.i : 0), curto = r === 'reserva-fim', l = curto ? CURTO[S.pos === 'GOL' ? 'GOL' : ['ZAG', 'LD', 'LE', 'VOL'].includes(S.pos) ? 'def' : 'ata'] : POS[S.pos], a = l[0].split(' '), b = l[1].split(' '), p = a[k % a.length]; let q = b[(k * 3 + S.season) % b.length]; if (q === p) q = b[(k * 3 + S.season + 1) % b.length]; const f = (id, bonus) => ({ id, bonus, ...P[id] }); return { quem: QUEM[k % 3], l: [f(p, 0), f(q, 1)] }; }
  const anda = (p, st, x) => p.fim ? '' : p.n(st, x).join(' de ') + (p.u ? ' ' + p.u : '');
  /* principal vale a confiança da comissão; o bônus só soma */
  const efeito = r => { const fx = { tecnico: (r[0] ? 3 : -1) + (r[1] ? 2 : 0) }; if (r[1]) fx.moral = 2; return fx; };
  return { P, POS, CURTO, doJogo, anda, efeito };
})();
if (typeof module !== 'undefined') module.exports = Pedidos;
