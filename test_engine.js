const E=require('./engine.js');
function run(l,o={}){let g=[0,0],s=0,ev={},st={},n=o.n||150,rt=0,close=0;
for(let k=0;k<n;k++){const at={rit:l[0],fin:l[0],pas:l[0],dri:l[0],def:l[0]-10,fis:l[0]};const m=E.create({pos:o.pos||'ATA',attrs:at,lvl:l,dur:o.dur||180,auto:true,userPen:true});let i=0;
while(!m.over&&i++<60*600){E.update(m,1/60,{});for(const e of m.ev)ev[e.type]=(ev[e.type]||0)+1;m.ev.length=0;if(!isFinite(m.ball.x)||m.ps.some(p=>!isFinite(p.x)))throw 'NaN'}
if(!m.over)throw 'stuck '+m.mode;g[0]+=m.score[0];g[1]+=m.score[1];rt+=m.rating;for(const q in m.st)st[q]=(st[q]||0)+m.st[q]}
const d=o=>Object.fromEntries(Object.entries(o).map(([a,b])=>[a,+(b/n).toFixed(2)]));
console.log(o.pos||'ATA',l,'gols',(g[0]/n).toFixed(2),(g[1]/n).toFixed(2),'nota',(rt/n).toFixed(2),JSON.stringify(d(ev)),JSON.stringify(d(st)))}
const [a,b,pos,dur,n]=process.argv.slice(2);run([+a,+b],{pos,dur:+dur||180,n:+n||40});
