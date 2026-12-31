// El Fiestón en directo: durante un minijuego se ve cómo van los rivales y se les puede molestar con jugarretas.
// Los marcadores y las jugarretas viajan sueltos entre móviles (net.js, cast). A la partida solo llega la puntuación final,
// con la lista de golpes a la máquina, que baja la puntuación de quien los recibe (ver pen en fiesta.js).
window.FIESTA_V=(()=>{
const TR=[
 {k:'tinta',n:'Tinta',v:'te llena la pantalla de tinta',ms:4200,c:'#1d211f',i:'<path d="M20 5q12 14 12 21a12 12 0 0 1-24 0Q8 19 20 5z" fill="#1d211f"/><circle cx="16" cy="26" r="3.500" fill="#fff8"/>'},
 {k:'seismo',n:'Terremoto',v:'te manda un terremoto',ms:3600,c:'#8a4f20',i:'<path d="M3 24l7-10 6 15 6-20 6 18 4-8h5" fill="none" stroke="#8a4f20" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'},
 {k:'giro',n:'Boca abajo',v:'te pone el juego boca abajo',ms:5000,c:'#2a78c9',i:'<path d="M9 22a11 11 0 1 1 5 8M9 22l-5-6M9 22l7-4" fill="none" stroke="#2a78c9" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'},
 {k:'hielo',n:'Hielo',v:'te congela',ms:1500,c:'#1f8fb0',i:'<path d="M20 4v32M6 12l28 16M34 12L6 28" stroke="#1f8fb0" stroke-width="4" stroke-linecap="round"/>'},
 {k:'turbo',n:'Acelerón',v:'te acelera el juego',ms:4500,c:'#c23f12',i:'<path d="M23 3L8 23h10l-3 14 17-21H21z" fill="#e8631c"/>'},
 {k:'enano',n:'Encoger',v:'te encoge el juego',ms:5000,c:'#2e7d4f',i:'<path d="M5 5l11 11M16 7v9H7M35 35L24 24M24 33v-9h9" fill="none" stroke="#2e7d4f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'},
 {k:'pelmas',n:'Pelmas',v:'te llena la pantalla de pelmas',ms:5500,c:'#b52f66',i:'<circle cx="13" cy="15" r="9" fill="#e0457b"/><circle cx="28" cy="26" r="9" fill="#e0457b"/><path d="M10 14v2M16 14v2M25 25v2M31 25v2" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/>'}];
const ic=k=>`<svg class="vi" viewBox="0 0 40 40" aria-hidden="true">${TR[k].i}</svg>`;
// Cuánto dura cada minijuego más o menos, para repartir las jugarretas. En los que se acaban al fallar es una duración media.
const DUR={globo:8,reflejos:11,reloj:7,secuencia:22,dianas:15,lluvia:25,vallas:20,torre:18,cuenta:11,calculo:25,intruso:20,trivial:38,cuadro:26,diana:16,parejas:25,orden:18,esqui:30,losas:22,comba:22,bolos:24,canasta:30,monedas:25,laberinto:28,semaforo:22,nenufares:20,coches:30,tiro:20,curling:30};
const LIFE=['secuencia','lluvia','vallas','torre','losas','comba'],BAN={reflejos:[2,4],secuencia:[4],reloj:[2]};
const seeded=(...a)=>window.FIESTA_SEED(...a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),num=v=>v.toFixed(1).replace('.',','),any=l=>l[Math.floor(Math.random()*l.length)];
// Cuánto lleva la máquina a los t segundos si va a acabar con r: [texto, ¿ha acabado?]
function sim(id,r,t){
  const T=DUR[id],q=(n,e)=>[String(n),e];
  if(id==='lluvia'||id==='losas')return [num(Math.min(r,t*10)/10),t*10>=r];
  if(id==='vallas'){const s=Math.floor((170*t+3.5*t*t)/20);return [`${Math.min(r,s)} m`,s>=r]}
  if(LIFE.includes(id)){const n=Math.floor(t*({torre:.75,comba:.7,secuencia:.32})[id]);return q(Math.min(r,n),n>r)}
  if(id==='orden'||id==='parejas'){const n=id==='orden'?16:6,k=Math.min(n,Math.floor(n*t*1000/r));return [`${k}/${n}`,k===n]}
  if(id==='laberinto'||id==='semaforo'){const k=Math.min(100,Math.floor(t*1e5/r));return [`${k} %`,k===100]}
  if(['reflejos','reloj','cuenta'].includes(id))return ['',t>T];
  const k=Math.floor(r*Math.min(1,t/T));return [id==='coches'?`${k} m`:String(k),t>=T]}
function read(id,E){const $=s=>E.querySelector(s);
  if(id==='orden')return `${E.querySelectorAll('.ok').length}/16`;if(id==='parejas')return `${E.querySelectorAll('.ok').length/2}/6`;
  if(['reflejos','reloj','cuenta'].includes(id))return '';if(id==='laberinto'||id==='semaforo')return $('.f3-h span')?.textContent||'';
  if(id==='secuencia'){const n=/\d+/.exec($('p')?.textContent||'');if(n)E.dataset.n=n[0]-1;return E.dataset.n||'0'}
  return ($('.f3-h b')||$('.fm-glo b')||$('.fm-n')||$('.fm-s b'))?.textContent||''}

/* o: m minijuego, D su ficha, me mi puesto, h personas, name(i), ava(i), mode (local, solo o sala), on(i) si sigue conectado,
   cast(mensaje) y loc, lo que recuerda un único móvil: rec (cómo le fue a cada uno) y pend (jugarretas que le esperan). */
function make(o){
  const {D,me}=o,m=o.m,id=D.id,T=D.T||DUR[id]||25,sm=(r,t)=>D.sim?D.sim(r,t):sim(id,r,t),plays=m.pl.includes(me),foe=j=>j!==me&&(!plays||m.k!=='equipos'||m.tm[j]!==m.tm[me]),riv=m.pl.filter(j=>j!==me),bot=j=>j>=o.h;
  const ks=TR.map((_,i)=>i).filter(i=>!(BAN[id]||[]).includes(i)),L={},hits=[],got=[];riv.forEach(j=>L[j]={v:'',p:null,done:0,n:0,hit:-9,r:0});
  let t0=0,box=null,E=null,strip=null,test=0,done=0,ch=0,tr=null,stopped=0,iv=0,lastCast=0,pos=null,q=[],eff=null,free=0,rec=[],pend=[],next={},ready={},raf=0,last=0;
  const t=()=>t0?(performance.now()-t0)/1000:0,recOf=j=>o.loc?.rec[j];
  const pens=(j)=>{let v=o.m.r[j]||0;for(let i=0;i<L[j].n;i++)v=o.pen(D,v);return v};
  // Cómo va un rival ahora mismo
  const live=j=>{const l=L[j];if(bot(j)){const [v,e]=sm(pens(j),t());return {v,out:e}}
    if(o.mode==='local'){const R=recOf(j);if(!R)return {v:'Aún no juega',out:0};let x=R[0];for(const y of R)if(y.t<=t())x=y;return {v:x?.v||'',out:t()>=(R[R.length-1]?.t||0),p:x?.p}}
    return {v:o.m.r[j]!=null&&!l.done?'Listo':l.v,out:l.done||o.m.r[j]!=null,p:l.p}};
  const can=j=>foe(j)&&(!bot(j)||plays&&!done)&&(o.mode==='local'||bot(j)?1:o.on(j)&&o.m.r[j]==null&&!L[j].done)&&!(bot(j)&&L[j].n>=3)&&!(test&&!bot(j));
  function paint(){if(!strip?.isConnected)return;
    const B=strip.querySelector('.vk'),any=riv.some(can);B.classList.toggle('on',tr!=null);B.innerHTML=tr!=null?`${ic(tr)}<span><b>${TR[tr].n}</b><small>${any?'Toca a un rival':'Nadie a tiro'}</small></span>`:`<i style="transform:scaleX(${clamp(ch,0,1)})"></i><span><b>Jugarreta</b><small>${done&&!any?'Has terminado':'Cargando…'}</small></span>`;
    riv.forEach(j=>{const b=strip.querySelector(`[data-j="${j}"]`),l=live(j),h=t()-L[j].hit<2.2;b.disabled=tr==null||!can(j);b.classList.toggle('hit',h);b.classList.toggle('out',!!l.out);const s=b.querySelector('small'),x=h?`¡${TR[L[j].k].n}!`:l.out&&LIFE.includes(id)?`${l.v} · fuera`:l.v||(l.out?'Listo':'Jugando');if(s.textContent!==x)s.textContent=x})}
  function mount(el){strip=el;el.className='fi-vs';el.innerHTML=`<div class="vk" aria-live="polite"></div>${riv.map(j=>`<button data-j="${j}" class="${foe(j)?'':'ally'}" aria-label="Lanzar a ${o.name(j)}">${o.ava(j)}<span><b>${o.name(j)}</b><small></small></span></button>`).join('')}`;
    el.querySelectorAll('button').forEach(b=>{const f=()=>shoot(+b.dataset.j);b.onpointerdown=e=>{e.preventDefault();f()};b.onclick=e=>{if(!e.detail)f()}});paint()}
  function mark(j,k){if(L[j]){L[j].hit=t();L[j].k=k}}
  function shoot(j){if(tr==null||!can(j))return;const k=tr;tr=null;ch=0;mark(j,k);
    if(bot(j)){L[j].n++;if(!test)hits.push(j);if(!test&&o.mode==='sala')o.cast({t:'b',s:m.sd,to:j,k})}
    else if(o.mode==='local'){if(o.m.r[j]!=null){hits.push(j)}else (o.loc.pend[j]??=[]).push([k,me])}
    else o.cast({t:'h',s:m.sd,to:j,k});paint()}
  // Me cae una jugarreta. Se avisa un momento antes y, al acabar, hay un respiro.
  function take(k,from){if(done||!E||!t0||q.length>1||!TR[k])return;q.push([k,from])}
  function start(k,from){got.push([k,from]);const X=TR[k],O=box.querySelector('.sb-o');eff={k,end:performance.now()+750+X.ms};ch=Math.min(1,ch+.3);
    O.innerHTML=`<div class="sb-b" style="--k:${X.c}">${o.ava(from)}<span><b>${X.n}</b>${o.name(from)} ${X.v}</span></div>`;navigator.vibrate?.(60);
    setTimeout(()=>{if(stopped||done||!O.isConnected||eff?.k!==k)return;O.innerHTML='';box.classList.add('sb-'+X.k);
      if(X.k==='tinta')O.innerHTML=Array.from({length:7},(_,i)=>`<svg class="ink" viewBox="0 0 100 100" style="left:${(i%3)*34-6+Math.random()*12}%;top:${Math.floor(i/3)*30-4+Math.random()*12}%;width:${34+Math.random()*22}%;transform:rotate(${Math.random()*360}deg)"><path d="M50 6q14 0 18 14t18 12q12 8 4 20t2 22q-4 16-20 12t-20 8q-16 6-22-8T12 68q-10-12 0-24T20 22Q32 6 50 6z" fill="#14161a"/><circle cx="8" cy="88" r="6" fill="#14161a"/><circle cx="92" cy="14" r="5" fill="#14161a"/></svg>`).join('');
      else if(X.k==='hielo'){O.innerHTML='<div class="ice">¡Congelado!</div>';E.querySelectorAll('canvas').forEach(c=>c.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true})))}
      else if(X.k==='turbo'){window.FIESTA_SPEED=1.6;O.innerHTML='<div class="trb">»»»</div>'}
      else if(X.k==='pelmas'){for(let i=0;i<4;i++){const b=document.createElement('button');b.className='plm';b.setAttribute('aria-label','Quitar');b.innerHTML=o.ava(from);const w={x:Math.random()*.7,y:Math.random()*.7,a:(Math.random()<.5?-1:1)*(.18+Math.random()*.2),b:(Math.random()<.5?-1:1)*(.18+Math.random()*.2)};b.w=w;b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();b.remove()};O.append(b)}}},750)}
  function clear(){if(!eff)return;box?.classList.remove(...TR.map(x=>'sb-'+x.k));const O=box?.querySelector('.sb-o');if(O)O.innerHTML='';window.FIESTA_SPEED=1;eff=null;free=performance.now()+2200}
  const key=e=>{if(eff&&box?.classList.contains('sb-hielo')){e.stopImmediatePropagation();e.preventDefault()}};
  function frame(n){if(stopped)return;raf=requestAnimationFrame(frame);const dt=Math.min(.1,(n-last)/1000);last=n;if(eff&&TR[eff.k].k==='pelmas')box?.querySelectorAll('.plm').forEach(b=>{const w=b.w;w.x+=w.a*dt*1.6;w.y+=w.b*dt*1.6;if(w.x<0||w.x>.78){w.a*=-1;w.x=clamp(w.x,0,.78)}if(w.y<0||w.y>.82){w.b*=-1;w.y=clamp(w.y,0,.82)}b.style.left=w.x*100+'%';b.style.top=w.y*100+'%'})}
  function tick(){if(stopped)return;if(strip&&!strip.isConnected&&!(box?.isConnected))return;if(!t0)return paint();const n=t(),now=performance.now();
    if(eff&&now>eff.end)clear();if(!eff&&q.length&&now>free&&!done&&E?.isConnected)start(...q.shift());
    if(tr==null){ch+=.12/clamp(T*.3,2.6,7);if(ch>=1&&riv.some(can))tr=any(ks)}
    while(pend.length&&pend[0][2]<=n){const [k,f]=pend.shift();take(k,f)}
    // La máquina también molesta. El azar es el mismo en todos los móviles, así que cada uno sabe si le toca a él.
    for(const j of riv)if(bot(j)){const w=next[j]??={r:seeded(m.sd+j*977+(test?Math.floor(Math.random()*1e6):0)),t:0};if(!w.t)w.t=Math.min(8,T*.35)+w.r()*7;if(n>=w.t){w.t=n+9+w.r()*7;const l=m.pl.filter(i=>i!==j&&(m.k!=='equipos'||m.tm[i]!==m.tm[j])),z=l[Math.floor(w.r()*l.length)],k=ks[Math.floor(w.r()*ks.length)];if(sm(pens(j),n)[1]&&!LIFE.includes(id))continue;if(z===me)take(k,j);else if(z!=null)mark(z,k)}}
    if(plays&&E?.isConnected&&!done){const v=read(id,E).slice(0,10),p=pos?.()?.map(x=>Math.round(x*100)/100);
      if(o.mode==='local'&&!test&&(!rec.length||n-rec[rec.length-1].t>.24))rec.push({t:n,v,p});
      if(o.mode==='sala'&&!test&&now-lastCast>240){lastCast=now;o.cast({t:'l',s:m.sd,v,...(p?{p}:{})})}}
    else if(done&&o.mode==='sala'&&!test&&now-lastCast>1500){lastCast=now;o.cast({t:'l',s:m.sd,v:rec.v||'',d:1})}
    paint()}
  addEventListener('keydown',key,true);iv=setInterval(tick,120);raf=requestAnimationFrame(n=>{last=n;frame(n)});
  const V=window.FIESTA_V.last={hits,got,riv,mount,get done(){return done},t,
    // Espera a que estén listos todos los móviles, como mucho 15 segundos, para salir a la vez
    ready(el,go){if(o.mode!=='sala')return go();const T0=performance.now();const f=()=>{if(stopped||!el.isConnected)return;const l=riv.filter(j=>!bot(j)&&o.on(j)&&!ready[j]&&o.m.r[j]==null);o.cast({t:'r',s:m.sd});if(!l.length||performance.now()-T0>15000||riv.some(j=>L[j].seen))return go();el.innerHTML=`<p class="fm-q">Salís todos a la vez</p><div class="fi-rdy">${riv.map(j=>`<span class="${l.includes(j)?'':'ok'}">${o.ava(j)}<b>${o.name(j)}</b><small>${l.includes(j)?'Preparándose…':'Listo'}</small></span>`).join('')}</div>`;setTimeout(f,350)};f()},
    begin(b,isTest){clear();box=b;E=b.querySelector('.fm');test=isTest?1:0;done=0;hits.length=0;q=[];ch=0;tr=null;rec=[];next={};pos=null;t0=performance.now();riv.forEach(j=>{L[j].n=0;L[j].hit=-9});window.FIESTA_SPEED=1;
      pend=o.loc&&!test?(o.loc.pend[me]||[]).map(([k,f],i)=>[k,f,Math.min(3+i*7,T*(.25+i*.2))]):[];if(o.loc&&!test)delete o.loc.pend[me]},
    end(v){clear();done=1;q=[];if(!test){rec.push?.({t:t(),v:read(id,E).slice(0,10),p:pos?.()});if(o.loc)o.loc.rec[me]=rec;const l=rec[rec.length-1]?.v||'';rec=Object.assign([],{v:l});lastCast=0}pos=null;ch=0;tr=null},
    msg(i,x){ // lo que llega de otro móvil: nada de texto libre
      if(!L[i]||x.s!==m.sd)return;const l=L[i],now=performance.now();if(x.t==='r')ready[i]=1;
      else if(x.t==='l'){l.seen=1;if(!t0&&!plays)t0=now;if(typeof x.v==='string'&&/^[\d ,.%\/m−-]{0,10}$/.test(x.v))l.v=x.v;l.done=x.d===1;if(Array.isArray(x.p)&&x.p.length<4&&x.p.every(n=>Number.isFinite(n)&&Math.abs(n)<1e5))l.p=x.p}
      else if((x.t==='h'||x.t==='b')&&Number.isInteger(x.k)&&TR[x.k]){if(now-l.r<1500)return;l.r=now;if(x.to===me&&x.t==='h'){if(m.k!=='equipos'||m.tm[i]!==m.tm[me])take(x.k,i)}else if(L[x.to]){mark(x.to,x.k);if(x.t==='b'&&bot(x.to)&&L[x.to].n<9)L[x.to].n++}}},
    set pos(f){pos=f},take,stun:j=>t()-L[j].hit<2,
    ghost:j=>{const l=live(j);return bot(j)?{bot:1,t:t(),r:pens(j),out:l.out}:{p:l.p,out:l.out}},
    stop(){if(stopped)return;clear();stopped=1;clearInterval(iv);cancelAnimationFrame(raf);removeEventListener('keydown',key,true);window.FIESTA_SPEED=1}};
  return V}
return {make,TR,DUR,LIFE}})();
