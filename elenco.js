/* Jogadores e uniformes reais (dezembro de 2026). A pesquisa fica em times.js; aqui o texto vira gente e pano. */
const Elenco = (() => {
  const T = typeof TIMES !== 'undefined' ? TIMES : require('./times.js'), D = typeof DATA !== 'undefined' ? DATA : require('./data.js');
  const PELE = ['#f3c6a0', '#e0ac7e', '#c68650', '#8f5632', '#5f3823'], COR = ['#1d1412', '#3f2417', '#7a4322', '#b9772f', '#e3b544', '#e9e4d8', '#e5281c', '#8d898c'];
  const CAB = { a: 'curto', b: 'degrade', c: 'raspado', d: 'careca', e: 'social', f: 'topete', g: 'franja', h: 'moicano', i: 'cacheado', j: 'black', k: 'nago', l: 'trancas', m: 'dreads', n: 'coque', o: 'ondulado', p: 'longo', q: 'rabo', r: 'cacheadao' }, BAR = ['nada', 'rala', 'cavanhaque', 'bigode', 'cheia'];
  /* altura em cm: a registrada; sem registro, a média da posição com uma variação fixa por nome */
  const AL = typeof ALTURAS !== 'undefined' ? ALTURAS : typeof require !== 'undefined' ? require('./alturas.js') : {}, MED = { GOL: 189, ZAG: 187, LAT: 177, LD: 177, LE: 177, VOL: 182, MC: 179, MEI: 178, ME: 176, MD: 176, PON: 176, PE: 176, PD: 176, SA: 179, ATA: 184 };
  const altura = (c, k, i, nome, pos) => { const v = (AL[k] || '').charCodeAt(i); if (v > 47) return v + 102; let h = 7; for (const q of nome) h = (h * 31 + q.charCodeAt(0)) % 9973; const F = (typeof Engine !== 'undefined' ? Engine : require('./engine.js')).FORMAS[D.forma(c)]; return (MED[pos || F && F[i] && F[i].r] || 180) + h % 9 - 4; };
  const metros = v => (v / 100).toFixed(2).replace('.', ',') + ' m';
  const chave = c => !c ? '' : (c.conf || (c.id === 'N' && !c.lg) ? '#' : '') + c.nome, feito = new Map(), panos = new Map();
  /* transferências feitas na carreira: os dois trocam de vaga, cada um com o seu rosto e a sua altura */
  let feitas = null; function trocas(S) { const l = S.trocas || null; if (l === feitas) return; feitas = l; feito.clear(); for (const [a, i, b, j] of l || []) { const p = de(Career_(S, a))[i], q = de(Career_(S, b))[j]; if (!p || !q) continue; for (const k of ['nome', 'look', 'alt']) { const t = p[k]; p[k] = q[k]; q[k] = t; } } }
  const Career_ = (S, id) => (S.clubs || []).find(c => c.id === id);
  /* onze titulares, na ordem das vagas da formação, e depois o banco */
  function de(c) {
    const k = chave(c); if (!T.E[k]) return []; let l = feito.get(k);
    if (!l) feito.set(k, l = T.E[k].split(';').map((x, i) => { const [num, nome, v, pos] = x.split(','); return { i, num: +num, nome, pos, alt: altura(c, k, i, nome, pos), look: v ? { skin: PELE[+v[0]], hair: CAB[v[1]], hc: COR[+v[2]], barba: BAR[+v[3]] } : null }; })); return l;
  }
  /* veste os 22 com nome, número e rosto; quem entra no lugar do titular é você */
  function escala(ps, my, opp, u) {
    [my, opp].forEach((c, t) => { const l = de(c); if (l.length < 11) return; const usado = new Set(u && t === 0 ? [u.num] : []), nove = ps.find(p => p.team === t && p.rafa), rv = ps.find(p => p.team === t && p.rv); for (const p of [nove, rv]) if (p) usado.add(p.num);
      for (const p of ps) { if (p.team !== t || p === u || p.rafa || p.rv) continue; const j = l[p.i]; p.nome = j.nome; p.look = j.look; p.alt = j.alt; let n = j.num; if (!n || usado.has(n)) { n = 0; for (const q of [p.num, 13, 14, 16, 17, 18, 20, 21, 23, 25, 27, 28]) if (!usado.has(q) && !l.slice(0, 11).some(o => o.num === q)) { n = q; break; } } p.num = n || 30 + p.i; usado.add(p.num); } });
  }
  /* quem faz os gols: peso pela função na formação */
  const PESO = { GOL: 0, LAT: .5, ZAG: .7, VOL: .6, MEI: 2, PON: 3.4, ATA: 6 };
  function goleador(c, fora, sorte = Math.random) { const l = de(c); if (l.length < 11) return null; const E = typeof Engine !== 'undefined' ? Engine : require('./engine.js'), F = E.FORMAS[D.forma(c)]; const op = l.map((j, i) => [j, i < 11 ? PESO[F[i].r] : .35]).filter(([j]) => j.i !== 11 && j.i !== fora); let s = sorte() * op.reduce((a, x) => a + x[1], 0); for (const [j, w] of op) if ((s -= w) < 0) return j; return op[0][0]; }
  /* ---------- uniformes ---------- */
  const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', hx = s => '#' + s;
  function uni(ref) { // "Clube/0" titular, "Clube/1" reserva, "Clube/2" terceiro
    let u = panos.get(ref); if (u !== undefined) return u; const i = ref.lastIndexOf('/'), t = T.U[ref.slice(0, i)], p = t && t.split(';')[+ref.slice(i + 1)]; if (!p) { panos.set(ref, null); return null; }
    const [cs, m, pu, s, k, n, f, b] = p.split(','), g = new Uint8Array(210); for (let j = 0; j < b.length; j++) { const v = AB.indexOf(b[j]); g[j * 3] = v >> 4; g[j * 3 + 1] = v >> 2 & 3; g[j * 3 + 2] = v & 3; }
    u = { ref, c: cs.match(/.{6}/g).map(hx), m: hx(m), p: hx(pu), s: hx(s.slice(0, 6)), q: s.length > 6 ? hx(s.slice(6)) : null, k: hx(k), n: hx(n), f: +f[0], l: +f[1], g }; u = (typeof Uniforme !== 'undefined' ? Uniforme : require('./uniforme.js')).limpa(u); if (u.pad.base != null) u.f = u.pad.base; else if (u.pad.a != null) u.f = u.pad.a; const q = [0, 0, 0, 0]; for (let j = 0; j < 208; j++) q[g[j]]++; u.media = [1, 3, 5].map(j => Math.round(u.c.reduce((a, c, e) => a + parseInt(c.slice(j, j + 2), 16) * q[e], 0) / 208)); panos.set(ref, u); return u;
  }
  const dif = (a, b) => Math.abs(a.media[0] - b.media[0]) + Math.abs(a.media[1] - b.media[1]) + Math.abs(a.media[2] - b.media[2]);
  const ref = (c, i = 0) => { const r = chave(c) + '/' + i; return uni(r) ? r : null; };
  /* quem joga em casa usa a titular; o visitante troca se as duas se confundem. dois: o visitante já vem com a camisa 2 e só sai dela se confundir com a do mandante */
  function par(my, opp, casa = true, pr, dois) { const [a, b] = casa ? [my, opp] : [opp, my], A = (pr != null && casa && ref(a, pr)) || ref(a); if (!A) return null; const op = [pr != null && !casa ? ref(b, pr) : null, ...(dois ? [1, 2, 0] : [0, 1, 2]).map(i => ref(b, i))].filter(Boolean); if (!op.length) return null; const bom = q => op.find(r => dif(uni(q), uni(r)) > 190), B0 = bom(A); if (!B0 && !(casa && pr != null)) for (const i of [1, 2]) { const q = ref(a, i), r = q && bom(q); if (r) return casa ? [q, r] : [r, q]; } /* nenhuma do visitante contrasta: o mandante troca */ const B = B0 || op.sort((x, y) => dif(uni(A), uni(y)) - dif(uni(A), uni(x)))[0]; return casa ? [A, B] : [B, A]; }
  /* o que cada time veste neste jogo: a sua escolha vale para os dois; a do seu clube em casa fica lembrada; fora, começa sempre na camisa 2 */
  const jogo = (S, m) => [S.year, S.week, m.k, m.fase, m.opp.nome].join('|');
  function kits(S, m) { const u = S.unis, casa = m.home !== false, meu = u && u.c === chave(m.my); if (u && u.k === jogo(S, m)) { const a = ref(m.my, u.a), b = ref(m.opp, u.b); if (a && b) return [a, b]; } /* fora de casa você já vem com a camisa 2; se as duas se confundem, quem troca é o mandante */ if (!casa) { const a = ref(m.my, 1), b = a && [0, 1, 2].map(i => ref(m.opp, i)).find(q => q && dif(uni(a), uni(q)) > 190); if (b) return [a, b]; } return par(m.my, m.opp, casa, meu && casa ? u.casa : null, true); }
  function escolhe(S, m, a, b, mudou) { const c = chave(m.my), u = S.unis && S.unis.c === c ? S.unis : { c }; Object.assign(u, { k: jogo(S, m), a, b }); if (mudou && m.home !== false) u.casa = a; S.unis = u; }
  /* figurantes das cenas: o companheiro de verdade, com a camisa de verdade (nunca falam) */
  const colega = (S, n) => { const c = S.wc ? { nome: 'Brasil', conf: 'S' } : S.clubs && Career.club(S); if (!c) return {}; const l = de(c), r = ref(c), q = l.length > 10 && l[1 + n % 10]; return { ...(q && q.look ? q.look : {}), ...(q && q.num && q.num !== S.num ? { num: q.num } : {}), ...(r ? { uni: r } : {}) }; };
  return { MED, metros, dif, kits, escolhe, colega, de, escala, goleador, trocas, uni, ref, par, PELE, COR, tem: c => !!T.E[chave(c)] };
})();
if (typeof module !== 'undefined') module.exports = Elenco;
