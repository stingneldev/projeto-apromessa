/* Personagem nas cenas: o boneco em pixel art (boneco.js) numa placa que sempre encara a câmera. Mesma interface para cutscenes, treinos e menus. */
const Atleta = (() => {
  const T = THREE, B = Boneco, ESC = 1 / 33, VER = 'chibi-1', { sin, abs, min, max, atan2, hypot, PI, round } = Math;
  /* ---------- memória do navegador para imagens prontas ---------- */
  let db = null; const abre = () => db || (db = new Promise(r => { try { const q = indexedDB.open('promessa', 1); q.onupgradeneeded = () => q.result.createObjectStore('malhas'); q.onsuccess = () => { const d = q.result; try { const s = d.transaction('malhas', 'readwrite').objectStore('malhas'); s.openKeyCursor().onsuccess = e => { const c = e.target.result; if (c) { if (!String(c.key).startsWith(VER)) s.delete(c.key); c.continue(); } }; } catch { } r(d); }; q.onerror = q.onblocked = () => r(null); } catch { r(null); } }));
  const le = async k => { const d = await abre(); if (!d) return; return new Promise(r => { try { const q = d.transaction('malhas').objectStore('malhas').get(VER + k); q.onsuccess = () => r(q.result); q.onerror = () => r(); } catch { r(); } }); };
  const guarda = async (k, g) => { const d = await abre(); try { d && d.transaction('malhas', 'readwrite').objectStore('malhas').put(g, VER + k); } catch { } };
  /* tinta fosca: em pixel art a luz vira faixas de cor, então brilho, relevo e reflexo não fazem falta */
  const fosco = o => { const q = {}; for (const k of ['color', 'map', 'transparent', 'opacity', 'side', 'vertexColors', 'alphaTest', 'emissive', 'emissiveMap', 'emissiveIntensity', 'depthWrite']) if (o[k] !== undefined) q[k] = o[k]; return new T.MeshLambertMaterial(q); };
  const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, tex = (c, srgb = true) => { const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  /* camisa aberta, para as que ficam penduradas no vestiário */
  const pano = (o, W = 512) => { const c = tela(W, W / 2), x = c.getContext('2d'), k = W / 512; x.fillStyle = o.shirt; x.fillRect(0, 0, W, W / 2); const un = o.uni && Elenco.uni(o.uni); if (un) for (let j = 0; j < 208; j++) for (const d of [0, 16]) { x.fillStyle = un.c[un.g[j]]; x.fillRect((j % 16 + d) * 16 * k, (j >> 4) * W / 26, 16 * k + 1, W / 26 + 1); } x.fillStyle = un ? un.n : o.shirt2 || '#fff'; if (!un) x.fillRect(0, 0, W, 14 * k); x.textAlign = 'center'; if (o.num != null) { x.font = `${110 * k}px "Jersey 10","Barlow Condensed",sans-serif`; x.fillText(o.num, 384 * k, 150 * k); } if (o.nomeC) { x.font = `${34 * k}px "Jersey 10","Barlow Condensed",sans-serif`; x.fillText(o.nomeC.toUpperCase(), 384 * k, 62 * k); } return c; };

  const TOM = { value: new T.Vector3(1, 1, 1) }, quad = new T.PlaneGeometry(1, 1), disco = new T.CircleGeometry(.36, 18), sombraM = new T.MeshBasicMaterial({ color: '#05070c', transparent: true, opacity: .36, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); disco.rotateX(-PI / 2);
  const VS = `uniform vec4 q;uniform float esc,al;varying vec2 u;void main(){vec2 p=vec2(uv.x*q.x,(1.-uv.y)*q.y);u=p/q.xy;vec4 c=viewMatrix*vec4(modelMatrix[3].xyz,1.);c.xy+=vec2(p.x-q.z,q.w-p.y)*esc*al;gl_Position=projectionMatrix*c;vec4 f=projectionMatrix*(c+vec4(0.,0.,min(.34,-c.z*.3),0.));gl_Position.z=f.z/f.w*gl_Position.w;}`, FS = 'uniform sampler2D t;uniform vec3 tom;varying vec2 u;void main(){vec4 c=texture2D(t,u);if(c.a<.5)discard;gl_FragColor=vec4(c.rgb*tom,.25);}'; // alfa .25 avisa o acabamento que a cor já está pronta

  async function cria(o) {
    const p = B.prep(o), D = new Uint8Array(B.W * B.H * 4), t = new T.DataTexture(D, B.W, B.H), al = o.mini ? .76 : 1 + ((o.alt || 1) - 1) * .8, root = new T.Group(); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true;
    const mat = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, side: T.DoubleSide, uniforms: { t: { value: t }, tom: TOM, q: { value: new T.Vector4(B.W, B.H, B.X0, B.Y0) }, esc: { value: ESC }, al: { value: al } } }), m = new T.Mesh(quad, mat), s = new T.Mesh(disco, sombraM); m.frustumCulled = false; s.position.y = .02; s.renderOrder = 1; root.add(m, s); root.scale.setScalar(al);
    const a = { root, o, est: o.est, al, cur: { ...B.ZERO }, ex: 'neutro', falando: 0, boca: 0, t: Math.random() * 9, pisca: 1 + Math.random() * 3, v: 0 }; let r0 = null, ult = '', ko = null, kv = -1; const p0 = new T.Vector3(), w = new T.Vector3();
    a.pose = q => { a.cur = q; a.v++; }; a.expr = e => { a.ex = B.ROSTO[e] ? e : 'neutro'; };
    a.vive = dt => { a.t += dt; a.pisca -= dt; if (a.pisca < -.13) a.pisca = 1.6 + Math.random() * 3.8; a.boca = a.falando ? .15 + .85 * abs(sin(a.t * 10.3) * sin(a.t * 6.1 + 1)) : 0; };
    const oss = () => { if (kv !== a.v) { ko = B.ossos(a.cur); kv = a.v; } return ko; }; a.osso = n => ({ getWorldPosition: v => { const k = oss(), q = n === 'cabeca' ? k.cab : n === 'maoD' ? k.aD[2] : n === 'maoE' ? k.aE[2] : k.q; root.updateMatrixWorld(); return root.localToWorld(v.set(q[0] * ESC, q[1] * ESC, q[2] * ESC)); } });
    m.onBeforeRender = (_, __, cam) => {
      root.getWorldPosition(p0); cam.getWorldPosition(w); const g = root.rotation.y - atan2(w.x - p0.x, w.z - p0.z), el = max(-.4, min(1.25, atan2(w.y - p0.y - .9 * al, hypot(w.x - p0.x, w.z - p0.z)))), e2 = root.scale.x < 0, fala = a.boca > .55 ? 1 : a.boca > .2 ? .4 : 0, k = `${a.v}|${round(g * 40)}|${round(el * 40)}|${a.ex}|${a.pisca < 0}|${fala}|${e2}`; if (k === ult) return; ult = k;
      if (r0) for (let y = r0.y; y < r0.y + r0.h; y++) D.fill(0, (y * B.W + r0.x) * 4, (y * B.W + r0.x + r0.w) * 4); r0 = B.pinta(p, e2 ? Gesto.espelha(a.cur) : a.cur, g, el, a.ex, { pisca: a.pisca < 0, fala }); B.cor(D, B.W, r0, p.pal, r0.x, r0.y); t.needsUpdate = true; s.visible = p0.y < .3;
    };
    a.solta = () => { root.removeFromParent(); t.dispose(); mat.dispose(); p.memo.clear(); }; return a;
  }
  /* retrato: só o busto, em 2D */
  function foto(o, e = 'serio', n = 48, giro = .42) { const p = B.prep(o), q = B.pinta(p, Gesto.P.firme(1), giro, .05, e), c = tela(n, n), x = c.getContext('2d'), im = x.createImageData(B.W, B.H); B.cor(im.data, B.W, q, p.pal, q.x, q.y); x.putImageData(im, -round(B.X0 - n / 2 + sin(giro) * 1.5), -round(B.Y0 - 44 - n / 2)); return c.toDataURL(); }
  return { fosco, memo: { le, guarda }, cria, leve: cria, foto, pano, tex, tela, TOM, ESC, ROSTO: B.ROSTO, ZERO: B.ZERO, mistura: B.mistura, progresso: f => f && f(1) };
})();
