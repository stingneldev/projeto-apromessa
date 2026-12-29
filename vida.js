/* Vida fora de campo: onde você mora, o que dirige, a família e o bairro. S.vida = { casa, carro, f: { oficina, viagem }, b: { quadra, sala, onibus } }.
   Cada compra tem uma cena própria, uma só vez, e muda os cenários: a casa, a garagem, a oficina e a quadra da rua. */
const Vida = (() => {
  const cr = () => typeof Career !== 'undefined' ? Career : require('./career.js');
  const CASA = [{ n: 'Casa da família', d: 'Onde tudo começou', v: 0, cena: 'casa' }, { n: 'Apartamento próprio', d: 'Dormir sem barulho rende 1 ponto de energia por semana', v: 350, cena: 'apto', ev: 'vdApto' }, { n: 'Cobertura com piscina', d: '2 pontos de energia por semana e a cidade inteira aos seus pés', v: 2600, cena: 'cobertura', ev: 'vdCobertura' }, { n: 'Casa com campo', d: '3 pontos de energia por semana, e a família mora perto', v: 9000, cena: 'mansao', ev: 'vdMansao' }];
  const CARRO = [{ n: 'Sem carro', v: 0 }, { n: 'Hatch usado', d: 'Chega de ônibus lotado: 1 ponto de energia por semana', v: 45, tipo: 'hatch', cor: '#3f6f9f', ev: 'vdHatch' }, { n: 'Sedã novo', d: '1 ponto de energia e um pouco de moral por semana', v: 240, tipo: 'seda', cor: '#2b3038', ev: 'vdSeda' }, { n: 'Conversível', d: 'Chama a atenção: mais fama e mais ego', v: 1600, tipo: 'aberto', cor: '#d0a021', ev: 'vdEsporte' }];
  const OBRA = {
    reforma: { g: 'f', n: 'Reformar a casa da família', d: 'A relação com a família cai mais devagar', v: 180, fx: { familia: 14, moral: 4 }, ev: 'vdReforma' },
    oficina: { g: 'f', n: c => `Oficina nova para ${c.oD}`, d: 'Elevador, ferramentas novas e uma fachada que se vê da esquina', v: 220, fx: { davi: 18, familia: 6 }, ev: 'vdOficina' },
    viagem: { g: 'f', n: 'Férias com a família', d: 'Uma vez por temporada', v: 35, ano: 1, fx: { familia: 12, moral: 6, energia: 6 }, ev: 'vdViagem' },
    quadra: { g: 'b', n: 'Reformar a quadra da rua', d: 'Piso, luz e trave com rede, onde você aprendeu a jogar', v: 90, fx: { torcida: 6, moral: 6, ego: -5, fama: 1 }, ev: 'vdQuadra' },
    sala: { g: 'b', n: 'Sala de estudos no bairro', d: 'Quem treina na escolinha também estuda', v: 160, fx: { torcida: 5, moral: 5, ego: -6, fama: 2 }, ev: 'vdSala' },
    onibus: { g: 'b', n: 'Ônibus para o time do bairro', d: 'Trinta e dois lugares, para jogar fora e voltar cedo', v: 420, fx: { torcida: 8, moral: 6, ego: -6, fama: 2 }, ev: 'vdOnibus' }
  };
  const de = S => S.vida = S.vida || { casa: 0, carro: 0, f: {}, b: {} };
  const tem = (S, k) => { const o = OBRA[k], v = de(S); return k === 'reforma' ? !!(S.eq && S.eq.casa) : o.ano ? v[o.g][k] === S.season : !!v[o.g][k]; };
  /* a casa e o carro de antes entram no negócio por 70% do preço */
  const custo = (S, t, i) => { const l = t === 'casa' ? CASA : CARRO; return l[i].v - Math.round(l[de(S)[t]].v * .7); };
  const bens = S => { const v = de(S); return Math.round((CASA[v.casa].v + CARRO[v.carro].v) * .7); }, patrimonio = S => S.money + bens(S);
  const lar = S => { const n = de(S).casa; return n ? CASA[n].cena : (typeof Longe !== 'undefined' ? Longe : require('./longe.js')).fora(S) ? 'apto' : 'casa'; }; // na Europa, o clube aluga um apartamento
  /* devolve a cena da compra, ou nulo se ela já passou; falso quando o dinheiro não dá */
  function compra(S, t, i) {
    const v = de(S), o = t === 'casa' ? CASA[i] : t === 'carro' ? CARRO[i] : OBRA[i], c = t === 'obra' ? o.v : custo(S, t, i); if (!o || S.money < c || t !== 'obra' && i <= v[t] || t === 'obra' && tem(S, i)) return false; S.money = Math.round(S.money - c);
    if (t === 'obra') { cr().fx(S, o.fx); if (i === 'reforma') { S.eq = S.eq || {}; S.eq.casa = 1; } else v[o.g][i] = o.ano ? S.season : 1; } else { v[t] = i; cr().fx(S, t === 'casa' ? { moral: 5 + i, familia: 3 } : i === 3 ? { moral: 8, ego: 8, fama: 3 } : { moral: 6 }); }
    if (!o.ano) S.log.push({ y: S.year, t: `${t === 'obra' ? { f: 'Pela família', b: 'Pelo bairro' }[o.g] : t === 'casa' ? 'Casa nova' : 'Carro novo'}: ${txt(S, o.n).replace(/^./, q => q.toLowerCase())}.` }); return S.done[o.ev] ? null : o.ev;
  }
  const txt = (S, f) => typeof f === 'function' ? f((typeof Story !== 'undefined' ? Story : require('./story.js')).ctx(S)) : f;
  /* o que tudo isso rende por semana */
  const semana = S => { const v = de(S), b = Object.keys(v.b).length; return { energia: v.casa + (v.carro ? 1 : 0), moral: (v.casa > 1 ? .2 : 0) + (v.carro === 2 ? .3 : 0), fama: v.carro === 3 ? .12 : 0, torcida: b * .08, familia: (v.casa === 3 ? .4 : 0) + ((L => L.fora(S) && L.junto(S).f ? .25 : 0)(typeof Longe !== 'undefined' ? Longe : require('./longe.js'))) }; };
  /* o que os cenários precisam saber */
  const cena = S => { const v = de(S), c = CARRO[v.carro]; return { casa: v.casa, carro: c.tipo ? { tipo: c.tipo, cor: c.cor } : null, reforma: tem(S, 'reforma'), oficina: !!v.f.oficina, quadra: !!v.b.quadra, tacas: [...new Set((S.titles || []).slice().reverse().map(t => t.nome))].slice(0, 5), num: S.num, nome: S.apelido, fama: S.r.fama }; };
  const migra = S => { if (!S.vida) { S.vida = { casa: S.money >= 3000 ? 1 : 0, carro: 0, f: {}, b: {} }; } };

  /* ---------- tela ---------- */
  function aba(S) {
    const C = cr(), v = de(S), esc = Art.esc, linha = (t, i, n, d, preco, ok, nota) => `<li class="${ok ? 'ok' : ''}"><div><b>${esc(n)}</b><span class="mut">${esc(d)}</span>${nota ? `<span class="nums">${nota}</span>` : ''}</div>${ok ? `<span>${ok}</span>` : `<button data-vd="${t}:${i}" aria-label="Comprar: ${esc(n)}, ${C.fmt(preco)}" ${S.money < preco ? 'disabled' : ''}>${C.fmt(preco)}</button>`}</li>`;
    const degraus = (t, l) => l.map((o, i) => !i ? '' : i < v[t] ? '' : linha(t, i, o.n, o.d, custo(S, t, i), i === v[t] ? 'Comprado' : '', i > v[t] && v[t] ? `${C.fmt(o.v)}, com a troca ${t === 'casa' ? 'da atual' : 'do atual'}` : '')).join('');
    const obras = g => Object.entries(OBRA).filter(([, o]) => o.g === g).map(([k, o]) => linha('obra', k, txt(S, o.n), txt(S, o.d), o.v, tem(S, k) ? o.ano ? 'Feito este ano' : 'Feito' : '')).join('');
    const s = semana(S), rende = [s.energia && `${s.energia} de energia`, s.moral && 'um pouco de moral', s.fama && 'fama', s.torcida && 'carinho da torcida', s.familia && 'tempo com a família'].filter(Boolean);
    return `<div class="wrap sem vida"><div><section><h2>Sua vida fora de campo</h2><p class="mut" style="margin:6px 0 18px">Guardado: <b class="nums">${C.fmt(S.money)}</b>${bens(S) ? ` · Casa e carro: <b class="nums">${C.fmt(bens(S))}</b>` : ''}</p><h3>Onde você mora</h3><p class="mut">Hoje: ${v.casa ? CASA[v.casa].n.toLowerCase() : Longe.fora(S) ? 'apartamento alugado pelo clube' : 'casa da família'}. A sua sala muda nas cenas, com os seus troféus na estante.${Longe.fora(S) ? (j => ` ${j.f && j.d ? `${esc(S.famNome)} e ${esc(S.irmao)} moram com você.` : j.f ? `${esc(S.famNome)} mora com você. ${esc(S.irmao)} vem em visitas.` : j.d ? `${esc(S.irmao)} mora com você. ${esc(S.famNome)} vem em visitas.` : `${esc(S.famNome)} e ${esc(S.irmao)} ficaram no seu país e vêm em visitas.`}`)(Longe.junto(S)) : ''}</p><ul class="inv">${degraus('casa', CASA)}</ul></section>
<section class="sec"><h3>Na garagem</h3><p class="mut">${v.carro ? `Hoje: ${CARRO[v.carro].n.toLowerCase()}.` : 'Você ainda vai de carona.'}</p><ul class="inv">${degraus('carro', CARRO)}</ul></section></div>
<aside><section><h3>Pela família</h3><ul class="inv">${obras('f')}</ul></section><section class="sec"><h3>Pelo bairro</h3><ul class="inv">${obras('b')}</ul></section><section class="sec"><h3>O que isso rende</h3><p class="mut">${rende.length ? `Por semana: ${rende.join(', ')}.` : 'Nada ainda. Cada escolha aqui muda um pouco a sua semana e aparece nas cenas.'}${S.obj === 'casa' ? ' Casa e carro contam na sua promessa de mudar a vida da família.' : ''}</p></section></aside></div>`;
  }
  /* u: {app, on, toast, save, hub, flow} */
  function liga(S, u) { u.on('[data-vd]', e => { const [t, i] = e.currentTarget.dataset.vd.split(':'), r = compra(S, t, t === 'obra' ? i : +i); if (r === false) return u.toast('O dinheiro guardado não cobre.'); Som.toca('confirma'); if (r) { S.ev = r; S.phase = 'event'; u.save(); return u.flow(); } u.toast('Feito.'); u.save(); const y = scrollY; u.hub(); scrollTo(0, y); }); }

  /* ---------- cenas: só tocam pela compra ---------- */
  function cenas({ ev, urg }) {
    const nunca = () => false, casual = { traje: 'casual', trajes: { davi: 'casual', fam: 'casual', amigo: 'casual' } };
    ev('vdApto', 'apto', 'davi', nunca, c => [
      `*: A chave gira duas vezes. Lá dentro não tem nada, só o eco.`, `D p: Quantos quartos?`, `E: Dois.`, `D s: Dois quartos para uma pessoa. Em casa eram dois para quatro.`, `D i: Trouxe um presente. É a panela que ninguém queria.`, '?'], [
      { t: '"O outro quarto é seu quando quiser."', e: 't', fx: { davi: 10, familia: 4 }, r: c => [`D f: Eu ronco.`, `E r: Eu sei. Por isso é outro quarto.`] },
      { t: 'Estrear a panela', diz: 'Macarrão. É o que eu sei fazer.', e: 'r', fx: { davi: 7, moral: 5 }, r: c => [`*: Vocês comem no chão, com a tampa servindo de prato. Fica sendo o melhor jantar do ano.`] },
      { t: '"Finalmente um lugar só meu."', fx: { ego: 5, moral: 6, familia: -3 }, r: c => [`D s: É. Só seu.`, `*: O eco repete a última palavra.`] }], { ...casual, tempo: 13 });
    ev('vdCobertura', 'cobertura', 'amigo', nunca, c => [
      `A: Espera. A piscina é SUA? Tipo, só sua?`, `E i: Tecnicamente é do condomínio do céu.`, `A r: Da última vez que a gente nadou, foi numa caixa-d'água.`, `A s: Dá para ver a nossa rua daqui?`, `*: Você procura. Lá longe, depois da linha do trem, existe uma luz que pisca. O poste nunca foi consertado.`, '?'], [
      { t: '"Vou mandar consertar o poste."', e: 'p', fx: { torcida: 5, moral: 4, ego: -4 }, r: c => [`A p: Não conserta. É assim que a gente acha a rua.`] },
      { t: 'Pular na piscina de roupa', mudo: 1, e: 'r', fx: { amigo: 9, moral: 7 }, r: c => [`*: Dois barulhos na água. Um vizinho acende a luz. Depois aplaude.`] },
      { t: '"Eu merecia isso."', fx: { ego: 7, moral: 5 }, r: c => [`A i: Merecia. Mas não fala assim perto do meu síndico.`] }], { ...casual, tempo: 13 });
    ev('vdMansao', 'mansao', 'fam', nunca, c => [
      `*: Tem um campo inteiro no quintal. Pequeno, mas com linhas, traves e rede.`, `F t: Quem vai cortar tanta grama?`, `E r: Tem gente para isso, ${c.voc}.`, `F s: Quando você era criança, eu varria a rua para você não cair no vidro.`, `*: Um cachorro que ninguém comprou atravessa o campo e se deita na marca do pênalti.`, '?'], [
      { t: '"A casa dos fundos é da família."', e: 't', fx: { familia: 16, moral: 5 }, r: c => [`F b: Não começa com essas coisas.`, `*: Uma semana depois, há um varal no meio do jardim. Ninguém tem coragem de reclamar.`] },
      { t: 'Pôr o cachorro de goleiro', diz: 'Vamos ver se você pega esta.', e: 'r', fx: { moral: 9, familia: 6 }, r: c => [`*: Ele não pega. Ele fica com a bola para sempre.`, `F r: Já tem goleiro.`] },
      { t: '"Agora ninguém mais varre a rua."', fx: { ego: 4, familia: 8 }, r: c => [`F p: Eu gostava de varrer. Dava para ver você jogar.`] }], { ...casual, tempo: 13 });
    ev('vdHatch', 'oficina', 'davi', nunca, c => [
      `D i: Cento e quarenta mil quilômetros. Um dono. Mentira, quatro.`, `E f: Eu gostei da cor.`, `D r: A cor é a única parte que funciona. Deixa eu ver esse motor.`, `*: Três horas depois, há peças no chão que não eram do carro.`, '?'], [
      { t: '"Eu te ajudo a montar."', fx: { davi: 10, energia: -3 }, r: c => [`D f: Segura a lanterna. Não, para cá. Você continua segurando igual.`] },
      { t: 'Dar a primeira volta', diz: 'Entra. Vamos até a esquina.', fx: { davi: 7, moral: 7 }, r: c => [`*: A esquina vira o centro, que vira a praia. O carro volta de guincho. Ninguém se importa.`] }], { ...casual, tempo: 12 });
    ev('vdSeda', 'garagem', 'capitao', nunca, c => [
      `K i: Olha só. Quatro portas, cor discreta, porta-malas grande.`, `E r: Você parece decepcionado.`, `K f: Aliviado. Fiz a lista de quem comprou carro amarelo no primeiro contrato. Nenhum está jogando.`, '?'], [
      { t: '"Quer uma carona?"', fx: { vestiario: 7, moral: 3 }, r: c => [`K r: Quero. O meu está na oficina. É amarelo.`] },
      { t: '"O amarelo eu compro depois."', e: 'i', fx: { ego: 4, moral: 4 }, r: c => [`K p: Vou guardar um lugar na lista.`] }], { traje: 'casual', trajes: { capitao: 'casual' }, tempo: 11 });
    ev('vdEsporte', 'mirante', 'amigo', nunca, c => [
      `*: O motor desliga, mas parece que a rua inteira continua ouvindo.`, `A r: Passamos por quatro radares e um casamento. A noiva acenou.`, `A s: Meu tio trabalhou trinta anos e nunca dirigiu um carro com menos de dez.`, '?'], [
      { t: 'Jogar a chave para ele', diz: 'Liga para o seu tio. Ele dirige na volta.', e: 't', fx: { amigo: 12, moral: 5, ego: -6 }, r: c => [`*: O tio chega de chinelo. Dirige a trinta por hora, com as duas mãos, sem dizer uma palavra. Buzina uma vez.`] },
      { t: 'Postar a foto', diz: 'Fica aí. Pega a cidade no fundo.', fx: { fama: 6, ego: 6, torcida: -3 }, r: c => [`A i: Dois milhões de curtidas. E um comentário do banco.`] },
      { t: '"Eu também nunca imaginei."', e: 'p', fx: { amigo: 7, moral: 4 }, r: c => [`A f: Então abaixa o som e olha um pouco.`] }], { ...casual, tempo: 12 });
    ev('vdReforma', 'casa', 'fam', nunca, c => [
      `*: Cheiro de tinta. A parede que tinha a marca da sua altura foi pintada. Menos um pedaço.`, `F f: Mandei o pintor contornar. Ele achou que eu estava brincando.`, `*: Lá está você, aos sete anos, a lápis. Um metro e vinte e um.`, '?'], [
      { t: 'Marcar a altura de hoje', diz: 'Me dá um lápis.', e: 'f', fx: { familia: 10, moral: 6 }, r: c => [`F r: Fica reto. Sem ponta de pé. Você sempre roubava.`] },
      { t: '"Obrigad${o} por não apagar."', e: 't', fx: { familia: 12, ego: -4 }, r: c => [`F t: Tem coisa que tinta não cobre. Graças a Deus.`] }], { ...casual, tempo: 12 });
    ev('vdOficina', 'oficina', 'davi', nunca, c => [
      `*: A lona cai. Na fachada, em letras grandes: "Oficina Promessa".`, `D b: Você não fez isso.`, `E r: Fiz. O elevador chega na quinta.`, `D t: Eu ia usar esse joelho para jogar. Usei para me abaixar debaixo de carro.`, `D p: Agora nem isso.`, '?'], [
      { t: '"Agora você manda de pé."', e: 't', fx: { davi: 14, moral: 6 }, r: c => [`D f: De pé. Gostei disso.`, `*: Na primeira semana, há fila. Metade veio pelo conserto.`] },
      { t: '"É um investimento. Quero metade."', e: 'i', fx: { davi: 8, ego: 2, moral: 4 }, r: c => [`D r: Metade da graxa, então.`] }], { ...casual, tempo: 13 });
    ev('vdViagem', 'aeroporto', 'fam', nunca, c => [
      `F: Trouxe sanduíche.`, `E r: No avião tem comida.`, `F e: Você confia?`, `D r: ${c.F} fez catorze. Somos quatro.`, `*: No painel, o nome de uma praia que vocês só tinham visto em calendário de açougue.`, '?'], [
      { t: 'Dar o lugar da janela', diz: 'Vai você na janela.', e: 't', fx: { familia: 9 }, r: c => [`*: ${c.F} não olha para mais nada por três horas. No pouso, segura a sua mão.`] },
      { t: 'Desligar o telefone na frente de todos', diz: 'Cinco dias. Ninguém me acha.', fx: { familia: 7, energia: 6, fama: -1 }, r: c => [`D i: Vou tirar foto disso. Ninguém vai acreditar.`] }], { ...casual, elenco: ['fam', 'davi'], tempo: 12 });
    ev('vdQuadra', 'quadra', 'amigo', nunca, c => [
      `*: O refletor acende pela primeira vez. A rua inteira faz "ooh", como em virada de ano.`, `A t: Olha a trave. Tem rede. A gente cresceu discutindo se tinha entrado.`, `E r: Tinha entrado.`, `A b: Não tinha.`, '?'], [
      { t: 'Bater o lance de novo', diz: 'Vamos resolver isso. Agora tem rede.', e: 'e', fx: { amigo: 9, moral: 6 }, r: c => [`*: Entra. Ele diz que é outro lance. A discussão continua até apagarem o refletor.`] },
      { t: 'Entregar a bola às crianças', diz: 'A primeira partida é de vocês.', e: 't', fx: { torcida: 7, moral: 7, ego: -4 }, r: c => [`*: Vinte e duas crianças para dez vagas. Resolvem em quatro segundos, no par ou ímpar.`, `A s: Lembra quando ninguém escolhia a gente?`] }], { ...casual, tempo: 12 });
    ev('vdSala', 'imprensa', 'bia', nunca, c => [
      `B p: Computadores, professora e lanche. Vim escrever sobre a inauguração e achei uma menina que não larga um livro.`, `*: Ela tem nove anos. Pergunta se você também estuda.`, '?'], [
      { t: '"Parei cedo. Quero voltar."', e: 't', fx: { moral: 7, fama: 3, ego: -4 }, r: c => [`B s: Posso publicar isso?`, `E p: Pode. Aí eu sou obrigad${c.g('o', 'a')} a cumprir.`] },
      { t: '"Eu estudo goleiros."', e: 'r', fx: { fama: 4, moral: 5 }, r: c => [`*: A menina pensa um pouco e decide que isso conta.`] }], { traje: 'casual', tempo: 12 });
    ev('vdOnibus', 'onibus', 'davi', nunca, c => [
      `*: Trinta e dois lugares, quarenta crianças, dois técnicos e uma tuba. Ninguém sabe de quem é a tuba.`, `D r: Primeiro jogo fora do bairro. Metade nunca passou do viaduto.`, `*: Quando o ônibus atravessa a ponte, faz silêncio. Todo mundo olha o rio.`, '?'], [
      { t: 'Ir junto até o jogo', diz: 'Chega para lá. Eu vou em pé.', e: 'f', fx: { torcida: 7, davi: 6, energia: -5, moral: 7 }, r: c => [`*: Perdem de seis. Voltam cantando. A tuba ajuda.`] },
      { t: '"Quem dirige isso?"', e: 'i', fx: { davi: 9, moral: 4 }, r: c => [`D i: Eu.`, `E b: Você tem carteira?`, `D r: Agora tenho.`] }], { ...casual, tempo: 12 });
    /* o dinheiro também muda as pessoas em volta */
    urg('vdPrimo', 'padaria', 'davi', S => S.money > 700 && S.season > 1 && !S.out && !S.wc, c => [
      `*: Um homem que você nunca viu abraça você e pergunta pela família inteira, pelo nome.`, `D s: É o primo do Osvaldo. O Osvaldo também não é nosso primo.`, `*: "Só um empréstimo", ele diz. "Sessenta mil. O food truck é garantido."`, '?'], [
      { t: 'Emprestar', diz: 'Vai com calma e me paga quando der.', fx: { dinheiro: -60, moral: 3, ego: 2 }, do: S => { S.mem.primo = Math.random() < .3 ? 'pagou' : 'sumiu'; }, r: c => [`D e: Você sabe que nunca mais vai ver esse dinheiro.`, `E p: Sei. Mas e se eu vir?`] },
      { t: 'Oferecer trabalho em vez de dinheiro', diz: `Eu não empresto. Mas a oficina precisa de alguém às seis da manhã.`, e: 'p', fx: { davi: 8, moral: 4 }, r: c => [`*: Ele agradece, diz que vai pensar e nunca mais aparece.`, `D i: Resposta barata, essa.`] },
      { t: '"Eu não te conheço."', e: 'e', fx: { ego: 5, torcida: -3 }, r: c => [`*: Ele repete isso em voz alta, para a padaria toda. Alguém filma.`] }], { ...casual, tempo: 12 });
    urg('vdTruck', 'rua', 'davi', S => S.mem.primo === 'pagou' && S.done.vdPrimo && !S.out && S.season > 2, c => [
      `*: Um food truck amarelo para na sua frente. Desce o primo do Osvaldo, com um envelope.`, `D b: Não acredito.`, `*: Sessenta mil, em notas pequenas, e um cardápio com um sanduíche que leva o seu nome.`, '?'], [
      { t: 'Provar o sanduíche', diz: 'Capricha. Eu espero.', e: 'f', fx: { dinheiro: 60, moral: 9 }, r: c => [`D r: Tem abacaxi. Seu sanduíche tem abacaxi.`] },
      { t: 'Devolver o envelope', diz: 'Guarda. Compra outro caminhão.', e: 't', fx: { torcida: 6, moral: 8, ego: -4 }, r: c => [`D p: Eu te devo um pedido de desculpas. E ele também me deve um sanduíche.`] }], { ...casual, tempo: 12 });
  }
  const msgs = [
    ['fam', S => de(S).casa === 1, c => `Você já comprou cortina? Não quero saber a resposta. Estou levando uma.`, [['Comprei!', { familia: 3 }, 'Mentira. Eu perguntei para o porteiro.'], ['Traz duas.', { familia: 6 }, 'Já costurei três.']]],
    ['amigo', S => de(S).casa >= 2, c => `Preciso ser sincero. Metade da nossa amizade agora é a piscina.`, [['E a outra metade?', { amigo: 5 }, 'A geladeira.'], ['Vou cobrar entrada.', { amigo: 4, ego: 2 }, 'Eu pago em conversa.']]],
    ['davi', S => !!de(S).carro, c => `Trocou o óleo? Responde rápido, sem pensar.`, [['Que óleo?', { davi: 5 }, 'Estou indo aí agora.'], ['Troquei!', { davi: 3 }, 'Eu sei que não. O carro me contou.']]],
    ['davi', S => !!de(S).b.quadra, c => `Já quebraram uma lâmpada da quadra. Bola alta, falta sem barreira. Eu fiquei com orgulho.`, [['Manda a conta.', { davi: 4, torcida: 2, dinheiro: -1 }, 'Quem quebrou foi você. Domingo passado.'], ['Quem chutou?', { davi: 4 }, 'Uma canhota de oito anos. Anota o nome.']]],
    ['caio', S => de(S).carro === 3, c => `Seu carro ocupou a vaga do presidente. Ele não reclamou. Ele tirou foto.`, [['Já vou tirar!', { tecnico: 2 }, 'Calma. Agora ele quer uma volta.'], ['Deixa lá.', { ego: 5 }, 'Vou estacionar do lado para ver se melhora a minha imagem.']]]
  ];
  return { CASA, CARRO, OBRA, de, tem, custo, bens, patrimonio, lar, compra, semana, cena, migra, aba, liga, cenas, msgs };
})();
if (typeof module !== 'undefined') module.exports = Vida;
