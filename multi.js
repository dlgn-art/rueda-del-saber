// Multijugador de La Rueda del Saber.
// Quien abre el enlace de empezar es el anfitrión: su página lleva el estado (función Host) y lo
// comparte con la sala. Los demás solo envían su jugada. La conexión está en net.js (solo en la web pública);
// dentro de Claude no hay net.js y la pestaña enlaza con la web.
{
const {CATS,illHtml,capHtml,esc,store,view,go}=window.RUEDA;
const NET=window.RUEDA_NET,WEB='https://dlgn-art.github.io/rueda-del-saber/';
const BASE=NET?location.href.split('#')[0]:WEB;
const MAXP=8,STREAK=3,MAXT=3,DUR={move:60,roll:60,pick:60,res:9};
const PCOL=['#c62f2f','#1f5fae','#117a4b','#7b3fb0','#b8480f','#0f7683','#a3246b','#45505c'];
const $=id=>document.getElementById(id);
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const rnd=n=>Math.floor(Math.random()*n);
const mod=(i,n)=>((i%n)+n)%n;
const mix=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
/* ---------- Tableros ----------
   ring: circuito; se elige sentido y se ganan porciones. Sin ring: recorrido de salida a meta. */
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const loop=s=>range(4*(s-1),i=>i<s?[0,i]:i<2*s-1?[i-s+1,s-1]:i<3*s-2?[s-1,3*s-3-i]:[4*s-4-i,0]);
function build(o){
  const n=(o.pts||o.cells).length,sq=Array(n).fill(null);
  (o.hq||[]).forEach((p,c)=>sq[p]={t:'hq',c});
  for(const t in o.sp)[].concat(o.sp[t]).forEach(p=>sq[p]=typeof p==='number'?{t}:null);
  for(const i in o.at||{})sq[i]=o.at[i];
  let c=1;for(let i=0;i<n;i++)if(!sq[i]){while([sq[i-1],sq[(i+1)%n]].some(s=>s?.c===c%6))c++;sq[i]={t:'cat',c:c%6};c++}
  // Geometría en unidades de casilla: centro de cada una, ancho y alto del plano, y alto de la franja del dado.
  const W=o.W||o.size,H=o.H||(o.strip?o.size-1:o.size),xy=o.pts||o.cells.map(([r,c])=>[c+.5,r+.5]);
  const b={...o,n,sq,W,H,xy};
  b.near=i=>b.adj?b.adj[i]:b.ring?[mod(i+1,n),mod(i-1,n)]:i<n-1?[i+1]:[];
  if(!b.ring){ // pasos que faltan hasta la meta por el camino más corto, y casilla anterior
    b.rem=Array(n).fill(99);b.prev=Array(n).fill(0);b.rem[n-1]=0;
    for(let k=0;k<n;k++)for(let i=0;i<n;i++)b.near(i).forEach(j=>{if(b.rem[j]+1<b.rem[i])b.rem[i]=b.rem[j]+1});
    for(let i=n-1;i>=0;i--)b.near(i).forEach(j=>{b.prev[j]=i});
  }
  return b;
}
// Casillas a las que se puede llegar con n pasos sin dar media vuelta. stop: casilla en la que se puede parar antes.
function moves(b,pos,n,stop=-1){
  const out=new Map(),end=b.ring?stop:b.n-1;
  const go=(i,from,path)=>{
    if(path.length===n||path.length&&i===end){if(!out.has(i))out.set(i,path);return}
    b.near(i).forEach(j=>{if(j!==from)go(j,i,[...path,j])});
  };
  go(pos,-1,[]);return [...out].map(([to,path])=>({to,path}));
}
function dist(b,a,z){const d=Array(b.n).fill(-1);d[a]=0;for(const q=[a];q.length;){const i=q.shift();if(i===z)return d[i];b.near(i).forEach(j=>{if(d[j]<0){d[j]=d[i]+1;q.push(j)}})}return 99}
const back=(b,i,k)=>{while(k-->0&&i>0)i=b.prev[i];return i};
const inner=(s,k)=>loop(s-2*k).map(([r,c])=>[r+k,c+k]);
const OCAS=[5,9,14,18,23,27,32,36,41,45,50,54,59,63];
// Poderes: se ganan acertando en su casilla y se guardan hasta usarlos. when: 'roll' antes de tirar, 'q' ante una pregunta, '' automático.
const POW={doble:{n:'Dado doble',when:'roll',d:'El dado de esta tirada cuenta el doble.'},
 quitar:{n:'Quitar',when:'roll',v:1,d:b=>b.ring?'Un rival pierde una de sus porciones.':'Un rival retrocede 6 casillas.'},
 congelar:{n:'Congelar',when:'roll',v:1,d:'Un rival pierde su próximo turno.'},
 cambio:{n:'Cambio de sitio',when:'roll',v:1,d:'Intercambias tu casilla con la de un rival.'},
 mitad:{n:'50/50',when:'q',d:'Quita dos respuestas incorrectas.'},
 otra:{n:'Otra pregunta',when:'q',d:'Cambia la pregunta por otra de la misma categoría.'},
 escudo:{n:'Escudo',when:'',d:'Se gasta solo y te protege del siguiente poder que usen contra ti.'}};
const MAXH=3,powD=(w,b)=>typeof POW[w].d==='function'?POW[w].d(b):POW[w].d;
const pow=m=>Object.fromEntries(Object.entries(m).map(([i,w])=>[i,{t:'pow',w,i:'p_'+w,n:POW[w].n}]));
// Trazados dibujados con puntos (no en cuadrícula)
const circ=(n,cx,cy,rad,a0=-90)=>range(n,i=>{const a=(a0+i*360/n)*Math.PI/180;return [cx+Math.cos(a)*rad,cy+Math.sin(a)*rad]});
const graph=(n,...paths)=>{const a=range(n,()=>[]);paths.forEach(p=>p.forEach((x,i)=>{if(i){a[p[i-1]].push(x);a[x].push(p[i-1])}}));return a};
const arrows=(n,...paths)=>{const a=range(n,()=>[]);paths.forEach(p=>p.forEach((x,i)=>{if(i)a[p[i-1]].push(x)}));return a};
// Lazo en forma de ocho con las casillas a la misma distancia: centro y luego n-1 por cada lado
const eight=(n,cx,cy,a,k)=>{
  const P=range(4001,i=>{const t=Math.PI/2+i*2*Math.PI/4000,s=Math.sin(t),c=Math.cos(t);return [cx+a*c/(1+s*s),cy+a*k*s*c/(1+s*s)]}),L=[0];
  for(let i=1;i<=4000;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const all=range(2*n,i=>P[L.findIndex(l=>l>=L[4000]*i/(2*n))]);return all.filter((_,i)=>i!==n);
};
const seq=(a,b)=>range(b-a+1,i=>a+i);
const at=(t,m)=>Object.fromEntries(Object.entries(m).map(([a,to])=>[a,{t,to}]));
const B={
 expres:build({name:'Exprés',time:'10 min',desc:'Circuito corto con las porciones muy juntas.',ring:1,size:6,cells:loop(6),hq:[0,3,7,10,13,17],sp:{again:5,wild:8,dbl:12,all:15},at:pow({2:'mitad',9:'quitar',16:'doble'})}),
 clasico:build({name:'Clásico',time:'20 min',desc:'El circuito equilibrado para reunir porciones.',ring:1,size:10,cells:loop(10),hq:[0,6,12,18,24,30],sp:{again:[3,21],all:[9,27],wild:15,fly:33},at:pow({2:'doble',8:'quitar',14:'mitad',20:'congelar',26:'cambio',29:'otra',32:'escudo'})}),
 gran:build({name:'Gran vuelta',time:'30 min',desc:'Circuito largo con portales, robos y duelos.',ring:1,size:14,cells:loop(14),hq:[0,9,17,26,35,43],
  sp:{again:[3,29],all:[13,39],wild:[7,33],steal:[11,37],duel:[20,46],dbl:[15,41],skip:[24,50],fly:45},at:{...at('portal',{5:31,31:5,22:48,48:22}),...pow({6:'doble',10:'escudo',14:'quitar',19:'mitad',23:'congelar',28:'cambio',32:'otra',36:'doble',44:'quitar',49:'congelar'})}}),
 oca:build({name:'La Oca',time:'20 min',desc:'De la salida a la meta en espiral, de oca a oca.',size:10,cells:[...loop(10),...inner(10,1)],
  sp:{again:[26,53],all:[20,47],wild:34,duel:[38,56],dbl:[10,29],steal:44},
  at:{0:{t:'ini'},63:{t:'end'},...at('oca',Object.fromEntries(OCAS.slice(0,-1).map((p,i)=>[p,OCAS[i+1]]))),6:{t:'puente',to:12},19:{t:'skip',n:'Posada'},31:{t:'lock',n:'Pozo'},52:{t:'lock',n:'Cárcel'},42:{t:'down',to:30,n:'Laberinto',i:'maze'},58:{t:'down',to:0,n:'Calavera',i:'skull'},...pow({3:'doble',16:'congelar',22:'quitar',25:'mitad',35:'escudo',40:'cambio',49:'otra',55:'quitar'})}}),
 escaleras:build({name:'Escaleras y toboganes',time:'15 min',desc:'Acierta para subir por la escalera; falla y bajas por el tobogán.',size:7,strip:1,
  cells:range(42,i=>{const r=Math.floor(i/7),c=i%7;return [5-r,r%2?6-c:c]}),sp:{all:10,wild:18,dbl:5,again:23,duel:30,steal:35,skip:33},
  at:{0:{t:'ini'},41:{t:'end'},...at('up',{2:11,7:20,15:26,22:34,28:38}),...at('down',{13:4,19:8,25:12,32:17,36:24,39:29}),...pow({3:'doble',9:'quitar',14:'mitad',21:'cambio',27:'congelar',31:'escudo',37:'otra'})}})
};
Object.assign(B,{
 rueda:build({name:'Rueda clásica',time:'25 min',desc:'Un anillo con seis radios. Con las porciones completas, vuelve al centro para la pregunta final.',ring:1,W:13,H:13,st:4.5,center:60,
  pts:[...circ(36,6.5,6.5,5.95),...[].concat(...range(6,k=>range(4,j=>circ(6,6.5,6.5,4.85-j*1.1)[k]))),[6.5,6.5]],
  adj:graph(61,[...seq(0,35),0],...range(6,k=>[k*6,...seq(36+k*4,39+k*4),60])),hq:[0,6,12,18,24,30],
  sp:{again:[3,15,27],all:[9,33],duel:21,dbl:[38,50],steal:44,wild:56},
  at:{60:{t:'centro'},...pow({4:'doble',10:'quitar',16:'mitad',22:'congelar',28:'cambio',34:'otra',37:'escudo',49:'doble'})}}),
 orbitas:build({name:'Órbitas',time:'15 min',desc:'Dos anillos unidos por tres cohetes: cambia de órbita para acortar camino.',ring:1,W:12,H:12,st:4.2,
  pts:[...circ(30,6,6,5.45),...circ(15,6,6,2.85),...circ(3,6,6,4.15)],
  adj:graph(48,[...seq(0,29),0],[...seq(30,44),30],[0,45,30],[10,46,35],[20,47,40]),hq:[5,15,25,32,37,42],
  sp:{again:[45,46,47],all:[12,34],wild:[2,39],steal:22,duel:[8,44],skip:18,fly:28},
  at:pow({4:'doble',13:'mitad',17:'quitar',24:'cambio',27:'escudo',31:'congelar',36:'otra',41:'doble'})}),
 ocho:build({name:'El Ocho',time:'15 min',desc:'Dos circuitos que se cruzan en el centro: elige por cuál seguir en cada cruce.',ring:1,W:14.6,H:8.4,st:5,
  pts:eight(20,7.3,4.2,6.75,1.55),
  adj:graph(39,[0,...seq(1,19),0],[0,...seq(20,38),0]),hq:[4,10,16,23,29,35],
  sp:{again:0,all:[7,32],wild:26,dbl:[13,20],duel:[2,37]},at:pow({6:'quitar',9:'mitad',14:'doble',18:'escudo',22:'congelar',28:'otra',33:'cambio'})}),
 montana:build({name:'Montaña',time:'15 min',desc:'Sube a la cima. En cada cruce eliges: atajo corto y peligroso, o camino largo con poderes.',W:8.4,H:9.2,st:2.9,
  pts:[[0,8],[1,8],[2,8],[3,8],[4,8],[4,7],[4,6],[5,8],[6,8],[6,7],[6,6],[6,5],[5,5],[4,5],[3,5],[2,5],[2,4],[2,3],[1,5],[0,5],[0,4],[0,3],[0,2],[1,2],[2,2],[3,2],[4,2],[5,2],[5,1],[6,2],[7,2],[7,1],[7,0],[6,0],[5,0]].map(([x,y])=>[x+.7,y+.6]),
  adj:arrows(35,seq(0,6),[6,13],[4,...seq(7,13)],seq(13,17),[17,24],[15,...seq(18,24)],seq(24,28),[28,34],[27,...seq(29,34)]),
  sp:{again:[8,20,31],all:[2,25],wild:14},
  at:{0:{t:'ini'},34:{t:'end',n:'Cima'},5:{t:'down',to:1,n:'Alud',i:'alud'},6:{t:'lock',n:'Grieta'},16:{t:'down',to:7,n:'Alud',i:'alud'},17:{t:'down',to:13,n:'Alud',i:'alud'},28:{t:'down',to:15,n:'Alud',i:'alud'},
   ...pow({3:'escudo',7:'doble',10:'quitar',11:'mitad',18:'cambio',21:'congelar',23:'doble',29:'otra',32:'quitar'})}}),
 sprint:build({name:'Sprint',time:'5 min',desc:'Carrera de 20 casillas para una partida rápida.',size:5,strip:1,cells:range(20,i=>{const r=Math.floor(i/5),c=i%5;return [3-r,r%2?4-c:c]}),
  sp:{again:6,duel:13,dbl:3},at:{0:{t:'ini'},19:{t:'end'},...at('down',{17:9}),...pow({4:'doble',8:'quitar',11:'mitad',15:'congelar'})}})
});
const board=S=>B[S.cfg.b];
const SP={again:'Tira otra vez',all:'Responden todos',wild:'Comodín',fly:'Vuelo',dbl:'Dos impulsos',steal:'Robo',duel:'Duelo',skip:'Descanso',portal:'Portal',oca:'Oca',puente:'Puente',lock:'Cárcel',up:'Escalera',down:'Tobogán',ini:'Salida',end:'Meta',centro:'Centro'};
const SPD={again:'Vuelves a lanzar el dado sin responder.',all:'La misma pregunta para toda la mesa. Quien acierta gana un impulso.',wild:'Eliges la categoría de la pregunta.',fly:'Saltas a la casilla de porción más cercana que te falte.',
 dbl:'Si aciertas, ganas dos impulsos.',steal:'Si aciertas, quitas un impulso a cada rival.',skip:'Pierdes lo que te queda de turno.',portal:'Te lleva al otro portal y tiras otra vez.',
 oca:'De oca a oca: saltas a la siguiente y tiras otra vez.',puente:'Cruzas hasta la casilla 12 y tiras otra vez.',lock:'Te quedas dentro. En tu próximo turno, acierta una pregunta para salir y seguir tirando.',
 up:'Si aciertas, subes hasta el final de la escalera.',down:'Si fallas, bajas por el tobogán.',ini:'Aquí empieza el recorrido.',centro:'Eliges la categoría. Con las porciones completas, aquí se responde la pregunta final.',end:'Pregunta final. Si aciertas, ganas; si fallas, retrocedes 6 casillas.'};
const duelTxt=b=>`Respondéis tú y quien va en cabeza. Si aciertas solo tú, ${b.ring?'le robas una porción que te falte (o ganas un impulso)':'retrocede 5 casillas'}. Si acierta solo tu rival, gana un impulso.`;
const sqDesc=(b,s)=>s.t==='hq'?'Si aciertas, ganas la porción.':s.t==='cat'?'Pregunta normal.':s.t==='duel'?duelTxt(b):s.t==='pow'?`Si aciertas, te llevas este poder. ${powD(s.w,b)}`:s.i==='maze'?'Si fallas, te pierdes y vuelves a la casilla 30.':s.i==='alud'?`Si fallas, el alud te arrastra hasta la casilla ${s.to}.`:s.i==='skull'?'Si fallas, vuelves a la salida.':SPD[s.t];
const ico=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO={
 historia:ico('<path d="M3 9l9-6 9 6zM5 20h14M3 22h18M7 9v11M12 9v11M17 9v11"/>'),
 arte:ico('<path d="M12 3a9 9 0 1 0 0 18c2 0 2-1.500 1.300-2.500-.8-1.200 0-2.500 1.500-2.500H17a4 4 0 0 0 4-4c0-5-4-9-9-9z"/><path d="M7.500 12h.01M9.500 7.500h.01M14.500 7.500h.01"/>'),
 ciencia:ico('<path d="M9 3h6M10 3v6l-5.500 9.500A1.700 1.700 0 0 0 6 21h12a1.700 1.700 0 0 0 1.500-2.500L14 9V3M7.500 15h9"/>'),
 geografia:ico('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
 deportes:ico('<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H3c0 3 1.500 5 4 5M17 6h4c0 3-1.500 5-4 5M12 14v4M8 21h8M9.500 18h5"/>'),
 entretenimiento:ico('<rect x="3" y="9" width="18" height="12" rx="1.500"/><path d="M3 9l1-4 17-2-.5 3zM8.500 4.500L10 8M14 3.800L15.500 7"/>'),
 again:ico('<path d="M20 12a8 8 0 1 1-2.500-5.800M20 3v5h-5"/>'),
 all:ico('<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.500"/><path d="M2 20c0-4 2.500-6 6-6s6 2 6 6M15.500 14.500c3.500-.5 6 1.500 6 5.500"/>'),
 wild:ico('<path d="M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.300L12 17.100l-5.600 3.100 1.200-6.300L3 9.600l6.300-.8z"/>'),
 fly:ico('<path d="M3 13L21 4l-6 17-4-7zM11 14L21 4"/>'),
 dbl:ico('<path d="M3 12h7M6.500 8.500v7M13 10c0-3 6-3 6 0 0 2-6 4-6 7h6"/>'),
 steal:ico('<path d="M6 12h12l-2 9H8zM9 12V7a3 3 0 0 1 6 0v5M3 5l3 2M21 5l-3 2"/>'),
 duel:ico('<path d="M4 4l12 12M20 4L8 16M13 19l6-6M5 13l6 6M17 17l3 3M7 17l-3 3"/>'),
 skip:ico('<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a2 2 0 0 1 0 5h-2M8 3v3M13 3v3"/>'),
 portal:ico('<circle cx="12" cy="12" r="9"/><path d="M12 7a5 5 0 1 1-5 5c0-2 1.500-3 3-3s2.500 1 2.500 3"/>'),
 oca:ico('<path d="M14 9V6a2.500 2.500 0 0 1 5 0l2.500 1L19 8v5c0 5-4 7-8 7-5 0-8-3-9-7 4 1 7 0 8-3 1 2 2 2.500 4 2.500"/>'),
 puente:ico('<path d="M2 9h20M2 18v-3a5 5 0 0 1 10 0v3M12 18v-3a5 5 0 0 1 10 0v3"/>'),
 lock:ico('<path d="M4 3h16v18H4zM8.500 3v18M12 3v18M15.500 3v18"/>'),
 up:ico('<path d="M8 21V3M16 21V3M8 7h8M8 12h8M8 17h8"/>'),
 down:ico('<path d="M5 3v18M5 7h4c5 0 3 11 8 11h4M5 12h3"/>'),
 maze:ico('<path d="M3 3h18v18H3zM8 3v9h5M16 8v8H8M12 21v-1"/>'),
 skull:ico('<path d="M5 11a7 7 0 0 1 14 0c0 3-1 4-2.500 5v4h-9v-4C6 15 5 14 5 11zM9.500 11h.01M14.500 11h.01M12 16v4"/>'),
 p_doble:ico('<rect x="3" y="9" width="11" height="11" rx="2"/><path d="M9 5.500L11 4h8a2 2 0 0 1 2 2v8l-2 2M7 13h.01M10 16h.01"/>'),
 p_quitar:ico('<path d="M12 3a9 9 0 1 0 9 9h-9zM16 3l5 5M21 3l-5 5"/>'),
 p_congelar:ico('<path d="M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17M9.500 3.500L12 6l2.500-2.500M9.500 20.500L12 18l2.500 2.500"/>'),
 p_cambio:ico('<path d="M4 8h15l-4-4M20 16H5l4 4"/>'),
 p_mitad:ico('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M16 8v8"/>'),
 p_otra:ico('<path d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.300-1.500 2.300M12 18h.01M3 12a9 9 0 0 1 9-9M21 12a9 9 0 0 1-9 9"/>'),
 p_escudo:ico('<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5"/>'),
 alud:ico('<path d="M3 20L10 7l4 6 2-3 5 10zM15 3h.01M19 5h.01M17 7.500h.01"/>'),centro:ico('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9"/>'),
 ini:ico('<path d="M7 4l12 8-12 8z"/>'),end:ico('<path d="M5 22V3M5 4h14l-3 4 3 4H5"/>')};
const bits=w=>{let n=0;for(let i=0;i<6;i++)n+=w>>i&1;return n};
const catName=c=>CATS[c].nombre,cvar=c=>`var(--c-${CATS[c].id})`;
const cleanName=s=>String(s??'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u206f]/g,'').trim().slice(0,14);
const newId=n=>Array.from({length:n},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[rnd(31)]).join('');
let PID=store.get('mjPid',null);if(!/^[A-Z0-9]{10}$/.test(PID||'')){PID=newId(10);store.set('mjPid',PID)}
const hasHard=CATS.some(c=>c.subs.some(s=>s.preguntas.length>100));

/* ---------- Reglas: solo las ejecuta el anfitrión ---------- */
// Tiene las porciones (y está en el centro si el tablero lo pide), o ha llegado a la meta
const pies=(S,p)=>board(S).ring&&bits(p.w)>=S.cfg.goal;
const ready=(S,p)=>{const b=board(S);return b.ring?pies(S,p)&&(b.center==null||p.pos===b.center):p.pos===b.n-1};
const stopAt=(S,p)=>pies(S,p)?board(S).center??-1:-1;
const ahead=S=>(a,b)=>board(S).ring?bits(b.w)-bits(a.w):board(S).rem[a.pos]-board(S).rem[b.pos];
function Host(saved,local,publish){
  let S=saved?.S,used=new Set(saved?.used||[]),due=0,offAt=0,created=saved?.created||Date.now();
  if(!S)S={k:rnd(1e9),ph:'lobby',pl:[],tn:0,st:0,die:0,mv:null,q:null,cfg:{b:'clasico',goal:3,dif:'todas',time:30}};
  if(!B[S.cfg.b])S.cfg.b='clasico';if(!Array.isArray(S.cfg.tp))S.cfg.tp=[0,0,0,0,0,0];
  if(!Array.isArray(S.note))S.note=[];S.pl.forEach(p=>p.h=p.h||[]);
  const cur=()=>S.pl[S.tn];
  const out=()=>publish(S,{S,used:[...used],created});
  const phase=(ph,extra=0)=>{S.k++;S.ph=ph;const d=ph==='q'?S.cfg.time+3:DUR[ph];due=d&&!local?Date.now()+(d+extra)*1000:0};
  const full=p=>ready(S,p);
  const lead=()=>S.pl.filter(x=>x.on&&x.p!==cur().p).sort(ahead(S))[0];
  const jump=(p,to)=>{S.mv={id:S.k,p:p.p,path:[],fly:to};p.pos=to};
  function ask(kind,c,extra=0){
    // cfg.tp[c] marca los temas descartados de cada categoría.
    const list=(topics,level)=>{const l=[];CATS[c].subs.forEach((s,si)=>{if(topics&&S.cfg.tp[c]>>si&1)return;s.preguntas.forEach((_,i)=>{
      const hard=i>=100&&i<200||i>=300;if(!(level&&(S.cfg.dif==='dificil'&&!hard||S.cfg.dif==='normal'&&hard)))l.push([si,i])})});return l};
    const all=[[1,1],[1,0],[0,0]].map(x=>list(...x)).find(l=>l.length);
    let free=all.filter(([s,i])=>!used.has(`${c}.${s}.${i}`));
    if(!free.length){all.forEach(([s,i])=>used.delete(`${c}.${s}.${i}`));free=all}
    const [s,i]=free[rnd(free.length)];used.add(`${c}.${s}.${i}`);
    S.q={kind,c,s,i,o:mix([0,1,2,3]),a:{},ok:[],won:-1,v:kind==='duel'?lead()?.p||'':'',fx:'',to:-1,h:[],g:''};phase('q',extra);
  }
  function land(p,extra){
    const b=board(S),s=b.sq[p.pos],go=to=>{p.pos=to;S.mv.fly=to};
    switch(s.t){
      case 'again':case 'end':case 'ini':return phase('roll',extra);
      case 'oca':case 'puente':case 'portal':go(s.to);return phase('roll',extra+1);
      case 'skip':pass();S.note.unshift('skip.'+p.p);return;
      case 'lock':p.lock=1;pass();S.note.unshift('lock.'+p.p);return;
      case 'centro':return phase(ready(S,p)?'roll':'pick',extra);
      case 'wild':return phase('pick',extra);
      case 'fly':{
        const far=c=>dist(b,p.pos,b.hq[c]);
        const c=[0,1,2,3,4,5].filter(c=>!(p.w>>c&1)).sort((x,y)=>far(x)-far(y))[0];
        if(c==null)return phase('roll',extra);
        go(b.hq[c]);return ask('hq',c,extra+1);
      }
      case 'hq':return ask(p.w>>s.c&1?'cat':'hq',s.c,extra);
      case 'cat':return ask('cat',s.c,extra);
      default:return ask(s.t,rnd(6),extra); // all, dbl, steal, duel, pow, up, down
    }
  }
  function pass(){
    S.st=0;S.note=[];S.x2=0;S.pu=0;
    for(let n=0;n<S.pl.length*2;n++){
      S.tn=(S.tn+1)%S.pl.length;const p=cur();if(!p.on)continue;
      if(p.fz){p.fz=0;S.note.push('hielo.'+p.p);continue}
      break;
    }
    offAt=0;S.q=null;phase('roll');
  }
  // Poderes que se pueden usar ahora mismo contra v (o sin rival)
  function power(p,w,v){
    const P=POW[w],b=board(S),i=p.h.indexOf(w);if(!P||i<0||P.when!==S.ph)return false;
    if(S.ph==='q'){
      const q=S.q;if(q.kind==='all'||q.kind==='duel'||Object.keys(q.a).length||w==='mitad'&&q.h.length)return false;
      p.h.splice(i,1);
      if(w==='otra'){const k=q.kind;ask(k,q.c)}
      else{q.h=mix([0,1,2,3].filter(x=>q.o[x]!==0)).slice(0,2);phase('q')}
      return true;
    }
    if(S.pu||w==='doble'&&(p.lock||full(p)))return false;
    const x=P.v?S.pl.find(y=>y.p===v&&y!==p):null;
    if(P.v&&(!x||!target(b,w,x)))return false;
    p.h.splice(i,1);S.pu=1;S.note=[];const e=x?x.h.indexOf('escudo'):-1;
    if(e>=0){x.h.splice(e,1);S.note.push(`escudo.${p.p}.${x.p}`)}
    else{
      S.note.push(`${w}.${p.p}${x?'.'+x.p:''}`);
      if(w==='doble')S.x2=1;
      if(w==='congelar')x.fz=1;
      if(w==='quitar'){if(b.ring)x.w&=~(1<<mix([0,1,2,3,4,5].filter(c=>x.w>>c&1))[0]);else{x.pos=back(b,x.pos,6);x.lock=0}}
      if(w==='cambio'){[p.pos,x.pos]=[x.pos,p.pos];p.lock=x.lock=0}
    }
    phase('roll');return true;
  }
  const voters=()=>local?[cur()]:S.q.kind==='all'?S.pl.filter(p=>p.on):S.q.kind==='duel'?S.pl.filter(p=>p.p===cur().p||p.p===S.q.v&&p.on):[cur()];
  function resolve(){
    const q=S.q,good=q.o.indexOf(0),p=cur();
    q.ok=Object.keys(q.a).filter(id=>q.a[id]===good);
    const b=board(S),yes=q.ok.includes(p.p),to=b.sq[p.pos].to,gain=(x,n)=>x.t=Math.min(MAXT,x.t+n);
    if(q.kind==='all')S.pl.forEach(x=>{if(q.ok.includes(x.p))gain(x,1)});
    if(q.kind==='dbl'&&yes)gain(p,2);
    if(q.kind==='pow'&&yes){const w=b.sq[p.pos].w;if(w&&p.h.length<MAXH){p.h.push(w);q.g=w}else{gain(p,1);q.g='lleno'}}
    if(q.kind==='lock'&&yes)p.lock=0;
    if(q.kind==='steal'&&yes)S.pl.forEach(x=>{if(x!==p&&x.t>0){x.t--;gain(p,1)}});
    if(q.kind==='up'&&yes||q.kind==='down'&&!yes)q.to=to;
    if(q.kind==='fin'&&!yes&&!b.ring)q.to=back(b,b.n-1,6);
    if(q.kind==='duel'){
      const v=S.pl.find(x=>x.p===q.v),vy=q.ok.includes(q.v);
      if(yes&&!vy&&v){
        const c=[0,1,2,3,4,5].find(c=>v.w>>c&1&&!(p.w>>c&1));
        if(!b.ring){v.pos=back(b,v.pos,5);v.lock=0;q.fx='back'}
        else if(c!=null){v.w&=~(1<<c);p.w|=1<<c;q.won=c;q.fx='rob'}
        else{gain(p,1);q.fx='win'}
      }else if(vy&&!yes&&v){gain(v,1);q.fx='rival'}else q.fx='tie';
    }
    if(yes){
      S.st++;
      if(q.kind==='hq'){p.w|=1<<q.c;q.won=q.c}
      if(q.kind==='fin')q.won=6;
    }else S.st=STREAK;
    phase('res');
  }
  function advance(){
    if(S.q.won===6){S.win=cur().p;return phase('end')}
    if(S.q.to>=0)jump(cur(),S.q.to);
    if(S.st>=STREAK&&!(S.q.won>=0&&full(cur())))return pass();
    S.q=null;S.pu=0;S.note=[];phase('roll');
  }
  function start(){
    const on=S.pl.filter(p=>p.on);if(on.length<2)return;
    const b=board(S);
    S.pl=mix(on).map((p,i)=>({...p,pos:b.center??(b.ring?b.hq[Math.floor(i*6/on.length)]:0),w:0,t:1,lock:0,fz:0,h:[]}));
    S.tn=0;S.st=0;S.die=0;S.mv=null;S.q=null;S.win='';S.note=[];S.x2=0;S.pu=0;phase('roll');out();
  }
  return {
    get S(){return S},created,out,start,
    config(c){if(S.ph==='lobby'||S.ph==='end'){Object.assign(S.cfg,c);out()}},
    lobby(){S.ph='lobby';S.k++;S.pl=S.pl.filter(p=>p.on);due=0;out()},
    skip(){if(S.ph!=='lobby'&&S.ph!=='end'){pass();out()}},
    act(id,a){
      if(!a||a.k!==S.k)return;const p=cur();if(!p)return;const mine=id===p.p;
      if(S.ph==='q'&&a.t==='ans'){
        const o=a.o|0;if(o<0||o>3||S.q.h.includes(o)||S.q.a[id]!=null||!voters().some(v=>v.p===id))return;
        S.q.a[id]=o;if(voters().every(v=>S.q.a[v.p]!=null))resolve();return out();
      }
      if(!mine)return;
      if(a.t==='pow'){if(power(p,String(a.w),String(a.v)))out();return}
      if(S.ph==='roll'&&a.t==='roll'){
        S.note=[];if(p.lock)ask('lock',rnd(6));else if(full(p))ask('fin',rnd(6));else{S.die=1+rnd(6);S.mv=null;phase('move')}
      }else if(S.ph==='move'&&a.t==='mv'){
        const b=a.b&&p.t>0?1:0,m=moves(board(S),p.pos,S.die*(S.x2?2:1)+b,stopAt(S,p)).find(x=>x.to===a.to);if(!m)return;
        p.t-=b;S.x2=0;S.pu=0;S.mv={id:S.k,p:p.p,path:m.path,fly:-1};p.pos=m.to;land(p,2+m.path.length*.18);
      }else if(S.ph==='pick'&&a.t==='pick'){const c=a.c|0;if(c<0||c>5)return;ask('cat',c)}
      else if(S.ph==='res'&&a.t==='next')advance();
      else return;
      out();
    },
    // ps: [{p,n}] de quienes tienen la sala abierta
    people(ps){
      let ch=false;const ids=new Set(ps.map(x=>x.p));
      for(const x of ps){
        let p=S.pl.find(y=>y.p===x.p);
        if(!p){if(S.pl.length>=MAXP||S.ph==='end')continue;
          const taken=new Set(S.pl.map(y=>y.c));let c=0;while(taken.has(c))c++;
          S.pl.push({p:x.p,n:x.n,c,pos:0,w:0,t:1,on:1,lock:0,fz:0,h:[]});ch=true}
        else if(!p.on||p.n!==x.n){p.on=1;p.n=x.n;ch=true}
      }
      if(S.ph==='lobby'){const l=S.pl.length;S.pl=S.pl.filter(p=>ids.has(p.p));ch=ch||l!==S.pl.length}
      else S.pl.forEach(p=>{if(p.on&&!ids.has(p.p)){p.on=0;ch=true}});
      if(ch)out();
    },
    tick(){
      if(local||S.ph==='lobby'||S.ph==='end')return;const t=Date.now();
      if(!due)due=t+30000;
      if(!cur().on){offAt=offAt||t;if(t-offAt>12000){pass();return out()}}else offAt=0;
      if(S.ph==='q'&&voters().every(v=>S.q.a[v.p]!=null)&&Object.keys(S.q.a).length){resolve();return out()}
      if(t<due)return;
      if(S.ph==='q')resolve();else if(S.ph==='res')advance();else pass();
      out();
    }
  };
}

const target=(b,w,x)=>w==='quitar'?(b.ring?x.w>0:x.pos>0):w==='congelar'?!x.fz:w==='cambio'?b.ring||x.pos<b.n-1:true;
/* El estado llega de otra página: se comprueba campo a campo antes de pintarlo. */
function norm(s){
  try{
    const int=(v,a,b)=>{v=Math.trunc(+v);return v>=a&&v<=b?v:a};
    const id=v=>/^[A-Z0-9]{1,12}$/.test(v)?v:'';
    if(!['lobby','roll','move','pick','q','res','end'].includes(s.ph))return null;
    const b=B.hasOwnProperty(s.cfg.b)?s.cfg.b:'clasico',N=B[b].n;
    const pl=s.pl.slice(0,MAXP).map(p=>({p:id(p.p),n:cleanName(p.n)||'Jugador',c:int(p.c,0,7),pos:int(p.pos,0,N-1),w:int(p.w,0,63),t:int(p.t,0,MAXT),on:!!p.on,lock:!!p.lock,fz:!!p.fz,h:(p.h||[]).filter(w=>POW.hasOwnProperty(w)).slice(0,MAXH)}));
    const r={k:int(s.k,0,2e9),ph:s.ph,pl,tn:int(s.tn,0,Math.max(0,pl.length-1)),st:int(s.st,0,9),die:int(s.die,0,6),win:id(s.win),x2:!!s.x2,pu:!!s.pu,note:(Array.isArray(s.note)?s.note:[]).filter(x=>/^[a-z]{4,8}(\.[A-Z0-9]{1,12}){1,2}$/.test(x)).slice(0,9),mv:null,q:null,
      cfg:{b,tp:CATS.map((_,i)=>int(s.cfg.tp?.[i]??0,0,1048575)),goal:int(s.cfg.goal,1,6),dif:['normal','dificil'].includes(s.cfg.dif)?s.cfg.dif:'todas',time:int(s.cfg.time,10,90)}};
    if(s.mv)r.mv={id:int(s.mv.id,0,2e9),p:id(s.mv.p),path:(s.mv.path||[]).slice(0,13).map(x=>int(x,0,N-1)),fly:int(s.mv.fly,-1,N-1)};
    if(s.q){
      const c=int(s.q.c,0,5),su=int(s.q.s,0,CATS[c].subs.length-1),i=int(s.q.i,0,CATS[c].subs[su].preguntas.length-1);
      const o=s.q.o.map(x=>int(x,0,3));if(new Set(o).size!==4)return null;
      const a={};for(const x in s.q.a)if(id(x))a[x]=int(s.q.a[x],0,3);
      r.q={kind:['cat','hq','all','fin','dbl','steal','duel','up','down','lock','pow'].includes(s.q.kind)?s.q.kind:'cat',c,s:su,i,o,a,ok:s.q.ok.map(id),won:int(s.q.won,-1,6),v:id(s.q.v),fx:['rob','back','win','rival','tie'].includes(s.q.fx)?s.q.fx:'',to:int(s.q.to,-1,N-1),h:(s.q.h||[]).slice(0,2).map(x=>int(x,0,3)),g:POW.hasOwnProperty(s.q.g)||s.q.g==='lleno'?s.q.g:''};
    }
    if((r.ph==='q'||r.ph==='res')&&!r.q||r.ph!=='lobby'&&!pl.length)return null;
    return r;
  }catch(e){return null}
}

/* ---------- Partida abierta en esta página ---------- */
let G=null; // {mode:'local'|'host'|'guest', code, host, send, stop, S}
let route='';
const setHash=h=>{route=h;if(location.hash.slice(1)!==h)location.hash=h};
const link=(k,code)=>`${BASE}#${k}-${code}`;
function stop(){if(G){G.stop?.();G=null}document.body.classList.remove('mj')}

function openLocal(names,cfg){
  stop();setHash('multi-local');
  const g=G={mode:'local',code:''};
  g.host=Host(null,true,S=>show(g,S));
  g.host.config(cfg);
  frame(g,'Partida en este dispositivo');
  names.forEach((n,i)=>g.host.S.pl.push({p:'L'+i,n,c:i,pos:0,w:0,t:1,on:1,lock:0,fz:0,h:[]}));
  g.send=a=>{const S=g.S;g.host.act(S.pl[S.tn].p,{...a,k:S.k})};
  g.host.start();
}

async function openRoom(code,asHost){
  stop();setHash((asHost?'empezar-':'sala-')+code);
  let name=cleanName(store.get('mjName',''));
  if(!name){name=await askName(code,asHost);if(route!==(asHost?'empezar-':'sala-')+code)return}
  const g=G={mode:asHost?'host':'guest',code,name,seen:0};
  frame(g,asHost?'Tu sala':'Sala');msg('<p class="mj-sub">Conectando con la sala…</p>');
  const room=NET(code);
  const born=Date.now(),key='mjSala:'+code;let last=null;
  const mine={g:code,p:PID,n:name,b:born};
  const put=x=>room.presence(x);
  const become=()=>{
    const saved=store.get(key,null);
    g.mode='host';
    g.host=Host(saved&&norm(saved.S)?saved:null,false,(S,save)=>{store.set(key,save);put({mjs:JSON.parse(JSON.stringify(S))});show(g,S)});
    mine.h=g.host.created;put({mj:{...mine}});g.host.out();
  };
  const readers=ps=>{
    const here=ps.map(p=>({pr:p,m:p.presence?.mj})).filter(({m})=>m&&m.g===code&&/^[A-Z0-9]{10}$/.test(m.p));
    if(g.host){
      // Dos anfitriones: manda la sala más antigua; de la misma persona, la pestaña más nueva.
      const rival=here.find(({pr,m})=>!pr.sameTab&&m.h&&(m.p===PID?m.b>born:(m.h<mine.h||m.h===mine.h&&m.p<PID)));
      if(rival){g.host=null;g.mode='guest';delete mine.h;put({mj:{...mine},mjs:null})}
      else{
        const by=new Map();here.forEach(({m})=>{const n=cleanName(m.n)||'Jugador';const o=by.get(m.p);if(!o||m.b>o.b)by.set(m.p,{p:m.p,n,b:+m.b||0})});
        if(!by.has(PID))by.set(PID,{p:PID,n:name,b:born});
        g.host.people([...by.values()]);
        here.forEach(({pr,m})=>{if(!pr.sameTab)g.host.act(m.p,m.a)});
        return;
      }
    }
    const h=here.filter(({pr,m})=>m.h&&pr.presence.mjs).sort((a,b)=>a.m.h-b.m.h||b.m.b-a.m.b)[0];
    if(h){g.seen=Date.now();if(h.pr.presence.mjs!==last){last=h.pr.presence.mjs;const S=norm(last);if(S)show(g,S)}}
  };
  g.send=a=>{const act={...a,k:g.S.k};if(g.host)g.host.act(PID,act);else put({mj:{...mine,a:act}})};
  put({mj:{...mine}});
  room.onPeers(c=>{if(G===g)readers(c.peers)});
  if(asHost)become();else msg('<h2>Esperando a la sala</h2><p class="mj-sub">En cuanto quien la creó abra su enlace, entrarás automáticamente.</p>');
  let downAt=0;
  const iv=setInterval(()=>{
    if(G!==g)return;g.host?.tick();
    const on=room.connected();downAt=on?0:downAt||Date.now();
    warn(downAt&&Date.now()-downAt>4000?'Sin conexión con la sala. Se reintenta sola; si no vuelve, comprueba tu conexión a internet.'
      :!g.host&&g.S&&Date.now()-g.seen>5000&&!hostHere()?'Quien creó la sala se ha desconectado. La partida sigue cuando vuelva a abrir su enlace.':'');
  },500);
  const hostHere=()=>room.peers().some(p=>p.presence?.mj?.g===code&&p.presence.mj.h);
  g.stop=()=>{clearInterval(iv);room.close()};
}

/* ---------- Pantallas ---------- */
function frame(g,title){
  document.body.classList.add('mj');
  view.innerHTML=`<div class="mj-bar"><h2>${esc(title)}</h2>${g.code?`<span class="mj-code">Sala ${esc(g.code)}</span>`:''}<button class="back" id="mj-exit">Salir</button></div>
  <p class="mj-warn" id="mj-warn" role="status" hidden></p><div id="mj-body"></div>`;
  $('mj-exit').onclick=()=>{stop();go('multi')};
  g.key='';g.lay='';g.shown={};g.die=0;scrollTo({top:0});
}
const msg=h=>{const b=$('mj-body');if(b)b.innerHTML=`<div class="mj-card">${h}</div>`};
const warn=t=>{const w=$('mj-warn');if(w&&w.textContent!==t){w.textContent=t;w.hidden=!t}};
const wheel=(w,cls='w')=>`<svg class="${cls}" viewBox="-50 -50 100 100" role="img" aria-label="${bits(w)} porciones"><circle r="49" fill="#f4efe4"/>${CATS.map((c,i)=>{const p=a=>`${(Math.cos(a)*44).toFixed(1)} ${(Math.sin(a)*44).toFixed(1)}`,a=(i*60-90)*Math.PI/180;return `<path d="M0 0L${p(a)}A44 44 0 0 1 ${p(a+Math.PI/3)}Z" style="fill:${w>>i&1?cvar(i):'#24493a'}" stroke="#f4efe4" stroke-width="3"/>`}).join('')}</svg>`;
const sqName=s=>s.t==='hq'?`Porción de ${catName(s.c)}`:s.t==='cat'?catName(s.c):s.n||SP[s.t];
const sqIco=s=>ICO[s.c!=null?CATS[s.c].id:s.i||s.t];
const swatch=s=>s.c!=null?`<span class="sw ${s.t==='hq'?'rd':''}" style="--c:${cvar(s.c)}">${sqIco(s)}</span>`:`<span class="sw ${s.t==='pow'?'pw':'sp'}">${sqIco(s)}</span>`;
function links(b){
  const out=[];
  if(b.pts){const seen=new Set();b.xy.forEach(([x,y],i)=>b.near(i).forEach(j=>{const k=Math.min(i,j)+'-'+Math.max(i,j);if(seen.has(k))return;seen.add(k);out.push(`M${x.toFixed(2)} ${y.toFixed(2)}L${b.xy[j].map(v=>v.toFixed(2)).join(' ')}`)}));
    return `<svg class="links under" viewBox="0 0 ${b.W} ${b.H}" style="height:${b.H/(b.H+b.st)*100}%" preserveAspectRatio="none" aria-hidden="true">${b===B.montana?'<path d="M0 9.200L2.200 4.500 3.300 5.300 6 .1 8.400 4.800V9.200z" fill="#5f7f93"/><path d="M6 .1L4.300 3.400l.9-.4.7.8.8-.9.8.6z" fill="#fff"/>':b===B.orbitas?'<circle cx="6" cy="6" r="1.300" fill="#ffd75e"/>':''}<path d="${out.join('')}" fill="none" stroke="#ffffff70" stroke-width=".22"/></svg>`}
  b.sq.forEach((s,i)=>{if(!b.strip||s.to==null)return;const [[x,y],[X,Y]]=[b.xy[i],b.xy[s.to]],l=Math.hypot(X-x,Y-y),u=(X-x)/l,v=(Y-y)/l,px=-v*.13,py=u*.13;
    if(s.t==='up'){const n=Math.round(l/.28);out.push(`<g stroke="#6b3f12" stroke-width=".07" stroke-linecap="round"><path d="M${x+px} ${y+py}L${X+px} ${Y+py}M${x-px} ${y-py}L${X-px} ${Y-py}${range(n-1,k=>{const q=(k+1)/n,a=x+(X-x)*q,e=y+(Y-y)*q;return `M${a+px} ${e+py}L${a-px} ${e-py}`}).join('')}"/></g>`)}
    else{const m=(x+X)/2,e=(y+Y)/2,d=`M${x} ${y}Q${m-v*.5} ${e+u*.5} ${m} ${e}T${X} ${Y}`;out.push(`<path d="${d}" fill="none" stroke="#fff" stroke-width=".3" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#c62f2f" stroke-width=".18" stroke-linecap="round"/>`)}});
  return out.length?`<svg class="links" viewBox="0 0 ${b.W} ${b.H+2}" preserveAspectRatio="none" aria-hidden="true">${out.join('')}</svg>`:'';
}
const boardHtml=(id,mid)=>{
  const b=B[id],s=b.size,h=b.strip?s+1:s,k=id==='oca'?2:1,T=b.H+(b.st||0);
  const pos=i=>{if(!b.pts){const [r,c]=b.cells[i];return `grid-area:${r+1}/${c+1}`}const z=i===b.center?1.5:.94,[x,y]=b.xy[i];return `left:${((x-z/2)/b.W*100).toFixed(2)}%;top:${((y-z/2)/T*100).toFixed(2)}%;width:${(z/b.W*100).toFixed(2)}%`};
  return `<div class="board b-${id} ${b.pts?'free':''}" id="mj-board" style="--n:${b.W};aspect-ratio:${b.pts?`${b.W}/${T}`:`${s}/${h}`};${b.pts?'':`grid-template:repeat(${h},minmax(0,1fr))/repeat(${s},minmax(0,1fr))`}">${b.pts?links(b):''}${b.sq.map((q,i)=>{const n=esc(sqName(q));return `<button class="sq ${q.t==='hq'||q.t==='cat'?q.t:'sp'} t-${q.t}" data-i="${i}" tabindex="-1" style="${pos(i)};${q.c!=null?`--c:${cvar(q.c)}`:''}" title="${n}" aria-label="${n}">${sqIco(q)}${b.ring?'':`<i>${i||''}</i>`}</button>`}).join('')}${b.pts?'':links(b)}<div class="mid ${b.strip||b.pts?'strip':''}" style="${b.pts?`top:${b.H/T*100}%`:`grid-area:${b.strip?`${h-1}/1/${h+1}/${s+1}`:`${k+1}/${k+1}/${s-k+1}/${s-k+1}`}`}">${mid}</div></div>`;
};
// Miniatura para el selector
const mini=id=>{const b=B[id],m=Math.max(b.W,b.H)+.6;return `<svg viewBox="${(b.W-m)/2} ${(b.H-m)/2} ${m} ${m}" class="b-${id}" aria-hidden="true"><rect x="${(b.W-m)/2}" y="${(b.H-m)/2}" width="${m}" height="${m}" rx="${m*.06}" style="fill:var(--gr)"/>${b.sq.map((q,i)=>{const [x,y]=b.xy[i],z=i===b.center?.75:.43;return `<rect x="${(x-z).toFixed(2)}" y="${(y-z).toFixed(2)}" width="${z*2}" height="${z*2}" rx="${q.t==='hq'||b.pts||id==='expres'?z:.15}" style="fill:${q.c!=null?cvar(q.c):q.t==='pow'?'#ffc48a':'#f4efe4'}"/>`}).join('')}</svg>`};
const legend=id=>{const b=B[id],seen=new Set();return `<ul class="mj-rules">${b.sq.filter(s=>s.t!=='cat'&&s.t!=='ini').filter(s=>{const k=s.n||s.t;return !seen.has(k)&&seen.add(k)}).map(s=>`<li>${swatch(s)}<span><b>${s.t==='hq'?'Porción':esc(sqName(s))}.</b> ${sqDesc(b,s)}</span></li>`).join('')}</ul>`};
const picker=off=>[[1,'Con porciones'],[0,'Con meta']].map(([k,l])=>`<b>${l}</b><div class="mj-bs" role="group" aria-label="Tableros ${l.toLowerCase()}">${Object.keys(B).filter(id=>!!B[id].ring===!!k).sort((x,y)=>B[x].n-B[y].n).map(id=>`<button data-b="${id}" aria-pressed="false" ${off?'disabled':''}>${mini(id)}<span><b>${B[id].name}</b><small>${B[id].n} casillas · unos ${B[id].time}</small></span></button>`).join('')}</div>`).join('')+'<p class="mj-sub" data-bd></p>';
const topics=off=>`<h3>Temas de cada queso</h3><p class="mj-sub">Abre una categoría y toca los temas que quieras quitar o poner.</p>${CATS.map((c,i)=>`<details class="mj-tp" style="--c:${cvar(i)}"><summary><span class="sw">${ICO[c.id]}</span><b>${esc(c.nombre)}</b><small data-tn="${i}"></small></summary>${off?'':`<div class="mj-all"><button data-ta="${i}" data-m="0">Todos</button><button data-ta="${i}" data-m="1">Ninguno</button></div>`}<div class="mj-ts">${c.subs.map((s,j)=>`<button data-tc="${i}" data-ts="${j}" aria-pressed="true" ${off?'disabled':''}>${esc(s.nombre)}</button>`).join('')}</div></details>`).join('')}`;
const nTop=(cfg,i)=>CATS[i].subs.filter((_,j)=>!(cfg.tp[i]>>j&1)).length;
const noTop=cfg=>CATS.filter((_,i)=>!nTop(cfg,i)).map(c=>c.nombre);
// Refleja la configuración en los selectores que haya en pantalla
function syncCfg(cfg){
  view.querySelectorAll('[data-b]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.b===cfg.b));
  view.querySelectorAll('[data-cfg]').forEach(x=>x.setAttribute('aria-pressed',String(cfg[x.dataset.cfg])===x.dataset.v));
  view.querySelectorAll('[data-if=goal]').forEach(x=>x.hidden=!B[cfg.b].ring);
  view.querySelectorAll('[data-rules]').forEach(x=>x.hidden=![...view.querySelectorAll('[data-if]')].some(y=>!y.hidden));
  view.querySelectorAll('[data-bd]').forEach(x=>x.textContent=B[cfg.b].desc);
  view.querySelectorAll('[data-ts]').forEach(x=>x.setAttribute('aria-pressed',!(cfg.tp[x.dataset.tc]>>x.dataset.ts&1)));
  view.querySelectorAll('[data-tn]').forEach(x=>{const i=+x.dataset.tn,n=nTop(cfg,i),m=CATS[i].subs.length;x.textContent=n===m?`Los ${m} temas`:n?`${n} de ${m} temas`:'Elige al menos uno'});
  const l=$('mj-leg');if(l&&l.dataset.k!==cfg.b){l.dataset.k=cfg.b;l.innerHTML=`<h3>Casillas de ${esc(B[cfg.b].name)}</h3>${legend(cfg.b)}`}
}
const PIPS=[[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]];
const dieHtml=`<div class="die" id="mj-die" role="img" aria-label="Dado"><div class="cube">${PIPS.map(p=>`<div class="face">${p.map(n=>`<i style="grid-area:${Math.ceil(n/3)}/${(n-1)%3+1}"></i>`).join('')}</div>`).join('')}</div></div>`;
const ROT=[[0,0],[-90,0],[0,-90],[0,90],[90,0],[0,180]];
function setDie(g,n,spin){
  const c=document.querySelector('#mj-die .cube');if(!c||!n)return;
  if(spin)g.turns=(g.turns||0)+2;const [x,y]=ROT[n-1],t=(g.turns||0)*360;
  c.style.transform=`rotateX(${x+t}deg) rotateY(${y+t}deg)`;$('mj-die').setAttribute('aria-label',`Dado: ${n}`);
}
const segs=(cfg,off)=>`<h3>Tablero</h3>${picker(off)}${topics(off)}<h3 data-rules>Reglas de la partida</h3>${[['goal','Porciones para llegar a la pregunta final',[[3,'3, rápida'],[4,'4'],[6,'6, completa']]],
  ['dif','Preguntas',hasHard?[['todas','Todas'],['normal','Normales'],['dificil','Difíciles']]:[]],
  ['time','Tiempo para responder',[[20,'20 s'],[30,'30 s'],[45,'45 s']]]].filter(x=>x[2].length).map(([k,l,o])=>`<div data-if="${k}"><b>${l}</b><div class="mj-seg" role="group" aria-label="${l}">${o.map(([v,t])=>`<button data-cfg="${k}" data-v="${v}" aria-pressed="${String(cfg[k])===String(v)}" ${off?'disabled':''}>${t}</button>`).join('')}</div></div>`).join('')}`;
const bindSegs=(fn,get)=>{
  const tp=(i,f)=>{const a=get().tp.slice();a[i]=f(a[i]);fn({tp:a})};
  view.querySelectorAll('[data-ts]').forEach(b=>b.onclick=()=>tp(+b.dataset.tc,m=>m^1<<b.dataset.ts));
  view.querySelectorAll('[data-ta]').forEach(b=>b.onclick=()=>tp(+b.dataset.ta,()=>b.dataset.m==='1'?(1<<CATS[b.dataset.ta].subs.length)-1:0));
  view.querySelectorAll('[data-cfg]').forEach(b=>b.onclick=()=>{const k=b.dataset.cfg;fn({[k]:k==='dif'?b.dataset.v:+b.dataset.v})});view.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>fn({b:b.dataset.b}))};
const plist=(S,me,game)=>`<ul class="pls">${S.pl.map((p,i)=>`<li class="${game&&i===S.tn&&S.ph!=='end'?'turn':''} ${p.on?'':'off'}"><span class="av" style="background:${PCOL[p.c]}">${esc(p.n[0].toUpperCase())}</span><span class="nm">${esc(p.n)}${p.p===me?' (tú)':''}${game?`<small>${board(S).ring?`${bits(p.w)} de ${S.cfg.goal} porciones`:p.pos===board(S).n-1?'En la meta':board(S).adj?`Casilla ${p.pos}, a ${board(S).rem[p.pos]} de la cima`:`Casilla ${p.pos} de ${board(S).n-1}`}${p.lock?' · sin salir':''}${p.fz?' · congelado':''} · ${p.t} ${p.t===1?'impulso':'impulsos'}${p.on?'':' · desconectado'}</small>${p.h.length?`<span class="hand">${p.h.map(w=>`<span title="${esc(POW[w].n)}. ${esc(powD(w,board(S)))}">${ICO['p_'+w]}${esc(POW[w].n)}</span>`).join('')}</span>`:''}`:''}</span>${game&&board(S).ring?wheel(p.w):''}</li>`).join('')}</ul>`;
async function copy(b,t){try{await navigator.clipboard.writeText(t);b.textContent='Copiado'}catch(e){const i=b.previousElementSibling;i.focus();i.select();b.textContent='Selecciónalo'}setTimeout(()=>b.textContent='Copiar',1800)}
const linkRow=(id,l,t)=>`<label for="${id}">${l}</label><div class="mj-row" style="margin:-8px 0 16px"><input class="mj-in" id="${id}" readonly value="${esc(t)}"><button class="mj-btn" data-copy="${id}">Copiar</button></div>`;

function lobby(g,S){
  const host=!!g.host,n=S.pl.length,key=`lobby${host}`;
  if(g.lay!==key){
    g.lay=key;
    $('mj-body').innerHTML=`<div class="mj-two"><div class="mj-card">${host?`<h3>Invita a tus amigos</h3>${linkRow('mj-l1','Enlace para unirse',link('sala',g.code))}${linkRow('mj-l2','Tu enlace para empezar la partida',link('empezar',g.code))}
      <p class="mj-sub">El segundo es solo para ti: con él vuelves a esta sala y la partida sigue donde estaba. El primero sirve para cualquiera, sin cuenta ni instalar nada.</p>`
      :`<h3>Ya estás dentro</h3><p class="mj-sub">La partida empieza cuando quien creó la sala pulse el botón.</p>`}
      <h3>Jugadores <span id="mj-n"></span></h3><div id="mj-pl"></div></div>
      <div class="mj-card">${segs(S.cfg,!host)}${host?'<button class="mj-btn big2" id="mj-go">Empezar la partida</button><p class="mj-sub" id="mj-need" style="margin-top:10px"></p>':''}</div></div><div class="mj-card" id="mj-leg" style="margin-top:20px"></div>`;
    if(host){bindSegs(c=>g.host.config(c),()=>g.host.S.cfg);$('mj-go').onclick=()=>g.host.start();view.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>copy(b,$(b.dataset.copy).value))}
  }
  $('mj-n').textContent=`(${n} de ${MAXP})`;$('mj-pl').innerHTML=plist(S,PID,false);
  if(host){const no=noTop(S.cfg);$('mj-go').disabled=n<2||no.length>0;$('mj-need').textContent=no.length?`Elige al menos un tema de ${no.join(', ')}.`:n<2?'Hace falta al menos otra persona en la sala.':'Deja esta página abierta mientras jugáis: es la que lleva la partida.'}
  syncCfg(S.cfg);
}

function place(g,S){
  const E=$('mj-board');if(!E)return;
  const groups={};S.pl.forEach(p=>{const at=g.shown[p.p]??=p.pos;(groups[at]??=[]).push(p.p)});
  S.pl.forEach((p,i)=>{
    let e=E.querySelector(`[data-pc="${p.p}"]`);
    if(!e){e=document.createElement('span');e.className='pc';e.dataset.pc=p.p;e.style.background=PCOL[p.c];e.textContent=p.n[0].toUpperCase();E.append(e)}
    e.classList.toggle('turn',i===S.tn&&S.ph!=='end');e.classList.toggle('off',!p.on);
    const at=g.shown[p.p],q=E.querySelector(`[data-i="${at}"]`),grp=groups[at],j=grp.indexOf(p.p),m=grp.length;
    const a=j/m*6.283,d=m>1?q.offsetWidth*.24:0;
    e.style.left=(q.offsetLeft+q.offsetWidth/2+Math.cos(a)*d)/E.clientWidth*100+'%';
    e.style.top=(q.offsetTop+q.offsetHeight/2+Math.sin(a)*d)/E.clientHeight*100+'%';
  });
  E.querySelectorAll('[data-pc]').forEach(e=>{if(!S.pl.some(p=>p.p===e.dataset.pc))e.remove()});
}

/* Pinta los estados de uno en uno, esperando a que acaben el dado y la ficha. */
async function show(g,S){
  g.next=JSON.parse(JSON.stringify(S));if(g.busy)return;g.busy=true;
  try{while(g.next&&G===g){const s=g.next;g.next=null;g.S=s;await step(g,s)}}finally{g.busy=false}
}
async function step(g,S){
  if(!$('mj-body'))return;
  if(S.ph==='lobby'){g.shown={};g.seenK=S.k;return lobby(g,S)}
  const bd=board(S);
  if(g.lay!=='game '+S.cfg.b){
    g.lay='game '+S.cfg.b;g.key='';g.shown={};
    $('mj-body').innerHTML=`<div class="mj-game" id="mj-g">${boardHtml(S.cfg.b,`<div class="who" id="mj-who"></div>${dieHtml}<p class="hint" id="mj-hint"></p><button class="cta" id="mj-roll" hidden></button>`)}<div class="mj-side"><div id="mj-panel" aria-live="polite"></div><div><div id="mj-pl"></div>${g.code?'<div id="mj-skip" style="margin-top:12px"></div>':''}</div></div></div>`;
    $('mj-roll').onclick=()=>{$('mj-roll').disabled=true;g.send({t:'roll'})};
    setDie(g,S.die||6,false);
    // Tocar una casilla cualquiera explica qué hace.
    $('mj-board').onclick=e=>{const q=e.target.closest('.sq:not(.go)');if(q){const s=bd.sq[q.dataset.i];$('mj-hint').textContent=`${sqName(s)}. ${sqDesc(bd,s)}`}};
  }
  const fresh=g.seenK!==S.k;
  if(!S.mv&&S.ph==='roll')S.pl.forEach(p=>g.shown[p.p]=p.pos);
  if(fresh&&S.ph==='move'){clearGo();head(g,S,'');setDie(g,S.die,true);if(!calm.matches)await wait(850)}
  const mvId=S.mv?S.mv.id:'';
  if(S.mv&&g.mvId!==mvId){
    clearGo();const m=S.mv;setDie(g,S.die,false);
    if(!calm.matches&&S.pl.some(p=>p.p===m.p)){
      for(const i of m.path){g.shown[m.p]=i;place(g,S);await wait(180)}
      if(m.fly>=0){await wait(450);g.shown[m.p]=m.fly;place(g,S);await wait(500)}
    }
  }
  g.mvId=mvId;g.seenK=S.k;if(G!==g||!$('mj-board'))return;
  S.pl.forEach(p=>g.shown[p.p]=p.pos);place(g,S);panel(g,S);
  $('mj-pl').innerHTML=plist(S,g.mode==='local'?'':PID,true);
  const sk=$('mj-skip');if(sk&&!!g.host!==!!sk.firstChild){sk.innerHTML=g.host?'<button class="mj-btn alt">Saltar el turno</button>':'';if(g.host)sk.firstChild.onclick=()=>g.host.skip()}
}
const clearGo=()=>view.querySelectorAll('.sq.go').forEach(b=>{b.classList.remove('go');b.onclick=null;b.tabIndex=-1});
function head(g,S,hint){const p=S.pl[S.tn];$('mj-who').textContent=S.ph==='end'?'Fin de la partida':g.mode!=='local'&&p.p===PID?'Te toca':`Turno de ${p.n}`;$('mj-hint').textContent=hint;$('mj-roll').hidden=true}

const noteTxt=(S,x)=>{
  const [t,a,b]=x.split('.'),n=i=>S.pl.find(p=>p.p===i)?.n||'Alguien',A=n(a),V=b?n(b):'',R=board(S).ring;
  return {skip:`${A} descansa y pierde el turno.`,lock:`${A} se queda dentro hasta acertar una pregunta.`,hielo:`${A} estaba en hielo y pierde el turno.`,doble:`${A} usa el dado doble.`,
    quitar:R?`${A} quita una porción a ${V}.`:`${A} hace retroceder a ${V} 6 casillas.`,congelar:`${A} congela a ${V}.`,cambio:`${A} cambia su sitio con ${V}.`,escudo:`El escudo de ${V} frena el poder de ${A}.`}[t]||'';
};
// Poderes que se pueden usar antes de tirar
function hand(g,S,p,P,bd,fin){
  const all=[...new Set(p.h)];if(!all.length)return;
  const riv=w=>S.pl.filter(x=>x!==p&&target(bd,w,x)),ok=w=>POW[w].when==='roll'&&!S.pu&&(w==='doble'?!p.lock&&!fin:riv(w).length>0);
  const why=w=>POW[w].when==='q'?'Se usa al responder una pregunta.':w==='escudo'?'':S.pu?'Solo un poder por tirada.':w==='doble'?'Ahora no te toca mover.':'Ahora no hay ningún rival al que afecte.';
  const send=(w,v)=>{P.querySelectorAll('button').forEach(b=>b.disabled=true);$('mj-roll').disabled=true;g.send({t:'pow',w,v})};
  const menu=()=>{
    P.innerHTML=`<div class="qcard" style="--c:var(--c-deportes)"><h2 style="margin-bottom:4px">Tus poderes</h2><p class="mj-sub">Puedes usar uno antes de tirar.</p><div class="mj-moves">${all.map(w=>`<button data-w="${w}" ${ok(w)?'':'disabled'}><span class="sw pw">${ICO['p_'+w]}</span><span>${esc(POW[w].n)}<small>${esc(powD(w,bd))} ${ok(w)?'':why(w)}</small></span></button>`).join('')}</div></div>`;
    P.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>POW[b.dataset.w].v?pick(b.dataset.w):send(b.dataset.w));
  };
  const pick=w=>{
    P.innerHTML=`<div class="qcard" style="--c:var(--c-deportes)"><h2 style="margin-bottom:4px">${esc(POW[w].n)}: ¿contra quién?</h2><p class="mj-sub">${esc(powD(w,bd))}</p><div class="mj-moves">${riv(w).map(x=>`<button data-v="${x.p}"><span class="sw" style="--c:${PCOL[x.c]};border-radius:50%">${esc(x.n[0].toUpperCase())}</span><span>${esc(x.n)}<small>${bd.ring?`${bits(x.w)} porciones`:`Casilla ${x.pos}`}${x.h.includes('escudo')?' · tiene escudo':''}</small></span></button>`).join('')}</div><button class="back" id="mj-no">Cancelar</button></div>`;
    P.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>send(w,b.dataset.v));$('mj-no').onclick=menu;
  };
  menu();
}
function panel(g,S){
  const p=S.pl[S.tn],mine=g.mode==='local'||p.p===PID,me=g.mode==='local'?p.p:PID,P=$('mj-panel'),q=S.q,bd=board(S);
  const key=`${S.k}.${mine}.${S.ph==='end'?!!g.host:''}`;
  if(g.key===key){const c=$('mj-ac');if(c&&q)c.textContent=`${Object.keys(q.a).length} de ${S.pl.filter(x=>x.on).length} han respondido`;return}
  g.key=key;clearGo();$('mj-g').classList.toggle('ask',['q','res','pick','end'].includes(S.ph));
  const card=(c,h)=>P.innerHTML=`<div class="qcard" style="--c:${c}">${h}</div>`,G0='var(--c-geografia)',who=esc(p.n);
  const up=()=>{if(innerWidth<=820)scrollTo({top:0,behavior:calm.matches?'auto':'smooth'})};
  if(S.ph==='roll'){
    const fin=ready(S,p),home=!fin&&pies(S,p),why=S.note.map(x=>noteTxt(S,x)).join(' '),again=S.mv&&!S.st&&p.pos===(S.mv.fly>=0?S.mv.fly:p.pos)&&S.mv.p===p.p;
    head(g,S,why?why:p.lock?'Acierta una pregunta para salir.':fin?(bd.ring?'Porciones completas. Queda la pregunta final.':'¡En la meta! Queda la pregunta final.'):home?'¡Porciones completas! Vuelve al centro.':again?'¡Tira otra vez!':S.st?`Acierto. Racha de ${S.st} de ${STREAK}.`:mine?'Lanza el dado para moverte.':'Va a lanzar el dado.');
    const b=$('mj-roll');b.hidden=!mine;b.disabled=false;b.textContent=p.lock?'Pregunta para salir':fin?'Pregunta final':'Lanzar el dado';if(mine)b.focus({preventScroll:true});
    P.innerHTML='';if(mine)hand(g,S,p,P,bd,fin);
  }else if(S.ph==='move'){
    head(g,S,bd.ring||bd.adj?mine?'Elige hacia dónde moverte.':'Está eligiendo hacia dónde moverse.':mine?'Avanza por el recorrido.':'Va a avanzar.');
    if(!mine){P.innerHTML='';return}
    let boost=0;
    const draw=()=>{
      const n=S.die*(S.x2?2:1)+boost,stop=stopAt(S,p),opts=moves(bd,p.pos,n,stop).map(m=>m.to);clearGo();
      const val=i=>i===stop?0:bd.sq[i].t==='hq'&&!(p.w>>bd.sq[i].c&1)?1:bd.sq[i].t==='cat'?3:2;if(bd.adj)opts.sort((x,y)=>val(x)-val(y));
      const tag=k=>opts.length>1?String.fromCharCode(65+k):'';
      card(G0,`<h2 style="margin-bottom:4px">Has sacado un ${S.die}${S.x2?`: con el doble, ${S.die*2}`:''}</h2><p class="mj-sub">${opts.length>1?'Toca una casilla iluminada del tablero o elige aquí.':'Toca la casilla iluminada o el botón para avanzar.'}</p>
       ${p.t?`<label class="mj-check"><input type="checkbox" id="mj-boost" ${boost?'checked':''}> Gastar un impulso: avanzar ${S.die*(S.x2?2:1)+1}</label>`:''}
       <div class="mj-moves">${opts.map((t,k)=>`<button data-d="${t}">${swatch(bd.sq[t])}<span>${tag(k)?`${tag(k)}. `:''}${bd.ring?'':`Casilla ${t}: `}${esc(sqName(bd.sq[t]))}<small>${bd.sq[t].t==='hq'&&p.w>>bd.sq[t].c&1?'Ya tienes esta porción.':sqDesc(bd,bd.sq[t])}</small></span></button>`).join('')}</div>`);
      const mv=to=>{clearGo();P.querySelectorAll('button,input').forEach(x=>x.disabled=true);g.send({t:'mv',to,b:boost})};
      P.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>mv(+b.dataset.d));
      opts.forEach((t,k)=>{const b=$('mj-board').querySelector(`[data-i="${t}"]`);b.classList.add('go');b.dataset.tag=tag(k);b.tabIndex=0;b.onclick=()=>mv(t)});
      const c=$('mj-boost');if(c)c.onchange=()=>{boost=c.checked?1:0;draw();$('mj-boost').focus()};
    };draw();
  }else if(S.ph==='pick'){
    head(g,S,mine?'Comodín: elige categoría.':'Comodín: está eligiendo categoría.');
    if(!mine){P.innerHTML='';return}
    card(G0,`<h2>Comodín: ¿de qué quieres la pregunta?</h2><div class="mj-moves">${CATS.map((c,i)=>`<button data-c="${i}"><span class="sw" style="--c:${cvar(i)}">${ICO[c.id]}</span>${esc(c.nombre)}</button>`).join('')}</div>`);
    P.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{P.querySelectorAll('button').forEach(x=>x.disabled=true);g.send({t:'pick',c:+b.dataset.c})});up();
  }else if(S.ph==='q'||S.ph==='res'){
    const sub=CATS[q.c].subs[q.s],Q=sub.preguntas[q.i],res=S.ph==='res',good=q.o.indexOf(0);
    const can=!res&&(mine||(q.kind==='all'||q.kind==='duel'&&q.v===me)&&S.pl.some(x=>x.p===me)),im=Q[5],show=im&&(im.when!=='a'||res);
    const rival=S.pl.find(x=>x.p===q.v)?.n||'';
    const kind={cat:'',hq:'Por la porción',all:'Responden todos',fin:'Pregunta final',pow:'Por un poder',dbl:'Por dos impulsos',steal:'Robo de impulsos',duel:esc(`Duelo: ${p.n} contra ${rival}`),up:'Acierta y subes',down:'Falla y bajas',lock:'Acierta para salir'}[q.kind];
    const names=q.ok.map(id=>S.pl.find(x=>x.p===id)?.n).filter(Boolean);
    head(g,S,res?'':q.kind==='all'?'Pregunta para toda la mesa.':q.kind==='duel'?`Duelo contra ${rival}.`:mine?'Responde a la pregunta.':'Está respondiendo.');
    const helps=!res&&mine&&q.kind!=='all'&&q.kind!=='duel'?[...new Set(p.h)].filter(w=>POW[w].when==='q'&&!(w==='mitad'&&q.h.length)):[];
    let v='';
    if(res){
      const ok=q.ok.includes(p.p);
      v=q.kind==='all'&&g.mode!=='local'?(names.length?`Aciertan ${names.join(', ')}: un impulso más.`:'No ha acertado nadie.')
       :q.kind==='duel'?{rob:`${p.n} roba a ${rival} la porción de ${catName(Math.max(0,Math.min(5,q.won)))}.`,back:`${p.n} gana el duelo: ${rival} retrocede 5 casillas.`,win:`${p.n} gana el duelo y un impulso.`,rival:`${rival} gana el duelo y un impulso.`,tie:'Duelo en tablas.'}[q.fx]||''
       :!ok?(q.to>=0?q.kind==='fin'?'Fallo: retrocedes 6 casillas.':`Fallo: ${p.n} baja a la casilla ${q.to||'de salida'}.`:q.a[p.p]==null?'Se acabó el tiempo.':'Respuesta incorrecta.')
       :q.won===6?`¡${p.n} gana la partida!`:q.won>=0?`¡Porción de ${catName(q.won)} conseguida!`:({all:'¡Correcto! Un impulso más.',dbl:'¡Correcto! Dos impulsos más.',steal:'¡Correcto! Impulsos robados.',up:`¡Correcto! ${p.n} sube a la casilla ${q.to}.`,down:'¡Correcto! Te libras de bajar.',lock:'¡Correcto! Ya puedes salir.',pow:q.g==='lleno'?`¡Correcto! Ya tienes ${MAXH} poderes: te llevas un impulso.`:q.g?`¡Correcto! Consigues el poder ${POW[q.g].n}.`:'¡Correcto!'})[q.kind]?({all:'¡Correcto! Un impulso más.',dbl:'¡Correcto! Dos impulsos más.',steal:'¡Correcto! Impulsos robados.',up:`¡Correcto! ${p.n} sube a la casilla ${q.to}.`,down:'¡Correcto! Te libras de bajar.',lock:'¡Correcto! Ya puedes salir.',pow:q.g==='lleno'?`¡Correcto! Ya tienes ${MAXH} poderes: te llevas un impulso.`:q.g?`¡Correcto! Consigues el poder ${POW[q.g].n}.`:'¡Correcto!'})[q.kind]:'¡Correcto!';
      v=`<div class="after"><span class="verdict ${(q.kind==='all'&&g.mode!=='local'?names.length:ok)?'ok':'ko'}">${esc(v)}</span>${mine?'<button class="next" id="mj-next">Continuar</button>':''}</div>`;
    }
    card(cvar(q.c),`<span class="chip">${ICO[CATS[q.c].id].replace('<svg','<svg width="18" height="18"')}${esc(catName(q.c))} · ${esc(sub.nombre)}</span>${kind?` <b style="margin-left:6px;display:inline-block">${kind}</b>`:''}
      ${res||g.mode==='local'?'<div style="height:16px"></div>':`<div class="mj-time"><i style="animation-duration:${S.cfg.time}s"></i></div>`}
      ${show?`<div class="qill">${illHtml(im.img)}${res?capHtml(im.img):""}</div>`:''}<h2>${esc(Q[0])}</h2>
      ${helps.length?`<div class="mj-help">${helps.map(w=>`<button data-w="${w}" title="${esc(powD(w,bd))}">${ICO['p_'+w]}${esc(POW[w].n)}</button>`).join('')}</div>`:''}<div class="opts">${q.o.map((j,i)=>{const cut=!res&&q.h.includes(i);const w=res?S.pl.filter(x=>q.a[x.p]===i).map(x=>x.n).join(', '):'';return `<button class="opt ${res&&i===good?'ok':res&&w?'ko':''}" data-o="${i}" ${can&&!cut?'':'disabled'} ${cut?'style="visibility:hidden"':''}><kbd>${i+1}</kbd><span>${esc(Q[1+j])}${w&&g.mode!=='local'?`<br><small>${esc(w)}</small>`:''}</span></button>`}).join('')}</div>
      ${!res&&!can?`<p class="mj-sub" style="margin-top:14px">Responde ${who}.</p>`:''}${!res&&q.kind==='all'&&g.mode!=='local'?'<p class="mj-sub" id="mj-ac" style="margin-top:14px"></p>':''}${v}`);
    P.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{g.ans=null;P.querySelectorAll('button').forEach(x=>x.disabled=true);g.send({t:'pow',w:b.dataset.w})});
    g.ans=can?o=>{if(q.h.includes(o))return;g.ans=null;P.querySelectorAll('[data-w]').forEach(b=>b.disabled=true);P.querySelectorAll('.opt').forEach((b,i)=>{b.disabled=true;b.classList.toggle('sel',i===o)});g.send({t:'ans',o})}:null;
    if(!res&&q.a[me]!=null&&can){P.querySelectorAll('.opt').forEach((b,i)=>{b.disabled=true;b.classList.toggle('sel',i===q.a[me])});g.ans=null}
    P.querySelectorAll('.opt').forEach(b=>b.onclick=()=>g.ans?.(+b.dataset.o));
    const nx=$('mj-next');if(nx){nx.onclick=()=>{nx.disabled=true;g.send({t:'next'})};nx.focus({preventScroll:true})}
    if(!res)up();
  }else{
    head(g,S,'');const w=S.pl.find(x=>x.p===S.win)||p,rank=S.pl.slice().sort((a,b)=>(b.p===w.p)-(a.p===w.p)||ahead(S)(a,b));
    card(PCOL[w.c],`<h2 style="font-size:34px">¡Gana ${esc(w.n)}!</h2><div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">${bd.ring?wheel(w.w,'').replace('<svg','<svg width="110" height="110"'):''}<ol style="margin:0;padding-left:22px">${rank.map(x=>`<li><b>${esc(x.n)}</b>: ${bd.ring?`${bits(x.w)} ${bits(x.w)===1?'porción':'porciones'}`:x.pos===bd.n-1?'meta':`casilla ${x.pos}`}</li>`).join('')}</ol></div>
     ${g.host?`<div class="lens"><button id="mj-re">Jugar la revancha</button>${g.code?'<button class="alt" id="mj-lb">Volver a la sala</button>':''}</div>`:'<p class="mj-sub" style="margin-top:14px">Quien creó la sala puede lanzar la revancha.</p>'}`);
    if($('mj-re'))$('mj-re').onclick=()=>g.host.start();if($('mj-lb'))$('mj-lb').onclick=()=>g.host.lobby();up();
  }
  const c=$('mj-ac');if(c)c.textContent=`${Object.keys(q.a).length} de ${S.pl.filter(x=>x.on).length} han respondido`;
}
addEventListener('keydown',e=>{if(G?.ans&&/^[1-4]$/.test(e.key)&&!/INPUT/.test(e.target.tagName))G.ans(+e.key-1)});

function askName(code,asHost){
  return new Promise(ok=>{
    document.body.classList.add('mj');
    view.innerHTML=`<div class="mj-card" style="max-width:480px;margin:0 auto"><h3>${asHost?'Abrir':'Entrar en'} la sala ${esc(code)}</h3><form id="mj-f"><label>¿Cómo te llamas?<input class="mj-in" id="mj-nick" maxlength="14" autocomplete="nickname" required></label><button class="mj-btn big2">Entrar</button></form></div>`;
    $('mj-nick').focus();
    $('mj-f').onsubmit=e=>{e.preventDefault();const n=cleanName($('mj-nick').value);if(n){store.set('mjName',n);ok(n)}};
  });
}
function menu(tabs){
  stop();setHash('multi');
  const cfg={b:'clasico',goal:3,dif:'todas',time:30,tp:[0,0,0,0,0,0],...store.get('mjCfg',{})};if(!Array.isArray(cfg.tp)||cfg.tp.length!==6)cfg.tp=[0,0,0,0,0,0];if(!B[cfg.b])cfg.b='clasico';let names=store.get('mjLocal',['','']).slice(0,6).map(cleanName);if(names.length<2)names=['',''];
  view.innerHTML=tabs+`<div class="mj-hero"><div class="mj-card">
    <h3>Jugar a distancia</h3><p class="mj-sub">Crea una sala, envía el enlace y empieza cuando estéis todos. De 2 a 8 jugadores.</p>
    ${NET?'':`<p><a class="mj-btn" style="display:inline-flex;align-items:center;text-decoration:none" href="${WEB}#multi">Abrir la web para crear una sala</a></p><p class="mj-sub">Las salas funcionan en la web pública del juego. Ahí nadie necesita cuenta.</p>`}<div ${NET?'':'hidden'}><label>Tu nombre<input class="mj-in" id="mj-nick" maxlength="14" autocomplete="nickname" value="${esc(cleanName(store.get('mjName','')))}"></label>
    <button class="mj-btn big2" id="mj-new">Crear una sala</button>
    <form id="mj-join" style="margin-top:16px"><label for="mj-cod">¿Tienes un código de sala?</label><div class="mj-row" style="margin-top:-8px"><input class="mj-in" id="mj-cod" maxlength="5" autocapitalize="characters" autocomplete="off" placeholder="Por ejemplo, K7PXM"><button class="mj-btn alt">Entrar</button></div></form></div>
    <h3>En este mismo dispositivo</h3><p class="mj-sub">Os vais pasando el móvil o jugáis juntos delante de la pantalla.</p>
    <div id="mj-names"></div><div class="mj-seg"><button id="mj-add">Añadir jugador</button></div>
    ${segs(cfg).replace(/<div data-if="time">[\s\S]*$/,'')}<button class="mj-btn big2" id="mj-loc">Empezar aquí</button></div>
    <div><div id="mj-prev"></div><div class="mj-card" id="mj-leg" style="margin-top:20px"></div></div></div>
   <div class="mj-card" style="margin-top:24px"><h3>Cómo se juega</h3><ul class="mj-rules">
    <li><span class="sw sp">${ICO.again}</span><span>Lanza el dado y muévete. Si aciertas la pregunta sigues tirando, hasta ${STREAK} aciertos seguidos. Si fallas, pasa el turno.</span></li>
    <li><span class="sw rd" style="--c:var(--c-historia)">${ICO.historia}</span><span><b>Tableros con porciones.</b> Reúne las porciones que hayáis acordado en las casillas con borde blanco y acierta la pregunta final.</span></li>
    <li><span class="sw sp">${ICO.end}</span><span><b>Tableros con meta.</b> Llega al final antes que nadie y acierta la pregunta final.</span></li>
    <li><span class="sw pw">${ICO.p_quitar}</span><span><b>Poderes.</b> Las casillas naranjas claras te dan su poder si aciertas. Puedes guardar ${MAXH} y usar uno antes de cada tirada; los de ayuda se usan al responder.</span></li>
    <li><span class="sw" style="--c:var(--c-deportes)"><b>+1</b></span><span><b>Impulso.</b> Gástalo para avanzar una casilla más de lo que marca el dado. Empiezas con uno y puedes guardar ${MAXT}.</span></li></ul></div>`;
  const upd=()=>{syncCfg(cfg);$('mj-loc').disabled=noTop(cfg).length>0;$('mj-prev').innerHTML=boardHtml(cfg.b,`<div class="who">${esc(B[cfg.b].name)}</div>${dieHtml}<p class="hint">${B[cfg.b].n} casillas, unos ${B[cfg.b].time}.</p>`);setDie({},5,false)};upd();
  const nick=()=>{const n=cleanName($('mj-nick').value);if(n)store.set('mjName',n);return n};
  $('mj-new').onclick=()=>{if(!nick())return $('mj-nick').focus();openRoom(newId(5),true)};
  $('mj-join').onsubmit=e=>{e.preventDefault();const c=$('mj-cod').value.trim().toUpperCase();if(!/^[A-Z0-9]{5}$/.test(c))return $('mj-cod').focus();nick();openRoom(c,false)};
  const drawN=()=>{$('mj-names').innerHTML=names.map((n,i)=>`<label>Jugador ${i+1}<input class="mj-in" id="mj-p${i}" maxlength="14" value="${esc(n)}"></label>`).join('');names.forEach((_,i)=>$('mj-p'+i).oninput=e=>names[i]=e.target.value);$('mj-add').hidden=names.length>=6};drawN();
  $('mj-add').onclick=()=>{names.push('');drawN();$('mj-p'+(names.length-1)).focus()};
  bindSegs(c=>{Object.assign(cfg,c);store.set('mjCfg',cfg);upd()},()=>cfg);
  $('mj-loc').onclick=()=>{store.set('mjLocal',names.map(cleanName));openLocal(names.map((n,i)=>cleanName(n)||`Jugador ${i+1}`),cfg)};
}
window.MULTI={
  // Devuelve true si la dirección es del multijugador y ya se ha pintado.
  route(h,tabs){
    const m=/^(sala|empezar)-([A-Za-z0-9]{5})$/.exec(h||'');
    if(m&&!NET){go('multi');return true}
    if(m){if(G&&route===h)return true;openRoom(m[2].toUpperCase(),m[1]==='empezar');return true}
    if(h==='multi-local'){if(G?.mode==='local')return true;h='multi'}
    if(h==='multi'){if(!tabs){go('multi');return true}menu(tabs);return true}
    if(h==null)return false;
    stop();route='';return false;
  },Host,B,norm,moves,ready,pies
};
const h0=location.hash.slice(1);if(/^(multi|sala-|empezar-)/.test(h0))window.MULTI.route(h0);
}
