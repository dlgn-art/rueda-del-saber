// Reglas de los juegos de cartas. Mismo contrato que juegos-reglas.js (init, can, act, over, auto), más
//   fit(n)  cuántos juegan si hay n personas en la sala
// Carta: palo y valor. Baraja española: o, c, e, b y 1234567SCR. Francesa: p, h, d, t y 23456789TJQKA.
{
const R=window.JUEGOS_R,{G,range,mix,rnd}=R;
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,sum=a=>a.reduce((x,y)=>x+y,0);
const ES='1234567SCR',FR='23456789TJQKA';
const deckOf=(suits,ranks)=>mix([...suits].flatMap(s=>[...ranks].map(r=>s+r)));
const esDeck=()=>deckOf('oceb',ES),num=k=>ES.indexOf(k[1])+1; // 1 a 10
const team=(s,i)=>s.eq?i%2:i;
const best=(a,ok=()=>true)=>{const m=Math.max(...a.filter((_,i)=>ok(i)));const w=a.flatMap((v,i)=>v===m&&ok(i)?[i]:[]);return w.length===1?w[0]:-1};
const seats=(s,k)=>range(s.np,i=>i).filter(i=>team(s,i)===k);
const PAIRS={k:'eq',l:'Con cuatro jugadores',o:[[1,'Por parejas'],[0,'Todos contra todos']],d:1};

/* ---------- Brisca y tute: bazas con triunfo ----------
   m: baza en curso [[jugador, carta]]; lt: última baza; tr: palo de triunfo; tc: carta vuelta bajo el mazo. */
const TP={1:11,3:10,R:4,C:3,S:2},tPts=k=>TP[k[1]]||0,tOrd=k=>'24567SCR31'.indexOf(k[1]);
const beats=(a,b,tr)=>a[0]===b[0]?tOrd(a)>tOrd(b):a[0]===tr; // ¿gana a a b, que va ganando?
const winning=(m,tr)=>m.reduce((w,x)=>beats(x[1],w[1],tr)?x:w);
function trickMoves(s,i){
  const h=s.h[i],all=h.map((_,k)=>k);
  // En la brisca, y en el tute mientras queda mazo, se juega cualquier carta.
  if(!s.m.length||!s.tu||s.p.length)return all;
  const led=s.m[0][1][0],w=winning(s.m,s.tr)[1],same=all.filter(k=>h[k][0]===led);
  if(same.length){const up=w[0]===led?same.filter(k=>beats(h[k],w,s.tr)):[];return up.length?up:same}
  const tr=all.filter(k=>h[k][0]===s.tr);if(!tr.length)return all;
  if(w[0]!==s.tr)return tr;const up=tr.filter(k=>beats(h[k],w,s.tr));return up.length?up:all}
// Cambio de la carta vuelta: el 7 por una figura, el as o el 3; el 2 por el 7 o menos. Con la baza ganada.
function swapCard(s,i){
  if(!s.tc||!s.p.length||s.m.length||s.lw!==i||s.t!==i)return '';const low='4567'.includes(s.tc[1]);
  const k=s.tr+(low?'2':'7');return s.tc[1]!=='2'&&s.h[i].includes(k)?k:''}
const sings=(s,i)=>!s.tu||s.sg||s.m.length||s.lw!==i||s.t!==i?[]:[...'oceb'].filter(p=>!s.cn.includes(p)&&s.h[i].includes(p+'R')&&s.h[i].includes(p+'C')).concat(['R','C'].filter(r=>s.h[i].filter(k=>k[1]===r).length===4));
function trickDeal(s){
  let d=esDeck();if(s.np===3)d=d.filter(k=>k!=='c2');
  const n=s.tu?s.np===4?10:6:3;s.h=range(s.np,()=>d.splice(0,n));
  if(d.length){s.tc=d.pop();s.p=[s.tc,...d]}else{s.tc='';s.p=[]}
  s.tr=s.tc?s.tc[0]:s.h[(s.st+s.np-1)%s.np][n-1][0];
  s.t=s.st;s.m=[];s.lt=[];s.lw=-1;s.sg=0;s.cn='';s.pt=range(s.eq?2:s.np,()=>0);s.ph='play';s.rw=-1;s.rr='';s.n=''}
function trickEnd(s,w,r){s.rw=w;s.rr=r;if(w>=0)s.sc[w]++;s.ph='rd'}
const trickGame=(tu,x)=>({max:4,hidden:1,min:2,...x,
  init(np,cfg){const s={np,tu,eq:np===4&&(tu||cfg.eq)?1:0,go:cfg.go,st:rnd(np),rd:1};s.sc=range(s.eq?2:np,()=>0);trickDeal(s);return s},
  can:(s,i)=>s.ph==='rd'||s.t===i,
  act(s,i,a){
    if(s.ph==='rd'){if(a.t!=='next')return 0;s.st=(s.st+1)%s.np;s.rd++;trickDeal(s);return 1}
    if(a.t==='x'){const k=swapCard(s,i);if(!k)return 0;s.h[i][s.h[i].indexOf(k)]=s.tc;s.n='cambia.'+i+'.'+s.tc;s.tc=s.p[0]=k;return 1}
    if(a.t==='s'){
      if(!sings(s,i).includes(a.p))return 0;if(a.p==='R'||a.p==='C'){s.n='tute.'+i;trickEnd(s,team(s,i),'tute');return 1}
      const v=a.p===s.tr?40:20;s.pt[team(s,i)]+=v;s.cn+=a.p;s.sg=1;s.n='canta.'+i+'.'+v+'.'+a.p;return 1}
    if(a.t!=='p'||!trickMoves(s,i).includes(a.i))return 0;
    s.m.push([i,s.h[i].splice(a.i,1)[0]]);s.n='';
    if(s.m.length<s.np){s.t=(i+1)%s.np;return 1}
    const w=winning(s.m,s.tr)[0];s.pt[team(s,w)]+=sum(s.m.map(x=>tPts(x[1])));s.lt=s.m;s.m=[];s.lw=w;s.t=w;s.sg=0;s.n='baza.'+w;
    for(let k=0;k<s.np&&s.p.length;k++)s.h[(w+k)%s.np].push(s.p.pop());
    if(!s.p.length)s.tc='';
    if(!s.h[w].length){
      if(tu)s.pt[team(s,w)]+=10;let b=best(s.pt);
      // En el tute, el empate es para quien gana la última baza; en la brisca, nadie suma.
      if(b<0&&tu)b=team(s,w);trickEnd(s,b,'puntos')}
    return 1},
  auto(s){if(s.ph==='rd')return {t:'next'};const c=sings(s,s.t);if(c.length)return {t:'s',p:c[0]};if(swapCard(s,s.t))return {t:'x'};const m=trickMoves(s,s.t);return {t:'p',i:m[rnd(m.length)]}},
  over(s){const k=s.sc.findIndex(v=>v>=s.go);return s.ph==='rd'&&k>=0?{w:seats(s,k),r:s.go>1?'rondas':s.rr==='tute'?'tute':'masp'}:null}});
const GO={k:'go',l:'La partida termina',o:[[1,'A una ronda'],[2,'A dos ganadas'],[3,'A tres ganadas']],d:2};
G.brisca=trickGame(0,{opts:[GO,PAIRS]});
G.tute=trickGame(1,{opts:[GO],fit:n=>n<4?2:4,seats:'2 o 4'});

/* ---------- Escoba ---------- */
const eVal=num; // sota 8, caballo 9, rey 10
function escSets(s,k){ // grupos de la mesa que suman 15 con la carta k
  const out=[],n=15-eVal(k);(function go(i,l,t){if(t===n){out.push(l);return}if(i>=s.m.length||t>n)return;go(i+1,[...l,i],t+eVal(s.m[i]));go(i+1,l,t)})(0,[],0);return out}
function escDeal(s){
  s.p=esDeck();s.m=s.p.splice(0,4);s.h=range(s.np,()=>s.p.splice(0,3));const K=s.eq?2:s.np;
  s.g=range(K,()=>[]);s.es=range(K,()=>0);s.lc=-1;s.lp=[];s.n='';s.ph='play';s.t=s.st;s.pu=[];
  const d=(s.st+s.np-1)%s.np,v=sum(s.m.map(eVal));
  if(v===15||v===30){s.g[team(s,d)].push(...s.m);s.es[team(s,d)]+=v/15;s.lc=team(s,d);s.m=[];s.n='reparte.'+d}}
G.escoba={min:2,max:4,hidden:1,opts:[{k:'go',l:'La partida termina',o:[[1,'A una ronda'],[11,'A 11 puntos'],[21,'A 21 puntos']],d:11},PAIRS],
  init(np,cfg){const s={np,eq:np===4&&cfg.eq?1:0,go:cfg.go,st:rnd(np),rd:1};s.sc=range(s.eq?2:np,()=>0);escDeal(s);return s},
  can:(s,i)=>s.ph==='rd'||s.t===i,
  act(s,i,a){
    if(s.ph==='rd'){if(a.t!=='next')return 0;s.st=(s.st+1)%s.np;s.rd++;escDeal(s);return 1}
    if(!int(a.i,0,s.h[i].length-1)||!Array.isArray(a.g))return 0;const k=s.h[i][a.i],o=escSets(s,k),K=team(s,i);
    if(o.length){ // si la carta suma 15, hay que recoger
      const g=o.find(l=>l.join()===a.g.join());if(!g)return 0;const l=g.map(j=>s.m[j]);
      s.g[K].push(k,...l);s.m=s.m.filter((_,j)=>!g.includes(j));s.lc=K;s.lp=[k,...l];s.n='recoge.'+i;if(!s.m.length){s.es[K]++;s.n='escoba.'+i}
    }else{if(a.g.length)return 0;s.m.push(k);s.lp=[k];s.n='deja.'+i}
    s.h[i].splice(a.i,1);s.t=(i+1)%s.np;
    if(s.h.every(h=>!h.length)){
      if(s.p.length)s.h=range(s.np,()=>s.p.splice(0,3));
      else{
        if(s.lc>=0)s.g[s.lc].push(...s.m);s.m=[];
        const by=f=>best(s.g.map(f)),c=by(g=>g.length),o=by(g=>g.filter(k=>k[0]==='o').length),v=s.g.findIndex(g=>g.includes('o7')),t=by(g=>g.filter(k=>k[1]==='7').length);
        s.pu=s.g.map((_,j)=>[+(c===j),+(o===j),+(v===j),+(t===j),s.es[j]]);s.pu.forEach((l,j)=>s.sc[j]+=sum(l));s.ph='rd'}}
    return 1},
  auto(s){if(s.ph==='rd')return {t:'next'};const i=rnd(s.h[s.t].length),o=escSets(s,s.h[s.t][i]);return {i,g:o.length?o[rnd(o.length)]:[]}},
  over(s){if(s.ph!=='rd'||Math.max(...s.sc)<s.go)return null;const w=best(s.sc);return w<0?s.go===1?{w:[],r:'masp'}:null:{w:seats(s,w),r:s.go===1?'masp':'puntos'}}};

/* ---------- Chinchón ---------- */
const cPt=k=>num(k)>7?10:num(k);
// Mejor forma de combinar la mano: {d: puntos sueltos, m: combinaciones, r: sueltas}
function melds(h){
  const L=[];const add=l=>L.push(l);
  for(const r of ES){const l=h.filter(k=>k[1]===r);if(l.length>=3)add(l);if(l.length===4)l.forEach(x=>add(l.filter(y=>y!==x)))}
  for(const p of'oceb'){const l=h.filter(k=>k[0]===p).sort((a,b)=>num(a)-num(b));
    for(let i=0;i<l.length;i++)for(let j=i+2;j<l.length&&num(l[j])-num(l[i])===j-i;j++)add(l.slice(i,j+1))}
  let b={d:Infinity};(function go(i,r,m){const d=sum(r.map(cPt));if(d<b.d||d===b.d&&r.length<b.r.length)b={d,m,r};for(let j=i;j<L.length;j++)if(L[j].every(k=>r.includes(k)))go(j+1,r.filter(k=>!L[j].includes(k)),[...m,L[j]])})(0,h,[]);
  return b}
const isChin=h=>h.length===7&&melds(h).m.some(m=>m.length===7);
function canClose(s,i,k){const h=s.h[i].filter((_,j)=>j!==k);return s.dr===1&&melds(h).d<=s.lim}
function layOff(r,ms){ // coloca las sueltas en las combinaciones de quien cierra
  r=r.slice();ms=ms.map(m=>m.slice());for(let ok=true;ok;){ok=false;
    for(const m of ms){const set=m[0][1]===m[1][1],j=r.findIndex(k=>set?k[1]===m[0][1]:k[0]===m[0][0]&&(num(k)===num(m[0])-1||num(k)===num(m[m.length-1])+1));
      if(j>=0){const k=r.splice(j,1)[0];if(!set&&num(k)<num(m[0]))m.unshift(k);else m.push(k);ok=true}}}
  return r}
const alive=s=>range(s.np,i=>i).filter(i=>!s.out[i]);
const nextAlive=(s,i)=>{do i=(i+1)%s.np;while(s.out[i]);return i};
function chiDeal(s){s.p=esDeck();s.h=range(s.np,i=>s.out[i]?[]:s.p.splice(0,7));s.q=[s.p.pop()];s.t=s.st;s.dr=0;s.no='';s.ph='play';s.cl=-1;s.pu=[];s.n='';s.ch=-1}
G.chinchon={min:2,max:4,hidden:1,opts:[{k:'go',l:'Quedas eliminado',o:[[50,'Al pasar de 50 puntos'],[100,'Al pasar de 100 puntos']],d:50},{k:'lim',l:'Se puede cerrar',o:[[3,'Con 3 puntos o menos'],[5,'Con 5 puntos o menos']],d:3}],
  init(np,cfg){const s={np,go:cfg.go,lim:cfg.lim,st:rnd(np),rd:1,sc:range(np,()=>0),out:range(np,()=>0)};chiDeal(s);return s},
  can:(s,i)=>s.ph==='rd'||s.t===i,
  act(s,i,a){
    if(s.ph==='rd'){if(a.t!=='next')return 0;s.st=nextAlive(s,s.st);s.rd++;chiDeal(s);return 1}
    if(a.t==='dr'){
      if(s.dr)return 0;if(a.f){const k=s.q.pop();s.h[i].push(k);s.no=k;s.n='coge.'+i}
      else{if(!s.p.length){const x=s.q.pop();s.p=mix(s.q);s.q=[x]}if(!s.p.length)return 0;s.h[i].push(s.p.pop());s.no='';s.n='roba.'+i}
      s.dr=1;return 1}
    if(!s.dr||!int(a.i,0,7)||a.t!=='di'&&a.t!=='cl')return 0;const k=s.h[i][a.i];
    if(a.t==='di'){if(k===s.no)return 0;s.h[i].splice(a.i,1);s.q.push(k);s.dr=0;s.t=nextAlive(s,i);s.n='tira.'+i;return 1}
    if(!canClose(s,i,a.i))return 0;s.h[i].splice(a.i,1);s.q.push(k);s.dr=0;s.cl=i;s.ph='rd';const b=melds(s.h[i]);
    if(isChin(s.h[i])){s.ch=i;s.n='chinchon.'+i;return 1}
    s.pu=range(s.np,j=>s.out[j]?0:j===i?b.r.length?b.d:-10:sum(layOff(melds(s.h[j]).r,b.m).map(cPt)));
    s.pu.forEach((v,j)=>s.sc[j]+=v);const was=alive(s);was.forEach(j=>{if(s.sc[j]>s.go)s.out[j]=1});
    if(!alive(s).length){const m=Math.min(...was.map(j=>s.sc[j]));was.forEach(j=>{if(s.sc[j]===m)s.out[j]=0})}
    s.n='cierra.'+i;return 1},
  auto(s){
    if(s.ph==='rd')return {t:'next'};const h=s.h[s.t];
    if(!s.dr){const t=s.q[s.q.length-1];return {t:'dr',f:t&&melds([...h,t]).r.length<melds(h).r.length+1&&rnd(9)?1:0}}
    const o=h.map((k,j)=>[melds(h.filter((_,x)=>x!==j)).d,j]).sort((a,b)=>a[0]-b[0]),c=o.find(([,j])=>canClose(s,s.t,j));
    return c?{t:'cl',i:c[1]}:{t:'di',i:o.filter(([,j])=>h[j]!==s.no)[rnd(5)?0:rnd(4)][1]}},
  over(s){if(s.ph!=='rd')return null;if(s.ch>=0)return {w:[s.ch],r:'chinchon'};const l=alive(s);return l.length===1?{w:l,r:'eliminados'}:null}};

/* ---------- Cinquillo: r guarda, por palo, la carta más baja y la más alta (0 si no se ha abierto) ---------- */
const cinOk=(s,k)=>{const n=num(k),[a,b]=s.r['oceb'.indexOf(k[0])];return n===5||a>0&&(n===a-1||n===b+1)};
const cinMoves=(s,i)=>s.h[i].flatMap((k,j)=>(s.fi?k==='o5':cinOk(s,k))?[j]:[]);
function cinDeal(s){const d=esDeck();s.h=range(s.np,()=>[]);d.forEach((k,j)=>s.h[(s.st+j)%s.np].push(k));s.r=range(4,()=>[0,0]);s.fi=1;s.t=s.h.findIndex(h=>h.includes('o5'));s.ph='play';s.rw=-1;s.n='';s.l=''}
G.cinquillo={min:2,max:6,hidden:1,opts:[GO],
  init(np,cfg){const s={np,go:cfg.go,st:rnd(np),rd:1,sc:range(np,()=>0)};cinDeal(s);return s},
  can:(s,i)=>s.ph==='rd'||s.t===i,
  act(s,i,a){
    if(s.ph==='rd'){if(a.t!=='next')return 0;s.st=(s.st+1)%s.np;s.rd++;cinDeal(s);return 1}
    if(!cinMoves(s,i).includes(a.i))return 0;const k=s.h[i].splice(a.i,1)[0],n=num(k),r=s.r['oceb'.indexOf(k[0])];
    if(!r[0])r[0]=r[1]=n;else if(n<r[0])r[0]=n;else r[1]=n;s.fi=0;s.l=k;s.n='';
    if(!s.h[i].length){s.sc[i]++;s.rw=i;s.ph='rd';return 1}
    const out=[];for(let j=(i+1)%s.np;;j=(j+1)%s.np){if(cinMoves(s,j).length){s.t=j;break}out.push(j)} // siempre hay alguna carta jugable
    if(out.length)s.n='pasa.'+out.join('.');return 1},
  auto(s){if(s.ph==='rd')return {t:'next'};const m=cinMoves(s,s.t);return {i:m[rnd(m.length)]}},
  over(s){const i=s.sc.findIndex(v=>v>=s.go);return s.ph==='rd'&&i>=0?{w:[i],r:s.go>1?'rondas':'cartas'}:null}};

/* ---------- Siete y media y blackjack: cada jugador contra la banca, que lleva el juego ----------
   Puntos de siete y media en medios: una figura vale 1 y el siete, 14. Pasarse es superar 15. */
const val7=h=>sum(h.map(k=>num(k)>7?1:num(k)*2));
const valB=h=>{let t=0,a=0;for(const k of h){const v=k[1]==='A'?(a++,11):'TJQK'.includes(k[1])?10:+k[1];t+=v}while(t>21&&a){t-=10;a--}return t};
const bVal=(s,h)=>s.bj?valB(h):val7(h),bTop=s=>s.bj?21:15,BETS=[2,5,10,20];
const natural=h=>h.length===2&&valB(h)===21;
function bankNext(s,i){ // siguiente jugador con mano por jugar; después, la banca
  for(;;){i++;if(i>=s.np)break;if(s.b[i]&&bVal(s,s.h[i])<bTop(s)){s.t=i;return}}
  const live=range(s.np,j=>j).some(j=>s.b[j]&&bVal(s,s.h[j])<=bTop(s)&&!(s.bj&&natural(s.h[j])));
  // La banca pide hasta 17 en blackjack y hasta 5 en siete y media.
  if(live)while(bVal(s,s.k)<(s.bj?17:10))s.k.push(s.p.pop());
  const B=bVal(s,s.k),T=bTop(s),nb=s.bj&&natural(s.k);
  s.pu=range(s.np,j=>{const b=s.b[j];if(!b)return 0;const v=bVal(s,s.h[j]);if(v>T)return -b;
    if(s.bj){const n=natural(s.h[j]);if(n||nb)return n&&nb?0:n?Math.ceil(b*1.5):-b;return B>T||v>B?b:v===B?0:-b}
    if(B<=T&&B>=v)return -b;return v===15?b*2:b});
  s.pu.forEach((v,j)=>s.ch[j]+=v);s.ph='rd'}
function bankDeal(s){s.p=s.bj?deckOf('phdt',FR):esDeck();s.b=range(s.np,()=>0);s.ok=range(s.np,i=>s.ch[i]<2?1:0);s.h=range(s.np,()=>[]);s.k=[];s.ph='bet';s.t=0;s.pu=[];s.n=''}
const bankGame=bj=>({min:2,max:6,opts:[{k:'rs',l:'La partida dura',o:[[5,'5 rondas'],[10,'10 rondas'],[15,'15 rondas']],d:5}],
  init(np,cfg){const s={np,bj,rs:cfg.rs,rd:1,ch:range(np,()=>50)};bankDeal(s);return s},
  can:(s,i)=>s.ph==='rd'||(s.ph==='bet'?!s.ok[i]:s.t===i),
  act(s,i,a){
    if(s.ph==='rd'){if(a.t!=='next')return 0;s.rd++;bankDeal(s);return 1}
    if(s.ph==='bet'){
      if(a.t!=='b'||!BETS.includes(a.n)||a.n>s.ch[i])return 0;s.b[i]=a.n;s.ok[i]=1;if(s.ok.some(x=>!x))return 2;
      for(let r=0;r<(bj?2:1);r++){s.b.forEach((b,j)=>{if(b)s.h[j].push(s.p.pop())});s.k.push(s.p.pop())}
      s.ph='play';if(bj&&natural(s.k))bankNext(s,s.np);else bankNext(s,-1);return 1}
    if(a.t==='h'||a.t==='d'){
      if(a.t==='d'){if(!bj||s.h[i].length!==2||s.b[i]*2>s.ch[i])return 0;s.b[i]*=2}
      s.h[i].push(s.p.pop());const v=bVal(s,s.h[i]);s.n=v>bTop(s)?'pasado.'+i:a.t==='d'?'dobla.'+i:'';if(v>=bTop(s)||a.t==='d')bankNext(s,i);return 1}
    if(a.t!=='s')return 0;s.n='planta.'+i;bankNext(s,i);return 1},
  auto(s){if(s.ph==='rd')return {t:'next'};if(s.ph==='bet')return {t:'b',n:2};return {t:bVal(s,s.h[s.t])<(bj?16:9)?'h':'s'}},
  over(s){if(s.ph!=='rd'||s.rd<s.rs&&s.ch.some(c=>c>=2))return null;const m=Math.max(...s.ch),w=s.ch.flatMap((c,i)=>c===m?[i]:[]);return {w:w.length===s.np?[]:w,r:'fichasb'}}});
G.siete=bankGame(0);G.blackjack=bankGame(1);

/* ---------- Mentiroso ----------
   v: valor anunciado; l: última jugada {p,k}; q: montón. Quien se queda sin cartas gana si no le pillan. */
function lieTake(s,i,cards){
  s.h[i].push(...cards);const q=[...ES].filter(r=>s.h[i].filter(k=>k[1]===r).length===4);
  if(q.length){s.h[i]=s.h[i].filter(k=>!q.includes(k[1]));s.fu+=q.join('')}return q}
G.mentiroso={min:2,max:8,hidden:1,
  init(np){const s={np,h:range(np,()=>[]),q:[],v:'',l:null,sh:[],fu:'',n:[],t:0,w:-1};esDeck().forEach((k,j)=>s.h[j%np].push(k));
    s.h.forEach((h,i)=>{s.h[i]=[];lieTake(s,i,h)});s.t=rnd(np);return s},
  can:(s,i)=>s.t===i,
  act(s,i,a){
    if(a.t==='no'){ // ¡Mentira!: se descubre la última jugada
      if(!s.l)return 0;const {p,k}=s.l,lie=k.some(x=>x[1]!==s.v),who=lie?p:i;
      s.sh=k;s.n=[(lie?'pilla.':'falla.')+i+'.'+p+'.'+s.q.length];
      if(!lie&&!s.h[p].length){s.w=p;return 1}
      const f=lieTake(s,who,s.q);if(f.length)s.n.push('fuera.'+who+'.'+f.join(''));s.q=[];s.l=null;s.v='';
      if(!s.h[who].length){s.w=who;return 1}
      s.t=lie?i:p;return 1}
    if(a.t!=='p'||!Array.isArray(a.l))return 0;const l=[...new Set(a.l)];
    if(l.length!==a.l.length||l.length<1||l.length>4||!l.every(x=>int(x,0,s.h[i].length-1)))return 0;
    if(!s.v&&!(typeof a.v==='string'&&a.v.length===1&&ES.includes(a.v)&&!s.fu.includes(a.v)))return 0;
    if(s.l&&!s.h[s.l.p].length){s.w=s.l.p;s.n=[];return 1}
    if(!s.v)s.v=a.v;const k=l.map(x=>s.h[i][x]);s.h[i]=s.h[i].filter((_,x)=>!l.includes(x));s.q.push(...k);s.l={p:i,k};s.sh=[];s.n=['echa.'+i+'.'+k.length+'.'+s.v];s.t=(i+1)%s.np;return 1},
  auto(s){
    const i=s.t,h=s.h[i];if(s.l&&(!s.h[s.l.p].length||!rnd(4)))return {t:'no'};
    const v=s.v||[...ES].filter(r=>!s.fu.includes(r)).sort((a,b)=>h.filter(k=>k[1]===b).length-h.filter(k=>k[1]===a).length)[0],k=h.flatMap((x,j)=>x[1]===v?[j]:[]);
    return {t:'p',v,l:k.length?k:[rnd(h.length)]}},
  over:s=>s.w>=0?{w:[s.w],r:'cartas'}:null};

/* ---------- Mus: los treses son reyes y los doses, ases ----------
   ph: mus (se habla), desc (descartes), lan (envites) y rd. la: lance 0 a 3; b: envite en curso. */
const mR=k=>'3R'.includes(k[1])?10:'12'.includes(k[1])?1:num(k),mV=k=>Math.min(10,mR(k)>7?10:mR(k));
const mSum=h=>sum(h.map(mV)),JU=[33,34,35,36,37,40,32,31];
function mPar(h){ // [tipo, valor alto, valor bajo]: 3 duples, 2 medias, 1 par
  const c={};h.forEach(k=>c[mR(k)]=(c[mR(k)]||0)+1);const l=Object.keys(c).map(Number).filter(r=>c[r]>1).sort((a,b)=>b-a);
  if(!l.length)return [0,0,0];if(c[l[0]]===4)return [3,l[0],l[0]];if(l.length===2)return [3,l[0],l[1]];return c[l[0]]===3?[2,l[0],0]:[1,l[0],0]}
const lex=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0};
const fromMano=s=>range(s.np,k=>(s.mn+k)%s.np);
const hasJ=(s,i)=>mSum(s.h[i])>30,noJ=s=>s.h.every((_,i)=>!hasJ(s,i));
function lanKey(s,la,i){const r=s.h[i].map(mR).sort((a,b)=>b-a);
  return la===0?r:la===1?r.reverse().map(x=>-x):la===2?mPar(s.h[i]):[hasJ(s,i)?100+JU.indexOf(mSum(s.h[i])):mSum(s.h[i])]}
const lanWin=(s,la)=>fromMano(s).reduce((w,i)=>lex(lanKey(s,la,i),lanKey(s,la,w))>0?i:w); // el empate es de la mano
const inLan=(s,la,i)=>la<2||(la===2?mPar(s.h[i])[0]>0:noJ(s)||hasJ(s,i));
function musLan(s,la){
  for(;la<4;la++){const l=fromMano(s).filter(i=>inLan(s,la,i));
    // Solo hay envites si las dos partes tienen con qué jugar el lance.
    if(l.some(i=>i%2)&&l.some(i=>!(i%2))){s.la=la;s.b={a:0,o:0,by:-1,od:0,q:l};s.t=l[0];return}
    s.re[la]=[l.length?'solo':'nadie',l.length?l[0]%2:-1,0]}
  musEnd(s)}
const musAdd=(s,k,n,w)=>{if(s.sc[0]>=s.go||s.sc[1]>=s.go||!n)return;s.sc[k]=Math.min(s.go,s.sc[k]+n);s.ac.push([w,k,n])};
function musEnd(s){
  const bonus=(la,k)=>sum(range(s.np,i=>i%2!==k||!inLan(s,la,i)?0:la===2?mPar(s.h[i])[0]:noJ(s)?0:mSum(s.h[i])===31?3:2))+(la===3&&noJ(s)?1:0);
  s.re.forEach(([r,k,n],la)=>{if(r==='nadie')return;if(r==='no')return musAdd(s,k,la>1?bonus(la,k):0,la);const w=lanWin(s,la)%2;
    musAdd(s,w,(la<2?r==='paso'?1:n:n+bonus(la,w)),la)});
  s.ph='rd'}
function musDeal(s){s.p=esDeck();s.q=[];s.h=range(s.np,()=>s.p.splice(0,4));s.ph='mus';s.t=s.mn;s.mu=0;s.ds=range(s.np,()=>-1);s.la=-1;s.b=null;s.re=range(4,()=>['',-1,0]);s.ac=[];s.n='';s.od=-1}
G.mus={min:2,max:4,hidden:1,fit:n=>n<4?2:4,seats:'2 o 4',opts:[{k:'go',l:'La partida termina',o:[[20,'A 20 piedras'],[30,'A 30 piedras'],[40,'A 40 piedras']],d:30}],
  init(np,cfg){const s={np,go:cfg.go,mn:rnd(np),rd:1,sc:[0,0]};musDeal(s);return s},
  can:(s,i)=>s.ph==='rd'||(s.ph==='desc'?s.ds[i]<0:s.t===i),
  act(s,i,a){
    if(s.ph==='rd'){if(a.t!=='next')return 0;s.mn=(s.mn+1)%s.np;s.rd++;musDeal(s);return 1}
    if(s.ph==='mus'){
      if(a.t==='mus'){s.n='mus.'+i;if(++s.mu===s.np){s.ph='desc';s.ds=range(s.np,()=>-1);s.t=s.mn}else s.t=(i+1)%s.np;return 1}
      if(a.t!=='no')return 0;s.n='corta.'+i;s.ph='lan';musLan(s,0);return 1}
    if(s.ph==='desc'){
      if(!Array.isArray(a.l)||s.ds[i]>=0)return 0;const l=[...new Set(a.l)];if(!l.length||!l.every(x=>int(x,0,3)))return 0;
      s.q.push(...s.h[i].filter((_,x)=>l.includes(x)));s.h[i]=s.h[i].filter((_,x)=>!l.includes(x));s.ds[i]=l.length;if(s.ds.some(x=>x<0))return 2;
      fromMano(s).forEach(j=>{while(s.h[j].length<4){if(!s.p.length){s.p=mix(s.q);s.q=[]}s.h[j].push(s.p.pop())}});
      s.ph='mus';s.mu=0;s.t=s.mn;s.n='descarte';return 1}
    const b=s.b,k=i%2,la=s.la,done=r=>{s.re[la]=r;musLan(s,la+1)};if(b.q[0]!==i)return 0;
    const rivals=()=>fromMano(s).filter(j=>j%2!==k&&inLan(s,la,j)),raise=(o,od)=>{b.a=b.o;b.o=o;b.od=od;b.by=k;b.q=rivals();s.t=b.q[0]};
    if(a.t==='pa'){if(b.by>=0)return 0;s.n='paso.'+i;b.q.shift();if(b.q.length)s.t=b.q[0];else done(['paso',-1,0]);return 1}
    if(a.t==='en'){if(b.od||!int(a.n,2,s.go))return 0;s.n=(b.by<0?'envido.':'sube.')+i+'.'+a.n;raise(b.o+a.n,0);return 1}
    if(a.t==='or'){if(b.od)return 0;s.n='ordago.'+i;raise(b.o,1);return 1}
    if(b.by<0)return 0;
    if(a.t==='nq'){s.n='noquiero.'+i;b.q.shift();if(b.q.length){s.t=b.q[0];return 1}musAdd(s,b.by,b.a||1,la);if(s.sc[b.by]>=s.go)s.ph='rd';else done(['no',b.by,0]);return 1}
    if(a.t==='qu'){s.n='quiero.'+i;if(b.od){const w=lanWin(s,la)%2;s.od=la;s.sc[w]=s.go;s.ac.push([la,w,0]);s.ph='rd'}else done(['si',-1,b.o]);return 1}
    return 0},
  auto(s){const i=s.t;if(s.ph==='rd')return {t:'next'};if(s.ph==='mus')return {t:rnd(3)?'no':'mus'};
    if(s.ph==='desc'){const j=s.ds.findIndex(x=>x<0),k=s.h[j].flatMap((c,x)=>mR(c)<10?[x]:[]);return {l:k.length?k:[0]}}
    if(s.b.by<0)return rnd(3)?{t:'pa'}:rnd(12)?{t:'en',n:2}:{t:'or'};return s.b.od?{t:lanWin(s,s.la)===i&&rnd(2)?'qu':'nq'}:rnd(6)?{t:rnd(2)?'qu':'nq'}:{t:'en',n:2}},
  over(s){const w=s.sc.findIndex(v=>v>=s.go);return s.ph==='rd'&&w>=0?{w:range(s.np,i=>i).filter(i=>i%2===w),r:s.od>=0?'ordago':'piedras'}:null}};

/* ---------- Póker Texas Hold'em sin límite, con fichas de juego ----------
   ch: fichas; bt: apuesta en la ronda; to: puesto en la mano; fo: retirado; ac: ya ha hablado. */
const pN=k=>FR.indexOf(k[1])+2;
function hand5(c){
  const n=c.map(pN).sort((a,b)=>b-a),ct={};n.forEach(x=>ct[x]=(ct[x]||0)+1);
  const g=Object.keys(ct).map(Number).sort((a,b)=>ct[b]-ct[a]||b-a),fl=c.every(k=>k[0]===c[0][0]);
  let st=g.length===5&&n[0]-n[4]===4?n[0]:0;if(n.join()==='14,5,4,3,2')st=5;
  const t=ct[g[0]],u=ct[g[1]];
  return st&&fl?[8,st]:t===4?[7,...g]:t===3&&u===2?[6,...g]:fl?[5,...n]:st?[4,st]:t===3?[3,...g]:t===2&&u===2?[2,...g]:t===2?[1,...g]:[0,...n]}
function handBest(c){let b=null;const n=c.length;for(let i=0;i<n;i++)for(let j=i+1;j<n||j===i+1&&n===6;j++){const h=n===7?c.filter((_,x)=>x!==i&&x!==j):n===6?c.filter((_,x)=>x!==i):c;const v=hand5(h);if(!b||lex(v,b)>0)b=v;if(n<7)break}return b}
const pLive=s=>range(s.np,i=>i).filter(i=>!s.fo[i]),pNext=(s,i)=>{for(let k=1;k<=s.np;k++){const j=(i+k)%s.np;if(s.in[j])return j}return i};
const blind=s=>s.b0*2**Math.min(12,Math.floor((s.rd-1)/(2*s.np)));
const pay=(s,i,n)=>{n=Math.min(n,s.ch[i]);s.ch[i]-=n;s.bt[i]+=n;s.to[i]+=n};
function pokDeal(s){
  s.in=s.ch.map(c=>c>0?1:0);s.p=deckOf('phdt',FR);s.h=range(s.np,i=>s.in[i]?s.p.splice(0,2):[]);s.c=[];s.fo=s.in.map(x=>1-x);s.ac=range(s.np,()=>0);s.bt=range(s.np,()=>0);s.to=range(s.np,()=>0);
  s.ph='play';s.n='';s.sh=0;s.pu=[];s.hv=[];const b=blind(s),two=s.in.filter(x=>x).length===2,sb=two?s.d:pNext(s,s.d),bb=pNext(s,sb);
  pay(s,sb,b/2);pay(s,bb,b);s.cb=b;s.mr=b;s.sb=sb;s.bb=bb;pokGo(s,bb)}
function pokGo(s,i){
  if(pLive(s).length===1)return pokEnd(s);
  for(let k=1;k<=s.np;k++){const j=(i+k)%s.np;if(!s.fo[j]&&s.ch[j]>0&&(!s.ac[j]||s.bt[j]<s.cb)){
    // Si nadie más puede apostar y ya ha igualado, no hay nada que decidir.
    if(s.bt[j]>=s.cb&&pLive(s).every(x=>x===j||!s.ch[x]))break;s.t=j;return}}
  if(s.c.length===5)return pokEnd(s);
  s.c.push(...s.p.splice(0,s.c.length?1:3));s.bt=s.bt.map(()=>0);s.ac=s.ac.map(()=>0);s.cb=0;s.mr=blind(s);pokGo(s,s.d)}
function pokEnd(s){
  const l=pLive(s);s.pu=range(s.np,()=>0);s.sh=l.length>1?1:0;s.hv=range(s.np,i=>s.sh&&!s.fo[i]?handBest([...s.h[i],...s.c]):[]);
  // Botes: cada nivel de apuesta se reparte entre quienes llegaron a él.
  let prev=0;for(const v of[...new Set(s.to)].filter(x=>x).sort((a,b)=>a-b)){
    const pot=sum(s.to.map(x=>Math.max(0,Math.min(x,v)-prev))),e=l.filter(i=>s.to[i]>=v);prev=v;if(!e.length){s.pu[l.reduce((a,i)=>s.to[i]>s.to[a]?i:a)]+=pot;continue}
    let w=e;if(l.length>1){const m=e.reduce((a,i)=>lex(s.hv[i],s.hv[a])>0?i:a);w=e.filter(i=>!lex(s.hv[i],s.hv[m]))}
    const o=range(s.np,k=>(s.d+1+k)%s.np).filter(i=>w.includes(i)),q=Math.floor(pot/o.length);o.forEach((i,k)=>s.pu[i]+=q+(k<pot-q*o.length?1:0))}
  s.pu.forEach((v,i)=>s.ch[i]+=v);s.ph='rd'}
G.poker={min:2,max:8,hidden:1,opts:[{k:'ch',l:'Fichas para empezar',o:[[500,'500, rápida'],[1000,'1000'],[2000,'2000, larga']],d:500}],
  init(np,cfg){const s={np,b0:20,rd:1,ch:range(np,()=>cfg.ch),d:rnd(np)};pokDeal(s);return s},
  can:(s,i)=>s.ph==='rd'||s.t===i,
  act(s,i,a){
    if(s.ph==='rd'){if(a.t!=='next')return 0;s.rd++;s.in=s.ch.map(c=>c>0?1:0);s.d=pNext(s,s.d);pokDeal(s);return 1}
    if(a.t==='f'){s.fo[i]=1;s.n='retira.'+i}
    else if(a.t==='c'){const n=Math.min(s.cb-s.bt[i],s.ch[i]);pay(s,i,n);s.n=!n?'pasa.'+i:s.ch[i]?'iguala.'+i+'.'+n:'todo.'+i+'.'+s.bt[i]}
    else if(a.t==='r'){
      const top=s.bt[i]+s.ch[i];if(s.ac[i]||!int(a.n,s.cb+1,top)||a.n<s.cb+s.mr&&a.n!==top)return 0;
      // Un resto más corto que la subida mínima no deja volver a subir a quien ya habló.
      if(a.n-s.cb>=s.mr){s.mr=a.n-s.cb;s.ac=s.ac.map(()=>0)}pay(s,i,a.n-s.bt[i]);s.cb=a.n;s.n=(s.ch[i]?'sube.':'todo.')+i+'.'+a.n}
    else return 0;
    s.ac[i]=1;pokGo(s,i);return 1},
  auto(s){if(s.ph==='rd')return {t:'next'};return {t:s.cb>s.bt[s.t]?'f':'c'}},
  over(s){const l=s.ch.flatMap((c,i)=>c>0?[i]:[]);return s.ph==='rd'&&l.length===1?{w:l,r:'fichasp'}:null}};

/* ---------- El burro: cuatro iguales y mano al centro ----------
   ph: pl (todos pasan una carta a la vez), bu (alguien ha dicho burro) y rd. b: letras; c: carta elegida; o: orden de manos. */
const four=h=>h.length===4&&h.every(k=>k[1]===h[0][1]),burIn=s=>range(s.np,i=>i).filter(i=>s.b[i]<5);
function burDeal(s){
  const l=burIn(s);do{const d=deckOf('oceb',mix([...ES]).slice(0,l.length));s.h=range(s.np,i=>l.includes(i)?d.splice(0,4):[])}while(s.h.some(four));
  s.c=range(s.np,()=>-1);s.o=[];s.lo=-1;s.ph='pl';s.n=''}
function burLoses(s,i,why){s.b[i]++;s.lo=i;s.n=why+'.'+i;s.ph='rd'}
G.burro={min:3,max:8,hidden:1,online:1,opts:[{k:'go',l:'La partida termina',o:[[1,'Con el primer burro'],[2,'Cuando solo quede uno']],d:1}],
  init(np,cfg){const s={np,go:cfg.go,rd:1,b:range(np,()=>0)};burDeal(s);return s},
  can:(s,i)=>s.ph==='rd'||s.b[i]<5&&(s.ph==='bu'?!s.o.includes(i):s.c[i]<0),
  act(s,i,a){
    if(s.ph==='rd'){if(a.t!=='next')return 0;s.rd++;burDeal(s);return 1}
    const l=burIn(s);if(!l.includes(i))return 0;
    if(a.t==='b'){
      if(s.o.includes(i))return 0;
      if(s.ph==='pl'&&!four(s.h[i])){burLoses(s,i,'falso');return 1}
      const first=!s.o.length;s.o.push(i);if(first){s.ph='bu';s.n='burro.'+i}
      if(s.o.length>=l.length-1){burLoses(s,l.find(x=>!s.o.includes(x)),'tarde');return 1}
      return first?1:2}
    if(s.ph!=='pl'||a.t!=='p'||s.c[i]>=0||!int(a.i,0,3))return 0;
    s.c[i]=a.i;if(l.some(x=>s.c[x]<0))return 2;
    const out=l.map(x=>s.h[x][s.c[x]]);l.forEach((x,j)=>{s.h[x]=s.h[x].filter((_,y)=>y!==s.c[x]);s.h[x].push(out[(j+l.length-1)%l.length])});
    s.c=range(s.np,()=>-1);s.n='pasan';return 1},
  auto(s){
    if(s.ph==='rd')return {t:'next'};const i=range(s.np,x=>x).find(x=>G.burro.can(s,x)),h=s.h[i];if(s.ph==='bu'||four(h))return {t:'b'};
    const v=h.map(k=>h.filter(x=>x[1]===k[1]).length+rnd(10)/9);return {t:'p',i:v.indexOf(Math.min(...v))}},
  over(s){
    if(s.ph!=='rd')return null;const l=burIn(s);if(s.go===1&&l.length<s.np)return {w:l,r:'burro'};return l.length===1?{w:l,r:'ultimo'}:null}};

Object.assign(R,{four,ES,FR,num,trickMoves,swapCard,sings,winning,tPts,team,seats,escSets,melds,canClose,cinMoves,val7,valB,bVal,bTop,BETS,mPar,mSum,mR,hasJ,noJ,inLan,lanWin,blind,handBest,hand5,cartaSeats:seats});
}
