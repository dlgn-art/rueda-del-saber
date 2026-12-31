// Garabato escacharrado: juego propio de escribir, dibujar y pasar el álbum, con quince modos.
// Primero el dibujo (trazos y píxeles), después las reglas (mismo contrato que juegos-reglas.js) y al final las pantallas.
{
const R=window.JUEGOS_R,{G,range,mix,rnd}=R,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,all=n=>range(n,i=>i);

/* ---------- Dibujo ----------
   Un dibujo es una lista de trazos {k,c,s,p}: herramienta, color, grosor y puntos. Se pinta sin suavizado en una
   cuadrícula de 800 por 600 con un número de color por píxel (0, transparente), para que salga igual en todos los móviles.
   k: P lápiz, E goma, N nota (solo la ve quien dibuja después), L línea, R y O rectángulo y elipse, r y o rellenos, F cubo. */
const W=800,H=600,WH=1,MAXD=30000;
const COL=['#ffffff','#111111','#7b7f86','#c9ccd1','#d62828','#ff6b6b','#f77f00','#ffd23f','#fff1a8','#2a9d4a','#9be15d','#0f5c3f','#1d6fd1','#7cc8ff','#16306b','#7b3fb0','#d79bf0','#e0457b','#ffc2d4','#7a4a24','#c98f5a','#ffd9b8'];
const CN=['Blanco','Negro','Gris','Gris claro','Rojo','Coral','Naranja','Amarillo','Crema','Verde','Verde lima','Verde oscuro','Azul','Celeste','Azul marino','Morado','Lila','Fucsia','Rosa','Marrón','Tostado','Piel'];
const RAD=[2,5,11,24];
const AZ='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_',AI=Object.fromEntries([...AZ].map((x,i)=>[x,i]));
const two=n=>AZ[n>>6]+AZ[n&63];
const encD=ops=>ops.map(o=>{
  let t=o.k+AZ[o.c]+AZ[o.s]+two(o.p.length/2)+two(o.p[0])+two(o.p[1]);
  for(let i=2;i<o.p.length;i+=2){const x=o.p[i]-o.p[i-2],y=o.p[i+1]-o.p[i-1];
    t+=Math.abs(x)<32&&Math.abs(y)<32?AZ[x+32]+AZ[y+32]:'0'+two(o.p[i])+two(o.p[i+1])}
  return t}).join('');
function decD(t){ // null si el texto no es un dibujo válido
  if(typeof t!=='string'||t.length>MAXD+200||/[^\w-]/.test(t))return null;
  const ops=[];let i=0;const g=()=>{const v=AI[t[i++]];if(v===undefined)throw 0;return v},g2=()=>g()*64+g();
  try{while(i<t.length){
    const k=t[i++],c=g(),s=g(),n=g2(),p=[g2(),g2()];if(!'PENLROroF'.includes(k)||!int(c,1,COL.length)||s>=RAD.length||n<1||'LROro'.includes(k)&&n!==2)return null;
    for(let j=1;j<n;j++){const a=g();if(a)p.push(p[2*j-2]+a-32,p[2*j-1]+g()-32);else p.push(g2(),g2())}
    if(p.some((v,j)=>v<0||v>=(j%2?H:W)))return null;ops.push({k,c,s,p})}
  }catch(e){return null}
  return ops}
function span(b,c,y,x0,x1){if(y<0||y>=H)return;x0=Math.max(0,x0);x1=Math.min(W-1,x1);if(x1>=x0)b.fill(c,y*W+x0,y*W+x1+1)}
function seg(b,c,r,x0,y0,x1,y1){
  const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/Math.max(1,r/3)));
  for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n);
    for(let d=-r;d<=r;d++){const h=Math.floor(Math.sqrt(r*r+r-d*d));span(b,c,y+d,x-h,x+h)}}}
function flood(b,u,x,y,c){ // rellena la zona del color que se ve, contando lo que hay debajo
  const vis=p=>b[p]||(u?u[p]:0)||WH,q=vis(y*W+x);if(q===c)return;const st=[y*W+x];
  while(st.length){let p=st.pop();if(vis(p)!==q)continue;const row=p-p%W;let l=p,r=p;
    while(l>row&&vis(l-1)===q)l--;while(r<row+W-1&&vis(r+1)===q)r++;b.fill(c,l,r+1);
    for(const o of [l-W,l+W])if(o>=0&&o<W*H){let on=false;for(let k=0;k<=r-l;k++){const v=vis(o+k)===q;if(v&&!on)st.push(o+k);on=v}}}}
const shape=(o)=>{const [a,b,c,d]=o.p,x0=Math.min(a,c),x1=Math.max(a,c),y0=Math.min(b,d),y1=Math.max(b,d);return [x0,y0,x1,y1]};
function* ras(b,u,ops,notes){ // pinta por pasos, para poder enseñar cómo se hizo
  for(const o of ops){const {k,p}=o,r=RAD[o.s],c=k==='E'?0:o.c;
    if(k==='N'&&!notes)continue;
    if(k==='F'){flood(b,u,p[0],p[1],c);yield 1;continue}
    if('PENL'.includes(k)){if(p.length===2)seg(b,c,r,p[0],p[1],p[0],p[1]);for(let i=2;i<p.length;i+=2){seg(b,c,r,p[i-2],p[i-1],p[i],p[i+1]);yield 1}yield 1;continue}
    const [x0,y0,x1,y1]=shape(o);
    if(k==='r')for(let y=y0;y<=y1;y++)span(b,c,y,x0,x1);
    else if(k==='R'){seg(b,c,r,x0,y0,x1,y0);seg(b,c,r,x1,y0,x1,y1);seg(b,c,r,x1,y1,x0,y1);seg(b,c,r,x0,y1,x0,y0)}
    else{const cx=(x0+x1)/2,cy=(y0+y1)/2,rx=(x1-x0)/2,ry=(y1-y0)/2;
      if(k==='o'){for(let y=y0;y<=y1;y++){const h=ry?rx*Math.sqrt(Math.max(0,1-((y-cy)/ry)**2)):rx;span(b,c,y,Math.round(cx-h),Math.round(cx+h))}}
      else{let a=cx+rx,e=cy;for(let i=1;i<=90;i++){const t=i*Math.PI/45,x=cx+rx*Math.cos(t),y=cy+ry*Math.sin(t);seg(b,c,r,a,e,x,y);a=x;e=y}}}
    yield 1}}
const blank=()=>new Uint8Array(W*H);
const render=(ops,u,notes)=>{const b=blank();for(const _ of ras(b,u,ops,notes));return b};
const comp=(u,b)=>{if(!u)return b;const r=u.slice();for(let i=0;i<r.length;i++)if(b[i])r[i]=b[i];return r};
function thin(p){ // quita los puntos que no cambian el trazo
  const n=p.length/2;if(n<3)return p;const keep=new Uint8Array(n);keep[0]=keep[n-1]=1;const st=[[0,n-1]];
  while(st.length){const [a,z]=st.pop(),ax=p[2*a],ay=p[2*a+1],dx=p[2*z]-ax,dy=p[2*z+1]-ay,l=Math.hypot(dx,dy);let m=.9,w=-1;
    for(let i=a+1;i<z;i++){const x=p[2*i]-ax,y=p[2*i+1]-ay,d=l?Math.abs(x*dy-y*dx)/l:Math.hypot(x,y),e=l&&(x*dx+y*dy<0||x*dx+y*dy>l*l)?Math.hypot(x,y):d;if(e>m){m=e;w=i}}
    if(w>0){keep[w]=1;st.push([a,w],[w,z])}}
  return p.filter((_,i)=>keep[i>>1])}

/* ---------- Modos ----------
   k(t,n): qué toca en el turno t de n (f frase, d dibujo). n(np): turnos. ve: qué se enseña (prev lo último, ini lo primero).
   capa: sobre qué se pinta (prev la aportación anterior, todo las anteriores, fondo la primera). v(t,n): factor de tiempo. */
const alt=t=>t%2?'d':'f',dib=()=>'d',np1=n=>n;
const M={
  clasico:{n:'Clásico',d:'Frase, dibujo, frase, dibujo… Solo ves lo último que ha hecho la persona anterior.',k:alt,t:np1},
  memoria:{n:'De memoria',d:'Solo dibujos. Miras el anterior, desaparece y lo copias de memoria. Cada turno dura menos.',k:dib,t:np1,mem:1,v:(t,n)=>1.1-.7*t/Math.max(1,n-1)},
  ciegas:{n:'A ciegas',d:'Como el clásico, pero no ves tus trazos ni tus letras, y hay menos tiempo.',k:alt,t:np1,ciego:1,v:()=>.6},
  puntos:{n:'Con puntos',d:'Como el clásico. Al enseñar cada álbum votáis si la frase se ha entendido: si es que sí, puntúan quien dibujó y quien lo adivinó.',k:alt,t:np1},
  multitud:{n:'Multitud',d:'Clásico y rápido para grupos grandes: solo la mitad de turnos que personas.',k:alt,t:n=>Math.max(2,Math.floor(n/2)),v:()=>.6},
  sandwich:{n:'Sándwich',d:'Una frase, un dibujo, copias de memoria y, al final, otra frase.',k:(t,n)=>!t||t===n-1&&n>2?'f':'d',t:np1,mem:1},
  hielo:{n:'Rompehielos',d:'Cada uno propone una frase o una pregunta y todos dibujáis vuestra respuesta.',k:t=>t?'d':'f',t:n=>n+1,ve:'ini'},
  boceto:{n:'Termina el boceto',d:'Alguien empieza un dibujo sencillo y cada persona lo termina a su manera.',k:dib,t:n=>n+1,capa:'fondo',v:t=>t?1:.4},
  trozo:{n:'Falta un trozo',d:'El dibujo pasa de mano en mano, pero lo más antiguo se va borrando y hay que rehacerlo.',k:dib,t:np1,capa:'prev'},
  juntos:{n:'Entre todos',d:'Una frase y cinco turnos para dibujarla sobre el mismo lienzo.',k:t=>t?'d':'f',t:()=>6,ve:'ini',capa:'todo',v:()=>.6},
  maestra:{n:'Obra maestra',d:'Un solo dibujo cada uno, sin prisa y con el tema que quieras.',k:dib,t:()=>1,fijo:1,v:()=>0},
  anima:{n:'Animación',d:'Cada dibujo es un fotograma. Ves el anterior en transparencia y lo mueves un poco. Con el lápiz de notas dejas indicaciones que no salen al final.',k:dib,t:np1,cine:1},
  fondo:{n:'Animación con fondo',d:'El primero pinta el decorado y los demás animan encima. El doble de turnos que personas.',k:dib,t:n=>n*2,cine:1,capa:'fondo',v:t=>t?1:1.6},
  solo:{n:'Animación a solas',d:'Cada uno hace su propia animación de cinco fotogramas.',k:dib,t:()=>5,cine:1,solo:1},
  cuento:{n:'Cuento',d:'Sin dibujos: cada persona sigue la historia viendo solo la última frase.',k:()=>'f',t:np1}};
/* e[a][t]: aportación del turno t al álbum a (0 falta, 1 hecha, 2 en blanco). El contenido no va en el estado, que tiene
   un tamaño máximo: viaja aparte. sh: cuánto se desplazan los álbumes en cada turno.
   ph: tu (todos a la vez), al (se enseñan los álbumes), vo (votación, solo con puntos) y fin. */
const alb=(s,i,t=s.t)=>(i+s.sh[t])%s.np,autor=(s,a,t)=>(a-s.sh[t]+s.np)%s.np,tipo=(s,t)=>M[s.mo].k(t,s.nt);
const pasos=s=>M[s.mo].cine?1:s.nt,CINE=s=>!!M[s.mo].cine;
const segs=(s,t=s.t)=>{const v=(M[s.mo].v||(()=>1))(t,s.nt);return s.tm&&v?Math.max(12,Math.round((tipo(s,t)==='f'?45:90)*v*s.tm/2)):0};
G.garabato={min:2,max:12,hidden:1,any:s=>s.ph==='tu'||s.ph==='vo',opts:[
    {k:'mo',l:'Modo',o:Object.keys(M).map(k=>[k,M[k].n,M[k].d]),d:'clasico'},
    {k:'tm',l:'Tiempo',o:[[1,'Rápido'],[2,'Normal'],[4,'Lento'],[0,'Sin límite']],d:2},
    {k:'tu',l:'Turnos',o:[[1,'La mitad'],[2,'Los del modo'],[4,'El doble']],d:2}],
  init(np,cfg,local){
    const m=M[cfg.mo],n=m.t(np),nt=m.fijo?n:Math.min(24,Math.max(Math.min(n,2),Math.round(n*cfg.tu/2))),o=[0,...mix(all(np).slice(1))];
    return {np,mo:cfg.mo,tm:cfg.tm,nt,id:rnd(1e9),lo:local?1:0,sh:range(nt,t=>m.solo?0:o[t%np]),t:0,e:range(np,()=>range(nt,()=>0)),ph:'tu',a:0,p:0,vo:[],ok:-1,sc:range(np,()=>0)}},
  can:(s,i)=>s.ph==='tu'?!s.e[alb(s,i)][s.t]:s.ph==='vo'?s.vo[i]<0:s.ph==='al'&&i===s.a,
  act(s,i,a){
    if(s.ph==='tu'){
      if(a.t!=='e'||!int(a.v,1,2))return 0;s.e[alb(s,i)][s.t]=a.v;if(s.e.some(l=>!l[s.t]))return 2;
      if(++s.t>=s.nt){s.t=s.nt-1;s.ph='al'}return 1}
    if(s.ph==='vo'){
      if(a.t!=='v'||!int(a.v,0,1))return 0;s.vo[i]=a.v;if(!s.lo&&s.vo.some(v=>v<0))return 2;
      const l=s.vo.filter(v=>v>=0);s.ok=l.filter(v=>v).length*2>=l.length?1:0;
      if(s.ok){s.sc[autor(s,s.a,s.p)]++;s.sc[autor(s,s.a,s.p-1)]++}s.ph='al';return 1}
    if(a.t!=='next')return 0;s.ok=-1;
    if(s.p<pasos(s)-1){s.p++;if(s.mo==='puntos'&&s.p>1&&tipo(s,s.p)==='f'){s.ph='vo';s.vo=range(s.np,()=>-1)}}
    else if(s.a<s.np-1){s.a++;s.p=0}else s.ph='fin';
    return 1},
  auto:s=>s.ph==='tu'?{t:'e',v:2}:s.ph==='vo'?{t:'v',v:1}:{t:'next'},
  over(s){if(s.ph!=='fin')return null;const m=Math.max(...s.sc);return s.mo==='puntos'?{w:m?all(s.np).filter(i=>s.sc[i]===m):[],r:'garpuntos'}:{w:[],r:'garalbum'}}};

const IDEAS=`Un pulpo que toca la batería
Una abuela en monopatín
Un astronauta comprando el pan
Un gato que conduce un autobús
Dos jirafas en un ascensor
Un vampiro en el dentista
Una vaca haciendo surf
El presidente de los calcetines
Un cactus que quiere un abrazo
Una tortuga con prisa
Un dinosaurio en la peluquería
Un fantasma que tiene miedo
Una tostada enamorada de un café
Un pirata que se marea en barco
Un oso que pide una pizza
La boda de dos semáforos
Un robot que llora viendo una película
Un pingüino en el desierto
Una sirena en la piscina municipal
Un caballero con armadura en la playa
Un perro que pasea a su dueño
Un elefante escondido detrás de una farola
Una gallina que pone balones
Un mago que se hace desaparecer a sí mismo
Un volcán que echa confeti
Una carrera de caracoles
Un zombi en clase de yoga
Un tiburón que pide limosna
Una nube que llueve espaguetis
Un superhéroe planchando su capa
Un ratón que asusta a un león
Una paella del tamaño de un estadio
Un extraterrestre haciendo turismo en Toledo
Un muñeco de nieve en la sauna
Una mosca que levanta pesas
Un rey sentado en el váter
Un mono que da clase de matemáticas
Una ballena en la bañera
Un detective buscando sus gafas
Un payaso triste en el metro
Una pelea de almohadas entre monjas
Un unicornio aparcando en doble fila
Un cocinero que persigue a una lechuga
Una momia sin papel higiénico
Un dragón que apaga velas de cumpleaños
Una cabra en lo alto de un rascacielos
Un bebé que dirige una empresa
Un cocodrilo en el gimnasio
La Luna tomando el sol
Un vikingo tejiendo una bufanda
Una lavadora que se come a la gente
Un plátano detenido por la policía
Un camello con tres jorobas
Un murciélago que duerme de pie
Papá Noel en bañador
Un hipopótamo bailarín
Una patata que gana un concurso de belleza
Un cartero perseguido por un pato
Un árbol que abraza a un leñador
Un flamenco bailando flamenco`.split('\n');
const idea=(s,a,t)=>IDEAS[(s.id+a*17+t*31)%IDEAS.length];
const texto=t=>[...String(t??'').slice(0,600).normalize('NFC').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g,' ').replace(/\s+/g,' ').trim()].slice(0,160).join('');

/* ---------- Contenido de los álbumes ----------
   Cada aportación tiene la clave partida.álbum.turno. Quien la hace la envía a toda la sala en trozos; si a alguien le falta, la pide. */
const CA=new Map(),SS='jgGar:';
const llave=(s,a,t)=>`${s.id}.${a}.${t}`;
const okE=e=>e&&typeof e==='object'?typeof e.x==='string'?(x=>x?{x}:null)(texto(e.x)):decD(e.d)?.length?{d:e.d}:null:null;
function guarda(k,e){
  CA.set(k,e);const own=k.split('.')[0]; // se guarda en la pestaña, para no perderlo al recargar
  try{for(const x of Object.keys(sessionStorage))if(x.startsWith(SS)&&!x.startsWith(SS+own+'.'))sessionStorage.removeItem(x);sessionStorage.setItem(SS+k,JSON.stringify(e))}catch(x){}}
function saca(k){if(!CA.has(k))try{const e=okE(JSON.parse(sessionStorage.getItem(SS+k)));if(e)CA.set(k,e)}catch(x){}return CA.get(k)}
Object.assign(R,{gar:{M,encD,decD,render,comp,thin,W,H,alb,autor,tipo,pasos,segs,texto,okE,IDEAS,flood,blank}});

/* ---------- GIF ---------- */
function gif(frames,w,h,ms){ // fotogramas con un número de color por píxel
  const o=[],b2=n=>o.push(n&255,n>>8);for(const c of 'GIF89a')o.push(c.charCodeAt(0));b2(w);b2(h);o.push(0xf4,0,0);
  for(let i=0;i<32;i++){const c=parseInt((COL[i-1]||'#ffffff').slice(1),16);o.push(c>>16,c>>8&255,c&255)}
  o.push(0x21,0xff,11,...[...'NETSCAPE2.0'].map(c=>c.charCodeAt(0)),3,1,0,0,0);
  for(const f of frames){
    o.push(0x21,0xf9,4,0);b2(Math.round(ms/10));o.push(0,0,0x2c);b2(0);b2(0);b2(w);b2(h);o.push(0,5);
    const by=[];let acc=0,nb=0,size=6,next=34,d=new Map();const put=c=>{acc|=c<<nb;nb+=size;while(nb>=8){by.push(acc&255);acc>>=8;nb-=8}};
    put(32);let cur=f[0];
    for(let i=1;i<f.length;i++){const key=cur*32+f[i],v=d.get(key);if(v!==undefined){cur=v;continue}
      put(cur);if(next<4096){d.set(key,next);if(next===1<<size&&size<12)size++;next++}else{put(32);d=new Map();size=6;next=34}cur=f[i]}
    put(cur);put(33);if(nb)by.push(acc&255);
    for(let i=0;i<by.length;i+=255){const c=by.slice(i,i+255);o.push(c.length);for(const x of c)o.push(x)}o.push(0)}
  o.push(0x3b);return new Uint8Array(o)}
R.gar.gif=gif;

/* ---------- Pantallas ---------- */
window.GARABATO=({R,esc,range,PCOL,th,pl})=>{
const $=id=>document.getElementById(id),calm=matchMedia('(prefers-reduced-motion:reduce)');
const RGB=COL.map(c=>{const n=parseInt(c.slice(1),16);return [n>>16,n>>8&255,n&255]});
const LUT=new Uint32Array(64),GH=new Uint32Array(64*64); // color opaco, y color en transparencia sobre otro
{const px=([r,g,b])=>new Uint32Array(new Uint8Array([r,g,b,255]).buffer)[0];LUT.fill(px(RGB[0]));RGB.forEach((c,i)=>LUT[i+1]=px(c));
 for(let u=0;u<=COL.length;u++)for(let g=1;g<=COL.length;g++){const B=RGB[Math.max(0,u-1)],F=RGB[g-1];GH[u*64+g]=px(B.map((v,i)=>Math.round(v*.68+F[i]*.32)))}}
// Pinta en el lienzo: fondo, fotograma anterior en transparencia y dibujo propio
function pinta(cv,own,u,gh){
  const x=cv.getContext('2d'),im=cv._im||(cv._im=x.createImageData(W,H)),d=new Uint32Array(im.data.buffer);
  for(let i=0;i<d.length;i++){const o=own?own[i]:0;if(o)d[i]=LUT[o];else{const v=u?u[i]:0,g=gh?gh[i]:0;d[i]=g?GH[v*64+g]:LUT[v||WH]}}
  x.putImageData(im,0,0)}

/* Capas ya calculadas de los álbumes */
let CP=new Map();
const memo=(k,f)=>{if(CP.has(k))return CP.get(k);const v=f();if(CP.size>70)CP=new Map();CP.set(k,v);return v};
const opsDe=(s,a,t)=>{const e=s.e[a][t]===1&&saca(llave(s,a,t));return e&&e.d?decD(e.d)||[]:[]};
// Se recuerda si la aportación ya había llegado, para no quedarse con una capa vacía
const marca=(s,a,t)=>range(t+1,j=>s.e[a][j]===1&&saca(llave(s,a,j))?1:0).join('');
const capa=(s,a,t,notas)=>memo(`c${llave(s,a,t)}.${marca(s,a,t)}.${notas?1:0}`,()=>R.gar.render(opsDe(s,a,t),debajo(s,a,t),notas));
function debajo(s,a,t){const c=M[s.mo].capa,ini=tipo(s,0)==='f'?1:0;if(!c||t<=ini)return null;return c==='fondo'?capa(s,a,0):c==='prev'?capa(s,a,t-1):junto(s,a,t-1)}
const junto=(s,a,t)=>memo(`j${llave(s,a,t)}.${marca(s,a,t)}`,()=>comp(debajo(s,a,t),capa(s,a,t)));
const frase=(s,a,t)=>s.e[a][t]===1&&saca(llave(s,a,t))?.x||'';
// De una frase en blanco sale una idea del juego, igual para todos
const encargo=(s,a,t)=>frase(s,a,t)||idea(s,a,t);
const necesita=(s,a,t)=>{ // turnos anteriores que hay que tener para jugar el turno t
  const m=M[s.mo];if(!t)return [];const l=new Set([m.ve==='ini'?0:t-1]);if(m.capa)range(t,j=>l.add(j));return [...l]};

/* ---------- Envío ---------- */
const TROZO=7000;
function manda(g,k){
  const e=saca(k),n=Date.now(),J=g.gar;if(!e||!g.big||n-(J.env.get(k)||0)<1200)return;J.env.set(k,n);
  const t=JSON.stringify(e),c=Math.ceil(t.length/TROZO);for(let i=0;i<c;i++)g.big({i:k,n:i,c,d:t.slice(i*TROZO,i*TROZO+TROZO)})}
function recibe(g,quien,host,m){
  const J=g.gar,S=g.S,s=S?.s;if(!s||S.g!=='garabato'||typeof m!=='object'||!m)return;
  if(Array.isArray(m.q)){ // alguien pide lo que le falta: primero responde el autor; si insiste, quien lo tenga
    const yo=S.st.indexOf(J.pid);
    for(const k of m.q.slice(0,30)){const [id,a,t]=String(k).split('.').map(Number);if(id!==s.id||!int(a,0,s.np-1)||!int(t,0,s.nt-1))continue;
      if(autor(s,a,t)===yo||m.v>1&&g.host||m.v>3)manda(g,`${id}.${a}.${t}`)}
    return}
  const [id,a,t]=String(m.i).split('.').map(Number);
  if(id!==s.id||!int(a,0,s.np-1)||!int(t,0,s.nt-1)||!int(m.c,1,6)||!int(m.n,0,m.c-1)||typeof m.d!=='string'||m.d.length>TROZO)return;
  const k=`${id}.${a}.${t}`;if(saca(k))return;
  if(S.st[autor(s,a,t)]!==quien&&!host&&(J.ped.get(k)||0)<3)return; // solo se acepta del autor o de quien lleva la sala, salvo que falten los dos
  const z=quien+k,p=J.par.get(z)||{};if(p.c!==m.c){p.c=m.c;p.l=[]}p.l[m.n]=m.d;J.par.set(z,p);if(J.par.size>60)J.par.delete(J.par.keys().next().value);
  if(range(m.c,i=>p.l[i]).some(x=>x===undefined))return;J.par.delete(z);
  let e=null;try{e=okE(JSON.parse(p.l.join('')))}catch(x){}if(!e||('x' in e)!==(tipo(s,t)==='f'))return;
  guarda(k,e);if(J.falta.delete(k))J.again?.()}
// Lo que falta se pide cada segundo y pico; tras muchos intentos se da por perdido
function tengo(c,a,l){
  const {g,s}=c,J=g.gar,f=l.filter(t=>s.e[a][t]===1&&!saca(llave(s,a,t))&&(J.ped.get(llave(s,a,t))||0)<12);
  f.forEach(t=>J.falta.add(llave(s,a,t)));return !f.length}
function motor(c,E){ // un reloj por partida: pide lo que falta y, en quien lleva la sala, cierra los turnos agotados
  const g=c.g;let J=g.gar;
  if(!J||J.E!==E||J.id!==c.s.id){
    if(J)clearInterval(J.iv);
    J=g.gar={E,id:c.s.id,env:new Map(),ped:new Map(),par:new Map(),falta:new Set(),pid:c.me>=0?g.S.st[c.me]:'',ya:'',t0:Date.now(),tk:'',tick:null,u:0};
    g.onBig=(q,h,m)=>{if(g.gar===J)recibe(g,q,h,m)};
    J.iv=setInterval(()=>{
      if(!E.isConnected||g.gar!==J)return clearInterval(J.iv);const n=Date.now(),s=g.S?.s;J.tick?.();
      if(J.falta.size&&n-J.u>1300){J.u=n;const l=[...J.falta].slice(0,30);let v=0,fin=false;l.forEach(k=>{const x=(J.ped.get(k)||0)+1;J.ped.set(k,x);v=Math.max(v,x);if(x>=12){J.falta.delete(k);fin=true}});g.big?.({q:l,v});if(fin)J.again?.()}
      if(g.host&&g.mode!=='local'&&s?.ph==='tu'&&g.S.ph==='play'){
        // Quien lleva la sala también guarda copia de todo lo entregado
        s.e.forEach((l,a)=>l.forEach((v,t)=>{const k=llave(s,a,t);if(v===1&&!J.falta.has(k)&&!saca(k)&&(J.ped.get(k)||0)<12)J.falta.add(k)}));
        const d=segs(s);if(d&&n-J.t0>(d+10)*1000)cierra(g)}},250)}
  const k=`${c.s.ph}${c.s.t}`;if(J.tk!==k){J.tk=k;J.t0=Date.now()}
  J.again=c.again;J.tick=null;return J}
const cierra=g=>{const s=g.S.s,k=g.S.k;range(s.np,i=>i).filter(i=>G.garabato.can(s,i)).forEach(i=>g.host.act(g.S.st[i],{t:'e',v:2,k}))};

/* ---------- Lienzo para dibujar ---------- */
const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const TOOL=[['P','Lápiz',ic('<path d="M4 20l1-5L16 4l4 4L9 19z"/>')],['E','Goma',ic('<path d="M9 20L3.500 14.500 13 5l7 7-8 8zM8 10l7 7M9 20h11"/>')],['F','Cubo',ic('<path d="M10 4l9 9-7 7-8-8zM7 9h10M20 16c1.500 2 1.500 4 0 4s-1.500-2 0-4z"/>')],['L','Línea',ic('<path d="M5 19L19 5"/>')],
  ['R','Rectángulo',ic('<path d="M4 6h16v12H4z"/>')],['O','Elipse',ic('<ellipse cx="12" cy="12" rx="9" ry="7"/>')],['r','Rectángulo relleno',ic('<path d="M4 6h16v12H4z" fill="currentColor"/>')],['o','Elipse rellena',ic('<ellipse cx="12" cy="12" rx="9" ry="7" fill="currentColor"/>')],
  ['N','Lápiz de notas',ic('<path d="M5 4h14v11l-5 5H5zM14 20v-5h5M8 9h8M8 13h4"/>')]];
let gusto={k:'P',c:2,s:1}; // la última herramienta elegida se mantiene de un turno a otro
function lienzo(E,{u,gh,ciego,notas,al}){ // al: avisa de cada cambio (lo usa mimica.js)
  const T=TOOL.filter(t=>t[0]!=='N'||notas);if(!T.some(t=>t[0]===gusto.k))gusto.k='P';
  E.innerHTML=`<div class="ga-cv"><canvas width="${W}" height="${H}" role="img" aria-label="Lienzo para dibujar"></canvas>${ciego?'<span class="ga-ci">A ciegas: no verás tus trazos</span>':''}</div>
   <div class="ga-tl" role="group" aria-label="Herramientas">${T.map(([k,n,i])=>`<button data-k="${k}" aria-label="${n}" title="${n}">${i}</button>`).join('')}</div>
   <div class="ga-co" role="group" aria-label="Colores">${COL.map((x,i)=>`<button data-c="${i+1}" style="--c:${x}" aria-label="${CN[i]}" title="${CN[i]}"></button>`).join('')}</div>
   <div class="ga-tl ga-gr" role="group" aria-label="Grosor y deshacer">${RAD.map((r,i)=>`<button data-s="${i}" aria-label="Grosor ${i+1} de 4"><i style="width:${[5,10,17,27][i]}px;height:${[5,10,17,27][i]}px"></i></button>`).join('')}
    <button data-z="u" aria-label="Deshacer" title="Deshacer">${ic('<path d="M8 5L3 10l5 5M3 10h11a6 6 0 0 1 0 12h-3" transform="translate(0 -2)"/>')}</button><button data-z="r" aria-label="Rehacer" title="Rehacer">${ic('<path d="M16 5l5 5-5 5M21 10H10a6 6 0 0 0 0 12h3" transform="translate(0 -2)"/>')}</button><button data-z="x" aria-label="Borrar todo" title="Borrar todo">${ic('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>')}</button></div><p class="ga-ll" role="status" hidden>El dibujo está lleno: ya no caben más trazos.</p>`;
  const cv=E.querySelector('canvas');let ops=[],redo=[],own=blank(),base=null,cur=null,len=0,raf=0,pid=null,vivo=true;
  const see=()=>{al?.(ops,cur);if(!raf)raf=requestAnimationFrame(()=>{raf=0;pinta(cv,ciego?null:own,u,gh)})};
  const mark=()=>{E.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===gusto.k));E.querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.c===gusto.c));E.querySelectorAll('[data-s]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===gusto.s));
    E.querySelector('[data-z=u]').disabled=E.querySelector('[data-z=x]').disabled=!ops.length;E.querySelector('[data-z=r]').disabled=!redo.length;E.querySelector('.ga-ll').hidden=len<MAXD};
  const todo=()=>{own=render(ops,u,1);len=encD(ops).length;mark();see()};
  const run=o=>{for(const _ of ras(own,u,[o],1));};
  const at=e=>{const r=cv.getBoundingClientRect();return [Math.max(0,Math.min(W-1,Math.round((e.clientX-r.left)*W/r.width))),Math.max(0,Math.min(H-1,Math.round((e.clientY-r.top)*H/r.height)))]};
  const fin=()=>{if(!cur)return;const o=cur;cur=null;pid=null;own=base;base=null;if('PEN'.includes(o.k))o.p=thin(o.p);
    const n=encD([o]).length;if(len+n>MAXD){len=MAXD;mark();see();return}ops.push(o);redo=[];len+=n;run(o);mark();see()};
  const abre=(x,y)=>{base=own.slice();cur={k:gusto.k,c:gusto.c,s:gusto.s,p:[x,y]};run(cur);see()};
  cv.addEventListener('pointerdown',e=>{if(cur||!vivo||e.button>0||len>=MAXD)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(x){}pid=e.pointerId;const [x,y]=at(e);
    if(gusto.k==='F'){base=own;cur={k:'F',c:gusto.c,s:0,p:[x,y]};own=own.slice();base=own;return fin()}
    abre(x,y);if('LROro'.includes(gusto.k)){cur.p.push(x,y)}});
  cv.addEventListener('pointermove',e=>{if(!cur||e.pointerId!==pid)return;
    if('LROro'.includes(cur.k)){const [x,y]=at(e);cur.p[2]=x;cur.p[3]=y;own=base.slice();run(cur);return see()}
    for(const v of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const [x,y]=at(v),p=cur.p,n=p.length;if(Math.abs(p[n-2]-x)+Math.abs(p[n-1]-y)<2)continue;
      p.push(x,y);seg(own,cur.k==='E'?0:cur.c,RAD[cur.s],p[n-2],p[n-1],x,y);if(p.length>5000){fin();if(len>=MAXD)return;pid=e.pointerId;abre(x,y)}}
    see()});
  for(const t of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(t,e=>{if(e.pointerId===pid)fin()});
  E.querySelectorAll('[data-k],[data-c],[data-s]').forEach(b=>b.onclick=()=>{const d=b.dataset;if(d.k)gusto.k=d.k;if(d.s)gusto.s=+d.s;if(d.c){gusto.c=+d.c;if(gusto.k==='E')gusto.k='P'}mark()});
  const z={u(){if(ops.length){redo.push(ops.pop());todo()}},r(){if(redo.length){ops.push(redo.pop());todo()}},x(){if(ops.length){redo=ops.reverse();ops=[];todo()}}};
  E.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{fin();z[b.dataset.z]()});
  const tec=e=>{if(!cv.isConnected)return removeEventListener('keydown',tec);if((e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)){e.preventDefault();fin();z[e.shiftKey||e.key.toLowerCase()==='y'?'r':'u']()}};addEventListener('keydown',tec);
  mark();pinta(cv,null,u,gh);
  return {dame(){fin();vivo=false;return ops.length?encD(ops):''}}}

Object.assign(R.gar,{lienzo,pinta});

/* ---------- Turno ---------- */
const LAB=(s,t)=>{const m=s.mo,f=tipo(s,t)==='f';
  return m==='cuento'?t?'Sigue la historia':'Empieza una historia':m==='hielo'?t?'Dibuja tu respuesta':'Propón algo para que todos lo dibujen':f?t?'¿Qué ves aquí?':'Escribe una frase para dibujar':
   m==='boceto'?t?'Termina este dibujo a tu manera':'Empieza un dibujo sencillo':m==='trozo'?t?'Completa el dibujo':'Empieza un dibujo':m==='anima'||m==='solo'?t?'Dibuja el siguiente fotograma':'Dibuja el primer fotograma':m==='fondo'?!t?'Pinta el decorado':t===1?'Dibuja el primer fotograma':'Dibuja el siguiente fotograma':
   m==='maestra'?'Dibuja tu obra maestra':m==='memoria'&&!t?'Dibuja lo que quieras':M[m].mem&&t>(m==='sandwich'?1:0)?'Copia este dibujo de memoria':'Dibuja esta frase'};
function turno(E,c,J){
  const {s,me,ui}=c,a=alb(s,me),t=s.t,m=M[s.mo],k=llave(s,a,t);
  if(ui.node&&ui.node===E.firstChild&&ui.k===k){J.tick=ui.tick;return} // otro ha terminado: no se toca lo que estás haciendo
  const ya=ui.hecho||(saca(k)?1:0);
  if(ya){ // ya estaba hecho, pero no consta: se vuelve a enviar
    if(!ui.re||Date.now()-ui.re>3500){ui.re=Date.now();manda(c.g,k);setTimeout(()=>{if(E.isConnected)c.send({t:'e',v:ya})})}return espera(E,c)}
  if(!tengo(c,a,necesita(s,a,t))){E.innerHTML='<div class="ga-w"><p>Recibiendo lo que ha hecho la persona anterior…</p></div>';return}
  const f=tipo(s,t)==='f',prev=m.ve==='ini'?0:t-1,pf=t&&tipo(s,prev)==='f',mem=m.mem&&t>0&&!f&&!pf,d=segs(s),limite=s.mo==='cuento'?160:100;
  E.innerHTML=`<div class="ga"><div class="ga-top"><b>${LAB(s,t)}</b>${d?'<span class="ga-t" role="timer"></span>':''}</div>${d?'<div class="ga-b"><i></i></div>':''}
    ${pf?`<p class="ga-f">${esc(encargo(s,a,prev))}</p>`:''}${f&&t&&!pf||mem?`<canvas class="ga-v" id="ga-v" width="${W}" height="${H}" role="img" aria-label="Dibujo de la persona anterior"></canvas>`:''}
    <div id="ga-e"></div><button class="mj-btn big2" id="ga-ok">Listo</button></div>`;
  const N=E.firstChild,X=$('ga-e'),OK=$('ga-ok');ui.node=N;ui.k=k;let L=null,I=null;const t0=Date.now();
  if($('ga-v'))pinta($('ga-v'),t?junto(s,a,prev):null);
  const abre=()=>{L=lienzo(X,{u:debajo(s,a,t),gh:m.cine&&t>(s.mo==='fondo'?1:0)?capa(s,a,t-1,1):null,ciego:m.ciego,notas:m.cine&&!(s.mo==='fondo'&&!t)});OK.textContent='Listo';OK.onclick=()=>fin()};
  const fin=()=>{
    if(ui.hecho)return;const v=I?{x:texto(I.value)}:L?{d:L.dame()}:{},e=okE(v);ui.hecho=e?1:2;ui.re=Date.now();ui.node=null;J.tick=null;
    if(e){guarda(k,e);manda(c.g,k)}c.send({t:'e',v:e?1:2})};
  if(f){
    X.innerHTML=`<label class="ga-l" for="ga-i">${m.ciego?'A ciegas: no verás lo que escribes':'Tu frase'}</label><textarea class="mj-in ${m.ciego?'ga-se':''}" id="ga-i" rows="2" maxlength="${limite}" autocomplete="off" ${m.ciego?'autocorrect="off" spellcheck="false"':''}></textarea>${!t&&s.mo!=='cuento'&&!m.ciego?'<button class="mj-btn alt" id="ga-id">Dame una idea</button>':''}`;
    I=$('ga-i');I.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(!OK.disabled)fin()}};const ve=()=>OK.disabled=!texto(I.value);I.oninput=ve;ve();
    if($('ga-id'))$('ga-id').onclick=()=>{I.value=IDEAS[rnd(IDEAS.length)];ve()};OK.onclick=()=>fin();
    if(matchMedia('(pointer:fine)').matches)I.focus({preventScroll:true});
  }else if(mem){OK.textContent='Ya lo tengo: a dibujar';OK.onclick=()=>{$('ga-v').remove();N.querySelector('.ga-top b').textContent='Dibújalo de memoria';abre()}}
  else abre();
  ui.tick=()=>{if(!d||!N.isConnected)return;const l=Math.max(0,d-(Date.now()-t0)/1000),T=N.querySelector('.ga-t'),x=Math.ceil(l);
    T.textContent=`${Math.floor(x/60)}:${String(x%60).padStart(2,'0')}`;N.classList.toggle('ya',l<=10);N.querySelector('.ga-b i').style.width=l/d*100+'%';if(!l)fin()};
  J.tick=ui.tick;ui.tick()}
function espera(E,c){
  const {s,me}=c,f=range(s.np,i=>i).filter(i=>!s.e[alb(s,i)][s.t]&&!(i===me&&c.ui.sent)),host=c.g.host&&c.g.mode!=='local';
  E.innerHTML=`<div class="ga-w"><svg viewBox="0 0 60 60" width="84" aria-hidden="true"><path class="ga-gb" d="M8 44C14 10 24 12 22 30S30 52 36 26 50 18 48 34 40 50 54 44" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" pathLength="100"/></svg>
    <p><b>${me<0?'Estás mirando.':'¡Hecho!'}</b> ${f.length?f.length>3?`Faltan ${f.length} personas.`:`Falta${f.length>1?'n':''} ${esc(f.map(c.n).join(', ').replace(/, ([^,]*)$/,' y $1'))}.`:'Pasando los álbumes…'}</p>${host&&f.length?'<button class="mj-btn alt" id="ga-ci">Cerrar el turno sin esperar</button>':''}</div>`;
  const b=$('ga-ci');if(b)b.onclick=()=>{if(b.dataset.y)return cierra(c.g);b.dataset.y=1;b.textContent='¿Seguro? Pulsa otra vez'}}

/* ---------- Álbumes ---------- */
const quien=(s,c,a,t,x)=>`<header><i style="background:${PCOL[autor(s,a,t)]}"></i><b>${esc(c.n(autor(s,a,t)))}</b> <span>${x}</span></header>`;
function cine(cv,s,a){ // pasa los fotogramas en bucle; al tocar, se para o sigue
  const ini=s.mo==='fondo'&&s.nt>1?1:0,F=range(s.nt-ini,i=>i+ini).filter(t=>s.e[a][t]===1),L=F.length?F:[0];let i=0,on=!calm.matches;
  const uno=()=>pinta(cv,junto(s,a,L[i%L.length]));uno();const iv=setInterval(()=>{if(!cv.isConnected)return clearInterval(iv);if(on){i++;uno()}},420);
  cv.onclick=()=>{if(on)on=false;else if(calm.matches){i++;uno()}else on=true}}
function paso(c,a,t,vivo){ // una página del álbum; con vivo, el dibujo se va haciendo
  const {s}=c,n=document.createElement('article');n.className='ga-p';
  if(CINE(s)){n.innerHTML=`<header><b>Animación de ${range(s.nt,j=>c.n(autor(s,a,j))).filter((x,j,l)=>l.indexOf(x)===j).map(esc).join(', ')}</b></header><canvas width="${W}" height="${H}" role="img" aria-label="Animación. Toca para pararla o seguir"></canvas>`;cine(n.querySelector('canvas'),s,a);return n}
  const v=s.e[a][t]===2,x=saca(llave(s,a,t));
  if(tipo(s,t)==='f'){n.innerHTML=quien(s,c,a,t,s.mo==='cuento'?'sigue':t?'ve':'escribe')+`<p class="ga-f">${v||!x?`<i>${v?'Se quedó sin tiempo':'No ha llegado'}${t<s.nt-1&&s.mo!=='cuento'?`. En su lugar salió: ${esc(idea(s,a,t))}`:''}</i>`:esc(x.x)}</p>`;return n}
  n.innerHTML=quien(s,c,a,t,v?'se quedó sin tiempo':x?'dibuja':': su dibujo no ha llegado')+`<canvas width="${W}" height="${H}" role="img" aria-label="Dibujo de ${esc(c.n(autor(s,a,t)))}"></canvas>`;const cv=n.querySelector('canvas'),ops=opsDe(s,a,t);
  if(!vivo||calm.matches||!ops.length){pinta(cv,junto(s,a,t));return n}
  const u=debajo(s,a,t),b=blank(),it=ras(b,u,ops),tot=ops.reduce((z,o)=>z+Math.max(1,o.p.length/2),0),T0=performance.now();let h=0;pinta(cv,null,u);
  const f=()=>{const q=Math.min(1,(performance.now()-T0)/1800);let end=q>=1;while(h<tot*q||end){if(it.next().done){end=true;break}h++}pinta(cv,b,u);if(!end&&cv.isConnected)requestAnimationFrame(f)};requestAnimationFrame(f);return n}
function album(E,c,J){
  const {s}=c,fin=c.end,a=fin?J.v??0:s.a,P=fin?pasos(s):s.p+1,hay=tengo(c,a,CINE(s)?range(s.nt,t=>t):range(P,t=>t));
  const top=fin?`<div class="mj-seg ga-al" role="group" aria-label="Álbumes">${range(s.np,i=>`<button data-al="${i}" aria-pressed="${i===a}">${esc(c.n(i))}</button>`).join('')}</div>`:'';
  const cab=`Álbum de ${esc(c.n(a))}`,id=`${fin?'f':'a'}${a}.${hay?1:0}`;
  let B=E.querySelector('.ga-ab');
  if(!B||B.dataset.i!==id){E.innerHTML=`${top}<div class="ga-ab" data-i="${id}"><h3>${cab}</h3></div>`;B=E.querySelector('.ga-ab');
    E.querySelectorAll('[data-al]').forEach(b=>b.onclick=()=>{J.v=+b.dataset.al;c.again()});
    if(!hay)B.insertAdjacentHTML('beforeend','<div class="ga-w"><p>Recibiendo el álbum…</p></div>');
    else if(fin&&window.RUEDA_NET){B.insertAdjacentHTML('beforeend',`<button class="mj-btn alt" id="ga-dl">${CINE(s)?'Guardar la animación':'Guardar el álbum'}</button>`);$('ga-dl').onclick=()=>baja(c,a)}}
  if(!hay)return;
  for(let n=B.querySelectorAll('.ga-p').length;n<P;n++){const v=!fin&&n===P-1&&J.ya!==`${a}.${n}`,x=paso(c,a,n,v),dl=B.querySelector('#ga-dl');B.insertBefore(x,dl);
    if(v){J.ya=`${a}.${n}`;if(n)setTimeout(()=>x.isConnected&&x.scrollIntoView({behavior:calm.matches?'auto':'smooth',block:'center'}),60)}}}
function baja(c,a){
  const {s}=c,sal=(b,x)=>{const l=document.createElement('a');l.href=URL.createObjectURL(b);l.download=`garabato-${a+1}.${x}`;l.click();setTimeout(()=>URL.revokeObjectURL(l.href),5000)};
  if(CINE(s)){const ini=s.mo==='fondo'&&s.nt>1?1:0,w=W/2,h=H/2,F=range(s.nt-ini,i=>i+ini).filter(t=>s.e[a][t]===1),l=(F.length?F:[0]).map(t=>{const b=junto(s,a,t),r=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)r[y*w+x]=(b[y*2*W+x*2]||WH)-1;return r});return sal(new Blob([gif(l,w,h,420)],{type:'image/gif'}),'gif')}
  // Una tira vertical con cada paso
  const cv=document.createElement('canvas'),x=cv.getContext('2d'),fu='700 30px "Nunito Sans",system-ui,sans-serif',it=[];x.font=fu;
  for(let t=0;t<s.nt;t++){if(tipo(s,t)==='d'){it.push({t,h:H+64});continue}const l=[''];for(const p of (frase(s,a,t)||'(en blanco)').split(' ')){const y=l.length-1,z=l[y]?l[y]+' '+p:p;if(x.measureText(z).width>W-60&&l[y])l.push(p);else l[y]=z}it.push({t,l,h:70+l.length*40})}
  cv.width=W;cv.height=it.reduce((z,i)=>z+i.h,20);x.fillStyle='#fff3d6';x.fillRect(0,0,W,cv.height);let y=0;const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;
  for(const i of it){x.font='700 24px "Nunito Sans",system-ui,sans-serif';x.fillStyle=PCOL[autor(s,a,i.t)];x.fillText(c.n(autor(s,a,i.t)),30,y+40);if(i.l){x.font=fu;x.fillStyle='#1d211f';i.l.forEach((p,j)=>x.fillText(p,30,y+80+j*40))}else{pinta(tmp,junto(s,a,i.t));x.drawImage(tmp,0,y+54)}y+=i.h}
  cv.toBlob(b=>b&&sal(b,'png'))}

const U={garabato:{n:'Garabato escacharrado',grupo:1,time:'10 a 20 min',d:'Uno escribe, otro lo dibuja, otro dice qué ve… y al final os reís del resultado. Quince modos.',col:(s,i)=>PCOL[i],
  hl:(s,i)=>s.ph==='al'?i===s.a:G.garabato.can(s,i),eye:s=>s.t,lock:s=>s.ph==='tu',
  rules:['Cada persona empieza un <b>álbum</b>. En cada turno los álbumes cambian de manos y todos jugáis a la vez: escribes, dibujas o copias según el modo.','Solo ves lo último que hizo la persona anterior. Por eso todo se va torciendo.','Al acabar, cada uno enseña su álbum <b>paso a paso</b> a los demás.','Si se acaba el tiempo, se entrega lo que lleves.','Se puede jugar desde dos personas, pero tiene más gracia <b>a partir de cuatro</b>.',...Object.values(M).map(m=>`<b>${m.n}:</b> ${m.d}`)],
  stat:(s,i)=>s.ph==='tu'?s.e[alb(s,i)][s.t]?'listo':tipo(s,s.t)==='f'?'escribiendo':'dibujando':s.mo==='puntos'?pl(s.sc[i],'punto','puntos')+(s.ph==='vo'&&!s.lo?s.vo[i]<0?' · por votar':' · ha votado':''):s.ph==='al'&&i===s.a?'enseña su álbum':'',
  who:(s,c)=>c.end?s.mo==='puntos'?'':'¡Fin!':s.ph==='tu'?`Turno ${s.t+1} de ${s.nt}`:s.ph==='vo'?'¿Se ha entendido?':`Álbum ${s.a+1} de ${s.np}`,
  note:s=>s.ph==='tu'?M[s.mo].n+'.':s.ph==='al'?s.ok===1?'¡Se ha entendido! Un punto para quien dibujó y otro para quien lo adivinó.':s.ok===0?'No ha colado: sin puntos.':'':'',
  hint:()=>'',
  paint(E,c){
    const {s,me}=c,J=motor(c,E);
    if(s.ph==='tu'&&!c.end)return c.can&&me>=0?turno(E,c,J):espera(E,c);
    album(E,c,J);if(c.end)return;
    const add=h=>c.panel.insertAdjacentHTML('beforeend',`<div class="ga-go">${h}</div>`);
    if(s.ph==='vo'){
      if(!c.can)return add(`<p class="gask">${me<0?'Están votando.':'Has votado. Faltan los demás.'}</p>`);
      add(`<p class="gask">¿«${esc(encargo(s,s.a,s.p))}» se parece a «${esc(encargo(s,s.a,s.p-2))}»?</p><div class="jg-row"><button class="mj-btn" data-vo="1">Sí, vale</button><button class="mj-btn alt" data-vo="0">No</button></div>`);
      c.panel.querySelectorAll('[data-vo]').forEach(b=>b.onclick=()=>c.send({t:'v',v:+b.dataset.vo}));return}
    if(!c.can)return add(`<p class="gask">${esc(c.n(s.a))} va pasando las páginas.</p>`);
    add(`<button class="mj-btn big2" id="ga-nx">${s.p<pasos(s)-1?'Siguiente página':s.a<s.np-1?'Siguiente álbum':'Terminar'}</button>`);$('ga-nx').onclick=()=>c.send({t:'next'})}}};
const TH={garabato:th('#1f8f86','<g transform="translate(12 22) rotate(-5 32 30)"><rect width="66" height="54" rx="7" fill="#fffdf6" stroke="#17302c" stroke-width="3"/><path d="M12 38C16 14 25 14 23 28S30 44 35 24 46 18 45 30 41 40 54 36" fill="none" stroke="#e0457b" stroke-width="5" stroke-linecap="round"/></g><path d="M80 46c8-7 12-7 18-3" fill="none" stroke="#fffdf6" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 8"/><g transform="translate(94 30) rotate(8 26 26)"><path d="M0 8a8 8 0 0 1 8-8h38a8 8 0 0 1 8 8v24a8 8 0 0 1-8 8H24L11 52V40H8a8 8 0 0 1-8-8z" fill="#ffd23f" stroke="#17302c" stroke-width="3"/><path d="M20 15c0-9 15-8 14 0-1 5-7 5-7 10M27 31v.500" fill="none" stroke="#17302c" stroke-width="5" stroke-linecap="round"/></g>')};
return {U,TH,REASON:{garalbum:'Podéis volver a mirar todos los álbumes.',garpuntos:'Más dibujos y frases entendidos que nadie.'}};
};
}
