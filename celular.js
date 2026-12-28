/* Celular: cada pessoa é um contato com a sua própria conversa, agrupada por quem ela é na sua vida. */
const Celular = (() => {
  const esc = s => Art.esc(s), GR = [['Família', ['davi', 'fam']], ['Amigos', ['amigo', 'pavel']], ['Clube', ['caio', 'capitao', 'olavo', 'tecnico', 'medica']], ['Imprensa e negócios', ['bia', 'valeria']]];
  const maiu = s => s[0].toUpperCase() + s.slice(1), nome = (S, q) => ({ davi: S.irmao, fam: S.famNome, amigo: S.amigo, tecnico: Tecnicos.de(Career.club(S)).nome })[q] || Palco.NOME[q] || q;
  const quem = (S, q) => ({ davi: maiu(Story.PAR[S.par] ? Story.PAR[S.par].q : 'irmão'), fam: maiu((Story.FAM[S.fam] || { q: 'sua família' }).q.replace(/^(sua|seu) /, '')), amigo: S.agen === 'f' ? 'Amiga de infância' : 'Amigo de infância', caio: 'Colega de time', capitao: 'Capitão do time', olavo: 'Treinador', tecnico: 'Técnico do time', bia: 'Jornalista', pavel: 'Intérprete na Europa', valeria: 'Empresária', medica: 'Médica do clube' })[q] || 'Contato';
  /* a mais nova está sempre no começo de S.msgs */
  const de = (S, q) => S.msgs.map((x, k) => ({ ...x, k })).filter(x => x.de === q && (!x.cl || x.cl === S.clubId)), quando = (S, x) => x.s === S.season ? x.w === S.week ? 'Esta semana' : `Semana ${x.w + 1}` : `Temporada ${S.year - (S.season - x.s)}`;
  const ultima = x => { const r = x.r !== undefined && Story.respostas(x)[x.r]; return r ? r[2] || 'Você: ' + r[0] : x.t; }, pende = (S, x) => x.r === undefined && x.s === S.season;
  function lista(S, sel) {
    const tem = [...new Set(S.msgs.filter(x => !x.cl || x.cl === S.clubId).map(x => x.de))], fora = tem.filter(q => !GR.some(g => g[1].includes(q))), G = fora.length ? [...GR, ['Outros', fora]] : GR;
    return G.map(([t, l]) => { const c = l.filter(q => tem.includes(q)).sort((a, b) => S.msgs.findIndex(x => x.de === a) - S.msgs.findIndex(x => x.de === b)); return c.length ? `<section><h3>${t}</h3>${c.map(q => { const m = de(S, q), n = m.filter(x => x.nova).length, u = m[0]; return `<button class="ct" data-ct="${q}" ${q === sel ? 'aria-current="true"' : ''}><span class="av">${Art.who(q, S, 'feliz')}</span><span class="cn"><b>${esc(nome(S, q))}</b><small>${quem(S, q)}</small><span class="cu">${esc(ultima(u))}</span></span><span class="cq"><small>${quando(S, u)}</small>${n ? `<i class="cont" aria-label="${n} não lidas">${n}</i>` : m.some(x => pende(S, x)) ? '<em>Responder</em>' : ''}</span></button>`; }).join('')}</section>` : ''; }).join('');
  }
  function conversa(S, q) {
    const m = de(S, q).reverse(); let d = ''; return `<header><button class="volta" aria-label="Voltar aos contatos">Contatos</button><span class="av">${Art.who(q, S, 'feliz')}</span><div><b>${esc(nome(S, q))}</b><small>${quem(S, q)}</small></div></header><div class="fio">${m.map(x => { const rp = Story.respostas(x), r = x.r !== undefined && rp[x.r], w = quando(S, x), sep = w !== d ? `<p class="dia">${w}</p>` : ''; d = w; return `${sep}<p class="b1 ${x.nova ? 'nova1' : ''}">${esc(x.t)}</p>${r ? `<p class="b2">${esc(r[0])}</p>${r[2] ? `<p class="b1">${esc(r[2])}</p>` : ''}` : pende(S, x) ? `<div class="rp">${rp.map((o, j) => `<button data-k="${x.k}" data-j="${j}">${esc(o[0])}</button>`).join('')}</div>` : '<p class="dia">Você não respondeu</p>'}`; }).join('')}</div>`;
  }
  /* no computador, a lista fica ao lado da conversa; no telefone, uma tela de cada vez */
  function tela(S, sel) {
    if (!S.msgs || !S.msgs.length) return '<div class="wrap"><section class="fone"><h2>Mensagens</h2><p class="mut">Ninguém escreveu ainda. As mensagens chegam conforme os jogos e as suas escolhas.</p></section></div>';
    if (sel && !de(S, sel).length) sel = null; return `<div class="wrap"><div class="zap ${sel ? 'aberta' : ''}"><nav aria-label="Contatos"><h2>Contatos</h2>${lista(S, sel)}</nav><section class="conv" aria-label="Conversa">${sel ? conversa(S, sel) : '<p class="mut vazio">Escolha um contato para abrir a conversa.</p>'}</section></div></div>`;
  }
  function liga(app, S, sel, abre, save) {
    if (sel && S.msgs.some(x => x.de === sel && x.nova)) { S.msgs.forEach(x => { if (x.de === sel) x.nova = 0; }); save(); }
    app.querySelectorAll('.zap .ct').forEach(b => b.onclick = () => abre(b.dataset.ct, 1)); const v = app.querySelector('.zap .volta'); if (v) v.onclick = () => abre(null, 1); const f = app.querySelector('.zap .fio'); if (f) f.scrollTop = f.scrollHeight;
  }
  return { tela, liga };
})();
