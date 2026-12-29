/* Motor da partida em tempo real: 11 contra 11, você controla só o seu jogador.
   Não toca no DOM, então também roda no Node para testes. Unidade: metros. */
const Engine = (() => {
  const W = 100, H = 64, CY = H / 2, GOAL = 5.1, BAR = 2.86, G = 14, AR = .2; let FR = .42, FC = 1, CH = 0, QK = .78, RE = .5; // AR: freio do ar; FR e FC: atrito da grama; CH: chuva (0 a 1); QK e RE: quanto a bola guarda para a frente e para cima no quique
  const BOXX = 15, BOXY = 17;
  // x: 0 = próprio gol, 1 = gol adversário
  const SLOTS = [
    { r: 'GOL', x: .03, y: .5 }, { r: 'LAT', x: .2, y: .14 }, { r: 'ZAG', x: .16, y: .37 }, { r: 'ZAG', x: .16, y: .63 },
    { r: 'LAT', x: .2, y: .86 }, { r: 'VOL', x: .33, y: .5 }, { r: 'MEI', x: .43, y: .27 }, { r: 'MEI', x: .47, y: .7 },
    { r: 'PON', x: .66, y: .15 }, { r: 'ATA', x: .7, y: .5 }, { r: 'PON', x: .66, y: .85 }];
  /* formações: 0 goleiro, 1 e 4 laterais ou alas, 2 e 3 zagueiros, 5 a 10 do meio para a frente (com três atrás, o 5 é o zagueiro do meio) */
  const L4 = SLOTS.slice(0, 5), v = (r, x, y) => ({ r, x, y }), L3 = (a = .36, z = .16) => [SLOTS[0], v('LAT', a, .1), v('ZAG', z + .01, .3), v('ZAG', z + .01, .7), v('LAT', a, .9), v('ZAG', z - .02, .5)];
  const FORMAS = {
    '4-3-3': SLOTS,
    '4-2-3-1': [...L4, v('VOL', .32, .37), v('VOL', .35, .63), v('MEI', .54, .52), v('PON', .6, .15), SLOTS[9], v('PON', .6, .85)],
    '4-4-2': [...L4, v('VOL', .34, .38), v('MEI', .37, .62), v('MEI', .49, .87), v('MEI', .49, .13), v('ATA', .7, .42), v('ATA', .66, .6)],
    '4-1-4-1': [...L4, v('VOL', .28, .5), v('MEI', .44, .36), v('MEI', .46, .64), v('PON', .5, .13), SLOTS[9], v('PON', .5, .87)],
    '4-3-1-2': [...L4, v('VOL', .3, .5), v('MEI', .4, .24), v('MEI', .55, .5), v('ATA', .67, .37), v('ATA', .7, .61), v('MEI', .4, .76)],
    '4-3-2-1': [...L4, v('VOL', .3, .5), v('MEI', .39, .25), v('MEI', .39, .75), v('MEI', .59, .34), SLOTS[9], v('MEI', .59, .66)],
    '3-5-2': [...L3(), v('MEI', .42, .3), v('MEI', .42, .7), v('ATA', .66, .39), v('ATA', .7, .59), v('VOL', .31, .5)],
    '3-4-3': [...L3(), v('MEI', .37, .38), v('MEI', .37, .62), v('PON', .64, .17), SLOTS[9], v('PON', .64, .83)],
    '3-4-2-1': [...L3(), v('MEI', .36, .38), v('MEI', .36, .62), v('MEI', .59, .32), SLOTS[9], v('MEI', .59, .68)],
    '5-3-2': [...L3(.24, .14), v('MEI', .39, .28), v('MEI', .39, .72), v('ATA', .64, .39), v('ATA', .68, .59), v('VOL', .31, .5)],
    '5-4-1': [...L3(.23, .14), v('MEI', .35, .38), v('MEI', .35, .62), v('MEI', .47, .15), v('ATA', .68, .5), v('MEI', .47, .85)]
  };
  /* sua vaga: a mais próxima do seu lugar natural, na mesma função; se o esquema não tem essa vaga, o time se ajeita para você */
  const DEF = ['GOL', 'LAT', 'ZAG'], LUGAR = { GOL: v('GOL', .03, .5), LE: v('LAT', .2, .14), LD: v('LAT', .2, .86), ZAG: v('ZAG', .16, .37), VOL: v('VOL', .33, .5), MC: v('MEI', .42, .3), MEI: v('MEI', .54, .55), ME: v('MEI', .5, .15), MD: v('MEI', .5, .85), PE: v('PON', .66, .15), PD: v('PON', .66, .85), SA: v('MEI', .61, .55), ATA: v('ATA', .7, .5) };
  function vagaDe(pos, F) { const L = LUGAR[pos], d = DEF.includes(L.r); let k = -1, b = 9; F.forEach((s, i) => { if (d ? s.r !== L.r : DEF.includes(s.r) || (pos === 'ATA') !== (s.r === 'ATA' && i === 9)) return; const e = Math.hypot((s.x - L.x) * (d ? .4 : 1), s.y - L.y); if (e < b) { b = e; k = i; } }); return { k, h: b > .2 || (pos === 'SA' && b > .1) ? L : F[k] }; }
  const NUMS = [1, 6, 3, 4, 2, 5, 8, 10, 11, 9, 7];
  const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const tl = (m, p, k) => p === m.u && !!m.o.tal && m.o.tal.includes(k); // talento aprendido (ver talentos.js)
  /* memória curta dos talentos: quando você recebeu, driblou, desarmou ou defendeu por último, e a quem serviu */
  const talTiro = (m, p, o, d, cab) => {
    const h = m.hab, a = s => m.t < s; if (!m.o.tal) return 1; if (p !== m.u) return p.team ? d > 13 && d < 24 && tl(m, m.u, 'gigante') ? 1.15 : 1 : h.serv === p && a(h.servT + 4) && (tl(m, m.u, 'garcom') || tl(m, m.u, 'armador')) ? .78 : 1;
    const T = k => tl(m, p, k); return Math.max(.6, (o.fora && T('fatia') ? .75 : 1) * (cab && T('testa') ? .72 : 1) * (m.st.goals > 0 && T('matador') ? .88 : 1) * (d > 19 && T('longe') ? .86 : 1) * (a(h.dri + 3) && T('umaum') ? .8 : 1) * (a(h.rec + 1.1) && T('primeira') ? .82 : 1) * (a(h.rou + 5) && T('rouchuta') ? .82 : 1));
  };
  const talPasse = (m, p, o) => { if (p !== m.u || !m.o.tal) return 1; const h = m.hab, T = k => tl(m, p, k); return Math.max(.6, (o.loft && prog(p, p.x) > .66 && T('cruza') ? .75 : 1) * (T('calma') && near(m, p, 1 - p.team).d < 2 ? .78 : 1) * (m.t < h.dri + 3 && T('dripasse') ? .72 : 1) * (m.t < h.def + 6 && T('defjoga') ? .75 : 1)); };
  const talCerto = (m, q) => { const h = m.hab; h.serv = q; h.servT = m.t; if (h.lost !== m.st.lost) { h.lost = m.st.lost; h.seq = 0; } if (++h.seq >= 4 && tl(m, m.u, 'maestro')) { h.seq = 0; m.contra = Math.max(m.contra || 0, 6); } };
  const talRouba = m => { const p = m.u; m.hab.rou = m.t; if (tl(m, p, 'roubacorre')) p.arr = 1.3; if (tl(m, p, 'xerife')) m.contra = Math.max(m.contra || 0, 5); };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  /* chuva: a bola rola mais, quica menos e desliza ao tocar o chão */
  const clima = m => { CH = m.o.chuva || 0; FR = .42 - .1 * CH; FC = 1 - .45 * CH; QK = .78 + .14 * CH; RE = .5 - .1 * CH; };
  /* ---------- física da bola ----------
     No ar: gravidade, freio do ar e efeito (cv puxa para o lado, qd faz cair). No chão: quique que depende da pancada, giro (gi: 1 corre, -1 segura) e grama que freia até parar.
     Tudo com conta exata, então a mira, a inteligência dos jogadores e a bola de verdade seguem o mesmo caminho. */
  function passo(b, dt) { // devolve a força do quique, ou 0
    if (b.z > 0 || b.vz > 0) {
      const a = Math.exp(-AR * dt), I = (1 - a) / AR, J = (dt - I) / AR, g = G + (b.qd || 0), cv = b.cv || 0; b.x += b.vx * I; b.y += b.vy * I + cv * J; b.z += b.vz * I - g * J; b.vx *= a; b.vy = b.vy * a + cv * I; b.vz = b.vz * a - g * I;
      if (b.z > 0) return 0; const f = -b.vz; b.z = 0; b.qd = 0; if (f < 1.9) { b.vz = 0; return 0; }
      const q = clamp(1 - (1 - QK - .16 * (b.gi || 0)) * Math.min(1, f / 6), .3, .98); b.vz = f * RE; b.vx *= q; b.vy *= q; b.cv = cv * .4; b.gi = (b.gi || 0) * .4; return f;
    }
    const v = Math.hypot(b.vx, b.vy); if (v < .05) { b.vx = b.vy = b.cv = 0; return 0; } const a = Math.exp(-FR * dt), I = (1 - a) / FR, n = Math.max(0, v * a - FC * I) / v, s = Math.max(0, v * I - FC * (dt - I) / FR) / v;
    b.x += b.vx * s; b.y += b.vy * s; b.vx *= n; b.vy *= n; if (b.cv) { b.vy += b.cv * .35 * dt; b.cv *= Math.exp(-5 * dt); if (Math.abs(b.cv) < .05) b.cv = 0; } return 0;
  }
  /* velocidade de saída para a bola andar (dx, dy, dz) em t segundos no ar; em(c, t): onde ela está nesse caminho */
  const voa = (dx, dy, dz, t, cv = 0, g = G) => { const I = (1 - Math.exp(-AR * t)) / AR, J = (t - I) / AR; return { vx: dx / I, vy: (dy - cv * J) / I, vz: (dz + g * J) / I }; };
  const em = (c, t) => { const I = (1 - Math.exp(-AR * t)) / AR, J = (t - I) / AR; return [c.vx * I, c.vy * I + (c.cv || 0) * J, Math.max(0, (c.z0 || 0) + c.vz * I - (G + (c.qd || 0)) * J)]; };
  /* tempo até a bola chegar na linha x e a altura do campo em que ela cruza; s: quanto do efeito é lido */
  const chega = (b, x, s = 1) => { const r = clamp(AR * (x - b.x) / (b.vx || 1e-6), 0, .95), t = -Math.log(1 - r) / AR, I = r / AR; return { t, y: b.y + b.vy * I + (b.cv || 0) * (t - I) / AR * s }; };
  /* momento vai de -1 (deles) a 1 (nosso). Com a força da torcida, vira a "forma" de cada time, que mexe um pouco em tudo */
  const MO = { goal: .5, shot: .06, save: .08, tackle: .035, inter: .02, drible: .04, pen: .15, corner: .06 };
  const mexe = (m, type, x) => { const v = (MO[type] || 0) * (type === 'shot' && !x.on ? .4 : 1); if (!v) return; const t = x.team ?? m.poss; m.mom = clamp((m.mom || 0) + (t ? -v : v), -1, 1); };
  const casa = m => m.o.casa === true ? 1 : m.o.casa === false ? -1 : 0;
  /* fome de gol: cada time tem um número de finalizações esperado pela força. Quem está abaixo dele ataca com mais gente, arrisca mais e sofre menos desarmes; as suas finalizações não entram na conta */
  function fome(m) {
    if (m.o.aula || m.serie) { m.ap = [0, 0]; return; } const d = (m.o.lvl[0] - m.o.lvl[1]) * .03, i = m.o.start || 0, c = m.fin || (m.fin = [0, 0]), gk = m.u && m.u.r === 'GOL';
    m.ap = [0, 1].map(t => clamp((clamp((t ? 6.8 : 9) * Math.exp(t ? -d : d), t ? 3.4 : 5, t ? 9 : 13) * (m.min - i) / 90 + .9 - c[t]) / 1.4, 0, 1) * (t && gk ? .55 : 1));
  }
  const gana = (m, p) => m.ap && (p !== m.u || m.auto) ? m.ap[p.team] : 0;
  function embalo(m, dt) {
    fome(m);
    const dif = m.score[0] - m.score[1], reage = m.min > 75 && Math.abs(dif) === 1 ? -dif * .3 : 0; m.mom += (reage - m.mom) * dt / 22;
    const f = clamp(m.mom * .75 + casa(m) * (m.o.pub || 0) * .28 + (m.fala && m.min < m.fala.ate ? m.fala.v : 0), -1, 1); const f0 = Math.min(1, (f < 0 && tl(m, m.u, 'lider') ? f * .5 : f) + (m.contra > 0 ? .25 : 0)); if (m.contra > 0) m.contra -= dt; for (const p of m.ps) p.fo = p.team ? -f : f0; if (tl(m, m.u, 'comando')) for (const p of m.ps) if (!p.team && DEF.includes(p.r)) p.fo = Math.min(1, p.fo + .14);
    const contra = Math.max(0, -m.mom), fim = m.min > 78 && Math.abs(dif) < 2 ? .16 : 0; m.nervo = clamp((.12 + (m.o.pub || 0) * (casa(m) < 0 ? .7 : casa(m) ? .28 : .45) + contra * .3 + fim) * (1.1 - (m.o.calma ?? .5) * .8), 0, 1);
    const l = m.mom > .42 ? 1 : m.mom < -.42 ? -1 : Math.abs(m.mom) < .2 ? 0 : m.fase; if (l !== m.fase) { m.fase = l; if (l) m.ev.push({ type: 'momento', team: l > 0 ? 0 : 1, min: Math.floor(m.min) }); }
  }
  /* o: {pos, attrs, lvl:[nosso, deles], start (minuto), score, dur (s), userPen, rafa:{team,ovr}, skill (dificuldade), user:bool} */
  function create(o) {
    const m = {
      o, t: 0, min: o.start || 0, score: [...(o.score || [0, 0])], dur: o.dur || 180, ps: [], ev: [], mode: 'play', timer: 0,
      ball: { x: W / 2, y: CY, z: 0, vx: 0, vy: 0, vz: 0, owner: null, last: null, target: null, shot: null }, half: (o.start || 0) >= 45 ? 2 : 1, acr: null, perde: 0, extra: 0, corre: 0,
      assist: null, hab: { rec: -99, dri: -99, rou: -99, def: -99, servT: -99, serv: null, seq: 0, lost: 0 }, call: 0, charge: 0, passHold: 0, prev: {}, stamina: 1, auto: !!o.auto, over: false, poss: 0, mom: 0, fase: 0, nervo: 0, bp: null,
      st: { goals: 0, assists: 0, passes: 0, passOk: 0, tackles: 0, inter: 0, shots: 0, sot: 0, lost: 0, fouls: 0, yellow: 0, red: 0, key: 0, saves: 0, com: {}, tat: { press: 0, abre: 0, area: 0, volta: 0, meio: 0, linha: 0, adianta: 0, solta: 0 } }, rating: 6
    };
    const FF = [0, 1].map(t => FORMAS[(o.form || [])[t]] || SLOTS); for (let team = 0; team < 2; team++) FF[team].forEach((s, i) => {
      const L = (o.lvl[team] + rnd(-4, 4)) * (team ? (o.skill || 1) : 1);
      const a = { rit: L + rnd(-6, 6), fin: L - (s.r === 'ZAG' || s.r === 'LAT' ? 14 : 0), pas: L, dri: L - (s.r === 'ZAG' ? 12 : 0), def: L - (s.r === 'ATA' || s.r === 'PON' ? 18 : 0), fis: L };
      m.ps.push({ i, team, d: team ? -1 : 1, r: s.r, alt: Math.round(ALT[s.r] + rnd(-4, 4)), h: s, num: NUMS[i], a, x: 0, y: 0, vx: 0, vy: 0, fx: team ? -1 : 1, fy: 0, stun: 0, cd: 0, think: rnd(.3), run: rnd(7), user: false, skin: Math.floor(rnd(4)), hair: Math.floor(rnd(4)) });
    });
    const vg = o.user !== false ? vagaDe(o.pos, FF[0]) : { k: -1 };
    if (o.rafa) { const p = m.ps.slice(o.rafa.team * 11, o.rafa.team * 11 + 11).filter(q => o.rafa.team || q.i !== vg.k).sort((a, b) => b.h.x - a.h.x)[0]; p.rafa = true; p.num = p.num === 9 ? 9 : 7; const v = o.rafa.ovr; p.a = { rit: v + 5, fin: v + 4, pas: v, dri: v + 5, def: v - 25, fis: v }; }
    if (o.user !== false) { m.u = m.ps[vg.k]; m.u.user = true; m.u.h = { ...vg.h }; m.u.r = vg.h.r; m.u.a = { ...o.attrs }; m.u.alt = o.alt || 180; const old = m.u.num; m.u.num = o.num || old; const dup = m.ps.find(p => p.team === 0 && p !== m.u && p.num === m.u.num); if (dup) dup.num = old; }
    if (o.rival && m.u) poeRv(m, o.rival); kickoff(m, 0); return m;
  }
  /* rival marcado: contra quem ataca ele vira volante e gruda em você; contra defensor e goleiro ele joga na frente, do seu lado */
  function poeRv(m, r) {
    const u = m.u, atras = DEF.includes(u.r), eles = m.ps.slice(11), meio = q => q.r === 'VOL' ? 0 : q.r === 'MEI' ? q.h.x : 9; let p = eles.filter(q => !q.rafa).sort((a, b) => meio(a) - meio(b))[0]; if (atras) p = eles.filter(q => !q.rafa && !DEF.includes(q.r)).sort((a, b) => b.h.x - a.h.x).slice(0, 3).sort((a, b) => Math.abs(1 - a.h.y - u.h.y) - Math.abs(1 - b.h.y - u.h.y))[0]; const v = r.ovr * (m.o.skill || 1), n = r.num || 9, d = m.ps.find(q => q.team === 1 && q !== p && q.num === n);
    if (d) d.num = p.num; p.num = n; p.rv = true; p.gruda = !atras; p.a = atras ? { rit: v + 3, fin: v + 3, pas: v, dri: v + 3, def: v - 18, fis: v + 2 } : { rit: v + 2, fin: v - 6, pas: v, dri: v, def: v + 2, fis: v + 3 }; m.rv = p; m.duelo = [0, 0]; m.rvT = -9;
  }
  /* placar do duelo: meu = ponto do usuário */
  function ponto(m, meu, tipo, n = 1) { if (!m.rv) return; if (n < 2 && m.t - m.rvT < .8) return; m.rvT = m.t; m.duelo[meu ? 0 : 1] += n; rate(m, (meu ? .06 : -.05) * n); emit(m, 'duelo', { meu, tipo, n }); }
  const emit = (m, type, x = {}) => { mexe(m, type, x); m.ev.push({ type, min: Math.floor(m.min), ...x }); };
  const prog = (p, x) => p.d > 0 ? x / W : 1 - x / W;
  const px = (team, f) => team ? W * (1 - f) : W * f;
  const rate = (m, v) => { m.rating = clamp(m.rating + v, 3, 10); };

  const naArea = p => prog(p, p.x) < BOXX / W + .01 && Math.abs(p.y - CY) < BOXY;
  const DIST = 8; // os 9,15 m da regra, na escala do campo
  function kickoff(m, team) {
    for (const p of m.ps) { if (p.off) continue; p.x = px(p.team, Math.min(p.h.x * .72, p.i === 9 ? .47 : .45)); p.y = (p.team ? 1 - p.h.y : p.h.y) * H; p.vx = p.vy = 0; p.stun = 0; p.fx = p.d; p.fy = 0; }
    for (const p of m.ps) if (p.team !== team && !p.off) { const dx = p.x - W / 2, dy = p.y - CY, e = Math.hypot(dx, dy); if (e < DIST + .4) p.x = W / 2 - p.d * Math.sqrt(Math.max(1, (DIST + .4) ** 2 - dy * dy)); } // quem não sai fica fora do círculo
    const k = [9, 7, 10, 8, 6, 5, 4].map(i => m.ps[team * 11 + i]).find(q => !q.off && !(q === m.u && m.u.i === 9)) || m.ps[team * 11 + 9]; k.x = W / 2 - k.d * .6; k.y = CY;
    give(m, k); m.ball.x = W / 2; m.ball.y = CY; m.mode = 'dead'; m.timer = .9; m.assist = null;
  }
  /* conta um passe que chegou, mesmo que o domínio escape */
  function give(m, p) {
    const b = m.ball, prev = b.last;
    if (b.target && b.last) {
      const l = b.last;
      if (l.team === p.team && l !== p) { if (l === m.u) { m.st.passOk++; rate(m, .035); talCerto(m, p); if (m.solta) m.st.tat.solta++; } if (p === m.u) m.hab.rec = m.t; { const n = l === m.u ? p.nome : p === m.u ? l.nome : 0; if (n) m.st.com[n] = (m.st.com[n] || 0) + 1; } m.assist = l; }
      else if (l.team !== p.team) { if (l === m.u) { m.st.lost++; rate(m, -.06); if (p.rv) ponto(m, false, 'corte'); } if (p === m.u) { m.st.inter++; talRouba(m); rate(m, .12); if (l.rv) ponto(m, true, 'corte'); } }
    }
    if (prev && prev.team !== p.team) m.assist = null;
    if (b.imp && b.imp.t !== p.team) b.imp = b.recv = null; b.owner = p; b.last = p; b.target = null; b.shot = null; b.ar = 0; b.z = 0; b.vx = b.vy = b.vz = 0; p.bat = null; p.think = prog(p, p.x) > .82 && Math.abs(p.y - CY) < 12 ? rnd(.04, .14) : rnd(.18, .42); m.poss = p.team; b.cv = b.gi = b.sol = b.puxa = 0; b.maos = p.r === 'GOL' && naArea(p) && !(b.recuo === p.team && prev && prev.team === p.team); b.recuo = b.tm = null; b.largou = 0; // passe recuado de propósito: o goleiro só pode usar os pés
    if (p.r === 'GOL') { p.vx = p.vy = 0; p.chao = p.dive ? (tl(m, p, 'mola') ? .35 : .7) : 0; if (!b.maos) p.dive = 0; p.think = b.maos ? rnd(1.1, 1.8) + p.chao : rnd(.12, .3); }
  }
  function kick(m, p, vx, vy, vz, tipo = 'passe') {
    const b = m.ball, mao = b.maos; if (b.imp && b.imp.t !== p.team) b.recv = null; b.imp = impede(m, p, tipo); b.ar = vz > 3 && (tipo === 'lanca' || tipo === 'escanteio' || tipo === 'falta' || tipo === 'lateral' || tipo === 'passe') ? 1 : 0; b.owner = null; b.last = p; b.recuo = b.tm = null; b.vx = vx; b.vy = vy; b.vz = vz; b.z = mao ? .5 : .1; b.cv = b.qd = b.gi = 0; b.lat = 0; b.maos = false; p.cd = .35; b.target = null; b.shot = null;
    if (p.r === 'GOL') b.livre = { t: .7, team: p.team, x: p.x, y: p.y }; // ninguém rouba a reposição colado no goleiro
    emit(m, 'kick', { v: Math.hypot(vx, vy), tipo: mao && tipo === 'passe' ? 'mao' : tipo });
  }
  /* de onde a bola sai: do pé, não do meio do corpo */
  const saida = (m, p) => m.ball.owner === p && dist(p, m.ball) < 2.6 ? m.ball : p;
  /* erro de execução: nasce do atributo e piora com marcação e cansaço */
  const torto = () => (rnd(-1, 1) + rnd(-1, 1)) / 1.35;
  /* entrosamento: só conta nos passes entre você e o colega */
  const junto = (m, p, q) => { const e = p === m.u ? q.en : q === m.u ? p.en : undefined; return e === undefined ? 1 : 1.1 - .4 * e; };
  const erro = (m, p, at) => { const op = near(m, p, 1 - p.team).d, eu = p === m.u && !m.auto; return Math.pow(1.06 - clamp(p.a[at] / 100, .2, .99), 1.35) * (op < 2 ? 1.45 - p.a.dri / 250 : 1) * (eu ? .85 : 1) * (eu && m.stamina < .2 ? 1.3 : 1) * (1 - .14 * (p.fo || 0)) * (1 + .1 * CH) * (eu ? 1 + m.nervo * .14 : 1); };
  /* o: loft (pelo alto), fundo (no espaço), forte (rasteiro e rápido), alto (mais tempo no ar), pow (0 a 1) */
  function pass(m, p, q, o = {}) {
    if (o === true || o === false) o = { loft: o }; const err = erro(m, p, 'pas') * (1 - .35 * gana(m, p)) * (tl(m, p, 'visao') || (!o.loft && tl(m, p, 'mao')) ? .82 : 1) * ((o.fundo || o.loft) && tl(m, p, 'enfiada') || o.loft && tl(m, p, 'longo') ? .72 : 1) * (o.forte ? 1.3 : 1) * (o.fundo ? 1.12 : 1) * talPasse(m, p, o) * junto(m, p, q), D0 = dist(p, q), pow = o.pow === undefined ? .4 : o.pow, ar = d => clamp(d / 19, .7, 1.7) * (o.alto ? 1.25 : o.forte ? .78 : 1); const viva = tl(m, p, 'viva') ? 1.18 : 1; let t = o.loft ? ar(D0) / viva : D0 / (o.forte ? 22 : 17);
    let tx = q.x + q.vx * t * .8, ty = q.y + q.vy * t * .8; if (o.fundo) { tx = q.x + q.vx * .35 + q.d * (4 + pow * 9); ty = q.y + q.vy * .5 + (CY - q.y) * .08; }
    const S0 = saida(m, p), D = Math.hypot(tx - S0.x, ty - S0.y) || 1; tx += torto() * err * D * .2; ty += torto() * err * D * .2; tx = clamp(tx, 1, W - 1); ty = clamp(ty, -2.5, H + 2.5); // passe torto perto da linha sai pela lateral
    const dx = tx - S0.x, dy = ty - S0.y, d = Math.hypot(dx, dy) || 1, peso = 1 + torto() * err * .3;
    if (o.loft) { t = ar(d) / viva; const pe = p !== m.u && (p.i * 7 + p.skin * 3 + p.team) % 5 === 0 ? -1 : 1, cv = m.ball.maos ? 0 : -p.d * pe * (Math.abs(S0.y - CY) > 11 && Math.abs(ty - CY) < 11 ? rnd(2.5, 5) : rnd(.4, 1.6)), q = voa(dx, dy, m.ball.maos ? -.5 : -.1, t, cv); kick(m, p, q.vx, q.vy, q.vz, 'lanca'); m.ball.cv = cv; m.ball.gi = o.fundo ? 0 : -.8; } /* o cruzamento faz curva; o lançamento, quase nada */
    else { const v = (10 + (FR + .13) * d) * peso * (viva > 1 ? 1.1 : 1) * (p === m.u && !m.auto ? 1.11 : 1) * (o.forte ? 1.35 : 1); kick(m, p, dx / d * v, dy / d * v, 0); }
    m.ball.target = q; if (q.r === 'GOL' && p.r !== 'GOL') m.ball.recuo = p.team; q.wait = o.fundo ? 3 : 2.5; if (p === m.u) m.st.passes++; if (tl(m, p, 'contra')) m.contra = tl(m, p, 'ataque') ? 10 : 6;
  }
  /* o: col (colocada, com curva), cav (cavadinha), forte (bomba) */
  /* ---------- jogo aéreo: altura, força e tempo de bola decidem quem ganha pelo alto ---------- */
  const ALT = { GOL: 189, ZAG: 187, LAT: 177, VOL: 182, MEI: 178, PON: 176, ATA: 184 };
  const aereo = p => ((p.alt || 180) - 180) * .1 + (p.a.fis - 70) * .022 + (p.r === 'ZAG' ? .35 : p.r === 'ATA' ? .2 : 0);
  const alcanca = p => (p.alt || 180) / 100 + .1 + .5 * (.55 + p.a.fis / 220) + (p.r === 'GOL' ? .45 : 0);
  /* onde uma bola alta vai descer na altura da cabeça */
  const QD = { x: 0, y: 0, t: 0 };
  function queda(b) { if (b.owner || b.shot || !b.ar) return null; const R = rota(b); let alta = b.z > 2.4; for (let i = 0; i < R.n; i++) { const q = R.l[i]; if (q.z > 2.4) alta = true; else if (alta) { QD.x = q.x; QD.y = q.y; QD.t = q.t; return QD; } } return null; }
  /* escanteio: os mais altos sobem, cada um ataca um ponto da área, e a marcação casa altura com altura */
  function naAreaTodos(m, team, k, gx, d, lado) {
    const alto = l => l.sort((a, c) => aereo(c) - aereo(a)), livre = q => !q.off && q.r !== 'GOL' && q !== k && (!q.user || m.auto), at = alto(m.ps.filter(q => q.team === team && livre(q))), de = alto(m.ps.filter(q => q.team !== team && livre(q)));
    const V = [[6.5, .6], [7.5, -3.4], [5, 3.6], [10.5, 1.8], [10.500, -5.500], [15, 5]]; at.slice(0, 6).forEach((q, i) => { const v = V[i]; q.sx = gx - d * (v[0] + rnd(-.6, .6)); q.sy = CY + lado * v[1] + rnd(-.7, .7); q.x = q.sx - d * rnd(2, 4.5); q.y = q.sy - lado * rnd(-1, 2); });
    at.slice(6).forEach((q, i) => { q.x = gx - d * (i ? 34 + i * 5 : 21); q.y = CY + (i % 2 ? 8 : -7); }); de.slice(0, 7).forEach((q, i) => { const a = at[i]; if (i < 5 && a) { q.sx = a.sx + d * rnd(.3, 1); q.sy = a.sy + (CY - a.sy) * .1 + rnd(-.4, .4); q.x = a.x + d * rnd(.8, 1.4); q.y = a.y; } else { q.sx = q.x = gx - d * (i === 5 ? 1.2 : 5); q.sy = q.y = CY + lado * (i === 5 ? 3 : 5.5); } }); m.area = 2.6;
  }
  /* devolve verdadeiro quando alguém cabeceou (ou o goleiro ficou com ela) */
  function disputa(m) {
    const b = m.ball; if (!b.ar || b.shot || b.vz > 0 || b.z > 2.62 || b.z < 1.45 || b.lat && b.z > 2.2) return false; const l = []; let rival = 0;
    for (const p of m.ps) { if (p.off || p.cd > 0 || p.stun > 0 || p === b.last) continue; const d = dist(p, b); if (d < (p === b.target ? 1.45 : 1.2) + (p.r === 'GOL' ? .4 : 0) && alcanca(p) > b.z && (p.r !== 'GOL' || naArea(p))) l.push([p, d]); } if (!l.length) return false;
    let g = null, gs = -99; for (const [p, d] of l) { const eu = p === m.u && !m.auto; rival |= p.team === 0 ? 1 : 2; const s = aereo(p) - d * .9 + (p === b.target ? .4 : 0) + (m.jog && m.jog.p === p && m.t - m.jog.t < 6 ? m.jog.b : 0) + (p.r === 'GOL' ? 1.6 : 0) + (b.last && b.last.team !== p.team ? 1 : 0) + (eu ? (m.charge > 0 ? 1.2 : .25) : 0) + rnd(0, 2.6); if (s > gs) { gs = s; g = p; } }
    const gx = g.d > 0 ? W : 0, gd = Math.hypot(gx - g.x, CY - g.y), meu = g.d > 0 ? 0 : W, md = Math.hypot(meu - g.x, CY - g.y), ata = gd < 14.5 && Math.abs(g.y - CY) < 11, eu = g === m.u && !m.auto, briga = rival === 3; if (!briga && !ata && md > 20) { b.ar = 0; return false; } /* sozinho e longe da área: domina */
    if (tocou(m, g)) return true; b.ar = 0; for (const [p] of l) { p.pulo = .5; p.cd = .42; } const z = b.z, l0 = b.last, mandou = b.target && l0 && l0.team === g.team && l0 !== g;
    if (g.r === 'GOL') { g.cd = 0; lostPass(m); b.target = null; give(m, g); emit(m, 'save', { team: g.team, user: false, mine: g === m.u, tipo: 'agarra', alto: true, z, off: 0 }); return true; }
    if (eu && !(m.charge > 0) && !(m.passHold > 0) && !(md < 16)) { g.cd = 0; return false; } /* você ganhou e não apertou nada: a bola desce para o domínio */
    if (mandou) { if (l0 === m.u) { m.st.passOk++; rate(m, .035); talCerto(m, g); } m.assist = l0; } else if (b.target && l0 === m.u) lostPass(m); if (g === m.u && briga) rate(m, .05); g.alto = m.t; b.target = null; emit(m, 'cabeceio', { user: g === m.u, team: g.team, k: m.ps.indexOf(g), def: !ata });
    if (ata && (!eu || m.charge > 0)) { b.x = g.x + g.d * .1; shoot(m, g, eu ? Math.min(.75, m.charge) : rnd(.15, .6), eu ? alvo(m, g) : (Math.random() < .5 ? -1 : 1) * rnd(.3, 1), {}); if (eu) { m.charge = 0; m.preso = true; } return true; }
    if (md < 32) { const a = Math.atan2(g.y - CY + rnd(-3, 3), (g.x - meu) + g.d * 5), v = rnd(8.5, 13), raspa = md < 9 && Math.random() < .2; kick(m, g, raspa ? -g.d * rnd(6, 9) : Math.cos(a) * v, raspa ? (Math.sign(g.y - CY) || 1) * rnd(7, 10) : Math.sin(a) * v, rnd(3.5, 6), 'cabeca'); b.z = z; if (g === m.u) { m.st.inter++; rate(m, .08); } if (eu) { m.passHold = 0; m.presoP = true; } return true; }
    { let q = eu ? mira(m, g, m.ix || g.d, m.iy || 0, 9) : null, s = -9; if (!q) for (const c of m.ps) if (c.team === g.team && c !== g && !c.off && c.r !== 'GOL') { const e = dist(c, g); if (e < 3 || e > 17) continue; const n = Math.min(near(m, c, 1 - g.team).d, 6) * .3 + (c.x - g.x) * g.d * .05 + rnd(.8); if (n > s) { s = n; q = c; } } const tx = q ? q.x : g.x + g.d * 7, ty = q ? q.y : g.y, D = Math.hypot(tx - g.x, ty - g.y) || 1, t = clamp(D / 13, .3, 1), c = voa(tx - b.x + rnd(-1, 1), ty - b.y + rnd(-1, 1), .3 - z, t); kick(m, g, c.vx, c.vy, c.vz, 'cabeca'); b.z = z; b.target = q; if (q) q.wait = 2; if (g === m.u) m.st.passes++; if (eu) { m.passHold = 0; m.presoP = true; } return true; }
  }
  /* para onde vai a sua batida, de -1 (trave de cima) a 1 (trave de baixo): o último lado apontado vale mesmo que o direcional seja solto junto com o botão */
  function miraEu(m, inp, iy, L, dt) {
    const a = inp.ax === undefined ? iy : inp.ax / Math.max(1, L);
    if (L > .25) { if (Math.abs(a) > .2 || !(m.charge > 0)) { m.mv = a; m.mr = 0; } else if ((m.mr = (m.mr || 0) + dt) > .15 && inp.shoot) m.mv = a; m.mt = m.t; m.mg = !!inp.reto; } else if (m.charge > 0 && m.t - (m.mt ?? -9) < .3) m.mt = m.t;
  }
  function alvo(m, p) {
    const dy = m.ball.y - CY; if (m.t - (m.mt ?? -9) < .3) { if (Math.abs(m.mv) > .2) return Math.sign(m.mv) * (.5 + .34 * Math.min(1, Math.abs(m.mv))); if (Math.abs(dy) > 1.2 && !m.mg) return Math.sign(dy) * clamp(Math.abs(dy) / (GOAL - .7), .5, .68); } /* reto e aberto: a trave que está na frente */
    return (m.ps[11].y > CY ? -1 : 1) * .5; // sem apontar, o canto que o goleiro deixou
  }
  /* o erro do seu chute tira a bola do ponto, mas não a leva para o outro lado do gol */
  /* mira assistida: apontar mais ou menos para o gol basta. Para fora, a sobra cresce com a distância e com o tipo de batida (s), não com o ângulo do direcional */
  const desvia = (off, e, s = 2.6) => { const dentro = e * off < 0, c = dentro ? Math.abs(off) * .8 : Math.min(2.8, Math.max(.3, GOAL - Math.abs(off)) + s); return c < .05 ? 0 : c * Math.tanh(e / c); };
  /* companheiro bom resolve: quanto maior a finalização dele, mais o chute vale */
  const ajuda = (m, p) => p.team || !m.u || m.auto ? 0 : clamp(.1 + (p.a.fin - 72) * .008, .04, .24);
  function shoot(m, p, power, aim, o = {}) {
    const gx = p.d > 0 ? W : 0, d = Math.hypot(gx - p.x, CY - p.y), press = near(m, p, 1 - p.team).d < 2.2 ? 1.5 - p.a.fis / 400 : 1, cab = m.t - (p.alto ?? -9) < .3, fin = cab ? (p.a.fin + p.a.fis) / 2 : p.a.fin, f = fin / 100, eu = p === m.u && !m.auto;
    const err = (1.2 - f * 1.05) * press * (cab ? eu ? 1.35 : 2.3 : 1) * (Math.max(d, cab ? 8 : 0) / 13) * (o.col ? 1.05 - .45 * f : o.forte ? 1.55 - .3 * f : o.fora ? 1.3 - .3 * f : o.ras ? .95 : 1) * (eu && m.stamina < .2 ? 1.25 : 1) * (1 - .12 * (p.fo || 0)) * (1 + .07 * CH) * (eu ? 1 + m.nervo * (tl(m, p, 'frio') ? .05 : .16) : 1) * (tl(m, p, 'frio') ? .95 : 1) * (o.col && tl(m, p, 'chapa') ? .78 : 1) * (o.forte && tl(m, p, 'bomba') ? .8 : 1) * (d < 16.5 && tl(m, p, 'faro') ? .78 : 1) * (p.team === 1 && d < 13 && tl(m, m.u, 'angulo') ? 1.25 : 1) * (eu ? 1 : .8 - .14 * gana(m, p)) * talTiro(m, p, o, d, cab); let ty, tz; const S0 = saida(m, p); /* de fora da área o goleiro tem tempo de ler a bola: quanto mais longe, mais ele pega */ const longe = eu && (Math.abs(gx - p.x) > 15 || Math.abs(CY - p.y) > 17) ? clamp(.55 + (d - 16) / 24, .55, .9) * (tl(m, p, 'longe') ? .94 : 1) : 0;
    const pe = p !== m.u && (p.i * 7 + p.skin * 3 + p.team) % 5 === 0 ? -1 : 1, vx0 = Math.hypot(p.vx, p.vy), rumo = vx0 > 2.5 && !cab ? ((gx - p.x) * p.vx + (CY - p.y) * p.vy) / vx0 / d : .5; /* correndo para o gol a bola sai mais forte; de costas, mais fraca */
    if (o.cav) { const t = clamp(1 + d * .032, 1.05, 1.75) * (1 + torto() * (1.05 - f) * .16); ty = CY + aim * (GOAL - 1.1) + (eu ? desvia(aim * (GOAL - 1.1), torto() * err * (1.6 + longe * 2)) : torto() * err * 2.6); tz = Math.max(.1, .9 + torto() * (1.1 - f) * (2.2 + longe * 2.6)); /* de longe a medida é mais difícil */ const q = voa(gx - S0.x, ty - S0.y, tz + .15, t); kick(m, p, q.vx, q.vy, q.vz, 'cavadinha'); m.ball.gi = -.7; }
    else {
      ty = CY + aim * (GOAL - .7) + (eu ? desvia(aim * (GOAL - .7), torto() * err * (3.4 + longe * (o.forte ? 3.4 : .8)), clamp((d - 11) * .1, -.15, 2) + (press > 1 ? .25 : 0) + (o.forte ? .5 : 0) + (cab ? .5 : 0)) : rnd(-1, 1) * err * 8.6); tz = o.ras ? rnd(.1, .22) : Math.max(.1, power * (o.col ? 1.5 : 1.7) + rnd(-.35, .5) * (1 + err * (eu ? .5 : 1)) + (power > .88 && !o.col ? rnd(.2, 1.4) : 0));
      const v = (22 + power * 11 + fin * .03 + (o.forte ? (tl(m, p, 'bomba') ? 8.5 : 6) : 0) + (rumo - .5) * 1.7) * (o.col ? .84 : cab ? .74 : o.fora ? .92 : o.ras ? .97 : 1), dx = gx - S0.x, dy = ty - S0.y, L = Math.hypot(dx, dy) || 1, t = L / v, cv = cab ? 0 : o.col ? -(Math.sign(aim) || 1) * (5.5 + 8 * f) * (tl(m, p, 'chapa') ? 1.2 : 1) : o.fora ? (Math.sign(aim) || 1) * (5 + 7 * f) * (tl(m, p, 'fatia') ? 1.2 : 1) : o.ras ? 0 : -p.d * pe * (1 + 2 * power) * rnd(.5, 1.3), qd = cab || o.ras ? 0 : o.forte ? 5 : o.col ? 2 : power > .4 ? power * 4 : 0; /* de peito de pé a bola abre um pouco e cai no fim; na bomba, cai de vez; */ /* a chapa abre e volta para o canto; a fatiada foge do goleiro */ const bico = !cab && eu && !o.col && !o.ras && !o.fora && !o.forte && power < .3 && d < 14 && near(m, p, 1 - p.team).d < 2;
      const zc = cab ? clamp(m.ball.z, .1, 2.6) : .1, q = voa(dx, dy, tz - zc, t, cv, G + qd); kick(m, p, q.vx, q.vy, q.vz, cab ? 'cabeca' : o.col ? 'colocado' : o.forte ? 'bomba' : o.ras ? 'rasteiro' : o.fora ? 'fatiado' : bico ? 'bico' : 'chute'); m.ball.cv = cv; m.ball.qd = qd; m.ball.gi = o.forte ? .5 : o.ras ? .4 : qd ? .25 : 0; if (cab) m.ball.z = zc; if (eu) m.fresco = o.cav || cab || o.ras ? 0 : m.t;
    }
    const on = Math.abs(ty - CY) < GOAL && tz < BAR; m.ball.shot = { p, on, d, tried: false, t: 0, cav: !!o.cav, recua: !!o.cav, leit: torto(), atraso: eu ? .07 - longe * .06 : d < 19 ? .05 : 0, meu: eu ? .29 - clamp((d - 10) * .021, -.06, .3) + .22 * clamp((Math.abs(ty - CY) / GOAL - .3) / .5, 0, 1) + (o.col ? .14 : o.fora ? .08 : o.ras ? .05 : 0) + (o.cav ? longe ? .08 : .2 : 0) - longe * (.41 + .3 * (1 - clamp(Math.abs(ty - CY) / GOAL, 0, 1)) - (o.col ? .03 : 0) + .16 * clamp((.5 - power) / .3, 0, 1) - (o.forte ? .04 : 0)) : (d < 19 ? .29 : .12) + ajuda(m, p) }; if (!eu && m.fin) m.fin[p.team]++;
    p.bt = cab ? 0 : o.forte ? .42 : .3; p.vx *= .7; p.vy *= .7; /* o corpo acompanha a batida antes de voltar a correr */
    if (p === m.u) { m.st.shots++; if (on) { m.st.sot++; rate(m, .15); } else rate(m, -.04); }
    else if (m.assist === m.u && p.team === 0) { m.st.key++; rate(m, .12); }
    emit(m, 'shot', { team: p.team, user: p === m.u, on });
  }
  function near(m, p, team, skip) { let b = null, d = 1e9; for (const q of m.ps) if (q.team === team && q !== p && q !== skip && !q.off) { const e = dist(p, q); if (e < d) { d = e; b = q; } } return { p: b, d }; }
  function lane(m, a, b, team) { // menor distância de adversário à linha a→b
    let best = 99; const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1;
    for (const q of m.ps) if (q.team === team && !q.off) { const t = ((q.x - a.x) * dx + (q.y - a.y) * dy) / L; if (t < .08 || t > 1) continue; const e = Math.hypot(a.x + dx * t - q.x, a.y + dy * t - q.y); if (e < best) best = e; }
    return best;
  }
  function offLine(m, team) { // progresso máximo permitido (penúltimo defensor ou bola)
    const v = m.ps.filter(q => q.team !== team && !q.off).map(q => team ? 1 - q.x / W : q.x / W).sort((a, b) => b - a);
    return Math.max(v[1] || .5, team ? 1 - m.ball.x / W : m.ball.x / W, .5);
  }
  /* ---------- impedimento e VAR ---------- */
  const retrato = m => m.ps.map(q => ({ x: q.x, y: q.y, team: q.team, off: !!q.off })), BAND = .6; // o auxiliar enxerga a partir de 60 cm; menos que isso só o VAR vê
  /* no instante do passe: quem do time está perto da linha ou além dela, em metros */
  function impede(m, p, tipo) {
    if (tipo === 'lateral' || tipo === 'escanteio' || m.ball.tm || m.o.imped === false) return null; /* lateral, escanteio e tiro de meta não têm impedimento */ const L = offLine(m, p.team); let M = null;
    for (const q of m.ps) if (q.team === p.team && q !== p && !q.off && q.r !== 'GOL') { const g = (prog(q, q.x) - L) * W; if (g > -1) (M = M || new Map()).set(q, g); }
    return { t: p.team, L, M, em: m.t, foto: M ? retrato(m) : null };
  }
  /* alguém tocou na bola: devolve verdadeiro se o auxiliar levantou a bandeira */
  function tocou(m, c) {
    const i = m.ball.imp; if (!i || i.t !== c.team || !i.M || !i.M.has(c)) return false; const g = i.M.get(c); if (g <= BAND) { m.ball.recv = { k: m.ps.indexOf(c), g, L: i.L, em: i.em, foto: i.foto, team: c.team }; return false; }
    m.imps = (m.imps || 0) + 1; if (c === m.u) rate(m, -.04); if (m.ball.last === m.u) { m.st.lost++; rate(m, -.04); } emit(m, 'impedimento', { team: c.team, user: c === m.u, k: m.ps.indexOf(c), cima: c.y < CY }); parou(m, .15); restart(m, 'free', 1 - c.team, c.x, c.y); m.timer = 1.5; return true;
  }
  /* 0: o juiz espera a jogada acabar; 1: cabine revê o lance; 2: decisão anunciada */
  function passoVar(m) {
    const v = m.var; if (!v.fase) { v.fase = 1; m.timer = v.dura = 9.6; m.celebrate = false; return emit(m, 'var', { fase: 'ini', tipo: v.tipo }); }
    if (v.fase === 1) { v.fase = 2; m.timer = 5; parou(m, 1.6); if (!v.ok) v.desfaz(); return emit(m, 'var', { fase: 'fim', tipo: v.tipo, ok: v.ok, porque: v.porque, team: v.team }); }
    m.var = null; recomeca(m);
  }
  const offside = (m, p) => prog(p, p.x) > offLine(m, p.team) + .008;

  /* arma a batida: o corpo gira para o alvo e o pé vai para trás. Com marcador em cima, o movimento encurta */
  const tipoDe = o => !o ? 'chute' : o.ras ? 'rasteiro' : o.col ? 'colocado' : o.cav ? 'cavadinha' : o.forte ? 'bomba' : o.fora ? 'fatiado' : 'chute';
  function prepara(m, p, pow, aim, o) {
    const gx = p.d > 0 ? W : 0, D = Math.hypot(gx - p.x, CY - p.y) || 1, t = near(m, p, 1 - p.team).d < 2 ? .1 : .18; p.bat = { t, x: (gx - p.x) / D, y: (CY - p.y) / D, f: () => shoot(m, p, pow, aim, o) }; emit(m, 'arma', { k: m.ps.indexOf(p), tipo: tipoDe(o), t, dir: Math.atan2(gx - p.x, CY - p.y) });
  }
  function aiBall(m, p, dt) {
    const gx = p.d > 0 ? W : 0, gd = Math.hypot(gx - p.x, CY - p.y), opp = near(m, p, 1 - p.team), pg = prog(p, p.x);
    const wide = Math.abs(p.y - CY) > 14;
    if (p.r === 'GOL') { levanta(p, dt); if (m.ball.maos && !p.chao && prog(p, p.x) < .1) move(p, p.d, 0, .22, dt); else p.vx = p.vy = 0; p.fx = p.d; p.fy = 0; if ((p.think -= dt) > 0) return; return repoe(m, p); }
    // conduzir
    let dx = (gx - p.x), dy = ((wide && pg < .82 ? p.y : CY + (p.y - CY) * .4) - p.y), L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    if (p.bat) { const B = p.bat; move(p, B.x, B.y, .5, dt); p.fx = B.x; p.fy = B.y; if ((B.t -= dt) <= 0) { p.bat = null; B.f(); } return; } /* o pé vai para trás antes de bater: dá para travar */
    if (!((p.olho -= dt) > 0)) { /* conduz para onde há campo, não para cima do marcador */
      p.olho = .12; const a0 = Math.atan2(dy, dx); let bs = -9; for (const k of [0, .5, -.5, 1, -1, 1.7, -1.7]) { const ux = Math.cos(a0 + k), uy = Math.sin(a0 + k), X = p.x + ux * 3.4, Y = p.y + uy * 3.4; let e = 6; for (const q of m.ps) if (q.team !== p.team && !q.off) e = Math.min(e, Math.hypot(q.x + q.vx * .3 - X, q.y + q.vy * .3 - Y)); const s = Math.cos(k) * .95 + e * .3 + (p.rx === undefined ? 0 : (ux * p.rx + uy * p.ry) * .3) - (Y < 1.2 || Y > H - 1.2 || X < .8 || X > W - .8 ? 3 : 0); if (s > bs) { bs = s; p.lx = ux; p.ly = uy; p.campo = e; } } p.rx = p.lx; p.ry = p.ly; }
    move(p, p.lx, p.ly, .82 + p.a.dri * .001 + (p.campo > 4.5 ? .06 : 0) + .05 * gana(m, p), dt);
    p.think -= dt; if ((m.call > 0 || m.sug > 0 || (m.tabela && m.tabela.q === p)) && p.team === 0 && p.think > .12) p.think = .12; if (opp.d < 2.6 && !(p.finta > 0) && Math.random() < dt * p.a.dri * .011) p.finta = .35; if (p.finta > 0) p.finta -= dt;
    if (p.think > 0) return; const gn = gana(m, p); p.think = rnd(.18, .36) * (1 - .14 * (p.fo || 0)) * (1 - .25 * gn);
    const clear = lane(m, p, { x: gx, y: CY }, 1 - p.team);
    if (gd < 23 + (p.team ? 4 : 6) * gn && Math.abs(p.y - CY) < 15) {
      const c = (gd < 9 ? .94 : gd < 14 ? .86 : gd < 18 ? .7 + .2 * gn : .3 + .35 * gn) * (clear < 1.2 ? .45 : 1), kp = m.ps[(1 - p.team) * 11], fora = Math.abs(kp.x - gx) > 4.5 && Math.abs(kp.x - p.x) > 2.5;
      if (Math.random() < c) return prepara(m, p, rnd(.25, .8), (Math.random() < .42 + p.a.fin * .003 ? (kp.y > CY ? -1 : 1) : Math.random() < .5 ? -1 : 1) * rnd(.3, 1), (q => q < .2 && !fora ? { ras: true } : q < .28 && gd > 12 ? { fora: true } : { cav: fora && Math.random() < p.a.fin / 160, col: gd > 10 && Math.random() < (p.a.fin - 45) / 80 })(Math.random()));
    }
    if (m.sug > 0 && p.team === 0 && gd < 32) { m.sug = 0; return prepara(m, p, rnd(.45, .85), (Math.random() < .5 ? -1 : 1) * rnd(.4, 1)); }
    if (m.tabela && m.tabela.q === p && m.u && !m.u.off && !offside(m, m.u)) { m.tabela = null; return pass(m, p, m.u, { fundo: 1, pow: .2 }); }
    const pressed = opp.d < 3.4, called = m.call > 0 && p.team === 0 && m.u && !m.u.off && !(gd < 34 && gn > .25 && Math.random() < .35 + .4 * gn) && !(m.t - (m.pediu ?? -9) < 5 && (near(m, m.u, 1).d < 2.6 || W - m.u.x > gd + 6) && Math.random() < .7); /* perto do gol e sem ter finalizado ainda, o companheiro às vezes tenta sozinho */
    if (called && !offside(m, m.u) && dist(p, m.u) < 42 && dist(p, m.u) > 3) { const l = lane(m, p, m.u, 1); if (l > .8 || Math.random() < .5 + .4 * (p.en || 0)) { m.call = 0; m.pediu = m.t; const k = m.callT; return pass(m, p, m.u, { fundo: k === 'fundo', forte: m.callF, loft: k === 'alto' || (k !== 'fundo' && (l < 1.4 || dist(p, m.u) > 28)) }); } }
    if (Math.random() < .3 + p.a.pas * .003) { const r = m.ps.find(q => q.team === p.team && q !== p && !q.user && q.inf && m.t - q.inf < .05 && prog(q, q.x) > offLine(m, p.team) - .03 && dist(q, p) > 7 && dist(q, p) < 34); if (r) return pass(m, p, r, { fundo: 1, pow: .25, loft: lane(m, p, r, 1 - p.team) < 1.1 }); } /* enfiada para quem infiltrou */
    if (Math.random() < (pressed ? .72 : .2)) { const q = best(m, p); if (q) { const alto = lane(m, p, q, 1 - p.team) < 1.3 || (wide && pg > .8 && !(prog(q, q.x) < pg && lane(m, p, q, 1 - p.team) > 2)); if (opp.d < 1.6) return pass(m, p, q, alto); const D = dist(p, q) || 1, tb = alto ? .15 : .08; p.bat = { t: tb, x: (q.x - p.x) / D, y: (q.y - p.y) / D, f: () => pass(m, p, q, alto) }; return emit(m, 'arma', { k: m.ps.indexOf(p), tipo: alto ? 'lanca' : 'passe', t: tb, dir: Math.atan2(q.x - p.x, q.y - p.y) }); }
      if (pressed && pg < .2 && opp.d < 2.2 && Math.abs(p.y - CY) < 20) { const y = Math.sign(p.y - CY) || 1, c = voa(p.d * rnd(26, 36), y * rnd(4, 12), 0, rnd(1.5, 1.9)); return kick(m, p, c.vx, c.vy, c.vz, 'lanca'); } } /* sem saída na própria área: afasta */
  }
  const levanta = (p, dt) => { if (p.chao > 0) { p.chao -= dt; if (p.chao <= 0) { p.chao = 0; p.dive = 0; } } else p.dive = 0; };
  /* reposição: procura alguém livre com o caminho limpo; sem opção segura, chuta longe */
  function repoe(m, p) {
    let b = null, bs = -9, l = null, ls = -9; for (const q of m.ps) { if (q.team !== p.team || q === p || q.off) continue; const d = dist(p, q), ab = near(m, q, 1 - p.team).d, ln = lane(m, p, q, 1 - p.team); let s = Math.min(ab, 10) * .12 + Math.min(ln, 5) * .15 - d * .012 + rnd(.25); if (q.user && !m.auto && m.call > 0) s += 1; if (d > 5 && d < 32 && ab > 3.6 && ln > 2.2 && s > bs) { bs = s; b = q; } const z = Math.min(ab, 8) * .1 + (q.i > 4 ? .4 : 0) - Math.abs(d - 38) * .02 + rnd(.3); if (d > 14 && z > ls) { ls = z; l = q; } }
    if (b) pass(m, p, b, { loft: dist(p, b) > 24 }); else pass(m, p, l || m.ps[p.team * 11 + 9], { loft: 1 });
  }
  function best(m, p) {
    let b = null, bs = -.35; const line = offLine(m, p.team), pg0 = prog(p, p.x), fundo = pg0 > .85 && Math.abs(p.y - CY) > 7, preso = near(m, p, 1 - p.team).d < 3;
    for (const q of m.ps) {
      if (q.team !== p.team || q === p || q.off || q.r === 'GOL') continue; const d = dist(p, q); if (d < 4 || d > 38) continue;
      const pr = prog(q, q.x); if (pg0 < .3 && pr < .3 && Math.abs(q.y - CY) < 9 && lane(m, p, q, 1 - p.team) < 2.4) continue; /* não atravessa bola na frente da própria área */ if (pr > line + (m.o.imped === false ? .01 : .036)) continue; const corre = q.inf && m.t - q.inf < .15 && q.vx * q.d > 3;
      const open = Math.min(near(m, q, 1 - p.team).d, 8) / 8, ln = Math.min(lane(m, p, q, 1 - p.team), 4) / 4;
      let s = (q.rv && !q.gruda ? .14 : 0) + (pr - prog(p, p.x)) * (1.5 + .9 * gana(m, p)) + open * .7 + ln * .8 - Math.abs(d - 15) / 45 - .75 + rnd(.3); if (q.user && !m.auto) s += .18 + (m.o.bolas || 0) + (p.en || 0) * .2 - .5 * gana(m, p); if (corre) s += .5;
      if (pr > .82 && Math.abs(q.y - CY) < 12) s += .4; if (fundo && pr > .78 && pr < pg0 && Math.abs(q.y - CY) < 10) s += .3 + open * .4; /* bola para trás, para quem chega */ if (preso && Math.abs(q.y - p.y) > 20 && open > .8) s += .22; /* vira o jogo */ if (s > bs) { bs = s; b = q; }
    } return b;
  }
  function move(p, dx, dy, f, dt) {
    const L = Math.hypot(dx, dy); if (CH && p.stun <= 0 && L > .3 && p.r !== 'GOL') { const v = Math.hypot(p.vx, p.vy); if (v > 5.6 && (dx * p.vx + dy * p.vy) / v / L < .15 && Math.random() < dt * CH * (.36 - p.a.dri * .0026)) { p.stun = .5; p.esc = 1; } } // grama molhada: virada brusca em velocidade pode derrubar
    if (p.stun > 0) f *= .15; else if (p.bt > 0) f *= .5; const top = (6.1 + p.a.rit * .037) * f * (1 + .022 * (p.fo || 0)), k = 1 - Math.exp(-dt * (p.ag || 7) * (1 - ((p.alt || 180) - 180) * .005) * (1 - .16 * CH));
    const tx = L > .05 ? dx / Math.max(L, 1) * top : 0, ty = L > .05 ? dy / Math.max(L, 1) * top : 0;
    p.vx += (tx - p.vx) * k; p.vy += (ty - p.vy) * k; if (L > .1) { p.fx = dx / L; p.fy = dy / L; }
  }
  const goTo = (p, x, y, f, dt) => { const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy); move(p, dx / Math.max(d, 1.2), dy / Math.max(d, 1.2), f, dt); };

  /* o caminho da bola nos próximos 2,6 s; feito uma vez por quadro e usado por todos os jogadores */
  const RO = { l: [], n: 0 }, CP = {}, KS = ['x', 'y', 'z', 'vx', 'vy', 'vz', 'cv', 'qd', 'gi']; let roFR = 0;
  function rota(b) {
    let igual = roFR === FR; for (const k of KS) if (RO[k] !== (b[k] || 0)) { igual = false; RO[k] = b[k] || 0; } if (igual) return RO; roFR = FR; for (const k of KS) CP[k] = RO[k]; RO.n = 0; passo(CP, .04); passo(CP, .04);
    for (let t = .08; t < 2.6; t += .09) { if (CP.x < 0 || CP.x > W || CP.y < 0 || CP.y > H) break; const q = RO.l[RO.n] || (RO.l[RO.n] = {}); RO.n++; q.x = CP.x; q.y = CP.y; q.z = CP.z; q.t = t; passo(CP, .03); passo(CP, .03); passo(CP, .03); } return RO;
  }
  /* primeiro ponto do caminho da bola em que o jogador consegue chegar antes dela; quem defende bem lê o passe mais cedo */
  function corta(p, b) { const v = (6.1 + p.a.rit * .037) * 1.05, at = p === b.target ? 0 : .3 - p.a.def * .0024 + (b.last && b.last.user && b.last.team !== p.team ? .14 : 0); const R = rota(b); let u = null; for (let i = 0; i < R.n; i++) { const q = u = R.l[i]; if (q.z < 1.7 && Math.hypot(q.x - p.x, q.y - p.y) - .8 <= v * Math.max(0, q.t - at)) return { x: q.x, y: q.y, z: q.z, t: q.t }; } return u ? { x: u.x, y: u.y, z: 0, t: 3 + Math.hypot(u.x - p.x, u.y - p.y) / v } : { x: b.x, y: b.y, z: 0, t: 3 + dist(p, b) / v }; }
  function foul(m, by, on) {
    if (m.vant) return; const am0 = by.am || 0, nota0 = m.rating, f0 = m.st.fouls, y0 = m.st.yellow, user = by === m.u; if (user) { m.st.fouls++; rate(m, -.15); }
    let card = '', seg = false; const x = on.x, y = on.y, fx = (1 - prog(on, x)) * W - BOXX, fy = Math.abs(y - CY) - BOXY, borda = Math.max(fx, fy), inBox = borda < 0;
    /* na risca o juiz erra; dentro da área, às vezes, nem falta foi. É para isso que existe o VAR */
    const cab = m.o.var !== false && !m.serie, risca = cab && borda > 0 && borda < .9 && Math.random() < .6, duvida = cab && inBox && (borda > -.8 ? Math.random() < .5 : Math.random() < .2), pen = inBox || risca;
    /* chance clara de gol: ninguém além do goleiro entre o lance e o gol. Fora da área é vermelho; dentro, na disputa da bola, o pênalti já pune e o cartão é amarelo */
    const clara = Math.hypot(px(on.team, 1) - x, CY - y) < 30 && Math.abs(y - CY) < 17 && !m.ps.some(q => q.team !== on.team && q !== by && q.r !== 'GOL' && !q.off && prog(on, q.x) > prog(on, x) - .01 && Math.abs(q.y - (y + CY) / 2) < 13);
    if (clara && !pen && by.r !== 'GOL') card = 'vermelho'; else if (clara || Math.random() < .28) { card = 'amarelo'; by.am = am0 + 1; if (user) m.st.yellow++; if (by.am > 1) { if (by.r === 'GOL' && !user) card = ''; else { card = 'vermelho'; seg = true; } } }
    /* vantagem: o atacante segue com a bola e em boa posição. Se perder logo, o juiz volta e marca a falta */
    if (!pen && card !== 'vermelho' && !m.serie && !m.o.aula && m.ball.owner === on && prog(on, x) > .5 && near(m, on, 1 - on.team, by).d > 2.4) { m.vant = { t: 1.7, by, on, x, y, card, user }; return emit(m, 'vantagem', { team: on.team, user: on === m.u }); }
    expulsa(m, by, card, user); parou(m, (pen ? 1.1 : .15) + (card === 'vermelho' ? 1.2 : card ? .4 : 0));
    emit(m, pen ? 'pen' : 'foul', { team: on.team, user, onUser: on === m.u, card, seg, k: m.ps.indexOf(by), on: m.ps.indexOf(on) });
    restart(m, pen ? 'pen' : 'free', on.team, x, y);
    if ((risca || duvida) && card !== 'vermelho') { const nada = duvida && borda < -.8 && Math.random() < .5; m.var = { tipo: 'penalti', fase: 0, ok: !risca && !nada, porque: risca ? 'fora' : nada ? 'nada' : borda > -.8 ? 'dentro' : 'falta', team: on.team, x, y, borda, d: on.d, em: m.t, por: m.ps.indexOf(by), k: m.ps.indexOf(on), foto: retrato(m), desfaz() { if (nada) { by.am = am0; m.rating = nota0; m.st.fouls = f0; m.st.yellow = y0; m.next = { type: 'free', team: 1 - on.team, x: px(1 - on.team, .06), y: CY }; } else m.next = { type: 'free', team: on.team, x: px(on.team, 1 - (BOXX + .5) / W), y: clamp(y, CY - BOXY, CY + BOXY) }; } }; }
  }
  function expulsa(m, by, card, user) { if (card !== 'vermelho') return; by.off = true; by.bote = by.charge = 0; if (user) { m.st.red = 1; rate(m, -1.5); } else rate(m, by.team ? .05 : -.05); }
  /* a vantagem valeu ou não valeu? */
  function vantagem(m, dt) {
    const v = m.vant, b = m.ball; if ((v.t -= dt) > 0 && (!b.owner || b.owner.team === v.on.team)) return false; m.vant = null;
    if (v.t > 0 && b.owner) { parou(m, .15 + (v.card ? .4 : 0)); emit(m, 'foul', { team: v.on.team, user: v.user, onUser: v.on === m.u, card: v.card, volta: 1, k: m.ps.indexOf(v.by) }); restart(m, 'free', v.on.team, v.x, v.y); return true; }
    if (v.card) m.deve = { k: m.ps.indexOf(v.by), card: v.card, user: v.user }; return false; // o cartão sai na primeira parada
  }
  /* ---------- tempo: o relógio corre nas paralisações e o juiz devolve depois, nos acréscimos ---------- */
  const LIM = [0, 45, 90, 105, 120], fimT = m => LIM[m.half] + m.acr + m.extra, minuto = m => { const c = Math.max(1, Math.ceil(m.min)), l = LIM[m.half]; return c > l ? `${l}+${c - l}` : c; };
  function parou(m, min) { if (m.serie || m.o.aula) return; m.corre += min; if (m.acr === null) m.perde += min; else m.extra += min; }
  function relogio(m, dt) {
    if (m.serie || m.o.aula || m.fimte) return; if (m.corre > 0) { const d = Math.min(m.corre, dt * .9); m.min += d; m.corre -= d; }
    if (m.acr === null && m.min >= LIM[m.half]) { m.acr = clamp(Math.round([0, .8, 2, .3, .5][m.half] + m.perde), 1, 12); emit(m, 'acrescimo', { n: m.acr, half: m.half }); }
  }
  const venceu = m => m.acr !== null && m.min >= fimT(m);
  /* o tempo só acaba em bola neutra: perto do meio, na mão do goleiro ou longe do ataque. Contra-ataque, chute e bola na área seguem até o fim da jogada */
  function podeApitar(m) {
    const b = m.ball, o = b.owner; if (b.shot || (!o && b.z > 1.6)) return false; const passou = m.min - fimT(m), t = o ? o.team : b.last ? b.last.team : m.poss, av = t ? 1 - b.x / W : b.x / W; if (passou > 4) return true;
    if (o && av > .4 && m.ps.filter(q => q.team !== t && !q.off && q.r !== 'GOL' && (t ? 1 - q.x / W : q.x / W) > av).length < 3) return false; const meio = Math.abs(b.x - W / 2); return meio < 15 || passou > 1 && meio < 24 && av < .62 || passou > 1.6 && (o && o.r === 'GOL' || av < .5);
  }
  function apita(m) {
    const h = m.half, emp = m.score[0] === m.score[1], pro = m.o.mata && emp && m.o.prorr && h === 2; m.lat = m.bp = m.vant = m.next = m.deve = null; m.corre = 0; m.celebrate = false; m.charge = m.passHold = 0; m.fimte = 1; if (h % 2 === 0 && !pro) m.min = LIM[h];
    if (h % 2 || pro) { const b = m.ball; if (b.owner) { b.vx = (b.rx || 0) * .4; b.vy = (b.ry || 0) * .4; } b.sol = 1; b.maos = false; Object.assign(b, { owner: null, target: null, shot: null, barr: null, imp: null, recv: null }); m.mode = 'wait'; m.timer = 3.6; m.next = { type: 'meio' }; return emit(m, 'apito', { half: h, pro }); }
    if (m.o.mata && emp) return abreSerie(m); m.over = true; emit(m, 'end');
  }
  /* bola parada com o tempo esgotado: pênalti, escanteio e falta no ataque ainda são cobrados; o resto acaba ali */
  function recomeca(m) {
    const n = m.next; if (venceu(m) && n && n.type !== 'meio' && (['gk', 'throw', 'kick'].includes(n.type) || n.type === 'free' && (n.team ? 1 - n.x / W : n.x / W) < .6)) return apita(m); doRestart(m);
  }
  /* ---------- disputa de pênaltis: cinco para cada lado e depois alternadas ---------- */
  function abreSerie(m) {
    const fila = t => { const l = m.ps.filter(p => p.team === t && !p.off).map(p => [p, p.r === 'GOL' ? -99 : p.a.fin + rnd(-5, 5)]).sort((a, b) => b[1] - a[1]).map(q => q[0]), u = m.u; if (t === 0 && u && !u.off && !m.auto && u.r !== 'GOL') { const i = l.indexOf(u); if (i > 4) { l.splice(i, 1); l.splice(4, 0, u); } } return l; };
    m.serie = { res: [[], []], fila: [fila(0), fila(1)], ini: Math.random() < .5 ? 0 : 1, vez: 0, k: null, fase: 'espera', t: 0 }; m.serie.vez = m.serie.ini; m.var = null; m.bp = null; m.lat = null; m.next = null; m.half = 2; m.mode = 'wait'; m.timer = 3; m.celebrate = false;
    for (const p of m.ps) if (!p.off) { p.vx = p.vy = p.stun = p.cd = 0; p.dive = 0; if (p.r === 'GOL') { p.x = px(p.team, .008); p.y = CY; } else { p.x = W / 2 + (p.team ? 2.4 : -2.4); p.y = CY + (p.i - 5.5) * 1.5; } }
    Object.assign(m.ball, { owner: null, target: null, shot: null, barr: null, imp: null, recv: null, x: px(m.serie.ini, 1) - (m.serie.ini ? -11 : 11), y: CY, z: 0, vx: 0, vy: 0, vz: 0, sol: 0 }); emit(m, 'serie', { ini: m.serie.ini });
  }
  const saldo = s => s.res.map(l => l.filter(Boolean).length);
  function acabou(s) { const [a, b] = saldo(s), [n, k] = s.res.map(l => l.length); return n <= 5 && k <= 5 && (n < 5 || k < 5) ? a > b + 5 - k || b > a + 5 - n : n === k && a !== b; }
  function proxCob(m) {
    const s = m.serie; if (acabou(s)) { m.over = true; m.pens = saldo(s); return emit(m, 'end', { pens: m.pens }); }
    s.vez = s.res[s.ini].length <= s.res[1 - s.ini].length ? s.ini : 1 - s.ini; const l = s.fila[s.vez]; s.k = l[s.res[s.vez].length % l.length]; s.fase = 'bate'; s.t = s.solta = 0;
    Object.assign(m.ball, { owner: null, target: null, shot: null, barr: null, imp: null, puxa: 0, puxaL: 0, puxaT: 0, sol: 0, vx: 0, vy: 0, vz: 0, cv: 0, qd: 0, lat: 0, z: 0 }); m.charge = m.passHold = 0;
    m.next = { type: 'pen', team: s.vez, x: px(s.vez, 1), y: CY }; doRestart(m); emit(m, 'vez', { team: s.vez, user: s.k === m.u && !m.auto, defende: m.ps[(1 - s.vez) * 11] === m.u && !m.auto, k: m.ps.indexOf(s.k) });
  }
  function fimCob(m, ok) {
    const s = m.serie, b = m.ball; if (s.fase !== 'bate') return; s.fase = 'espera'; s.res[s.vez].push(ok ? 1 : 0); const eu = s.k === m.u && !m.auto; if (eu) { s.eu = ok ? 1 : -1; rate(m, ok ? .25 : -.35); }
    if (!b.owner) b.sol = ok ? 2 : 1; b.shot = b.target = null; m.next = null; m.bp = null; m.mode = 'wait'; m.timer = 2.1; emit(m, 'cobranca', { team: s.vez, ok, user: eu, k: m.ps.indexOf(s.k), mine: !ok && m.ps[(1 - s.vez) * 11] === m.u && !m.auto });
  }
  /* bola rolando na série: só o goleiro e a bola se mexem; não tem rebote */
  function jogaCob(m, dt, inp) {
    const s = m.serie, b = m.ball, kb = m.ps[(1 - s.vez) * 11]; s.t += dt; if (kb.cd > 0) kb.cd -= dt; if (kb === m.u && !m.auto) control(m, kb, inp, dt); else keeper(m, kb, dt); kb.x = clamp(kb.x + kb.vx * dt, .3, W - .3); kb.y = clamp(kb.y + kb.vy * dt, .3, H - .3); s.k.vx *= .92; s.k.vy *= .92; s.k.cd = 1;
    ballStep(m, dt); lembra(m, inp); if (m.mode !== 'play') return; if (!b.shot) s.solta += dt; if (b.owner || s.solta > .45 || s.t > 2.8) fimCob(m, false);
  }
  function restart(m, type, team, x, y) { if (m.serie && type !== 'pen') return fimCob(m, false); if (m.o.aula) { if (m.o.aula === 2) { const b = m.ball; if (b.owner) { b.vx = (b.rx || 0) * .7; b.vy = (b.ry || 0) * .7; } b.sol = type === 'kick' ? 2 : 1; b.pega = 0; Object.assign(b, { owner: null, target: null, shot: null, barr: null }); emit(m, 'fora2', {}); } m.mode = 'wait'; m.next = null; m.timer = 99; return; } m.lat = null; m.pedeLat = 0; m.vant = null; if (m.deve) { const d = m.deve; m.deve = null; parou(m, .4); emit(m, 'cartao', d); }
    { const dif = m.score[team] - m.score[1 - team], cera = m.min > 75 && dif > 0 && type !== 'kick' ? .22 : 0; parou(m, ({ gk: .1, corner: .12, throw: .04 }[type] || 0) + cera); } // quem está ganhando demora mais
    const b = m.ball; if (type === 'pen' || type === 'free') { Object.assign(b, { vx: 0, vy: 0, vz: 0, z: 0, cv: 0, qd: 0, sol: 0 }); b.x = clamp(x, 0, W); b.y = clamp(y, 0, H); } else { if (b.owner) { b.vx = (b.rx || 0) * .7; b.vy = (b.ry || 0) * .7; } b.sol = type === 'kick' ? 2 : 1; b.pega = 0; } Object.assign(b, { owner: null, target: null, shot: null, barr: null }); m.mode = 'wait'; m.timer = type === 'pen' ? 1.4 : .75; if (type === 'throw' && team === 0 && podeLat(m) && Math.hypot(m.u.x - x, m.u.y - y) >= 34) { m.timer = 1.3; emit(m, 'lateral', { longe: 1 }); } m.next = { type, team, x, y }; m.assist = null; }
  function doRestart(m) {
    const n = m.next; m.mode = 'play'; m.next = null;
    if (n.type === 'kick') return kickoff(m, n.team);
    if (n.type === 'meio') { m.half++; m.min = LIM[m.half - 1]; m.acr = null; m.perde = m.extra = m.corre = 0; m.fimte = 0; m.stamina = Math.min(1, m.stamina + (m.half === 2 ? .3 : .15) + (m.o.gas || 0)); if (m.half === 3) m.pro = 1, m.saiP = Math.random() < .5 ? 0 : 1; emit(m, 'half', { half: m.half }); return kickoff(m, m.half === 2 ? 1 : m.half === 3 ? m.saiP : 1 - m.saiP); }
    if (n.type === 'pen') {
      let k = [9, 10, 8, 7, 6].map(i => m.ps[n.team * 11 + i]).find(q => !q.off) || m.ps[n.team * 11 + 9]; if (n.team === 0 && m.u && !m.u.off && m.o.userPen && m.u.r !== 'GOL') k = m.u; if (n.team === 0 && m.batedor != null && !m.serie) { const q = m.ps[m.batedor]; m.batedor = null; if (q && !q.off) k = q; } if (m.serie) k = m.serie.k;
      const gx = px(n.team, 1);
      m.ps.forEach(q => { q.vx = q.vy = 0; if (q.off) return; if (q.r === 'GOL') { q.x = px(q.team, .008); q.y = CY; } else if (q !== k) { if (m.serie) { q.x = W / 2 + (q.team ? 2.4 : -2.4); q.y = CY + (q.i - 5.5) * 1.5; } else { q.x = gx - k.d * rnd(11 + DIST, 27); q.y = CY + (q.i - 5.5) * 3.6; } } });
      k.x = gx - k.d * 11; k.y = CY; k.fx = k.d; k.fy = 0; give(m, k); if (k === m.u && !m.auto) { k.x -= k.d * .85; Object.assign(m.ball, { x: gx - k.d * 11, y: CY, z: 0, maos: false }); m.charge = m.passHold = 0; m.mode = 'bp'; m.taker = k; embalo(m, 0); m.bp = { tipo: 'penalti', gd: 11, gx, t: 0, wall: [], ef: 0, est: 'colocada', ay: 0, az: .9, wy: 0, wz: 0, gol: true, podeGol: false, solto: false }; return emit(m, 'cobra', { user: true, team: 0, tipo: 'penalti' }); } m.mode = 'pen'; m.taker = k; m.timer = 1.3; return;
    }
    if (n.type === 'throw') { const u = m.u, meu = n.team === 0 && podeLat(m) && (m.pedeLat || n.k === u || Math.hypot(u.x - n.x, u.y - n.y) < 34); m.pedeLat = 0; return lateral(m, n, meu ? u : null); }
    let k, x = n.x, y = n.y; { const u = m.u, gd = Math.hypot(px(n.team, 1) - x, CY - y), meu = n.team === 0 && u && !u.off && u.r !== 'GOL' && !m.auto && m.o.cobra !== false;
      if (meu && (n.type === 'corner' && u.r !== 'ZAG' || (n.type === 'free' && gd < 34))) return arma(m, n, u);
      if (n.type === 'free' && gd < 26 && gd > 9 && Math.abs(y - CY) < 13 && (m.o.aula || Math.random() < .6)) { const l = m.ps.filter(q => q.team === n.team && q.i > 4 && !q.off && (!q.user || m.auto)).sort((a, c) => c.a.fin - a.a.fin); if (l[0]) return arma(m, n, l[0]); } }
    if (n.type === 'gk') { k = m.ps[n.team * 11]; x = px(n.team, .05); y = CY; k.dive = 0; }
    else { let bd = 1e9; for (const q of m.ps) if (q.team === n.team && q.r !== 'GOL' && !q.off && (!q.user || m.auto)) { const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; k = q; } } }
    k.x = clamp(x, .6, W - .6); k.y = clamp(y, .6, H - .6); k.vx = k.vy = 0; m.ball.x = k.x + k.d * .6; m.ball.y = k.y;
    for (const q of m.ps) if (q.team !== n.team && q.r !== 'GOL') { if (n.type === 'gk') { const e = (1 - prog(q, q.x)) * W; if (e < BOXX + 1 && Math.abs(q.y - CY) < BOXY + 1) q.x += -q.d * (BOXX + 1 - e); continue; } const d = dist(q, k); if (d < DIST) { const a = d ? DIST / d : 1; q.x = clamp(k.x + (q.x - k.x) * a, 1, W - 1); q.y = clamp(k.y + (q.y - k.y) * a, 1, H - 1); } } // no tiro de meta, adversário fora da área
    give(m, k); if (n.type === 'gk') { m.ball.tm = 1; m.ball.maos = false; k.chao = 0; k.think = .9; }
    if (n.type === 'corner') { // atacantes na área e cruzamento
      const gx = px(n.team, 1), lado = Math.sign(y - CY) || 1, u = m.u; naAreaTodos(m, n.team, k, gx, k.d, lado); if (u && !m.auto && !u.off && u.team === n.team && u !== k && (u.r === 'ZAG' || u.r === 'ATA') && Math.abs(u.x - gx) > 14) { u.x = gx - u.d * 9; u.y = CY - lado * 1.5; }
      const c = m.ps.filter(q => q.team === n.team && q !== k && !q.off && Math.abs(q.x - gx) < 16 && Math.abs(q.y - CY) < 13); if (c.length) { let w = null, bs = -9; for (const q of c) { const v = aereo(q) + rnd(0, 2.4) + (q.user && !m.auto ? m.call > 0 ? 9 : .8 : 0); if (v > bs) { bs = v; w = q; } } k.corner = w; } k.think = 1.1; m.jog = null; if (n.team === 0 && m.o.ens && !(u && !m.auto && m.call > 0)) { const [id, v] = ['primeiro', 'segundo', 'rebote'].map(q => [q, m.o.ens[q] || 0]).sort((a, c) => c[1] - a[1])[0]; if (Math.random() < v * .75) { const p = ensaia(m, k, id, gx, lado, v); if (p) { k.corner = p; emit(m, 'jogada', { id, t: v, ia: 1 }); } } }
    }
  }
  /* ---------- lateral: o jogo continua andando, a bola fica nas mãos de quem cobra e três companheiros se oferecem ---------- */
  const podeLat = m => m.u && !m.u.off && m.u.r !== 'GOL' && !m.auto && m.o.cobra !== false;
  const alcance = k => 15 + k.a.fis * .11;
  const pertoLat = (m, n) => { let k = null, bd = 1e9; for (const q of m.ps) if (q.team === n.team && q.r !== 'GOL' && !q.off && (!q.user || m.auto)) { const e = Math.hypot(q.x - n.x, q.y - n.y); if (e < bd) { bd = e; k = q; } } return k; };
  const cobraLat = (m, n) => n.team === 0 && podeLat(m) && Math.hypot(m.u.x - n.x, m.u.y - n.y) < 34 ? m.u : pertoLat(m, n);
  const corre = (k, x, y, v, dt) => { const dx = x - k.x, dy = y - k.y, d = Math.hypot(dx, dy); if (d < .2) { k.vx = k.vy = 0; return true; } const s = Math.min(v, d * 7 + 1); k.vx = dx / d * s; k.vy = dy / d * s; k.x += k.vx * dt; k.y += k.vy * dt; k.fx = dx / d; k.fy = dy / d; return false; };
  /* fases: 0 corre até a linha, 1 pega a bola do chão, 2 escolhe para quem, 3 arremessa */
  function lateral(m, n, eu) {
    const k = eu || (n.k && !n.k.off && n.k !== m.u ? n.k : pertoLat(m, n));
    const lado = n.y < CY ? 1 : -1, x = clamp(n.x, 1.5, W - 1.5), y = n.y < CY ? -1 : H + 1; Object.assign(k, { stun: 0, dive: 0, chao: 0, bote: 0 }); { const d = Math.hypot(k.x - x, k.y - y), D = 5; if (d > D) { k.x = x + (k.x - x) / d * D; k.y = y + (k.y - y) / d * D; } }
    const b = m.ball, bx = b.x, by = b.y;
    give(m, k); Object.assign(b, { x: bx, y: by, sol: 0, vx: 0, vy: 0, vz: 0 }); m.charge = m.passHold = 0; const L = m.lat = { k, eu: !!eu, t: 0, fase: 0, x, y, lado, ang: Math.atan2(lado, k.d * .8), solto: false, of: [], quer: rnd(.35, .8) };
    const vagas = [[k.d * 2, 7], [k.d * 11, 4], [-k.d * 7, 9]], l = m.ps.filter(q => q.team === n.team && q !== k && !q.off && q.r !== 'GOL' && !(q.user && !m.auto)).sort((a, b) => dist(a, k) - dist(b, k)).slice(0, 3);
    for (const v of vagas) { const p = { x: clamp(x + v[0], 2, W - 2), y: y + lado * v[1] }; l.sort((a, b) => dist(a, p) - dist(b, p)); const q = l.shift(); if (q) L.of.push({ q, ...p }); } if (eu) emit(m, 'cobra', { user: true, team: 0, tipo: 'lateral' });
  }
  function passoLat(m, dt) {
    const L = m.lat, k = L.k, b = m.ball; L.f = (L.f || 0) + dt; for (const q of m.ps) if (q !== k && !q.off && q.r !== 'GOL') { const R = q.team === k.team ? 2.4 : 3.4, e = dist(q, k); if (e < R) { const a = Math.atan2(L.lado * Math.max(.6, Math.abs(q.y - k.y)), q.x - k.x), s = Math.min(R - e, 4.5 * dt); q.x = clamp(q.x + Math.cos(a) * s, 1, W - 1); q.y = clamp(q.y + Math.sin(a) * s, .6, H - .6); } }
    if (L.fase === 0) { const g = 1 - Math.exp(-dt * 9); b.x += (L.x - b.x) * g; b.y += (L.y + L.lado * .35 - b.y) * g; b.z += -b.z * g; if (corre(k, L.x, L.y, 8, dt) || L.f > 1.6) { k.x = L.x; k.y = L.y; k.vx = k.vy = 0; L.fase = 1; L.f = 0; } return true; }
    k.vx = k.vy = 0; if (L.fase === 1) { k.fx = 0; k.fy = L.lado; if (L.f > .5) { L.fase = 2; L.f = 0; } return true; }
    if (L.fase === 3) { const u = clamp(L.f / .3, 0, 1); k.y = L.y + L.lado * .85 * u * u; if (L.f >= .29) soltaLat(m); return true; }
    return false;
  }
  /* o arco do arremesso; a tela usa a mesma conta */
  function arco(m, pot) { const L = m.lat, k = L.k, d = 5 + pot * (alcance(k) - 5); return voo(k, clamp(k.x + Math.cos(L.ang) * d, 1, W - 1), clamp(k.y + Math.sin(L.ang) * d, .6, H - .6)); }
  function voo(k, tx, ty) { const d = Math.hypot(tx - k.x, ty - k.y) || 1, t = .4 + d / 16; return { ...voa(tx - k.x, ty - k.y, .5 - 1.85, t), cv: 0, z0: 1.85, t, tx, ty }; }
  /* o que a mira mostra: segurando o arremesso, onde a bola cai; sem segurar, o companheiro que recebe */
  function miraLat(m) { const L = m.lat, q = L.alvo; if (m.charge > 0 || !q) return arco(m, m.charge || .3); return Object.assign(voo(L.k, clamp(q.x + q.vx * .45, 1, W - 1), clamp(q.y + q.vy * .45, .6, H - .6)), { q }); }
  function arremessa(m, c, q) { const L = m.lat; L.sai = { c, q: q || null, x: q && q.x, y: q && q.y }; L.fase = 3; L.f = 0; m.preso = m.presoP = true; emit(m, 'armaLat', { k: m.ps.indexOf(L.k) }); }
  function soltaLat(m) {
    const L = m.lat, k = L.k, b = m.ball; let { c, q } = L.sai; if (q) c = { tx: c.tx + q.x - L.sai.x, ty: c.ty + q.y - L.sai.y }; const d = Math.hypot(c.tx - k.x, c.ty - k.y), e = torto() * (1.12 - k.a.pas / 100) * d * .09, f = torto() * (1.12 - k.a.pas / 100) * d * .09; c = voo(k, clamp(c.tx + e, 1, W - 1), clamp(c.ty + f, .6, H - .6));
    if (!q) { let bd = 8; for (const p of m.ps) if (p.team === k.team && p !== k && !p.off && p.r !== 'GOL') { const e = Math.hypot(p.x - c.tx, p.y - c.ty); if (e < bd) { bd = e; q = p; } } }
    m.lat = null; k.y = clamp(k.y, .35, H - .35); c = voo(k, c.tx, c.ty); b.x = k.x; b.y = k.y; kick(m, k, c.vx, c.vy, c.vz, 'lateral'); b.z = 1.85; b.lat = 1; k.cd = .6; b.target = q || null; if (q) q.wait = 2.5; if (L.eu) { m.st.passes++; m.preso = m.presoP = true; m.charge = m.passHold = 0; }
  }
  function lateralIA(m, dt) { if (passoLat(m, dt)) return; const L = m.lat, k = L.k; L.t += dt; k.vx = k.vy = 0; if (L.t < L.quer) return; const op = m.ps.filter(q => q.team === k.team && q !== k && !q.off && q.r !== 'GOL' && dist(q, k) > 3 && dist(q, k) < alcance(k)).map(q => [q, Math.min(near(m, q, 1 - q.team).d, 6) + prog(q, q.x) * 4 - dist(q, k) * .08 + (q.user && !m.auto && m.call > 0 ? 5 : 0)]).sort((a, b) => b[1] - a[1]); const q = op[0] && op[0][0], c = q ? voo(k, q.x + q.vx * .5, q.y + q.vy * .5) : voo(k, k.x + k.d * 9, k.y + L.lado * 5); arremessa(m, c, q); }
  function quemLat(m, ang) { const k = m.lat.k, fx = Math.cos(ang), fy = Math.sin(ang); let q = null, bs = -1e9; for (const c of m.ps) if (c.team === k.team && c !== k && !c.off && c.r !== 'GOL') { const d = dist(c, k); if (d < 3.5 || d > alcance(k)) continue; const s = ((c.x - k.x) * fx + (c.y - k.y) * fy) / d * 3 - d * .03 + (c === m.lat.alvo ? .12 : 0); if (s > bs) { bs = s; q = c; } } return q; }
  function lateralEu(m, inp, dt) {
    const L = m.lat, k = L.k, ix = inp.x || 0, iy = inp.y || 0; L.t += dt; k.vx = k.vy = 0; const ocupa = L.fase !== 2, tx = ix, ty = iy; if (L.fase < 3 && Math.hypot(tx, ty) > .25) { let a = Math.atan2(ty, tx), e = Math.atan2(Math.sin(a - L.ang), Math.cos(a - L.ang)); L.ang += clamp(e, -dt * 3.4, dt * 3.4); }
    { const c = L.lado * Math.PI / 2, e = clamp(Math.atan2(Math.sin(L.ang - c), Math.cos(L.ang - c)), -1.42, 1.42); L.ang = c + e; } if (passoLat(m, dt) || ocupa) { if (m.lat) L.t = 0; return lembra(m, inp); } k.fx = Math.cos(L.ang); k.fy = Math.sin(L.ang); L.alvo = quemLat(m, L.ang);
    if (!L.solto) { if (!inp.shoot && !inp.lob && !inp.pass && !inp.through && !inp.skill) L.solto = true; return lembra(m, inp); }
    if (inp.skill || L.t > 11) { const b = m.ball; lembra(m, inp); m.lat = null; m.charge = 0; b.owner = null; b.target = null; emit(m, 'deixou', {}); return lateral(m, { type: 'throw', team: k.team, x: L.x, y: L.lado > 0 ? 0 : H }, null); }
    if (inp.shoot || inp.lob) m.charge = Math.min(1, m.charge + dt * 1.15); else if (m.charge > 0) { const c = arco(m, m.charge); lembra(m, inp); return arremessa(m, c); }
    if ((inp.pass && !m.prev.pass || inp.through && !m.prev.through) && !m.charge) { const q = L.alvo; if (q) { const f = inp.through ? .9 : .45, c = voo(k, clamp(q.x + q.vx * f + (inp.through ? q.d * 4 : 0), 1, W - 1), clamp(q.y + q.vy * f, .6, H - .6)); lembra(m, inp); return arremessa(m, c, q); } }
    lembra(m, inp);
  }
  /* ---------- bola parada: falta com barreira ou escanteio, com mira, força e efeito ---------- */
  function arma(m, n, k) {
    const b = m.ball, d = k.d, gx = px(n.team, 1), x = clamp(n.x, .5, W - .5), y = clamp(n.y, .5, H - .5), gd = Math.hypot(gx - x, CY - y) || 1, dx = (gx - x) / gd, dy = (CY - y) / gd, lado = Math.sign(y - CY) || 1, falta = n.type === 'free';
    for (const q of m.ps) { q.vx = q.vy = 0; q.stun = q.cd = q.dive = q.chao = q.bote = 0; q.wait = 0; q.pulo = 0; q.corner = null; }
    const de = m.ps.filter(q => q.team !== n.team && !q.off && q.r !== 'GOL' && (!q.user || m.auto)), at = m.ps.filter(q => q.team === n.team && !q.off && q.r !== 'GOL' && q !== k && (!q.user || m.auto)), kp = m.ps[(1 - n.team) * 11], wall = [];
    if (falta) {
      const nb = gd < 21 ? 4 : gd < 27 ? 3 : 2, ty = CY + lado * GOAL * .5, L = Math.hypot(gx - x, ty - y) || 1, ux = (gx - x) / L, uy = (ty - y) / L, R = Math.min(DIST, gd * .55); de.filter(q => q.i > 4).slice(0, nb).forEach((q, i) => { const o = (i - (nb - 1) / 2) * .82; q.x = clamp(x + ux * R - uy * o, .4, W - .4); q.y = clamp(y + uy * R + ux * o, .4, H - .4); wall.push(q); });
      const F = clamp(gd * .5, 5, 12), vaga = i => { const t = 1 - F / Math.max(Math.abs(gx - x), F + .1), cy = y + (CY - y) * t; const o = (i % 2 ? 1 : -1) * (5.4 + (i >> 1) * 2.5); return clamp(cy + o, CY - 16, CY + 16); };
      at.filter(q => q.i > 4).forEach((q, i) => { q.x = gx - d * (F + rnd(.3, 1.6)); q.y = vaga(i); }); de.filter(q => !wall.includes(q)).forEach((q, i) => { if (i < 6) { q.x = gx - d * (F - rnd(0, .8)); q.y = vaga(i) + rnd(-1.2, 1.2); } });
      kp.x = px(kp.team, .012); kp.y = CY - lado * .9;
    } else {
      naAreaTodos(m, n.team, k, gx, d, lado); kp.x = px(kp.team, .016); kp.y = CY + lado * .4;
    }
    for (const q of m.ps) if (q.team !== n.team && q !== kp && !wall.includes(q)) { const e = Math.hypot(q.x - x, q.y - y); if (e < DIST) { const a = e > .01 ? DIST / e : 1; q.x = clamp(x + (q.x - x) * a, 1, W - 1); q.y = clamp(y + (q.y - y) * a, 1, H - 1); } }
    k.x = clamp(x - dx * .85, .3, W - .3); k.y = clamp(y - dy * .85, .3, H - .3); give(m, k); k.fx = dx; k.fy = dy; Object.assign(b, { x, y, z: 0, maos: false }); m.charge = m.passHold = 0; m.mode = 'bp'; m.taker = k; embalo(m, 0);
    m.jog = null; m.bp = { tipo: falta ? 'falta' : 'escanteio', gd, gx, t: 0, wall, ef: 0, est: 'curva', ay: -lado * 2.6, az: 1.7, tx: gx - d * 8, ty: CY - lado * 1.5, wy: 0, wz: 0, gol: falta && gd < 30 && Math.abs(gx - x) > 5, solto: false, podeGol: falta && Math.abs(gx - x) > 5 }; emit(m, 'cobra', { user: k === m.u && !m.auto, team: k.team, tipo: m.bp.tipo });
  }
  /* jogada ensaiada: muda quem ataca a bola e quanto a marcação se perde. t: 0 a 1, o quanto o time treinou */
  const JOG = ['livre', 'curta', 'primeiro', 'segundo', 'rebote'];
  function ensaia(m, k, id, gx, lado, t) {
    const d = k.d, cand = m.ps.filter(q => q.team === k.team && q !== k && !q.off && q.r !== 'GOL' && (!q.user || m.auto)), de = m.ps.filter(q => q.team !== k.team && !q.off && q.r !== 'GOL' && (!q.user || m.auto) && !(m.bp && m.bp.wall.includes(q))); if (!cand.length) return null;
    const p = id === 'rebote' ? cand.filter(q => q.r !== 'ZAG').sort((a, c) => c.a.fin - a.a.fin)[0] || cand[0] : cand.sort((a, c) => aereo(c) - aereo(a))[0], [tx, ty, rx, ry] = id === 'primeiro' ? [gx - d * 7, CY + lado * 3.2, 3, -1] : id === 'segundo' ? [gx - d * 7.6, CY - lado * 4, 3.4, 1] : [gx - d * 17, CY + lado * 1.6, 3, -1];
    p.sx = tx; p.sy = ty; p.x = clamp(tx - d * rx, 1, W - 1); p.y = ty + lado * ry; const perto = de.map(q => [q, Math.hypot((q.sx ?? q.x) - tx, (q.sy ?? q.y) - ty)]).sort((a, c) => a[1] - c[1]), livre = 1 + (id === 'rebote' ? 2.6 : 1.3) * t;
    for (const [q, e] of perto) { if (e > livre + 1.2) continue; /* a marcação chega depois: fica do lado errado da corrida */ const y = ty + (id === 'primeiro' ? -lado : lado) * livre * .8, x = id === 'rebote' ? tx + d * (livre + 1.6) : tx - d * livre * .45; q.sx = x + rnd(-.4, .4); q.sy = y + rnd(-.6, .6); q.x = q.sx - d * (id === 'rebote' ? -1 : 2); q.y = q.sy; }
    m.jog = { p, b: .25 + (id === 'rebote' ? 1.3 : id === 'primeiro' ? 1 : .55) * t, t: m.t, v: t, preso: Math.random() < .3 + .22 * t, id }; m.area = Math.max(m.area || 0, 2.6); return p;
  }
  function jogada(m, id) {
    const B = m.bp, k = m.taker, t = (m.o.ens && m.o.ens[id]) || 0, b = m.ball, lado = Math.sign(b.y - CY) || 1, d = k.d; if (!B || B.tipo === 'penalti') return; if (B.base) B.base.forEach(([q, x, y, sx, sy]) => { q.x = x; q.y = y; q.sx = sx; q.sy = sy; }); else B.base = m.ps.map(q => [q, q.x, q.y, q.sx, q.sy]);
    B.jog = id; B.curto = null; m.jog = null; B.gol = false; m.charge = 0;
    if (id === 'curta') { const q = m.ps.filter(q => q.team === k.team && q !== k && !q.off && q.r !== 'GOL' && (!q.user || m.auto)).sort((a, c) => (c.a.pas + c.a.dri) - (a.a.pas + a.a.dri))[0]; if (!q) return; const L = 6.5; q.x = clamp(b.x - d * L * .72, 1, W - 1); q.y = clamp(b.y - lado * L * .7, 1.5, H - 1.5); q.sx = q.sy = null; const f = 4.5 + 5 * t; for (const o of m.ps) if (o.team !== k.team && o.r !== 'GOL' && !B.wall.includes(o)) { const e = dist(o, q); if (e < f) { const a = e > .1 ? f / e : 1; o.x = clamp(q.x + (o.x - q.x) * a, 1, W - 1); o.y = clamp(q.y + (o.y - q.y) * a, 1, H - 1); } } B.curto = q; B.tx = q.x; B.ty = q.y; }
    else if (id !== 'livre') { const p = ensaia(m, k, id, B.gx, lado, t); if (p) { B.tx = p.sx; B.ty = p.sy; } } m.ev.push({ type: 'jogada', id, t });
  }
  const trocaJog = (m, n = 1) => jogada(m, JOG[((m.bp.gol ? 0 : JOG.indexOf(m.bp.jog || 'livre')) + n + JOG.length) % JOG.length]);
  /* jeitos de bater. v: velocidade; g: queda extra; cv: curva; z: ponto ideal da barra; w: folga no ponto ideal */
  const BATE = {
    curva: { n: 'Curva', d: 'contorna a barreira', v: 20.5, g: 8, cv: 1, z: .58, w: 1 }, folha: { n: 'Folha seca', d: 'sobe e cai atrás da barreira', v: 20, g: 11, cv: 0, z: .66, w: .85 },
    forte: { n: 'Bomba', d: 'rápida, pode furar a barreira', v: 30, g: 0, cv: 0, z: .8, w: .8 }, rasteira: { n: 'Rasteira', d: 'por baixo, se a barreira pular', v: 25, g: 0, cv: 0, z: .5, w: 1 },
    colocada: { n: 'Colocada', d: 'mais precisa', v: 21, g: 0, cv: 0, z: .55, w: 1.25 }, bomba: { n: 'Forte', d: 'mais difícil de pegar', v: 29, g: 0, cv: 0, z: .75, w: .8 }, cavadinha: { n: 'Cavadinha', d: 'no meio, se o goleiro pular', v: 11, g: 0, cv: 0, z: .4, w: 1.1 }
  }, JFALTA = ['curva', 'folha', 'forte', 'rasteira'], JPEN = ['colocada', 'bomba', 'cavadinha'];
  /* faixa verde da barra: soltar dentro dela manda a bola onde você mirou */
  const zona = m => { const B = m.bp, J = BATE[B.est], f = m.taker.a.fin / 100; return [J.z, clamp((.055 + .1 * f) * J.w * (tl(m, m.taker, 'parada') ? 1.35 : 1) * (1 - .25 * m.nervo), .05, .2)]; };
  /* o caminho que a cobrança faz; a tela usa a mesma conta para desenhar a prévia */
  function caminho(m, pot, e = {}) {
    const B = m.bp, b = m.ball, k = m.taker, a = e.a || 0, c = e.b || 0; let ty, tz, tx, t, cv, qd = 0;
    if (B.gol) {
      const f = k.a.fin / 100, J = BATE[B.est], ras = B.est === 'rasteira', cav = B.est === 'cavadinha'; tx = B.gx; ty = CY + (cav ? clamp(B.ay, -.9, .9) : B.ay) + B.wy + a; tz = ras ? .1 : Math.max(.1, (cav ? 1.1 : B.az) + B.wz + c); t = Math.hypot(tx - b.x, ty - b.y) / ((J.v + f * 3 + (ras ? Math.max(0, B.gd - 18) * .9 : 0)) * (e.v || 1)); qd = J.g; cv = 0;
      if (J.cv && B.wall.length) { const w = B.wall.reduce((q, p) => [q[0] + p.x / B.wall.length, q[1] + p.y / B.wall.length], [0, 0]), u = clamp((w[0] - b.x) / ((tx - b.x) || 1), 0, 1), reto = b.y + (ty - b.y) * u - w[1], C = 11 + 9 * f, des = .5 * C * t * t * u * (1 - u); cv = Math.abs(reto - des) > Math.abs(reto + des) ? C : -C; }
      if (ras) return { vx: (tx - b.x) / t, vy: (ty - b.y) / t, vz: 0, cv: 0, qd: 0, z0: 0, t, tx, ty, tz };
    } else { const f = k.a.pas / 100, L = Math.hypot(B.tx - b.x, B.ty - b.y); tx = B.tx + B.wy * 1.5 + c; ty = B.ty + B.wz * 1.5 + a; tz = m.jog ? m.jog.id === 'rebote' ? .7 : 1.95 : 1.1; t = 1.25 - pot * .75 + L / 46; cv = B.ef * k.d * (3 + 6 * f); }
    return { ...voa(tx - b.x, ty - b.y, tz - .1, t, cv, G + qd), cv, qd, z0: .1, t, tx, ty, tz };
  }
  /* pênalti: o goleiro escolhe um lado na batida. Se errar o lado, é gol; se acertar, depende de quão no canto foi a bola */
  function escolheLado(m, kp, ty, tz, o = {}) {
    if (kp === m.u && !m.auto) return null; const s = kp.a.def / 100, y = ty - CY, l = Math.abs(y) < 1.2 ? 0 : Math.sign(y), acerta = Math.random() < (l ? .34 + s * .22 : o.cav ? .16 : .3), lado = acerta ? l : l ? (Math.random() < .3 ? 0 : -l) : Math.random() < .5 ? 1 : -1, canto = clamp((Math.abs(y) - 1.2) / (GOAL - 1.2), 0, 1);
    return { lado, pega: acerta && Math.random() < (l ? clamp(.56 + s * .5 - canto * .78 - (tz > 1.7 ? .14 : 0) + (o.mais || 0), .05, .9) : .92) };
  }
  function bate(m, pot) {
    const B = m.bp, b = m.ball, k = m.taker, eu = k === m.u && !m.auto, f = k.a[B.gol ? 'fin' : 'pas'] / 100, j = (1.12 - f) * (1 - .1 * (k.fo || 0)) * (eu ? 1 + m.nervo * .5 : 1.15) * (1 + .1 * CH) * (pot > .9 ? 1.9 : 1) * (tl(m, k, 'parada') ? .75 : 1), pen = B.tipo === 'penalti'; let q, ex = 0, dev = 0;
    if (B.gol) { if (eu) { const [z, w] = zona(m); dev = pot - z; ex = Math.max(0, Math.abs(dev) - w); } else { ex = Math.max(0, rnd(-.3, .4) * (1.15 - f)); dev = rnd(-1, 1); } const kf = (pen ? .3 : .42) * (1.15 - f) * (1 + .15 * CH), lad = pen ? 7.6 : 8; q = caminho(m, pot, { a: torto() * (kf + ex * lad), b: torto() * kf * .6 + (dev > 0 ? ex * (pen ? 9 : 8.5) : -ex * 1.6), v: dev < 0 ? 1 - Math.min(.35, ex * .7) : 1 }); }
    else { const e = m.jog ? 4 - 1.6 * m.jog.v : 4; q = caminho(m, pot, { a: torto() * j * e, b: torto() * j * e }); }
    if (B.curto && !B.gol && !B.curto.off) { m.mode = 'play'; m.bp = null; m.charge = m.passHold = 0; m.preso = m.presoP = true; return pass(m, k, B.curto); }
    m.mode = 'play'; m.bp = null; m.charge = m.passHold = 0; m.preso = m.presoP = true; const x = b.x, y = b.y; kick(m, k, q.vx, q.vy, q.vz, B.est === 'cavadinha' ? 'cavadinha' : B.tipo); b.x = x; b.y = y; b.cv = q.cv; b.qd = q.qd; b.gi = q.qd ? 1 : B.est === 'cavadinha' ? -.7 : 0; k.cd = .7;
    if (B.gol) {
      const on = Math.abs(q.ty - CY) < GOAL && q.tz < BAR, bom = ex === 0, kp = m.ps[(1 - k.team) * 11]; b.shot = { p: k, on, tried: false, t: 0, bom, est: B.est, leit: torto() * (1 + f * .6), falta: bom ? .2 + f * .16 + (B.est === 'forte' ? .1 : 0) : -.12, atraso: bom ? .1 : 0, pen: pen ? escolheLado(m, kp, q.ty, q.tz, { cav: B.est === 'cavadinha', mais: (B.est === 'bomba' ? -.14 : .02) + (bom ? 0 : .12) }) : null, pk: pen };
      if (B.wall.length) { const pula = Math.random() < (m.raste ? .4 : .86); b.barr = { t: .75, l: B.wall, pula }; for (const w of B.wall) { w.cd = .6; w.pulo = pula ? .5 : 0; } if (eu && B.est === 'rasteira') m.raste = 1; }
      if (eu) { m.st.shots++; if (on) { m.st.sot++; rate(m, .15); } else rate(m, -.04); emit(m, 'batida', { bom, dev: bom ? 0 : dev, est: B.est }); } emit(m, 'shot', { team: k.team, user: eu, on });
    } else { let c = null, bd = 10; for (const p of m.ps) if (p.team === k.team && p !== k && !p.off && p.r !== 'GOL') { const e = Math.hypot(p.x - q.tx, p.y - q.ty); if (e < bd) { bd = e; c = p; } } b.target = c; if (c) c.wait = 2.5; if (eu) m.st.passes++; }
  }
  /* o usuário não quis bater (ou demorou): um companheiro cobra e ele entra na área */
  function deixa(m) {
    const B = m.bp, u = m.taker, b = m.ball, x = b.x, y = b.y; let k = null, bd = 1e9; for (const q of m.ps) if (q.team === u.team && q !== u && !q.off && q.r !== 'GOL') { const d = Math.hypot(q.x - x, q.y - y) - (q.i === 6 || q.i === 7 ? 12 : 0); if (d < bd) { bd = d; k = q; } } if (!k) return bate(m, .5);
    const ox = u.x, oy = u.y; u.x = B.gx - u.d * (B.tipo === 'falta' ? clamp(B.gd * .5, 5, 12) + 1.6 : 9); u.y = CY + (Math.sign(CY - y) || 1) * 2.5; k.x = ox; k.y = oy; k.fx = u.fx; k.fy = u.fy; emit(m, 'deixou', {}); give(m, k); Object.assign(b, { x, y }); m.taker = k; m.charge = 0; B.t = .3; B.ia = 1; if (B.tipo === 'escanteio') B.quer = u;
  }
  const trocaJeito = (m, n = 1) => { const l = m.bp.tipo === 'penalti' ? JPEN : JFALTA; m.bp.est = l[(l.indexOf(m.bp.est) + n + l.length) % l.length]; m.ev.push({ type: 'jeito', est: m.bp.est }); };
  function parada(m, dt, inp) {
    const B = m.bp, k = m.taker, u = m.u, b = m.ball; B.t += dt; const eu = k === u && !m.auto, kb = m.ps[(1 - k.team) * 11]; if (kb === u && !m.auto) kb.y = clamp(kb.y + (inp.y || 0) * dt * 3, CY - 3, CY + 3);
    if (!eu) { if (B.t > 1.6) { if (B.gol) { const l = Math.random() < .5 ? -1 : 1; B.ay = l * GOAL * rnd(.5, .92); B.az = rnd(.6, 2.1); B.est = B.tipo === 'penalti' ? 'colocada' : ['curva', 'curva', 'folha', 'forte'][Math.floor(rnd(4))]; } else { const q = B.quer || m.ps.filter(p => p.team === k.team && p !== k && !p.off && p.r !== 'GOL' && Math.abs(p.x - B.gx) < 15)[Math.floor(rnd(4))]; if (q) { B.tx = q.x; B.ty = q.y; } B.ef = rnd(-.8, .8); } bate(m, rnd(.35, .8)); } lembra(m, inp); return; }
    const ix = clamp(inp.x || 0, -1, 1), iy = clamp(inp.y || 0, -1, 1), at = B.gol || m.o.ens ? inp.shoot : inp.shoot || inp.lob; if (!B.solto) { if (!inp.shoot && !inp.lob && !inp.pass && !inp.through) B.solto = true; return lembra(m, inp); }
    /* a mira balança mais com pressão, pouco atributo e quanto mais você segura */
    const f = k.a[B.gol ? 'fin' : 'pas'] / 100, amp = (.14 + m.nervo * .85) * (1.15 - f) * (1 + m.charge * .8) * (tl(m, k, 'parada') ? .55 : 1); B.wy = (Math.sin(B.t * 2.9) + Math.sin(B.t * 4.7 + 1)) * .62 * amp * (B.gol ? .3 : 1); B.wz = (Math.sin(B.t * 3.7 + 2) + Math.sin(B.t * 5.9)) * .34 * amp * (B.gol ? .3 : 1);
    if (B.gol) { B.ay = clamp(B.ay + ix * dt * 5, -GOAL - .3, GOAL + .3); B.az = clamp(B.az - iy * dt * 2.4, .15, BAR + .2); } else { B.tx = clamp(B.tx + ix * dt * 13, B.gx - 22, B.gx - 1.2); B.ty = clamp(B.ty + iy * dt * 13, CY - 16, CY + 16); }
    const novo = a => inp[a] && !m.prev[a], pen = B.tipo === 'penalti';
    if (B.gol) { const n = (novo('mod2') ? 1 : 0) - (novo('mod1') ? 1 : 0) + (!m.prev.rs && Math.abs(inp.rx || 0) > .6 ? Math.sign(inp.rx) : 0); if (n && !m.charge) trocaJeito(m, n); } else B.ef = clamp(B.ef + ((inp.mod2 ? 1 : 0) - (inp.mod1 ? 1 : 0) + (Math.abs(inp.rx || 0) > .25 ? inp.rx : 0)) * dt * 1.7, -1, 1); if (m.o.ens && !pen && !m.o.aula && !m.charge && novo('lob')) trocaJog(m); if (B.podeGol && !m.o.aula && novo('through')) { B.gol = !B.gol; m.charge = 0; }
    if (inp.skill && !B.sk && !pen && !m.o.aula) { lembra(m, inp); return deixa(m); } B.sk = inp.skill;
    if (at) m.charge = Math.min(1, m.charge + dt * (B.gol ? .82 : .95)); else if (m.charge > 0) { const c = m.charge; lembra(m, inp); return bate(m, c); }
    if (novo('pass') && !m.charge && !pen) { const q = mira(m, k, B.gol ? k.fx : B.tx - k.x, B.gol ? k.fy : B.ty - k.y, 10) || near(m, k, 0).p; if (q) { m.mode = 'play'; m.bp = null; m.presoP = true; lembra(m, inp); return pass(m, k, q); } }
    lembra(m, inp); if (B.t > (pen ? 12 : 16) && !m.o.aula) { if (pen) return bate(m, m.charge || .3); m.charge = 0; deixa(m); }
  }
  /* gol nos minutos finais: a partir dos 85 (ou dos 115 na prorrogação). Diz o que ele fez com o placar */
  function tardio(l, i = (l || []).length - 1) {
    const q = l && l[i]; if (!q) return null; const n = parseInt(q.m, 10); if (!(n >= 85 && n <= 90 || n >= 115)) return null; let d = 0, atras = false;
    for (let j = 0; j <= i; j++) { if (d < 0) atras = true; d += l[j].t === q.t ? 1 : -1; } return { t: q.t, m: q.m, k: d === 0 ? 'empate' : d === 1 ? atras ? 'virada' : 'vitoria' : 'fim' };
  }
  function goal(m, team) {
    if (m.o.aula) { if (m.o.aula === 2) emit(m, 'gol2', { team }); return restart(m, 'kick', 0, W / 2, CY); } if (m.serie) return fimCob(m, team === m.serie.vez);
    const b = m.ball, sc = b.shot ? b.shot.p : b.last, own = sc && sc.team !== team, R = m.o.var !== false && !own && b.recv && b.recv.team === team && Math.abs(b.recv.g) < BAND ? b.recv : null, antes = R && { r: m.rating, g: m.st.goals, a: m.st.assists, d: m.duelo && [...m.duelo] }; m.score[team]++;
    let who = !own && sc ? (sc.user ? 'user' : sc.rafa ? 'rafa' : 'other') : 'own';
    if (who === 'user') { m.st.goals++; rate(m, 1); ponto(m, true, 'gol', 2); } if (!own && sc && sc.rv) ponto(m, false, 'gol', 2); const as = who !== 'user' && m.assist && m.assist === m.u && team === 0; if (as) { m.st.assists++; rate(m, .75); }
    if (m.u) rate(m, team ? (m.u.r === 'GOL' ? -.38 : DEF.includes(m.u.r) || m.u.r === 'VOL' ? -.22 : -.12) : .1);
    const autor = sc ? (sc.user ? '@' : sc.rafa ? '#' : sc.rv ? '!' : sc.nome || '') : ''; (m.gols = m.gols || []).push({ t: team, n: autor, m: minuto(m), c: own ? 1 : 0 }); emit(m, 'goal', { team, who, assist: as, num: sc && sc.num, nome: own ? '' : autor, k: sc ? m.ps.indexOf(sc) : -1 }); parou(m, 1); restart(m, 'kick', 1 - team, b.x, b.y); m.timer = 2.2; m.celebrate = team === 0 && who === 'user';
    if (R) m.var = { tipo: 'gol', fase: 0, ok: R.g <= 0, porque: 'linha', g: R.g, L: R.L, k: R.k, em: R.em, foto: R.foto, team, d: team ? -1 : 1, desfaz() { m.score[team]--; m.gols.pop(); m.rating = antes.r; m.st.goals = antes.g; m.st.assists = antes.a; if (antes.d) m.duelo = antes.d; const q = R.foto[R.k]; m.next = { type: 'free', team: 1 - team, x: q.x, y: q.y }; } }; b.recv = b.imp = null;
  }

  const lembra = (m, i) => { m.prev = { shoot: i.shoot, pass: i.pass, lob: i.lob, through: i.through, mod1: i.mod1, mod2: i.mod2, rs: Math.hypot(i.rx || 0, i.ry || 0) > .6 }; };
  /* ras: dois toques no chute; fora: segurando o botão de proteger, com a parte de fora do pé */
  const jeito = m => { const a = m.m1 > 0, b = m.m2 > 0, ras = !!m.ras && !(a && !b); return { ras, col: b && !a && !ras, cav: a && !b, forte: a && b && !ras, fora: m.m3 > 0 && !a && !b && !ras }; };
  const nomeJeito = m => { const j = jeito(m); return j.ras ? 'rasteiro' : j.col ? 'colocado' : j.cav ? 'cavadinha' : j.forte ? 'bomba' : j.fora ? 'fatiado' : 'chute'; };
  /* o que você fez sem a bola, em segundos: é por aqui que o treinador sabe se a função foi cumprida */
  function tatica(m, u, b, s) {
    const T = m.st.tat, o = b.owner, y = Math.abs(u.y - CY); if (o === u) { m.seg = (m.seg || 0) + s; m.solta = m.seg < 2.2; } else if (o) { m.seg = 0; if (o.team) m.solta = false; } if (!o) return;
    if (o.team) { if (b.maos) return; if (b.x > W * .5) { if (dist(u, b) < 8) T.press += s; } else { if (u.x < b.x + 2) T.volta += s; if (u.x < b.x + 2 && y < 11 && u.x > 9) T.meio += s; } }
    else { if (o !== u && y > H / 2 - 12) T.abre += s; if (b.x > W * .5 && u.x > W - BOXX - 4 && y < BOXY + 2) T.area += s; if (b.x > W * .4 && u.x < W * .5) T.linha += s; if (u.r === 'GOL' && u.x > 9) T.adianta += s; }
  }

  function update(m, dt, inp = {}) {
    if (m.over) return; clima(m); m.t += dt; relogio(m, dt); const b = m.ball, u = m.u;
    if (m.call > 0) m.call -= dt; if (m.sug > 0) m.sug -= dt; m.m1 = inp.mod1 ? .16 : Math.max(0, (m.m1 || 0) - dt); m.m2 = inp.mod2 ? .16 : Math.max(0, (m.m2 || 0) - dt); m.m3 = inp.shield ? .16 : Math.max(0, (m.m3 || 0) - dt);
    for (const k of ['corrida', 'tabela']) if (m[k] && (m[k].t -= dt) <= 0) m[k] = null; if (b.livre && (b.livre.t -= dt) <= 0) b.livre = null;
    if (m.mode === 'wait' && m.next && m.next.type === 'throw' && inp.pass && !(m.prev && m.prev.pass)) m.pedeLat = 1; if (m.mode === 'wait' || m.mode === 'dead') {
      sobra(m, dt); if ((m.timer -= dt) <= 0) { m.celebrate = false; if (m.mode === 'wait') m.var ? passoVar(m) : m.serie ? proxCob(m) : recomeca(m); else m.mode = 'play'; }
      lembra(m, inp); if (m.mode !== 'play' && m.mode !== 'pen') return;
    }
    if (m.mode === 'pen') {
      const k = m.taker; m.timer -= dt; const kb = m.ps[(1 - k.team) * 11]; if (kb !== m.u || m.auto) kb.y = CY + Math.sin(m.t * 5) * .7; kb.x = px(kb.team, .008); if (kb === m.u && !m.auto) { kb.y = clamp(kb.y + (inp.y || 0) * dt * 3, CY - 1.6, CY + 1.6); m.prev = { shoot: true }; } b.x = k.x + k.d * .9; b.y = k.y;
      if (m.timer <= 0) { const cav = Math.random() < .06, f = k.a.fin / 100, ty = CY + (cav ? rnd(-.6, .6) : (Math.random() < .5 ? -1 : 1) * GOAL * rnd(.3, .9) + torto() * (1.15 - f) * 1.4), tz = cav ? 1.1 : Math.max(.1, rnd(.2, 1.7) + torto() * (1.1 - f)), t = 11 / (cav ? 11 : rnd(21, 27)); { const q = voa(px(k.team, 1) - b.x, ty - b.y, tz - .1, t); kick(m, k, q.vx, q.vy, q.vz, cav ? 'cavadinha' : 'chute'); } const on = Math.abs(ty - CY) < GOAL && tz < BAR; b.shot = { p: k, on, tried: false, t: 0, cav, leit: torto(), pen: escolheLado(m, kb, ty, tz, { cav }), pk: true }; if (k === u) { m.st.shots++; if (on) m.st.sot++; } emit(m, 'shot', { team: k.team, user: false, on }); m.mode = 'play'; }
      return;
    }
    if (m.mode === 'bp') return parada(m, dt, inp); if (m.serie) return jogaCob(m, dt, inp);
    m.min += dt * 90 / m.dur; embalo(m, dt); if (u && !u.off) tatica(m, u, b, dt * 180 / m.dur);
    if (m.vant && vantagem(m, dt)) return; if (venceu(m) && podeApitar(m)) return apita(m);

    // quem persegue a bola em cada time
    const fx = clamp(b.x + b.vx * .45, 0, W), fy = clamp(b.y + b.vy * .45, 0, H), f = { x: fx, y: fy }, own = b.owner;
    const chase = [null, null], cover = [null, null], alvoB = own ? null : new Map();
    for (let t = 0; t < 2; t++) {
      if (own && (own.team === t || b.maos)) continue;
      const l = m.ps.filter(q => q.team === t && q.r !== 'GOL' && !q.off && q.stun <= 0 && (!q.user || m.auto)).sort((a, c) => dist(a, f) - dist(c, f)); if (!own) { const c = l.slice(0, 5); c.forEach(q => alvoB.set(q, corta(q, b))); c.sort((a, d) => alvoB.get(a).t - alvoB.get(d).t); l.splice(0, c.length, ...c); } if (t && own && own === u && m.rv && m.rv.gruda) { const i = l.indexOf(m.rv); if (i > 0 && dist(m.rv, own) < 8) { l.splice(i, 1); l.unshift(m.rv); } } chase[t] = l[0]; cover[t] = l[1];
      if (!own && b.target && b.target.team === t) { chase[t] = b.target.user && !m.auto && b.target.wait > 0 ? null : b.target; cover[t] = null; if (chase[t]) alvoB.set(chase[t], corta(chase[t], b)); }
    }
    if (m.area > 0 && !own) m.area -= dt; if (own && !own.corner && m.area > 0) m.area = 0; const Q = queda(b); if (Q) for (const t of [0, 1]) { const l = m.ps.filter(p => p.team === t && !p.off && p.r !== 'GOL' && dist(p, Q) < (m.area > 0 ? 7 : 5)).sort((a, c) => dist(a, Q) - aereo(a) * .9 - dist(c, Q) + aereo(c) * .9); l.forEach((p, i) => p.sobe = i < (m.area > 0 ? 3 : 1) ? m.t : 0); }
    const lines = [offLine(m, 0), offLine(m, 1)]; if (m.poss !== m.po) { m.po = m.poss; m.virou = m.t; m.leT = 0; } m.chT = [0, 1].map(t => alvoB && chase[t] && alvoB.get(chase[t]) ? alvoB.get(chase[t]).t : 9);
    if ((m.leT = (m.leT || 0) - dt) <= 0) { m.leT = .1; m.lin = m.lin || [.2, .2]; const t = m.poss; ataca(m, t, lines[t]); defende(m, 1 - t, chase[1 - t], cover[1 - t]); for (const p of m.ps) if (p.team === t) p.mk = null; else { p.at = null; p.corT = 0; } }
    for (const p of m.ps) {
      if (p.off) { p.x += (W / 2 - p.x) * dt; p.y += (H + 6 - p.y) * dt; continue; }
      if (p !== own && p.bat) p.bat = null; if (p !== chase[p.team]) p.cont = 0; if (p.bt > 0) p.bt -= dt; if (p.stun > 0) p.stun -= dt; if (p.cd > 0) p.cd -= dt; if (p.wait > 0) p.wait -= dt;
      if (m.lat && p === m.lat.k) { if (m.lat.eu) lateralEu(m, inp, dt); else lateralIA(m, dt); continue; }
      if (p === u && !m.auto) { control(m, p, inp, dt); continue; }
      if (p === own) { if (p.corner) { p.think -= dt; move(p, 0, 0, 0, dt); if (p.think < 0) { const c = p.corner; p.corner = null; m.area = 2.4; pass(m, p, { x: c.user ? c.x : c.sx ?? c.x, y: c.user ? c.y : c.sy ?? c.y, vx: 0, vy: 0, d: c.d }, { loft: 1 }); b.target = c; c.wait = 2.5; } continue; } aiBall(m, p, dt); continue; }
      if (p.r === 'GOL') { keeper(m, p, dt); continue; }
      if (Q && (p.sobe === m.t || p === chase[p.team] || p === b.target)) { goTo(p, Q.x + (p.team === 0 ? -.2 : .2), Q.y, 1.08, dt); continue; } if (m.area > 0 && p.sx != null && (!own || own.corner) && Math.hypot(p.sx - p.x, p.sy - p.y) < 14) { goTo(p, p.sx, p.sy, own ? .25 : .8, dt); continue; }
      if (m.lat) { const o = p.team === m.lat.k.team ? m.lat.of.find(a => a.q === p) : null; if (o) { goTo(p, o.x + Math.sin(m.t * 1.7 + p.run * 6) * 2.2, o.y + Math.cos(m.t * 1.3 + p.run * 5) * 1.4, .8, dt); continue; } if (p === chase[p.team] || p === cover[p.team]) { const a = m.lat.of[p === chase[p.team] ? 0 : 1]; if (a) { goTo(p, a.q.x + a.q.d * 2.2, a.q.y + m.lat.lado * 2.4, .8, dt); continue; } } }
      if (p === chase[p.team] || (p === cover[0] && m.pressao && own) || (own && p === cover[p.team] && own !== u && m.t - m.virou < 2.4 && dist(p, own) < 8)) { /* perdeu a bola: o segundo também aperta */
        if (own) { const gx = px(p.team, 0), g = Math.hypot(gx - own.x, CY - own.y) || 1, cv = cover[p.team], k = Math.min(1, dist(p, own) / 8);
          /* sozinho e longe do gol: não se joga, fica na frente e atrasa até a cobertura chegar */
          if (p === chase[p.team] && !p.gruda && g > 19 && !(p.team === 0 && m.pressao) && dist(p, own) < 5 && Math.hypot(gx - p.x, CY - p.y) < g + .6 && (p.cont || 0) < (own === u ? 2 : 1.5) && (!cv || dist(cv, own) > 6.5)) { p.cont = (p.cont || 0) + dt; goTo(p, own.x + own.vx * .4 + (gx - own.x) / g * 2, own.y + own.vy * .4 + (CY - own.y) / g * 2, 1, dt); const q = dist(p, own) || 1; p.fx = (own.x - p.x) / q; p.fy = (own.y - p.y) / q; tackle(m, p, own, dt); continue; }
          goTo(p, own.x + own.vx * .3 + Math.sign(gx - own.x) * k * 1.2, own.y + own.vy * .3, 1.02, dt); tackle(m, p, own, dt); }
        else { const q = alvoB.get(p) || b; goTo(p, q.x, q.y, 1.08, dt); } continue;
      }
      // posicionamento em bloco
      const bp = prog(p, b.x), by = b.y / H, att = m.poss === p.team, hy = p.team ? 1 - p.h.y : p.h.y;
      let tx = p.h.x + (bp - .5) * .55 + (att ? .1 : -.05), ty = att ? hy + (by - .5) * .34 : .5 + (hy - .5) * .88 + (by - .5) * .42;
      if (att && p.h.x > .38 && bp > .6) { tx += .1; if (p.h.x > .58) ty = ty * .6 + .2; } if (att && own && own !== p && (p.r === 'LAT' || (p.r === 'PON' && bp < .62))) ty = ty < .5 ? Math.min(ty, .13) : Math.max(ty, .87);
      tx += Math.sin(m.t * .7 + p.run) * .025; ty += Math.cos(m.t * .6 + p.run * 2) * .035;
      if (m.corrida && m.corrida.q === p) { goTo(p, px(p.team, Math.min(lines[p.team] - .008, prog(p, p.x) + .16)), p.y + (CY - p.y) * .12, 1.12, dt); continue; }
      if (p.gruda && !att && u && !u.off && u.x > W * .34 && p !== cover[1]) { const gx = px(1, 0), a = Math.hypot(gx - u.x, CY - u.y) || 1; goTo(p, u.x + (gx - u.x) / a * 1.6 + u.vx * .15, u.y + (CY - u.y) / a * 1.6 + u.vy * .15, .97, dt); continue; }
      const A = att && p.at; if (A) { goTo(p, A.x, A.y, A.k === 'corre' && prog(p, p.x) > lines[p.team] ? .6 : A.f, dt); continue; } const zaga = !att && DEF.includes(p.r), ata = false;
      if (zaga) tx = m.lin[p.team] + (p.h.x - .17) * .4;
      if (own && b.maos && own.team !== p.team) tx = Math.min(tx, .78); if (att && !ata) tx = Math.min(tx, lines[p.team] - .005 + (p.h.x > .58 && m.o.imped !== false ? Math.max(-.004, Math.sin(m.t * .9 + p.run * 3) * .024 - .003) : 0)); /* quem joga na frente às vezes sai antes da hora */ tx = clamp(tx, .05, .95); let X = px(p.team, tx), Y = clamp(ty, .05, .95) * H;
      p.zx = X; p.zy = Y; let pre = 0; if (!att && p.mk) { /* marcação: entre o homem e o gol, um passo para o lado da bola; perto da área, colado */
        const q = p.mk, gx = px(p.team, 0), a = Math.hypot(gx - q.x, CY - q.y) || 1, db = dist(q, b), k = clamp((.75 + a * .028 + db * .03) * (1.85 - q0(p) * .009) * (q === m.u && !m.auto ? 1.35 : 1), .95, 3.8), w = (a < 25 ? (.56 + q0(p) * .003) * (own === m.u && !m.auto ? .85 : 1) : clamp(.95 - (db - 12) / 40, .25, .62) * (own === m.u && !m.auto ? .62 : 1)) * (q === m.u && !m.auto ? .72 : 1); let mx = q.x + q.vx * q0(p) * .003 + (gx - q.x) / a * k + (b.x - q.x) / (db || 1) * k * .15, my = q.y + q.vy * q0(p) * .003 + (CY - q.y) / a * k + (b.y - q.y) / (db || 1) * k * .15;
        const corre = q.vx * p.d < -3.2, f = prog(p, mx); if (zaga && own && f < m.lin[p.team] - .01 && (offside(m, q) || (!corre && bp > .3))) mx = px(p.team, m.lin[p.team]); /* sustenta a linha e deixa o atacante impedido */
        X += (mx - X) * w; Y += (my - Y) * w; pre = a < 25 || corre ? .08 : 0; }
      if (att && own) { const o = near(m, { x: X, y: Y }, p.team, p); if (o.d < 6 && o.p !== own) Y = clamp(Y + (Math.sign(Y - o.p.y) || 1) * (6 - o.d), 2, H - 2); } /* cada um no seu espaço */
      if (p === cover[p.team] && !own && alvoB.get(p) && alvoB.get(p).t < 1.1) { const q = alvoB.get(p); goTo(p, q.x, q.y, 1, dt); continue; }
      if (p === cover[p.team] && own) { const gx = px(p.team, 0), a = Math.hypot(gx - own.x, CY - own.y) || 1, k = clamp(a * .24, 2.2, 6) * (own === u && !m.auto ? 1.4 : 1); X = own.x + (gx - own.x) / a * k; Y = own.y + (CY - own.y) / a * k; pre = .1; } /* cobertura na linha entre a bola e o gol */
      goTo(p, X, Y, att ? .84 : .9 + (own === u && !m.auto ? pre * .4 : pre), dt);
    }
    for (const p of m.ps) { if (p.esc) { p.esc = 0; emit(m, 'escorrega', { user: p === u, k: m.ps.indexOf(p) }); } if (p.pulo > 0) p.pulo -= dt; }
    for (const p of m.ps) if (!p.off) { p.x = clamp(p.x + p.vx * dt, .3, W - .3); p.y = clamp(p.y + p.vy * dt, .3, H - .3); }
    for (let i = 0; i < 22; i++) for (let j = i + 1; j < 22; j++) { const p = m.ps[i], q = m.ps[j]; if (p.off || q.off) continue; const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); if (d < 1 && d > .001) { const k = (1 - d) / d * .25; const fp = p === b.owner && b.maos, fq = q === b.owner && b.maos; if (!fp) { p.x -= dx * k; p.y -= dy * k; } if (!fq) { q.x += dx * k; q.y += dy * k; } } }
    ballStep(m, dt);
  }

  /* ---------- leitura de jogo: refeita dez vezes por segundo ----------
     Defesa: cada um pega um adversário e fica entre ele e o gol, a última linha anda junta e só recua com quem corre nas costas.
     Ataque: dois companheiros dão opção de passe, um ou dois atacam o espaço entre os zagueiros, o lateral passa por fora e a área se enche quando a bola vai à linha de fundo. */
  const q0 = p => p.a.def, solta0 = (m, p) => !p.off && p.r !== 'GOL' && (!p.user || m.auto);
  function defende(m, t, ch, cv) {
    const b = m.ball, own = b.owner, gx = px(t, 0), bp = t ? 1 - b.x / W : b.x / W, tempo = own && own.team !== t && !b.maos && near(m, own, t).d > 4.5, atras = m.min > 70 && (t ? m.score[1] < m.score[0] : m.score[0] < m.score[1]);
    const lin = clamp(.225 + (bp - .5) * .6 - (tempo && bp < .7 ? .025 : 0) + (atras ? .03 : 0), .06, m.o.imped === false ? .3 : .42); m.lin[t] += (lin - m.lin[t]) * .3;
    const L = m.ps.filter(p => p.team === t && solta0(m, p) && p !== ch && p !== cv && !p.gruda), am = []; for (const p of L) { p.mk0 = p.mk; p.mk = null; }
    for (const q of m.ps) if (q.team !== t && !q.off && q.r !== 'GOL' && q !== own) { const g = Math.hypot(q.x - gx, q.y - CY); if (g < 48) am.push([g - (q.inf && m.t - q.inf < .2 ? 7 : 0) + Math.abs(q.y - b.y) * .12, q, g]); }
    am.sort((a, c) => a[0] - c[0]); const u = m.u && !m.auto && m.u.team === t && !m.u.off && m.u.r !== 'GOL' ? m.u : null;
    for (const [, q, g] of am) {
      if (u && dist(u, q) < 3 && Math.hypot(u.x - gx, u.y - CY) < g + .5) continue; /* você já está com ele */
      let k = null, c = g < 24 ? 21 : 14; for (const p of L) { if (p.mk) continue; const e = dist(p, q) + (p.zx === undefined ? 0 : Math.hypot(p.zx - q.x, p.zy - q.y) * .4) - (p.mk0 === q ? 3 : 0) + (p.h.x > .57 ? 10 : 0) + (Math.abs(p.x - gx) > Math.abs(q.x - gx) + 1 ? 2.5 : 0); if (e < c) { c = e; k = p; } } if (k) k.mk = q;
    }
  }
  function ataca(m, t, line) {
    const b = m.ball, own = b.owner, d = t ? -1 : 1, bp = t ? 1 - b.x / W : b.x / W, L = m.ps.filter(p => p.team === t && solta0(m, p) && p !== own && p !== b.target), u = m.u && !m.auto && m.u.team === t && !m.u.off ? m.u : null, longeU = (x, y, r) => !u || u === own || Math.hypot(u.x - x, u.y - y) > r;
    for (const p of L) { p.at0 = p.at; p.at = null; if (p.corT && m.t > p.corT) { p.corT = 0; p.corE = m.t + rnd(1.4, 3.6); } }
    const lado = Math.sign(b.y - CY) || 1, fundo = bp > .7 && Math.abs(b.y - CY) > 9;
    if (fundo) { /* bola no lado perto da área: primeiro pau, marca do pênalti, segundo pau e a sobra */
      const T = L.filter(p => p.h.x > .37 && p.r !== 'VOL' && p.r !== 'LAT'), V = [[5.8, lado * 2.8], [10.5, -lado * .8], [6.5, -lado * 5.4], [17, lado * 2.5]]; for (const [x, y] of V) { const X = px(t, Math.min(1 - x / W, Math.max(line, bp) - .004)), Y = CY + y; if (!longeU(X, Y, 4)) continue; let k = null, c = 30; for (const p of T) { if (p.at) continue; const e = Math.hypot(p.x - X, p.y - Y); if (e < c) { c = e; k = p; } } if (k) k.at = { k: 'area', x: X, y: Y, f: 1.04 }; }
    }
    if (!own || own.team !== t || b.maos) { for (const p of L) if (!p.at && p.at0 && p.at0.k !== 'area' && m.t - (p.at0.t || 0) < .9) p.at = p.at0; return; }
    const op = near(m, own, 1 - t).d;
    if (m.o.imped !== false || bp > .5) { /* infiltração: procura o maior vão entre os defensores da última linha */
      let n = L.filter(p => p.corT).length; if (n < (bp > .52 ? 2 : 1) && op > 1.9 && bp > .33 && !fundo) for (const p of L) if (!p.at && !p.corT && p.h.x > .5 && !(p.corE > m.t) && prog(p, p.x) > line - .16 && Math.random() < .17 + .16 * m.ap[t] + (own === m.u ? .16 * (p.en || 0) : 0)) {
        const ys = m.ps.filter(q => q.team !== t && !q.off && q.r !== 'GOL' && (t ? 1 - q.x / W : q.x / W) > line - .07).map(q => q.y).sort((a, c) => a - c); ys.unshift(5); ys.push(H - 5); let by = p.y, bs = -9; for (let i = 1; i < ys.length; i++) { const v = ys[i] - ys[i - 1], y = clamp(p.y, ys[i - 1] + v * .35, ys[i] - v * .35), s = Math.min(v, 14) - Math.abs(y - p.y) * .55 - Math.abs(y - CY) * .08; if (s > bs) { bs = s; by = y; } }
        p.corT = m.t + rnd(1.3, 2.3); p.corY = by; if (++n > 1) break;
      }
      for (const p of L) if (p.corT && !p.at) { p.inf = m.t; p.at = { k: 'corre', x: px(t, Math.min(.955, Math.max(line + .034, bp + .02))), y: p.corY, f: 1.08 }; }
    }
    if (bp > .47 && bp < .9 && Math.abs(own.y - CY) > 9 && own.r !== 'LAT') { const p = L.find(q => q.r === 'LAT' && !q.at && Math.sign(q.h.y - .5) * (t ? -1 : 1) === lado); if (p) p.at = { k: 'passa', x: px(t, Math.min(line - .006, bp + .09)), y: lado > 0 ? H - 3.5 : 3.5, f: 1.02 }; } /* ultrapassagem */
    const P = L.filter(p => !p.at && !(p.r === 'ZAG' && bp > .5)).sort((a, c) => dist(a, own) - dist(c, own)).slice(0, 5), ok = []; for (const p of P) { /* triângulo em volta de quem tem a bola */
      if (ok.length > 1) break; const z = p.r === 'ZAG'; let bx = 0, by = 0, bs = .9; for (const a of [.6, -.6, 1.3, -1.3, 2.1, -2.1]) { if (z && Math.abs(a) < 2) continue; const x = own.x + Math.cos(a) * d * 10.5, y = own.y + Math.sin(a) * 10.5; if (x < 2 || x > W - 2 || y < 2 || y > H - 2 || (t ? 1 - x / W : x / W) > line - .004) continue; const q = { x, y }; let s = Math.min(near(m, q, 1 - t).d, 6) * .3 + Math.min(lane(m, own, q, 1 - t), 4) * .5 - Math.hypot(p.x - x, p.y - y) * .11 + Math.cos(a) * .35 - (p.at0 && p.at0.k === 'apoio' ? Math.hypot(p.at0.x - x, p.at0.y - y) * .07 : .3) - (longeU(x, y, 5) ? 0 : 1.6); for (const o of ok) if (Math.hypot(o.x - x, o.y - y) < 8) s -= 2; if (s > bs) { bs = s; bx = x; by = y; } }
      if (bx) { p.at = { k: 'apoio', x: bx, y: by, f: .95 }; ok.push(p.at); }
    }
    for (const p of L) if (p.at) p.at.t = m.t;
  }

  /* goleiro do usuário: anda pela área, mergulha com chute + direção, repõe com passe */
  function controlGK(m, p, inp, dt) {
    const b = m.ball, has = b.owner === p, ix = clamp(inp.x || 0, -1, 1), iy = clamp(inp.y || 0, -1, 1), L = inp.shield ? 0 : Math.hypot(ix, iy), sh = b.shot && b.shot.p.team === 1 && b.vx < -4, rs = Math.hypot(inp.rx || 0, inp.ry || 0) > .6;
    m.stamina = clamp(m.stamina + dt * .05, 0, 1); p.fx = 1; p.fy = 0; m.pressao = !!inp.mod2;
    if (has) {
      levanta(p, dt); if (p.chao > 0) { p.vx = p.vy = 0; lembra(m, inp); return; }
      move(p, ix, iy, .7, dt); p.x = Math.min(p.x, BOXX - 1); p.fx = L > .1 ? ix : 1; p.fy = L > .1 ? iy : 0; m.hold = b.maos ? (m.hold || 0) + dt : 0; if (inp.through && !m.prev.through && b.maos) { b.maos = false; b.largou = 1; } // pôs no chão, não pega de novo com a mão
      if (b.maos) { const f = Math.ceil(8 - m.hold); if (m.hold > 3 && f !== m.oito && f > 0) { m.oito = f; emit(m, 'oito', { n: f }); } if (m.hold > 8) { m.hold = m.passHold = 0; rate(m, -.2); emit(m, 'oito', { n: 0 }); return restart(m, 'corner', 1 - p.team, px(p.team, 0) + p.d * .5, p.y < CY ? .5 : H - .5); } } else m.oito = 0;
      const k = inp.pass ? 'pass' : inp.lob || inp.shoot ? 'lob' : ''; if (k) { if (m.tipo !== k) { m.tipo = k; m.passHold = 0; } m.passHold += dt; } else if (m.passHold > 0) { const loft = m.tipo === 'lob', pow = clamp(m.passHold / .7, 0, 1), pr = loft ? 30 + pow * 18 : 12 + pow * 16; let q = null, bs = -1e9; for (const c of m.ps) if (c.team === 0 && c !== p && !c.off) { const d = dist(p, c); if (d > 62) continue; const cos = ((c.x - p.x) * p.fx + (c.y - p.y) * p.fy) / d, s = cos * 2 + Math.min(near(m, c, 1).d, 9) / 6 - Math.abs(d - pr) / 22; if (s > bs) { bs = s; q = c; } } m.passHold = 0; m.hold = 0; if (q) pass(m, p, q, { loft, forte: !loft && m.m2 > 0, pow }); }
      lembra(m, inp); return;
    }
    m.hold = 0; m.passHold = 0; if (p.diveT > 0) { p.diveT -= dt; p.vx *= .97; p.vy *= .985; const o = b.owner; if (o && o.team === 1 && dist(p, b) < 1.3 && !p.tent) { p.tent = 1; aosPes(m, p, o); } if (p.diveT <= 0 && b.owner !== p) { p.dive = 0; p.stun = .25; } }
    else if (((inp.shoot && !m.prev.shoot) || (rs && !m.prev.rs)) && p.stun <= 0) { const my = rs ? inp.ry : iy, mx = rs ? inp.rx : ix; let dy = Math.abs(my) > .2 ? Math.sign(my) : 0; if (!dy && sh) dy = Math.sign(chega(b, p.x).y - p.y); p.diveT = tl(m, p, 'olho') ? .65 : .5; p.tent = 0; p.dive = dy || 1; p.vy = dy * (8 + p.a.def * .06) * (tl(m, p, 'voo') ? 1.12 : 1); p.vx = mx > .3 ? 6 : 0; }
    else if (L > .1) move(p, ix, iy, tl(m, p, 'area') ? 1.1 : 1, dt); else { const d = Math.hypot(b.x, b.y - CY), k = clamp(5 - d * .04, 1, 5) / (d || 1); goTo(p, b.x * k, CY + (b.y - CY) * k, sh ? .5 : .7, dt); }
    p.x = clamp(p.x, .3, BOXX + 6); lembra(m, inp);
  }
  /* sair nos pés do atacante: o goleiro abafa e fica com a bola, ou é driblado */
  function aosPes(m, p, o) { if (!naArea(p)) return; if (Math.random() < clamp(.42 + (p.a.def - o.a.dri) / 95 - (o.finta > 0 ? .22 : 0) + (tl(m, p, 'saida') ? .13 : 0), .08, .9)) { if (p === m.u && o.rv) ponto(m, true, 'defesa'); if (o === m.u) { m.st.lost++; m.charge = 0; m.passHold = 0; } o.stun = .45; o.cd = .5; p.dive = p.dive || Math.sign(m.ball.y - p.y) || 1; m.ball.target = null; give(m, p); emit(m, 'save', { team: p.team, user: o === m.u, mine: p === m.u, tipo: 'pes' }); if (p === m.u) { m.hab.def = m.t; m.st.saves++; rate(m, .28); } } else p.stun = tl(m, p, 'volta') ? .3 : .7; }

  /* dribles: a direção em relação à corrida escolhe o movimento; o atributo decide se sai limpo */
  const DIF = { pedalada: 0, rolinho: .04, tesoura: .08, roleta: .14, elastico: .24, chapeu: .3, lambreta: .38 };
  const dri0 = p => clamp((p.a.dri - 60) / 60, 0, .6);
  function ginga(m, p, rx, ry, inp) {
    const b = m.ball, v = Math.hypot(p.vx, p.vy), dx = v > 1 ? p.vx / v : p.fx, dy = v > 1 ? p.vy / v : p.fy, n = Math.hypot(rx, ry) || 1, fr = (rx * dx + ry * dy) / n, lt = Math.sign(-rx * dy + ry * dx) || 1;
    if (fr > .5 && inp.sprint && !(m.m1 > 0)) { /* adianta só o que dá para alcançar: com marcador na frente, o toque sai mais curto */ let f = 9; for (const q of m.ps) if (q.team !== p.team && !q.off) { const X = q.x - p.x, Y = q.y - p.y, a = X * dx + Y * dy; if (a > 0 && Math.abs(X * dy - Y * dx) < 2.4) f = Math.min(f, a); } const g = clamp(.9 + (f - 2) * .28, .9, 2.9) + dri0(p); p.gin = .5; p.arr = Math.max(p.arr || 0, .7); kick(m, p, dx * (v + g), dy * (v + g), 0, 'toque'); b.target = p; p.wait = 1.5; p.cd = .2; return; }
    const quer = m.m1 > 0 ? (fr > .5 ? 'chapeu' : fr < -.5 ? 'lambreta' : 'elastico') : fr > .5 ? (m.o.fav || 'pedalada') : fr < -.5 ? 'roleta' : 'rolinho', nome = m.o.fech && m.o.fech.includes(quer) ? (fr > .5 ? 'pedalada' : fr < -.5 ? 'roleta' : 'rolinho') : quer, dri = p.a.dri, ok = Math.random() < clamp(.4 + dri / 112 - DIF[nome] * (tl(m, p, 'repertorio') ? .55 : 1) + (tl(m, p, 'ginga') ? .1 : 0), .1, .97);
    p.gin = .7; m.stamina = Math.max(0, m.stamina - .025); emit(m, 'ginga', { nome, ok, user: p === m.u, lado: lt });
    if (!ok) { kick(m, p, dx * (v * .8 + 1.6) + rnd(-1.8, 1.8), dy * (v * .8 + 1.6) + rnd(-1.8, 1.8), .5, 'escapa'); p.cd = .32; rate(m, -.03); return; }
    p.finta = .6; if (nome === 'rolinho' || nome === 'elastico') { p.vx += -dy * lt * 7; p.vy += dx * lt * 7; }
    let passou = 0; for (const q of m.ps) if (q.team !== p.team && !q.off && q.r !== 'GOL' && dist(p, q) < 2.9 && Math.random() < clamp(.42 + (dri - q.a.def) / 100 + DIF[nome] * .6, .08, .92)) { q.stun = Math.max(q.stun, .5 + DIF[nome]); passou = 1; if (q.rv && p === m.u) ponto(m, true, 'drible'); }
    if (passou) { if (p === m.u) m.hab.dri = m.t; if (tl(m, p, 'arranque')) p.arr = 1.3; rate(m, .05); emit(m, 'drible', { user: p === m.u, nome }); } if (nome === 'chapeu' || nome === 'lambreta') { const f = Math.max(5.5, v); kick(m, p, dx * f, dy * f, 6.2, 'toque'); b.target = p; p.wait = 1.6; p.cd = .4; }
  }
  /* fake shot: quem está na frente trava, o goleiro pode cair antes, e você sai acelerando para onde apontar */
  function fingeChute(m, p, ix, iy, L) {
    m.cortT = 0; p.finta = .7; p.arr = .9; const dx = L > .2 ? ix / Math.max(L, .01) : p.fx, dy = L > .2 ? iy / Math.max(L, .01) : p.fy; p.vx = p.vx * .45 + dx * 3.2; p.vy = p.vy * .45 + dy * 3.2; let n = 0;
    for (const q of m.ps) if (q.team !== p.team && !q.off) { const d = dist(p, q); if (q.r === 'GOL' ? d < 13 && Math.random() < .4 - q.a.def * .003 : d < 4.4 && Math.random() < clamp(.62 + (p.a.dri - q.a.def) / 110, .3, .94)) { q.stun = Math.max(q.stun, q.r === 'GOL' ? .5 : .7); n++; if (q.rv) ponto(m, true, 'drible'); } }
    if (n) rate(m, .04); emit(m, 'fintachute', { user: true, n });
  }
  const BT = ['pass', 'lob', 'through'];
  function control(m, p, inp, dt) {
    if (p.r === 'GOL') return controlGK(m, p, inp, dt);
    if (m.preso) { if (inp.shoot) inp = { ...inp, shoot: false }; else m.preso = false; } // o botão do bote não vira chute: precisa soltar antes
    if (m.presoP) { if (inp.pass || inp.lob) inp = { ...inp, pass: false, lob: false }; else m.presoP = false; }
    const b = m.ball, has = b.owner === p, deles = !!b.owner && b.owner.team === 1; let ix = inp.x || 0, iy = inp.y || 0; const L = Math.hypot(ix, iy); if (L > 1) { ix /= L; iy /= L; }
    const spr = inp.sprint && L > .2 && m.stamina > .04; m.corre = spr; if (p.finta > 0) p.finta -= dt; if (p.gin > 0) p.gin -= dt; if (p.arr > 0) p.arr -= dt; if (p.bote > 0) return lunge(m, p, inp, dt); p.ag = has ? (spr ? 7 : 10) + p.a.dri * .035 + (inp.shield ? 5 : 0) : 14; if (L < .1) p.ag = Math.max(p.ag, 20); /* soltou o direcional, para */ if (has && L > .5 && Math.hypot(p.vx, p.vy) > 2.6 && (ix * p.vx + iy * p.vy) / L / Math.hypot(p.vx, p.vy) < .45) p.finta = .38; m.stamina = clamp(m.stamina + (spr ? -dt * (m.o.idade || 1) * (tl(m, p, 'folego') ? .75 : 1) * (.17 - p.a.fis * .0008) * (1 + .14 * CH) : dt * (tl(m, p, 'gas') ? .1 : .07)), 0, 1);
    p.prot = has && inp.shield ? p.a.fis / 100 : 0; m.pressao = !has && deles && !!inp.mod2; m.saiGol = !has && deles && !!inp.through; const vem = b.target === p && !b.owner;
    if (vem && inp.mod2 && !m.prev.mod2 && L > .5 && dist(p, b) < 6) { b.target = null; p.cd = .45; p.finta = .5; emit(m, 'corta', { user: true }); }
    m.ix = ix; m.iy = iy; miraEu(m, inp, iy, L, dt); const Qv = L < .1 && vem && queda(b); if (Qv) goTo(p, Qv.x, Qv.y, 1.1, dt); else if (L < .1 && vem) goTo(p, b.x + b.vx * .35, b.y + b.vy * .35, 1, dt); // ajuda no domínio
    else if (!has && deles && inp.pass && !m.saiGol && !m.lat) { const o = b.owner, a = Math.hypot(o.x, CY - o.y) || 1; goTo(p, o.x - o.x / a * 1.35 + o.vx * .25, o.y + (CY - o.y) / a * 1.35 + o.vy * .25, spr ? 1.24 : 1.06, dt); p.fx = (b.x - p.x) / (dist(p, b) || 1); p.fy = (b.y - p.y) / (dist(p, b) || 1); if (dist(p, o) < 2.1 && p.cd <= 0 && p.stun <= 0 && !(o.r === 'GOL' && b.maos)) { p.cd = .5; if (Math.random() < clamp(.3 + (p.a.def - o.a.dri) / 160 + (p.a.fis - o.a.fis) / 260, .14, .6)) { m.st.tackles++; rate(m, .2); if (o.rv) ponto(m, true, 'desarme'); o.stun = .5; o.cd = .55; b.target = null; o.vx += (o.x - p.x) * 1.6; o.vy += (o.y - p.y) * 1.6; give(m, p); m.presoP = true; emit(m, 'tackle', { user: true, corpo: 1, k: m.ps.indexOf(p), de: m.ps.indexOf(o) }); lembra(m, inp); return; } emit(m, 'tranco', { k: m.ps.indexOf(p), de: m.ps.indexOf(o), user: true }); } } // cerca e disputa no corpo: fica entre a bola e o gol
    else {
      const solta = !b.owner && !vem && b.last && b.last !== p && !b.shot && (b.last.team === 1 || !b.target); m.corte = null; if (solta && p.stun <= 0) { const q = corta(p, b); if (q.t < 2.6) { m.corte = q; const X = q.x - p.x, Y = q.y - p.y, D = Math.hypot(X, Y) || 1, c = L > .1 ? (ix * X + iy * Y) / Math.min(1, L) / D : 0; if (c > .35 && D < 14) { const k = (inp.shield || inp.pass ? .75 : .45) * c; ix += (X / Math.max(D, .8) - ix) * k; iy += (Y / Math.max(D, .8) - iy) * k; } } }
      if (vem) { const Q = queda(b), d = Q ? dist(p, Q) : dist(p, b), k = d < 9 ? .5 : .2, X = (Q ? Q.x : b.x + b.vx * .28) - p.x, Y = (Q ? Q.y : b.y + b.vy * .28) - p.y, D = Math.hypot(X, Y) || 1; ix += (X / Math.max(D, .8) - ix) * k; iy += (Y / Math.max(D, .8) - iy) * k; } // puxa de leve para a bola
      move(p, ix, iy, (has ? .86 + p.a.dri * .001 + (tl(m, p, 'cola') ? .03 : 0) : 1) * (p.arr > 0 ? 1.12 : 1) * (spr ? has && tl(m, p, 'corrida') ? 1.29 : 1.24 : .98) * (inp.shield ? (spr ? .82 : .62) : 1), dt);
      if (inp.shield) { const o = has ? near(m, p, 1).p : b, d = o ? dist(p, o) || 1 : 1; if (o && (!has || (d < 3.5 && !spr))) { const k = has ? -1 : 1; p.fx = (o.x - p.x) / d * k; p.fy = (o.y - p.y) / d * k; } }
    }
    const rs = Math.hypot(inp.rx || 0, inp.ry || 0) > .6; if (has && rs && !m.prev.rs && !(p.gin > 0) && p.stun <= 0) { ginga(m, p, inp.rx, inp.ry, inp); if (b.owner !== p) { m.charge = m.passHold = 0; lembra(m, inp); return; } }
    if (has) { const junto = (inp.pass && !m.prev.pass) || (inp.lob && !m.prev.lob) || (inp.shoot && !m.prev.shoot && m.passHold > 0 && m.passHold < .16); m.fresco = 0; m.cortT = junto ? .16 : Math.max(0, (m.cortT || 0) - dt); const cort = m.cortT > 0; if (m.arma > 0 && inp.shoot && !m.prev.shoot && m.charge > 0) m.ras = 1; if (inp.shoot && !(m.ras && m.charge > 0)) m.arma = null; if (!(m.charge > 0) && !inp.shoot) m.ras = 0;
      if (inp.shoot && !(m.ras && m.arma > 0)) { if (m.ras && m.charge > 0) { shoot(m, p, m.charge, alvo(m, p), jeito(m)); m.arma = null; m.charge = m.ras = 0; m.preso = true; m.passHold = 0; lembra(m, inp); return; } if (cort && m.charge > 0) { m.charge = 0; m.preso = m.presoP = true; m.passHold = 0; fingeChute(m, p, ix, iy, L); lembra(m, inp); return; } m.charge = Math.min(1, m.charge + dt * 1.45); }
      else if (m.charge > 0 && (m.arma == null && emit(m, 'arma', { k: m.ps.indexOf(p), tipo: nomeJeito(m), t: m.charge < .3 ? .2 : .11, dir: Math.atan2(W - p.x, CY + alvo(m, p) * (GOAL - .7) - p.y), user: true }), 1) && (m.arma = (m.arma ?? (m.charge < .3 ? .2 : .11)) - dt) > 0) { if (cort) { m.charge = 0; m.arma = null; m.presoP = true; m.passHold = 0; fingeChute(m, p, ix, iy, L); } lembra(m, inp); return; } // o pé vai para trás: ainda dá para fingir
      else if (m.charge > 0) { m.arma = null; shoot(m, p, m.charge, alvo(m, p), jeito(m)); m.charge = m.ras = 0; m.passHold = 0; lembra(m, inp); return; }
      const k = BT.find(a => inp[a]);
      if (k && !inp.shoot) { if (m.tipo !== k) { m.tipo = k; m.passHold = 0; } m.passHold += dt; }
      else if (m.passHold > 0) {
        const dx = L > .1 ? ix : p.fx, dy = L > .1 ? iy : p.fy, pow = clamp(m.passHold / .7, 0, 1), a = m.tipo, m1 = m.m1 > 0, m2 = m.m2 > 0, q = mira(m, p, dx, dy, a === 'lob' ? 26 + pow * 16 : a === 'through' ? 14 + pow * 14 : 12 + pow * 18), o = { loft: a === 'lob' || (a === 'through' && m1), fundo: a === 'through', alto: a === 'lob' && m1, forte: m2, pow };
        if (q) { pass(m, p, q, o); if (a === 'pass' && m1) { m.tabela = { q, t: tl(m, p, 'tabela') ? 5 : 3 }; } } else { const n = Math.hypot(dx, dy) || 1, v = 13 + pow * 9; kick(m, p, dx / n * v, dy / n * v, o.loft ? 6 : 0, o.loft ? 'lanca' : 'passe'); m.st.passes++; } m.passHold = 0;
      } else if (inp.mod1 && !m.prev.mod1) { const q = mira(m, p, L > .1 ? ix : p.fx, L > .1 ? iy : p.fy, 16); if (q) { m.corrida = { q, t: 2.4 }; emit(m, 'corrida', { k: q.k }); } } // manda um companheiro correr
    } else {
      /* segundo toque logo depois da batida: o pé pega por cima e a bola sai rasteira */
      if (m.fresco && m.t - m.fresco < .16 && inp.shoot && !m.prev.shoot && b.shot && b.shot.p === p) { m.fresco = 0; m.preso = true; b.vz = Math.min(b.vz, .9); b.z = Math.min(b.z, .12); b.cv *= .35; b.shot.on = Math.abs(chega(b, p.d > 0 ? W : 0).y - CY) < GOAL; b.shot.meu += .04; emit(m, 'baixou', {}); lembra(m, inp); return; }
      if (!inp.shoot) m.charge = 0; else if (b.target === p || dist(p, b) < 3) m.charge = Math.min(.55, m.charge + dt);
      const k = BT.find(a => inp[a]); if (vem) { if (k) { if (m.tipo !== k) { m.tipo = k; m.passHold = 0; } m.passHold += dt; } } else m.passHold = 0; // apertou antes: sai de primeira
      if (!deles && !vem && m.poss === 0) { for (const a of BT) if (inp[a] && !m.prev[a]) { m.call = tl(m, p, 'tabela') ? 2.7 : 1.6; m.callF = m.m2 > 0; m.callT = { pass: 'pe', lob: 'alto', through: 'fundo' }[a]; emit(m, 'call', { off: offside(m, p), tipo: m.callT }); } if (inp.shoot && !m.prev.shoot && b.owner) { m.sug = 1.4; emit(m, 'sugere', {}); } }
      if (deles && p.stun <= 0) { const o = b.owner, d = dist(p, o), livre = !m.lat && !(o.r === 'GOL' && b.maos); if (livre && inp.shoot && !m.prev.shoot && d < 4.4) { p.bote = .3; p.carr = 0; p.alvo = o; p.jog = inp.shield ? .1 : m.m2 > 0 ? .16 : 0; p.duro = m.m2 > 0; emit(m, 'bote', { user: true }); } else if (livre && inp.lob && !m.prev.lob && d < 6.5) { p.bote = .44; p.carr = 1; p.alvo = o; p.jog = 0; p.duro = m.m2 > 0; emit(m, 'bote', { user: true, carrinho: 1 }); } }
    }
    lembra(m, inp);
  }
  /* companheiro que receberia o passe naquela direção */
  function mira(m, p, dx, dy, pref = 14) { if (Math.hypot(dx, dy) < .1) { dx = p.fx; dy = p.fy; } let q = null, bs = -1e9; for (const c of m.ps) if (c.team === p.team && c !== p && !c.off) { const d = dist(p, c); if (d < 2.5 || d > 48) continue; const cos = ((c.x - p.x) * dx + (c.y - p.y) * dy) / d / (Math.hypot(dx, dy) || 1), s = cos * 3 - Math.abs(d - pref) / 26 - (offside(m, c) ? 1.5 : 0) + Math.min(near(m, c, 1 - p.team).d, 6) * .06 + Math.min(lane(m, p, c, 1 - p.team), 3) * .3; if (cos > .5 && s > bs) { bs = s; q = c; } } return q; }
  /* bote: um salto curto para a bola, resolvido no contato */
  function lunge(m, p, inp, dt) {
    const b = m.ball, o = p.alvo; p.bote -= dt; const d = dist(p, b) || 1, vx = (b.x + b.vx * .05 + (o ? o.vx * .1 : 0) - p.x) / d, vy = (b.y + (o ? o.vy * .1 : 0) - p.y) / d; const V = p.carr ? 12 + CH : 10.5; p.vx = vx * V; p.vy = vy * V; p.fx = vx; p.fy = vy; lembra(m, inp);
    if (b.owner === o && o && (dist(p, o) < (p.carr ? 2.35 : 2.1) || d < 1.4)) { p.bote = 0; const s = clamp(.8 + (p.a.def - o.a.dri) / 130 + (p.a.fis - o.a.fis) / 400 + (p.jog || 0) - (o.finta > 0 ? .14 : 0) + (tl(m, p, 'bote') ? .1 : 0), .34, .95); if (Math.random() < s) { m.st.tackles++; talRouba(m); rate(m, .22); if (o.rv) ponto(m, true, 'desarme'); o.stun = .6; o.cd = .55; b.target = null; give(m, p); m.preso = true; m.charge = 0; emit(m, 'tackle', { user: true, carrinho: p.carr, k: m.ps.indexOf(p), de: m.ps.indexOf(o) }); } else { emit(m, 'errou', { user: true, carrinho: p.carr, k: m.ps.indexOf(p), de: m.ps.indexOf(o) }); if (o.rv) ponto(m, false, 'drible'); p.stun = (p.carr ? .7 : .34) * (tl(m, p, 'limpo') ? .65 : 1); if (Math.random() < (tl(m, p, 'limpo') ? .5 : 1) * ((p.carr ? .42 : .2) + (p.duro ? .16 : 0) + (p.carr ? .06 * CH : 0) - p.a.def * .0016)) foul(m, p, o); } }
    else if (p.bote <= 0) p.stun = p.carr ? .6 : .2;
  }
  /* corte para a lateral: a bola espirra e sai */
  function fora(m, p, o) { const e = Math.min(o.y, H - o.y); p.fy = o.y < CY ? -1 : 1; kick(m, p, (o.vx || 0) * .3 + rnd(-3, 3), p.fy * (e * (FR + .15) + rnd(6, 9)), rnd(0, 2), 'escapa'); for (const q of m.ps) if (q !== p && Math.hypot(q.x - o.x, q.y - o.y) < 2.5) q.cd = Math.max(q.cd, .45); p.cd = .6; }
  function tackle(m, p, o, dt) {
    if (m.lat || p.stun > 0 || p.cd > 0 || (o.r === 'GOL' && m.ball.maos) || dist(p, o) > 1.6) return; p.cd = o === m.u && !m.auto ? .6 : .42;
    const fin = o.finta > 0, s = clamp(.3 + (p.a.def - o.a.dri) / 95 + (p.a.fis - o.a.fis) / 320 + (o.user && m.stamina < .15 ? .1 : 0) + (o.user && !m.auto && m.corre ? .03 : 0) + .05 * (p.fo || 0), .06, .68) * (o === m.u && !m.auto ? .5 * (((p.x - o.x) * o.fx + (p.y - o.y) * o.fy) < -.1 ? .55 : 1) : 1) /* por trás, o seu corpo protege a bola */ * (fin ? clamp(.62 - o.a.dri / 190, .12, .5) : 1) * (1 - (o.prot || 0) * .85) * (tl(m, o, 'corpo') ? .8 : tl(m, o, 'firme') ? .7 : 1) * (tl(m, p, 'bote') ? 1.12 : 1) * (o.bat ? .45 : 1) * (p === m.u && !m.auto ? 1 : 1 - .6 * gana(m, o));
    if (Math.random() < s) { const pr = tl(m, o, 'pronto'); o.stun = pr ? .16 : .4; o.cd = pr ? .28 : .5; if (o === m.u && p.rv) ponto(m, false, 'desarme'); if (p === m.u && o.rv) ponto(m, true, 'desarme'); if (o === m.u) { m.st.lost++; rate(m, -.08); m.charge = 0; m.passHold = 0; } m.ball.target = null; if ((p !== m.u || m.auto) && p.r !== 'GOL' && Math.min(o.y, H - o.y) < 18 && Math.random() < .5) { fora(m, p, o); emit(m, 'tackle', { carrinho: 1, k: m.ps.indexOf(p), de: m.ps.indexOf(o) }); return; } give(m, p); emit(m, 'tackle', { k: m.ps.indexOf(p), de: m.ps.indexOf(o) }); if (p === m.u) { m.st.tackles++; talRouba(m); rate(m, .22); } }
    else { p.stun = fin ? .95 : o === m.u && !m.auto ? .75 : .5; emit(m, fin ? 'errou' : 'tranco', { k: m.ps.indexOf(p), de: m.ps.indexOf(o) }); if (fin) { if (o === m.u) m.hab.dri = m.t; if (o === m.u && p.rv) ponto(m, true, 'drible'); o.finta = 0; rate(m, .04); emit(m, 'drible', { user: o === m.u }); } if (Math.random() < (prog(o, o.x) > .84 ? .03 : .07) + (p.rv && o === m.u ? (m.o.rival.quente || 0) * .1 : 0)) foul(m, p, o); }
  }
  function keeper(m, p, dt) {
    const b = m.ball, gx = px(p.team, 0), s = p.a.def / 100, to = p.team === 0 ? b.vx < -4 : b.vx > 4;
    if (p.chao > 0) { p.vx *= .9; p.vy *= .9; levanta(p, dt); return; }
    if (b.shot && b.shot.p.team !== p.team && to) {
      b.shot.t += dt; if (b.shot.pen) { const P = b.shot.pen, y = P.pega ? chega(b, gx + p.d * .6).y : CY + P.lado * 2.7, dy = y - p.y; if (b.shot.t > .07) { p.vx = 0; p.vy = clamp(dy * 9, -1, 1) * 9.5; p.dive = P.lado || (P.pega && Math.abs(dy) > .5) ? P.lado || Math.sign(dy) : 0; } return; }
      const r = chega(b, gx + p.d * .6, s), t = r.t, y = r.y + b.shot.leit * (1.05 - s) * 1.1; // leitura do lance: quem é bom erra menos
      if (b.shot.t > .36 - s * .25 + (b.shot.atraso || 0) && Math.abs(y - CY) < GOAL + 1.5) { const dy = y - p.y; if (b.shot.recua) { /* bola alta de longe: dá tempo de voltar para a linha */ const dx = gx + p.d * .45 - p.x; p.vy = clamp(dy * 5, -1, 1) * (3.6 + s * 3.4); p.vx = clamp(dx * 5, -1, 1) * (4.2 + s * 2.6); p.dive = Math.abs(dy) > .8 && t < .35 ? Math.sign(dy) : 0; return; } p.vy = clamp(dy * 9, -1, 1) * (4.2 + s * 6); p.vx = 0; p.dive = Math.abs(dy) > .8 || (p.dive && t < .4) ? Math.sign(dy) || p.dive : 0; } return;
    } p.dive = 0;
    const d = Math.hypot(b.x - gx, b.y - CY), o = b.owner, ri = 1 - p.team;
    if (!o && !b.shot && !(b.last && b.last.team === p.team && b.target)) {
      const Q = queda(b); if (Q && !(m.jog && m.jog.preso && m.t - m.jog.t < 6 && m.jog.p.team !== p.team) && Math.abs(Q.x - gx) < 8.5 && Math.abs(Q.y - CY) < 9 && Math.max(0, dist(p, Q) - .9) / (5.6 + s * 1.6) < Q.t + .05) return goTo(p, Q.x, Q.y, 1.15, dt); /* cruzamento: sai quando chega a tempo */
      const c = corta(p, b), e = Math.hypot(c.x - gx, c.y - CY); if (c.t < 2.4 && e < 25 && e > 3 && Math.abs(c.y - CY) < 20 && c.t < m.chT[ri] - .32 + s * .16 && c.t < m.chT[p.team] + .1) return goTo(p, c.x, c.y, 1.14, dt); /* bola nas costas da zaga: faz a cobertura */
    }
    if (o && o.team === ri && d < 27 && (o.bat || (o === m.u && (m.charge > .12 || m.arma > 0)))) { const k = clamp(1.4 + d * .11, 1.6, 3.6) / (d || 1); if (Math.hypot(b.x - p.x, b.y - p.y) < 6) { p.vx *= .8; p.vy *= .8; } else goTo(p, gx + (b.x - gx) * k, CY + (b.y - CY) * k, .42, dt); p.fx = p.d; p.fy = 0; return; } /* o pé foi para trás: planta e espera a batida */
    if (o && o.team !== p.team && naArea(p) && dist(p, b) < 1.45 && p.cd <= 0 && p.stun <= 0) { p.cd = .6; return aosPes(m, p, o); }
    if (!o && d < 13 && Math.abs(b.y - CY) < 14 && near(m, b, 1 - p.team).d > dist(p, b) * .8 && !(b.target && b.target.team === p.team)) return goTo(p, b.x, b.y, 1.1, dt);
    if (o && o.team !== p.team && d < (p.team === 0 && m.saiGol ? 26 : 15) && ((p.team === 0 && m.saiGol) || !m.ps.some(q => q.team === p.team && q !== p && !q.off && q.stun <= 0 && dist(q, o) < 5 && Math.hypot(q.x - gx, q.y - CY) < d - .4))) return goTo(p, gx + (b.x - gx) * .55, CY + (b.y - CY) * .55, dist(p, b) < 4 ? .7 : 1.04, dt); // cara a cara, sem zagueiro na frente: fecha o ângulo e chega firme
    const out = d < 18 ? 1.5 + d * .13 : d < 46 ? 3.9 : Math.min(10, 3.9 + (d - 46) * .17), k = out / (d || 1), ang = Math.abs(b.x - gx) < 9 && Math.abs(b.y - CY) > GOAL ? Math.sign(b.y - CY) * clamp((Math.abs(b.y - CY) - GOAL) * .25, 0, 1.7) : 0; /* bola longe: joga adiantado; ângulo fechado: cola na primeira trave */ goTo(p, gx + (b.x - gx) * k, CY + (b.y - CY) * k + ang, d < 30 ? .95 : .7, dt);
  }
  function ballStep(m, dt) {
    const b = m.ball; if (m.lat) { if (b.owner !== m.lat.k) m.lat = null; else if (m.lat.fase === 0 || m.lat.fase === 1 && m.lat.f < .2) { b.rx = b.ry = 0; return; } else { const k = b.owner; b.x = k.x; b.y = k.y; b.z = 1.85; b.rx = b.ry = 0; return; } }
    if (b.owner && b.maos) { const p = b.owner, k = 1 - Math.exp(-dt * 26), X = p.chao > 0 ? p.x + p.d * .35 : p.x + p.fx * .34, Y = p.chao > 0 ? p.y + (p.dive || 1) * .75 : p.y + p.fy * .3 + .04, Z = p.chao > 0 ? .25 : .72; b.x += (X - b.x) * k; b.y += (Y - b.y) * k; b.z += (Z - b.z) * k; b.rx = b.ry = 0; return; }
    if (b.owner) { const p = b.owner; const v = Math.hypot(p.vx, p.vy); p.toque = (p.toque || 0) + v * dt; const q = p.toque % 2.4 / 2.4, a = .7 + (v > 1 ? (.1 + v * .046) * Math.sin(q * Math.PI) : 0), k = 1 - Math.exp(-dt * 24), ax = b.x, ay = b.y; b.x += p.vx * dt; b.y += p.vy * dt; b.x += (p.x + p.fx * a - b.x) * k; b.y += (p.y + p.fy * a - b.y) * k; b.rx = (b.x - ax) / dt; b.ry = (b.y - ay) / dt; b.z = 0; if (b.x < 0 || b.x > W) b.x = clamp(b.x, .1, W - .1); if (p === m.u && !m.auto && !b.maos && Math.abs(p.vy) > 3 && ((b.y < 0 && p.vy < 0) || (b.y > H && p.vy > 0))) { m.st.lost++; return restart(m, 'throw', 1 - p.team, b.x, b.y); } b.y = clamp(b.y, .1, H - .1); return; }
    const ox = b.x, oy = b.y, oz = b.z, qc = passo(b, dt); if (qc) emit(m, 'quica', { v: qc });
    const sp = Math.hypot(b.vx, b.vy);
    // goleiro
    for (const p of [m.ps[0], m.ps[11]]) {
      if (b.shot && b.shot.p.team !== p.team && !b.shot.tried && !(p.stun > 0) && Math.abs(b.x - p.x) < 1 && b.z < 2.6) {
        const eu = p === m.u && !m.auto, f = p.a.def / 100, off = Math.abs(b.y - p.y), P = b.shot.pen; if (!P && off > (eu ? (p.diveT > 0 ? 1.95 + f * .7 : 1.15) : 1.3 + f * .85) + (tl(m, p, 'voo') ? .35 : 0) + (b.shot.pk && tl(m, p, 'pega') ? .3 : 0)) continue;
        b.shot.tried = true; if (P ? P.pega : Math.random() < clamp(.48 - (b.shot.meu || 0) - (b.shot.falta ? .26 : 0) + f * .78 - (sp - 26) * .02 - off * (eu ? tl(m, p, 'canto') ? .065 : .1 : .17) + (eu ? .12 : 0) + .05 * (p.fo || 0) - .03 * CH - (b.shot.falta || 0) + (tl(m, p, 'reflexo') ? .06 : 0) + (tl(m, p, 'queima') && b.shot.d < 11 ? .08 : 0) + (tl(m, p, 'dupla') && m.t < m.hab.def + 3 ? .12 : 0) + (tl(m, p, 'paredao') && m.st.saves >= 3 ? .05 : 0) + (b.shot.pk && tl(m, p, 'pega') ? .1 : 0), .08, .97)) {
          const sh = b.shot, alto = b.z > 1.7, tipo = Math.random() < clamp(.52 + f * .6 - (sp - 20) * .026 - off * .16 - .2 * CH + (tl(m, p, 'muralha') ? .2 : 0), .06, .97) ? 'agarra' : Math.random() < (1.02 - f) * .55 ? 'solta' : 'espalma'; if (off > .8 && !p.dive) p.dive = Math.sign(b.y - p.y);
          emit(m, 'save', { team: p.team, user: sh.p === m.u, mine: p === m.u, tipo, alto, z: b.z, off, v: sp }); if (p === m.u) { m.hab.def = m.t; m.st.saves++; rate(m, .32); if (sh.p.rv) ponto(m, true, 'defesa'); }
          if (tipo === 'agarra') { b.target = null; give(m, p); }
          else { const y = Math.sign(b.y - CY) || 1; b.cv = b.qd = 0; if (tipo === 'solta') { b.vx = p.d * rnd(3, 6); b.vy = rnd(-3, 3); b.vz = 1.5; } else if (alto) { b.vx = -p.d * 6; b.vy = y * 4; b.vz = 9.5; } else { b.vx = p.d * rnd(1, 5); b.vy = y * rnd(9, 15); b.vz = rnd(1, 4); } b.shot = null; b.last = p; b.target = null; p.cd = .5; p.chao = p.dive ? (.75 - f * .35) * (tl(m, p, 'mola') ? .5 : 1) : 0; } return;
        }
      }
    }
    if (b.barr) { if ((b.barr.t -= dt) <= 0 || !b.shot) b.barr = null; else for (const w of b.barr.l) if (Math.hypot(b.x - w.x, b.y - w.y) < .5 && !(b.barr.pula && b.shot.est === 'rasteira') && b.z < 1.62 + (w.pulo > 0 ? Math.sin((1 - w.pulo / .5) * Math.PI) * .38 : 0)) { if (b.shot.est === 'forte' && Math.random() < .42) { b.barr = null; b.vx *= .92; break; } emit(m, 'block', { barreira: 1, user: b.shot.p === m.u }); b.vx *= -.3; b.vy = b.vy * .3 + rnd(-5, 5); b.vz = rnd(1, 4); b.cv = 0; b.shot = null; b.barr = null; b.last = w; b.target = null; return; } }
    // trave, gol e saídas
    { const v = trave(b, ox, oy, oz); if (v > 1.5) { const s = b.shot; emit(m, 'trave', { v, user: !!s && s.p === m.u, team: s ? s.p.team : -1 }); b.shot = null; b.barr = null; lostPass(m); b.target = null; } }
    if (b.x <= 0 || b.x >= W) {
      const side = b.x <= 0 ? 1 : 0, r = clamp(((b.x <= 0 ? 0 : W) - ox) / ((b.x - ox) || 1), 0, 1), y = oy + (b.y - oy) * r, z = oz + (b.z - oz) * r;
      if (Math.abs(y - CY) < GOAL && z < BAR && !b.lat) return goal(m, side);
      if (b.shot && Math.abs(y - CY) < GOAL + 1.6 && z < BAR + 1) emit(m, 'miss', { user: b.shot.p === m.u });
      lostPass(m); if (b.last && b.last.team !== side) return mexe(m, 'corner', { team: side }), restart(m, 'corner', side, b.x <= 0 ? .5 : W - .5, b.y < CY ? .5 : H - .5); return restart(m, 'gk', 1 - side, b.x, CY);
    }
    if (b.y <= 0 || b.y >= H) { lostPass(m); return restart(m, 'throw', b.last ? 1 - b.last.team : 0, b.x, b.y); }
    // domínio
    if (disputa(m)) return; if (b.z > 2) return; let c = null, cd = 1e9;
    for (const p of m.ps) { if (p.off || p.cd > 0 || p.stun > 0 || (b.livre && p.team !== b.livre.team && Math.hypot(p.x - b.livre.x, p.y - b.livre.y) < 5)) continue; const d = dist(p, b), R = p === b.target ? 1.7 : p.user ? (m.auto ? 1.3 : 1.45 + p.a.def * .0055) + (tl(m, p, 'leitura') && p !== b.target ? .3 : 0) + (b.shot && b.shot.p.team && tl(m, p, 'bloqueio') ? .4 : 0) + (b.z > .9 && tl(m, p, 'alto') ? .5 : 0) : p.r === 'GOL' ? 1.6 : .9 + p.a.def * .004; const e = p === m.u && !m.auto ? d - .5 : d; if (d < (b.target && b.target !== p && b.target.team !== p.team && p.r !== 'GOL' && (p !== m.u || m.auto) ? R * (1 - .4 * gana(m, b.target)) : R) && e < cd) { cd = e; c = p; } } // na dividida, quem está perto é você
    if (!c) return; if (tocou(m, c)) return; { const q = b.target; if (q && c !== q && q.team !== c.team && c.r !== 'GOL' && !b.shot && (c !== m.u || m.auto) && Math.random() < .62 * gana(m, q)) { c.cd = .45; return; } } /* estica o pé e não alcança */ if (b.shot && c.r === 'GOL' && c.team !== b.shot.p.team && Math.hypot(b.vx, b.vy) > 4.5) return; // já teve a chance dele: não defende a mesma bola duas vezes
    if (b.shot && c.team === b.shot.p.team) return;
    if (c !== b.target && c.r !== 'GOL' && sp > 12 && Math.random() < (sp > 19 ? .95 - c.a.def * .0055 : .36 - c.a.def * .0032) - (c === m.u && !m.auto ? .14 : 0) - (tl(m, c, 'leitura') ? .12 : 0)) { c.cd = .3; if (!b.shot && b.target && b.target.team !== c.team && Math.random() < .3 + c.a.def * .005) { const k = .45, n = rnd(-.9, .9), vx = b.vx, vy = b.vy; b.vx = (vx * Math.cos(n) - vy * Math.sin(n)) * k; b.vy = (vx * Math.sin(n) + vy * Math.cos(n)) * k; b.vz = rnd(0, 2.5); b.cv = b.lat = 0; lostPass(m); b.target = null; b.last = c; emit(m, 'desvio', { user: c === m.u, k: c.k }); } return; } const inter1 = !b.shot && b.last && b.last.team !== c.team && b.target; if (!b.shot && b.last && b.last.team !== c.team && b.target && c.r !== 'GOL') emit(m, 'inter', { user: c === m.u, team: c.team, i: m.ps.indexOf(c) }); if (b.shot) { emit(m, 'block', {}); if (sp > 15 && c.r !== 'GOL' && Math.random() < .75) { /* chute forte bate e espirra */ const a = Math.atan2(-b.vy, -b.vx) + rnd(-1.5, 1.5), v = sp * rnd(.2, .42); Object.assign(b, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rnd(1, 5.5), cv: 0, qd: 0, gi: 0, lat: 0, shot: null, target: null, last: c }); c.cd = .35; return; } }
    if (b.z > 1.1) c.alto = m.t; if (c.r !== 'GOL' && b.last !== c) { // domínio: bola rápida, alta ou com marcador perto escapa de quem tem pouca técnica
      const dif = (1 + .3 * CH) * clamp((sp - 9) / 22, 0, .6) + (b.z > .7 ? .18 : 0) + (near(m, c, 1 - c.team).d < 1.8 ? .1 : 0);
      if (Math.random() < clamp(dif * (1.18 - c.a.dri / 100) * .72, 0, .42) * (tl(m, c, 'cola') ? .5 : 1) * (c !== m.u && !c.team && b.last === m.u && tl(m, m.u, 'peito') ? .4 : 1)) { const l = b.last, vx = b.vx, vy = b.vy; if (b.target && l && l.team === c.team && l !== c) { if (l === m.u) { m.st.passOk++; rate(m, .035); } m.assist = l; } else if (b.target && l === m.u) { m.st.lost++; rate(m, -.06); } b.vx = vx * .22 + c.vx * .7 + rnd(-2.6, 2.6); b.vy = vy * .22 + c.vy * .7 + rnd(-2.6, 2.6); b.vz = 1.4; b.z = Math.min(b.z, .5); b.cv = b.lat = 0; b.shot = null; b.target = null; b.last = c; c.cd = .3; if (c === m.u) rate(m, -.03); emit(m, 'escapou', { user: c === m.u, team: c.team }); return; }
    } if (inter1 && c.r !== 'GOL' && (c !== m.u || m.auto) && Math.min(b.y, H - b.y) < 15 && Math.random() < .42) { lostPass(m); b.target = null; return fora(m, c, c); } give(m, c);
  }
  /* trave e travessão: a bola bate no ferro e volta conforme o ângulo da batida. Devolve a força, ou 0 */
  function trave(b, ox, oy, oz) {
    const gx = b.x > W / 2 ? W : 0, R = .17; if (Math.min(Math.abs(b.x - gx), Math.abs(ox - gx)) > 1 || Math.abs(b.y - CY) > GOAL + 1.5) return 0; const dx = b.x - ox, dy = b.y - oy, dz = b.z - oz;
    const bate = (fx, fy, ex, ey) => { const a = ex * ex + ey * ey, h = fx * ex + fy * ey, c = fx * fx + fy * fy - R * R, D = h * h - a * c; if (a < 1e-9 || h >= 0 || D < 0) return -1; const s = (-h - Math.sqrt(D)) / a; return s > 1 ? -1 : Math.max(0, s); };
    for (const py of [CY - GOAL, CY + GOAL]) { const s = bate(ox - gx, oy - py, dx, dy); if (s < 0 || oz + dz * s > BAR + .1) continue; const x = ox + dx * s, y = oy + dy * s, L = Math.hypot(x - gx, y - py) || 1, nx = (x - gx) / L, ny = (y - py) / L, v = b.vx * nx + b.vy * ny; if (v >= 0) continue; b.x = x + nx * .01; b.y = y + ny * .01; b.z = oz + dz * s; b.vx -= 1.62 * v * nx; b.vy -= 1.62 * v * ny; b.cv = b.qd = 0; return -v; }
    if (Math.abs(b.y - CY) < GOAL) { const s = bate(ox - gx, oz - BAR, dx, dz); if (s >= 0) { const x = ox + dx * s, z = oz + dz * s, L = Math.hypot(x - gx, z - BAR) || 1, nx = (x - gx) / L, nz = (z - BAR) / L, v = b.vx * nx + b.vz * nz; if (v < 0) { b.x = x + nx * .01; b.y = oy + dy * s; b.z = Math.max(0, z + nz * .01); b.vx -= 1.62 * v * nx; b.vz -= 1.62 * v * nz; b.cv = b.qd = 0; return -v; } } } return 0;
  }
  /* rede: .9 m de fundo em cima e 1.9 m embaixo. A bola encosta, estica a malha até um limite e volta; nunca passa para o outro lado */
  const RB = .13, NX = BAR / Math.hypot(BAR, 1), NZ = 1 / Math.hypot(BAR, 1), malha = z => .9 + clamp(1 - z / BAR, 0, 1);
  /* bola que já saiu ou já entrou: segue viva até a reposição, com rede e placas em volta do campo */
  function sobra(m, dt) {
    const b = m.ball, f = Math.exp(-3.2 * dt); for (const p of m.ps) if (!p.off && !(m.next && m.next.k === p)) { p.x = clamp(p.x + p.vx * dt, .3, W - .3); p.y = clamp(p.y + p.vy * dt, .3, H - .3); p.vx *= f; p.vy *= f; }
    { const n = m.next; if (m.mode === 'wait' && n && n.type === 'throw' && !m.var) { const k = n.k || (n.k = cobraLat(m, n)); if (k) corre(k, clamp(n.x, 1.5, W - 1.5), n.y < CY ? -1 : H + 1, 7, dt); } }
    if (!b.sol || b.owner) return; const n = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy, b.vz) * dt / .12)); for (let i = 0; i < n; i++) solta(m, b, dt / n); // passos curtos: chute forte não pula a malha
  }
  function solta(m, b, dt) {
    const oy = b.y, qc = passo(b, dt); if (qc) emit(m, 'quica', { v: qc }); const s = b.x > W / 2 ? 1 : -1, gx = s > 0 ? W : 0; let d = (b.x - gx) * s, l = b.y - CY; const sl = Math.sign(l) || 1;
    const toca = (v, face, dentro) => { if (v > 1.2 && !(b.pegaT > 0)) { b.pegaT = .12; emit(m, 'rede', { v, dentro, face, y: b.y, z: b.z, s: sl, lado: s > 0 ? 1 : 0, um: !b.pega }); b.pega = 1; } }; if (b.pegaT > 0) b.pegaT -= dt;
    if (b.sol === 2) {
      b.puxa = b.puxaL = b.puxaT = 0; const fr = Math.exp(-7 * dt);
      const e = (d - malha(b.z)) * NX + RB; if (e > 0) { const u = b.vx * s * NX + b.vz * NZ; toca(u, 'fundo', 1); const k = Math.min(e, .55), w = u * Math.exp(-17 * dt) - k * 95 * dt, dv = (e > .55 ? Math.min(w, 0) : w) - u; b.vx = (b.vx + dv * NX * s) * (1 - (1 - fr) * .5); b.vz += dv * NZ; b.vy *= fr; if (e > .55) { b.x -= (e - .55) * NX * s; b.z = Math.max(0, b.z - (e - .55) * NZ); } b.puxa = k; }
      const el = Math.abs(l) - GOAL + RB; if (el > 0 && d > 0) { const u = b.vy * sl; toca(u, 'lado', 1); const k = Math.min(el, .35), w = u * Math.exp(-17 * dt) - k * 95 * dt; b.vy = sl * (el > .35 ? Math.min(w, 0) : w); b.vx *= fr; if (el > .35) b.y = CY + sl * (GOAL - RB + .35); b.puxaL = k * sl; }
      const et = b.z - BAR + RB + .04; if (et > 0) { toca(b.vz, 'teto', 1); const k = Math.min(et, .3), w = b.vz * Math.exp(-17 * dt) - k * 95 * dt; b.vz = et > .3 ? Math.min(w, 0) : w; b.vx *= fr; b.vy *= fr; if (et > .3) b.z = BAR - RB - .04 + .3; b.puxaT = k; }
      if ((b.x - gx) * s < .12) { b.x = gx + s * .12; if (b.vx * s < 0) b.vx *= -.1; } return;
    }
    /* por fora: sai pela face mais próxima (lado, teto ou fundo) */
    d = (b.x - gx) * s; l = b.y - CY; if (d > 0 && b.z < BAR + RB && Math.abs(l) < GOAL + RB) { const pf = (malha(b.z) - d) * NX + RB, pl = GOAL + RB - Math.abs(l), pt = d < 1 ? BAR + RB - b.z : 9;
      if (pf > 0) { if (pl <= pf && pl <= pt) { toca(Math.abs(b.vy) + 2, 'lado', 0); b.y = CY + sl * (GOAL + RB); b.vy = sl * Math.abs(b.vy) * .15; b.vx *= .6; } else if (pt <= pf) { toca(Math.abs(b.vz) + 2, 'teto', 0); b.z = BAR + RB; b.vz = Math.abs(b.vz) * .22; b.vx = b.vx * .85 + s * .25; b.vy *= .9; } else { const u = b.vx * s * NX + b.vz * NZ; toca(Math.abs(u) + 1, 'fundo', 0); b.x += pf * NX * s; b.z += pf * NZ; if (u < 0) { b.vx -= 1.25 * u * NX * s; b.vz -= 1.25 * u * NZ; } } } }
    if (b.x < -5 || b.x > W + 5) { b.x = clamp(b.x, -5, W + 5); b.vx *= -.35; b.vy *= .7; } if (b.y < -2.6 || b.y > H + 3.2) { b.y = clamp(b.y, -2.6, H + 3.2); b.vy *= -.35; b.vx *= .7; }
  }
  function lostPass(m) { const b = m.ball; if (b.target && b.last === m.u && m.u) { m.st.lost++; rate(m, -.06); } }
  /* em casa sem sofrer gol, o goleiro e a defesa ganham nota no fim */
  const fecho = m => m.u && m.score[1] === 0 && (DEF.includes(m.u.r) || m.u.r === 'VOL') ? (m.u.r === 'GOL' ? .8 : .5) : 0;
  return { versao: 'Beta · versão 0.9.31', FORMAS, BATE, JFALTA, JPEN, JOG, jogada, trocaJeito, nomeJeito, zona, arco, miraLat, em, vagaDe, fecho, mira, alvo, caminho, G, W, H, CY, GOAL, BAR, malha, BOXX, BOXY, create, update, offside, offLine, px, near, tardio, abreSerie, saldo, give, minuto, LIM };
})();
if (typeof module !== 'undefined') module.exports = Engine;
