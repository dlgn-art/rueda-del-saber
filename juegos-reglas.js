// Reglas de los juegos de mesa. Sin pantalla ni conexión: cada juego guarda su partida en un objeto
// sencillo (solo números, textos cortos y listas) y lo cambia con act(). Solo lo ejecuta el anfitrión;
// las demás páginas usan estas funciones para saber qué jugadas son posibles.
//   init(n,cfg)   partida nueva para n jugadores
//   can(s,i)      ¿puede jugar ahora el jugador i?
//   act(s,i,a)    0 = jugada no válida, 1 = hecha, 2 = hecha sin cerrar el turno común
//   over(s)       null o {w:[ganadores],r:motivo}
//   auto(s)       jugada automática para quien se ha ido (solo juegos de varios)
{
const rnd=n=>Math.floor(Math.random()*n);
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const put=(b,i,c)=>b.slice(0,i)+c+b.slice(i+1);
const sum=a=>a.reduce((x,y)=>x+y,0);
const D8=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const at8=(r,c)=>r>=0&&r<8&&c>=0&&c<8?r*8+c:-1;
const G={};

/* ---------- Cuatro en raya: 7 columnas por 6 filas ---------- */
const line4=b=>{
  for(let r=0;r<6;r++)for(let c=0;c<7;c++){const x=b[r*7+c];if(x==='.')continue;
    for(const [dr,dc] of[[0,1],[1,0],[1,1],[1,-1]]){
      const l=range(4,k=>[r+dr*k,c+dc*k]);
      if(l.every(([y,z])=>y<6&&z>=0&&z<7&&b[y*7+z]===x))return l.map(([y,z])=>y*7+z)}}
  return null};
G.cuatro={min:2,max:2,
  init:()=>({b:'.'.repeat(42),t:0,l:-1}),
  can:(s,i)=>s.t===i,
  act(s,i,a){
    if(!int(a.c,0,6))return 0;
    for(let r=5;r>=0;r--)if(s.b[r*7+a.c]==='.'){s.l=r*7+a.c;s.b=put(s.b,s.l,i);s.t=1-i;return 1}
    return 0},
  over:s=>line4(s.b)?{w:[1-s.t],r:'linea'}:s.b.includes('.')?null:{w:[],r:'lleno'}};

/* ---------- Reversi ---------- */
const revFlips=(b,i,me)=>{
  if(b[i]!=='.')return [];const r=i>>3,c=i&7,out=[],m=String(me);
  for(const [y,x] of D8){const l=[];let k=1,p;while((p=at8(r+y*k,c+x*k))>=0&&b[p]!=='.'&&b[p]!==m){l.push(p);k++}if(p>=0&&b[p]===m)out.push(...l)}
  return out};
const revMoves=(b,me)=>range(64,i=>i).filter(i=>revFlips(b,i,me).length);
const count=(b,x)=>b.split(x).length-1;
G.reversi={min:2,max:2,
  init:()=>({b:'.'.repeat(27)+'10'+'.'.repeat(6)+'01'+'.'.repeat(27),t:0,l:-1,f:[],n:''}),
  can:(s,i)=>s.t===i,
  act(s,i,a){
    if(!int(a.i,0,63))return 0;const f=revFlips(s.b,a.i,i);if(!f.length)return 0;
    [a.i,...f].forEach(p=>s.b=put(s.b,p,i));s.l=a.i;s.f=f;s.n='';
    if(revMoves(s.b,1-i).length)s.t=1-i;else if(revMoves(s.b,i).length)s.n='pasa.'+(1-i);
    return 1},
  over(s){if(revMoves(s.b,0).length||revMoves(s.b,1).length)return null;const x=count(s.b,'0'),y=count(s.b,'1');return {w:x===y?[]:[x>y?0:1],r:'fichas'}}};

/* ---------- Damas españolas ----------
   Peón: avanza y captura hacia delante. Dama: se mueve a distancia. Capturar es obligatorio, y siempre
   la captura con más piezas; a igual número, la que se lleva más damas. */
const damSide=x=>x==='.'?-1:x.toLowerCase()==='w'?0:1;
const damKing=x=>x==='W'||x==='B';
function damMoves(b,me){
  const caps=[],quiet=[],fw=me?1:-1;
  for(let i=0;i<64;i++){
    if(damSide(b[i])!==me)continue;
    const king=damKing(b[i]),base=put(b,i,'.');
    const dirs=[[-1,-1],[-1,1],[1,-1],[1,1]].filter(d=>king||d[0]===fw);
    const jump=(p,path,x)=>{
      let any=false;
      for(const [y,z] of dirs){
        let r=(p>>3)+y,c=(p&7)+z,q=at8(r,c);
        if(king)while(q>=0&&base[q]==='.'){r+=y;c+=z;q=at8(r,c)}
        if(q<0||damSide(base[q])!==1-me||x.includes(q))continue;
        r+=y;c+=z;let t=at8(r,c);
        while(t>=0&&base[t]==='.'){any=true;jump(t,[...path,t],[...x,q]);if(!king)break;r+=y;c+=z;t=at8(r,c)}
      }
      if(!any&&x.length)caps.push({p:path,x});
    };
    jump(i,[i],[]);
    if(!caps.length)for(const [y,z] of dirs){let r=(i>>3)+y,c=(i&7)+z,q=at8(r,c);while(q>=0&&b[q]==='.'){quiet.push({p:[i,q],x:[]});if(!king)break;r+=y;c+=z;q=at8(r,c)}}
  }
  if(!caps.length)return quiet;
  const val=m=>m.x.length*100+m.x.filter(q=>damKing(b[q])).length,top=Math.max(...caps.map(val));
  return caps.filter(m=>val(m)===top);
}
G.damas={min:2,max:2,duel:1,
  init:()=>({b:range(64,i=>((i>>3)+i)&1?i<24?'b':i>39?'w':'.':'.').join(''),t:0,l:[],q:0,h:[]}),
  can:(s,i)=>s.t===i,
  act(s,i,a){
    if(!Array.isArray(a.p))return 0;const k=a.p.join(),m=damMoves(s.b,i).find(m=>m.p.join()===k);if(!m)return 0;
    const f=m.p[0],t=m.p[m.p.length-1];let x=s.b[f];const man=!damKing(x);
    if(man&&(t>>3)===(i?7:0))x=x.toUpperCase();
    s.b=put(s.b,f,'.');m.x.forEach(q=>s.b=put(s.b,q,'.'));s.b=put(s.b,t,x);
    s.l=m.p;s.q=man||m.x.length?0:s.q+1;s.t=1-i;
    if(!s.q)s.h=[];s.h.push(s.b.replace(/\./g,'')+hash(s.b)+s.t);return 1},
  over(s){
    if(!damMoves(s.b,s.t).length)return {w:[1-s.t],r:/[wW]/.test(s.b)&&/[bB]/.test(s.b)?'sinmov':'sinfichas'};
    if(s.h.filter(x=>x===s.h[s.h.length-1]).length>=3&&s.h.length)return {w:[],r:'repite'};
    return s.q>=50?{w:[],r:'cincuenta'}:null}};
function hash(t){let a=5381,b=52711;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=(a*33^c)>>>0;b=(b*31+c)>>>0}return a.toString(36)+b.toString(36)}

/* ---------- Ajedrez ----------
   b: 64 casillas desde a8, blancas en mayúsculas. c: enroques que quedan. e: casilla de captura al paso. */
const chW=x=>x<'a';
const KN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
const ORT=[[0,1],[0,-1],[1,0],[-1,0]],DIA=[[1,1],[1,-1],[-1,1],[-1,-1]];
// ¿Ataca el bando w la casilla i?
function chAtt(b,i,w){
  const r=i>>3,c=i&7,is=(p,k)=>p>=0&&b[p]!=='.'&&chW(b[p])===w&&k.includes(b[p].toLowerCase());
  for(const [y,x] of KN)if(is(at8(r+y,c+x),'n'))return true;
  for(const [y,x] of D8)if(is(at8(r+y,c+x),'k'))return true;
  const d=w?1:-1;if(is(at8(r+d,c-1),'p')||is(at8(r+d,c+1),'p'))return true;
  for(const [ds,k] of[[ORT,'rq'],[DIA,'bq']])for(const [y,x] of ds){let n=1,p;while((p=at8(r+y*n,c+x*n))>=0&&b[p]==='.')n++;if(is(p,k))return true}
  return false}
const chKing=(b,w)=>b.indexOf(w?'K':'k');
const chCheck=s=>chAtt(s.b,chKing(s.b,!s.t),!!s.t);
function chBoard(s,m){
  let b=s.b,x=b[m.f];const w=chW(x),k=x.toLowerCase();
  if(k==='p'&&m.t===s.e)b=put(b,m.t+(w?8:-8),'.');
  if(k==='k'&&Math.abs(m.t-m.f)===2){const R=m.t>m.f?[m.f+3,m.f+1]:[m.f-4,m.f-1];b=put(put(b,R[1],b[R[0]]),R[0],'.')}
  if(m.p)x=w?m.p.toUpperCase():m.p;
  return put(put(b,m.f,'.'),m.t,x)}
function chMoves(s){
  const w=!s.t,b=s.b,out=[],add=(f,t,p)=>{const m={f,t};if(p)m.p=p;if(!chAtt(chBoard(s,m),chKing(chBoard(s,m),w),!w))out.push(m)};
  for(let i=0;i<64;i++){
    if(b[i]==='.'||chW(b[i])!==w)continue;const r=i>>3,c=i&7,k=b[i].toLowerCase();
    const free=p=>p>=0&&(b[p]==='.'||chW(b[p])!==w);
    if(k==='p'){
      const d=w?-1:1,go=t=>(t>>3)===(w?0:7)?['q','r','b','n'].forEach(p=>add(i,t,p)):add(i,t),a=at8(r+d,c);
      if(a>=0&&b[a]==='.'){go(a);const t=at8(r+2*d,c);if(r===(w?6:1)&&b[t]==='.')add(i,t)}
      for(const x of[-1,1]){const t=at8(r+d,c+x);if(t>=0&&(b[t]!=='.'?chW(b[t])!==w:t===s.e))go(t)}
    }else if(k==='n'||k==='k'){
      for(const [y,x] of k==='n'?KN:D8){const t=at8(r+y,c+x);if(free(t))add(i,t)}
      if(k==='k'&&!chAtt(b,i,!w))for(const [f,t,e] of w?[['K',62,[61,62]],['Q',58,[59,58,57]]]:[['k',6,[5,6]],['q',2,[3,2,1]]])
        if(s.c.includes(f)&&e.every(p=>b[p]==='.')&&!chAtt(b,e[0],!w))add(i,t);
    }else for(const [y,x] of k==='r'?ORT:k==='b'?DIA:D8){let n=1,t;while((t=at8(r+y*n,c+x*n))>=0){if(free(t))add(i,t);if(b[t]!=='.')break;n++}}
  }
  return out}
function chDo(s,m){
  const k=s.b[m.f].toLowerCase(),eat=s.b[m.t]!=='.'||k==='p',old=s.c;s.b=chBoard(s,m);
  const lost={60:'KQ',63:'K',56:'Q',4:'kq',7:'k',0:'q'};
  s.c=[...s.c].filter(x=>!(lost[m.f]||'').includes(x)&&!(lost[m.t]||'').includes(x)).join('');
  s.e=k==='p'&&Math.abs(m.t-m.f)===16?(m.t+m.f)/2:-1;s.h=eat?0:s.h+1;s.t=1-s.t;s.l=[m.f,m.t];
  // La casilla al paso solo cuenta para la repetición si de verdad se puede capturar.
  if(s.e>=0&&!chMoves(s).some(x=>x.t===s.e&&s.b[x.f].toLowerCase()==='p'))s.e=-1;
  if(eat||old!==s.c)s.r=[];s.r.push(hash(s.b+s.t+s.c+s.e));return s}
G.ajedrez={min:2,max:2,duel:1,
  init:()=>({b:'rnbqkbnrpppppppp'+'.'.repeat(32)+'PPPPPPPPRNBQKBNR',t:0,c:'KQkq',e:-1,h:0,l:[],r:[]}),
  can:(s,i)=>s.t===i,
  act(s,i,a){const m=chMoves(s).find(m=>m.f===a.f&&m.t===a.d&&(m.p||'')===(a.p||''));if(!m)return 0;chDo(s,m);return 1},
  over(s){
    if(!chMoves(s).length)return chCheck(s)?{w:[1-s.t],r:'mate'}:{w:[],r:'ahogado'};
    if(s.h>=100)return {w:[],r:'cincuenta'};
    if(s.r.length&&s.r.filter(x=>x===s.r[s.r.length-1]).length>=3)return {w:[],r:'repite'};
    const l=range(64,i=>[s.b[i].toLowerCase(),((i>>3)+i)&1]).filter(([x])=>x!=='.'&&x!=='k');
    if(!l.length||l.length===1&&'bn'.includes(l[0][0])||l.every(([x,c])=>x==='b'&&c===l[0][1]))return {w:[],r:'material'};
    return null}};

/* ---------- Hundir la flota: tablero de 10 por 10, los barcos no se tocan ----------
   Barco: [fila, columna, largo, 1 si es vertical]. Disparos: . nada, a agua, t tocado, h hundido */
const FLOTA=[4,3,3,2,2,2,1,1,1,1];
const cells=([r,c,n,v])=>range(n,k=>(r+(v?k:0))*10+c+(v?0:k));
const around=i=>{const r=Math.floor(i/10),c=i%10,o=[];for(let y=-1;y<2;y++)for(let x=-1;x<2;x++)if(r+y>=0&&r+y<10&&c+x>=0&&c+x<10)o.push((r+y)*10+c+x);return o};
const inside=([r,c,n,v])=>int(r,0,v?10-n:9)&&int(c,0,v?9:10-n);
function fleetBad(f){ // índices de los barcos mal colocados
  const own={},bad=new Set();f.forEach((s,i)=>{if(!inside(s))bad.add(i);else cells(s).forEach(p=>{if(own[p]!=null){bad.add(i);bad.add(own[p])}own[p]=i})});
  f.forEach((s,i)=>{if(inside(s))cells(s).forEach(p=>around(p).forEach(q=>{if(own[q]!=null&&own[q]!==i){bad.add(i);bad.add(own[q])}}))});return [...bad]}
function fleet(){
  for(;;){const f=[];let ok=true;
    for(const n of FLOTA){let k=0,s;do{const v=n>1?rnd(2):0;s=[rnd(v?11-n:10),rnd(v?10:11-n),n,v]}while(fleetBad([...f,s]).length&&++k<200);if(k>=200){ok=false;break}f.push(s)}
    if(ok)return f}}
G.flota={min:2,max:2,duel:1,hidden:1,
  init:()=>({ph:'put',t:0,f:[[],[]],m:['.'.repeat(100),'.'.repeat(100)],l:-1,n:''}),
  can:(s,i)=>s.ph==='put'?!s.f[i].length:s.t===i,
  act(s,i,a){
    if(s.ph==='put'){
      const f=a.f;if(!Array.isArray(f)||f.length!==10||!f.every((x,k)=>Array.isArray(x)&&x.length===4&&x[2]===FLOTA[k]&&int(x[3],0,1))||fleetBad(f).length)return 0;
      s.f[i]=f.map(x=>x.slice());if(!s.f[1-i].length)return 2;s.ph='play';return 1}
    const e=1-i;if(!int(a.i,0,99)||s.m[e][a.i]!=='.')return 0;
    s.l=a.i;const b=s.f[e].find(x=>cells(x).includes(a.i));
    if(!b){s.m[e]=put(s.m[e],a.i,'a');s.t=e;s.n='agua.'+i;return 1}
    s.m[e]=put(s.m[e],a.i,'t');s.n='tocado.'+i;
    if(cells(b).every(p=>s.m[e][p]==='t')){cells(b).forEach(p=>{s.m[e]=put(s.m[e],p,'h')});cells(b).forEach(p=>around(p).forEach(q=>{if(s.m[e][q]==='.')s.m[e]=put(s.m[e],q,'a')}));s.n='hundido.'+i}
    return 1},
  over(s){for(const i of[0,1])if(s.ph==='play'&&count(s.m[i],'h')===20)return {w:[1-i],r:'flota'};return null}};

/* ---------- Dominó ----------
   Ficha: dos cifras. c: cadena de izquierda a derecha, ya orientada. */
const pips=t=>+t[0]+ +t[1];
const ends=s=>s.c.length?[s.c[0][0],s.c[s.c.length-1][1]]:null;
function domMoves(s,i){
  const e=ends(s),o=[];s.h[i].forEach((t,k)=>{
    if(!e){if(!s.fo||t===s.fo)o.push({i:k,e:1});return}
    if(t.includes(e[0]))o.push({i:k,e:0});if(t.includes(e[1]))o.push({i:k,e:1})});return o}
const side=(s,i)=>s.eq?i%2:i;
function deal(s){
  const all=[];for(let a=0;a<7;a++)for(let b=a;b<7;b++)all.push(`${a}${b}`);const d=mix(all);
  s.h=range(s.np,()=>d.splice(0,7).sort());s.p=s.np===4?[]:d;s.c=[];s.fo='';s.ps=0;s.ph='play';s.rw=-1;s.rp=0;s.l=-1;s.w=-1}
G.domino={min:2,max:4,hidden:1,
  opts:[{k:'pts',l:'La partida termina',o:[[0,'A una ronda'],[50,'A 50 puntos'],[100,'A 100 puntos']],d:50},{k:'eq',l:'Con cuatro jugadores',o:[[1,'Por parejas'],[0,'Todos contra todos']],d:1}],
  init(np,cfg){
    const s={np,eq:np===4&&cfg.eq?1:0,go:cfg.pts,n:'',rd:1};s.sc=range(s.eq?2:np,()=>0);deal(s);
    // Abre quien tiene el doble más alto (o, si no hay dobles, la ficha más alta) y tiene que jugarlo.
    const v=t=>(t[0]===t[1]?100:0)+pips(t),all=s.h.flatMap((h,i)=>h.map(t=>[v(t),i,t])).sort((a,b)=>b[0]-a[0])[0];
    s.t=s.st=all[1];s.fo=all[2];return s},
  can:(s,i)=>s.ph==='rd'||s.t===i,
  act(s,i,a){
    if(s.ph==='rd'){if(a.t!=='next')return 0;s.st=(s.st+1)%s.np;deal(s);s.t=s.st;s.rd++;s.n='';return 1}
    const mv=domMoves(s,i);
    if(a.t==='dr'){if(mv.length||!s.p.length)return 0;s.h[i].push(s.p.pop());s.n='roba.'+i;if(!s.p.length&&!domMoves(s,i).length)next(s);return 1}
    if(!mv.some(m=>m.i===a.i&&m.e===a.e))return 0;
    let t=s.h[i].splice(a.i,1)[0];const e=ends(s);
    if(!e)s.c=[t];else if(a.e){if(t[0]!==e[1])t=t[1]+t[0];s.c.push(t)}else{if(t[1]!==e[0])t=t[1]+t[0];s.c.unshift(t)}
    s.l=a.e||!e?s.c.length-1:0;s.fo='';s.ps=0;s.n='';
    if(!s.h[i].length)round(s,i,'domino');else next(s);return 1},
  auto(s){if(s.ph==='rd')return {t:'next'};const m=domMoves(s,s.t);return m.length?{t:'p',...m[rnd(m.length)]}:{t:'dr'}},
  over(s){
    if(s.ph!=='rd')return null;const top=Math.max(...s.sc);if(s.go?top<s.go:false)return null;
    const w=s.go?s.sc.indexOf(top):s.rw;return {w:range(s.np,i=>i).filter(i=>w>=0&&side(s,i)===w),r:s.go?'puntos':s.rw<0?'cierre':'domino'}}};
// Pasa el turno saltando a quien no puede jugar ni robar; si nadie puede, la ronda se cierra.
function next(s){
  const out=[];
  for(let k=1;k<=s.np;k++){const j=(s.t+k)%s.np;if(domMoves(s,j).length||s.p.length){s.t=j;if(out.length)s.n='pasa.'+out.join('.');return}out.push(j)}
  round(s,-1,'cierre')}
function round(s,i,why){
  const pt=range(s.sc.length,k=>sum(s.h.flatMap((h,j)=>side(s,j)===k?h.map(pips):[])));
  if(i>=0)s.rw=side(s,i);
  // En un cierre gana la mano con menos puntos; con empate entre rivales, nadie puntúa.
  else{const each=s.h.map(h=>sum(h.map(pips))),m=Math.min(...each),w=[...new Set(each.flatMap((v,j)=>v===m?[side(s,j)]:[]))];s.rw=w.length===1?w[0]:-1}
  s.rp=s.rw<0?0:sum(pt)-pt[s.rw];if(s.rw>=0)s.sc[s.rw]+=s.rp;s.ph='rd';s.n=why;s.w=i}

/* ---------- Parchís ----------
   Avance de cada ficha: 0 en casa, 1 a 64 en el circuito, 65 a 71 en su pasillo y 72 en la meta. */
const SAL=[5,22,39,56],SEG=[5,12,17,22,29,34,39,46,51,56,63,68];
const parSq=(col,p)=>p>=1&&p<=64?(SAL[col]+p-2)%68+1:0; // casilla numerada, 0 si no está en el circuito
const parAt=(s,sq)=>{const o=[];s.f.forEach((fs,i)=>fs.forEach((p,k)=>{if(p&&parSq(s.col[i],p)===sq)o.push([i,k])}));return o};
const parFull=(s,i,p)=>{ // ocupantes del punto al que llega la ficha
  const q=parSq(s.col[i],p);return q?parAt(s,q):p<72?s.f[i].flatMap((x,k)=>x===p?[[i,k]]:[]):[]};
const parBar=l=>l.length===2&&l[0][0]===l[1][0];
function parMoves(s){
  const i=s.t,n=s.n1,F=s.f[i];if(s.ph!=='mv')return [];
  if(n===5&&!s.bo&&F.includes(0)){const l=parFull(s,i,1);if(l.filter(x=>x[0]===i).length<2)return [F.indexOf(0)]}
  const ok=k=>{const p=F[k];if(!p||p===72||p+n>72)return false;for(let q=1;q<=n;q++)if(p+q<72&&parBar(parFull(s,i,p+q)))return false;return p+n===72||parFull(s,i,p+n).length<2};
  const seen=new Set(),m=F.map((_,k)=>k).filter(k=>ok(k)&&!seen.has(F[k])&&seen.add(F[k]));
  // Con un 6 hay que abrir la barrera propia si se puede.
  if(s.d===6&&!s.bo){const b=m.filter(k=>F[k]<72&&F.filter(x=>x===F[k]).length===2);if(b.length)return b}
  return m}
function parEnd(s){ // termina el movimiento: premios pendientes, repetir con 6 o pasar turno
  while(s.pr.length){s.n1=s.pr.shift();s.bo=1;s.ph='mv';if(parMoves(s).length)return;s.n.push('pierde.'+s.t+'.'+s.n1)}
  s.bo=0;s.ph='roll';if(s.d===6&&s.f[s.t].some(p=>p<72))return;s.x=0;s.lk=-1;s.t=(s.t+1)%s.f.length}
G.parchis={min:2,max:4,
  opts:[{k:'fi',l:'Fichas por jugador',o:[[4,'4, clásica'],[2,'2, rápida']],d:4}],
  init:(np,cfg)=>({f:range(np,()=>range(cfg.fi,k=>k?0:1)),col:np===2?[0,2]:range(np,i=>i),t:0,ph:'roll',d:0,n1:0,bo:0,x:0,lk:-1,pr:[],mv:[],n:[]}),
  can:(s,i)=>s.t===i,
  act(s,i,a){
    if(a.t==='roll'&&s.ph==='roll'){
      s.d=1+rnd(6);s.mv=[];s.n=[];s.x=s.d===6?s.x+1:0;
      if(s.x===3){ // tercer 6: vuelve a casa la última ficha movida, salvo que ya esté en su pasillo
        const k=s.lk;s.n.push('tres.'+i);if(k>=0&&s.f[i][k]<65){s.mv.push([i,k,s.f[i][k],0]);s.f[i][k]=0}
        s.x=0;s.lk=-1;s.t=(i+1)%s.f.length;return 1}
      s.n1=s.d===6&&!s.f[i].includes(0)?7:s.d;s.bo=0;s.ph='mv';
      if(!parMoves(s).length){s.n.push('nada.'+i);parEnd(s)}return 1}
    if(a.t!=='mv'||!parMoves(s).includes(a.i))return 0;
    s.mv=[];s.n=[];const from=s.f[i][a.i],to=from?from+s.n1:1,sq=parSq(s.col[i],to);
    // Se come en casillas normales, y en la propia salida si está llena.
    const l=sq?parAt(s,sq).filter(x=>x[0]!==i):[],all=sq?parAt(s,sq).length:0;
    s.f[i][a.i]=to;s.lk=a.i;s.mv.push([i,a.i,from,to]);
    if(l.length&&(!SEG.includes(sq)||!from&&all===2)){const [j,k]=l[l.length-1];s.mv.push([j,k,s.f[j][k],0]);s.f[j][k]=0;s.pr.push(20);s.n.push('come.'+i+'.'+j)}
    if(to===72){s.pr.push(10);s.n.push('meta.'+i)}
    if(s.f[i].every(p=>p===72)){s.pr=[];s.ph='fin';return 1}
    parEnd(s);return 1},
  auto(s){if(s.ph==='roll')return {t:'roll'};const m=parMoves(s);return {t:'mv',i:m[rnd(m.length)]}},
  over(s){const i=s.f.findIndex(f=>f.every(p=>p===72));return i<0?null:{w:[i],r:'casa'}}};

/* ---------- Última carta ----------
   Carta: color (r, a, v, z; n si es comodín) y valor: 0 a 9, S salta, R cambia el sentido, D roba dos,
   W comodín, F comodín roba cuatro. x: carta en la mesa, c: color que manda, ac: robo acumulado. */
const uniOk=(s,k)=>s.ac?(k[1]==='F'||k[1]==='D'&&s.x[1]==='D'):k[0]==='n'||k[0]===s.c||k[1]===s.x[1];
const uniMoves=(s,i)=>s.h[i].flatMap((k,j)=>uniOk(s,k)&&(s.dw<0||s.dw===j)?[j]:[]);
function uniDraw(s,i,n){
  let got=0;for(;n>0;n--){if(!s.p.length){s.p=mix(s.q);s.q=[]}if(!s.p.length)break;s.h[i].push(s.p.pop());got++}return got}
const uniNext=(s,n=1)=>{const N=s.h.length;s.t=((s.t+s.d*n)%N+N)%N;s.dw=-1};
G.ultima={min:2,max:8,hidden:1,
  opts:[{k:'ac',l:'Cartas de robar',o:[[1,'Se acumulan'],[0,'No se acumulan']],d:1}],
  init(np,cfg){
    const d=[];for(const c of'ravz'){d.push(c+'0');for(const v of'123456789SRD')d.push(c+v,c+v)}for(let i=0;i<4;i++)d.push('nW','nF');
    const s={p:mix(d),q:[],t:0,d:1,ac:0,dw:-1,st:cfg.ac,n:[],z:0};s.h=range(np,()=>s.p.splice(0,7));
    const i=s.p.findIndex(k=>/\d/.test(k));s.x=s.p.splice(i,1)[0];s.c=s.x[0];return s},
  can:(s,i)=>s.t===i,
  act(s,i,a){
    if(a.t==='dr'){
      if(s.dw>=0)return 0;const n=s.ac||1,got=uniDraw(s,i,n);s.n=['roba.'+i+'.'+got];s.z=got?0:s.z+1;
      if(s.ac||!got){s.ac=0;uniNext(s);return 1}
      // La carta recién robada se puede jugar; si no sirve, pasa el turno.
      if(uniOk(s,s.h[i][s.h[i].length-1]))s.dw=s.h[i].length-1;else uniNext(s);return 1}
    if(a.t==='ps'){if(s.dw<0)return 0;s.n=['pasa.'+i];uniNext(s);return 1}
    if(a.t!=='p'||!uniMoves(s,i).includes(a.i))return 0;
    const k=s.h[i][a.i],w=k[0]==='n';if(w&&!(typeof a.c==='string'&&/^[ravz]$/.test(a.c)))return 0;
    s.h[i].splice(a.i,1);s.q.push(s.x);s.x=k;s.c=w?a.c:k[0];s.n=[];s.z=0;const v=k[1],N=s.h.length;
    if(!s.h[i].length)return 1;
    if(s.h[i].length===1){if(a.u)s.n.push('ultima.'+i);else{uniDraw(s,i,2);s.n.push('olvido.'+i)}}
    if(v==='R')s.d=-s.d;
    if(v==='S'||v==='R'&&N===2){const j=((s.t+s.d)%N+N)%N;s.n.push('salta.'+j);uniNext(s,2)}
    else if(v==='D'||v==='F'){
      const n=v==='D'?2:4;
      if(s.st){s.ac+=n;uniNext(s)}
      else{const j=((s.t+s.d)%N+N)%N,got=uniDraw(s,j,n);s.n.push('castigo.'+j+'.'+got);uniNext(s,2)}}
    else{if(v==='R')s.n.push('sentido.'+i);uniNext(s)}
    return 1},
  auto(s){const m=uniMoves(s,s.t);if(!m.length)return {t:s.dw>=0?'ps':'dr'};const i=m[rnd(m.length)];return {t:'p',i,c:'ravz'[rnd(4)],u:1}},
  over(s){
    const i=s.h.findIndex(h=>!h.length);if(i>=0)return {w:[i],r:'cartas'};
    if(s.z<s.h.length)return null;const m=Math.min(...s.h.map(h=>h.length));return {w:s.h.flatMap((h,j)=>h.length===m?[j]:[]),r:'mazo'}}};

/* ---------- Parejas ---------- */
const PAR_MAX={ani:31,mon:49,cua:43}; // imágenes de cada colección
G.parejas={min:2,max:6,
  opts:[{k:'set',l:'Cartas',o:[['ani','Animales'],['cua','Cuadros'],['mon','Monumentos']],d:'ani'},{k:'sz',l:'Tamaño',o:[[8,'8 parejas'],[12,'12 parejas'],[18,'18 parejas']],d:12}],
  init(np,cfg){const ids=mix(range(PAR_MAX[cfg.set],i=>i)).slice(0,cfg.sz);return {set:cfg.set,d:mix([...ids,...ids]),o:range(cfg.sz*2,()=>-1),u:[],t:0,sc:range(np,()=>0),n:''}},
  can:(s,i)=>s.t===i,
  act(s,i,a){
    if(s.u.length===2)s.u=[];
    if(!int(a.i,0,s.d.length-1)||s.o[a.i]>=0||s.u.includes(a.i))return 0;
    s.u.push(a.i);s.n='';if(s.u.length<2)return 1;
    const [x,y]=s.u;if(s.d[x]===s.d[y]){s.o[x]=s.o[y]=i;s.sc[i]++;s.u=[];s.n='pareja.'+i}else{s.n='falla.'+i;s.t=(i+1)%s.sc.length}
    return 1},
  auto(s){const f=s.o.map((_,i)=>i).filter(i=>s.o[i]<0&&(s.u.length===2||!s.u.includes(i)));return {i:f[rnd(f.length)]}},
  over(s){if(s.o.some(x=>x<0))return null;const m=Math.max(...s.sc);const w=s.sc.flatMap((v,i)=>v===m?[i]:[]);return {w:w.length===s.sc.length?[]:w,r:'parejas'}}};

window.JUEGOS_R={G,range,mix,rnd,line4,revMoves,count,damMoves,damSide,damKing,chMoves,chCheck,chKing,chW,chDo,FLOTA,cells,fleetBad,fleet,inside,pips,ends,domMoves,side,SAL,SEG,parSq,parMoves,PAR_MAX,uniMoves};
}
