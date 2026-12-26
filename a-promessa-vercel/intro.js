/* Antes da bola rolar: a escolha dos uniformes e a abertura da partida */
const Abertura = (() => {
  const { min, max, sin, cos, PI } = Math, esc = Art.esc, V = (x, y, z) => new THREE.Vector3(x, y, z), NK = ['Titular', 'Reserva', 'Terceiro'];

  /* ---------- uniforme desenhado: camisa, calção e meias em pixel art ---------- */
  const feitas = new Map();
  function roupa(ref) {
    if (feitas.has(ref)) return feitas.get(ref); const u = Elenco.uni(ref); if (!u) return ''; const W = 62, H = 92, c = Atleta.tela(W, H), x = c.getContext('2d'), R = (k, a, b, l, h) => { x.fillStyle = k; x.fillRect(a, b, l, h); };
    for (let j = 0; j < 13; j++) for (let i = 0; i < 16; i++) R(u.c[u.g[j * 16 + i]], 15 + i * 2, 11 + j * 3, 2, 3); // tronco
    for (let k = 0; k < 14; k++) { const a = 14 - Math.round(k * .72), y = 12 + k, l = 11 - (k > 10 ? 1 : 0), cor = k > 11 ? u.p : u.m; R(cor, a - 5 + (k < 3 ? 3 - k : 0), y, min(l, 15 - a + 5), 1); R(cor, W - a - l + 5 - (k < 3 ? 3 - k : 0), y, min(l, 15 - a + 5), 1); }
    for (let k = 0; k < 5; k++) { x.clearRect(25 + k, 10 + k, 12 - k * 2, 1); R(u.p, 24 + k, 10 + k, 1, 2); R(u.p, 37 - k, 10 + k, 1, 2); } R(u.p, 28, 15, 6, 1);
    R(u.s, 15, 52, 32, 7); R(u.s, 14, 57, 16, 13); R(u.s, 32, 57, 16, 13); for (const a of [19, 34]) { R(u.k, a, 75, 9, 14); R(u.n === u.k ? u.p : u.n, a, 75, 9, 2); }
    const d = x.getImageData(0, 0, W, H), D = d.data, P = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) P[i] = D[i * 4 + 3] > 99 ? 1 : 0; for (let y = 0; y < H; y++) for (let a = 0; a < W; a++) { const i = y * W + a; if (P[i]) { const q = a > 40 || !P[i + 1] ? .8 : a < 22 && P[i - 1] ? 1.05 : 1; for (let k = 0; k < 3; k++) D[i * 4 + k] = min(255, D[i * 4 + k] * q); continue; } if ((a && P[i - 1]) || (a < W - 1 && P[i + 1]) || (y && P[i - W]) || (y < H - 1 && P[i + W])) { D[i * 4] = 13; D[i * 4 + 1] = 16; D[i * 4 + 2] = 22; D[i * 4 + 3] = 255; } } x.putImageData(d, 0, 0); const url = c.toDataURL(); feitas.set(ref, url); return url;
  }

  /* ---------- escolha dos uniformes dos dois times ---------- */
  function uniformes(app, S, m, ir, volta) {
    const L = [m.my, m.opp].map(c => [0, 1, 2].map(i => Elenco.ref(c, i)).filter(Boolean)), p0 = Elenco.kits(S, m); if (!p0 || !L[0].length || !L[1].length) return ir(); const at = p0.map((r, t) => L[t].indexOf(r)), e = Estadios.de(S, m), n = r => NK[+r.split('/').pop()];
    const aviso = () => { const d = Elenco.dif(Elenco.uni(L[0][at[0]]), Elenco.uni(L[1][at[1]])); return d > 190 ? '' : d > 110 ? 'As duas camisas são parecidas. Dá para jogar, mas olhe bem antes do passe.' : 'As duas camisas quase se confundem. Troque uma delas para enxergar melhor o jogo.'; };
    app.innerHTML = `<section class="wrap pos unif"><header><p class="mut">${esc(m.comp || '')}${m.fase ? ' · ' + esc(m.fase) : ''}</p><h1>${esc(e.nome)}</h1><p class="mut nums">${e.neutro ? 'Campo neutro · ' : ''}${e.cap.toLocaleString('pt-BR')} lugares</p></header><div class="uts">${[m.my, m.opp].map((c, t) => `<fieldset><legend><i>${Art.crest(c)}</i><span>${esc(c.nome)}<small>${t ? 'Adversário' : S.wc ? 'Sua seleção' : 'Seu time'}</small></span></legend><div class="uks">${L[t].map((r, i) => `<label><input type="radio" name="uk${t}" id="uk${t}${i}" value="${i}" ${i === at[t] ? 'checked' : ''}><span><img src="${roupa(r)}" alt="" width="124" height="184"><b>${n(r)}</b></span></label>`).join('')}</div></fieldset>`).join('')}</div><p class="uav" role="status">${aviso()}</p><div class="row"><button class="pri" id="uir">Entrar em campo</button><button id="uvo">Voltar</button></div></section>`;
    app.querySelectorAll('.uks input').forEach(i => i.onchange = () => { at[+i.name[2]] = +i.value; app.querySelector('.uav').textContent = aviso(); Som.toca('foco'); }); app.querySelector('#uvo').onclick = volta;
    app.querySelector('#uir').onclick = () => { const k = at.map((i, t) => +L[t][i].split('/').pop()); Elenco.escolhe(S, m, k[0], k[1], at[0] !== L[0].indexOf(p0[0])); ir(); }; scrollTo(0, 0); app.querySelector('#uir').focus({ preventScroll: true });
  }

  /* ---------- abertura: o estádio por fora, o túnel, os times perfilados e as escalações ---------- */
  async function play(app, S, m, clima, fim) {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches || !Estudio.inicia()) return fim();
    const X = { morto: false, pula: false }, e = Estadios.de(S, m), T = Plantel.times(S, m), PQ = Placar.de(S, m), par = Elenco.kits(S, m), chuva = clima ? clima.chuva : 0, dia = (S.week || 0) % 3 === 1 && chuva < 1, cs = T.map((q, t) => par ? [Elenco.uni(par[t]).c[Elenco.uni(par[t]).f], Elenco.uni(par[t]).n] : [q.c.c1, q.c.c2]), casa = m.home === false ? 1 : 0, cores = [...cs[casa], ...cs[1 - casa]], op = { est: e, dia, cores };
    app.innerHTML = `<div class="part abert f-${PQ.f}" style="${Placar.vars(PQ)}"><div class="quadro"></div><i class="tarja a"></i><i class="tarja b"></i><div class="ab-t" aria-live="polite"></div><div class="veu on"></div><button class="ab-p">Pular abertura</button></div>`;
    const el = app.firstChild, $ = q => el.querySelector(q), veu = $('.veu'), dorme = s => new Promise(r => setTimeout(r, X.pula ? 0 : s)), K = Acoes.palco(X, { S, cores, legenda: () => 0, txt: '' }), txt = async h => { const d = $('.ab-t'); d.classList.remove('on'); if (!h) return; d.innerHTML = h; void d.offsetWidth; d.classList.add('on'); };
    let acabou = false; const pula = () => { if (X.pula) return; X.pula = true; veu.classList.add('on'); }, tecla = v => { if (['Escape', 'Enter', 'Space', 'NumpadEnter'].includes(v.code) && !v.repeat) { v.preventDefault(); pula(); } }; addEventListener('keydown', tecla); $('.ab-p').onclick = pula; $('.ab-p').focus({ preventScroll: true });
    const sai = () => { if (acabou) return; acabou = true; removeEventListener('keydown', tecla); X.morto = true; K.fim(); Estudio.solta(); }; X.sai = sai; Estudio.monta($('.quadro'), dt => { if (!el.isConnected) return sai(); K.anda(dt); });
    const abre = () => veu.classList.remove('on'), fecha = async () => { veu.classList.add('on'); await dorme(330); }, passo = v => (t, dt) => v.forEach(g => K.anda0(g, 1.1, dt)), leva = async (t, l, f, p) => { const r = []; for (const i of l) { const j = T[t].xi[i]; if (!j) continue; r.push(await K.leve({ ...j.o, num: j.num, ...(j.pos === 'GOL' ? { uni: null, shirt: t ? '#e07b2c' : '#2fb7a2', shirt2: '#22252e', baixo: '#22252e', luvas: '#eef0f2' } : {}) }, ...f(r.length), p)); } return r; };
    const lista = t => `<div class="ab-l"><header><i>${Art.crest(T[t].c)}</i><b>${esc(T[t].c.nome)}</b><span>${T[t].forma}</span></header><ol>${T[t].xi.map(p => `<li${p.eu ? ' class="eu"' : ''}><b class="nums">${p.num}</b>${esc(p.nome)}</li>`).join('')}</ol></div>`;
    try {
      Som.musica('epica'); await K.set('fachada', op); Som.torcida(.05); abre(); txt(`<div class="ab-e"><small>${esc(m.comp || '')}${m.fase ? ' · ' + esc(m.fase) : ''}</small><b>${esc(e.nome)}</b><span class="nums">${e.cap.toLocaleString('pt-BR')} lugares${e.neutro ? ' · campo neutro' : ''}</span></div>`);
      const alto = Estudio.W < Estudio.H * .8 ? 1.45 : 1; const F = Estudio.atual.fach, su = u => u * u * (3 - 2 * u); /* começa no meio da torcida, sobe pela fachada e revela o campo aceso */ await K.corta({ de: t => { const u = su(Math.min(1, Math.max(0, (t - .7) / 5))); return V(-15 + u * 58, 3.4 + (F.ht + 62) * u, F.B + 66 * alto + 26 * u * alto); }, alvo: t => { const u = su(Math.min(1, Math.max(0, (t - .7) / 5))); return V(-2 + u * 2, F.H * .55 * (1 - u), F.B * (1 - u) + 6 * u); }, fov: 36 }, 6.2); txt(''); await fecha();
      if (!X.pula) { await K.set('tunel', { cores: cs[0].concat(cs[1]) }); const a = await leva(0, [0, 2, 5, 8, 10], i => [-.62, 2.6 - i * 1.15, PI], 'andar'), b = await leva(1, [0, 3, 6, 9], i => [.66, 2.2 - i * 1.15, PI], 'andar'), v = passo([...a, ...b]); abre(); Som.torcida(.09);
        await K.corta({ de: t => V(-1.35 + t * .12, .42, a.at(-1).root.position.z - 2.7), alvo: () => V(.05, 1, a[2].root.position.z), fov: 40, mao: .004 }, 2.5, v); await K.corta({ de: () => V(.05, 1.9, a[0].root.position.z + 2), alvo: () => V(0, 1.3, -20), fov: 42, mao: .006 }, 2.3, v); await fecha(); }
      if (!X.pula) { await K.set('estadio', op); const todos = [...Array(11).keys()], a = await leva(0, todos, i => [-1.1 - i * .92, 0, 0], 'firme'), b = await leva(1, todos, i => [1.1 + i * .92, 0, 0], 'firme'), eu = a[T[0].xi.findIndex(p => p.eu)]; K.agita(.55); K.grita(.35); abre();
        await K.corta({ de: [30, 17, 25], ate: [9, 5.5, 13], alvo: [0, 2.6, -8], fov: 44 }, 3); txt(lista(0)); await K.corta({ de: [-1.4, 1.35, 3.6], ate: [-9.6, 1.35, 3.6], alvo: t => V(-1.4 - 8.2 * Acoes.sv(t / 5.2) - 1.4, 1.02, 0), fov: 36 }, 5.2);
        txt(lista(1)); await K.corta({ de: [9.6, 1.35, 3.6], ate: [1.4, 1.35, 3.6], alvo: t => V(9.6 - 8.2 * Acoes.sv(t / 5.2) - 1.4, 1.02, 0), fov: 36 }, 5.2); txt('');
        if (eu && !X.pula) { const x = eu.root.position.x; K.agita(.9); txt(`<div class="ab-e"><small>${esc(Plantel.FUN[S.pos] || Career.POS[S.pos].nome)}</small><b>${S.num} ${esc(S.apelido)}</b><span>${esc(m.my.nome)}</span></div>`); await K.corta({ de: [x + .9, 1.1, 2.1], ate: [x + .45, 1.3, 1.5], alvo: [x, 1.42, 0], fov: 30, mao: .004 }, 2.8); }
        txt(''); await fecha(); }
    } catch (x) { if (!X.morto) console.error(x); }
    if (!el.isConnected) return sai(); sai(); fim();
  }
  return { roupa, uniformes, play };
})();
