/* O sorteio do primeiro clube: globo com vinte bolinhas, uma sobe, abre e mostra o clube. Desenhado em baixa resolução e ampliado sem suavizar. */
const Sorteio = (() => {
  const L = '#0a0d10', esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), rnd = (a, b) => a + Math.random() * (b - a), lim = (v, a, b) => Math.max(a, Math.min(b, v)), sai = t => 1 - Math.pow(1 - lim(t, 0, 1), 3), som = (k, v) => typeof Som !== 'undefined' && Som.toca(k, v);
  const rgb = h => [1, 3, 5].map(i => parseInt(String(h).slice(i, i + 2), 16) || 0), mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join()})`; };
  /* gomos: as doze pontas de um icosaedro */
  const F = 1.618, N = Math.hypot(1, F), GOMO = []; for (const a of [-1, 1]) for (const b of [-F, F]) GOMO.push([0, a / N, b / N], [a / N, b / N, 0], [b / N, 0, a / N]);
  function bola(r, gx, gy) {
    const d = Math.ceil(r) * 2 + 3, c = document.createElement('canvas'); c.width = c.height = d; const x = c.getContext('2d'), im = x.createImageData(d, d), m = d / 2, cx = Math.cos(gx), sx = Math.sin(gx), cy = Math.cos(gy), sy = Math.sin(gy), borda = r < 12 ? 1.3 : 2.2;
    for (let j = 0; j < d; j++) for (let i = 0; i < d; i++) {
      const u = (i + .5 - m) / r, v = (j + .5 - m) / r, q = u * u + v * v, k = (j * d + i) * 4; if (q > Math.pow(1 + borda / r / 2, 2)) continue; let cor;
      if (q > Math.pow(1 - borda / r / 2, 2)) cor = [10, 13, 16]; else {
        const z = Math.sqrt(1 - Math.min(1, q)), y1 = v * cx - z * sx, z1 = v * sx + z * cx, x2 = u * cy + z1 * sy, z2 = -u * sy + z1 * cy; let p = 0; for (const g of GOMO) p = Math.max(p, g[0] * x2 + g[1] * y1 + g[2] * z2);
        const luz = -u * .45 - v * .7 + z * .55, f = luz > .62 ? 1 : luz > .12 ? .86 : luz > -.25 ? .68 : .5, base = p > (r > 12 ? .945 : .925) ? [38, 44, 52] : p > .93 && r > 12 ? [120, 126, 130] : [244, 241, 230]; cor = base.map(w => w * f);
      }
      im.data[k] = cor[0]; im.data[k + 1] = cor[1]; im.data[k + 2] = cor[2]; im.data[k + 3] = 255;
    }
    x.putImageData(im, 0, 0); return c;
  }

  function abre(raiz, o) {
    const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, el = document.createElement('div'); el.className = 'pausa sort'; el.innerHTML = `<canvas aria-hidden="true"></canvas><div class="so-t" role="dialog" aria-label="Sorteio do clube"><h2>Sorteio do clube</h2><p aria-live="polite"></p></div><div class="so-c" hidden></div><div class="so-b"></div>`; raiz.append(el); document.documentElement.style.overflow = 'hidden';
    const cv = el.querySelector('canvas'), x = cv.getContext('2d'), fala = el.querySelector('p'), card = el.querySelector('.so-c'), bts = el.querySelector('.so-b');
    let W = 0, H = 0, R = 0, gx = 0, gy = 0, r = 0, fase = '', t = 0, ult = 0, vivo = true, fim = null, bs = [], sai1 = null, papel = [], giro = 0, tq = 0, quadros = [], flashes = [], fundo = null;
    const diz = s => { if (fala.textContent !== s) fala.textContent = s; }, botoes = (l, foca = 1) => { bts.innerHTML = l.map(([k, n, p, id]) => `<button type="button" data-k="${k}" class="${p ? 'pri' : ''}"${id ? ` id="${id}"` : ''}>${n}</button>`).join(''); if (foca) bts.firstChild.focus({ preventScroll: true }); };
    function mede() {
      const w = innerWidth, h = innerHeight, e = Math.max(2, Math.round(Math.min(w, h * 1.1) / 230)), a = R; W = Math.ceil(w / e); H = Math.ceil(h / e); cv.width = W; cv.height = H; x.imageSmoothingEnabled = false; R = Math.round(Math.min(W * .33, H * .25)); gx = Math.round(W / 2); gy = Math.round(H * .43); r = R * .148;
      if (a && a !== R) bs.forEach(b => { b.x *= R / a; b.y *= R / a; }); quadros = Array.from({ length: 16 }, (_, i) => bola(r, i / 16 * 6.283, i * .5)); pintaFundo();
    }
    function pintaFundo() { // o que não se mexe é pintado uma vez
      fundo = document.createElement('canvas'); fundo.width = W; fundo.height = H; const f = fundo.getContext('2d'), chao = Math.round(gy + R * 1.62); f.fillStyle = '#0c1013'; f.fillRect(0, 0, W, H);
      for (let i = 0; i < W; i += 14) { f.fillStyle = i / 14 % 2 ? '#10161a' : '#131a1f'; f.fillRect(i, 0, 13, chao); } f.fillStyle = '#0c1013'; for (let j = 18; j < chao; j += 26) f.fillRect(0, j, W, 1);
      for (const s of [-1, 1]) { f.fillStyle = 'rgba(238,240,236,.045)'; for (const l of [1, .62]) { f.beginPath(); f.moveTo(gx + s * W * .46, 0); f.lineTo(gx - R * 1.3 * l, chao); f.lineTo(gx + R * 1.3 * l, chao); f.fill(); } }
      f.fillStyle = '#1a2329'; f.fillRect(0, chao, W, H); f.fillStyle = '#26323a'; f.fillRect(0, chao, W, 2); f.fillStyle = '#212c33'; f.beginPath(); f.ellipse(gx, chao + R * .3, R * 1.7, R * .28, 0, 0, 7); f.fill();
      const p = (c, x0, y0, w, h) => { f.fillStyle = L; f.fillRect(Math.round(x0) - 2, Math.round(y0) - 2, Math.round(w) + 4, Math.round(h) + 4); f.fillStyle = c; f.fillRect(Math.round(x0), Math.round(y0), Math.round(w), Math.round(h)); }, py = gy + R + 6;
      p('#35414a', gx - R * .75, py + R * .2, R * 1.5, chao + R * .3 - py - R * .2); p('#4a5862', gx - R * .75, py + R * .2, R * .22, chao + R * .3 - py - R * .2); p('#55646f', gx - R * .9, py + R * .1, R * 1.8, 5); p('#b98a2f', gx - R * .34, py - 4, R * .68, R * .1 + 6); p('#e2b64f', gx - R * .34, py - 4, R * .68, 3); // púlpito e base de latão
      for (let i = -4, k = 0; i < W + 10; i += 15, k++) { const q = H - 11 - (k * 7 % 5); f.fillStyle = L; f.beginPath(); f.arc(i, q, 6.5, 0, 7); f.fill(); f.fillRect(i - 9, q + 6, 18, 20); } // plateia
    }
    const nova = () => { fim = null; sai1 = null; papel = []; card.hidden = true; el.classList.remove('caiu'); bs = o.clubes.map((c, i) => ({ x: rnd(-.5, .5) * R, y: -R * (1.5 + i * .3), vx: 0, vy: 0, g: rnd(0, 16), c, fora: 1 })); vai('cai'); };
    function vai(f) {
      fase = f; t = 0;
      if (f === 'cai') { fim = o.escolhe(); diz(`${o.clubes.length} clubes da Série B. Uma bolinha é sua.`); botoes([['pula', 'Pular']]); }
      if (f === 'gira') diz('O globo está girando.');
      if (f === 'para') diz('Parou.');
      if (f === 'sobe') { sai1 = bs.reduce((a, b) => b.y - Math.abs(b.x) * .6 > a.y - Math.abs(a.x) * .6 ? b : a); bs = bs.filter(b => b !== sai1); som('desliza', .5); diz('Saiu.'); }
      if (f === 'mao') { diz('Esta é a sua. Pode abrir.'); botoes([['abre', 'Abrir a bolinha', 1, 'cont']]); som('abre'); }
      if (f === 'abre') { bts.innerHTML = ''; diz(''); som('tranco'); }
      if (f === 'clube') revela();
    }
    function revela() {
      const e = typeof Estadios !== 'undefined' ? Estadios.doClube(fim) : null; el.style.setProperty('--k1', fim.c1); el.classList.add('caiu'); card.hidden = false; diz('');
      card.innerHTML = `<div class="cr">${Art.crest(fim)}</div><h2 tabindex="-1">${esc(fim.nome)}</h2><p>${e ? `${esc(e.nome)}, ${e.cap.toLocaleString('pt-BR')} lugares` : ''}</p><p class="mut">${esc(o.nome)}, camisa ${esc(o.num)} na Série B de 2027</p>`; botoes(o.assina ? [['fica', 'Assinar o contrato', 1, 'cont'], ['de novo', 'Sortear de novo']] : [['fica', 'Vestir a camisa', 1, 'cont'], ['de novo', 'Sortear de novo']]);
      if (!calmo) { const cs = [fim.c1, fim.c2, fim.c1, '#eef0ec']; papel = Array.from({ length: Math.min(150, Math.round(W * H / 620)) }, (_, i) => ({ x: gx + rnd(-8, 8), y: gy, vx: rnd(-1, 1) * W * .55, vy: rnd(-1.1, -.15) * H * .75, c: cs[i % 4], f: rnd(0, 6) })); som('promessa'); som('palmas', .7); } else som('promessa');
    }
    const fecha = () => { vivo = false; document.documentElement.style.overflow = ''; removeEventListener('resize', mede); removeEventListener('keydown', tecla, true); el.remove(); };
    bts.onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; if (k === 'pula') vai('clube'); else if (k === 'abre') vai('abre'); else if (k === 'de novo') calmo ? (vai('cai'), vai('clube')) : nova(); else if (k === 'fica') { const c = fim; fecha(); o.pronto(c); } };
    const tecla = e => { if (!vivo) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); const b = bts.querySelector('button'); if (b && fase !== 'clube') b.click(); } else if (e.key === 'Tab') { const l = [...bts.querySelectorAll('button')], i = l.indexOf(document.activeElement); e.preventDefault(); if (l.length) l[(i + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus(); } };

    function fisica(dt) {
      const gira = fase === 'gira' ? Math.min(1, t * 1.6) : fase === 'para' ? Math.max(0, 1 - t * 1.8) : 0, w = gira * 11; giro += (gira * 7) * dt; let bateu = 0;
      for (let p = 0; p < 2; p++) {
        const h = dt / 2; for (const b of bs) { b.vy += R * 13 * h; if (!b.fora) { const d = Math.hypot(b.x, b.y) || 1; b.vx += (-b.y * w - b.vx) * gira * 2.6 * h * (d / R + .3); b.vy += (b.x * w - b.vy) * gira * 2.6 * h * (d / R + .3) + rnd(-1, 1) * gira * R * .5; b.vx += rnd(-1, 1) * gira * R * .5; } b.vx *= 1 - .5 * h; b.x += b.vx * h; b.y += b.vy * h; b.g += (b.vx / r) * h * 2.6; }
        for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) { const a = bs[i], b = bs[j], dx = b.x - a.x, dy = b.y - a.y, q = dx * dx + dy * dy; if (q >= 4 * r * r || !q) continue; const d = Math.sqrt(q), nx = dx / d, ny = dy / d, s = r - d / 2, v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; a.x -= nx * s; a.y -= ny * s; b.x += nx * s; b.y += ny * s; if (v < 0) { const m = v * .72; a.vx += nx * m; a.vy += ny * m; b.vx -= nx * m; b.vy -= ny * m; if (v < -R * 1.6) bateu = 1; } }
        for (const b of bs) { const d = Math.hypot(b.x, b.y), m = R - r - 2; if (b.fora) { b.x = lim(b.x, -R * .5, R * .5); if (b.y > -R * .5 && d < m) b.fora = 0; continue; } if (d > m) { const nx = b.x / d, ny = b.y / d, v = b.vx * nx + b.vy * ny; b.x = nx * m; b.y = ny * m; if (v > 0) { b.vx -= nx * v * 1.45; b.vy -= ny * v * 1.45; if (v > R * 1.2) bateu = 1; } } }
      }
      tq -= dt; if (bateu && tq <= 0) { som('sorteio', .5); tq = fase === 'gira' ? .07 : .1; }
    }
    function globo() {
      x.fillStyle = 'rgba(169,190,200,.10)'; x.beginPath(); x.arc(gx, gy, R, 0, 7); x.fill();
      for (const b of bs) { const q = quadros[((Math.floor(b.g) % 16) + 16) % 16]; x.drawImage(q, Math.round(gx + b.x - q.width / 2), Math.round(gy + b.y - q.height / 2)); }
      x.lineWidth = 4; x.strokeStyle = L; x.beginPath(); x.arc(gx, gy, R + 1, 0, 7); x.stroke(); x.lineWidth = 1.5; x.strokeStyle = '#c4d2d8'; x.beginPath(); x.arc(gx, gy, R + 1, 0, 7); x.stroke();
      x.strokeStyle = 'rgba(226,182,79,.8)'; x.lineWidth = 2; const k = Math.cos(giro); x.beginPath(); x.ellipse(gx, gy, Math.max(1, Math.abs(k) * R), R, 0, 0, 7); x.stroke(); // aro que mostra o giro
      x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 3; x.beginPath(); x.arc(gx, gy, R * .82, 3.6, 4.4); x.stroke();
      const mx = gx + R + 7, a = giro * 1.4; x.fillStyle = L; x.fillRect(gx + R - 1, gy - 4, 12, 8); x.fillStyle = '#b98a2f'; x.fillRect(gx + R + 1, gy - 2, 9, 4); const px = Math.round(mx + 3), py = Math.round(gy + Math.sin(a) * R * .3); x.fillStyle = L; x.fillRect(px - 2, Math.min(py, gy) - 2, 6, Math.abs(py - gy) + 4); x.fillStyle = '#e2b64f'; x.fillRect(px, Math.min(py, gy), 2, Math.abs(py - gy)); x.fillStyle = L; x.fillRect(px - 3, py - 4, 12, 8); x.fillStyle = '#c8102e'; x.fillRect(px - 1, py - 2, 8, 4); // manivela
      x.fillStyle = L; x.fillRect(gx - Math.round(R * .2) - 2, gy - R - 6, Math.round(R * .4) + 4, 9); x.fillStyle = '#b98a2f'; x.fillRect(gx - Math.round(R * .2), gy - R - 4, Math.round(R * .4), 5);
    }
    const raios = (f, q) => { x.save(); x.translate(gx, gy); x.rotate(q); for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? fim.c1 : fim.c2; x.globalAlpha = f * (i % 2 ? .55 : .3); x.beginPath(); x.moveTo(0, 0); const a = i / 12 * 6.283, z = Math.hypot(W, H); x.lineTo(Math.cos(a) * z, Math.sin(a) * z); x.lineTo(Math.cos(a + .33) * z, Math.sin(a + .33) * z); x.fill(); } x.restore(); x.globalAlpha = 1; };
    function quadro(ag) {
      if (!vivo) return; if (!el.isConnected) return fecha(); requestAnimationFrame(quadro); const dt = ult ? Math.min(.034, (ag - ult) / 1000) : .016; ult = ag; t += dt;
      if (fase === 'cai' || fase === 'gira' || fase === 'para') { fisica(dt); if (fase === 'cai' && t > 1.7) { bs.forEach(b => { if (b.fora) { b.fora = 0; b.y = -R * .4; } }); vai('gira'); } else if (fase === 'gira' && t > 2.5) vai('para'); else if (fase === 'para' && t > 1.1) vai('sobe'); } else if (fase === 'sobe') { fisica(dt); if (t > 1.15) vai('mao'); } else if (fase === 'mao') { fisica(dt); if (t > 5) vai('abre'); } else if (fase === 'abre' && t > .75) vai('clube');
      x.drawImage(fundo, 0, 0);
      if (Math.random() < dt * (fase === 'clube' ? 9 : fase === 'gira' ? 2 : .8)) flashes.push({ x: rnd(0, W), y: H - rnd(8, 20), t: .12 }); for (const f of flashes) { f.t -= dt; x.fillStyle = '#fff'; const q = Math.round(f.t * 40); x.fillRect(f.x - q, f.y, q * 2 + 1, 1); x.fillRect(f.x, f.y - q, 1, q * 2 + 1); } flashes = flashes.filter(f => f.t > 0);
      if (fase !== 'clube') globo();
      if (fase === 'sobe' || fase === 'mao' || fase === 'abre' || fase === 'clube') {
        const grande = R * .72, k = fase === 'sobe' ? sai((t - .3) / .85) : 1; x.fillStyle = `rgba(8,11,14,${(k * (fase === 'clube' ? .9 : .72)).toFixed(2)})`; x.fillRect(0, 0, W, H);
        if (fase === 'sobe' || fase === 'mao') { const sy = sai1 ? sai1.y : R * .8, sx = sai1 ? sai1.x : 0, treme = fase === 'mao' && t % 1.3 < .28 ? Math.sin(t * 70) * 1.6 : 0, b = bola(Math.max(r, r + (grande - r) * k), t * (fase === 'sobe' ? 7 * (1 - k) + .5 : .5), k * 2 + t * .6); x.drawImage(b, Math.round(gx + sx * (1 - k) + treme - b.width / 2), Math.round(gy + sy * (1 - k) - b.height / 2)); }
        if (fase === 'abre') { const a = sai(t / .75), b = bola(grande, .4, 2.6), m = Math.floor(b.height / 2), g = a * R * 1.1; raios(a, 0); x.fillStyle = mix(fim.c1, '#ffffff', .75); x.globalAlpha = Math.min(1, a * 1.4); x.beginPath(); x.ellipse(gx, gy, grande * (.9 + a * 1.2), 2 + a * R * .8, 0, 0, 7); x.fill(); x.globalAlpha = 1; x.drawImage(b, 0, 0, b.width, m, Math.round(gx - b.width / 2), Math.round(gy - m - g), b.width, m); x.drawImage(b, 0, m, b.width, b.height - m, Math.round(gx - b.width / 2), Math.round(gy + g), b.width, b.height - m); }
        if (fase === 'clube') { raios(calmo ? .8 : .8 + .2 * Math.max(0, 1 - t), calmo ? 0 : t * .07); if (!calmo && t < .22) { x.fillStyle = `rgba(255,255,255,${1 - t / .22})`; x.fillRect(0, 0, W, H); } for (const p of papel) { p.vy += H * .55 * dt; p.vx *= 1 - 1.1 * dt; p.vy = Math.min(p.vy, H * .2); p.x += p.vx * dt + Math.sin(t * 3 + p.f) * .3; p.y += p.vy * dt; if (p.y > H + 4) continue; const l = Math.abs(Math.sin(t * 6 + p.f)) * 3 + 1; x.fillStyle = p.c; x.fillRect(Math.round(p.x), Math.round(p.y), Math.round(l), 2); } }
      }
    }
    addEventListener('resize', mede); addEventListener('keydown', tecla, true); mede(); if (calmo) { vai('cai'); vai('clube'); } else nova(); requestAnimationFrame(quadro); return { fecha };
  }
  return { abre };
})();
