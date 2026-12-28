/* Clima da partida: a arquibancada responde ao jogo, companheiros falam em campo, sinalizadores e papel picado
   nos dias grandes, público e arbitragem na transmissão e o sol baixando nos jogos da tarde. Só enfeita: não muda a bola. */
const Atmosfera = (() => {
  const E = Engine, rnd = (a, b) => a + Math.random() * (b - a), um = l => l[Math.random() * l.length | 0], clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const APITO = ['Wellington Prado', 'Márcia Tavares', 'Edson Quaresma', 'Rogério Falcão', 'Sílvio Matias', 'Denise Arruda', 'Ivo Santoro', 'Cláudio Berger'];
  /* o que se grita em campo. {n} é o apelido */
  const FALA = {
    toca: ['Toca!', 'Aqui, {n}!', 'Tô livre!', 'Solta a bola!', 'Na frente!'], boa: ['Boa, {n}!', 'Isso!', 'Que bola!', 'Assim mesmo!'], volta: ['Volta, volta!', 'Marca!', 'Aperta nele!', 'Fecha aqui!'], perdeu: ['Vamos, {n}!', 'Acontece. Volta!', 'Cabeça no lugar!'],
    quase: ['Uuuh, por pouco!', 'A próxima entra!', 'Continua chutando!'], zaga: ['Fecha o meio!', 'Sai nele!', 'Segura a linha!', 'Tira daí!'], gol: ['Bola minha!', 'Subiu a linha!', 'Ninguém na sobra!'], fim: ['Falta pouco!', 'Segura!', 'Cabeça, gente!'], corre: ['Tem jogo ainda!', 'Uma bola só!', 'Vamos virar!'],
    fominha: ['Olha o time, {n}!', 'Passa também!', 'De novo sozinho?'], tenta: ['Chuta você, {n}!', 'Vai, confia!', 'Essa é sua!'], rival: ['Hoje não, {n}.', 'De novo você?', 'Pode vir.', 'Tá com pressa?'], amigo: ['Olha eu aqui, {n}!', 'Tabela comigo!', 'Igual na rua!'], sofreu: ['Levanta, tem jogo!', 'Bola no meio, rápido!'], golaco: ['É isso, {n}!', 'Que gol foi esse!', 'Me abraça!']
  };
  /* letras do mosaico, 5 por 7 */
  const LET = { A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01111100001000010000100001000001111', D: '11110100011000110001100011000111110', E: '11111100001000011110100001000011111', F: '11111100001000011110100001000010000', G: '01111100001000010011100011000101111', H: '10001100011000111111100011000110001', I: '11111001000010000100001000010011111', J: '00111000100001000010000101001001100', K: '10001100101010011000101001001010001', L: '10000100001000010000100001000011111', M: '10001110111010110101100011000110001', N: '10001110011010110011100011000110001', O: '01110100011000110001100011000101110', P: '11110100011000111110100001000010000', Q: '01110100011000110001101011001001101', R: '11110100011000111110101001001010001', S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100', U: '10001100011000110001100011000101110', V: '10001100011000110001100010101000100', W: '10001100011000110101101011101110001', X: '10001100010101000100010101000110001', Y: '10001100010101000100001000010000100', Z: '11111000010001000100010001000011111' };
  const Mosaico = s => { const t = String(s || '').normalize('NFD').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4) || 'FC'; return Array.from({ length: 7 }, (_, y) => [...t].map(k => LET[k].slice(y * 5, y * 5 + 5)).join('0')); };
  function cria(o) {
    const { S, J, g, u, gk, fora, calmo, CL, el, gente, leva, gc, casa, pub, cap, peso, dia, hora, graus, cores } = o, H = casa === false ? -1 : casa ? 1 : 0, dec = peso && peso.n || (J.big ? 2 : 0);
    let animo = 0, prFala = 4, prSom = 7, tBola = 0, dono = null, viuPub = 0, viuArb = 0, coro = 0, papel = 0; const bal = document.createElement('span'); bal.className = 'bal'; bal.hidden = true; let quem = -1, resta = 0; el.querySelector('.nomes').append(bal);
    const tarde = dia && !CL && !calmo ? document.createElement('i') : null; if (tarde) { tarde.className = 'tarde'; tarde.setAttribute('aria-hidden', 'true'); el.querySelector('.quadro').after(tarde); }
    /* ---------- falas ---------- */
    const perto = (f, mx = 22) => { let r = null, d = mx; for (const p of g.ps) if (p !== u && !p.off && f(p)) { const q = Math.hypot(p.x - u.x, p.y - u.y); if (q < d) { d = q; r = p; } } return r; };
    function diz(p, k, seg = 1.5) { if (!p || fora || prFala > 0 && k !== 'golaco') return; const n = gente[p.k]; if (!n || n.sx === undefined) return; bal.textContent = um(FALA[k]).replace('{n}', S.apelido); bal.className = `bal t${p.team}${p.rafa ? ' am' : ''}`; quem = p.k; resta = seg; prFala = rnd(7, 13); }
    const nosso = p => !p.team && p.r !== 'GOL', rafa = p => p.rafa && !p.team;
    /* ---------- fumaça e papel ---------- */
    const nuvem = [], tocha = []; let sopros = null; const faz = () => { sopros = [cores[0], cores[1] || cores[0]].map(c => { const n = 22, k = document.createElement('canvas'); k.width = k.height = n; const q = k.getContext('2d'); q.fillStyle = c; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.hypot(x - 10.5, y - 10.5) + Math.sin(x * 1.7 + y * 2.3) * 1.4; if (r < 9.6 && !(r > 7.4 && (x + y) % 2)) q.fillRect(x, y, 1, 1); } return k; }); };
    const acende = (n, seg) => { if (calmo || o.leve) return; if (!sopros) faz(); for (let i = 0; i < n; i++) tocha.push({ x: rnd(E.W * .24, E.W * .52), y: -rnd(8.5, 11), z: rnd(2.6, 5), t: seg * rnd(.7, 1.1), c: i % 2, s: 0 }); };
    /* mosaico: no começo do clássico a arquibancada de frente levanta placas e forma a sigla do dono da casa */
    const MO = o.classico && !calmo && !o.vazio && !g.o.start ? { t: 0, w: 0 } : null; if (MO) { const L = Mosaico(o.classico.sig), N = 9, C = 92, passo = L[0].length + 7; MO.N = N; MO.C = C; MO.m = []; for (let j = 0; j < N; j++) for (let i = 0; i < C; i++) { const v = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5) % 1; if (v < .035) continue; const k = (i + 4) % passo, l = L[N - 2 - j], on = l && l[k - 1] === '1'; MO.m.push([i, j, on ? 1 : 0, i / C * 1.6 + v * .7 + j * .05]); } }
    function mosaico(x, P, dt) {
      MO.t += dt; if (MO.t > 19) { MO.fim = 1; return; } const B = typeof Visao !== 'undefined' && Visao.ok && Visao.banca || [[-8, 2.4], [-15, 6.6]], prof = Math.hypot(B[1][0] - B[0][0], B[1][1] - B[0][1]), h = Math.min(1, 8.2 / prof) / MO.N, dy = (B[1][0] - B[0][0]) * h, dz = (B[1][1] - B[0][1]) * h, dx = E.W / MO.C, cs = [o.classico.cor[0], o.classico.cor[1]];
      for (let c = 0; c < 2; c++) { x.fillStyle = cs[c]; x.beginPath(); for (const [i, j, k, a] of MO.m) { if (k !== c) continue; const sobe = clamp((MO.t - .3 - a) * 3.4, 0, 1) * clamp((MO.t < 15 ? 1 : 1 - (MO.t - 15 - a) * 3.4), 0, 1); if (sobe < .05) continue; const y = B[0][0] + dy * j, z = B[0][1] + dz * j + 1.25, w = Math.sin(MO.t * 2.6 - i * .22) * .05, p = P(i * dx, y, z + w); if (p[2] < 1) continue; const q = P(i * dx + dx * .94, y, z + w), r = P(i * dx, y + dy * .9, z + w + (dz * .9 + .34) * sobe), s = P(i * dx + dx * .94, y + dy * .9, z + w + (dz * .9 + .34) * sobe); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.lineTo(s[0], s[1]); x.lineTo(r[0], r[1]); x.closePath(); } x.fill(); }
    }
    const chove = seg => { if (!calmo && !o.leve) papel = Math.max(papel, seg); };
    /* desenha na arquibancada do fundo, atrás dos jogadores. P: ponto do mundo para a tela, [x, y, profundidade, pixels por metro] */
    function fundo(x, P, dt) {
      if (MO && !MO.fim && foi) mosaico(x, P, dt);
      for (let i = tocha.length - 1; i >= 0; i--) { const f = tocha[i]; f.t -= dt; if (f.t <= 0) { tocha.splice(i, 1); continue; } f.s -= dt; if (f.s <= 0 && nuvem.length < 70) { f.s = .16; nuvem.push({ x: f.x, y: f.y, z: f.z + .7, v: rnd(.7, 1.3), d: rnd(.25, .8), t: 0, m: rnd(3, 4.6), c: f.c }); } const p = P(f.x, f.y, f.z + .7); if (p[2] > 1) { const w = Math.max(2, p[3] * .42 * rnd(.8, 1.25)); x.fillStyle = '#ffb25a44'; x.fillRect(Math.round(p[0] - w * 1.6), Math.round(p[1] - w * 1.6), Math.round(w * 3.2), Math.round(w * 3.2)); x.fillStyle = '#fff3cf'; x.fillRect(Math.round(p[0] - w / 2), Math.round(p[1] - w / 2), Math.round(w), Math.round(w)); } }
      for (let i = nuvem.length - 1; i >= 0; i--) { const n = nuvem[i]; n.t += dt; if (n.t > n.m) { nuvem.splice(i, 1); continue; } n.x += n.d * dt; n.z += n.v * dt; const p = P(n.x, n.y, n.z); if (p[2] < 1) continue; const u = n.t / n.m, w = Math.round(p[3] * (.9 + u * 2.6)); x.globalAlpha = Math.min(1, u * 8) * (1 - u) * .5; x.drawImage(sopros[n.c], Math.round(p[0] - w / 2), Math.round(p[1] - w / 2), w, w); } x.globalAlpha = 1;
    }
    function frente(x, vw, vh, T, dt) { if (papel <= 0) return; papel -= dt; const cs = [cores[0], '#f4f3ee', cores[1] || '#ffd23c', '#f4f3ee'], n = Math.round(90 * Math.min(1, papel / 2)); for (let i = 0; i < n; i++) { const v = 34 + i % 7 * 9, a = ((i * 97.3 + Math.sin(T * 1.8 + i) * 9 + T * 8) % vw + vw) % vw, d = ((i * 61.7 + T * v) % vh + vh) % vh, f = Math.sin(T * 7 + i * 1.3); x.fillStyle = cs[i & 3]; x.fillRect(Math.round(a), Math.round(d), 1 + (f > -.2), 1 + (f < .5)); } }

    /* ---------- o jogo conversa com a arquibancada ---------- */
    function evento(e) {
      const bom = !e.team;
      if (e.type === 'goal') { animo = bom ? .5 : -.1; if (bom ? H >= 0 : H < 0) { acende(3 + dec, 8); if (e.who === 'user' && dec) chove(5); } prFala = bom ? 1.4 : 2.6; coro = bom ? 1 : 2; if (e.who === 'user' && !fora) setTimeout(() => el.isConnected && diz(perto(rafa, 90) || perto(nosso, 90), 'golaco', 1.9), 1500); }
      if (e.type === 'save' && H) { if ((e.mine || e.user && gk ? 1 : -1) * H > 0) Som.reage('aplauso'); }
      if (e.type === 'miss' && e.user) { animo = Math.max(animo, .3); diz(perto(rafa) || perto(nosso), 'quase'); }
      if (e.type === 'tackle' && e.user) { animo += .12; if (Math.random() < .5) { Som.reage(H < 0 ? 'vaia' : 'aplauso'); diz(perto(nosso), 'boa'); } }
      if (e.type === 'drible' && e.user) { animo += .15; const r = g.ps.find(p => p.rv && !p.off); if (r && Math.random() < .5 && Math.hypot(r.x - u.x, r.y - u.y) < 9) diz(r, 'rival'); }
      if (e.type === 'foul' && e.on === u.k) diz(perto(nosso), 'sofreu');
      if (e.type === 'half') { prSom = 2; if (dec > 1) acende(2, 6); }
    }
    function comeca() { if (dec) { acende(4 + dec * 2, 11); chove(dec > 1 ? 9 : 5); for (let i = 0; i < 2 + dec; i++) setTimeout(() => el.isConnected && Som.toca('rojao', .5, rnd(-.7, .7)), 300 + i * 620 + rnd(0, 250)); } }
    let foi = 0, viuDes = 0; function passo(dt) {
      if (!foi) { foi = 1; if (!g.o.start) comeca(); } if (tarde) { const k = clamp(g.min / 90, 0, 1); if (Math.abs(k - (tarde.k ?? -1)) > .02) { tarde.k = k; tarde.style.opacity = (hora === '17h00' ? .45 + k * .55 : .15 + k * .6).toFixed(2); } }
      prFala -= dt; prSom -= dt; if (resta > 0) { resta -= dt; const q = gente[quem]; if (resta <= 0) bal.hidden = true; else leva(bal, q, 86, 1); }
      const b = g.ball, w = b.owner, dif = g.score[0] - g.score[1], tarde2 = g.min > 78, joga = g.mode === 'play';
      /* perigo: bola perto da área com o time da casa atacando levanta o estádio; contra, prende a respiração */
      const at = w ? w.team ? clamp((26 - b.x) / 26, 0, 1) * -1 : clamp((b.x - E.W + 26) / 26, 0, 1) : 0, quer = joga ? Math.max(0, at * (H || .6)) * .55 + (tarde2 && Math.abs(dif) < 2 ? .16 : 0) : animo * .9; animo += (quer - animo) * Math.min(1, dt * (quer > animo ? 1.6 : .7));
      if (!joga || g.serie) return;
      if (w === u) { tBola += dt; if (tBola > 1.7 && !g.charge) { const r = perto(rafa, 20); r && Math.random() < .5 ? diz(r, 'amigo') : diz(perto(p => nosso(p) && p.x > u.x - 6, 20), Math.random() < .6 ? ['tenta', 'tenta', 'toca', 'toca', 'fominha'][Ego.idx(S)] : 'toca'); tBola = -3; } } else tBola = 0;
      if (dono !== w && w) { if (dono === u && w.team) diz(perto(nosso), Math.random() < .5 ? 'volta' : 'perdeu'); else if (dono === u && !w.team && b.x > E.W * .6 && Math.random() < .35) diz(w, 'boa'); else if (w.team && b.x < 24 && Math.random() < .3) { const k = g.ps.find(p => p.r === 'GOL' && !p.team && !p.off); diz(k !== u && k || perto(nosso), k !== u && Math.random() < .5 ? 'gol' : 'zaga'); } dono = w; }
      if (tarde2 && prFala <= 0 && dif <= 1 && Math.random() < dt * .12) diz(perto(nosso, 30), dif > 0 ? 'fim' : 'corre');
      /* o som muda com o placar: palmas no compasso, assobio para acabar, aplauso depois do gol */
      if (H && prSom <= 0) { prSom = rnd(13, 24); const d = dif * H; if (coro) { coro = 0; } else if (tarde2 && d === 1 && g.poss === (H > 0 ? 1 : 0)) Som.reage('assobios'); else if (tarde2 && d < 0 && Math.random() < .5) Som.reage('vaia'); else if (Math.random() < .3 + pub * .4) Som.reage('compasso'); }
      const livre = !el.querySelector('.gc.on') && b.x > 18 && b.x < E.W - 18 && !g.o.start; if (!viuArb && g.min > 7 && livre) { viuArb = 1; const h = Mercado.sorte(S.season, S.week, S.results.length, J.opp.nome); gc(`Árbitro: ${APITO[h * APITO.length | 0]}`, `${graus} °C · ${CL ? 'gramado molhado' : 'gramado seco'}${o.olheiro ? ` · ${DATA.concorda(`olheiro do ${o.olheiro.nome}`)} na tribuna` : ''}`, '', -1, 4); }
      if (o.desafio && !viuDes && g.min > 19 && livre) { viuDes = 1; gc(`Desafio ${o.desafio.nome}`, o.desafio.t[0].toUpperCase() + o.desafio.t.slice(1), '', -1, 4); }
      if (!viuPub && g.min > 58 && livre && cap && !o.vazio) { viuPub = 1; const n = Math.round(cap * clamp(pub * 1.02, .1, .985) - (S.week * 37 + S.results.length * 113) % 400); gc(`Público: ${Math.max(300, n).toLocaleString('pt-BR')}`, `${pub > .8 ? 'Casa cheia' : pub > .5 ? 'Bom público' : 'Espaços vazios'} · ${o.estadio}`, '', -1, 4.2); }
    }
    return { evento, passo, fundo, frente, acende, chove, diz, cala: () => { bal.hidden = true; resta = 0; }, get animo() { return animo; }, get vivo() { return tocha.length + nuvem.length + papel; } };
  }
  return { cria, FALA, Mosaico };
})();
