/* Depois do apito final: cada resultado tem a sua cena. Vitória, empate e derrota são curtas; título, acesso, queda e mata-mata ganham cena grande */
const Desfecho = (() => {
  const { sin, cos, PI, min } = Math, esc = Art.esc, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const GRANDE = ['titulo', 'vice', 'acesso', 'queda', 'passa', 'cai', 'vaga', 'salvou'];
  /* o que aconteceu neste jogo, do mais importante para o menos */
  function tipo(S, m, res, f) {
    const [a, b] = res.score, n = (f.notes || []).join(' | '), s = f.selo, ganhou = f.pass, dif = a - b;
    if (m.fase === 'Final') return ganhou ? { t: 'titulo', h: 'Campeão', s: m.comp, taca: m.comp } : { t: 'vice', h: 'Vice', s: m.comp };
    if (s) return { titulo: { t: 'titulo', h: 'Campeão', s: m.comp + (s.sobe ? `, com acesso: ${s.sobe}` : ''), taca: m.comp }, acesso: { t: 'acesso', h: 'Acesso', s: s.para }, queda: { t: 'queda', h: 'Rebaixado', s: s.para }, vaga: { t: 'vaga', h: 'Classificado', s: `Vaga garantida: ${s.para}` }, salvou: { t: 'salvou', h: 'Salvo da queda', s: `${m.my.nome} segue na divisão` } }[s.t];
    if (/Eliminação|caiu na fase|está fora/.test(n)) return { t: 'cai', h: 'Eliminado', s: m.comp }; if (/Classificação para|passou de fase|Vaga na semifinal/.test(n)) return { t: 'passa', h: 'Classificado', s: (n.match(/Vaga na semifinal|Classificação para a (final|próxima fase)/) || [m.comp])[0].replace('Classificação para a final', 'Está na final').replace('Classificação para a próxima fase', 'Próxima fase') };
    return dif > 0 ? { t: 'vitoria', h: dif > 3 ? 'Goleada' : 'Vitória', s: m.comp } : dif < 0 ? { t: 'derrota', h: 'Derrota', s: m.comp } : { t: 'empate', h: 'Empate', s: m.comp };
  }
  const grande = d => GRANDE.includes(d.t);
  /* a escolha "Abertura e fim de jogo" das opções também vale aqui; quem não entrou em campo só vê as cenas grandes */
  const passa = (d, res) => { const c = Match.cfg.intro; return c !== 'nunca' && (grande(d) || (c !== 'grandes' && res.min > 0)); };

  async function play(app, S, m, res, d, fim) {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches || !Estudio.inicia()) return fim();
    const X = { morto: false, pula: false }, gr = grande(d), e = Estadios.de(S, m), T = Plantel.times(S, m), PQ = Placar.de(S, m), par = Elenco.kits(S, m), cs = T.map((q, t) => par ? [Elenco.uni(par[t]).c[Elenco.uni(par[t]).f], Elenco.uni(par[t]).n] : [q.c.c1, q.c.c2]), fora = m.home === false, cores = fora ? [...cs[1], ...cs[0]] : [...cs[0], ...cs[1]], op = { est: e, dia: !gr && (S.week || 0) % 3 === 1, cores };
    app.innerHTML = `<div class="part abert desf d-${d.t}${gr ? ' epica' : ''} f-${PQ.f}" style="${Placar.vars(PQ)}"><div class="quadro"></div><i class="tarja a"></i><i class="tarja b"></i><div class="ab-t" aria-live="polite"></div><div class="veu on"></div>${Som.volume('mini ab-v')}<button class="ab-p">Pular</button></div>`;
    const el = app.firstChild, $ = q => el.querySelector(q), veu = $('.veu'), K = Acoes.palco(X, { S, cores: [...cs[0], ...cs[1]], legenda: () => 0, txt: '' }), dorme = s => new Promise(r => setTimeout(r, X.pula ? 0 : s)), txt = h => { const q = $('.ab-t'); q.classList.remove('on'); if (!h) return; q.innerHTML = h; void q.offsetWidth; q.classList.add('on'); };
    let acabou = false; const pula = () => { if (X.pula) return; X.pula = true; veu.classList.add('on'); }, tecla = v => { if (v.code !== 'Escape' && v.target.closest && v.target.closest('[data-volume]')) return; if (['Escape', 'Enter', 'Space', 'NumpadEnter'].includes(v.code) && !v.repeat) { v.preventDefault(); pula(); } }; addEventListener('keydown', tecla); $('.ab-p').onclick = pula; $('.ab-p').focus({ preventScroll: true });
    const sai = () => { if (acabou) return; acabou = true; removeEventListener('keydown', tecla); X.morto = true; K.fim(); Estudio.solta(); }; Estudio.monta($('.quadro'), dt => { if (!el.isConnected) return sai(); K.anda(dt); });
    const abre = () => veu.classList.remove('on'), fecha = async () => { veu.classList.add('on'); await dorme(330); };
    const roupa = (j, t) => ({ ...j.o, num: j.num, ...(j.pos === 'GOL' ? { uni: null, shirt: t ? '#e07b2c' : '#2fb7a2', shirt2: '#22252e', baixo: '#22252e', luvas: '#eef0f2' } : {}) }), outros = T.map(q => q.xi.map((p, i) => [p, i]).filter(([p]) => !p.eu && p.pos !== 'GOL').map(([, i]) => i));
    const gente = async (t, n, f, p) => { const r = []; for (let i = 0; i < n; i++) { const j = T[t].xi[outros[t][(i * 4 + 1) % 9 % outros[t].length]]; if (!j) continue; const [x, z, a, q] = f(i); r.push(await K.leve(roupa(j, t), x, z, a, q || p)); } return r; };
    const eu = async (x, z, r, p, ex) => { const j = T[0].xi.find(p => p.eu); const v = T[0].xi.find(p => !p.eu && p.pos !== 'GOL').o, { roupa: ro, shirt, shirt2, baixo, uni } = v, g = await K.pessoa(j ? roupa(j, 0) : { ...Art.pers('eu', S, 'time'), roupa: ro, shirt, shirt2, baixo, ...(uni ? { uni } : {}), num: S.num }, x, z, r, p); if (ex && g.a.expr) g.a.expr(ex); return g; };
    const [A, B] = fora ? [1, 0] : [0, 1], pl = [res.score[A], res.score[B]], pen = res.pens ? ` (${res.pens[A]} a ${res.pens[B]} nos pênaltis)` : '', jogo = `<span class="ab-gt"><i>${Art.crest(T[A].c)}</i>${esc(T[A].c.nome)}<em class="nums">${pl[0]} x ${pl[1]}</em>${esc(T[B].c.nome)}<i>${Art.crest(T[B].c)}</i></span>${pen ? `<span>${pen.slice(2, -1)}</span>` : ''}`;
    const cartao = `<div class="ab-g df-g"><b>${esc(d.h)}</b><span>${esc(d.s || '')}</span>${jogo}</div>`, faixa = `<div class="ab-e df-e"><small>${esc(m.comp || '')}${m.fase ? ' · ' + esc(m.fase) : ''}</small><b>${esc(d.h)}</b><span class="nums">${esc(T[A].c.nome)} ${pl[0]} x ${pl[1]} ${esc(T[B].c.nome)}${esc(pen)}</span></div>`;
    const lado = g => (x, y, z) => () => V(g.root.position.x + x, y, g.root.position.z + z), olho = (g, h) => () => V(g.root.position.x, h, g.root.position.z), corre = (l, v) => (t, dt) => l.forEach(g => K.anda0(g, v, dt)), M = Estudio.movel, F = Gesto.estiloDe(S).comem[0], roda = ['comemora', 'bracosCeu', 'socoAr', 'abraco', 'abertos', 'danca'];
    const cena = {
      async vitoria() {
        Som.musica('festa'); await K.set('estadio', op); const e = await eu(0, 2, PI + .15, 'aplaude', 'feliz'), l = await gente(0, 5, i => [[-1.5, 1.7, PI], [1.4, 1.8, PI], [-2.9, 2.2, PI + .1], [2.9, 2.3, PI - .1], [4.2, 2, PI]][i], 'aplaude'); K.agita(.9); K.grita(.7); Som.torcida(.12); abre(); txt(faixa);
        await K.corta({ de: [-3.4, 1.5, 7.4], ate: [-1.2, 1.9, 6.2], alvo: [.2, 2.3, -6], fov: 44 }, 2.9); e.root.rotation.y = .1; e.faz(F === 'silencio' ? 'socoAr' : F); l.forEach((g, i) => { g.root.rotation.y = i % 2 ? -.35 : .35; g.faz(roda[i % 4]); }); K.grita(.6);
        await K.corta({ de: [1.5, .7, 4.9], ate: [.5, .9, 4.5], alvo: [0, 1.35, 2], fov: 38, mao: .006 }, 2.8);
      },
      async empate() {
        Som.musica('vestiario'); await K.set('estadio', op); const e = await eu(-.42, 2, PI / 2, 'aperto', 'serio'), [r] = await gente(1, 1, () => [.42, 2, -PI / 2], 'aperto'); await gente(0, 3, i => [[-2.6, .6, .5], [-3.8, 1.4, .9], [3.3, -.6, -.2]][i], 'cintura'); await gente(1, 2, i => [[2.4, .4, -.6], [-1.5, -1.4, .2]][i], 'cansado'); K.agita(.12); Som.torcida(.05); abre(); txt(faixa);
        await K.corta({ de: [-1.2, 1.3, 5], ate: [-.4, 1.35, 4.3], alvo: [0, 1.25, 2], fov: 34 }, 2.8); e.faz('cintura'); e.root.rotation.y = .2; if (r) { r.root.rotation.y = 2.4; r.root.position.x = 1.3; r.faz('andar'); }
        await K.corta({ de: lado(e)(.5, 1.5, 2.3), ate: lado(e)(.3, 1.52, 1.9), alvo: olho(e, 1.45), fov: 30 }, 2.4, r ? corre([r], .9) : 0);
      },
      async derrota() {
        Som.musica('triste'); await K.set('estadio', op); const e = await eu(0, 2.4, .1, 'derrotado', 'triste'); await gente(0, 3, i => [[-2.4, 1, .4, 'cabecaMaos'], [2.6, .8, -.3, 'cintura'], [4, 1.8, -.6, 'cansado']][i], 'lamenta'); await gente(1, 5, i => [-3 + i * 1.05, -5, PI + (i % 2 ? .2 : -.2), roda[i % 4]], 'comemora'); K.agita(fora ? .5 : 0); Som.torcida(fora ? .07 : .02); abre(); txt(faixa);
        await K.corta({ de: [2.4, 2.6, 6.8], ate: [1.6, 1.7, 5.8], alvo: [0, .9, 1.6], fov: 40 }, 2.9); await K.corta({ de: lado(e)(.8, .9, 2.1), ate: lado(e)(.55, .95, 1.7), alvo: olho(e, .75), fov: 32, lento: .7 }, 2.7);
      },
      async passa() {
        Som.musica('festa'); await K.set('estadio', op); const e = await eu(0, 3, PI, 'comemora', 'riso'), l = await gente(0, 8, i => { const a = (i + 1) / 9 * PI * 2; return [sin(a) * 1.75, 1.3 + cos(a) * 1.75, a + PI]; }, 'comemora'), fl = Abertura.festa.flashes(K, M ? 8 : 16); K.sempre(fl); K.agita(1); K.grita(1); Som.torcida(.14); abre();
        await K.corta({ de: [-3.6, 2.6, 7.6], ate: [2.2, 3.4, 7.2], alvo: [0, 1.4, .5], fov: 42, mao: .006 }, 2.8); txt(cartao); K.som('impacto'); await K.corta({ de: [2.2, 1.5, 8.4], ate: [-1.2, 1.7, 7.6], alvo: [0, 2.8, .5], fov: 46 }, 3); txt(''); e.root.rotation.y = 0; e.faz(F); l.forEach((g, i) => { g.root.position.set((i % 2 ? 1 : -1) * (1 + (i >> 1) * .8), 0, 2.5 - (i >> 1) * .35); g.root.rotation.y = 0; g.faz(roda[i % 6]); }); await K.corta({ de: [1.4, .7, 6], ate: [-.6, .9, 5.6], alvo: [0, 1.4, 2.6], fov: 38, mao: .006 }, 2.6);
      },
      async cai() {
        Som.musica('triste'); await K.set('estadio', op); const e = await eu(.2, 3, .15, 'maosCabeca', 'triste'); await gente(0, 6, i => [[-1.7, 1.4, .5, 'ajoelhado'], [1.9, 1.6, -.5, 'derrotado'], [-3.4, 2.1, .7, 'lamenta'], [3.6, .7, -.4, 'cintura'], [-4.8, .4, .3, 'cabecaMaos'], [5.2, 1.8, -.8, 'cansado']][i], 'lamenta'); await gente(1, 6, i => [-3 + i * 1.1, -6.5, PI, roda[i % 4]], 'comemora'); K.agita(fora ? .6 : 0); Som.torcida(.03); abre();
        await K.corta({ de: [-.6, 1.55, 5.2], ate: [-.1, 1.5, 4.6], alvo: olho(e, 1.45), fov: 32, lento: .6 }, 2.6); txt(cartao); await K.corta({ de: [-5.5, 2.2, 8.4], ate: [-2, 4.4, 10.5], alvo: [0, 1, 0], fov: 42, lento: .6 }, 3.6); txt('');
      },
      async titulo() {
        const nm = d.taca, pr = Abertura.festa; Som.musica('final'); await K.set('estadio', { ...op, dia: false }); const pd = new THREE.MeshLambertMaterial({ color: '#14171d' }), ou = new THREE.MeshLambertMaterial({ color: cs[0][0] }), bx = (w, h, dd, y, z, mt) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), mt); q.position.set(0, y, z); q.receiveShadow = true; K.g.add(q); }; bx(9.6, .3, 4.4, .15, 0, pd); bx(9.7, .07, .08, .3, 2.2, ou);
        const e = await eu(0, .75, 0, 'segura', 'serio'), l = await gente(0, M ? 8 : 10, i => [(i % 2 ? 1 : -1) * (.95 + (i >> 1) * .86), .15 - (i >> 1) * .28, (i % 2 ? -.18 : .18)], 'orienta'); [e, ...l].forEach(g => g.root.position.y = .33); const tr = Estudio.trofeu(K.g, nm, 0, 1.4, 1.2, .62), fl = pr.flashes(K, M ? 10 : 20); let solto = 0, papel, fogos;
        l.forEach(g => g.faz('aplaude')); K.sempre(() => { const a = e.a.osso('maoE').getWorldPosition(V(0, 0, 0)).add(e.a.osso('maoD').getWorldPosition(V(0, 0, 0))).multiplyScalar(.5); tr.position.set(a.x, a.y + (solto ? .16 : -.2), a.z + (solto ? .16 : .24)); fl(); if (solto) { papel(); fogos(); } }); K.agita(.5); Som.torcida(.1); abre();
        await K.corta({ de: [-.9, 1.7, 3.3], ate: [-.35, 1.75, 2.8], alvo: [0, 1.6, .8], fov: 32, lento: .6 }, 2.8, (() => { let n = 0; return t => { if (t > .3 + n * 1.05) { n++; K.som('coracao'); } }; })());
        papel = pr.papel(K, cs[0], M ? 160 : 420, 11, 7, 9); fogos = pr.fogos(K, cs[0], 16); solto = 1; tr.scale.setScalar(.88); e.faz('taca'); if (e.a.expr) e.a.expr('riso'); l.forEach((g, i) => g.faz(roda[i % 6])); K.som('taca'); K.som('impacto'); K.grita(1); K.agita(1); Som.torcida(.16);
        await K.corta({ de: [.8, .9, 3.6], ate: [0, 1.1, 4.6], alvo: [0, 2.1, .6], fov: 42, mao: .008 }, 2.6); txt(cartao); await K.corta({ de: [-1.8, 1.4, 5.6], ate: [1.7, 1.6, 6], alvo: [0, 2.7, 0], fov: 46 }, 4.6); txt(''); await K.corta({ de: [4.6, 1.7, 4.8], ate: [-4.2, 1.9, 5], alvo: [0, 1.7, .2], fov: 40, mao: .006 }, 3.4);
      },
      async vice() {
        Som.musica('triste'); await K.set('estadio', { ...op, dia: false }); Estudio.coluna(K.g, 0, .9, .8, '#c79a35'); Estudio.trofeu(K.g, m.comp, 0, .825, .9, .62); const e = await eu(-2.8, 1.9, PI / 2, 'andar', 'triste'), l = await gente(0, 3, i => [-4 - i * 1.15, 1.9, PI / 2], 'andar'); await gente(1, 7, i => [-3.4 + i * 1.12, -4.6 - (i % 2) * .5, 0, roda[i % 6]], 'comemora'); const pa = Abertura.festa.papel(K, cs[1], M ? 90 : 200, 9, 3, 7); K.sempre(pa); K.agita(.5); Som.torcida(.06); abre();
        await K.corta({ de: [1, 1.2, 5.4], ate: [.2, 1.25, 4.8], alvo: [-.6, 1.25, 1], fov: 38, lento: .75 }, 3.4, corre([e, ...l], 1)); e.root.position.set(-.75, 0, 1.4); e.root.rotation.y = 1.9; e.faz('parado'); txt(cartao); l.forEach((g, i) => { g.root.position.set(-2.6 - i, 0, 1.2); g.root.rotation.y = .4; g.faz('cintura'); });
        await K.corta({ de: [1.6, 1.3, 3.5], ate: [1.1, 1.35, 3.1], alvo: [-.2, 1.3, 1.1], fov: 36, lento: .6 }, 3.6); txt('');
      },
      async acesso() {
        Som.musica('final'); await K.set('estadio', { ...op, dia: false }); const e = await eu(0, 4, PI, 'correr', 'riso'), l = await gente(0, M ? 6 : 9, i => [(i % 2 ? 1 : -1) * (1 + (i >> 1) * .95), 4.4 + (i >> 1) * .5, PI], 'correr'), pr = Abertura.festa, pa = pr.papel(K, cs[0], M ? 140 : 360, 12, 7, 9), fg = pr.fogos(K, cs[0], 16), fl = pr.flashes(K, M ? 10 : 18); K.sempre(() => { pa(); fg(); fl(); }); K.agita(1); K.grita(1); Som.torcida(.16); abre();
        await K.corta({ de: () => V(-1.6, 1.3, e.root.position.z + 3.6), alvo: () => V(0, 2.4, e.root.position.z - 9), fov: 46, mao: .012 }, 2.7, corre([e, ...l], 4)); const z0 = -5; e.root.position.set(0, 0, z0); e.root.rotation.y = 0; e.faz('bracosCeu'); l.forEach((g, i) => { g.root.position.set((i % 2 ? 1 : -1) * (.95 + (i >> 1) * .85), 0, z0 - (i >> 1) * .35); g.root.rotation.y = 0; g.faz(roda[i % 6]); }); K.som('impacto');
        txt(cartao); await K.corta({ de: [-1.8, 1.4, z0 + 5.4], ate: [1.7, 1.6, z0 + 6], alvo: [0, 2.6, z0], fov: 46 }, 4.2); txt(''); await K.corta({ de: [1.6, .6, z0 + 3.6], ate: [-1, .9, z0 + 3.2], alvo: [0, 1.45, z0], fov: 40, mao: .008 }, 2.8);
      },
      async queda() {
        Som.musica('triste'); await K.set('estadio', { ...op, dia: false }); const e = await eu(0, 3, .1, 'ajoelhado', 'choro'), l = await gente(0, 7, i => [[-2.3, 1.5, .6, 'derrotado'], [2.2, 1.9, -.6, 'cabecaMaos'], [-4, 2.6, .9, 'cintura'], [4.3, 1, -.4, 'ajoelhado'], [-1.2, -.8, .2, 'maosCabeca'], [1.4, -1.4, -.2, 'derrotado'], [6, 2.4, -.9, 'cansado']][i], 'derrotado'); K.agita(0); Som.torcida(.015); abre(); K.som('coracao');
        await K.corta({ de: lado(e)(1, .9, 2.8), ate: lado(e)(.6, .95, 2.2), alvo: olho(e, .85), fov: 32, lento: .5 }, 3); txt(cartao); await K.corta({ de: [-3, 2, 8.5], ate: [2, 9.5, 15], alvo: [0, 1, 0], fov: 44, lento: .5 }, 5); txt(''); const g = l[0]; if (g) { g.root.position.set(-.85, 0, 2.7); g.root.rotation.y = .9; g.faz('maoOmbro'); } await K.corta({ de: [-2.2, 1, 5.2], ate: [-1.9, 1.05, 4.7], alvo: [-.3, .95, 2.9], fov: 34, lento: .5 }, 2.8);
      },
      vaga() { return cena.passa(); },
      async salvou() {
        Som.musica('epica'); await K.set('estadio', op); const e = await eu(0, 3, .1, 'joelhos', 'feliz'), l = await gente(0, 5, i => [[-1.8, 1.6, .6, 'abraco'], [1.7, 1.4, -.5, 'bracosCeu'], [-3.2, 1, .4, 'dedoCeu'], [3.3, .6, -.4, 'comemora'], [.3, -.6, 0, 'maosCabeca']][i], 'bracosCeu'); K.agita(.8); K.grita(.8); Som.torcida(.12); abre();
        await K.corta({ de: lado(e)(1, .8, 3), ate: lado(e)(.5, .9, 2.4), alvo: olho(e, .95), fov: 36, lento: .7 }, 2.8); txt(cartao); await K.corta({ de: [-4, 2, 8], ate: [2, 2.2, 7.4], alvo: [0, 2.5, 0], fov: 44 }, 3.8); txt('');
      }
    };
    try { await cena[d.t](); await fecha(); } catch (x) { if (!X.morto) console.error(x); }
    if (!el.isConnected) return sai(); sai(); fim();
  }
  return { play, tipo, grande, passa };
})();
