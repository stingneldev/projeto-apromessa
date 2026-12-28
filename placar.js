/* Placar de TV por competição: cores, desenho e animação de gol próprios de cada liga. Desenhos originais, inspirados no clima das transmissões */
const Placar = (() => {
  /* a = animação do gol; g = o grito escrito; f = desenho do placar; c = [fundo, texto, destaque, texto do destaque, segunda cor] */
  const L = {
    A: { a: 'letras', g: 'GOOOL', f: 'faixa', c: ['#0b2e1c', '#ffffff', '#ffd400', '#0b2e1c', '#12a04a'] }, B: { a: 'rolo', g: 'GOOOL', f: 'faixa', c: ['#101b3a', '#ffffff', '#ff7a1a', '#101b3a', '#2f6bff'] },
    ENG: { a: 'pixels', g: 'GOAL', f: 'corte', c: ['#37003c', '#ffffff', '#00f5a0', '#37003c', '#ff2882'] }, ENG2: { a: 'pixels', g: 'GOAL', f: 'corte', c: ['#0d1b4c', '#ffffff', '#ffd23c', '#0d1b4c', '#e6304a'] },
    ESP: { a: 'circulo', g: 'GOL', f: 'pilula', c: ['#ffffff', '#1a1a1f', '#ff4b44', '#ffffff', '#1a1a1f'] }, ESP2: { a: 'circulo', g: 'GOL', f: 'pilula', c: ['#1a1a1f', '#ffffff', '#22b6a8', '#06201d', '#ff4b44'] },
    ITA: { a: 'persiana', g: 'GOL', f: 'linha', c: ['#06245c', '#ffffff', '#12b5e8', '#06245c', '#0a4bd6'] }, ITA2: { a: 'persiana', g: 'GOL', f: 'linha', c: ['#0c3d2c', '#ffffff', '#8fe06a', '#0c3d2c', '#1c8a56'] },
    GER: { a: 'carimbo', g: 'TOR', f: 'bloco', c: ['#ffffff', '#16181c', '#d3010c', '#ffffff', '#16181c'] }, GER2: { a: 'carimbo', g: 'TOR', f: 'bloco', c: ['#16181c', '#ffffff', '#d3010c', '#ffffff', '#ffffff'] },
    FRA: { a: 'diagonal', g: 'BUT', f: 'corte', c: ['#0a1a3f', '#ffffff', '#d7ff1e', '#0a1a3f', '#2d6bff'] }, FRA2: { a: 'diagonal', g: 'BUT', f: 'corte', c: ['#1f1147', '#ffffff', '#ff8a5c', '#1f1147', '#7a4dff'] },
    POR: { a: 'cortina', g: 'GOLO', f: 'linha', c: ['#07301f', '#ffffff', '#e4262f', '#ffffff', '#0f8a4c'] }, ARG: { a: 'letras', g: 'GOOOL', f: 'bloco', c: ['#ffffff', '#12233f', '#63b8ee', '#12233f', '#f2c230'] }, SAU: { a: 'losangos', g: 'GOAL', f: 'pilula', c: ['#0a3b2c', '#ffffff', '#d9b45a', '#0a3b2c', '#13795b'] },
    CH: { a: 'estrelas', g: 'GOAL', f: 'nobre', c: ['#081042', '#ffffff', '#c9d6ff', '#081042', '#3d5bff'] }, LE: { a: 'diagonal', g: 'GOAL', f: 'nobre', c: ['#17120f', '#ffffff', '#ff6a13', '#17120f', '#ffffff'] }, LI: { a: 'cortina', g: 'GOOOL', f: 'nobre', c: ['#15120a', '#ffffff', '#e2b84b', '#15120a', '#8c1626'] }, SU: { a: 'rolo', g: 'GOOOL', f: 'nobre', c: ['#0b1f3d', '#ffffff', '#4db6ff', '#0b1f3d', '#e4e9f2'] }, AS: { a: 'losangos', g: 'GOAL', f: 'nobre', c: ['#2a0f3d', '#ffffff', '#ffcf4a', '#2a0f3d', '#a63ce0'] },
    MU: { a: 'losangos', g: 'GOL', f: 'nobre', c: ['#0d0d12', '#ffffff', '#f3d27a', '#14110a', '#1f8fd6'] }, ES: { a: 'rolo', g: 'GOOOL', f: 'faixa', c: ['#3a1f0c', '#ffffff', '#ffb02e', '#2a1505', '#d9481c'] },
    W: { a: 'estrelas', g: 'GOOOL', f: 'bloco', c: ['#5c0a24', '#ffffff', '#f0c452', '#5c0a24', '#0a7d45'] }
  };
  /* copa nacional: a cara do país, com a taça no lugar do destaque da liga */
  const COPA = { a: 'cortina', f: 'linha' };
  const id = (S, m) => m.k === 'W' ? 'W' : m.k === 'I' ? (/Champions League/.test(m.comp) ? 'CH' : /Europa/.test(m.comp) ? 'LE' : /Libert/.test(m.comp) ? 'LI' : /Sul/.test(m.comp) ? 'SU' : 'AS') : m.tipo === 'mun' ? 'MU' : m.tipo === 'est' ? 'ES' : m.inter ? (/Europa/.test(m.comp) ? 'CH' : 'LI') : L[Career.club(S).lg] ? Career.club(S).lg : 'A';
  const de = (S, m) => { const i = id(S, m), q = L[i]; return m.k === 'N' || m.tipo === 'sup' && !m.inter ? { ...q, ...COPA, id: i, c: [q.c[0], q.c[1], '#e8c46a', '#1a1408', q.c[2]] } : { ...q, id: i }; };
  const vars = q => ['f', 't', 'd', 'e', 's'].map((k, i) => `--p${k}:${q.c[i]}`).join(';') + `;--tv:${q.c[2]};--tvx:${q.c[3]};--tvf:${q.c[0]};--tvt:${q.c[1]}`;
  const N = { pixels: 28, persiana: 7, losangos: 9, estrelas: 9, letras: 0, rolo: 3, circulo: 3, carimbo: 1, diagonal: 4, cortina: 2 };
  /* toca a animação sobre o placar: cobre, grita, troca o número por baixo e abre a gaveta com o autor */
  function gol(el, q, o) { // o: {time: 0|1, pos: lugar no placar, nome, min, escudo, calmo, troca()}
    const h = el.querySelector('.hud'), au = el.querySelector('.autor'); let g = h.querySelector('.gfx'); if (g) g.remove(); g = document.createElement('div'); const cor = o.time ? 'b' : 'a'; g.className = `gfx g-${q.a}`; g.setAttribute('aria-hidden', 'true'); h.style.setProperty('--g', `var(--t${cor})`); h.style.setProperty('--gx', `var(--x${cor})`);
    au.className = `autor f-${q.f}`; au.style.setProperty('--g', `var(--t${cor})`); au.style.setProperty('--gx', `var(--x${cor})`); au.innerHTML = `<i>${o.escudo}</i><b>${Art.esc(o.nome)}</b><em class="nums">${o.min}'</em>`; clearTimeout(gol.a); clearTimeout(gol.b); clearTimeout(gol.c); h.querySelectorAll('.pl b').forEach(b => b.classList.remove('pula'));
    const n = N[q.a]; g.innerHTML = Array.from({ length: n }, (_, i) => `<i style="--i:${i};--n:${n};--r:${(i * 37 % n / n).toFixed(2)}"></i>`).join('') + `<b>${[...q.g].map((l, i) => `<s style="--i:${i}">${l}</s>`).join('')}</b>`;
    const abre = () => { const b = h.querySelectorAll('.pl b')[o.pos ?? o.time]; if (b) { void b.offsetWidth; b.classList.add('pula'); } au.classList.add('on'); gol.b = setTimeout(() => au.classList.remove('on'), 4200); };
    if (o.calmo) { o.troca(); return abre(); } h.append(g); gol.c = setTimeout(o.troca, 700); gol.a = setTimeout(() => { g.remove(); abre(); }, 1900);
  }
  return { L, de, vars, gol };
})();
if (typeof module !== 'undefined') module.exports = Placar;
