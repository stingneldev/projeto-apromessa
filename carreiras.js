/* Carreiras guardadas: a que está em jogo continua em 'promessa.save'; as outras esperam em vagas separadas.
   Uma cópia da última partida fica de reserva para o caso de o salvamento principal se perder. */
const Carreiras = (() => {
  const ATIVA = 'promessa.save', COPIA = 'promessa.copia', MAX = 3, V = i => 'promessa.vaga' + i;
  const cru = k => { try { return localStorage.getItem(k); } catch { return null; } }, le = k => { try { return JSON.parse(cru(k)); } catch { return null; } };
  const boa = s => !!(s && s.cups && s.clubs && s.apelido), id = s => s.cid || (s.cid = Date.now().toString(36) + Math.random().toString(36).slice(2, 7));
  const tira = k => { try { localStorage.removeItem(k); } catch { } };
  /* grava de verdade e diz se deu certo; sem espaço, abre mão da cópia de reserva antes de desistir */
  function poe(k, t) { for (let i = 0; i < 2; i++) { try { localStorage.setItem(k, t); return true; } catch { if (i || k === COPIA) return false; tira(COPIA); } } return false; }
  const salva = s => { id(s); return poe(ATIVA, JSON.stringify(s)); };
  const copia = s => { id(s); poe(COPIA, JSON.stringify(s)); };
  /* a carreira em jogo; se ela estiver estragada, entra a cópia da última partida */
  function ativa() { const t = cru(ATIVA), s = le(ATIVA); if (boa(s)) return { s }; if (t === null) return { s: null }; const c = le(COPIA); return boa(c) ? { s: c, voltou: 1 } : { s: null }; }
  const vagas = () => { const a = le(ATIVA), eu = boa(a) ? a.cid : 0, l = []; for (let i = 0; i < MAX; i++) { const s = le(V(i)); if (boa(s) && !(s.cid && s.cid === eu)) l.push({ i, s }); } return l; };
  const livre = () => { const u = vagas().map(x => x.i); for (let i = 0; i < MAX; i++) if (!u.includes(i)) return i; return -1; };
  /* tira a carreira em jogo do caminho sem apagar nada */
  function guarda() { const s = ativa().s; if (!s) return true; const i = livre(); if (i < 0) return false; id(s); if (!poe(V(i), JSON.stringify(s))) return false; tira(ATIVA); tira(COPIA); return true; }
  /* troca a carreira em jogo por uma guardada; se faltar espaço no meio, tudo volta ao que era */
  function abre(i) {
    const n = le(V(i)); if (!boa(n)) return null; const a = ativa().s, ta = cru(ATIVA), tv = cru(V(i)); id(n); tira(COPIA); tira(V(i));
    if (poe(ATIVA, JSON.stringify(n)) && (!a || (id(a), poe(V(i), JSON.stringify(a))))) return n;
    tira(ATIVA); tira(V(i)); if (ta !== null) poe(ATIVA, ta); poe(V(i), tv); return null;
  }
  const apaga = i => tira(V(i));
  return { ativa, salva, copia, vagas, livre, guarda, abre, apaga, id, MAX };
})();
if (typeof module !== 'undefined') module.exports = Carreiras;
