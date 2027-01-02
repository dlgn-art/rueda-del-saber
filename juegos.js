// Juegos de mesa de La Rueda del Saber: pantalla de inicio, salas y tableros.
// Como en multi.js, la página de quien crea la sala lleva la partida y las demás solo envían su jugada.
// Las reglas están en juegos-reglas.js y la conexión en net.js (solo en la web pública).
{
const {illHtml,esc,store,view,go,MON,CUA,credList}=window.RUEDA,R=window.JUEGOS_R,{G:RULES,range}=R;
const NET=window.RUEDA_NET,WEB='https://dlgn-art.github.io/rueda-del-saber/',BASE=NET?location.href.split('#')[0]:WEB;
const MAXP=12,PCOL=['#c62f2f','#1f5fae','#117a4b','#7b3fb0','#b8480f','#0f7683','#a3246b','#45505c','#7a5c00','#5a3a2a','#3d3a8c','#5f7a12'];
const $=id=>document.getElementById(id),wait=ms=>new Promise(r=>setTimeout(r,ms));
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const cleanName=s=>String(s??'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u206f]/g,'').trim().slice(0,14);
const newId=n=>range(n,()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[R.rnd(31)]).join('');
let PID=store.get('mjPid',null);if(!/^[A-Z0-9]{10}$/.test(PID||'')){PID=newId(10);store.set('mjPid',PID)}
const copyOf=x=>JSON.parse(JSON.stringify(x));

/* ---------- Dibujos ---------- */
const CHP={ // piezas de ajedrez en un cuadro de 45
 p:'<path d="M22.500 9a5.500 5.500 0 0 1 3.600 9.700c3 1.600 4.900 4.500 4.900 7.800 0 2-.7 3.800-1.900 5.200 3 1.300 5.900 4.300 5.900 7.300H10c0-3 2.900-6 5.900-7.300A8 8 0 0 1 14 26.500c0-3.300 1.900-6.200 4.900-7.800A5.500 5.500 0 0 1 22.500 9z"/>',
 r:'<path d="M9 39h27v-4H9zM12 35l2-4h17l2 4zM14 31l1-14h15l1 14zM11 17h23V9h-4.500v3h-4V9h-6v3h-4V9H11z"/>',
 n:'<path d="M12 39h23c.5-13-2-24-13-28l-2-4-3 4c-2 1-3.500 3-4 5l-5 8c-.8 2 .3 4.500 2.500 5 1.500.3 2.500-.2 3.500-1.500 1.800-1.200 3.500-1 5.500-1.500-1 5-7 6-7.500 13z"/><circle class="d" cx="17.500" cy="16.500" r="1.400"/>',
 b:'<path d="M9 39c4-1.500 9-1 13.500-3 4.500 2 9.500 1.500 13.500 3v-3c-3-1.500-6-1.500-9-2.500l1.500-4.500c3-6-1-12.500-6-17-5 4.500-9 11-6 17l1.500 4.500c-3 1-6 1-9 2.500z"/><circle cx="22.500" cy="8.500" r="3"/><path class="l" d="M22.500 17v8M19 21h7M16.500 29h12"/>',
 q:'<path d="M10 39h25l-1.500-5 1-6L39 14l-7.500 10L30 10l-7.500 13L15 10l-1.500 14L6 14l4.500 14 1 6z"/><circle cx="6" cy="12.500" r="2.500"/><circle cx="15" cy="8.500" r="2.500"/><circle cx="30" cy="8.500" r="2.500"/><circle cx="39" cy="12.500" r="2.500"/><path class="l" d="M11.500 34c7-2 15-2 22 0M10.500 28.500c8-2.500 16-2.500 24 0"/>',
 k:'<path class="l" d="M22.500 5v9M18.500 8.500h8"/><path d="M11.500 39h22v-8c5-3 8-8 5.500-13-3-5-12-4-16.500 3.500C18 14 9 13 6 18c-2.500 5 .5 10 5.500 13z"/><path d="M22.500 24c-4-6-4-10.500 0-11 4 .5 4 5 0 11z"/><path class="l" d="M11.500 34.500c7-2 15-2 22 0M11.500 31c7-2 15-2 22 0"/>'};
const chess=(x,w)=>`<svg class="cp ${w?'w':'b'}" viewBox="0 0 45 45" aria-hidden="true">${CHP[x]}</svg>`;
const PIP=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
// Media ficha de dominó de 1x1; en vertical, los puntos se giran.
const half=(n,x,y,v)=>(PIP[n]||[]).map(k=>{const a=k%3,b=Math.floor(k/3);return `<circle cx="${(x+.24+(v?a:b)*.26).toFixed(2)}" cy="${(y+.24+(v?b:a)*.26).toFixed(2)}" r=".095"/>`}).join('');
const tile=(t,x,y,v,cls='')=>`<g class="dt ${cls}"><rect x="${x+.04}" y="${y+.04}" width="${v?.92:1.920}" height="${v?1.920:.92}" rx=".14"/><path d="${v?`M${x+.18} ${y+1}h.64`:`M${x+1} ${y+.18}v.64`}"/>${half(+t[0],x,y,v)}${half(+t[1],v?x:x+1,v?y+1:y,v)}</g>`;
const tileBtn=t=>`<svg viewBox="0 0 1 2" aria-hidden="true">${tile(t,0,0,1)}</svg>`;
const PIPS=[[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]],ROT=[[0,0],[-90,0],[0,-90],[0,90],[90,0],[0,180]];
const dieHtml=`<div class="die" id="jg-die" role="img" aria-label="Dado"><div class="cube">${PIPS.map(p=>`<div class="face">${p.map(n=>`<i style="grid-area:${Math.ceil(n/3)}/${(n-1)%3+1}"></i>`).join('')}</div>`).join('')}</div></div>`;
function setDie(g,n,spin){const c=document.querySelector('#jg-die .cube');if(!c||!(n>=1&&n<=6))return;if(spin)g.turns=(g.turns||0)+2;const [x,y]=ROT[n-1],t=(g.turns||0)*360;c.style.transform=`rotateX(${x+t}deg) rotateY(${y+t}deg)`;$('jg-die').setAttribute('aria-label',`Dado: ${n}`)}

/* ---------- Tableros ----------
   paint(E,c): pinta en E. c: {g,s,me,can,ui,send,again,fresh,end,n(i),flip}. me es el jugador que mira (-1 si solo mira). */
const cellName=i=>'abcdefgh'[i&7]+(8-(i>>3));
const order=(n,flip)=>flip?range(n,i=>n-1-i):range(n,i=>i);
// Desplazamiento de una ficha que llega de f a t, para animarla
const slide=(f,t,flip,fresh)=>{const m=flip?-1:1;return fresh&&f>=0?`class="mv" style="--dx:${((f&7)-(t&7))*m};--dy:${((f>>3)-(t>>3))*m}"`:''};
const bar=(...xs)=>{const t=xs.filter(Boolean).join(' ');return t};
const names=(c,l)=>l.map(i=>c.n(+i)).join(' y ');

const U={};
U.parchis={n:'Parchís',time:'30 min',d:'Saca tus fichas, come a los demás y llega a la meta.',col:(s,i)=>['#d9a400','#2a78c9','#c62f2f','#1f8a4c'][s?.col[i]??[0,2][i]??i],
  rules:['Cada jugador empieza con una ficha en la salida. Con un <b>5</b> sacas otra, y es obligatorio si puedes.','Con un <b>6</b> repites tirada, y cuenta 7 si no te quedan fichas en casa. Al tercer 6 seguido, la última ficha que moviste vuelve a casa.','Si caes sobre una ficha rival, te la comes y cuentas <b>20</b>. Al meter una ficha en la meta cuentas <b>10</b>. En las casillas con círculo no se come.','Dos fichas del mismo color en una casilla forman una <b>barrera</b> y nadie pasa. A la meta se llega con el número exacto.'],
  stat:(s,i)=>{const f=s.f[i],m=f.filter(p=>p===72).length,h=f.filter(p=>!p).length;return `${m} de ${f.length} en la meta${h?` · ${h} en casa`:''}`},
  note:(s,c)=>s.n.map(x=>{const [k,a,b]=x.split('.');return {tres:`Tercer 6 seguido de ${c.n(a)}: pierde el turno.`,nada:`${c.n(a)} no puede mover.`,come:`¡${c.n(a)} se come una ficha de ${c.n(b)}!`,meta:`¡${c.n(a)} mete una ficha!`,pierde:`${c.n(a)} no puede contar ${b}.`}[k]||''}).join(' '),
  hint:c=>c.s.ph==='roll'?c.s.d===6&&c.s.x?'Has sacado un 6: tira otra vez.':'Lanza el dado.':c.s.bo?`Cuenta ${c.s.n1} con una ficha.`:`Has sacado un ${c.s.d}${c.s.n1!==c.s.d?', que cuenta 7':''}. Elige la ficha que mueves.`,
  paint:paintPar};
U.ajedrez={n:'Ajedrez',time:'20 a 60 min',d:'El clásico, con todas sus reglas.',col:(s,i)=>['#f4efe4','#24211d'][i],
  rules:['Mueve primero el blanco. Toca una pieza y verás a dónde puede ir.','Están el <b>enroque</b> (mueve el rey dos casillas), la captura <b>al paso</b> y la <b>coronación</b> a la pieza que elijas.','Son tablas si el rey queda ahogado, si la posición se repite tres veces, tras 50 jugadas sin captura ni peón, o si no quedan piezas para dar mate.'],
  stat:(s,i)=>{const V={p:1,n:3,b:3,r:5,q:9},v=k=>[...s.b].reduce((a,x)=>a+(x!=='.'&&R.chW(x)===!k?V[x.toLowerCase()]||0:0),0),d=v(i)-v(1-i);return `${i?'Negras':'Blancas'}${d>0?` · ventaja de ${d}`:''}`},
  note:s=>s.b&&!R.chMoves(s).length?'':R.chCheck(s)?'¡Jaque!':'',hint:c=>c.ui.pr?'¿En qué pieza se convierte el peón?':'Elige una pieza y su destino.',
  paint(E,c){
    const {s,ui,flip}=c,mv=c.can?R.chMoves(s):[],chk=R.chCheck(s)?R.chKing(s.b,!s.t):-1,to=mv.filter(m=>m.f===ui.sel);
    E.innerHTML=`<div class="g8 b-aje">${order(64,flip).map(i=>{const x=s.b[i],w=x!=='.'&&R.chW(x),d=((i>>3)+i)&1,t=to.some(m=>m.t===i);
      return `<button data-i="${i}" class="${d?'dk':''} ${s.l.includes(i)?'last':''} ${ui.sel===i?'sel':''} ${t?x==='.'?'to':'to eat':''} ${i===chk?'chk':''}" aria-label="${cellName(i)}${x==='.'?'':', '+({p:'peón',n:'caballo',b:'alfil',r:'torre',q:'dama',k:'rey'})[x.toLowerCase()]+(w?' blanco':' negro')}">${x==='.'?'':`<span ${slide(s.l[1]===i?s.l[0]:-1,i,flip,c.fresh)}>${chess(x.toLowerCase(),w)}</span>`}</button>`}).join('')}</div>`;
    E.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{
      if(!c.can)return;const i=+b.dataset.i,o=to.filter(m=>m.t===i);
      if(o.length===1)return c.send({f:ui.sel,d:i});
      if(o.length){ui.pr=i;return c.again()}
      ui.pr=null;ui.sel=mv.some(m=>m.f===i)&&ui.sel!==i?i:null;c.again()});
    if(ui.pr!=null&&c.can){c.panel.innerHTML=`<div class="jg-pick">${['q','r','b','n'].map(p=>`<button data-pr="${p}" aria-label="${{q:'Dama',r:'Torre',b:'Alfil',n:'Caballo'}[p]}">${chess(p,!s.t)}</button>`).join('')}</div>`;
      c.panel.querySelectorAll('[data-pr]').forEach(b=>b.onclick=()=>c.send({f:ui.sel,d:ui.pr,p:b.dataset.pr}))}
  }};
U.damas={n:'Damas',time:'15 min',d:'Damas españolas: comer es obligatorio.',col:(s,i)=>['#f4efe4','#8f2323'][i],
  rules:['Los peones avanzan en diagonal, una casilla, y también comen solo hacia delante.','Si puedes comer, <b>tienes que hacerlo</b>, y siempre por donde te lleves más fichas. Si empatan, por donde haya más damas.','Un peón que llega al fondo se convierte en <b>dama</b>: se mueve a cualquier distancia y come en todas las direcciones.','Pierde quien se queda sin fichas o sin poder mover.'],
  stat:(s,i)=>{const l=[...s.b].filter(x=>R.damSide(x)===i),k=l.filter(R.damKing).length;return `${l.length} ${l.length===1?'ficha':'fichas'}${k?` · ${k} ${k===1?'dama':'damas'}`:''}`},
  note:()=>'',hint:c=>R.damMoves(c.s.b,c.s.t)[0]?.x.length?'Tienes que comer. Toca la ficha marcada.':'Elige una ficha y su destino.',
  paint(E,c){
    const {s,ui,flip}=c,all=c.can?R.damMoves(s.b,s.t):[],path=ui.path||[],fit=all.filter(m=>path.every((p,k)=>m.p[k]===p)),to=path.length?[...new Set(fit.map(m=>m.p[path.length]))]:[];
    const eat=all[0]?.x.length,here=path.length>1?path[path.length-1]:-1;
    E.innerHTML=`<div class="g8 b-dam">${order(64,flip).map(i=>{let x=s.b[i];if(here>=0){if(i===here)x=s.b[path[0]];else if(i===path[0])x='.'}const sd=R.damSide(x),d=((i>>3)+i)&1;
      return `<button data-i="${i}" ${d?'':'tabindex="-1"'} class="${d?'dk':''} ${s.l.includes(i)?'last':''} ${path.includes(i)?'sel':''} ${to.includes(i)?'to':''} ${eat&&!path.length&&all.some(m=>m.p[0]===i)?'must':''}" aria-label="${cellName(i)}${sd<0?'':sd?', roja':', blanca'}${R.damKing(x)?', dama':''}">${sd<0?'':`<span ${slide(s.l.length&&s.l[s.l.length-1]===i?s.l[s.l.length-2]:-1,i,flip,c.fresh)}><i class="man p${sd} ${R.damKing(x)?'king':''}">${R.damKing(x)?'<svg viewBox="0 0 24 24"><path d="M4 18h16l1.500-11-5.500 4-4-6-4 6-5.500-4z"/></svg>':''}</i></span>`}</button>`}).join('')}</div>`;
    E.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{
      if(!c.can)return;const i=+b.dataset.i;
      if(path.length){const n=fit.filter(m=>m.p[path.length]===i),l=fit.filter(m=>m.p[m.p.length-1]===i),o=n.length?n:l.length===1?l:[];
        if(o.length===1)return c.send({p:o[0].p});if(o.length){ui.path=[...path,i];return c.again()}}
      ui.path=all.some(m=>m.p[0]===i)&&!(path.length===1&&path[0]===i)?[i]:null;c.again()});
  }};
U.domino={n:'Dominó',time:'15 min',d:'Coloca tus fichas y no te quedes con puntos.',col:(s,i)=>s?.eq?['#2a78c9','#c62f2f'][i%2]:PCOL[i],
  rules:['Siete fichas por jugador. Abre la primera ronda quien tiene el doble más alto; después, el siguiente por turno.','Toca una ficha iluminada para jugarla. Con dos o tres jugadores, si no puedes, <b>robas</b> del montón; con cuatro, pasas.','Quien se queda sin fichas gana la ronda y suma los puntos que les quedan a sus rivales. Si se cierra la partida, gana la mano con menos puntos.','Con cuatro jugadores podéis ir por parejas: juegas con quien se sienta enfrente, o sea, dos turnos después.'],
  stat:(s,i)=>`${s.go?`${s.sc[R.side(s,i)]} puntos · `:''}${s.h[i].length} ${s.h[i].length===1?'ficha':'fichas'}`,
  note:(s,c)=>{const [k,...a]=s.n.split('.');return k==='pasa'?`${names(c,a)} ${a.length>1?'pasan':'pasa'}.`:k==='roba'?`${c.n(a[0])} roba una ficha.`:''},
  hint:c=>c.s.ph==='rd'?'Fin de la ronda.':c.ui.two!=null?'¿En qué extremo la pones?':R.domMoves(c.s,c.s.t).length?'Toca una de tus fichas iluminadas.':'No puedes jugar ninguna. Roba una ficha.',
  paint(E,c){
    const {s,me,ui}=c,mv=c.can&&s.ph==='play'?R.domMoves(s,me):[],T=snake(s.c),x0=Math.min(0,...T.map(t=>t.x)),x1=Math.max(12,...T.map(t=>t.x+(t.v?1:2))),y0=Math.min(-1,...T.map(t=>t.y)),y1=Math.max(3,...T.map(t=>t.y+(t.v?2:1))),e=R.ends(s);
    const hand=me>=0&&!c.end&&s.ph==='play'?s.h[me]:[];
    E.innerHTML=`<div class="b-dom"><svg class="chain" viewBox="${x0-.4} ${y0-.4} ${x1-x0+.8} ${y1-y0+.8}" role="img" aria-label="${s.c.length?`Fichas en la mesa. Extremos: ${e[0]} y ${e[1]}`:'Mesa vacía'}">${T.map((t,k)=>tile(t.t,t.x,t.y,t.v,k===s.l?'last':'')).join('')}</svg>
      ${s.np<4?`<p class="pile">Montón: ${s.p.length} ${s.p.length===1?'ficha':'fichas'}</p>`:''}
      ${me>=0&&s.ph==='play'?`<div class="jhand" aria-label="Tus fichas">${hand.map((t,k)=>`<button data-i="${k}" ${mv.some(m=>m.i===k)?'':'disabled'} class="${ui.two===k?'sel':''}" aria-label="Ficha ${t[0]} ${t[1]}">${tileBtn(t)}</button>`).join('')}</div>`:''}</div>`;
    E.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const k=+b.dataset.i,o=mv.filter(m=>m.i===k);if(o.length===1||e&&e[0]===e[1])return c.send({t:'p',i:k,e:o[o.length-1].e});ui.two=ui.two===k?null:k;c.again()});
    const P=c.panel;
    if(ui.two!=null&&c.can&&s.ph==='play'){P.innerHTML=`<div class="jg-row">${[0,1].map(k=>`<button class="mj-btn" data-e="${k}">Junto al ${e[k]} (${k?'final':'principio'})</button>`).join('')}</div>`;P.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>c.send({t:'p',i:ui.two,e:+b.dataset.e}))}
    else if(c.can&&s.ph==='play'&&!mv.length&&s.p.length){P.innerHTML='<button class="mj-btn big2" id="jg-dr">Robar una ficha</button>';$('jg-dr').onclick=()=>c.send({t:'dr'})}
    if(s.ph==='rd'){
      const sd=k=>range(s.np,i=>i).filter(i=>R.side(s,i)===k),w=s.rw;
      P.innerHTML=`<div class="mj-card"><h3>${w<0?'Cierre con empate: nadie puntúa':`${esc(names(c,sd(w)))} ${sd(w).length>1?'ganan':'gana'} la ronda`}</h3><p class="mj-sub">${s.n==='cierre'?'La partida se ha cerrado: nadie puede jugar.':''} ${w>=0?`Suma ${s.rp} puntos.`:''}</p>
        ${s.h.map((h,i)=>h.length?`<p class="left"><b>${esc(c.n(i))}</b> <small>${h.reduce((a,t)=>a+R.pips(t),0)} puntos</small><span>${h.map(tileBtn).join('')}</span></p>`:'').join('')}
        ${!c.end&&c.can?'<button class="mj-btn big2" id="jg-nx">Siguiente ronda</button>':''}</div>`;
      if($('jg-nx'))$('jg-nx').onclick=()=>c.send({t:'next'})}
  }};
// Cadena en zigzag: filas de 12 de ancho; la ficha del extremo gira y la fila siguiente va al revés.
function snake(ch){
  const W=12,out=[];let x=0,y=0,d=1,turn=0; // x: borde libre en el sentido de avance
  const flip=t=>t[1]+t[0];
  ch.forEach(t=>{
    const dbl=t[0]===t[1];
    if(turn){ // primera ficha tras el giro: tumbada bajo la ficha vertical
      d=-d;x=turn.x+(d<0?1:0);y+=2;turn=0;
      out.push({t:d>0?t:flip(t),x:d>0?x:x-2,y,v:0});x+=2*d;return}
    const room=d>0?W-x:x;
    if(dbl){out.push({t,x:d>0?x:x-1,y:y-.5,v:1});x+=d;return}
    if(room>=3){out.push({t:d>0?t:flip(t),x:d>0?x:x-2,y,v:0});x+=2*d;return}
    const X=d>0?x:x-1;out.push({t,x:X,y,v:1});turn={x:X};
  });
  return out;
}
U.flota={n:'Hundir la flota',time:'15 min',d:'Coloca tus barcos y encuentra los del rival.',col:(s,i)=>['#2a78c9','#c62f2f'][i],
  rules:['Cada uno coloca diez barcos: uno de 4 casillas, dos de 3, tres de 2 y cuatro de 1. No pueden tocarse, ni en diagonal.','Dispara a una casilla del rival. Si <b>tocas o hundes</b>, disparas otra vez; si es agua, pasa el turno.','Al hundir un barco, las casillas de alrededor se marcan solas como agua.','Gana quien hunde toda la flota.'],
  stat:(s,i)=>s.ph==='put'?s.f[i].length?'Flota lista':'Colocando la flota':`${s.f[i].filter(b=>R.cells(b).some(p=>s.m[i][p]!=='h')).length} barcos a flote`,
  note:(s,c)=>{const [k,a]=s.n.split('.');return {agua:`${c.n(a)}: agua.`,tocado:`${c.n(a)}: ¡tocado!`,hundido:`${c.n(a)}: ¡tocado y hundido!`}[k]||''},
  hint:c=>c.s.ph==='put'?'Coloca tu flota.':'Elige dónde disparar.',
  paint(E,c){
    const {s,me,ui}=c,sea=(k,o)=>{const own={};(o.f||[]).forEach((b,j)=>R.inside(b)&&R.cells(b).forEach(p=>own[p]=j));
      return `<div class="sea ${o.cls||''}">${range(100,i=>{const m=s.m[k][i],j=own[i];return `<button data-i="${i}" ${o.on&&m==='.'||o.put?'':'disabled'} class="${j!=null?'ship':''} ${o.bad?.includes(j)?'bad':''} ${j!=null&&o.sel===j?'sel':''} m-${m==='.'?'x':m} ${o.last&&s.l===i?'last':''}" aria-label="${'ABCDEFGHIJ'[Math.floor(i/10)]}${i%10+1}${{a:', agua',t:', tocado',h:', hundido'}[m]||''}"></button>`}).join('')}</div>`};
    if(s.ph==='put'){
      if(me<0||s.f[me].length){E.innerHTML=`<div class="b-flo"><p class="cap2">${me<0?'Los jugadores están colocando su flota.':'Tu flota está lista. Esperando a tu rival.'}</p>${me<0?'':sea(me,{f:s.f[me]})}</div>`;return}
      const f=ui.f??=R.fleet(),bad=R.fleetBad(f);
      E.innerHTML=`<div class="b-flo"><p class="cap2">Toca un barco y luego la casilla a la que va. Si lo tocas dos veces, gira.</p>${sea(me,{f,bad,sel:ui.sel,put:1})}</div>`;
      c.panel.innerHTML=`<div class="jg-row"><button class="mj-btn alt" id="jg-mix">Barajar</button><button class="mj-btn" id="jg-ok" ${bad.length?'disabled':''}>Flota lista</button></div>${bad.length?'<p class="mj-sub" style="margin-top:10px">Los barcos en rojo se tocan. Sepáralos para continuar.</p>':''}`;
      const fitIn=b=>[Math.min(b[0],b[3]?10-b[2]:9),Math.min(b[1],b[3]?9:10-b[2]),b[2],b[3]];
      $('jg-mix').onclick=()=>{ui.f=R.fleet();ui.sel=null;c.again()};$('jg-ok').onclick=()=>c.send({f:ui.f});
      E.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,j=f.findIndex(x=>R.cells(x).includes(i));
        if(j>=0&&j===ui.sel)f[j]=fitIn([f[j][0],f[j][1],f[j][2],1-f[j][3]]);else if(j>=0)ui.sel=j;
        else if(ui.sel!=null)f[ui.sel]=fitIn([Math.floor(i/10),i%10,f[ui.sel][2],f[ui.sel][3]]);c.again()});
      return}
    // Del rival solo se enseñan los barcos hundidos hasta que acaba la partida.
    const v=me<0?0:me,e=1-v,sunk=k=>c.end?s.f[k]:s.f[k].filter(b=>R.cells(b).every(p=>s.m[k][p]==='h'));
    E.innerHTML=`<div class="b-flo two"><div><p class="cap2">Aguas de ${esc(c.n(e))}</p>${sea(e,{f:sunk(e),on:c.can,last:s.n.endsWith('.'+v),cls:c.can?'aim':''})}</div><div><p class="cap2">${me<0?`Aguas de ${esc(c.n(v))}`:'Tu flota'}</p>${sea(v,{f:me<0?sunk(v):s.f[v],last:s.n.endsWith('.'+e),cls:'small'})}</div></div>`;
    E.querySelectorAll('.aim [data-i]:not(:disabled)').forEach(b=>b.onclick=()=>c.send({i:+b.dataset.i}));
  }};
U.cuatro={n:'Cuatro en raya',time:'5 min',d:'Alinea cuatro fichas antes que tu rival.',col:(s,i)=>['#d8332f','#e9b000'][i],
  rules:['Por turnos, cada uno deja caer una ficha en una columna.','Gana quien pone cuatro seguidas en horizontal, vertical o diagonal.'],
  stat:(s,i)=>i?'Amarillas':'Rojas',note:()=>'',hint:()=>'Elige una columna.',
  paint(E,c){
    const {s}=c,w=R.line4(s.b)||[];
    E.innerHTML=`<div class="b-cua">${range(7,x=>{const full=s.b[x]!=='.';return `<button class="colu" data-c="${x}" ${c.can&&!full?'':'disabled'} aria-label="Columna ${x+1}">${range(6,y=>{const i=y*7+x,v=s.b[i];return `<span class="h"><i class="${v==='.'?'':'d'+v} ${w.includes(i)?'win':''} ${c.fresh&&s.l===i?'fall':''}" style="--y:${y+1}"></i></span>`}).join('')}</button>`}).join('')}</div>`;
    E.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>c.send({c:+b.dataset.c}))}};
U.reversi={n:'Reversi',time:'15 min',d:'Encierra las fichas rivales para volverlas tuyas.',col:(s,i)=>['#1b1b1b','#fbfaf5'][i],
  rules:['Coloca una ficha de modo que encierre fichas rivales en línea recta, entre la nueva y otra tuya. Todas las encerradas cambian a tu color.','Las casillas con un punto son las posibles. Si no tienes ninguna, pierdes el turno.','Cuando nadie puede jugar, gana quien tiene más fichas. Las esquinas nunca cambian de color.'],
  stat:(s,i)=>`${R.count(s.b,String(i))} fichas ${i?'blancas':'negras'}`,note:(s,c)=>s.n?`${c.n(s.n.split('.')[1])} no puede jugar y pasa.`:'',hint:()=>'Elige una casilla con punto.',
  paint(E,c){
    const {s}=c,mv=c.can?R.revMoves(s.b,s.t):[];
    E.innerHTML=`<div class="g8 b-rev">${range(64,i=>{const x=s.b[i],ok=mv.includes(i);return `<button data-i="${i}" ${ok?'':'disabled'} class="${ok?'to':''} ${s.l===i?'last':''}" aria-label="${cellName(i)}${x==='.'?'':x==='0'?', negra':', blanca'}">${x==='.'?'':`<i class="disc d${x} ${c.fresh&&s.f.includes(i)?'turn':''}"></i>`}</button>`}).join('')}</div>`;
    E.querySelectorAll('.to').forEach(b=>b.onclick=()=>c.send({i:+b.dataset.i}))}};
/* Última carta: cuatro colores, cada uno con su forma para distinguirlos sin depender del color. */
const UC={r:['#c8352f','rojo','<circle cx="0" cy="0" r="5"/>'],a:['#e0a100','amarillo','<path d="M0-6L6 5H-6z"/>'],v:['#1f8a4c','verde','<path d="M-5-5h10v10h-10z"/>'],z:['#2468b4','azul','<path d="M0-7L6 0L0 7L-6 0z"/>'],n:['#2b2733','comodín','']};
const UV={S:'<circle r="15"/><path d="M-10.600 10.600L10.600-10.600"/>',R:'<path d="M-14 4v-5a8 8 0 0 1 8-8h16M4-16l7 7-7 7M14-4v5a8 8 0 0 1-8 8H-10M-4 16l-7-7 7-7"/>'};
const UN={S:'salta el turno',R:'cambia el sentido',D:'roba dos',W:'cambia el color',F:'cambia el color y roba cuatro'};
const uName=k=>k[0]==='n'?`Comodín, ${UN[k[1]]}`:`${UN[k[1]]||k[1]} ${UC[k[0]][1]}`;
function uCard(k,col){
  const [c,v]=k,T=UC[c]||UC.n,big=v==='D'?'+2':v==='F'?'+4':v,small=UV[v]?'':v==='W'?'':big,f=col&&c==='n'?UC[col][0]:null;
  const four=['r','a','v','z'].map((q,i)=>`<rect x="${i%2?1:-19}" y="${i>1?1:-19}" width="18" height="18" rx="4" fill="${UC[q][0]}"/>`).join('');
  return `<svg class="uc" viewBox="0 0 64 96" aria-hidden="true"><rect x="1" y="1" width="62" height="94" rx="9" fill="#fffdf6" stroke="#0003"/><rect x="5" y="5" width="54" height="86" rx="6" fill="${T[0]}"/>${f?`<rect x="5" y="5" width="54" height="86" rx="6" fill="none" stroke="${f}" stroke-width="7"/>`:''}
   <g transform="translate(32 ${c==='n'&&v==='F'?38:48})">${c==='n'?four:UV[v]?`<g fill="none" stroke="#fffdf6" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round">${UV[v]}</g>`:`<text y="14" text-anchor="middle" font-size="${big.length>1?34:42}" fill="#fffdf6">${big}</text>`}</g>
   ${v==='F'?'<text x="32" y="82" text-anchor="middle" font-size="22" fill="#fffdf6">+4</text>':''}
   ${c==='n'?'':`<g fill="#fffdf6"><g transform="translate(15 16)">${T[2]}</g><g transform="translate(49 80)">${T[2]}</g>${small?`<text x="49" y="21" text-anchor="middle" font-size="14">${small}</text>`:''}</g>`}</svg>`}
const uBack='<svg class="uc" viewBox="0 0 64 96" aria-hidden="true"><rect x="1" y="1" width="62" height="94" rx="9" fill="#fffdf6" stroke="#0003"/><rect x="5" y="5" width="54" height="86" rx="6" fill="#16382a"/><g transform="translate(32 48) scale(1.700)" fill="none" stroke="#f4efe4" stroke-width="1.500"><circle r="13"/><path d="M0-13V13M-11.300-6.500L11.300 6.500M-11.300 6.500L11.300-6.500"/></g></svg>';
U.ultima={n:'Última carta',time:'10 min',d:'Cartas de colores: quédate sin ninguna antes que nadie.',col:(s,i)=>PCOL[i],
  rules:['Siete cartas por jugador. Juega una que coincida con la de la mesa en <b>color, número o símbolo</b>. Si no tienes, roba una.','<b>Salta</b>: el siguiente pierde el turno. <b>Flechas</b>: cambia el sentido (con dos jugadores, el rival pierde el turno). <b>+2</b>: el siguiente roba dos y pierde el turno.','<b>Comodín</b>: eliges el color. <b>Comodín +4</b>: además, el siguiente roba cuatro y pierde el turno.','Si las cartas de robar se acumulan, puedes responder a un +2 con otro +2 o con un +4, y a un +4 con otro +4.','Al jugar tu penúltima carta, pulsa antes <b>«¡Última!»</b>. Si se te olvida, robas dos. Gana quien se queda sin cartas.'],
  stat:(s,i)=>s.h[i].length===1?'¡Última carta!':`${s.h[i].length} cartas`,
  note:(s,c)=>s.n.map(x=>{const [k,a,b]=x.split('.'),A=c.n(a);return {roba:+b===1?`${A} roba una carta.`:+b?`${A} roba ${b} cartas.`:`${A} pasa: no quedan cartas.`,pasa:`${A} pasa.`,ultima:`${A}: ¡última carta!`,olvido:`A ${A} se le olvida decir «¡Última!» y roba dos.`,salta:`${A} pierde el turno.`,castigo:`${A} roba ${b} y pierde el turno.`,sentido:'Cambia el sentido.'}[k]||''}).join(' '),
  hint:c=>{const s=c.s,m=R.uniMoves(s,s.t).length;return c.ui.w!=null?'Elige el color.':s.dw>=0?'Puedes jugar la carta que has robado o pasar.':s.ac?m?`Responde con otra carta de robar o roba ${s.ac}.`:`Te toca robar ${s.ac}.`:m?'Juega una carta iluminada o roba.':'No puedes jugar ninguna. Roba una carta.'},
  paint(E,c){
    const {s,me,ui}=c,mv=c.can?R.uniMoves(s,me):[],C=UC[s.c]||UC.r,h=me>=0?s.h[me].map((k,i)=>[k,i]).sort((a,b)=>'ravzn'.indexOf(a[0][0])-'ravzn'.indexOf(b[0][0])||(a[0]<b[0]?-1:a[0]>b[0]?1:0)):[],dr=c.can&&s.dw<0;
    E.innerHTML=`<div class="b-ult" style="--k:${C[0]}"><div class="jtab"><button id="jg-dr" ${dr?'':'disabled'} aria-label="Robar">${uBack}<span>${dr?`Robar ${s.ac||''}`:`${s.p.length} cartas`}</span></button>
      <div class="jtop ${c.fresh?'new':''}">${uCard(s.x,s.c)}<span>Color: ${C[1]}</span></div><div class="sen" aria-label="Sentido"><svg viewBox="-14 -14 28 28" ${s.d<0?'style="transform:scaleX(-1)"':''}><path d="M-9-4A10 10 0 0 1 9-4M9-10v6h-6M9 4A10 10 0 0 1-9 4M-9 10V4h6"/></svg>${s.ac?`<b>+${s.ac}</b>`:''}</div></div>
      ${me>=0&&!c.end?`<div class="jhand" aria-label="Tus cartas">${h.map(([k,i])=>`<button data-i="${i}" ${mv.includes(i)?'':'disabled'} class="${ui.w===i?'sel':''} ${c.can?'':'wait'}" aria-label="${uName(k)}">${uCard(k)}</button>`).join('')}</div>`:''}</div>`;
    const P=c.panel,out=(i,col)=>{const a={t:'p',i,u:ui.u?1:0};if(col)a.c=col;c.send(a)};
    $('jg-dr').onclick=()=>c.send({t:'dr'});
    E.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(s.h[me][i][0]==='n'){ui.w=ui.w===i?null:i;c.again()}else out(i)});
    if(!c.can)return;
    P.innerHTML=(ui.w!=null?`<div class="jg-col">${['r','a','v','z'].map(k=>`<button data-c="${k}" style="background:${UC[k][0]}"><svg viewBox="-8 -8 16 16" fill="#fffdf6" aria-hidden="true">${UC[k][2]}</svg>${UC[k][1][0].toUpperCase()+UC[k][1].slice(1)}</button>`).join('')}</div>`:'')
      +(s.h[me].length===2&&mv.length?`<button class="mj-btn big2 ult" id="jg-ul" aria-pressed="${!!ui.u}">${ui.u?'¡Última! dicho: juega tu carta':'¡Última!'}</button>`:'')+(s.dw>=0?'<button class="mj-btn alt" id="jg-ps" style="width:100%">Pasar</button>':'');
    P.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>out(ui.w,b.dataset.c));
    if($('jg-ul'))$('jg-ul').onclick=()=>{ui.u=!ui.u;c.again()};if($('jg-ps'))$('jg-ps').onclick=()=>c.send({t:'ps'});
  }};
const ANI={abeja:'Abeja',arana:'Araña',avestruz:'Avestruz','ballena-azul':'Ballena azul',camaleon:'Camaleón','camello-bactriano':'Camello bactriano',castor:'Castor',colibri:'Colibrí',dromedario:'Dromedario',elefante:'Elefante','estrella-mar':'Estrella de mar',flamenco:'Flamenco',guepardo:'Guepardo',jirafa:'Jirafa',kiwi:'Kiwi',koala:'Koala','lince-iberico':'Lince ibérico','mariposa-monarca':'Mariposa monarca',murcielago:'Murciélago',narval:'Narval',ornitorrinco:'Ornitorrinco','oso-hormiguero':'Oso hormiguero','oso-polar':'Oso polar',panda:'Panda',perezoso:'Perezoso',pinguino:'Pingüino',pulpo:'Pulpo',rana:'Rana','tiburon-ballena':'Tiburón ballena',tigre:'Tigre',tortuga:'Tortuga'};
const hasPhoto=m=>illHtml(m.id).includes('<img');
const SETS={ani:Object.keys(ANI).map(k=>['ani-'+k,ANI[k]]),mon:MON.filter(hasPhoto).map(m=>[m.id,m.nombre]),cua:CUA.filter(hasPhoto).map(m=>[m.id,m.nombre])};
U.parejas={n:'Parejas',time:'10 min',d:'Memoria con animales, cuadros o monumentos.',col:(s,i)=>PCOL[i],
  rules:['Levanta dos cartas. Si son iguales, te las quedas y sigues jugando.','Si son distintas, pasa el turno. Quedan a la vista hasta que el siguiente jugador levante una carta.','Gana quien reúne más parejas.'],
  stat:(s,i)=>`${s.sc[i]} ${s.sc[i]===1?'pareja':'parejas'}`,
  note:(s,c)=>{const [k,a]=s.n.split('.');return k==='pareja'?`¡${c.n(a)} encuentra una pareja!`:k==='falla'?`${c.n(a)} no ha encontrado pareja.`:''},
  hint:c=>c.s.u.length===1?'Busca su pareja.':'Levanta una carta.',
  paint(E,c){
    const {s}=c,set=SETS[s.set]||SETS.ani,key=s.d.join();
    if(E.dataset.k!==key||!E.firstChild){E.dataset.k=key;const n=s.d.length;
      E.innerHTML=`<div class="b-par n${n}">${s.d.map((_,i)=>`<button class="card" data-i="${i}"><span class="in"><span class="bk"></span><span class="fr"></span></span></button>`).join('')}</div><p class="mj-sub" id="jg-cap" style="text-align:center;min-height:1.6em;margin-top:10px"></p>${s.set==='ani'?'':credList([...new Set(s.d)].map(d=>set[d]).filter(Boolean))}`}
    E.querySelectorAll('.card').forEach(b=>{const i=+b.dataset.i,own=s.o[i],up=own>=0||s.u.includes(i),it=set[s.d[i]]||['',''],F=b.querySelector('.fr');
      if(up&&!F.firstChild)F.innerHTML=illHtml(it[0]);
      b.classList.toggle('up',up);b.classList.toggle('own',own>=0);b.style.setProperty('--o',own>=0?PCOL[own]:'transparent');
      b.disabled=!c.can||own>=0||s.u.length===1&&up;b.setAttribute('aria-label',up?it[1]:`Carta ${i+1}, boca abajo`);b.onclick=()=>c.send({i})});
    const l=s.u.length?s.u:[];$('jg-cap').textContent=[...new Set(l.map(i=>set[s.d[i]]?.[1]))].join(' · ')}};

/* Parchís: tablero en cruz de 22x22. Se definen las casillas del brazo de abajo y se gira para los demás. */
const turn90=([x,y],n)=>{for(;n>0;n--)[x,y]=[y,22-x];return [x,y]};
const parXY=q=>{ // centro de la casilla q (1 a 68) y si es horizontal
  const k=q-1,arm=Math.floor(k/17),i=k%17+1;
  return i<=8?[...turn90([13,22.5-i],arm),arm]:i===17?[...turn90([11,21.5],arm+1),arm+1]:[...turn90([9,14.5+i-9],arm+1),arm+1]};
const PCO=['#e9b000','#2a78c9','#d0342c','#2e9e5b'];
const parPos=(col,p,k)=>{
  if(!p){const [x,y]=turn90([18.5,18.5],col),o=[[-1.4,-1.4],[1.4,-1.4],[-1.4,1.4],[1.4,1.4]][k];return [x+o[0],y+o[1]]}
  if(p===72)return turn90([[10.2,13],[11.8,13],[11,12.200],[11,13.300]][k],col);
  return p<=64?parXY(R.parSq(col,p)).slice(0,2):turn90([11,21.5-(p-64)],col)};
const parBoard=(()=>{
  const rect=(x,y,a,f,extra='')=>{const w=a%2?1:2,h=a%2?2:1;return `<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" style="fill:${f}" ${extra}/>`};
  let o='';
  for(let c=0;c<4;c++){const [x,y]=turn90([18,18],c);o+=`<rect x="${x-3.900}" y="${y-3.900}" width="7.800" height="7.800" rx="1" style="fill:${PCO[c]}"/><circle cx="${x+(x>11?.5:-.5)}" cy="${y+(y>11?.5:-.5)}" r="2.900" fill="#fffdf8"/>`}
  for(let q=1;q<=68;q++){const [x,y,a]=parXY(q),s=R.SAL.indexOf(q);o+=rect(x,y,a,s>=0?PCO[s]:'#fffdf8')+(R.SEG.includes(q)?`<circle cx="${x}" cy="${y}" r=".4" fill="${s>=0?'#fff8':'#0002'}" stroke="#0005" stroke-width=".06"/>`:'')+`<text x="${x}" y="${y+.16}" text-anchor="middle">${q}</text>`}
  for(let c=0;c<4;c++){for(let k=1;k<8;k++){const [x,y]=turn90([11,21.5-k],c);o+=rect(x,y,c,PCO[c])}
    const P=[[8,14],[14,14],[11,11]].map(p=>turn90(p,c).join());o+=`<polygon points="${P.join(' ')}" style="fill:${PCO[c]}"/>`}
  return o})();
function paintPar(E,c){
  const {s,g}=c;
  if(!E.querySelector('.b-pch')){E.innerHTML=`<svg class="b-pch" viewBox="-.3 -.3 22.600 22.600" role="group" aria-label="Tablero de parchís"><rect x="-.3" y="-.3" width="22.600" height="22.600" rx=".8" fill="#5b3a1e"/>${parBoard}<g id="jg-pcs"></g></svg>`}
  const mv=c.can&&s.ph==='mv'&&!c.busy?R.parMoves(s):[],at=g.pos||s.f,grp={};
  s.f.forEach((f,i)=>f.forEach((_,k)=>{const p=at[i][k],key=p&&p<72?parPos(s.col[i],p,k).join():'x'+i+'.'+k;(grp[key]??=[]).push([i,k])}));
  const L=$('jg-pcs');
  // Las fichas se conservan entre pinturas para que se deslicen.
  s.f.forEach((f,i)=>f.forEach((_,k)=>{
    let e=L.querySelector(`[data-p="${i}.${k}"]`);if(!e){e=document.createElementNS('http://www.w3.org/2000/svg','g');e.dataset.p=i+'.'+k;e.innerHTML='<circle class="hit" r="1.050"/><circle class="pz" r=".62"/><circle class="tp" r=".3"/>';e.querySelector('.pz').style.fill=PCO[s.col[i]];L.append(e)}
    const p=at[i][k],[x,y]=parPos(s.col[i],p,k),key=p&&p<72?[x,y].join():'x'+i+'.'+k,G0=grp[key],j=G0.findIndex(q=>q[0]===i&&q[1]===k),n=G0.length;
    // Dos fichas en una casilla se ponen a los lados, según hacia dónde mira la casilla.
    const horiz=p&&p<=64?parXY(R.parSq(s.col[i],p))[2]%2===0:s.col[i]%2===0,d=n>1?(j-(n-1)/2)*1.050:0;
    e.style.transform=`translate(${x+(horiz?d:0)}px,${y+(horiz?0:d)}px)`;
    const ok=i===s.t&&(mv.includes(k)||mv.some(m=>s.f[i][m]===s.f[i][k]&&s.f[i][k]));e.classList.toggle('go',ok);if(ok)L.append(e);
    e.onclick=ok?()=>c.send({t:'mv',i:mv.find(m=>s.f[i][m]===s.f[i][k])}):null}));
  if(c.busy)return;
  setDie(g,s.d||6,false);
  if(c.can&&s.ph==='roll'){c.panel.innerHTML='<button class="mj-btn big2" id="jg-roll">Lanzar el dado</button>';$('jg-roll').onclick=()=>c.send({t:'roll'})}
  else if(mv.length){
    const where=p=>!p?'En casa':p===72?'la meta':p>64?`el pasillo, a ${72-p} de la meta`:`la casilla ${R.parSq(s.col[s.t],p)}`;
    c.panel.innerHTML=`<div class="mj-moves">${mv.map(k=>{const p=s.f[s.t][k],t=p?p+s.n1:1;return `<button data-k="${k}"><span class="sw" style="--c:${PCO[s.col[s.t]]};border-radius:50%"></span><span>${p?`De ${where(p)} a ${where(t)}`:'Sacar una ficha de casa'}</span></button>`}).join('')}</div>`;
    c.panel.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>c.send({t:'mv',i:+b.dataset.k}))}
}
// Dado y recorrido de las fichas antes de pintar el estado nuevo
async function animPar(g,c){
  const s=c.s,old=g.pos;if(!old||calm.matches||!s.mv.length&&g.lastD===undefined){return}
  if(s.x!==g.lastX||s.ph==='mv'&&!s.bo&&!s.mv.length||s.n.some(x=>/^(nada|tres)/.test(x))&&!s.mv.some(m=>m[3]>0)){if(!s.mv.some(m=>m[3]>0)){setDie(g,s.d,true);await wait(850)}}
  for(const [i,k,f,t] of s.mv){if(old[i]?.[k]!==f)continue;
    if(t>f)for(let p=f+1;p<=t;p++){old[i][k]=p;c.busy=1;paintPar($('jg-board'),c);await wait(t-f>8?80:150)}
    else{old[i][k]=t;c.busy=1;paintPar($('jg-board'),c);await wait(350)}}
}

/* ---------- Miniaturas ---------- */
const th=(bg,x)=>`<svg viewBox="0 0 160 100" aria-hidden="true"><rect width="160" height="100" fill="${bg}"/>${x}</svg>`;
const sq8=(a,b,n=5)=>range(n*8,i=>((i>>3)+i)&1?`<rect x="${(i&7)*20}" y="${(i>>3)*20}" width="20" height="20" fill="${b}"/>`:'').join('')||a;
const dot=(x,y,r,f,s='#0004')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="2"/>`;
const piece=(k,w,x,y,z)=>`<svg x="${x}" y="${y}" width="${z}" height="${z}" class="cp ${w?'w':'b'}" viewBox="0 0 45 45">${CHP[k]}</svg>`;
const TH={
  parchis:th('#5b3a1e',`<g class="pt" transform="translate(80 50) scale(6.600) translate(-11 -11)">${parBoard}</g>${dot(66,30,6,'#e9b000','#fff')}${dot(103,70,6,'#d0342c','#fff')}${dot(52,58,6,'#2a78c9','#fff')}`),
  ajedrez:th('#e9d9b6',sq8('','#8a5d3b')+piece('n',1,14,18,66)+piece('q',0,82,18,66)),
  damas:th('#f0dfc0',sq8('','#4d6b58')+[[30,10],[70,10],[110,10],[50,30]].map(p=>dot(...p,8,'#b3302c')).join('')+[[50,70],[90,70],[30,90],[70,90],[110,90],[150,90]].map(p=>dot(...p,8,'#fbf4e4')).join('')),
  domino:th('#1f4d3a',`<g transform="translate(14 38) scale(22)">${tile('62',0,0,0)}${tile('22',2,-.5,1)}${tile('25',3,0,0)}${tile('55',5,-.5,1)}</g>`),
  flota:th('#1c5f8c',`<g stroke="#ffffff30">${range(7,i=>`<path d="M${i*20+20} 0v100"/>`).join('')}${range(4,i=>`<path d="M0 ${i*20+20}h160"/>`).join('')}</g><rect x="23" y="43" width="74" height="14" rx="7" fill="#cfd8dd"/><rect x="123" y="23" width="14" height="54" rx="7" fill="#cfd8dd"/><path d="M45 45l10 10m0-10l-10 10M65 45l10 10m0-10l-10 10" stroke="#d8332f" stroke-width="4" stroke-linecap="round"/>${dot(70,90,4,'#fff','none')}${dot(110,10,4,'#fff','none')}`),
  cuatro:th('#1f5fae',range(28,i=>{const x=i%7,y=i>>2&&Math.floor(i/7),v={21:'r',22:'a',23:'r',24:'a',25:'r',15:'r',16:'a',17:'r',9:'r',10:'a',3:'r'}[i];return dot(22+x*19.500,14+y*24,8.500,v==='r'?'#e2423d':v==='a'?'#f4c21f':'#0d3a70','none')}).join('')),
  reversi:th('#1c6b45',`<g stroke="#0d4329" stroke-width="1.500">${range(7,i=>`<path d="M${i*20+20} 0v100"/>`).join('')}${range(4,i=>`<path d="M0 ${i*20+20}h160"/>`).join('')}</g>`+[[70,50,1],[90,50,0],[70,70,0],[90,30,1],[50,30,0],[110,50,0],[90,70,1],[70,30,1],[50,50,1]].map(([x,y,k])=>dot(x,y,8,k?'#fbfaf5':'#1b1b1b')).join('')),
  ultima:th('#7b3148',['r7','aR','vD','nW'].map((k,i)=>`<g transform="translate(${22+i*31} ${i===0||i===3?20:13}) rotate(${(i-1.5)*9} 20 30) scale(.68)">${uCard(k).replace('<svg','<svg width="64" height="96"')}</g>`).join('')),
  parejas:()=>`<span class="thp">${['ani-tigre','','ani-flamenco','','ani-tigre','ani-rana'].map(k=>k?`<i>${illHtml(k)}</i>`:'<i class="bk"></i>').join('')}</span>`
};
const thumb=id=>`<span class="th">${typeof TH[id]==='function'?TH[id]():TH[id]}</span>`;
const REASON={linea:'Cuatro en raya.',lleno:'El tablero está lleno.',fichas:'Nadie puede jugar más: se cuentan las fichas.',sinmov:'El rival no puede mover.',sinfichas:'El rival se queda sin fichas.',repite:'La posición se ha repetido tres veces.',cincuenta:'Demasiadas jugadas sin capturas.',mate:'Jaque mate.',ahogado:'Rey ahogado.',material:'No quedan piezas para dar mate.',flota:'Toda la flota rival está hundida.',puntos:'Llega a los puntos acordados.',cierre:'La ronda se ha cerrado.',domino:'Se queda sin fichas.',casa:'Todas sus fichas están en la meta.',parejas:'Ya no quedan cartas.',cartas:'Se queda sin cartas.',mazo:'No quedan cartas que robar: gana quien tiene menos.',rinde:'El rival se rinde.',acuerdo:'Tablas de común acuerdo.'};
if(window.CARTAS){const x=window.CARTAS({R,esc,range,names,CHP,PCOL,th});Object.assign(U,x.U);Object.assign(TH,x.TH);Object.assign(REASON,x.REASON);
  for(const M of [window.GRUPO,window.CRUCE,window.ISLA,window.UNIC,window.LINEA,window.HISTORIA,window.MUSICA,window.BURRADA,window.PERSONAJE,window.BITS,window.GARABATO,window.BLOC,window.MIMICA,window.FIESTA,window.OLIMPIA,window.KARTS,window.MANCHAS])if(M){const y=M({R,esc,range,names,PCOL,th,...x.H});Object.assign(U,y.U);Object.assign(TH,y.TH);Object.assign(REASON,y.REASON)}}
const IDS=Object.keys(U),GRP=[['Juegos de cartas',['ultima','unic','brisca','mus','chinchon','escoba','tute','cinquillo','mentiroso','burro','siete','poker','blackjack'].filter(k=>U[k])]];GRP.unshift(['Juegos de mesa',IDS.filter(k=>!GRP[0][1].includes(k)&&!U[k].grupo)]);
if(IDS.some(k=>U[k].grupo))GRP.unshift(['Juegos de grupo',IDS.filter(k=>U[k].grupo&&k!=='fiesta'&&k!=='olimpia'&&k!=='karts'&&k!=='manchas')]);
if(U.fiesta)GRP.unshift(['Party, carreras y pintura',['manchas','fiesta','olimpia','karts'].filter(k=>U[k])]);
const fit=(id,n)=>Math.min(n,RULES[id].fit?RULES[id].fit(n):RULES[id].max);
const players=id=>{const g=RULES[id];return g.seats?`${g.seats} jugadores`:g.min===g.max?'2 jugadores':`${g.min} a ${g.max} jugadores`};
const defaults=id=>Object.fromEntries((RULES[id].opts||[]).map(o=>[o.k,o.d]));
const okCfg=(id,c)=>Object.fromEntries((RULES[id].opts||[]).map(o=>[o.k,o.o.some(([v])=>v===c?.[o.k])?c[o.k]:o.d]));

/* ---------- Anfitrión ----------
   S: k cambia con cada jugada; pl, personas en la sala; st, quién ocupa cada puesto; s, la partida. */
function Host(saved,local,publish,first){
  let S=saved?.S,created=saved?.created||Date.now(),offAt=0;
  if(!S)S={k:R.rnd(1e9),ph:'lobby',g:first||'parchis',cfg:okCfg(first||'parchis',store.get('jgCfg:'+first,{})),pl:[],st:[],s:null,w:null,sc:{},dr:-1,no:0};
  const out=()=>publish(S,{S,created}),K=()=>RULES[S.g];
  const seatNow=()=>range(S.st.length,i=>i).find(i=>K().can(S.s,i)),on=i=>S.pl.some(p=>p.p===S.st[i]&&p.on);
  const finish=w=>{S.ph='end';S.w=w;S.dr=-1;w.w.forEach(i=>S.sc[S.st[i]]=(S.sc[S.st[i]]||0)+1)};
  function play(i,a){const r=K().act(S.s,i,a);if(!r)return false;if(r===1){S.k++;if(S.dr>=0&&S.dr!==i)S.dr=-1}const o=K().over(S.s);if(o)finish(o);offAt=0;return true}
  return {
    get S(){return S},created,out,
    config(c){if(S.ph!=='lobby')return;if(c.g&&RULES[c.g]){S.g=c.g;S.cfg=okCfg(c.g,store.get('jgCfg:'+c.g,{}))}if(c.o){S.cfg=okCfg(S.g,{...S.cfg,...c.o});store.set('jgCfg:'+S.g,S.cfg)}out()},
    start(){
      const l=S.pl.filter(p=>p.on);if(l.length<K().min)return;
      // En cada partida empieza otra persona, y quien solo miraba entra a jugar.
      if(S.no++)S.pl.push(S.pl.shift());else if(!local)S.pl=R.mix(S.pl);
      S.st=S.pl.filter(p=>p.on).slice(0,fit(S.g,l.length)).map(p=>p.p);S.s=K().init(S.st.length,S.cfg,local);S.k++;S.ph='play';S.w=null;S.dr=-1;offAt=0;out()},
    lobby(){S.ph='lobby';S.k++;S.pl=S.pl.filter(p=>p.on);S.s=null;S.w=null;out()},
    skip(){if(S.ph==='play'&&K().auto){const i=seatNow();if(play(i,K().auto(S.s,i)))out()}},
    act(id,a){
      if(!a||typeof a!=='object'||a.k!==S.k||S.ph!=='play')return;const i=local?seatNow():S.st.indexOf(id);if(i<0||i==null)return;
      if(a.t==='quit'){if(!K().duel)return;S.k++;finish({w:[1-i],r:'rinde'});return out()}
      if(a.t==='draw'){if(!['ajedrez','damas'].includes(S.g)||S.dr===i)return;S.k++;if(local||S.dr===1-i)finish({w:[],r:'acuerdo'});else S.dr=i;return out()}
      if(K().can(S.s,i)&&play(i,a))out()},
    people(ps){
      let ch=false;const ids=new Set(ps.map(x=>x.p));
      for(const x of ps){const p=S.pl.find(y=>y.p===x.p);
        if(!p){if(S.pl.length>=MAXP)continue;const used=new Set(S.pl.map(y=>y.c));S.pl.push({p:x.p,n:x.n,c:range(MAXP,c=>c).find(c=>!used.has(c)),on:1});ch=true}
        else if(!p.on||p.n!==x.n){p.on=1;p.n=x.n;ch=true}}
      // Fuera de la partida, quien se va deja libre su sitio.
      const keep=S.pl.filter(p=>ids.has(p.p)||S.ph!=='lobby'&&S.st.includes(p.p));if(keep.length!==S.pl.length){S.pl=keep;ch=true}
      S.pl.forEach(p=>{if(p.on&&!ids.has(p.p)){p.on=0;ch=true}});if(ch)out()},
    tick(){ // en los juegos de varios, a quien se ha ido se le juega el turno a los 15 segundos
      if(local||S.ph!=='play'||!K().auto)return;const i=seatNow(),team=K().any?.(S.s)&&S.st.some((_,j)=>K().can(S.s,j)&&on(j));if(i==null||team||on(i)){offAt=0;return}
      const t=Date.now();offAt=offAt||t;if(t-offAt>(S.auto===S.st[i]?1500:15000)){S.auto=S.st[i];this.skip()}}
  };
}
/* El estado llega de otra página: los textos libres solo pueden ser apodos; el resto, letras, cifras y puntos. */
function clean(o,d=0){
  if(o===null||typeof o==='boolean')return o;if(typeof o==='number'&&Number.isFinite(o))return o;
  if(typeof o==='string'){if(/^[\w.\-]{0,200}$/.test(o))return o;throw 0}
  if(d>6||typeof o!=='object')throw 0;if(Array.isArray(o)){if(o.length>400)throw 0;return o.map(x=>clean(x,d+1))}
  return Object.fromEntries(Object.entries(o).map(([k,v])=>{if(!/^\w{1,12}$/.test(k)||k==='__proto__')throw 0;return [k,clean(v,d+1)]}))}
function norm(x){
  try{
    if(!['lobby','play','end'].includes(x.ph)||!Object.hasOwn(RULES,x.g))return null;const id=v=>/^[A-Z0-9]{1,12}$/.test(v)?v:'';
    const S={k:+x.k||0,ph:x.ph,g:x.g,cfg:okCfg(x.g,x.cfg),st:x.st.map(id),s:clean(x.s),w:clean(x.w),sc:clean(x.sc),dr:+x.dr,no:+x.no||0,
      pl:x.pl.slice(0,MAXP).map(p=>({p:id(p.p),n:cleanName(p.n)||'Jugador',c:p.c>=0&&p.c<MAXP?p.c|0:0,on:!!p.on}))};
    return S.ph!=='lobby'&&(!S.s||!S.st.length)||S.ph==='end'&&!S.w?null:S;
  }catch(e){return null}
}

/* ---------- Partida abierta en esta página ---------- */
let G=null,route='';
const setHash=h=>{route=h;if(location.hash.slice(1)!==h)location.hash=h};
const link=(k,code)=>`${BASE}#${k}-${code}`;
function stop(){if(G){G.stop?.();G=null}document.body.classList.remove('mj')}

function openLocal(id,names){
  stop();setHash('mesa-local');const g=G={mode:'local',code:'',id};
  g.host=Host(null,true,S=>show(g,S),id);frame(g,U[id].n);
  names.forEach((n,i)=>g.host.S.pl.push({p:'L'+i,n,c:i,on:1}));
  g.send=a=>g.host.act('',{...a,k:g.S.k});g.host.start();
}
async function openRoom(code,asHost,first){
  const h=(asHost?'dirige-':'juego-')+code;stop();setHash(h);
  let name=cleanName(store.get('mjName',''));if(!name){name=await askName(code,asHost);if(route!==h)return}
  const g=G={mode:asHost?'host':'guest',code,seen:0};frame(g,asHost?'Tu sala':'Sala');msg('<p class="mj-sub">Conectando con la sala…</p>');
  const room=NET(code),born=Date.now(),key='jgSala:'+code,mine={g:code,p:PID,n:name,b:born};let last=null;
  const put=x=>room.presence(x);
  const become=()=>{
    const saved=store.get(key,null);g.mode='host';
    g.host=Host(saved&&norm(saved.S)?saved:null,false,(S,save)=>{store.set(key,save);put({jgs:copyOf(S)});show(g,S)},first);
    mine.h=g.host.created;put({jg:{...mine}});g.host.out()};
  const readers=ps=>{
    const here=ps.map(p=>({pr:p,m:p.presence?.jg})).filter(({m})=>m&&m.g===code&&/^[A-Z0-9]{10}$/.test(m.p));
    if(g.host){
      // Dos anfitriones: manda la sala más antigua; de la misma persona, la pestaña más nueva.
      const rival=here.find(({pr,m})=>!pr.sameTab&&m.h&&(m.p===PID?m.b>born:(m.h<mine.h||m.h===mine.h&&m.p<PID)));
      if(rival){g.host=null;g.mode='guest';delete mine.h;put({jg:{...mine},jgs:null})}
      else{
        const by=new Map([[PID,{p:PID,n:name,b:born}]]);here.forEach(({m})=>{const o=by.get(m.p);if(!o||m.b>o.b)by.set(m.p,{p:m.p,n:cleanName(m.n)||'Jugador',b:+m.b||0})});
        g.host.people([...by.values()]);here.forEach(({pr,m})=>{if(!pr.sameTab)g.host.act(m.p,m.a)});return}
    }
    const h=here.filter(({pr,m})=>m.h&&pr.presence.jgs).sort((a,b)=>a.m.h-b.m.h||b.m.b-a.m.b)[0];
    if(h){g.seen=Date.now();if(h.pr.presence.jgs!==last){last=h.pr.presence.jgs;const S=norm(last);if(S)show(g,S)}}
  };
  g.send=a=>{const act={...a,k:g.S.k};if(g.host)g.host.act(PID,act);else put({jg:{...mine,a:act}})};
  put({jg:{...mine}});room.onPeers(c=>{if(G===g)readers(c.peers)});
  g.cast=o=>room.cast?.(o);room.onCast?.((p,o)=>{const i=G===g&&g.S?.st?g.S.st.indexOf(p.presence?.jg?.p):-1;if(i>=0)g.onCast?.(i,o)});
  g.big=o=>room.big?.(o);room.onBig?.((p,o)=>{const m=p.presence?.jg;if(G===g&&m?.g===code)g.onBig?.(m.p,!!m.h,o)}); // contenido grande, como los dibujos
  if(asHost)become();else msg('<h2>Esperando a la sala</h2><p class="mj-sub">En cuanto quien la creó abra su enlace, entrarás automáticamente.</p>');
  const hostHere=()=>room.peers().some(p=>p.presence?.jg?.g===code&&p.presence.jg.h);let downAt=0;
  const iv=setInterval(()=>{
    if(G!==g)return;g.host?.tick();const on=room.connected();downAt=on?0:downAt||Date.now();
    const gone=g.S?.ph==='play'?g.S.pl.filter(p=>!p.on&&g.S.st.includes(p.p)).map(p=>p.n):[];
    warn(downAt&&Date.now()-downAt>4000?'Sin conexión con la sala. Se reintenta sola; si no vuelve, comprueba tu conexión a internet.'
      :!g.host&&g.S&&Date.now()-g.seen>5000&&!hostHere()?'Quien creó la sala se ha desconectado. La partida sigue cuando vuelva a abrir su enlace.'
      :gone.length?`${gone.join(' y ')} ${gone.length>1?'se han desconectado y pueden':'se ha desconectado y puede'} volver con el mismo enlace.${RULES[g.S.g].auto?' Mientras tanto, sus turnos se juegan solos.':''}`:'')},500);
  g.stop=()=>{clearInterval(iv);g.vivo?.stop();room.close()};
}

/* ---------- Pantallas ---------- */
function frame(g,title){
  document.body.classList.add('mj');
  view.innerHTML=`<div id="jg"><div class="mj-bar"><h2 id="jg-title">${esc(title)}</h2>${g.code?`<span class="mj-code">Sala ${esc(g.code)}</span>`:''}<button class="back" id="jg-exit">Salir</button></div>
  <p class="mj-warn" id="jg-warn" role="status" hidden></p><div id="jg-body"></div></div>`;
  $('jg-exit').onclick=()=>{const id=g.S?.g||g.id;stop();go(id?'mesa-'+id:'inicio')};g.lay='';g.ui={};scrollTo({top:0});
}
const msg=h=>{const b=$('jg-body');if(b)b.innerHTML=`<div class="mj-card">${h}</div>`};
const warn=t=>{const w=$('jg-warn');if(w&&w.textContent!==t){w.textContent=t;w.hidden=!t}};
const optD=(o,v)=>o.o.find(x=>x[0]===v)?.[2]||''; // explicación de la opción elegida, si la tiene
const optsHtml=(id,cfg,off)=>(RULES[id].opts||[]).map(o=>`<b>${o.l}</b><div class="mj-seg" role="group" aria-label="${o.l}">${o.o.map(([v,t])=>`<button data-o="${o.k}" data-v='${JSON.stringify(v)}' aria-pressed="${cfg[o.k]===v}" ${off?'disabled':''}>${t}</button>`).join('')}</div>${o.o[0][2]?`<p class="mj-sub" data-d="${o.k}">${optD(o,cfg[o.k])}</p>`:''}`).join('');
const rulesHtml=id=>`<h3>Cómo se juega</h3><ul class="jg-rules">${U[id].rules.map(r=>`<li>${r}</li>`).join('')}</ul>`;
const linkRow=(id,l,t)=>`<label for="${id}">${l}</label><div class="mj-row" style="margin:-8px 0 16px"><input class="mj-in" id="${id}" readonly value="${esc(t)}"><button class="mj-btn" data-copy="${id}">Copiar</button></div>`;
async function copy(b,t){try{await navigator.clipboard.writeText(t);b.textContent='Copiado'}catch(e){const i=b.previousElementSibling;i.focus();i.select();b.textContent='Selecciónalo'}setTimeout(()=>b.textContent='Copiar',1800)}
const av=(c,t)=>`<span class="av" style="background:${c}">${esc(t)}</span>`;

function lobby(g,S){
  const host=!!g.host,n=S.pl.length,K=RULES[S.g],key=`lobby${host}${S.g}${JSON.stringify(S.cfg)}`;$('jg-title').textContent=host?'Tu sala':'Sala';
  if(g.lay!==key){g.lay=key;
    $('jg-body').innerHTML=`<div class="mj-two"><div class="mj-card">${host?`<h3>Invita a tus amigos</h3>${linkRow('jg-l1','Enlace para unirse',link('juego',g.code))}${linkRow('jg-l2','Tu enlace para volver a la sala',link('dirige',g.code))}
      <p class="mj-sub">El segundo es solo para ti. El primero sirve para cualquiera, sin cuenta ni instalar nada, y vale para todos los juegos de esta sala.</p>`:`<h3>Ya estás dentro</h3><p class="mj-sub">La partida empieza cuando quien creó la sala pulse el botón.</p>`}
      <h3>En la sala <span id="jg-n"></span></h3><div id="jg-pl"></div></div>
      <div class="mj-card"><h3>Juego</h3>${GRP.map(([t,l])=>`<b>${t}</b><div class="jg-ch">${l.map(id=>`<button data-g="${id}" aria-pressed="${id===S.g}" ${host?'':'disabled'}>${thumb(id)}<b>${U[id].n}</b></button>`).join('')}</div>`).join('')}${optsHtml(S.g,S.cfg,!host)}
      ${host?'<button class="mj-btn big2" id="jg-go"></button><p class="mj-sub" id="jg-need" style="margin-top:10px"></p>':''}${rulesHtml(S.g)}</div></div>`;
    if(host){$('jg-go').onclick=()=>g.host.start();view.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>copy(b,$(b.dataset.copy).value));
      view.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>g.host.config({g:b.dataset.g}));bindOpts((k,v)=>g.host.config({o:{[k]:v}}))}
  }
  $('jg-n').textContent=`(${n})`;
  $('jg-pl').innerHTML=`<ul class="pls">${S.pl.map(p=>`<li>${av(PCOL[p.c],p.n[0].toUpperCase())}<span class="nm">${esc(p.n)}${p.p===PID?' (tú)':''}${S.sc[p.p]?`<small>${S.sc[p.p]} ${S.sc[p.p]===1?'victoria':'victorias'}</small>`:''}</span></li>`).join('')}</ul>`;
  if(host){$('jg-go').textContent=`Empezar: ${U[S.g].n}`;$('jg-go').disabled=n<K.min;$('jg-need').textContent=n<K.min?'Hace falta al menos otra persona en la sala.':fit(S.g,n)<n?`En ${U[S.g].n} juegan ${K.seats||K.max}. Los demás miran y entran en la partida siguiente.`:'Deja esta página abierta mientras jugáis: es la que lleva la partida.'}
}
const bindOpts=fn=>view.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>fn(b.dataset.o,JSON.parse(b.dataset.v)));

/* Pinta los estados de uno en uno, esperando a que acaben las animaciones. */
async function show(g,S){
  g.next=copyOf(S);if(g.busy)return;g.busy=true;
  try{while(g.next&&G===g){const s=g.next;g.next=null;try{await step(g,s)}catch(e){console.error(e)}}}finally{g.busy=false}
}
async function step(g,S){
  if(!$('jg-body'))return;const fresh=g.S&&g.S.k!==S.k,was=g.S;g.S=S;
  // En un solo dispositivo también se empieza de cero al cambiar de persona en una fase simultánea.
  const seat=g.mode==='local'&&S.ph==='play'?range(S.st.length,i=>i).find(i=>RULES[S.g].can(S.s,i)):0,moved=seat!==g.seat;g.seat=seat;
  if(fresh||moved||!was||was.ph!==S.ph)g.ui={};
  if(S.ph==='lobby'){g.pos=null;return lobby(g,S)}
  const lay=`game${S.g}${S.no}`;
  if(g.lay!==lay){g.lay=lay;g.pos=null;$('jg-title').textContent=U[S.g].n;
    $('jg-body').innerHTML=`<div class="jg-game g-${S.g}"><div><div class="jg-head">${S.g==='parchis'?dieHtml:''}<div aria-live="polite"><div class="who" id="jg-who"></div><p id="jg-hint"></p></div></div><div id="jg-board"></div></div>
      <div class="mj-side"><div id="jg-panel"></div><div id="jg-pl"></div><div id="jg-act" class="jg-row"></div><details class="mj-card"><summary><b>Reglas</b></summary>${rulesHtml(S.g).replace(/<h3>.*?<\/h3>/,'')}</details></div></div>`}
  RULES[S.g].need?.()?.catch(()=>{});
  const c=ctx(g,S,fresh&&was?.ph==='play');
  if(S.g==='parchis'){$('jg-panel').innerHTML='';if(fresh)await animPar(g,c);c.busy=0;g.pos=S.s.f.map(f=>f.slice());g.lastD=S.s.d;g.lastX=S.s.x;if(G!==g||!$('jg-board'))return}
  if(U[S.g].anim){await U[S.g].anim(g,c);if(G!==g||!$('jg-board'))return}
  draw(g,S,c);
}
function ctx(g,S,fresh){
  const s=S.s,K=RULES[S.g],local=g.mode==='local',turn=range(S.st.length,i=>i).find(i=>K.can(s,i));
  const me=local?turn??0:S.st.indexOf(PID),nm=S.st.map(p=>S.pl.find(x=>x.p===p)?.n||'Alguien');
  const c={g,s,me,turn,end:S.ph==='end',can:S.ph==='play'&&me>=0&&K.can(s,me)&&!g.ui.sent,ui:g.ui,fresh,flip:!local&&me===1,n:i=>nm[i]||'Alguien'};
  c.send=a=>{if(g.ui.sent)return;g.ui.sent=1;const u=g.ui;draw(g,g.S,ctx(g,g.S,false));g.send(a);
    setTimeout(()=>{if(G===g&&g.ui===u&&u.sent&&!g.busy){u.sent=0;draw(g,g.S,ctx(g,g.S,false))}},4000)}; // si la jugada no llega, se puede repetir
  c.again=()=>draw(g,g.S,ctx(g,g.S,false));return c;
}
function draw(g,S,c){
  const B=$('jg-board'),P=$('jg-panel'),X=U[S.g],s=S.s,local=g.mode==='local';c.panel=P;P.innerHTML='';
  // En un solo dispositivo, los juegos con fichas ocultas piden pasar la pantalla antes de enseñarlas.
  const eye=`${S.no}.${X.eye?X.eye(s):`${s.rd||0}.${s.ph}`}.${c.turn}`,lock=local&&RULES[S.g].hidden&&X.lock?.(s)!==false&&!c.end&&s.ph!=='rd'&&g.eye!==eye;
  const note=X.note(s,c),who=X.who?.(s,c)||(c.end?(S.w.w.length?`¡Gana${S.w.w.length>1?'n':''} ${names(c,S.w.w)}!`:'Empate'):s.ph==='rd'?'Fin de la ronda':s.ph==='put'?local?`Flota de ${c.n(c.turn)}`:'Colocad vuestras flotas':c.me>=0&&!local&&RULES[S.g].can(s,c.me)?'Te toca':`Turno de ${c.n(c.turn)}`);
  $('jg-who').textContent=who;
  $('jg-hint').textContent=bar(c.end?REASON[S.w.r]:note,c.end?'':lock?'':c.can?X.hint(c):c.me<0?'Estás mirando la partida.':'');
  if(lock){
    B.innerHTML=`<div class="jg-lock"><h3>Pasa el dispositivo a ${esc(c.n(c.turn))}</h3><p>${esc(note)}</p><button class="mj-btn" id="jg-eye">Soy ${esc(c.n(c.turn))}, ver mi juego</button></div>`;
    $('jg-eye').onclick=()=>{g.eye=eye;c.again()};
  }else X.paint(B,c);
  if(c.end){
    const wins=S.pl.filter(p=>S.sc[p.p]).map(p=>`${esc(p.n)}: ${S.sc[p.p]}`).join(' · ');
    P.insertAdjacentHTML('afterbegin',`<div class="mj-card" style="margin-bottom:14px"><h3 style="font-size:28px">${esc(who)}</h3><p class="mj-sub">${REASON[S.w.r]||''}</p>${wins?`<p>Victorias: ${wins}</p>`:''}${g.host?`<button class="mj-btn big2" id="jg-re">Otra partida</button><button class="mj-btn alt" id="jg-lb" style="width:100%;margin-top:10px">Elegir otro juego</button>`:'<p class="mj-sub">Quien creó la sala puede empezar otra partida.</p>'}</div>`);
    if($('jg-re')){$('jg-re').onclick=()=>g.host.start();$('jg-lb').onclick=()=>local?(stop(),go('inicio')):g.host.lobby()}
  }
  $('jg-pl').innerHTML=`<ul class="pls">${S.st.map((id,i)=>{const p=S.pl.find(x=>x.p===id);return `<li class="${!c.end&&(X.hl?X.hl(s,i):i===c.turn&&s.ph!=='put')?'turn':''} ${p?.on?'':'off'}"><span class="av jg-av" style="background:${X.col(s,i)}"></span><span class="nm">${esc(c.n(i))}${!local&&id===PID?' (tú)':''}<small>${X.stat(s,i)}${p?.on?'':' · desconectado'}</small></span>${S.sc[id]?`<small title="Victorias">${S.sc[id]} ★</small>`:''}</li>`}).join('')}</ul>${S.pl.length>S.st.length?`<p class="mj-sub" style="margin-top:8px">Miran: ${S.pl.filter(p=>!S.st.includes(p.p)).map(p=>esc(p.n)).join(', ')}</p>`:''}`;
  const A=$('jg-act'),K=RULES[S.g],bt=[];
  if(S.ph==='play'&&c.me>=0&&!g.ui.sent){
    if(['ajedrez','damas'].includes(S.g))bt.push(local?['draw','Acordar tablas']:S.dr>=0&&S.dr===1-c.me?['draw','Aceptar tablas']:S.dr===c.me?['','Tablas ofrecidas']:['draw','Ofrecer tablas']);
    if(K.duel)bt.push(['quit','Rendirse']);
  }
  if(S.ph==='play'&&g.host&&!local&&K.auto&&c.turn!==c.me&&!K.any?.(s))bt.push(['skip',`Jugar por ${c.n(c.turn)}`]);
  if(S.ph==='play'&&g.host&&!local)bt.push(['lobby','Terminar']);
  A.innerHTML=bt.map(([t,n])=>`<button class="mj-btn alt" data-x="${t}" ${t?'':'disabled'}>${esc(n)}</button>`).join('');
  if(S.dr>=0&&S.dr===1-c.me&&c.me>=0&&S.ph==='play'&&!local)A.insertAdjacentHTML('afterbegin',`<p style="flex:1 1 100%;margin:0;font-weight:700">${esc(c.n(S.dr))} ofrece tablas.</p>`);
  A.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{
    const t=b.dataset.x;
    // Las acciones que acaban la partida piden una segunda pulsación.
    if((t==='quit'||t==='lobby'||t==='draw'&&local)&&!b.dataset.sure){b.dataset.sure=1;const o=b.textContent;b.textContent='¿Seguro? Pulsa otra vez';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent=o}},3000);return}
    if(t==='skip')g.host.skip();else if(t==='lobby')g.host.lobby();else g.send({t})});
}

function askName(code,asHost){
  return new Promise(ok=>{document.body.classList.add('mj');
    view.innerHTML=`<div id="jg" class="mj-card" style="max-width:480px;margin:0 auto"><h3>${asHost?'Abrir':'Entrar en'} la sala ${esc(code)}</h3><form id="jg-f"><label>¿Cómo te llamas?<input class="mj-in" id="jg-nick" maxlength="14" autocomplete="nickname" required></label><button class="mj-btn big2">Entrar</button></form></div>`;
    $('jg-nick').focus();$('jg-f').onsubmit=e=>{e.preventDefault();const n=cleanName($('jg-nick').value);if(n){store.set('mjName',n);ok(n)}}});
}
// Página de un juego: crear sala o jugar en este dispositivo
function setup(id){
  stop();setHash('mesa-'+id);document.body.classList.add('mj');RULES[id].need?.()?.catch(()=>{});const K=RULES[id],cfg=okCfg(id,store.get('jgCfg:'+id,{}));
  let names=store.get('mjLocal',['','']).slice(0,K.max).map(cleanName);while(names.length<Math.max(2,K.min))names.push('');names.length=fit(id,names.length);
  view.innerHTML=`<div id="jg"><button class="back" id="jg-all">← Todos los juegos</button><div class="mj-hero"><div class="mj-card"><h2 style="font-size:32px">${U[id].n}</h2><p class="mj-sub" style="margin:6px 0 18px">${U[id].d} ${players(id)}, unos ${U[id].time}.</p>
    ${K.antes?optsHtml(id,cfg):''}${K.min===1?'<h3>Jugar a solas</h3><button class="mj-btn big2" id="jg-solo" style="margin-bottom:20px">Empezar</button>':''}${K.antes?'':optsHtml(id,cfg)}<h3>Jugar a distancia</h3>${NET?`<label>Tu nombre<input class="mj-in" id="jg-nick" maxlength="14" autocomplete="nickname" value="${esc(cleanName(store.get('mjName','')))}"></label><button class="mj-btn big2" id="jg-new">Crear una sala</button>`
      :`<p class="mj-sub">Las salas funcionan en la web pública del juego. Ahí nadie necesita cuenta.</p><p><a class="mj-btn" style="display:inline-flex;align-items:center;text-decoration:none" href="${WEB}#mesa-${id}">Abrir la web para crear una sala</a></p>`}
    ${K.online?'<p class="mj-sub" style="margin-top:16px">Cada persona necesita su propio móvil: hay que ser rápido y todos jugáis a la vez.</p></div>':`<h3>En este mismo dispositivo</h3><p class="mj-sub">${K.hidden?'Os vais pasando el móvil. Antes de cada turno la pantalla se tapa para que nadie vea el juego de los demás.':'Os vais pasando el móvil o jugáis juntos delante de la pantalla.'}</p>
    <div id="jg-names"></div>${K.max>2?'<div class="mj-seg"><button id="jg-add">Añadir jugador</button><button id="jg-del">Quitar jugador</button></div>':''}<button class="mj-btn big2" id="jg-loc">Empezar aquí</button></div>`}
    <div><div class="jg-big">${thumb(id)}</div><div class="mj-card" style="margin-top:20px">${rulesHtml(id)}</div></div></div></div>`;
  $('jg-all').onclick=()=>go('inicio');
  bindOpts((k,v)=>{cfg[k]=v;store.set('jgCfg:'+id,cfg);view.querySelectorAll(`[data-o="${k}"]`).forEach(b=>b.setAttribute('aria-pressed',JSON.parse(b.dataset.v)===v));const e=view.querySelector(`p[data-d="${k}"]`);if(e)e.textContent=optD(K.opts.find(o=>o.k===k),v)});
  if(NET)$('jg-new').onclick=()=>{const n=cleanName($('jg-nick').value);if(!n)return $('jg-nick').focus();store.set('mjName',n);openRoom(newId(6),true,id)};
  if($('jg-solo'))$('jg-solo').onclick=()=>openLocal(id,[cleanName(store.get('mjName',''))||'Tú']);
  if(K.online){scrollTo({top:0});return}
  const dn=()=>{$('jg-names').innerHTML=names.map((n,i)=>`<label>Jugador ${i+1}<input class="mj-in" data-j="${i}" maxlength="14" value="${esc(n)}"></label>`).join('');view.querySelectorAll('[data-j]').forEach(e=>e.oninput=()=>names[e.dataset.j]=e.value);if($('jg-add')){$('jg-add').disabled=names.length>=K.max;$('jg-del').disabled=names.length<=Math.max(2,K.min)}};dn();
  if($('jg-add')){const ok=()=>fit(id,names.length)===names.length;$('jg-add').onclick=()=>{do names.push('');while(!ok());dn()};$('jg-del').onclick=()=>{do names.pop();while(!ok());dn()}}
  $('jg-loc').onclick=()=>{store.set('mjLocal',names.map(cleanName));openLocal(id,names.map((n,i)=>cleanName(n)||`Jugador ${i+1}`))};
  scrollTo({top:0});
}
// Pantalla de inicio: elegir juego
function hub(){
  stop();route='inicio';
  $('lead').textContent='Un trivial con miles de preguntas y otros treinta y ocho juegos: de mesa, de cartas, de grupo, dos party con minijuegos, carreras de karts y batallas de pintura. Elige uno, envía el enlace a tus amigos y jugad cada uno desde su móvil, sin cuenta ni instalar nada.';
  $('topbtns').innerHTML='';
  view.innerHTML=`<div id="jg"><h2 style="font-size:32px;margin-bottom:16px">¿A qué jugamos?</h2>
    <section class="jg-tri"><div><h3>Trivial</h3><p>Lanza el dado, responde y gana porciones en tableros distintos. De 2 a 8 jugadores.</p><div class="jg-row"><button class="cta" data-go="multi">Jugar con amigos</button><button class="ghost" data-go="temas">Practicar preguntas</button></div></div></section>
    ${GRP.map(([t,l])=>`<h3 class="jg-h">${t}</h3><div class="jg-hub">${l.map(id=>`<button data-go="mesa-${id}">${thumb(id)}<span class="t"><b>${U[id].n}</b><span>${U[id].d}</span><small>${players(id)} · ${U[id].time}</small></span></button>`).join('')}</div>`).join('')}
    ${NET?`<form id="jg-join" class="mj-card" style="margin-top:24px;max-width:480px"><label for="jg-cod">¿Tienes un código de sala?</label><div class="mj-row" style="margin-top:-8px"><input class="mj-in" id="jg-cod" maxlength="6" autocapitalize="characters" autocomplete="off" placeholder="Por ejemplo, K7PXMA"><button class="mj-btn">Entrar</button></div></form>`:''}</div>`;
  view.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const t=b.dataset.go;try{history.pushState(null,'','#'+t)}catch(e){}go(t)});
  // Las salas del trivial tienen cinco letras y las de los juegos de mesa, seis.
  if(NET)$('jg-join').onsubmit=e=>{e.preventDefault();const c=$('jg-cod').value.trim().toUpperCase();if(/^[A-Z0-9]{5,6}$/.test(c))go((c.length===5?'sala-':'juego-')+c);else $('jg-cod').focus()};
  scrollTo({top:0});
}
window.JUEGOS={
  // Devuelve true si la dirección es de esta parte y ya se ha pintado.
  route(h){
    const m=/^(juego|dirige)-([A-Za-z0-9]{6})$/.exec(h||''),p=/^mesa-(\w+)$/.exec(h||'');
    if(h!=='inicio'&&!m&&!p){if(route){stop();route=''}return false}
    if(route===h&&$('jg'))return true;
    window.MULTI?.route('');
    if(m&&NET)openRoom(m[2].toUpperCase(),m[1]==='dirige');else if(p&&Object.hasOwn(U,p[1]))setup(p[1]);else hub();
    return true;
  },Host,norm,U
};
const h0=location.hash.slice(1)||'inicio';if(/^(inicio$|mesa-|juego-|dirige-)/.test(h0))go(h0);
}
