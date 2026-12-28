/* Boneco cabeçudo em pixel art. Um esqueleto simples dá a pose; cada parte é pintada pixel a pixel com contorno preto.
   Serve para qualquer ângulo e qualquer instante, então a partida, as cenas e os retratos usam o mesmo desenho.
   K é a finura do pixel: 1 na partida, 2 nas cenas e nos retratos (Boneco.hd). As medidas do corpo ficam sempre em unidades de K = 1. */
const Boneco = (() => { const faz = K => {
  const { sin, cos, abs, min, max, PI, round, hypot, atan2, asin, floor } = Math, W = 108 * K, H = 104 * K, X0 = 54, Y0 = 82, TPM = 33, QUADRIL = 19, TRONCO = 14;
  const [PELE, CAMISA, DET, CALCAO, MEIA, CHUT, MAO, CAB, BRANCO, TINTA, RASPA, BOCA, AGUA, PANO, , , , MANGA, PUNHO, NUMERO, LATERAL] = Array(21).keys(), FORA = 255, EMENDA = 254, COSTURA = 253;
  /* cinco tons por cor: 0 sombra, 1 base, 2 luz, 3 sombra funda, 4 brilho. V(região, tom) fixa o tom; região * 8 deixa a luz decidir */
  const T = (r, t = 1) => 1 + r * 5 + t, V = (r, t) => r * 8 + t + 1, DESCE = [3, 0, 1, 3, 2], SOBE = [1, 2, 4, 0, 4], HS = Array.from({ length: 64 }, (_, i) => { const x = sin(i * 127.1 + 3) * 43758.5; return x - floor(x); }), FIO = K === 1 ? 6 : 9;
  /* ---------- matrizes 3×3 em linha ---------- */
  const mu = (a, b) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return o; }, rx = a => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }, ry = a => { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }, rz = a => { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const ap = (m, x, y, z, o = [0, 0, 0]) => [m[0] * x + m[1] * y + m[2] * z + o[0], m[3] * x + m[4] * y + m[5] * z + o[1], m[6] * x + m[7] * y + m[8] * z + o[2]];
  const ZERO = {}; for (const k of 'px py pz rx ry rz cx cy cz hx hy hz aEx aEy aEz eE fE mE aDx aDy aDz eD fD mD lEx lEy lEz kE tE lDx lDy lDz kD tD al'.split(' ')) ZERO[k] = 0; ZERO.s = 1; ZERO.up = 0; ZERO.eE = ZERO.eD = .22; ZERO.aEz = ZERO.aDz = .1; ZERO.lEz = ZERO.lDz = .03; ZERO.lEy = .14; ZERO.lDy = -.14;
  const CH = Object.keys(ZERO), mistura = (a, b, k, o = {}) => { for (const c of CH) { const x = a[c] ?? ZERO[c], y = b[c] ?? ZERO[c]; o[c] = x + (y - x) * k; } return o; };
  /* ---------- esqueleto ---------- */
  function ossos(p) {
    const g = k => p[k] ?? ZERO[k], R = mu(mu(ry(g('ry')), rx(g('rx'))), rz(g('rz'))), q = [g('px') * 20, QUADRIL + g('py') * 16, g('pz') * 20], meio = mu(R, mu(mu(rx(g('cx') * .5), ry(g('cy') * .5)), rz(g('cz') * .5))), C = mu(R, mu(mu(rx(g('cx')), ry(g('cy'))), rz(g('cz')))), m = ap(meio, 0, TRONCO * .5, 0, q), n = ap(C, 0, TRONCO * .5, 0, m), Hd = mu(C, mu(mu(rx(g('hx') * .7), ry(g('hy'))), rz(g('hz')))), cab = ap(Hd, 0, 10.2, 1, n), o = { q, m, n, cab, Hd, C, R };
    for (const [s, i] of [['E', 1], ['D', -1]]) {
      const b0 = ap(C, i * 8, TRONCO * .5 - 3, 0, m), A = mu(mu(mu(C, rx(g(`a${s}x`))), rz(i * (g(`a${s}z`) + .06))), ry(i * g(`a${s}y`))), es = 1 + g('al') * .5, b1 = ap(A, 0, -6.5 * es, 0, b0), B = mu(A, rx(-g(`e${s}`))), b2 = ap(B, 0, -7 * es, 0, b1); o['a' + s] = [b0, b1, b2];
      const l0 = ap(R, i * 3.7, -.5, 0, q), L = mu(mu(mu(R, rx(g(`l${s}x`))), rz(i * g(`l${s}z`))), ry(g(`l${s}y`))), l1 = ap(L, 0, -8.2, 0, l0), K = mu(L, rx(g(`k${s}`))), l2 = ap(K, 0, -8.4, 0, l1), F = mu(K, rx(g(`t${s}`))), l3 = ap(F, 0, -.6, 4.4, l2); o['l' + s] = [l0, l1, l2, l3];
    }
    const s = g('s'), up = g('up'); if (up) for (const v of [q, m, n, cab, ...o.aE, ...o.aD, ...o.lE, ...o.lD]) v[1] += up; if (s > 0) { let b = 99; for (const l of [o.lE, o.lD]) b = min(b, l[2][1] - 2.3, l[3][1] - 1.7); const d = -(b - up) * s + max(0, g('py')) * 30 * s; for (const v of [q, m, n, cab, ...o.aE, ...o.aD, ...o.lE, ...o.lD]) v[1] += d; } return o;
  }
  /* ---------- penteados: volume dos lados e do topo; até onde o cabelo desce na testa, na têmpora e na nuca ---------- */
  const PENT = {
    curto: { l: 1, t: 2, f: -5, m: 1, n: 7 }, social: { l: 1.2, t: 2.6, f: -5, m: 1, n: 7, risca: 1 }, degrade: { l: .6, t: 2.4, f: -5.500, m: 2, n: 7, fade: -3 }, raspado: { l: .4, t: .8, f: -6, m: 1, n: 6, raspa: 1 }, calvo: { l: 1, t: -1, f: -30, m: 2, n: 7, coroa: 1 }, topete: { l: .7, t: 2.500, f: -5, m: 1, n: 7, topo: 1 }, franja: { l: 1.500, t: 2.4, f: -.500, m: 3, n: 8, dente: 1 }, moicano: { l: .3, t: .5, f: -6, m: 1, n: 6, raspa: 1, crista: 1 },
    cacheado: { l: 2.6, t: 4, f: -3.500, m: 2, n: 8, caracol: 1 }, black: { l: 4.2, t: 5.800, f: -4.500, m: 3, n: 9, caracol: 1 }, nago: { l: .7, t: 1.4, f: -6, m: 0, n: 7, risco: 1, longo: 13, fino: 1 }, trancas: { l: 1.8, t: 2.500, f: -4.500, m: 5, n: 9, risco: 1, longo: 21 }, dreads: { l: 2.500, t: 3.4, f: -4, m: 6, n: 9, risco: 1, longo: 16, dente: 1 }, coque: { l: .8, t: 1.500, f: -5, m: 1, n: 7, coque: 1 },
    chanel: { l: 2.500, t: 2, f: -2, m: 9, n: 10, longo: 11 }, ondulado: { l: 2.4, t: 2.6, f: -4.500, m: 8, n: 10, longo: 15, onda: 1 }, longo: { l: 1.6, t: 2, f: -4.500, m: 8, n: 10, longo: 22 }, rabo: { l: .8, t: 1.500, f: -5, m: 1, n: 7, rabo: 1 }, cacheadao: { l: 4, t: 4, f: -3.500, m: 9, n: 10, longo: 17, caracol: 1 }, bone: { l: 1, t: 2, f: -4.500, m: 1, n: 7, bone: 1 }
  };
  const ROSTO = { neutro: {}, serio: { so: 1 }, feliz: { bo: 'sorri' }, riso: { ol: 'arco', bo: 'ri', so: -1 }, triste: { inc: 1, bo: 'cai' }, bravo: { inc: -1, so: 1, bo: 'dente' }, surpreso: { so: -2, ol: 'grande', bo: 'o' }, pensa: { so: -1, bo: 'lado', meio: 1 }, ironico: { bo: 'lado', um: 1 }, choro: { inc: 1, ol: 'fecha', bo: 'cai', la: 1 } };
  const NUM = [[14, 27, 27, 27, 27, 27, 14], [6, 14, 6, 6, 6, 6, 15], [30, 3, 3, 14, 24, 24, 31], [30, 3, 3, 14, 3, 3, 30], [27, 27, 27, 31, 3, 3, 3], [31, 24, 30, 3, 3, 3, 30], [14, 24, 24, 30, 27, 27, 14], [31, 3, 3, 6, 6, 12, 12], [14, 27, 27, 14, 27, 27, 14], [14, 27, 27, 15, 3, 3, 14]];
  let buf = new Uint8Array(W * H); const rasc = new Uint8Array(W * H), tmp = new Uint8Array(W * H); let bx0, bx1, by0, by1, tx0, tx1, ty0, ty1;
  const abre = () => { tx0 = W; tx1 = -1; ty0 = H; ty1 = -1; }, pt = (x, y, v) => { if (x < K || y < K || x >= W - K || y >= H - K) return; tmp[y * W + x] = v; if (x < tx0) tx0 = x; if (x > tx1) tx1 = x; if (y < ty0) ty0 = y; if (y > ty1) ty1 = y; };
  /* fecha uma parte: contorna e cola por cima do que já existe. solto: cabelo comprido, que se emenda ao da cabeça em vez de ganhar contorno ali */
  const fecha = solto => {
    if (tx1 < 0) return; for (let y = ty0 - K; y <= ty1 + K; y++) { const l = y * W, f = l + tx1 + K; for (let i = l + tx0 - K; i <= f; i++) { const v = tmp[i]; if (v) buf[i] = v; else if (tmp[i - 1] | tmp[i + 1] | tmp[i - W] | tmp[i + W] || (K > 1 && (tmp[i - 2] | tmp[i + 2] | tmp[i - 2 * W] | tmp[i + 2 * W] | tmp[i - W - 1] | tmp[i - W + 1] | tmp[i + W - 1] | tmp[i + W + 1]))) buf[i] = solto ? (tmp[i + W] || tmp[i + W * K] ? COSTURA : EMENDA) : FORA; } }
    for (let y = ty0; y <= ty1; y++) tmp.fill(0, y * W + tx0, y * W + tx1 + 1); bx0 = min(bx0, tx0 - K); bx1 = max(bx1, tx1 + K); by0 = min(by0, ty0 - K); by1 = max(by1, ty1 + K);
  };
  /* membro: tubo de a até b; cor(u, e) dá a região: u é o comprimento e e vai de -1 (esquerda da tela) a 1 (direita) */
  const tubo = (a, b, r, cor, r2 = r) => {
    r *= K; r2 *= K; const ax = a[0] * K, ay = a[1] * K, bx = b[0] * K, by = b[1] * K, dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || .01, Li = 1 / Math.sqrt(L2), M = max(r, r2), R = M + 1, xf = min(max(ax, bx) + R, W - 1 - K), yi = floor(min(ay, by) - R), yf = min(max(ay, by) + R, H - 1 - K), dr = r2 - r, M2 = M * M;
    for (let y = max(K, yi); y <= yf; y++) { const py = y + .5 - ay, pyd = py * dy, l = y * W; let e0 = -1, e1 = -1, t0 = 0, t1 = 1; if (dy > .01 || dy < -.01) { t0 = (py - M) / dy; t1 = (py + M) / dy; if (t0 > t1) { const t = t0; t0 = t1; t1 = t; } if (t0 > 1 || t1 < 0) continue; if (t0 < 0) t0 = 0; if (t1 > 1) t1 = 1; } const g0 = ax + dx * t0, g1 = ax + dx * t1, x0 = max(K, floor((g0 < g1 ? g0 : g1) - M - 1)), x1 = min(xf, (g0 > g1 ? g0 : g1) + M + 1);
      for (let x = x0; x <= x1; x++) { const px = x + .5 - ax; let u = (px * dx + pyd) / L2; u = u < 0 ? 0 : u > 1 ? 1 : u; const ex = px - dx * u, ey = py - dy * u, q = ex * ex + ey * ey; if (q > M2) { if (e0 >= 0) break; continue; } const rr = r + dr * u; if (q <= rr * rr) { const k = ex * .8 + ey * .6, z = cor(u, (px * dy - py * dx) * Li / rr), t = z & 7; tmp[l + x] = T(z >> 3, t ? t - 1 : k > rr * .38 ? 0 : k < -rr * .62 ? 2 : 1); if (e0 < 0) e0 = x; e1 = x; } }
      if (e0 >= 0) { if (e0 < tx0) tx0 = e0; if (e1 > tx1) tx1 = e1; if (y < ty0) ty0 = y; if (y > ty1) ty1 = y; } }
  };
  /* cabeça e cabelo custam caro e mudam pouco: cada ângulo é pintado uma vez por pessoa e depois só colado */
  const Q = PI / 24, NEXP = Object.keys(ROSTO);
  const lista = new Int16Array(W * H * 3);
  function cola(o, k, x, y, f) {
    let l = o.memo.get(k); if (!l) { const b = buf, g = [bx0, bx1, by0, by1]; buf = rasc; bx0 = W; bx1 = 0; by0 = H; by1 = 0; f(); let m = 0; for (let j = by0; j <= by1; j++) for (let i = bx0, n = j * W + bx0; i <= bx1; i++, n++) { const v = buf[n]; if (v) { lista[m] = i - 54 * K; lista[m + 1] = j - 52 * K; lista[m + 2] = v; m += 3; buf[n] = 0; } } l = { p: lista.slice(0, m), a: bx0 - 54 * K, b: bx1 - 54 * K, c: by0 - 52 * K, d: by1 - 52 * K }; buf = b; [bx0, bx1, by0, by1] = g; if (o.memo.size > 4000) { const v = o.memo.keys(); for (let i = 0; i < 24; i++) o.memo.delete(v.next().value); } o.memo.set(k, l); }
    const p = l.p; for (let i = 0; i < p.length; i += 3) { const a = x + p[i], b = y + p[i + 1]; if (a >= 0 && b >= 0 && a < W && b < H) { let v = p[i + 2]; const n = b * W + a; if (v >= COSTURA && v < FORA) { const j = (buf[n] - 1) / 5 | 0; v = buf[n] && buf[n] < COSTURA && (j === CAB || j === RASPA) ? (v === COSTURA ? buf[n] : T(CAB, 3)) : FORA; } buf[n] = v; } } bx0 = max(0, min(bx0, x + l.a)); bx1 = min(W - 1, max(bx1, x + l.b)); by0 = max(0, min(by0, y + l.c)); by1 = min(H - 1, max(by1, y + l.d));
  }
  /* o: aparência já preparada por prep(); p pose; giro em volta do eixo vertical; el altura da câmera em radianos; e expressão; f {pisca, fala} */
  function pinta(o, p, giro, el = .12, e = 'neutro', f = {}) {
    for (let y = by0; y <= by1; y++) buf.fill(0, y * W + bx0, y * W + bx1 + 1); bx0 = W; bx1 = 0; by0 = H; by1 = 0; const k = ossos(p), cg = cos(giro), sg = sin(giro), ce = cos(el), se = sin(el), pj = v => { const x = v[0] * cg + v[2] * sg, z = v[2] * cg - v[0] * sg; return [X0 + x, Y0 - v[1] * ce + z * se, z]; }, dir = (m, x, y, z) => { const v = ap(m, x, y, z), a = v[0] * cg + v[2] * sg, b = v[2] * cg - v[0] * sg; return [a, -v[1] * ce + b * se, b * ce + v[1] * se]; };
    const q = pj(k.q), n = pj(k.n), cb = pj(k.cab), fc = dir(k.C, 0, 0, 1), partes = [], time = o.roupa === 'time', FRISO = o.pano ? PUNHO : DET, lado = (m, i) => { const v = dir(m, i, 0, 0); return e => v[2] > -.35 && abs(e - v[0] * .86) < (K > 1 ? .11 : .15); }, claro = o.solaE ? V(CHUT, 3) : V(BRANCO, 1);
    for (const s of ['E', 'D']) {
      const l = k['l' + s].map(pj); partes.push([(l[1][2] + l[2][2]) / 2 - 3.5 + (l[1][2] > 5 ? 6 : 0), () => { const fx = lado(k.R, s === 'E' ? 1 : -1), dp = l[3][0] - l[2][0], sola = abs(dp) > 1.2 ? -Math.sign(dp) : 0; abre();
        tubo(l[1], l[2], 2.7, o.calca ? () => CALCAO * 8 : (u, e) => u < .3 ? (u < .1 ? V(PELE, 0) : PELE * 8) : time && u < .46 ? FRISO * 8 : u > .52 && u < .6 && e > -.1 ? V(MEIA, 0) : MEIA * 8, 2.3);
        tubo(l[2], l[3], 2.3, (u, e) => sola && e * sola > .62 ? claro : u > .3 && u < .55 && e * (sola || 1) < -.1 ? V(CHUT, sola ? 4 : 2) : CHUT * 8, 2.1);
        tubo(l[0], l[1], 3.5, o.calca ? (u, e) => u > .82 && abs(e) < .7 ? V(CALCAO, 0) : CALCAO * 8 : (u, e) => u > .9 ? (u < .98 ? V(PELE, 0) : PELE * 8) : u > .82 ? (K > 1 ? V(CALCAO, 0) : CALCAO * 8) : time && (!o.pano || o.friso) && fx(e) ? (o.pano ? LATERAL : DET) * 8 : u > .5 && u < .58 && e > .1 && e < .7 ? V(CALCAO, 0) : CALCAO * 8, o.calca ? 2.9 : 3.4); fecha(); }]);
      const a = k['a' + s].map(pj), m = a[2]; if (m[1] < cb[1] + 7 && m[2] < cb[2] + 6 && abs(m[0] - cb[0]) < 14.8) { const d = m[0] < cb[0] || (m[0] === cb[0] && s === 'D') ? -1 : 1, dx = cb[0] + d * 14.8 - m[0]; m[0] += dx; a[1][0] += dx * .6; }
      partes.push([a[0][2] * .9 + (a[1][2] + a[2][2]) * .35 + (m[1] < n[1] && m[2] > 3 ? 14 : 1), () => { const emb = K > 1 && s === 'D' && time ? lado(k.C, -1) : null, M0 = o.pano ? MANGA : CAMISA, P0 = o.pano ? PUNHO : o.barra ? DET : CAMISA; abre();
        tubo(a[1], m, 2.4, o.manga ? (u, e) => u > .86 ? V(o.roupa === 'agasalho' ? DET : CAMISA, 0) : u > .3 && u < .42 && e > -.2 ? V(CAMISA, 0) : CAMISA * 8 : u => u < .16 ? V(PELE, 0) : PELE * 8, 2.2);
        tubo(m, [m[0] + (m[0] - a[1][0]) * .16, m[1] + (m[1] - a[1][1]) * .16], 2.7, (u, e) => K > 1 && u > .4 && abs(e - .1) < .1 ? V(MAO, 0) : MAO * 8);
        tubo(a[0], a[1], 3, (u, e) => !o.manga && u > .8 ? (u > .95 ? V(P0, 0) : P0 * 8) : emb && u > .34 && u < .58 && emb(e) ? V(o.pano ? NUMERO : DET, 1) : (u > .5 && u < .62 && e > -.15) || (u > .3 && u < .38 && e > .3) ? V(M0, 0) : M0 * 8, 2.9); if (o.faixaC && s === 'E') { const c = [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2]; tubo(c, [c[0] + .5, c[1] + 1], 3, () => BRANCO * 8); } fecha(); }]);
    }
    partes.push([(q[2] + n[2]) / 2, () => tronco(o, q, n, fc)]);
    const up = dir(k.Hd, 0, 1, 0), fr = dir(k.Hd, 0, 0, 1); let ul = hypot(up[0], up[1]); let ux = ul > .25 ? up[0] / ul : 0, uy = ul > .25 ? up[1] / ul : -1; if (abs(ux) < .13) { ux = 0; uy = uy > 0 ? 1 : -1; } const lx = -uy, ly = ux, lat = fr[0] * lx + fr[1] * ly, vis = fr[2], lon = atan2(lat, vis), sob = fr[0] * ux + fr[1] * uy, st = PENT[o.hair];
    const qt = max(-24, min(24, round(atan2(ux, -uy) / Q))), ql = round(lon / Q), qs = round(max(-5, min(6, -sob * 8 - .5))), qb = round((p.cy || 0) * 4), qx = floor(cb[0] * K), qy = floor(cb[1] * K), feito = (k, f) => cola(o, k, qx, qy, () => { const a = qt * Q, ux = sin(a), uy = -cos(a); f({ x: 54, y: 52, ux, uy, lx: -uy, ly: ux, lon: ql * Q, sh: qs, st, bal: qb }); });
    if (st && (st.longo || st.rabo)) partes.push([cb[2] - 9 * cos(lon) - (cos(lon) > 0 ? 6 : -6), () => feito(1e6 + (qb + 9) * 1e4 + (qt + 30) * 60 + ql + 30, c => tras(o, c))]);
    partes.push([cb[2] + 4, () => feito(((qs + 6) * 12 + NEXP.indexOf(e)) * 1e4 * 200 + (f.pisca ? 1e4 * 100 : 0) + (f.fala > .55 ? 1e4 * 50 : f.fala > .2 ? 1e4 * 25 : 0) + 2e6 * 200 + (qt + 30) * 60 + ql + 30, c => cabeca(o, c, e, f))]); partes.sort((a, b) => a[0] - b[0]); for (const c of partes) c[1](); return { x: bx0, y: by0, w: max(1, bx1 - bx0 + 1), h: max(1, by1 - by0 + 1), k, pj };
  }
  const junta = [];
  function tronco(o, q, n, fc) {
    abre(); const L = max(4, hypot(n[0] - q[0], n[1] - q[1])) + 1, ax = (n[0] - q[0]) / (L - 1), ay = (n[1] - q[1]) / (L - 1), al = hypot(ax, ay) || 1, dx = al > .1 ? ax / al : 0, dy = al > .1 ? ay / al : -1, px = -dy, py = dx, lat = fc[0] * px + fc[1] * py, vis = fc[2], C = abs(vis), S = min(1, abs(lat)), w0 = 7.700 * C + 5.600 * S, w1 = 8.800 * C + 5.400 * S, cf = lat * 5.4, wM = max(w0, w1), pn = o.pano, giro = pn ? atan2(lat, vis) : 0, TL = L - 1.1, FR = pn ? PUNHO : DET, NR = pn ? NUMERO : DET, time = o.roupa === 'time', ns = o.num != null ? String(o.num) : '', NW = ns.length * 6 - 1;
    /* número das costas: letra de 5 por 7 */
    const numero = (v, t) => { const c = floor(v + cf + (NW + 1) / 2), l = floor(t - 2.6); return l >= 0 && l < 7 && c >= 0 && c < NW && c % 6 < 5 && (NUM[+ns[c / 6 | 0]][l] >> (4 - c % 6) & 1); };
    const gc = cos(giro), gs = sin(giro), X0 = floor((min(q[0], n[0]) - 11) * K), X1 = (max(q[0], n[0]) + 11) * K, UM = L + 2.5; for (let y = floor((min(q[1], n[1]) - 11) * K); y < (max(q[1], n[1]) + 11) * K; y++) { const b = (y + .5) / K - q[1]; let i0 = -99, i1 = 99; /* limites de a: |v| cabe na largura e u no comprimento */ if (px > .02 || px < -.02) { const s = (-wM - b * py) / px, t = (wM - b * py) / px; i0 = max(i0, min(s, t)); i1 = min(i1, max(s, t)); } if (dx > .02 || dx < -.02) { const s = (-2.5 - b * dy) / dx, t = (UM - 2.5 - b * dy) / dx; i0 = max(i0, min(s, t)); i1 = min(i1, max(s, t)); } const xa = max(X0, floor((i0 + q[0]) * K) - 1), xb = min(X1, (i1 + q[0]) * K + 1); for (let x = xa; x < xb; x++) {
      const a = (x + .5) / K - q[0], v = a * px + b * py; if (v > wM || v < -wM) continue; const u = a * dx + b * dy + 2.500, m = u / (L + 2.500); if (u < 0 || m > 1) continue; let w = w0 + (w1 - w0) * m; if (m > .9) w -= 1.500; if (u < 1) w -= .800; if (abs(v) > w) continue; const av = abs(v), t = L + 2.5 - u; let s = v > w * .55 ? 0 : v < -w * .66 ? 2 : 1;
      /* caimento do pano: rugas na axila e na cintura, sombra da cabeça e da barra */
      { const b1 = t - 5.6 - (w - av) * .55, b2 = u - 5.2 - av * .42; if ((w - av < 4.4 && b1 > -.5 && b1 < .5) || (u > 3.6 && av > 2.4 && av < w - .8 && b2 > -.5 && b2 < .5)) s = DESCE[s]; else if (K > 1 && v < 0 && ((w - av < 3.6 && b1 >= .5 && b1 < 1) || (av > 2.8 && b2 >= .5 && b2 < 1))) s = SOBE[s]; if (t < 2.4 || (u > 3.6 && u < 4.4) || (u > 2.6 && u <= 3.6)) s = DESCE[s]; }
      let r = u < 3.6 ? CALCAO : CAMISA, h = v - cf, to = s;
      if (pn && r === CAMISA) { const g = v / w, gg = g * gc - Math.sqrt(max(0, 1 - g * g)) * gs; r = PANO + pn[min(12, max(0, floor((1 - (u - 3.6) / TL) * 13))) * 16 + min(15, max(0, floor((gg * .5 + .5) * 16)))]; if (vis < -.12 && ns) { if (o.liso && abs(v + cf + .5) < NW / 2 + 1.5 && t > 1.6 && t < 10.6) r = PANO + o.fundo; if (numero(v, t)) { r = NUMERO; to = v > w * .6 ? 0 : 1; } } }
      if (r === CAMISA) {
        if (vis > .12) { // frente
          if (o.roupa === 'terno' || o.roupa === 'jaleco') { const ab = (o.roupa === 'terno' ? 3.4 : 2.700) * m; if (abs(h) < ab) { r = o.roupa === 'terno' ? (abs(h) < 1 ? BOCA : BRANCO) : DET; to = 1; } else if (abs(h) < ab + 1) to = 0; }
          else if (o.roupa === 'agasalho') { if (abs(h) < .600) { r = DET; } if (t < 2) r = DET; } else if (o.roupa === 'moletom') { if (t < 2.200) to = 0; if (abs(h) > 1 && abs(h) < 2 && t < 6) { r = DET; to = 1; } if (u < 7 && u > 6 && abs(h) < 5) to = 0; } else if (t < 1.7 && abs(h) < 4) r = DET;
        } else if (vis < -.12 && ns && numero(v, t)) { r = DET; to = 1; } }
        if (o.lista && r === CAMISA && ((floor(v - cf + 30) / 3 | 0) & 1)) r = DET;
      if (time && u >= 3.6 && vis > .12) { const ah = abs(h), g = 3.5 - ah * .85, X = v - round(cf) - 3.5, Y = t - 3.6; // gola em V e escudo
        if (t < g - 1.2) { r = PELE; to = 0; } else if (t < g) { r = FR; to = t < 1.6 ? 0 : 1; }
        else if (Y > 0 && Y < 3.2 && abs(X) < (Y < 1.8 ? 1.5 : 3.3 - Y)) { const d = K > 1 && abs(X) < 1 && Y > .6 && Y < 2.2 - abs(X) * .4; r = d ? (pn ? PANO + (X < 0 ? 1 : 0) : CAMISA) : NR; to = d ? 0 : X > .6 ? 0 : 1; } }
      else if (time && u >= 3.6 && vis < -.12 && t < 1.5 && abs(v) < 4.5) { r = FR; to = 0; }
      pt(x, y, T(r, to));
    } } fecha();
    /* a cintura e as pernas são o mesmo pano: tira o contorno que separava as duas partes */
    { const reg = (x, y) => { x = round(x); y = round(y); if (x < 0 || y < 0 || x >= W || y >= H) return 0; const v = buf[y * W + x]; return v && v < COSTURA && ((v - 1) / 5 | 0) === CALCAO ? v : 0; }, cx = q[0] * K, cy = q[1] * K, R = 9 * K;
      for (let y = max(0, floor(cy - R)); y <= min(H - 1, cy + R); y++) for (let x = max(0, floor(cx - R)); x <= min(W - 1, cx + R); x++) { if (buf[y * W + x] !== FORA) continue; let a = 0, b = 0; for (let i = 1; i <= K + 1; i++) { a = a || reg(x + dx * i, y + dy * i); b = b || reg(x - dx * i, y - dy * i); } if (a && b) junta.push(y * W + x, b); }
      for (let i = 0; i < junta.length; i += 2) buf[junta[i]] = junta[i + 1]; junta.length = 0; }
  }
  /* ---------- textura dos fios ---------- */
  const mod = (a, n) => ((a % n) + n) % n;
  /* cachos: argolinhas com luz em cima à esquerda e um vão escuro entre elas */
  const cacho = (x, y, escuro) => { const s = K === 1 ? 4 : 3.8, l = floor(y / (s * .86)), cx = mod(x + (l & 1) * s / 2 + HS[l & 63] * 1.2, s) - s / 2, cy = mod(y, s * .86) - s * .43, r = hypot(cx, cy), a = cx + cy; const t = r > s * .5 ? 3 : a < -s * .22 ? (r > s * .3 && K > 1 ? 4 : 2) : r < s * .17 || a > s * .34 ? 0 : 1; return escuro ? DESCE[t] : t; };
  /* tranças: gomos em V, um atrás do outro */
  const trança = (f, y) => f < .14 || f > .9 ? 3 : mod(y + abs(f - .5) * 3.2, 2.6) < .85 ? 0 : f < .42 ? 2 : 1;
  /* fios lisos: mechas de tons diferentes e uma faixa de brilho de borda irregular */
  const mecha = (s, u, d, larg, faixa) => { const j = HS[s & 63], k = HS[(s * 7 + 11) & 63], b = d - faixa - (j - .5) * 2.6 - u * u * .012; if (u > larg * (.36 + j * .26)) return u > larg * (.8 + k * .16) ? 3 : 0; if (u < larg * .3 + k * 2 && b > -1.3 && b < 1.3) return k > .45 && abs(b) < .75 ? 4 : 2; return j < .2 ? 0 : j > .84 ? 2 : 1; };
  /* cabelo comprido ou rabo: camada própria, que passa atrás ou na frente do corpo conforme o lado que a pessoa olha */
  function tras(o, c) {
    const st = c.st; abre(); const bal = c.bal; if (st.rabo) { const b = -sin(c.lon) * 11, P = (a, d) => [c.x + c.lx * a - c.ux * d, c.y + c.ly * a - c.uy * d], fio = (u, e) => { const s = floor((e + 1) * (K === 1 ? 2.4 : 3.6)), j = HS[(s * 5 + 9) & 63]; return V(CAB, e > .55 ? 0 : j < .3 ? 0 : j > .62 && u > .2 && u < .6 ? 2 : 1); }; tubo(P(b * 1.35 + bal, 4), P(b * 1.2 + bal * 1.5, 14), 3.9, fio, 1.4); tubo(P(b, -4), P(b * 1.35 + bal, 4), 3.2, fio, 3.9); tubo(P(b * .98, -5.4), P(b * 1.02, -5), 2.1, (u, e) => V(BOCA, e > .3 ? 0 : 1)); return fecha(); }
    const A = 11.8 + st.l - (st.fino ? 5 : 1), dsl = -sin(c.lon) * (st.fino ? 7 : 3.5), Z = st.longo, cl = .62 + .38 * abs(cos(c.lon)), LT = st.dente ? 3.7 : 3;
    for (let jj = -3 * K; jj < Z * K; jj++) for (let ii = -19 * K; ii < 20 * K; ii++) {
      const j = (jj + .5) / K, v = (ii + .5) / K; let w = A * cl + (st.onda ? sin(j * .8) * 1.2 : st.caracol ? sin(j * 1.6) * .9 : 0); if (j > Z - 3) w -= (j - Z + 3) * (st.risco ? .3 : 1.2); if (abs(v) > w) continue; let t;
      if (st.risco) { const p = (v + 40) / LT, n = floor(p), f = p - n, h = HS[(n * 11) & 63]; if (j > Z - h * 3.4 || (j > 5 && (f < .13 || f > .95))) continue; if (st.dente) t = f < .13 ? 3 : HS[(floor(j * .8 + h * 9) * 5 + n) & 63] < .3 ? 0 : f < .4 ? 2 : f > .72 ? 0 : 1; else t = trança(f, j + h * 2); if (v > w * .62) t = DESCE[t]; }
      else if (st.caracol) t = cacho(v + 40, j + 20, v > w * .5);
      else { const s = floor((v + 40 + (st.onda ? sin(j * .8 + v * .1) * 1.4 : 0)) * (K === 1 ? .55 : .85)); if (j > Z - HS[(s * 3) & 63] * 2.4) continue; t = mecha(s, v, j, w, 3.4); if (v < -w * .82) t = 2; if (j > Z - 3.4 && t === 1) t = 0; }
      const a = v + dsl + bal * max(0, j / Z); pt(floor((c.x + c.lx * a - c.ux * j) * K), floor((c.y + c.ly * a - c.uy * j) * K), T(CAB, t));
    } fecha(1);
  }
  function cabeca(o, c, e, f) {
    const st = c.st, A = 11.8, B = 10.4, lon = c.lon, ex = ROSTO[e] || ROSTO.neutro, sh = c.sh, bot = st && st.bone; abre();
    // amostra: percorre a tela e volta para o espaço da cabeça, assim funciona também com a cabeça inclinada
    const topoX = sin(lon) * 6, ALT = B + 1.6 + (st ? max(0, st.t, st.crista ? 7 : 0, st.topo ? 4 : 0, st.coque ? 7 : 0) : 0), LAR = max(st && st.topo ? 17 : 15.6, A + (st ? st.l : 0) + 1.5), OR = [1, -1].map(q => { const k = q * PI / 2 + lon; return cos(k) < -.350 ? 99 : 12.3 * sin(k); });
    const c1 = -c.lx * LAR, c2 = c.lx * LAR, d1 = c.ux * ALT, d2 = -c.ux * 11.5, e1 = -c.ly * LAR, e2 = c.ly * LAR, f1 = c.uy * ALT, f2 = -c.uy * 11.5, xi = floor((c.x + min(c1, c2) + min(d1, d2) - 1) * K), xf = (c.x + max(c1, c2) + max(d1, d2) + 1) * K, yi = floor((c.y + min(e1, e2) + min(f1, f2) - 1) * K), yf = (c.y + max(e1, e2) + max(f1, f2) + 1) * K;
    /* maior alcance do cabelo, com folga: fora dele, da pele e das orelhas não há o que pintar */
    const extra = st && (st.crista || st.topo || st.coque), LX = st ? A + st.l + 1.2 : A, LY = st ? B + max(0, st.t) + 1.2 : B;
    for (let y = yi; y <= yf; y++) for (let x = xi; x <= xf; x++) {
      const dx = (x + .5) / K - c.x, dy = (y + .5) / K - c.y, u = dx * c.lx + dy * c.ly, d = -(dx * c.ux + dy * c.uy); if (u > LAR || u < -LAR || d > 11.5 || d < -ALT) continue; const ua = u / A, db = d / B, dentro = ua * ua * ua * ua + db * db * db * db < 1; if (!dentro && !extra) { const p = u / LX, q = d / (d < 0 ? LY : B + .5); if ((!st || p * p * p * p + q * q * q * q >= 1) && !(d - sh > -.5 && d - sh < 4.5 && (abs(u - OR[0]) < 1.9 || abs(u - OR[1]) < 1.9))) continue; } let v = 0; 
      const yy = d - sh, el = asin(max(-1, min(1, u / (A + (st ? st.l : 0))))); let ln = el - lon; if (ln > PI) ln -= 2 * PI; if (ln < -PI) ln += 2 * PI; const G = abs(ln);
      if (dentro) {
        v = T(PELE, u > A * .6 || d > B - 2 ? 0 : 1); if (!st && d < -B * .45 && hypot((u + 3.6) / 3.4, (d + 7) / 1.5) < 1) v = T(PELE, u < -3 && d < -6.8 ? 4 : 2);
        if (o.barba && o.barba !== 'nada') { const b = o.barba, cheia = (G < 1.35 && yy > 5 + (K > 1 ? HS[floor((ln + 7) * 9) & 63] * .7 : 0) && !(G < .26 && yy > 5.6 && yy < 8)) || (G > .8 && G < 1.35 && yy > 1), j = HS[(x * 13 + y * 29) & 63]; if (b === 'cheia' && cheia) v = T(CAB, u > 6 ? 0 : j < .22 ? 0 : j > .8 ? 2 : 1); if (b === 'rala' && cheia) v = T(RASPA, j < .3 ? 0 : j > .75 ? 2 : 1); if ((b === 'bigode' || b === 'cavanhaque') && G < .42 && yy > 4 && yy < 5.6) v = T(CAB, j > .7 ? 2 : 1); if (b === 'cavanhaque' && G < .42 && yy > 5 && !(G < .22 && yy < 8)) v = T(CAB, j < .3 ? 0 : 1); }
      }
      /* orelha: aparece por cima do cabelo curto, com a curva de dentro marcada */
      let orelha = 0; if ((!v || dentro) && d - sh > -.5 && d - sh < 4.5) for (const X of OR) { const q = abs(u - X); if (q < 1.9) { orelha = 1; v = T(PELE, dentro && q < .8 && yy > .4 && yy < 3 ? 0 : dentro && (yy < .4 || u < X - 1) ? 0 : u > 8 ? 0 : yy > 3.6 ? 0 : 1); } }
      if (st && !(orelha && st.n <= 7 && G > 1.2)) {
        const sf = floor((ln + 7) * FIO + (st.risca ? d * .55 : d * .1)), jf = HS[sf & 63], liso = !st.caracol && !st.raspa && !st.risco;
        const bump = st.caracol ? sin(el * 11 + 1) * .7 + sin(d * 1.3) * .35 : liso ? (jf - .5) * (K > 1 ? .9 : .5) : 0, ca = A + st.l + (st.caracol ? bump : bump * .4), cbt = B + max(0, st.t) + bump, cu = u / ca, cd = d / (d < 0 ? cbt : B + .5), no = cu * cu * cu * cu + cd * cd * cd * cd < 1; let lim = G < .95 ? st.f : G < 1.35 ? st.m : G < 1.95 && st.n <= 7 && !st.longo ? min(st.n, 3) : st.n; if (st.risca && G < .95) lim += ln > .2 ? -.5 : 1.5; if (st.dente && G < .95) lim += (floor((ln + 4) * 5) & 1) * 1.6; if (G >= .95 && G < 1.05 && st.m > 0) lim -= 2; if (liso || st.caracol) lim += (jf - .5) * (K > 1 ? 1.5 : .8);
        if (no && yy < lim && !(st.coroa && yy < -3)) {
          let r = CAB, t; const curto = liso && !st.longo && st.n <= 7 && G > 1.35, xad = (x + y) & 1;
          if (st.raspa) { r = RASPA; const j = HS[(x * 13 + y * 29) & 63]; t = u > A * .5 ? 0 : j < .28 ? 0 : j > .86 ? 2 : 1; if (yy > lim - 1.2 && xad) { r = PELE; t = u > A * .6 ? 0 : 1; } }
          else if (st.caracol) t = cacho(u + 40 - lon * 11, d + 40, u > A * .45 || yy > lim - 1);
          else if (st.risco) { const p = (ln + 7) * (st.dente ? 3.4 : 4.2), f = p - floor(p); t = st.dente ? (f < .15 ? 3 : HS[(floor(d * .8) * 5 + floor(p) * 3) & 63] < .28 ? 0 : f < .45 ? 2 : 1) : trança(f, d + 40); if (!st.dente && st.fino && (f < .14 || f > .9)) { r = RASPA; t = 1; } if (u > A * .5 || yy > lim - .8) t = DESCE[t]; }
          else { t = mecha(sf, u, d, A, -B * .72); if (yy > lim - 1.1) t = 0; if (st.risca && abs(ln - .2) < (K > 1 ? .05 : .045) && d < -5 && d > -B - .5) { r = RASPA; t = 0; } }
          /* laterais e nuca: o cabelo afina aos poucos até a pele */
          if (st.fade !== undefined && yy > st.fade - 1) { const e = yy - st.fade; if (e > .8 || xad) { r = RASPA; t = u > A * .5 ? 0 : HS[(x * 13 + y * 29) & 63] < .2 ? 0 : 1; } if (e > 5 && xad) { r = PELE; t = u > A * .6 ? 0 : 1; } }
          else if (curto && yy > lim - 2.6) { if (yy > lim - 1.3 || xad) { r = RASPA; t = u > A * .5 ? 0 : 1; } }
          v = T(r, t); if (bot) v = T(CAMISA, d < -B + 3 && u < 0 ? 2 : u > 7 ? 0 : G % .8 < .06 ? 0 : 1);
        }
        if (st.crista) { const w = 3.2 * abs(cos(lon)) + 12 * abs(sin(lon)), j = HS[floor(u * (K > 1 ? 1.3 : .7) + 40) & 63], alt = 5 + (abs(sin(lon)) > .5 ? j * 2.4 : j); if (abs(u) < w && d < -B + 3.5 && d > -B - alt && (cos(lon) > 0 ? yy < -5 : 1)) v = T(CAB, u > w * .4 ? 0 : d < -B - alt + 2 ? 2 : j < .3 ? 0 : 1); if (cos(lon) < -.3 && abs(u) < 3.2 && d <= 5 && d > -B - 5) v = T(CAB, u > 1 ? 0 : j < .3 ? 0 : j > .8 ? 2 : 1); }
        if (st.topo) { const X = topoX * 1.15, s = floor((u - X) * (K > 1 ? .9 : .6) - (d + B) * .7 + 40), j = HS[s & 63]; if (hypot((u - X) / (7.2 + abs(cos(lon)) * 2.2), (d + B + .5) / (4.4 + j * .6)) < 1 && (cos(lon) > -.2 || d < -B + 1)) v = T(CAB, u > X + 5 ? 0 : d < -B - 1.6 && u < X + 3 ? (j > .5 ? 4 : 2) : j < .25 ? 0 : j > .8 ? 2 : 1); }
        if (st.coque) { const X = -sin(lon) * 7, q = hypot(u - X, d + B + 3); if (q < 4.7 && (cos(lon) < .2 || d < -B + 2)) { const j = mod(q * .9 + atan2(d + B + 3, u - X) * .5, 1.6) < .5; v = T(CAB, u > X + 2 ? 0 : j ? 0 : d < -B - 5 ? 4 : u < X - 1 ? 2 : 1); } if (abs(u - X) < 3.6 && d > -B - .2 && d < -B + .9 && (cos(lon) < .2 || d < -B + 2)) v = T(TINTA, 1); }
      } if (v) pt(x, y, v);
    }
    // traços do rosto: cada um fica numa longitude e some quando vira de costas
    const ponto = (x0, y0, w, h, val) => { for (let j = 0; j < h * K; j++) for (let i = 0; i < w * K; i++) { const uu = x0 + (i + .5) / K, d = y0 + (j + .5) / K; pt(floor((c.x + c.lx * uu - c.ux * d) * K), floor((c.y + c.ly * uu - c.uy * d) * K), val); } };
    const traco = (l, yy, w, h, val, dx = 0) => { const a = l + lon, k = cos(a); if (k < .240) return; const X = 11.200 * sin(a) + dx, ww = max(1, round(w * (k > .800 ? 1 : k + .250))), x0 = round(X - ww / 2 + .001), y0 = round(yy + sh); ponto(x0, y0, ww, h, val); };
    if (cos(lon) > -.500) {
      const ink = T(TINTA), fe = f.pisca || ex.ol === 'fecha', nar = sin(lon); if (abs(nar) > .550) { const X = nar > 0 ? 11.8 : -13.300; for (let j = 0; j < 3; j++) ponto(X + (nar > 0 ? -.5 : .5), 1.5 + j + sh, 2, 1, T(PELE, j === 2 ? 0 : 1)); } else traco(0, 3, 2, 1, T(PELE, 0));
      for (const q of [1, -1]) { const l = q * .420, ol = ex.ol; if (fe) traco(l, 2, 4, 1, ink); else if (ol === 'arco') { traco(l, 0, 2, 1, ink); traco(l, 1, 4, 1, ink); traco(l, 1, 2, 1, T(PELE)); } else { const alt = ol === 'grande' ? 5 : ex.meio ? 3 : 4; if (ol === 'grande') traco(l, -2, 5, 6, T(BRANCO)); traco(l, ex.meio ? 0 : -1, 3, alt, ink); traco(l, ex.meio ? 0 : -1, 1, 2, T(BRANCO), -1); if (o.cil) traco(l + q * .100, -2, 4, 1, ink); }
        const sy = -4 + (ex.so || 0) + (ex.um && q > 0 ? -1.500 : 0), cs = T(o.sobr ? CAB : TINTA, 0); if (ex.inc) { traco(l - q * .110, sy - ex.inc, 2, 1, cs); traco(l + q * .080, sy, 2, 1, cs); traco(l + q * .080, sy + (ex.inc > 0 ? 1 : -1), 2, 1, cs); } else traco(l, sy, 4, 1, cs); if (ex.la) { traco(l, 3, 1, 4, T(AGUA)); } if (o.rugas) traco(l + q * .060, 5, 2, 1, T(PELE, 0));
        if (o.oculos) { const m = o.escuros ? ink : T(TINTA, 0);
          if (o.escuros) { /* armação reta em cima, lente arredondada embaixo, degradê e um risco de luz */ traco(l, -2, 8, 1, T(TINTA, 0)); traco(l, -1, 7.5, 3, ink); traco(l, 2, 6.5, 1, ink); if (K > 1) traco(l, 2, 4.5, 1, T(AGUA, 0)); traco(l, 3, 5, 1, ink); traco(l, -1, 2, 1, T(AGUA, 1), -1.5); traco(l, 0, 1, 1, T(AGUA, 0), -2.5); }
          else { /* aro fino de cantos redondos com reflexo na lente */ traco(l, -3, 5, 1, m); traco(l, 4, 5, 1, m); traco(l, -2, 1, 6, m, -3); traco(l, -2, 1, 6, m, 3); traco(l, -2, 1.5, 1, T(BRANCO), 1.5); traco(l, -1, 1, 1, T(BRANCO), 2.2); }
          if (q > 0) { const y = o.escuros ? -1 : 0; traco(0, y, 3.5, 1, m); } traco(q * .86, -1, 4, 1, m); traco(q * 1.08, -1, 4, 1, m); traco(q * 1.24, -1, 4, 1, m); } if (o.brinco) traco(q * 1.300, 6, 1, 2, T(AGUA, 2)); }
      const M = T(BOCA), dentes = T(BRANCO), y = 7; if (f.fala > .55) { traco(0, y - 1, 4, 3, ink); traco(0, y + 1, 2, 1, M); } else if (f.fala > .2) traco(0, y, 3, 2, ink); else if (ex.bo === 'ri') { traco(0, y - 1, 7, 3, ink); traco(0, y - 1, 5, 1, dentes); } else if (ex.bo === 'sorri') { traco(0, y + 1, 4, 1, ink); traco(.220, y, 1, 1, ink); traco(-.220, y, 1, 1, ink); } else if (ex.bo === 'cai') { traco(0, y, 4, 1, ink); traco(.220, y + 1, 1, 1, ink); traco(-.220, y + 1, 1, 1, ink); } else if (ex.bo === 'dente') { traco(0, y - 1, 5, 3, ink); traco(0, y, 4, 1, dentes); } else if (ex.bo === 'o') traco(0, y - 1, 3, 3, ink); else if (ex.bo === 'lado') { traco(.080, y, 4, 1, ink); traco(.260, y - 1, 1, 1, ink); } else traco(0, y, 4, 1, ink);
    }
    if (bot && cos(lon) > -.500) { const X = sin(lon) * 11; const l = 8 * (.7 + .3 * abs(cos(lon))); ponto(X * .7 - l, -5.5 + sh, 2 * l, 2, T(CAMISA, 0)); } fecha();
  }
  /* ---------- cores ---------- */
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const tons = (h, cab) => { let c = rgb(h); const l = c[0] * .3 + c[1] * .59 + c[2] * .11; if (l < 26) c = c.map(v => v + 18); if (l > 235) c = c.map(v => v * .960); const k = (a, b) => [c[0] + (255 - c[0]) * a, c[1] + (255 - c[1]) * a * .97, c[2] + (255 - c[2]) * b]; const cl = l > 200 && max(...c) - min(...c) < 40; /* pano branco: sombra cinza leve, sem arroxear */ return [cl ? [c[0] * .8, c[1] * .81, c[2] * .87] : [c[0] * .7 + 2, c[1] * .66, c[2] * .76 + 10], c, cab ? k(.13, .11) : k(.24, .16), [c[0] * .5 + 2, c[1] * .45, c[2] * .56 + 12], cab ? k(.3, .25) : k(.45, .34)].map(k => k.map(v => max(0, min(255, round(v))))); };
  const memos = new Map(), memoDe = o => { const k = [o.hair, o.barba || 'nada', +!!o.oculos, +!!o.escuros, +!!o.cil, +!!o.rugas, +!!o.brinco].join(); let m = memos.get(k); if (!m) memos.set(k, m = new Map()); return m; };
  function prep(o) { const un = o.roupa === 'time' && o.uni && typeof Elenco !== 'undefined' ? Elenco.uni(o.uni) : null; if (un) o = { ...o, shirt: un.c[un.f], shirt2: un.n, baixo: un.s, meia: un.k, pano: un.g, fundo: un.f, liso: un.l, friso: !!un.q }; const hc = o.cinza ? mix(o.hc || '#1d1412', '#a6a2a4', .6) : o.hc || '#1d1412', t = o.roupa === 'time', L = [o.skin, o.shirt || '#444444', o.shirt2 || '#ffffff', o.baixo || '#22262d', o.meia || o.shirt || '#ffffff', o.sapato || '#1b1d24', o.luvas || o.skin, hc, '#f4f3ee', '#17131c', mix(o.skin, hc, .5), o.gravata || '#a8443f', '#8fd4f2', ...(un ? [0, 1, 2, 3].map(i => un.c[i] || un.c[0]).concat(un.m, un.p, un.n, un.q || un.s) : [])], pal = new Uint8Array(256 * 3); L.forEach((h, i) => tons(h, i === CAB).forEach((c, k) => pal.set(c, (1 + i * 5 + k) * 3))); pal.set([14, 11, 20], FORA * 3); const hair = PENT[o.hair] ? o.hair : 'careca'; return { ...o, hair, calca: !t && o.roupa !== 'short', manga: /moletom|agasalho|terno|jaleco/.test(o.roupa), barra: t, sobr: 1, solaE: rgb(o.sapato || '#1b1d24').reduce((a, b) => a + b, 0) > 600, pal, memo: memoDe({ ...o, hair }), num: t ? o.num : null }; }
  /* passa os índices para cores; pal vem de prep() */
  const cor = (d, larg, r, pal, ox = 0, oy = 0) => { for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) { const v = buf[(r.y + y) * W + r.x + x]; if (!v) continue; const i = ((y + oy) * larg + x + ox) * 4; d[i] = pal[v * 3]; d[i + 1] = pal[v * 3 + 1]; d[i + 2] = pal[v * 3 + 2]; d[i + 3] = 255; } };
  bx0 = 0; bx1 = W - 1; by0 = 0; by1 = H - 1;
  return { K, W, H, X0: X0 * K, Y0: Y0 * K, TPM: TPM * K, ZERO, mistura, ossos, pinta, prep, cor, PENT, ROSTO, mix, rgb, get buf() { return buf; } };
  }; const b = faz(1); let hd; Object.defineProperty(b, 'hd', { get: () => hd || (hd = faz(2)) }); return b;
})();
if (typeof module !== 'undefined') module.exports = Boneco;
