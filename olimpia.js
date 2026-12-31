// Juegos Olímpicos: rondas de pruebas deportivas en las que pasas o caes, con repesca y final, o un medallero sin eliminados.
// Primero las reglas (mismo contrato que juegos-reglas.js) y después la pantalla. Las pruebas están en olimpia-pruebas.js.
// Como en El Fiestón, los rivales de la máquina ocupan los puestos s.h en adelante y compiten dentro de act().
{
const R=window.JUEGOS_R,{G,range,mix,rnd}=R,P=window.OLIMPIA_P,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,any=l=>l[rnd(l.length)];
const PT=[10,8,6,5,4,3,2,1],SEDE={t:'Todas',v:'Verano',i:'Invierno',f:'Fantasía'};
const POOL=k=>range(P.length,i=>i).filter(i=>k==='t'||P[i].s===k);
// Marca de la máquina, según el nivel: fácil, normal o difícil
const bot=(g,ni)=>{const [a,b]=P[g].rg,q=(Math.random()+Math.random())/2,r=[q*.6,.15+q*.72,.42+q*.58][ni];return Math.round(a+(b-a)*r)};
const dir=(g,a,b)=>P[g].low?b-a:a-b; // positivo si a es mejor que b
// Fases del torneo: r ronda con corte a n, q repesca, f final, m medallero
const plan=n=>n<4?[['f',0]]:n===4?[['r',3],['f',0]]:[...(n>6?[['r',n-(n>7?2:1)]]:[]),['r',n>5?4:3],['q',1],['r',3],['f',0]];
const count=s=>{const k=s.pl[s.f][0];return k==='q'?1:k==='m'?[5,8,12][s.du-1]:s.du};
// Orden de la fase: puntos, pruebas ganadas, última prueba y, si sigue igual, sorteo
const order=(s,l=s.cp)=>l.slice().sort((a,b)=>s.pt[b]-s.pt[a]||s.gn[b]-s.gn[a]||(s.m?.r[a]!=null&&s.m?.r[b]!=null?-dir(s.m.g,s.m.r[a],s.m.r[b]):0)||s.lot[a]-s.lot[b]);
const table=(s,l)=>l.slice().sort((a,b)=>{for(let k=0;k<3;k++)if(s.md[a][k]!==s.md[b][k])return s.md[b][k]-s.md[a][k];return s.pt[b]-s.pt[a]||s.lot[a]-s.lot[b]});
function phase(s){const k=s.pl[s.f][0];s.e=0;s.cp=(k==='q'?s.el:s.al).slice().sort((a,b)=>a-b);s.pt=range(s.np,()=>0);s.gn=range(s.np,()=>0);s.lot=mix(range(s.np,i=>i));s.m=null;next(s)}
function next(s){
  const pool=POOL(s.se);let l=pool.filter(g=>!s.og.includes(g));if(l.length<3){s.og=s.og.slice(-2);l=pool.filter(g=>!s.og.includes(g))}if(!l.length)l=pool;s.op=mix(l).slice(0,3);
  const h=s.cp.filter(i=>i<s.h);if(!h.length)return start(s,any(s.op));
  const o=order(s,h);s.t=s.e?o[o.length-1]:any(h);s.ph='elige'}
function start(s,g){s.og.push(g);const m=s.m={g,k:'todos',pl:s.cp.slice(),tm:range(s.np,()=>0),r:range(s.np,()=>null),sd:rnd(1e9),pz:range(s.np,()=>0),w:[]};m.pl.forEach(i=>{if(i>=s.h)m.r[i]=bot(g,s.ni)});s.ph='mini';if(m.pl.every(i=>m.r[i]!=null))close(s)}
function close(s){const m=s.m;m.pl.forEach(i=>{const k=m.pl.filter(j=>dir(m.g,m.r[j],m.r[i])>0).length;m.pz[i]=PT[k]||0;s.pt[i]+=m.pz[i];if(!k){m.w.push(i);s.gn[i]++;s.wm[i]++}if(s.pl[s.f][0]==='m'&&k<3)s.md[i][k]++});s.ph='res'}
function after(s){
  s.e++;if(s.e<count(s))return next(s);const [k,n]=s.pl[s.f];
  if(k==='f'||k==='m'){const o=k==='m'?table(s,s.cp):order(s);if(k==='f')o.slice(0,3).forEach((i,j)=>s.md[i][j]++);s.fo=[...o,...s.el];s.ph='fin';s.fin=1;return}
  const o=order(s),inn=o.slice(0,n),out=o.slice(n);
  if(k==='q'){s.al.push(inn[0]);s.el=s.el.filter(i=>i!==inn[0])}else{s.al=inn.slice();s.el=[...out,...s.el]}
  s.cu={k,i:inn,o:out};s.ph='corte'}
// Ya no queda nadie de carne y hueso compitiendo, ni opción de repesca
const done=s=>!s.fin&&!s.al.some(i=>i<s.h)&&(s.ph==='res'||s.ph==='corte')&&!s.pl.slice(s.ph==='corte'?s.f+1:s.f).some(p=>p[0]==='q');
function raw(s,i,a){
  if(a.t==='fin'){if(!done(s))return 0;let n=0;while(!s.fin&&n++<99)step(s);return 1}
  if(s.ph==='res'||s.ph==='corte'){if(a.t!=='sig')return 0;step(s);return 1}
  if(s.ph==='elige'){if(a.t!=='ev'||!s.op.includes(a.g))return 0;start(s,a.g);return 1}
  if(s.ph==='mini'){
    const m=s.m,D=P[m.g];if(a.t!=='pt'||!int(a.v,0,D.max))return 0;m.r[i]=a.v;
    if(Array.isArray(a.b)){const n={};a.b.slice(0,24).forEach(j=>{if(int(j,0,s.np-1)&&j!==i&&m.pl.includes(j)&&m.r[j]!=null&&(n[j]=(n[j]||0)+1)<4)m.r[j]=R.fiPen(D,m.r[j])})}
    if(m.pl.some(j=>m.r[j]==null))return 2;close(s);return 1}
  return 0}
const step=s=>{if(s.ph==='res')after(s);else if(s.ph==='corte'){s.f++;phase(s)}};
const think=s=>s.ph==='elige'?{t:'ev',g:any(s.op)}:s.ph==='mini'?{t:'pt',v:bot(s.m.g,s.ni)}:{t:'sig'};
G.olimpia={min:1,max:8,need:()=>window.F3D?.load(),
  opts:[{k:'mo',l:'Modalidad',o:[['t','Torneo'],['m','Medallero']],d:'t'},{k:'se',l:'Pruebas',o:Object.entries(SEDE),d:'t'},{k:'du',l:'Duración',o:[[1,'Corta'],[2,'Normal'],[3,'Larga']],d:2},{k:'mq',l:'Completar con la máquina',o:[[8,'Hasta 8'],[4,'Hasta 4'],[0,'Solo personas']],d:8},{k:'ni',l:'Nivel de la máquina',o:[[0,'Fácil'],[1,'Normal'],[2,'Difícil']],d:1}],
  init(h,cfg){const np=Math.max(h,h<2?cfg.mq||4:cfg.mq),z=()=>range(np,()=>0),s={id:rnd(1e9),h,np,mo:cfg.mo,se:cfg.se,du:cfg.du,ni:cfg.ni,pl:cfg.mo==='m'?[['m',0]]:plan(np),f:0,e:0,t:0,ph:'elige',al:range(np,i=>i),el:[],cp:[],pt:z(),gn:z(),wm:z(),lot:z(),md:range(np,()=>[0,0,0]),op:[],og:[],m:null,cu:null,fo:[],fin:0};phase(s);return s},
  can:(s,i)=>!s.fin&&i>=0&&i<s.h&&(s.ph==='res'||s.ph==='corte'||(s.ph==='mini'?s.m.pl.includes(i)&&s.m.r[i]==null:s.t===i)),
  any:s=>s.ph==='res'||s.ph==='corte',act:raw,auto:think,
  over:s=>s.fin?{w:s.fo[0]<s.h?[s.fo[0]]:[],r:'olimpia'}:null};
Object.assign(R,{olPlan:plan,olOrder:order,olDone:done});

/* ---------- Dibujos ---------- */
const FC=['#e8772e','#3f9b45','#c2407a','#3c78b8','#6b5a52','#7d6bc4','#0f8a7e','#27364d'],MC=['#f2b61f','#b9c2cc','#c67b3c'],SC={v:'#d9502e',i:'#2077b4',f:'#8a4fbf'};
const medal=(k,t='')=>`<svg class="ol-m" viewBox="0 0 24 30" role="img" aria-label="${['Oro','Plata','Bronce'][k]}"><path d="M5 0h6l3 11H9zM19 0h-6l-3 11h5z" fill="${k===0?'#c8352f':k===1?'#2468b4':'#23874a'}"/><circle cx="12" cy="19" r="9.500" fill="${MC[k]}" stroke="#0004"/><text x="12" y="24" text-anchor="middle" font-size="14" font-weight="800" fill="#1d211f">${t||k+1}</text></svg>`;
const run='<circle cx="25" cy="7" r="3.500"/><path d="M23 13l-6 8 7 5-3 9M17 21l-6 1M23 13l5 6 6-1M20 24l-7 8"/>',IC={cien:run,vallas110:'<circle cx="22" cy="6" r="3.500"/><path d="M20 12l-3 8 10 1 6-3M17 20l-9 3M20 13l8 2M20 36V26h14v10"/>',longitud:'<circle cx="24" cy="8" r="3.500"/><path d="M21 13l-6 7 9 2 8 3M21 14l9-1M5 34q6-3 12 0t12 0 8 0"/>',jabalina:'<path d="M5 14L36 7"/><circle cx="21" cy="17" r="3.500"/><path d="M20 22l-2 7 5 7M18 29l-6 6M20 23l7-3 1-10"/>',
  martillo:'<circle cx="31" cy="9" r="4.500"/><path d="M27 13L15 23"/><circle cx="11" cy="15" r="3.500"/><path d="M12 20l1 8 4 8M13 28l-5 8M12 21l5 1"/>',natacion:'<circle cx="28" cy="17" r="3.500"/><path d="M23 20L14 12l-7 3M4 26q5-4 10 0t10 0 10 0M4 33q5-4 10 0t10 0 10 0"/>',arco:'<path d="M12 5q18 15 0 30M12 5v30M6 20h28M29 15l5 5-5 5"/>',plato:'<ellipse cx="24" cy="13" rx="10" ry="4"/><path d="M6 34L18 21M12 34l-6-6"/>',halterofilia:'<path d="M3 11h34M7 5v12M33 5v12M12 7v8M28 7v8M13 12l3 9v14M27 12l-3 9v14"/><circle cx="20" cy="17" r="3"/>',
  gimnasia:'<circle cx="20" cy="31" r="3.500"/><path d="M20 27V16L10 6M20 16L31 7M14 36l2-9h8l2 9"/>',trampolin:'<path d="M3 12h13M6 12v24"/><circle cx="26" cy="27" r="3.500"/><path d="M26 23l-4-9 5-8M4 36q6-3 11 0t11 0 10 0"/>',mesa:'<circle cx="16" cy="15" r="9"/><path d="M22 22l8 10"/><circle cx="32" cy="10" r="3"/>',esgrima:'<path d="M6 33L32 7M34 33L8 7M9 25l6 6M31 25l-6 6"/>',escalada:'<path d="M31 3v34"/><circle cx="18" cy="9" r="3.500"/><path d="M18 14l-2 9 6 5-1 7M18 15l12-3M16 23l-7 6M17 16L9 12"/>',
  velocidad:'<circle cx="28" cy="10" r="3.500"/><path d="M24 13l-10 3 6 7-9 7M20 23l10 5M14 16l-6 5M7 34h8M27 32h8"/>',trampolinski:'<circle cx="25" cy="10" r="3.500"/><path d="M22 14l-8 11M4 20l26 13M9 30l4-5"/>',bobsleigh:'<path d="M5 24h25q6 0 6-7-10-3-16 0-9 0-15 7zM4 32h30l3-3"/><circle cx="16" cy="13" r="3.500"/>',artistico:'<circle cx="17" cy="6" r="3.500"/><path d="M17 11v11l-2 13M17 22l12 3M17 13L7 9M17 13l11-5M10 36h10"/>',hockey:'<path d="M9 4l12 26q2 4 7 4h7"/><ellipse cx="11" cy="32" rx="5" ry="2.500"/>',
  fantastica:'<path d="M20 4l4.500 10L35 15l-8 7 2.500 11L20 27l-9.500 6L13 22l-8-7 10.500-1z"/>',espacial:'<circle cx="20" cy="20" r="8"/><path d="M12 24Q0 32 6 33 16 34 29 14q8-10-1-7"/>',aladelta:'<path d="M3 17L20 6l17 11-17-2zM20 15v9M14 28h13"/><circle cx="29" cy="26" r="3"/>',canasta:'<circle cx="20" cy="20" r="14"/><path d="M6 20h28M20 6v28M10 10q9 10 0 20M30 10q-9 10 0 20"/>',esqui:'<circle cx="24" cy="7" r="3.500"/><path d="M21 12l-5 8 7 5-4 8M7 27l27 9M22 14l6 6M14 18l-7-6"/>',curling:'<path d="M7 24q0-6 13-6t13 6v5q0 5-13 5T7 29zM15 18v-7h11"/>'};
const icon=D=>`<svg class="ol-i" viewBox="0 0 40 40" style="--k:${SC[D.s]}" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round">${IC[D.id]}</g></svg>`;

/* ---------- Pantalla ---------- */
window.OLIMPIA=({esc,range,th})=>{
const $=id=>document.getElementById(id),ava=window.FIESTA_A,F=window.F3D,d3=()=>!!F?.ok(),store=window.RUEDA.store,BOTS=['Tuerca','Chispa','Bulón','Muelle','Arandela','Pistón','Bobina'];
const nm=(c,i)=>i<c.s.h?c.s.h===1&&c.n(i)==='Tú'?'Zorro':c.n(i):BOTS[(i-c.s.h)%7],pl=(v,a,b)=>`${v} ${v===1?a:b}`,and=l=>l.length>1?l.slice(0,-1).join(', ')+' y '+l[l.length-1]:l[0]||'',alone=c=>c.g.mode!=='local'||c.s.h===1,mine=(c,i)=>alone(c)&&i===c.me;
const pname=(s,f=s.f)=>{const k=s.pl[f][0];if(k==='f')return 'Final';if(k==='q')return 'Repesca';if(k==='m')return 'Medallero';const r=s.pl.map((p,i)=>i).filter(i=>s.pl[i][0]==='r');return f===r[r.length-1]?'Semifinal':['Primera ronda','Segunda ronda'][r.indexOf(f)]};
const goal=s=>{const [k,n]=s.pl[s.f];return k==='r'?`Pasan ${n} de ${s.cp.length}`:k==='q'?'Solo vuelve quien gane':k==='f'?'Por las medallas':'Oro, plata y bronce en cada prueba'};
const top=s=>s.mo==='m'?`<p class="ol-top"><b>Prueba ${Math.min(count(s),s.e+1)} de ${count(s)}</b><span>${goal(s)}</span></p>`:`<ol class="ol-ph">${s.pl.map((_,i)=>`<li class="${i<s.f?'ok':i===s.f?'on':''}" ${i===s.f?'aria-current="step"':''}>${pname(s,i)}</li>`).join('')}</ol><p class="ol-top"><b>${count(s)>1?`Prueba ${Math.min(count(s),s.e+1)} de ${count(s)}`:'Una sola prueba'}</b><span>${goal(s)}</span></p>`;
// Grada y pebetero detrás de los personajes
const estadio=(s,x=1)=>{const K=F.kit(),fl=K.grp(K.cone('#c9ced6',[0,1.1,0],[.7,2.2,.7],[Math.PI,0,0]),K.cone('#ff9a2e',[0,2.9,0],[.42,1.5,.42],null,{em:0xff6a00}),K.cone('#ffd23f',[0,2.7,.1],[.24,1,.24],null,{em:0xffb000})),g=P.stand(K,44,6,'#3a5f94');g.position.set(0,-.6,-8);fl.position.set(0,3.2,-6);fl.visible=!!x;s.add(g,fl,K.box('#c0502f',[0,-1,-2],[60,.8,12]))};
const line=(l,o={})=>{if(d3()&&$('fi-ln'))F.lineup($('fi-ln'),l,{bg:'#7cc3ee',floor:'#f4f6f8',extra:s=>estadio(s,o.fl??1),...o})};
const list=(c,o,row)=>`<ul class="fi-ls">${o.map((i,k)=>{const [cls,sub,val,pos]=row(i,k);return `<li class="${cls}"><em>${pos??k+1}</em>${ava(i)}<b>${esc(nm(c,i))}${mine(c,i)?' (tú)':''}${sub?`<small>${sub}</small>`:''}</b><span>${val}</span></li>`}).join('')}</ul>`;
const recs=()=>store.get('olRec',{})||{},better=(D,v,o)=>o==null||(D.low?v<o:v>o);

function elige(E,c){
  const s=c.s,o=recs(),who=nm(c,s.t);
  E.innerHTML=`<div class="fi-mini ol">${top(s)}${d3()?'<div class="fi-ln" id="fi-ln"></div>':''}<h3>${c.can?'Elige la prueba':`${esc(who)} elige la prueba`}</h3><p>${s.e?`${c.can&&alone(c)?'Vas':esc(who)+' va'} por detrás, así que ${c.can&&alone(c)?'eliges tú':'elige'}.`:'La primera prueba de la fase la elige alguien al azar.'}</p>
   <div class="ol-ev">${s.op.map(g=>{const D=P[g];return `<button data-g="${g}" ${c.can?'':'disabled'}>${icon(D)}<span><b>${D.n}</b><small>${SEDE[D.s]}${o[D.id]!=null?` · tu récord: ${D.f(o[D.id])}`:''}</small></span></button>`}).join('')}</div>
   ${s.e?`<h3 class="fi-h">Así va la fase</h3>${stand(c)}`:''}</div>`;
  E.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>c.send({t:'ev',g:+b.dataset.g}));line(s.cp.map(i=>({i,mood:i===s.t?'cheer':'idle',h:i===s.t?.5:.01,t:'#ffd23f'})))}
// Clasificación de la fase, con la línea de corte
const stand=c=>{const s=c.s,[k,n]=s.pl[s.f];if(k==='m')return list(c,table(s,s.cp),i=>['',`${pl(s.pt[i],'punto','puntos')}`,meds(s.md[i])]);const cut=k==='f'?3:n;return list(c,order(s),(i,j)=>[`${j<cut?'in':'out'} ${j===cut?'cut':''}`,s.gn[i]?pl(s.gn[i],'prueba ganada','pruebas ganadas'):'',pl(s.pt[i],'punto','puntos')])};
const meds=m=>`<span class="ol-ms">${m.map((v,k)=>`<i>${medal(k,String(v))}</i>`).join('')}</span>`;

// Marcadores en directo y jugarretas, como en El Fiestón (fiesta-vivo.js)
function vivo(c){
  const s=c.s,m=s.m,g=c.g,D=P[m.g],k=`${s.id}.${m.sd}.${g.mode==='local'?c.me:''}`;if(!window.FIESTA_V)return null;if(g.vk===k&&g.vivo)return g.vivo;g.vivo?.stop();g.vk=k;
  const mode=s.h<2?'solo':g.mode==='local'?'local':'sala';if(mode==='local'&&g.vl?.sd!==m.sd)g.vl={sd:m.sd,rec:{},pend:{}};g.onCast=(i,o)=>g.vivo?.msg(i,o);
  return g.vivo=window.FIESTA_V.make({get m(){return g.S?.s?.m?.sd===m.sd?g.S.s.m:m},D,me:c.me,h:s.h,mode,pen:R.fiPen,name:i=>esc(nm(c,i)),ava,loc:mode==='local'?g.vl:null,on:i=>!!g.S.pl.find(p=>p.p===g.S.st[i])?.on,cast:o=>g.cast?.(o)})}
function mini(E,c){
  const s=c.s,m=s.m,D=P[m.g],g=c.g,key=`${s.id}.${m.sd}.${c.me}`,old=E.querySelector('#fi-mini');g.fc=c;const wt=()=>{const l=m.pl.filter(i=>m.r[i]==null&&i!==c.me);return g.mode!=='local'&&s.h>1&&l.length?`Falta${l.length>1?'n':''} ${and(l.map(i=>nm(c,i)))}.`:''};
  if(c.can&&c.ui.res==null){
    if(old?.dataset.key===key){const w=$('fi-wt');if(w)w.textContent=wt();return}
    const ui=c.ui,intro=note=>{if(!$('fi-mini')?.isConnected)return;$('fi-mini').classList.remove('juega');const o=recs()[D.id];
      $('fi-mini').innerHTML=`${top(s)}${d3()?'<div class="fi-ln" id="fi-ln"></div>':''}<div class="ol-t">${icon(D)}<h3>${D.n}</h3></div><p>${D.d}</p>${o!=null?`<p class="fi-kd">Tu récord: ${D.f(o)}</p>`:''}${note?`<p class="fi-pr">${note}</p>`:''}
       <button class="mj-btn big2" id="fi-go">${g.mode==='local'&&s.h>1?`Soy ${esc(nm(c,c.me))}: ¡empezar!`:'¡Empezar!'}</button><button class="mj-btn alt" id="fi-try">Entrenar antes, sin que cuente</button><p class="fi-wt" id="fi-wt">${wt()}</p>`;
      line(m.pl.map(i=>({i,mood:i===c.me?'cheer':'idle',h:i===c.me?.5:.01,t:'#ffd23f'})));$('fi-go').onclick=()=>run(0);$('fi-try').onclick=()=>run(1)};
    const run=async test=>{
      const M=$('fi-mini');M.classList.add('juega');M.innerHTML=`<p class="fi-kd">${D.n}${test?' · entrenamiento':''}</p><div id="fi-vs"></div><div class="sb"><div class="fm fm-${D.id}"></div><div class="sb-o"></div></div><p class="fi-wt" id="fi-wt"></p>`;const X=M.querySelector('.fm'),V=vivo(c);V?.mount($('fi-vs'));M.scrollIntoView({block:'start',behavior:'instant'});
      if(V&&!test&&!V.done)await new Promise(r=>V.ready(X,r));for(const t of ['Preparados','Listos','¡Ya!']){X.innerHTML=`<div class="fi-321 ol-321">${t}</div>`;await new Promise(r=>setTimeout(r,t==='¡Ya!'?350:650));if(!X.isConnected)return}
      X.innerHTML='';let done=0;V?.begin(M.querySelector('.sb'),test);
      D.play(X,{r:window.FIESTA_SEED(m.sd+(g.mode==='local'?c.me*7919:0)+(test?1+rnd(1e6):0)),solo:0,m,n:s.np,me:c.me,v:V,end:v=>{if(done||!X.isConnected)return;done=1;V?.end();const b=V&&!test?V.hits.slice():[];v=Math.max(0,Math.min(D.max,Math.round(v)));
        if(test)return intro(`En el entrenamiento: <b>${D.f(v)}</b>.`);
        if(alone(c)&&v&&!(D.low&&v>=D.max)){const o=recs();if(better(D,v,o[D.id])){g.nr=o[D.id]==null?0:m.sd;store.set('olRec',{...o,[D.id]:v})}}
        if(g.ui!==ui&&g.ui.res!=null)return;g.ui.res=v;g.ui.hb=b;g.fc.send({t:'pt',v,b})}})};
    E.innerHTML=`<div class="fi-mini ol" id="fi-mini" data-key="${key}"></div>`;intro();return}
  if(c.can&&c.ui.res!=null){const v=c.ui.res,b=c.ui.hb,ui=c.ui;setTimeout(()=>{if(g.ui===ui&&!ui.sent)g.fc.send({t:'pt',v,b})},50)}
  const V=g.mode!=='local'&&s.h>1?vivo(c):null,mio=m.pl.includes(c.me);
  E.innerHTML=`<div class="fi-mini ol">${top(s)}<div class="ol-t">${icon(D)}<h3>${D.n}</h3></div>${c.ui.res!=null?`<p class="fi-you">${D.f(c.ui.res)}</p>`:''}
   <ul class="fi-ls">${m.pl.map(i=>`<li>${ava(i)}<b>${esc(nm(c,i))}</b><span>${m.r[i]==null&&!(i===c.me&&c.ui.res!=null)?'Compitiendo…':'Listo'}</span></li>`).join('')}</ul>${V?`<p class="fi-wt">${mio?'Ya has acabado, pero puedes seguir molestando a los que quedan.':'No compites en esta, pero desde la grada también puedes molestar.'}</p><div id="fi-vs"></div>`:''}</div>`;V?.mount($('fi-vs'))}

function result(E,c){
  const s=c.s,m=s.m,D=P[m.g],k=`r${m.sd}`;if(E.firstChild?.dataset?.k===k)return;const rk=i=>m.pl.filter(j=>dir(m.g,m.r[j],m.r[i])>0).length,o=m.pl.slice().sort((a,b)=>rk(a)-rk(b)||a-b),me=alone(c)&&m.pl.includes(c.me);
  E.innerHTML=`<div class="fi-mini ol" data-k="${k}">${top(s)}${d3()?'<div class="fi-ln tall" id="fi-ln"></div>':''}<div class="ol-t">${icon(D)}<h3>${m.w.length>1?'Ganan':'Gana'} ${and(m.w.map(i=>esc(nm(c,i))))}</h3></div>${me&&c.g.nr===m.sd?'<p class="ol-rec">¡Nuevo récord personal!</p>':''}
   ${list(c,o,i=>[rk(i)?'':'win',D.f(m.r[i]),`+${m.pz[i]}`,rk(i)<3?medal(rk(i)):rk(i)+1])}<h3 class="fi-h">${s.mo==='m'?'Medallero':s.pl[s.f][0]==='q'?'':'Clasificación de la fase'}</h3>${s.pl[s.f][0]==='q'?'':stand(c)}</div>`;
  const H=[1.7,1.1,.6,.01],l=[];o.forEach((i,j)=>j%2?l.unshift(i):l.push(i));line(l.map(i=>({i,mood:rk(i)<1?'cheer':rk(i)<3?'idle':'sad',h:H[Math.min(3,rk(i))],t:MC[rk(i)]||'#fff'})),{party:1,top:1,fl:0})}
function corte(E,c){
  const s=c.s,q=s.cu,k=`c${s.id}.${s.f}`;if(E.firstChild?.dataset?.k===k)return;const me=alone(c)?c.me:-1,inn=q.i.includes(me),out=q.o.includes(me),rep=s.pl.slice(s.f+1).some(p=>p[0]==='q'),nx=s.pl[s.f+1]?.[0]==='f';
  const t=q.k==='q'?inn?'¡Vuelves a la competición!':`${esc(nm(c,q.i[0]))} vuelve a la competición`:inn?nx?'¡Estás en la final!':'¡Pasas de ronda!':out?'Quedas fuera':`Pasan ${and(q.i.map(i=>esc(nm(c,i))))}`;
  E.innerHTML=`<div class="fi-mini ol" data-k="${k}">${d3()?'<div class="fi-ln tall" id="fi-ln"></div>':''}<p class="fi-kd">${pname(s)}</p><h3>${t}</h3>${out&&q.k==='r'?`<p>${rep?'Aún queda la repesca: gánala y vuelves al torneo.':'Puedes seguir viendo la competición o ir directamente al podio.'}</p>`:out?'<p>La repesca era la última oportunidad.</p>':''}
   ${list(c,[...q.i,...q.o],(i,j)=>[q.i.includes(i)?'win':'out',pl(s.pt[i],'punto','puntos'),q.i.includes(i)?q.k==='q'?'Vuelve':'Pasa':q.k==='q'?'Fuera':rep?'A la repesca':'Eliminado',j+1])}</div>`;
  line([...q.i,...q.o].map(i=>({i,mood:q.i.includes(i)?'cheer':'sad',h:q.i.includes(i)?1.1:.01,t:'#2e9e5b'})),{party:q.i.length,top:.6,fl:0})}
function final(E,c){
  const s=c.s,o=s.fo,k=`f${s.id}`;if(E.firstChild?.dataset?.k===k)return;const p=alone(c)&&c.me>=0?o.indexOf(c.me):-1,M=store.get('olMed',{t:[0,0,0],l:0});
  if(p>=0&&M.l!==s.id){M.l=s.id;if(p<3)M.t[p]++;store.set('olMed',M)}
  E.innerHTML=`<div class="fi-mini ol" data-k="${k}">${d3()?'<div class="fi-ln tall" id="fi-ln"></div>':''}<h3>Clasificación final</h3>${p>=0&&p<3?`<p class="ol-rec">${['¡Medalla de oro!','¡Medalla de plata!','¡Medalla de bronce!'][p]}</p>`:''}
   ${list(c,o,(i,j)=>[j?'':'win',s.mo==='m'?pl(s.pt[i],'punto','puntos'):pl(s.wm[i],'prueba ganada','pruebas ganadas'),s.mo==='m'?meds(s.md[i]):'',j<3?medal(j):j+1])}${p>=0?`<p class="ol-tot">Tus medallas en todas las partidas: ${meds(M.t)}</p>`:''}</div>`;
  const l=[];o.slice(0,8).forEach((i,j)=>j%2?l.unshift(i):l.push(i));line(l.map(i=>{const j=o.indexOf(i);return {i,mood:j<1?'cheer':j<3?'idle':'sad',h:[2.4,1.6,.9,.01][Math.min(3,j)],t:MC[j]||'#fff'}}),{party:1,top:1.6})}

const U={olimpia:{n:'Juegos Olímpicos',grupo:1,time:'10 a 40 min',d:`${P.length} pruebas en 3D de verano, invierno y fantasía. Supera cada ronda o te quedas fuera, y llega a la final por el oro.`,col:(s,i)=>FC[i%8],
  rules:['En el <b>torneo</b> compites en varias fases. En cada una hay una o más pruebas, y según tu puesto sumas <b>10, 8, 6, 5, 4, 3, 2 o 1 puntos</b>.','Al acabar la fase, <b>quienes tienen más puntos pasan</b> y el resto queda fuera. Si hay empate, cuenta quién ha ganado más pruebas y después la última prueba.','Quien cae antes de la semifinal tiene una <b>repesca</b>: una sola prueba, y solo vuelve quien la gana.','Los tres que llegan a la <b>final</b> se reparten el oro, la plata y el bronce.','En el <b>medallero</b> no se elimina a nadie: hay medallas en cada prueba y gana quien tiene más oros.','Quien va por detrás <b>elige la siguiente prueba</b> entre tres.','En una sala competís todos a la vez, cada persona en su móvil. En un solo móvil se juega por turnos contra la repetición de los demás.','Durante la prueba se carga una <b>jugarreta</b>. Cuando esté lista, toca a un rival para fastidiarlo. Cada golpe a la máquina, o a quien ya ha competido en el mismo móvil, le empeora la marca un 12 %.'],
  who:(s,c)=>{if(c.end)return `${esc?'':''}¡Oro para ${nm(c,s.fo[0])}!`;return s.ph==='mini'?P[s.m.g].n:s.ph==='res'?'Resultado':s.ph==='corte'?`Fin de ${s.pl[s.f][0]==='q'?'la repesca':pname(s)==='Semifinal'?'la semifinal':'la '+pname(s).toLowerCase()}`:pname(s)},
  stat:()=>'',note:()=>'',hint:()=>'',
  paint(E,c){
    const {s}=c;if(s.ph!=='mini'&&c.g.vivo){c.g.vivo.stop();c.g.vivo=null}if(c.end)return final(E,c);if(s.ph==='mini')return mini(E,c);if(s.ph==='elige')return elige(E,c);
    (s.ph==='res'?result:corte)(E,c);if(!c.can)return;
    const t=c.ui.t0??=Date.now(),l=Math.max(0,1500-(Date.now()-t)),end=s.e+1>=count(s),k=s.pl[s.f][0],nx=s.pl[s.f+1]?.[0];
    c.panel.innerHTML=`<button class="mj-btn big2" id="fi-nx" ${l?'disabled':''}>${s.ph==='corte'?nx==='q'?'Ir a la repesca':nx==='f'?'Ir a la final':`Ir a la ${pname(s,s.f+1).toLowerCase()}`:!end?'Siguiente prueba':k==='f'||k==='m'?'Ver el podio':k==='q'?'Seguir':'Ver quién pasa'}</button>${done(s)?'<button class="mj-btn alt" id="fi-fn" style="width:100%;margin-top:10px">Saltar al podio</button>':''}`;
    const b=$('fi-nx');b.onclick=()=>c.send({t:'sig'});if(l)setTimeout(()=>b.disabled=false,l);if($('fi-fn'))$('fi-fn').onclick=()=>c.send({t:'fin'})}}};
const av=(i,x,y,w)=>`<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 40 40">${ava(i).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg>`;
return {U,TH:{olimpia:th('#7cc3ee',`<path d="M0 62h160v38H0z" fill="#c0502f"/><path d="M0 74h160M0 87h160" stroke="#fff" stroke-width="1.500"/><path d="M0 40h160v22H0z" fill="#3a5f94"/>${range(48,i=>`<circle cx="${(i%16)*10+4+(i>>4)%2*5}" cy="${44+(i>>4)*6.500}" r="2.300" fill="${['#e9b000','#fff','#e0457b','#2e9e5b','#ee7623'][i*7%5]}"/>`).join('')}<rect x="62" y="52" width="36" height="42" fill="${MC[0]}"/><rect x="27" y="66" width="35" height="28" fill="${MC[1]}"/><rect x="98" y="72" width="35" height="22" fill="${MC[2]}"/><g font-size="17" font-weight="800" text-anchor="middle" fill="#1d211f"><text x="80" y="80">1</text><text x="44" y="87">2</text><text x="115" y="90">3</text></g>${av(0,64,21,32)}${av(1,29,35,31)}${av(2,100,41,31)}<path d="M140 26l3 16h5l3-16z" fill="#e9eef3"/><path d="M145.500 6q9 10 4 19h-8q-5-9 4-19z" fill="#ff9a2e"/>`)},
  REASON:{olimpia:'Acaban los Juegos.'}}};
}
