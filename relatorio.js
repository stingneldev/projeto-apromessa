/* Relatório do jogo: onde você andou, seus chutes e passes, a comparação com os últimos jogos e o que o treinador quer que você treine.
   S.rel = { l: [{ o, n, pc, ch, al, rec, per, min }] até seis jogos, sug: atributo sugerido, w: semana da sugestão, fs: frases já usadas } */
const Relatorio = (() => {
  const cr = () => typeof Career !== 'undefined' ? Career : require('./career.js'), { W, H } = typeof Engine !== 'undefined' ? Engine : require('./engine.js'), GX = 16, GY = 10, sem = S => S.season * 100 + S.week;
  /* ---------- coleta durante a partida ---------- */
  function coleta(u) {
    const m = { g: new Array(GX * GY).fill(0), c: [], p: [] }; let t = 0, a = null, aberto = null; const cor = (x, y) => [+Math.max(0, Math.min(W, x)).toFixed(1), +Math.max(0, Math.min(H, y)).toFixed(1)];
    return { m, passo(g, dt) {
      if (g.auto || u.off) { a = null; return; } if (g.mode === 'play' && (t += dt) > .2) { t = 0; m.g[Math.min(GX - 1, Math.max(0, u.x / W * GX | 0)) + GX * Math.min(GY - 1, Math.max(0, u.y / H * GY | 0))]++; }
      const s = g.st; if (!a) { a = { ...s }; return; } if (s.shots > a.shots && m.c.length < 40) m.c.push([...cor(u.x, u.y), 0]); if (s.sot > a.sot && m.c.length) m.c.at(-1)[2] = Math.max(1, m.c.at(-1)[2]); if (s.goals > a.goals && m.c.length) m.c.at(-1)[2] = 2;
      if (s.passOk > a.passOk && aberto) { const q = g.ball.owner; if (q && q !== u) [aberto[2], aberto[3]] = cor(q.x, q.y); aberto[4] = 1; aberto = null; } if (s.passes > a.passes && m.p.length < 160) { const q = g.ball.target; m.p.push(aberto = [...cor(u.x, u.y), ...(q ? cor(q.x, q.y) : cor(u.x + g.ball.vx * .8, u.y + g.ball.vy * .8)), 0]); } if (a.passes !== s.passes || a.passOk !== s.passOk || a.shots !== s.shots || a.sot !== s.sot || a.goals !== s.goals) a = { ...s };
    } };
  }
  /* ---------- leitura do treinador ---------- */
  const PAPEL = { GOL: 'gol', ZAG: 'def', LD: 'lat', LE: 'lat', VOL: 'vol', MC: 'mei', MEI: 'mei', ME: 'mei', MD: 'mei', PE: 'ata', PD: 'ata', SA: 'ata', ATA: 'ata' };
  /* o esperado em 90 minutos de cada função: [recuperações, chutes, passes] */
  const ALVO = { gol: [2, 0, 6], def: [5, .4, 8], lat: [4, .8, 9], vol: [5, .8, 11], mei: [3, 2, 11], ata: [1.6, 3.2, 7] };
  function le(S, res) {
    const s = res.st, f = Math.max(.25, res.min / 90), k = PAPEL[S.pos] || 'mei', [aR, aC, aP] = ALVO[k], pc = s.passes ? s.passOk / s.passes : 0, rec = s.tackles + s.inter, al = s.shots ? s.sot / s.shots : 0, l = [];
    l.push(['passe', s.passes >= 3 ? (pc - .72) * 4 : -.1, 'pas']); if (k !== 'gol') { l.push(['mira', s.shots >= 2 ? (al - .45) * 2.2 : s.shots ? 0 : aC >= 2 ? -.35 : -.05, 'fin']); l.push(['gols', s.goals * .9 + s.assists * .75 - (aC > 2 ? .2 : 0), 'fin']); }
    l.push(['marcacao', (rec / f - aR) / Math.max(2, aR) * (aR >= 3 ? 1 : .55), 'def']); l.push(['bola', (3.4 - s.lost / f) * .16, 'dri']); l.push(['jogo', (s.passes / f - aP) / aP * .7, 'rit']); if (k === 'gol') l.push(['defesas', (s.saves || 0) * .3 - res.score[1] * .45, 'def']); if (res.saiu) l.push(['folego', -.6, 'fis']);
    l.sort((a, b) => b[1] - a[1]); return { bom: l[0], mau: l.at(-1), pc, rec, al };
  }
  const BOM = {
    passe: ['Seu passe saiu limpo. O time respirou com você.', 'Você quase não errou passe. É assim que se controla um jogo.', 'Bola redonda o jogo inteiro. Continue escolhendo o simples.'],
    mira: ['Quando você chutou, o goleiro trabalhou.', 'Boa mira. Você obrigou o goleiro deles a aparecer.', 'Seus chutes tinham endereço.'],
    gols: ['Você decidiu. É para isso que eu escalo.', 'Participou direto do placar. Não tem o que discutir.', 'Nos lances que valiam, você estava lá.'],
    marcacao: ['Você recuperou bola como se fosse sua obrigação. E é.', 'Marcação forte. O time ganhou metros por sua causa.', 'Eles perderam bola toda vez que você encostou.'],
    bola: ['Você protegeu bem a bola. Quase não perdeu.', 'Bola no seu pé ficou segura.', 'Você soube a hora de segurar e a hora de soltar.'],
    jogo: ['Você se ofereceu o tempo todo. Gosto disso.', 'O jogo passou por você. Era o plano.', 'Sempre tinha uma opção de passe, e era você.'],
    defesas: ['Você segurou o resultado com as mãos.', 'Defesas na hora certa. A zaga dorme melhor assim.', 'Goleiro que passa calma: foi você hoje.'], folego: ['Você deu tudo o que tinha.']
  }, MAU = {
    passe: ['Passe errado no meio vira ataque deles. Vamos repetir passe curto esta semana.', 'Você forçou passe demais. Primeiro o fácil, depois o bonito.', 'Olhe antes de receber. O passe melhora sozinho.'],
    mira: ['Faltou acertar o gol. Quero você finalizando depois do treino.', 'Você chutou pouco ou torto. As duas coisas se treinam.', 'Dentro da área, escolha o canto antes de a bola chegar.'],
    gols: ['Você ficou longe do gol. Chegue mais na área.', 'Faltou participar dos lances de gol.', 'Quero ver você no último passe ou no chute.'],
    marcacao: ['Sem a bola, você assistiu. Preciso de mais pressão.', 'Chegou atrasado na marcação. Vamos trabalhar o bote.', 'Eles saíram jogando fácil do seu lado.'],
    bola: ['Você perdeu bola demais tentando sair sozinho.', 'Segurou a bola um toque a mais, várias vezes.', 'Drible tem lugar certo. Hoje você driblou no errado.'],
    jogo: ['Você sumiu por longos minutos. Apareça para receber.', 'Quase não tocou na bola. Quero você pedindo mais.', 'Mexa-se antes do passe, não depois.'],
    defesas: ['Um dos gols era defensável. Vamos rever a posição.', 'Saída de gol: decida e vá até o fim.', 'Trabalhe o primeiro passo. Hoje ele saiu tarde.'], folego: ['As pernas acabaram antes do jogo. Vamos trabalhar o físico.', 'Você cansou cedo. Precisamos de fôlego.', 'Sem perna, a cabeça erra. Físico esta semana.']
  };
  function fala(S, l, id) { const R = S.rel, u = R.fs = R.fs || {}; let q = l.map((_, i) => i).filter(i => !(u[id] || []).includes(i)); if (!q.length) { const z = u[id].at(-1); u[id] = []; q = l.map((_, i) => i).filter(i => i !== z || l.length < 2); } const i = q[Math.random() * q.length | 0]; (u[id] = u[id] || []).push(i); return l[i]; }
  /* fecha o jogo: guarda os números e devolve o que a tela mostra */
  function monta(S, m, res) {
    if (!res.min || res.min < 10) return null; const s = res.st, R = S.rel = S.rel || { l: [] }, ant = R.l.slice(-5), L = le(S, res), eu = { o: m.opp.nome, n: +res.rating.toFixed(1), pc: Math.round(L.pc * 100), ch: s.shots, al: s.sot, rec: L.rec, per: s.lost, min: res.min };
    const med = k => ant.length ? ant.reduce((a, x) => a + x[k], 0) / ant.length : null; const r = { eu, med: ant.length > 1 ? { n: med('n'), pc: med('pc'), ch: med('ch'), rec: med('rec'), per: med('per') } : null, notas: [...ant.map(x => [x.o, x.n]), [eu.o, eu.n]], bom: fala(S, BOM[L.bom[0]], 'b' + L.bom[0]), mau: fala(S, MAU[L.mau[0]], 'm' + L.mau[0]), sug: L.mau[2], mapa: res.mapa || null };
    R.l = [...ant, eu]; if (m.k !== 'W') { R.sug = L.mau[2]; R.w = sem(S); } return r;
  }
  /* o treino que ele pediu depois do último jogo; vale até o jogo seguinte */
  const pedido = S => S.rel && S.rel.sug && sem(S) - S.rel.w <= 2 && sem(S) >= S.rel.w ? S.rel.sug : null, cumpre = (S, k) => { if (pedido(S) !== k) return []; S.rel.sug = null; return cr().fx(S, { tecnico: 3 }); };

  /* ---------- tela ---------- */
  const n1 = v => v.toFixed(1).replace('.', ',');
  function campo(mp, aba) {
    const X = v => (v * 4).toFixed(1), l = '<path d="M2 2H366V230H2ZM184 2V230M2 50H66V182H2M366 50H302V182H366M2 86H24V146H2M366 86H344V146H366" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="1.6"/><circle cx="184" cy="116" r="34" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="1.6"/>'; let q = '', leg = '';
    if (aba === 'pos') { const mx = Math.max(...mp.g, 1), w = 368 / GX, h = 232 / GY; mp.g.forEach((v, i) => { if (v) q += `<rect x="${(i % GX * w).toFixed(1)}" y="${((i / GX | 0) * h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="#ffd23c" fill-opacity="${(.14 + .78 * Math.sqrt(v / mx)).toFixed(2)}"/>`; }); leg = '<span><i style="background:#ffd23c40"></i>Passou pouco</span><span><i style="background:#ffd23c"></i>Ficou mais tempo</span>'; }
    if (aba === 'chu') { q = mp.c.map(([x, y, r]) => r === 2 ? `<circle cx="${X(x)}" cy="${X(y)}" r="9" fill="#ffd23c" stroke="#11161a" stroke-width="2"/>` : r ? `<circle cx="${X(x)}" cy="${X(y)}" r="7" fill="#fff" stroke="#11161a" stroke-width="2"/>` : `<path d="M${+X(x) - 6} ${+X(y) - 6}l12 12m0-12l-12 12" stroke="#fff" stroke-width="3.4"/>`).join(''); leg = '<span><i class="rd" style="background:#ffd23c"></i>Gol</span><span><i class="rd" style="background:#fff"></i>No alvo</span><span><b>×</b> Fora ou travado</span>'; }
    if (aba === 'pas') { q = [...mp.p].sort((a, b) => a[4] - b[4]).map(([a, b, c, d, ok]) => `<path d="M${X(a)} ${X(b)}L${X(c)} ${X(d)}" stroke="${ok ? '#fff' : '#ff8b78'}" stroke-width="2.2" ${ok ? '' : 'stroke-dasharray="5 5"'}/><circle cx="${X(c)}" cy="${X(d)}" r="3.4" fill="${ok ? '#fff' : '#ff8b78'}"/>`).join(''); leg = '<span><i class="ln"></i>Certo</span><span><i class="ln er"></i>Errado</span>'; }
    const nada = aba === 'chu' && !mp.c.length ? 'Você não chutou neste jogo.' : aba === 'pas' && !mp.p.length ? 'Você não tentou passes neste jogo.' : '';
    return `<svg viewBox="0 0 368 232" role="img" aria-label="${{ pos: 'Onde você ficou no campo', chu: 'De onde você chutou', pas: 'Seus passes' }[aba]}"><path d="M0 0H368V232H0Z" fill="#1d5a33"/>${aba === 'pos' ? q + l : l + q}</svg><p class="rleg">${nada || leg}<span class="sentido">Ataque para a direita</span></p>`;
  }
  function html(S, r) {
    const C = cr(), M = r.med, mp = r.mapa && r.mapa.g.some(v => v) ? r.mapa : null, lin = (n, v, m, u = '', inv) => { const d = m === null || m === undefined ? 0 : v - m, bom = inv ? d < 0 : d > 0, ig = Math.abs(d) < (u ? 3 : .3); return `<tr><td>${n}</td><td class="nums">${u ? v + u : n === 'Nota' ? n1(v) : v}</td>${M ? `<td class="nums mut">${u ? Math.round(m) + u : n1(m)}</td><td class="${ig ? 'mut' : bom ? 'sobe' : 'cai'}">${ig ? 'igual' : bom ? 'melhor' : 'pior'}</td>` : ''}</tr>`; };
    const barras = r.notas.length > 1 ? `<div class="rnot" role="img" aria-label="Notas dos últimos jogos: ${r.notas.map(x => n1(x[1])).join(', ')}">${r.notas.map(([o, n], i) => `<div class="${i === r.notas.length - 1 ? 'on' : ''}"><b class="nums">${n1(n)}</b><i style="height:${Math.max(6, (n - 3) / 7 * 74).toFixed(0)}px"></i><small>${Art.esc(o)}</small></div>`).join('')}</div>` : '';
    return `<section class="sec rela"><h2>Relatório do jogo</h2><div class="rgr">${mp ? `<div><div class="rab" role="group" aria-label="O que mostrar no campo">${[['pos', 'Onde você jogou'], ['chu', 'Chutes'], ['pas', 'Passes']].map(([k, n], i) => `<button type="button" data-rel="${k}" aria-pressed="${!i}">${n}</button>`).join('')}</div><div class="rcam">${campo(mp, 'pos')}</div></div>` : ''}<div><table class="rtab"><thead><tr><th></th><th>Hoje</th>${M ? '<th>Média</th><th></th>' : ''}</tr></thead><tbody>${lin('Nota', r.eu.n, M && M.n)}${lin('Passes certos', r.eu.pc, M && M.pc, '%')}${S.pos === 'GOL' ? '' : lin('Chutes', r.eu.ch, M && M.ch)}${lin('Bolas recuperadas', r.eu.rec, M && M.rec)}${lin('Bolas perdidas', r.eu.per, M && M.per, '', 1)}</tbody></table>${M ? `<p class="mut">Média dos seus últimos ${r.notas.length - 1} jogos.</p>` : ''}${barras}</div></div><div class="rtec"><h3>${Art.esc(Story.treinador(S))}</h3><p><b>Foi bem:</b> ${r.bom}</p><p><b>Para melhorar:</b> ${r.mau}</p><p class="mut">Treino sugerido para a semana: ${C.ATTR[r.sug].toLowerCase()}. Se você seguir, ele repara.</p></div></section>`;
  }
  function liga(raiz, r) { raiz.querySelectorAll('[data-rel]').forEach(b => b.onclick = () => { raiz.querySelectorAll('[data-rel]').forEach(q => q.setAttribute('aria-pressed', q === b)); raiz.querySelector('.rcam').innerHTML = campo(r.mapa, b.dataset.rel); Som.toca('foco'); }); }
  return { coleta, le, monta, pedido, cumpre, html, liga };
})();
if (typeof module !== 'undefined') module.exports = Relatorio;
