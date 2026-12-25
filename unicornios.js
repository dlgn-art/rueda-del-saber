// Unicornios revueltos: juego de cartas de reunir unicornios en el establo. Primero las reglas y después la pantalla.
{
const R=window.JUEGOS_R,{G,range,mix,rnd}=R,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
/* Cartas: clave, clase, nombre, texto, copias y efecto al llegar o al lanzarla.
   Clases: k cría, n unicornio normal, m unicornio mágico, h hechizo, u mejora, d estorbo, i freno. En la partida se guardan por su posición. */
const CA=[
  ['cria','k','Cría','Cada persona empieza con una. Si sale de un establo, vuelve a la guardería.',0],
  ['prado','n','Unicornio de prado','Sin efectos. Cuenta para ganar.',6],
  ['lago','n','Unicornio de lago','Sin efectos. Cuenta para ganar.',6],
  ['nieve','n','Unicornio de nieve','Sin efectos. Cuenta para ganar.',6],
  ['asfalto','n','Unicornio de ciudad','Sin efectos. Cuenta para ganar.',6],
  ['cartero','m','Unicornio cartero','Cuando llega, robas dos cartas del mazo.',2,'roba2'],
  ['toro','m','Unicornio embestidor','Cuando llega, puedes destruir un unicornio de otro establo.',2,'destr'],
  ['manitas','m','Unicornio manitas','Cuando llega, puedes quitar una mejora o un estorbo de cualquier establo.',2,'limpia'],
  ['dedos','m','Unicornio carterista','Cuando llega, puedes coger una carta al azar de la mano de alguien.',2,'mano'],
  ['trapero','m','Unicornio trapero','Cuando llega, puedes coger un unicornio del descarte.',2,'recu'],
  ['sabio','m','Unicornio sabio','Cuando llega, puedes coger un hechizo del descarte.',1,'rech'],
  ['griton','m','Unicornio gritón','Cuando llega, cada rival descarta una carta.',2,'grito'],
  ['ninera','m','Unicornio niñera','Cuando llega, trae una cría a tu establo.',2,'cria'],
  ['portero','m','Unicornio portero','Cuando llega, puedes devolver una carta de otro establo a la mano de su dueño.',2,'vuelve'],
  ['ladron','m','Unicornio ladrón','Cuando llega, puedes llevarte un unicornio de otro establo.',1,'lleva'],
  ['roca','m','Unicornio de roca','No se puede destruir.',1],
  ['fenix','m','Unicornio fénix','Si lo destruyen o lo sacrificas, vuelve a tu mano.',2],
  ['goloso','m','Unicornio goloso','Mientras esté en tu establo, robas una carta más al empezar tu turno.',1],
  ['rayo','h','Rayo','Destruye un unicornio de otro establo.',3,'destr'],
  ['vendaval','h','Vendaval','Devuelve una carta de otro establo a la mano de su dueño.',3,'vuelve'],
  ['trueque','h','Trueque','Cambia un unicornio tuyo por otro de otro establo.',2,'cam1'],
  ['doble','h','Dos por uno','Sacrifica un unicornio tuyo y destruye dos de otros establos.',1,'sacd'],
  ['ideas','h','Lluvia de ideas','Roba tres cartas y descarta una.',3,'ideas'],
  ['mudanza','h','Mano nueva','Todos descartan su mano y roban cinco cartas.',1,'todos'],
  ['limpieza','h','Limpieza general','Quita una mejora o un estorbo de cualquier establo.',2,'limpia'],
  ['rapto','h','Serenata','Llévate un unicornio de otro establo.',1,'lleva'],
  ['renacer','h','Renacer','Pon en tu establo un unicornio del descarte.',1,'renace'],
  ['racion','u','Doble ración','Quien la tiene roba una carta más al empezar su turno.',2],
  ['valla','u','Valla alta','Los unicornios de este establo no se pueden destruir.',1],
  ['cuerno','u','Cuerno de repuesto','Quien lo tiene puede jugar dos cartas en su turno.',1],
  ['voz','u','Voz firme','Nadie puede frenar las cartas de quien la tiene.',1],
  ['barro','d','Barro','Quien lo tiene no puede jugar mejoras.',1],
  ['agujero','d','Bolsillo roto','Quien lo tiene solo puede guardar cuatro cartas al acabar su turno.',1],
  ['niebla','d','Niebla','Quien la tiene no puede frenar cartas.',1],
  ['siesta','d','Siesta','Los unicornios mágicos de este establo no tienen efecto.',1],
  ['puerta','d','Puerta estrecha','En este establo no caben más de cinco unicornios. Si llega otro, su dueño sacrifica uno.',1],
  ['quieto','i','¡Quieto!','Juégala cuando alguien juegue una carta: la carta se descarta sin efecto. También frena otro «¡Quieto!».',12],
  ['alto','i','¡Alto ahí!','Como «¡Quieto!», pero nadie puede frenarla.',1]];
const ID=Object.fromEntries(CA.map((c,i)=>[c[0],i])),kind=c=>CA[c][1],uni=c=>'knm'.includes(kind(c));
const has=(s,i,k)=>s.es[i].includes(ID[k]),magic=(s,i,k)=>has(s,i,k)&&!has(s,i,'siesta');
const herd=(s,i)=>s.es[i].filter(uni).length;
function draw(s,i,n){while(n-->0){if(!s.d.length){if(!s.x.length)return;s.d=mix(s.x);s.x=[]}s.h[i].push(s.d.pop())}}
const stops=(s,i)=>!has(s,i,'niebla')&&s.h[i].some(c=>kind(c)==='i');
const cards=(s,f)=>s.es.flatMap((l,j)=>l.flatMap((c,k)=>f(c,j)?[[j,k]]:[])),bin=(s,f)=>s.x.flatMap((c,k)=>f(c)?[[-1,k]]:[]);
// Lo que se puede elegir en cada efecto: [establo, carta], [persona, -1] o [-1, carta del descarte]
const OPT={
  destr:(s,i)=>cards(s,(c,j)=>j!==i&&uni(c)&&!has(s,j,'valla')&&!(c===ID.roca&&!has(s,j,'siesta'))),
  limpia:s=>cards(s,c=>'ud'.includes(kind(c))),vuelve:(s,i)=>cards(s,(c,j)=>j!==i),lleva:(s,i)=>cards(s,(c,j)=>j!==i&&uni(c)),
  mano:(s,i)=>range(s.np,j=>j).filter(j=>j!==i&&s.h[j].length).map(j=>[j,-1]),recu:s=>bin(s,uni),renace:s=>bin(s,uni),rech:s=>bin(s,c=>kind(c)==='h'),
  sac:(s,i)=>cards(s,(c,j)=>j===i&&uni(c)),sacd:(s,i)=>cards(s,(c,j)=>j!==i&&uni(c)).length?cards(s,(c,j)=>j===i&&uni(c)):[],
  cam1:(s,i)=>cards(s,(c,j)=>j!==i&&uni(c)).length?cards(s,(c,j)=>j===i&&uni(c)):[],cam2:(s,i)=>cards(s,(c,j)=>j!==i&&uni(c))};
function enter(s,i,c,quiet){ // llega al establo; quiet: sin aplicar su efecto (cambios y robos)
  s.es[i].push(c);if(!quiet&&kind(c)==='m'&&CA[c][5]&&!has(s,i,'siesta'))s.co.push([CA[c][5],i]);
  tight(s)}
const tight=s=>range(s.np,j=>{if(has(s,j,'puerta')&&herd(s,j)-s.co.filter(o=>o[0]==='sac'&&o[1]===j).length>5)s.co.unshift(['sac',j])});
function gone(s,j,k){ // la carta destruida o sacrificada sale del establo
  const c=s.es[j][k],back=c===ID.fenix&&!has(s,j,'siesta');s.es[j].splice(k,1);if(back)s.h[j].push(c);else if(c!==ID.cria)s.x.push(c);return c}
function run(s){ // resuelve lo pendiente hasta que alguien tenga que elegir
  while(s.co.length){
    const [op,i]=s.co.shift();
    if(op==='roba2'){draw(s,i,2);s.n.push('toma.'+i+'.2')}
    else if(op==='cria'){s.n.push('cria.'+i);enter(s,i,ID.cria)}
    else if(op==='todos'){s.h.forEach(h=>s.x.push(...h.splice(0)));s.h.forEach((_,j)=>draw(s,j,5));s.n.push('todos')}
    else if(op==='ideas'){draw(s,i,3);if(s.h[i].length){s.ds[i]=1;s.ph='des';return}}
    else if(op==='grito'){s.h.forEach((h,j)=>{if(j!==i&&h.length)s.ds[j]=1});if(s.ds.some(x=>x)){s.ph='des';return}}
    else if(OPT[op](s,i).length){s.e=[op,i];s.ph='eli';return}
    else if(op!=='sac')s.n.push('nada.'+i)}
  if(s.mv>0&&s.h[s.t].length)s.ph='acc';else endTurn(s)}
function endTurn(s){const m=s.h[s.t].length-(has(s,s.t,'agujero')?4:7);if(m>0&&!s.fi){s.ds[s.t]=m;s.ph='des';s.fi=1}else start(s,(s.t+1)%s.np)}
function start(s,t){
  s.t=t;s.tn++;s.fi=0;const k=1+s.es[t].filter(c=>c===ID.racion).length+(magic(s,t,'goloso')?1:0);draw(s,t,k);s.mv=has(s,t,'cuerno')?2:1;s.pj=0;s.ph='acc'}
function react(s,by){s.rp=range(s.np,i=>i!==by&&stops(s,i)?0:1);if(s.rp.includes(0))s.ph='rea';else settle(s)}
function settle(s){
  const [c,e]=s.pl;s.pl=[];
  if(s.rx%2){s.x.push(c);s.n.push('frenada.'+c)}
  else if(uni(c)){enter(s,s.t,c)}
  else if(kind(c)==='h'){s.x.push(c);s.co.push([CA[c][5],s.t])}
  else{s.es[e].push(c);tight(s)}
  s.rx=0;run(s)}
G.unic={min:2,max:8,hidden:1,opts:[{k:'go',l:'Unicornios para ganar',o:[[5,'5, corta'],[6,'6'],[7,'7']],d:7}],
  init(np,cfg){const s={np,go:cfg.go,d:mix(CA.flatMap((c,i)=>range(c[4],()=>i))),x:[],h:range(np,()=>[]),es:range(np,()=>[ID.cria]),t:0,tn:0,ph:'acc',mv:1,pj:0,fi:0,pl:[],rx:0,rp:[],e:[],co:[],ds:range(np,()=>0),n:[]};
    s.h.forEach((_,i)=>draw(s,i,5));start(s,rnd(np));return s},
  any:s=>s.ph==='rea', // no se dice quién puede frenar
  can:(s,i)=>s.ph==='rea'?s.rp[i]===0:s.ph==='des'?s.ds[i]>0:s.ph==='eli'?s.e[1]===i:s.t===i,
  act(s,i,a){
    const h=s.h[i];
    if(s.ph==='acc'){
      if(a.t==='ro'){if(s.pj)return 0;s.n=['otra.'+i];draw(s,i,1);s.mv=0;endTurn(s);return 1}
      if(a.t==='fi'){if(!s.pj)return 0;s.n=[];s.mv=0;endTurn(s);return 1}
      if(a.t!=='j'||!int(a.i,0,h.length-1))return 0;const c=h[a.i],k=kind(c),own='ud'.includes(k);
      if(k==='i'||k==='u'&&has(s,i,'barro')||own&&!int(a.e,0,s.np-1))return 0;
      h.splice(a.i,1);s.pl=[c,own?a.e:i];s.rx=0;s.mv--;s.pj++;s.n=[`juega.${i}.${c}.${own?a.e:i}`];if(has(s,i,'voz'))settle(s);else react(s,i);return 1}
    if(s.ph==='rea'){
      if(a.t==='si'){if(s.rp[i])return 0;s.rp[i]=1;if(s.rp.includes(0))return 2;settle(s);return 1}
      if(a.t!=='fr'||s.rp[i]||!int(a.i,0,h.length-1)||kind(h[a.i])!=='i')return 0;
      const c=h.splice(a.i,1)[0];s.x.push(c);s.rx++;s.n.push('frena.'+i+'.'+c);if(c===ID.alto)settle(s);else react(s,i);return 1}
    if(s.ph==='des'){
      if(!Array.isArray(a.l)||a.l.length!==s.ds[i]||new Set(a.l).size!==a.l.length||!a.l.every(x=>int(x,0,h.length-1)))return 0;
      s.x.push(...a.l.map(x=>h[x]));s.h[i]=h.filter((_,x)=>!a.l.includes(x));s.ds[i]=0;if(s.ds.some(x=>x))return 2;s.n=['descarta'];if(s.fi)start(s,(s.t+1)%s.np);else run(s);return 1}
    // eli
    const [op]=s.e,must=op==='sac';if(a.t==='no'){if(must)return 0;s.e=[];s.n=['deja.'+i];run(s);return 1}
    if(a.t!=='e'||!Array.isArray(a.o))return 0;const o=OPT[op](s,i).find(x=>x[0]===a.o[0]&&x[1]===a.o[1]);if(!o)return 0;
    const [j,k]=o,c=j<0?s.x[k]:k>=0?s.es[j][k]:-1,sa=s.e;s.e=[];s.n=[`${op}.${i}.${Math.max(0,j)}.${Math.max(0,c)}`];
    if(op==='destr'||op==='sac'||op==='limpia')gone(s,j,k);
    else if(op==='sacd'){gone(s,j,k);s.co.unshift(['destr',i],['destr',i])}
    else if(op==='vuelve'){s.es[j].splice(k,1);if(c!==ID.cria)s.h[j].push(c)}
    else if(op==='lleva'){s.es[j].splice(k,1);enter(s,i,c,1)}
    else if(op==='mano')h.push(s.h[j].splice(rnd(s.h[j].length),1)[0]);
    else if(op==='recu'||op==='rech'){s.x.splice(k,1);h.push(c)}
    else if(op==='renace'){s.x.splice(k,1);enter(s,i,c)}
    else if(op==='cam1'){s.e=['cam2',i,k];s.ph='eli';s.n=[];return 1}
    else if(op==='cam2'){const m=s.es[i][sa[2]];s.es[i].splice(sa[2],1);s.es[j].splice(k,1);s.es[j].push(m);s.es[i].push(c);tight(s);s.n=[`cambia.${i}.${j}.${m}.${c}`]}
    run(s);return 1},
  auto(s,i=range(s.np,x=>x).find(x=>G.unic.can(s,x))){
    if(s.ph==='rea')return {t:'si'};if(s.ph==='des')return {t:'ds',l:mix(range(s.h[i].length,x=>x)).slice(0,s.ds[i])};
    if(s.ph==='eli'){const l=OPT[s.e[0]](s,i);return {t:'e',o:l[rnd(l.length)]}}
    return {t:s.pj?'fi':'ro'}},
  over(s){if(s.co.length||s.ph==='eli'||s.ph==='rea')return null;const w=range(s.np,i=>i).filter(i=>herd(s,i)>=s.go);return w.length?{w,r:'establo'}:null}};
Object.assign(R,{CA,unOpt:(s,i)=>OPT[s.e[0]](s,i),unHerd:herd,unHas:has,unKind:kind,unUni:uni});
window.UNIC=({R,esc,range,PCOL,th,cap,pl,list,acts,tab})=>{
const {CA,unOpt:options,unHerd:herd,unHas:has,unKind:kind,unUni:uni}=R;
const TONE={k:'#f3b8cb',n:'#9fd0b0',m:'#b9a5e6',h:'#e8705f',u:'#f0bf4c',d:'#a98a63',i:'#2c3a52'},CLS={k:'Cría',n:'Unicornio normal',m:'Unicornio mágico',h:'Hechizo',u:'Mejora',d:'Estorbo',i:'Freno'};
const COAT={cria:['#fff6f9','#e0709a'],prado:['#fffdf6','#3f8a4f'],lago:['#eaf4ff','#2f7fc0'],nieve:['#ffffff','#8fb7cf'],asfalto:['#d9dce2','#4b5361']},HAIR=['#7b4fc4','#d0562f','#1f8f86','#c23a78','#4a6fd0','#a8741a'];
const S='stroke="#1d211f" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"';
const EM={ // emblemas de 24 por 24 centrados en 0,0
 cartero:`<path d="M-9-6H9V7H-9zL0 2L9-6" fill="#fff" ${S}/>`,toro:`<path d="M0-10L2.500-3.500L9-6L5 0L10 5L3 4L0 10L-3 4L-10 5L-5 0L-9-6L-2.500-3.500z" fill="#ff8a3c" ${S}/>`,
 manitas:`<path d="M-8 6L1-3A5 5 0 0 1 7-9L4-5L6-3L10-6A5 5 0 0 1 4 0L-5 9A2 2 0 0 1-8 6z" fill="#c9d2dc" ${S}/>`,dedos:`<path d="M-2-9H8V5H-2z" fill="#fff" ${S}/><path d="M-9 9V1L-3-3L1-1L-2 2H4V6L-1 9z" fill="#f2c39a" ${S}/>`,
 trapero:`<path d="M-6-4H6L5 9H-5zM-8-4H8M-3-7H3" fill="#8fb59b" ${S}/><path d="M-2 0V6M2 0V6" ${S}/>`,sabio:`<path d="M0-5C-3-8-7-8-10-7V6C-7 5-3 5 0 8C3 5 7 5 10 6V-7C7-8 3-8 0-5zV8" fill="#fff" ${S}/>`,
 griton:`<path d="M-9-3H-4L5-8V8L-4 3H-9z" fill="#ffd35c" ${S}/><path d="M8-4L11-6M9 0H12M8 4L11 6" ${S}/>`,ninera:`<path d="M-4-3H4V9H-4z" fill="#fff" ${S}/><path d="M-4-3C-4-6-2-5-2-9H2C2-5 4-6 4-3z" fill="#f3a0bd" ${S}/><path d="M-4 3H0" ${S}/>`,
 portero:`<path d="M-6-9H6V9H-6z" fill="#b9793f" ${S}/><circle cx="3" cy="1" r="1.300"/>`,ladron:`<path d="M-10-4C-5-7 5-7 10-4C10 4 4 6 0 1C-4 6-10 4-10-4z" fill="#2c3a52" ${S}/><circle cx="-4.500" cy="-1.500" r="1.800" fill="#fff"/><circle cx="4.500" cy="-1.500" r="1.800" fill="#fff"/>`,
 roca:`<path d="M-9 7L-7-3L-1-8L6-5L9 7z" fill="#98a1ab" ${S}/><path d="M-1-8L1 0L6-5M1 0L-2 7" fill="none" ${S}/>`,fenix:`<path d="M0-10C2-5 8-3 7 3A7 7 0 0 1-7 3C-7-1-4-1-4-5C-1-4-1-7 0-10z" fill="#ff8a3c" ${S}/><path d="M0 0C3 3 3 8 0 8S-3 4 0 0z" fill="#ffe07a"/>`,
 goloso:`<path d="M-5 0L0 10L5 0z" fill="#d9a05b" ${S}/><path d="M-6 0A6 6 0 1 1 6 0z" fill="#f7a8c4" ${S}/>`,rayo:`<path d="M3-10L-7 2H-1L-3 10L7-3H1z" fill="#ffd93b" ${S}/>`,
 vendaval:`<path d="M-10-3H4A3.500 3.500 0 1 0 1-7M-10 1H8A3.500 3.500 0 1 1 5 6M-7 5H-1" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/>`,trueque:`<path d="M-9-3H4V-7L10-1.500L4 3V0" fill="#fff" ${S}/><path d="M9 5H-4V2L-10 6L-4 10V8H9z" fill="#ffd93b" ${S}/>`,
 doble:`<path d="M-8-8L2 6M-1-9L9 5" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M-9 6L-4 9M4 9L9 8" stroke="#1d211f" stroke-width="2" stroke-linecap="round"/>`,ideas:`<path d="M-3 5C-3 2-7 0-7-4A7 7 0 0 1 7-4C7 0 3 2 3 5z" fill="#ffe07a" ${S}/><path d="M-3 8H3" ${S}/>`,
 mudanza:`<g fill="#fff" ${S}><path d="M-9-6L-3-8L1 6L-5 8z"/><path d="M0-8H7V7H0z"/></g>`,limpieza:`<path d="M7-10L0 0" ${S}/><path d="M-3-2L3 3L-2 10L-10 3z" fill="#ffd35c" ${S}/><path d="M-7 4L-4 7" ${S}/>`,
 rapto:`<path d="M-4 6V-7L7-9V4" fill="none" stroke="#fff" stroke-width="2.200"/><circle cx="-6.500" cy="6.500" r="3" fill="#fff"/><circle cx="4.500" cy="4.500" r="3" fill="#fff"/>`,renacer:`<path d="M0 10V-1" ${S}/><path d="M0 1C-9 1-9-6-8-8C-2-8 0-4 0 1zM0-2C0-8 5-9 9-9C9-3 5-1 0-2z" fill="#8fd05f" ${S}/>`,
 racion:`<g fill="#fff" ${S}><path d="M-8-8H1V5H-8z"/><path d="M-3-4H6V9H-3z"/></g><path d="M1.500-.5V5.500M-1.500 2.500H4.500" ${S}/>`,valla:`<path d="M-9 8V-5L-7-8L-5-5V8zM-2 8V-5L0-8L2-5V8zM5 8V-5L7-8L9-5V8z" fill="#fff" ${S}/><path d="M-10 0H10M-10 4H10" ${S}/>`,
 cuerno:`<path d="M-5 9L4-10L6 9z" fill="#fff4c9" ${S}/><path d="M-2.500 4L5.500 6M0-1L5 0" ${S}/>`,voz:`<path d="M-9-7H9V4H1L-4 9V4H-9z" fill="#fff" ${S}/><path d="M-5-3H5M-5 0H2" ${S}/>`,
 barro:`<path d="M-10 6C-9 1-5 3-4 0C-3-3 3-3 4 1C6 2 10 2 10 6C6 9-6 9-10 6z" fill="#6b4423" ${S}/><circle cx="-6" cy="-5" r="2" fill="#6b4423"/><circle cx="5" cy="-6" r="2.500" fill="#6b4423"/>`,agujero:`<path d="M-8-8H8V3C8 7 4 9 0 9S-8 7-8 3zM-8-4H8" fill="#6f8fc0" ${S}/><circle cy="3" r="2.800" fill="#1d211f"/>`,
 niebla:`<path d="M-7 3A4 4 0 0 1-6-5A6 6 0 0 1 5-5A4 4 0 0 1 7 3z" fill="#fff" ${S}/><path d="M-8 7H5M-3 10H8" ${S}/>`,siesta:`<path d="M-9-1H-2L-9 8H-2M1-9H9L1 1H9" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>`,
 puerta:`<path d="M-10 9V-9H-4V9zM4 9V-9H10V9z" fill="#8a5a2f" ${S}/><path d="M-1 5V-5M-2-3L-1-5L1-3" fill="none" stroke="#fff" stroke-width="1.600"/>`,quieto:`<path d="M-6 2V-4A1.500 1.500 0 0 1-3-4V-7A1.500 1.500 0 0 1 0-7V-8A1.500 1.500 0 0 1 3-7V-5A1.500 1.500 0 0 1 6-5V4C6 8 3 10 0 10C-4 10-6 6-9 2C-8 0-7 1-6 2z" fill="#f2c39a" ${S}/>`,
 alto:`<path d="M-4-10H4L10-4V4L4 10H-4L-10 4V-4z" fill="#e2493b" stroke="#fff" stroke-width="1.800"/><path d="M-5 0H5" stroke="#fff" stroke-width="3.400"/>`};
// Cabeza de unicornio de perfil en 48 por 48
const head=([skin,hair],eye=1)=>`<path d="M27 14L38 1L33 17z" fill="#ffe08a" ${S}/><path d="M30 10.500L34 13M33 7L36 9" stroke="#1d211f" stroke-width="1"/><path d="M12 48C10 33 13 21 21 15L22 7L29 14C35 16 42 25 44 31C45 37 39 40 34 37L29 34C28 39 29 44 31 48z" fill="${skin}" ${S}/><path d="M23 11C11 11 4 23 5 48H14C12 41 17 38 14 32C20 30 17 24 21 22C20 19 24 17 27 16z" fill="${hair}" ${S}/>${eye?'<circle cx="31" cy="24" r="2.200" fill="#1d211f"/>':'<path d="M28.500 24q2.500 2.500 5 0" fill="none" stroke="#1d211f" stroke-width="1.600"/>'}<circle cx="40" cy="32" r="1.200" fill="#1d211f"/>`;
const art=c=>{const [k,t]=CA[c];return `<svg class="una" viewBox="0 0 60 60" aria-hidden="true"><rect width="60" height="60" rx="10" fill="${TONE[t]}"/>${uni(c)?`<g transform="translate(${t==='k'?'14 18) scale(.8':'5 10'})">${head(COAT[k]||['#fffdf6',HAIR[c%6]],t!=='k')}</g>`:''}${EM[k]?uni(c)?`<g transform="translate(46 46)"><circle r="12.500" fill="#fffdf6" stroke="#1d211f" stroke-width="1.200"/><g transform="scale(.8)">${EM[k]}</g></g>`:`<g transform="translate(30 30) scale(2)">${EM[k]}</g>`:''}</svg>`};
const nm=c=>CA[c][2],short=c=>cap(nm(c).replace(/^Unicornio (de )?/,'')),low=c=>kind(c)==='i'?nm(c):nm(c)[0].toLowerCase()+nm(c).slice(1);
const row=(c,x='')=>`<div class="unr">${art(c)}<span><b>${nm(c)}</b><i>${CLS[kind(c)]}</i><small>${CA[c][3]}</small></span>${x}</div>`;
const ASK={destr:'Elige el unicornio que destruyes.',limpia:'Elige la mejora o el estorbo que quitas.',vuelve:'Elige la carta que vuelve a la mano de su dueño.',lleva:'Elige el unicornio que te llevas.',mano:'Elige a quién le coges una carta.',recu:'Elige un unicornio del descarte.',rech:'Elige un hechizo del descarte.',renace:'Elige el unicornio del descarte que vuelve a tu establo.',sac:'No te caben tantos unicornios. Elige el que sacrificas.',sacd:'Elige el unicornio tuyo que sacrificas.',cam1:'Elige el unicornio tuyo que das.',cam2:'Elige el unicornio que te llevas a cambio.'};
const DO={destr:'Destruir',limpia:'Quitar',vuelve:'Devolver',lleva:'Llevármelo',sac:'Sacrificar',sacd:'Sacrificar',cam1:'Dar este',cam2:'Cambiar por este'};
const U={unic:{n:'Unicornios revueltos',time:'30 min',d:'Reúne unicornios en tu establo y revuelve el de los demás.',col:(s,i)=>PCOL[i],hl:(s,i)=>s.ph==='rea'?false:R.G.unic.can(s,i),eye:s=>s.tn,
  rules:['Gana quien reúne primero los unicornios acordados en su establo. Las crías también cuentan.','Al empezar tu turno robas una carta. Después juegas una carta de tu mano o robas otra.','<b>Unicornios:</b> van a tu establo. Los mágicos tienen un efecto cuando llegan o mientras están allí.','<b>Hechizos:</b> hacen su efecto y se descartan.','<b>Mejoras y estorbos:</b> se quedan en el establo que elijas. Lo normal es ponerte las mejoras y repartir los estorbos.','<b>¡Quieto!</b> se juega fuera de tu turno, cuando otra persona juega una carta. Solo se pregunta a quien puede frenarla.','Los efectos que te dejan elegir son voluntarios, menos los descartes.','Al acabar tu turno solo puedes guardar siete cartas.','Cuando se acaba el mazo, se baraja el descarte.','Toca una carta de cualquier establo para leer lo que hace.'],
  stat:(s,i)=>`${herd(s,i)} de ${s.go} unicornios · ${pl(s.h[i].length,'carta','cartas')}`,
  who:(s,c)=>c.end?'':s.ph==='rea'?c.can?'¿La frenas?':'Puede que alguien la frene':s.ph==='des'?c.can?'Te toca descartar':'Esperando descartes':s.ph==='eli'?c.can?'Te toca elegir':`${c.n(s.e[1])} está eligiendo`:'',
  note:(s,c)=>s.n.map(x=>{const [k,a,b,d,e]=x.split('.'),A=c.n(a),B=c.n(b),D=d===undefined?'':low(+d);switch(k){
    case 'juega':return `${A} juega ${nm(+b)}${'ud'.includes(kind(+b))&&d!==a?` en el establo de ${c.n(d)}`:''}.`;case 'frena':return `${A} la frena con ${nm(+b)}`+(/[!?]$/.test(nm(+b))?'':'.');case 'frenada':return `${nm(+a)} se descarta sin efecto.`;
    case 'toma':return `${A} roba dos cartas.`;case 'cria':return `Llega una cría al establo de ${A}.`;case 'todos':return 'Todos cambian su mano por cinco cartas nuevas.';case 'nada':return 'No hay nada que elegir.';case 'deja':return `${A} decide no hacerlo.`;case 'otra':return `${A} roba otra carta.`;case 'descarta':return 'Ya han descartado.';
    case 'destr':return `${A} destruye ${D}, de ${B}.`;case 'sac':case 'sacd':return `${A} sacrifica ${D}.`;case 'limpia':return `${A} quita ${D} del establo de ${B}.`;case 'vuelve':return `${A} devuelve ${D} a ${B}.`;case 'lleva':return `${A} se lleva ${D}, de ${B}.`;case 'mano':return `${A} le coge una carta a ${B}.`;
    case 'recu':case 'rech':return `${A} recupera ${D} del descarte.`;case 'renace':return `${A} trae ${D} del descarte a su establo.`;case 'cambia':return `${A} da ${D} a ${B} y se lleva ${low(+e)}.`}return ''}).join(' '),
  hint:c=>{const s=c.s;return s.ph==='eli'?ASK[s.e[0]]:s.ph==='des'?`Elige ${pl(s.ds[c.me],'carta','cartas')} para descartar.`:s.ph==='acc'?s.pj?'Puedes jugar otra carta.':s.mv>1?'Puedes jugar hasta dos cartas o robar una.':'Juega una carta o roba otra.':''},
  paint(E,c){
    const {s,me,ui}=c,on=c.can&&!c.end,P=c.panel,add=x=>P.insertAdjacentHTML('beforeend',x),again=()=>c.again(),op=on&&s.ph==='eli'?s.e[0]:'',opt=op?options(s,me):[];
    const pick=(j,k)=>opt.some(o=>o[0]===j&&o[1]===k),pay=(s.n.find(x=>x.startsWith('juega'))||'').split('.'),shown=s.ph==='rea'?s.pl[0]:pay[2]?+pay[2]:-1;
    const order=range(s.np,i=>me>=0?(me+i)%s.np:i),v=ui.v||[];
    E.innerHTML=`${shown>=0&&!c.end?`<div class="unp">${row(shown)}</div>`:''}${on&&s.ph!=='eli'&&s.np>2?'<button class="mj-btn alt unj">Ir a mi mano</button>':''}<div class="uns">${order.map(j=>{const l=s.es[j],q=v[0]===j&&v[1]<l.length?v[1]:-1;
      return `<section class="${j===me?'':'riv'}" style="--p:${PCOL[j]}"><h4><span>${esc(j===me?'Tu establo':c.n(j))}</span><b>${herd(s,j)}/${s.go}</b></h4>${l.length?`<div class="unl">${l.map((x,k)=>`<button data-c="${j}.${k}" class="${pick(j,k)?'ok':op&&opt.some(o=>o[1]>=0&&o[0]>=0)?'no':''}" aria-pressed="${q===k}">${art(x)}<span>${short(x)}</span></button>`).join('')}</div>`:'<p class="mj-sub">Vacío</p>'}${q>=0?`<div class="und"><p><b>${nm(l[q])}.</b> ${CA[l[q]][3]}</p>${pick(j,q)?`<button class="mj-btn" data-y="1">${DO[op]}</button>`:''}</div>`:''}</section>`}).join('')}</div><p class="unm">Mazo: ${s.d.length} · Descarte: ${s.x.length}</p>`;
    E.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const o=b.dataset.c.split('.').map(Number);ui.v=v[0]===o[0]&&v[1]===o[1]?null:o;again()});
    const down=E.querySelector('.unj');if(down)down.onclick=()=>P.scrollIntoView({behavior:'smooth',block:'start'});
    const yes=E.querySelector('[data-y]');if(yes)yes.onclick=()=>c.send({t:'e',o:v.slice()});
    if(c.end)return;
    if(op){
      if(op==='mano')acts(c,opt.map(o=>[`${esc(c.n(o[0]))} (${s.h[o[0]].length})`,{t:'e',o},'alt']));
      else if(opt[0]&&opt[0][0]<0){const l=opt.filter((o,i)=>opt.findIndex(z=>s.x[z[1]]===s.x[o[1]])===i);add(`<div class="mj-card unh"><h3>Descarte</h3>${l.map(o=>row(s.x[o[1]],`<button class="mj-btn alt" data-xd="${o[1]}">Elegir</button>`)).join('')}</div>`);P.querySelectorAll('[data-xd]').forEach(b=>b.onclick=()=>c.send({t:'e',o:[-1,+b.dataset.xd]}))}
      else add('<p class="gcs">Toca una de las cartas marcadas.</p>');
      if(op!=='sac')acts(c,[['No hacerlo',{t:'no'},'alt']])}
    if(on&&s.ph==='rea')acts(c,[['Dejarla pasar',{t:'si'},'alt']]);
    if(me<0)return;
    const h=s.h[me],des=on&&s.ph==='des',acc=on&&s.ph==='acc',sel=ui.l||(ui.l=[]);
    if(acc&&ui.p>=0){const x=h[ui.p];add(`<div class="mj-card unh">${row(x)}</div><p class="gcs">¿En qué establo la pones?</p>`);acts(c,[...order.map(e=>[e===me?'En el mío':esc(c.n(e)),{t:'j',i:ui.p,e},'alt']),['Volver',()=>{ui.p=-1;again()},'alt']]);return}
    if(des&&sel.length===s.ds[me])acts(c,[['Descartar',{t:'ds',l:sel.slice()}]]);
    if(acc)acts(c,[s.pj?['Terminar el turno',{t:'fi'}]:['Robar otra carta',{t:'ro'},'alt']]);
    const btn=(x,i)=>{const k=kind(x);
      if(des)return `<button class="mj-btn alt" data-d="${i}" aria-pressed="${sel.includes(i)}">${sel.includes(i)?'Elegida':'Elegir'}</button>`;
      if(on&&s.ph==='rea')return k==='i'?`<button class="mj-btn" data-f="${i}">Frenar</button>`:'';
      return acc&&k!=='i'&&!(k==='u'&&has(s,me,'barro'))?`<button class="mj-btn" data-j="${i}">Jugar</button>`:''};
    const ord=h.map((x,i)=>[x,i]).sort((a,b)=>(on&&s.ph==='rea'?(kind(b[0])==='i')-(kind(a[0])==='i'):0)||a[0]-b[0]);
    add(`<div class="mj-card unh"><h3>Tu mano</h3>${ord.map(([x,i])=>row(x,btn(x,i))).join('')||'<p class="mj-sub">No te quedan cartas.</p>'}</div>`);
    P.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const i=+b.dataset.d;ui.l=sel.includes(i)?sel.filter(x=>x!==i):[...sel,i].slice(-s.ds[me]);again()});
    P.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>c.send({t:'fr',i:+b.dataset.f}));
    P.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{const i=+b.dataset.j;if('ud'.includes(kind(h[i]))){ui.p=i;return again()}c.send({t:'j',i})})
  }}};
return {U,TH:{unic:th('#5a4a9c',[[8,30,'#d8efff','#2f7fc0'],[108,30,'#fff','#c23a78'],[50,14,'#fffdf6','#f0a23c']].map(([x,y,a,b],i)=>`<g transform="translate(${x} ${y}) scale(${i>1?1.350:1})">${head([a,b])}</g>`).join(''))},REASON:{establo:'Reúne en su establo los unicornios acordados.'}};
};
}
