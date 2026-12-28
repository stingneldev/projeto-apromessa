/* Rivais: um de cada vez. Quem perde três duelos para você encerra a rivalidade numa cena própria e abre espaço para o próximo.
   0 Nando (falas em story.js), 1 Breno, 2 Iker, 3 Luca. Falas: [chave, serve?, c => linhas], as mesmas condições usadas com Nando. */
const Rivais = (() => {
  const R = [
    { n: 'Nando Farias', c: 'Nando', u: 'nandofarias9' },
    { n: 'Breno Salazar', c: 'Breno', u: 'brenosalazar', num: 11, dif: 1, o: { pele: 1, hair: 'moicano', hc: '#e3b544', barba: 'nada', alt: .99, rosto: { q: .98, l: .98, n: .95 } } },
    { n: 'Iker Duarte', c: 'Iker', u: 'ikerduarte5', num: 5, dif: 2, o: { pele: 0, hair: 'raspado', hc: '#2b1a12', barba: 'rala', alt: 1.08, rosto: { q: 1.1, l: 1.04, n: 1 } } },
    { n: 'Luca Ferrante', c: 'Luca', u: 'lucaferrante', num: 21, dif: 3, o: { pele: 0, hair: 'ondulado', hc: '#7d7a7c', barba: 'cheia', cinza: 1, alt: 1.03, rosto: { q: 1.04, l: 1.06, n: 1.05 } } }
  ];
  const de = S => R[(S.rival && S.rival.q) || 0];
  const F = [null,
    { a: [
      ['ba1', x => !x.d, c => ['R r: Olha a câmera! Dá um oi. Tem quatrocentas mil pessoas assistindo.', 'E s: Você está transmitindo o túnel?', 'R i: Estou transmitindo a sua derrota. O túnel é brinde.']],
      ['ba2', x => x.ult === 'v', c => ['R e: Hoje não tem transmissão.', 'E i: Acabou a bateria?', 'R p: Acabou a graça. Vamos jogar.']],
      ['ba3', x => x.ult === 'p', c => ['R r: O nosso último jogo virou figurinha. Quer que eu te mande?', '*: Ele já mandou. O seu telefone vibrou no vestiário o dia inteiro.']],
      ['ba4', x => x.big, c => ['> gente criancas', '*: Breno ensaia uma dança com as crianças da fila. Quando te vê, para.', 'R p: Hoje é grande, não é? Eu nem dormi.']],
      ['ba5', x => 1, c => ['R f: Fiz uma chuteira com o meu nome. Só o meu nome.', 'R i: Você vai ver bastante a parte de trás dela.']]],
      v: [
      ['bv1', x => x.v === 1, c => ['*: Breno segura o telefone, mas não grava.', 'R b: Um dia ruim. Todo mundo tem.', 'R i: Amanhã ninguém lembra. Eu posto outra coisa por cima.']],
      ['bv2', x => x.gol > 0, c => ['R s: O seu gol já tem legenda em quatro idiomas.', 'R t: Em todas elas eu apareço no chão.', 'R p: Queria pelo menos ter caído bonito.']],
      ['bv3', x => x.jp, c => ['R i: Ganhei o jogo e perdi para você. Como é que se posta isso?', 'E: Não posta.', 'R s: … Nunca pensei nisso.']],
      ['bv4', x => 1, c => ['R t: Meu pai desligou a televisão no intervalo. Ele nunca desliga.', 'R b: Não era para eu ter te contado.']]],
      p: [
      ['bp1', x => x.b, c => ['R r: Vem, foto! Os dois!', '> som flash', 'R f: Prometo que não escrevo nada. Tá, só um emoji.']],
      ['bp2', x => !x.b, c => ['R r: Marca o tempo! Noventa minutos de aula, de graça!', 'R i: Curte e se inscreve.']],
      ['bp3', x => 1, c => ['*: Ele entrega o telefone para um roupeiro e vem falar sem plateia.', 'R p: Você quase me pegou naquela bola. Eu fingi que não.']]],
      e: [
      ['be1', x => 1, c => ['R e: Empate não dá audiência.', 'E i: Dá ponto.', 'R r: Você devia ter um canal. Ia ser péssimo. Eu ia assistir.']],
      ['be2', x => 1, c => ['R p: Fiz uma enquete sobre quem foi melhor hoje. Deu metade e metade.', 'R b: Metade! No meu próprio perfil!']]],
      r: { passo: ['R r: Repete olhando para a câmera, por favor.'], bom: ['R f: Educação! Isso não viraliza, mas eu gosto.'], frente: ['*: Breno fala mais dez segundos sozinho, até perceber.'], mao: ['R r: Aperto de mão em câmera lenta. Pronto, já salvei.'], cafe: ['R r: Três horas de salão! Obrigado por notar!'], conta: ['R i: Fala isso para os meus nove milhões de números.'],
        troca: ['R s: A sua? De verdade?', 'R f: Essa eu não vou sortear.'], provoca: ['R b: Sou eu que faço as piadas aqui.'], como: ['R p: Você olha para o seu companheiro antes de tocar. Eu olho para a câmera. Cada um com a sua mania.'], cumprimenta: ['R f: Descanso? Eu ainda tenho uma transmissão.'], aposta: ['R r: Aposta aceita, e a cidade toda vai ficar sabendo!'], gelo: ['*: Ele fica dez minutos sem falar. O roupeiro acha que ele está doente.'], conselho: ['R p: Você espera a jogada ficar perfeita. Eu erro logo. Aí sobra tempo para acertar.'], silencio: ['@R b: Ninguém me deixa falando sozinho!'], verdade: ['R s: Para. Assim eu vou ter que gostar de você.'] } },
    { a: [
      ['ia1', x => !x.d, c => ['*: Iker Duarte está parado na fila há quatro minutos. Não piscou.', 'R e: Você recebe a bola com o pé direito em setenta e um por cento das vezes.', 'E s: Boa noite para você também.']],
      ['ia2', x => x.ult === 'v', c => ['R e: Refiz as contas depois do último jogo.', 'E p: E?', 'R: Havia um erro. Já corrigi.']],
      ['ia3', x => x.ult === 'p', c => ['R e: Da última vez você tentou onze coisas diferentes. Nove eram a mesma.', '*: Ele volta a olhar para a frente. Era só isso.']],
      ['ia4', x => x.big, c => ['R: Jogos grandes têm menos chances. Quem errar primeiro perde.', 'R e: Eu não vou ser o primeiro.']],
      ['ia5', x => 1, c => ['*: Ele amarra a chuteira duas vezes, sempre o mesmo nó, sempre o mesmo lado.', 'R e: Superstição, não. Método.']]],
      v: [
      ['iv1', x => x.v === 1, c => ['R p: Não previ aquilo.', 'E i: Nem eu.', 'R s: … Isso explica bastante coisa.']],
      ['iv2', x => x.gol > 0, c => ['R e: Quarenta centímetros. Foi o que faltou para eu cortar a bola do seu gol.', 'R t: Vou ver esses quarenta centímetros a noite inteira.']],
      ['iv3', x => x.jp, c => ['R e: O placar diz que eu acertei. O nosso duelo diz que não.', 'R p: Prefiro acreditar no duelo. É mais útil.']],
      ['iv4', x => 1, c => ['*: Ele entrega uma folha dobrada. É um mapa dos seus passes, desenhado à mão.', 'R: O círculo vermelho é onde eu errei. São sete.', 'R p: Fica com ela. Eu já decorei.']]],
      p: [
      ['ip1', x => x.b, c => ['R: Você melhorou depois dos sessenta minutos. Quase ninguém melhora.', 'R e: Isso foi um elogio. Me disseram que eu preciso avisar.']],
      ['ip2', x => !x.b, c => ['R e: Previsível.', '*: Ele não disse para ferir. Isso é o que mais incomoda.']],
      ['ip3', x => 1, c => ['R p: Fiz o que estava no plano. Não senti nada. Você sente, quando ganha?', 'E: Sinto.', 'R e: Interessante.']]],
      e: [
      ['ie1', x => 1, c => ['R: Empate. Dentro da margem de erro.', 'E i: Você odeia, não odeia?', 'R b: Profundamente.']],
      ['ie2', x => 1, c => ['*: Ele fica olhando para o campo vazio.', 'R p: Nós dois paramos no mesmo lugar, na mesma bola. Isso nunca aconteceu comigo.']]],
      r: { passo: ['R e: Anotado. Que lado?'], bom: ['R: Igualmente. Boa sorte não influencia, mas aceito.'], frente: ['*: Os dois ficam em silêncio. Para ele, isso é uma conversa agradável.'], mao: ['*: O aperto dura exatamente um segundo.'], cafe: ['R s: Não. É o mesmo corte desde os doze anos.'], conta: ['R b: Entram. Eu trago todos comigo.'],
        troca: ['R p: Você quer a minha? Nunca pediram.', '*: Ele dobra a sua com cuidado antes de guardar.'], provoca: ['R e: Um já basta, se ele fizer a conta certa.'], como: ['R: O seu quadril gira antes do pé. Treine com a bola parada. Três semanas resolvem.'], cumprimenta: ['R: Oito horas de sono. Você precisa mais do que eu.'], aposta: ['R p: A probabilidade é de metade. Aceito.'], gelo: ['R: Vinte minutos de gelo. Nem dezenove, nem vinte e um.'], conselho: ['R: Nada. Eu é que fiz certo. É diferente.'], silencio: ['*: Ele aprova o silêncio com a cabeça.'], verdade: ['*: Pela primeira vez, Iker Duarte não tem resposta pronta.'] } },
    { a: [
      ['la1', x => !x.d, c => ['*: Luca Ferrante cumprimenta o árbitro, os roupeiros e a senhora da limpeza, todos pelo nome. Depois, você.', 'R f: Boa noite. Que bom que é hoje.', 'E p: Por quê?', 'R: Porque ainda aguento noventa minutos. Ano que vem, não prometo.']],
      ['la2', x => x.ult === 'v', c => ['R f: Da outra vez você me fez correr como um garoto. Doeu até terça.', 'R i: Descansei. Agora é a sua vez.']],
      ['la3', x => x.ult === 'p', c => ['R: Quem perde para um velho sempre volta melhor. Eu já estive aí.', 'R f: Mostre.']],
      ['la4', x => x.big, c => ['*: O barulho desce pelo túnel como água. Luca fecha os olhos.', 'R p: Escute. Vinte anos e eu ainda chego cedo só para ouvir isso.']],
      ['la5', x => 1, c => ['R f: Meu filho pediu a sua camisa. Eu disse que só se eu merecesse.', 'R i: Então, por favor, jogue bem.']]],
      v: [
      ['lv1', x => x.v === 1, c => ['R f: Bravo. Isso não se ensina.', 'R p: Eu tentei te levar para a esquerda. Você foi, e mesmo assim me venceu.']],
      ['lv2', x => x.gol > 0, c => ['R r: Eu vi o gol de muito perto. Bem mais do que eu queria.', 'R f: Guarde essa bola. Um dia ela vai ser a sua história preferida.']],
      ['lv3', x => x.jp, c => ['R: Meu time venceu, mas à noite eu vou pensar em você.', 'R i: Minha mulher vai reclamar.']],
      ['lv4', x => 1, c => ['*: Ele se senta devagar, com a mão no joelho.', 'R t: Aos vinte, eu alcançava aquela bola.', 'R f: Aos vinte, eu não saberia que era linda.']]],
      p: [
      ['lp1', x => x.b, c => ['R f: Você jogou bem. Eu só cheguei antes, porque já errei tudo isso antes.']],
      ['lp2', x => !x.b, c => ['R: Raiva cansa mais do que corrida. Eu levei dez anos para aprender.', 'R f: Dou de presente.']],
      ['lp3', x => 1, c => ['*: Ele guarda a braçadeira no bolso, com cuidado.', 'R p: Ganhar de quem está subindo é como parar um trem com a mão. Amanhã o trem passa.']]],
      e: [
      ['le1', x => 1, c => ['R f: Empate justo. Um café? Eu pago.', 'E i: Agora?', 'R r: É o melhor horário. Ninguém pede autógrafo.']],
      ['le2', x => 1, c => ['R p: Nenhum dos dois cedeu.', 'R f: É assim que eu quero ser lembrado. E que quero lembrar de você.']]],
      r: { passo: ['R f: Tente. Eu vou aplaudir, se conseguir.'], bom: ['R f: Um grande jogo. É só isso que eu peço.'], frente: ['*: Ele ajeita a gola da sua camisa, como um pai faria, e volta para a fila.'], mao: ['R: Com as duas mãos. Assim se cumprimenta um igual.'], cafe: ['R r: O que sobrou dele, sim.'], conta: ['R p: Não. Só as pernas entram. As minhas estão fazendo greve.'],
        troca: ['R f: Meu filho vai dormir com ela.'], provoca: ['R r: Vou trazer uma cadeira. E um cobertor.'], como: ['R: Não olho para a bola. Olho para o que te dá medo.'], cumprimenta: ['R f: Descanse. E ligue para casa.'], aposta: ['R f: Perco com prazer, se o restaurante for bom.'], gelo: ['R: Vinte anos de gelo. Eu devia ser esquimó.'], conselho: ['R p: Teve pressa. O jogo dura noventa minutos, e a carreira também dura mais do que parece.'], silencio: ['*: Ele entende. Também já teve noites assim.'], verdade: ['R c: Aos trinta e sete anos, escutar isso… Obrigado.'] } }
  ];

  /* fim de cada rivalidade e chegada do próximo. k: { urg, tom, Career } */
  function cenas({ urg, tom, Career }) {
    const fim = q => S => !!S.rival && !S.rival.time && (S.rival.q || 0) === q && S.rival.v >= 3 && !S.rival.fim && !S.out, novo = q => S => !!S.rival && !S.rival.time && S.rival.q === q && !S.rival.visto && !S.out && (S.season > S.rival.ini[0] || S.week >= S.rival.ini[1] + 2);
    const sela = (S, como, v) => { S.rival.fim = como; tom(S, v); }, conta = c => `${c.S.rival.v} a ${c.S.rival.p}`, cas = { traje: 'casual', trajes: { rival: 'casual' } };
    urg('adeus0', 'mirante', 'rival', fim(0), c => [
      `> mus triste`, `*: Uma mensagem sem nome: "Mirante, dez da noite. Vem sem ninguém." A cidade inteira está acesa lá embaixo.`, `R: Achei que você não vinha.`, `E: Achei que era cobrança.`, `R i: É. De mim para mim.`, `> pausa 500`,
      `R p: ${conta(c)}. Eu fazia a conta no carro, no banho, no treino. Hoje eu parei.`, c.m.nandoFim === 'defendeu' ? `R t: Você foi pedir por mim naquele escritório. Eu nunca te perdoei por ter sido legal comigo.` : c.m.nandoFim === 'paz' ? `R t: Você me disse que eu te fazia jogar melhor. Eu passei esse tempo todo tentando provar que era mentira.` : `R t: "A gente se vê em campo." Lembra? A gente se viu. Todas as vezes.`,
      `R e: Quando você chegou, eu tinha a camisa, o armário e o medo. Você levou os três.`, c.S.rival.resp <= -25 ? `R b: Eu quis te machucar. Mais de uma vez. Precisava falar isso em voz alta.` : `R f: E eu ainda durmo melhor depois de jogar contra você. Vai entender.`, `> pausa 700`, `R: Não tem mais o que provar. Você ganhou, ${c.n}. Eu vim dizer isso olhando para você.`, '?'], [
      { t: '"Sem você eu não teria chegado aqui."', fx: { moral: 10, vestiario: 6, ego: -8 }, do: S => { sela(S, 'paz', 40); S.attrs.fis += .8; S.attrs.def += .8; }, r: c => [`> pausa 700`, `R c: Droga. Eu tinha prometido que não ia chorar aqui em cima.`, `*: Vocês dois ficam olhando a cidade. O estádio é a mancha mais clara de todas.`, `R f: Da próxima vez que alguém chegar chutando o seu tornozelo, chuta de volta.`, `E r: Aprendi com o melhor.`, `> sai R esq`, `*: No carro, o rádio repete um nome que você não conhecia: Breno Salazar. "O garoto disse que só quer pegar um adversário. Você sabe quem."`] },
      { t: '"Me dá a sua camisa. A última."', diz: 'Me dá a sua camisa. A última. Essa vai para a parede.', fx: { torcida: 7, fama: 4, moral: 7 }, do: S => { sela(S, 'camisa', 25); S.mem.camisaNando = 1; }, r: c => [`R s: Como é que você sabia que eu tinha trazido?`, `> camisa R`, `> passa E`, `R f: Do lado de dentro da gola tem uma coisa escrita. Lê só em casa.`, `*: Em casa, você lê: "${conta(c)}. Valeu a pena."`, `*: No telefone, um vídeo novo: Breno Salazar, de cabelo descolorido, promete te parar ao vivo.`] },
      { t: '"Eu disse que ia vencer."', e: 'e', fx: { ego: 9, moral: 8, fama: 3 }, do: S => sela(S, 'orgulho', -20), r: c => [`R i: Disse. No primeiro dia, com a cara.`, `R e: Só toma cuidado. Quem chega ao topo procurando briga acaba brigando com a vista.`, `> sai R esq`, `*: Ele vai embora sem olhar para trás. Pela primeira vez, você quase chama.`, `*: Na manhã seguinte, a manchete já tem outro nome: Breno Salazar.`] }], { ...cas, tema: 'triste' });

    urg('novo1', 'radio', 'bia', novo(1), c => [
      `*: Programa de rádio, ao vivo. Você veio falar do time. Tem uma terceira cadeira, e ela está ocupada.`, `B i: Não me olha assim. Eu também só soube agora.`, `R r: Fala, galera! Breno Salazar! E olha só quem está aqui do meu lado!`, `E p: Você está transmitindo o rádio?`, `R i: Estou transmitindo você. O rádio é o cenário.`, `B e: Breno, vinte e um anos, a contratação mais comentada do ano. Por que ${c.g('ele', 'ela')}?`,
      (c.S.rivais || []).some(x => x.fim === 'time') ? `R f: Porque Nando Farias agora joga do seu lado. Alguém tem que ficar do outro.` : `R f: Porque Nando Farias parou de tentar. Alguém tem que tentar.`, `R p: Eu tinha um pôster seu, sabia? Tirei da parede ontem. Atrapalha o foco.`, '?'], [
      { t: '"Guarda o pôster. Você vai querer de volta."', e: 'i', fx: { fama: 6, ego: 5, torcida: 4 }, do: S => { S.rival.visto = 1; tom(S, -8); }, r: c => [`B r: Isso vai para a abertura do programa.`, `R r: Gostei! Alguém corta esse pedaço para mim?`] },
      { t: '"Joga primeiro. Depois a gente conversa."', e: 'e', fx: { tecnico: 5, moral: 5 }, do: S => { S.rival.visto = 1; }, r: c => [`> pausa 600`, `R e: … Fechado.`, `B p: É a primeira vez que ele responde com uma palavra só.`] },
      { t: 'Rir e pedir um autógrafo', diz: 'Assina aqui para mim. Vai valer dinheiro um dia.', fx: { fama: 4, vestiario: 4, ego: -6 }, do: S => { S.rival.visto = 1; tom(S, 14); }, r: c => [`R s: Sério?`, `*: Ele assina com a mão tremendo. O microfone pega o barulho da caneta.`] }], { ...cas, elenco: ['rival', 'bia'], tempo: 11 });
    urg('adeus1', 'posto', 'rival', fim(1), c => [
      `*: Cinco da manhã, posto de estrada. O ônibus deles e o seu pararam na mesma bomba. Breno está sozinho, sem telefone.`, `E p: Acabou a bateria?`, `R t: Joguei fora. O telefone. Numa lixeira, em algum lugar da rodovia.`, `> pausa 500`, `R p: ${conta(c)}. Eu li tudo o que escreveram. Um por um. Até as três da manhã.`, `R t: Tem gente que eu nem conheço dizendo para eu parar de jogar.`, `R e: E você não postou nada. Nas três vezes. Por quê?`, '?'], [
      { t: '"Porque eu sei como é ler aquilo."', fx: { moral: 8, ego: -8, vestiario: 6 }, do: S => { sela(S, 'paz', 45); S.attrs.dri += 1; }, r: c => [`> pausa 800`, `R c: Ninguém tinha me falado isso.`, `E: Liga para alguém que te conhecia antes. Só para ela. Sem câmera.`, `R f: Minha avó. Ela acha que eu trabalho em escritório.`, `*: Ele pede uma ficha no balcão. O telefone público ainda funciona.`, `R r: ${c.n}! Você ganhou! Todas! Avisa lá!`] },
      { t: '"Você joga melhor sem o telefone."', diz: 'Reparou? No segundo tempo de ontem você não olhou para a câmera. Foi o seu melhor.', fx: { tecnico: 6, moral: 6 }, do: S => { sela(S, 'conselho', 30); S.attrs.pas += 1; }, r: c => [`R s: Você reparou nisso?`, `E: É o meu trabalho reparar em você.`, `R f: Era. Agora eu vou procurar outro alvo. Você cansa.`] },
      { t: '"Bom, alguém tinha que perder."', e: 'i', fx: { ego: 8, fama: 4 }, do: S => sela(S, 'orgulho', -25), r: c => [`R e: É.`, `*: Ele sobe no ônibus e senta na última fileira. A cortina fecha.`] }], { ...cas, tema: 'casa' });

    urg('novo2', 'aeroporto', 'rival', novo(2), c => [
      `*: Portão de embarque. Dois times, um voo atrasado. Um homem alto lê um caderno de capa preta, em pé, sem se encostar em nada.`, `K e: Iker Duarte. Contrataram para um serviço só.`, `E p: Qual?`, `K p: Olha a capa do caderno.`, `*: Na capa, com letra de forma, está o seu nome.`, `R e: Cento e quarenta e dois jogos. Vi todos.`, `R: Nando jogava com raiva e Breno, com plateia. Eu não preciso de nenhum dos dois.`, '?'], [
      { t: '"E o que o caderno diz de mim?"', e: 'p', fx: { tecnico: 6, moral: 3 }, do: S => { S.rival.visto = 1; S.attrs.pas += .5; tom(S, 6); }, r: c => [`R: Que você perguntaria isso.`, `*: Ele vira a página para você ver. Está escrito, com data de ontem.`] },
      { t: '"Vai precisar de outro caderno."', e: 'i', fx: { ego: 5, moral: 7 }, do: S => { S.rival.visto = 1; tom(S, -6); }, r: c => [`R e: Eu trouxe três.`, `K r: Desculpa. Essa foi boa.`] },
      { t: 'Oferecer o lugar ao lado', diz: 'Senta. O voo ainda vai demorar.', mudo: 1, fx: { ego: -5, vestiario: 4 }, do: S => { S.rival.visto = 1; tom(S, 12); }, r: c => [`> pausa 700`, `R s: Isso eu não tinha previsto.`, `*: Ele anota alguma coisa e se senta. Com uma cadeira de distância.`] }], { ...cas, elenco: ['rival', 'capitao'], tempo: 11, tema: 'tensa' });
    urg('adeus2', 'garagem', 'rival', fim(2), c => [
      `*: Garagem do estádio, uma hora depois do jogo. Uma lâmpada falha. Encostado na coluna, Iker espera, com o caderno preto na mão.`, `R e: Último da lista a sair. Doze vezes seguidas. Também anotei isso.`, `E: O que você quer, Iker?`, `R p: Entender. ${conta(c)}. Eu não errei a conta em nenhuma das vezes. Conferi.`, `R t: Você fez coisas que não estavam em lugar nenhum. Eu preciso saber onde você as aprendeu.`, '?'], [
      { t: '"Numa quadra, com ${oD}."', fx: { davi: 12, moral: 8, ego: -5 }, do: S => { sela(S, 'quadra', 40); S.attrs.dri += 1; }, r: c => [`R s: Uma quadra.`, `E f: Cimento, trave torta. A regra era não repetir jogada. Quem repetia buscava a bola na casa da dona Neusa.`, `> pausa 900`, `R f: Não repetir. … Ninguém escreve isso num caderno.`, `*: Ele arranca a última página, em branco, e te entrega. Depois joga o resto no lixo.`] },
      { t: '"Eu também não sei. Só sinto."', fx: { moral: 9, energia: 5 }, do: S => { sela(S, 'paz', 25); S.attrs.fin += .8; }, r: c => [`R p: Você sente. Antes de saber.`, `R e: Eu sempre soube, e nunca senti.`, `*: Ele estende a mão. Desta vez o aperto dura mais de um segundo.`] },
      { t: '"Procura no caderno."', e: 'i', fx: { ego: 8, moral: 5 }, do: S => sela(S, 'orgulho', -15), r: c => [`R e: Já procurei.`, `*: O carro dele sai sem fazer barulho. O caderno fica em cima do capô do seu, aberto na página do seu nome. Embaixo, uma palavra só: "Imprevisível".`] }], { ...cas, tema: 'tensa' });

    urg('novo3', 'padaria', 'rival', novo(3), c => [
      `*: Sete da manhã. Você vai pagar o café e o rapaz do balcão diz que já está pago.`, `R f: Espero que não se importe. É uma mania minha.`, `E s: Luca Ferrante?`, `R: Trinta e sete anos, dois joelhos operados e um contrato de um ano só. Me perguntaram contra quem eu queria terminar.`, `R f: Eu disse o seu nome antes de acabarem a pergunta.`, `E p: Eu via você jogar quando era criança.`, `R r: Não diga essas coisas antes do café. Machuca.`, '?'], [
      { t: '"Vai ser uma honra."', fx: { moral: 7, ego: -7, tecnico: 3 }, do: S => { S.rival.visto = 1; tom(S, 25); }, r: c => [`R f: A honra é minha. Mas em campo eu esqueço, viu? Peço desculpa desde já.`] },
      { t: '"Não vou aliviar para você."', e: 'e', fx: { moral: 7, ego: 4 }, do: S => { S.rival.visto = 1; }, r: c => [`R f: Se aliviar, eu nunca te perdoo.`, `*: Ele limpa o farelo da mesa com a mão, dobra o jornal e vai treinar. Chega duas horas antes de todo mundo.`] },
      { t: '"Por que você não para?"', fx: { tecnico: 3, familia: 4 }, do: S => { S.rival.visto = 1; tom(S, 8); }, r: c => [`> pausa 800`, `R p: Porque ainda não sei quem eu sou quando o jogo acaba.`, `R f: Você vai entender. Tomara que demore.`] }], { ...cas, tema: 'casa' });
    urg('adeus3', 'estadio', 'rival', fim(3), c => [
      `*: O estádio esvaziou faz tempo. Só as luzes ficaram. Luca está sentado na marca do pênalti, descalço.`, `R f: Pedi ao vigia mais dez minutos. Ele me deu a noite.`, `R p: ${conta(c)}. Foi hoje, sabe? Na última bola eu vi o que você ia fazer. Entendi tudo. E as pernas não foram.`, `R t: É assim que acaba. A cabeça chega e o corpo já foi embora.`, `> pausa 800`, `R f: Nando com a raiva, o menino com a câmera, o espanhol com o caderno. E eu. Você passou por todos nós.`, `R: Não sobrou ninguém, ${c.n}. O que você vai fazer agora?`, '?'], [
      { t: '"Agora eu jogo por mim."', fx: { moral: 14, energia: 8, ego: -4 }, do: S => { sela(S, 'livre', 40); for (const k in S.attrs) S.attrs[k] += .4; }, r: c => [`R f: Demorei vinte anos para chegar nessa resposta.`, `*: Ele amarra as chuteiras uma na outra e pendura no seu ombro.`, `R c: Leva. Elas ainda têm uns gols. Eu é que não tenho mais.`] },
      { t: '"Vem. Bate o último."', diz: 'Levanta. Eu fico no gol. Bate o último.', fx: { torcida: 8, moral: 10, fama: 5 }, do: S => sela(S, 'ultimo', 50), r: c => [`R r: Descalço?`, `E f: Descalço.`, `> som chute`, `*: A bola entra devagar, encostada na trave. O vigia, sozinho na arquibancada, aplaude em pé.`, `R c: Que barulho lindo faz uma rede.`] },
      { t: '"Eu fico no topo."', e: 'e', fx: { ego: 10, fama: 6, moral: 7 }, do: S => sela(S, 'orgulho', 0), r: c => [`R p: É um lugar bonito. Venta muito.`, `R f: Se um dia der saudade de companhia, eu moro perto. Tem café.`] }], { traje: 'time', tema: 'triste', vazio: 1 });
  }
  /* no fim da carreira: o que aconteceu com cada um */
  const DEPOIS = [null, { paz: 'Trocou as transmissões por uma escolinha. A avó descobriu a verdade pela televisão.', conselho: 'Virou um jogador de seleção no dia em que parou de olhar para a câmera.', orgulho: 'Tem doze milhões de seguidores. Nunca apagou o vídeo em que perde para você.' }, { quadra: 'Mandou construir uma quadra de cimento em casa. A trave é torta de propósito.', paz: 'Virou auxiliar técnico. Na prancheta dele, sobra sempre um espaço em branco.', orgulho: 'Publicou um livro de táticas. O capítulo final tem uma página só, e é sobre você.' }, { livre: 'Descobriu quem era quando o jogo acaba: um avô que chega cedo em tudo.', ultimo: 'Conta para todo mundo que o último gol da carreira foi descalço. Você confirma.', orgulho: 'Manda um postal por ano. Atrás está sempre escrito: "Venta muito aí em cima?"' }];
  const depois = r => { const p = DEPOIS[r.q]; return p && [R[r.q].n, `${p[r.fim] || p.orgulho} O placar entre vocês terminou em ${r.v} a ${r.p}.`]; };
  return { R, F, de, cenas, depois };
})();
if (typeof module !== 'undefined') module.exports = Rivais;
