// Multijugador de La Rueda del Saber.
// Quien abre el enlace de empezar es el anfitrión: su página lleva el estado (función Host) y lo
// comparte con la sala. Los demás solo envían su jugada. La conexión está en net.js (solo en la web pública);
// dentro de Claude no hay net.js y la pestaña enlaza con la web.
{
const {CATS,illHtml,capHtml,esc,store,view,go}=window.RUEDA;
const NET=window.RUEDA_NET,WEB='https://dlgn-art.github.io/rueda-del-saber/';
const BASE=NET?location.href.split('#')[0]:WEB;
const N=36,MAXP=8,STREAK=3,MAXT=3,DUR={move:60,roll:60,pick:60,res:9};
const PCOL=['#c62f2f','#1f5fae','#117a4b','#7b3fb0','#b8480f','#0f7683','#a3246b','#45505c'];
const SP={again:'Tira otra vez',all:'Responden todos',wild:'Comodín',fly:'Vuelo'};
const SPD={again:'Vuelves a lanzar el dado sin responder.',all:'La misma pregunta para toda la mesa. Quien acierta gana un impulso.',wild:'Eliges la categoría de la pregunta.',fly:'Saltas a la casilla de porción más cercana que te falte.'};
const SQ=Array.from({length:N},(_,i)=>{const k=Math.floor(i/6),r=i%6;return r===0?{t:'hq',c:k}:r===3?{t:['again','all','wild','again','all','fly'][k]}:{t:'cat',c:(k+r)%6}});
const cell=i=>i<9?[0,i]:i<18?[i-9,9]:i<27?[9,27-i]:[36-i,0];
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
 fly:ico('<path d="M3 13L21 4l-6 17-4-7zM11 14L21 4"/>')};
const $=id=>document.getElementById(id);
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const rnd=n=>Math.floor(Math.random()*n);
const mod=i=>((i%N)+N)%N;
const mix=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const bits=w=>{let n=0;for(let i=0;i<6;i++)n+=w>>i&1;return n};
const catName=c=>CATS[c].nombre,cvar=c=>`var(--c-${CATS[c].id})`;
const cleanName=s=>String(s??'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u206f]/g,'').trim().slice(0,14);
const newId=n=>Array.from({length:n},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[rnd(31)]).join('');
let PID=store.get('mjPid',null);if(!/^[A-Z0-9]{10}$/.test(PID||'')){PID=newId(10);store.set('mjPid',PID)}
const hasHard=CATS.some(c=>c.subs.some(s=>s.preguntas.length>100));

/* ---------- Reglas: solo las ejecuta el anfitrión ---------- */
function Host(saved,local,publish){
  let S=saved?.S,used=new Set(saved?.used||[]),due=0,offAt=0,created=saved?.created||Date.now();
  if(!S)S={k:rnd(1e9),ph:'lobby',pl:[],tn:0,st:0,die:0,mv:null,q:null,cfg:{goal:3,dif:'todas',time:30}};
  const cur=()=>S.pl[S.tn];
  const out=()=>publish(S,{S,used:[...used],created});
  const phase=(ph,extra=0)=>{S.k++;S.ph=ph;const d=ph==='q'?S.cfg.time+3:DUR[ph];due=d&&!local?Date.now()+(d+extra)*1000:0};
  const full=p=>bits(p.w)>=S.cfg.goal;
  function ask(kind,c,extra=0){
    const all=[];
    CATS[c].subs.forEach((s,si)=>s.preguntas.forEach((_,i)=>{
      const hard=i>=100;if(S.cfg.dif==='dificil'&&!hard||S.cfg.dif==='normal'&&hard)return;all.push([si,i])}));
    if(!all.length)CATS[c].subs.forEach((s,si)=>s.preguntas.forEach((_,i)=>all.push([si,i])));
    let free=all.filter(([s,i])=>!used.has(`${c}.${s}.${i}`));
    if(!free.length){used.clear();free=all}
    const [s,i]=free[rnd(free.length)];used.add(`${c}.${s}.${i}`);
    S.q={kind,c,s,i,o:mix([0,1,2,3]),a:{},ok:[],won:-1};phase('q',extra);
  }
  function land(p,extra){
    const sq=SQ[p.pos];
    if(sq.t==='again')return phase('roll',extra);
    if(sq.t==='wild')return phase('pick',extra);
    if(sq.t==='all')return ask('all',rnd(6),extra);
    if(sq.t==='fly'){
      let best=0,bd=99;for(let c=0;c<6;c++)if(!(p.w>>c&1)){const d=Math.min(mod(c*6-p.pos),mod(p.pos-c*6));if(d<bd){bd=d;best=c}}
      p.pos=best*6;S.mv.fly=p.pos;return ask('hq',best,extra+1);
    }
    ask(sq.t==='hq'&&!(p.w>>sq.c&1)?'hq':'cat',sq.c,extra);
  }
  function pass(){
    S.st=0;let n=0;do{S.tn=(S.tn+1)%S.pl.length;n++}while(!cur().on&&n<S.pl.length);
    offAt=0;S.q=null;phase('roll');
  }
  const voters=()=>S.q.kind==='all'&&!local?S.pl.filter(p=>p.on):[cur()];
  function resolve(){
    const q=S.q,good=q.o.indexOf(0),p=cur();
    q.ok=Object.keys(q.a).filter(id=>q.a[id]===good);
    if(q.kind==='all')S.pl.forEach(x=>{if(q.ok.includes(x.p))x.t=Math.min(MAXT,x.t+1)});
    if(q.ok.includes(p.p)){
      S.st++;
      if(q.kind==='hq'){p.w|=1<<q.c;q.won=q.c}
      if(q.kind==='fin')q.won=6;
    }else S.st=STREAK;
    phase('res');
  }
  function advance(){
    if(S.q.won===6){S.win=cur().p;return phase('end')}
    if(S.st>=STREAK&&!(S.q.won>=0&&full(cur())))return pass();
    S.q=null;phase('roll');
  }
  function start(){
    const on=S.pl.filter(p=>p.on);if(on.length<2)return;
    S.pl=mix(on).map((p,i)=>({...p,pos:Math.floor(i*N/on.length/6)*6,w:0,t:1}));
    S.tn=0;S.st=0;S.die=0;S.mv=null;S.q=null;S.win='';phase('roll');out();
  }
  return {
    get S(){return S},created,out,start,
    config(c){if(S.ph==='lobby'||S.ph==='end'){Object.assign(S.cfg,c);out()}},
    lobby(){S.ph='lobby';S.k++;S.pl=S.pl.filter(p=>p.on);due=0;out()},
    skip(){if(S.ph!=='lobby'&&S.ph!=='end'){pass();out()}},
    act(id,a){
      if(!a||a.k!==S.k)return;const p=cur();if(!p)return;const mine=id===p.p;
      if(S.ph==='q'&&a.t==='ans'){
        const o=a.o|0;if(o<0||o>3||S.q.a[id]!=null||!voters().some(v=>v.p===id))return;
        S.q.a[id]=o;if(voters().every(v=>S.q.a[v.p]!=null))resolve();return out();
      }
      if(!mine)return;
      if(S.ph==='roll'&&a.t==='roll'){
        if(full(p))ask('fin',rnd(6));else{S.die=1+rnd(6);S.mv=null;phase('move')}
      }else if(S.ph==='move'&&a.t==='mv'){
        const d=a.d===-1?-1:1,b=a.b&&p.t>0?1:0,n=S.die+b;
        p.t-=b;S.mv={p:p.p,from:p.pos,d,n,fly:-1};p.pos=mod(p.pos+d*n);land(p,2+n*.18);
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
          S.pl.push({p:x.p,n:x.n,c,pos:0,w:0,t:1,on:1});ch=true}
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

/* El estado llega de otra página: se comprueba campo a campo antes de pintarlo. */
function norm(s){
  try{
    const int=(v,a,b)=>{v=Math.trunc(+v);return v>=a&&v<=b?v:a};
    const id=v=>/^[A-Z0-9]{1,12}$/.test(v)?v:'';
    if(!['lobby','roll','move','pick','q','res','end'].includes(s.ph))return null;
    const pl=s.pl.slice(0,MAXP).map(p=>({p:id(p.p),n:cleanName(p.n)||'Jugador',c:int(p.c,0,7),pos:int(p.pos,0,N-1),w:int(p.w,0,63),t:int(p.t,0,MAXT),on:!!p.on}));
    const r={k:int(s.k,0,2e9),ph:s.ph,pl,tn:int(s.tn,0,Math.max(0,pl.length-1)),st:int(s.st,0,9),die:int(s.die,0,6),win:id(s.win),mv:null,q:null,
      cfg:{goal:int(s.cfg.goal,1,6),dif:['normal','dificil'].includes(s.cfg.dif)?s.cfg.dif:'todas',time:int(s.cfg.time,10,90)}};
    if(s.mv)r.mv={p:id(s.mv.p),from:int(s.mv.from,0,N-1),d:s.mv.d===-1?-1:1,n:int(s.mv.n,1,7),fly:int(s.mv.fly,-1,N-1)};
    if(s.q){
      const c=int(s.q.c,0,5),su=int(s.q.s,0,CATS[c].subs.length-1),i=int(s.q.i,0,CATS[c].subs[su].preguntas.length-1);
      const o=s.q.o.map(x=>int(x,0,3));if(new Set(o).size!==4)return null;
      const a={};for(const x in s.q.a)if(id(x))a[x]=int(s.q.a[x],0,3);
      r.q={kind:['cat','hq','all','fin'].includes(s.q.kind)?s.q.kind:'cat',c,s:su,i,o,a,ok:s.q.ok.map(id),won:int(s.q.won,-1,6)};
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
  names.forEach((n,i)=>g.host.S.pl.push({p:'L'+i,n,c:i,pos:0,w:0,t:1,on:1}));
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
const sqName=i=>{const s=SQ[i];return s.t==='hq'?`Porción de ${catName(s.c)}`:s.t==='cat'?catName(s.c):SP[s.t]};
const swatch=i=>{const s=SQ[i];return s.c!=null?`<span class="sw" style="--c:${cvar(s.c)}">${ICO[CATS[s.c].id]}</span>`:`<span class="sw sp">${ICO[s.t]}</span>`};
const boardHtml=mid=>`<div class="board" id="mj-board">${SQ.map((s,i)=>{const [r,c]=cell(i);return `<button class="sq ${s.t==='hq'||s.t==='cat'?s.t:'sp'}" data-i="${i}" tabindex="-1" style="grid-area:${r+1}/${c+1};${s.c!=null?`--c:${cvar(s.c)}`:''}" title="${esc(sqName(i))}" aria-label="${esc(sqName(i))}">${ICO[s.c!=null?CATS[s.c].id:s.t]}</button>`}).join('')}<div class="mid">${mid}</div></div>`;
const PIPS=[[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]];
const dieHtml=`<div class="die" id="mj-die" role="img" aria-label="Dado"><div class="cube">${PIPS.map(p=>`<div class="face">${p.map(n=>`<i style="grid-area:${Math.ceil(n/3)}/${(n-1)%3+1}"></i>`).join('')}</div>`).join('')}</div></div>`;
const ROT=[[0,0],[-90,0],[0,-90],[0,90],[90,0],[0,180]];
function setDie(g,n,spin){
  const c=document.querySelector('#mj-die .cube');if(!c||!n)return;
  if(spin)g.turns=(g.turns||0)+2;const [x,y]=ROT[n-1],t=(g.turns||0)*360;
  c.style.transform=`rotateX(${x+t}deg) rotateY(${y+t}deg)`;$('mj-die').setAttribute('aria-label',`Dado: ${n}`);
}
const segs=(cfg,off)=>`<h3>Reglas de la partida</h3>${[['goal','Porciones para llegar a la pregunta final',[[3,'3, rápida'],[4,'4'],[6,'6, completa']]],
  ['dif','Preguntas',hasHard?[['todas','Todas'],['normal','Normales'],['dificil','Difíciles']]:[]],
  ['time','Tiempo para responder',[[20,'20 s'],[30,'30 s'],[45,'45 s']]]].filter(x=>x[2].length).map(([k,l,o])=>`<b>${l}</b><div class="mj-seg" role="group" aria-label="${l}">${o.map(([v,t])=>`<button data-cfg="${k}" data-v="${v}" aria-pressed="${String(cfg[k])===String(v)}" ${off?'disabled':''}>${t}</button>`).join('')}</div>`).join('')}`;
const bindSegs=fn=>view.querySelectorAll('[data-cfg]').forEach(b=>b.onclick=()=>{const k=b.dataset.cfg,v=k==='dif'?b.dataset.v:+b.dataset.v;view.querySelectorAll(`[data-cfg=${k}]`).forEach(x=>x.setAttribute('aria-pressed',x===b));fn({[k]:v})});
const plist=(S,me,game)=>`<ul class="pls">${S.pl.map((p,i)=>`<li class="${game&&i===S.tn&&S.ph!=='end'?'turn':''} ${p.on?'':'off'}"><span class="av" style="background:${PCOL[p.c]}">${esc(p.n[0].toUpperCase())}</span><span class="nm">${esc(p.n)}${p.p===me?' (tú)':''}${game?`<small>${bits(p.w)} de ${S.cfg.goal} porciones · ${p.t} ${p.t===1?'impulso':'impulsos'}${p.on?'':' · desconectado'}</small>`:''}</span>${game?wheel(p.w):''}</li>`).join('')}</ul>`;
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
      <div class="mj-card">${segs(S.cfg,!host)}${host?'<button class="mj-btn big2" id="mj-go">Empezar la partida</button><p class="mj-sub" id="mj-need" style="margin-top:10px"></p>':''}</div></div>`;
    if(host){bindSegs(c=>g.host.config(c));$('mj-go').onclick=()=>g.host.start();view.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>copy(b,$(b.dataset.copy).value))}
  }
  $('mj-n').textContent=`(${n} de ${MAXP})`;$('mj-pl').innerHTML=plist(S,PID,false);
  if(host){$('mj-go').disabled=n<2;$('mj-need').textContent=n<2?'Hace falta al menos otra persona en la sala.':'Deja esta página abierta mientras jugáis: es la que lleva la partida.'}
  else view.querySelectorAll('[data-cfg]').forEach(b=>b.setAttribute('aria-pressed',String(S.cfg[b.dataset.cfg])===b.dataset.v));
}

function place(g,S,only){
  const B=$('mj-board');if(!B)return;
  const groups={};S.pl.forEach(p=>{const at=g.shown[p.p]??=p.pos;(groups[at]??=[]).push(p.p)});
  S.pl.forEach((p,i)=>{
    let e=B.querySelector(`[data-pc="${p.p}"]`);
    if(!e){e=document.createElement('span');e.className='pc';e.dataset.pc=p.p;e.style.background=PCOL[p.c];e.textContent=p.n[0].toUpperCase();B.append(e)}
    e.classList.toggle('turn',i===S.tn&&S.ph!=='end');e.classList.toggle('off',!p.on);
    const at=g.shown[p.p],[r,c]=cell(at),q=B.querySelector(`[data-i="${at}"]`),grp=groups[at],j=grp.indexOf(p.p),m=grp.length;
    const a=j/m*6.283,d=m>1?q.offsetWidth*.24:0;
    e.style.left=(q.offsetLeft+q.offsetWidth/2+Math.cos(a)*d)/B.clientWidth*100+'%';
    e.style.top=(q.offsetTop+q.offsetHeight/2+Math.sin(a)*d)/B.clientHeight*100+'%';
  });
  B.querySelectorAll('[data-pc]').forEach(e=>{if(!S.pl.some(p=>p.p===e.dataset.pc))e.remove()});
}

/* Pinta los estados de uno en uno, esperando a que acaben el dado y la ficha. */
async function show(g,S){
  g.next=JSON.parse(JSON.stringify(S));if(g.busy)return;g.busy=true;
  try{while(g.next&&G===g){const s=g.next;g.next=null;g.S=s;await step(g,s)}}finally{g.busy=false}
}
async function step(g,S){
  if(!$('mj-body'))return;
  if(S.ph==='lobby'){g.shown={};g.seenK=S.k;return lobby(g,S)}
  if(g.lay!=='game'){
    g.lay='game';g.key='';
    $('mj-body').innerHTML=`<div class="mj-game" id="mj-g">${boardHtml(`<div class="who" id="mj-who"></div>${dieHtml}<p class="hint" id="mj-hint"></p><button class="cta" id="mj-roll" hidden></button>`)}<div class="mj-side"><div id="mj-panel" aria-live="polite"></div><div><div id="mj-pl"></div>${g.code?'<div id="mj-skip" style="margin-top:12px"></div>':''}</div></div></div>`;
    $('mj-roll').onclick=()=>{$('mj-roll').disabled=true;g.send({t:'roll'})};
    setDie(g,S.die||6,false);
  }
  const fresh=g.seenK!==S.k;
  if(!S.mv&&S.ph==='roll')S.pl.forEach(p=>g.shown[p.p]=p.pos);
  if(fresh&&S.ph==='move'){clearGo();head(g,S,'');setDie(g,S.die,true);if(!calm.matches)await wait(850)}
  const mvId=S.mv?`${S.mv.p}.${S.mv.from}.${S.mv.d}.${S.mv.n}.${S.tn}`:'';
  if(S.mv&&g.mvId!==mvId){
    clearGo();const m=S.mv;setDie(g,S.die,false);
    if(!calm.matches&&S.pl.some(p=>p.p===m.p)){
      for(let i=1;i<=m.n;i++){g.shown[m.p]=mod(m.from+m.d*i);place(g,S);await wait(180)}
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

function panel(g,S){
  const p=S.pl[S.tn],mine=g.mode==='local'||p.p===PID,me=g.mode==='local'?p.p:PID,P=$('mj-panel'),q=S.q;
  const key=`${S.k}.${mine}.${S.ph==='end'?!!g.host:''}`;
  if(g.key===key){const c=$('mj-ac');if(c&&q)c.textContent=`${Object.keys(q.a).length} de ${S.pl.filter(x=>x.on).length} han respondido`;return}
  g.key=key;clearGo();$('mj-g').classList.toggle('ask',['q','res','pick','end'].includes(S.ph));
  const card=(c,h)=>P.innerHTML=`<div class="qcard" style="--c:${c}">${h}</div>`,G0='var(--c-geografia)',who=esc(p.n);
  const up=()=>{if(innerWidth<=820)scrollTo({top:0,behavior:calm.matches?'auto':'smooth'})};
  if(S.ph==='roll'){
    const fin=bits(p.w)>=S.cfg.goal,again=S.mv&&SQ[p.pos].t==='again';
    head(g,S,fin?'Porciones completas. Queda la pregunta final.':again?'¡Tira otra vez!':S.st?`Acierto. Racha de ${S.st} de ${STREAK}.`:mine?'Lanza el dado para moverte.':'Va a lanzar el dado.');
    const b=$('mj-roll');b.hidden=!mine;b.disabled=false;b.textContent=fin?'Pregunta final':'Lanzar el dado';if(mine)b.focus({preventScroll:true});
    P.innerHTML='';
  }else if(S.ph==='move'){
    head(g,S,mine?'Elige hacia dónde moverte.':'Está eligiendo hacia dónde moverse.');
    if(!mine){P.innerHTML='';return}
    let boost=0;
    const draw=()=>{
      const n=S.die+boost,opts=[1,-1].map(d=>[d,mod(p.pos+d*n)]);clearGo();
      card(G0,`<h2 style="margin-bottom:4px">Has sacado un ${S.die}</h2><p class="mj-sub">Toca una casilla iluminada del tablero o elige aquí.</p>
       ${p.t?`<label class="mj-check"><input type="checkbox" id="mj-boost" ${boost?'checked':''}> Gastar un impulso: avanzar ${S.die+1}</label>`:''}
       <div class="mj-moves">${opts.map(([d,t])=>`<button data-d="${d}">${swatch(t)}<span>${d>0?'Sentido del reloj':'Sentido contrario'}: ${esc(sqName(t))}<small>${SQ[t].t==='hq'?(p.w>>SQ[t].c&1?'Ya tienes esta porción.':'Si aciertas, ganas la porción.'):SQ[t].t==='cat'?'Pregunta normal.':SPD[SQ[t].t]}</small></span></button>`).join('')}</div>`);
      const mv=d=>{clearGo();P.querySelectorAll('button,input').forEach(x=>x.disabled=true);g.send({t:'mv',d,b:boost})};
      P.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>mv(+b.dataset.d));
      opts.forEach(([d,t])=>{const b=$('mj-board').querySelector(`[data-i="${t}"]`);b.classList.add('go');b.tabIndex=0;b.onclick=()=>mv(d)});
      const c=$('mj-boost');if(c)c.onchange=()=>{boost=c.checked?1:0;draw();$('mj-boost').focus()};
    };draw();
  }else if(S.ph==='pick'){
    head(g,S,mine?'Comodín: elige categoría.':'Comodín: está eligiendo categoría.');
    if(!mine){P.innerHTML='';return}
    card(G0,`<h2>Comodín: ¿de qué quieres la pregunta?</h2><div class="mj-moves">${CATS.map((c,i)=>`<button data-c="${i}"><span class="sw" style="--c:${cvar(i)}">${ICO[c.id]}</span>${esc(c.nombre)}</button>`).join('')}</div>`);
    P.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{P.querySelectorAll('button').forEach(x=>x.disabled=true);g.send({t:'pick',c:+b.dataset.c})});up();
  }else if(S.ph==='q'||S.ph==='res'){
    const sub=CATS[q.c].subs[q.s],Q=sub.preguntas[q.i],res=S.ph==='res',good=q.o.indexOf(0);
    const can=!res&&(mine||q.kind==='all'&&S.pl.some(x=>x.p===me)),im=Q[5],show=im&&(im.when!=='a'||res);
    const kind={cat:'',hq:'Por la porción',all:'Responden todos',fin:'Pregunta final'}[q.kind];
    const names=q.ok.map(id=>S.pl.find(x=>x.p===id)?.n).filter(Boolean);
    head(g,S,res?'':q.kind==='all'?'Pregunta para toda la mesa.':mine?'Responde a la pregunta.':'Está respondiendo.');
    let v='';
    if(res){
      const ok=q.ok.includes(p.p);
      v=q.kind==='all'&&g.mode!=='local'?(names.length?`Aciertan ${names.join(', ')}: un impulso más.`:'No ha acertado nadie.')
       :!ok?(q.a[p.p]==null?'Se acabó el tiempo.':'Respuesta incorrecta.')
       :q.won===6?`¡${p.n} gana la partida!`:q.won>=0?`¡Porción de ${catName(q.won)} conseguida!`:q.kind==='all'?'¡Correcto! Un impulso más.':'¡Correcto!';
      v=`<div class="after"><span class="verdict ${(q.kind==='all'&&g.mode!=='local'?names.length:ok)?'ok':'ko'}">${esc(v)}</span>${mine?'<button class="next" id="mj-next">Continuar</button>':''}</div>`;
    }
    card(cvar(q.c),`<span class="chip">${ICO[CATS[q.c].id].replace('<svg','<svg width="18" height="18"')}${esc(catName(q.c))} · ${esc(sub.nombre)}</span>${kind?` <b style="margin-left:6px">${kind}</b>`:''}
      ${res||g.mode==='local'?'<div style="height:16px"></div>':`<div class="mj-time"><i style="animation-duration:${S.cfg.time}s"></i></div>`}
      ${show?`<div class="qill">${illHtml(im.img)}${capHtml(im.img)}</div>`:''}<h2>${esc(Q[0])}</h2>
      <div class="opts">${q.o.map((j,i)=>{const w=res?S.pl.filter(x=>q.a[x.p]===i).map(x=>x.n).join(', '):'';return `<button class="opt ${res&&i===good?'ok':res&&w?'ko':''}" data-o="${i}" ${can?'':'disabled'}><kbd>${i+1}</kbd><span>${esc(Q[1+j])}${w&&g.mode!=='local'?`<br><small>${esc(w)}</small>`:''}</span></button>`}).join('')}</div>
      ${!res&&!can?`<p class="mj-sub" style="margin-top:14px">Responde ${who}.</p>`:''}${!res&&q.kind==='all'&&g.mode!=='local'?'<p class="mj-sub" id="mj-ac" style="margin-top:14px"></p>':''}${v}`);
    g.ans=can?o=>{g.ans=null;P.querySelectorAll('.opt').forEach((b,i)=>{b.disabled=true;b.classList.toggle('sel',i===o)});g.send({t:'ans',o})}:null;
    if(!res&&q.a[me]!=null&&can){P.querySelectorAll('.opt').forEach((b,i)=>{b.disabled=true;b.classList.toggle('sel',i===q.a[me])});g.ans=null}
    P.querySelectorAll('.opt').forEach(b=>b.onclick=()=>g.ans?.(+b.dataset.o));
    const nx=$('mj-next');if(nx){nx.onclick=()=>{nx.disabled=true;g.send({t:'next'})};nx.focus({preventScroll:true})}
    if(!res)up();
  }else{
    head(g,S,'');const w=S.pl.find(x=>x.p===S.win)||p,rank=S.pl.slice().sort((a,b)=>(b.p===w.p)-(a.p===w.p)||bits(b.w)-bits(a.w));
    card(PCOL[w.c],`<h2 style="font-size:34px">¡Gana ${esc(w.n)}!</h2><div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">${wheel(w.w,'').replace('<svg','<svg width="110" height="110"')}<ol style="margin:0;padding-left:22px">${rank.map(x=>`<li><b>${esc(x.n)}</b>: ${bits(x.w)} ${bits(x.w)===1?'porción':'porciones'}</li>`).join('')}</ol></div>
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
  const cfg={goal:3,dif:'todas',time:30};let names=store.get('mjLocal',['','']).slice(0,6).map(cleanName);if(names.length<2)names=['',''];
  view.innerHTML=tabs+`<div class="mj-hero"><div class="mj-card">
    <h3>Jugar a distancia</h3><p class="mj-sub">Crea una sala, envía el enlace y empieza cuando estéis todos. De 2 a 8 jugadores.</p>
    ${NET?'':`<p><a class="mj-btn" style="display:inline-flex;align-items:center;text-decoration:none" href="${WEB}#multi">Abrir la web para crear una sala</a></p><p class="mj-sub">Las salas funcionan en la web pública del juego. Ahí nadie necesita cuenta.</p>`}<div ${NET?'':'hidden'}><label>Tu nombre<input class="mj-in" id="mj-nick" maxlength="14" autocomplete="nickname" value="${esc(cleanName(store.get('mjName','')))}"></label>
    <button class="mj-btn big2" id="mj-new">Crear una sala</button>
    <form id="mj-join" style="margin-top:16px"><label for="mj-cod">¿Tienes un código de sala?</label><div class="mj-row" style="margin-top:-8px"><input class="mj-in" id="mj-cod" maxlength="5" autocapitalize="characters" autocomplete="off" placeholder="Por ejemplo, K7PXM"><button class="mj-btn alt">Entrar</button></div></form></div>
    <h3>En este mismo dispositivo</h3><p class="mj-sub">Os vais pasando el móvil o jugáis juntos delante de la pantalla.</p>
    <div id="mj-names"></div><div class="mj-seg"><button id="mj-add">Añadir jugador</button></div>
    ${segs(cfg).replace(/<b>Tiempo[\s\S]*$/,'')}<button class="mj-btn big2" id="mj-loc">Empezar aquí</button></div>
    ${boardHtml(`<div class="who">36 casillas y un dado</div>${dieHtml}<p class="hint">Consigue tus porciones y acierta la pregunta final.</p>`)}</div>
   <div class="mj-card" style="margin-top:24px"><h3>Cómo se juega</h3><ul class="mj-rules">
    <li><span class="sw sp">${ICO.again}</span><span>Lanza el dado y elige en qué sentido moverte. Si aciertas la pregunta sigues tirando, hasta ${STREAK} aciertos seguidos. Si fallas, pasa el turno.</span></li>
    <li><span class="sw" style="--c:var(--c-historia);border-radius:50%">${ICO.historia}</span><span><b>Porción.</b> Las casillas redondas dan la porción de su color si aciertas.</span></li>
    ${['all','wild','fly'].map(k=>`<li><span class="sw sp">${ICO[k]}</span><span><b>${SP[k]}.</b> ${SPD[k]}</span></li>`).join('')}
    <li><span class="sw" style="--c:var(--c-deportes)"><b>+1</b></span><span><b>Impulso.</b> Gástalo para avanzar una casilla más de lo que marca el dado. Empiezas con uno y puedes guardar ${MAXT}.</span></li></ul></div>`;
  setDie({},5,false);
  const nick=()=>{const n=cleanName($('mj-nick').value);if(n)store.set('mjName',n);return n};
  $('mj-new').onclick=()=>{if(!nick())return $('mj-nick').focus();openRoom(newId(5),true)};
  $('mj-join').onsubmit=e=>{e.preventDefault();const c=$('mj-cod').value.trim().toUpperCase();if(!/^[A-Z0-9]{5}$/.test(c))return $('mj-cod').focus();nick();openRoom(c,false)};
  const drawN=()=>{$('mj-names').innerHTML=names.map((n,i)=>`<label>Jugador ${i+1}<input class="mj-in" id="mj-p${i}" maxlength="14" value="${esc(n)}"></label>`).join('');names.forEach((_,i)=>$('mj-p'+i).oninput=e=>names[i]=e.target.value);$('mj-add').hidden=names.length>=6};drawN();
  $('mj-add').onclick=()=>{names.push('');drawN();$('mj-p'+(names.length-1)).focus()};
  bindSegs(c=>Object.assign(cfg,c));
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
  },Host,SQ,norm
};
const h0=location.hash.slice(1);if(/^(multi|sala-|empezar-)/.test(h0))window.MULTI.route(h0);
}
