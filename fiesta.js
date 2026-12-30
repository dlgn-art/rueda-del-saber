// El Fiestón: tablero con dado, monedas, coronas y un minijuego al final de cada ronda.
// Primero las reglas (mismo contrato que juegos-reglas.js) y después la pantalla. Los minijuegos están en fiesta-minis.js.
// Los rivales de la máquina ocupan los puestos s.h en adelante y juegan dentro de act(), así que la sala no los ve como personas.
{
const R=window.JUEGOS_R,{G,range,mix,rnd}=R,MG=window.FIESTA_M,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const any=l=>l[rnd(l.length)];

/* ---------- Tableros ----------
   c: contorno por el que se reparten las casillas; ty: tipo de cada una; br: atajos [desde, hasta, puntos, tipos].
   a azul, r roja, o objeto, e evento, d duelo, p mapache, s suerte, t tienda */
const PAT='aaroaetadarsaoaeratadaeprasaaroadaesaratoadaerasapaoaetarada'; // tipos en orden; cada tablero empieza en un punto distinto
const kinds=(n,k)=>'a'+range(n-1,i=>PAT[(i+k)%PAT.length]).join('');
const B=[
 {n:'La feria',N:60,k:1,c:[[80,150],[45,150],[15,145],[12,115],[38,108],[56,92],[40,75],[14,72],[10,40],[22,14],[50,12],[62,34],[80,50],[98,34],[110,12],[138,14],[150,40],[146,72],[120,75],[104,92],[122,108],[148,115],[145,145],[115,150]],
  br:[[[56,92],[104,92],[[66,86],[77,83],[88,84]],'sde'],[[12,108],[45,150],[[25,124],[34,134]],'ro']],
  ev:'Tiovivo',evd:'Todos cambian de sitio entre sí.'},
 {n:'Isla volcán',N:52,k:7,c:[[80,150],[45,148],[18,130],[28,104],[10,84],[14,52],[38,44],[34,16],[62,8],[84,24],[108,8],[136,20],[130,48],[150,64],[146,96],[124,104],[142,130],[116,150]],
  br:[[[10,84],[150,64],[[24,82],[36,75],[47,66],[58,57],[71,51],[85,50],[98,53],[110,60],[122,66],[135,68]],'asreopsead'],[[38,44],[84,24],[[50,38],[61,33],[72,28]],'oar']],
  ev:'Erupción',evd:'La lava alcanza a quien esté cerca del volcán: pierde 6 monedas.'},
 {n:'Estación espacial',N:58,k:14,c:[[80,152],[52,140],[20,150],[10,122],[34,106],[12,88],[10,56],[34,48],[20,22],[48,10],[66,30],[80,52],[94,30],[112,10],[140,22],[126,48],[150,56],[148,88],[126,106],[150,122],[140,150],[108,140]],
  br:[[[12,88],[80,52],[[25,83],[37,78],[49,73],[60,67],[70,60]],'sraeo'],[[148,88],[80,152],[[135,84],[122,87],[112,96],[104,107],[97,119],[90,132]],'raosep']],
  ev:'Agujero negro',evd:'Caes en una casilla al azar y la corona cambia de sitio.'},
 {n:'Museo de noche',N:62,k:21,c:[[80,152],[40,152],[12,150],[10,124],[12,100],[36,98],[50,84],[36,70],[12,68],[10,40],[12,12],[40,10],[56,12],[60,34],[80,44],[100,34],[104,12],[120,10],[148,12],[150,40],[148,68],[124,70],[110,84],[124,98],[148,100],[150,124],[148,150],[120,152]],
  br:[[[80,44],[80,152],[[80,56],[80,68],[80,80],[80,92],[80,104],[80,116],[80,128],[80,140]],'eosardso']],
  ev:'Alarma',evd:'Quien más monedas tiene suelta 8, que se reparten los demás.'}
];
for(const b of B){
  const c=b.c,n=c.length,P=[];
  for(let i=0;i<n;i++)for(let k=0;k<40;k++){const [p,q,r,s]=[c[(i+n-1)%n],c[i],c[(i+1)%n],c[(i+2)%n]],t=k/40;
    P.push([0,1].map(d=>.5*(2*q[d]+(r[d]-p[d])*t+(2*p[d]-5*q[d]+4*r[d]-s[d])*t*t+(3*q[d]-p[d]-3*r[d]+s[d])*t*t*t)))}
  const L=[0];P.forEach((p,i)=>{const q=P[(i+1)%P.length];L.push(L[i]+Math.hypot(q[0]-p[0],q[1]-p[1]))});
  const N=b.N,all=L[P.length];let j=0;
  b.xy=range(N,i=>{const w=all*i/N;while(L[j+1]<w)j++;return P[j].map(v=>+v.toFixed(1))});b.nx=range(N,i=>[(i+1)%N]);b.tp=[...kinds(N,b.k)];
  const near=p=>range(N,i=>i).sort((x,y)=>Math.hypot(b.xy[x][0]-p[0],b.xy[x][1]-p[1])-Math.hypot(b.xy[y][0]-p[0],b.xy[y][1]-p[1]))[0];
  for(const [f,t,pts,ty] of b.br){let from=near(f);pts.forEach((p,k)=>{const id=b.xy.length;b.xy.push(p);b.tp.push(ty[k]);b.nx.push([]);b.nx[from].push(id);from=id});b.nx[from].push(near(t))}
}
// Casillas que faltan de f a t avanzando
const dist=(b,f,t)=>{if(f===t)return 1+Math.min(...b.nx[f].map(x=>dist(b,x,t))); // la vuelta entera
  let l=[f],d=0;const seen=new Set(l);while(l.length&&!l.includes(t)){l=l.flatMap(x=>b.nx[x]).filter(x=>!seen.has(x)&&seen.add(x));d++}return l.length?d:99};

/* ---------- Objetos ---------- */
const IT=[
 {k:'doble',n:'Dado doble',d:'Lanzas dos dados y sumas.',p:5},
 {k:'truco',n:'Dado trucado',d:'Eliges tú el número, del 1 al 10.',p:10},
 {k:'gancho',n:'Gancho',d:'Quitas 8 monedas al rival que elijas.',p:8,rv:1},
 {k:'cepo',n:'Cepo',d:'Se queda en tu casilla. El primer rival que caiga en ella te paga 10 monedas.',p:4},
 {k:'trueque',n:'Trueque',d:'Cambias tu sitio con el de un rival.',p:8,rv:1},
 {k:'cohete',n:'Cohete',d:'En vez de tirar, vuelas hasta la corona. Comprarla se paga aparte.',p:15}
];
const COST=20,HOLD=3;

/* ---------- Reglas ----------
   ph: turno, ruta, corona, tienda, duelo (elige rival), mini (a la vez) y res (resultado).
   ev: últimos sucesos, para que cada pantalla los vaya enseñando; en: cuántos ha habido en total. */
const say=(s,...x)=>{s.ev.push(x);s.en++;if(s.ev.length>60)s.ev.shift()};
const coin=(s,i,d,why='')=>{d=Math.max(d,-s.c[i]);if(!d)return 0;s.c[i]+=d;if(d>0)s.gn[i]+=d;say(s,'c',i,d,why);return d};
const last=s=>s.rd>s.ro-2; // recta final: las casillas azules y rojas valen el doble
function moveCrown(s){const b=B[s.b],l=range(b.N,i=>i).filter(i=>b.tp[i]==='a'&&i!==s.k&&!s.p.includes(i)),lead=i=>Math.min(...s.p.map(p=>dist(b,p,i)));
  // Los tableros son largos: la corona sale a una distancia que alguien pueda alcanzar en dos o tres turnos.
  const o=l.filter(i=>{const d=lead(i);return d>=9&&d<=19});s.k=any(o.length?o:l);say(s,'k',s.k)}
const give=(s,i,o=rnd(IT.length))=>{if(s.it[i].length>=HOLD){coin(s,i,5,'lleno');return}s.it[i].push(o);say(s,'o',i,o)};

function advance(s){
  const b=B[s.b],t=s.t;
  while(s.le>0){
    const nx=b.nx[s.p[t]];if(nx.length>1&&s.go<0){s.ph='ruta';return}
    const to=s.go>=0?s.go:nx[0];s.go=-1;s.p[t]=to;s.le--;s.st[t]++;say(s,'m',t,to);
    if(to===s.k){if(s.c[t]>=COST){s.ph='corona';return}say(s,'n',t,'pobre')}
    if(b.tp[to]==='t'&&s.it[t].length<HOLD&&s.c[t]>=4){shop(s);return}
  }
  land(s);
}
function shop(s){s.ph='tienda';s.sh=mix(range(IT.length,i=>i)).slice(0,3).sort((x,y)=>IT[x].p-IT[y].p);if(!s.sh.some(o=>IT[o].p<=s.c[s.t]))s.sh[0]=3}
function land(s){
  const b=B[s.b],t=s.t,at=s.p[t],x=s.tr.findIndex(q=>q[0]===at&&q[1]!==t),k=b.tp[at],up=last(s)?6:3;
  if(x>=0){const o=s.tr.splice(x,1)[0][1];say(s,'n',t,'cepo');const d=-coin(s,t,-10);if(d)coin(s,o,d)}
  s.ls[t]=k;
  if(k==='a')coin(s,t,up,'azul');
  else if(k==='r'){s.rj[t]++;coin(s,t,-up,'roja')}
  else if(k==='o')give(s,t);
  else if(k==='s'){
    const q=rnd(10);if(q<4){say(s,'n',t,'suerte1');coin(s,t,10)}else if(q<6){say(s,'n',t,'suerte2');give(s,t);give(s,t)}
    else if(q<9){say(s,'n',t,'suerte3');let g=0;range(s.np,i=>{if(i!==t)g-=coin(s,i,-3)});coin(s,t,g)}else{say(s,'n',t,'suerte4');coin(s,t,20)}
  }else if(k==='p'){
    const q=rnd(4),poor=range(s.np,i=>i).filter(i=>i!==t).sort((x,y)=>s.w[x]-s.w[y]||s.c[x]-s.c[y])[0];
    if(q===1&&s.it[t].length){say(s,'n',t,'mapache2');s.it[t].splice(rnd(s.it[t].length),1)}
    else if(q===2){say(s,'n',t,'mapache3');const d=-coin(s,t,-Math.floor(s.c[t]/2));if(d)coin(s,poor,d)}
    else if(q===3){say(s,'n',t,'mapache4');range(s.np,i=>coin(s,i,-5))}
    else{say(s,'n',t,'mapache1');coin(s,t,-10)}
  }else if(k==='e'){
    say(s,'n',t,'evento');
    if(s.b===0){const o=range(s.np,i=>i),turn=1+rnd(s.np-1),q=s.p.slice();o.forEach(i=>{s.p[i]=q[(i+turn)%s.np];say(s,'f',i,s.p[i])})}
    else if(s.b===1)range(s.np,i=>{const [x,y]=b.xy[s.p[i]];if(Math.hypot(x-80,y-72)<54)coin(s,i,-6)});
    else if(s.b===2){s.p[t]=rnd(b.xy.length);say(s,'f',t,s.p[t]);moveCrown(s)}
    else{const m=Math.max(...s.c),r=any(range(s.np,i=>i).filter(i=>s.c[i]===m)),d=-coin(s,r,-8),o=mix(range(s.np,i=>i).filter(i=>i!==r));o.forEach((i,j)=>coin(s,i,Math.floor(d/o.length)+(j<d%o.length?1:0)))}
  }else if(k==='d'&&s.np>1){say(s,'n',t,'duelo');s.ph='duelo';return}
  endTurn(s);
}
function endTurn(s){s.us=0;s.fx=0;s.t++;if(s.t<s.np){s.ph='turno';return}startMini(s)}
function startMini(s,duel){
  const n=s.np,kind=duel?'duelo':n>2&&rnd(100)<22?'uno':n>3&&rnd(100)<35?'equipos':'todos';
  const ok=range(MG.length,i=>i).filter(i=>MG[i].kinds.includes(kind));let l=ok.filter(i=>!s.og.includes(i));
  if(!l.length){s.og=s.og.filter(i=>!ok.includes(i));l=ok}const g=any(l);s.og.push(g);
  const pl=duel||range(n,i=>i),m={g,k:kind,pl,tm:range(n,()=>0),r:range(n,()=>null),sd:rnd(1e9),pz:range(n,()=>0),w:[],sk:0};
  if(kind==='uno')m.tm[rnd(n)]=1;
  if(kind==='equipos')mix(range(n,i=>i)).forEach((i,j)=>m.tm[i]=j%2);
  if(duel)m.sk=Math.max(0,Math.min(10,...duel.map(i=>s.c[i])));
  s.m=m;s.ph='mini';pl.forEach(i=>{if(i>=s.h)m.r[i]=MG[g].bot(m,i)});
  if(pl.every(i=>m.r[i]!=null))endMini(s);
}
// Cada jugarreta que recibe la máquina le quita un 12 %
const pen=(D,v)=>D.pen?D.pen(v):D.low?Math.min(D.max,Math.max(v+1,Math.ceil(v*1.12))):Math.max(0,Math.min(v-1,Math.floor(v*.88)));
const DIR=(g,a,b)=>MG[g].low?b-a:a-b; // positivo si a es mejor que b
function endMini(s){
  const m=s.m,D=MG[m.g];
  if(D.res)D.res(m,s.np);
  else if(m.k==='equipos'){
    const av=[0,1].map(t=>{const l=m.pl.filter(i=>m.tm[i]===t);return l.reduce((x,i)=>x+m.r[i],0)/l.length}),d=DIR(m.g,av[0],av[1]);
    m.av=av.map(x=>Math.round(x*10)/10);m.pl.forEach(i=>{const win=d?m.tm[i]===(d>0?0:1):0;m.pz[i]=win?10:d?0:4;if(win)m.w.push(i)});
  }else{
    m.pl.forEach(i=>{const k=m.pl.filter(j=>DIR(m.g,m.r[j],m.r[i])>0).length;m.pz[i]=m.k==='duelo'?0:(m.pl.length===2?[10,3]:[10,5,3])[k]||0;if(!k)m.w.push(i)});
    if(m.k==='duelo'){if(m.w.length===1){const w=m.w[0],o=m.pl.find(i=>i!==w);m.pz[w]=m.sk;m.pz[o]=-m.sk}else m.w=[]}
  }
  // Los premios se enseñan en la pantalla del resultado, sin suceso aparte.
  m.pz.forEach((d,i)=>{s.c[i]=Math.max(0,s.c[i]+d);if(d>0)s.gn[i]+=d});m.w.forEach(i=>s.wm[i]++);s.ph='res';
  if(!m.pl.some(i=>i<s.h)){say(s,'z',m.pl[0],m.pl[1],m.w.length?m.w[0]:-1,m.sk);afterMini(s)}
}
function afterMini(s){
  if(s.m.k==='duelo'){s.m=null;endTurn(s);return}
  s.m=null;s.rd++;s.t=0;s.us=0;s.fx=0;
  if(s.rd<=s.ro){s.ph='turno';if(s.rd===s.ro-1)say(s,'n',0,'final');return}
  s.rd=s.ro;const top=(k,l)=>{const m=Math.max(...l);if(m>0){const w=range(s.np,i=>i).filter(i=>l[i]===m);w.forEach(i=>s.w[i]++);s.bo.push([k,m,...w])}};
  top('minis',s.wm);const [k,l]=any([['pasos',s.st],['rojas',s.rj],['objetos',s.ob],['rico',s.gn]]);top(k,l);
  s.fin=1;s.ph='fin';
}
const rank=s=>range(s.np,i=>i).sort((x,y)=>s.w[y]-s.w[x]||s.c[y]-s.c[x]);
function raw(s,i,a){
  const b=B[s.b];
  if(s.ph==='res'){if(a.t!=='sig')return 0;afterMini(s);return 1}
  if(s.ph==='mini'){if(a.t!=='pt'||!int(a.v,0,MG[s.m.g].max))return 0;const m=s.m,D=MG[m.g];m.r[i]=a.v;
    // Golpes a la máquina o, en un solo móvil, a quien ya había jugado: tres por rival como mucho
    if(Array.isArray(a.b)&&!D.choice){const n={};a.b.slice(0,24).forEach(j=>{if(int(j,0,s.np-1)&&j!==i&&m.pl.includes(j)&&m.r[j]!=null&&!(m.k==='equipos'&&m.tm[j]===m.tm[i])&&(n[j]=(n[j]||0)+1)<4)m.r[j]=pen(D,m.r[j])})}
    if(s.m.pl.some(j=>s.m.r[j]==null))return 2;endMini(s);return 1}
  if(s.ph==='turno'){
    if(a.t==='dado'){
      const d=s.fx>=1&&s.fx<=10?[s.fx]:s.fx===11?[1+rnd(10),1+rnd(10)]:[1+rnd(10)];s.le=d.reduce((x,y)=>x+y,0);say(s,'d',i,...d);s.fx=0;advance(s);return 1}
    if(a.t!=='obj'||s.us||!s.it[i].includes(a.o))return 0;const o=IT[a.o];
    if(o.rv&&!(int(a.r,0,s.np-1)&&a.r!==i))return 0;if(o.k==='truco'&&!int(a.x,1,10))return 0;
    if(o.k==='cepo'&&s.tr.some(q=>q[0]===s.p[i]))return 0;
    s.it[i].splice(s.it[i].indexOf(a.o),1);s.us=1;s.ob[i]++;say(s,'u',i,a.o,o.rv?a.r:-1);
    if(o.k==='doble')s.fx=11;else if(o.k==='truco')s.fx=a.x;
    else if(o.k==='gancho'){const d=-coin(s,a.r,-8);if(d)coin(s,i,d)}
    else if(o.k==='cepo')s.tr.push([s.p[i],i]);
    else if(o.k==='trueque'){[s.p[i],s.p[a.r]]=[s.p[a.r],s.p[i]];say(s,'f',i,s.p[i]);say(s,'f',a.r,s.p[a.r])}
    else{s.p[i]=s.k;s.le=0;say(s,'f',i,s.k);if(s.c[i]>=COST)s.ph='corona';else{say(s,'n',i,'pobre');land(s)}}
    return 1}
  if(s.ph==='ruta'){const nx=b.nx[s.p[i]];if(a.t!=='ruta'||!nx.includes(a.i))return 0;s.go=a.i;advance(s);return 1}
  if(s.ph==='corona'){
    if(a.t==='si'){s.c[i]-=COST;s.w[i]++;say(s,'w',i);moveCrown(s)}else if(a.t!=='no')return 0;
    if(s.le>0)advance(s);else land(s);return 1}
  if(s.ph==='tienda'){
    if(a.t==='compra'){if(!s.sh.includes(a.o)||IT[a.o].p>s.c[i])return 0;s.c[i]-=IT[a.o].p;s.it[i].push(a.o);say(s,'b',i,a.o)}else if(a.t!=='no')return 0;
    if(s.le>0)advance(s);else land(s);return 1}
  if(s.ph==='duelo'){if(a.t!=='reta'||!int(a.r,0,s.np-1)||a.r===i)return 0;startMini(s,[i,a.r]);return 1}
  return 0;
}
// Jugada de la máquina, y también de quien se ha desconectado
function think(s,i){
  const b=B[s.b],rich=s.c[i]>=COST,far=dist(b,s.p[i],s.k),riv=range(s.np,j=>j).filter(j=>j!==i),top=riv.slice().sort((x,y)=>s.c[y]-s.c[x])[0];
  if(s.ph==='turno'){
    const has=k=>{const o=IT.findIndex(x=>x.k===k);return !s.us&&s.it[i].includes(o)?o:-1};let o;
    if(rich&&far>10&&(o=has('cohete'))>=0)return {t:'obj',o};
    if(rich&&far<=10&&(o=has('truco'))>=0)return {t:'obj',o,x:far};
    if(s.c[top]>=8&&(o=has('gancho'))>=0)return {t:'obj',o,r:top};
    if(rich&&far>4&&(o=has('doble'))>=0)return {t:'obj',o};
    if((o=has('trueque'))>=0){const r=riv.slice().sort((x,y)=>dist(b,s.p[x],s.k)-dist(b,s.p[y],s.k))[0];if(rich&&dist(b,s.p[r],s.k)+5<far)return {t:'obj',o,r}}
    if(b.tp[s.p[i]]!=='t'&&!s.tr.some(q=>q[0]===s.p[i])&&(o=has('cepo'))>=0)return {t:'obj',o};
    return {t:'dado'}}
  if(s.ph==='ruta'){const nx=b.nx[s.p[i]];return {t:'ruta',i:rich||rnd(2)?nx.slice().sort((x,y)=>dist(b,x,s.k)-dist(b,y,s.k))[0]:any(nx)}}
  if(s.ph==='corona')return {t:'si'};
  if(s.ph==='tienda'){const l=s.sh.filter(o=>IT[o].p<=s.c[i]&&(s.c[i]-IT[o].p>=COST||s.c[i]<COST-4&&IT[o].p<9));return l.length&&rnd(4)?{t:'compra',o:any(l)}:{t:'no'}}
  if(s.ph==='duelo')return {t:'reta',r:any(riv)};
  if(s.ph==='mini')return {t:'pt',v:MG[s.m.g].bot(s.m,i)};
  return {t:'sig'};
}
G.fiesta={min:1,max:8,need:()=>window.F3D?.load(),
  opts:[{k:'b',l:'Tablero',o:B.map((b,i)=>[i,b.n]),d:0},{k:'ro',l:'Rondas',o:[[5,'5'],[8,'8'],[12,'12'],[20,'20']],d:8},{k:'mq',l:'Si sois menos de cuatro',o:[[1,'Completar con la máquina'],[0,'Solo personas']],d:1}],
  init(h,cfg){
    const np=cfg.mq||h<2?Math.max(4,h):h,z=()=>range(np,()=>0),s={id:rnd(1e9),h,np,b:cfg.b,ro:cfg.ro,rd:1,t:0,ph:'turno',p:z(),c:range(np,()=>10),w:z(),it:range(np,()=>[]),
      wm:z(),st:z(),rj:z(),ob:z(),gn:z(),ls:range(np,()=>'a'),k:-1,le:0,go:-1,fx:0,us:0,sh:[],tr:[],og:[],m:null,bo:[],ev:[],en:0,fin:0};
    moveCrown(s);s.ev=[];s.en=0;return s},
  can:(s,i)=>!s.fin&&i>=0&&i<s.h&&(s.ph==='res'||(s.ph==='mini'?s.m.pl.includes(i)&&s.m.r[i]==null:s.t===i)),
  any:s=>s.ph==='res',
  act(s,i,a){
    const r=raw(s,i,a);if(!r)return 0;
    while(!s.fin&&s.t>=s.h&&!['mini','res'].includes(s.ph))if(!raw(s,s.t,think(s,s.t))&&!raw(s,s.t,{t:'dado'}))raw(s,s.t,{t:'no'});
    return r},
  auto:(s,i)=>think(s,i),
  over:s=>s.fin?{w:(r=>r.filter(i=>i<s.h&&s.w[i]===s.w[r[0]]&&s.c[i]===s.c[r[0]]))(rank(s)),r:'fiesta'}:null};
Object.assign(R,{fiB:B,fiIT:IT,fiDist:dist,fiRank:rank,fiPen:pen,fiThink:think});

/* ---------- Personajes ---------- */
const eyes=(x1,x2,y,r=2)=>`<g fill="#1d211f"><circle cx="${x1}" cy="${y}" r="${r}"/><circle cx="${x2}" cy="${y}" r="${r}"/></g><g fill="#fff"><circle cx="${x1+.7}" cy="${y-.7}" r="${r*.35}"/><circle cx="${x2+.7}" cy="${y-.7}" r="${r*.35}"/></g>`,smile=(y,w=3)=>`<path d="M${20-w} ${y}q${w} ${w} ${w*2} 0" fill="none" stroke="#1d211f" stroke-width="1.500" stroke-linecap="round"/>`;
const FC=['#e8772e','#3f9b45','#c2407a','#3c78b8','#6b5a52','#7d6bc4','#0f8a7e','#27364d'];
const FA=[
 `<path d="M5 5l11 6h8l11-6-1 18q-4 12-14 13Q10 35 6 23z" fill="#e8772e"/><path d="M8 24q6-3 12 5 6-8 12-5-3 11-12 12Q11 35 8 24z" fill="#fff3e2"/><circle cx="20" cy="30" r="2.200" fill="#1d211f"/>${eyes(14,26,20)}`,
 `<circle cx="11" cy="11" r="6" fill="#4fae55"/><circle cx="29" cy="11" r="6" fill="#4fae55"/><ellipse cx="20" cy="23" rx="16" ry="13" fill="#4fae55"/><circle cx="11" cy="11" r="4" fill="#fff"/><circle cx="29" cy="11" r="4" fill="#fff"/>${eyes(11,29,11)}<path d="M10 25q10 8 20 0" fill="none" stroke="#1f5c2a" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="22" r="2.500" fill="#f29a9a"/><circle cx="32" cy="22" r="2.500" fill="#f29a9a"/>`,
 `<path d="M6 17Q6 4 20 4t14 13v11q0 8-4 8t-3-5q-1 6-4 6t-3-5q0 5-3 5t-4-6q0 5-3 5-4 0-4-8z" fill="#d9558c"/>${eyes(14,26,18,2.4)}${smile(24)}<circle cx="13" cy="9" r="1.500" fill="#f29cc0"/><circle cx="27" cy="8" r="2" fill="#f29cc0"/>`,
 `<path d="M20 2v6" stroke="#5b6b7a" stroke-width="2"/><circle cx="20" cy="3" r="2.500" fill="#e9b000"/><rect x="5" y="8" width="30" height="26" rx="6" fill="#5a9bd8"/><rect x="2" y="17" width="4" height="8" rx="1.500" fill="#33597c"/><rect x="34" y="17" width="4" height="8" rx="1.500" fill="#33597c"/><rect x="9" y="13" width="22" height="10" rx="4" fill="#12283c"/><circle cx="15" cy="18" r="2.500" fill="#8ff0e0"/><circle cx="25" cy="18" r="2.500" fill="#8ff0e0"/><path d="M12 28h16" stroke="#12283c" stroke-width="3" stroke-dasharray="2.500 1.500"/>`,
 `<path d="M6 4l9 7h10l9-7v20q-2 12-14 12T6 24z" fill="#85736b"/><path d="M9 9l4 4H9zM31 9l-4 4h4z" fill="#e7a3a0"/>${eyes(13.5,26.5,20,2.6)}<path d="M18 25h4l-2 2.500z" fill="#e7a3a0"/><path d="M20 27q-2 3-5 2M20 27q2 3 5 2M3 24l7 1M3 29l7-1M37 24l-7 1M37 29l-7-1" fill="none" stroke="#2b2320" stroke-width="1.200" stroke-linecap="round"/>`,
 `<path d="M6 20Q6 4 20 4t14 16v17l-5-4-4 4-5-4-5 4-4-4-5 4z" fill="#d9d2fa"/>${eyes(14,26,18,2.6)}<ellipse cx="20" cy="26" rx="2.500" ry="3.500" fill="#3d3270"/><circle cx="10" cy="24" r="2" fill="#f0a7c5"/><circle cx="30" cy="24" r="2" fill="#f0a7c5"/>`,
 `<path d="M11 14q0-10 9-10t9 10v14H11z" fill="#29a08d"/><path d="M11 23H7q-3 0-3-4v-4M29 20h4q3 0 3-4v-3" fill="none" stroke="#29a08d" stroke-width="5" stroke-linecap="round"/><path d="M10 28h20l-2 9H12z" fill="#c5683c"/><rect x="8" y="26" width="24" height="4" rx="1" fill="#d97f50"/>${eyes(16,24,15)}${smile(19,2.5)}<circle cx="20" cy="4" r="3" fill="#ee6f9c"/>`,
 `<ellipse cx="20" cy="21" rx="15" ry="17" fill="#2f4058"/><path d="M20 12q-10-6-10 7 0 16 10 16t10-16q0-13-10-7z" fill="#fff"/>${eyes(15,25,18)}<path d="M16 22h8l-4 5z" fill="#f0a020"/><circle cx="12.500" cy="24" r="1.800" fill="#f5b5b5"/><circle cx="27.500" cy="24" r="1.800" fill="#f5b5b5"/>`];
const ava=(i,c='')=>`<svg xmlns="http://www.w3.org/2000/svg" class="fia ${c}" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">${FA[i%8]}</svg>`;
window.FIESTA_A=ava;window.FIESTA_IMG=i=>{const m=new Image();m.src='data:image/svg+xml,'+encodeURIComponent(ava(i).replace('width="40" height="40"','width="160" height="160"'));return m};

/* ---------- Decorados ---------- */
const sc=(n,f)=>range(n,f).join(''),tree=(x,y,z=1)=>`<g transform="translate(${x} ${y}) scale(${z})"><rect x="-.7" y="0" width="1.400" height="4" fill="#7a5230"/><circle cy="-1.500" r="3.600" fill="#3f8a4a"/><circle cx="-1.200" cy="-2.500" r="1.600" fill="#5aa862"/></g>`,palm=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 0q1-5 0-8" stroke="#8a5a30" stroke-width="1.200" fill="none"/><path d="M0-8q-4-2-6 1 4-1 6-1zM0-8q4-2 6 1-4-1-6-1zM0-8q-2-4-5-3 3 1 5 3zM0-8q2-4 5-3-3 1-5 3z" fill="#2e8b4a"/></g>`;
const SCN=[
 `<rect width="100" height="101" fill="#8cc97a"/><path d="M0 0h100v30Q60 40 0 28z" fill="#7bbd6b"/><path d="M18 100q8-46 30-62t36-38" stroke="#e9d9a6" stroke-width="7" fill="none" opacity=".55"/>
  <g transform="translate(49 32)"><path d="M-9 15L0 0l9 15" stroke="#7b4a2a" stroke-width="1.600" fill="none"/>${sc(8,i=>`<path d="M0 0L${(12*Math.cos(i*.785)).toFixed(1)} ${(12*Math.sin(i*.785)).toFixed(1)}" stroke="#fff" stroke-width=".7"/>`)}<circle r="12" fill="none" stroke="#c8325c" stroke-width="1.300"/>${sc(8,i=>`<circle cx="${(12*Math.cos(i*.785)).toFixed(1)}" cy="${(12*Math.sin(i*.785)).toFixed(1)}" r="2" fill="${['#e9b000','#2a78c9','#e0457b','#8a4fbf'][i%4]}" stroke="#fff" stroke-width=".4"/>`)}<circle r="1.800" fill="#fff"/></g>
  <g transform="translate(35 78)"><path d="M-11 8V-1h22v9z" fill="#fff3dc"/><path d="M-13-1L0-12 13-1z" fill="#d8332f"/><path d="M-6.500-1L0-12-2-1zM2-1L0-12l7 11z" fill="#fff3dc"/><path d="M-3 8V2q3-3 6 0v6z" fill="#8b2430"/><path d="M0-12v-4l4 1.500L0-13" fill="#e9b000"/></g>
  <g transform="translate(66 76)"><rect x="-7" y="-1" width="14" height="9" fill="#2a78c9"/><path d="M-8-1l1.500-5h13L8-1z" fill="#fff"/><path d="M-4.600-1l.7-5h2.500v5zM1.400-1v-5h2.500l.8 5z" fill="#e9b000"/><rect x="-5" y="1" width="10" height="3" fill="#163d66"/></g>${tree(27,28)}${tree(74,27,1.1)}${tree(78,40,.8)}${tree(21,66,.8)}${tree(52,68,.9)}${tree(3,95,1.1)}${tree(97,95)}${tree(97,8)}${tree(4,8,.9)}`,
 `<rect width="100" height="101" fill="#3fa9c9"/><path d="M-2 30q6-3 10 0M92 70q5-3 10 0M88 5q5-3 10 0M2 97q5-3 10 0" stroke="#bfe8f2" stroke-width="1" fill="none"/><path d="M50 99Q12 104 4 84T4 46 14 12 52 3t42 18 1 40-7 34-38 4z" fill="#f0d79a"/><path d="M50 90Q20 94 15 80t0-30 10-26 28-13 33 12 2 36-6 26-32 5z" fill="#7cb65b"/>
  <path d="M20 66Q36 52 41 24q9-4 18 0 5 28 23 42-30 10-62 0z" fill="#7a5145"/><path d="M41 24q9-4 18 0-1 4-9 4t-9-4z" fill="#3a2320"/><path d="M44 25q6 2 12 0l2 11q-2 4-3-1-1 9-4 6l-2-10q-2 7-4 2z" fill="#f2672a"/><path d="M46 26q4 1 7 0l-1 7-2-3-2 5z" fill="#ffc533"/><g fill="#efe6df" opacity=".85"><circle cx="50" cy="16" r="4"/><circle cx="55" cy="13" r="3.500"/><circle cx="46" cy="13.500" r="3"/></g><path d="M20 66q14-8 16-20-2 14 6 23zM82 66Q68 56 64 42q0 16-8 26z" fill="#5f3b33" opacity=".6"/>${palm(24,80)}${palm(33,86)}${palm(72,82)}${palm(22,36)}${palm(80,32)}<path d="M46 78q8-5 15 0-2 7-8 6t-7-6z" fill="#4db3d1"/>`,
 `<rect width="100" height="101" fill="#1a1f45"/><circle cx="20" cy="30" r="34" fill="#3a2a6b" opacity=".5"/><circle cx="86" cy="78" r="30" fill="#1f4a7a" opacity=".5"/>${sc(46,i=>`<circle cx="${i*37%100}" cy="${i*61%101}" r="${.25+i%3*.18}" fill="#fff"/>`)}
  <g transform="translate(29 73)"><circle r="8" fill="#e58a4e"/><path d="M-7.500-2q7 3 15 0M-7.800 1.500q8 3 15.500 0" stroke="#c2653a" stroke-width="1.400" fill="none"/><ellipse rx="13" ry="3.300" transform="rotate(-18)" fill="none" stroke="#f3d9a4" stroke-width="1.300"/></g><g transform="translate(73 36)"><circle r="7" fill="#58b8a6"/><circle cx="-2" cy="-2" r="1.800" fill="#3d9484"/><circle cx="3" cy="2" r="1.200" fill="#3d9484"/><circle cx="0" cy="4" r=".9" fill="#3d9484"/></g>
  <g transform="translate(27 28)"><rect x="-10" y="-2" width="7" height="4" fill="#4f7fd0"/><rect x="3" y="-2" width="7" height="4" fill="#4f7fd0"/><rect x="-3" y="-4" width="6" height="8" rx="2" fill="#dfe6ee"/><circle r="1.400" fill="#1a1f45"/></g><g transform="translate(62 82) rotate(28)"><path d="M0-8q4 4 3 11h-6q-1-7 3-11z" fill="#f4efe4"/><path d="M-3 0l-3 5 3-1zM3 0l3 5-3-1z" fill="#d8332f"/><circle cy="-2" r="1.300" fill="#2a78c9"/><path d="M-1.500 3h3L0 8z" fill="#ffb52e"/></g>`,
 `<rect width="100" height="101" fill="#2c2438"/><rect x="2" y="2" width="96" height="97" rx="5" fill="#46395a"/><rect x="14" y="15" width="72" height="71" rx="2" fill="#6b4a3a"/>${sc(6,i=>`<path d="M14 ${26+i*12}h72" stroke="#5a3d30" stroke-width=".6"/>`)}<rect x="14" y="15" width="72" height="71" rx="2" fill="none" stroke="#c49a4a" stroke-width="1"/>
  ${[[18,20,17,13,'#bcd9ea','<path d="M0 13l5-7 4 4 3-5 5 8z" fill="#4d7f56"/><circle cx="13" cy="3.500" r="1.500" fill="#f2c14e"/>'],[65,20,17,13,'#21345f','<circle cx="4" cy="4" r="2" fill="#f2c14e"/><path d="M0 9q4-4 8 0t9 0v4H0z" fill="#5b8cc4"/>'],[18,68,17,13,'#f3eee2','<path d="M0 5h17M6 0v13M12 0v13" stroke="#1d211f"/><rect y="5.500" width="5.500" height="7.500" fill="#d8332f"/><rect x="12.500" width="4.500" height="4.500" fill="#2a64b8"/>'],[65,68,17,13,'#d8b98a','<circle cx="8.500" cy="5" r="3" fill="#f0d2b0"/><path d="M3 13q1-6 5.500-6t5.500 6z" fill="#3b2b48"/>']].map(([x,y,w,h,f,q])=>`<g transform="translate(${x} ${y})"><rect x="-1.500" y="-1.500" width="${w+3}" height="${h+3}" fill="#c49a4a"/><rect width="${w}" height="${h}" fill="${f}"/>${q}</g>`).join('')}
  <path d="M22 60L34 42l8 0z" fill="#ffe9a833"/><g transform="translate(26 52)"><rect x="-5" y="3" width="10" height="7" fill="#d9d2c4"/><path d="M-3 3v-4q-1-6 3-6t3 6v4z" fill="#fffaf0"/></g><g transform="translate(74 52)"><rect x="-5" y="3" width="10" height="7" fill="#d9d2c4"/><path d="M-3 3q-3-5-1-9h8q2 4-1 9z" fill="#c5683c"/><path d="M-4-2h8M-3.600.5h7" stroke="#2b1a14" stroke-width=".8"/></g>`
];
const TC={a:'#2468b4',r:'#c8352f',o:'#23874a',e:'#8a4fbf',d:'#c9620c',p:'#4a4652',s:'#c08a00',t:'#0f7683'};
const TI={a:'<path d="M0-2v4M-2 0h4"/>',r:'<path d="M-2 0h4"/>',o:'<path d="M-2-.6h4v2.800h-4zM0-.6v2.800M-2.200-.6h4.400M0-.8q-2.400-2.400-1.800.1M0-.8q2.400-2.400 1.800.1"/>',e:'<path d="M0-2.200v2.600M0 2v.1"/>',d:'<path d="M-2-2l4 4M2-2l-4 4M-2.200.6l1.600 1.600M2.200.6L.6 2.200"/>',p:'<path d="M-2.300-.7q2.300-1.400 4.600 0 0 2.300-1.600 1.700L0 .3l-.7.7q-1.600.6-1.600-1.700z" fill="#fff"/>',s:'<path d="M0-2.400l.7 1.600 1.700.2-1.300 1.200.4 1.700L0 1.400l-1.500.9.4-1.700-1.300-1.200 1.700-.2z" fill="#fff"/>',t:'<path d="M-1.900-.7h3.800l.3 2.900h-4.400zM-.9-.7q0-1.600.9-1.600t.9 1.600"/>'};
const TN={a:['Azul','ganas 3 monedas'],r:['Roja','pierdes 3 monedas'],o:['Regalo','te llevas un objeto'],s:['Suerte','monedas u objetos de premio'],e:['Evento',''],d:['Duelo','te juegas monedas con un rival en un minijuego'],p:['Mapache','te roba o hace una trastada'],t:['Tienda','al pasar puedes comprar un objeto']};
const CROWN='<path d="M-3.600 2.600L-4.400-2.200-1.800-.2 0-3.800 1.800-.2 4.400-2.200 3.600 2.600z" fill="#ffd23f" stroke="#7a4d00" stroke-width=".5" stroke-linejoin="round"/><circle cy=".9" r=".8" fill="#d8332f"/>';
const crownI='<svg class="fii" viewBox="-5 -5 10 9" role="img" aria-label="Coronas">'+CROWN+'</svg>',coinI='<svg class="fii" viewBox="-5 -5 10 10" role="img" aria-label="Monedas"><circle r="4.300" fill="#f2b61f" stroke="#8a5a00" stroke-width=".8"/><circle r="2.500" fill="none" stroke="#8a5a00" stroke-width=".7"/></svg>';
const II={doble:'<rect x="-4" y="-3" width="5" height="5" rx="1"/><rect x="-1" y="-1" width="5" height="5" rx="1"/>',truco:'<rect x="-3.500" y="-3.500" width="7" height="7" rx="1.500"/><path d="M-1.500 0l1.200 1.300L1.800-1.300"/>',gancho:'<path d="M0-4v5a2 2 0 1 1-3.500 0M-1.500-4h3"/>',cepo:'<path d="M-4 2.500q0-5 4-5t4 5zM-2.500-1l.8 1.500M0-2.500V-.6M2.500-1l-.8 1.500"/>',trueque:'<path d="M-3.500-1.500h6L.8-3.200M3.500 1.500h-6L-.8 3.200"/>',cohete:'<path d="M0-4q2.500 2.500 1.800 5.500h-3.600Q-2.500-1.500 0-4zM-1.800 0l-1.500 2.500M1.800 0l1.500 2.500M0 2.200v1.800"/>'};
const itI=o=>`<svg class="fii it" viewBox="-5 -5 10 10" role="img" aria-label="${IT[o].n}"><g fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">${II[IT[o].k]}</g></svg>`;

/* ---------- Pantalla ---------- */
window.FIESTA=({R,esc,range,PCOL,th})=>{
const $=id=>document.getElementById(id),BOTS=['Tuerca','Chispa','Bulón'],nm=(c,i)=>i<c.s.h?c.s.h===1&&c.n(i)==='Tú'?'Zorro':c.n(i):BOTS[(i-c.s.h)%3],pl=(v,a,b)=>`${v} ${v===1?a:b}`,and=l=>l.length>1?l.slice(0,-1).join(', ')+' y '+l[l.length-1]:l[0]||'';
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const vis=s=>({id:s.id,en:s.en,p:s.p.slice(),c:s.c.slice(),w:s.w.slice(),k:s.k,it:s.it.map(x=>x.slice()),tr:s.tr.map(x=>x.slice()),t:s.t,rd:s.rd});
const at=(s,v)=>{const b=B[s.b],by={};v.p.forEach((p,i)=>(by[p]??=[]).push(i));return v.p.map((p,i)=>{const l=by[p],n=l.length,j=l.indexOf(i),[x,y]=b.xy[p],a=j/n*6.283-1.57;return n>1?[x+Math.cos(a)*(n>4?4.6:3.4),y-1.5+Math.sin(a)*(n>4?4.2:3)]:[x,y-1.5]})};
const F=window.F3D,d3=()=>!!F?.ok(),X3={B,TC,TI,FC};
const ky=y=>Math.max(5,y-6);
const board=(s,v,go=[])=>{const b=B[s.b],P=at(s,v);
  return `<svg class="fi-map" viewBox="0 0 160 160" role="img" aria-label="Tablero ${b.n}"><g transform="scale(1.6)">${SCN[s.b]}</g><g class="fi-way">${b.nx.map((l,i)=>l.map(j=>`<path d="M${b.xy[i]}L${b.xy[j]}"/>`).join('')).join('')}</g>
  ${b.xy.map(([x,y],i)=>`<g class="fi-sq ${go.includes(i)?'go':''}" data-n="${i}" transform="translate(${x} ${y})"><circle r="${go.includes(i)?4.6:3.7}" fill="${TC[b.tp[i]]}"/><g class="ic">${TI[b.tp[i]]}</g></g>`).join('')}
  ${v.tr.map(([n,o])=>`<g transform="translate(${b.xy[n][0]+2.8} ${b.xy[n][1]+2.6})"><circle r="2" fill="${FC[o%8]}" stroke="#fff" stroke-width=".4"/><path d="M-1.200.7q0-1.700 1.200-1.700t1.200 1.700z" fill="none" stroke="#fff" stroke-width=".5"/></g>`).join('')}
  <g id="fi-k" style="transform:translate(${b.xy[v.k][0]}px,${ky(b.xy[v.k][1])}px)"><circle r="6" fill="#ffd23f" opacity=".35"/>${CROWN}</g>
  ${v.p.map((_,i)=>`<g class="fi-t ${i===v.t?'on':''}" data-t="${i}" style="transform:translate(${P[i][0]}px,${P[i][1]}px)"><circle r="4.300" fill="#fff" stroke="${FC[i%8]}" stroke-width="1"/><svg x="-3.500" y="-3.500" width="7" height="7" viewBox="0 0 40 40">${FA[i%8]}</svg></g>`).join('')}</svg>`};
const place=(s,v)=>{if(d3())return;const P=at(s,v);document.querySelectorAll('.fi-t').forEach(e=>{const i=+e.dataset.t;e.style.transform=`translate(${P[i][0]}px,${P[i][1]}px)`;e.classList.toggle('on',i===v.t)});const k=$('fi-k'),[x,y]=B[s.b].xy[v.k];if(k)k.style.transform=`translate(${x}px,${ky(y)}px)`};
const strip=(c,v)=>`<ul class="fi-sc">${range(c.s.np,i=>`<li class="${i===v.t?'on':''} ${i===c.me&&c.g.mode!=='local'?'me':''}" style="--k:${FC[i%8]}">${ava(i)}<span><b>${esc(nm(c,i))}</b><em><u>${crownI}${v.w[i]}</u> <u>${coinI}${v.c[i]}</u></em>${v.it[i].length?`<i>${v.it[i].map(itI).join('')}</i>`:''}</span></li>`).join('')}</ul>`;
const legend=s=>`<details class="fi-leg"><summary>Qué hace cada casilla</summary><ul>${Object.entries(TN).map(([k,[n,d]])=>`<li><svg viewBox="-4 -4 8 8" aria-hidden="true"><circle r="3.700" fill="${TC[k]}"/><g class="ic">${TI[k]}</g></svg><span><b>${n}:</b> ${k==='e'?`${B[s.b].ev}. ${B[s.b].evd}`:d+(last(s)&&'ar'.includes(k)?', el doble en la recta final':'')}.</span></li>`).join('')}</ul></details>`;
const table=(c,v,go)=>`<div class="fi" id="fi-tab"><p class="fi-rd"><b>Ronda ${v.rd} de ${c.s.ro}</b><span>${last({rd:v.rd,ro:c.s.ro})?'Recta final: casillas al doble':B[c.s.b].n}</span></p><div id="fi-st">${strip(c,v)}</div><div class="fi-b ${d3()?'d3':''}">${d3()?'<div id="fi-3d" role="img" aria-label="Tablero en 3D"></div><button id="fi-map" aria-pressed="false">Ver mapa</button>':board(c.s,v,go)}<div id="fi-ban"></div><div id="fi-fx" aria-live="polite"></div></div>${legend(c.s)}</div>`;

// Pone la página y, si se puede, monta el escenario 3D dentro
const show=(E,c,v,go=[],pick)=>{E.innerHTML=table(c,v,go);if(!d3())return;F.board($('fi-3d'),c.s,v,X3,go,pick);const m=$('fi-map');m.onclick=()=>{const on=F.map();m.textContent=on?'Volver':'Ver mapa';m.setAttribute('aria-pressed',!!on)}};

/* Sucesos: cada pantalla enseña los que aún no ha visto. */
const NOTE={pobre:A=>`${A} pasa por la corona sin las ${COST} monedas que cuesta.`,cepo:A=>`¡${A} cae en un cepo!`,suerte1:A=>`¡Suerte! ${A} encuentra 10 monedas.`,suerte2:A=>`¡Suerte! Dos objetos para ${A}.`,suerte3:A=>`¡Suerte! Todos dan 3 monedas a ${A}.`,suerte4:A=>`¡Premio gordo para ${A}: 20 monedas!`,
  mapache1:A=>`El mapache le quita 10 monedas a ${A}.`,mapache2:A=>`El mapache se lleva un objeto de ${A}.`,mapache3:A=>`El mapache reparte: la mitad de las monedas de ${A}, para quien va peor.`,mapache4:()=>'¡El mapache pasa la gorra! Todos pierden 5 monedas.',duelo:A=>`¡Duelo! ${A} elige rival.`,final:()=>'¡Recta final! Las casillas azules y rojas valen el doble.'};
async function anim(g,c){
  const s=c.s,v=g.fv;if(F&&!d3()&&!F.failed()){if(!$('jg-board').firstChild)$('jg-board').innerHTML='<p class="fm-q">Montando la fiesta…</p>';await F.load();if(!$('jg-board'))return}
  if(!v||v.id!==s.id||s.en-v.en>s.ev.length||s.en<v.en){
    g.fv=vis(s);if(!v&&s.en||!d3()||s.ph!=='turno'||s.rd>1||calm.matches)return;
    // Partida nueva: paseo por el tablero antes de empezar
    $('jg-who').textContent=B[s.b].n;$('jg-hint').textContent='';$('jg-panel').innerHTML='';show($('jg-board'),c,g.fv);$('fi-ban').innerHTML=`<b>${B[s.b].n}</b>`;$('fi-ban').className='on big';await F.intro(s.b);return}
  const L=s.ev.slice(s.ev.length-(s.en-v.en));if(!L.length||s.en===v.en){if(s.en===v.en&&s.ph==='mini')return;g.fv=vis(s);return}
  let skip=0,wake=null;const E=$('jg-board'),P=$('jg-panel');v.t=L.find(x=>'dumco'.includes(x[0]))?.[1]??v.t;show(E,c,v);
  P.innerHTML='<button class="mj-btn alt" id="fi-skip" style="width:100%">Saltar animación</button>';$('fi-skip').onclick=()=>{skip=1;wake?.()};
  const wait=ms=>skip?null:new Promise(r=>{const t=setTimeout(r,calm.matches?ms*.7:ms);wake=()=>{clearTimeout(t);r()}});
  const fx=$('fi-fx'),toast=async(t,ms,cls='')=>{if(skip)return;fx.innerHTML=`<p class="${cls}">${t}</p>`;await wait(ms);fx.innerHTML=''};
  const sc0=()=>{const e=$('fi-st');if(e)e.innerHTML=strip(c,v)},turn=i=>{if(v.t===i&&$('jg-who').dataset.f)return;v.t=i;$('jg-who').dataset.f=1;$('jg-who').textContent=i===c.me&&(g.mode!=='local'||s.h===1)?'Tu turno':`Turno de ${nm(c,i)}`;$('jg-hint').textContent='';sc0();place(s,v);if(d3()){F.focus(i);const e=$('fi-ban');if(e&&!skip){e.innerHTML=`<b>${i===c.me&&(g.mode!=='local'||s.h===1)?'¡Tu turno!':esc(nm(c,i))}</b>`;e.className='';void e.offsetWidth;e.className='on'}}};
  const pop=(i,d)=>{if(d3()){if(!skip)F.coins(i,d);return}const m=document.querySelector(`.fi-t[data-t="${i}"]`);if(!m||skip)return;const e=document.createElementNS('http://www.w3.org/2000/svg','text');e.setAttribute('class','fi-pop '+(d>0?'up':'dn'));e.setAttribute('y','-6');e.textContent=(d>0?'+':'−')+Math.abs(d);m.append(e);setTimeout(()=>e.remove(),1100)};
  for(let q=0;q<L.length;q++){
    const [k,i,a,b]=L[q];if(!$('fi-tab'))break;const A=typeof i==='number'?esc(nm(c,i)):'',quick=i>=s.h?.75:1;
    if('dub'.includes(k))turn(i);
    if(k==='d'){const n=L[q].slice(2);if(!skip&&d3())await Promise.race([F.dice(i,n,quick,()=>skip),new Promise(r=>{wake=r})]);else if(!skip){fx.innerHTML=`<div class="fi-d">${n.map(()=>'<i></i>').join('')}</div>`;const D=[...fx.querySelectorAll('i')];for(let z=0;z<8&&!skip;z++){D.forEach(e=>e.textContent=1+rnd(10));await wait(70*quick)}D.forEach((e,j)=>{e.textContent=n[j];e.className='ok'});await wait(800*quick);fx.innerHTML=''}}
    else if(k==='m'){v.p[i]=a;place(s,v);if(d3())await F.move(s,v,i,250*quick,3.2,skip);else await wait(215*quick)}
    else if(k==='f'){v.p[i]=a;place(s,v);if(d3()){const m=F.move(s,v,i,1000,30,skip);if(L[q+1]?.[0]!=='f')await m}else if(L[q+1]?.[0]!=='f')await wait(700)}
    else if(k==='c'){v.c[i]+=a;pop(i,a);sc0();if(b==='lleno')await toast(`${A} no puede llevar más objetos: 5 monedas a cambio.`,1200);else if(L[q+1]?.[0]!=='c')await wait(750*quick)}
    else if(k==='k'){v.k=i;place(s,v);if(d3())await F.crownTo(i,skip);await toast('La corona cambia de sitio.',1100)}
    else if(k==='w'){v.w[i]++;v.c[i]-=COST;sc0();if(d3()&&!skip)F.getCrown(i);await toast(`${crownI}¡Corona para ${A}!`,2300,'big')}
    else if(k==='o'||k==='b'){if(k==='b')v.c[i]-=IT[a].p;v.it[i].push(a);sc0();await toast(`${itI(a)} ${A} ${k==='b'?'compra':'consigue'}: ${IT[a].n}.`,1150*quick)}
    else if(k==='u'){v.it[i].splice(v.it[i].indexOf(a),1);if(IT[a].k==='cepo')v.tr.push([v.p[i],i]);sc0();if(d3()&&!skip)F.trick(i,IT[a].k);await toast(`${itI(a)} ${A} usa ${IT[a].n.toLowerCase()}${b>=0?` con ${esc(nm(c,b))}`:''}.`,1300)}
    else if(k==='z')await toast(b>=0?`Duelo entre ${A} y ${esc(nm(c,a))}: gana ${esc(nm(c,b))} y se lleva ${pl(L[q][4],'moneda','monedas')}.`:`Duelo entre ${A} y ${esc(nm(c,a))}: empate.`,1900);
    else if(k==='n'){if(d3()&&!skip){F.focus(i);if(/^mapache/.test(a))await F.raccoon(i);else if(/^suerte/.test(a))F.cheer(i,'cheer');else if(a==='cepo')F.shake(400)}const fx3=a==='evento'&&d3()&&!skip?F.event(s.b):null;await toast(a==='evento'?`<b>${B[s.b].ev}.</b> ${B[s.b].evd}`:NOTE[a](A),a==='final'?1900:1600*quick);await fx3}
  }
  if($('jg-who'))delete $('jg-who').dataset.f;g.fv=vis(s);
}

/* ---------- Minijuegos ---------- */
const KIND={todos:'Todos contra todos',equipos:'Por equipos',uno:'Uno contra todos',duelo:'Duelo'},ROLE={escondite:['Te toca buscar.','Te toca esconderte.'],penaltis:['Te toca tirar.','Eres el portero.']};
const sides=(c,m)=>m.k==='equipos'?`<div class="fi-tm">${[0,1].map(t=>`<div class="t${t}"><b>Equipo ${t?'naranja':'azul'}</b>${m.pl.filter(i=>m.tm[i]===t).map(i=>`<span>${ava(i)}${esc(nm(c,i))}</span>`).join('')}</div>`).join('<strong>contra</strong>')}</div>`
  :m.k==='uno'||m.k==='duelo'?(()=>{const x=m.k==='uno'?m.pl.filter(i=>m.tm[i]):[m.pl[0]],y=m.pl.filter(i=>!x.includes(i));return `<div class="fi-tm"><div class="t1">${x.map(i=>`<span>${ava(i)}${esc(nm(c,i))}</span>`).join('')}</div><strong>contra</strong><div class="t0">${y.map(i=>`<span>${ava(i)}${esc(nm(c,i))}</span>`).join('')}</div></div>`})():'';
const waitTxt=(c,m)=>{const l=m.pl.filter(i=>m.r[i]==null);return l.length?`Falta${l.length>1?'n':''} ${and(l.map(i=>nm(c,i)))}.`:''};
// Marcadores en directo y jugarretas (fiesta-vivo.js). Vive en g para que siga mientras esperas a los demás.
function vivo(c){
  const s=c.s,m=s.m,g=c.g,D=window.FIESTA_M[m.g],k=`${s.id}.${m.sd}.${g.mode==='local'?c.me:''}`;if(D.choice||!window.FIESTA_V)return null;
  if(g.vk===k&&g.vivo)return g.vivo;g.vivo?.stop();g.vk=k;const mode=s.h<2?'solo':g.mode==='local'?'local':'sala';if(mode==='local'&&g.vl?.sd!==m.sd)g.vl={sd:m.sd,rec:{},pend:{}};
  g.onCast=(i,o)=>g.vivo?.msg(i,o);
  return g.vivo=window.FIESTA_V.make({get m(){return g.S?.s?.m?.sd===m.sd?g.S.s.m:m},D,me:c.me,h:s.h,mode,pen:R.fiPen,name:i=>esc(nm(c,i)),ava,loc:mode==='local'?g.vl:null,on:i=>!!g.S.pl.find(p=>p.p===g.S.st[i])?.on,cast:o=>g.cast?.(o)})}
function mini(E,c){
  const s=c.s,m=s.m,D=window.FIESTA_M[m.g],g=c.g,key=`${s.id}.${m.sd}.${c.me}`,old=E.querySelector('#fi-mini');g.fc=c;
  if(c.can&&c.ui.res==null){
    if(old?.dataset.key===key){const w=$('fi-wt');if(w)w.textContent=g.mode==='local'||s.h<2?'':waitTxt(c,{...m,r:m.r.map((v,i)=>i===c.me?0:v)});return}
    const solo=m.k==='uno'&&m.tm[c.me]===1,ui=c.ui,intro=note=>{
      if(!$('fi-mini')?.isConnected)return;
      $('fi-mini').innerHTML=`${d3()?'<div class="fi-ln" id="fi-ln"></div>':''}<p class="fi-kd">${KIND[m.k]}${m.k==='duelo'?` · ${m.sk?`${pl(m.sk,'moneda','monedas')} en juego`:'sin monedas en juego'}`:''}</p><h3>${D.n}</h3>${sides(c,m)}<p>${D.d}</p>${ROLE[D.id]?`<p><b>${ROLE[D.id][+solo]}</b></p>`:''}${note?`<p class="fi-pr">${note}</p>`:''}
        <button class="mj-btn big2" id="fi-go">${g.mode==='local'&&s.h>1?`Soy ${esc(nm(c,c.me))}: ¡empezar!`:'¡Empezar!'}</button>${D.choice?'':'<button class="mj-btn alt" id="fi-try">Probar antes, sin que cuente</button>'}<p class="fi-wt" id="fi-wt"></p>`;
      if(d3())F.lineup($('fi-ln'),m.pl.map(i=>({i,mood:i===c.me?'cheer':'idle',h:m.k==='uno'&&m.tm[i]?1.1:.01,t:'#ffd23f'})),{bg:['#3a2a6b','#1f5f8c','#7a3148','#1f6a4a'][m.g%4],floor:['#e0457b','#ee7623','#2a78c9','#8a4fbf'][m.g%4]});$('fi-go').onclick=()=>run(0);if($('fi-try'))$('fi-try').onclick=()=>run(1);mini(E,g.fc)};
    const run=async test=>{
      const M=$('fi-mini');M.innerHTML=`<p class="fi-kd">${D.n}${test?' · prueba':''}</p><div id="fi-vs"></div><div class="sb"><div class="fm fm-${D.id}"></div><div class="sb-o"></div></div><p class="fi-wt" id="fi-wt"></p>`;const F=M.querySelector('.fm'),V=vivo(c);V?.mount($('fi-vs'));M.scrollIntoView({block:'start',behavior:'instant'});
      if(V&&!test&&!V.done)await new Promise(r=>V.ready(F,r));
      if(!D.choice)for(const t of ['3','2','1']){F.innerHTML=`<div class="fi-321">${t}</div>`;await new Promise(r=>setTimeout(r,600));if(!F.isConnected)return}
      F.innerHTML='';let done=0;V?.begin(M.querySelector('.sb'),test);
      // En un solo móvil cada persona recibe un azar distinto, para que mirar al anterior no dé ventaja.
      D.play(F,{r:window.FIESTA_SEED(m.sd+(g.mode==='local'?c.me*7919:0)+(test?1+rnd(1e6):0)),solo,m,n:s.np,me:c.me,v:V,end:v=>{if(done||!F.isConnected)return;done=1;V?.end();const b=V&&!test?V.hits.slice():[];v=Math.max(0,Math.min(D.max,Math.round(v)));
        if(test)return intro(`En la prueba: <b>${D.f(v,m)}</b>.`);
        if(g.ui!==ui&&g.ui.res!=null)return;g.ui.res=v;g.ui.hb=b;g.fc.send({t:'pt',v,b})}})};
    E.innerHTML=`<div class="fi-mini" id="fi-mini" data-key="${key}"></div>`;intro();return}
  // Si el resultado se perdió por el camino, se vuelve a enviar.
  if(c.can&&c.ui.res!=null){const v=c.ui.res,b=c.ui.hb,ui=c.ui;setTimeout(()=>{if(g.ui===ui&&!ui.sent)g.fc.send({t:'pt',v,b})},50)}
  const V=g.mode!=='local'&&s.h>1?vivo(c):null;
  E.innerHTML=`<div class="fi-mini"><p class="fi-kd">${KIND[m.k]}</p><h3>${D.n}</h3>${c.ui.res!=null&&!D.choice?`<p class="fi-you">${D.f(c.ui.res,m)}</p>`:c.ui.res!=null?'<p>Tu elección está guardada.</p>':`${sides(c,m)}<p>${D.d}</p>`}
    <ul class="fi-ls">${m.pl.map(i=>`<li>${ava(i)}<b>${esc(nm(c,i))}</b><span>${m.r[i]==null&&!(i===c.me&&c.ui.res!=null)?'Jugando…':'Listo'}</span></li>`).join('')}</ul>${V?`<p class="fi-wt">${m.pl.includes(c.me)?'Ya has acabado, pero puedes seguir molestando a los que quedan.':'No juegas este, pero el público también puede molestar.'}</p><div id="fi-vs"></div>`:''}</div>`;V?.mount($('fi-vs'));
}
function result(E,c){
  const s=c.s,m=s.m,D=window.FIESTA_M[m.g],W=m.w,ord=m.pl.slice().sort((a,b)=>W.includes(b)-W.includes(a)||m.pz[b]-m.pz[a]||(D.choice?0:DIR(m.g,m.r[b],m.r[a])));
  const t=m.k==='equipos'?W.length?`Gana el equipo ${m.tm[W[0]]?'naranja':'azul'}`:'Empate':!W.length?'Nadie gana':m.k==='uno'?W.length===1&&m.tm[W[0]]?`${esc(nm(c,W[0]))} puede con todos`:'Ganan los que iban juntos':`¡Gana${W.length>1?'n':''} ${and(W.map(i=>esc(nm(c,i))))}!`;
  const first=!E.querySelector('#fi-res');if(!first&&d3())return;
  E.innerHTML=`<div class="fi-mini" id="fi-res">${d3()?'<div class="fi-ln" id="fi-ln"></div>':''}<p class="fi-kd">${D.n} · ${KIND[m.k]}</p><h3>${t}</h3>${m.k==='equipos'?`<p>Media del equipo azul: ${D.f(Math.round(m.av[0]),m)}. Media del naranja: ${D.f(Math.round(m.av[1]),m)}.</p>`:D.id==='penaltis'?`<p>El portero para ${m.av[0]} de ${m.av[1]}.</p>`:''}
    <ul class="fi-ls">${ord.map(i=>`<li class="${W.includes(i)?'win':''} ${m.k==='equipos'?'t'+m.tm[i]:''}">${ava(i)}<b>${esc(nm(c,i))}<small>${D.f(m.r[i],m)}</small></b><span class="${m.pz[i]<0?'neg':''}">${m.pz[i]?`${m.pz[i]>0?'+':'−'}${Math.abs(m.pz[i])} ${coinI}`:'0'}</span></li>`).join('')}</ul></div>`;
  if(d3())F.lineup($('fi-ln'),m.pl.map(i=>({i,mood:W.includes(i)?'cheer':'sad',h:W.includes(i)?1.3:.01,t:'#ffd23f'})),{party:W.length,bg:'#1f3f7a',floor:'#e0457b'});
}
const BO={minis:['Rey de los minijuegos',n=>pl(n,'minijuego ganado','minijuegos ganados')],pasos:['Trotamundos',n=>pl(n,'casilla recorrida','casillas recorridas')],rojas:['Mala pata',n=>pl(n,'casilla roja','casillas rojas')],objetos:['Manitas',n=>pl(n,'objeto usado','objetos usados')],rico:['Hucha de oro',n=>pl(n,'moneda ganada','monedas ganadas')]};
const eq=(s,a,b)=>s.w[a]===s.w[b]&&s.c[a]===s.c[b];
function final(E,c){const s=c.s,r=R.fiRank(s);if(d3()&&E.querySelector('#fi-fin'))return;
  E.innerHTML=`<div class="fi-mini" id="fi-fin">${d3()?'<div class="fi-ln tall" id="fi-ln"></div>':''}<h3>Coronas de regalo</h3>${s.bo.map(([k,n,...w])=>`<p class="fi-bo">${crownI}<span><b>${BO[k][0]}:</b> ${and(w.map(i=>esc(nm(c,i))))}<small>${BO[k][1](n)}</small></span></p>`).join('')||'<p>Esta vez no hay.</p>'}
    <h3 style="margin-top:22px">Clasificación</h3><ol class="fi-ls">${r.map(i=>`<li class="${eq(s,i,r[0])?'win':''}"><em>${r.findIndex(j=>eq(s,i,j))+1}</em>${ava(i)}<b>${esc(nm(c,i))}<small>${pl(s.wm[i],'minijuego ganado','minijuegos ganados')}</small></b><span>${crownI}${s.w[i]} ${coinI}${s.c[i]}</span></li>`).join('')}</ol></div>`;
  if(d3()){const pos=i=>r.findIndex(j=>eq(s,i,j)),o=r.slice(0,Math.min(8,r.length)),l=[];o.forEach((i,k)=>k%2?l.unshift(i):l.push(i));F.lineup($('fi-ln'),l.map(i=>({i,mood:pos(i)<1?'cheer':pos(i)<3?'idle':'sad',h:[2.6,1.7,1,.01][Math.min(3,pos(i))],t:['#ffd23f','#d5dbe2','#d08a4e','#fff'][Math.min(3,pos(i))]})),{party:1,top:1.6,bg:'#5a1f4a',floor:'#1f8a7a'})}}

const row=(ic,t,d,x)=>`<button class="fi-op" ${x}>${ic}<span><b>${t}</b><small>${d}</small></span></button>`;
function panel(c){
  const {s,me,ui}=c,P=c.panel,b=B[s.b],riv=range(s.np,i=>i).filter(i=>i!==me),on=(q,f)=>P.querySelectorAll(q).forEach(e=>e.onclick=()=>f(e)),rv=a=>`<div class="fi-ops">${riv.map(i=>row(ava(i),esc(nm(c,i)),`${pl(s.w[i],'corona','coronas')} · ${pl(s.c[i],'moneda','monedas')} · corona a ${pl(R.fiDist(b,s.p[i],s.k),'casilla','casillas')}`,`data-r="${i}"`)).join('')}</div>`;
  if(s.ph==='turno'){
    const o=ui.o;
    if(o!=null){
      P.innerHTML=`<div class="mj-card"><h3>${IT[o].n}</h3><p class="mj-sub">${IT[o].d}</p>${IT[o].rv?rv():IT[o].k==='truco'?`<div class="fi-nu">${range(10,i=>`<button data-x="${i+1}">${i+1}</button>`).join('')}</div>`:'<button class="mj-btn big2" id="fi-use">Usar</button>'}<button class="mj-btn alt" id="fi-bk" style="width:100%;margin-top:10px">Volver</button></div>`;
      on('[data-r]',e=>c.send({t:'obj',o,r:+e.dataset.r}));on('[data-x]',e=>c.send({t:'obj',o,x:+e.dataset.x}));on('#fi-use',()=>c.send({t:'obj',o}));on('#fi-bk',()=>{ui.o=null;c.again()});return}
    const it=[...new Set(s.it[me])];
    P.innerHTML=`<button class="mj-btn big2" id="fi-roll">${s.fx===11?'Lanzar los dos dados':s.fx?`Avanzar ${s.fx}`:'Lanzar el dado'}</button>${it.length&&!s.us?`<h3 class="fi-h">Antes puedes usar un objeto</h3><div class="fi-ops">${it.map(o=>row(itI(o),IT[o].n,IT[o].d,`data-o="${o}" ${IT[o].k==='cepo'&&s.tr.some(q=>q[0]===s.p[me])?'disabled':''}`)).join('')}</div>`:''}`;
    on('#fi-roll',()=>c.send({t:'dado'}));on('[data-o]',e=>{ui.o=+e.dataset.o;c.again()})}
  else if(s.ph==='ruta'){const nx=b.nx[s.p[me]];P.innerHTML=`<div class="fi-ops">${nx.map((n,j)=>row(`<i class="fi-ab">${j?'B':'A'}</i>`,j?'Tomar el atajo':'Seguir por el camino',`Por ahí, la corona está a ${pl(R.fiDist(b,n,s.k)+1-(n===s.k?R.fiDist(b,n,s.k):0),'casilla','casillas')}`,`data-i="${n}"`)).join('')}</div>`;on('[data-i]',e=>c.send({t:'ruta',i:+e.dataset.i}))}
  else if(s.ph==='corona'){P.innerHTML=`<div class="fi-ops"><button class="mj-btn big2" id="fi-si">Comprar la corona por ${COST} monedas</button><button class="mj-btn alt" id="fi-no">Ahora no</button></div>`;on('#fi-si',()=>c.send({t:'si'}));on('#fi-no',()=>c.send({t:'no'}))}
  else if(s.ph==='tienda'){P.innerHTML=`<div class="fi-ops">${s.sh.map(o=>row(itI(o),`${IT[o].n} · ${pl(IT[o].p,'moneda','monedas')}`,IT[o].d,`data-o="${o}" ${IT[o].p>s.c[me]?'disabled':''}`)).join('')}<button class="mj-btn alt" id="fi-no">No comprar nada</button></div>`;on('[data-o]',e=>c.send({t:'compra',o:+e.dataset.o}));on('#fi-no',()=>c.send({t:'no'}))}
  else if(s.ph==='duelo'){P.innerHTML=rv();on('[data-r]',e=>c.send({t:'reta',r:+e.dataset.r}))}
}
const U={fiesta:{n:'El Fiestón',grupo:1,time:'20 a 45 min',d:'Una fiesta en 3D: tableros largos, coronas, objetos y treinta y un minijuegos. También a solas contra la máquina.',col:(s,i)=>FC[i%8],
  rules:[`Lanza el dado y recorre el tablero. Gana quien acabe con más <b>coronas</b>; si hay empate, quien tenga más <b>monedas</b>.`,`Al pasar por la casilla de la corona puedes comprarla por <b>${COST} monedas</b>. Después aparece en otro sitio.`,'Cuando todos han tirado llega un <b>minijuego</b>: todos contra todos, por equipos o uno contra todos. En una sala salís todos a la vez, cada persona en su móvil, y ves cómo van los rivales. En un solo móvil se juega por turnos contra la repetición de los demás. Los premios son monedas.','Mientras juegas se carga una <b>jugarreta</b>: tinta, terremoto, boca abajo, hielo, acelerón, encoger o pelmas. Cuando esté lista, toca a un rival para fastidiarlo. Cada golpe a la máquina, o a quien ya ha jugado en el mismo móvil, le baja la puntuación un 12 %.','Las casillas dan o quitan monedas, regalan objetos, abren la tienda, provocan duelos o despiertan al mapache. Debajo del tablero tienes la lista.','Puedes llevar hasta tres <b>objetos</b> y usar uno por turno, antes de tirar.','En las dos últimas rondas, las casillas azules y rojas valen el doble. Al final se regalan dos coronas: a quien más minijuegos ha ganado y otra por sorpresa.'],
  who:(s,c)=>{if(c.end){const r=R.fiRank(s),w=r.filter(i=>eq(s,i,r[0]));return `¡Gana${w.length>1?'n':''} ${and(w.map(i=>nm(c,i)))}!`}
    const T=nm(c,s.t),mine=(c.g.mode!=='local'||s.h===1)&&c.me===s.t;return s.ph==='mini'?'¡Minijuego!':s.ph==='res'?'Resultado':mine?'Te toca':`Turno de ${T}`},
  stat:()=>'',note:()=>'',hint:c=>({turno:'Usa un objeto si quieres y lanza el dado.',ruta:`El camino se divide. Te quedan ${pl(c.s.le,'paso','pasos')}.`,corona:'¡Has llegado a la corona!',tienda:`La tienda. Tienes ${pl(c.s.c[c.me],'moneda','monedas')}.`,duelo:'Elige con quién te bates.',mini:'',res:''})[c.s.ph],
  anim,
  paint(E,c){
    const {s,me}=c;if(s.ph!=='mini'&&c.g.vivo){c.g.vivo.stop();c.g.vivo=null}if(c.end)return final(E,c);if(s.ph==='mini')return mini(E,c);
    if(s.ph==='res'){result(E,c);if(c.can){const t=c.ui.t0??=Date.now(),l=Math.max(0,1800-(Date.now()-t));c.panel.innerHTML=`<button class="mj-btn big2" id="fi-nx" ${l?'disabled':''}>${s.m.k==='duelo'?'Seguir':s.rd>=s.ro?'Ver el final':`Empezar la ronda ${s.rd+1}`}</button>`;const b=$('fi-nx');b.onclick=()=>c.send({t:'sig'});if(l)setTimeout(()=>b.disabled=false,l)}return}
    const go=c.can&&s.ph==='ruta'?B[s.b].nx[s.p[me]]:[];const op=E.querySelector('.fi-leg')?.open;show(E,c,vis(s),go,n=>c.send({t:'ruta',i:n}));if(op)E.querySelector('.fi-leg').open=true;
    if(!d3())go.forEach((n,j)=>{const q=E.querySelector(`[data-n="${n}"]`);q.querySelector('.ic').outerHTML=`<text class="fi-abt" y="2">${j?'B':'A'}</text>`;q.onclick=()=>c.send({t:'ruta',i:n})});
    if(c.can)panel(c);
  }}};
return {U,TH:{fiesta:th('#8cc97a',`<svg width="160" height="100" viewBox="0 18 100 62" preserveAspectRatio="xMidYMid slice">${SCN[0]}<g class="fi-way"><path d="M8 72L30 66 52 70 74 62 94 66"/></g>${[[8,72,'a'],[30,66,'s'],[52,70,'e'],[74,62,'a'],[94,66,'r']].map(([x,y,k])=>`<g transform="translate(${x} ${y})" class="fi-sq"><circle r="5" fill="${TC[k]}"/><g class="ic">${TI[k]}</g></g>`).join('')}<svg x="21" y="48" width="17" height="17" viewBox="0 0 40 40">${FA[0]}</svg><svg x="66" y="44" width="17" height="17" viewBox="0 0 40 40">${FA[2]}</svg><g transform="translate(52 58) scale(1.500)">${CROWN}</g></svg>`)},
  REASON:{fiesta:'Se acabó la fiesta.'}};
};
}
