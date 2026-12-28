/* Arbitragem: juiz e auxiliares em campo, bandeira, cartões e o painel do VAR */
const Arbitro = (() => {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lum = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, dif = (a, b) => { const x = lum(a), y = lum(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
  const parc = f => { f.parc = 1; return f; }, segura = (d, pose, a = .14, b = .84) => { const f = t => { const u = t / d, k = clamp(Math.min(u / a, (1 - u) / (1 - b)), 0, 1), s = k * k * (3 - 2 * k), o = {}; for (const q in pose) o[q] = pose[q] * s; return o; }; f.dur = d; return parc(f); };
  Object.assign(Gesto.P, {
    bandeira: segura(2.2, { aDx: -2.98, eD: .04, aDz: .05, hx: -.05 }, .1), cartao: segura(2.1, { aDx: -2.9, eD: .06, aDz: .08, hx: -.1 }, .12),
    marca: segura(1.7, { aDx: -1.5, eD: .04, aDz: .1, aEx: -1.35, eE: 2.2, aEy: -.45 }, .12), ouvido: segura(4.8, { aEx: -1.7, eE: 2.45, aEz: .75, aDx: -1.25, eD: .25, aDz: .3, hx: .1 }, .05, .95),
    vantagem: segura(1.5, { aEx: -1.35, aDx: -1.35, eE: .25, eD: .25, aEz: .18, aDz: .18, rx: .08 }, .2, .8),
    telinha: parc(Object.assign(t => { const k = clamp(Math.min(t / .25, (1.8 - t) / .25), 0, 1), a = clamp((t - .25) / 1.2, 0, 1), y = a < .4 ? -1.75 : a < .75 ? -1.75 + (a - .4) / .35 * .75 : -1, z = a < .4 ? a / .4 * .5 : a < .75 ? .5 : .5 - (a - .75) / .25 * .5; return { aEx: y * k, aDx: y * k, eE: .35 * k, eD: .35 * k, aEz: z * k, aDz: z * k, aEy: -.12 * k, aDy: -.12 * k }; }, { dur: 1.8 }))
  });
  /* o trio veste a cor mais distante dos dois times */
  const CORES = ['#e8dd35', '#23262e', '#4fb3dc', '#d9433a', '#8ad06a'];
  function trio(E, kits) {
    const cor = CORES.map(c => [c, Math.min(...kits.map(k => dif(c, k[0])))]).sort((a, b) => b[1] - a[1])[0][0], sk = Math.random() * 4 | 0;
    return [0, 1, 2].map(i => ({ ofic: 1, i, k: 22 + i, team: 2, r: 'ARB', d: 1, num: '', cor, x: i ? E.W * (i === 1 ? .62 : .38) : E.W / 2 - 5, y: i ? i === 1 ? -.9 : E.H + .9 : E.CY - 7, vx: 0, vy: 0, fx: 0, fy: 1, stun: 0, cd: 0, pulo: 0, run: i * 2, alt: 181 - i * 3, skin: (sk + i) % 4, hair: (sk + i * 2) % 4, lado: -1 }));
  }
  const look = (p, SK, HR, HC) => ({ roupa: 'time', shirt: p.cor, shirt2: '#15171d', baixo: '#15171d', meia: '#15171d', num: '', skin: SK[p.skin], hair: HR[(p.hair * 3 + 1) % HR.length], hc: HC[p.hair % HC.length], barba: ['rala', 'nada', 'nada'][p.i], sapato: '#23262e' });
  /* o juiz corre na diagonal, atrás do lance e fora do caminho da bola; os auxiliares seguem a linha do penúltimo defensor */
  function anda(E, g, of, dt) {
    if (!dt) return; const b = g.ball, [j] = of, pen = g.mode === 'pen' || g.mode === 'bp' && g.bp && g.bp.tipo === 'penalti' || g.next && g.next.type === 'pen', d = g.poss ? -1 : 1;
    for (const p of of) {
      let tx, ty, mx = 7;
      if (p.i) { const t = p.i - 1, L = Math.max(E.offLine(g, t), .5); tx = t ? E.W * (1 - L) : E.W * L; ty = p.y; mx = 7.6; if (p.para > 0) { p.para -= dt; tx = p.x; } }
      else if (g.var && g.var.fase) { tx = p.x; ty = p.y; }
      else if (pen) { const gx = b.x > E.W / 2 ? 1 : -1; tx = (gx > 0 ? E.W : 0) - gx * 12.5; ty = E.CY - 8.5; }
      else { if (Math.abs(b.y - E.CY) > 7) p.lado = b.y > E.CY ? -1 : 1; const at = d > 0 ? b.x / E.W : 1 - b.x / E.W; tx = b.x - d * (at > .72 ? 11 : 7.5); ty = b.y + p.lado * (at > .72 ? 8 : 9.5); const l = Math.hypot(p.x - b.x, p.y - b.y); if (l < 5) { tx = p.x + (p.x - b.x) / (l || 1) * 5; ty = p.y + (p.y - b.y || p.lado) / (l || 1) * 5; } for (const q of g.ps) { const e = Math.hypot(p.x - q.x, p.y - q.y); if (e < 1.6 && !q.off) { tx += (p.x - q.x) / (e || 1) * 3; ty += (p.y - q.y) / (e || 1) * 3; } } tx = clamp(tx, 5, E.W - 5); ty = clamp(ty, 5, E.H - 5); }
      const x = tx - p.x, y = ty - p.y, l = Math.hypot(x, y), v = l < .5 ? 0 : Math.min(mx, l * 1.3), k = 1 - Math.exp(-dt * 5); p.vx += ((l ? x / l * v : 0) - p.vx) * k; p.vy += ((l ? y / l * v : 0) - p.vy) * k; p.x += p.vx * dt; p.y += p.vy * dt;
    }
  }
  /* bandeira na mão do auxiliar e cartão na mão do juiz; m = [x, y] da mão na tela, s = tamanho */
  function mao(x, q, p, m, s) {
    const R = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(Math.round(m[0] + a * s), Math.round(m[1] + b * s), Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s))); };
    if (p.i) { const up = q.an === 'bandeira' && q.te > .12, y = up ? -1 : 1, o = up ? Math.round(Math.sin(q.te * 14)) : 0; R('#0e0b14', -1.5, up ? -14 : -1, 3, 15); R('#d9d3c0', -.5, up ? -13 : 0, 1, 13); const f = up ? -14 : 5; R('#0e0b14', 1, f - 1 + o * .5, 11, 10); R('#ffd23c', 1, f + o * .5, 10, 8); R('#e4452f', 1, f + o * .5, 5, 4); R('#e4452f', 6, f + 4 + o * .5, 5, 4); }
    else if (q.an === 'cartao' && q.te > .16) { R('#0e0b14', -4, -12, 8, 12); R(p.cartao === 'vermelho' ? '#e2342b' : '#ffd23c', -3, -11, 6, 10); }
  }
  /* ---------- VAR: a tela da cabine ---------- */
  const PORQUE = { linha: ['Checando impedimento', 'Gol confirmado', 'Gol anulado'], dentro: ['Checando o pênalti', 'Pênalti confirmado', ''], fora: ['Checando o pênalti', '', 'Falta fora da área'], nada: ['Checando o pênalti', '', 'Pênalti anulado'], falta: ['Checando o pênalti', 'Pênalti confirmado', ''] };
  const medida = c => c < 10 ? 'poucos centímetros' : `${c} cm`;
  const textos = v => ({ olha: PORQUE[v.porque][0], decide: PORQUE[v.porque][v.ok ? 1 : 2], sobre: v.tipo === 'gol' ? `${v.ok ? 'Posição legal' : 'Impedimento'} por ${medida(Math.round(Math.abs(v.g || 0) * 100))}` : { dentro: 'O contato foi dentro da área', fora: 'O contato foi fora da área', nada: 'Não houve falta', falta: 'Falta clara' }[v.porque] });
  const abre = el => { const d = document.createElement('div'); d.className = 'vart'; d.setAttribute('role', 'status'); d.innerHTML = '<div class="vmon" aria-hidden="true"><i></i><i></i><i></i><i></i></div><header><b>VAR</b><span></span></header><div class="vcam nums" aria-hidden="true"><span>Câmera 3</span><b></b></div><div class="vtr" aria-hidden="true"><i class="vpas"></i><i class="vcab"></i></div><p class="vdec"><b></b><span></span></p>'; el.append(d); return d; };
  /* linhas no gramado, por baixo dos jogadores: u é o avanço de cada traço, de 0 a 1 */
  function riscos(x, E, v, { X, Y }, u, u2, fim) {
    const cor = fim ? v.ok ? '#74e39a' : '#ff5a45' : '#ffd23c', y0 = Y(0), h = Y(E.H) - y0, R = (c, a, b, l, n) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), Math.round(l), Math.round(n)); };
    if (v.tipo === 'gol') {
      const L = v.team ? E.W * (1 - v.L) : E.W * v.L, a = X(L), c = X(L + v.d * v.g), gol = X(v.d > 0 ? E.W : 0); x.globalAlpha = .13 * u; R('#58b6ff', Math.min(a, gol), y0, Math.abs(gol - a), h); x.globalAlpha = 1;
      R('#0b0f16', a - 2, y0, 4, h * u); R('#58b6ff', a - 1, y0, 2, h * u); if (u2 > 0) { R('#0b0f16', c - 2, y0 + h * (1 - u2), 4, h * u2); R(cor, c - 1, y0 + h * (1 - u2), 2, h * u2); }
    } else {
      const d = v.d, bx = X(d > 0 ? E.W - E.BOXX : E.BOXX), gx = X(d > 0 ? E.W : 0), y1 = Y(E.CY - E.BOXY), y2 = Y(E.CY + E.BOXY); x.globalAlpha = .16 * u; R('#58b6ff', Math.min(bx, gx), y1, Math.abs(gx - bx), y2 - y1); x.globalAlpha = 1; R('#0b0f16', bx - 2, y1, 4, (y2 - y1) * u); R('#58b6ff', bx - 1, y1, 2, (y2 - y1) * u);
      if (u2 > 0) { const i = X(v.x), j = Y(v.y), r = 13 + (1 - u2) * 40; for (let n = 0; n < 28; n++) { const t = n / 28 * Math.PI * 2; R('#0b0f16', i + Math.cos(t) * r - 2, j + Math.sin(t) * r * .55 - 2, 5, 5); } for (let n = 0; n < 28; n++) { const t = n / 28 * Math.PI * 2; R(cor, i + Math.cos(t) * r - 1, j + Math.sin(t) * r * .55 - 1, 3, 3); } }
    }
  }
  /* o quadrado do VAR: as duas mãos saem do alto, descem pelos lados e se encontram embaixo. [x, y] é o centro, a vai de 0 a 1 */
  function quadrado(x, cx, cy, w, h, a, s = 1) {
    const tr = [w / 2, h, w / 2], tot = w + h; let falta = a * tot; const T = (c, i, j, l, n) => { x.fillStyle = c; x.fillRect(cx + i, cy + j, l, n); };
    for (const [c, g] of [['#0b0f16', 2 * s], ['#ffffff', 1 * s]]) { falta = a * tot; tr.forEach((L, i) => { const q = Math.min(L, Math.max(0, falta)); falta -= L; if (q <= 0) return; for (const l of [-1, 1]) if (i === 0) T(c, l > 0 ? 0 : -q, -h / 2 - g, q + (l > 0 ? g : 0), g * 2); else if (i === 1) T(c, l * w / 2 - g, -h / 2 - g, g * 2, q + g); else T(c, l > 0 ? w / 2 - q : -w / 2, h / 2 - g, q, g * 2); }); }
  }
  return { trio, look, anda, mao, abre, textos, riscos, quadrado };
})();
