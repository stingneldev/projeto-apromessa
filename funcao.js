/* Função tática: em cada jogo o treinador pede um jeito de jogar. O motor mede o que você fez (st.tat, em segundos de uma partida de 3 minutos);
   cumprir ou ignorar pesa na briga pela vaga (S.mem.fn, de -5 a 5) e nas conversas com ele (S.mem.fnS, sequência; S.mem.fnR, o último resultado). */
const Funcao = (() => {
  const cr = () => typeof Career !== 'undefined' ? Career : require('./career.js');
  /* t: o pedido · d: como se faz · g: o que ele grita do banco · m: medida · a: meta no jogo inteiro · u: unidade */
  const F = {
    press: { t: 'Marcar a saída de bola', d: 'Fique perto de quem sai jogando no campo deles', g: 'Sobe! Não deixa eles saírem!', m: 'press', a: 5, u: 's' },
    abre: { t: 'Abrir na ponta', d: 'Fique perto da linha lateral quando o seu time tem a bola', g: 'Abre! Pisa na linha!', m: 'abre', a: 20, u: 's' },
    area: { t: 'Pisar na área', d: 'Chegue à área, pelo meio, quando o seu time está no ataque', g: 'Entra na área! Tem que ter gente lá!', m: 'area', a: 2, u: 's' },
    volta: { t: 'Voltar para marcar', d: 'Fique atrás da linha da bola quando eles atacam', g: 'Volta! Ajuda atrás!', m: 'volta', a: 5, p2: { LD: 16, LE: 16, MEI: 10 }, u: 's' },
    segura: { t: 'Segurar o resultado', d: 'Fique atrás da linha da bola quando eles atacam', g: 'Fecha! Ninguém passa!', m: 'volta', a: 6, p2: { LD: 18, LE: 18, MEI: 12 }, u: 's' },
    solta: { t: 'Soltar a bola rápido', d: 'Acerte passes até dois segundos depois de receber', g: 'Um toque! Solta essa bola!', m: 'solta', a: 3 },
    meio: { t: 'Proteger a frente da área', d: 'Fique no meio, entre a bola e o seu gol, quando eles atacam', g: 'Fecha o meio! O meio!', m: 'meio', a: 9, u: 's' },
    linha: { t: 'Segurar a posição', d: 'Não passe do meio-campo quando o seu time ataca', g: 'Fica! Não sobe!', m: 'linha', a: 22, u: 's' },
    adianta: { t: 'Jogar adiantado', d: 'Saia do gol quando o seu time tem a bola', g: 'Sai do gol! Joga com eles!', m: 'adianta', a: 7, u: 's' },
    saida: { t: 'Sair jogando', d: 'Acerte passes com o time, sem chutão', g: 'No chão! Joga no chão!', m: 'solta', a: 0, p: 2 }
  };
  const PON = ['abre', 'volta', 'press', 'area'], ATA = ['press', 'area', 'volta', 'solta'], LAT = ['abre', 'volta', 'solta'], MC = ['meio', 'solta', 'press'];
  const POS = { GOL: ['saida', 'adianta'], ZAG: ['linha', 'meio', 'solta'], LD: LAT, LE: LAT, VOL: MC, MC, MEI: ['solta', 'press', 'area', 'volta'], MD: PON, ME: PON, PD: PON, PE: PON, SA: ATA, ATA };
  const feito = (f, st) => f.p ? st.passOk : Math.floor((st.tat || {})[f.m] || 0);
  /* o mesmo jogo devolve sempre o mesmo pedido; ele não repete o do jogo anterior e olha para o adversário */
  function doJogo(S, m, r) {
    if (!m || m.k === 'W' || r === 'fora' || r === 'reserva-fim') return null; const l = POS[S.pos] || MC, k = S.season * 7 + S.results.length, dif = m.opp.lvl - m.my.lvl + (m.home ? 0 : 3); let id = l[k % l.length];
    if (S.mem.fnQ && l.includes(S.mem.fnQ) && k % 2) id = S.mem.fnQ; if (dif > 4 && l.includes('volta')) id = 'volta'; else if (dif < -5 && k % 2 && l.includes('press')) id = 'press'; if (id === S.mem.fnU) id = l[(l.indexOf(id) + 1) % l.length]; if (id === 'volta' && (dif > 6 || m.elim)) id = 'segura';
    const f = F[id], parte = (90 - cr().startMin(r)) / 90, meta = Math.max(2, Math.round(((f.p2 || {})[S.pos] || f.a || f.p) * parte));
    return { id, fn: 1, t: f.t, d: f.d, g: f.g, u: f.u, meta, ok: s => s.fn !== undefined ? !!s.fn : feito(f, s) >= meta, n: s => s.fn !== undefined ? [s.fn ? meta : Math.floor(meta / 3), meta] : [Math.min(feito(f, s), meta), meta] };
  }
  /* depois do jogo */
  function fecha(S, p, ok, res) {
    if (!p) return null; const M = S.mem, gol = res.st.goals + res.st.assists > 0, par = S.pos === 'GOL' ? res.score[1] === 0 : gol; M.fnU = p.id === 'segura' ? 'volta' : p.id; M.fn = Math.max(-5, Math.min(5, (M.fn || 0) + (ok ? 1 : par ? -.5 : -1))); M.fnS = ok ? Math.max(0, M.fnS || 0) + 1 : Math.min(0, M.fnS || 0) - 1; M.fnR = ok ? 'ok' : par ? 'gol' : 'nao'; M.fnT = p.t.toLowerCase(); M.fnW = S.season * 100 + S.week;
    cr().fx(S, ok ? { tecnico: 4, vestiario: 1 } : { tecnico: par ? -1 : -4 }); const s = Math.abs(M.fnS), t = p.t.toLowerCase();
    return ok ? `Função cumprida: ${t}.${s > 2 ? ` São ${s} jogos seguidos, e a sua vaga fica mais firme.` : ''}` : par ? `Você decidiu, mas não cumpriu a função: ${t}. O treinador reparou nas duas coisas.` : `Função ignorada: ${t}.${s > 2 ? ` São ${s} jogos seguidos, e a sua vaga corre risco.` : ' O treinador anotou.'}`;
  }
  const peso = S => Math.max(-5, Math.min(5, S.mem.fn || 0)) * 1.8, zera = S => { S.mem.fn = S.mem.fnS = 0; S.mem.fnR = S.mem.fnQ = S.mem.fnU = null; };

  function cenas({ urg, tec }) {
    const livre = S => !S.out && !S.wc && S.week > 1 && tec(S) !== 'capitao', el = { elenco: ['capitao'] }, limpa = S => { S.mem.fnS = 0; };
    const boa = S => livre(S) && (S.mem.fnS || 0) >= 3, ma = S => livre(S) && (S.mem.fnS || 0) <= -3, gol = S => livre(S) && S.mem.fnR === 'gol';
    urg('fnMau', 'video', 'capitao', ma, c => [
      `*: A tela mostra três jogos ao mesmo tempo. Em todos, um círculo vermelho. É você, fora do lugar.`, `${c.tl} e: Três pedidos. Três vezes a mesma cadeira vazia no campo.`, `K p: Eu passei os três jogos gritando o seu nome para trás.`, `${c.tl}: Eu não estou bravo. Eu quero entender. Você não ouviu ou não concorda?`, '?'], [
      { t: '"Eu não concordo com a função."', e: 'e', fx: { tecnico: 3, ego: 4 }, do: S => { limpa(S); S.mem.fn = Math.max(-1, S.mem.fn || 0); }, r: c => [`${c.tl} p: Então fala antes do jogo, na minha sala. Durante, você faz. Depois, a gente briga.`, `K s: Eu assino como testemunha.`] },
      { t: '"Eu me perco no jogo. Preciso de ajuda."', e: 't', fx: { tecnico: 7, ego: -6, moral: 2 }, do: S => { limpa(S); S.attrs.def += .4; S.attrs.pas += .4; }, r: c => [`${c.tl} s: Isso a gente resolve com vídeo. Amanhã, sete horas.`, `K f: Eu fico do seu lado no campo. Se eu apontar, vai.`] },
      { t: '"O time precisa de mim livre."', e: 'i', fx: { tecnico: -9, ego: 9, vestiario: -5 }, do: limpa, r: c => [`K b: O time precisa de onze.`, `${c.tl} e: Livre você vai ficar. No banco tem bastante espaço.`] }], { ...el, tempo: 12, traje: 'agasalho', tema: 'tensa' });
    urg('fnBom', 'refeitorio', 'capitao', boa, c => [
      `*: O treinador senta na sua mesa com a bandeja. Isso não acontece com ninguém. O refeitório percebe.`, `${c.tl}: Três jogos fazendo o que eu pedi. Sabe quantos conseguem?`, `K r: Eu. Uma vez. Em 2019.`, `${c.tl} f: Quero que você mostre aos mais novos como se faz.`, '?'], [
      { t: 'Aceitar e ensinar', diz: 'Amanhã, depois do treino. Meia hora.', fx: { tecnico: 6, vestiario: 8, energia: -3 }, do: limpa, r: c => [`*: Aparecem dois. Na semana seguinte, seis.`] },
      { t: 'Pedir algo em troca', diz: 'Eu ensino. E o senhor me escuta uma vez por semana.', e: 'i', fx: { tecnico: 4, ego: 4, moral: 4 }, do: limpa, r: c => [`${c.tl} r: Quinta-feira. Cinco minutos. Eu trago o relógio.`] },
      { t: '"Prefiro mostrar em campo."', fx: { tecnico: 3, moral: 4, ego: -2 }, do: limpa, r: c => [`${c.tl} s: Já está mostrando.`] }], { ...el, tempo: 12, traje: 'agasalho' });
    urg('fnGol', 'vestiario', 'capitao', gol, c => [
      `*: O vestiário grita o seu nome. O treinador espera o barulho baixar.`, `${c.tl}: Bonito lance. Agora me diz: quem estava no seu lugar quando eles quase empataram?`, `*: Ninguém responde. O lateral levanta a mão, sem fôlego.`, '?'], [
      { t: '"Ele. E eu devo essa a ele."', e: 't', fx: { vestiario: 9, tecnico: 5, ego: -5 }, do: S => { S.mem.fnR = null; }, r: c => [`K f: Paga em corrida. Na próxima, você cobre.`] },
      { t: '"Se eu estivesse lá, não tinha gol."', e: 'e', fx: { ego: 8, tecnico: -5, torcida: 2 }, do: S => { S.mem.fnR = null; }, r: c => [`${c.tl} e: Pode ser. Mas um dia a conta não fecha, e o nome que sai no jornal não é o do lateral.`] },
      { t: '"O senhor quer o gol ou quer a função?"', e: 'i', fx: { ego: 4, moral: 4 }, do: S => { S.mem.fnR = null; }, r: c => [`${c.tl} i: Quero os dois. Eu sou treinador. Meu trabalho é ser injusto.`, `K r: Isso ele nunca tinha admitido.`] }], { ...el, tempo: 11, traje: 'time' });
    urg('fnQuer', 'ct', 'capitao', S => livre(S) && S.stats.j >= 6 && S.r.tecnico >= 45 && !['GOL'].includes(S.pos), c => { const l = POS[c.S.pos] || MC; return [
      `*: O treinador risca o campo com a ponta da chuteira e entrega o apito na sua mão.`, `${c.tl}: Eu já sei o que eu quero de você. Agora me diz o que você quer fazer em campo.`, `K i: Aproveita. Ele nunca pergunta duas vezes.`, `${c.tl} p: Hoje eu peço ${F[l[0]].t.toLowerCase()} ou ${F[l[1]].t.toLowerCase()}. Escolhe.`, '?']; }, [
      { t: 'O primeiro pedido', diz: 'O primeiro. É onde eu me sinto em casa.', fx: { tecnico: 5, moral: 4 }, do: S => { S.mem.fnQ = (POS[S.pos] || MC)[0]; }, r: c => [`${c.tl}: Anotado. Vou pedir isso mais vezes. E vou cobrar mais também.`] },
      { t: 'O segundo pedido', diz: 'O segundo. É o que o time mais precisa.', fx: { tecnico: 5, vestiario: 5 }, do: S => { S.mem.fnQ = (POS[S.pos] || MC)[1]; }, r: c => [`K f: Boa. É o que ninguém quer fazer.`] },
      { t: '"O que o jogo pedir."', e: 'p', fx: { tecnico: 8, ego: -5 }, do: S => { S.mem.fnQ = null; }, r: c => [`${c.tl} s: Resposta de quem quer ser treinador um dia.`] }], { ...el, tempo: 13, traje: 'agasalho' });
    urg('fnMau2', 'escritorio', 'capitao', S => ma(S) && S.done.fnMau && S.season > 1, c => [
      `*: Na mesa do treinador, a prancheta do próximo jogo. O seu ímã está fora do campo, virado para baixo.`, `${c.tl}: Eu te dei a função, o vídeo e a conversa. Falta alguma coisa que eu não te dei?`, `K s: Ele me chamou aqui para eu não ter que ouvir de outra pessoa.`, '?'], [
      { t: 'Virar o ímã para cima', diz: 'Me dá um jogo. Se eu não fizer, eu mesm${o} viro de volta.', e: 'e', fx: { tecnico: 8, moral: 4 }, do: S => { limpa(S); S.mem.fn = -1; }, r: c => [`${c.tl} p: Um. Eu guardo o ímã no bolso até domingo.`] },
      { t: '"Deixa outra pessoa jogar."', e: 't', fx: { tecnico: -4, vestiario: 6, ego: -8, energia: 8 }, do: limpa, r: c => [`K p: Tem gente que nunca fala isso na carreira inteira.`] }], { ...el, tempo: 11, traje: 'casual', tema: 'tensa' });
    urg('fnBom2', 'arquibancada', 'capitao', S => boa(S) && S.done.fnBom && S.season > 1, c => [
      `*: Estádio vazio. O treinador aponta para o gramado lá embaixo, setor por setor, como quem mostra uma cidade.`, `${c.tl} p: Daqui dá para ver o que você faz sem a bola. Quase ninguém olha.`, `K i: Eu olho. Sou eu que corro menos por causa disso.`, `${c.tl}: Um dia vão te perguntar qual foi o seu melhor jogo. Não vai ser um de gol.`, '?'], [
      { t: '"Qual foi, para o senhor?"', e: 'p', fx: { tecnico: 6, moral: 6 }, do: limpa, r: c => [`${c.tl} s: O último. Você não tocou na bola por sete minutos, e eles não chegaram nenhuma vez.`] },
      { t: '"Vai ser de gol, sim."', e: 'r', fx: { ego: 4, moral: 5 }, do: limpa, r: c => [`${c.tl} r: Está bem. De gol. Mas marcando a saída.`] }], { ...el, tempo: 12, traje: 'casual' });
  }
  const agora = S => S.mem.fnW && S.mem.fnW >= S.season * 100 + S.week - 2, msgs = [
    ['caio', S => agora(S) && S.mem.fnR === 'nao', c => `Ele pediu "${c.S.mem.fnT}". Você fez outra coisa. Eu vi, ele viu, a mulher do café viu.`, [['No próximo eu faço.', { tecnico: 3 }, 'A mulher do café vai conferir.'], ['Ninguém é perfeito.', { ego: 3, vestiario: -2 }, 'Ela é.']]],
    ['caio', S => agora(S) && S.mem.fnR === 'ok', c => `Boa hoje. Fazer o que ele pede cansa mais do que marcar gol, eu sei.`, [['Cansa o dobro.', { vestiario: 5 }, 'E ninguém faz vídeo disso. Eu faria.'], ['Aprendi com o Rubens.', { vestiario: 7, ego: -2 }, 'Todo mundo aprendeu. Eu faltei nesse dia.']]],
    ['caio', S => agora(S) && (S.mem.fnS || 0) >= 2, c => `Você virou o exemplo na preleção de hoje. Três vezes. Estou contando para te odiar direito.`, [['Desculpa!', { vestiario: 5 }, 'Tarde demais. Já fiz um boneco.'], ['Anota tudo.', { ego: 3, vestiario: 2 }, 'Anotei "convencimento". Com desenho.']]]
  ];
  return { F, POS, doJogo, fecha, peso, zera, cenas, msgs };
})();
if (typeof module !== 'undefined') module.exports = Funcao;
