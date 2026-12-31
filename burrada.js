// Menuda burrada: juego propio de completar frases con cartas disparatadas, con comodines para escribir.
// Primero las cartas y las reglas (mismo contrato que juegos-reglas.js) y después las pantallas.
{
const R=window.JUEGOS_R,{G,range,mix,rnd}=R,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const any=l=>l[rnd(l.length)],all=n=>range(n,i=>i);
/* Frases: ___ marca cada hueco (como mucho dos). Sin hueco, la carta responde a la pregunta.
   Las partidas guardan la posición de cada carta: las nuevas van al final. */
const FR=`He dejado a mi pareja por ___.
El médico me ha prohibido ___, así que ahora lo hago a escondidas.
La cena de Nochebuena se fue al garete por culpa de ___.
Mi abuela guarda ___ en una lata de galletas danesas.
Este verano, en Benidorm, lo más buscado es ___.
Señoría, mi cliente solo quería ___.
El ayuntamiento ha gastado tres millones en ___.
¿A qué huele el piso de un soltero de cuarenta años?
¿Qué se esconde de verdad en el cajón de los cables?
La nueva oposición del Estado consiste en ___.
Me desperté en Cuenca, sin pantalones y con ___.
Mi terapeuta ha pedido la baja después de oír hablar de ___.
En mi pueblo no hay fiestas de verdad sin ___.
Lo que de verdad mantiene unida a una pareja es ___.
En mi currículum pone «nivel alto de inglés», pero en realidad es ___.
¿Qué llevaba el cura debajo de la sotana?
Se busca compañero de piso. Imprescindible tolerar ___.
Mi perfil de ligar empieza así: «Amante de los viajes y de ___».
El último deseo de mi tío fue ___.
¿Por qué me han echado del grupo de WhatsApp de la familia?
El secreto de la tortilla de mi madre es ___.
Los arqueólogos han encontrado en Atapuerca la primera prueba de ___.
Hoy en el telediario: detenido un jubilado por ___.
Mi superpoder es ___, pero solo funciona los martes.
¿Qué fue lo peor de la luna de miel?
Nada dice «te quiero» como ___.
El vecino de arriba no está moviendo muebles: es ___.
Por favor, absténganse de ___ dentro de la piscina.
La despedida de soltera acabó en urgencias por ___.
Si gano la lotería, lo primero que pienso comprar es ___.
¿Qué me quita el sueño a las cuatro de la mañana?
El nuevo perfume se llama «___», para gente sin complejos.
Mi jefe cree que teletrabajo, pero me paso el día con ___.
Cariño, los niños no vienen de París: vienen de ___.
En el tanatorio nadie sabía cómo reaccionar ante ___.
El plan de pensiones de mi generación es ___.
Mi ex decía que yo era como ___: decepcionante, pero barato.
Este año los Reyes Magos me han traído ___ en vez de carbón.
¿Qué hay en el maletero de un taxista?
El crucero lo tenía todo: bufé libre, animación y ___.
La reunión de vecinos terminó a gritos por ___.
Prohibido el paso a menores, a perros y a ___.
Me he hecho un tatuaje de ___ en un sitio del que me arrepiento.
¿Qué le falta a la paella para que un valenciano llame a la policía?
La ciencia lo confirma: ___ alarga la vida.
Mi gimnasio ofrece una clase nueva: spinning con ___.
Antes de morir, quiero probar ___ al menos una vez.
¿Con qué me van a chantajear cuando sea famoso?
El menú del día: de primero, lentejas; de segundo, ___.
Mi gato me mira como si supiera lo de ___.
Primero fue ___. Después llegó ___. Y así perdí la custodia del perro.
Cambio ___ por ___. Solo gente seria.
Mi vida sexual se resume en ___ y mucho ___.
Entré en la consulta por ___ y salí con ___.
La boda fue preciosa hasta que ___ se juntó con ___.
Nueva teoría de la conspiración: ___ es solo una tapadera de ___.
En mi primera cita llevé ___; en la segunda ya no hubo segunda.
Receta de la abuela: se sofríe la cebolla, se añade ___ y se tapa con ___.
Dios creó el mundo en seis días, y el séptimo inventó ___.
El anuncio decía «masaje relajante», pero era ___.
Mi epitafio dirá: «Murió como vivió: con ___».
¿Qué es eso que suena en el baño desde hace una hora?
A mi edad, la mejor alternativa al sexo es ___.
El próximo programa de la tele: famosos en una isla sobreviviendo a ___.`.split('\n');
const RE=`un cuñado con un curso de vinos de dos horas
una siesta de la que te despiertas sin saber en qué año estás
el táper que nadie se atreve a abrir
la suegra en modo turbo
un pedo en un ascensor lleno
llorar en el baño de la oficina
una colonoscopia sin cita previa
la faja de tu tía
un tanga del mercadillo
el orgasmo fingido más largo de Albacete
un burro con mejor vida sexual que yo
una croqueta sospechosamente peluda
perder la dignidad en un karaoke
dos señoras peleándose por una tumbona
una orgía en la que solo se habla de hipotecas
el pelo del desagüe
un stripper con lumbago
mandar una foto íntima al grupo de padres del colegio
un vibrador que se conecta al altavoz del salón
la resaca de los cuarenta
un cura con demasiado tiempo libre
el bidé de un desconocido
un calcetín tieso
hacer el amor con los calcetines puestos
una dentadura postiza en un vaso de cubata
el aliento de un lunes
tres horas de audios de mi madre
un funcionario a las 13:59
una monja con carné de moto
el dedo del proctólogo
un trío con alguien que no para de bostezar
la ingle de un ciclista en agosto
un señor desnudo que saluda desde el balcón
sudar en sitios que no sabía que tenía
una depilación brasileña hecha en casa
un enano de jardín con antecedentes
el sobaco del metro en hora punta
el gotelé
una paloma con una sola pata y mucho rencor
un político pidiendo perdón
las cenizas del abuelo en la aspiradora
un supositorio del tamaño de un mechero
el fantasma de mi ex, que sigue vivo
beberse el agua de las aceitunas
un crucifijo que brilla en la oscuridad
un bocadillo de calamares a las seis de la mañana
una bolsa llena de bolsas
el carajillo del desayuno
un divorcio con PowerPoint
confundir el lubricante con el gel hidroalcohólico
una gallina que sabe demasiado
el historial de búsqueda de mi padre
un masaje con final administrativo
los pies de alguien que lleva chanclas todo el año
un preservativo caducado en 2009
una señora que se cuela en la frutería
el himno nacional tocado con las axilas
un ataúd con portavasos
fingir un infarto para salir de una cita
la próstata de un torero
un unicornio con hemorroides
una secta con muy buena repostería
el vello del pecho de un socorrista jubilado
rebozarlo todo
un gemido en mitad de una videollamada
el tercer pezón del alcalde
una boda con barra libre y sin baños
mi colección de uñas
un payaso en plena crisis de los cincuenta
echarle la culpa al perro
una abuela con un táser
un baño portátil el último día del festival
la vergüenza ajena en estado sólido
un testículo rebelde
un jamón robado bajo el abrigo
decir «igualmente» cuando te dan el pésame
una herencia de once euros
el culo de un fontanero al amanecer
un hámster con ansiedad
comer yogures caducados por deporte
un exorcismo por videollamada
la voz de mi conciencia, que tiene acento de Murcia
un beso con sabor a boquerones
una sauna llena de contables
el síndrome del intestino muy irritable
un Papá Noel que huele a coñac
hacer pis en la ducha de otra persona
un pollo de goma muy querido
la crema de las almorranas en el cepillo de dientes
una paella con chorizo y sin remordimientos
un mago que solo hace desaparecer dinero
el sujetador de la alcaldesa
una multa por exceso de sensualidad
un juguete erótico hecho de madera sin lijar
la menopausia de un volcán
un bebé que se parece mucho al butanero
el PIN de la tarjeta de mi abuela
siete gin-tonics y una mala idea
un pepino con intenciones
una tortilla sin cebolla y sin amigos
bailar pegados con desconocidos en un velatorio
un ovni averiado en Badajoz
enamorarse del GPS
un consolador heredado
el olor a cerrado de mi alma
un váter japonés con opiniones
la tensión sexual entre dos guardias civiles
un cactus en el sitio equivocado
un disfraz de gamba demasiado ajustado
arrepentirse en directo
una maratón de pelis malas y diarrea
el quiste de mi primo, que ya tiene nombre
un notario en tirantes y nada más
la foto del DNI
una cabra montada en un patinete eléctrico
un amante escondido en el armario desde 1998
el último trozo de pizza, lamido para marcar territorio
una ventosidad con eco
un curso de tantra en el polígono industrial
gritar el nombre equivocado
las bragas de la suerte
un ejército de jubilados mirando una obra
una infección de origen romántico
el liguero de Papá
veinte minutos de preliminares con un manual de instrucciones
un helicóptero hecho con lo que tú ya sabes
un pacto con el diablo, pero a plazos
una alfombra que cruje
la autoestima de un señor mediocre
un condón de talla optimista
lamer una pila para sentir algo
un grano con vida propia
un velero comprado en plena crisis de pareja
la risa floja en un funeral
el poliamor, pero sin que nadie te quiera
una momia con tacones
una morcilla mal interpretada
el sudor de una freidora
un mimo que grita
un detective especializado en calzoncillos
una cita a ciegas con mi propia prima
el reguetón en misa
una lavadora en pleno centrifugado y un rato libre
un moco pegado debajo de la mesa desde 1987
el tío que aplaude cuando aterriza el avión
una piñata llena de facturas
un gurú que vive con su madre
un flotador con forma de pene gigante
el esfínter, ese gran desconocido
un duelo a muerte con chanclas mojadas
una ensaladilla rusa a cuarenta grados
los gemelos malvados del quinto
un cinturón de castidad con la llave perdida
un robot aspirador que ha visto cosas
olvidar la palabra de seguridad
una declaración de amor en la cola del paro
un consejo de administración en bañador
meterse mano a uno mismo por aburrimiento
un tupé que se mueve solo
la libido de un caracol
una tarta de la que sale el inspector de Hacienda
un caballero medieval con ladillas
cuatro kilos de vergüenza y medio de mortadela
el silencio después de un «¿ya está?»
un kebab a las cinco que decidió mi futuro
un loro que repite lo que oye en el dormitorio
una escayola en la zona más delicada
hacerse el muerto
una vida entera de malas decisiones`.split('\n');
const W=999,HAND=8,MAX=80,MAXF=120; // W: comodín para escribir
/* El texto libre viaja como trozos de códigos separados por puntos (juegos.js solo deja pasar letras, cifras y puntos). */
const clean=(t,m=MAX)=>String(t??'').slice(0,400).normalize('NFC').replace(/[^\p{L}\p{M}\p{N} .,;:!?¡¿'"()%€$&+\-/«»ºª_]/gu,' ').replace(/[^\u0000-\uffff]|[\ud800-\udfff]/g,'').replace(/_+/g,'_').replace(/\s+/g,' ').trim().slice(0,m).trim();
const enc=(t,m)=>{const l=[...clean(t,m)].map(x=>x.codePointAt(0).toString(36));return range(Math.ceil(l.length/40),i=>l.slice(i*40,i*40+40).join('.'))};
const dec=(l,m=MAX)=>Array.isArray(l)?clean(l.slice(0,3).map(p=>String(p).split('.').map(x=>{const n=parseInt(x,36);return n>0&&n<65536?String.fromCharCode(n):''}).join('')).join(''),m):'';
const oneWord=t=>clean(String(t??'').replace(/_/g,' '));
// Una frase escrita a mano tiene como mucho dos huecos; los de más se quitan.
const frClean=t=>{let k=0;const x=clean(t,MAXF).replace(/_/g,()=>++k<3?'_':'');return x.replace(/[_\s]/g,'')?x:''};
const frase=s=>Array.isArray(s.fr)?dec(s.fr,MAXF).replace(/_/g,'___'):FR[s.fr]||'';
const huecos=t=>Math.min(2,Math.max(1,t.split('___').length-1));
const carta=c=>Array.isArray(c)?dec(c):RE[c]||'';
let bagF=[]; // las frases no se repiten hasta haberlas usado todas, mientras la página siga abierta
const nueva=()=>{if(!bagF.length)bagF=mix(all(FR.length));return bagF.pop()};
const roba=s=>{if(!s.q.length){s.q=mix(s.d);s.d=[]}return s.q.pop()};
const llena=(s,i)=>{if(s.cm===2)return;while(s.h[i].filter(c=>s.cm!==1||c!==W).length<HAND){const c=roba(s);if(c==null)break;s.h[i].push(c)}};
function ronda(s){
  s.j.forEach(l=>l.forEach(c=>{if(typeof c==='number')s.d.push(c)}));
  s.j=range(s.np,()=>[]);s.or=[];s.vo=range(s.np,()=>-1);s.gn=[];s.ca=range(s.np,()=>0);
  all(s.np).forEach(i=>llena(s,i));
  if(s.fb===2||s.fb===1&&rnd(5)===0){s.fr=-1;s.ph='esc'}else{s.fr=nueva();s.ph='jue'}}
const juega=(s,i)=>s.vt||i!==s.t;
function cierra(s,w){s.gn=w;w.forEach(i=>s.sc[i]++);s.ph='rd'}
G.burrada={min:3,max:10,hidden:1,opts:[
    {k:'cm',l:'Comodines para escribir',o:[[1,'Siempre uno en la mano'],[0,'Mezclados en el mazo'],[2,'Se escribe todo']],d:1},
    {k:'fb',l:'Frases inventadas por vosotros',o:[[1,'A veces'],[0,'Nunca'],[2,'Siempre']],d:1},
    {k:'vt',l:'Quién elige la mejor',o:[[0,'Un juez, por turnos'],[1,'Votáis todos']],d:0},
    {k:'go',l:'Gana quien llegue a',o:[[3,'3 puntos'],[5,'5 puntos'],[8,'8 puntos']],d:5}],
  init(np,cfg){
    const s={np,cm:cfg.cm,fb:cfg.fb,vt:cfg.vt,go:cfg.go,rd:1,t:rnd(np),sc:range(np,()=>0),h:range(np,()=>cfg.cm?[W]:[]),d:[],j:range(np,()=>[]),
      q:cfg.cm===2?[]:mix([...all(RE.length),...range(cfg.cm===0?18:0,()=>W)])};ronda(s);return s},
  can:(s,i)=>s.ph==='rd'||(s.ph==='esc'||s.ph==='eli'?i===s.t:s.ph==='jue'?juega(s,i)&&!s.j[i].length:s.vo[i]<0),
  act(s,i,a){
    if(s.ph==='rd'){if(a.t!=='next')return 0;s.rd++;s.t=(s.t+1)%s.np;ronda(s);return 1}
    if(s.ph==='esc'){
      if(a.t==='maz'){s.fr=nueva();s.ph='jue';return 1}
      const x=a.t==='f'?frClean(dec(a.x,MAXF)):'';if(!x)return 0;s.fr=enc(x,MAXF);s.ph='jue';return 1}
    if(s.ph==='jue'){
      if(a.t==='cam'){ // cambiar la mano entera, una vez por ronda; los comodines se conservan
        if(s.cm===2||s.ca[i])return 0;s.ca[i]=1;const o=s.h[i].filter(c=>c!==W);s.h[i]=s.h[i].filter(c=>c===W);llena(s,i);s.d.push(...o);return 2}
      const n=huecos(frase(s));if(a.t!=='p'||!Array.isArray(a.c)||a.c.length!==n)return 0;
      const h=s.h[i].slice(),out=[];
      for(const c of a.c){
        if(typeof c==='number'){const k=c===W?-1:h.indexOf(c);if(k<0)return 0;h.splice(k,1);out.push(c)}
        else{const k=h.indexOf(W),x=oneWord(dec(c));if(k<0||!x)return 0;if(s.cm===0)h.splice(k,1);out.push(enc(x))}}
      // Un comodín del mazo, una vez usado, vuelve al descarte.
      if(s.cm===0)out.forEach(c=>{if(Array.isArray(c))s.d.push(W)});
      s.h[i]=h;s.j[i]=out;const l=all(s.np).filter(x=>juega(s,x));if(l.some(x=>!s.j[x].length))return 2;
      s.or=mix(l);s.ph=s.vt?'vot':'eli';return 1}
    if(a.t!=='e'||!s.or.includes(a.i))return 0;
    if(s.ph==='eli'){cierra(s,[a.i]);return 1}
    if(a.i===i)return 0;s.vo[i]=a.i;if(s.vo.some(v=>v<0))return 2;
    const n=all(s.np).map(x=>s.vo.filter(v=>v===x).length),m=Math.max(...n);cierra(s,all(s.np).filter(x=>n[x]===m));return 1},
  auto(s,i=all(s.np).find(x=>G.burrada.can(s,x))){
    if(s.ph==='rd')return {t:'next'};if(s.ph==='esc')return {t:'maz'};
    if(s.ph!=='jue')return {t:'e',i:any(s.or.filter(x=>x!==i))};
    const n=huecos(frase(s)),l=mix(s.h[i].filter(c=>c!==W)).slice(0,n);while(l.length<n)l.push(enc(any(RE)));return {t:'p',c:l}},
  over(s){const w=s.ph==='rd'?all(s.np).filter(i=>s.sc[i]>=s.go):[];return w.length?{w,r:'burrada'}:null}};
Object.assign(R,{burF:FR,burR:RE,burEnc:enc,burDec:dec,burN:huecos,burFr:frase,burFrClean:frClean});

/* ---------- Pantallas ---------- */
window.BURRADA=({R,esc,range,PCOL,th,pl,acts,ended,tab})=>{
const $=id=>document.getElementById(id),local=c=>c.g.mode==='local',up=t=>t.charAt(0).toUpperCase()+t.slice(1);
// Rellena los huecos; al principio de la frase o tras un punto, la carta va con mayúscula.
const fill=(t,l)=>{
  if(!t.includes('___'))return `${esc(t)}${l.length?` <mark>${esc(up(l[0]))}</mark>`:''}`;
  return t.split('___').map((p,k,a)=>{if(k===a.length-1)return esc(p);const ini=!p.trim()&&!k||/[.?!:]\s*[«"¡¿]?$/.test(p)&&!/:\s*$/.test(p),x=l[k];
    return esc(p)+(x?`<mark>${esc(ini?up(x):x)}</mark>`:'<i class="bu-h" role="img" aria-label="hueco"></i>')}).join('')};
const pen='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/></svg>';
const keep=(c,e,k)=>{ // conserva el texto y el cursor aunque la pantalla se repinte porque otro ha jugado
  e.value=c.ui[k]||'';e.oninput=()=>{c.ui[k]=e.value;e.dispatchEvent(new Event('bu'))};e.onfocus=()=>c.ui.fo=k;e.onblur=()=>setTimeout(()=>{if(e.isConnected&&c.ui.fo===k)c.ui.fo=''});
  if(c.ui.fo===k){const p=c.ui['p'+k]??e.value.length;e.focus({preventScroll:true});e.setSelectionRange(p,p)}e.onselect=e.onkeyup=()=>c.ui['p'+k]=e.selectionStart};
const say=(c,t)=>c.panel.insertAdjacentHTML('beforeend',`<p class="gask" style="font-weight:700;margin:0 0 10px">${t}</p>`);
const U={burrada:{n:'Menuda burrada',grupo:1,time:'20 min',d:'Humor gamberro para adultos: completa la frase con la carta más bestia o escribe la tuya.',col:(s,i)=>PCOL[i],
  hl:(s,i)=>s.ph!=='rd'&&G.burrada.can(s,i),
  rules:['En cada ronda sale una <b>frase</b> con uno o dos huecos. Complétala con las cartas de tu mano, en secreto.','Un <b>juez</b> distinto en cada ronda lee las respuestas, sin saber de quién son, y elige su favorita. Quien la jugó gana un punto. Si preferís, podéis votar entre todos; en ese caso, si hay empate, puntúan todas las empatadas.','El <b>comodín</b> es una carta en blanco: tócala y escribe lo que quieras.','Con las <b>frases inventadas</b>, a veces le toca al juez escribir la frase de la ronda. También puede usar una del mazo.','Si tu mano no tiene gracia, puedes cambiarla entera una vez por ronda.','Es un juego para adultos, con humor escatológico y sexual.'],
  stat:(s,i)=>`${pl(s.sc[i],'punto','puntos')}${s.ph==='rd'?'':!s.vt&&i===s.t?' · juez':s.ph==='jue'?s.j[i].length?' · lista':' · eligiendo':s.ph==='vot'?s.vo[i]<0?' · por votar':' · ha votado':''}`,
  who:(s,c)=>c.end?'':s.ph==='esc'?c.me===s.t?'Te toca inventar la frase':`${c.n(s.t)} inventa la frase`:s.ph==='jue'?!s.vt&&c.me===s.t&&!local(c)?'Eres el juez':c.can?'Completa la frase':`Ronda ${s.rd}`:s.ph==='eli'?c.me===s.t?'Elige la mejor':`${c.n(s.t)} elige la mejor`:s.ph==='vot'?'Votad la mejor':s.gn.length>1?'¡Empate!':`¡Punto para ${c.n(s.gn[0])}!`,
  note:(s,c)=>s.ph==='jue'?s.vt?'':c.me===s.t&&!local(c)?'Espera a que los demás jueguen.':`Juez: ${c.n(s.t)}.`:s.ph==='eli'||s.ph==='vot'?'Leedlas en voz alta.':'',
  hint:c=>c.s.ph==='jue'?c.s.cm===2?R.burN(frase(c.s))>1?'Escribe tus dos respuestas, en orden.':'Escribe tu respuesta.':R.burN(frase(c.s))>1?'Elige dos cartas, en orden.':'Elige una carta.':c.s.ph==='vot'?'No puedes votar la tuya.':'',
  paint(E,c){
    const {s,me,ui}=c,P=c.panel,t=frase(s),n=huecos(t),txt=i=>s.j[i].map(carta);
    if(s.ph==='esc'){
      E.innerHTML=`<div class="bu-f"><p>${c.can?'Escribe una frase con uno o dos huecos, o una pregunta. Los demás la completarán.':`Esperando la frase de ${esc(c.n(s.t))}.`}</p></div>`;
      if(!c.can)return;
      P.innerHTML='<form id="bu-w" class="mj-card"><label for="bu-t">Tu frase</label><textarea class="mj-in" id="bu-t" rows="3" maxlength="120" placeholder="Por ejemplo: Mi madre me pilló con ___."></textarea><button type="button" class="mj-btn alt" id="bu-g" style="margin:10px 0">Añadir un hueco</button><div class="bu-f mini" id="bu-v" aria-live="polite"></div><button class="mj-btn big2" id="bu-ok">Usar esta frase</button><button type="button" class="mj-btn alt" id="bu-m" style="width:100%;margin-top:10px">Usar una del mazo</button></form>';
      const e=$('bu-t'),see=()=>{const x=frClean(e.value).replace(/_/g,'___');$('bu-v').innerHTML=x?fill(x,[]):'Aquí verás cómo queda.';$('bu-ok').disabled=!x;$('bu-g').disabled=x.split('___').length>2||e.value.length>116};
      keep(c,e,'fr');e.addEventListener('bu',see);see();
      $('bu-g').onclick=()=>{const p=e.selectionStart??e.value.length,a=e.value.slice(0,p),b=e.value.slice(p);e.value=`${a}${a&&!/[\s«"¿¡(]$/.test(a)?' ':''}___${b}`;ui.fr=e.value;e.focus();const q=e.value.length-b.length;e.setSelectionRange(q,q);see()};
      $('bu-m').onclick=()=>c.send({t:'maz'});$('bu-w').onsubmit=x=>{x.preventDefault();const f=frClean(e.value);if(f)c.send({t:'f',x:enc(f,MAXF)})};
      return}
    if(s.ph==='jue'){
      const mine=me>=0&&s.j[me].length,sel=ui.sel=ui.sel||[]; // sel: posición en la mano, o 'w0' y 'w1' para lo escrito
      const val=k=>typeof k==='string'?oneWord(ui[k]):carta(s.h[me][k]),l=mine?txt(me):c.can||ui.sent?sel.map(k=>val(k)||'…'):[];
      const left=range(s.np,i=>i).filter(i=>juega(s,i)&&!s.j[i].length).length;
      if(!c.can){E.innerHTML=`<div class="bu-f" aria-live="polite">${fill(t,l)}</div>`;if(me>=0&&(mine||!ui.sent))say(c,mine?`Carta jugada. ${left===1?'Falta una persona.':`Faltan ${left} personas.`}`:'Tú no juegas carta en esta ronda: luego eliges la mejor.');return}
      const h=s.h[me],solo=s.cm===2,slots=solo?n:Math.min(n,s.cm===0?h.filter(x=>x===W).length:h.includes(W)?n:0),key=h.join();
      // Mientras la mano no cambie, no se vuelve a pintar: así no se cierra el teclado del móvil cuando otro juega.
      const same=ui.key===key&&ui.node&&ui.node===E.firstChild;
      if(!same)E.innerHTML=`<div class="bu-f" id="bu-f" aria-live="polite"></div>
        ${slots?`<div class="bu-ws">${range(slots,k=>`<div class="bu-c bu-w" data-id="w${k}"><em hidden></em><label for="bu-w${k}">${pen} ${solo?n>1?`Respuesta ${k+1}`:'Tu respuesta':'Comodín: escribe tu carta'}</label><textarea id="bu-w${k}" rows="2" maxlength="${MAX}" placeholder="Lo que se te ocurra"></textarea></div>`).join('')}</div>`:''}
        <div class="bu-m">${h.map((x,k)=>x===W?'':`<button class="bu-c" data-id="${k}"><em hidden></em><span>${esc(up(carta(x)))}</span></button>`).join('')}</div>`;
      ui.key=key;ui.node=E.firstChild;
      P.innerHTML=`<div class="bu-go"><button class="mj-btn big2" id="bu-go">${n>1?'Jugar estas cartas':'Jugar esta carta'}</button>${!solo&&!s.ca[me]?'<button class="mj-btn alt" id="bu-ch">Cambiar toda la mano</button>':''}</div>`;
      const ready=()=>sel.length===n&&sel.every(k=>val(k));
      const mark=()=>{$('bu-f').innerHTML=fill(t,sel.map(k=>val(k)||'…'));$('bu-go').disabled=!ready();
        E.querySelectorAll('[data-id]').forEach(b=>{const id=b.dataset.id,p=sel.indexOf(id[0]==='w'?id:+id),e=b.firstChild;b.classList.toggle('on',p>=0);if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',p>=0);e.hidden=n<2||p<0;e.textContent=p+1})};
      // Al llenarse la jugada, la carta nueva ocupa el sitio de la última; lo escrito se conserva.
      const tog=k=>{const p=sel.indexOf(k);if(p>=0)sel.splice(p,1);else{if(sel.length>=n)sel.pop();sel.push(k)}mark()};
      if(!same){
        E.querySelectorAll('button[data-id]').forEach(b=>b.onclick=()=>tog(+b.dataset.id));
        E.querySelectorAll('.bu-w textarea').forEach(e=>{const id=e.id.slice(3);keep(c,e,id);
          // El comodín se elige solo al escribir, o al tocarlo si ya tenía texto; al borrarlo todo, se suelta.
          const put=()=>{if(solo){sel.splice(0,9,...range(n,k=>'w'+k));mark()}else if(!!oneWord(e.value)!==sel.includes(id))tog(id);else mark()};
          e.addEventListener('bu',put);e.addEventListener('click',put);
          e.onkeydown=x=>{if(x.key==='Enter'){x.preventDefault();if(ready())$('bu-go').click()}}})}
      mark();
      $('bu-go').onclick=()=>{if(ready())c.send({t:'p',c:sel.map(k=>typeof k==='string'?enc(oneWord(ui[k])):h[k])})};
      // Cambiar la mano no cierra la ronda: no se bloquea la pantalla como con una jugada.
      if($('bu-ch'))$('bu-ch').onclick=()=>{sel.splice(0,9,...sel.filter(k=>typeof k==='string'));$('bu-ch').disabled=true;c.g.send({t:'cam'})};
      return}
    const fin=s.ph==='rd'||c.end,vota=s.ph==='vot'&&me>=0;
    E.innerHTML=`<div class="bu-f mini">${fill(t,[])}</div><div class="bu-r">${s.or.map(i=>{const w=s.gn.includes(i),v=s.vo.filter(x=>x===i).length,no=!c.can||fin||vota&&i===me;
      return `<button class="bu-a ${w?'win':''} ${s.ph==='vot'&&s.vo[me]===i?'on':''}" data-e="${i}" ${no?'disabled':''}><span>${fill(t,txt(i))}</span>${fin?`<small><i style="background:${PCOL[i]}"></i>${esc(c.n(i))}${s.vt?` · ${pl(v,'voto','votos')}`:''}${w?' · +1 punto':''}</small>`:vota&&i===me&&!local(c)?'<small>La tuya</small>':''}</button>`}).join('')}</div>`;
    if(c.can&&!fin)E.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>c.send({t:'e',i:+b.dataset.e}));
    if(vota&&s.vo[me]>=0)say(c,'Has votado. Faltan los demás.');
    if(fin){ended(c,'Puntos',tab(['',`Meta: ${s.go}`],range(s.np,i=>i).sort((a,b)=>s.sc[b]-s.sc[a]).map(i=>[esc(c.n(i)),s.sc[i]])))}
  }}};
const TH={burrada:th('#e4572e',`<g transform="translate(16 14) rotate(-6 40 36)"><rect width="78" height="72" rx="10" fill="#3a1d5c"/><path d="M11 18h54M11 31h22M11 57h36" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M11 45h50" stroke="#ffd23f" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/></g><g transform="translate(88 26) rotate(9 28 32)"><rect width="56" height="64" rx="9" fill="#ffd23f"/><circle cx="19" cy="24" r="4.500" fill="#3a1d5c"/><circle cx="38" cy="24" r="4.500" fill="#3a1d5c"/><path d="M13 36h31c0 20-31 20-31 0z" fill="#3a1d5c"/><path d="M22 47c4-5 10-5 14 0-3 5-11 5-14 0z" fill="#e4572e"/></g>`)};
return {U,TH,REASON:{burrada:'Ha llegado a los puntos acordados.'}};
};
}
