/* Câmera atrás do atleta: gramado, placas, arquibancada e céu desenhados por raio numa tela pequena; os bonecos entram por cima, em escala */
const Visao = (() => {
  const E = Engine, cv = document.createElement('canvas'); const parte = []; let gl = null, pr = null, pl = null, tx = {}, bR = null, nR = 0, limpo = 0, nL = 0, nT = 0, bL = null, bT = null, un = {}, morta = false, dono = null;
  const VS = `#version 300 es
in vec2 a;out vec2 p;void main(){p=a;gl_Position=vec4(a,0.,1.);}`, FS = `#version 300 es
precision highp float;in vec2 p;out vec4 o;uniform vec3 eye,F,R,U;uniform vec2 fv,dim,tc,tg;uniform float noite,AT,foco,molha,tp;uniform sampler2D campo,gente,placa;
float sai(vec2 d,vec2 a,vec2 b,out float lado){float tx=d.x>0.?(b.x-eye.x)/d.x:d.x<0.?(a.x-eye.x)/d.x:1e9,ty=d.y>0.?(b.y-eye.y)/d.y:d.y<0.?(a.y-eye.y)/d.y:1e9;lado=tx<ty?0.:1.;return min(tx,ty);}
float corre(vec3 P,vec2 d,float l){return l<.5?(d.x>0.?P.y:dim.y-P.y):(d.y<0.?P.x:dim.x-P.x);}
void main(){vec3 d=F+R*p.x*fv.x+U*p.y*fv.y;float tG=d.z<-1e-4?-eye.z/d.z:1e6,l1,l2;vec3 G=eye+d*min(tG,400.);vec4 cg=texture(campo,vec2((G.x+17.)*16./tc.x,(214.+G.y*9.2)/tc.y));
float a=sai(d.xy,vec2(-7.4,-5.),dim+vec2(7.4,5.),l1),b=sai(d.xy,vec2(-12.6,-10.),dim+vec2(12.6,10.),l2);vec3 c;
if(tG<a){c=cg.rgb;float s=noite>.5?mix(.8,1.12,smoothstep(70.,8.,tG)):1.;c*=s;if(molha>0.)c+=vec3(.05,.08,.12)*molha*smoothstep(4.,40.,tG);}
else{vec3 P=eye+d*a;if(P.z<1.05){float u=corre(P,d.xy,l1)*16./944.;c=textureLod(placa,vec2(u,1.-P.z/1.05),max(0.,log2(13.*a/foco)-.6)).rgb;if(P.z<.08)c*=.45;}
else if(tG<b)c=vec3(.10,.12,.16);
else{P=eye+d*b;if(P.z<11.7){float u=corre(P,d.xy,l2)*14.;c=textureLod(gente,vec2(u/tg.x,(AT-P.z*14.)/AT),max(0.,log2(14.*b/foco)-.7)).rgb*(noite>.5?.86:1.05);}
else if(P.z<12.7)c=vec3(.05,.06,.09);
else{float h=clamp(d.z/length(d)*1.7,0.,1.);h=floor(h*14.)/14.;c=noite>.5?mix(vec3(.12,.16,.27),vec3(.02,.03,.07),h):mix(vec3(.72,.84,.92),vec3(.25,.50,.76),h);
if(noite>.5){vec3 n=normalize(d);for(int i=0;i<4;i++){vec3 q=vec3(i<2?-16.:dim.x+16.,(i&1)==0?-15.:dim.y+15.,24.)-eye;float dd=distance(n,normalize(q));c+=vec3(.75,.85,1.)*(dd<.02?1.:pow(max(0.,1.-dd*7.),3.)*.3);}}}}}
o=vec4(c,1.);}`;
  const VL = `#version 300 es
in vec3 a;in vec4 k;out vec4 q;uniform vec3 eye,F,R,U;uniform vec2 fv;void main(){vec3 d=a-eye;float w=dot(d,F);gl_Position=vec4(dot(d,R)/fv.x,dot(d,U)/fv.y,w*.2,w);q=k;}`, FL = `#version 300 es
precision mediump float;in vec4 q;out vec4 o;void main(){o=q;}`;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'k'); gl.linkProgram(p); return p; };
  const loc = (p, l) => Object.fromEntries(l.map(n => [n, gl.getUniformLocation(p, n)]));
  function inicia() {
    if (gl || morta) return !!gl; try { gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('sem webgl2'); pr = prog(VS, FS); pl = prog(VL, FL); un.a = loc(pr, ['eye', 'F', 'R', 'U', 'fv', 'dim', 'tc', 'tg', 'noite', 'AT', 'foco', 'molha', 'campo', 'gente', 'placa']); un.b = loc(pl, ['eye', 'F', 'R', 'U', 'fv']);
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
  function prepara(c) { if (!inicia()) return false; if (dono === c) return true; textura('campo', c.base, 1); c.cr.forEach((q, i) => textura('g' + i, q)); const p = Atleta.tela(944, 14); p.getContext('2d').drawImage(c.c, Math.round(c.X(-7.4)), c.AT, 944, 14, 0, 0, 944, 14); textura('placa', p); dono = c; return true; }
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
    gl.disable(gl.BLEND); gl.useProgram(pr); por(un.a); gl.uniform2f(un.a.dim, E.W, E.H); gl.uniform2f(un.a.tc, c.W, c.H); gl.uniform2f(un.a.tg, c.W, c.AT); gl.uniform1f(un.a.noite, c.noite ? 1 : 0); gl.uniform1f(un.a.AT, c.AT); gl.uniform1f(un.a.foco, a.f); gl.uniform1f(un.a.molha, c.chuva || 0); ['campo', 'g' + n, 'placa'].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx[t]); }); gl.uniform1i(un.a.campo, 0); gl.uniform1i(un.a.gente, 1); gl.uniform1i(un.a.placa, 2); gl.activeTexture(gl.TEXTURE0);
    gl.bindBuffer(gl.ARRAY_BUFFER, un.q); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!limpo || Campo.redes[0].viva || Campo.redes[1].viva) linhasRede(); gl.useProgram(pl); por(un.b); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.enableVertexAttribArray(1); for (const [b, m, q] of [[bR, gl.LINES, nR], [bT, gl.TRIANGLES, nT]]) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12); /* com o olho atrás de um gol, as traves dele saem da frente */ const i = m === gl.LINES ? 0 : a.x < .3 ? parte[0] : 0; if (m === gl.TRIANGLES && a.x > E.W - .3) { gl.drawArrays(m, 0, parte[0]); gl.drawArrays(m, parte[1], q - parte[1]); } else gl.drawArrays(m, i, q - i); } return cv;
  }
  return { prepara, mira, tv, P, fundo, cam, get ok() { return !morta; } };
})();
