/* Entrosamento: quem joga com você passa a entender as suas jogadas. S.entr = { c: clube, l: { nome: 0 a 100 } }.
   No motor, p.en (0 a 1) deixa os passes entre vocês mais certos e as corridas dele mais frequentes quando a bola está com você. Trocar de clube zera tudo. */
const Entrosa = (() => {
  const EL = () => typeof Elenco !== 'undefined' ? Elenco : require('./elenco.js'), EG = () => typeof Engine !== 'undefined' ? Engine : require('./engine.js'), D = () => typeof DATA !== 'undefined' ? DATA : require('./data.js'), cr = () => typeof Career !== 'undefined' ? Career : require('./career.js');
  const lim = v => Math.max(0, Math.min(100, v));
  const de = S => { if (!S.entr || S.entr.c !== S.clubId) S.entr = { c: S.clubId, l: {} }; return S.entr.l; }, zera = S => { S.entr = null; return de(S); };
  const amigo = S => lim(30 + S.r.amigo * .65);
  /* titulares do seu clube, menos quem perde a vaga para você */
  function onze(S) { const c = cr().club(S), l = EL().de(c); if (l.length < 11) return []; const k = EG().vagaDe(S.pos, EG().FORMAS[D().forma(c)]).k; return l.slice(0, 11).filter((j, i) => i !== k).map(j => j.nome); }
  const media = S => { const l = de(S), o = onze(S); return o.length ? o.reduce((a, n) => a + (l[n] || 0), 0) / o.length : Math.min(100, (S.stats.j || 0) * 3); };
  const NIVEL = [[15, 'Vocês ainda estão se conhecendo'], [38, 'Começando a se entender'], [62, 'O time já sabe onde você quer a bola'], [82, 'Entrosamento de quem joga junto há anos'], [101, 'Vocês se acham de olhos fechados']], nivel = v => NIVEL.find(x => v < x[0])[1];
  /* em campo */
  function veste(S, m, ps, u) { if (!m || m.k === 'W' || !S.r) return; const l = de(S), md = media(S); for (const p of ps) if (p.team === 0 && p !== u) p.en = (p.rafa ? amigo(S) : p.nome ? l[p.nome] || 0 : md) / 100; }
  /* depois do jogo: cada titular aprende um pouco, e mais quem trocou passes com você */
  function passo(S, m, res) {
    if (m.k === 'W') return null; const l = de(S), a = media(S), com = res.st.com || {}; if (!res.min) { for (const n in l) l[n] = Math.max(0, l[n] - .7); return null; }
    const o = new Set([...onze(S), ...Object.keys(com)]); for (const n of o) if (n) { const v = l[n] || 0, p = res.st.com ? Math.min(6, (com[n] || 0) * .9) : 2; l[n] = +lim(v + (3 * res.min / 90 + p) * (1 - v / 125)).toFixed(1); }
    for (const n in l) if (!o.has(n) && (l[n] -= .4) < 1) delete l[n]; const b = media(S), i = [38, 62, 82].find(x => a < x && b >= x); return i ? `Entrosamento em alta: ${nivel(b).replace(/^./, q => q.toLowerCase())}` : null;
  }
  const barra = v => `<span class="bar en" role="img" aria-label="Entrosamento ${Math.round(v)} de 100"><i class="${v < 30 ? 'lo' : ''}" style="width:${Math.round(v)}%"></i></span>`;
  /* resumo da tela do elenco */
  const resumo = S => { const v = media(S), t = Object.entries(de(S)).filter(x => onze(S).includes(x[0])).sort((a, b) => b[1] - a[1])[0]; return `<section class="sec entr"><h3>Entrosamento</h3><p><b class="nums">${Math.round(v)}</b> ${nivel(v)}.</p>${barra(v)}<p class="mut">${t && t[1] > 12 ? `Quem mais entende você: ${t[0]}. ` : ''}Cresce a cada jogo juntos e a cada passe certo entre vocês. Os passes ficam mais certos e os colegas correm na hora certa. Se você trocar de clube, recomeça do zero.</p></section>`; };

  function cenas({ urg }) {
    const ok = S => !S.out && !S.wc && S.week > 1;
    urg('enCego', 'ct', 'capitao', S => ok(S) && media(S) >= 62, c => [
      `*: Fim do treino. Rubens amarra um colete nos olhos e pede a bola.`, `K i: Passa. Eu digo onde você está só pelo som da chuteira.`, `*: Você passa. Ele devolve no seu pé, de primeira, sem ver nada.`, `K f: Quanto tempo a gente levou para isso? Um ano?`, '?'], [
      { t: 'Trocar de lugar com ele', diz: 'Agora eu. Amarra direito.', fx: { vestiario: 9, moral: 4 }, r: c => [`*: Você erra a primeira. Acerta as nove seguintes. O grupo inteiro para para ver.`] },
      { t: '"Isso ninguém compra."', e: 't', fx: { vestiario: 6, ego: -4, moral: 5 }, r: c => [`K s: Lembra disso quando chegar proposta. Em outro lugar, você começa a contar do um.`] },
      { t: 'Andar sem fazer barulho', diz: 'E agora? Onde eu estou?', e: 'r', fx: { vestiario: 7, moral: 6 }, r: c => [`K r: Na malandragem. Dá para sentir o cheiro.`] }], { tempo: 12, traje: 'agasalho' });
    urg('enNovo', 'refeitorio', 'capitao', S => ok(S) && (S.mem.clubes || 1) > 1 && media(S) < 14 && S.week > 2, c => [
      `*: Clube novo. No treino, você tocou onde sempre tocava. Não havia ninguém lá.`, `K p: No seu antigo time tinha alguém correndo ali, não tinha?`, `E t: Tinha. Eu nem precisava olhar.`, `K s: Aqui ninguém sabe ainda. Você vai ter que contar.`, '?'], [
      { t: 'Chamar o ataque para jantar', diz: 'Hoje à noite. Eu pago, e levo o guardanapo para desenhar.', fx: { vestiario: 9, dinheiro: -2 }, do: S => { const l = de(S); for (const n of onze(S)) l[n] = (l[n] || 0) + 8; }, r: c => [`*: Três guardanapos riscados, uma discussão sobre escanteio e a conta mais cara do mês.`, `K f: Funcionou. Amanhã alguém vai estar lá.`] },
      { t: 'Ficar depois do treino com eles', diz: 'Me dá quinze minutos com os dois pontas.', fx: { vestiario: 5, tecnico: 5, energia: -6 }, do: S => { const l = de(S); for (const n of onze(S)) l[n] = (l[n] || 0) + 6; }, r: c => [`*: Quinze viram quarenta. No último lance, a bola chega antes do pedido.`] },
      { t: '"Eles que se acostumem."', e: 'e', fx: { ego: 7, vestiario: -7 }, r: c => [`K e: São dez para se acostumar com um. Faz a conta ao contrário.`] }], { tempo: 12, traje: 'agasalho' });
  }
  return { de, zera, media, nivel, amigo, onze, veste, passo, barra, resumo, cenas };
})();
if (typeof module !== 'undefined') module.exports = Entrosa;
