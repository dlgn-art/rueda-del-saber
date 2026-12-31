// Volantazo: circuitos y física de los karts. Sin pantalla, para poder probarlo suelto (juegos-mesa/karts.js).
// Un circuito es una curva cerrada con una muestra por metro. Cada kart sabe por qué metro va (T, contando vueltas) y a qué
// distancia del centro (d, positivo a la derecha). Cada móvil mueve su kart; quien lleva la sala mueve además los de la máquina.
window.KARTS_P=(()=>{
const PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),mod=(a,n)=>((a%n)+n)%n;
/* Puntos: [x,z,altura,ancho,bordes]. Bordes, izquierdo y derecho: g hierba, m muro, a abismo; i, hielo.
   J saltos: [punto, largo del hueco]. B filas de cajas, Z bandas de turbo [vuelta 0-1, d].
   Las medidas de los puntos se agrandan con BIG, UP y WIDE. Los saltos de más y los peligros se reparten solos: S=[saltos sin hueco, saltos con hueco], E metros entre peligros. */
const BIG=1.6,UP=1.3,WIDE=7;
const C=[
{id:'huerta',S:[3,0],E:74,n:'Huerta Revuelta',d:'Ancha y con hierba a los lados. Ovejas sueltas, tres rampas y un puente sin barandilla.',dif:1,y0:-.5,
 P:[[0,0,0,14,'gg'],[45,0,0,14,'gg'],[88,6,0,14,'gg'],[112,38,0,14,'gg'],[98,76,1,13,'gg'],[62,86,4,11,'aa'],[32,102,5,11,'aa'],[-4,112,2,13,'gg'],[-46,100,0,14,'gg'],[-62,64,0,14,'mg'],[-94,48,0,14,'gg'],[-112,18,0,14,'gg'],[-102,-14,0,14,'gg'],[-68,-18,0,14,'gg'],[-34,-2,0,14,'gg']],
 J:[],B:[.12,.4,.62,.84],Z:[[.22,-3],[.7,3]]},
{id:'puerto',S:[2,1],E:68,n:'Puerto Salado',d:'Muelles de madera sobre el mar. En los tramos sin muro te caes al agua, y hay dos saltos entre barcos.',dif:2,y0:-3,
 P:[[0,0,0,13,'mm'],[48,0,0,13,'mm'],[86,-8,0,13,'ma'],[102,-42,0,12,'ma'],[84,-76,0,12,'aa'],[46,-82,0,12,'aa'],[14,-82,0,12,'aa'],[-20,-84,0,12,'am'],[-54,-104,0,13,'mm'],[-92,-98,0,13,'ma'],[-108,-62,0,12,'aa'],[-104,-22,0,12,'aa'],[-78,0,0,13,'am'],[-38,0,0,13,'mm']],
 J:[[6,13]],B:[.1,.33,.6,.86],Z:[[.27,0],[.72,2]]},
{id:'desierto',S:[2,1],E:64,n:'Cañón Pelado',d:'Un ocho con un puente que cruza por encima de la salida. Las curvas de arriba no tienen borde.',dif:2,y0:-9,
 P:[[0,0,0,14,'mm'],[42,0,0,14,'mm'],[86,12,1,13,'mg'],[104,48,3,13,'ga'],[80,82,5,12,'aa'],[42,80,7,12,'aa'],[22,48,8,11,'aa'],[20,8,8,11,'mm'],[18,-30,8,12,'aa'],[16,-72,7,13,'aa'],[0,-108,4,13,'ag'],[-44,-122,2,13,'gg'],[-88,-94,1,13,'gm'],[-104,-44,0,13,'gm'],[-84,-8,0,14,'gm'],[-40,0,0,14,'mm']],
 J:[[8,12]],B:[.14,.36,.66,.86],Z:[[.24,0],[.78,-3]]},
{id:'glaciar',S:[2,1],E:62,n:'Glaciar Patoso',d:'El hielo azul resbala: gira antes de lo que crees. Los bordes de los témpanos dan al agua.',dif:3,y0:-3,
 P:[[0,0,0,14,'gg'],[46,0,0,14,'gg'],[86,-14,0,14,'ggi'],[100,-52,0,14,'mgi'],[74,-84,0,13,'aai'],[34,-78,1,13,'aa'],[4,-70,3,12,'aa'],[-22,-86,4,12,'aa'],[-40,-118,3,13,'agi'],[-74,-134,2,14,'mgi'],[-104,-114,1,13,'gg'],[-109,-74,0,13,'aa'],[-109,-28,0,13,'aa'],[-84,-2,0,14,'gg'],[-38,0,0,14,'gg']],
 J:[[11,11]],B:[.11,.38,.6,.84],Z:[[.3,0],[.67,0]]},
{id:'volcan',S:[2,1],E:58,n:'Volcán Cascarrabias',d:'Subes al cráter esquivando chorros de lava y saltas tres ríos. Casi nada tiene borde.',dif:3,y0:-4,
 P:[[0,0,0,13,'mm'],[44,0,0,13,'mm'],[84,10,2,12,'ma'],[100,46,5,11,'aa'],[76,78,8,11,'aa'],[38,78,10,11,'aa'],[2,78,10,11,'aa'],[-32,84,9,11,'am'],[-58,120,7,12,'mm'],[-98,134,5,12,'mm'],[-125,104,3.5,13,'aa'],[-126,58,2.5,13,'aa'],[-126,14,2,13,'aa'],[-114,-10,1,13,'am'],[-86,-18,0,13,'mm'],[-44,-2,0,13,'mm']],
 J:[[5,13],[10,12]],B:[.1,.31,.58,.87],Z:[[.2,0],[.66,0]]},
{id:'estacion',S:[2,2],E:56,n:'Estación Cometa',d:'Una cinta de luces en mitad del espacio, sin un solo muro. Aquí se cae todo el mundo.',dif:4,y0:-55,
 P:[[0,0,0,14,'aa'],[44,0,0,14,'aa'],[88,-6,2,13,'aa'],[116,-38,5,12,'aa'],[102,-76,8,12,'aa'],[64,-84,10,12,'aa'],[36,-58,8,12,'aa'],[6,-50,5,12,'aa'],[-24,-66,3,12,'aa'],[-40,-100,2,12,'aa'],[-70,-124,2,12,'aa'],[-104,-118,4,12,'aa'],[-122,-80,6,12,'aa'],[-122,-40,4,12,'aa'],[-104,-6,1,13,'aa'],[-66,6,0,14,'aa'],[-32,0,0,14,'aa']],
 J:[[12,13]],B:[.09,.32,.55,.88],Z:[[.17,0],[.46,2],[.68,0]]}];

const RAMP=9,RH=2.1,cache={};
function build(ci){
  if(cache[ci])return cache[ci];const D=C[ci],n=D.P.length,fine=[],at=[];
  // Curva suave (Catmull-Rom centrípeta) y después una muestra por metro
  const Q=D.P.map(p=>[p[0]*BIG,p[1]*BIG,p[2]*UP,p[3]+WIDE,p[4]]),pt=i=>Q[mod(i,n)],kn=(a,b)=>Math.sqrt(Math.hypot(b[0]-a[0],b[1]-a[1]))||1e-3;
  for(let i=0;i<n;i++){const [a,b,c,d]=[pt(i-1),pt(i),pt(i+1),pt(i+2)],t0=0,t1=kn(a,b),t2=t1+kn(b,c),t3=t2+kn(c,d);
    for(let j=0;j<60;j++){const t=t1+(t2-t1)*j/60,u=j/60,s=u*u*(3-2*u),q=k=>{const A1=(t1-t)/(t1-t0)*a[k]+(t-t0)/(t1-t0)*b[k],A2=(t2-t)/(t2-t1)*b[k]+(t-t1)/(t2-t1)*c[k],A3=(t3-t)/(t3-t2)*c[k]+(t-t2)/(t3-t2)*d[k],B1=(t2-t)/(t2-t0)*A1+(t-t0)/(t2-t0)*A2,B2=(t3-t)/(t3-t1)*A2+(t-t1)/(t3-t1)*A3;return (t2-t)/(t2-t1)*B1+(t-t1)/(t2-t1)*B2};
      fine.push([q(0),q(1),lerp(b[2],c[2],s),lerp(b[3],c[3],s),b[4],i,j])}}
  const cum=[0];for(let i=0;i<fine.length;i++){const a=fine[i],b=fine[(i+1)%fine.length];cum.push(cum[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
  const N=Math.round(cum[fine.length]),k=cum[fine.length]/N,z=()=>new Float32Array(N),T={ci,D,N,x:z(),z:z(),y:z(),w:z(),tx:z(),tz:z(),k:z(),el:[],er:[],ice:new Uint8Array(N),gap:new Uint8Array(N),ramp:new Uint8Array(N),y0:D.y0,jumps:[]};
  for(let i=0,f=0;i<N;i++){while(cum[f+1]<i*k)f++;const a=fine[f],b=fine[(f+1)%fine.length],u=(i*k-cum[f])/((cum[f+1]-cum[f])||1);T.x[i]=lerp(a[0],b[0],u);T.z[i]=lerp(a[1],b[1],u);T.y[i]=lerp(a[2],b[2],u);T.w[i]=lerp(a[3],b[3],u);T.el[i]=a[4][0];T.er[i]=a[4][1];T.ice[i]=a[4][2]==='i'?1:0;if(at[a[5]]==null)at[a[5]]=i}
  for(let i=0;i<N;i++){const a=mod(i-1,N),b=(i+1)%N,x=T.x[b]-T.x[a],y=T.z[b]-T.z[a],l=Math.hypot(x,y);T.tx[i]=x/l;T.tz[i]=y/l}
  for(let i=0;i<N;i++){const a=mod(i-2,N),b=(i+2)%N;T.k[i]=wrap(Math.atan2(T.tx[b],T.tz[b])-Math.atan2(T.tx[a],T.tz[a]))/4}
  T.at=at;T.pads=D.Z.map(([f,d])=>({s:Math.round(f*N),d}));
  const gapD=(a,b)=>Math.min(mod(a-b,N),mod(b-a,N)),row=D.B.map(f=>Math.round(f*N));
  const jump=(j,g)=>{T.jumps.push({s:j,g});for(let i=0;i<RAMP;i++){const q=mod(j-RAMP+i,N);T.ramp[q]=1;T.y[q]+=RH*((i+1)/RAMP)**2}if(g){for(let i=0;i<g;i++)T.gap[(j+i)%N]=1;for(let i=-6;i<g+5;i++){const q=mod(j+i,N);T.el[q]=T.er[q]='a'}}T.pads.push({s:mod(j-30,N),d:0,w:T.w[mod(j-30,N)]/2-1.5})};
  for(const [p,g] of D.J)jump(at[p],g);
  // Más saltos, en los sitios más rectos que queden libres y sin otra pista cerca
  for(let m=0;m<D.S[0]+D.S[1];m++){const g=m<D.S[1]?10:0;let b=.026,bs=-1;for(let i=60;i<N-50;i+=3){if(T.jumps.some(q=>gapD(q.s,i)<74)||row.some(q=>mod(q-i+12,N)<32)||T.pads.some(p=>gapD(p.s,i)<34))continue;let k=0;for(let q=-26;q<44;q+=2)k=Math.max(k,Math.abs(T.k[mod(i+q,N)]));if(k>=b)continue;let near=0;for(let q=0;q<N;q+=3)if(gapD(q,i)>50&&Math.hypot(T.x[q]-T.x[i],T.z[q]-T.z[i])<30)near=1;if(!near){b=k;bs=i}}if(bs>=0)jump(bs,g)}
  T.boxes=[];row.forEach((s,r)=>{const w=T.w[s]/2-2.2,c=6;for(let i=0;i<c;i++)T.boxes.push({s,d:lerp(-w,w,i/(c-1)),r})});
  // Peligros: m se pasea de lado a lado, f está quieto y c cae (o brota) por turnos. Siempre queda un hueco por donde pasar.
  T.haz=[];let nh=0;for(let i=62;i<N-34;i++){if(T.jumps.some(j=>mod(i-j.s,N)<44||mod(j.s-i,N)<36)||row.some(q=>gapD(q,i)<15)||T.pads.some(p=>gapD(p.s,i)<8))continue;
    const h=T.w[i]/2-2.4,k=nh%4,e=nh%2?1:-1,f=(s,d)=>T.haz.push({k:'f',s:mod(s,N),a:0,p:1,o:0,d0:d});
    if(k===0||k===3)T.haz.push({k:'m',s:i,a:h-.6,p:5.2-D.dif*.35,o:nh*1.7,d0:0});
    else if(k===1){f(i,e*h);f(i,e*(h-3.6));f(i+13,-e*h);f(i+13,-e*(h-3.6))}
    else [-1,0,1].forEach(j=>T.haz.push({k:'c',s:i,a:0,p:4.4-D.dif*.25,o:j/3+nh*.21,d0:j*h*.78}));
    nh++;i+=D.E-1}
  return cache[ci]=T}
const hazD=(h,t)=>h.d0+(h.a?h.a*Math.sin(t*2*PI/h.p+h.o):0);
// Altura del que cae: 0 abajo, 1 arriba. Avisa temblando antes de bajar
const hazY=(h,t)=>{if(h.k!=='c')return 0;const u=mod(t/h.p+h.o,1);return u<.6?1:u<.67?1-(u-.6)/.07:u<.84?0:(u-.84)/.16};
const SH=6; // metros de hierba a cada lado
const DEEP=-1e6;
// Altura del suelo en el metro s y a distancia d del centro
function floor(T,s,d,fly){const i=mod(Math.floor(s),T.N),j=(i+1)%T.N,h=T.w[i]/2;if(!fly&&(T.gap[i]||Math.abs(d)>h+.5&&(d<0?T.el[i]:T.er[i])==='a'))return DEEP;return lerp(T.y[i],T.gap[j]&&!T.gap[i]?T.y[i]:T.y[j],mod(s,1))}
function put(T,s,d){const i=mod(Math.floor(s),T.N),j=(i+1)%T.N,u=mod(s,1);return [lerp(T.x[i],T.x[j],u)-T.tz[i]*d,lerp(T.z[i],T.z[j],u)+T.tx[i]*d,Math.atan2(T.tx[i],T.tz[i]),lerp(T.y[i],T.y[j],u)]}

/* ---------- Objetos ---------- */
const IT=[
 {k:'turbo',n:'Guindilla',v:'¡Turbo!',w:[3,4,6]},
 {k:'escudo',n:'Pompa',v:'Te protege de un golpe',w:[4,3,2]},
 {k:'alas',n:'Alas',v:'Cinco segundos sin poder caerte',w:[2,3,4]},
 {k:'erizo',n:'Erizo rodante',v:'Persigue a quien va delante',at:1,w:[2,6,5]},
 {k:'pringue',n:'Charco de pringue',v:'Se queda detrás de ti',at:1,w:[7,4,1]},
 {k:'tarta',n:'Tarta de nata',v:'A la cara de los que van delante',at:1,w:[0,3,4]},
 {k:'seismo',n:'Terremoto',v:'Frena a todos los rivales',at:1,w:[1,1,3]},
 {k:'petardo',n:'Petardo',v:'¡Era un petardo!',bad:1,w:[2.5,1.7,.8]},
 {k:'loco',n:'Volante loco',v:'Izquierda es derecha',bad:1,w:[2.5,1.7,.8]},
 {k:'pinchazo',n:'Pinchazo',v:'Vas más despacio',bad:1,w:[2,1.4,.6]}];
const ix=Object.fromEntries(IT.map((t,i)=>[t.k,i]));
const pick=(rank,r)=>{const c=rank<.2?0:rank<.65?1:2,s=IT.reduce((a,t)=>a+t.w[c],0);let q=r*s;for(let i=0;i<IT.length;i++)if((q-=IT[i].w[c])<0)return i;return 0};

/* ---------- Carrera ----------
   o: {track, np, laps, me (-1 si solo mira), own(i) si este móvil lo mueve, level, on(tipo,datos)} */
const VMAX=25,G=30;
function race(o){
  const T=o.track,N=T.N,rnd=o.rnd||Math.random,Z={t:0,go:0,o,T,objs:[],goal:o.laps*N,box:T.boxes.map(()=>0)},say=(k,...a)=>o.on?.(k,...a);let uid=1;
  const K=Z.K=Array.from({length:o.np},(_,i)=>{const s=-5-i*3.4,d=i%2?4:-4,[x,z,th,y]=put(T,s,d);
    return {i,own:o.own(i),bot:i!==o.me,T:s,s:mod(s,N),d,x,z,y,th,vd:th,v:0,vy:0,air:0,st:0,tm:0,safe:s,spin:0,inv:0,turbo:0,shield:0,fly:0,loco:0,flat:0,nata:0,slow:0,it:-1,rol:0,dr:0,dt:0,steer:0,fin:0,rk:i+1,lane:(i%4-1.5)*3.4,uT:3,wob:rnd()*9,skill:0,falls:0,hits:0,seen:0}});
  const total=k=>k.fin?1e7-k.fin:k.T;
  const rank=()=>K.slice().sort((a,b)=>total(b)-total(a)||a.i-b.i).forEach((k,j)=>k.rk=j+1);
  Z.rank=rank;
  const locate=(k)=>{ // proyección sobre el centro, buscando solo cerca de donde estaba
    let b=1e9,bi=0;const c=Math.floor(k.s);for(let j=-14;j<=14;j++){const i=mod(c+j,N),q=(T.x[i]-k.x)**2+(T.z[i]-k.z)**2;if(q<b){b=q;bi=i}}
    const px=k.x-T.x[bi],pz=k.z-T.z[bi],f=clamp(px*T.tx[bi]+pz*T.tz[bi],-1,1);let s=mod(bi+f,N),ds=s-k.s;if(ds>N/2)ds-=N;if(ds<-N/2)ds+=N;k.s=s;k.T+=ds;k.d=-px*T.tz[bi]+pz*T.tx[bi];return bi};
  const place=k=>{const p=put(T,k.s,k.d);k.x=p[0];k.z=p[1];return p};
  // Golpe: el escudo lo para; después hay un momento de respiro
  Z.hit=(k,why,by=-1)=>{if(k.inv>0||k.st||k.fin||!k.own)return 0;if(k.shield>0){k.shield=0;k.inv=1;say('escudo',k);return 1}k.spin=1.15;k.inv=2.8;k.turbo=0;k.dr=0;k.v*=.4;k.hits++;say('golpe',k,why,by);return 2};
  const fall=k=>{k.st=1;k.tm=1.15;k.falls++;k.rep=k.T-(k.lastT??-99)<70?(k.rep||0)+1:0;k.lastT=k.T;k.turbo=0;k.dr=0;say('cae',k)};
  function back(k){ // vuelve a la pista, antes del salto si se ha caído en él
    let s=k.safe;for(const j of T.jumps){const q=mod(j.s-mod(s,N),N);if(q<42)s-=42-q}
    k.T=s;k.s=mod(s,N);k.d=0;const p=place(k);k.y=p[3]+4;k.th=k.vd=p[2];k.v=0;k.vy=0;k.st=0;k.spin=0;k.inv=2.2;k.air=0;k.fly=k.rep>1?4.5:0;say('vuelve',k)}
  const give=(k,i)=>{const t=IT[i];if(!t.bad){k.it=i;say('objeto',k,i);return}
    say('malo',k,i);if(t.k==='petardo'){k.inv=0;Z.hit(k,'petardo')}else if(t.k==='loco')k.loco=4.5;else k.flat=4.5};
  // Lanza el objeto. n es lo que se manda a los demás móviles.
  Z.use=k=>{if(k.it<0||k.st||k.spin>0||k.fin)return;const i=k.it,t=IT[i].k;k.it=-1;say('usa',k,i);
    if(t==='turbo')k.turbo=2.2;else if(t==='escudo')k.shield=12;else if(t==='alas')k.fly=5;
    else if(t==='erizo'||t==='pringue'){const e=t==='erizo';Z.spawn({k:t,id:k.i*1000+uid++%1000,o:k.i,T:k.T+(e?3.5:-3.2),d:clamp(k.d,-T.w[Math.floor(k.s)]/2+.6,T.w[Math.floor(k.s)]/2-.6)},1)}
    else{Z.fx(t,k.i);say('manda',{t:'e',k:i,o:k.i})}};
  Z.spawn=(b,mine)=>{b.t=0;if(!Z.objs.some(q=>q.id===b.id))Z.objs.push(b);if(mine)say('manda',{t:'o',k:b.k==='erizo'?0:1,id:b.id,o:b.o,q:[Math.round(b.T*10),Math.round(b.d*10)]});say('nuevo',b)};
  Z.kill=id=>{const b=Z.objs.find(q=>q.id===id);if(b){b.dead=1;say('fuera',b)}};
  Z.fx=(t,by)=>{const B=K[by];for(const k of K)if(k!==B&&!k.fin&&k.own&&!k.st&&(t==='seismo'||total(k)>total(B))){if(k.shield>0){k.shield=0;say('escudo',k)}else if(t==='tarta')k.nata=4.5;else if(!k.air){k.slow=1.6;k.v*=.45}}say('efecto',t,by)};
  // Por dónde pasar para no llevarse un peligro por delante, lo más cerca posible de donde se quería ir
  Z.dodge=(k,tgt)=>{const L=[];let near=1e9;for(const h of T.haz){const q=mod(h.s-k.s,N);if(q<32&&q<near+3){if(q<near-3)L.length=0;near=Math.min(near,q);const t=Z.t+q/Math.max(8,k.v);if(h.k!=='c'||[-.25,0,.25].some(e=>hazY(h,t+e)<.5))L.push(hazD(h,t))}}
    if(!L.length)return tgt;const lim=T.w[mod(Math.floor(k.s+near),N)]/2-1.6;let b=1e9,o=tgt;for(let d=-lim;d<=lim;d+=.7){const f=Math.min(...L.map(q=>Math.abs(q-d))),c=Math.abs(d-tgt)+Math.abs(d-k.d)*.3+(f<3?(3-f)*20:0);if(c<b){b=c;o=d}}return o};
  // Conductor automático
  function think(k,dt){
    const c={st:0,br:0,use:0},s=Math.floor(k.s);k.wob+=dt;let tgt=k.lane+Math.sin(k.wob*.5+k.i)*1.1,kap=0;
    for(let j=4;j<30;j+=3){const q=Math.abs(T.k[(s+j)%N]);if(q>kap)kap=q}
    const lim=T.w[(s+12)%N]/2-2.2;
    for(const b of Z.objs)if(b.k==='pringue'&&!b.dead&&(b.id+k.i)%3){const q=mod(b.T-k.T,N);if(q<22&&Math.abs(b.d-tgt)<2.6)tgt=b.d+(b.d>0?-3.4:3.4)}
    if((k.i+Math.floor(k.T/37))%5)tgt=Z.dodge(k,tgt);
    for(const j of T.jumps)if(mod(j.s-k.s,N)<34)tgt=clamp(tgt,-4,4);
    tgt=clamp(tgt,-lim,lim);const L=7+k.v*.34,p=put(T,k.s+L,tgt),e=wrap(Math.atan2(p[0]-k.x,p[1]-k.z)-k.vd);c.st=clamp(-e*2.6,-1,1);if(k.v>1.25/Math.max(kap,.001)+(T.ice[s]?-3:1.5)*(k.turbo>0?1.12:1))c.br=1;
    if(k.it>=0){k.uT-=dt;const t=IT[k.it].k;if(k.uT<0){if(t==='turbo'?kap<.02&&!T.jumps.some(j=>mod(j.s-k.s,N)<20):t==='erizo'?k.rk>1:t==='tarta'?k.rk>1:1)c.use=1;else k.uT=.6}}else k.uT=1.5+rnd()*4;
    return c}
  Z.vtop=k=>{ // la máquina va algo más lenta o más rápida según el nivel y la distancia al jugador
    if(!k.bot||k.fin)return VMAX;let h=null;for(const q of K)if(!q.bot||!q.own)if(h==null||q.T>h)h=q.T;const [a,s]=[[.8,.035],[.9,.025],[.985,.015]][o.level??1];return VMAX*(a+((k.i*7)%5)*s*.5+(h==null||!Z.go?0:clamp((h-k.T)/60,-1,1)*.05))};
  function step(k,dt,c){
    for(const f of ['spin','inv','turbo','shield','fly','loco','flat','nata','slow'])if(k[f]>0)k[f]=Math.max(0,k[f]-dt);
    if(k.rol>0&&(k.rol-=dt)<=0){k.rol=0;give(k,pick(o.np>1?(k.rk-1)/(o.np-1):.5,rnd()))}
    if(k.st){k.vy-=G*dt;k.y+=k.vy*dt;k.x+=Math.sin(k.vd)*k.v*dt;k.z+=Math.cos(k.vd)*k.v*dt;k.v*=1-dt;if((k.tm-=dt)<=0)back(k);return}
    const i=Math.floor(k.s)%N,h=T.w[i]/2,e=k.d<0?T.el[i]:T.er[i],off=e==='g'&&Math.abs(k.d)>h+.3,ice=T.ice[i],ctl=k.spin>0?0:1;
    let st=clamp(c.st||0,-1,1)*(k.loco>0&&!k.fin?-1:1);
    // Derrape: se mantiene el botón girando y, al soltarlo, da un acelerón
    if(c.dr&&ctl&&!k.air&&k.v>12&&!k.dr&&Math.abs(st)>.25){k.dr=Math.sign(st);k.dt=0;say('derrapa',k)}
    if(k.dr&&(!c.dr||!ctl||k.v<9)){if(ctl&&k.dt>.8){k.turbo=Math.max(k.turbo,k.dt>1.9?1.3:.7);say('chispa',k)}k.dr=0}
    let rate=1.55;if(k.dr){k.dt+=dt;st=k.dr*.62+st*.55;rate=1.75}
    const brake=c.br||c.dr&&!k.dr&&k.v>0;
    let top=Z.vtop(k)*(off&&!(k.fly>0||k.turbo>0)?.5:1)*(k.flat>0?.62:1)*(k.slow>0?.6:1)*(k.nata>0&&k.bot?.82:1)*(k.dr?.95:1)*(c.ez&&Math.abs(k.steer)>.8?.88:1);if(k.turbo>0)top=Math.max(top*1.38,34*(k.flat>0?.7:1));
    if(!Z.go)top=0;
    if(!ctl){k.v-=k.v*2.2*dt}else if(brake)k.v=Math.max(-4,k.v-24*dt);else if(k.v<top)k.v+=(k.turbo>0?34:15*(1.12-k.v/Math.max(top,1)))*dt;else k.v-=(k.v-top)*(off?4:1.8)*dt;
    k.steer+=(st-k.steer)*Math.min(1,dt*(c.ez?26:12));if(c.ez)rate*=1.12;
    const sp=clamp(Math.abs(k.v)/9,0,1)*Math.sign(k.v||1);if(ctl)k.th-=k.steer*rate*sp*dt*(k.air?.45:1);
    const tan=Math.atan2(T.tx[i],T.tz[i]),dif=wrap(tan-k.th);
    if(!k.bot&&ctl&&Z.go)k.th+=clamp(dif,-.6,.6)*dt*(Math.abs(st)<.12?1.1:.15)+(Math.abs(dif)>1.9?Math.sign(dif)*1.6*dt:0); // un poco de ayuda para enderezar
    // Junto a un abismo, el kart de una persona se endereza solo; para caerse hay que insistir o llevarse un golpe
    if(!k.bot&&ctl&&!k.air&&e==='a'&&k.v>4&&!(k.push>=1.6)){const u=clamp((Math.abs(k.d)-h+4.2)/2.6,0,1)*(1-clamp((k.push||0)/1.6,0,1)),sg=Math.sign(k.d),a=-Math.sin(wrap(k.vd-tan))*sg;if(u>0&&a>-.03){k.th+=sg*(1.1+a*3)*u*2*dt;k.vd=wrap(k.vd+sg*a*u*(ice?14:8)*dt)}}
    if(!k.bot&&ctl&&k.air){const a=clamp(wrap(tan-k.vd),-.6,.6)*2.6*dt;k.vd=wrap(k.vd+a);k.th=wrap(k.th+a)} // en el aire sigue la pista
    // Con el móvil, la pista lleva parte de la curva y solo hay que corregir
    if(c.ez&&ctl&&Z.go&&!k.air&&Math.abs(dif)<1)k.th+=T.k[i]*k.v*.45*dt;
    const grip=k.air?1.2:k.dr?3.6:ice&&!(k.fly>0)?(c.ez?3.6:2.1):c.ez?16:11;k.vd=wrap(k.vd+wrap(k.th-k.vd)*Math.min(1,grip*dt));
    k.x+=Math.sin(k.vd)*k.v*dt;k.z+=Math.cos(k.vd)*k.v*dt;const y0=k.y,b=locate(k),w=T.w[b]/2,E=k.d<0?T.el[b]:T.er[b],sg=Math.sign(k.d);
    let lim=E==='m'?w-.75:E==='g'?w+SH-.8:1e9;if(k.fly>0)lim=Math.min(lim,w+1.5);
    if(Math.abs(k.d)>lim&&k.y>T.y[b]-1.5){const t=Math.atan2(T.tx[b],T.tz[b]),a=wrap(k.vd-t),into=-Math.sin(a)*sg;k.d=sg*lim;place(k);if(into>0){if(k.fly<=0){k.v*=1-into*.42;if(into>.35&&k.v>7)say('choca',k)}k.vd=t+a*.25;k.th=lerp(0,wrap(k.th-t),.55)+t}}
    // Borde que sujeta: a una persona no la tira ni un golpe ni un despiste, solo girar a fondo hacia fuera más de un segundo
    if(!k.bot&&E==='a'&&!(k.fly>0)&&Math.abs(k.d)>w-3.4&&Math.abs(k.d)<w+2&&k.y>T.y[b]-1.2){k.push=k.push>=1.6&&k.air?k.push:ctl&&!k.air&&st*sg>.95?(k.push||0)+dt:0;
      if(k.push<1.6&&Math.abs(k.d)>w-1){const t=Math.atan2(T.tx[b],T.tz[b]),a=wrap(k.vd-t);if(-Math.sin(a)*sg>0){k.vd=t+a*.2;if(ctl)k.th=t+wrap(k.th-t)*.7;k.v*=1-.5*dt}const y=k.y;k.d=sg*(w-1);place(k);k.y=y}}
    else k.push=0;
    // En la rampa de un hueco siempre se coge velocidad para llegar al otro lado
    if(!k.bot&&Z.go&&(T.gap[b]||T.ramp[b]&&T.jumps.some(j=>j.g&&mod(j.s-k.s,N)<=RAMP)))k.v=Math.max(k.v,Math.min(24,k.v+70*dt));
    // Altura: rampas, saltos y caídas
    const fl=floor(T,k.s,k.d,k.fly>0);k.vy-=G*dt;k.y+=k.vy*dt;
    if(k.fly>0){const q=fl+1.1;k.y+=(q-k.y)*Math.min(1,dt*6);k.vy=0;k.air=0}
    else if(k.y<=fl||!k.air&&fl>DEEP&&k.y-fl<.35&&k.vy<2&&!T.gap[b]){if(k.air&&k.vy<-9)say('cae bien',k);k.y=fl;k.vy=clamp((fl-y0)/dt,-9,k.v*.46);k.air=0;if(!T.ramp[b])k.safe=k.T}
    else k.air=1;
    if(fl===DEEP&&k.y<T.y[b]-.9||fl>DEEP&&k.y<fl-3){fall(k);return}
    if(!k.air||k.fly>0)for(const p of T.pads)if(Math.abs(mod(k.s-p.s+N/2,N)-N/2)<2.2&&Math.abs(k.d-p.d)<(p.w||2.1)+.5&&k.turbo<.9){k.turbo=1.1;say('banda',k)}
    for(const q of T.haz){const g=mod(k.s-q.s+N/2,N)-N/2;if(Math.abs(g)<1.9&&Math.abs(k.d-hazD(q,Z.t))<(q.k==='c'?2.1:1.8)&&k.y-T.y[b]<2&&hazY(q,Z.t)<.3)Z.hit(k,'estorbo')}
    if(k.T>=Z.goal&&!k.fin){k.fin=Math.max(1,Math.round(Z.t*1000));say('meta',k)}
  }
  // ctl: lo que hace el jugador {st,dr,br,use}. Pasos cortos y fijos para que vaya igual en todos los móviles.
  let acc=0;const H=1/60;
  Z.step=(dt,ctl)=>{acc=Math.min(acc+dt,.25);while(acc>=H){acc-=H;tick(H,ctl)}};
  function tick(dt,ctl){
    if(Z.go)Z.t+=dt;
    for(const k of K){
      if(!k.own){far(k,dt);continue}
      const auto=k.bot||k.fin,c=auto?think(k,dt):ctl||{};if(c.use){c.use=0;Z.use(k)}step(k,dt,c)}
    // Choques entre karts: cada móvil aparta solo a los suyos
    for(const a of K)if(a.own&&!a.st&&!(a.fly>0))for(const b of K)if(b!==a&&!b.st&&Math.abs(a.y-b.y)<1.6&&(b.own||b.seen)){const x=a.x-b.x,z=a.z-b.z,q=x*x+z*z;if(q<4&&q>1e-4){const l=Math.sqrt(q),p=(2-l)*.5;a.x+=x/l*p;a.z+=z/l*p;if(Z.go&&a.v>6&&a.own&&!a.bot&&p>.12)say('roce',a);locate(a)}}
    // Cajas: las rompe quien pasa, y vuelven a los pocos segundos
    T.boxes.forEach((b,j)=>{if(Z.box[j]>0){Z.box[j]-=dt;return}for(const k of K)if(!k.st&&Math.abs(mod(k.s-b.s+N/2,N)-N/2)<1.5&&Math.abs(k.d-b.d)<1.55&&k.y-T.y[b.s]<2.4&&Z.go){Z.box[j]=4.5;say('caja',j,k);if(k.own&&k.it<0&&!k.rol&&!k.fin)k.rol=1;break}});
    for(const b of Z.objs){if(b.dead)continue;b.t+=dt;
      if(b.k==='erizo'){b.T+=39*dt;let g=null;for(const k of K)if(k.i!==b.o&&!k.st&&!k.fin&&k.T>b.T-1&&k.T-b.T<34&&(!g||k.T<g.T))g=k;const i=mod(Math.floor(b.T),N),w=T.w[i]/2-.5;b.d=clamp(b.d+(g?clamp(g.d-b.d,-1,1)*7*dt:0),-w,w);if(b.t>5)Z.kill(b.id)}else if(b.t>45)Z.kill(b.id);
      if(!b.dead)for(const k of K)if(k.own&&!k.st&&!k.fin&&(k.i!==b.o||b.t>1.2)&&Math.abs(b.k==='erizo'?k.T-b.T:mod(k.s-b.T+N/2,N)-N/2)<1.8&&Math.abs(k.d-b.d)<1.7&&k.y-T.y[mod(Math.floor(b.T),N)]<1.4&&!(k.fly>0&&b.k!=='erizo')){if(k.inv>0&&b.k!=='erizo')continue;Z.hit(k,b.k,b.o);Z.kill(b.id);say('manda',{t:'x',id:b.id});break}}
    if(Z.objs.length&&Z.objs.every(b=>b.dead)||Z.objs.length>60)Z.objs=Z.objs.filter(b=>!b.dead);
    rank()}
  // Karts de otros móviles: se adelanta su posición con la última velocidad conocida
  const F=['turbo','shield','fly','spin','dr','st','flat','loco'];
  Z.pack=k=>[Math.round(k.T*10),Math.round(k.d*10),Math.round(k.y*10),Math.round(wrap(k.th-Math.atan2(T.tx[Math.floor(k.s)%N],T.tz[Math.floor(k.s)%N]))*50),Math.round(k.v*10),F.reduce((a,f,i)=>a|(k[f]>0||f==='dr'&&k.dr?1<<i:0),0)];
  Z.unpack=(i,q)=>{const k=K[i];if(!k||k.own||!Array.isArray(q)||q.length!==6||!q.every(Number.isFinite))return;const S=q[0]/10;if(Math.abs(S)>Z.goal+3*N||Math.abs(q[1])>4000||Math.abs(q[4])>600)return;k.n={T:S,d:q[1]/10,y:clamp(q[2]/10,-90,90),a:q[3]/50,v:q[4]/10};
    if(!k.seen||Math.abs(S-k.T)>14){k.T=S;k.d=k.n.d;k.y=k.n.y}k.seen=1;k.lost=0;F.forEach((f,j)=>{const on=q[5]>>j&1;k[f]=f==='dr'?(on?Math.sign(k.steer)||1:0):on?Math.max(f==='st'?1:.5,0):0})};
  function far(k,dt){const n=k.n;if(!n){return}k.lost=(k.lost||0)+dt;if(k.lost<1.2)n.T+=n.v*dt;k.v=n.v;const u=Math.min(1,dt*9);k.T+=n.v*dt*(k.lost<1.2?1:0);k.T+=(n.T-k.T)*u;k.d+=(n.d-k.d)*u;k.y+=(n.y-k.y)*Math.min(1,dt*14);k.s=mod(k.T,N);const p=place(k);k.th=p[2]+n.a;k.vd=k.th;if(k.T>=Z.goal&&!k.fin)k.fin=Math.max(1,Math.round(Z.t*1000))}
  // Tiempo final de la máquina, calculado si aún no ha llegado
  Z.guess=k=>k.fin||Math.round((Z.t+Math.max(.4,(Z.goal-k.T)/(VMAX*.9)))*1000);
  return Z}
return {C,build,race,floor,put,hazD,hazY,IT,ix,pick,SH,DEEP,VMAX,clamp,lerp,mod,wrap}})();
