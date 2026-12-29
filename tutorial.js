/* Tutorial jogável: um comando de cada vez, no próprio campo, com o relógio parado. Cada passo só termina quando a jogada sai. */
const Tutorial = (() => {
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  /* passos: t = título, d = o que fazer (com o nome real da tecla ou do botão), arma = como o campo começa, ev/ve = quando está feito */
  function passos(gk, N, and, toq) {
    const S = (a, b) => toq ? b : a, chute = S(N('chute'), 'Chute'), passe = S(N('passe'), 'Passe'), lan = S(N('lancar'), 'Lançar');
    if (gk) return [
      { t: 'Posição', d: `Use ${S(and(), 'o direcional')} para ir até a marca amarela.`, marca: [6, 25], arma: 'so', ve: (g, u, c) => c.chegou },
      { t: 'Defesa', d: `O atacante vai chutar. Aperte ${S(chute, 'Defender')} para mergulhar; com a direção, você escolhe o lado.`, arma: 'atac', ev: e => e.type === 'save' && e.mine || e.type === 'inter' && e.user, falha: 'Quase. Espere a batida e pule na bola' },
      { t: 'Saída curta', d: `Bola na mão. Aponte para o companheiro e aperte ${passe}.`, arma: 'mao', ev: (e, g, u) => e.type === 'kick' && g.ball.last === u && /mao|passe/.test(e.tipo) },
      { t: 'Chutão', d: `Segure ${lan} e solte: quanto mais tempo, mais longe.`, arma: 'mao', ev: (e, g, u) => e.type === 'kick' && g.ball.last === u && /lanca/.test(e.tipo) }
    ];
    const comb = (m, n) => S(`${N(m)} + ${N('chute')}`, `o botão ${n} até aparecer "${n === 'de tipo' ? '' : n}"`), tq = nm => `Toque no botão de tipo de chute até aparecer "${nm}" e chute.`;
    const meu = (tipo) => (e, g, u) => e.type === 'kick' && g.ball.last === u && tipo.test(e.tipo);
    return [
      { t: 'Movimento', d: `Use ${S(and(), 'o direcional')} para levar a bola até a marca amarela.`, marca: [48, 22], arma: 'bola', x: 40, y: 32, ve: (g, u, c) => c.chegou },
      { t: 'Corrida', d: `Segure ${S(N('correr'), 'Correr')} e vá até a próxima marca.`, marca: [72, 42], arma: 'bola', x: 46, y: 24, ve: (g, u, c) => c.chegou && c.correu > .7, falha: 'Chegou, mas sem correr. Segure o botão de corrida' },
      { t: 'Passe', d: `Aponte para o companheiro e aperte ${passe}. Segure um pouco mais para ir mais forte.`, arma: 'par', x: 52, y: 32, ev: (e, g, u, c) => 0, ve: (g, u, c) => c.passou && g.ball.owner === c.par },
      { t: 'Lançamento', d: `O companheiro está longe. Aponte para ele e segure ${lan}.`, arma: 'par', x: 42, y: 36, px: 62, py: 22, ev: meu(/lanca/) },
      { t: 'Chute', d: `Segure ${chute} para dar força e solte. A direção escolhe o canto.`, arma: 'gol', x: 74, y: 27, ev: meu(/^(chute|bico)$/) },
      { t: 'Rasteiro', d: S(`Aperte ${chute} duas vezes: a bola vai colada no chão.`, tq('Chute: rasteiro')), arma: 'gol', x: 74, y: 31, ev: meu(/rasteiro/), falha: S('Foi pelo alto. Solte e aperte de novo bem rápido', 'Esse não foi rasteiro. Confira o tipo de chute') },
      { t: 'Colocada de chapa', d: S(`Segure ${N('colocado')} e chute com ${chute}: a bola faz curva para o canto.`, tq('Chute: colocado')), arma: 'gol', x: 73, y: 22, ev: meu(/colocado/), falha: 'Esse foi o chute comum. Falta a colocada' },
      { t: 'Drible', d: `Conduza na direção do marcador e use ${S(Controle.ativo ? 'o analógico direito para a frente' : N('drible'), 'Drible')} quando ele chegar.`, arma: 'marc', x: 50, y: 32, ev: (e, g, u) => e.type === 'ginga' && e.user && e.ok, falha: 'O drible escapou. Tente de novo' },
      { t: 'Desarme', d: `Agora a bola é dele. Chegue perto e aperte ${S(chute, 'Chute')} para dar o bote. ${S(N('lancar'), 'Lançar')} é o carrinho.`, arma: 'rouba', x: 50, y: 32, ev: e => (e.type === 'tackle' || e.type === 'inter') && e.user, ve: (g, u) => g.ball.owner === u }
    ];
  }
  function aula({ g, u, E, el, gk, N, and, toque, fim }) {
    const P = passos(gk, N, and, toque), par = g.ps.slice(1, 11).filter(p => p !== u).sort((a, b) => b.h.x - a.h.x)[0], riv = g.ps[11 + 3], gol = g.ps[11], q = document.createElement('div'); q.className = 'aula'; q.setAttribute('role', 'status'); el.append(q);
    let n = 0, ok = 0, parado = 0, erro = '', c = { par };
    const mostra = () => { const s = P[n]; q.innerHTML = s ? `<div class="alin"><b class="nums">${n + 1} de ${P.length}</b><i>${P.map((_, i) => `<em class="${i < n || i === n && ok ? 'f' : i === n ? 'a' : ''}"></em>`).join('')}</i><button type="button">Pular passo</button></div><h3>${ok ? 'Isso!' : esc(s.t)}</h3><p>${ok ? 'Próximo comando em seguida.' : esc(s.d)}</p>${erro && !ok ? `<p class="er">${esc(erro)}</p>` : ''}` : ''; q.classList.toggle('ok', !!ok); const b = q.querySelector('button'); if (b) b.onclick = () => { b.blur(); if (!ok) vai(); }; };
    const poe = (p, x, y, d = p.d) => { p.off = false; p.x = p.ax = x; p.y = p.ay = y; p.vx = p.vy = p.stun = p.cd = p.wait = 0; p.dive = p.diveT = 0; p.fx = d; p.fy = 0; };
    function arma() {
      const s = P[n], b = g.ball; if (!s) return; for (const p of g.ps) { p.off = true; p.x = p.ax = E.W / 2; p.y = p.ay = E.H + 6; p.vx = p.vy = 0; } c = { par, correu: 0 }; parado = 0; Object.assign(g, { mode: 'play', next: null, bp: null, lat: null, var: null, taker: null, celebrate: false, charge: 0, passHold: 0, arma: null, ras: 0, call: 0, corrida: null, tabela: null, preso: true, presoP: true });
      Object.assign(b, { owner: null, target: null, shot: null, barr: null, imp: null, recv: null, vx: 0, vy: 0, vz: 0, z: 0, cv: 0, qd: 0, lat: 0, sol: 0, ar: 0, maos: false }); if (s.arma !== 'atac' && !gk) poe(gol, E.W - 1, E.CY);
      if (gk) { poe(u, 1.2, E.CY); if (s.arma === 'so') { b.x = b.ax = 40; b.y = b.ay = E.CY; } if (s.arma === 'atac') { poe(riv, 17, E.CY + (Math.random() - .5) * 9); E.give(g, riv); riv.think = 1.1; } if (s.arma === 'mao') { u.x = u.ax = 6; poe(par, 24, 18); E.give(g, u); b.maos = true; } }
      else { poe(u, s.x, s.y); if (s.arma === 'rouba') { poe(riv, s.x + 7, s.y); E.give(g, riv); } else E.give(g, u); if (s.arma === 'par') poe(par, s.px || s.x + 13, s.py || s.y - 6); if (s.arma === 'marc') poe(riv, s.x + 11, s.y); }
      const d = b.owner; if (d) { b.x = b.ax = d.x + d.fx * .6; b.y = b.ay = d.y; b.az = 0; } c.x0 = u.x; c.y0 = u.y;
    }
    const vai = () => { n++; ok = 0; erro = ''; if (n >= P.length) { q.remove(); return fim(true); } mostra(); arma(); };
    const feito = () => { if (ok) return; ok = 1.3; erro = ''; Som.toca('lembra'); mostra(); }, refaz = t => { if (ok) return; const e2 = t || P[n].falha || ''; if (e2 !== erro) { erro = e2; mostra(); } arma(); };
    mostra(); arma();
    return {
      get marca() { const s = P[n]; return s && s.marca && !ok ? s.marca : null; },
      ev(e) { const s = P[n]; if (!s || ok) return; if (e.type === 'kick' && g.ball.last === u) { c.passou = 1; c.chutou = e.tipo; } if (s.ev && s.ev(e, g, u, c)) feito(); },
      passo(dt, inp) {
        g.min = 0; g.half = 1; g.stamina = 1; g.score = [0, 0]; const s = P[n], b = g.ball; if (!s) return; if (ok) { if ((ok -= dt) <= 0) vai(); return; }
        if (s.marca) { if (inp.sprint && Math.hypot(u.vx, u.vy) > 3) c.correu += dt; if (Math.hypot(u.x - s.marca[0], u.y - s.marca[1]) < 1.8) { c.chegou = 1; if (!s.ve(g, u, c)) return refaz(); } }
        if (s.ve && s.ve(g, u, c)) return feito();
        /* bola parada, perdida ou longe demais: o campo volta ao começo do passo */
        const perdida = g.mode !== 'play' || (s.arma !== 'so' && (s.arma === 'atac' ? b.owner !== riv && !b.shot : s.arma === 'rouba' ? !b.owner : b.owner !== u && !(b.shot && b.owner === null))); parado = perdida ? parado + dt : 0; if (parado > (g.mode !== 'play' ? 1 : 1.9)) refaz(); if (s.arma === 'rouba' && b.owner === riv && riv.x < 20) refaz('Ele passou. Chegue mais perto antes do bote');
      }
    };
  }
  /* abre o campo de treino com o atleta da carreira, ou com um atleta de exemplo no menu */
  function abre(app, S, fim) {
    const my = Career.club(S), opp = S.clubs.find(c => c.id !== my.id && c.lg === my.lg) || S.clubs.find(c => c.id !== my.id), m = { k: 'L', comp: 'Tutorial', fase: '', my, opp, home: true, big: false };
    Estadios.atual = Estadios.de(S, m); Match.play(app, { S, m, tut: true, direto: true, clima: null, eng: { aula: 1, imped: false, var: false, pos: S.pos, num: S.num, alt: S.alt, attrs: { rit: 74, fin: 74, pas: 74, dri: 82, def: 78, fis: 74 }, lvl: [60, 34], start: 0, score: [0, 0], userPen: false, rafa: null, tal: [], rival: null } }, r => fim(!!r.aula));
  }
  return { abre, aula, passos };
})();
if (typeof module !== 'undefined') module.exports = Tutorial;
