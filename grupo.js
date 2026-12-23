// Juegos de grupo: El pueblo duerme y El impostor. Primero las reglas (mismo contrato que juegos-reglas.js) y después las pantallas.
{
const R=window.JUEGOS_R,{G,range,mix,rnd}=R;
const all=n=>range(n,i=>i),any=l=>l[rnd(l.length)];
// Recuento de votos: quien tenga más, o -1 si hay empate o gana «nadie»
const tally=(v,n)=>{const c=range(n,()=>0);let no=0;v.forEach(x=>{if(x>=0)c[x]++;else if(x===-1)no++});const m=Math.max(...c),w=all(n).filter(i=>c[i]===m);return m>0&&w.length===1&&m>no?w[0]:-1};

/* ---------- El pueblo duerme ----------
   r: papeles (L lobo, V vidente, M médico, C cazador, A aldeano); v: vivos; el: elección (-2 falta, -1 nadie o hecho).
   ph: noche y dia (todos los vivos a la vez), caza (dispara el cazador) y rd (resultado de la votación).
   De noche todos tienen que pulsar algo, para que nadie delate su papel. */
const roles=n=>[...'L'.repeat(n<7?1:n<10?2:3),'V',...(n>4?['M']:[]),...(n>5?['C']:[])];
const alive=s=>all(s.np).filter(i=>s.v[i]);
function targets(s,i){ // a quién puede elegir de noche; vacío si solo duerme
  const l=alive(s),r=s.r[i];
  return r==='V'?l.filter(j=>j!==i&&!s.vi.some(x=>x[0]===j)):s.rd===1?[]:r==='L'?l.filter(j=>s.r[j]!=='L'):r==='M'?l.filter(j=>j!==s.ul):[]}
function goTo(s,ph){s.ph=ph;s.el=range(s.np,()=>-2)}
function kill(s,i,how,nx){s.v[i]=0;s.n.push(how+'.'+i);if(s.r[i]==='C'&&alive(s).length){s.ph='caza';s.t=i;s.nx=nx}else goTo(s,nx)}
G.pueblo={min:4,max:12,hidden:1,opts:[{k:'pa',l:'Cuando alguien cae',o:[[1,'Se enseña su papel'],[0,'Su papel es secreto']],d:1}],
  init(np,cfg){const r=roles(np);const s={np,pa:cfg.pa,rd:1,r:mix([...r,...range(np-r.length,()=>'A')]),v:range(np,()=>1),ul:-1,vi:[],vo:[],t:0,nx:'',n:[]};goTo(s,'noche');return s},
  can:(s,i)=>s.ph==='rd'||(s.ph==='caza'?s.t===i:!!s.v[i]&&s.el[i]===-2),
  act(s,i,a){
    if(s.ph==='rd'){if(a.t!=='next')return 0;s.rd++;s.n=[];goTo(s,'noche');return 1}
    if(s.ph==='caza'){if(a.t!=='e'||!alive(s).includes(a.i))return 0;s.v[a.i]=0;s.n.push('caza.'+i+'.'+a.i);goTo(s,s.nx);return 1}
    if(s.ph==='noche'){
      const l=targets(s,i);if(l.length?a.t!=='e'||!l.includes(a.i):a.t!=='ok')return 0;
      s.el[i]=l.length?a.i:-1;if(s.r[i]==='V'&&l.length)s.vi.push([a.i,s.r[a.i]==='L'?1:0]);
      if(alive(s).some(x=>s.el[x]===-2))return 2;
      if(s.rd===1){s.n=['calma'];goTo(s,'dia');return 1}
      const c={};alive(s).filter(x=>s.r[x]==='L').forEach(x=>c[s.el[x]]=(c[s.el[x]]||0)+1);
      const m=Math.max(...Object.values(c)),x=+any(Object.keys(c).filter(k=>c[k]===m)),med=alive(s).find(k=>s.r[k]==='M');s.ul=med>=0?s.el[med]:-1;
      if(s.ul===x){s.n=['nadie'];goTo(s,'dia')}else{s.n=[];kill(s,x,'mata','dia')}
      return 1}
    if(a.t!=='e'||a.i!==-1&&(a.i===i||!alive(s).includes(a.i)))return 0;
    s.el[i]=a.i;if(alive(s).some(x=>s.el[x]===-2))return 2;
    s.vo=s.el;const w=tally(s.vo,s.np);s.n=[];if(w<0){s.n=['empate'];s.ph='rd'}else kill(s,w,'echan','rd');return 1},
  auto(s){
    if(s.ph==='rd')return {t:'next'};if(s.ph==='caza')return {t:'e',i:any(alive(s))};const i=all(s.np).find(x=>G.pueblo.can(s,x));
    if(s.ph==='noche'){const l=targets(s,i);return l.length?{t:'e',i:any(l)}:{t:'ok'}}
    return {t:'e',i:any(alive(s).filter(x=>x!==i))}},
  over(s){
    if(s.ph==='caza')return null;const l=alive(s),w=l.filter(i=>s.r[i]==='L').length;
    return !w?{w:all(s.np).filter(i=>s.r[i]!=='L'),r:'pueblo'}:w*2>=l.length?{w:all(s.np).filter(i=>s.r[i]==='L'),r:'lobos'}:null}};

/* ---------- El impostor ----------
   w: [categoría, palabra]; las palabras van por parejas parecidas (la 0 con la 1, la 2 con la 3…). im: impostor.
   ph: ver (cada uno mira su palabra), pista (por orden), voto (a la vez), adi (el impostor intenta adivinar) y rd. */
const WORDS={
  Animales:'Perro,Lobo,Gato,Tigre,Caballo,Burro,Delfín,Tiburón,Águila,Búho,Rana,Lagarto,Abeja,Mosquito,Elefante,Rinoceronte,Oveja,Cabra,Pingüino,Pato,León,Leopardo,Conejo,Ardilla',
  Comidas:'Paella,Risotto,Tortilla de patatas,Huevos fritos,Pizza,Empanada,Hamburguesa,Bocadillo,Gazpacho,Sopa,Croquetas,Albóndigas,Helado,Yogur,Churros,Rosquillas,Macarrones,Espaguetis,Sushi,Ceviche,Queso,Mantequilla,Tarta,Bizcocho',
  Lugares:'Playa,Piscina,Hospital,Farmacia,Colegio,Biblioteca,Aeropuerto,Estación de tren,Cine,Teatro,Museo,Iglesia,Supermercado,Mercadillo,Hotel,Camping,Montaña,Volcán,Desierto,Isla,Gimnasio,Estadio,Castillo,Palacio',
  Objetos:'Paraguas,Sombrilla,Reloj,Calendario,Móvil,Ordenador,Silla,Sofá,Tijeras,Cuchillo,Lámpara,Vela,Espejo,Ventana,Mochila,Maleta,Llave,Candado,Almohada,Manta,Cepillo de dientes,Peine,Nevera,Microondas',
  Profesiones:'Médico,Veterinario,Bombero,Policía,Cocinero,Camarero,Profesor,Entrenador,Piloto,Conductor de autobús,Pintor,Escultor,Abogado,Juez,Cantante,Actor,Peluquero,Sastre,Astronauta,Buzo,Panadero,Carnicero,Periodista,Escritor',
  'Deportes y ocio':'Fútbol,Baloncesto,Tenis,Pádel,Natación,Surf,Esquí,Patinaje,Ciclismo,Motociclismo,Boxeo,Judo,Ajedrez,Parchís,Bailar,Cantar,Pescar,Cazar,Acampar,Senderismo,Videojuegos,Televisión,Leer,Dibujar',
  'Fiestas y personajes':'Navidad,Reyes Magos,Boda,Cumpleaños,Carnaval,Halloween,Bruja,Hada,Vampiro,Zombi,Pirata,Vikingo,Superhéroe,Villano,Payaso,Mago,Sirena,Dragón,Princesa,Reina,Robot,Extraterrestre,Momia,Fantasma'};
const CATS=Object.keys(WORDS).map(k=>[k,WORDS[k].split(',')]),word=(s,i=s.w[1])=>CATS[s.w[0]][1][i];
// Las pistas son texto libre: viajan como códigos separados por puntos y solo admiten letras, cifras, espacios, guion y apóstrofo.
const clueClean=t=>String(t).normalize('NFC').replace(/[^\p{L}\p{N} '\-]/gu,'').replace(/\s+/g,' ').trim().slice(0,24);
const clueEnc=t=>[...clueClean(t)].map(x=>x.codePointAt(0).toString(36)).join('.');
const clueDec=t=>clueClean(String(t).split('.').slice(0,24).map(x=>{const n=parseInt(x,36);return n>0&&n<65536?String.fromCharCode(n):''}).join(''));
function impRound(s){
  let c,i;do{c=rnd(CATS.length);i=rnd(CATS[c][1].length)}while(s.us.includes(c*100+i));s.us.push(c*100+i);if(s.us.length>60)s.us.shift();
  s.w=[c,i];s.im=rnd(s.np);s.st=rnd(s.np);s.t=s.st;s.ph='ver';s.ok=range(s.np,()=>0);s.pi=[];s.vo=range(s.np,()=>-2);s.op=[];s.ad=-1;s.pt=range(s.np,()=>0);s.n=''}
function impEnd(s,r){s.n=r;s.pt=all(s.np).map(i=>i===s.im?r==='escapa'?2:r==='acierta'?1:0:r==='pillado'?1:0);s.pt.forEach((v,i)=>s.sc[i]+=v);s.ph='rd'}
G.impostor={min:3,max:12,hidden:1,opts:[
    {k:'mo',l:'Quien es impostor',o:[[0,'Sabe que lo es'],[1,'Ve otra palabra']],d:0},
    {k:'vu',l:'Pistas por persona',o:[[1,'Una'],[2,'Dos'],[3,'Tres']],d:2},{k:'rs',l:'La partida dura',o:[[3,'3 rondas'],[5,'5 rondas'],[10,'10 rondas']],d:3}],
  init(np,cfg){const s={np,mo:cfg.mo,vu:cfg.vu,rs:cfg.rs,rd:1,sc:range(np,()=>0),us:[]};impRound(s);return s},
  can:(s,i)=>s.ph==='rd'||(s.ph==='ver'?!s.ok[i]:s.ph==='voto'?s.vo[i]===-2:s.t===i),
  act(s,i,a){
    if(s.ph==='rd'){if(a.t!=='next'||s.rd>=s.rs)return 0;s.rd++;impRound(s);return 1}
    if(s.ph==='ver'){if(a.t!=='ok'||s.ok[i])return 0;s.ok[i]=1;if(s.ok.some(x=>!x))return 2;s.ph='pista';return 1}
    if(s.ph==='pista'){
      if(a.t!=='p'||typeof a.x!=='string')return 0;s.pi.push(a.x?clueEnc(clueDec(a.x)):'');
      if(s.pi.length<s.np*s.vu)s.t=(s.t+1)%s.np;else s.ph='voto';return 1}
    if(s.ph==='adi'){
      if(a.t!=='e'||!s.op.includes(a.i))return 0;s.ad=a.i;impEnd(s,a.i===s.w[1]?'acierta':'pillado');return 1}
    if(a.t!=='e'||!Number.isInteger(a.i)||a.i<0||a.i>=s.np||a.i===i)return 0;
    s.vo[i]=a.i;if(s.vo.includes(-2))return 2;
    if(tally(s.vo,s.np)!==s.im)impEnd(s,'escapa');
    else if(s.mo)impEnd(s,'pillado');
    else{s.ph='adi';s.t=s.im;s.op=mix([s.w[1],...mix(all(CATS[s.w[0]][1].length).filter(x=>x!==s.w[1])).slice(0,5)]);s.n='adivina'}
    return 1},
  auto(s){
    if(s.ph==='rd')return {t:'next'};if(s.ph==='ver')return {t:'ok'};if(s.ph==='pista')return {t:'p',x:''};if(s.ph==='adi')return {t:'e',i:any(s.op)};
    const i=s.vo.indexOf(-2);return {t:'e',i:any(all(s.np).filter(x=>x!==i))}},
  over(s){if(s.ph!=='rd'||s.rd<s.rs)return null;const m=Math.max(...s.sc);return {w:all(s.np).filter(i=>s.sc[i]===m),r:'puntosi'}}};
Object.assign(R,{pueTargets:targets,pueRoles:roles,tally,CATS,clueEnc,clueDec});

/* ---------- Pantallas ---------- */
window.GRUPO=({R,esc,range,names,PCOL,th,pl,list,acts,ended,tab})=>{
const col=(s,i)=>PCOL[i],U={},local=c=>c.g.mode==='local';
const svg=x=>`<svg class="gic" viewBox="0 0 96 96" aria-hidden="true">${x}</svg>`,HEAD='<circle cx="48" cy="44" r="22" fill="#f3cfa6"/><path d="M14 96c2-22 16-30 34-30s32 8 34 30z" fill="VAR"/>',head=(c,x)=>svg(HEAD.replace('VAR',c)+x);
const eyes='<circle cx="40" cy="44" r="2.600" fill="#2a2320"/><circle cx="56" cy="44" r="2.600" fill="#2a2320"/>';
const wolf='<path d="M18 14l18 14h24l18-14-4 34c-2 18-14 32-26 36c-12-4-24-18-26-36z" fill="#8b93a3"/><path d="M34 52l14 32 14-32c-6 6-22 6-28 0z" fill="#e8ebf0"/><path d="M30 42l12 4-9 4zM66 42l-12 4 9 4z" fill="#f4c21f"/><path d="M43 68h10l-5 6z" fill="#20242c"/>';
const ROL={L:['Lobo','Cada noche, los lobos elegís a alguien. Si no os ponéis de acuerdo, decide el voto de la mayoría.',svg(wolf),'lobo'],
  V:['Vidente','Cada noche descubres si una persona es lobo.',head('#6b4fa0',eyes+'<path d="M24 34c4-20 44-20 48 0c-14-8-34-8-48 0z" fill="#6b4fa0"/><circle cx="48" cy="26" r="4" fill="#f4c21f"/>'),'vidente'],
  M:['Médico','Cada noche proteges a alguien, también a ti. No puedes repetir dos noches seguidas.',head('#f4f7f8',eyes+'<path d="M26 34c2-18 42-18 44 0z" fill="#f4f7f8"/><path d="M45 20h6v5h5v6h-5v5h-6v-5h-5v-6h5z" fill="#c4292f"/>'),'médico'],
  C:['Cazador','Si caes, te llevas a alguien contigo.',head('#4c6b2f',eyes+'<path d="M22 34h52l-8-6c-2-14-34-14-36 0z" fill="#4c6b2f"/><path d="M60 20l12-12" stroke="#c4292f" stroke-width="4" stroke-linecap="round"/>'),'cazador'],
  A:['Aldeano','De día, descubre a los lobos hablando y votando.',head('#a65a1e',eyes+'<path d="M24 38c0-24 48-24 48 0c-8-10-40-10-48 0z" fill="#7a5230"/>'),'aldeano']};
const veil=(c,what,html)=>{ // de día, el papel o la palabra solo se ve al pulsar
  return c.ui.ver?html+`<button class="gver" id="g-ver">Ocultar</button>`:`<button class="gver" id="g-ver">Ver ${what}</button>`};
const bindVeil=(E,c)=>{const b=document.getElementById('g-ver');if(b)b.onclick=()=>{c.ui.ver=!c.ui.ver;c.again()}};
const pick=(c,l,extra=[])=>acts(c,[...l.map(i=>[esc(c.n(i)),{t:'e',i},'alt']),...extra]);
const ask=(c,t)=>c.panel.insertAdjacentHTML('beforeend',`<p class="gask" style="font-weight:700;margin:0 0 10px">${t}</p>`);

U.pueblo={n:'El pueblo duerme',grupo:1,time:'20 min',d:'De noche atacan los lobos. De día, el pueblo busca quiénes son.',col,hl:(s,i)=>s.ph==='caza'&&i===s.t,
  rules:['Cada persona recibe un papel secreto. Hay un lobo con 4 a 6 jugadores, dos con 7 a 9 y tres con 10 o más.','<b>Noche:</b> los lobos eligen a quién atacan, el vidente descubre si alguien es lobo y el médico protege a una persona. Los demás también pulsan un botón, para que no se note quién hace qué.','La primera noche no muere nadie.','<b>Día:</b> hablad entre todos y votad a quién echáis. Si hay empate, no se va nadie.','El médico entra con 5 jugadores y el <b>cazador</b>, con 6. Si cae el cazador, se lleva a alguien con él.','Gana el pueblo si caen todos los lobos. Ganan los lobos si son tantos como los demás.','Para jugar a distancia, conviene hacer una llamada de grupo.'],
  stat:(s,i)=>!s.v[i]?`Fuera${s.pa||s.ph==='caza'&&i===s.t?` · era ${ROL[s.r[i]][3]}`:''}`:s.ph==='noche'||s.ph==='dia'?s.el[i]===-2?s.ph==='dia'?'por votar':'despierto':s.ph==='dia'?'ha votado':'duerme':'en juego',
  who:(s,c)=>c.end?s.v.some((v,i)=>v&&s.r[i]==='L')?'¡Ganan los lobos!':'¡Gana el pueblo!':{noche:`Noche ${s.rd}`,dia:`Día ${s.rd}`,rd:`Fin del día ${s.rd}`}[s.ph]||'',
  note:(s,c)=>{
    if(s.ph==='noche')return '';const era=i=>s.pa||s.r[i]==='C'&&s.ph==='caza'?`, que era ${ROL[s.r[i]][3]}`:'';
    return s.n.map(x=>{const [k,a,b]=x.split('.');return k==='calma'?'La primera noche no ha muerto nadie.':k==='nadie'?'Esta noche no ha muerto nadie.':k==='empate'?'La votación queda en tablas y no se va nadie.':k==='mata'?`Esta noche ha muerto ${c.n(a)}${era(a)}.`:k==='echan'?`El pueblo echa a ${c.n(a)}${era(a)}.`:`${c.n(a)} se lleva a ${c.n(b)}${era(b)}.`}).join(' ')},
  hint:c=>c.s.ph==='dia'?'Hablad entre todos y votad.':c.s.ph==='caza'?'Elige a quién te llevas contigo.':'',
  paint(E,c){
    const {s,me}=c,r=me>=0?s.r[me]:'',R0=ROL[r],night=s.ph==='noche';let h='';
    if(r){const mates=range(s.np,i=>i).filter(i=>i!==me&&s.r[i]==='L');
      h=`${R0[2]}<h4>${R0[0]}</h4><p>${R0[1]}</p>${r==='L'&&mates.length?`<div class="glog">Contigo: ${list(mates.map(i=>`<b>${esc(c.n(i))}</b>${night&&s.v[i]&&s.el[i]>=0?` (elige a ${esc(c.n(s.el[i]))})`:''}`))}</div>`:''}${r==='V'&&s.vi.length?`<div class="glog">${s.vi.map(([i,w])=>`<b>${esc(c.n(i))}</b> ${w?'es lobo':'no es lobo'}`).join('<br>')}</div>`:''}`}
    const out=r&&!s.v[me]&&s.ph!=='caza';
    E.innerHTML=`<div class="gcar ${night?'noche':'dia'}">${c.end?`${svg(s.v.some((v,i)=>v&&s.r[i]==='L')?wolf:'<path d="M12 90V48l20-18 20 18v42zM52 90V56l16-14 16 14v34z" fill="#e9c48a"/><path d="M8 50l24-22 24 22M50 56l18-16 18 16" fill="none" stroke="#a63a24" stroke-width="6"/><path d="M26 90V68h12v22zM62 90V72h12v18z" fill="#7a5230"/>')}`
      :!r?'<p>Estás mirando la partida.</p>':out?`<p><b>Estás fuera.</b> Sigue la partida sin dar pistas.</p>`:night?h:s.ph==='rd'&&local(c)?'<p>Termina el día. El pueblo vuelve a dormir.</p>':veil(c,'mi papel',h)}</div>`;
    bindVeil(E,c);
    if(c.can&&night){const l=R.pueTargets(s,me);
      if(l.length){ask(c,{L:'¿A quién atacáis esta noche?',V:'¿De quién quieres saber si es lobo?',M:'¿A quién proteges esta noche?'}[r]);pick(c,l)}else acts(c,[['Dormir',{t:'ok'}]])}
    else if(night&&r&&s.v[me])ask(c,'Ya duermes. Falta que los demás terminen.');
    if(c.can&&s.ph==='dia'){ask(c,'¿A quién echáis del pueblo?');pick(c,range(s.np,i=>i).filter(i=>i!==me&&s.v[i]),[['A nadie',{t:'e',i:-1},'']])}
    else if(s.ph==='dia'&&r&&s.v[me])ask(c,'Has votado. Faltan los demás.');
    if(c.can&&s.ph==='caza')pick(c,range(s.np,i=>i).filter(i=>s.v[i]));
    if(s.ph==='rd'&&!c.end||c.end){
      const votes=s.vo.length&&!s.n.some(x=>/^(mata|nadie|calma)/.test(x))?`<ul class="gfin">${s.vo.map((x,i)=>x===-2?'':`<li><span>${esc(c.n(i))}</span><span>${x<0?'a nadie':`a ${esc(c.n(x))}`}</span></li>`).join('')}</ul>`:'';
      if(c.end)c.panel.insertAdjacentHTML('beforeend',`<div class="mj-card"><h3>Los papeles</h3><ul class="gfin">${s.r.map((x,i)=>`<li class="${s.v[i]?'':'no'}"><span>${esc(c.n(i))}</span><b>${ROL[x][0]}</b></li>`).join('')}</ul></div>`);
      else{ended(c,'Votos',votes);const b=document.getElementById('kc-nx');if(b)b.textContent='Que caiga la noche'}}
  }};

U.impostor={n:'El impostor',grupo:1,time:'15 min',d:'Todos tenéis la misma palabra menos una persona. Descubrid quién es.',col,hl:(s,i)=>(s.ph==='pista'||s.ph==='adi')&&i===s.t,
  rules:['Todos recibís la <b>misma palabra</b> menos una persona, el impostor.','Por turnos, cada uno dice una pista de una palabra. Que demuestre que la conoces, pero sin ponérselo fácil al impostor.','Podéis escribir la pista o decirla en voz alta.','Después votáis a la vez quién creéis que es. Si hay empate, el impostor se escapa.','Si lo pilláis, todavía puede salvarse adivinando la palabra entre seis.','<b>Puntos:</b> 1 para cada uno de los demás si lo pilláis, 2 para el impostor si se escapa y 1 si adivina la palabra.','Con la opción «Ve otra palabra», el impostor recibe una palabra parecida y no sabe que lo es.'],
  stat:(s,i)=>`${pl(s.sc[i],'punto','puntos')}${s.ph==='ver'?s.ok[i]?' · preparado':' · mirando su palabra':s.ph==='voto'?s.vo[i]===-2?' · por votar':' · ha votado':''}`,
  who:(s,c)=>c.end?'':{ver:`Ronda ${s.rd} de ${s.rs}`,voto:'¿Quién es el impostor?',rd:`Fin de la ronda ${s.rd}`}[s.ph]||'',
  note:(s,c)=>s.ph==='adi'?`Habéis pillado a ${c.n(s.im)}, que intenta adivinar la palabra.`:s.ph==='voto'?'Hablad y votad a la vez.':s.ph==='rd'?{escapa:`${c.n(s.im)} era el impostor y se ha escapado.`,pillado:`¡Habéis pillado a ${c.n(s.im)}!`,acierta:`Habéis pillado a ${c.n(s.im)}, pero ha adivinado la palabra.`}[s.n]:'',
  hint:c=>({ver:'Mira tu palabra sin que nadie la vea.',pista:'Da una pista de una sola palabra.',adi:'¿Cuál era la palabra?'})[c.s.ph]||'',
  paint(E,c){
    const {s,me}=c,im=me===s.im,cat=R.CATS[s.w[0]],W=cat[1],mine=im?s.mo?W[s.w[1]^1]:'':W[s.w[1]],red=im&&!s.mo;
    const card=red?`<p>Categoría: ${cat[0]}</p><h4>Eres el impostor</h4><p>No tienes palabra. Disimula y escucha las pistas.</p>`:`<p>Categoría: ${cat[0]}</p><h4>${mine}</h4>`;
    const cl=range(s.np,j=>(s.st+j)%s.np).map((i,j)=>{const l=[];for(let k=j;k<s.pi.length;k+=s.np)l.push(s.pi[k]?`<b>${esc(R.clueDec(s.pi[k]))}</b>`:'<b>en voz alta</b>');return `<li class="${s.ph==='pista'&&i===s.t?'cur':''}"><span>${esc(c.n(i))}</span><span>${l.join(' · ')||'…'}</span></li>`}).join('');
    const fin=s.ph==='rd'||c.end,show=!fin&&s.ph!=='adi';
    E.innerHTML=`<div class="gcar ${red&&(s.ph==='ver'||c.ui.ver)&&show?'imp':''}">${fin?`<p>La palabra era</p><h4>${W[s.w[1]]}</h4>${s.mo?`<p>El impostor tenía: <b>${W[s.w[1]^1]}</b></p>`:s.ad>=0?`<p>${esc(c.n(s.im))} ha dicho: <b>${W[s.ad]}</b></p>`:''}`
      :me<0?'<p>Estás mirando la partida.</p>':s.ph==='ver'?card:show?veil(c,'mi palabra',card):'<p>El impostor tiene una última oportunidad.</p>'}${s.ph==='ver'?'':`<ul class="gcl">${cl}</ul>`}</div>`;
    bindVeil(E,c);
    if(s.ph==='ver'&&me>=0){if(c.can)acts(c,[['Ya la he visto',{t:'ok'}]]);else if(s.ok[me])ask(c,'Preparado. Faltan los demás.')}
    if(c.can&&s.ph==='pista'){
      c.panel.insertAdjacentHTML('beforeend',`<form id="g-f" class="mj-card" style="margin-bottom:14px"><label>Tu pista<input class="mj-in" id="g-p" maxlength="24" autocomplete="off" value="${esc(c.ui.tx||'')}"></label><p class="mj-sub" id="g-e" role="alert"></p><button class="mj-btn big2">Enviar la pista</button><button type="button" class="mj-btn alt" id="g-v" style="width:100%;margin-top:10px">La digo en voz alta</button></form>`);
      const f=document.getElementById('g-f'),p=document.getElementById('g-p');
      if(f&&p){p.oninput=()=>{c.ui.tx=p.value};p.onfocus=()=>{c.ui.fo=1};p.onblur=()=>{if(p.isConnected)c.ui.fo=0};if(c.ui.fo){p.focus();p.setSelectionRange?.(p.value.length,p.value.length)}
        document.getElementById('g-v').onclick=()=>c.send({t:'p',x:''});
        f.onsubmit=e=>{e.preventDefault();const x=R.clueEnc(p.value),low=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();if(!x)return p.focus();
          if(mine&&low(p.value).includes(low(mine))){document.getElementById('g-e').textContent='No puedes decir tu palabra.';return}
          c.send({t:'p',x})}}}
    if(c.can&&s.ph==='voto'){ask(c,'¿Quién crees que es?');pick(c,range(s.np,i=>i).filter(i=>i!==me))}else if(s.ph==='voto'&&me>=0)ask(c,'Has votado. Faltan los demás.');
    if(c.can&&s.ph==='adi')acts(c,s.op.map(i=>[W[i],{t:'e',i},'alt']));
    if(fin)ended(c,'Votos y puntos',tab(['','Vota a','Puntos'],s.vo.map((x,i)=>[esc(c.n(i))+(i===s.im?' (impostor)':''),x>=0?esc(c.n(x)):'',`${s.pt[i]?`+${s.pt[i]} · `:''}${s.sc[i]}`])));
  }};

const TH={
  pueblo:th('#1a2342',`<circle cx="124" cy="26" r="15" fill="#f5e6b8"/><g fill="#f5e6b8"><circle cx="22" cy="18" r="1.500"/><circle cx="60" cy="12" r="1.500"/><circle cx="90" cy="30" r="1.500"/></g><path d="M0 100V78l18-14 18 14v22zM112 100V74l20-16 20 16v26z" fill="#33406e"/><path d="M12 100V84h9v16zM127 100V82h10v18z" fill="#f4c21f"/><g transform="translate(46 28) scale(.74)">${wolf}</g>`),
  impostor:th('#7a1f35',[0,1,2,3].map(i=>`<g transform="translate(${12+i*35} ${i===2?22:32})"><rect width="31" height="44" rx="6" fill="${i===2?'#20151a':'#fffdf6'}"/>${i===2?'<text x="15.500" y="33" text-anchor="middle" font-size="30" font-weight="800" fill="#f4c21f">?</text>':'<path d="M7 16h17M7 23h17M7 30h10" stroke="#7a1f35" stroke-width="3" stroke-linecap="round"/>'}</g>`).join(''))};
return {U,TH,REASON:{pueblo:'Han caído todos los lobos.',lobos:'Ya son tantos como los demás.',puntosi:'Tiene más puntos al final.'}};
};
}
