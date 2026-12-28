/* Marcas, emissoras e desbloqueios. As marcas são paródias, com símbolos próprios, sem copiar logotipo real. */
const Marcas = (() => {
  /* símbolo = um desenho só, em 24x24, com furos (evenodd). Serve para o HTML e para o canvas */
  const M = {
    umbrao: { nome: 'UMBRÃO', peq: 1, sk: 0, tr: .06, c: '#e9ecef', c2: '#14213f', lema: 'Futebol de bairro, desde sempre.', s: 'M12 2.500C6 2.500 2 7 1.500 13h9.300v5.700a1.600 1.600 0 0 1-3.200 0H5.200a4 4 0 0 0 8 0V13h9.300C22 7 18 2.500 12 2.500z', t: 'chuteira', b: { fis: 1, def: 1 }, d: 'Couro grosso, dura a temporada. Físico +1, Defesa +1.', bg: { def: 1, fis: 1 }, dg: 'Palma grossa, dura a temporada. Defesa +1, Físico +1.' },
    mizunho: { nome: 'MIZUNHO', peq: 1, sk: -9, tr: 0, c: '#1c3f94', c2: '#ffffff', lema: 'Feita à mão, sente no pé.', s: 'M1 18L6 5l6 6.500L20 3l3 4-8.500 14-3.200-5.500L7 20l-1-4z', t: 'chuteira', b: { pas: 1, dri: 1 }, d: 'Macia, dobra com o pé. Passe +1, Drible +1.', bg: { pas: 1, rit: 1 }, dg: 'Fina, dá para sentir a bola. Passe +1, Ritmo +1.' },
    jomba: { nome: 'JOMBA', peq: 1, sk: 0, tr: 0, c: '#159a5b', c2: '#fff4c9', lema: 'Barata, valente e sua.', s: 'M9 2h12l-3 5h-2v8.500a6.500 6.500 0 0 1-13 0V14h5v1.500a1.500 1.500 0 0 0 3 0V7H6z', t: 'chuteira', b: { rit: 1, fin: 1 }, d: 'Simples e leve. Ritmo +1, Finalização +1.', bg: { rit: 1, def: 1 }, dg: 'Simples e leve. Ritmo +1, Defesa +1.' },
    zarpa: { nome: 'PLUMA', sk: -10, tr: .03, c: '#ff5a1f', c2: '#14171f', lema: 'Leve de verdade.', s: 'M21 2C12 2 6 7 6 14l-4 7 2.200 1L7.500 17C15 17 20 12 21 2zM9 14.500L16 7l-5 8z', t: 'chuteira', b: { rit: 3 }, d: 'Leve e baixa. Ritmo +3.', bg: { rit: 2, def: 1 }, dg: 'Corte fino, saída rápida. Ritmo +2, Defesa +1.' },
    oriz: { nome: 'NAIQUE', sk: -14, tr: 0, c: '#2f7fd6', c2: '#f2f4f6', lema: 'Domine o jogo.', s: 'M3 4h5l8 9.500V4h5v16h-5L8 10.500V20H3z', t: 'chuteira', b: { pas: 2, dri: 1 }, d: 'Couro macio, bola colada. Passe +2, Drible +1.', bg: { pas: 3 }, dg: 'Palma com aderência. Passe +3.' },
    brumo: { nome: 'ADIDOS', sk: 0, tr: .02, c: '#2451d6', c2: '#ffffff', lema: 'Nada é tão possível.', s: 'M10 3h4l8 18h-5.200L12 9.500 9.800 15H13l1.800 4H2.800z', t: 'chuteira', b: { fis: 2, def: 1 }, d: 'Trava firme para a dividida. Físico +2, Defesa +1.', bg: { def: 2, fis: 1 }, dg: 'Punho reforçado. Defesa +2, Físico +1.' },
    voltaco: { nome: 'RED BULE', c: '#d3222a', c2: '#ffffff', lema: 'Acorda, segundo tempo.', s: 'M10 3h4v2h-4zM6 6h12l1.500 3H22v2l-3.500 4L18 20H6l-1-6-3-1V8h3zM4 10v1.500l.8.3L4.700 10z', t: 'energético' },
    surdina: { nome: 'BEATOS', c: '#8d6be0', c2: '#f2f0fa', lema: 'O estádio lá fora.', s: 'M12 3a9 9 0 0 1 9 9v7a2 2 0 0 1-2 2h-3v-8h2.6v-1a6.6 6.6 0 0 0-13.2 0v1H8v8H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 9-9z', t: 'fones de ouvido' },
    mandacar: { nome: 'CHEVROLÊ', c: '#1f6f78', c2: '#f2f5f4', lema: 'Vai mais longe.', s: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 4.6a7.4 7.4 0 0 1 7.2 5.6H4.8A7.4 7.4 0 0 1 12 4.6zM4.6 12.8c3 .2 5.400 2.600 5.800 6.400a7.400 7.400 0 0 1-5.800-6.400zM19.4 12.8a7.400 7.400 0 0 1-5.800 6.400c.4-3.800 2.800-6.200 5.800-6.400z', t: 'carros' }
  };
  const simb = (s, cor, n = 22) => `<svg class="simb" viewBox="0 0 24 24" width="${n}" height="${n}" aria-hidden="true"><path fill="${cor}" fill-rule="evenodd" d="${s}"/></svg>`;
  const logo = (id, n = 22) => { const m = M[id]; return `<span class="marca" style="--mc:${m.c};--mt:${m.c2};--sk:${m.sk || 0}deg;--tr:${m.tr || 0}em">${simb(m.s, 'currentColor', n)}<b>${m.nome}</b></span>`; };
  const pinta = (x, id, a, b, n, cor) => { const m = M[id]; x.save(); x.translate(a, b); x.scale(n / 24, n / 24); x.fillStyle = cor || m.c; x.fill(new Path2D(m.s), 'evenodd'); x.restore(); };

  /* símbolo e nome lado a lado, centrados em (cx, cy); h = altura do símbolo, max = largura disponível */
  function letreiro(x, id, cx, cy, h, cor, max = 1e9) {
    const m = M[id]; x.save(); x.font = `700 ${h * .92}px "Jersey 10","Barlow Condensed",sans-serif`; x.textAlign = 'left'; x.textBaseline = 'middle'; const w = x.measureText(m.nome).width, tot = h * 1.15 + w, k = Math.min(1, max / tot);
    x.translate(cx, cy); x.scale(k, k); pinta(x, id, -tot / 2, -h / 2, h, cor || m.c2); x.translate(-tot / 2 + h * 1.15, 0); x.transform(1, 0, Math.tan((m.sk || 0) * Math.PI / 180), 1, 0, 0); x.fillStyle = cor || m.c2; x.fillText(m.nome, 0, h * .04); x.restore();
  }
  const PEQ = ['umbrao', 'mizunho', 'jomba'], GRA = ['zarpa', 'oriz', 'brumo'], ficha = (S, id) => { const n = { rit: 'Ritmo', fin: 'Finalização', pas: 'Passe', dri: 'Drible', def: 'Defesa', fis: 'Físico' }; return Object.entries(M[id][S.pos === 'GOL' ? 'bg' : 'b'] || {}).map(([k, v]) => `${n[k]} +${v}`).join(', '); };

  /* emissoras: cada competição tem a sua cara na tela */
  const TV = {
    arq: { nome: 'Arquibancada TV', s: 'M3 20v-5h5v-5h5V5h8v15z', cls: 'tv-arq' }, chave: { nome: 'Canal da Chave', s: 'M3 4h8v7h10v2H11v7H3v-3h5v-3.6H3v-2.8h5V7H3z', cls: 'tv-chave' },
    noite: { nome: 'Noite Grande', s: 'M14 2a10 10 0 1 0 8 15A9 9 0 0 1 14 2zM17 6l1.2 2.6L21 9l-2 2 .5 3-2.5-1.4L14.500 14l.5-3-2-2 2.800-.4z', cls: 'tv-noite' }, linha: { nome: 'Linha de Fundo', s: 'M2 18h20v3H2zM5 4h14v12h-3V7H8v9H5z', cls: 'tv-linha' }, verde: { nome: 'Rede Canarinha', s: 'M12 3l10 9-10 9L2 12zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', cls: 'tv-verde' }
  };
  const emissora = (S, m) => TV[m.k === 'W' ? 'verde' : m.k === 'I' || m.inter ? 'noite' : m.k === 'N' || m.tipo === 'sup' ? 'chave' : ['A', 'B'].includes(Career.club(S).lg) ? 'arq' : 'linha'];

  /* ---------- patrocínio ---------- */
  const P = S => S.patro || (S.patro = { l: [], chut: null, sua: 0 });
  function assina(S, id, sem, luva = 0) { const p = P(S); p.l = p.l.filter(x => x.id !== id && (M[id].t !== 'chuteira' || M[x.id].t !== 'chuteira')); p.l.push({ id, v: sem, y: S.year }); if (M[id].t === 'chuteira') { if (p.chut !== id) p.sua = p.fiel = 0; p.chut = id; } p.ult = id; S.money += luva; }
  const renda = S => S.patro ? S.patro.l.reduce((a, x) => a + x.v, 0) : 0;
  const bonus = S => { const p = S.patro; if (!p || !p.chut) return {}; const b = { ...M[p.chut][S.pos === 'GOL' ? 'bg' : 'b'] }; if (p.fiel) for (const k in b) b[k] += 1; if (p.sua) for (const k in b) b[k] += 1; return b; };
  const sapato = S => S.patro && S.patro.chut ? (S.patro.sua ? '#e8c04a' : M[S.patro.chut].c) : null;
  /* a chuteira inteira: cor, segunda cor e de quem é o desenho da lateral */
  const bota = S => sapato(S) ? { sapato: sapato(S), sapato2: S.patro.sua ? '#1a1712' : M[S.patro.chut].c2, marcaC: S.patro.chut } : {};
  /* desenho da lateral, igual no jogador e na vitrine. s: 0 no calcanhar, 1 no bico; h: 0 na boca, 1 na sola */
  const RISCO = {
    umbrao: (s, h) => { const d = Math.abs(s - .47) / .22 + Math.abs(h - .52) / .27; return d < 1 && d > .42; }, mizunho: (s, h) => (s > .24 && s < .7 && Math.abs(h - .4 - (s - .24) * .1) < .07) || (s > .34 && s < .6 && Math.abs(h - .63 - (s - .34) * -.15) < .07), jomba: (s, h) => { const d = s - .34 - (h - .5) * .2; return h > .28 && h < .78 && ((d > 0 && d < .09) || (d > .16 && d < .25)); },
    zarpa: (s, h) => s > .2 && s < .72 && Math.abs(h - .34 - .42 * Math.pow(1 - (s - .2) / .52, 2)) < .1, oriz: (s, h) => s > .2 && s < .76 && (s < .34 ? Math.abs(h - .42 - (s - .2) * 1.7) < .11 : Math.abs(h - .66 + (s - .34) * .85) < .13 * (1.15 - (s - .34) * 1.9)), brumo: (s, h) => { const d = s - .28 + (h - .5) * .22; return h > .26 && h < .8 && d > 0 && d < .36 && d % .13 < .075; }
  };
  const risco = (id, s, h) => (RISCO[id] || RISCO.jomba)(s, h);

  /* ---------- desbloqueios: k = lista de movimentos, v = item, r = o que falta, ok = condição ---------- */
  const tot = (S, k) => (S.hist || []).reduce((a, h) => a + (h[k] || 0), 0) + ((S.stats || {})[k] || 0), gk = S => S.pos === 'GOL';
  const L = [
    { k: 'comem', v: 'aviao', n: 'Avião', r: 'Marque 3 gols ou faça 8 jogos', ok: S => tot(S, 'g') >= 3 || tot(S, 'j') >= 8 }, { k: 'comem', v: 'ouve', n: 'Mão no ouvido', r: 'Tire nota 8 em um jogo', ok: S => (S.results || []).some(x => x.n >= 8) },
    { k: 'comem', v: 'silencio', n: 'Pedido de silêncio', r: 'Vença o time do seu amigo de infância', ok: S => (S.mem.vRafa || 0) > 0 }, { k: 'comem', v: 'embala', n: 'Embala o bebê', r: 'Leve a Família a 88', ok: S => S.r.familia >= 88 },
    { k: 'comem', v: 'cambalhota', n: 'Cambalhota', r: 'Marque 10 gols ou faça 25 jogos', ok: S => tot(S, 'g') >= 10 || tot(S, 'j') >= 25 }, { k: 'comem', v: 'robo', n: 'Robô', r: 'Chegue a 25 de fama', ok: S => S.r.fama >= 25 },
    { k: 'comem', v: 'zen', n: 'Meditação', r: 'Faça 3 bons treinos seguidos', ok: S => (S.mem.serieT || 0) >= 3 }, { k: 'comem', v: 'flecha', n: 'Arqueiro', r: 'Participe de 20 gols ou faça 45 jogos', ok: S => tot(S, 'g') + tot(S, 'a') >= 20 || tot(S, 'j') >= 45 }, { k: 'comem', v: 'tremula', n: 'Ginga de ombros', r: 'Leve o Vestiário a 70', ok: S => S.r.vestiario >= 70 },
    { k: 'corrida', v: 'inclinado', n: 'Corrida inclinada', r: 'Chegue a 66 de Ritmo', ok: S => S.attrs.rit >= 66 }, { k: 'corrida', v: 'largo', n: 'Passada larga', r: 'Chegue a 66 de Físico', ok: S => S.attrs.fis >= 66 }, { k: 'corrida', v: 'aberto', n: 'Corrida de braços abertos', r: 'Ganhe um título', ok: S => (S.titles || []).some(t => !t.solo) },
    { k: 'chute', v: 'chutePulo', n: 'Chute com salto', r: 'Chegue a 66 de Finalização', ok: S => S.attrs.fin >= 66 }, { k: 'penalti', v: 'prece', n: 'Pênalti de joelhos', r: 'Leve a Torcida a 60', ok: S => S.r.torcida >= 60 },
    { k: 'drible', v: 'tesoura', n: 'Tesoura', r: 'Chegue a 60 de Drible, depois da dividida com o Nando', ok: S => S.attrs.dri >= 60 && (S.season > 1 || !!S.done.dividida), lin: 1 }, { k: 'drible', v: 'elastico', n: 'Elástico', r: 'Chegue a 66 de Drible', ok: S => S.attrs.dri >= 66, lin: 1 }, { k: 'drible', v: 'chapeu', n: 'Chapéu', r: 'Chegue a 70 de Drible', ok: S => S.attrs.dri >= 70, lin: 1 }, { k: 'drible', v: 'lambreta', n: 'Lambreta', r: 'Chegue a 75 de Drible', ok: S => S.attrs.dri >= 75, lin: 1 }
  ];
  const serve = (S, x) => !(gk(S) && (x.k === 'drible' || x.v === 'chutePulo')), id = x => x.k + ':' + x.v, lista = S => L.filter(x => serve(S, x));
  const item = (k, v) => L.find(x => x.k === k && x.v === v), tem = (S, k, v) => { const x = item(k, v); return !x || !S || S.desb === 1 || (S.desb || []).includes(id(x)); };
  /* o que entrou agora; guarda e devolve */
  function checa(S) { if (S.desb === 1) return []; S.desb = S.desb || []; const n = lista(S).filter(x => !S.desb.includes(id(x)) && x.ok(S)); n.forEach(x => S.desb.push(id(x))); return n.map(id); }
  const pega = s => L.find(x => id(x) === s), fechados = S => S.desb === 1 ? [] : L.filter(x => x.k === 'drible' && !tem(S, x.k, x.v)).map(x => x.v);
  return { M, PEQ, GRA, ficha, TV, simb, logo, letreiro, pinta, emissora, P, assina, renda, bonus, bota, risco, sapato, L, lista, item, tem, checa, pega, fechados, tot };
})();
if (typeof module !== 'undefined') module.exports = Marcas;
