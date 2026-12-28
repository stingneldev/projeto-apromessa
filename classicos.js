/* Clássicos: os jogos contra o maior rival. A tabela diz quem é rival de quem e o nome do confronto. S.mem.cl guarda o seu retrospecto em cada um,
   S.mem.clM se você falou demais antes do jogo, S.ult1.cl o que aconteceu no último. Entrada especial, mosaico, cenas, imprensa, rede social e celular. */
const Classicos = (() => {
  const cr = () => typeof Career !== 'undefined' ? Career : require('./career.js');
  /* clube clube peso nome. 2: para a cidade ou o país; 1: rivalidade regional */
  const TAB = `A-FLA A-FLU 2 Fla-Flu|A-FLA A-VAS 2 Clássico dos Milhões|A-FLA B-BOT 2 Clássico da Rivalidade|A-FLU A-VAS 2 Clássico dos Gigantes|A-FLU B-BOT 2 Clássico Vovô|A-VAS B-BOT 2 Clássico da Amizade|A-PAL A-COR 2 Derby Paulista|A-PAL A-SAO 2 Choque-Rei|A-PAL A-SAN 2 Clássico da Saudade|A-COR A-SAO 2 Majestoso|A-COR A-SAN 2 Clássico Alvinegro|A-SAO A-SAN 2 San-São|A-CRU A-CAM 2 Clássico Mineiro|A-CAM EST-AMG 1 Clássico das Multidões|A-GRE B-INT 2 Gre-Nal|A-JUV EST-CAX 1 Ca-Ju|A-BAH A-VIT 2 Ba-Vi|A-FOR B-CEA 2 Clássico-Rei|A-CAP A-CFC 2 Atletiba|B-GOI A-VIL 2 Derby do Cerrado|B-GOI B-ACG 1 Clássico Goiano|A-VIL B-ACG 1 Clássico Goiano|B-SPT B-NAU 2 Clássico dos Clássicos|B-SPT B-STA 2 Clássico das Multidões|B-NAU B-STA 2 Clássico das Emoções|B-REM EST-PAY 2 Re-Pa|B-CRB EST-CSA 2 Clássico das Multidões|EST-AVA EST-FIG 2 Clássico de Florianópolis|B-CRI B-CHA 1 Clássico Catarinense|B-CRI EST-JEC 1 Clássico Catarinense|ENG-ARS ENG-TOT 2 Dérbi do Norte de Londres|ENG-MUN ENG-MCI 2 Dérbi de Manchester|ENG-LIV ENG-EVE 2 Dérbi de Merseyside|ENG-LIV ENG-MUN 2 Dérbi do Noroeste|ENG-ARS ENG-CHE 1 Dérbi de Londres|ENG-CHE ENG-TOT 1 Dérbi de Londres|ENG-CHE ENG-FUL 1 Dérbi do Oeste de Londres|ENG-NEW ENG-SUN 2 Dérbi de Tyne-Wear|ENG-AVL ENG2-BIR 2 Dérbi de Birmingham|ENG2-WOL ENG2-WBA 1 Dérbi do Black Country|ENG-CRY ENG-BHA 1 Dérbi da M23|ENG2-SOU ENG2-POM 1 Dérbi da Costa Sul|ENG-IPS ENG2-NOR 1 Dérbi de East Anglia|ENG-NFO ENG2-DER 1 Dérbi de East Midlands|ENG2-CDF ENG2-SWA 1 Dérbi do Sul de Gales|ENG2-WHU ENG2-MIL 1 Dérbi das Docas|ENG2-BLB ENG2-BUR 1 Dérbi de East Lancashire|ENG-LEE ENG-MUN 1 Clássico das Rosas|ESP-BAR ESP-RMA 2 El Clásico|ESP-RMA ESP-ATM 2 Dérbi de Madri|ESP-BAR ESP-ESP 1 Dérbi Barcelonês|ESP-BET ESP-SEV 2 Dérbi de Sevilha|ESP-ATB ESP-RSO 2 Dérbi Basco|ESP-CEL ESP-DEP 2 Dérbi Galego|ESP-VAL ESP-LEV 1 Dérbi de Valência|ESP2-OVI ESP2-SPG 1 Dérbi Asturiano|ESP2-LPA ESP2-TEN 1 Dérbi Canário|ITA-INT ITA-MIL 2 Derby della Madonnina|ITA-INT ITA-JUV 2 Derby d'Italia|ITA-ROM ITA-LAZ 2 Derby della Capitale|ITA-JUV ITA-TOR 2 Derby della Mole|ITA-GEN ITA2-SAM 2 Derby della Lanterna|ITA-BOL ITA-FIO 1 Derby dell'Appennino|GER-BAY GER-BVB 2 Der Klassiker|GER-BVB GER-S04 2 Dérbi do Ruhr|GER-KOE GER-BMG 2 Dérbi do Reno|GER-KOE GER-B04 1 Clássico do Reno|GER-SVW GER-HSV 2 Dérbi do Norte|GER-HSV GER2-STP 2 Dérbi de Hamburgo|GER-FCU GER2-BSC 2 Dérbi de Berlim|GER2-FCN GER2-SGF 1 Dérbi da Francônia|GER2-H96 GER2-EBS 1 Dérbi da Baixa Saxônia|FRA-PSG FRA-OM 2 Le Classique|FRA-OL FRA2-ASS 2 Dérbi do Ródano|FRA-LIL FRA-RCL 2 Dérbi do Norte|FRA-NIC FRA-ASM 1 Dérbi da Costa Azul|FRA-PSG FRA-PFC 1 Dérbi de Paris|FRA-REN FRA2-FCN 1 Dérbi da Bretanha|FRA-OL FRA-OM 1 Olympico|SAU-HIL SAU-NAS 2 Dérbi de Riad|SAU-AHL SAU-ITT 2 Dérbi de Jidá|SAU-HIL SAU-ITT 2 Clássico Saudita|POR-SCP POR-BEN 2 Dérbi de Lisboa|POR-BEN POR-POR 2 Clássico de Portugal|POR-SCP POR-POR 1 Clássico de Portugal|POR-BRA POR-VSC 2 Dérbi do Minho|ARG-RIV ARG-BOC 2 Superclásico|ARG-RAC ARG-CAI 2 Clásico de Avellaneda|ARG-SLO ARG-HUR 2 Clásico Porteño|ARG-ROS ARG-NOB 2 Clásico Rosarino|ARG-EDL ARG-GLP 2 Clásico Platense|ARG-LAN ARG-BAN 1 Clásico del Sur|ARG-TAL ARG-BEL 1 Clásico Cordobés|SUL-PEN SUL-NAC 2 Clássico Uruguaio|SUL-COL SUL-UCH 2 Superclásico do Chile|SUL-ALI SUL-UNI 2 Clásico do Peru|SUL-OLI SUL-CCP 2 Clássico do Paraguai|EUR-AJA EUR-FEY 2 De Klassieker|EUR-AJA EUR-PSV 1 De Topper|EUR-GAL EUR-FEN 2 Dérbi Intercontinental`;
  const D = {}; for (const l of TAB.split('|')) { const [a, b, n, ...q] = l.split(' '), x = { n: +n, nome: q.join(' ') }; D[a + b] = D[b + a] = x; }
  const um = (l, n) => l[Math.abs(n | 0) % l.length], sem = S => S.season * 41 + S.week * 7, pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const zero = { j: 0, v: 0, d: 0, g: 0 };
  /* o confronto deste jogo, com o seu retrospecto contra este rival */
  function de(S, m) { if (!m || m.k === 'W' || !m.my || !m.opp || !m.opp.id) return null; const x = D[m.my.id + m.opp.id]; return x ? { ...x, id: m.opp.id, riv: m.opp.nome, meu: m.my.nome, fora: !m.home, ...zero, ...((S.mem && S.mem.cl || {})[m.opp.id] || {}) } : null; }
  const rivais = id => Object.keys(D).filter(k => k.startsWith(id) && /^[A-Z]/.test(k.slice(id.length))).map(k => k.slice(id.length));
  const prox = S => S.wc || S.out || S.week >= cr().SEQ.length ? null : de(S, cr().match(S));
  const foi = S => S.ult1 && S.ult1.cl && S.mem.clN ? S.ult1.cl : null;
  const conta = x => x.j ? x.v === x.j ? `Você venceu ${x.j === 1 ? 'o único que jogou' : `todos os ${x.j} que jogou`}` : x.v ? `Você venceu ${x.v} de ${x.j}` : `Você ainda não venceu: ${pl(x.j, 'jogo', 'jogos')}` : 'O primeiro da sua carreira';
  /* depois do jogo: vale mais que um jogo comum, para os dois lados. Quem provocou antes ganha ou perde em dobro */
  function fecha(S, m, res, won, lost) {
    const x = de(S, m); S.mem.clN = 0; if (!x) return null; const falou = S.mem.clM === 'fala'; S.mem.clM = null; if (!res.min) return null;
    const c = S.mem.cl = S.mem.cl || {}, r = c[x.id] = { ...zero, ...(c[x.id] || {}) }, g = res.st.goals; r.j++; r.g += g; r.v += won ? 1 : 0; r.d += lost ? 1 : 0; S.mem.clN = 1;
    const modo = won ? g ? 'heroi' : 'venceu' : lost ? 'perdeu' : 'igual', k = (x.n > 1 ? 1 : .6) * (falou ? 1.6 : 1), f = v => Math.round(v * k);
    cr().fx(S, { heroi: { torcida: f(10), moral: f(6), fama: x.n, vestiario: 3, ego: 2 }, venceu: { torcida: f(6), moral: f(5), vestiario: 2 }, perdeu: { torcida: -f(res.rating >= 7.5 ? 4 : 8), moral: -f(5) }, igual: { torcida: res.rating >= 7 ? 1 : -1 } }[modo]);
    return [{ ...x, ...r, modo, g, falou }, { heroi: `Você marcou e venceu o ${x.nome}: a torcida vai lembrar por anos`, venceu: `Vitória no ${x.nome}: a semana da torcida está feita`, perdeu: `Derrota no ${x.nome}: a torcida não perdoa fácil`, igual: `O ${x.nome} terminou empatado` }[modo] + (falou && won ? '. E você cumpriu o que falou' : falou && lost ? '. E tudo o que você falou voltou' : '')];
  }
  /* aviso no começo da partida e o mosaico de quem manda no estádio */
  function campo(S, m) {
    const x = de(S, m); if (!x) return null; const casa = m.neutro || m.home, c = casa ? m.my : m.opp;
    return { ...x, sig: c.sig, casa, t: x.fora ? um([`É dia de ${x.nome}, na casa deles`, `${x.nome}: hoje o estádio inteiro é do outro lado`, `Aqui ninguém torce por você. É ${x.nome}`], sem(S)) : um([`É dia de ${x.nome}`, `${x.nome}: a cidade parou para ver`, `Casa cheia para o ${x.nome}`], sem(S)) };
  }

  function cenas({ urg }) {
    const st = S => S.season * 100 + S.week, antes = f => S => { const x = prox(S); return !!x && S.mem.clV !== st(S) && S.mem.exV !== st(S) && (!f || !!f(x, S)); }, vi = S => { S.mem.clV = st(S); }, jura = S => { vi(S); S.mem.clM = 'fala'; }, X = c => prox(c.S);
    const depois = f => S => { const x = foi(S); return !!x && !S.out && S.mem.clD !== st(S) && S.mem.exD !== st(S) && !!f(x, S); }, fim = S => { S.mem.clD = st(S); }, U = c => foi(c.S);
    /* ---------- a semana do clássico ---------- */
    urg('clRua', 'rua', 'davi', antes(x => !x.j), c => [
      `*: Alguém pintou o meio-fio da rua inteira com as cores do ${X(c).meu}. Na esquina, alguém repintou metade.`, `D r: Semana de ${X(c).nome}. O homem do pão só dá desconto para quem torce certo.`, `E i: E quem torce errado?`, `D i: Paga o dobro.`, `D s: É o seu primeiro. Escuta uma coisa: os outros jogos você joga. Esse aí as pessoas guardam.`, '?'], [
      { t: '"Então eu vou dar algo para guardar."', e: 'e', fx: { moral: 6, ego: 4 }, do: jura, r: c => [`D f: Falou alto. A rua ouviu.`, `*: Três janelas se abrem. Uma aplaude. Duas prometem cobrar.`] },
      { t: '"Estou com medo de errar."', e: 't', fx: { davi: 6, moral: 3, ego: -4 }, do: vi, r: c => [`D p: Ótimo. Quem não tem medo desse jogo não sabe onde está.`] },
      { t: '"É só mais um jogo."', e: 'p', fx: { ego: 2, tecnico: 2 }, do: vi, r: c => [`D r: Repete isso para o meio-fio.`] }], { tempo: 13, traje: 'casual', trajes: { davi: 'casual' } });
    urg('clMural', 'vestiario', 'capitao', antes(x => x.j < 3), c => [
      `*: No lugar do quadro tático, alguém colou recortes de jornal. Todos são de derrotas.`, `K s: Eu guardo só essas. As vitórias a gente lembra sem ajuda.`, `E p: Esta aqui é de antes de eu nascer.`, `K e: E tem gente na arquibancada que ainda não superou. ${X(c).nome} é isso.`, `K: Escolhe uma e lê em voz alta para o grupo.`, '?'], [
      { t: 'Ler a pior de todas', diz: 'Cinco a zero. "O pior dia da nossa história."', e: 'e', fx: { vestiario: 8, moral: 4 }, do: vi, r: c => [`*: Ninguém fala por meio minuto. Depois, onze chuteiras batem no chão ao mesmo tempo.`] },
      { t: 'Arrancar uma e guardar', diz: 'Esta sai da parede no domingo.', e: 'e', fx: { vestiario: 5, ego: 5, torcida: 2 }, do: jura, r: c => [`K f: Se não sair, você cola de volta. Na frente de todo mundo.`] },
      { t: '"Prefiro não olhar para trás."', fx: { moral: 4, vestiario: -2 }, do: vi, r: c => [`K p: Também serve. Cada um carrega de um jeito.`] }], { tempo: 12, traje: 'agasalho' });
    urg('clProvoca', 'imprensa', 'bia', antes(x => x.n > 1), c => [
      `B i: O zagueiro do ${X(c).riv} disse hoje que não sabe direito em que posição você joga.`, `*: Doze gravadores se inclinam na sua direção ao mesmo tempo.`, `B p: Quer ajudar o rapaz?`, '?'], [
      { t: '"No domingo ele vai descobrir correndo."', e: 'i', fx: { torcida: 8, ego: 7, fama: 3, tecnico: -2 }, do: jura, r: c => [`B r: Obrigada. Você acabou de escrever a minha manchete.`] },
      { t: '"Respeito o rival. Falo em campo."', fx: { tecnico: 5, moral: 2, ego: -4 }, do: vi, r: c => [`B s: Correto. Meu editor vai chorar.`] },
      { t: '"Ele me marcou no último. É normal não lembrar."', e: 'r', fx: { fama: 4, torcida: 5, ego: 4 }, do: jura, r: c => [`B r: Ai.`, `*: A resposta chega ao outro lado da cidade em quatro minutos.`] }], { tempo: 11, traje: 'casual', tema: 'tensa' });
    urg('clAberto', 'arquibancada', 'capitao', antes(x => !x.fora), c => [
      `*: Treino aberto antes do ${X(c).nome}. Doze mil pessoas para ver vocês trocarem passes de dois metros.`, `K r: Teve ano de final com menos gente.`, `*: Uma criança passa um cartaz pela grade: "FAZ UM POR MIM. SAIO DO HOSPITAL NA SEXTA."`, `K s: Agora é com você.`, '?'], [
      { t: 'Assinar e prometer o gol', diz: 'Domingo. Procura a minha mão depois.', e: 't', fx: { torcida: 9, fama: 2, moral: 4 }, do: jura, r: c => [`K p: Você sabe que agora tem que fazer.`, `E s: Eu sei.`] },
      { t: 'Dar o agasalho do treino', diz: 'Não prometo gol. Prometo correr.', e: 't', fx: { torcida: 6, ego: -5, moral: 5 }, do: vi, r: c => [`*: O agasalho dá duas voltas na criança. Ela não tira mais.`] },
      { t: 'Chamar o time inteiro para a grade', diz: 'Vem todo mundo. Isso aqui é de vocês também.', fx: { vestiario: 8, torcida: 5 }, do: vi, r: c => [`K f: Boa. Assim ninguém carrega sozinho.`] }], { tempo: 12, traje: 'agasalho' });
    urg('clSono', 'hotel', 'amigo', antes(x => x.j > 0), c => [
      `*: Duas da manhã. Fogos na frente do hotel, de vinte em vinte minutos. É a torcida do ${X(c).riv}, com cronômetro.`, `> som rojao`, `A i: Liguei para saber se você estava dormindo. Dá para ouvir daqui.`, `E e: Eles estão no quarto turno.`, '?'], [
      { t: 'Pôr o colchão no banheiro', diz: 'Vou dormir no box.', e: 'r', fx: { energia: 5, moral: 4 }, do: vi, r: c => [`A r: Carreira internacional.`, `*: O azulejo é frio e silencioso. Você dorme seis horas.`] },
      { t: 'Abrir a janela e acenar', e: 'i', diz: 'Boa noite! Capricha no próximo!', fx: { torcida: 7, ego: 6, energia: -6, fama: 2 }, do: jura, r: c => [`*: Silêncio de três segundos. Depois, todos os fogos de uma vez.`, `A r: Ouvi isso sem o telefone.`] },
      { t: 'Ficar conversando até parar', fx: { amigo: 9, energia: -3, moral: 5 }, do: vi, r: c => [`*: Vocês lembram o nome de todos os vizinhos da rua. Quando acaba a lista, já não há fogos.`] }], { tempo: 12, traje: 'casual', trajes: { amigo: 'casual' }, tema: 'triste' });
    urg('clPosto', 'posto', 'davi', antes(x => x.fora), c => [
      `*: O frentista olha para a placa, olha para você e tira devagar o boné do ${X(c).riv}.`, `D p: Ele vai cuspir no tanque.`, `*: "Meu pai morreu sem ver a gente ganhar esse jogo três vezes seguidas", ele diz. "Faltam vocês."`, '?'], [
      { t: '"Qual era o nome dele?"', e: 't', fx: { moral: 6, ego: -5, fama: 1 }, do: vi, r: c => [`*: "Valdir."`, `D s: Você vai marcar no time do Valdir?`, `E t: Vou tentar. Mas agora eu sei o nome dele.`] },
      { t: '"Então ainda não vai ser este ano."', e: 'i', fx: { torcida: 5, ego: 5 }, do: jura, r: c => [`*: O frentista ri. Só um pouco.`, `D e: Paga em dinheiro e vamos embora.`] },
      { t: 'Trocar o seu boné pelo dele', diz: 'Troco com você. Cada um guarda o do outro.', fx: { moral: 7, fama: 2, torcida: -2 }, do: vi, r: c => [`D r: Se alguém vir isso no seu carro, eu não te conheço.`] }], { tempo: 12, traje: 'casual', trajes: { davi: 'casual' } });
    urg('clOnibus', 'onibus', 'capitao', antes(x => x.fora && x.n > 1), c => [
      `*: Quatro motos da polícia na frente, quatro atrás. Uma pedra acerta o vidro ao seu lado e faz uma estrela perfeita.`, `K e: Cortina fechada! Todo mundo no corredor!`, `*: O lateral mais novo do time está abraçado à mochila. Tem dezoito anos.`, '?'], [
      { t: 'Sentar no chão ao lado dele', diz: 'No meu primeiro, eu também não sentia as mãos.', e: 't', fx: { vestiario: 9, moral: 2, ego: -3 }, do: vi, r: c => [`*: Ele pergunta quanto tempo falta. Você mente que são dois minutos. São onze.`] },
      { t: 'Puxar uma música', diz: 'Quem não cantar carrega as bolas!', fx: { vestiario: 7, moral: 6 }, do: vi, r: c => [`K r: Desafinado e no tom errado.`, `*: O ônibus entra no estádio cantando. Lá fora, ninguém entende nada.`] },
      { t: 'Filmar o vidro e postar', e: 'e', diz: 'Todo mundo precisa ver isso.', fx: { fama: 5, tecnico: -4, torcida: 4 }, do: jura, r: c => [`K e: Você acabou de contar para eles que acertaram.`] }], { tempo: 9, traje: 'agasalho', tema: 'tensa' });
    /* ---------- depois ---------- */
    urg('clHeroi', 'padaria', 'fam', depois(x => x.modo === 'heroi'), c => [
      `*: Seu gol no ${U(c).nome} está na televisão da padaria. É a sétima vez que ele entra.`, `F f: Já pedi para trocarem de canal. Não querem.`, `*: O padeiro põe na mesa um pão doce que ninguém pediu. Tem o seu número, em creme.`, '?'], [
      { t: 'Comer com a padaria inteira', diz: 'Divide em quantos couber.', fx: { torcida: 7, familia: 5, energia: 2 }, do: fim, r: c => [`F r: Coube em dezenove. Eu contei.`] },
      { t: '"Eu quase chutei com a outra perna."', e: 'r', fx: { familia: 7, ego: -3, moral: 3 }, do: fim, r: c => [`F p: Não conta isso para ninguém. Agora já é lenda.`] }], { tempo: 11, traje: 'casual', trajes: { fam: 'casual' } });
    urg('clVenceu', 'mirante', 'amigo', depois(x => x.modo === 'venceu' || x.modo === 'heroi' && x.v > 1), c => [
      `*: Lá embaixo, metade da cidade buzina. A outra metade apagou a luz.`, `A i: Dá para ver daqui quem torce para quem.`, `E s: Dá.`, `A s: Você fez isso. Quer dizer, vocês. Mas eu só conheço você.`, '?'], [
      { t: '"Ano que vem a luz apagada pode ser a nossa."', e: 'p', fx: { moral: 5, ego: -4 }, do: fim, r: c => [`A i: Deixa ser domingo mais um pouco.`] },
      { t: 'Buzinar também', mudo: 1, fx: { moral: 8, torcida: 3, amigo: 4 }, do: fim, r: c => [`*: Sua buzina se mistura às outras. Ninguém sabe que é você. É a melhor parte.`] }], { tempo: 11, traje: 'casual', trajes: { amigo: 'casual' } });
    urg('clPerdeu', 'garagem', 'capitao', depois(x => x.modo === 'perdeu'), c => [
      `*: Quarenta torcedores esperam na saída da garagem. Não gritam. É pior.`, `K e: O segurança disse que tem outra saída. Pelos fundos.`, `*: No meio deles, um senhor segura uma camisa com o seu nome. Do avesso.`, '?'], [
      { t: 'Descer e ouvir', diz: 'Abre o portão. Eu vou lá.', e: 't', fx: { torcida: 10, moral: -3, ego: -6 }, do: fim, r: c => [`*: Vinte minutos. Alguns xingam. O senhor só pergunta se doeu.`, `E t: Doeu.`, `*: Ele desvira a camisa.`] },
      { t: 'Sair pela frente, sem parar', mudo: 1, e: 's', fx: { torcida: -2, vestiario: 3 }, do: fim, r: c => [`K p: Pelo menos foi pela frente.`] },
      { t: 'Sair pelos fundos', diz: 'Hoje eu não consigo.', fx: { torcida: -7, moral: 3 }, do: fim, r: c => [`*: No dia seguinte, a foto do carro saindo pelos fundos é maior do que a do placar.`] }], { tempo: 11, traje: 'casual', trajes: { capitao: 'casual' }, tema: 'triste' });
    urg('clVolta', 'radio', 'bia', depois(x => x.falou && x.modo === 'perdeu'), c => [
      `B e: Você falou antes do jogo. A gente guardou a gravação.`, `*: O operador aperta um botão. A sua voz de terça-feira enche o estúdio, cheia de certeza.`, `B p: Quer comentar o comentário?`, '?'], [
      { t: '"Falei e não fiz. Assumo."', e: 't', fx: { torcida: 5, ego: -9, fama: 1, moral: 2 }, do: fim, r: c => [`B s: Isso não costuma sair daí.`] },
      { t: '"Falaria de novo."', e: 'e', fx: { ego: 6, torcida: -3, fama: 4 }, do: fim, r: c => [`B i: Ótimo. A gente grava de novo.`] },
      { t: '"Que voz horrível a minha."', e: 'r', fx: { fama: 4, moral: 5 }, do: fim, r: c => [`B r: Isso o ouvinte já tinha avisado.`] }], { tempo: 11, traje: 'casual' });
    urg('clIgual', 'refeitorio', 'capitao', depois(x => x.modo === 'igual'), c => [
      `*: Segunda-feira. A cozinheira serve o time inteiro sem dizer bom dia.`, `K i: Empate em ${U(c).nome}. Para ela, é meia derrota. Por isso, meia porção.`, '?'], [
      { t: 'Pedir desculpas à cozinheira', diz: 'No próximo a gente ganha, eu prometo.', fx: { torcida: 4, moral: 4, ego: -3 }, do: fim, r: c => [`*: Ela completa o seu prato. Só o seu.`, `K r: Injustiça.`] },
      { t: 'Dividir o prato com o mais novo', mudo: 1, fx: { vestiario: 7 }, do: fim, r: c => [`K f: Aprendeu rápido como funciona a semana aqui.`] }], { tempo: 11, traje: 'agasalho' });
  }
  /* celular */
  const jaFoi = (S, l) => { const x = foi(S); return !!x && l.includes(x.modo); };
  const msgs = [
    ['caio', S => !!prox(S), c => `Aposta de ${prox(c.S).nome}: se a gente ganhar, você paga o almoço. Se perder, eu também não pago.`, [['Fechado.', { vestiario: 5 }, 'Você não leu direito, né?'], ['Isso não é aposta.', { vestiario: 3, moral: 2 }, 'É negócio. Aprendi no banco de reservas.']]],
    ['fam', S => !!prox(S), c => `Vizinha torce para o ${prox(c.S).riv}. Não empresto mais a escada até domingo.`, [['Está certo.', { familia: 5 }, 'Ela está presa no telhado. Vou pensar.'], ['Empresta, vai.', { familia: 3, ego: -2 }, 'Emprestei. Cobrei dois ovos.']]],
    ['davi', S => !!prox(S) && prox(S).j > 1, c => `Achei a lista: ${prox(c.S).nome}, ${prox(c.S).j} jogos seus, ${prox(c.S).v} ${prox(c.S).v === 1 ? 'vitória' : 'vitórias'}. Eu anoto na parede da oficina.`, [['Deixa espaço para mais uma.', { davi: 5, moral: 3 }, 'Já deixei a parede inteira.'], ['Você anota as derrotas?', { davi: 4 }, 'Anoto. Atrás do calendário.']]],
    ['bia', S => jaFoi(S, ['heroi']), c => `Vendemos o dobro de jornais hoje. Tem gente comprando dois: um para ler, um para guardar.`, [['Guarda um para mim?', { fama: 1, moral: 5 }, 'Já está no envelope. Endereço da sua família.'], ['E a foto ficou boa?', { ego: 3 }, 'Você está de olho fechado. Ninguém ligou.']]],
    ['amigo', S => jaFoi(S, ['perdeu']), c => `Meu primo é do ${foi(c.S).riv}. Colou um pôster na minha porta. DO LADO DE DENTRO.`, [['Como ele entrou?', { moral: 5, amigo: 3 }, 'Essa é a parte que me preocupa.'], ['No próximo eu respondo.', { moral: 3 }, 'Vou deixar o pôster lá até isso acontecer.']]]
  ];
  /* rede social e jornal: [autor, texto, peso] */
  function posts(S, r) {
    const l = [], ap = S.apelido, x = prox(S), u = foi(S);
    if (u) l.push(...{ heroi: [['fa', `${ap} FEZ GOL NO ${u.nome.toUpperCase()}. vou tatuar o placar, o minuto e a cara do goleiro`, 1.7], ['cacapava', `Há gols que valem três pontos. O de ${ap} no ${u.nome} vale um sobrenome.`, 1.5]], venceu: [['fa', `ganhamos o ${u.nome}. segunda-feira eu chego no trabalho às cinco da manhã só para esperar todo mundo`, 1.6]], perdeu: [['fa', `perder o ${u.nome} é ficar sete dias sem abrir o grupo da família`, 1.6], ...(u.falou ? [['fa', `a entrevista de ${ap} antes do jogo envelheceu igual leite no sol`, 1.6]] : [])], igual: [['fa', `empate no ${u.nome}. ninguém pode zoar ninguém. que semana sem graça`, 1.4]] }[u.modo]);
    else if (x) l.push(['fa', r.um([`semana de ${x.nome}. não me peçam para trabalhar`, `já briguei com meu cunhado e o ${x.nome} é só domingo`, `${x.nome}: o único dia em que eu rezo e xingo na mesma frase`]), 1.6], ['dados', `${ap} no ${x.nome}: ${x.j ? `${pl(x.j, 'jogo', 'jogos')}, ${pl(x.v, 'vitória', 'vitórias')}, ${pl(x.g, 'gol', 'gols')}` : 'será a primeira vez'}.`, 1.2], ...(S.mem.clM === 'fala' ? [['caetana', `${ap} prometeu antes do ${x.nome}. O teatro grego começava assim.`, 1.4]] : []));
    return l;
  }
  function jornal(S, r) {
    const ap = S.apelido, x = prox(S), u = foi(S);
    if (u) return [9.3, { heroi: `${ap} decide o ${u.nome}`, venceu: `O ${u.nome} é do ${u.meu}`, perdeu: `${u.riv} vence o ${u.nome}`, igual: `Ninguém vence o ${u.nome}` }[u.modo], [{ heroi: 'A festa entrou pela madrugada e só parou quando acabou a voz.', venceu: 'Metade da cidade acordou rouca.', perdeu: u.falou ? 'As frases de antes do jogo foram lembradas no estádio, em coro.' : 'O silêncio no vestiário durou mais que o acréscimo.', igual: 'Os dois lados saíram dizendo que mereciam mais.' }[u.modo], `${ap} soma ${pl(u.j, 'jogo', 'jogos')} e ${pl(u.v, 'vitória', 'vitórias')} neste confronto.`]];
    if (x) return [8.4, r.um([`É semana de ${x.nome}`, `${x.nome}: a cidade escolhe um lado`, `Ingressos esgotados para o ${x.nome}`]), [S.mem.clM === 'fala' ? `As declarações de ${ap} esquentaram a semana. O ${x.riv} colou tudo no vestiário.` : `${x.riv} e ${x.meu} treinaram de portões fechados.`, conta(x) + '.']];
    return null;
  }
  return { de, rivais, prox, foi, conta, fecha, campo, cenas, msgs, posts, jornal, TAB: D };
})();
if (typeof module !== 'undefined') module.exports = Classicos;
