/* Jogar em outro país: quem se muda com você, quem fica e como cada um aparece nas cenas.
   S.mem.vem = { p: país, f: a família mora com você, d: quem veio antes de você também, s: temporada da decisão }. */
const Longe = (() => {
  const cr = () => typeof Career !== 'undefined' ? Career : require('./career.js'), vd = () => typeof Vida !== 'undefined' ? Vida : require('./vida.js');
  const pais = lg => lg === 'A' || lg === 'B' ? 'BRA' : String(lg || '').replace(/2$/, ''), dClube = (S, id) => pais((cr().club(S, id) || {}).lg);
  const casa = S => dClube(S, S.homeId), aqui = S => dClube(S, S.clubId), fora = S => aqui(S) !== casa(S);
  /* quem está perto de você no dia a dia */
  function junto(S) { if (!fora(S)) return { f: 1, d: 1, a: dClube(S, S.rafa.club) === aqui(S) }; const v = S.mem.vem || S.mem.vemU || {}; return { f: !!v.f, d: !!v.d, a: dClube(S, S.rafa.club) === aqui(S) }; }
  const define = (S, f, d) => { S.mem.vem = S.mem.vemU = { p: aqui(S), f: +f, d: +d, s: S.season }; };
  const passa = S => { if (!fora(S) && S.mem.vem) { S.mem.vem = null; S.mem.vemU = null; S.mem.jaMorou = 1; } }; // voltou ao país de casa: todos voltam a ficar perto
  const CH = { fam: 'f', davi: 'd', amigo: 'a' }, BAIRRO = ['quadra', 'oficina', 'padaria', 'mirante', 'rua', 'garagem', 'posto'], LAR = ['casa', 'apto', 'cobertura', 'mansao'];
  const falta = (S, l) => { const j = junto(S); return [...new Set(l)].filter(q => CH[q] && !j[CH[q]]); };
  /* a cena pode acontecer? Conversas pequenas do bairro e da casa antiga só com quem está perto; visitas não vêm uma atrás da outra */
  function pode(S, e) {
    if (!fora(S) || e.fila || /^(mudaQuem|voltaCasa|abertura)/.test(e.id)) return true; const cena = typeof e.cena === 'function' ? e.cena(S) : e.cena, el = Array.isArray(e.elenco) ? e.elenco : [e.quem], f = falta(S, el);
    if (e.mini || /^(cl|ex)[A-Z]/.test(e.id)) return !f.length && !(cena === 'quadra' || cena === 'oficina'); if (!f.length || e.urg) return true;
    return S.season * 100 + S.week - (S.mem.visita || -99) >= 5;
  }
  /* visitas: cada frase aparece uma vez antes de repetir. n = nomes, p = mais de uma pessoa */
  const VEM = [(n, p) => `${n} ${p ? 'chegaram' : 'chegou'} ontem para uma visita de cinco dias. São três malas, e só uma tem roupa.`, (n, p) => `${n} ${p ? 'atravessaram' : 'atravessou'} o mundo para passar a semana com você. O sofá virou cama.`, (n, p) => `A campainha toca. Você esperava uma encomenda. ${p ? 'São' : 'É'} ${n}, com cara de avião.`, (n, p) => `${n} ${p ? 'vieram' : 'veio'} passar uns dias. O relógio da cozinha ainda marca a hora do Brasil, por segurança.`, (n, p) => `Semana de visita. ${n} já ${p ? 'reclamaram' : 'reclamou'} do frio, do pão e do preço do pão.`, (n, p) => `${n} ${p ? 'tinham' : 'tinha'} passagem guardada desde o mês passado. Hoje, enfim, a porta abre.`, (n, p) => `Folga curta no clube e visita em casa: ${n}, por quatro noites contadas.`, (n, p) => `Você foi buscar ${n} no aeroporto. No caminho, ${p ? 'dormiram os dois' : 'dormiu no meio de uma frase'}.`],
    VAI = [() => `Quatro dias de folga. Dois aviões, uma van e, no fim, a rua onde você cresceu.`, () => `O calendário deu uma brecha. Você cruza o oceano com uma mochila e chega antes do café.`, () => `Folga do campeonato. Você pega o voo da noite e volta ao bairro por três dias.`, () => `Pausa na temporada. O passaporte ganha mais um carimbo e você ganha um fim de semana em casa.`, () => `Você não avisou ninguém. Só comprou a passagem e veio passar a folga.`, () => `Onze horas de voo para três dias de bairro. A conta fecha.`];
  function frase(S, k, l) { const m = S.mem.fv = S.mem.fv || {}, v = m[k] = m[k] || []; if (v.length >= l.length) v.splice(0, l.length - 1); let i = l.findIndex((x, q) => !v.includes(q)); v.push(i); return l[i]; }
  /* acerta uma cena para quem joga longe: a casa vira a sua casa de lá, e quem não se mudou aparece em visita */
  function ajusta(S, o, c) {
    if (!fora(S) || o.id && /^(mudaQuem|voltaCasa|abertura)/.test(o.id)) return o; const nome = { fam: c.F, davi: c.D, amigo: S.amigo }, f = falta(S, o.elenco || []), lar = vd().lar(S), e = { ...o, roteiro: [...o.roteiro] }; let t = '';
    if (LAR.includes(o.cena)) e.cena = lar; const n = f.map(q => nome[q]), nomes = n.length > 1 ? n.slice(0, -1).join(', ') + ' e ' + n.at(-1) : n[0];
    if (o.cena === 'quadra' || o.cena === 'oficina' || f.length && BAIRRO.includes(o.cena)) t = frase(S, 'vai', VAI)(); else if (f.length) t = frase(S, 'vem', VEM)(nomes, n.length > 1);
    if (t) { S.mem.visita = S.season * 100 + S.week; let i = 0; while (typeof e.roteiro[i] === 'string' && e.roteiro[i][0] === '>') i++; e.roteiro.splice(i, 0, `*: ${t}`); }
    return e;
  }
  /* cortes no meio da conversa que levavam para a casa antiga */
  const linhas = (S, l) => { if (!fora(S)) return l; const j = junto(S); return l.map(x => typeof x === 'string' && x.startsWith('> escuro [casa') ? j.f && j.d ? x.replace(/\[casa/, '[' + vd().lar(S)) : x.replace(/\] .*/, '] Na primeira folga, de volta para casa') : x); };

  function cenas({ ev }) {
    const pede = S => fora(S) && !S.wc && (!cr().league(S).eu || S.done.europa), lar = S => vd().lar(S), x = { traje: 'casual', trajes: { davi: 'casual', fam: 'casual' }, elenco: [], urg: 1, tempo: 16 };
    const ops = (fam, davi, ninguem) => [
      { t: 'Trazer os dois', nota: 'Custa mais, e a casa fica cheia', diz: 'Arrumem as malas. Os dois.', e: 'f', fx: { familia: 14, davi: 10, moral: 8, dinheiro: -70 }, do: S => define(S, 1, 1), r: fam },
      { t: 'Trazer só a família', nota: '${D} fica e aparece em visitas', diz: 'Vem morar comigo, ${voc}.', e: 'f', fx: { familia: 12, moral: 5, davi: -3, dinheiro: -45 }, do: S => define(S, 1, 0), r: davi[0] },
      { t: 'Chamar só ${D}', nota: 'A família fica e aparece em visitas', diz: '${D}, eu preciso de você aqui.', e: 'f', fx: { davi: 12, moral: 5, familia: -4, dinheiro: -35 }, do: S => define(S, 0, 1), r: davi[1] },
      { t: 'Cada um no seu lugar', nota: 'Os dois ficam. Telefone e visitas', diz: 'A vida de vocês é aí. Eu ligo todo dia.', e: 't', fx: { energia: 6, tecnico: 4, familia: -3 }, do: S => define(S, 0, 0), r: ninguem }];
    ev('mudaQuem', lar, 'fam', S => pede(S) && !S.mem.vem && !S.mem.jaMorou, c => [
      `*: Outro país, outro fuso. Na sala, três cadeiras que ninguém usou ainda.`, `> som fone`, `@F s: Está comendo direito?`, `E r: Estou tentando.`, `@D p: Mostra a casa! Vira esse telefone!`, `*: Você mostra a sala, o corredor e dois quartos com a cama feita e ninguém dentro.`, `@F t: Quanto quarto vazio.`, '?'], ops(
      c => [`> escuro [${lar(c.S)}] Três semanas depois`, `> som passo`, `> entra F dir`, `> entra D dir`, `F b: Prenderam o meu tempero na alfândega!`, `D c: Eu trouxe onze casacos. Está fazendo sol.`, `*: Na primeira noite, os três falam ao mesmo tempo. A casa finalmente tem barulho.`],
      [c => [`> escuro [${lar(c.S)}] Três semanas depois`, `> entra F dir`, `F s: Onde fica o fogão?`, `E r: É aquela pedra preta ali.`, `F e: Isso é uma mesa.`, `> som msg`, `@D f: Cuida bem ${c.f.a === 'a' ? 'dela' : 'dele'}. Eu cuido da oficina.`], c => [`> escuro [${lar(c.S)}] Três semanas depois`, `> entra D dir`, `D i: Fechei a oficina por um tempo. Pus uma placa: "Volto quando for campeão".`, `E p: Você ou eu?`, `D r: Quem chegar primeiro.`, `> som msg`, `@F f: Aqui está tudo bem. Comam.`]],
      c => [`@F f: Todo dia não precisa. Dia sim, dia não.`, `@D i: Mentira. ${c.F} já está com o telefone no colo desde as cinco.`, `*: Você combina as visitas no calendário da geladeira: duas por ano, sem contar as finais.`]), x);
    ev('mudaQuem2', lar, 'davi', S => pede(S) && S.mem.vem && S.season > S.mem.vem.s && !(S.mem.vem.f && S.mem.vem.d) && S.week >= 3, c => [
      `*: Um ano aqui. Você já sabe pedir café sem apontar.`, `> som fone`, `@D s: Posso perguntar uma coisa sem você rir?`, `E i: Não prometo.`, `@D p: Aquele convite de morar aí ainda está de pé, ou mudou alguma coisa?`, `@F: Eu não pedi para perguntar nada!`, '?'], ops(
      c => [`> escuro [${lar(c.S)}] No mês seguinte`, `> entra F dir`, `> entra D dir`, `F i: Só vim ver se você estava lavando a roupa separada.`, `E r: Com sete malas?`, `D r: Uma é minha!`],
      [c => [`> escuro [${lar(c.S)}] No mês seguinte`, `*: Você abre a geladeira e não reconhece nada. Tem comida de verdade.`, `> entra F dir`, `F f: Senta. Esfria.`], c => [`> escuro [${lar(c.S)}] No mês seguinte`, `> entra D dir`, `D c: O motorista do táxi sabia a sua escalação inteira!`, `E p: E você?`, `D i: Corrigi dois nomes.`]],
      c => [`@D f: Tudo bem. Alguém precisa ficar para contar como você era ruim no gol.`, `@F r: ${c.S.apelido} sempre foi ruim no gol!`]), x);
    ev('mudaQuem3', lar, 'fam', S => pede(S) && !S.mem.vem && S.mem.jaMorou, c => [
      `*: De novo longe de casa. Desta vez você já sabe onde comprar o adaptador da tomada.`, `> som fone`, `@F i: O passaporte ainda vale. Eu conferi.`, `E p: Conferiu por quê?`, `@F: Por nada.`, `@D r: Conferiu três vezes!`, '?'], ops(
      c => [`> escuro [${lar(c.S)}] Dez dias depois`, `> entra F dir`, `> entra D dir`, `D i: Desta vez eu trouxe só dois casacos.`, `F s: E eu trouxe os outros nove.`],
      [c => [`> escuro [${lar(c.S)}] Dez dias depois`, `> entra F dir`, `F f: Este tem fogo de verdade. Aqui dá para morar.`], c => [`> escuro [${lar(c.S)}] Dez dias depois`, `> entra D dir`, `D s: Qual é o meu quarto?`, `E f: O da janela.`, `D c: Você nunca me deu o da janela!`]],
      c => [`@F f: Então eu guardo o passaporte na gaveta de cima. Na de cima, viu?`]), x);
  }
  return { pais, fora, junto, define, passa, falta, pode, ajusta, linhas, cenas, VEM, VAI };
})();
if (typeof module !== 'undefined') module.exports = Longe;
