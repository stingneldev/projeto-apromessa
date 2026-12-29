/* Vida fora de campo: contrato com papel no elenco, negociação em rodadas, valor de mercado, metas do treinador,
   clube-alvo do empresário, empréstimo, disputa da vaga e o que o dinheiro compra.
   S.ct = { club, ate (último ano), papel, gol (bônus), multa, ren (temporada em que já renegociou), emp } */
const Contrato = (() => {
  const G = (n, f) => () => n() || require(f), C = G(() => typeof Career !== 'undefined' && Career, './career.js'), EL = G(() => typeof Elenco !== 'undefined' && Elenco, './elenco.js'), EG = G(() => typeof Engine !== 'undefined' && Engine, './engine.js'), D = G(() => typeof DATA !== 'undefined' && DATA, './data.js');
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v, ate = v => v < 10 ? Math.max(.5, Math.round(v * 2) / 2) : v < 100 ? Math.round(v) : Math.round(v / 5) * 5;
  const ORDEM = ['promessa', 'rodizio', 'titular', 'craque'], PAPEL = {
    promessa: { n: 'Promessa', d: 'Entra aos poucos, com cobrança leve', s: 0, m: [8, 6.3, .3] }, rodizio: { n: 'Rodízio', d: 'Divide os jogos com outro da posição', s: 2, m: [12, 6.5, .45] },
    titular: { n: 'Titular', d: 'Começa jogando, com cobrança por resultado', s: 6, m: [17, 6.7, .7] }, craque: { n: 'Craque do time', d: 'O time joga em função de você, e a cobrança é toda sua', s: 10, m: [20, 7, 1] }
  };
  const MULTA = [{ n: 'Baixa', d: 'Fácil de sair', k: .9 }, { n: 'Média', d: 'O padrão do mercado', k: 1.6 }, { n: 'Alta', d: 'O clube paga mais por ela', k: 3 }];
  const ATRAS = ['GOL', 'ZAG', 'LD', 'LE', 'VOL'], defende = S => ATRAS.includes(S.pos), idx = p => ORDEM.indexOf(p), bonusDe = S => defende(S) ? 'por jogo sem sofrer gol' : 'por gol';
  const club = (S, id = S.clubId) => S.clubs.find(c => c.id === id);
  const natural = (S, c) => { const d = C().ovr(S) - c.lvl; return S.age <= 21 && d < -1 ? 'promessa' : d >= 3 ? 'craque' : d >= -2 ? 'titular' : d >= -7 ? 'rodizio' : 'promessa'; };
  /* todo mundo tem contrato: carreiras antigas e trocas de clube feitas pela história ganham um padrão */
  function garante(S) { if (!S.ct || S.ct.club !== S.clubId) S.ct = { club: S.clubId, ate: S.year + 1, papel: S.season > 1 ? natural(S, club(S)) : 'promessa', gol: 0, multa: 1, ren: 0 }; return S.ct; }
  const resta = S => garante(S).ate - S.year, vence = S => resta(S) <= 0;
  /* quanto você vale, em milhares de reais */
  const valor = S => Math.round(1500 * Math.pow(1.183, C().ovr(S) - 60) * (S.age <= 21 ? 1.35 : S.age <= 24 ? 1.2 : S.age <= 28 ? 1 : S.age <= 31 ? .65 : .3) * (.85 + clamp((S.stats.j ? S.stats.nota / S.stats.j : 6.4) - 6, -.5, 1.5) * .2));
  const multa = S => Math.round(valor(S) * MULTA[garante(S).multa].k);

  /* ---------- negociação ---------- */
  const inicial = (S, of) => { const c = club(S, of.id); return { sal: of.sal, luva: of.luva || 0, papel: of.papel || natural(S, c), anos: S.age >= 32 ? 1 : S.age <= 22 ? 3 : 2, gol: of.gol ?? ate(of.sal * .1), multa: 1 }; };
  function abre(S, of, ren) {
    const c = club(S, of.id), o = C().ovr(S), b = inicial(S, of); return S.neg = { id: of.id, ren: !!ren, base: b, clube: { ...b }, pac: 3, fim: '', falas: [], lim: rnd(9, 24) + (of.quer ? 7 : 0) + clamp((o - c.lvl) * 2, -4, 12) + (S.flags.valeria === 1 ? 5 : 0) + S.r.fama / 18 + (ren ? (S.r.torcida - 40) / 12 : 0) };
  }
  /* quanto cada pedido pesa para o clube */
  function pesos(S, N, t) {
    const b = N.base, velho = S.age >= 31; return { sal: (t.sal / b.sal - 1) * 100, papel: (idx(t.papel) - idx(b.papel)) * (idx(t.papel) > idx(b.papel) ? 12 : 5), luva: (t.luva - b.luva) / (b.sal * 8) * 20, gol: (t.gol / b.gol - 1) * 7, multa: t.multa === 0 ? 9 : t.multa === 2 ? -7 : 0, anos: (t.anos - b.anos) * (velho ? 8 : -2) };
  }
  const total = p => Object.values(p).reduce((a, x) => a + x, 0);
  const NOMES = { sal: 'o salário', papel: 'o papel no elenco', luva: 'a luva', gol: 'o bônus', multa: 'a multa baixa', anos: 'o tempo de contrato' };
  function contra(S, N, t, alvo) { // o que o clube topa, o mais perto possível do pedido
    const b = N.base, q = { ...t }, custo = () => total(pesos(S, N, q)); if (idx(q.papel) > idx(b.papel) + 1) q.papel = ORDEM[idx(b.papel) + 1];
    const passos = [() => q.sal = Math.max(Math.min(t.sal, b.sal), ate(b.sal * (1 + Math.max(0, pesos(S, N, q).sal - (custo() - alvo)) / 100))), () => q.luva = Math.min(q.luva, b.luva), () => q.multa = Math.max(q.multa, 1), () => q.gol = Math.min(q.gol, b.gol), () => { if (idx(q.papel) > idx(b.papel)) q.papel = b.papel; }, () => q.anos = S.age >= 31 ? Math.min(q.anos, b.anos) : Math.max(q.anos, b.anos), () => q.sal = Math.min(q.sal, b.sal)];
    for (const f of passos) { if (custo() <= alvo) break; f(); } return q;
  }
  function propoe(S, t) {
    const N = S.neg, p = pesos(S, N, t), v = total(p), pesa = Object.entries(p).sort((a, b) => b[1] - a[1])[0][0]; let fala, ok = false; const diz = (q, x) => N.falas.push([q, x]); N.pedido = { ...t };
    if (v <= N.lim) { N.fim = 'aceito'; N.clube = { ...t }; diz('clube', v < N.lim - 14 ? 'Fechado. Pode chamar o fotógrafo.' : 'É o nosso teto. Fechado.'); return { ok: true }; }
    const longe = v - N.lim; N.pac -= longe > 45 ? 2 : 1; if (N.pac <= 0) { N.pac = 0; N.fim = 'saiu'; diz('clube', N.ren ? 'Então fica a proposta que já estava na mesa, um pouco menor. É pegar ou largar.' : 'Agradecemos a conversa. Vamos atrás de outro nome.'); return { ok }; }
    N.clube = contra(S, N, t, N.lim * (longe < 14 ? .9 : longe < 45 ? .7 : .5));
    diz('clube', longe < 14 ? `Estamos perto. O que pega é ${NOMES[pesa]}.` : longe < 45 ? `Assim não dá. ${NOMES[pesa][0].toUpperCase() + NOMES[pesa].slice(1)} passou do que podemos.` : 'Com todo respeito, isso não existe neste clube.'); diz('valeria', N.pac === 1 ? 'Última rodada. Se pedir de novo e errar, eles levantam da mesa.' : longe < 14 ? `Falta pouco. Segura o resto e cede em ${NOMES[pesa].replace(/^o /, 'no ').replace(/^a /, 'na ').replace(/^(no|na) /, '')}.` : `Escolhe o que importa. Tudo junto eles não pagam.`);
    return { ok };
  }
  /* assina com os termos combinados; devolve se mudou de clube */
  function assina(S, of, t) {
    const y = S.neg && S.neg.meio ? S.year : S.year + 1, mv = C().sign(S, { ...of, sal: t.sal, luva: t.luva }); S.ct = { club: S.clubId, ate: y + t.anos - 1, papel: t.papel, gol: t.gol, multa: t.multa, ren: S.neg && S.neg.meio ? S.season : 0 }; S.neg = null; return mv;
  }
  /* segue com o contrato que já existe; quem estava emprestado volta para casa */
  function cumpre(S) { const e = garante(S).emp; if (!e) return false; const mv = C().sign(S, { id: e.de, sal: e.sal, luva: 0 }); S.ct = { ...e.ct, club: S.clubId, emp: undefined }; return mv; }
  function empresta(S, of) { const c = { ...garante(S) }, de = S.clubId, sal = S.salary, mv = C().sign(S, { ...of, sal, luva: 0 }); S.ct = { club: S.clubId, ate: c.ate, papel: 'titular', gol: c.gol, multa: c.multa, ren: 0, emp: { de, sal, ct: c } }; return mv; }

  /* ---------- mercado ---------- */
  /* com contrato em vigor, o clube novo precisa se acertar com o seu */
  function situa(S, of) {
    if (vence(S) || S.ct.emp) return { ...of, situ: 'livre' }; const v = valor(S), mt = multa(S), quer = C().exige(S, club(S, of.id)).quer, taxa = Math.round(v * rnd(.8, 1.5) * (quer ? 1.15 : 1));
    return { ...of, quer, taxa: Math.min(taxa, mt), situ: taxa >= mt ? 'multa' : of.home || S.ct.sair === S.season || taxa > v * .95 || Math.random() < .45 ? 'aceita' : 'barrada' };
  }
  function forca(S, of) { const ok = Math.random() < .65; C().fx(S, { torcida: -14, tecnico: -8, vestiario: -6, ego: 5 }); of.situ = ok ? 'aceita' : 'fechada'; return ok; }
  function emprestimo(S, l) { // para quem é jovem e está sem espaço num elenco forte
    if (S.age > 23 || S.ct.emp || vence(S) || S.ct.papel === 'craque' || C().ovr(S) >= club(S).lvl - 3) return null; const o = C().ovr(S), c = S.clubs.filter(x => C().LEAGUES[x.lg] && x.id !== S.clubId && !l.some(q => q.id === x.id) && Math.abs(x.lvl - o) < 3 && x.lg !== 'SAU').sort(() => Math.random() - .5)[0]; return c ? { id: c.id, emp: true, sal: S.salary, luva: 0 } : null;
  }
  const podeMeio = S => !C().over(S) && S.week >= 8 && garante(S).ren !== S.season && !S.ct.emp && S.stats.j >= 5;
  /* renegociar no meio do ano: a proposta de partida depende do que você está jogando */
  function meio(S) { const n = S.stats.nota / S.stats.j, bom = n >= 7 ? 1.12 : n >= 6.6 ? 1.02 : .9, w = C().wage(S, club(S)), N = abre(S, { id: S.clubId, sal: ate(Math.max(S.salary, w * bom)), luva: ate(S.salary * 2), papel: ORDEM[Math.max(idx(S.ct.papel), idx(natural(S, club(S))))] }, true); N.meio = 1; return N; }

  /* ---------- metas do treinador ---------- */
  function metas(S) {
    const [j, n, q] = PAPEL[garante(S).papel].m, P = C().POS[S.pos], st = S.stats, prod = defende(S) ? { n: 'jogos sem sofrer gol', v: st.z || 0, a: Math.max(2, Math.round(7 * q)) } : { n: 'gols e assistências', v: st.g + st.a, a: Math.max(2, Math.round(24 * (P.g + P.a) * q)) };
    return [{ t: `Jogar ${j} partidas`, v: st.j, a: j }, { t: `Nota média ${n.toFixed(1).replace('.', ',')}`, v: st.j ? +(st.nota / st.j).toFixed(2) : 0, a: n, dec: 1, min: 5 }, { t: `${prod.a} ${prod.n}`, v: prod.v, a: prod.a }].map(m => ({ ...m, ok: m.v >= m.a && (!m.min || st.j >= m.min) }));
  }
  function fecha(S) { const l = metas(S), n = l.filter(m => m.ok).length, pr = Math.round(S.salary * [0, 2, 5, 12][n]); S.money += pr; C().fx(S, { tecnico: [-6, 0, 4, 9][n], fama: n === 3 ? 2 : 0 }); return { l: l.map(m => ({ t: m.t, ok: m.ok })), n, pr }; }
  const recebe = (S, res) => { const n = defende(S) ? (res.score[1] === 0 && res.min >= 45 ? 1 : 0) : res.st.goals; const v = Math.round(garante(S).gol * n); if (v) S.money += v; return v; };

  /* ---------- disputa da vaga ---------- */
  function vaga(S, m) {
    const c = m.my, F = EG().FORMAS[D().forma(c)], k = EG().vagaDe(S.pos, F).k, l = EL().de(c); let j = l[k]; if (j && S.rafa.club === c.id && j.nome === S.amigo) j = null; /* quem joga ali quando você não joga */
    const s = S.r.tecnico + (C().ovr(S) - c.lvl) * 2.4 + (S.r.energia - 60) * .1 + ((S.mem.treino ?? 50) - 50) * .16 + PAPEL[garante(S).papel].s - (S.ritmo || 0) * .22 + (typeof Funcao !== 'undefined' ? Funcao : require('./funcao.js')).peso(S) + (typeof Pretemp !== 'undefined' ? Pretemp : require('./pretemp.js')).peso(S); return { s, corte: 42, nome: j ? j.nome : 'o outro jogador da posição', pc: Math.round(clamp(50 + (s - 42) * 1.5, 3, 97)) };
  }

  /* ---------- o que o dinheiro compra ---------- */
  const EQ = {
    fisio: { n: 'Fisioterapeuta particular', d: 'Menos lesões e um jogo a menos de recuperação', w: .08 }, nutri: { n: 'Nutricionista', d: 'Recupera mais energia por semana', w: .06 }, personal: { n: 'Treinador particular', d: 'Os treinos rendem 20% mais', w: .1 }, assessor: { n: 'Assessoria de imprensa', d: 'A fama cresce toda semana', w: .06 },
    casa: { n: 'Casa para a família', d: 'A relação com a família cai mais devagar', v: 180 }, loja: { n: 'Loja com o seu nome', d: 'Rende dinheiro toda semana, mais quanto maior a fama', v: 600 }
  };
  const tem = (S, k) => !!(S.eq && S.eq[k]), preco = (S, k) => EQ[k].v || Math.max(1, Math.round(S.salary * EQ[k].w));
  function contrata(S, k) { S.eq = S.eq || {}; const e = EQ[k]; if (tem(S, k)) { if (!e.v) delete S.eq[k]; return true; } if (S.money < preco(S, k)) return false; if (e.v) S.money -= e.v; S.eq[k] = 1; return true; }
  /* acerto da semana: paga a equipe e recebe a loja; sem saldo, a equipe vai embora */
  function semana(S) { let v = 0; for (const k in EQ) if (tem(S, k) && !EQ[k].v) v -= preco(S, k); if (tem(S, 'loja')) v += 6 + S.r.fama * .5; if (S.money + v < 0) { for (const k in EQ) if (!EQ[k].v && S.eq) delete S.eq[k]; return 0; } return v; }

  return { ORDEM, PAPEL, MULTA, EQ, garante, resta, vence, valor, multa, natural, abre, propoe, assina, cumpre, empresta, situa, forca, emprestimo, podeMeio, meio, metas, fecha, recebe, vaga, tem, preco, contrata, semana, bonusDe, arred: ate, pesos };
})();
if (typeof module !== 'undefined') module.exports = Contrato;
