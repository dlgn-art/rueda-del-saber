// Isla nueva: colonizar una isla de hexágonos con caminos, aldeas y ciudades. Primero las reglas y después la pantalla.
{
const R=window.JUEGOS_R,{G,range,mix,rnd}=R,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,sum=a=>a.reduce((x,y)=>x+y,0);
/* ---------- Geometría: 19 hexágonos de lado 1, con 54 cruces y 72 lados ---------- */
const HX=[],VX=[],ED=[],HV=[],VE=[],VH=[];
{
  const key={},ek={},near=v=>Math.round(v*100)/100;
  for(let r=-2;r<=2;r++)for(let q=-2;q<=2;q++)if(Math.abs(q+r)<=2)HX.push([near(Math.sqrt(3)*(q+r/2)),near(1.5*r)]);
  HX.forEach(([x,y],h)=>{
    HV[h]=range(6,k=>{const a=Math.PI/3*k-Math.PI/2,p=[near(x+Math.cos(a)),near(y+Math.sin(a))],t=p.map(z=>Math.round(z*10)).join();if(!(t in key)){key[t]=VX.length;VX.push(p);VH.push([])}VH[key[t]].push(h);return key[t]});
    HV[h].forEach((a,k)=>{const b=HV[h][(k+1)%6],t=Math.min(a,b)+','+Math.max(a,b);if(!(t in ek)){ek[t]=ED.length;ED.push([a,b,h,1])}else ED[ek[t]][3]++})});
  VX.forEach((_,v)=>VE.push(ED.flatMap(([a,b],e)=>a===v||b===v?[e]:[])));
}
const other=(e,v)=>ED[e][0]===v?ED[e][1]:ED[e][0],nbr=v=>VE[v].map(e=>other(e,v));
// Puertos: nueve lados de la costa, en orden alrededor de la isla y sin tocarse
const PORT=(()=>{const c=ED.flatMap(([a,b,,n],e)=>n===1?[[Math.atan2((VX[a][1]+VX[b][1])/2,(VX[a][0]+VX[b][0])/2),e]]:[]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);return [0,3,7,10,13,17,20,23,27].map(i=>c[i])})();
const HN=HX.map(([x,y])=>HX.flatMap(([a,b],j)=>{const d=Math.hypot(a-x,b-y);return d>.1&&d<1.8?[j]:[]}));

/* ---------- Reglas ----------
   Materias: 0 madera, 1 arcilla, 2 lana, 3 trigo, 4 piedra. Cartas de fortuna: 0 guardia, 1 punto, 2 caminos, 3 cosecha, 4 monopolio.
   hx, nu, po: materia, número y tipo de puerto; ro: bandido; v: cruces (0 libre, 1 + jugador aldea, 11 + jugador ciudad); e: caminos (1 + jugador).
   ph: ini (colocación), tir (tirar), des (descartar), lad (mover el bandido), rob (a quién), jue (jugar) y of (oferta en curso). */
const COST={c:[1,1,0,0,0],a:[1,1,1,1,0],u:[0,0,0,2,3],f:[0,0,1,1,1]},MAX={c:15,a:5,u:4};
const own=(s,v)=>s.v[v]?(s.v[v]-1)%10:-1,city=(s,v)=>s.v[v]>10;
const pay=(h,c)=>c.every((n,r)=>h[r]>=n),move=(s,i,c,k)=>c.forEach((n,r)=>{s.h[i][r]+=k*n;s.bk[r]-=k*n});
const count=(s,i,k)=>k==='c'?s.e.filter(x=>x===i+1).length:s.v.filter(x=>x===(k==='a'?1:11)+i).length;
const freeV=(s,v)=>!s.v[v]&&nbr(v).every(x=>!s.v[x]);
const roadOk=(s,i,e)=>!s.e[e]&&ED[e].slice(0,2).some(v=>own(s,v)===i||own(s,v)<0&&VE[v].some(x=>s.e[x]===i+1));
const roadAt=(s,v)=>VE[v].filter(e=>!s.e[e]);
function spots(s,i,k){ // sitios donde se puede construir, sin mirar si se puede pagar
  if(count(s,i,k)>=MAX[k])return [];
  if(k==='c')return range(72,e=>e).filter(e=>roadOk(s,i,e));
  if(k==='u')return range(54,v=>v).filter(v=>s.v[v]===i+1);
  return range(54,v=>v).filter(v=>freeV(s,v)&&VE[v].some(e=>s.e[e]===i+1))}
function longest(s,i){ // camino seguido más largo; las aldeas ajenas lo cortan
  let m=0;const used=new Set(),go=(v,n)=>{if(n>m)m=n;if(n&&own(s,v)>=0&&own(s,v)!==i)return;for(const e of VE[v])if(s.e[e]===i+1&&!used.has(e)){used.add(e);go(other(e,v),n+1);used.delete(e)}};
  for(let v=0;v<54;v++)if(VE[v].some(e=>s.e[e]===i+1))go(v,0);return m}
function roads(s){
  s.rl=range(s.np,i=>longest(s,i));const m=Math.max(...s.rl),w=range(s.np,i=>i).filter(i=>s.rl[i]===m);
  if(m<5)s.lr=-1;else if(!w.includes(s.lr))s.lr=w.length===1?w[0]:-1}
const shown=(s,i)=>s.v.reduce((a,x)=>a+(x===i+1?1:x===i+11?2:0),0)+(s.lr===i?2:0)+(s.la===i?2:0),score=(s,i)=>shown(s,i)+s.dv[i][1];
const rates=(s,i)=>{const g=PORT.some((e,j)=>s.po[j]===5&&ED[e].slice(0,2).some(v=>own(s,v)===i));return range(5,r=>PORT.some((e,j)=>s.po[j]===r&&ED[e].slice(0,2).some(v=>own(s,v)===i))?2:g?3:4)};
const five=a=>Array.isArray(a)&&a.length===5&&a.every(n=>int(n,0,19));
const bankOk=(s,i,d,q)=>{const k=rates(s,i);return sum(q)>0&&d.every((n,r)=>n%k[r]===0&&!(n&&q[r]))&&sum(d.map((n,r)=>n/k[r]))===sum(q)&&pay(s.h[i],d)&&pay(s.bk,q)};
const swapOk=(d,q)=>five(d)&&five(q)&&sum(d)>0&&sum(q)>0&&d.every((n,r)=>!(n&&q[r]));
function produce(s,n){
  const g=range(s.np,()=>[0,0,0,0,0]);s.nu.forEach((x,h)=>{if(x===n&&h!==s.ro)HV[h].forEach(v=>{if(s.v[v])g[own(s,v)][s.hx[h]]+=city(s,v)?2:1})});
  range(5,r=>{const w=range(s.np,i=>i).filter(i=>g[i][r]),t=sum(w.map(i=>g[i][r]));if(t>s.bk[r])w.forEach(i=>g[i][r]=w.length===1?s.bk[r]:0)});
  g.forEach((c,i)=>move(s,i,c,1));s.g=g}
function steal(s,j){const l=s.h[j].flatMap((n,r)=>range(n,()=>r));if(l.length){const r=l[rnd(l.length)];s.h[j][r]--;s.h[s.t][r]++;s.n=`quita.${s.t}.${j}`}s.ph=s.rt}
const victims=s=>[...new Set(HV[s.ro].map(v=>own(s,v)))].filter(i=>i>=0&&i!==s.t&&sum(s.h[i]));
function newTurn(s,t){s.t=t;s.tn++;s.ph='tir';s.pd=0;s.gr=0;s.of=[];s.nv=[0,0,0,0,0]}
function lay(){ // reparto de la isla: los seises y los ochos no se tocan
  const hx=mix([...'0000111222233334445'].map(Number));let nu;
  do{const p=mix([2,3,3,4,4,5,5,6,6,8,8,9,9,10,10,11,11,12]);nu=hx.map(x=>x===5?0:p.pop())}while(nu.some((n,h)=>(n===6||n===8)&&HN[h].some(j=>nu[j]===6||nu[j]===8)));
  return {hx,nu,po:mix([0,1,2,3,4,5,5,5,5]),ro:hx.indexOf(5)}}
G.isla={min:2,max:4,hidden:1,opts:[{k:'go',l:'Puntos para ganar',o:[[8,'8, corta'],[10,'10'],[12,'12, larga']],d:10}],
  init(np,cfg,local){return {np,lc:local?1:0,go:cfg.go,...lay(),v:range(54,()=>0),e:range(72,()=>0),h:range(np,()=>[0,0,0,0,0]),bk:[19,19,19,19,19],
    d:mix([...'0000000000000011111223344'].map(Number)),dv:range(np,()=>[0,0,0,0,0]),nv:[0,0,0,0,0],kn:range(np,()=>0),rl:range(np,()=>0),lr:-1,la:-1,
    ph:'ini',rt:'jue',st:rnd(np),t:0,tn:0,q:0,lv:-1,dd:[],pd:0,gr:0,ds:range(np,()=>0),of:[],oq:[],re:[],g:[],ls:'',n:''}},
  can(s,i){const t=s.ph==='ini'?iniSeat(s):s.t;return s.ph==='des'?s.ds[i]>0:s.ph==='of'?i===t||!s.lc&&s.re[i]<0:i===t},
  act(s,i,a){
    const me=s.ph==='ini'?iniSeat(s):s.t;
    if(s.ph==='des'){
      if(!five(a.c)||sum(a.c)!==s.ds[i]||!pay(s.h[i],a.c))return 0;move(s,i,a.c,-1);s.ds[i]=0;if(s.ds.some(x=>x))return 2;s.ph='lad';s.n='descartan';return 1}
    if(s.ph==='of'){
      if(i!==me){if(a.t!=='re'||s.re[i]>=0)return 0;s.re[i]=a.v&&pay(s.h[i],s.oq)?1:0;if(range(s.np,x=>x).every(x=>x===me||s.re[x]===0)){s.ph='jue';s.n='nadie';return 1}return 2}
      if(a.t==='an'){s.ph='jue';s.n='';return 1}
      if(a.t!=='ci'||!int(a.i,0,s.np-1)||a.i===me||!(s.lc||s.re[a.i]===1)||!pay(s.h[me],s.of)||!pay(s.h[a.i],s.oq))return 0;
      move(s,me,s.of,-1);move(s,a.i,s.of,1);move(s,a.i,s.oq,-1);move(s,me,s.oq,1);s.ph='jue';s.n=`trato.${me}.${a.i}`;return 1}
    if(i!==me)return 0;
    if(s.ph==='ini'){
      if(s.lv<0){if(a.t!=='a'||!int(a.i,0,53)||!freeV(s,a.i))return 0;s.v[a.i]=i+1;s.lv=a.i;s.ls='v'+a.i;return 1}
      if(a.t!=='c'||!roadAt(s,s.lv).includes(a.i))return 0;s.e[a.i]=i+1;s.ls='e'+a.i;
      if(s.q>=s.np){const c=[0,0,0,0,0];VH[s.lv].forEach(h=>{if(s.hx[h]<5)c[s.hx[h]]++});move(s,i,c,1)}
      s.lv=-1;if(++s.q===s.np*2){roads(s);newTurn(s,s.st)}return 1}
    if(s.ph==='lad'){
      if(a.t!=='l'||!int(a.i,0,18)||a.i===s.ro)return 0;s.ro=a.i;const l=victims(s);if(!l.length){s.n='bandido.'+i;s.ph=s.rt}else if(l.length===1)steal(s,l[0]);else s.ph='rob';return 1}
    if(s.ph==='rob'){if(a.t!=='q'||!victims(s).includes(a.i))return 0;steal(s,a.i);return 1}
    const play=k=>!s.pd&&s.dv[i][k]-s.nv[k]>0,used=k=>{s.dv[i][k]--;s.pd=1};
    if(a.t==='g'){ // guardia: también antes de tirar
      if(!play(0))return 0;used(0);s.kn[i]++;if(s.kn[i]>=3&&(s.la<0||s.kn[i]>s.kn[s.la]))s.la=i;s.rt=s.ph;s.ph='lad';s.n='guardia.'+i;return 1}
    if(s.ph==='tir'){
      if(a.t!=='d')return 0;s.dd=[rnd(6)+1,rnd(6)+1];const n=s.dd[0]+s.dd[1];s.n=`dado.${i}.${n}`;s.g=[];s.rt='jue';
      if(n!==7){produce(s,n);s.ph='jue';return 1}
      s.ds=s.h.map(h=>sum(h)>7?sum(h)>>1:0);s.ph=s.ds.some(x=>x)?'des':'lad';return 1}
    if(a.t==='f'){ // comprar carta de fortuna
      if(!s.d.length||!pay(s.h[i],COST.f))return 0;move(s,i,COST.f,-1);const k=s.d.pop();s.dv[i][k]++;s.nv[k]++;s.n='fortuna.'+i;return 1}
    if(a.t==='c'||a.t==='a'||a.t==='u'){
      const fr=a.t==='c'&&s.gr>0;if(!fr&&!pay(s.h[i],COST[a.t])||!spots(s,i,a.t).includes(a.i))return 0;
      if(fr)s.gr--;else move(s,i,COST[a.t],-1);
      if(a.t==='c')s.e[a.i]=i+1;else s.v[a.i]=(a.t==='u'?11:1)+i;roads(s);if(s.gr&&!spots(s,i,'c').length)s.gr=0;
      s.ls=(a.t==='c'?'e':'v')+a.i;s.n=`hace.${i}.${a.t}`;return 1}
    if(a.t==='ca'){if(!play(2)||!spots(s,i,'c').length)return 0;used(2);s.gr=Math.min(2,MAX.c-count(s,i,'c'));s.n='caminos.'+i;return 1}
    if(a.t==='co'){if(!play(3)||!five(a.c)||sum(a.c)!==2||!pay(s.bk,a.c))return 0;used(3);move(s,i,a.c,1);s.n='cosecha.'+i;return 1}
    if(a.t==='mo'){
      if(!play(4)||!int(a.r,0,4))return 0;used(4);let t=0;s.h.forEach((h,j)=>{if(j!==i){t+=h[a.r];h[a.r]=0}});s.h[i][a.r]+=t;s.n=`monopolio.${i}.${a.r}.${t}`;return 1}
    if(a.t==='b'){if(!five(a.d)||!five(a.q)||!bankOk(s,i,a.d,a.q))return 0;move(s,i,a.d,-1);move(s,i,a.q,1);s.n='banco.'+i;return 1}
    if(a.t==='of'){if(!swapOk(a.d,a.q)||!pay(s.h[i],a.d))return 0;s.of=a.d.slice();s.oq=a.q.slice();s.re=range(s.np,x=>x===i?2:sum(s.h[x])?-1:0);if(!s.lc&&!s.re.includes(-1))return 0;s.ph='of';s.n='';return 1}
    if(a.t==='fi'){newTurn(s,(i+1)%s.np);s.n='';return 1}
    return 0},
  auto(s,i=range(s.np,x=>x).find(x=>G.isla.can(s,x))){
    const any=l=>l[rnd(l.length)];
    if(s.ph==='des'){const c=[0,0,0,0,0],h=s.h[i].slice();for(let k=0;k<s.ds[i];k++){const r=any(range(5,x=>x).filter(x=>h[x]));h[r]--;c[r]++}return {t:'ds',c}}
    if(s.ph==='of')return i===s.t?{t:'an'}:{t:'re',v:0};
    if(s.ph==='ini')return s.lv<0?{t:'a',i:range(54,v=>v).filter(v=>freeV(s,v)).map(v=>[sum(VH[v].map(h=>s.nu[h]?6-Math.abs(7-s.nu[h]):0))+rnd(3),v]).sort((a,b)=>b[0]-a[0])[0][1]}:{t:'c',i:any(roadAt(s,s.lv))};
    if(s.ph==='lad'){const l=range(19,h=>h).filter(h=>h!==s.ro),k=l.filter(h=>HV[h].every(v=>own(s,v)!==i)&&HV[h].some(v=>s.v[v]));return {t:'l',i:any(k.length?k:l)}}
    if(s.ph==='rob')return {t:'q',i:any(victims(s))};
    return {t:s.ph==='tir'?'d':'fi'}},
  over(s){return s.ph!=='ini'&&score(s,s.t)>=s.go?{w:[s.t],r:'puntosv'}:null}};
const iniSeat=s=>(s.st+(s.q<s.np?s.q:2*s.np-1-s.q))%s.np;
Object.assign(R,{isHX:HX,isVX:VX,isED:ED,isHV:HV,isVH:VH,isVE:VE,isPORT:PORT,isCOST:COST,isSpots:spots,isRates:rates,isScore:score,isShown:shown,isBank:bankOk,isSwap:swapOk,isPay:pay,isFree:freeV,isRoadAt:roadAt,isVictims:victims,isLong:longest,isSeat:iniSeat,isOwn:own});

/* ---------- Pantalla ---------- */
window.ISLA=({R,esc,range,PCOL,th,pl,list,acts,tab})=>{
const {isHX:HX,isVX:VX,isED:ED,isHV:HV,isPORT:PORT,isCOST:COST,isSpots:spots,isPay:pay,isOwn:own}=R,sum=a=>a.reduce((x,y)=>x+y,0);
const MAT=[['madera','#2f7a45'],['arcilla','#c2623a'],['lana','#8fbf4d'],['trigo','#e3ae2b'],['piedra','#7f8996'],['desierto','#dcc793']];
const IC=[ // dibujos de 24 por 24 centrados en 0,0
 '<path d="M0-11L7-1H4L9 7H-9L-4-1H-7z" fill="#1c5a30"/><path d="M-1.500 7h3v4h-3z" fill="#6b4423"/>',
 '<g fill="#8e3b1c" stroke="#f0c9b4" stroke-width="1"><path d="M-10-7H0V-1H-10zM0-7H10V-1H0zM-10 5H-5V-1H-10zM-5-1H5V5H-5zM5-1H10V5H5z"/></g>',
 '<path d="M-7 6v4M4 6v4" stroke="#3a3a3a" stroke-width="2.200" stroke-linecap="round"/><path d="M-9 1a4 4 0 0 1 2-6a5 5 0 0 1 8-2a4.500 4.500 0 0 1 6 4a4.500 4.500 0 0 1-3 8H-5a4 4 0 0 1-4-4z" fill="#fffdf6" stroke="#8a8a80" stroke-width=".8"/><path d="M6-5c4-1 6 1 5 4c-1 2-4 2-5 0z" fill="#3a3a3a"/>',
 '<path d="M0 11V-6" stroke="#8a5a00" stroke-width="1.800"/><g fill="#fff0b8" stroke="#8a5a00" stroke-width=".8"><ellipse cy="-8" rx="2.400" ry="3.600"/><ellipse cx="-4" cy="-4" rx="2.200" ry="3.600" transform="rotate(-35 -4 -4)"/><ellipse cx="4" cy="-4" rx="2.200" ry="3.600" transform="rotate(35 4 -4)"/><ellipse cx="-4" cy="2" rx="2.200" ry="3.600" transform="rotate(-35 -4 2)"/><ellipse cx="4" cy="2" rx="2.200" ry="3.600" transform="rotate(35 4 2)"/></g>',
 '<path d="M-11 8L-4-6L0 0L4-9L11 8z" fill="#4d5662"/><path d="M4-9L7-2L4-3L1.500-2.500zM-4-6L-2-3L-5.500-3z" fill="#fff"/>',
 '<path d="M-9 7c4-5 8-5 12-1M-2 7c3-4 7-4 11-1" stroke="#a88a4a" stroke-width="1.800" fill="none" stroke-linecap="round"/><path d="M-3 1v-9M-3-3h-4v-3M-3-1h4v-4" stroke="#4d8a4a" stroke-width="2.400" fill="none" stroke-linecap="round"/>'];
const ic=r=>`<svg class="iic" viewBox="-12 -12 24 24" aria-hidden="true">${IC[r]}</svg>`,mats=c=>c.flatMap((n,r)=>n?[`<span class="imt" style="--m:${MAT[r][1]}">${ic(r)}<b>${n}</b><span class="ivh"> de ${MAT[r][0]}</span></span>`]:[]).join('');
const words=c=>list(c.flatMap((n,r)=>n?[`${n} de ${MAT[r][0]}`]:[]));
const FOR=[['Guardia','Mueve el bandido y roba una carta. Con tres guardias tienes el mayor ejército.'],['Punto','Vale un punto. Los demás no lo ven hasta el final.'],['Caminos','Construye dos caminos gratis.'],['Cosecha','Coge dos materias del banco.'],['Monopolio','Di una materia: todos te dan las que tengan.']];
const BLD={c:'Camino',a:'Aldea',u:'Ciudad',f:'Carta de fortuna'};
const house='M-.17.15V-.05L0-.2L.17-.05V.15z',town='M-.26.17V-.1L-.12-.24L.02-.1V-.02H.26V.17z';
const die=n=>`<svg class="idie" viewBox="0 0 30 30" role="img" aria-label="${n}"><rect x="1" y="1" width="28" height="28" rx="6" fill="#fffdf6" stroke="#0003"/>${{1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[n].map(k=>`<circle cx="${8+k%3*7}" cy="${8+(k/3|0)*7}" r="2.600" fill="#1d211f"/>`).join('')}</svg>`;
const hexPts=(x,y,r)=>range(6,k=>{const a=Math.PI/3*k-Math.PI/2;return `${(x+r*Math.cos(a)).toFixed(3)},${(y+r*Math.sin(a)).toFixed(3)}`}).join(' ');
function board(s,o,col){ // o: sitios que se pueden tocar {v:[…], e:[…], h:[…]}
  const line=(e,k)=>{const [a,b]=ED[e],[x1,y1]=VX[a],[x2,y2]=VX[b],t=.17;return `x1="${x1+(x2-x1)*t}" y1="${y1+(y2-y1)*t}" x2="${x2-(x2-x1)*t}" y2="${y2-(y2-y1)*t}" ${k}`};
  let z=`<svg class="isl" viewBox="-4.950 -4.620 9.900 9.240" role="group" aria-label="Isla"><rect x="-5.200" y="-4.900" width="10.400" height="9.800" rx=".5" fill="#2f7fa3"/><polygon points="${hexPts(0,0,4.950).split(' ').map(p=>{const [x,y]=p.split(',');return `${y},${x}`}).join(' ')}" fill="#4a9bbd"/>`;
  PORT.forEach((e,j)=>{const [a,b,h]=ED[e],mx=(VX[a][0]+VX[b][0])/2,my=(VX[a][1]+VX[b][1])/2,dx=mx-HX[h][0],dy=my-HX[h][1],d=Math.hypot(dx,dy),x=mx+dx/d*.42,y=my+dy/d*.42,t=s.po[j];
    z+=`<g stroke="#f3e2ba" stroke-width=".07" stroke-dasharray=".1 .06"><path d="M${x} ${y}L${VX[a]}M${x} ${y}L${VX[b]}"/></g><circle cx="${x}" cy="${y}" r=".33" fill="${t===5?'#fffdf6':MAT[t][1]}" stroke="#f3e2ba" stroke-width=".05"/>${t===5?`<text x="${x}" y="${y+.09}" class="itx" font-size=".26">3:1</text>`:`<g transform="translate(${x} ${y-.07}) scale(.016)">${IC[t]}</g><text x="${x}" y="${y+.27}" class="itx" font-size=".19" fill="#fff">2:1</text>`}`});
  HX.forEach(([x,y],h)=>{const n=s.nu[h],t=s.hx[h],hot=n===6||n===8;
    z+=`<polygon points="${hexPts(x,y,.97)}" fill="${MAT[t][1]}" stroke="#f3e2ba" stroke-width=".06"/><g transform="translate(${x} ${y-(n?.4:.1)}) scale(${n?.031:.045})">${IC[t]}</g>`+(n?`<circle cx="${x}" cy="${y+.3}" r=".32" fill="#fffaea" stroke="#0003" stroke-width=".02"/><text x="${x}" y="${y+.37}" class="itx" font-size=".36" fill="${hot?'#b3261e':'#1d211f'}">${n}</text><g fill="${hot?'#b3261e':'#1d211f'}">${range(6-Math.abs(7-n),k=>`<circle cx="${x+(k-(5-Math.abs(7-n))/2)*.075}" cy="${y+.5}" r=".025"/>`).join('')}</g>`:'');
    if(h===s.ro)z+=`<g transform="translate(${x+(n?.5:.45)} ${y+.12})"><path d="M-.2.34c-.02-.3.06-.38.12-.42a.17.17 0 1 1 .16 0c.06.04.14.12.12.42z" fill="#1d211f" stroke="#fff" stroke-width=".04"/></g>`});
  s.e.forEach((o,e)=>{if(o)z+=`<line ${line(e,'stroke="#fffdf6" stroke-width=".21" stroke-linecap="round"')}/><line ${line(e,`stroke="${col(o-1)}" stroke-width=".14" stroke-linecap="round"`)}/>`});
  s.v.forEach((o,v)=>{if(o)z+=`<path d="${o>10?town:house}" transform="translate(${VX[v]}) scale(1.150)" fill="${col(own(s,v))}" stroke="#fffdf6" stroke-width=".05" stroke-linejoin="round"/>`});
  const m=/^([ve])(\d+)$/.exec(s.ls);if(m){const [x,y]=m[1]==='v'?VX[m[2]]:[0,1].map(k=>(VX[ED[m[2]][0]][k]+VX[ED[m[2]][1]][k])/2);z+=`<circle cx="${x}" cy="${y}" r=".36" fill="none" stroke="#f4c21f" stroke-width=".05" stroke-dasharray=".12 .08"/>`}
  const at=(k,i,shape,t)=>`<g class="sp" data-k="${k}" data-i="${i}" role="button" tabindex="0" aria-label="${t} ${i+1}">${shape}</g>`;
  (o.h||[]).forEach(h=>z+=at('l',h,`<polygon points="${hexPts(...HX[h],.8)}" class="sh"/>`,'Mover el bandido al hexágono'));
  (o.e||[]).forEach(e=>z+=at('c',e,`<line ${line(e,'class="se"')}/><line ${line(e,'class="hit"')}/>`,'Camino'));
  (o.v||[]).forEach(v=>z+=at(o.k,v,`<circle cx="${VX[v][0]}" cy="${VX[v][1]}" r=".2" class="sv"/><circle cx="${VX[v][0]}" cy="${VX[v][1]}" r=".42" class="hit" stroke="none"/>`,BLD[o.k]));
  return z+'</svg>'}
const step=(k,r,n,max)=>`<span class="ist"><button data-s="${k}.${r}.-1" ${n>0?'':'disabled'} aria-label="Quitar ${MAT[r][0]}">−</button><b>${n}</b><button data-s="${k}.${r}.1" ${n<max?'':'disabled'} aria-label="Añadir ${MAT[r][0]}">+</button></span>`;
const U={isla:{n:'Isla nueva',time:'60 min',d:'Construye caminos, aldeas y ciudades, y cambia materias con los demás.',col:(s,i)=>PCOL[i],hl:(s,i)=>R.G.isla.can(s,i),
  lock:s=>s.ph!=='ini',eye:s=>s.tn,
  rules:['Al empezar, cada persona pone dos aldeas con un camino. La segunda aldea da las primeras materias.','En tu turno tiras los dados. Cada hexágono con ese número da una materia por cada <b>aldea</b> que lo toque y dos por cada <b>ciudad</b>.','Después puedes construir, comprar cartas de fortuna y comerciar. Dos aldeas no pueden estar en cruces vecinos.','<b>Costes:</b> camino, madera y arcilla. Aldea, madera, arcilla, lana y trigo. Ciudad, 2 de trigo y 3 de piedra sobre una aldea tuya. Carta de fortuna, lana, trigo y piedra.','<b>Comercio:</b> con los demás, lo que acordéis. Con el banco, 4 iguales por 1. Con una aldea en un puerto, 3 por 1 o 2 por 1.','Si sale un <b>7</b>, quien tenga más de siete cartas descarta la mitad. Quien ha tirado mueve al bandido y roba una carta a alguien de ese hexágono, que deja de producir.','<b>Cartas de fortuna:</b> una por turno y nunca en el turno en que la compras. La guardia se puede jugar antes de tirar.','<b>Puntos:</b> aldea 1, ciudad 2, camino más largo (desde 5 seguidos) 2, mayor ejército (desde 3 guardias) 2 y algunas cartas de fortuna 1.','Gana quien llega a los puntos acordados en su turno.'],
  stat:(s,i)=>[pl(R.isShown(s,i),'punto','puntos'),pl(sum(s.h[i]),'carta','cartas'),...(sum(s.dv[i])?[`${sum(s.dv[i])} de fortuna`]:[]),...(s.kn[i]?[pl(s.kn[i],'guardia','guardias')]:[]),...(s.la===i?['mayor ejército']:[]),...(s.lr===i?[`camino más largo (${s.rl[i]})`]:[])].join(' · '),
  who:(s,c)=>c.end?'':s.ph==='des'?'Toca descartar':s.ph==='of'?c.me===s.t?s.lc?'Cierra el trato':'Esperando respuestas':c.me>=0&&s.re[c.me]<0?`${c.n(s.t)} te ofrece un trato`:`${c.n(s.t)} ofrece un trato`:'',
  note:(s,c)=>{const [k,a,b,d]=s.n.split('.'),A=c.n(a);return {dado:`${A} saca un ${b}.`,descartan:'Ya han descartado.',nadie:'Nadie acepta el trato.',trato:`${A} y ${c.n(b)} hacen un trato.`,bandido:`${A} mueve al bandido.`,quita:`${A} roba una carta a ${c.n(b)}.`,guardia:`${A} juega una guardia.`,fortuna:`${A} compra una carta de fortuna.`,hace:`${A} construye ${{c:'un camino',a:'una aldea',u:'una ciudad'}[b]}.`,caminos:`${A} construye dos caminos gratis.`,cosecha:`${A} coge dos materias del banco.`,monopolio:k==='monopolio'?`${A} se queda con toda la ${MAT[b][0]==='trigo'?'cosecha de trigo':MAT[b][0]}: ${d}.`:'',banco:`${A} cambia con el banco.`}[k]||''},
  hint:c=>{const s=c.s;return s.ph==='ini'?s.lv<0?`Pon tu ${s.q<s.np?'primera':'segunda'} aldea.`:'Pon un camino junto a la aldea.':s.ph==='lad'?'Toca el hexágono al que va el bandido.':s.ph==='des'?`Tienes que descartar ${s.ds[c.me]}.`:s.gr&&s.ph==='jue'?`Te ${s.gr>1?'quedan dos caminos':'queda un camino'} gratis.`:''},
  paint(E,c){
    const {s,me,ui}=c,h=me>=0?s.h[me]:[0,0,0,0,0],on=c.can,P=c.panel,add=x=>P.insertAdjacentHTML('beforeend',x),again=()=>c.again();let o={};
    if(on){
      if(s.ph==='ini')o=s.lv<0?{k:'a',v:range(54,v=>v).filter(v=>R.isFree(s,v))}:{e:R.isRoadAt(s,s.lv)};
      else if(s.ph==='lad')o={h:range(19,x=>x).filter(x=>x!==s.ro)};
      else if(s.ph==='jue'){const m=s.gr?'c':ui.m;if(m==='c')o={e:spots(s,me,'c')};else if(m)o={k:m,v:spots(s,me,m)}}}
    const got=s.n.startsWith('dado')&&s.g.length?s.g.flatMap((g,i)=>sum(g)?[`<li><b>${esc(c.n(i))}</b> ${mats(g)}</li>`]:[]).join(''):'';
    E.innerHTML=`${board(s,o,i=>PCOL[i])}<div class="iinf">${s.dd.length&&s.ph!=='tir'?`<span class="idd">${s.dd.map(die).join('')}</span>`:''}${got?`<ul>${got}</ul>`:s.n.startsWith('dado')&&s.g.length?'<p>Nadie recibe nada.</p>':''}</div>
      ${me>=0&&s.ph!=='ini'?`<div class="ihan" aria-label="Tus materias">${range(5,r=>`<span style="--m:${MAT[r][1]}" class="${h[r]?'':'no'}">${ic(r)}<b>${h[r]}</b><small>${MAT[r][0]}</small></span>`).join('')}</div>`:''}`;
    E.querySelectorAll('.sp').forEach(b=>{const go=()=>{ui.m='';c.send({t:b.dataset.k,i:+b.dataset.i})};b.onclick=go;b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
    const bind=(get,fn)=>P.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const [k,r,d]=b.dataset.s.split('.');get(k)[r]+=+d;fn?.(k,+r);again()});
    if(c.end){add(`<div class="mj-card"><h3>Puntos</h3>${tab(['','Aldeas','Ciudades','Extra','Total'],range(s.np,i=>[esc(c.n(i)),s.v.filter(x=>x===i+1).length,s.v.filter(x=>x===i+11).length,(s.lr===i?2:0)+(s.la===i?2:0)+s.dv[i][1],R.isScore(s,i)]))}</div>`);return}
    if(me>=0&&s.ph==='des'&&on){
      const d=ui.d||(ui.d=[0,0,0,0,0]),k=sum(d);
      add(`<div class="mj-card itr"><h3>Descarta ${s.ds[me]}</h3>${range(5,r=>h[r]?`<div>${ic(r)}<span>${MAT[r][0]} (${h[r]})</span>${step('d',r,d[r],k<s.ds[me]?h[r]:d[r])}</div>`:'').join('')}</div>`);bind(()=>d);
      if(k===s.ds[me])acts(c,[['Descartar',{t:'ds',c:d.slice()}]])}
    else if(s.ph==='des'&&me>=0)add('<p class="gcs">Esperando a que los demás descarten.</p>');
    if(on&&s.ph==='rob')acts(c,R.isVictims(s).map(i=>[`Robar a ${esc(c.n(i))}`,{t:'q',i},'alt']));
    const guard=on&&!s.pd&&s.dv[me][0]-s.nv[0]>0;
    if(on&&s.ph==='tir')acts(c,[['Tirar los dados',{t:'d'}],...(guard?[['Jugar guardia',{t:'g'},'alt']]:[])]);
    if(s.ph==='of'){
      const deal=`<div class="iof"><p>${esc(c.n(s.t))} da ${mats(s.of)}</p><p>y pide ${mats(s.oq)}</p></div>`;
      if(me===s.t&&on){
        const l=range(s.np,i=>i).filter(i=>i!==me&&(s.lc?pay(s.h[i],s.oq):s.re[i]===1));
        add(`<div class="mj-card">${deal}${s.lc?l.length?'':'<p class="mj-sub">Nadie tiene esas cartas.</p>':`<ul class="gfin">${range(s.np,i=>i).filter(i=>i!==me).map(i=>`<li><span>${esc(c.n(i))}</span><b>${s.re[i]<0?'pensando':s.re[i]?'acepta':'no quiere'}</b></li>`).join('')}</ul>`}</div>`);
        acts(c,[...l.map(i=>[`Cambiar con ${esc(c.n(i))}`,{t:'ci',i}]),['Retirar la oferta',{t:'an'},'alt']])}
      else{add(`<div class="mj-card">${deal}</div>`);if(on){const ok=pay(h,s.oq);if(!ok)add('<p class="gcs">No tienes esas cartas.</p>');acts(c,[...(ok?[['Acepto',{t:'re',v:1}]]:[]),['No, gracias',{t:'re',v:0},'alt']])}else if(me>=0)add('<p class="gcs">Has respondido.</p>')}}
    if(on&&s.ph==='jue'&&!s.gr){
      if(ui.x){ // comercio
        const d=ui.d||(ui.d=[0,0,0,0,0]),q=ui.q||(ui.q=[0,0,0,0,0]),k=R.isRates(s,me);
        add(`<div class="mj-card itr dos"><h3>Comerciar</h3><div class="hd"><span></span><b>Das</b><b>Pides</b></div>${range(5,r=>`<div>${ic(r)}<span>${MAT[r][0]}<small>tienes ${h[r]}<br>banco ${k[r]}:1</small></span>${step('d',r,d[r],h[r])}${step('q',r,q[r],9)}</div>`).join('')}</div>`);
        bind(z=>z==='d'?d:q,(z,r)=>{if(z==='d')q[r]=0;else d[r]=0});const l=[];
        if(R.isBank(s,me,d,q))l.push(['Cambiar con el banco',{t:'b',d:d.slice(),q:q.slice()}]);
        if(R.isSwap(d,q))l.push([s.lc?'Cambiar con alguien':'Ofrecer a los demás',{t:'of',d:d.slice(),q:q.slice()},l.length?'alt':'']);
        acts(c,[...l,['Volver',()=>{ui.x=0;ui.d=ui.q=null;again()},'alt']]);return}
      if(ui.f===3){const d=ui.d||(ui.d=[0,0,0,0,0]);add(`<div class="mj-card itr"><h3>Elige dos materias</h3>${range(5,r=>`<div>${ic(r)}<span>${MAT[r][0]}</span>${step('d',r,d[r],sum(d)<2?s.bk[r]:d[r])}</div>`).join('')}</div>`);bind(()=>d);
        acts(c,[...(sum(d)===2?[['Coger',{t:'co',c:d.slice()}]]:[]),['Volver',()=>{ui.f=0;ui.d=null;again()},'alt']]);return}
      if(ui.f===4){add('<p class="gcs">¿Qué materia tienen que darte?</p>');acts(c,[...range(5,r=>[`${ic(r)} ${MAT[r][0]}`,{t:'mo',r},'alt']),['Volver',()=>{ui.f=0;again()},'alt']]);return}
      const can=k=>pay(h,COST[k])&&(k==='f'?s.d.length:spots(s,me,k).length);
      add(`<div class="ibu">${Object.keys(BLD).map(k=>`<button data-b="${k}" ${can(k)?'':'disabled'} aria-pressed="${ui.m===k}"><b>${BLD[k]}</b><span>${COST[k].flatMap((n,r)=>range(n,()=>ic(r))).join('')}</span></button>`).join('')}</div>`);
      P.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{const k=b.dataset.b;if(k==='f')return c.send({t:'f'});ui.m=ui.m===k?'':k;again()});
      if(ui.m)add(`<p class="gcs">Toca en la isla dónde va ${{c:'el camino',a:'la aldea',u:'la ciudad'}[ui.m]}.</p>`);
      acts(c,[['Comerciar',()=>{ui.x=1;ui.m='';again()},'alt'],['Terminar el turno',{t:'fi'}]])}
    else if(on&&s.ph==='jue')add('<p class="gcs">Toca en la isla dónde van los caminos.</p>');
    if(me>=0&&sum(s.dv[me])){
      const ok=k=>on&&s.ph==='jue'&&!s.gr&&k!==1&&!s.pd&&s.dv[me][k]-s.nv[k]>0&&(k!==2||spots(s,me,'c').length)||k===0&&guard&&s.ph==='tir';
      add(`<div class="mj-card ifo"><h3>Tus cartas de fortuna</h3>${range(5,k=>s.dv[me][k]?`<div><span><b>${FOR[k][0]}${s.dv[me][k]>1?` ×${s.dv[me][k]}`:''}</b><small>${FOR[k][1]}${me===s.t&&s.nv[k]&&k!==1&&s.nv[k]===s.dv[me][k]?' Podrás jugarla en tu próximo turno.':''}</small></span>${ok(k)?`<button class="mj-btn alt" data-f="${k}">Jugar</button>`:''}</div>`:'').join('')}</div>`);
      P.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{const k=+b.dataset.f;if(k>2){ui.f=k;ui.m='';ui.d=null;return again()}c.send({t:k?'ca':'g'})})}
  }}};
const demo=[[80,30,3,8],[51,47,0,6],[109,47,4,9],[80,64,1,5],[51,81,2,10],[109,81,3,4],[22,30,2,11],[138,30,0,3],[22,64,4,12],[138,64,1,2]];
return {U,TH:{isla:th('#2f7fa3',demo.map(([x,y,t,n])=>`<g transform="translate(${x} ${y})"><polygon points="${hexPts(0,0,18.500)}" fill="${MAT[t][1]}" stroke="#f3e2ba" stroke-width="1.500"/><circle r="6.500" fill="#fffaea"/><text y="3" text-anchor="middle" font-size="8.500" font-weight="800" fill="${n===6||n===8?'#b3261e':'#1d211f'}">${n}</text></g>`).join('')+`<path d="M66 38L80 48.500L94 38" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M66 38L80 48.500L94 38" stroke="#c62f2f" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${house}" transform="translate(80 48) scale(34)" fill="#c62f2f" stroke="#fff" stroke-width=".05"/>`)},REASON:{puntosv:'Llega a los puntos acordados.'}};
};
}
