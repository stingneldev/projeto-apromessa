/* Pré-temporada: três semanas entre a renovação e a estreia, a partir do segundo ano. Em cada uma você escolhe o foco do trabalho e joga um amistoso;
   no fim, o treinador compara você com quem disputa a mesma vaga.
   S.pre = { y, s: semana 0..2, foco: feito nesta semana, eu, ele (0 a 100), nome, opp: [ids], res: [{o, s, n, g}] }. S.mem.pt = { y, v }: o que ficou para as primeiras rodadas. */
const Pretemp = (() => {
  const cr = () => typeof Career !== 'undefined' ? Career : require('./career.js'), ct = () => typeof Contrato !== 'undefined' ? Contrato : require('./contrato.js'), en = () => typeof Entrosa !== 'undefined' ? Entrosa : require('./entrosa.js'), el = () => typeof Elenco !== 'undefined' ? Elenco : require('./elenco.js');
  const rnd = (a, b) => a + Math.random() * (b - a), lim = v => Math.max(0, Math.min(100, v));
  const FOCO = {
    fisico: { n: 'Trabalho físico', d: 'Corridas, areia e subida de morro. Ritmo e físico sobem, e você chega à estreia com mais fôlego', feito: 'Você correu mais do que falou.' },
    tecnico: { n: 'Trabalho técnico', d: 'Bola o dia inteiro. Sobem os dois atributos que mais contam na sua posição', feito: 'A bola quase não saiu do seu pé.' },
    grupo: { n: 'Entrosamento', d: 'Jogadas com os titulares e tempo com o grupo. O entrosamento e o vestiário sobem', feito: 'O time já sabe onde você quer a bola.' },
    vaga: { n: 'Disputar a vaga', d: 'Treinar ao lado do seu concorrente e mostrar serviço. É o que mais pesa para o treinador', feito: 'O treinador anotou os dois nomes. O seu veio primeiro.' }
  };
  const FASE = ['Semana 1: a apresentação', 'Semana 2: a viagem', 'Semana 3: o ensaio geral'];
  function abre(S) {
    const C = cr(), c = C.club(S), v = ct().vaga(S, { my: c }), o = C.ovr(S), L = C.LEAGUES, eu = L[c.lg].cont === 'EU', l = S.clubs.filter(q => q.id !== c.id && L[q.lg] && !!q.fem === !!c.fem), perto = (alvo, f, fora) => l.filter(q => !fora.includes(q.id) && f(q)).map(q => [q, Math.abs(q.lvl - alvo) + rnd(0, 5)]).sort((a, b) => a[1] - b[1]).map(x => x[0])[0];
    const mesma = q => (L[q.lg].cont === 'EU') === eu, a = perto(c.lvl - 9, q => mesma(q) && q.lg !== c.lg, []) || l[0], b = perto(c.lvl - 1, q => q.lg !== c.lg, [a.id]) || l[1], d = perto(c.lvl + 3, q => q.lg !== c.lg && q.lg !== b.lg, [a.id, b.id]) || l[2];
    S.pre = { y: S.year, s: 0, foco: null, eu: lim(46 + Math.max(-14, Math.min(14, (o - c.lvl) * 1.5))), ele: lim(50 + rnd(-4, 9)), nome: v.nome, opp: [a.id, b.id, d.id], res: [] }; S.fila = S.fila || []; S.fila.push('ptIda'); return S.pre;
  }
  /* quem chegou nas trocas do ano, com o nome de verdade */
  function novos(S) { const c = cr().club(S), l = el().de(c); return [...new Set((S.trocas || []).slice(-24).flatMap(([a, i, b, j]) => [a === c.id ? i : -1, b === c.id ? j : -1]))].filter(i => i >= 0 && l[i]).map(i => l[i].nome).slice(-3); }
  function treina(S, k) {
    const C = cr(), p = S.pre; if (!p || p.foco || !FOCO[k]) return []; p.foco = k; const W = C.POS[S.pos].w, top = Object.keys(W).sort((a, b) => W[b] - W[a]).slice(0, 2), jovem = S.age < 24 ? 1.3 : S.age < 30 ? 1 : .6, sobe = (a, v) => { S.attrs[a] = Math.min(97, S.attrs[a] + v * jovem * Math.max(.15, (97 - S.attrs[a]) / 38)); };
    if (k === 'fisico') { sobe('fis', 1); sobe('rit', .8); S.mem.ptGas = (S.mem.ptGas || 0) + 1; p.eu = lim(p.eu + 2); return C.fx(S, { energia: -14, tecnico: 2 }); }
    if (k === 'tecnico') { top.forEach(a => sobe(a, 1)); p.eu = lim(p.eu + 3); return C.fx(S, { energia: -9, tecnico: 2 }); }
    if (k === 'grupo') { const l = en().de(S); for (const n of en().onze(S)) l[n] = Math.min(100, (l[n] || 0) + 9); p.eu = lim(p.eu + 1); return C.fx(S, { energia: -6, vestiario: 7, moral: 2 }); }
    p.eu = lim(p.eu + rnd(5, 9)); p.ele = lim(p.ele + rnd(-3, 3)); return C.fx(S, { energia: -12, tecnico: 4, vestiario: -2 });
  }
  function jogo(S) { const C = cr(), p = S.pre, my = C.club(S), opp = C.club(S, p.opp[p.s]); return { k: 'F', comp: 'Amistoso', fase: `Pré-temporada, jogo ${p.s + 1} de 3`, my, opp, home: p.s !== 1, big: false, grupo: true }; }
  /* depois do amistoso: não conta para as estatísticas, só para a disputa */
  function fecha(S, res) {
    const C = cr(), p = S.pre, n = res.rating || 6; p.res.push({ o: C.club(S, p.opp[p.s]).nome, s: res.score, n: +n.toFixed(1), g: res.st.goals, a: res.st.assists }); p.eu = lim(p.eu + (n - 6.6) * 5 + res.st.goals * 2.5 + res.st.assists * 1.5); p.ele = lim(p.ele + rnd(-3, 13));
    C.fx(S, { energia: -7, moral: res.score[0] > res.score[1] ? 2 : -1 }); if (typeof Entrosa !== 'undefined' && res.st.com) Entrosa.passo(S, { k: 'L' }, res); p.s++; p.foco = null; if (p.s === 1) S.fila.push('ptRival'); if (p.s === 2) S.fila.push('ptTrote'); return p.s > 2;
  }
  function conclui(S) { const p = S.pre, d = p.eu - p.ele, v = Math.max(-7, Math.min(9, d / 4)); S.mem.pt = { y: S.year, v: +v.toFixed(1) }; cr().fx(S, { tecnico: Math.round(v / 2), energia: Math.max(0, 82 + Math.min(3, S.mem.ptGas || 0) * 5 - S.r.energia) }); S.mem.ptGas = 0; S.pre = null; return { v, d }; }
  /* o efeito na briga pela vaga vai sumindo até a oitava rodada */
  const peso = S => S.mem.pt && S.mem.pt.y === S.year ? S.mem.pt.v * Math.max(0, 1 - (S.stats.j || 0) / 8) : 0;
  /* resolve o que falta sem abrir o campo */
  function auto(S, k) { while (S.pre && S.pre.s < 3) { if (!S.pre.foco) treina(S, k || ['fisico', 'grupo', 'vaga'][S.pre.s]); const m = jogo(S); fecha(S, cr().quick(S, m, 'reserva')); } return conclui(S); }

  /* ---------- tela ---------- */
  function tela(S, u, joga) {
    const C = cr(), p = S.pre, esc = Art.esc, m = p.s < 3 ? jogo(S) : null, d = p.eu - p.ele, nome = esc(p.nome), nv = novos(S), bar = (n, v, eu) => `<div class="${eu ? 'eu' : ''}"><span>${n}</span><span class="bar"><i class="${v < 30 ? 'lo' : ''}" style="width:${Math.round(v)}%"></i></span><b class="nums">${Math.round(v)}</b></div>`;
    const como = d > 14 ? 'A vaga está nas suas mãos.' : d > 3 ? 'Você está na frente, por pouco.' : d > -4 ? 'Os dois estão empatados.' : d > -15 ? 'Ele está na frente. Ainda dá tempo.' : 'Ele abriu vantagem. Só um grande amistoso muda isso.';
    u.tela(`<section class="wrap pos pret"><header><h1>Pré-temporada ${S.year}</h1><p class="mut">${esc(C.club(S).nome)}. ${m ? FASE[p.s] : 'Última conversa antes da estreia'}.</p><ol class="ptp" aria-label="Semanas">${FASE.map((f, i) => `<li class="${i < p.s ? 'ok' : i === p.s ? 'on' : ''}"><b>${i + 1}</b>${f.split(': ')[1].replace(/^./, q => q.toUpperCase())}</li>`).join('')}</ol></header>
<div class="sem"><div>${m ? p.foco ? `<section><h2>${FOCO[p.foco].n}</h2><p style="margin:8px 0 4px">${FOCO[p.foco].feito}</p>${p.fx || ''}<div class="ptj"><i>${Art.crest(m.my)}</i><div><b>${esc(m.my.nome)} x ${esc(m.opp.nome)}</b><span class="mut">Amistoso, ${m.home ? 'em casa' : 'fora de casa'}. Você joga o segundo tempo</span></div><i>${Art.crest(m.opp)}</i></div><div class="row"><button class="pri" id="ptJ">Jogar o amistoso</button><button id="ptS">Simular</button></div></section>` : `<section><h2>O que você quer trabalhar esta semana?</h2><div class="trei ptf">${Object.entries(FOCO).map(([k, f]) => `<button type="button" data-pt="${k}"><span><b>${f.n}</b><small>${f.d}</small></span></button>`).join('')}</div></section>` : `<section><h2>${d > 3 ? 'O treinador escolheu você' : d > -4 ? 'O treinador ainda não decidiu' : 'O treinador começa com o outro'}</h2><p style="margin:8px 0 18px">${d > 3 ? 'A vaga começa sua. Ela se confirma nas primeiras rodadas.' : d > -4 ? 'As primeiras rodadas vão resolver a disputa.' : `Hoje a vaga é de ${nome.replace(/^o outro jogador da posição/, 'outro jogador')}. Os treinos e os minutos em campo podem mudar isso.`}</p><button class="pri" id="ptF">Começar a temporada</button></section>`}
${p.res.length ? `<section class="sec"><h3>Amistosos</h3><ul class="lista nums">${p.res.map(r => `<li><span>${esc(r.o)}</span><b>${r.s[0]} a ${r.s[1]} · nota ${String(r.n.toFixed(1)).replace('.', ',')}${r.g ? ` · ${r.g} ${r.g > 1 ? 'gols' : 'gol'}` : ''}</b></li>`).join('')}</ul></section>` : ''}</div>
<aside><section><h3>A disputa pela vaga</h3><div class="med ptd">${bar(esc(S.apelido), p.eu, 1)}${bar(nome.replace(/^o outro/, 'O outro'), p.ele)}</div><p class="mut" style="margin-top:8px">${como}</p></section><section class="sec"><h3>Como você está</h3><div class="med">${bar('Energia', S.r.energia)}${bar('Vestiário', S.r.vestiario)}${bar('Entrosamento', en().media(S))}</div></section>${nv.length ? `<section class="sec"><h3>Chegaram ao clube</h3><ul class="lista">${nv.map(n => `<li><b>${esc(n)}</b></li>`).join('')}</ul></section>` : ''}${m ? '<p style="margin-top:18px"><button type="button" class="fraco" id="ptP">Pular a pré-temporada</button></p>' : ''}</aside></div></section>`);
    const volta = () => { u.save(); u.flow(); };
    u.on('[data-pt]', e => { const l = treina(S, e.currentTarget.dataset.pt); p.fx = u.fxs(l); Som.toca('confirma'); volta(); }); u.on('#ptJ', () => joga(m, r => { fecha(S, r); volta(); })); u.on('#ptS', () => { fecha(S, C.quick(S, m, 'reserva')); volta(); });
    u.on('#ptP', () => { auto(S); S.fila = []; S.phase = 'event'; u.toast('Pré-temporada feita pela comissão.'); volta(); }); u.on('#ptF', () => { conclui(S); S.phase = 'event'; volta(); }); u.top();
  }

  /* ---------- cenas: uma por semana, três versões de cada; depois disso, a tela segue sem cena ---------- */
  function cenas({ ev }) {
    const nunca = () => false, ag = { traje: 'agasalho', tempo: 9 };
    ev('ptIda', 'ct', 'capitao', nunca, c => [`> gente elenco`, `*: Primeiro dia. Todo mundo voltou das férias com o mesmo bronzeado e desculpas diferentes.`, `C r: Eu treinei! Todo dia! Mentalmente!`, `K e: A balança está ali, Caio. Ela também treinou.`, '?'], [
      { t: 'Subir na balança primeiro', diz: 'Vai, começa por mim.', e: 'b', fx: { tecnico: 4, vestiario: 3 }, r: c => [`K s: Dois quilos a menos. Quem é você?`, `C t: Alguém que não tem avó.`] },
      { t: 'Esconder a balança', diz: 'Que balança?', e: 'i', fx: { vestiario: 8, tecnico: -2 }, r: c => [`*: Ela aparece três dias depois, no telhado. Ninguém viu nada.`] },
      { t: 'Já sair correndo', diz: 'Conversem aí. Eu vou dar a primeira volta.', fx: { tecnico: 3, energia: -5, moral: 4 }, r: c => [`*: Na terceira volta, tem dez atrás de você.`] }], ag);
    ev('ptIda2', 'academia', 'capitao', nunca, c => [`*: Seis da manhã. A academia ainda cheira a tinta nova.`, `K p: Este ano eles trocaram tudo. Até o relógio.`, `E: O que tem o relógio?`, `K i: Agora ele marca quem chega atrasado, com foto.`, '?'], [
      { t: 'Olhar a sua foto do ano passado', diz: 'Deixa eu ver a minha.', e: 'r', fx: { vestiario: 6, ego: -3 }, r: c => [`*: Cabelo amassado, um tênis de cada cor. Vira figurinha no grupo do time.`] },
      { t: 'Combinar uma aposta', diz: 'Quem atrasar primeiro paga o almoço do mês.', fx: { vestiario: 6, moral: 3 }, r: c => [`K r: Fechado. O Caio já pode ir juntando dinheiro.`] },
      { t: 'Pedir a chave da academia', diz: 'Me dá uma cópia da chave. Eu chego antes do relógio.', e: 'e', fx: { tecnico: 6, energia: -4, ego: 2 }, r: c => [`K s: Você está falando sério.`, `K f: Está. Toma.`] }], ag);
    ev('ptIda3', 'refeitorio', 'jovem', nunca, c => [`> gente elenco`, `J p: Todo ano é assim? Discurso, teste, macarrão sem sal?`, `E f: O macarrão melhorou. Antes ele vinha com o sal separado, para dar vontade.`, `J s: Como você aguenta?`, '?'], [
      { t: '"Eu gosto do cheiro da grama no primeiro dia."', e: 'c', fx: { moral: 7, vestiario: 3 }, r: c => [`J f: …Agora eu vou reparar.`] },
      { t: 'Dividir um segredo', diz: 'Tem um pote de tempero atrás do filtro de água.', e: 'i', fx: { vestiario: 7 }, r: c => [`*: No jantar, a mesa inteira olha para o filtro de água.`] },
      { t: '"Você aguenta ou volta para casa."', e: 'e', mudo: 1, fx: { ego: 4, tecnico: 3, vestiario: -3 }, r: c => [`J t: Certo. Passa o macarrão.`] }], ag);
    ev('ptRival', 'aeroporto', 'capitao', nunca, c => [`*: Embarque da delegação. Na lista de quartos, o seu nome aparece ao lado do nome de quem quer a sua vaga.`, `K i: Eu não fiz a lista. Eu só achei graça.`, `E s: Dez dias?`, `K: Onze. Conta o voo.`, '?'], [
      { t: 'Puxar conversa no avião', diz: 'Janela ou corredor? Escolhe. Só não escolhe a minha posição.', e: 'r', fx: { vestiario: 7, ego: -3 }, r: c => [`*: Ele ri. Vocês passam o voo desenhando jogadas em que os dois cabem.`] },
      { t: 'Pôr as cartas na mesa', diz: 'A vaga é minha. No resto, a gente se dá bem.', e: 'e', fx: { moral: 5, ego: 4 }, do: S => { if (S.pre) S.pre.eu = lim(S.pre.eu + 4); }, r: c => [`*: Ele estende a mão. "Então ganha de mim." O aperto dura um pouco mais do que devia.`] },
      { t: 'Trocar de quarto', diz: 'Alguém troca comigo? Eu dou a sobremesa.', fx: { energia: 5, vestiario: -3 }, r: c => [`C f: Pela sobremesa eu durmo até no corredor.`] }], ag);
    ev('ptRival2', 'hotel', 'jovem', nunca, c => [`J s: ${c.n}! Você viu o jornal do hotel? Tem uma enquete.`, `*: "Quem deve ser titular?" O seu nome e o do seu concorrente. Quarenta e nove por cento a cinquenta e um.`, `J p: Eu votei em você. Seis vezes.`, '?'], [
      { t: 'Recortar e colar na porta do quarto', diz: 'Vou olhar para isto toda manhã.', e: 'e', fx: { moral: 6, energia: -3 }, do: S => { if (S.pre) S.pre.eu = lim(S.pre.eu + 3); }, r: c => [`*: No último dia, alguém corrigiu a caneta: "cinquenta e um" virou o seu.`] },
      { t: 'Votar no outro', diz: 'Me empresta o telefone. Pronto. Agora está equilibrado.', e: 'i', fx: { vestiario: 8, ego: -6 }, r: c => [`J s: Você votou nele?`, `E f: Eu quero ganhar no campo.`] },
      { t: 'Jogar o jornal fora', mudo: 1, fx: { moral: 2, energia: 3 }, r: c => [`J: E agora, o que eu leio?`, `E i: O caderno de receitas.`] }], ag);
    ev('ptRival3', 'ct', 'capitao', nunca, c => [`*: Coletivo. Você de um lado, o seu concorrente do outro. O treinador para o jogo a cada três minutos só para olhar.`, `K p: Ele está fazendo de propósito.`, `E: Quem?`, `K i: Os três.`, '?'], [
      { t: 'Dar um passe para o seu concorrente marcar', diz: 'Toma. Essa era sua.', fx: { vestiario: 9, tecnico: 3, ego: -5 }, r: c => [`*: O treinador escreve uma linha inteira. Ele nunca escreve uma linha inteira.`] },
      { t: 'Ganhar toda dividida', diz: 'Vamos de novo.', e: 'b', mudo: 1, fx: { tecnico: 5, energia: -6, vestiario: -3 }, do: S => { if (S.pre) S.pre.eu = lim(S.pre.eu + 5); }, r: c => [`K e: Guarda alguma canela para o campeonato.`] },
      { t: 'Jogar simples', diz: 'Dois toques. Só isso hoje.', fx: { tecnico: 4, moral: 2 }, r: c => [`K f: Engraçado. Hoje ninguém falou de você. Isso é elogio.`] }], ag);
    ev('ptTrote', 'refeitorio', 'jovem', nunca, c => [`> gente elenco`, `*: Noite dos reforços. Quem chegou este ano sobe na cadeira e canta. É lei desde antes de você.`, `J r: O de hoje escolheu ópera!`, `*: Não é ópera. É um pedido de socorro com melodia.`, '?'], [
      { t: 'Subir na cadeira e cantar junto', diz: 'Aguenta, que eu faço a segunda voz!', e: 'r', fx: { vestiario: 11, moral: 5 }, r: c => [`*: Sai pior com dois. O refeitório inteiro bate na mesa.`] },
      { t: 'Dar nota com a colher', diz: 'Quatro e meio. E estou sendo gentil.', e: 'i', fx: { vestiario: 6, ego: 2 }, r: c => [`J r: Quatro e meio é a nota mais alta da história!`] },
      { t: 'Levar água para ele depois', diz: 'O meu trote foi pior. Eu esqueci a letra do hino.', fx: { vestiario: 8, ego: -4 }, r: c => [`*: No treino seguinte, ele procura você antes de procurar a bola.`] }], ag);
    ev('ptTrote2', 'onibus', 'jovem', nunca, c => [`> gente elenco`, `*: Volta do último amistoso. O ônibus sai do hotel e, na primeira curva, o motorista pergunta quem falta.`, `J s: Ninguém. Acho.`, `*: No retrovisor, dois reforços correm atrás do ônibus de chinelo.`, '?'], [
      { t: 'Mandar parar', diz: 'Para, para! É o nosso ataque ali atrás!', fx: { vestiario: 7, tecnico: 2 }, r: c => [`*: Eles sobem sem ar. Foi o melhor teste físico da pré-temporada.`] },
      { t: 'Filmar mais um pouquinho', diz: 'Só mais cem metros. Por ciência.', e: 'r', fx: { vestiario: 5, fama: 2, tecnico: -2 }, r: c => [`*: O vídeo vira a apresentação oficial dos reforços.`] },
      { t: 'Fazer a chamada daqui para a frente', diz: 'A partir de hoje, eu conto as cabeças.', fx: { tecnico: 5, vestiario: 3 }, r: c => [`J f: Vinte e seis. Com você, vinte e sete.`] }], ag);
    ev('ptTrote3', 'hotel', 'capitao', nunca, c => [`*: Última noite de concentração. Um bilhete passa por baixo da porta: "Terraço, meia-noite. Traga o seu travesseiro."`, `E p: Isto é uma armadilha.`, `K i: É uma tradição. As duas coisas.`, '?'], [
      { t: 'Ir com dois travesseiros', diz: 'Eu vim preparar a defesa.', e: 'r', fx: { vestiario: 11, energia: -4, moral: 4 }, r: c => [`*: Penas até na piscina. O hotel manda a conta para o clube, com uma foto.`] },
      { t: 'Dormir', diz: 'Boa noite, capitão.', fx: { energia: 9, vestiario: -3 }, r: c => [`*: De manhã, só você não tem olheira. O treinador repara.`] },
      { t: 'Avisar os novos', diz: 'Meia-noite, terraço. Levem capacete.', e: 'i', fx: { vestiario: 7 }, r: c => [`K s: Quem contou para eles?`, `E i: Contou o quê?`] }], ag);
  }
  return { FOCO, abre, treina, jogo, fecha, conclui, peso, auto, tela, cenas, novos };
})();
if (typeof module !== 'undefined') module.exports = Pretemp;
