// Juegos de cartas: barajas y mesas. juegos.js llama a CARTAS con sus utilidades y suma lo que devuelve.
window.CARTAS=({R,esc,range,names,CHP,PCOL,th})=>{
const {num}=R,cap=t=>t[0].toUpperCase()+t.slice(1),pl=(n,a,b)=>`${n} ${n===1?a:b}`;
const list=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' y '+l[l.length-1];
/* ---------- Barajas ---------- */
const PALO={o:['oros','#c98a00'],c:['copas','#b92f2a'],e:['espadas','#24609c'],b:['bastos','#2c7a3e'],p:['picas','#1d211f'],h:['corazones','#c4292f'],d:['diamantes','#c4292f'],t:['tréboles','#1d211f']};
const SIM={ // cada palo en un cuadro de 24 centrado en 0,0
 o:'<circle r="10.500" fill="#f0b81c" stroke="#8a5a00" stroke-width="1.500"/><circle r="6.500" fill="none" stroke="#8a5a00" stroke-width="1.200"/><path d="M0-4.500L1.300-1.300L4.500 0L1.300 1.300L0 4.500L-1.300 1.300L-4.500 0L-1.300-1.300z" fill="#b92f2a"/>',
 c:'<path d="M-8-10H8C8-2 5 2 1.800 3V7H6v3H-6V7h4.200V3C-5 2-8-2-8-10z" fill="#d8443c" stroke="#7a1814" stroke-width="1.300" stroke-linejoin="round"/><path d="M-7.500-6.500h15" stroke="#f0b81c" stroke-width="2"/>',
 e:'<path d="M0-11.500L2.200-8V4H-2.200V-8z" fill="#9cc4e8" stroke="#17406c" stroke-width="1.200" stroke-linejoin="round"/><path d="M-6 4h12v2.300H-6z" fill="#f0b81c" stroke="#17406c" stroke-width="1"/><path d="M-1.300 6.300h2.600V11h-2.600z" fill="#17406c"/>',
 b:'<path d="M-1.800 11C-2.500 4-5.500-1-4.500-7C-4-11 4-11 4.500-7C5.500-1 2.500 4 1.800 11z" fill="#4a9a4f" stroke="#1d4a24" stroke-width="1.300" stroke-linejoin="round"/><path d="M-4.500-3l-3-2M4.400-1l3-2.500M-3 3l-2.500-1" stroke="#1d4a24" stroke-width="1.800" stroke-linecap="round"/>',
 p:'<path d="M0-10C3-5 10-2 10 3.500C10 8 4 9 1.500 5.500L3.500 11h-7L-1.500 5.500C-4 9-10 8-10 3.500C-10-2-3-5 0-10z"/>',
 h:'<path d="M0 10C-4 5-10 2-10-4C-10-10-2-10.500 0-5C2-10.500 10-10 10-4C10 2 4 5 0 10z"/>',d:'<path d="M0-11L8.500 0L0 11L-8.500 0z"/>',
 t:'<path d="M-1.300 4C-4 8-10 6-10 1.500C-10-2.500-6-4-3.600-2.500C-6-6-3.500-10.500 0-10.500S6-6 3.600-2.500C6-4 10-2.500 10 1.500C10 6 4 8 1.300 4L3.300 11h-6.600z"/>'};
const VAL={1:'as',2:'dos',3:'tres',4:'cuatro',5:'cinco',6:'seis',7:'siete',S:'sota',C:'caballo',R:'rey'},VALS={1:'ases',2:'doses',3:'treses',4:'cuatros',5:'cincos',6:'seises',7:'sietes',S:'sotas',C:'caballos',R:'reyes'};
const isFr=k=>'phdt'.includes(k[0]);
const cName=k=>`${isFr(k)?{A:'as',T:'10',J:'jota',Q:'dama',K:'rey'}[k[1]]||k[1]:VAL[k[1]]} de ${PALO[k[0]][0]}`;
const POS={1:[[32,48,2]],2:[[32,28,1],[32,68,1]],3:[[32,22,.9],[32,48,.9],[32,74,.9]],4:[[20,31],[44,31],[20,66],[44,66]],5:[[20,28],[44,28],[32,48],[20,69],[44,69]],6:[[20,25],[44,25],[20,48],[44,48],[20,71],[44,71]],7:[[20,25],[44,25],[32,36.500],[20,49],[44,49],[20,72],[44,72]]};
// Figuras: sota de pie, caballo y rey con corona
const figure=(r,c)=>r==='S'?`<path d="M20 86c0-22 4-34 12-34s12 12 12 34z" fill="${c}"/><circle cx="32" cy="45" r="8" fill="#f3cfa6" stroke="#5a3a1c"/><path d="M22 42c2-10 18-10 20-1c-6-3-13-2-20 1z" fill="#f0b81c" stroke="#5a3a1c"/>`
  :r==='C'?`<g transform="translate(9 40) scale(1.050)" fill="${c}" stroke="#2a2320" stroke-width="1">${CHP.n}</g>`
  :`<path d="M16 86c0-24 5-33 16-33s16 9 16 33z" fill="${c}"/><path d="M29 58h6v28h-6z" fill="#f0b81c"/><circle cx="32" cy="46" r="8" fill="#f3cfa6" stroke="#5a3a1c"/><path d="M25 48c1 9 13 9 14 0c-4 3-10 3-14 0z" fill="#7a5230"/><path d="M22 41l-1-12 6 5 5-7 5 7 6-5-1 12z" fill="#f0b81c" stroke="#5a3a1c"/>`;
const face='<rect x="1" y="1" width="62" height="94" rx="7" fill="#fffdf6" stroke="#0004"/>';
function card(k){
  const [p,r]=k,[,col]=PALO[p],sm=(x,y,z)=>`<g transform="translate(${x} ${y}) scale(${z})" ${isFr(k)?`fill="${col}"`:''}>${SIM[p]}</g>`;let g;
  if(isFr(k)){const t=r==='T'?'10':r;g=`<text x="13" y="25" text-anchor="middle" font-size="${t==='10'?19:23}" fill="${col}">${t}</text>${sm(13,37,.62)}${'JQK'.includes(r)?`<text x="37" y="74" text-anchor="middle" font-size="44" fill="${col}">${r}</text>`:sm(37,60,r==='A'?1.900:1.500)}`}
  else{const n=num(k),t=n>7?n+2:n;
    // Los cortes del marco indican el palo, como en la baraja española: oros 0, copas 1, espadas 2, bastos 3.
    const cut=range('oceb'.indexOf(p),i=>`<path d="M${32+(i-('oceb'.indexOf(p)-1)/2)*9-2} 5h4M${32+(i-('oceb'.indexOf(p)-1)/2)*9-2} 91h4" stroke="#fffdf6" stroke-width="3"/>`).join('');
    g=`<rect x="5" y="5" width="54" height="86" rx="3" fill="none" stroke="${col}" stroke-width="1.300"/>${cut}<text x="${t>9?15:12}" y="20" text-anchor="middle" font-size="15" fill="${col}">${t}</text>`
     +(n>7?figure(r,col)+sm(47,19,.8):POS[n].map(([x,y,z])=>sm(x,y+3,z||.82)).join(''))}
  return `<svg class="uc" viewBox="0 0 64 96" aria-hidden="true">${face}${g}</svg>`}
const back=`<svg class="uc" viewBox="0 0 64 96" aria-hidden="true">${face}<rect x="5" y="5" width="54" height="86" rx="4" fill="#8f2f3a"/><g stroke="#fffdf6" stroke-width="1.300" opacity=".55">${range(9,i=>`<path d="M5 ${5+i*10}L59 ${Math.min(91,5+i*10+54)}M59 ${5+i*10}L5 ${Math.min(91,5+i*10+54)}"/>`).join('')}</g><circle cx="32" cy="48" r="11" fill="#fffdf6"/><circle cx="32" cy="48" r="7" fill="#8f2f3a"/></svg>`;
const show=(k,cls='')=>`<span class="kc ${cls}" role="img" aria-label="${k?cName(k):'Carta tapada'}">${k?card(k):back}</span>`;
const row=(l,cls='')=>`<div class="krow ${cls}">${l.map(k=>show(k)).join('')}</div>`;
const sorted=h=>h.map((k,i)=>[k,i]).sort(([a],[b])=>isFr(a)?0:'oceb'.indexOf(a[0])-'oceb'.indexOf(b[0])||num(a)-num(b));
// Mano del jugador: on, cartas que se pueden tocar; sel, elegidas
const hand=(c,h,on,sel=[],ord=sorted(h),look)=>c.me<0||c.end?'':`<div class="khand" aria-label="Tus cartas">${ord.map(([k,i])=>`<button data-i="${i}" ${on.includes(i)?'':'disabled'} class="${sel.includes(i)?'sel':''} ${c.can&&!look?'':'wait'}" aria-label="${cName(k)}" ${sel.includes(i)?'aria-pressed="true"':''}>${card(k)}</button>`).join('')}</div>`;
const table=(...x)=>`<div class="b-car">${x.join('')}</div>`,tap=(E,fn)=>E.querySelectorAll('.khand [data-i]').forEach(b=>b.onclick=()=>fn(+b.dataset.i));
const idx=h=>h.map((_,i)=>i);
// Botones del panel: [texto, jugada, clase]
function acts(c,l){c.panel.insertAdjacentHTML('beforeend',`<div class="jg-row kact">${l.map(([t,,cls],i)=>`<button class="mj-btn ${cls||''}" data-a="${i}">${t}</button>`).join('')}</div>`);
  const L=c.panel.lastElementChild;L.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=l[b.dataset.a][1];typeof a==='function'?a():c.send(a)})}
const side=(c,k)=>names(c,R.cartaSeats(c.s,k)),many=(s,k)=>R.cartaSeats(s,k).length>1;
function ended(c,title,body){c.panel.insertAdjacentHTML('beforeend',`<div class="mj-card"><h3>${title}</h3>${body}${!c.end&&c.can?'<button class="mj-btn big2" id="kc-nx" style="margin-top:12px">Siguiente ronda</button>':''}</div>`);const b=document.getElementById('kc-nx');if(b)b.onclick=()=>c.send({t:'next'})}
const tab=(head,rows)=>`<div class="ktab"><table><thead><tr>${head.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((x,i)=>i?`<td>${x}</td>`:`<th>${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const col=(s,i)=>s?.eq?['#2a78c9','#c62f2f'][i%2]:PCOL[i];
const U={};

/* ---------- Brisca y tute ---------- */
const trickUI=tu=>({col,
  stat:(s,i)=>{const k=R.team(s,i),l=[];if(s.go>1)l.push(pl(s.sc[k],'ronda','rondas'));if(s.eq)l.push(k?'pareja roja':'pareja azul');return l.join(' · ')||pl(s.h[i].length,'carta','cartas')},
  note:(s,c)=>{const [k,a,b,d]=s.n.split('.');return {baza:`${c.n(a)} se lleva la baza.`,cambia:k==='cambia'?`${c.n(a)} cambia y se lleva ${b[1]==='S'?'la':'el'} ${cName(b)}.`:'',canta:d?`¡${c.n(a)} canta las ${b} en ${PALO[d][0]}!`:'',tute:`¡${c.n(a)} canta tute!`}[k]||''},
  hint:c=>c.s.ph==='rd'?'':c.s.m.length?'Juega una carta.':'Sales tú: juega una carta.',
  paint(E,c){
    const {s,me}=c,on=c.can&&s.ph==='play'?R.trickMoves(s,me):[],m=s.m.length?s.m:s.lt;
    E.innerHTML=table(`<div class="ktop"><div class="deck">${s.tc?show(s.tc,'trn'):''}${s.p.length>1?show(''):''}<small>${s.p.length?`Quedan ${s.p.length}`:'Sin mazo'}</small></div><div class="tri"><svg viewBox="-13 -13 26 26" aria-hidden="true">${SIM[s.tr]}</svg><span>Triunfo: <b>${PALO[s.tr][0]}</b></span></div></div>`,
      `<div class="baza ${s.m.length?'':'old'}">${m.map(([i,k])=>`<div class="${c.fresh&&s.m.length&&k===m[m.length-1][1]?'new':''} ${!s.m.length&&i===s.lw?'won':''}">${show(k)}<small>${esc(c.n(i))}</small></div>`).join('')||'<p>La mesa está vacía.</p>'}</div>`,hand(c,me>=0?s.h[me]:[],on));
    tap(E,i=>c.send({t:'p',i}));
    if(c.can&&s.ph==='play'){const l=R.sings(s,me).map(p=>[p.length===1&&'RC'.includes(p)?'¡Tute! Ganar la ronda':`Cantar las ${p===s.tr?40:20} en ${PALO[p][0]}`,{t:'s',p}]),x=R.swapCard(s,me);if(x)l.push([`Cambiar tu ${num(x)} por ${s.tc[1]==='S'?'la':'el'} ${cName(s.tc)}`,{t:'x'},'alt']);if(l.length)acts(c,l)}
    if(s.ph==='rd'){const w=s.rw;ended(c,w<0?'Empate: nadie suma':`${esc(side(c,w))} ${many(s,w)?'ganan':'gana'} la ronda`,(s.rr==='tute'?'<p class="mj-sub">Con tute se gana la ronda sin contar puntos.</p>':'')+tab(['','Puntos','Rondas'],s.pt.map((v,k)=>[esc(side(c,k)),s.rr==='tute'?'':v,s.sc[k]])))}
  }});
U.brisca={n:'Brisca',time:'10 min',d:'Gana las bazas que valen puntos con ayuda del triunfo.',...trickUI(0),
  rules:['Tres cartas por jugador. La carta vuelta marca el <b>triunfo</b>. Cada uno juega la carta que quiera, sin obligación de seguir el palo.','Gana la baza el triunfo más alto o, si no hay, la carta más alta del palo de salida. Después, todos roban.','De más a menos: as (11 puntos), tres (10), rey (4), caballo (3), sota (2), 7, 6, 5, 4 y 2.','Si has ganado la última baza, puedes cambiar el 7 de triunfo por la carta vuelta si es as, tres o figura, y el 2 por un 4, 5, 6 o 7.','Hay 120 puntos. Gana la ronda quien suma más.']};
U.tute={n:'Tute',time:'15 min',d:'Bazas, cantes de 20 y 40, y las diez de últimas.',...trickUI(1),
  rules:['Las cartas valen como en la brisca. Con dos jugadores hay mazo para robar; con cuatro, por parejas y diez cartas cada uno.','Con cuatro jugadores, o cuando se acaba el mazo, hay que <b>seguir el palo</b> y superar la carta ganadora si puedes. Si no tienes el palo, hay que jugar triunfo.','Al ganar una baza puedes <b>cantar</b> si tienes rey y caballo del mismo palo: 40 si es triunfo y 20 si no. Un cante por baza.','Con los cuatro reyes o los cuatro caballos cantas <b>tute</b> y ganas la ronda.','La última baza suma 10 puntos. Gana la ronda quien tenga más.']};

/* ---------- Escoba ---------- */
U.escoba={n:'Escoba',time:'10 min',d:'Suma 15 con las cartas de la mesa y déjala limpia.',col,
  rules:['Juega una carta que sume <b>15</b> con una o más de la mesa y te las llevas. La sota vale 8, el caballo 9 y el rey 10.','Si tu carta no suma 15 con ninguna, se queda en la mesa. Si puede sumar, hay que recoger.','Si dejas la mesa vacía haces <b>escoba</b>: un punto.','Al final hay un punto por tener más cartas, más oros, más sietes y el 7 de oros. Si hay empate, ese punto no se da.','Las cartas que sobran en la mesa son para quien recogió el último.'],
  stat:(s,i)=>{const k=R.team(s,i);return `${pl(s.sc[k],'punto','puntos')}${s.es[k]?` · ${pl(s.es[k],'escoba','escobas')}`:''}${s.eq?k?' · pareja roja':' · pareja azul':''}`},
  note:(s,c)=>{const [k,a]=s.n.split('.');return {deja:`${c.n(a)} deja una carta.`,recoge:`${c.n(a)} recoge.`,escoba:`¡Escoba de ${c.n(a)}!`,reparte:`La mesa suma 15 al repartir: escoba para ${c.n(a)}.`}[k]||''},
  hint:c=>c.s.ph==='rd'?'':c.ui.ca!=null?'Elige qué cartas te llevas.':'Juega una carta.',
  paint(E,c){
    const {s,me,ui}=c,on=c.can&&s.ph==='play'?idx(s.h[me]):[],sets=ui.ca!=null&&me>=0&&s.h[me][ui.ca]?R.escSets(s,s.h[me][ui.ca]):[];
    E.innerHTML=table(`<p class="kcap">Mesa · quedan ${s.p.length} en el mazo</p>`,`<div class="krow mesa">${s.m.map(k=>show(k,c.fresh&&s.lp.length===1&&s.lp[0]===k?'new':'')).join('')||'<p>Mesa limpia</p>'}</div>`,
      s.lp.length>1?`<div class="klast"><small>Última recogida</small>${row(s.lp,'mini')}</div>`:'',hand(c,me>=0?s.h[me]:[],on,ui.ca!=null?[ui.ca]:[]));
    tap(E,i=>{const o=R.escSets(s,s.h[me][i]);if(o.length<2)return c.send({i,g:o[0]||[]});ui.ca=ui.ca===i?null:i;c.again()});
    if(sets.length&&c.can)acts(c,sets.map(g=>[row(g.map(j=>s.m[j]),'mini'),{i:ui.ca,g},'alt kpick']));
    if(s.ph==='rd')ended(c,'Recuento',tab(['',...s.pu.map((_,k)=>esc(side(c,k)))],[...['Más cartas','Más oros','7 de oros','Más sietes','Escobas'].map((t,j)=>[t,...s.pu.map(l=>l[j])]),['<b>Total</b>',...s.sc.map(v=>`<b>${v}</b>`)]]));
  }};

/* ---------- Chinchón ---------- */
U.chinchon={n:'Chinchón',time:'20 min',d:'Combina tus siete cartas y cierra antes que los demás.',col,
  rules:['En tu turno robas del mazo o coges la carta descubierta, y después tiras una.','Combina <b>tres o más cartas</b> del mismo número o seguidas del mismo palo. Después del 7 va la sota.','Puedes <b>cerrar</b> al tirar si lo que te queda sin combinar no pasa del límite. Los demás colocan solas las cartas que encajen en tus combinaciones.','Cada uno suma lo que le queda suelto: las figuras valen 10. Si cierras con todo combinado, restas 10.','Quien pasa del límite de puntos queda eliminado. Una escalera de siete cartas del mismo palo es <b>chinchón</b> y gana la partida.'],
  stat:(s,i)=>s.out[i]?`Eliminado con ${s.sc[i]} puntos`:`${s.sc[i]} de ${s.go} puntos`,
  note:(s,c)=>{const [k,a]=s.n.split('.');return {roba:`${c.n(a)} roba del mazo.`,coge:`${c.n(a)} coge la carta descubierta.`,tira:`${c.n(a)} tira una carta.`,cierra:`${c.n(a)} cierra.`,chinchon:`¡Chinchón de ${c.n(a)}!`}[k]||''},
  hint:c=>c.s.ph==='rd'?'':!c.s.dr?'Roba del mazo o coge la descubierta.':c.ui.ca!=null?'Tira la carta o cierra con ella.':'Elige la carta que tiras.',
  paint(E,c){
    const {s,me,ui}=c,h=me>=0?s.h[me]:[],go=c.can&&s.ph==='play',b=h.length?R.melds(h):{m:[],r:[],d:0},top=s.q[s.q.length-1];
    // Las combinaciones se ordenan solas al principio de la mano.
    const ord=[...b.m.flat(),...sorted(b.r).map(x=>x[0])].map(k=>[k,h.indexOf(k)]);
    E.innerHTML=table(`<div class="ktop pick"><button id="kc-p" ${go&&!s.dr?'':'disabled'} aria-label="Robar del mazo">${back}<small>Mazo (${s.p.length})</small></button><button id="kc-q" ${go&&!s.dr&&top?'':'disabled'} aria-label="Coger ${top?cName(top):''}">${top?card(top):back}<small>Descubierta</small></button></div>`,
      s.ph==='play'?hand(c,h,go&&s.dr?idx(h):[],ui.ca!=null?[ui.ca]:[],ord,!s.dr):'',me>=0&&h.length&&s.ph==='play'?`<p class="kcap">${b.m.length?`Combinadas: ${b.m.flat().length}. `:''}Sueltas: ${b.d} puntos.</p>`:'');
    document.getElementById('kc-p').onclick=()=>c.send({t:'dr',f:0});document.getElementById('kc-q').onclick=()=>c.send({t:'dr',f:1});
    tap(E,i=>{ui.ca=ui.ca===i?null:i;c.again()});
    if(go&&s.dr&&ui.ca!=null){const k=h[ui.ca],l=[];if(k!==s.no)l.push([`Tirar el ${cName(k)}`,{t:'di',i:ui.ca}]);if(R.canClose(s,me,ui.ca))l.push(['Cerrar con esta carta',{t:'cl',i:ui.ca},'ult']);
      if(l.length)acts(c,l);if(k===s.no)c.panel.insertAdjacentHTML('beforeend','<p class="mj-sub">No puedes tirar la carta que acabas de coger.</p>')}
    if(s.ph==='rd')ended(c,s.ch>=0?`¡Chinchón de ${esc(c.n(s.ch))}!`:`Cierra ${esc(c.n(s.cl))}`,s.h.map((x,i)=>x.length?(m=>`<div class="kres"><b>${esc(c.n(i))}</b> <small>${s.pu.length?`${s.pu[i]>0?'+':''}${s.pu[i]} puntos`:''}</small>${m.m.map(l=>row(l,'mini ok')).join('')}${m.r.length?row(m.r,'mini'):''}</div>`)(R.melds(x)):'').join(''));
  }};

/* ---------- Cinquillo ---------- */
U.cinquillo={n:'Cinquillo',time:'10 min',d:'Construye las escaleras desde el cinco y suelta todas tus cartas.',col,
  rules:['Se reparten todas las cartas. Empieza quien tiene el <b>5 de oros</b>.','En tu turno juegas un 5, o una carta que siga la escalera de su palo hacia arriba o hacia abajo.','Si no puedes jugar, pasas solo. Si puedes, estás obligado.','Gana la ronda quien se queda sin cartas.'],
  stat:(s,i)=>`${pl(s.h[i].length,'carta','cartas')}${s.go>1?` · ${pl(s.sc[i],'ronda','rondas')}`:''}`,
  note:(s,c)=>{const [k,...a]=s.n.split('.');return k==='pasa'?`${names(c,a)} ${a.length>1?'pasan':'pasa'}.`:''},
  hint:c=>c.s.ph==='rd'?'':c.s.fi?'Tienes el 5 de oros: empiezas tú.':'Juega una carta iluminada.',
  paint(E,c){
    const {s,me}=c,on=c.can&&s.ph==='play'?R.cinMoves(s,me):[];
    E.innerHTML=table(`<div class="kesc">${[...'oceb'].map((p,j)=>[...R.ES].map((r,x)=>{const [a,b]=s.r[j],n=x+1;return a&&n>=a&&n<=b?show(p+r,c.fresh&&s.l===p+r?'new':''):`<span class="gap">${n===5?`<svg viewBox="-13 -13 26 26">${SIM[p]}</svg>`:''}</span>`}).join('')).join('')}</div>`,hand(c,me>=0?s.h[me]:[],on));
    tap(E,i=>c.send({i}));if(s.ph==='rd')ended(c,`${esc(c.n(s.rw))} gana la ronda`,tab(['','Le quedan','Rondas'],s.h.map((h,i)=>[esc(c.n(i)),h.length,s.sc[i]])));
  }};

/* ---------- Siete y media y blackjack ---------- */
const v7=v=>`${v>1?v>>1:v?'':0}${v%2?'½':''}`,bankUI=bj=>({col,
  stat:(s,i)=>`${pl(s.ch[i],'ficha','fichas')}${s.b[i]?` · apuesta ${s.b[i]}`:s.ph==='bet'?s.ch[i]<2?' · sin fichas':' · por apostar':''}`,
  note:(s,c)=>{const [k,a]=s.n.split('.');return {pasado:`${c.n(a)} se pasa.`,planta:`${c.n(a)} se planta.`,dobla:`${c.n(a)} dobla.`}[k]||''},
  hint:c=>c.s.ph==='rd'?'':c.s.ph==='bet'?'Elige tu apuesta.':`Llevas ${bj?R.valB(c.s.h[c.me]):v7(R.val7(c.s.h[c.me]))}. ¿Pides otra carta?`,
  paint(E,c){
    const {s,me}=c,V=h=>bj?R.valB(h):v7(R.val7(h)),hide=bj&&s.ph==='play',T=R.bTop(s);
    const box=(n,h,v,x='',cls='')=>`<div class="kbox ${cls}"><b>${n}</b>${v!==''?`<em>${v}</em>`:''}${row(h)}${x?`<small>${x}</small>`:''}</div>`;
    E.innerHTML=table(`<p class="kcap">Ronda ${s.rd} de ${s.rs}</p>`,s.k.length?box('Banca',hide?[s.k[0],'']:s.k,hide?'':R.bVal(s,s.k)>T?'Se pasa':V(s.k),'','bank'):'<p class="kcap">La banca reparte cuando todos hayan apostado.</p>',
      `<div class="kboxes">${range(s.np,i=>s.h[i].length?box(esc(c.n(i))+(i===me&&c.g.mode!=='local'?' (tú)':''),s.h[i],R.bVal(s,s.h[i])>T?'Se pasa':V(s.h[i]),s.ph==='rd'?s.pu[i]>0?`Gana ${s.pu[i]}`:s.pu[i]<0?`Pierde ${-s.pu[i]}`:'Empata':`Apuesta: ${s.b[i]}`,i===s.t&&s.ph==='play'?'cur':''):'').join('')}</div>`);
    if(c.can&&s.ph==='bet')acts(c,R.BETS.filter(n=>n<=s.ch[me]).map(n=>[`Apostar ${n}`,{t:'b',n}]));
    if(c.can&&s.ph==='play'){const l=[['Pedir carta',{t:'h'}],['Plantarse',{t:'s'},'alt']];if(bj&&s.h[me].length===2&&s.b[me]*2<=s.ch[me])l.push(['Doblar',{t:'d'},'alt']);acts(c,l)}
    if(s.ph==='rd')ended(c,`Fin de la ronda ${s.rd}`,tab(['','Ronda','Fichas'],s.pu.map((v,i)=>[esc(c.n(i)),v>0?'+'+v:v,s.ch[i]])));
  }});
U.siete={n:'Siete y media',time:'10 min',d:'Acércate a siete y media sin pasarte.',...bankUI(0),
  rules:['Todos juegan contra la <b>banca</b>, que la lleva el juego. Empezáis con 50 fichas y apostáis en cada ronda. Son fichas de juego, sin dinero.','Las cartas del 1 al 7 valen su número y las figuras, <b>media</b>. Pide cartas hasta que quieras plantarte.','Si pasas de siete y media, pierdes la apuesta. La banca pide hasta llegar a 5.','Si empatas con la banca, gana la banca. Con <b>siete y media</b> exactas cobras el doble.','Gana quien tenga más fichas al final.']};
U.blackjack={n:'Blackjack',time:'10 min',d:'Suma 21 y gana a la banca.',...bankUI(1),
  rules:['Todos juegan contra la <b>banca</b>, que la lleva el juego. Empezáis con 50 fichas y apostáis en cada ronda. Son fichas de juego, sin dinero.','Las figuras valen 10 y el as, 11 o 1. Si pasas de <b>21</b>, pierdes.','<b>Doblar</b>: duplicas la apuesta y recibes una sola carta más.','La banca pide hasta llegar a 17. Si empatáis, recuperas la apuesta. As y figura o 10 de entrada es blackjack y paga una vez y media.','Gana quien tenga más fichas al final.']};

/* ---------- Mentiroso ---------- */
U.mentiroso={n:'Mentiroso',time:'10 min',d:'Echa cartas tapadas, di lo que son y que no te pillen.',col,
  rules:['Se reparten todas las cartas. Quien empieza echa de una a cuatro <b>tapadas</b> y dice de qué número son. Puede mentir.','El siguiente tiene dos opciones: echar más cartas diciendo el mismo número o decir <b>«¡Mentira!»</b>.','Si era mentira, quien mintió se lleva el montón. Si era verdad, se lo lleva quien dudó. Después sale el que acertó.','Al reunir los cuatro iguales, se retiran solos de tu mano.','Gana quien se queda sin cartas y no le pillan en la última jugada.'],
  stat:(s,i)=>pl(s.h[i].length,'carta','cartas'),
  note:(s,c)=>s.n.map(x=>{const [k,a,b,d]=x.split('.');return {echa:`${c.n(a)} echa ${pl(+b,'carta','cartas')} y dice «${VALS[d]}».`,pilla:`${c.n(a)} pilla a ${c.n(b)}, que se lleva ${pl(+d,'carta','cartas')}.`,falla:`${c.n(b)} decía la verdad: ${c.n(a)} se lleva ${pl(+d,'carta','cartas')}.`,fuera:b?`${c.n(a)} retira los cuatro ${list([...b].map(r=>VALS[r]))}.`:''}[k]||''}).join(' ').replace(/los cuatro (sotas)/g,'las cuatro $1'),
  hint:c=>c.s.v?`Echa cartas como «${VALS[c.s.v]}» o di «¡Mentira!».`:'Elige de una a cuatro cartas y di qué son.',
  paint(E,c){
    const {s,me,ui}=c,sel=ui.sel||[],h=me>=0?s.h[me]:[],ord=h.map((k,i)=>[k,i]).sort(([a],[b])=>num(a)-num(b)),last=s.l&&!s.h[s.l.p].length;
    E.innerHTML=table(`<div class="ktop"><div class="pile">${range(Math.min(5,s.q.length),i=>`<span style="--r:${(i*37)%50-25}deg">${show('')}</span>`).join('')}<small>${s.q.length?pl(s.q.length,'carta en el montón','cartas en el montón'):'Montón vacío'}</small></div>${s.v?`<div class="say">Van de<b>${VALS[s.v]}</b></div>`:''}</div>`,
      s.sh.length?`<div class="klast"><small>Lo que había</small>${row(s.sh,'mini')}</div>`:'',hand(c,h,c.can&&!last?idx(h):[],sel,ord));
    tap(E,i=>{ui.sel=sel.includes(i)?sel.filter(x=>x!==i):sel.length<4?[...sel,i]:sel;c.again()});
    if(!c.can)return;
    if(s.l)acts(c,[[`¡Mentira! ${esc(c.n(s.l.p))} no tiene ${VALS[s.v]}`,{t:'no'},'ult'],...(last?[['Le creo',{t:'p',l:[0]},'alt']]:[])]);
    if(sel.length&&!last){if(s.v)acts(c,[[`Echar ${sel.length} y decir «${VALS[s.v]}»`,{t:'p',l:sel}]]);
      else{c.panel.insertAdjacentHTML('beforeend',`<p style="font-weight:700;margin:0 0 8px">Echas ${pl(sel.length,'carta','cartas')}. ¿Qué dices que ${sel.length>1?'son':'es'}?</p>`);acts(c,[...R.ES].filter(r=>!s.fu.includes(r)).map(r=>[cap(VALS[r]),{t:'p',l:sel,v:r},'alt']))}}
  }};

/* ---------- Mus ---------- */
const LAN=s=>['Grande','Chica','Pares',R.noJ(s)&&s.ph!=='mus'?'Punto':'Juego'],mt=i=>['azul','rojo'][i%2];
const parName=p=>['Sin pares','Pareja','Medias','Duples'][p[0]];
U.mus={n:'Mus',time:'30 min',d:'Grande, chica, pares y juego. ¡Órdago!',col:(s,i)=>['#2a78c9','#c62f2f'][i%2],
  rules:['Cuatro cartas por jugador; por parejas si sois cuatro. Los <b>treses valen como reyes y los doses como ases</b>.','Primero se habla: si todos quieren <b>mus</b>, cada uno cambia las cartas que quiera. Si alguien corta, se juega.','Hay cuatro lances. <b>Grande</b>: las cartas más altas. <b>Chica</b>: las más bajas. <b>Pares</b>: pareja (1 piedra), medias (2) y duples (3). <b>Juego</b>: sumar 31 o más; el mejor es 31, luego 32, 40, 37, 36, 35, 34 y 33. Si nadie tiene juego, se juega al <b>punto</b>.','En cada lance puedes pasar, envidar, subir o echar un <b>órdago</b>, que se juega la partida entera. Si no quieren un envite, cobras una piedra o lo ya aceptado.','El juego dice por ti si tienes pares o juego. En los empates gana la mano, que cambia en cada ronda. El juego de 31 vale 3 piedras; los demás, 2.'],
  stat:(s,i)=>{const l=[`${pl(s.sc[i%2],'piedra','piedras')} de ${s.go}`];if(i===s.mn)l.push('mano');if(s.ph==='lan'&&s.la>=2)l.push(R.mPar(s.h[i])[0]?'pares sí':'pares no');if(s.ph==='lan'&&s.la===3)l.push(R.hasJ(s,i)?'juego sí':'juego no');if(s.ph==='desc')l.push(s.ds[i]<0?'descartando':`cambia ${s.ds[i]}`);return l.join(' · ')},
  note:(s,c)=>{const [k,a,b]=s.n.split('.'),A=c.n(a);return {mus:`${A} quiere mus.`,corta:`${A} corta el mus.`,descarte:'Cartas nuevas.',paso:`${A} pasa.`,envido:`${A} envida ${b}.`,sube:`${A} sube ${b} más.`,ordago:`¡Órdago de ${A}!`,quiero:`${A} quiere.`,noquiero:`${A} no quiere.`}[k]||''},
  hint:c=>{const s=c.s;return s.ph==='rd'?'':s.ph==='mus'?'¿Quieres mus?':s.ph==='desc'?'Toca las cartas que cambias, al menos una.':s.b.by<0?`Hablas a ${LAN(s)[s.la].toLowerCase()}.`:s.b.od?'¿Quieres el órdago?':`Hay ${s.b.o} en juego. ¿Quieres?`},
  paint(E,c){
    const {s,me,ui}=c,h=me>=0?s.h[me]:[],sel=ui.sel||[],L=LAN(s),go=c.can;
    const res=la=>{const [r,k,n]=s.re[la];return s.ph==='lan'&&la===s.la?s.b.od?'órdago':s.b.o?`${s.b.o} en juego`:'se habla':r==='paso'?'en paso':r==='no'?`para el ${mt(k)}`:r==='si'?`${n} queridas`:r==='solo'?`solo el ${mt(k)}`:r==='nadie'?'nadie':''};
    E.innerHTML=table(`<div class="klan">${L.map((n,i)=>`<div class="${s.ph==='lan'&&i===s.la?'cur':''}"><b>${n}</b><small>${res(i)||'·'}</small></div>`).join('')}</div>`,
      `<div class="kpied">${[0,1].map(k=>`<div style="--c:${['#2a78c9','#c62f2f'][k]}"><b>${s.sc[k]}</b><small>${esc(names(c,range(s.np,i=>i).filter(i=>i%2===k)))}</small><i style="width:${s.sc[k]/s.go*100}%"></i></div>`).join('')}</div>`,
      s.ph==='rd'?'':hand(c,h,go&&s.ph==='desc'?idx(h):[],sel,h.map((k,i)=>[k,i]).sort(([a],[b])=>R.mR(b)-R.mR(a)),s.ph!=='desc'),
      h.length===4&&s.ph!=='rd'?`<p class="kcap">${parName(R.mPar(h))} · ${R.mSum(h)>30?`Juego de ${R.mSum(h)}`:`Punto: ${R.mSum(h)}`}</p>`:'');
    tap(E,i=>{ui.sel=sel.includes(i)?sel.filter(x=>x!==i):[...sel,i];c.again()});
    if(go&&s.ph==='mus')acts(c,[['Mus',{t:'mus'}],['No hay mus',{t:'no'},'alt']]);
    if(go&&s.ph==='desc'&&sel.length)acts(c,[[`Cambiar ${pl(sel.length,'carta','cartas')}`,{t:'desc',l:sel}]]);
    if(go&&s.ph==='lan'){const b=s.b;acts(c,b.by<0?[['Paso',{t:'pa'},'alt'],['Envido 2',{t:'en',n:2}],['Envido 5',{t:'en',n:5}],['¡Órdago!',{t:'or'},'ult']]:b.od?[['Quiero el órdago',{t:'qu'},'ult'],['No quiero',{t:'nq'},'alt']]:[['Quiero',{t:'qu'}],['No quiero',{t:'nq'},'alt'],['2 más',{t:'en',n:2},'alt'],['5 más',{t:'en',n:5},'alt'],['¡Órdago!',{t:'or'},'ult']])}
    if(s.ph==='rd')ended(c,s.od>=0?`Órdago a ${L[s.od].toLowerCase()}`:'Recuento',s.h.map((x,i)=>`<div class="kres"><b>${esc(c.n(i))}</b> <small>${parName(R.mPar(x))} · ${R.mSum(x)}</small>${row(x,'mini')}</div>`).join('')+(s.od>=0?'':tab(['Lance','Para','Piedras'],s.ac.map(([la,k,n])=>[L[la],esc(names(c,range(s.np,i=>i).filter(i=>i%2===k))),n]))));
  }};

/* ---------- Póker ---------- */
const PH=['Carta alta','Pareja','Dobles parejas','Trío','Escalera','Color','Full','Póker','Escalera de color'];
U.poker={n:'Póker',time:'30 min',d:'Texas Hold\'em con fichas de juego, sin dinero.',col,
  rules:['Cada jugador recibe dos cartas tapadas. En la mesa salen cinco comunes: tres, una y una, con una ronda de apuestas antes y después de cada tanda.','Puedes <b>pasar</b>, <b>igualar</b>, <b>subir</b> o <b>retirarte</b>. Gana el bote la mejor jugada de cinco cartas, o el último que quede.','De menos a más: carta alta, pareja, dobles parejas, trío, escalera, color, full, póker y escalera de color.','Las dos <b>ciegas</b> son apuestas obligatorias. Se duplican cada dos vueltas a la mesa.','Quien se queda sin fichas queda fuera. Gana quien se las lleva todas. Son fichas de juego, sin dinero.'],
  stat:(s,i)=>{const l=[pl(s.ch[i],'ficha','fichas')];if(!s.in[i])return 'Fuera';if(s.ph==='play'){if(s.fo[i])l.push('retirado');else if(!s.ch[i])l.push('todo dentro');if(s.bt[i])l.push(`apuesta ${s.bt[i]}`)}if(i===s.d)l.push('reparte');return l.join(' · ')},
  note:(s,c)=>{const [k,a,b]=s.n.split('.'),A=c.n(a);return {retira:`${A} se retira.`,pasa:`${A} pasa.`,iguala:`${A} iguala.`,sube:`${A} sube a ${b}.`,todo:`${A} va con todo: ${b}.`}[k]||''},
  hint:c=>c.s.ph==='rd'?'':c.s.cb>c.s.bt[c.me]?`Tienes que poner ${Math.min(c.s.ch[c.me],c.s.cb-c.s.bt[c.me])} para seguir.`:'Puedes pasar o apostar.',
  paint(E,c){
    const {s,me}=c,h=me>=0?s.h[me]:[],pot=s.to.reduce((a,b)=>a+b,0),b=R.blind(s),mine=h.length&&s.c.length?PH[R.handBest([...h,...s.c])[0]]:'';
    E.innerHTML=table(`<p class="kcap">Mano ${s.rd} · ciegas ${b/2} y ${b}</p>`,`<div class="krow mesa five">${range(5,i=>s.c[i]?show(s.c[i]):'<span class="gap"></span>').join('')}</div>`,`<p class="kpot">Bote: <b>${pot}</b></p>`,
      s.ph==='play'&&h.length?`<div class="${s.fo[me]?'kout':''}">${hand(c,h,[],[],sorted(h),1)}</div>${mine&&!s.fo[me]?`<p class="kcap">Tienes: ${mine.toLowerCase()}</p>`:''}`:'');
    if(c.can&&s.ph==='play'){
      const need=s.cb-s.bt[me],top=s.bt[me]+s.ch[me],l=[];if(need>0)l.push(['Retirarse',{t:'f'},'alt']);l.push([need<=0?'Pasar':need>=s.ch[me]?`Ir con todo (${s.ch[me]})`:`Igualar ${need}`,{t:'c'}]);
      if(!s.ac[me]&&top>s.cb){const min=s.cb+s.mr,V=[...new Set([min,s.cb+Math.max(s.mr,Math.round((pot+Math.max(0,need))/2)),s.cb+Math.max(s.mr,pot+Math.max(0,need))])].filter(n=>n<top);
        V.forEach(n=>l.push([`${s.cb?'Subir a':'Apostar'} ${n}`,{t:'r',n},'alt']));l.push([`Todo: ${top}`,{t:'r',n:top},'ult'])}
      acts(c,l)}
    if(s.ph==='rd'){const w=s.pu.flatMap((v,i)=>v>s.to[i]?[i]:[]);ended(c,w.length?`${esc(names(c,w))} ${w.length>1?'se reparten':'se lleva'} el bote`:'Bote repartido',s.sh?s.h.map((x,i)=>x.length&&!s.fo[i]?`<div class="kres"><b>${esc(c.n(i))}</b> <small>${PH[s.hv[i][0]]}${s.pu[i]?` · recibe ${s.pu[i]}`:''}</small>${row(x,'mini')}</div>`:'').join(''):'<p class="mj-sub">Los demás se han retirado.</p>')}
  }};

/* ---------- El burro ---------- */
const BUR=n=>[...'BURRO'].map((l,i)=>i<n?l:'·').join(' ');
U.burro={n:'El burro',time:'10 min',d:'Junta cuatro iguales y pon la mano en el centro antes que nadie.',col,hl:()=>false,
  rules:['Cada persona tiene cuatro cartas. Todos elegís una <b>a la vez</b> y se la pasáis a quien va detrás en la lista.','Cuando tengas <b>cuatro iguales</b>, pulsa <b>«¡Burro!»</b>. Los demás tienen que pulsarlo también, lo más rápido posible.','Quien llega el último se lleva una letra de la palabra B-U-R-R-O.','Si pulsas sin tener cuatro iguales y nadie lo ha dicho antes, la letra es para ti.','Quien completa la palabra es el burro.'],
  stat:(s,i)=>`${s.b[i]?BUR(s.b[i]):'sin letras'}${s.ph==='pl'&&s.b[i]<5&&s.c[i]>=0?' · carta elegida':s.ph==='bu'&&s.o.includes(i)?' · mano puesta':''}`,
  who:(s,c)=>c.end?s.b.some(v=>v>=5)&&s.go===1?`¡${c.n(s.lo)} es el burro!`:'':s.ph==='rd'?'':s.ph==='bu'?'¡Burro!':c.me>=0&&s.b[c.me]<5?s.c[c.me]<0?'Elige una carta':'Esperando a los demás':'Van pasando cartas',
  note:(s,c)=>{const [k,a]=s.n.split('.');return {burro:`¡${c.n(a)} tiene cuatro iguales!`,falso:`${c.n(a)} ha dicho burro sin tener cuatro iguales.`,tarde:`${c.n(a)} ha llegado tarde.`}[k]||''},
  hint:c=>c.s.ph==='bu'?'¡Pulsa el botón ya!':c.s.ph==='rd'?'':R.four(c.s.h[c.me])?'¡Tienes cuatro iguales! Pulsa «¡Burro!».':'La que elijas pasa a la siguiente persona.',
  paint(E,c){
    const {s,me}=c,h=me>=0?s.h[me]:[],on=c.can&&s.ph==='pl';
    E.innerHTML=table(s.ph==='rd'?'':`<div class="kbur"><button id="kc-b" class="${s.ph==='bu'?'ya':''}" ${me>=0&&s.b[me]<5&&!c.ui.sent&&s.ph!=='rd'&&!c.end&&!s.o.includes(me)?'':'disabled'}>¡Burro!</button></div>`,
      s.ph==='rd'?`<p class="kcap">${s.o.length?`Orden: ${list([...s.o,s.lo].map(i=>esc(c.n(i))))}.`:''}</p>${row(s.o.length?s.h[s.o[0]]:s.h[s.lo])}`:h.length?hand(c,h,on?idx(h):[]):'<p class="kcap">Estás mirando la partida.</p>');
    tap(E,i=>c.send({t:'p',i}));const b=document.getElementById('kc-b');if(b)b.onclick=()=>c.send({t:'b'});
    if(s.ph==='rd')ended(c,`Letra para ${esc(c.n(s.lo))}`,`<p class="kbl">${BUR(s.b[s.lo])}</p>`)
  }};

const fan=(bg,l)=>th(bg,l.map((k,i)=>{const n=l.length,a=(i-(n-1)/2);return `<g transform="translate(${80+a*(n>4?25:33)-23} ${14+Math.abs(a)*3}) rotate(${a*7} 23 36)">${(k?card(k):back).replace('<svg','<svg width="46" height="69"')}</g>`}).join(''));
const TH={brisca:fan('#1f5c42',['o1','o3','cR']),tute:fan('#5b2b4e',['eC','eR','bC','bR']),mus:fan('#7a2a2a',['oR','c3','eR','bR']),escoba:fan('#a65a1e',['o7','cS']),chinchon:fan('#1f4d7a',['e4','e5','e6','e7','eS']),cinquillo:fan('#6b6a1c',['c4','c5','c6']),siete:fan('#2d5b63',['b7','oS']),mentiroso:fan('#3a3350',['','b1','']),poker:fan('#143d2b',['pT','pJ','pQ','pK','pA']),blackjack:fan('#1d2a44',['hA','tK']),burro:fan('#6a4a2a',['oC','cC','eC','bC'])};
const REASON={rondas:'Gana las rondas acordadas.',tute:'Con un tute.',masp:'Tiene más puntos.',chinchon:'Chinchón: siete cartas seguidas del mismo palo.',eliminados:'Es la última persona en juego.',fichasb:'Se cuentan las fichas.',fichasp:'Se queda con todas las fichas.',piedras:'Llega a las piedras acordadas.',ordago:'Gana el órdago.',burro:'Ha completado la palabra.',ultimo:'Es la única persona que no es burro.'};
return {U,TH,REASON,H:{cap,pl,list,acts,ended,tab}};
};
