/* node test_narrador.js [estilo] [posição] [partidas] [log]: joga partidas simuladas e mostra o que o narrador diz */
const fs = require('fs'), [est = 'tv-arq', pos = 'ATA', n = 12, log = ''] = process.argv.slice(2);
const DUR = c => fs.statSync(`audio/narrador/${c}.mp3`).size / 16000; let T = 0; global.performance = { now: () => T * 1000 };
global.Engine = require('./engine.js'); global.Match = { cfg: { som: true, vn: .9 } }; global.Marcas = { emissora: () => ({ cls: est }) }; global.Career = { peso: () => null };
let toca = null; global.fetch = async u => { let d = new Uint8Array(fs.readFileSync(u)); return { ok: true, body: { getReader: () => ({ read: async () => { const v = d; d = null; return v ? { value: v } : { done: true }; } }) }, arrayBuffer: async () => new Uint8Array(d).buffer }; };
let sobrepos = 0, tot = 0, nomes = 0, meu = 0, meus = 0; global.Som = { fala: async (b, g, fim, _, cola) => { if (toca) sobrepos++; const c = N.atual, d = DUR(c); if (Buffer.compare(Buffer.from(b), fs.readFileSync(`audio/narrador/${c}.mp3`))) throw new Error('trecho errado ' + c); if (cola) { nomes++; if (!meu && !c.endsWith('dg1')) throw new Error('nome no gol de outro ' + c); if (N.ELA.includes(c)) throw new Error('nome com ela ' + c); if (!(cola.corte > 1 && cola.corte <= d) || !(cola.g > .9 && cola.g < 2.6) || !cola.dados.byteLength) throw new Error('emenda ' + c); } const k = toca = { ate: T + (cola ? cola.corte + .7 : d), fim }; tot += d; if (!(g > .3 && g < 3.5)) throw new Error('ganho ' + g); return { para() { if (toca === k) toca = null; } }; } };
const N = require('./narrador.js'), S = { year: 1, week: 1, apelido: 'João Vitor', gen: 'm' }, comp = { 'tv-arq': 'Brasileirão Série A', 'tv-verde': 'Copa do Mundo', 'tv-chave': 'Copa do Brasil', 'tv-noite': 'Libertadores', 'tv-linha': 'La Liga' }[est], pausa = () => new Promise(r => setImmediate(r));
(async () => {
  const uso = {}; let falas = 0, seg = 0, gols = 0, golsD = 0, repete = 0; for (const c of Object.values(N.COMP)) if (!fs.existsSync(`audio/narrador/${c}.mp3`)) throw new Error('falta ' + c);
  for (let k = 0; k < +n; k++) {
    const a = 74, g = Engine.create({ pos, attrs: { rit: a, fin: a, pas: a, dri: a, def: a - 10, fis: a }, lvl: [74, 72], dur: 180, auto: true, userPen: true }), m = { k: 'L', comp, opp: { id: k, nome: 'X' }, fase: k % 4 ? 'Rodada' : 'Final' }, M = N.entra(S, m, g, 0); for (let i = 0; i < 30; i++) await pausa(); N.comeca(); let ja = 0, i = 0, ant = null;
    while ((!g.over || toca) && i++ < 60 * 400) {
      T += 1 / 60; if (toca && T >= toca.ate) { const f = toca.fim; toca = null; f(); }
      if (!g.over) { Engine.update(g, 1 / 60, {}); for (const e of g.ev.splice(0)) { if (e.type === 'goal') { gols++; meu = e.who === 'user'; if (meu) meus++; if (log) console.log(`${g.min.toFixed(0)}' GOL ${g.score.join('-')} ${e.who}`); } N.lance(e, g.ball.z > 1.25); if (e.type === 'goal' && /^(g|pn2|as)/.test((N.atual || '').slice(4))) golsD++; } }
      N.passo(1 / 60); if (i % 4 === 0) await pausa(); while (ja < M.ditas.length) { const c = M.ditas[ja++]; uso[c.slice(4)] = (uso[c.slice(4)] || 0) + 1; falas++; if (c === ant) repete++; ant = c; if (log) console.log(`${g.min.toFixed(0)}' ${c}`); }
    }
    seg += i / 60;
  }
  console.log(est, pos, `falas/partida ${(falas / n).toFixed(1)} | voz em ${(tot / seg * 100).toFixed(0)}% do tempo | gols ${gols}, narrados ${golsD} | sobrepostas ${sobrepos} | repetidas em seguida ${repete} | seus gols ${meus}, nome dito ${nomes}`); console.log(Object.entries(uso).sort((a, b) => b[1] - a[1]).map(x => x.join(':')).join(' ')); if (sobrepos || repete || golsD !== gols) process.exitCode = 1;
})();
