/* Jogo do dia: emblema de cada competição (desenho próprio), data e hora no calendário de cada país e a previsão do tempo.
   O que aparece aqui é o mesmo que a partida usa: dia ou noite e a chuva saem das mesmas contas. */
const Jornada = (() => {
  const C = () => Career, S0 = () => Escudos.S;
  /* desenho: forma de fora | cores em índices do placar (0 fundo, 1 texto, 2 destaque, 3 texto do destaque, 4 segunda cor) */
  const F = {
    anel: 'M32 2A30 30 0 1 1 32 62A30 30 0 1 1 32 2Z', escudo: 'M32 2L58 9V32Q58 52 32 62Q6 52 6 32V9Z', hexa: 'M32 2L58 17V47L32 62L6 47V17Z', placa: 'M8 4H56L60 32L56 60H8L4 32Z', gota: 'M32 2Q60 6 60 34Q58 60 32 62Q6 60 4 34Q4 6 32 2Z', losango: 'M32 1L63 32L32 63L1 32Z', bloco: 'M4 4H60V60H4Z', fita: 'M32 2L41 9L52 8L54 19L62 28L56 38L56 50L45 52L38 61L28 58L17 60L13 49L3 43L7 32L3 21L14 16L19 6L30 8Z'
  };
  const s = (n, x, y, k, c) => `<path transform="translate(${x} ${y}) scale(${k})" d="${S0()[n]}" fill="${c}" fill-rule="evenodd"/>`;
  const taca = (c, x = 32, y = 32, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})" fill="${c}"><path d="M-11-17H11V-6Q11 5 3 7V13H8V18H-8V13H-3V7Q-11 5-11-6Z"/><path d="M-11-13H-17Q-18-1-9 1M11-13H17Q18-1 9 1" fill="none" stroke="${c}" stroke-width="3"/></g>`;
  const risca = (l, c, w = 4) => `<path d="${l}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  const D = {
    A: c => [F.losango, c[4], s('bola', 32, 32, 1.35, '#fff') + risca('M10 32H18M46 32H54', c[2], 4) + s('estrela', 32, 11, .42, c[2]) + s('estrela', 32, 53, .42, c[2])],
    B: c => [F.losango, c[4], s('bola', 32, 27, 1.1, '#fff') + `<path d="M16 42L32 50L48 42V47L32 56L16 47Z" fill="${c[2]}"/>`],
    ENG: c => [F.gota, c[4], s('leaocab', 32, 37, 1.45, '#fff') + s('coroa', 32, 14, .75, c[2])],
    ENG2: c => [F.gota, c[4], s('coroa', 32, 26, 1.35, '#fff') + `<path d="M14 42H50V47H14ZM20 51H44V55H20Z" fill="${c[2]}"/>`],
    ESP: c => [F.anel, c[2], risca('M32 32Q32 14 47 14M32 32Q48 26 54 40M32 32Q42 46 30 54M32 32Q20 44 11 34M32 32Q18 24 23 11', '#fff', 6) + `<circle cx="32" cy="32" r="8" fill="#fff"/>`],
    ESP2: c => [F.anel, c[2], risca('M32 32Q32 14 47 14M32 32Q48 26 54 40M32 32Q42 46 30 54M32 32Q20 44 11 34M32 32Q18 24 23 11', c[0], 6) + `<circle cx="32" cy="32" r="8" fill="#fff"/>`],
    ITA: c => [F.hexa, c[4], `<path d="M18 48L29 13H35L46 48H38L36 40H28L26 48Z" fill="#fff"/><path d="M14 52H26V56H14Z" fill="#19a05a"/><path d="M26 52H38V56H26Z" fill="#fff"/><path d="M38 52H50V56H38Z" fill="#e0353a"/>`],
    ITA2: c => [F.hexa, c[4], `<path d="M21 13H34Q43 14 42 22Q41 28 37 29Q45 32 44 40Q42 48 33 48H21ZM28 19V27H33Q36 23 33 19ZM28 33V42H34Q38 37 34 33Z" fill="#fff" fill-rule="evenodd"/><path d="M14 52H50V56H14Z" fill="${c[2]}"/>`],
    GER: c => [F.bloco, c[2], s('bola', 45, 19, .85, '#fff') + `<path d="M12 54L26 38L20 28L30 17L36 22L30 30L38 38L24 56Z" fill="#fff"/><path d="M36 42L52 48L49 54L32 47Z" fill="#fff"/>`],
    GER2: c => [F.bloco, c[2], s('bola', 45, 19, .85, c[0]) + `<path d="M12 54L26 38L20 28L30 17L36 22L30 30L38 38L24 56Z" fill="#fff"/><path d="M36 42L52 48L49 54L32 47Z" fill="#fff"/>`],
    FRA: c => [F.escudo, c[4], s('galo', 32, 26, 1.35, '#fff') + `<path d="M14 44H50L46 50H18Z" fill="${c[2]}"/>`],
    FRA2: c => [F.escudo, c[4], s('galo', 32, 26, 1.35, '#fff') + `<path d="M14 43H50L48 46H16ZM18 49H46L43 52H21Z" fill="${c[2]}"/>`],
    POR: c => [F.anel, c[4], risca('M32 8V56M8 32H56M15 15Q32 28 49 15M15 49Q32 36 49 49', '#ffffff66', 2.500) + `<path d="M20 18H44V33Q43 44 32 48Q21 44 20 33Z" fill="#fff"/><path d="M24 22H40V33Q39 40 32 43Q25 40 24 33Z" fill="${c[2]}"/>`],
    ARG: c => [F.anel, c[2], `<path d="M4 25H60V39H4Z" fill="#fff"/>` + s('sol', 32, 32, 1.75, c[4])],
    SAU: c => [F.hexa, c[4], s('palma', 32, 28, 1.5, c[2]) + s('espadas', 32, 50, .7, '#fff')],
    CH: c => [F.anel, c[4], s('estrela', 32, 33, 1.500, '#fff') + [0, 1, 2, 3, 4].map(i => s('estrela', 32 + 23 * Math.sin(i * 1.2566 + .628), 32 - 23 * Math.cos(i * 1.2566 + .628), .42, c[2])).join('')],
    LE: c => [F.anel, c[2], s('bola', 32, 27, 1.15, c[0]) + risca('M6 44Q19 36 32 44T58 44M11 53Q22 46 32 52T53 53', '#fff', 4)],
    LI: c => [F.escudo, c[4], taca(c[2], 32, 31, 1.05) + s('estrela', 32, 53, .35, '#fff')],
    SU: c => [F.escudo, c[2], taca('#fff', 32, 27, .95) + risca('M10 50Q21 43 32 50T54 50', c[0], 4)],
    AS: c => [F.fita, c[4], s('estrela', 32, 32, 1.700, c[2])],
    MU: c => [F.anel, c[4], s('globo', 32, 32, 2.100, '#fff') + `<path d="M12 27H52V37H12Z" fill="${c[2]}"/>` + s('estrela', 32, 32, .4, c[3])],
    ES: c => [F.placa, c[4], `<path d="M4 32L6 20H58L60 32L58 44H6Z" fill="${c[2]}"/>`],
    W: c => [F.anel, c[4], s('globo', 32, 24, 1.35, '#fff') + `<path d="M22 38H42L38 48V52H43V57H21V52H26V48Z" fill="${c[2]}"/>`],
    AM: c => [F.escudo, c[4], taca('#fff', 32, 28, .95) + s('sol', 32, 26, .6, c[4])],
    EU: c => [F.anel, '#1d3fa8', taca('#fff', 32, 33, .95) + [-2, -1, 0, 1, 2].map(i => s('estrela', 32 + 23 * Math.sin(i * .5), 33 - 24 * Math.cos(i * .5), .32, c[2])).join('')],
    N: c => [F.escudo, c[4], taca(c[0], 32, 31, 1.05)], SP: c => [F.losango, c[4], taca(c[0], 32, 32, .9)]
  };
  const chave = (m, q) => m.k === 'W' ? (/Am.rica/.test(m.comp) ? 'AM' : /Euro/.test(m.comp) ? 'EU' : 'W') : m.k === 'N' ? 'N' : m.tipo === 'sup' ? 'SP' : D[q.id] ? q.id : 'N';
  function logo(S, m) {
    const q = Placar.de(S, m), k = chave(m, q), [f, cor, dentro] = D[k](q.c), uf = k === 'ES' ? `<text x="32" y="39" text-anchor="middle" font-family="Barlow,sans-serif" font-weight="800" font-size="20" fill="${q.c[3]}">${{ Paulista: 'SP', Carioca: 'RJ', Mineiro: 'MG', 'Gaúcho': 'RS', Paranaense: 'PR', Baiano: 'BA', Cearense: 'CE', Goiano: 'GO', Catarinense: 'SC', Paraense: 'PA', 'Mato-Grossense': 'MT', Alagoano: 'AL', Pernambucano: 'PE' }[m.comp.split(' ').pop()] || ''}</text>${s('bola', 32, 13, .55, '#fff')}${s('estrela', 32, 52, .5, '#fff')}` : '';
    return `<svg viewBox="-2 -2 68 68" aria-hidden="true"><path d="${f}" fill="${cor}" stroke="#0b0f12" stroke-width="5" stroke-linejoin="round"/><path d="${f}" fill="${cor}" stroke="${q.c[k === 'GER' || k === 'ESP' ? 0 : 1]}" stroke-width="2" stroke-linejoin="round"/>${dentro}${uf}</svg>`;
  }

  /* ---------- calendário ---------- */
  const DS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'], MS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], DIA = 864e5;
  const cone = lg => ({ ENG: 'uk', ENG2: 'uk', GER: 'uk', GER2: 'uk', FRA: 'uk', FRA2: 'uk', ESP: 'med', ESP2: 'med', ITA: 'med', ITA2: 'med', POR: 'med', SAU: 'sau', ARG: 'arg' })[lg] || 'br';
  const perto = (t, dias) => { let r = t, d = 9; for (let i = -3; i <= 3; i++) { const x = t + i * DIA; if (dias.includes(new Date(x).getUTCDay()) && Math.abs(i) < d) { r = x; d = Math.abs(i); } } return r; };
  function data(S, m) {
    const Y = S.year, casa = cone(C().club(S).lg), eu = ['uk', 'med', 'sau'].includes(casa), u = (a, mm, d) => Date.UTC(a, mm - 1, d), CL = C().clima(S, m).chuva; let t, dias = [0, 6];
    if (m.elim) { t = [u(Y, 6, 5), u(Y, 9, 4), u(Y, 11, 13)][Math.floor(S.eli.r % 6 / 2)] + (S.eli.r % 2) * 5 * DIA; dias = [2, 3, 4, 5]; }
    else if (m.k === 'W') { t = u(Y, 6, 14) + S.wc.i * 5 * DIA; dias = [0, 1, 2, 3, 4, 5, 6]; }
    else if (m.tipo === 'mun') { t = (eu ? u(Y, 6, 3) : u(Y, 12, 13)) + S.ex.i * 4 * DIA; dias = [0, 3, 6]; }
    else if (m.tipo === 'sup') { t = (eu ? u(Y - 1, 8, 4) : u(Y, 1, 8)) + (S.exf || []).length * 5 * DIA; dias = m.inter ? [2, 3, 4] : [0, 6]; }
    else if (m.tipo === 'est') { t = u(Y, 1, 27) + S.ex.i * 10 * DIA; dias = S.ex.i % 2 ? [3, 4] : [0, 6]; }
    else { t = (eu ? u(Y - 1, 8, 18) : u(Y, 4, 5)) + S.week * 10 * DIA; dias = m.k === 'N' ? [3, 4] : m.k === 'I' ? [2, 3, 4] : [0, 6]; }
    t = perto(t, dias); const d = new Date(t), dw = d.getUTCDay(), W = C().peso(S, m), claro = (S.week || 0) % 3 === 1 && CL < 1 && !(W && W.n > 1);
    const hora = claro ? (dw === 0 || dw === 6 ? '16h00' : '17h00') : dw === 0 ? '20h00' : dw === 6 ? '21h00' : eu ? '21h00' : '21h30';
    return { t, dw: DS[dw], curto: `${d.getUTCDate()} ${MS[d.getUTCMonth()]}`, ano: d.getUTCFullYear(), mes: d.getUTCMonth(), hora, claro };
  }
  /* temperatura média por mês em cada região (de janeiro a dezembro), à noite cai um pouco */
  const TEMP = { br: [28, 28, 27, 25, 22, 21, 21, 23, 24, 26, 27, 28], uk: [5, 6, 9, 12, 16, 20, 22, 21, 18, 13, 9, 6], med: [11, 12, 15, 17, 21, 26, 30, 30, 26, 20, 15, 12], sau: [21, 23, 27, 33, 38, 41, 42, 42, 39, 34, 27, 22], arg: [29, 27, 25, 21, 17, 14, 13, 16, 18, 21, 24, 27] };
  const I = {
    sol: '<circle cx="12" cy="12" r="5"/><path d="M12 1V4M12 20V23M1 12H4M20 12H23M4.200 4.200L6.300 6.300M17.700 17.700L19.800 19.800M4.200 19.800L6.300 17.700M17.700 6.300L19.800 4.200"/>', lua: '<path d="M19 14.500A8 8 0 1 1 10 4A6.500 6.500 0 0 0 19 14.500Z"/>', nuvem: '<path d="M7 19A4.500 4.500 0 0 1 6.500 10A6 6 0 0 1 18 11A4 4 0 0 1 17.500 19Z"/>',
    chuva: '<path d="M7 15A4 4 0 0 1 6.500 7A6 6 0 0 1 18 8A3.500 3.500 0 0 1 17.500 15Z"/><path d="M8 18L7 21M12.500 18L11.500 21M17 18L16 21"/>', cal: '<path d="M3 5H21V21H3ZM3 10H21M8 2V7M16 2V7"/>', est: '<path d="M2 9Q12 3 22 9V18Q12 23 2 18ZM6 11Q12 8 18 11V16Q12 19 6 16Z"/>'
  }, ico = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
  function tempo(S, m, d = data(S, m)) {
    const cl = C().clima(S, m).chuva, onde = m.k === 'W' ? 'med' : cone((m.home || m.neutro ? m.my : m.opp).lg), h = (Math.imul(S.season * 71 + (S.week || 0) * 29 + S.results.length * 13 + m.opp.nome.length, 2654435761) >>> 0) % 97, g = Math.round(TEMP[onde][d.mes] + h % 7 - 3 - (d.claro ? 0 : 3) - cl * 3), nub = h % 3 === 0;
    return { g, k: cl ? 'chuva' : nub ? 'nuvem' : d.claro ? 'sol' : 'lua', n: cl === 1 ? 'Chuva forte' : cl ? 'Chuva fraca' : nub ? 'Nublado' : d.claro ? 'Céu limpo' : 'Noite limpa', d: cl === 1 ? 'A bola desliza no gramado' : cl ? 'A bola corre mais' : g >= 32 ? 'Calor forte' : g <= 5 ? 'Frio intenso' : 'Gramado seco' };
  }
  function topo(S, m, acao = '') {
    const e = Art.esc, q = Placar.de(S, m), d = data(S, m), t = tempo(S, m, d), es = Estadios.atual, onde = m.k === 'W' && !m.elim || m.neutro || (es && es.neutro) ? 'Campo neutro' : m.home ? 'Em casa' : 'Fora de casa';
    const lado = (c, r) => `<div><div class="cr">${Art.crest(c)}</div><b>${e(c.nome)}</b><small>${r}</small></div>`;
    return `<header class="jt f-${q.f} k-${q.id}" style="${Placar.vars(q)}">${Art.cena('estadio')}<div class="jc"><i>${logo(S, m)}</i><div><h2>${e(m.comp)}</h2><p>${e(m.fase)}</p></div></div>
<div class="vs">${lado(...(m.home === false ? [m.opp, 'Mandante'] : [m.my, m.neutro || m.k === 'W' && !m.elim ? '' : 'Mandante']))}<time datetime="${new Date(d.t).toISOString().slice(0, 10)}"><b class="nums">${d.hora}</b><span>${d.curto}</span></time>${lado(...(m.home === false ? [m.my, 'Visitante'] : [m.opp, m.neutro || !m.elim && m.k === 'W' ? '' : 'Visitante']))}</div>
${acao}<ul class="jd"><li>${ico('cal')}<div><b>${d.curto} de ${d.ano}</b><span>${d.dw}, ${d.hora}</span></div></li><li>${ico(t.k)}<div><b class="nums">${t.g} °C, ${t.n.toLowerCase()}</b><span>${t.d}</span></div></li><li>${ico('est')}<div><b>${e(es.nome)}</b><span class="nums">${onde}, ${es.cap.toLocaleString('pt-BR')} lugares</span></div></li></ul></header>`;
  }
  return { logo, data, tempo, topo };
})();
if (typeof module !== 'undefined') module.exports = Jornada;
