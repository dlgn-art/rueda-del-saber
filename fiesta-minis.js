// Minijuegos de El Fiestón. Cada uno: n nombre, d explicación, ctl botones, kinds en qué rondas sale, low si gana el número más bajo,
// max puntuación máxima, f cómo se escribe, bot puntuación de la máquina y play(E,x), que llama a x.end(puntos) al acabar.
// x: {r azar con semilla (igual en todos los móviles), end, solo (va contra todos), m, n, me}. Cuando cambien las reglas, conserva el orden: la partida guarda el número.
{
const rnd=n=>Math.floor(Math.random()*n),range=(n,f)=>Array.from({length:n},(_,i)=>f(i)),FFA=['todos','equipos','duelo'];
const near=(a,b)=>Math.round(a+(b-a)*(Math.random()+Math.random())/2);
const seeded=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
const mixR=(r,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const sec=v=>(v/1000).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' s',pl=(v,a,b)=>`${v} ${v===1?a:b}`;
const after=(E,ms,f)=>setTimeout(()=>{if(E.isConnected)f()},ms);
// Repite f(ms desde el principio, ms desde la última vez) en cada fotograma hasta que devuelva true o se quite el minijuego
// FIESTA_SPEED sube cuando un rival te acelera el juego
const loop=(E,f)=>{let p=performance.now(),s=0;const go=t=>{if(!E.isConnected)return;t=Math.max(t,p);const d=(t-p)*(window.FIESTA_SPEED||1);s+=d;if(f(s,d))return;p=t;requestAnimationFrame(go)};requestAnimationFrame(go)};
const tap=(el,f)=>{el.addEventListener('pointerdown',e=>{e.preventDefault();f(e)});el.addEventListener('click',e=>{if(!e.detail)f(e)})}; // el clic sin puntero es el del teclado
const clock=(E,ms,tick,end)=>{const b=E.querySelector('.fm-t i');loop(E,t=>{b.style.transform=`scaleX(${Math.max(0,1-t/ms)})`;tick?.(t);if(t>=ms){end();return true}})};
const TB='<div class="fm-t"><i></i></div>';
// Lienzo de 300x380 con pasos fijos de 1/120 s, para que vaya igual en todos los móviles
function canvas(E,step,draw){
  const W=300,H=380,c=document.createElement('canvas'),q=Math.min(3,devicePixelRatio||1);c.width=W*q;c.height=H*q;c.className='fm-c';E.append(c);const g=c.getContext('2d');let acc=0;
  loop(E,(t,dt)=>{acc+=Math.min(dt,100)/1000;let end=false;while(acc>=1/120&&!end){acc-=1/120;end=step(1/120)}g.setTransform(q,0,0,q,0,0);draw(g,W,H);return end});return c}
const keyIn=(E,f)=>{const h=e=>{if(!E.isConnected){removeEventListener('keydown',h);removeEventListener('keyup',h);return}f(e)};addEventListener('keydown',h);addEventListener('keyup',h)};
const ava=(...a)=>window.FIESTA_A(...a),esc=s=>window.RUEDA.esc(s);
const CHE='<svg viewBox="0 0 40 34" aria-hidden="true"><path d="M3 15q0-12 12-12h10q12 0 12 12z" fill="#a5642c"/><rect x="3" y="15" width="34" height="17" rx="2" fill="#8a4f20"/><path d="M3 15h34M10 4v28M30 4v28" stroke="#f2c14e" stroke-width="2.500"/><rect x="16" y="12" width="8" height="9" rx="2" fill="#f2c14e"/></svg>';
const BUSH='<svg viewBox="0 0 40 30" aria-hidden="true"><path d="M4 28q-5-9 4-12-1-9 9-9 6-8 13 0 9 0 7 9 6 5 0 12z" fill="#2f8f4e"/><path d="M12 20q2-4 5-2M23 14q3-3 6 0M25 23q2-3 5-1" stroke="#1d6636" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
const count=(m,v)=>m.pl.filter(i=>m.r[i]===v).length;
const chests=m=>{const r=seeded(m.sd),n=m.pl.length+1;return mixR(r,[3,5,7,10,14,18,22,26,30].slice(0,Math.max(3,n)))};
const spots=m=>Math.max(6,(m.pl.length-1)*3),kicks=v=>[Math.floor(v/9)%3,Math.floor(v/3)%3,v%3],two=v=>[v%32,v>>5];
const other=(n,a)=>{const b=rnd(n-1);return b+(b>=a)};
const soloOf=m=>m.pl.find(i=>m.tm[i]===1);
const oneWins=(m,w)=>m.pl.forEach(i=>{const s=m.tm[i]===1;if(s===w){m.w.push(i);m.pz[i]=s?15:8}});
function trivia(r,n){
  const S=window.RUEDA.CATS.flatMap(c=>c.subs.map(s=>[c,s])),out=[];
  while(out.length<n){const [c,s]=S[Math.floor(r()*S.length)],q=s.preguntas[Math.floor(r()*s.preguntas.length)];if(q[5]||q[0].length>120||out.some(o=>o.q===q))continue;out.push({q,c,o:mixR(r,q.slice(1,5))})}
  return out}

window.FIESTA_M=[
{id:'globo',n:'Infla el globo',d:'Toca el globo tantas veces como puedas en 8 segundos.',kinds:FFA,max:400,f:v=>pl(v,'toque','toques'),bot:()=>near(28,62),
 play(E,x){let n=0;E.innerHTML=TB+'<button class="fm-glo" aria-label="Inflar"><svg viewBox="0 0 100 120"><g><path d="M50 98l-5 8h10z" fill="#c8325c"/><ellipse cx="50" cy="52" rx="38" ry="46" fill="#e0457b"/><path d="M28 34q6-14 18-16" stroke="#fff9" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M50 106q-6 6 0 13" stroke="var(--mute)" fill="none" stroke-width="2"/></g></svg><b>0</b></button>';
  const b=E.querySelector('.fm-glo'),g=b.querySelector('svg');tap(b,()=>{n++;b.querySelector('b').textContent=n;g.style.transform=`scale(${Math.min(1,.4+n*.01)})`});clock(E,8000,null,()=>x.end(n))}},
{id:'reflejos',n:'Reflejos',d:'Espera a que la pantalla se ponga verde y toca enseguida. Son tres veces; si te adelantas, cuenta como un segundo.',kinds:FFA,low:1,max:9000,f:v=>`${sec(v)} en total`,bot:()=>near(850,1500),
 play(E,x){let k=0,sum=0,t0=0,st=0;E.innerHTML='<button class="fm-ref"><b></b></button>';const b=E.firstChild,w=t=>b.firstChild.textContent=t;
  const go=()=>{st=1;b.dataset.s=1;w('Espera…');const my=k;after(E,1200+x.r()*2600,()=>{if(st!==1||my!==k)return;st=2;b.dataset.s=2;w('¡Ya!');t0=performance.now();after(E,1500,()=>{if(st===2&&my===k)hit(1500,'Demasiado tarde')})})};
  const hit=(ms,t)=>{st=0;b.dataset.s=0;sum+=ms;k++;w(t);after(E,1000,()=>k<3?go():x.end(Math.round(sum)))};
  tap(b,()=>{if(st===1)hit(1000,'¡Muy pronto!');else if(st===2){const d=performance.now()-t0;hit(d,sec(d))}});go()}},
{id:'reloj',n:'Reloj ciego',d:'Para el reloj en el tiempo que se pide. Los números desaparecen a los dos segundos, así que tendrás que contar de cabeza.',kinds:FFA,low:1,max:20000,f:v=>`a ${sec(v)}`,bot:()=>near(60,1300),
 play(E,x){const goal=5+Math.floor(x.r()*5);let done=0,now=0;E.innerHTML=`<p class="fm-q">Para en <b>${goal},00</b></p><div class="fm-clk">0,00</div><button class="mj-btn big2">Parar</button>`;const c=E.querySelector('.fm-clk');
  loop(E,t=>{now=t;if(done)return true;c.textContent=t<2000?(t/1000).toFixed(2).replace('.',','):'?';if(t>20000){done=1;x.end(20000);return true}});
  tap(E.querySelector('button'),()=>{if(done||now<300)return;done=1;c.textContent=(now/1000).toFixed(2).replace('.',',');after(E,1300,()=>x.end(Math.min(20000,Math.round(Math.abs(now-goal*1000)))))})}},
{id:'secuencia',n:'La secuencia',d:'Mira qué colores se encienden y repítelos en el mismo orden. Cada vez se añade uno.',kinds:FFA,max:30,f:v=>pl(v,'color seguido','colores seguidos'),bot:()=>near(3,10),
 play(E,x){const S=[];let k=0,on=0;E.innerHTML='<p class="fm-q" aria-live="polite"></p><div class="fm-sim">'+['Rojo','Amarillo','Verde','Azul'].map((n,i)=>`<button data-c="${i}" aria-label="${n}"></button>`).join('')+'</div>';
  const P=E.querySelector('p'),B=[...E.querySelectorAll('button')],lit=(i,ms)=>{B[i].classList.add('on');after(E,ms,()=>B[i].classList.remove('on'))};
  const show=()=>{on=0;k=0;S.push(Math.floor(x.r()*4));P.textContent=`Mira: ${pl(S.length,'color','colores')}`;const v=Math.max(260,560-S.length*30);S.forEach((c,i)=>after(E,600+i*v,()=>lit(c,v*.65)));after(E,600+S.length*v,()=>{on=1;P.textContent='Repítelo'})};
  B.forEach((b,i)=>tap(b,()=>{if(!on)return;lit(i,160);if(S[k]!==i){on=0;P.textContent='¡Ay! Ese no era';lit(S[k],900);after(E,1300,()=>x.end(S.length-1));return}if(++k===S.length){on=0;if(k>=30)x.end(30);else show()}}));show()}},
{id:'dianas',n:'Caza globos',d:'Explota los globos antes de que se escapen. Los dorados valen 3 y las bombas quitan 3. Tienes 15 segundos.',kinds:FFA,max:200,f:v=>pl(v,'punto','puntos'),bot:()=>near(12,30),
 play(E,x){let n=0;const L=[];for(let t=0;t<14;t+=.36){const q=x.r();L.push({t,x:.1+x.r()*.8,v:.42+x.r()*.3+t*.018,k:q<.17?2:q<.3?1:0,h:Math.floor(x.r()*4)})}
  E.innerHTML=TB+'<p class="fm-n">0</p><div class="fm-sky"></div>';const K=E.querySelector('.fm-sky'),N=E.querySelector('.fm-n');
  clock(E,15000,t=>{t/=1000;const H=K.clientHeight;for(const g of L){if(g.dead||t<g.t)continue;if(!g.e){g.e=document.createElement('button');g.e.className='fm-b k'+g.k;g.e.style.left=g.x*100+'%';g.e.style.setProperty('--h',['#e0457b','#2a78c9','#2e9e5b','#8a4fbf'][g.h]);g.e.setAttribute('aria-label',['Globo','Globo dorado','Bomba'][g.k]);K.append(g.e);
     tap(g.e,()=>{if(g.dead)return;g.dead=1;n=Math.max(0,n+[1,3,-3][g.k]);N.textContent=n;g.e.classList.add('pum');const e=g.e;setTimeout(()=>e.remove(),160)})}
    const y=(t-g.t)*g.v*H*.8;if(y>H+60){g.dead=1;g.e.remove()}else g.e.style.transform=`translate(-50%,${-y}px)`}},()=>x.end(n))}},
{id:'lluvia',n:'Lluvia de trastos',d:'Desliza el dedo para mover a tu personaje y esquiva todo lo que cae. Con teclado, usa las flechas.',kinds:FFA,max:600,f:v=>`${(v/10).toLocaleString('es-ES',{minimumFractionDigits:1})} s`,bot:()=>near(90,330),
 play(E,x){let px=150,tx=150,t=0,nx=.5,k=0;const O=[],im=window.FIESTA_IMG(x.me);E.innerHTML='<p class="fm-n">0,0</p>';const N=E.firstChild;
  const c=canvas(E,d=>{t+=d;if(k)tx=Math.max(16,Math.min(284,tx+k*330*d));px+=Math.max(-420*d,Math.min(420*d,tx-px));
    if(t>nx){nx=t+Math.max(.13,.62-t*.014);const r=9+x.r()*12;O.push({x:12+x.r()*276,y:-24,r,v:120+t*5.5+x.r()*70,a:x.r()*6,s:(x.r()-.5)*7,k:Math.floor(x.r()*3)})}
    for(const o of O){o.y+=o.v*d;o.a+=o.s*d}while(O.length&&O[0].y>460)O.shift();
    N.textContent=t.toFixed(1).replace('.',',');if(t>=60||O.some(o=>Math.hypot(o.x-px,o.y-346)<o.r*.82+13)){after(E,900,()=>x.end(Math.min(600,Math.floor(t*10))));return true}},
   (g,W,H)=>{g.fillStyle='#bfe3f2';g.fillRect(0,0,W,H);g.fillStyle='#6fae62';g.fillRect(0,364,W,16);g.drawImage(im,px-20,326,40,40);
    for(const o of O){g.save();g.translate(o.x,o.y);g.rotate(o.a);g.fillStyle=['#7a5c43','#8a3f52','#4d5f7c'][o.k];const r=o.r;if(o.k===0){g.fillRect(-r,-r*.8,r*2,r*1.6);g.strokeStyle='#4c3726';g.lineWidth=2;g.strokeRect(-r,-r*.8,r*2,r*1.6);g.beginPath();g.moveTo(-r,-r*.8);g.lineTo(r,r*.8);g.stroke()}else if(o.k===1){g.beginPath();g.arc(0,0,r,0,7);g.fill();g.fillStyle='#fff5';g.beginPath();g.arc(-r*.3,-r*.3,r*.3,0,7);g.fill()}else{g.beginPath();for(let i=0;i<7;i++){const q=i*.9,z=i%2?r:r*.8;g.lineTo(Math.cos(q)*z,Math.sin(q)*z)}g.closePath();g.fill()}g.restore()}});
  const mv=e=>{const b=c.getBoundingClientRect();tx=Math.max(16,Math.min(284,(e.clientX-b.left)/b.width*300))};c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);mv(e)};c.onpointermove=e=>{if(e.pointerType==='mouse'||e.buttons)mv(e)};
  keyIn(E,e=>{const q=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;if(q){e.preventDefault();k=e.type==='keydown'?q:k===q?0:k}})}},
{id:'vallas',n:'Carrera de vallas',d:'Toca la pantalla para saltar las vallas. Cada vez corres más deprisa.',kinds:FFA,max:3000,f:v=>`${v} m`,bot:()=>near(90,420),
 play(E,x){let y=0,v=0,t=0,s=0,at=360;const O=[],im=window.FIESTA_IMG(x.me);E.innerHTML='<p class="fm-n">0 m</p>';const N=E.firstChild,jump=()=>{if(y<=2)v=560};
  const c=canvas(E,d=>{t+=d;const q=170+t*7;s+=q*d;y+=v*d;v-=1650*d;if(y<=0){y=0;if(v<0)v=0}
    while(at<s+700){O.push({x:at,h:22+x.r()*20,w:12+x.r()*10});at+=(170+at*.012)*(.95+x.r()*.75)}while(O.length&&O[0].x<s-60)O.shift();
    N.textContent=`${Math.floor(s/20)} m`;if(t>=60||O.some(o=>{const z=o.x-s+60;return z<74&&z+o.w>48&&y<o.h-4})){after(E,900,()=>x.end(Math.min(3000,Math.floor(s/20))));return true}},
   (g,W,H)=>{g.fillStyle='#fbe3bd';g.fillRect(0,0,W,H);g.fillStyle='#f0c98a';for(let i=0;i<4;i++){const z=((i*130-s*.25)%520+520)%520-110;g.beginPath();g.arc(z,300,80,0,7);g.fill()}g.fillStyle='#c0603a';g.fillRect(0,300,W,80);g.fillStyle='#ffffff66';for(let i=0;i<6;i++)g.fillRect(((i*60-s)%360+360)%360-40,338,34,4);
    for(const o of O){const z=o.x-s+60;g.fillStyle='#fff';g.fillRect(z,300-o.h,o.w,o.h);g.fillStyle='#c62f2f';g.fillRect(z,300-o.h,o.w,7);g.fillRect(z,300-o.h+14,o.w,5)}g.drawImage(im,42,262-y+Math.abs(Math.sin(t*14))*(y?0:-4),40,40)});
  c.onpointerdown=e=>{e.preventDefault();jump()};keyIn(E,e=>{if(e.type==='keydown'&&[' ','ArrowUp','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)jump()}})}},
{id:'torre',n:'La torre',d:'Toca para soltar cada piso encima del anterior. Lo que sobresale se cae.',kinds:FFA,max:60,f:v=>pl(v,'piso','pisos'),bot:()=>near(5,18),
 play(E,x){const S=[{x:90,w:120}];let t=0,cam=0,over=0,fl=0;E.innerHTML='<p class="fm-n">0</p>';const N=E.firstChild,pos=()=>{const w=S[S.length-1].w,m=300-w,p=(t*(120+S.length*9))%(2*m);return p<m?p:2*m-p};
  const drop=()=>{if(over||t<.12)return;const p=S[S.length-1];let z=pos();if(Math.abs(z-p.x)<4){z=p.x;fl=.35}const a=Math.max(z,p.x),b=Math.min(z+p.w,p.x+p.w);if(b-a<3){over=1;after(E,900,()=>x.end(S.length-1));return}S.push({x:a,w:b-a});t=0;N.textContent=S.length-1;if(S.length>60){over=1;x.end(60)}};
  const c=canvas(E,d=>{if(!over)t+=d;fl=Math.max(0,fl-d);cam+=(Math.max(0,S.length*24-190)-cam)*d*6;return over},(g,W,H)=>{g.fillStyle='#2b3a67';g.fillRect(0,0,W,H);g.fillStyle='#ffe9a8';for(let i=0;i<16;i++)g.fillRect(i*71%300,(i*53+cam*.3)%380,2,2);
    S.forEach((b,i)=>{const y=H-24-i*24+cam;g.fillStyle=`hsl(${(i*17+10)%360} 62% 56%)`;g.fillRect(b.x,y,b.w,24);g.fillStyle='#fff7';for(let q=8;q<b.w-8;q+=16)g.fillRect(b.x+q,y+7,7,10)});
    if(!over){const w=S[S.length-1].w,y=H-24-S.length*24+cam-14;g.fillStyle='#f4efe4';g.fillRect(pos(),y,w,24)}if(fl){g.fillStyle='#fff';g.font='800 24px sans-serif';g.textAlign='center';g.fillText('¡Perfecto!',150,60)}});
  c.onpointerdown=e=>{e.preventDefault();drop()};keyIn(E,e=>{if(e.type==='keydown'&&[' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)drop()}})}},
{id:'cuenta',n:'¿Cuántos han pasado?',d:'Van a desfilar varios personajes. Cuenta solo los que se piden y di cuántos eran. Si empatáis, gana quien conteste antes.',kinds:FFA,low:1,max:99999,f:v=>`${v<1000?'Exacto':`Falla por ${Math.floor(v/1000)}`}, en ${((v%1000)/50).toLocaleString('es-ES',{maximumFractionDigits:1})} s`,pen:v=>v+Math.min(150,999-v%1000),bot:()=>rnd(4)*1000+near(80,350),
 play(E,x){const K=mixR(x.r,range(8,i=>i)).slice(0,3),n=7+Math.floor(x.r()*9),L=mixR(x.r,[...range(n,()=>0),...range(5+Math.floor(x.r()*5),()=>1),...range(4+Math.floor(x.r()*5),()=>2)]);
  E.innerHTML=`<p class="fm-q">Cuenta los que son como este: <span class="fm-av">${ava(K[0])}</span></p><div class="fm-par">${L.map((k,i)=>`<span style="top:${6+x.r()*72}%">${ava(K[k])}</span>`).join('')}</div>`;const P=[...E.querySelectorAll('.fm-par>span')],W=E.querySelector('.fm-par').clientWidth,T=8500,st=L.map((_,i)=>900+i*(T-3000)/L.length),sp=L.map(()=>1900+x.r()*900);
  loop(E,t=>{P.forEach((p,i)=>p.style.transform=`translateX(${-50+(W+60)*Math.max(0,Math.min(1,(t-st[i])/sp[i]))}px)`);if(t>T+300){ask();return true}});
  const ask=()=>{const t0=performance.now();E.innerHTML=`<p class="fm-q">¿Cuántos eran como este? <span class="fm-av">${ava(K[0])}</span></p><div class="fm-num">${range(16,i=>`<button>${i+4}</button>`).join('')}</div>`;let d=0;E.querySelectorAll('button').forEach(b=>tap(b,()=>{if(d)return;d=1;const e=Math.abs(+b.textContent-n),ms=performance.now()-t0;b.classList.add(e?'ko':'ok');E.querySelector('.fm-q').textContent=`Eran ${n}`;after(E,1200,()=>x.end(e*1000+Math.min(999,Math.round(ms/20))))}))}}},
{id:'calculo',n:'Cálculo relámpago',d:'Resuelve todas las operaciones que puedas en 25 segundos. Cada fallo resta uno.',kinds:FFA,max:200,f:v=>pl(v,'acierto','aciertos'),bot:()=>near(5,15),
 play(E,x){let n=0,k=0,a;E.innerHTML=TB+'<p class="fm-n">0</p><p class="fm-op"></p><div class="fm-o4">'+'<button></button>'.repeat(4)+'</div>';const N=E.querySelector('.fm-n'),O=E.querySelector('.fm-op'),B=[...E.querySelectorAll('.fm-o4 button')],r=(p,q)=>p+Math.floor(x.r()*(q-p+1));
  const nx=()=>{const h=Math.min(3,Math.floor(k++/4)),t=Math.floor(x.r()*3);let p,q;if(t===2){p=r(2,5+h*2);q=r(2,9);a=p*q;O.textContent=`${p} × ${q}`}else if(t){p=r(8+h*8,18+h*20);q=r(2,p-1);a=p-q;O.textContent=`${p} − ${q}`}else{p=r(3+h*8,12+h*20);q=r(3+h*4,12+h*15);a=p+q;O.textContent=`${p} + ${q}`}
   const s=new Set([a]);while(s.size<4){const w=a+[1,-1,2,-2,10,-10,3,-3][Math.floor(x.r()*8)];if(w>=0)s.add(w)}mixR(x.r,[...s]).forEach((v,i)=>B[i].textContent=v)};
  B.forEach(b=>tap(b,()=>{const ok=+b.textContent===a;n=Math.max(0,n+(ok?1:-1));N.textContent=n;b.classList.add(ok?'ok':'ko');after(E,130,()=>b.classList.remove('ok','ko'));nx()}));nx();clock(E,25000,null,()=>x.end(n))}},
{id:'intruso',n:'El intruso',d:'Uno de los cuadrados tiene un tono distinto. Encuéntralo todas las veces que puedas en 20 segundos. Cada fallo resta uno.',kinds:FFA,max:200,f:v=>pl(v,'acierto','aciertos'),bot:()=>near(7,18),
 play(E,x){let n=0,k=0;E.innerHTML=TB+'<p class="fm-n">0</p><div class="fm-int"></div>';const G=E.querySelector('.fm-int'),N=E.querySelector('.fm-n');
  const nx=()=>{const z=Math.min(6,2+Math.floor(k/2)),d=Math.max(5,20-k),h=Math.floor(x.r()*360),l=45+x.r()*15,o=Math.floor(x.r()*z*z);k++;G.style.setProperty('--z',z);G.innerHTML=range(z*z,i=>`<button aria-label="Cuadrado ${i+1}" style="background:hsl(${h} 60% ${l+(i===o?d:0)}%)"></button>`).join('');
   [...G.children].forEach((b,i)=>tap(b,()=>{n=Math.max(0,n+(i===o?1:-1));N.textContent=n;if(i===o)nx();else b.classList.add('ko')}))};nx();clock(E,20000,null,()=>x.end(n))}},
{id:'trivial',n:'Preguntas relámpago',d:'Cinco preguntas del trivial. Cuanto antes aciertes, más puntos: hasta 100 por pregunta.',kinds:FFA,max:500,f:v=>pl(v,'punto','puntos'),bot:()=>near(60,360),
 play(E,x){const Q=trivia(x.r,5);let k=0,n=0;const nx=()=>{const {q,c,o}=Q[k++];let d=0,t=0;E.innerHTML=TB+`<p class="fm-s"><span>${k} de 5 · ${esc(c.nombre)}</span><b>${n}</b></p><p class="fm-tq">${esc(q[0])}</p><div class="fm-o1">${o.map(a=>`<button>${esc(a)}</button>`).join('')}</div>`;
   const B=[...E.querySelectorAll('.fm-o1 button')],bar=E.querySelector('.fm-t i'),end=b=>{if(d)return;d=1;if(b)b.classList.add('ko');const g=B[o.indexOf(q[1])];g.classList.remove('ko');g.classList.add('ok');if(b===g)n+=Math.round(100-60*t/15000);after(E,1300,()=>k<5?nx():x.end(n))};
   B.forEach(b=>tap(b,()=>end(b)));loop(E,ms=>{if(d)return true;t=ms;bar.style.transform=`scaleX(${Math.max(0,1-ms/15000)})`;if(ms>=15000){end();return true}})};nx()}},
{id:'cuadro',n:'Cuadro borroso',d:'Tres obras de arte se van enfocando poco a poco. Di cuál es cada una antes que los demás: cuanto más borrosa, más puntos.',kinds:FFA,max:300,f:v=>pl(v,'punto','puntos'),bot:()=>near(40,210),
 play(E,x){const {CUA,illHtml}=window.RUEDA,L=mixR(x.r,CUA.filter(c=>c.img&&illHtml(c.id)));let k=0,n=0;const nx=()=>{const c=L[k],o=mixR(x.r,[c,...L.slice(3+k*3,6+k*3)]);k++;let d=0,t=0;E.innerHTML=TB+`<p class="fm-s"><span>${k} de 3</span><b>${n}</b></p><div class="fm-pic" aria-label="Cuadro borroso">${illHtml(c.id).replace('loading="lazy"','')}</div><div class="fm-o1">${o.map(a=>`<button>${esc(a.nombre)}</button>`).join('')}</div>`;
   const B=[...E.querySelectorAll('.fm-o1 button')],bar=E.querySelector('.fm-t i'),pic=E.querySelector('.fm-pic').firstElementChild,end=b=>{if(d)return;d=1;pic.style.filter='none';if(b)b.classList.add('ko');const g=B[o.indexOf(c)];g.classList.remove('ko');g.classList.add('ok');if(b===g)n+=Math.round(100-80*t/12000);after(E,1600,()=>k<3?nx():x.end(n))};
   B.forEach(b=>tap(b,()=>end(b)));loop(E,ms=>{if(d)return true;t=ms;const q=Math.max(0,1-ms/12000);bar.style.transform=`scaleX(${q})`;pic.style.filter=`blur(${(28*q*q).toFixed(1)}px)`;if(ms>=12000){end();return true}})};nx()}},
{id:'diana',n:'En el centro',d:'La flecha va de un lado a otro. Toca cuando pase por el centro. Tienes cinco tiros, cada uno más rápido.',kinds:FFA,max:500,f:v=>pl(v,'punto','puntos'),bot:()=>near(230,440),
 play(E,x){let k=0,n=0,t=0,hold=0;E.innerHTML='<p class="fm-s"><span></span><b>0</b></p><div class="fm-dia"><i></i></div><button class="mj-btn big2">¡Tira!</button><p class="fm-q" aria-live="polite">&nbsp;</p>';const A=E.querySelector('.fm-dia i'),S=E.querySelector('.fm-s span'),N=E.querySelector('.fm-s b'),M=E.querySelector('.fm-q'),nm=()=>S.textContent=`Tiro ${k+1} de 5`;nm();
  const p=()=>.5-.5*Math.cos(t*(2.6+k*.75));loop(E,(_,d)=>{if(!hold)t+=Math.min(d,60)/1000;A.style.left=p()*100+'%'});
  tap(E.querySelector('button'),()=>{if(hold||t<.15)return;hold=1;const v=Math.max(0,Math.round(100-Math.abs(p()-.5)*220));n+=v;N.textContent=n;M.textContent=v>94?`¡${v}, en todo el centro!`:`${v} puntos`;after(E,850,()=>{if(k===4)return x.end(n);k++;t=0;hold=0;nm()})})}},
{id:'parejas',n:'Parejas a la carrera',d:'Encuentra las seis parejas lo antes posible.',kinds:FFA,low:1,max:60000,f:v=>v>=60000?'sin terminar':sec(v),bot:()=>near(16000,36000),
 play(E,x){const {illHtml}=window.RUEDA,K=mixR(x.r,['tigre','rana','flamenco','pulpo','elefante','tortuga','panda','jirafa','abeja','koala','pinguino','camaleon']).slice(0,6),C=mixR(x.r,[...K,...K]);let op=[],ok=0,now=0;
  E.innerHTML=TB+`<div class="fm-mem">${C.map((k,i)=>`<button aria-label="Carta ${i+1}"><span>${illHtml('ani-'+k)}</span></button>`).join('')}</div>`;const B=[...E.querySelectorAll('.fm-mem button')],bar=E.querySelector('.fm-t i');
  loop(E,t=>{now=t;bar.style.transform=`scaleX(${Math.max(0,1-t/60000)})`;if(ok===6)return true;if(t>=60000){ok=9;x.end(60000);return true}});
  B.forEach((b,i)=>tap(b,()=>{if(ok>5||op.length===2||b.classList.contains('up'))return;b.classList.add('up');op.push(i);if(op.length<2)return;const [p,q]=op;if(C[p]===C[q]){op=[];B[p].classList.add('ok');B[q].classList.add('ok');if(++ok===6){const v=Math.min(59999,Math.round(now));after(E,700,()=>x.end(v))}}else after(E,650,()=>{B[p].classList.remove('up');B[q].classList.remove('up');op=[]})}))}},
{id:'orden',n:'Del 1 al 16',d:'Toca los números en orden, del 1 al 16, lo más deprisa que puedas. Cada fallo suma un segundo.',kinds:FFA,low:1,max:60000,f:v=>v>=60000?'sin terminar':sec(v),bot:()=>near(12000,26000),
 play(E,x){let k=1,now=0,pen=0,d=0;E.innerHTML=TB+`<p class="fm-n">Busca el 1</p><div class="fm-ord">${mixR(x.r,range(16,i=>i+1)).map(n=>`<button>${n}</button>`).join('')}</div>`;const bar=E.querySelector('.fm-t i'),N=E.querySelector('.fm-n');
  loop(E,t=>{now=t+pen;bar.style.transform=`scaleX(${Math.max(0,1-now/60000)})`;if(d)return true;if(now>=60000){d=1;x.end(60000);return true}});
  E.querySelectorAll('.fm-ord button').forEach(b=>tap(b,()=>{if(d||b.classList.contains('ok'))return;if(+b.textContent!==k){pen+=1000;b.classList.add('ko');after(E,200,()=>b.classList.remove('ko'));return}b.classList.add('ok');if(++k>16){d=1;N.textContent='¡Listo!';const v=Math.min(59999,Math.round(now));after(E,600,()=>x.end(v))}else N.textContent=`Busca el ${k}`}))}},
{id:'botin',n:'El botín',d:'Cada cofre enseña las monedas que guarda. Elige uno en secreto: si alguien más elige el mismo, ninguno se lleva nada. Después pon una trampa en otro cofre: quien lo haya elegido se queda sin él y te paga 3 monedas.',kinds:['todos'],choice:1,max:99,f:(v,m)=>`Cofre de ${chests(m)[v%10]}, trampa en el de ${chests(m)[Math.floor(v/10)]}`,
 bot:m=>{const c=chests(m),l=c.map((v,i)=>i).sort((a,b)=>c[b]-c[a]),a=l[Math.min(l.length-1,rnd(2)?rnd(2):rnd(l.length))];return a+10*(rnd(2)&&a!==l[0]?l[0]:other(c.length,a))},
 res(m){const c=chests(m),z=c.length-1,A={},T={};m.pl.forEach(i=>{A[i]=Math.min(m.r[i]%10,z);T[i]=Math.min(Math.floor(m.r[i]/10),z);m.r[i]=A[i]+10*T[i]});
  m.pl.forEach(i=>{const by=m.pl.filter(j=>j!==i&&T[j]===A[i]);if(by.length){m.pz[i]-=3;m.pz[by[0]]+=3}else if(m.pl.filter(j=>A[j]===A[i]).length===1)m.pz[i]+=c[A[i]]});const t=Math.max(...m.pl.map(i=>m.pz[i]));if(t>0)m.w=m.pl.filter(i=>m.pz[i]===t)},
 play(E,x){const c=chests(x.m);let a=-1;const go=()=>{E.innerHTML=`<p class="fm-q">${a<0?'Elige tu cofre':'Ahora, ¿dónde pones la trampa?'}</p><div class="fm-pk">${c.map((v,i)=>`<button data-v="${i}" ${i===a?'disabled':''}>${CHE}<b>${v}</b></button>`).join('')}</div>`;E.querySelectorAll('button').forEach(b=>tap(b,()=>{if(b.disabled)return;const v=+b.dataset.v;if(a<0){a=v;after(E,60,go)}else x.end(a+10*v)}))};go()}},
{id:'escondite',n:'El escondite',d:'Uno se esconde en un arbusto y pone una trampa en otro. Los demás miran en dos arbustos cada uno. Si alguien lo encuentra, ganan los que buscan. Quien pise la trampa le paga 3 monedas.',kinds:['uno'],choice:1,max:1023,f:(v,m)=>`Arbustos ${two(v)[0]+1} y ${two(v)[1]+1}`,bot:m=>{const n=spots(m),a=rnd(n);return a+32*other(n,a)},
 res(m){const s=soloOf(m),[h,t]=two(m.r[s]),l=m.pl.filter(i=>i!==s);oneWins(m,!l.some(i=>two(m.r[i]).includes(h)));l.forEach(i=>{if(two(m.r[i]).includes(t)&&t!==h){m.pz[i]-=3;m.pz[s]+=3}})},
 play(E,x){let a=-1;const go=()=>{E.innerHTML=`<p class="fm-q">${x.solo?a<0?'¿Dónde te escondes?':'¿Dónde pones la trampa?':a<0?'¿Dónde buscas primero?':'¿Y después?'}</p><div class="fm-pk">${range(spots(x.m),i=>`<button data-v="${i}" ${i===a?'disabled':''}>${BUSH}<b>${i+1}</b></button>`).join('')}</div>`;E.querySelectorAll('button').forEach(b=>tap(b,()=>{if(b.disabled)return;const v=+b.dataset.v;if(a<0){a=v;after(E,60,go)}else x.end(a+32*v)}))};go()}},
{id:'penaltis',n:'Tanda de penaltis',d:'Uno es el portero y los demás tiran tres penaltis cada uno. El portero gana si para al menos uno de cada tres. Al final, cada cual elige en qué tiro hace su jugarreta: un balón de humo que no se puede parar o unas manos gigantes que paran también los tiros al centro.',kinds:['uno'],choice:1,max:80,f:v=>`${kicks(v).map(k=>['izquierda','centro','derecha'][k]).join(', ')}. Jugarreta en el tiro ${Math.floor(v/27)+1}`,bot:()=>rnd(81),
 res(m){const s=soloOf(m),k=kicks(m.r[s]),g=Math.floor(m.r[s]/27),l=m.pl.filter(i=>i!==s),pa=l.reduce((n,i)=>n+kicks(m.r[i]).filter((v,j)=>Math.floor(m.r[i]/27)!==j&&(v===k[j]||g===j&&v===1)).length,0);m.av=[pa,l.length*3];oneWins(m,pa>=l.length)},
 play(E,x){const L=[];const go=()=>{if(L.length===3){E.innerHTML=`<p class="fm-q">${x.solo?'¿En qué tiro sacas las manos gigantes? Paran también el centro.':'¿En qué tiro usas el balón de humo? No se puede parar.'}</p><div class="fm-pk">${range(3,i=>`<button data-v="${i}"><b>Tiro ${i+1}</b><small>${['izquierda','centro','derecha'][L[i]]}</small></button>`).join('')}</div>`;E.querySelectorAll('button').forEach(b=>tap(b,()=>x.end(L[0]*9+L[1]*3+L[2]+27*b.dataset.v)));return}
   E.innerHTML=`<p class="fm-q">${x.solo?'¿Hacia dónde te lanzas?':'¿Hacia dónde tiras?'} <b>${L.length+1} de 3</b></p><div class="fm-gol"><svg viewBox="0 0 300 140" aria-hidden="true"><rect width="300" height="140" fill="#3d8f55"/><path d="M30 120V20h240v100" fill="#ffffff22" stroke="#fff" stroke-width="6"/><path d="M50 22v98M75 22v98M100 22v98M125 22v98M150 22v98M175 22v98M200 22v98M225 22v98M250 22v98M32 45h236M32 70h236M32 95h236" stroke="#ffffff55"/></svg><div>${['Izquierda','Centro','Derecha'].map((n,i)=>`<button data-v="${i}">${n}</button>`).join('')}</div></div>`;
   E.querySelectorAll('button').forEach(b=>tap(b,()=>{L.push(+b.dataset.v);after(E,60,go)}))};go()}}
];
Object.assign(window,{FIESTA_SEED:seeded,FIESTA_KICKS:kicks});
}
