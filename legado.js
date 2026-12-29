/* Legado: toda carreira encerrada entra na galeria. Quem começa de novo pode escolher um desses jogadores como ídolo, e ele aparece na história. */
const Legado = (() => {
  const K = 'promessa.galeria', MAX = 24, le = () => { try { return JSON.parse(localStorage.getItem(K)) || []; } catch { return []; } };
  const poe = l => { try { localStorage.setItem(K, JSON.stringify(l)); return true; } catch { return false; } };
  const EU = ['nome', 'apelido', 'gen', 'num', 'alt', 'pos', 'skin', 'hair', 'hc', 'barba', 'origem', 'fam', 'famNome', 'par', 'irmao', 'amigo', 'agen'];
  const soma = S => { const h = (S.hist || []).reduce((a, x) => ({ j: a.j + x.j, g: a.g + x.g, a: a.a + x.a }), { j: 0, g: 0, a: 0 }), r = S.review || S.phase === 'fim' || S.phase === 'adeus', s = r ? {} : S.stats || {}; return { j: h.j + (s.j || 0), g: h.g + (s.g || 0), a: h.a + (s.a || 0) }; };
  /* resumo pequeno de uma carreira: serve para a galeria, para o cartão e para o ídolo */
  function resumo(S) {
    const t = soma(S), cl = []; for (const x of S.hist || []) if (cl.at(-1) !== x.club) cl.push(x.club); const c = S.clubs.find(q => q.id === S.clubId); if (cl.at(-1) !== c.nome && S.phase !== 'fim') cl.push(c.nome);
    const vez = {}; for (const x of S.hist || []) vez[x.club] = (vez[x.club] || 0) + x.j; const casa = Object.keys(vez).sort((a, b) => vez[b] - vez[a])[0] || c.nome, k = S.clubs.find(q => q.nome === casa) || c, tt = (S.titles || []).filter(x => x.k !== 'xi');
    return { cid: S.cid, ...Object.fromEntries(EU.map(q => [q, S[q]])), ...t, i: (S.hist || [])[0] ? S.hist[0].year : S.year, f: S.year, idade: S.age, cl, casa: { nome: k.nome, sig: k.sig, c1: k.c1, c2: k.c2 }, tit: tt.filter(x => !x.solo).length, solo: tt.filter(x => x.solo).length, copa: tt.filter(x => !x.solo && /^Copa do Mundo/.test(x.nome)).length, melhor: Math.max(0, ...(S.hist || []).map(x => x.ovr)), fins: [...(S.endings || [])], fim: S.phase === 'fim' };
  }
  function guarda(S) { const l = le(), r = resumo(S), i = l.findIndex(x => x.cid === r.cid); if (i >= 0) l[i] = r; else l.unshift(r); return poe(l.slice(0, MAX)); }
  const tira = cid => poe(le().filter(x => x.cid !== cid)), de = cid => le().find(x => x.cid === cid) || null;
  /* em que o ídolo é medido: gols para quem ataca, jogos para quem defende */
  const ATRAS = ['GOL', 'ZAG', 'LD', 'LE', 'VOL'], marca = S => { const h = S.heroi, d = ATRAS.includes(S.pos) || ATRAS.includes(h.pos), k = d ? 'j' : 'g'; return { k, n: d ? 'jogos' : 'gols', a: h[k], v: soma(S)[k] }; };
  function cenas({ ev }) {
    const H = c => c.S.heroi.apelido, f = (c, a, b) => c.S.heroi.gen === 'f' ? b : a, tem = S => !!S.heroi, x = { elenco: ['lenda'], traje: 'agasalho' };
    ev('heroi1', 'estadio', 'lenda', S => tem(S) && S.week >= 4, c => [
      `*: O treino acabou. Sobrou uma pessoa na beira do campo, com a gola levantada.`, `E s: O portão já fechou.`, `W: Eu sei. Fechei muitas vezes.`, `*: Você demora dois segundos. Tinha esse rosto num pôster, em cima da cama.`, `E p: ${H(c)}?`, `W i: O pôster era o da camisa ${c.S.heroi.num}?`, `E t: Era.`, `W: Eu saí torto naquela foto. ${c.S.heroi.g > 0 && !ATRAS.includes(c.S.heroi.pos) ? `${c.S.heroi.g} ${c.S.heroi.g === 1 ? 'gol' : 'gols'}` : `${c.S.heroi.j} jogos`} na carreira e escolheram justo aquela.`, '?'], [
      { t: 'Perguntar o que faltou', diz: 'O que você faria diferente?', fx: { moral: 6 }, do: S => { S.mem.heroi = 'ouve'; }, r: c => [`W p: Ligaria mais para casa.`, `W: Do resto eu gosto até dos erros.`] },
      { t: 'Prometer passar a marca', diz: 'Então fica de olho. Eu vou passar você.', e: 'f', fx: { ego: 6, torcida: 3 }, do: S => { S.mem.heroi = 'desafia'; }, r: c => [`W r: Até que enfim alguém disse isso na minha cara!`, `W f: Vou cobrar.`] },
      { t: 'Só agradecer', diz: 'Eu comecei por sua causa.', fx: { moral: 4, vestiario: 2 }, do: S => { S.mem.heroi = 'grato'; }, r: c => [`*: ${H(c)} olha para o campo antes de responder.`, `W t: Então valeu a pena o joelho.`] }], { ...x, vazio: 1 });
    ev('heroi2', 'vestiario', 'lenda', S => tem(S) && S.done.heroi1 && S.season >= 2 && S.week >= 3, c => [
      `*: Alguém deixou uma caixa de sapato no seu armário. Dentro, uma caneleira gasta com a sigla ${c.S.heroi.casa.sig}.`, `W: Usei em todas as finais. Nunca lavei.`, `E r: Dá para perceber.`, `W: Não é para usar. É para lembrar que alguém já sentiu esse medo e entrou do mesmo jeito.`, '?'], [
      { t: 'Guardar no armário', diz: 'Fica aqui. Eu olho antes de subir.', fx: { moral: 7 }, r: c => [`W f: Era isso que eu fazia.`] },
      { t: 'Usar no próximo jogo', diz: 'Vou entrar com ela.', fx: { torcida: 5, ego: 3 }, r: c => [`W c: Com esse cheiro, ninguém chega perto de você.`] },
      { t: 'Devolver', diz: 'Isso é seu. Eu preciso gastar a minha.', fx: { ego: -3, vestiario: 5 }, r: c => [`*: ${H(c)} fecha a caixa e sorri.`, `W s: Resposta certa. Eu demorei dez anos para achar.`] }], x);
    ev('heroi3', 'mirante', 'lenda', S => tem(S) && S.done.heroi1 && S.r.moral < 42 && S.season >= 2, c => [
      `*: ${H(c)} dirige sem dizer para onde. Para no alto do morro e desliga o carro.`, `W: Em ${c.S.heroi.i + 1} eu quase parei. Ninguém sabe disso.`, `E t: Você?`, `W p: Escrevi a carta. Pus no envelope.`, `E p: E aí?`, `W: Não tinha selo em casa.`, '?'], [
      { t: 'Rir', diz: 'Sua carreira existe por causa de um selo?', e: 'r', fx: { moral: 12 }, r: c => [`W r: De um selo e de uma noite de sono!`, `W f: Dorme. Amanhã você decide.`] },
      { t: 'Contar o que está pesando', diz: 'Eu entro em campo e só escuto o erro que vou cometer.', fx: { moral: 10, familia: 3 }, r: c => [`W: Eu também escutava. Ele só fala mais alto quando você joga para não errar.`] },
      { t: 'Ficar em silêncio', mudo: 1, fx: { moral: 8 }, r: c => [`*: Vocês ficam até as luzes do estádio apagarem lá embaixo.`] }], { ...x, traje: 'casual' });
    ev('heroi4', 'ct', 'lenda', S => { if (!tem(S) || !S.done.heroi1) return 0; const m = marca(S); return m.a >= 10 && m.v < m.a && m.v >= m.a * .8; }, c => { const m = marca(c.S); return [
      `W: ${m.a - m.v}.`, `E p: O quê?`, `W: Faltam ${m.a - m.v} ${m.n} para você me alcançar. Fiz a conta no guardanapo.`, `E i: Está contando?`, `W i: Todo mundo que diz que não conta está mentindo.`, '?']; }, [
      { t: '"Vai doer?"', diz: 'Vai doer quando eu passar?', fx: { moral: 5 }, r: c => [`W p: Um dia só.`, `W f: Depois eu vou contar para todo mundo que era eu no pôster.`] },
      { t: '"Pode ir preparando o discurso."', e: 'f', fx: { ego: 6, torcida: 4 }, r: c => [`W r: Já escrevi! Tem três páginas sobre mim e uma linha sobre você!`] },
      { t: '"Número não é tudo."', fx: { vestiario: 5, ego: -4 }, r: c => [`W: Não é. Mas passa mesmo assim.`] }], x);
    ev('heroi5', 'estadio', 'lenda', S => { if (!tem(S) || !S.done.heroi1) return 0; const m = marca(S); return m.a >= 5 && m.v >= m.a && m.v > 20; }, c => { const m = marca(c.S); return [
      `*: O telão mostra dois números. O de cima é ${m.v}, o seu. O de baixo é ${m.a}, de ${H(c)}.`, `W f: Vim entregar pessoalmente.`, `*: É uma camisa ${c.S.heroi.num} do ${c.S.heroi.casa.nome}, dobrada como bandeira.`, `W t: Eu guardei esse lugar para alguém. Demorou, viu?`, '?']; }, [
      { t: 'Vestir a camisa', diz: 'Hoje eu entro em campo com o seu nome.', fx: { torcida: 10, moral: 8 }, do: S => S.log.push({ y: S.year, t: `Passou a marca de ${S.heroi.apelido}` }), r: c => [`*: O estádio inteiro levanta para duas pessoas ao mesmo tempo.`] },
      { t: 'Devolver e pedir um autógrafo', diz: 'Assina. Igual ao que eu pedi quando era criança.', fx: { torcida: 7, moral: 10, ego: -5 }, do: S => S.log.push({ y: S.year, t: `Passou a marca de ${S.heroi.apelido}` }), r: c => [`W r: Naquele dia a caneta falhou!`, `W f: Hoje não.`] },
      { t: 'Abraçar sem dizer nada', mudo: 1, fx: { moral: 12, familia: 4 }, do: S => S.log.push({ y: S.year, t: `Passou a marca de ${S.heroi.apelido}` }), r: c => [`> pausa 900`, `W t: Agora vai. O jogo não espera a gente.`] }], x);
    ev('heroi6', 'refeitorio', 'lenda', S => tem(S) && S.done.heroi1 && S.age >= 31, c => [
      `*: Mesa do canto. ${H(c)} empurra o saleiro para longe do seu prato.`, `W i: Depois dos trinta isso aqui é adversário.`, `E r: Quem marca melhor, o sal ou a idade?`, `W: A idade. Ela não toma cartão.`, `W s: Escuta. Escolhe você o dia de parar. Não deixa um médico escolher.`, '?'], [
      { t: 'Prometer', diz: 'O último jogo quem marca sou eu.', fx: { moral: 7 }, r: c => [`W f: E me chama. Quero sentar na mesma arquibancada.`] },
      { t: '"Ainda falta muito."', e: 'f', fx: { ego: 5, moral: 3 }, r: c => [`W: Eu disse a mesma frase. Nesta mesma mesa.`] },
      { t: 'Perguntar como é depois', diz: 'E no primeiro domingo sem jogo?', fx: { moral: 5, familia: 6 }, r: c => [`W p: Silêncio. Muito.`, `W: Aí alguém bate na porta e pede ajuda com a lição de casa. Melhora.`] }], x);
  }
  /* cartão da carreira: imagem de 1080 por 1350 para guardar ou mandar para alguém */
  const img = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; });
  async function cartao(r, rosto, POS) {
    try { await Promise.all(['120px "Jersey 10"', '60px "Jersey 20"', '600 34px Barlow'].map(f => document.fonts.load(f))); } catch { }
    const W = 1080, A = 1350, c = document.createElement('canvas'); c.width = W; c.height = A; const x = c.getContext('2d'), lu = h => { const n = parseInt(h.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; }, c1 = r.casa.c1, c2 = r.casa.c2, tinta = lu(c1) > 140 ? '#14181c' : '#ffffff';
    const T = (t, a, b, f, cor, al = 'left', larg) => { x.font = f; x.fillStyle = cor; x.textAlign = al; x.fillText(t, a, b, larg); }, cabe = (t, z, larg, fam) => { do x.font = `${z}px ${fam}`; while (x.measureText(t).width > larg && (z -= 4) > 30); return `${z}px ${fam}`; };
    x.fillStyle = '#0c1013'; x.fillRect(0, 0, W, A); x.fillStyle = c1; x.fillRect(0, 0, W, 640); x.fillStyle = c2; x.globalAlpha = .16; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(420 + i * 150, 0); x.lineTo(490 + i * 150, 0); x.lineTo(170 + i * 150, 640); x.lineTo(100 + i * 150, 640); x.fill(); } x.globalAlpha = 1;
    x.textAlign = 'right'; x.font = '560px "Jersey 10","Barlow Condensed",sans-serif'; x.fillStyle = tinta; x.globalAlpha = .2; x.fillText(String(r.num), W - 50, 500); x.globalAlpha = 1;
    const f = rosto && await img(rosto); if (f) { x.imageSmoothingEnabled = false; const k = Math.max(1, Math.floor(600 / f.height)), z = f.height * k; x.drawImage(f, 40, 640 - z, f.width * k, z); } x.fillStyle = '#0c1013'; x.fillRect(0, 640, W, 10);
    const J = '"Jersey 20","Barlow Condensed",sans-serif', B = 'Barlow,"Segoe UI",sans-serif'; T(r.nome, 60, 770, cabe(r.nome, 116, W - 120, J), '#eef0ec'); T(`${POS} · ${r.i === r.f ? r.i : `${r.i} a ${r.f}`}`, 60, 830, `500 38px ${B}`, '#a9b4b9');
    const n = [[r.j, 'jogos'], [r.g, 'gols'], [r.a, 'assistências'], [r.tit, r.tit === 1 ? 'título' : 'títulos']]; n.forEach(([a, b], i) => { const px = 60 + i * 245; T(String(a), px, 985, `124px ${J}`, '#ffd23c'); T(b, px, 1030, `500 34px ${B}`, '#eef0ec'); });
    x.fillStyle = '#35414a'; x.fillRect(60, 1075, W - 120, 3); T('Por onde passou', 60, 1128, `600 30px ${B}`, '#a9b4b9'); const nomes = r.cl.length ? r.cl : [r.casa.nome]; let l = [''], q = 0; x.font = `54px ${J}`; for (const [i, t] of nomes.entries()) { const s = l[q] ? `${l[q]}, ${t}` : t; if (x.measureText(s).width > W - 130 && l[q]) { if (q) { l[q] += ` e mais ${nomes.length - i}`; break; } l.push(t); q++; } else l[q] = s; } l.forEach((t, i) => T(t, 60, 1186 + i * 56, `54px ${J}`, '#eef0ec', 'left', W - 120));
    T('A Promessa', 60, 1310, `44px ${J}`, '#eef0ec'); T(r.solo ? `${r.solo} ${r.solo === 1 ? 'prêmio individual' : 'prêmios individuais'}` : r.melhor ? `Maior geral: ${r.melhor}` : '', W - 60, 1308, `500 32px ${B}`, '#a9b4b9', 'right'); return c;
  }
  return { le, guarda, tira, de, resumo, soma, marca, cenas, cartao, MAX };
})();
if (typeof module !== 'undefined') module.exports = Legado;
