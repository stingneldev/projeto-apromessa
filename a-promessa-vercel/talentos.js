/* Talentos: pontos ganhos por nota, treino e duelo, gastos numa árvore. S.tal = {l: aprendidos, p: pontos livres, x: progresso até o próximo ponto, r: temporada da última redistribuição}
   cada ramo: raiz, dois caminhos e o topo; o topo pede um dos dois caminhos. O efeito de cada um mora no engine.js */
const Talentos = (() => {
  const T = (id, n, d, c) => ({ id, n, d, c }), LIDER = T('lider', 'Líder em campo', 'Quando o jogo vira contra vocês, o time sente metade do baque.', 3);
  const LINHA = [
    { n: 'Definição', l: [T('frio', 'Sangue-frio', 'A pressão da torcida e do placar atrapalha bem menos o seu chute.', 1), T('chapa', 'Chapa calibrada', 'O chute colocado erra menos e faz mais curva.', 2), T('bomba', 'Pé pesado', 'O chute forte sai mais rápido e mais no alvo.', 2), T('faro', 'Faro de gol', 'Dentro da área, você finaliza com muito mais precisão.', 3)] },
    { n: 'Criação', l: [T('visao', 'Visão de jogo', 'Todos os seus passes saem mais certos.', 1), T('enfiada', 'Passe que rasga', 'Enfiadas e lançamentos chegam bem mais perto do alvo.', 2), T('tabela', 'Tabela de memória', 'Seu pedido de bola dura mais e a devolução da tabela não se perde.', 2), T('parada', 'Dono da bola parada', 'Em falta e escanteio, a mira balança quase a metade.', 3)] },
    { n: 'Drible', l: [T('cola', 'Bola colada', 'O domínio escapa a metade das vezes e você conduz mais rápido.', 1), T('ginga', 'Ginga limpa', 'Os dribles saem com mais frequência.', 2), T('corpo', 'Corpo na frente', 'Fica mais difícil tomar a bola de você.', 2), T('arranque', 'Arranque', 'Depois de um drible que deu certo, você dispara por um instante.', 3)] },
    { n: 'Combate', l: [T('bote', 'Bote certo', 'Seus desarmes acertam mais.', 1), T('leitura', 'Leitura de passe', 'Você alcança mais passes do adversário e corta com mais firmeza.', 2), T('folego', 'Fôlego de dois tempos', 'Correr gasta um quarto a menos de fôlego.', 2), LIDER] }
  ], GOL = [
    { n: 'Embaixo da trave', l: [T('reflexo', 'Reflexo', 'Chance maior de defender qualquer chute no seu alcance.', 1), T('voo', 'Voo longo', 'O mergulho alcança mais longe.', 2), T('mola', 'De pé num pulo', 'Você levanta na metade do tempo depois de cair.', 2), T('muralha', 'Mão firme', 'Você segura muito mais bolas em vez de dar rebote.', 3)] },
    { n: 'Dono da área', l: [T('saida', 'Saída nos pés', 'Mais chance de ficar com a bola quando sai no atacante.', 1), T('area', 'Passo largo', 'Você se desloca mais rápido.', 2), T('angulo', 'Fecha o ângulo', 'Quem chuta de perto erra mais contra você.', 2), LIDER] },
    { n: 'Reposição', l: [T('mao', 'Mão certeira', 'A reposição curta sai mais certa.', 1), T('longo', 'Chutão com endereço', 'O lançamento longo chega bem mais perto do companheiro.', 2), T('viva', 'Bola viva', 'A reposição viaja mais rápido e dá menos tempo para o corte.', 2), T('contra', 'Puxa o contra-ataque', 'Por alguns segundos depois da sua reposição, o time inteiro joga melhor.', 3)] }
  ];
  const ramos = S => S.pos === 'GOL' ? GOL : LINHA, todos = S => ramos(S).flatMap(r => r.l), de = S => S.tal || (S.tal = { l: [], p: 1, x: 0 });
  const tem = (S, id) => de(S).l.includes(id), acha = (S, id) => todos(S).find(t => t.id === id), total = S => todos(S).reduce((a, t) => a + t.c, 0), gastos = S => todos(S).reduce((a, t) => a + (tem(S, t.id) ? t.c : 0), 0);
  /* o que falta para poder aprender: '' = caminho aberto */
  function falta(S, id) { const r = ramos(S).find(r => r.l.some(t => t.id === id)), i = r.l.findIndex(t => t.id === id), l = r.l; return !i || (i < 3 ? tem(S, l[0].id) : tem(S, l[1].id) || tem(S, l[2].id)) ? '' : i < 3 ? `Pede ${l[0].n}` : `Pede ${l[1].n} ou ${l[2].n}`; }
  const pode = (S, id) => !tem(S, id) && !falta(S, id) && de(S).p >= acha(S, id).c;
  function aprende(S, id) { if (!pode(S, id)) return false; const t = de(S); t.p -= acha(S, id).c; t.l.push(id); return true; }
  /* soma progresso; devolve quantos pontos entraram. Para quando já existem pontos para a árvore inteira */
  function ganha(S, v) { const t = de(S); if (t.p + gastos(S) >= total(S)) { t.x = 0; return 0; } t.x += Math.max(0, Math.round(v)); let n = 0; while (t.x >= 100 && t.p + gastos(S) < total(S)) { t.x -= 100; t.p++; n++; } if (t.p + gastos(S) >= total(S)) t.x = 0; return n; }
  const podeRefazer = S => de(S).l.length > 0 && de(S).r !== S.season;
  function refaz(S) { if (!podeRefazer(S)) return false; const t = de(S); t.p += gastos(S); t.l = []; t.r = S.season; return true; }
  const jogo = (nota, min) => Math.min(45, Math.max(0, (nota - 5.4) * 13)) * (.4 + .6 * min / 90);
  return { ramos, todos, de, tem, acha, total, gastos, falta, pode, aprende, ganha, podeRefazer, refaz, jogo };
})();
if (typeof module !== 'undefined') module.exports = Talentos;
