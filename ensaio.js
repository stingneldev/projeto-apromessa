/* Jogadas ensaiadas de escanteio e falta: você treina uma por semana e escolhe qual usar antes de cobrar.
   S.ens = { c: clube, w: última semana treinada, curta, primeiro, segundo, rebote: 0 a 100 } */
const Ensaio = (() => {
  const J = {
    curta: { n: 'Curta', d: 'Toque para um companheiro que se aproxima. Você entra na área ou recebe de volta' },
    primeiro: { n: 'Primeiro pau', d: 'O melhor cabeceador ataca a bola antes do marcador, perto da trave de cá' },
    segundo: { n: 'Segundo pau', d: 'Todos correm para um lado, um deles aparece sozinho na trave de lá' },
    rebote: { n: 'Entrada da área', d: 'A bola volta para quem chuta melhor, livre de frente para o gol' }
  }, K = Object.keys(J), NIV = ['Improvisada', 'Conhecida', 'Ensaiada', 'No automático'];
  /* clube novo, companheiros novos: sobra um terço do que você tinha treinado */
  const de = S => { const e = S.ens = S.ens || { c: S.clubId }; if (e.c !== S.clubId) { for (const k of K) e[k] = Math.round((e[k] || 0) / 3); e.c = S.clubId; } return e; };
  const val = (S, k) => de(S)[k] || 0, nivel = v => NIV[v < 20 ? 0 : v < 50 ? 1 : v < 80 ? 2 : 3], semana = S => S.year * 100 + S.week, pode = S => de(S).w !== semana(S) && !(S.out > 0);
  function treina(S, k) { if (!J[k] || !pode(S)) return null; const e = de(S), v = e[k] || 0; e[k] = Math.min(100, Math.round(v + 21 * (1 - v / 150))); for (const o of K) if (o !== k && e[o]) e[o] = Math.max(0, e[o] - 1); e.w = semana(S); e.u = k; return { v: e[k], d: e[k] - v }; }
  /* o que vai para a partida: 0 a 1 em cada jogada */
  const jogo = S => Object.fromEntries(K.map(k => [k, val(S, k) / 100]));
  function html(S) {
    const p = pode(S), e = de(S); return `<section class="sec" id="ensaio"><h3>Jogadas ensaiadas</h3><p class="mut">${S.out > 0 ? 'Você volta a treinar com o grupo quando a comissão liberar.' : p ? 'Escolha uma para repetir com o time esta semana. Na partida, você decide qual usar no escanteio e na falta.' : `Nesta semana o time repetiu ${J[e.u] ? J[e.u].n.toLowerCase() : 'uma jogada'}. Na próxima você escolhe outra.`}</p><div class="trei ens">${K.map(k => { const v = val(S, k); return `<button type="button" data-ens="${k}" ${p ? '' : 'disabled'}><span><b>${J[k].n}</b><small>${J[k].d}</small><span class="bar en"><i style="width:${v}%"></i></span></span><span class="v2">${nivel(v)}</span></button>`; }).join('')}</div></section>`;
  }
  return { J, K, val, nivel, pode, treina, jogo, html };
})();
if (typeof module !== 'undefined') module.exports = Ensaio;
