/* Ex-time: o reencontro com cada clube por onde você passou. S.mem.ex guarda os clubes, S.mem.exM a decisão de comemorar ou não,
   S.ult1.ex o que aconteceu no último reencontro. Falas de antes e de depois do jogo, aviso em campo, imprensa, rede social e celular. */
const ExTime = (() => {
  const cr = () => typeof Career !== 'undefined' ? Career : require('./career.js');
  const um = (l, n) => l[Math.abs(n | 0) % l.length], sem = S => S.season * 37 + S.week * 5;
  /* saída de um clube: vale também para quem volta e sai de novo */
  const saiu = (S, id) => { const e = S.mem.ex = S.mem.ex || {}, a = e[id]; e[id] = { s: S.season, y: S.year, j: a ? a.j : 0, g: a ? a.g : 0, v: a ? a.v : 0 }; };
  const de = (S, m) => { const r = m && m.k !== 'W' && m.opp && S.mem && S.mem.ex && S.mem.ex[m.opp.id]; return r && m.opp.id !== S.clubId ? { ...r, id: m.opp.id, nome: m.opp.nome, fora: !m.home, casa: m.opp.id === S.homeId } : null; };
  const prox = S => S.wc || S.out || S.week >= cr().SEQ.length ? null : de(S, cr().match(S));
  const foi = S => S.ult1 && S.ult1.ex && S.mem.exN ? S.ult1.ex : null;
  /* carreiras de antes: os clubes saem do histórico de temporadas */
  function acerta(S) { if (S.mem.ex) return; S.mem.ex = {}; for (const h of S.hist || []) { const c = S.clubs.find(x => x.nome === h.club); if (c && c.id !== S.clubId) S.mem.ex[c.id] = { s: Math.max(1, S.season - (S.year - h.year)), y: h.year, j: 0, g: 0, v: 0 }; } }
  /* depois do jogo: muda relações e devolve a frase do resumo */
  function fecha(S, m, res, won, lost) {
    const x = de(S, m); S.mem.exN = 0; if (!x || !res.min) return null; const r = S.mem.ex[x.id], g = res.st.goals, calmo = S.mem.exM === 'respeito'; r.j++; r.g += g; r.v += won ? 1 : 0; S.mem.exN = 1;
    const modo = g ? calmo ? 'respeito' : 'festa' : won ? 'venceu' : lost ? 'perdeu' : 'igual'; x.res = { ...x, j: r.j, modo, g };
    cr().fx(S, { respeito: { moral: 4, vestiario: 2, torcida: 1, ego: -3 }, festa: { torcida: 5, moral: 5, fama: 2, ego: 4 }, venceu: { moral: 3, torcida: 2 }, perdeu: { moral: -4 }, igual: {} }[modo]);
    return [x.res, { respeito: `Você marcou contra o ${x.nome} e não comemorou: a antiga torcida viu`, festa: `Você marcou e comemorou contra o ${x.nome}: a antiga torcida também viu`, venceu: `Vitória sobre o ${x.nome}, o seu ex-time`, perdeu: `Derrota para o ${x.nome}, o seu ex-time`, igual: `Empate no reencontro com o ${x.nome}` }[modo]];
  }
  /* aviso no começo da partida */
  const campo = (S, m) => { const x = de(S, m); if (!x) return null; const bem = x.casa && S.mem.exM !== 'festa'; return { ...x, bem, t: x.fora ? bem ? um([`O ${x.nome} aplaude você`, 'A sua antiga casa levanta para ver você'], sem(S)) : um([`Vaias a cada toque seu na casa do ${x.nome}`, `A torcida do ${x.nome} não esqueceu você`, 'O estádio inteiro sabe o seu nome. E vaia'], sem(S)) : um([`Do outro lado, o seu ex-time: ${x.nome}`, `Você conhece bem aquela camisa: ${x.nome}`], sem(S)) }; };

  function cenas({ urg }) {
    const antes = f => S => { const x = prox(S); return !!x && S.mem.exV !== S.season * 100 + S.week && (!f || f(x, S)); }, vi = S => { S.mem.exV = S.season * 100 + S.week; }, jura = (S, k) => { vi(S); S.mem.exM = k; };
    const depois = f => S => { const x = foi(S); return !!x && !S.out && S.mem.exD !== S.season * 100 + S.week && f(x, S); }, fim = S => { S.mem.exD = S.season * 100 + S.week; }, N = c => prox(c.S).nome, U = c => foi(c.S).nome;
    /* ---------- antes do jogo ---------- */
    urg('exCasa1', 'onibus', 'capitao', antes(x => x.casa && x.fora), c => [
      `*: O ônibus vira na avenida, e você reconhece a padaria, o muro e o semáforo que nunca funcionou.`, `K: Você está olhando pela janela há vinte minutos.`, `E t: Eu vinha a pé por essa calçada. De chuteira na mão.`, `K s: Hoje você entra pelo portão dos visitantes. Dói um pouco. Depois começa o jogo.`, `K p: Se você marcar contra o ${N(c)}, vai fazer o quê?`, '?'], [
      { t: '"Não comemoro."', e: 't', fx: { moral: 4, ego: -5, vestiario: 3 }, do: S => jura(S, 'respeito'), r: c => [`K f: A gente comemora por você. Baixinho.`] },
      { t: '"Comemoro. Gol é gol."', e: 'e', fx: { torcida: 5, ego: 5 }, do: S => jura(S, 'festa'), r: c => [`K: Justo. Então comemora perto do banco. É mais seguro.`] },
      { t: '"Vou descobrir na hora."', e: 'p', mudo: 1, fx: { moral: 3 }, do: S => jura(S, null), r: c => [`K r: Todo mundo descobre na hora. Eu só perguntei para você parar de olhar o semáforo.`] }], { tempo: 13, traje: 'agasalho', tema: 'triste' });
    urg('exVelhos', 'video', 'capitao', antes(), c => [
      `*: A comissão abre a reunião com o escudo do ${N(c)} na tela. Metade da sala vira a cabeça para você.`, `K i: Temos um especialista entre nós.`, `E s: Eu saí de lá. Não apaguei a memória.`, `K e: Então ajuda. O que eles fazem quando estão perdendo?`, '?'], [
      { t: 'Contar tudo o que sabe', diz: 'O lateral cansa aos sessenta. E o goleiro odeia bola no canto baixo.', e: 'e', fx: { tecnico: 8, vestiario: 4 }, do: S => { vi(S); S.attrs.pas += .4; }, r: c => [`K f: Anota isso, gente.`, `*: Você responde a onze perguntas. Na última, a voz falha um pouco.`] },
      { t: 'Contar só o que está nos vídeos', diz: 'O que eu sei, vocês veem ali na tela.', fx: { tecnico: -2, moral: 5, ego: -2 }, do: vi, r: c => [`K p: Entendi. Tem coisa que é de vestiário. Eu respeito.`] },
      { t: '"Quando perdem, eles brigam entre si."', diz: 'Quando perdem, eles brigam entre si. Eu estava lá.', e: 'i', fx: { vestiario: 5, ego: 3 }, do: vi, r: c => [`K r: Aqui também. A diferença é que aqui você já sabe com quem.`] }], { tempo: 12, traje: 'agasalho' });
    urg('exVaia', 'tunel', 'capitao', antes(x => x.fora && x.j > 0), c => [
      `*: O nome de cada um sai no alto-falante. No seu, o barulho muda.`, `K: Isso é para você.`, `E i: Percebi.`, `K s: Vaia de ex-time é diferente. Ninguém vaia quem esqueceu.`, '?'], [
      { t: 'Aplaudir a torcida', diz: 'Eu devo muito a esse lugar.', fx: { moral: 5, ego: -4, fama: 2 }, do: S => jura(S, 'respeito'), r: c => [`*: Você bate palmas para o setor que mais vaia. Uma parte dele, pequena, bate de volta.`] },
      { t: 'Pôr a mão no ouvido', diz: 'Não estou ouvindo.', e: 'i', fx: { torcida: 6, ego: 7, fama: 3 }, do: S => jura(S, 'festa'), r: c => [`*: O estádio responde. Alto.`, `K b: Obrigado. Agora vaiam os onze.`] },
      { t: 'Amarrar a chuteira e entrar', mudo: 1, fx: { tecnico: 4 }, do: vi, r: c => [`K f: Isso. O barulho não marca ninguém.`] }], { tempo: 9, tema: 'tensa', traje: 'time' });
    urg('exImprensa', 'imprensa', 'bia', antes(x => !x.casa || x.j > 0), c => [
      `B: Reencontro com o ${N(c)}. O que ainda existe entre vocês?`, `*: Você pensa num armário, num apelido e num número de telefone que ainda está salvo.`, `B p: Pode ser uma resposta curta. Eu tenho uma linha sobrando.`, '?'], [
      { t: '"Gratidão."', e: 't', fx: { fama: 2, ego: -4, moral: 3 }, do: S => jura(S, 'respeito'), r: c => [`B s: Coube na linha.`] },
      { t: '"Três pontos."', e: 'e', fx: { torcida: 7, ego: 4 }, do: S => jura(S, 'festa'), r: c => [`B f: Isso vai para a parede do vestiário deles.`, `E i: Espero que com letra grande.`] },
      { t: '"Um armário que eu esqueci de esvaziar."', e: 'r', fx: { fama: 4, moral: 4 }, do: vi, r: c => [`B r: O que tinha dentro?`, `E t: Nada. Por isso eu lembro.`] }], { tempo: 12, traje: 'casual' });
    urg('exFamilia', 'padaria', 'davi', antes((x, S) => S.season > x.s), c => [
      `D: Problema sério. ${c.F} achou a camisa do ${N(c)} no armário e quer saber se pode usar amanhã.`, `E s: Contra mim?`, `D r: "É de quando a janta era mais animada", palavras ${c.de}.`, '?'], [
      { t: '"Pode. Mas o lugar é do meu lado."', e: 'r', fx: { familia: 8, moral: 4 }, do: vi, r: c => [`D f: Vou pedir para costurar as duas no meio.`, `*: No dia do jogo, ${c.F} aparece com meia camisa de cada time e uma explicação para cada pessoa que passa.`] },
      { t: '"Guarda essa. É minha."', e: 't', fx: { familia: 4, ego: -2, moral: 3 }, do: vi, r: c => [`D p: Eu sabia. Está dobrada na gaveta de cima. Ninguém mexeu.`] },
      { t: '"Nem pensar."', e: 'e', fx: { torcida: 3, familia: -4, ego: 3 }, do: vi, r: c => [`D i: Vai você dizer isso. Eu tenho amor à vida.`] }], { tempo: 12, traje: 'casual', trajes: { davi: 'casual' } });
    /* ---------- depois do jogo ---------- */
    urg('exGolCalmo', 'tunel', 'capitao', depois(x => x.modo === 'respeito'), c => [
      `*: No gol, você levantou as duas mãos e pediu desculpas para um lado inteiro do estádio.`, `K: Eu quase bati em você para comemorar.`, `E t: Eu vi.`, `K f: Aí eu olhei para a arquibancada do ${U(c)}. Tinha gente aplaudindo de braço cruzado. Não sei como, mas tinha.`, '?'], [
      { t: '"Foi o gol mais difícil da minha vida."', e: 't', fx: { moral: 6, ego: -3 }, do: fim, r: c => [`K s: E o mais bem marcado. Por você mesm${c.g('o', 'a')}.`] },
      { t: '"Na próxima, você comemora por mim."', e: 'r', fx: { vestiario: 7 }, do: fim, r: c => [`K r: Combinado. Vou de cambalhota.`, `K p: Alguém avisa a minha coluna.`] }], { tempo: 11, traje: 'time' });
    urg('exGolFesta', 'imprensa', 'bia', depois(x => x.modo === 'festa'), c => [
      `B e: Você comemorou contra o ${U(c)}. As redes já escolheram um lado. Dois, na verdade.`, `B p: Algum arrependimento?`, '?'], [
      { t: '"Nenhum. Eu defendo a camisa que visto."', e: 'e', fx: { torcida: 8, ego: 4, fama: 2 }, do: fim, r: c => [`B: Direto. A sua torcida vai imprimir isso.`] },
      { t: '"Saiu sem pensar. Peço desculpas a quem se magoou."', e: 't', fx: { moral: 3, ego: -7, torcida: -2, fama: 1 }, do: fim, r: c => [`B s: Isso também é raro de ouvir.`] },
      { t: '"Perguntem ao goleiro."', e: 'i', fx: { fama: 4, ego: 6 }, do: fim, r: c => [`B r: Ele não quis falar.`, `E i: Então já respondeu.`] }], { tempo: 11, traje: 'casual' });
    urg('exPerdeu', 'garagem', 'capitao', depois(x => x.modo === 'perdeu'), c => [
      `*: Você demorou para sair. O ônibus do ${U(c)} ainda está ali, com a música que tocava no seu tempo.`, `K: Mesma música?`, `E t: Mesma ordem. Agora vem a do ${c.S.gen === 'f' ? 'pandeiro' : 'cavaquinho'}.`, `K s: Perder para eles é perder duas vezes. Uma no placar, e outra aqui.`, '?'], [
      { t: 'Ir até lá cumprimentar', diz: 'Um minuto. Eu já volto.', fx: { moral: 6, ego: -4 }, do: fim, r: c => [`*: Cinco abraços, um puxão de orelha e o motorista, que ainda sabe o seu apelido.`] },
      { t: 'Entrar no carro', mudo: 1, e: 'e', fx: { moral: -2, tecnico: 3 }, do: S => { fim(S); S.attrs.fin += .5; }, r: c => [`K p: Isso. Guarda para o segundo turno.`] }], { tempo: 11, traje: 'casual', trajes: { capitao: 'casual' }, tema: 'triste' });
    urg('exVenceu', 'mirante', 'amigo', depois(x => x.modo === 'venceu'), c => [
      `A: Ganhou do ${U(c)} e está com essa cara?`, `E p: Eu procurei o pessoal no fim. Já tinham descido.`, `A s: Time que perde desce rápido. Você também descia.`, '?'], [
      { t: '"Eu queria ter dito obrigado."', e: 't', fx: { moral: 5, ego: -4 }, do: fim, r: c => [`A f: Manda mensagem. Amanhã. Hoje eles te bloqueiam.`] },
      { t: '"Passou. São três pontos."', e: 'f', fx: { moral: 6, ego: 2 }, do: fim, r: c => [`A i: Claro. Por isso a gente está num mirante às onze da noite.`] }], { tempo: 11, traje: 'casual', trajes: { amigo: 'casual' } });
  }
  /* celular */
  const jaFoi = (S, l) => { const x = foi(S); return !!x && l.includes(x.modo); };
  const msgs = [
    ['amigo', S => !!prox(S), c => `Vi a tabela. ${prox(c.S).nome}. Está dormindo bem ou está fingindo?`, [['Fingindo.', { moral: 4 }, 'Eu também. E eu nem jogo.'], ['Dormindo muito bem.', { ego: 2 }, 'Mentira. São duas da manhã.']]],
    ['davi', S => !!prox(S) && prox(S).fora, c => `Vou ao jogo na casa do ${prox(c.S).nome}. Sento com quem?`, [['Com a nossa torcida.', { familia: 3, torcida: 2 }, 'Então vou de boné. Lá todo mundo me conhece.'], ['Com quem te oferecer café.', { familia: 5 }, 'Com eles, então. O café de lá é melhor.']]],
    ['caio', S => !!prox(S), c => `Me conta um segredo do ${prox(c.S).nome}. Só um. Eu não falo para ninguém, só para os outros dez.`, [['O zagueiro deles odeia ser elogiado.', { vestiario: 5 }, 'Vou elogiar os noventa minutos.'], ['Segredo é segredo.', { moral: 3 }, 'Respeito. Vou inventar um.']]],
    ['fam', S => jaFoi(S, ['respeito']), c => `Vi que você não comemorou. Criei direito.`, [['Criou mesmo.', { familia: 6 }, 'Agora come alguma coisa.'], ['Eu quase gritei.', { familia: 4, moral: 3 }, 'Eu gritei. O prédio inteiro ouviu.']]],
    ['amigo', S => jaFoi(S, ['festa']), c => `O grupo do bairro está em guerra por causa da sua comemoração. Quer que eu defenda ou ponha lenha?`, [['Defende.', { moral: 3 }, 'Já defendi. Perdi três amigos.'], ['Lenha.', { ego: 4, moral: 4 }, 'Já tinha posto. Perguntei por educação.']]],
    ['amigo', S => jaFoi(S, ['perdeu']), c => `Perder para ex-time devia contar em dobro. Quer companhia ou silêncio?`, [['Companhia.', { moral: 6 }, 'Já estou na portaria.'], ['Silêncio.', { moral: 3 }, '…', ]]]
  ];
  /* rede social e jornal: [autor, texto, peso] */
  function posts(S, r) {
    const l = [], ap = S.apelido, x = prox(S), u = foi(S);
    if (u) { const n = u.nome; l.push(...{ respeito: [['fa', `gol e mão levantada pedindo desculpa. eu sou ${n} e eu chorei, pode printar`, 1.6], ['cacapava', `${ap} marcou no ex-time e não comemorou. Tem gol que se faz com o pé e se engole com a garganta.`, 1.4]], festa: [['fa', `${ap} comemorando contra o ${n}. minha mãe é ${n}. o almoço de domingo acabou`, 1.6], ['caetana', `Comemorar contra quem nos amou é ópera. Eu aplaudi de pé, com culpa.`, 1.3]], venceu: [['fa', `ganhar do ${n} com ${ap} em campo tem gosto de sobremesa`, 1.3]], perdeu: [['fa', `perdemos para o ex de ${ap}. toda família tem esse jantar`, 1.4]], igual: [['fa', `${ap} e ${n} empataram. ninguém ficou com o cachorro`, 1.3]] }[u.modo]); }
    else if (x) l.push(['fa', r.um([`semana de ${ap} contra o ${x.nome}. escondam as fotos antigas`, `${ap} x ${x.nome}: o jogo que a minha terapeuta pediu para eu não ver`, `vão vaiar ${ap} ou aplaudir? eu voto nos dois, em turnos`]), 1.5], ['dados', `${ap} contra o ${x.nome} depois da saída: ${x.j ? `${x.j} ${x.j === 1 ? 'jogo' : 'jogos'}, ${x.g} ${x.g === 1 ? 'gol' : 'gols'}, ${x.v} ${x.v === 1 ? 'vitória' : 'vitórias'}` : 'primeiro encontro'}.`, 1.2]);
    return l;
  }
  function jornal(S, r) {
    const ap = S.apelido, x = prox(S), u = foi(S);
    if (u) return [9.2, { respeito: `${ap} marca no ${u.nome} e pede desculpas`, festa: `${ap} comemora contra o ${u.nome} e divide opiniões`, venceu: `${ap} vence o ${u.nome} no reencontro`, perdeu: `O ${u.nome} leva a melhor sobre ${ap}`, igual: `Reencontro de ${ap} com o ${u.nome} termina empatado` }[u.modo], ['Quem esteve no vestiário antigo diz que o armário ainda não tem dono.', u.modo === 'festa' ? 'A comemoração durou seis segundos. A discussão já dura bem mais.' : 'No fim, houve abraços dos dois lados.']];
    if (x) return [7.8, r.um([`${ap} reencontra o ${x.nome}`, `O jogo que ${ap} marcou no calendário`, `${x.nome}: o passado de ${ap} entra em campo`]), [x.fora ? 'A partida será na antiga casa. O porteiro prometeu não facilitar.' : 'Desta vez, quem visita é o passado.', x.j ? `Já foram ${x.j} ${x.j === 1 ? 'encontro' : 'encontros'} desde a saída.` : 'É o primeiro encontro desde a saída.']];
    return null;
  }
  return { saiu, de, prox, foi, acerta, fecha, campo, cenas, msgs, posts, jornal };
})();
if (typeof module !== 'undefined') module.exports = ExTime;
