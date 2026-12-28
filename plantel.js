/* Elencos dos dois times: campo com os titulares no esquema, banco e o campinho da semana. Usa o mesmo sorteio de vagas da partida, para a tela nunca contradizer o jogo. */
const Plantel = (() => {
  const esc = Art.esc, FUN = { GOL: 'Goleiro', LE: 'Lateral esquerdo', LD: 'Lateral direito', ZAG: 'Zagueiro', VOL: 'Volante', MC: 'Meio-campo', MEI: 'Meia', ME: 'Meia esquerda', MD: 'Meia direita', PE: 'Ponta esquerda', PD: 'Ponta direita', ATA: 'Centroavante' };
  const vaga = s => s.r === 'LAT' ? (s.y < .5 ? 'LE' : 'LD') : s.r === 'PON' ? (s.y < .5 ? 'PE' : 'PD') : s.r === 'MEI' ? (s.y < .2 ? 'ME' : s.y > .8 ? 'MD' : s.x > .5 ? 'MEI' : 'MC') : s.r;
  function times(S, m) {
    const C = Career, joga = C.role(S, m) === 'titular', rk = C.facesRafa(S, m), forma = [DATA.forma(m.my), DATA.forma(m.opp)], g = Engine.create({ form: forma, pos: S.pos, num: S.num, attrs: C.effAttrs(S), lvl: [m.my.lvl, m.opp.lvl], user: joga, rafa: rk === null ? null : { team: rk, ovr: S.rafa.ovr }, rival: joga && m.duelo ? { num: Career.numRival(S), ovr: m.duelo } : null });
    Elenco.escala(g.ps, m.my, m.opp, joga ? g.u : null); const pano = Elenco.kits(S, m) || [];
    return [m.my, m.opp].map((c, t) => {
      const veste = { roupa: 'time', shirt: c.c1, shirt2: c.c2, baixo: c.c2, ...(pano[t] ? { uni: pano[t] } : {}) }, l = Elenco.de(c), PELE = Elenco.PELE;
      const eu = () => ({ eu: 1, alt: S.alt, num: S.num, nome: S.apelido, o: { ...Art.pers('eu', S, 'time'), ...(t ? {} : veste) } }), gente = p => p === g.u ? eu() : p.rafa ? { amigo: 1, num: p.num, nome: S.amigo, o: { ...Art.pers('amigo', S, 'time'), ...veste, num: p.num, nomeC: '' } } : p.rv ? { rival: 1, num: p.num, nome: Career.nomeRival(S, 1), o: { ...Art.pers('rival', S, 'time'), ...veste, num: p.num, nomeC: '' } } : { num: p.num, nome: p.nome || `Camisa ${p.num}`, o: { ...(p.look || { skin: PELE[p.skin % 5], hair: ['curto', 'degrade', 'social', 'cacheado'][p.hair % 4], hc: '#1d1412', barba: 'nada' }), ...veste, num: p.num } };
      const xi = g.ps.filter(p => p.team === t).map(p => ({ alt: p.alt, ...gente(p), pos: vaga(p.h), x: p.h.x, y: p.h.y, i: p.i })), usados = new Set(xi.map(p => p.num)), banco = [];
      if (!t && !joga) banco.push({ ...eu(), pos: S.pos, fora: S.out || S.susp > 0 && m.k === "L" }); if (l.length > 10) { xi.forEach((p, i) => { if (p.eu || p.amigo || p.rival) banco.push({ ...l[p.i], pos: p.pos, saiu: 1 }); }); banco.push(...l.slice(11)); }
      return { c, forma: forma[t], xi, banco: banco.map(p => p.eu ? p : { ...p, o: { ...(p.look || {}), ...veste, num: p.num } }), cor: pano[t] && !/\/0$/.test(pano[t]) ? Elenco.uni(pano[t]).c[Elenco.uni(pano[t]).f] : c.c1, cor2: pano[t] && !/\/0$/.test(pano[t]) ? Elenco.uni(pano[t]).n : c.c2 };
    });
  }
  /* campinho deitado com os dois esquemas */
  function mini(S, m) {
    const T = times(S, m), v = m.home === false ? 1 : 0, [ME, MD] = v ? [T[1], T[0]] : T, W = 300, H = 132, px = (p, t) => { const a = 12 + p.x / .74 * 128; return t ? W - a : a; }, py = (p, t) => { const a = 8 + p.y * (H - 16); return t ? H - a : a; };
    return `<div class="tat"><div class="tl"><b>${ME.forma}</b><span>Como os times entram</span><b>${MD.forma}</b></div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(m.my.nome)} no ${T[0].forma}, ${esc(m.opp.nome)} no ${T[1].forma}"><path d="M0 0H${W}V${H}H0Z" fill="#1d5a33"/><path d="M1 1H${W - 1}V${H - 1}H1ZM${W / 2} 1V${H - 1}M1 34H34V${H - 34}H1M${W - 1} 34H${W - 34}V${H - 34}H${W - 1}" fill="none" stroke="#fff" stroke-opacity=".4"/><circle cx="${W / 2}" cy="${H / 2}" r="19" fill="none" stroke="#fff" stroke-opacity=".4"/>${[ME, MD].map((q, t) => q.xi.map(p => `<circle cx="${px(p, t).toFixed(1)}" cy="${py(p, t).toFixed(1)}" r="${p.eu ? 6.5 : 5.2}" fill="${p.eu ? '#ffd23c' : q.cor}" stroke="${p.eu ? '#11161a' : p.rival ? '#f28472' : q.cor2 === q.cor ? '#11161a' : q.cor2}" stroke-width="1.6"/>`).join('')).join('')}</svg><button type="button" id="verel">Ver os dois elencos</button></div>`;
  }
  const marca = p => p.eu ? ' eu' : p.amigo ? ' amigo' : p.rival ? ' rival' : '';
  /* campo em pé: parte do esquema e afasta os cartões até ninguém cobrir ninguém (medidas do celular, onde é mais apertado) */
  function arruma(xi) {
    const W = 361, H = 700, w = 77, h = 103, q = xi.map(p => ({ x: 20 + p.y * (W - 40), y: p.pos === 'GOL' ? 0 : 108 + (p.x - .14) / .56 * (H - 108 - h) }));
    for (let n = 0; n < 300; n++) { let ok = 1; for (let i = 0; i < q.length; i++) for (let j = 0; j < i; j++) { const a = q[i], b = q[j], dx = a.x - b.x, dy = a.y - b.y, ox = w - Math.abs(dx), oy = h - Math.abs(dy); if (ox <= .5 || oy <= .5) continue; ok = 0; if (ox < oy * .8 && Math.abs(dx) > 1) { const v = Math.sign(dx) * ox * .3; a.x += v; b.x -= v; } else { const v = Math.sign(dy || 1) * oy * .3; a.y += v; b.y -= v; } } q.forEach((a, i) => { a.x = Math.min(W - w / 2, Math.max(w / 2, a.x)); a.y = Math.min(H - h, Math.max(0, a.y)); if (xi[i].pos === 'GOL') { a.x = W / 2; a.y = 0; } }); if (ok) break; }
    return q.map(a => `left:${(a.x / W * 100).toFixed(1)}%;bottom:${(a.y / H * 100).toFixed(1)}%`);
  }
  function tela(S, m, lado) {
    const T = times(S, m), q = T[lado], tem = Elenco.tem(q.c), onde = arruma(q.xi);
    return `<div class="wrap plan"><div class="lados" role="group" aria-label="Qual time ver">${(m.home === false ? [1, 0] : [0, 1]).map(i => [T[i], i]).map(([x, i]) => `<button type="button" id="lado${i}" data-lado="${i}" aria-pressed="${i === lado}"><i>${Art.crest(x.c)}</i><span>${esc(x.c.nome)}<small>${i ? 'Próximo adversário' : S.wc ? 'Sua seleção' : 'Seu time'}</small></span></button>`).join('')}</div>
<div class="sem"><section><h2>Titulares <span class="mut">${q.forma}</span></h2>${S.wc ? '' : `<p class="mut tecn">Técnico: <b>${esc(lado ? Tecnicos.de(q.c).nome : Story.treinador(S))}</b></p>`}<ol class="gramado">${q.xi.map((p, i) => `<li class="jg${marca(p)}${p.pos === 'GOL' ? ' gol' : ''}" style="${onde[i]}">${Art.retrato(p.o)}<b>${p.num}</b><span>${esc(p.nome)}</span><small>${FUN[p.pos].split(' ')[0]}${p.alt ? ` · ${Elenco.metros(p.alt)}` : ''}</small></li>`).join('')}</ol></section>
<aside><section class="sec"><h3>Banco</h3>${q.banco.length ? `<ul class="banco">${q.banco.map(p => `<li class="${marca(p)}">${Art.retrato(p.o)}<b class="nums">${p.num || ''}</b><span>${esc(p.nome)}<small>${p.eu ? p.fora ? 'Você, fora deste jogo' : 'Você, no banco' : [FUN[p.pos] || '', p.alt ? Elenco.metros(p.alt) : '', p.saiu ? 'perdeu a vaga' : ''].filter(Boolean).join(', ')}</small></span></li>`).join('')}</ul>` : '<p class="mut">Este clube é novo no jogo e ainda não tem elenco publicado.</p>'}</section>${tem ? '<p class="mut nota">Elencos de dezembro de 2026. Eles não mudam com o passar das temporadas.</p>' : ''}</aside></div></div>`;
  }
  return { times, mini, tela, arruma, FUN };
})();
