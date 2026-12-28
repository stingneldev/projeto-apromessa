/* Ego: de -100 (apagado) a 100 (estrela). Nenhuma faixa é só boa ou só ruim. Muda atributos, quantas bolas chegam em você, quem bate o pênalti,
   patrocínios, propostas e o tamanho da reação a cada jogo. Sobe com gols e holofote, desce com família, elenco e atuação ruim. */
const Ego = (() => {
  const C = () => typeof Career !== 'undefined' ? Career : require('./career.js'), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  /* at: atributos em campo · bola: quanto os companheiros procuram você · marca: valor do patrocínio · sal: salário oferecido · eco: reação da torcida e da mídia · dor: queda de moral em jogo ruim */
  const F = [
    { id: 'apagado', n: 'Apagado', nF: 'Apagada', ate: -40, at: { pas: 1, def: 1, fin: -3, dri: -2 }, bola: .1, marca: .85, sal: .92, eco: .75, dor: 1.2, bom: ['Passe e defesa um pouco melhores', 'O vestiário gosta de você'], mau: ['Finaliza e dribla sem confiança', 'Outro jogador bate os pênaltis', 'Marcas e clubes oferecem menos'] },
    { id: 'humilde', n: 'Humilde', nF: 'Humilde', ate: -12, at: { pas: 2, def: 1, fin: -1 }, bola: .18, marca: .95, sal: 1, eco: .9, dor: .9, bom: ['Os companheiros procuram mais você', 'Passe e defesa melhores', 'O vestiário melhora a cada jogo'], mau: ['Finalização um pouco menor', 'Menos destaque na mídia'] },
    { id: 'equilibrio', n: 'Equilibrado', nF: 'Equilibrada', ate: 24, at: { pas: 1, fin: 1 }, bola: .08, marca: 1, sal: 1, eco: 1, dor: .6, bom: ['Um jogo ruim abala pouco a sua moral', 'Passe e finalização um pouco melhores'], mau: ['Nenhum risco, mas também nenhum grande bônus'] },
    { id: 'confiante', n: 'Confiante', nF: 'Confiante', ate: 54, at: { fin: 2, dri: 2, pas: -1 }, bola: 0, marca: 1.15, sal: 1.05, eco: 1.2, dor: 1.1, bom: ['Finalização e drible melhores', 'Você bate os pênaltis', 'Patrocínios pagam 15% a mais'], mau: ['Passe um pouco menor', 'Ficar no banco irrita você e a comissão'] },
    { id: 'estrela', n: 'Estrela', nF: 'Estrela', ate: 101, at: { fin: 4, dri: 3, pas: -3, def: -2 }, bola: -.24, marca: 1.35, sal: 1.12, eco: 1.45, dor: 1.6, bom: ['Finalização e drible muito melhores', 'Você bate todos os pênaltis', 'Patrocínios pagam 35% a mais'], mau: ['Os companheiros passam menos a bola para você', 'Derrotas pesam no vestiário', 'Jogo ruim derruba a moral e a torcida cobra em dobro'] }
  ];
  const v = S => clamp(Math.round((S.r || {}).ego || 0), -100, 100), idx = S => F.findIndex(f => v(S) <= f.ate), faixa = S => F[idx(S)], nome = (S, f = faixa(S)) => S.gen === 'f' ? f.nF : f.n;
  /* com o grupo ao seu lado, a estrela é aceita e volta a receber a bola */
  const aceita = S => S.r.vestiario >= 65, bolas = S => { const b = faixa(S).bola; return b < 0 && aceita(S) ? 0 : b; };
  const penalti = S => { const i = idx(S); return i === 0 ? false : i === 4 || i === 3 && S.r.vestiario >= 30 || S.r.tecnico >= 45 || S.pos === 'ATA' || S.pos === 'SA'; };
  /* clube gigante não leva quem racha o elenco */
  const assusta = S => idx(S) === 4 && S.r.vestiario < 35;
  /* ajusta a reação ao jogo. fx entra como a carreira calculou e sai com o peso do ego */
  function reage(S, fx, res, won, lost) { const f = faixa(S), i = idx(S), o = { ...fx }; o.torcida = Math.round((o.torcida || 0) * f.eco); if (o.fama > 0) o.fama *= f.eco; if (o.moral < 0) o.moral = Math.round(o.moral * f.dor); if (i <= 1) o.vestiario = (o.vestiario || 0) + 1; if (i === 4 && lost) o.vestiario = (o.vestiario || 0) - 3; return o; }
  /* quanto o ego anda depois do jogo, e por quê */
  function anda(S, res, x) {
    const p = [], add = (n, t) => { if (n) p.push([n, t]); }; let i0 = idx(S);
    if (x.jogou) {
      const g = res.st.goals, r = res.rating; add(Math.min(6, g * 2), g > 1 ? `${g} gols` : 'seu gol'); add(r >= 8 ? 3 : r >= 7.3 ? 1 : r < 5.8 ? -4 : r < 6.3 ? -2 : 0, r >= 7.3 ? 'nota alta' : 'nota baixa'); if (x.big && x.won) add(2, 'vitória em jogo grande'); if (x.duelo) add(x.duelo === 'v' ? 2 : x.duelo === 'p' ? -3 : 0, x.duelo === 'v' ? 'venceu o Nando' : 'perdeu para o Nando'); if (x.lost && !g) add(-1, 'derrota');
    } else if (!S.out && !S.sus1 && v(S) > -30) add(-2, 'ficou fora do jogo');
    if (v(S) > 10 && S.r.familia >= 55) add(-1, 'os pés no chão de casa'); if (v(S) > 35 && S.r.vestiario >= 60) add(-1, 'o grupo por perto'); if (v(S) < -20) add(1, 'o tempo');
    const n = clamp(p.reduce((a, q) => a + q[0], 0), -7, 7); S.r.ego = clamp((S.r.ego || 0) + n, -100, 100); S.egoU = { n, p: p.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])).slice(0, 2).map(q => q[1]) }; const i1 = idx(S); return i1 !== i0 ? `Seu ego ${i1 > i0 ? 'subiu' : 'baixou'}: agora você é ${nome(S).toLowerCase()}` : '';
  }
  const AT = { rit: 'Ritmo', fin: 'Finalização', pas: 'Passe', dri: 'Drible', def: 'Defesa', fis: 'Físico' };
  function painel(S) {
    const f = faixa(S), i = idx(S), u = S.egoU, x = (v(S) + 100) / 2, mau = f.mau.map(t => i === 4 && aceita(S) && /passam menos/.test(t) ? 'O grupo aceita você por enquanto: se o vestiário cair, as bolas somem' : t);
    return `<section class="sec egob"><h3>Ego</h3><p class="egon"><b>${nome(S)}</b><span class="nums">${v(S) > 0 ? '+' : ''}${v(S)}</span></p><div class="egot" role="img" aria-label="Ego em ${v(S)}, de -100 a 100: ${nome(S)}">${F.map((q, k) => `<i style="flex:${(k ? Math.min(100, q.ate) - F[k - 1].ate : q.ate + 100)}"${k === i ? ' class="at"' : ''}></i>`).join('')}<u style="left:${x}%"></u></div><p class="egol"><span>${S.gen === 'f' ? 'Apagada' : 'Apagado'}</span><span>Estrela</span></p>
<ul class="egos">${f.bom.map(t => `<li class="b">${t}</li>`).join('')}${mau.map(t => `<li class="m">${t}</li>`).join('')}</ul><p class="mut nums">${Object.entries(f.at).map(([k, n]) => `${AT[k]} ${n > 0 ? '+' : ''}${n}`).join(' · ')}</p>${u && u.n ? `<p class="mut">Último jogo: ${u.n > 0 ? '+' : ''}${u.n} (${u.p.join(', ')}).</p>` : ''}<p class="mut">Gols, elogios e publicidade aumentam. Tempo com a família e com o elenco diminui.</p></section>`;
  }
  return { F, v, idx, faixa, nome, bolas, penalti, assusta, reage, anda, painel, aceita };
})();
if (typeof module !== 'undefined') module.exports = Ego;
