/* Câmera atrás do atleta: gramado, placas, arquibancada e céu desenhados por raio numa tela pequena; os bonecos entram por cima, em escala */
const Visao = (() => {
  const E = Engine, cv = document.createElement('canvas'); const parte = []; let gl = null, pr = null, pl = null, pe = null, bE = null, nE = 0, feito = '', luzes = new Float32Array(18), tx = {}, bR = null, nR = 0, limpo = 0, nL = 0, nT = 0, bL = null, bT = null, un = {}, morta = false, dono = null;
  const VS = `#version 300 es
in vec2 a;out vec2 p;void main(){p=a;gl_Position=vec4(a,0.,1.);}`, FS = `#version 300 es
precision highp float;in vec2 p;out vec4 o;uniform vec3 eye,F,R,U;uniform vec2 fv,dim,tc;uniform float noite,foco,molha;uniform vec3 chao,luz[6];uniform sampler2D campo,ceu,placa;
float sai(vec2 d,vec2 a,vec2 b,out float lado){float tx=d.x>0.?(b.x-eye.x)/d.x:d.x<0.?(a.x-eye.x)/d.x:1e9,ty=d.y>0.?(b.y-eye.y)/d.y:d.y<0.?(a.y-eye.y)/d.y:1e9;lado=tx<ty?0.:1.;return min(tx,ty);}
float corre(vec3 P,vec2 d,float l){return l<.5?(d.x>0.?P.y:dim.y-P.y):(d.y<0.?P.x:dim.x-P.x);}
void main(){vec3 d=F+R*p.x*fv.x+U*p.y*fv.y;float tG=d.z<-1e-4?-eye.z/d.z:1e6,l1;vec3 G=eye+d*min(tG,400.);vec4 cg=texture(campo,vec2((G.x+17.)*16./tc.x,(214.+G.y*9.2)/tc.y));
float a=sai(d.xy,vec2(-7.4,-5.),dim+vec2(7.4,5.),l1);vec3 c;
if(tG<a){c=cg.rgb;float s=noite>.5?mix(.8,1.12,smoothstep(70.,8.,tG)):1.;c*=s;if(molha>0.)c+=vec3(.05,.08,.12)*molha*smoothstep(4.,40.,tG);}
else{vec3 P=eye+d*a;if(P.z<1.05){float u=corre(P,d.xy,l1)*16./944.;c=textureLod(placa,vec2(u,1.-P.z/1.05),max(0.,log2(13.*a/foco)-.6)).rgb;if(P.z<.08)c*=.45;}
else if(d.z<0.)c=chao*(.8+.2*step(.5,fract(G.x*.5)));
else{c=texture(ceu,vec2(atan(d.y,d.x)*.4774648,1.-clamp(d.z/length(d.xy)/.34,.01,.99))).rgb;
if(noite>.5){vec3 n=normalize(d);for(int i=0;i<6;i++){if(luz[i].z<1.)continue;vec3 q=luz[i]-eye;float dd=distance(n,normalize(q));c+=vec3(.75,.85,1.)*(pow(max(0.,1.-dd*7.),3.)*.4);}}}}
o=vec4(c,1.);}`;
  /* o estádio de verdade em volta do campo: arquibancadas, cobertura e estrutura, com profundidade */
  const VE = `#version 300 es
in vec3 a;in vec3 k;in vec2 uv;in float m;out vec3 q,P;out vec2 t;flat out float mt;uniform vec3 eye,F,R,U;uniform vec2 fv;void main(){vec3 d=a-eye;float w=dot(d,F);gl_Position=vec4(dot(d,R)/fv.x,dot(d,U)/fv.y,w*1.0025-1.,w);q=k;P=a;t=uv;mt=m;}`, FE = `#version 300 es
precision highp float;in vec3 q,P;in vec2 t;flat in float mt;out vec4 o;uniform vec3 eye;uniform vec2 dim;uniform float noite,perto;uniform sampler2D gente;
void main(){if(P.y>perto)discard;vec2 d=P.xy-eye.xy,a=vec2(-7.4,-5.),b=dim+vec2(7.4,5.);float tx=d.x>0.?(b.x-eye.x)/d.x:d.x<0.?(a.x-eye.x)/d.x:1e9,ty=d.y>0.?(b.y-eye.y)/d.y:d.y<0.?(a.y-eye.y)/d.y:1e9,s=min(tx,ty);if(s<1.&&eye.z+(P.z-eye.z)*s<1.05)discard;
vec3 c=q;if(mt>.5&&mt<1.5){float vis=step(dim.x+4.,P.x)*step(P.y,dim.y*.42);vec2 g=vec2(t.x*14./944.,t.y*.125);vec2 dx=dFdx(g)*.8,dy=dFdy(g)*.8;c*=textureGrad(gente,vec2(g.x,(1.-fract(g.y)+vis)*.5),dx*vec2(1.,.5),dy*vec2(1.,.5)).rgb;}
else if(mt>1.5&&mt<2.5){c*=.86+.3*step(.88,fract(t.x*4.))-.25*step(.94,fract(t.y*4.));}
else if(mt>2.5){float s=step(.3,t.y)*step(t.y,.72);c=mix(mix(vec3(.3,.32,.35),vec3(.13,.15,.19),noite),c*(.85+.15*step(.5,fract(t.x*2.))),s);}
o=vec4(c,1.);}`;
  const VL = `#version 300 es
in vec3 a;in vec4 k;out vec4 q;uniform vec3 eye,F,R,U;uniform vec2 fv;void main(){vec3 d=a-eye;float w=dot(d,F);gl_Position=vec4(dot(d,R)/fv.x,dot(d,U)/fv.y,w*.2,w);q=k;}`, FL = `#version 300 es
precision mediump float;in vec4 q;out vec4 o;void main(){o=q;}`;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'k'); gl.bindAttribLocation(p, 2, 'uv'); gl.bindAttribLocation(p, 3, 'm'); gl.linkProgram(p); return p; };
  const loc = (p, l) => Object.fromEntries(l.map(n => [n, gl.getUniformLocation(p, n)]));
  function inicia() {
    if (gl || morta) return !!gl; try { gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: true, powerPreference: 'high-performance' }); if (!gl) throw new Error('sem webgl2'); pr = prog(VS, FS); pl = prog(VL, FL); pe = prog(VE, FE); un.a = loc(pr, ['eye', 'F', 'R', 'U', 'fv', 'dim', 'tc', 'noite', 'foco', 'molha', 'chao', 'luz', 'campo', 'ceu', 'placa']); un.e = loc(pe, ['eye', 'F', 'R', 'U', 'fv', 'dim', 'noite', 'perto', 'gente']); bE = gl.createBuffer(); un.b = loc(pl, ['eye', 'F', 'R', 'U', 'fv']);
      un.q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, un.q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); bL = gl.createBuffer(); bT = gl.createBuffer(); bR = gl.createBuffer(); traves(); linhasRede(); cv.addEventListener('webglcontextlost', () => { gl = null; morta = true; }); } catch (e) { console.warn('câmera do atleta indisponível', e); gl = null; morta = true; } return !!gl;
  }
  const textura = (n, c, aniso) => { const t = tx[n] || (tx[n] = gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, aniso ? gl.CLAMP_TO_EDGE : gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const x = aniso && gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); };
  /* traves, redes e bandeirinhas em linhas e placas finas */
  function traves() {
    const L = [], Q = []; parte.length = 0; const l = (a, b, c) => L.push(...a, ...c, ...b, ...c), tri = (p, c) => { for (const i of [0, 1, 2, 0, 2, 3]) Q.push(...p[i], ...c); }, barra = (a, b, e, c) => { for (const v of [[e, 0, 0], [0, e, 0], [0, 0, e]]) tri([a.map((k, i) => k - v[i]), a.map((k, i) => k + v[i]), b.map((k, i) => k + v[i]), b.map((k, i) => k - v[i])], c); };
    const br = [.96, .97, .96, 1], ci = [.66, .7, .74, 1], h = E.BAR, y0 = E.CY - E.GOAL, y1 = E.CY + E.GOAL;
    for (const [x, d] of [[0, -1], [E.W, 1]]) { const t = x + d * .9, f = x + d * 1.9;
      for (const y of [y0, y1]) { barra([x, y, 0], [x, y, h], .07, br); barra([t, y, h - .06], [f, y, 0], .03, ci); } barra([x, y0, h], [x, y1, h], .07, br); parte.push(Q.length / 7); }
    for (const x of [0, E.W]) for (const y of [0, E.H]) { barra([x, y, 0], [x, y, 1.5], .025, br); tri([[x, y, 1.5], [x, y, 1.15], [x + .42, y + .1, 1.2], [x + .42, y + .1, 1.45]], [1, .82, .23, 1]); }
    nL = L.length / 7; nT = Q.length / 7; for (const [b, v] of [[bL, L], [bT, Q]]) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); }
  }
  /* a malha usa o mesmo pano de molas da câmera aberta */
  function linhasRede() {
    const L = [], cor = [.87, .91, .94, .5], h = E.BAR, y0 = E.CY - E.GOAL, G = E.GOAL * 2, A = Campo.amostra; let viva = 0;
    [[0, -1], [E.W, 1]].forEach(([x, d], s) => {
      const R = Campo.redes[s], v = R.viva; viva |= v; const fio = (P, n) => { let o = P(0); for (let i = 1; i <= n; i++) { const q = P(i / n); L.push(o[0], o[1], o[2], ...cor, q[0], q[1], q[2], ...cor); o = q; } }, e = (i, q, u) => v ? A(R.f[i], q, u) : 0;
      const fundo = (q, u) => { const k = e(0, q, u); return [x + d * (.9 + u + k * .93), y0 + G * q, (h - .06) * (1 - u) + k * .36]; }, teto = (q, u) => [x + d * .9 * u, y0 + G * q, h - .06 * u + e(3, q, u)], lado = (i, y, g) => (q, u) => [x + d * (.9 + u) * q, y + g * e(i, q, u), (h - .06 * q) * (1 - u)];
      for (let i = 0; i <= 18; i++) { fio(u => fundo(i / 18, u), v ? 6 : 1); fio(u => teto(i / 18, u), v ? 3 : 1); } for (let i = 1; i <= 6; i++) fio(q => fundo(q, i / 6), v ? 14 : 1); fio(q => teto(q, .5), v ? 14 : 1); for (const P of [lado(1, y0, -1), lado(2, y0 + G, 1)]) for (let i = 1; i <= 6; i++) { fio(q => P(q, i / 6), v ? 5 : 1); fio(u => P(i / 6, u), v ? 5 : 1); }
    }); nR = L.length / 7; limpo = !viva; gl.bindBuffer(gl.ARRAY_BUFFER, bR); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L), gl.DYNAMIC_DRAW);
  }
  function prepara(c) { if (!inicia()) return false; if (dono === c) return true; textura('campo', c.base, 1); c.arq.forEach((q, i) => textura('g' + i, q)); textura('ceu', c.hz); arena(c); const p = Atleta.tela(944, 14); p.getContext('2d').drawImage(c.c, Math.round(c.X(-7.4)), c.AT, 944, 14, 0, 0, 944, 14); textura('placa', p); dono = c; return true; }
  /* a forma sai da ficha do estádio (arquitetura.js), em escala com o campo do jogo */
  function arena(c) {
    const e = c.est, ch = e.nome + e.id + c.noite; if (feito === ch && nE) return; feito = ch; const n = c.noite, V = [], X0 = E.W / 2, Y0 = E.H / 2, md = Arq.monta(e, X0 + (e.pista ? 16 : 9.4), Y0 + (e.pista ? 12.4 : 7.6), { N: 112, k: .86, fi: 7 }), a = md.a, rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255), f = (v, k) => v.map(z => Math.min(1, z * k)), led = a.tem('led') ? rgb(a.tem('led')[1]) : e.marca.led ? rgb(e.marca.led) : null, tt = rgb(a.r[1] || '#dfe3e6');
    const COR = { muro: [n ? [.3, .33, .4] : [.62, .65, .68], 0], vao: [n ? [.62, .48, .26] : [.2, .23, .28], 0], sacada: [led || (n ? [.62, .66, .74] : [.8, .83, .86]), 3], teto: [f(tt, n ? .34 : .92), 2], forro: [n ? [.2, .23, .3] : [.42, .46, .52], 2], beira: [led || (n ? [.8, .84, .9] : f(tt, .8)), 0], topo: [f(rgb(a.w[1]), n ? .4 : .8), 0], fim: [f(rgb(a.w[1]), n ? .34 : .7), 0], g0: [n ? [.92, .92, .95] : [1.08, 1.08, 1.05], 1], g1: [n ? [.82, .82, .86] : [1, 1, .98], 1], g2: [n ? [.72, .72, .77] : [.92, .92, .92], 1], g3: [n ? [.64, .64, .7] : [.86, .86, .87], 1] };
    const bota = (p, u, v, k, m) => V.push(X0 + p[0], Y0 + p[2], p[1], k[0], k[1], k[2], u, v, m);
    for (const g in COR) { const q = md.G[g]; if (!q) continue; const [k, m] = COR[g]; for (let i = 0; i < q.p.length / 3; i++) bota([q.p[i * 3], q.p[i * 3 + 1], q.p[i * 3 + 2]], q.uv[i * 2], q.uv[i * 2 + 1], k, m); }
    const kb = n ? .55 : .95, barra = (A, B, l, cor) => { const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], L = Math.hypot(...d); if (L < .01) return; const u = Math.abs(d[1]) / L > .96 ? [1, 0, 0] : [0, 1, 0], cx = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], no = (p, z) => { const m = Math.hypot(...p) || 1; return p.map(w => w / m * z); }, v = no(cx(d, u), l / 2), w = no(cx(v, d), l / 2), Q = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => [0, 1, 2].map(z => v[z] * i + w[z] * j)), so = (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]], c0 = rgb(cor); for (let i = 0; i < 4; i++) { const z = Q[(i + 1) % 4], k = f(c0, kb * [.86, .6, .78, 1][i]); for (const p of [so(A, Q[i]), so(A, z), so(B, Q[i]), so(B, Q[i]), so(A, z), so(B, z)]) bota(p, 0, 0, k, 0); } };
    for (const [A, B, l, cor] of md.barras) if (Math.max(A[1], B[1]) > md.H * .8) barra(A, B, Math.max(l, .22), cor); for (const [t, x, y, z, sx, sy, sz, ry, cor] of md.blocos) if (t !== 'predio' && y + sy / 2 > md.H * .8) barra([x, y - sy / 2, z], [x, y + sy / 2, z], t === 'tenda' ? sx * .8 : Math.max(sx, sz) * (t === 'cil' ? 1.7 : 1), t === 'luz' && n ? '#ffffff' : cor);
    luzes.fill(0); md.luzes.forEach((p, i) => { const s = Math.min(1, p[1] / 34) * 4.4, r = Math.atan2(p[2], p[0]), dx = -Math.sin(r) * s, dz = Math.cos(r) * s; barra([p[0] - dx, p[1], p[2] - dz], [p[0] + dx, p[1], p[2] + dz], s * 1.1, '#39414d'); for (const h of [-.3, .3]) { const k = n ? [1, 1, 1] : [.86, .9, .94], y = p[1] + h * s, q = .96, A = [p[0] * q - dx * .9, y, p[2] * q - dz * .9], B = [p[0] * q + dx * .9, y, p[2] * q + dz * .9], g = s * .2; for (const w of [[A, -g], [B, -g], [A, g], [A, g], [B, -g], [B, g]]) bota([w[0][0], w[0][1] + w[1], w[0][2]], 0, 0, k, 0); } luzes.set([X0 + p[0], Y0 + p[2], p[1]], i * 3); });
    nE = V.length / 9; gl.bindBuffer(gl.ARRAY_BUFFER, bE); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
  }
  const cam = { x: 0, y: 0, z: 3.9, g: 0, f: 340, w: 480, h: 270, F: [1, 0, 0], R: [0, 1, 0], U: [0, 0, 1] };
  /* olho atrás do ponto (x, y), virado para o ângulo g */
  function mira(x, y, g, w, h, dist = 7.8, alto = 3.9, incl = .175, tr = 0, zoom = 1, lado = 0) {
    const c = Math.cos(g), s = Math.sin(g), a = cam; a.w = w; a.h = h; a.g = g; a.f = Math.max(w, h * 1.25) * .5 / .74 * zoom; a.x = Math.max(-6.6, Math.min(E.W + 6.6, x - c * dist - s * lado)); a.y = Math.max(-4.3, Math.min(E.H + 4.3, y - s * dist + c * lado)); a.z = alto + tr; const ci = Math.cos(incl), si = Math.sin(incl); a.F = [c * ci, s * ci, -si]; a.R = [-s, c, 0]; a.U = [c * si, s * si, ci]; return a;
  }
  /* transmissão de TV: a câmera fica no alto da arquibancada, na linha do meio, e gira atrás do lance com lente longa. ppm: pixels por metro no ponto olhado */
  function tv(x, y, w, h, ppm, tr = 0) {
    const a = cam, ex = E.W / 2 + (x - E.W / 2) * .42, ey = E.H + 36, ez = 22, dx = x - ex, dy = y - ey, L = Math.hypot(dx, dy), D = Math.hypot(L, ez), g = Math.atan2(dy, dx), c = Math.cos(g), s = Math.sin(g), i = Math.atan2(ez - .9, L), ci = Math.cos(i), si = Math.sin(i);
    a.w = w; a.h = h; a.g = g; a.x = ex; a.y = ey; a.z = ez + tr; a.f = ppm * D; a.F = [c * ci, s * ci, -si]; a.R = [-s, c, 0]; a.U = [c * si, s * si, ci]; return a;
  }
  /* ponto do campo para a tela: [x, y, profundidade, pixels por metro] */
  const P = (x, y, z = 0) => { const a = cam, dx = x - a.x, dy = y - a.y, dz = z - a.z, w = dx * a.F[0] + dy * a.F[1] + dz * a.F[2], k = a.f / Math.max(.05, w); return [a.w / 2 + (dx * a.R[0] + dy * a.R[1]) * k, a.h / 2 - (dx * a.U[0] + dy * a.U[1] + dz * a.U[2]) * k, w, k]; };
  function fundo(n) {
    const a = cam, W = Math.ceil(a.w), H = Math.ceil(a.h), c = dono; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } gl.viewport(0, 0, W, H); const fv = [a.w / 2 / a.f, a.h / 2 / a.f], por = u => { gl.uniform3fv(u.eye, [a.x, a.y, a.z]); gl.uniform3fv(u.F, a.F); gl.uniform3fv(u.R, a.R); gl.uniform3fv(u.U, a.U); gl.uniform2fv(u.fv, fv); };
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.useProgram(pr); por(un.a); gl.uniform2f(un.a.dim, E.W, E.H); gl.uniform2f(un.a.tc, c.W, c.H); gl.uniform3fv(un.a.luz, luzes); gl.uniform3fv(un.a.chao, c.est.pista ? c.noite ? [.36, .17, .13] : [.62, .3, .22] : c.noite ? [.12, .15, .19] : [.4, .43, .45]); gl.uniform1f(un.a.noite, c.noite ? 1 : 0); gl.uniform1f(un.a.foco, a.f); gl.uniform1f(un.a.molha, c.chuva || 0); ['campo', 'ceu', 'placa', 'g' + n].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx[t]); }); gl.uniform1i(un.a.campo, 0); gl.uniform1i(un.a.ceu, 1); gl.uniform1i(un.a.placa, 2); gl.activeTexture(gl.TEXTURE0);
    gl.bindBuffer(gl.ARRAY_BUFFER, un.q); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(pe); por(un.e); gl.uniform2f(un.e.dim, E.W, E.H); gl.uniform1f(un.e.noite, c.noite ? 1 : 0); gl.uniform1f(un.e.perto, a.y > E.H + 7 ? E.H + 5.2 : 1e4); gl.uniform1i(un.e.gente, 3); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindBuffer(gl.ARRAY_BUFFER, bE); [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 1, 32]].forEach(([i, k, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, 36, o); }); gl.drawArrays(gl.TRIANGLES, 0, nE); gl.disable(gl.DEPTH_TEST); gl.disableVertexAttribArray(2); gl.disableVertexAttribArray(3);
    if (!limpo || Campo.redes[0].viva || Campo.redes[1].viva) linhasRede(); gl.useProgram(pl); por(un.b); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.enableVertexAttribArray(1); for (const [b, m, q] of [[bR, gl.LINES, nR], [bT, gl.TRIANGLES, nT]]) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12); /* com o olho atrás de um gol, as traves dele saem da frente */ const i = m === gl.LINES ? 0 : a.x < .3 ? parte[0] : 0; if (m === gl.TRIANGLES && a.x > E.W - .3) { gl.drawArrays(m, 0, parte[0]); gl.drawArrays(m, parte[1], q - parte[1]); } else gl.drawArrays(m, i, q - i); } return cv;
  }
  return { prepara, mira, tv, P, fundo, cam, get ok() { return !morta; } };
})();
