// Cruce de letras: formar palabras cruzadas en un tablero de 15 por 15. Primero las reglas y después la pantalla.
// El diccionario (dic.js) pesa, así que solo se carga al abrir este juego.
{
const R=window.JUEGOS_R,{G,range,mix,rnd}=R,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
/* Fichas: letra, puntos y cuántas hay. Se guardan como número (1 a 30); 31 es el comodín en la mano y 40 + letra, un comodín ya puesto.
   K y W no tienen ficha y solo salen con comodín. */
const FI=[['',0,0],['A',1,12],['B',3,2],['C',3,4],['CH',5,1],['D',2,5],['E',1,12],['F',4,1],['G',2,2],['H',4,2],['I',1,6],['J',8,1],['L',1,4],['LL',8,1],['M',3,2],['N',1,5],['Ñ',8,1],['O',1,9],['P',3,2],['Q',5,1],['R',1,5],['RR',8,1],['S',1,6],['T',1,4],['U',1,5],['V',4,1],['X',8,1],['Y',4,1],['Z',10,1],['K',0,0],['W',0,0],['',0,2]];
const COM=31,let_=v=>FI[v>40?v-40:v][0],pts=v=>v>30?0:FI[v][1];
// Casillas con premio, simétricas respecto al centro. Clave: distancia mayor y menor al centro.
const PRE={73:'P3','00':'P2',66:'P2',52:'P2',33:'P2',55:'L3',41:'L3',77:'L2',70:'L2',64:'L2',61:'L2',20:'L2'};
const prem=p=>{const a=Math.abs((p/15|0)-7),b=Math.abs(p%15-7);return PRE[''+Math.max(a,b)+Math.min(a,b)]||''};

/* ---------- Diccionario: grafo de letras empaquetado (ver juegos-mesa/dawg.py) ---------- */
const AB='abcdefghijklmnñopqrstuvwxyz',dic={g:null,load(){
  if(dic.g)return Promise.resolve();
  return dic.p||(dic.p=new Promise((ok,no)=>{const e=document.createElement('script');e.src='dic.js?v=1';e.onload=()=>{dic.open(window.JUEGOS_DIC);delete window.JUEGOS_DIC;ok()};e.onerror=()=>{dic.p=null;e.remove();no(Error('dic'))};document.head.append(e)}))},
  open(t){const v=new Uint8Array(128);[...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'].forEach((c,i)=>v[c.charCodeAt(0)]=i);
    const n=t.length/5,g=new Uint32Array(n);for(let i=0,j=0;i<n;i++,j+=5)g[i]=v[t.charCodeAt(j)]*16777216+v[t.charCodeAt(j+1)]*262144+v[t.charCodeAt(j+2)]*4096+v[t.charCodeAt(j+3)]*64+v[t.charCodeAt(j+4)];dic.g=g},
  // Avanza desde una fila de aristas con unas letras: [siguiente fila, si termina palabra] o null
  step(at,w){let f=0;for(const c of w){const k=AB.indexOf(c);if(!at||k<0)return null;for(;;at++){const e=dic.g[at];if((e>>>2&31)===k){f=e>>>1&1;at=e>>>7;break}if(e&1)return null}}return [at,f]},
  has(w){const r=dic.step(1,w.toLowerCase());return !!r&&!!r[1]}};

/* Coloca fichas [casilla, posición en la mano, letra del comodín] y devuelve {e: error} o {w: [[letras, puntos]…], p: total} */
function place(s,h,c){
  if(!Array.isArray(c)||!c.length||c.length>7)return {e:'nada'};
  const b=s.b.slice(),at=[],us=new Set();
  for(const x of c){if(!Array.isArray(x))return {e:'nada'};const [p,i,l]=x;if(!int(p,0,224)||b[p]||!int(i,0,h.length-1)||us.has(i)||h[i]===COM&&!int(l,1,30))return {e:'nada'};us.add(i);b[p]=h[i]===COM?40+l:h[i];at.push(p)}
  const row=p=>p/15|0,sr=at.every(p=>row(p)===row(at[0])),sc=at.every(p=>p%15===at[0]%15);if(!sr&&!sc)return {e:'linea'};
  const run=(p,d)=>{const ok=(q,k)=>k>=0&&k<15&&b[q],l=[];let k=d===1?p%15:row(p),q=p;while(ok(q-d,k-1)){q-=d;k--}while(ok(q,k)){l.push(q);q+=d;k++}return l};
  const main=at.length>1?sr?1:15:run(at[0],1).length>1?1:15,m=run(at[0],main);if(!at.every(p=>m.includes(p)))return {e:'hueco'};
  if(!s.b.some(x=>x)){if(!at.includes(112))return {e:'centro'};if(at.length<2)return {e:'dos'}}
  else if(m.length===at.length&&at.every(p=>run(p,16-main).length<2))return {e:'suelta'};
  const w=[m,...at.map(p=>run(p,16-main))].filter(l=>l.length>1).map(l=>{let v=0,k=1;l.forEach(p=>{const n=at.includes(p)?prem(p):'';v+=pts(b[p])*(n==='L2'?2:n==='L3'?3:1);if(n==='P2')k*=2;if(n==='P3')k*=3});return [l.map(p=>b[p]),v*k]});
  return {w,p:w.reduce((a,x)=>a+x[1],0)+(at.length===7?50:0),b,at}}
const text=l=>l.map(let_).join('');
const wrong=(s,r)=>s.di&&dic.g?r.w.map(x=>text(x[0])).filter(w=>!dic.has(w)):[];
function finish(s,i){ // al final se restan las fichas que quedan en la mano; quien ha terminado se las suma
  let t=0;s.h.forEach((h,j)=>{const v=h.reduce((a,x)=>a+pts(x),0);s.sc[j]-=v;t+=v});if(i>=0)s.sc[i]+=t;s.fin=1}
G.cruce={min:2,max:4,hidden:1,need:()=>dic.g?null:dic.load(),opts:[{k:'di',l:'Palabras',o:[[1,'Solo las del diccionario'],[0,'Decidís vosotros']],d:1}],
  init(np,cfg){const p=mix(FI.flatMap(([,,n],i)=>range(n,()=>i))),t=rnd(np);return {np,di:cfg.di,ph:'jue',t,b:range(225,()=>0),h:range(np,()=>p.splice(0,7)),p,sc:range(np,()=>0),pa:0,lm:[],hi:[],n:'',fin:0}},
  can:(s,i)=>s.t===i,
  act(s,i,a){
    const h=s.h[i],next=()=>{s.t=(i+1)%s.np;return 1};
    if(a.t==='pa'){s.n='pasa.'+i;s.lm=[];if(++s.pa>=s.np*2)finish(s,-1);return next()}
    if(a.t==='x'){
      if(!Array.isArray(a.l)||!a.l.length||a.l.length>s.p.length||s.p.length<7||new Set(a.l).size!==a.l.length||!a.l.every(x=>int(x,0,h.length-1)))return 0;
      const out=a.l.map(x=>h[x]);s.h[i]=h.filter((_,x)=>!a.l.includes(x)).concat(s.p.splice(0,out.length));s.p=mix([...s.p,...out]);
      s.n=`cambia.${i}.${out.length}`;s.lm=[];if(++s.pa>=s.np*2)finish(s,-1);return next()}
    if(a.t!=='p'||s.di&&!dic.g)return 0;const r=place(s,h,a.c);if(r.e||wrong(s,r).length)return 0;
    const us=a.c.map(x=>x[1]);s.b=r.b;s.lm=r.at;s.h[i]=h.filter((_,x)=>!us.includes(x)).concat(s.p.splice(0,us.length));s.sc[i]+=r.p;s.pa=0;
    const w=r.w[0][0].join('-');s.n=`pone.${i}.${r.p}.${w}${us.length===7?'.7':''}`;s.hi.push([i,r.p,r.w.map(x=>x[0].join('-')).slice(0,8)]);if(s.hi.length>12)s.hi.shift();
    if(!s.h[i].length)finish(s,i);return next()},
  auto:()=>({t:'pa'}),
  over(s){if(!s.fin)return null;const m=Math.max(...s.sc);return {w:range(s.np,i=>i).filter(i=>s.sc[i]===m),r:'masp'}}};
Object.assign(R,{FI,dic,crPlace:place,crWrong:wrong,crText:text,crPrem:prem});

/* ---------- Pantalla ---------- */
window.CRUCE=({R,esc,range,PCOL,th,pl,acts})=>{
const word=t=>text(t.split('-').map(Number)),PN={L2:'letra por dos',L3:'letra por tres',P2:'palabra por dos',P3:'palabra por tres'};
const tile=(v,l)=>`<b${let_(l||v).length>1?' class="dg"':''}>${v===COM?l?let_(l):'':let_(v)}</b><small>${v===COM||v>40?'':pts(v)}</small>`;
const ERR={linea:'Pon las fichas en una sola línea.',hueco:'No dejes huecos entre las fichas.',centro:'La primera palabra tiene que pasar por la casilla del centro.',suelta:'Únela a alguna palabra del tablero.',dos:'Pon al menos dos fichas.'};
const U={cruce:{n:'Cruce de letras',time:'40 min',d:'Forma palabras cruzadas con tus siete fichas y busca las casillas con premio.',col:(s,i)=>PCOL[i],
  rules:['Cada persona tiene siete fichas. En tu turno, forma una palabra en horizontal o en vertical y pulsa <b>«Jugar»</b>.','La primera palabra pasa por el centro. Las demás tienen que cruzarse o tocar fichas que ya estén puestas, y todas las palabras que se formen tienen que valer.','Cada ficha vale los puntos que lleva escritos. Hay casillas que multiplican la letra (<b>2L</b>, <b>3L</b>) o la palabra entera (<b>2P</b>, <b>3P</b>), solo en el turno en que se ocupan.','La ficha en blanco es un <b>comodín</b>: vale por cualquier letra y suma cero.','Hay fichas de CH, LL, RR y Ñ. Las palabras van sin tilde. También puedes escribir CH, LL o RR con dos fichas.','Si usas las siete fichas de una vez, sumas <b>50 puntos</b> más.','En lugar de jugar puedes cambiar fichas, si quedan al menos siete en la bolsa, o pasar.','Se acaba cuando alguien se queda sin fichas y la bolsa está vacía, o cuando todos pasan dos veces seguidas. Las fichas que te quedan restan.','Para poner fichas, toca una y luego la casilla. O toca primero una casilla: las fichas que toques después se colocan seguidas. Vuelve a tocarla para cambiar de dirección.'],
  stat:(s,i)=>`${pl(s.sc[i],'punto','puntos')} · ${pl(s.h[i].length,'ficha','fichas')}`,
  note:(s,c)=>{const [k,a,b,w,x]=s.n.split('.');return {pasa:`${c.n(a)} pasa.`,cambia:`${c.n(a)} cambia ${pl(+b,'ficha','fichas')}.`,pone:k==='pone'?`${c.n(a)} pone «${word(w)}»${x?' con las siete fichas':''} y suma ${b}.`:''}[k]||''},
  hint:c=>c.s.b.some(x=>x)?'':'Empieza por la casilla del centro.',
  paint(E,c){
    const {s,me,ui}=c,h=me>=0?s.h[me]:[],on=c.can,pu=ui.pu||(ui.pu=[]),ord=ui.ord&&ui.ord.length===h.length?ui.ord:ui.ord=h.map((_,i)=>i),cu=ui.cu,ex=ui.ex;
    const at=p=>pu.find(x=>x[0]===p),again=()=>c.again(),free=p=>!s.b[p]&&!at(p);
    // Casilla siguiente en la dirección del cursor, saltando las ocupadas
    const adv=()=>{let {p,d}=ui.cu;do{if(d===1?p%15===14:p>209){ui.cu=null;return}p+=d}while(!free(p));ui.cu={p,d}};
    const put=(p,i)=>{const go=l=>{pu.push([p,i,l]);ui.se=-1;ui.as=null;if(ui.cu?.p===p)adv();again()};if(h[i]===COM){ui.as=go;again()}else go(0)};
    const w8=s.di&&!R.dic.g;
    E.innerHTML=`<div class="gcr"><div class="gcb" role="grid" aria-label="Tablero">${range(225,p=>{const v=s.b[p],x=at(p),n=prem(p),cur=on&&cu?.p===p&&!x;
      return `<button data-p="${p}" ${on&&!v&&!ex?'':'disabled'} class="${v||x?'f':n}${x?' mio':''}${s.lm.includes(p)?' ult':''}${cur?' cur':''}" aria-label="Fila ${(p/15|0)+1}, columna ${p%15+1}: ${v?let_(v):x?let_(h[x[1]]===COM?x[2]:h[x[1]]):n?PN[n]:'vacía'}">${v?tile(v):x?tile(h[x[1]],x[2]):cur?`<em>${cu.d===1?'→':'↓'}</em>`:p===112?'<em>★</em>':n?n[1]+n[0]:''}</button>`}).join('')}</div>
      ${me>=0&&!c.end?`<div class="gcm" aria-label="Tus fichas">${ord.map(i=>{const us=pu.some(x=>x[1]===i);return `<button data-i="${i}" ${on&&!us?'':'disabled'} class="${us?'us':''}${ui.se===i||ex?.includes(i)?' sel':''}" aria-label="${h[i]===COM?'Comodín':let_(h[i])}">${tile(h[i])}</button>`}).join('')}</div>`:''}<p class="gcq">${pl(s.p.length,'ficha','fichas')} en la bolsa</p></div>`;
    E.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const p=+b.dataset.p,x=at(p);
      if(x){pu.splice(pu.indexOf(x),1);ui.cu={p,d:ui.cu?.d||1};return again()}
      if(ui.se>=0)return put(p,ui.se);
      ui.cu=cu?.p===p?{p,d:16-cu.d}:{p,d:cu?.d||1};again()});
    E.querySelectorAll('.gcm [data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;
      if(ex){ui.ex=ex.includes(i)?ex.filter(x=>x!==i):[...ex,i];return again()}
      if(ui.cu)return put(ui.cu.p,i);ui.se=ui.se===i?-1:i;again()});
    const say=(t,x='')=>c.panel.insertAdjacentHTML('beforeend',`<p class="gcs" ${x}>${t}</p>`);
    if(on){
      if(ui.as){say('¿Qué letra es el comodín?');acts(c,[...R.FI.map(([l],i)=>[l,()=>ui.as(i),'alt kl']).filter(([l])=>l),['Cancelar',()=>{ui.as=null;again()},'alt']]);return}
      if(ex){say('Toca las fichas que quieres cambiar.');acts(c,[...(ex.length?[[`Cambiar ${pl(ex.length,'ficha','fichas')}`,{t:'x',l:ex}]]:[]),['Cancelar',()=>{ui.ex=null;again()},'alt']]);return}
      let ok=false,m='';
      if(pu.length){const r=place(s,h,pu);if(r.e)m=ERR[r.e]||'';else{const bad=wrong(s,r);m=bad.length?`${bad.map(x=>`«${x}»`).join(' y ')} no ${bad.length>1?'están':'está'} en el diccionario.`:`${r.w.map(x=>`«${text(x[0])}»`).join(', ')}: <b>${pl(r.p,'punto','puntos')}</b>`;ok=!bad.length}}
      if(w8){ok=false;m=ui.no?'No se ha podido cargar el diccionario. Comprueba tu conexión.':'Cargando el diccionario…'}
      if(m)say(m,'aria-live="polite"');
      const l=[];if(ok)l.push(['Jugar',{t:'p',c:pu.map(x=>x.slice())}]);
      if(pu.length)l.push(['Recoger',()=>{ui.pu=[];ui.cu=null;again()},'alt']);
      l.push(['Mezclar',()=>{ui.ord=R.mix(ord);again()},'alt']);
      if(!pu.length){if(s.p.length>=7)l.push(['Cambiar fichas',()=>{ui.ex=[];ui.cu=null;ui.se=-1;again()},'alt']);l.push([ui.sure?'¿Seguro? Pasar':'Pasar',()=>{if(ui.sure)return c.send({t:'pa'});ui.sure=1;again()},'alt'])}
      acts(c,l)}
    if(w8)R.dic.load().then(()=>c.again(),()=>{if(!ui.no){ui.no=1;c.again()}});
    if(s.hi.length)c.panel.insertAdjacentHTML('beforeend',`<details class="mj-card" style="margin-bottom:14px" ${c.end?'open':''}><summary><b>Últimas jugadas</b></summary><ul class="gfin">${s.hi.slice().reverse().map(([i,p,w])=>`<li><span>${esc(c.n(i))}: ${w.map(word).join(', ')}</span><b>${p}</b></li>`).join('')}</ul></details>`)
  }}};
const mini=(x,y,v,c='#f6e3b4')=>`<g transform="translate(${x} ${y})"><rect width="21" height="21" rx="4" fill="${c}"/><text x="10.500" y="15.500" text-anchor="middle" font-size="13" font-weight="800" fill="#3a2a12">${v}</text></g>`;
return {U,TH:{cruce:th('#245a63',range(4,y=>range(7,x=>`<rect x="${5+x*22}" y="${6+y*22}" width="21" height="21" rx="4" fill="${(x*3+y*5)%7===0?'#d9793a':(x+y*2)%6===0?'#7fb8bf':'#fff'}" fill-opacity="${(x*3+y*5)%7===0||(x+y*2)%6===0?1:.12}"/>`).join('')).join('')+[...'CRUCE'].map((l,i)=>mini(27+i*22,28,l)).join('')+mini(49,6,'O')+mini(49,50,'Í')+mini(49,72,'O'))},REASON:{}};
};
}
