/* Arbitragem: juiz e auxiliares em campo, bandeira, cartões e o painel do VAR */
const Arbitro = (() => {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lum = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, dif = (a, b) => { const x = lum(a), y = lum(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
  const parc = f => { f.parc = 1; return f; }, segura = (d, pose, a = .14, b = .84) => { const f = t => { const u = t / d, k = clamp(Math.min(u / a, (1 - u) / (1 - b)), 0, 1), s = k * k * (3 - 2 * k), o = {}; for (const q in pose) o[q] = pose[q] * s; return o; }; f.dur = d; return parc(f); };
  Object.assign(Gesto.P, {
    bandeira: segura(2.2, { aDx: -2.98, eD: .04, aDz: .05, hx: -.05 }, .1), cartao: segura(2.1, { aDx: -2.9, eD: .06, aDz: .08, hx: -.1 }, .12),
    marca: segura(1.7, { aDx: -1.5, eD: .04, aDz: .1, aEx: -1.35, eE: 2.2, aEy: -.45 }, .12), ouvido: segura(4.8, { aEx: -1.7, eE: 2.45, aEz: .75, aDx: -1.25, eD: .25, aDz: .3, hx: .1 }, .05, .95),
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
  /* ---------- painel do VAR ---------- */
  const PORQUE = { linha: ['Checando impedimento', 'Gol confirmado', 'Gol anulado'], dentro: ['Checando o pênalti', 'Pênalti confirmado', ''], fora: ['Checando o pênalti', '', 'Falta fora da área'], nada: ['Checando o pênalti', '', 'Pênalti anulado'], falta: ['Checando o pênalti', 'Pênalti confirmado', ''] };
  const abre = el => { const d = document.createElement('div'); d.className = 'varb'; d.setAttribute('role', 'status'); d.innerHTML = '<header><b>VAR</b><span></span></header><canvas width="264" height="132" aria-hidden="true"></canvas><p></p>'; el.append(d); return d; };
  const medida = c => c < 10 ? 'poucos centímetros' : `${c} cm`;
  function pinta(d, E, v, kits, t) {
    const T = PORQUE[v.porque], fim = v.fase === 2, h = d.querySelector('span'), p = d.querySelector('p'), tx = fim ? T[v.ok ? 1 : 2] : T[0], cm = Math.round(Math.abs(v.g || 0) * 100), sb = !fim ? 'A cabine está revendo o lance' : v.tipo === 'gol' ? v.ok ? `Posição legal por ${medida(cm)}` : `Impedimento por ${medida(cm)}` : { dentro: 'O contato foi dentro da área', fora: 'O contato foi fora da área', nada: 'Não houve falta', falta: 'Falta clara' }[v.porque];
    if (h.textContent !== tx) h.textContent = tx; if (p.textContent !== sb) p.textContent = sb; d.dataset.v = fim ? v.ok ? 'sim' : 'nao' : '';
    const c = d.querySelector('canvas'), x = c.getContext('2d'), w = c.width, H = c.height, H0 = H, a = v.foto[v.k], zg = v.tipo === 'gol' && v.foto.filter(q => q.team !== a.team && !q.off).sort((q, r) => (r.x - q.x) * v.d)[1] || a, e = v.tipo === 'gol' ? clamp((H0 - 52) / (Math.abs(zg.y - a.y) || 1), 4, 13) : 8.5, Lx = v.tipo === 'gol' ? v.team ? E.W * (1 - v.L) : E.W * v.L : 0, cx = v.tipo === 'gol' ? Lx + v.d * 1.5 : clamp(v.x, 8, E.W - 8), cy = v.tipo === 'gol' ? (a.y + zg.y) / 2 - 9 / e : v.y, X = q => Math.round((q - cx) * e + w / 2), Y = q => Math.round((q - cy) * e + H / 2), R = (k, i, j, l, n) => { x.fillStyle = k; x.fillRect(i, j, l, n); };
    for (let i = Math.floor((cx - w / e) / 5.75), n = i + w / e / 2; i < n + 12; i++) R(i % 2 ? '#2c6a3a' : '#327443', X(i * 5.75), 0, Math.ceil(5.75 * e) + 1, H);
    if (Y(0) > 0) R('#1b4527', 0, 0, w, Y(0)); if (Y(E.H) < H) R('#1b4527', 0, Y(E.H), w, H);
    const br = '#e9f0ea'; for (const s of [0, 1]) { const gx = s ? E.W : 0, bx = s ? E.W - E.BOXX : E.BOXX; R(br, X(gx) - 1, Y(0), 2, Y(E.H) - Y(0)); R(br, X(bx) - 1, Y(E.CY - E.BOXY), 2, Y(E.CY + E.BOXY) - Y(E.CY - E.BOXY)); for (const y of [E.CY - E.BOXY, E.CY + E.BOXY]) R(br, Math.min(X(gx), X(bx)), Y(y) - 1, Math.abs(X(gx) - X(bx)), 2); }
    const bon = (q, f) => { const i = X(q.x), j = Y(q.y); R('#0008', i - 5, j - 1, 11, 4); R('#0e0b14', i - 5, j - 17, 11, 18); R(kits[q.team][0], i - 4, j - 10, 9, 7); R('#e0b48c', i - 4, j - 16, 9, 6); R(kits[q.team][1], i - 4, j - 3, 9, 3); if (f) { R('#ffd23c', i - 1, j - 24, 3, 4); } };
    v.foto.filter(q => !q.off).sort((q, r) => q.y - r.y).forEach(q => bon(q, q === a));
    if (v.tipo === 'gol') { const k = fim ? 1 : clamp(t / 3.4, 0, 1), s = 1 - Math.pow(1 - k, 3), az = X(Lx), ver = X(Lx + v.d * v.g + v.d * (1 - s) * 7 * Math.cos(t * 5)); x.globalAlpha = .9; R('#58b6ff', az - 1, 0, 2, H); if (t > 1 || fim) R(fim ? v.ok ? '#74e39a' : '#ff5a45' : '#ffd23c', ver - 1, 0, 2, H); x.globalAlpha = 1; }
    else { const i = X(v.x), j = Y(v.y), r = fim ? 7 : 7 + Math.round((Math.sin(t * 6) + 1) * 3), k = fim ? v.ok ? '#74e39a' : '#ff5a45' : '#ffd23c'; for (const [q, y] of [[-r, 0], [r, 0], [0, -r], [0, r]]) R(k, i + q - 2, j + y - 2, 4, 4); }
  }
  return { trio, look, anda, mao, abre, pinta };
})();
