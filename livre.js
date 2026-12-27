/* Treino livre: faltas, pênaltis e chutes à vontade, com os atributos da carreira, estádio vazio e sem valer nada além do recorde. */
const Livre = (() => {
  const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const MODO = { falta: 'Faltas', penalti: 'Pênaltis', chute: 'Chutes' }, DIST = { falta: [19, 24, 29], chute: [13, 19, 25] }, LADO = ['esquerda', 'centro', 'direita', 'sorteado'];
  function aula({ g, u, E, el, gk, N, toque }) {
    const q = document.createElement('div'); q.className = 'aula livre'; q.setAttribute('role', 'status'); el.append(q);
    const riv = g.ps[20], gol = g.ps[11], o = Object.assign({ modo: 'falta', dist: 1, lado: 3 }, store.get('promessa.livreOp', {})), rec = store.get('promessa.livre', {}), pl = {}, chave = () => (gk ? 'g' : '') + o.modo, conta = () => pl[o.modo] || (pl[o.modo] = { t: 0, ok: 0, seg: 0, ult: [] });
    let res = null, valeu = 0, pend = null, bateu = 0, parado = 0, trave = 0, dica = '', y0 = 0; if (!MODO[o.modo]) o.modo = 'falta';
    const dica0 = () => gk ? { falta: 'Eles cobram a falta. Acompanhe a bola e mergulhe para o lado dela.', penalti: 'Escolha um lado e mergulhe na hora da batida.', chute: 'O atacante vem para cima. Feche o ângulo e pule na batida.' }[o.modo]
      : { falta: `Mire, escolha a batida e solte ${toque ? 'Chute' : N('chute')} com a força na faixa verde.`, penalti: `Mire o canto e solte ${toque ? 'Chute' : N('chute')} na faixa verde.`, chute: `Ajeite e bata como quiser: normal, rasteiro, colocado ou cavadinha.` }[o.modo];
    const mostra = () => {
      const c = conta(), op = opcoes().slice(1);
      q.innerHTML = `<div class="abas">${Object.entries(MODO).map(([k, n]) => `<button type="button" data-m="${k}" aria-pressed="${k === o.modo}">${n}</button>`).join('')}</div><div class="alin nums"><b>${c.ok} de ${c.t}</b><i>${Array.from({ length: 10 }, (_, i) => { const v = c.ult[i]; return `<em class="${v === undefined ? '' : v ? 'f' : 'n'}"></em>`; }).join('')}</i><span>Seguidos ${c.seg}</span><span>Recorde ${rec[chave()] || 0}</span></div><div class="linha"><p>${res ? `<b>${res.t}</b>${res.d ? ` ${res.d}` : ''}` : dica || dica0()}</p>${op.map((p, i) => `<button type="button" data-o="${i + 1}">${p.v}</button>`).join('')}</div>`;
      q.classList.toggle('ok', !!(res && res.ok)); q.classList.toggle('mal', !!(res && !res.ok));
      q.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { b.blur(); muda(() => o.modo = b.dataset.m); }); q.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { b.blur(); opcoes()[+b.dataset.o].fn(); });
    };
    const muda = f => { f(); store.set('promessa.livreOp', o); res = pend = null; dica = ''; arma(); mostra(); };
    const nomeD = () => `${Math.round(DIST[o.modo][o.dist] * 1.13)} m`;
    /* as mesmas opções servem para o painel e para o menu de pausa, que o controle alcança */
    function opcoes() { const k = Object.keys(MODO), l = [{ n: 'Treino', v: MODO[o.modo], fn: () => muda(() => o.modo = k[(k.indexOf(o.modo) + 1) % 3]) }]; if (o.modo !== 'penalti') l.push({ n: 'Distância', v: nomeD(), fn: () => muda(() => o.dist = (o.dist + 1) % 3) }, { n: 'Lado', v: LADO[o.lado], fn: () => muda(() => o.lado = (o.lado + 1) % 4) }); return l; }
    const poe = (p, x, y) => { p.off = false; p.x = p.ax = x; p.y = p.ay = y; p.vx = p.vy = p.stun = p.cd = p.wait = p.dive = p.diveT = p.chao = p.bote = p.pulo = 0; p.fx = p.d; p.fy = 0; };
    function arma() {
      const b = g.ball; for (const p of g.ps) { p.off = true; p.x = p.ax = E.W / 2; p.y = p.ay = E.H + 6; p.vx = p.vy = 0; } valeu = bateu = parado = trave = 0; pend = null;
      Object.assign(g, { mode: 'play', next: null, bp: null, lat: null, var: null, taker: null, celebrate: false, charge: 0, passHold: 0, arma: null, ras: 0, call: 0, corrida: null, tabela: null, preso: true, presoP: true, nervo: 0 }); Object.assign(b, { owner: null, target: null, shot: null, barr: null, imp: null, recv: null, vx: 0, vy: 0, vz: 0, z: 0, cv: 0, qd: 0, gi: 0, lat: 0, sol: 0, ar: 0, pega: 0, puxa: 0, puxaL: 0, puxaT: 0, maos: false }); Campo.zeraRedes && Campo.zeraRedes();
      const t = gk ? 1 : 0, gx = gk ? 0 : E.W, s = gk ? 1 : -1, D = o.modo === 'penalti' ? 11 : DIST[o.modo][o.dist] + (Math.random() - .5) * 1.6, L = o.lado === 3 ? Math.random() * 2 - 1 : (o.lado - 1) * (gk ? -1 : 1), a = L * .62 + (Math.random() - .5) * .1, x = gx + s * D * Math.cos(a), y = E.CY + D * Math.sin(a), eu = gk ? riv : u; y0 = y;
      poe(gk ? u : gol, gx + s * .8, E.CY); poe(eu, x, y);
      if (o.modo === 'chute') { E.give(g, eu); b.x = b.ax = eu.x + eu.fx * .6; b.y = b.ay = eu.y; b.az = 0; if (gk) riv.think = .7 + Math.random() * .8; return; }
      if (o.modo === 'falta') for (let i = 5; i < 9; i++) poe(g.ps[(gk ? 0 : 11) + i], E.W / 2, E.CY + i); b.x = b.ax = x; b.y = b.ay = y; Object.assign(g, { mode: 'wait', timer: .35, next: { type: o.modo === 'falta' ? 'free' : 'pen', team: t, x, y } });
    }
    const fecha = (ok, t, d = '') => { if (res) return; pend = null; const c = conta(); c.t++; if (ok) { c.ok++; c.seg++; } else c.seg = 0; c.ult.push(ok ? 1 : 0); if (c.ult.length > 10) c.ult.shift(); let n = ''; if (c.seg > (rec[chave()] || 0)) { rec[chave()] = c.seg; store.set('promessa.livre', rec); if (c.seg > 2) n = 'Novo recorde.'; } res = { ok, t, d: [d, n].filter(Boolean).join(' '), s: ok && !gk ? 2 : 1.5 }; Som.toca(ok ? 'lembra' : 'foco'); mostra(); };
    g.o.cobra = true; arma(); mostra();
    return {
      marca: null, opcoes,
      ev(e) {
        if (res) return; if (e.type === 'jeito') { dica = `${E.BATE[e.est].n}: ${E.BATE[e.est].d}.`; mostra(); }
        if (e.type === 'batida') bateu = e.bom ? 0 : e.dev; if (e.type === 'shot') valeu = 1; if (!valeu) return; const f = bateu > 0 ? 'Força demais.' : bateu < 0 ? 'Faltou força.' : '';
        if (e.type === 'gol2') return gk ? fecha(false, 'Entrou.') : fecha(true, trave ? 'Gol, com a ajuda da trave!' : 'Gol!');
        if (e.type === 'trave') trave = 1;
        if (e.type === 'save') pend = { t: .7, a: gk ? [true, 'Defendeu!'] : [false, 'O goleiro pegou.', f] };
        if (e.type === 'block') pend = { t: .9, a: gk ? [true, 'A barreira cortou.'] : [false, 'Parou na barreira.', f] };
        if (e.type === 'fora2' && !pend) fecha(gk, trave ? 'Na trave!' : 'Para fora.', gk ? '' : f);
      },
      passo(dt) {
        g.min = 0; g.half = 1; g.stamina = 1; g.score = [0, 0]; g.nervo = 0; const b = g.ball; if (res) { if ((res.s -= dt) <= 0) { res = null; dica = ''; arma(); mostra(); } return; }
        if (pend) { if ((pend.t -= dt) <= 0) fecha(...pend.a); return; }
        if (g.mode === 'bp' || g.mode === 'pen' || g.mode === 'wait' && g.next) return; const eu = gk ? riv : u, solta = g.mode !== 'play' || b.owner !== eu && !b.shot; parado = solta ? parado + dt : 0;
        if (parado > 1.5) { if (valeu) fecha(gk, trave ? 'Na trave!' : gk ? 'Sem perigo.' : 'Não entrou.'); else { arma(); mostra(); } }
      }
    };
  }
  function abre(app, S, fim) {
    const my = Career.club(S), opp = S.clubs.find(c => c.id !== my.id && c.lg === my.lg) || S.clubs.find(c => c.id !== my.id), m = { k: 'L', comp: 'Treino livre', fase: '', my, opp, home: true, big: false };
    Estadios.atual = Estadios.de(S, m); Match.play(app, { S, m, tut: true, livre: true, direto: true, clima: null, eng: { aula: 2, cobra: true, imped: false, var: false, pos: S.pos, num: S.num, alt: S.alt, attrs: Career.effAttrs(S), lvl: [my.lvl, opp.lvl], start: 0, score: [0, 0], userPen: true, rafa: null, tal: Talentos.de(S).l, rival: null } }, () => fim());
  }
  return { abre, aula };
})();
if (typeof module !== 'undefined') module.exports = Livre;
