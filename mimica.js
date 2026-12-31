// Mímica y dibujo: a una persona le toca una palabra y los demás la adivinan por sus gestos o por su dibujo.
// Primero las palabras y las reglas (mismo contrato que juegos-reglas.js) y después las pantallas. El lienzo es el de garabato.js.
{
const R=window.JUEGOS_R,{G,range,rnd}=R,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,all=n=>range(n,i=>i);
/* Cada categoría tiene tres renglones: fácil, normal y difícil. Con «/» van otras respuestas válidas.
   Al final de la palabra, * es solo para mímica y # solo para dibujo. */
const CAT={ani:'Animales',acc:'Acciones',obj:'Objetos y comida',ofi:'Oficios y deportes',lug:'Lugares',per:'Personajes',pel:'Películas y series',dic:'Refranes y dichos'};
const TXT={
ani:`Gato;Perro;Pez;Serpiente;Conejo;Elefante;Mono;Pájaro;Vaca;Cerdo;Caballo;Gallina;Pato;Rana;Araña;Mariposa;Oveja;León;Jirafa;Tortuga;Ratón;Pingüino;Caracol;Abeja;Toro;Cocodrilo
Canguro;Cangrejo;Pulpo;Murciélago;Búho/Lechuza;Tiburón;Camello/Dromedario;Gorila;Flamenco;Avispa/Abeja;Mosquito;Lobo;Oso polar;Ballena;Delfín;Loro;Pavo real;Erizo;Foca;Rinoceronte;Hipopótamo;Burro;Cabra;Hormiga;Escorpión/Alacrán;Águila;Zorro;Ardilla;Cebra#;Medusa
Camaleón;Perezoso;Mantis religiosa;Oso hormiguero;Topo;Castor;Pez globo;Luciérnaga;Avestruz;Suricata;Ornitorrinco;Mofeta;Buitre;Garrapata;Pájaro carpintero;Caballito de mar;Cigüeña;Lince ibérico;Ciempiés;Escarabajo pelotero;Morsa;Salmón;Koala;Pavo;Cucaracha;Gusano de seda`,
acc:`Dormir;Comer;Llorar;Nadar;Bailar;Correr;Cantar;Beber;Leer;Saltar;Escribir;Reír;Conducir;Pescar;Ducharse;Besar;Cocinar;Pintar;Volar;Barrer;Estornudar;Lavarse los dientes/Cepillarse los dientes;Peinarse;Tocar la guitarra;Abrazar;Subir una escalera
Planchar;Hacerse un selfi/Selfi;Montar en bici;Hacer la maleta;Pelar una cebolla;Cambiar un pañal;Poner una lavadora;Hacer un castillo de arena;Pasear al perro;Soplar las velas;Hacer autostop;Afeitarse;Jugar a la consola;Montar un mueble;Ordeñar una vaca;Regar las plantas;Tender la ropa;Colgar un cuadro;Atarse los cordones;Tirar un penalti;Sacarse un moco;Esquiar;Comer espaguetis;Pedir matrimonio;Cambiar una bombilla;Hacer una barbacoa
Hacer la declaración de la renta;Aparcar en paralelo;Pillarse un dedo con la puerta;Pisar una caca;Colarse en una fila;Escalfar un huevo;Comerse las uvas de Nochevieja/Comer las uvas;Perder el autobús;Quemarse con la sopa;Pasar un control de alcoholemia;Discutir con el árbitro;Hacerse el dormido*;Quedarse sin papel higiénico;Buscar cobertura;Hacer puenting;Ponerse lentillas;Tirarse en paracaídas;Abrir un paraguas con viento;Robar un banco;Hacer la cama;Copiar en un examen;Pasar la aduana;Caminar sobre la Luna;Descorchar una botella;Quitarse una tirita;Limpiar los cristales`,
obj:`Pizza;Paraguas;Helado;Plátano;Gafas;Teléfono/Móvil;Reloj;Tijeras;Llave;Silla;Huevo frito;Guitarra;Sombrero;Pelota/Balón;Martillo;Zapato;Coche;Libro;Vela;Globo;Lámpara#;Cama;Escoba;Bicicleta;Hamburguesa;Espada
Tostadora;Secador de pelo/Secador;Aspiradora;Paella;Jamón;Croqueta#;Churros con chocolate/Churros;Sacacorchos;Ventilador;Patinete;Microondas;Mando a distancia/Mando;Abanico;Castañuelas;Tortilla de patatas/Tortilla;Cepillo de dientes;Ascensor;Monopatín;Gazpacho;Botijo;Espejo;Tambor;Prismáticos;Lavadora;Paracaídas;Escalera;Sandía;Palomitas;Cuna;Mochila
Papel higiénico;Desatascador;Radiografía;Cinta de correr;Hilo dental;Tirachinas;Detector de metales;Boomerang/Bumerán;Máquina de escribir;Gaita;Cubo de Rubik;Matamoscas;Yoyó;Pulpo a la gallega;Extintor;Marcapasos;Escape room;Percebe#;Brújula;Metrónomo;Roscón de Reyes;Fregona;Fuet#;Cajero automático;Muñeco vudú;Alcantarilla#`,
ofi:`Médico/Doctor;Bombero;Policía;Futbolista/Fútbol;Tenista/Tenis;Cocinero/Chef;Pintor;Payaso;Mago;Profesor/Maestro;Peluquero;Cantante;Baloncesto;Boxeo/Boxeador;Natación/Nadador;Camarero;Torero;Astronauta;Fotógrafo;Pirata;Dentista;Rey;Bailarina;Golf/Golfista
Carpintero;Fontanero;Cartero;Mecánico;Taxista;Director de orquesta;Árbitro;Portero de fútbol/Portero;Surf/Surfista;Esgrima;Halterofilia/Levantar pesas;Tiro con arco;Socorrista;Azafata/Azafato;Panadero;Granjero;Cirujano;Kárate/Karateka;Judo/Yudoca;Jardinero;Bolos;Ajedrez;Patinaje sobre hielo;Waterpolo;Buzo;Escalada/Escalador;Barrendero;Espía;Pádel;Monje
Domador de leones;Controlador aéreo;Mimo;Apicultor;Curling;Natación sincronizada;Lucha de sumo/Sumo;Salto con pértiga;Detective privado/Detective;Notario;Hipnotizador;Masajista;Sepulturero;Arqueólogo;Ventrílocuo;Influencer;Doble de cine/Especialista;Afilador;Catador de vinos/Sumiller;Lanzamiento de martillo;Petanca;Cetrero;Bobsleigh;Encofrador;Castellers/Castells;Pelota vasca`,
lug:`Playa;Casa#;Colegio/Escuela;Hospital;Cine;Castillo#;Parque;Piscina;Montaña;Baño;Restaurante;Iglesia;Luna;Circo;Zoo;Cárcel;Isla;Granja;Desierto;Biblioteca;Estadio;Volcán;Supermercado;Torre Eiffel;Bosque;Aeropuerto
Peluquería;Gimnasio;Discoteca;Casino;Pirámides de Egipto/Pirámides;Venecia;Nueva York;París;Italia;Japón;Cueva;Cementerio;Museo;Gasolinera;Dentista;Ascensor lleno;Torre de Pisa;Estatua de la Libertad;Polo Norte;Farmacia;Autopista;Camping;Parque de atracciones;Bolera;Karaoke;Balneario;México;Metro;Laboratorio;Acueducto de Segovia/Acueducto
La Sagrada Familia#/Sagrada Familia;Las Vegas;Triángulo de las Bermudas;Atlántida;Benidorm;Alhambra#;Sala de espera;Submarino;Estación espacial;Pamplona/Sanfermines;Teleférico;Observatorio;Sauna;Plaza de toros;Machu Picchu#;Stonehenge#;Coliseo de Roma/Coliseo;Chiringuito;Juzgado;Sala de escape;Valle de los Reyes#;Estación de esquí;Gran Muralla China/Muralla China;Notaría;Despacho del director;Hollywood;Río de Janeiro`,
per:`Superman;Batman;Spiderman;Papá Noel;Drácula;Mickey Mouse;Pinocho;Caperucita Roja;Blancanieves;Cenicienta;Peter Pan;Harry Potter;Bob Esponja;Frankenstein;Robin Hood;La Sirenita;Aladdín;Shrek;Tarzán;Pikachu;King Kong;Ratoncito Pérez;Mario Bros/Super Mario/Mario;Darth Vader
Don Quijote;Charlie Chaplin/Charlot;Michael Jackson;Cleopatra;Sherlock Holmes;Napoleón;Rafa Nadal/Nadal;Marilyn Monroe;Elvis Presley/Elvis;Indiana Jones;James Bond;Homer Simpson;La Estatua del David/David de Miguel Ángel;Cristóbal Colón/Colón;Freddie Mercury;Hulk;La Mona Lisa/La Gioconda;El Zorro;Mary Poppins;Buda;Medusa la gorgona/Medusa;Popeye;Astérix;Rocky Balboa/Rocky;Gollum;Thor;Maléfica;Chiquito de la Calzada;Gandalf;Jesucristo/Jesús
Salvador Dalí/Dalí;Frida Kahlo;Albert Einstein/Einstein;Isaac Newton/Newton;Vincent van Gogh/Van Gogh;Juana de Arco;Julio César;Poncio Pilato;Hércules;Rapunzel;El Cid;Houdini;Dulcinea;La Pantera Rosa;Edipo;Eduardo Manostijeras;El Lazarillo de Tormes/Lazarillo de Tormes;Beethoven;Rosalía;Fernando Alonso;Neil Armstrong;Lola Flores;Mortadelo;Guillermo Tell;Los Reyes Magos/Reyes Magos;El Yeti/Yeti`,
pel:`Titanic;Frozen;El rey león;Tiburón;Star Wars/La guerra de las galaxias;Buscando a Nemo/Nemo;Toy Story;Los Simpson;Cars;Batman;King Kong;Jurassic Park/Parque Jurásico;Aladdín;Shrek;E. T./ET el extraterrestre;Spiderman;Pinocho;La bella y la bestia;Up;Dumbo;Ratatouille;Karate Kid;Peppa Pig;Tarzán
Matrix;Gladiator;Psicosis;El exorcista;La casa de papel;Juego de tronos;El señor de los anillos;Ghost;Rocky;Grease;Regreso al futuro;Piratas del Caribe;El juego del calamar;Avatar;Los pájaros;Kill Bill;Solo en casa;Dirty Dancing;Los cazafantasmas/Cazafantasmas;Superman;Los juegos del hambre;Misión imposible;Cantando bajo la lluvia;Ocho apellidos vascos;Aquí no hay quien viva;Friends;Walking Dead/The Walking Dead;La La Land;El planeta de los simios;Men in Black
El padrino;El silencio de los corderos;Forrest Gump;Pulp Fiction;Breaking Bad;Náufrago;Origen/Inception;Bailando con lobos;El resplandor;Volver;El laberinto del fauno;Mujeres al borde de un ataque de nervios;La vida es bella;El club de la lucha;Memento;Stranger Things;Torrente;El show de Truman;Cisne negro;Celda 211;Parásitos;Atrapado en el tiempo;El sexto sentido;Los otros;Alguien voló sobre el nido del cuco;Todo sobre mi madre;Verano azul`,
dic:`Tener hambre;Estar loco;Estar en las nubes;Tener mala leche;Dormir como un tronco;Llover a cántaros;Perro ladrador, poco mordedor;Ser un gallina;Estar como una cabra;Comerse la cabeza;Tirar la toalla;Meter la pata;Echar una mano;Tener frío;Dar calabazas;Tocar madera;Romper el hielo;Ser la oveja negra;Romper el corazón;Llorar como una magdalena
Ponerse las botas;Tomar el pelo;Dar gato por liebre;Matar dos pájaros de un tiro;A caballo regalado, no le mires el diente;Estar hasta las narices;Ponerse rojo como un tomate;Tirar la casa por la ventana;Buscar una aguja en un pajar;Quedarse de piedra;Costar un ojo de la cara;Estar entre la espada y la pared;Pedir peras al olmo;Hacer la pelota;Tener memoria de pez;Hablar por los codos;Estar en el quinto pino;Más vale pájaro en mano que ciento volando;Se me ha ido el santo al cielo;Tener pájaros en la cabeza;Tirar de la manta;Marear la perdiz;Vender humo;Poner los cuernos
En casa de herrero, cuchillo de palo;A quien madruga, Dios le ayuda;No hay mal que por bien no venga;Camarón que se duerme se lo lleva la corriente;Cría cuervos y te sacarán los ojos;Dios los cría y ellos se juntan;Aunque la mona se vista de seda, mona se queda;Quien a buen árbol se arrima, buena sombra le cobija;Ahogarse en un vaso de agua;No tener dos dedos de frente;Irse por los cerros de Úbeda;Coger el toro por los cuernos;Dar la vuelta a la tortilla;Donde fueres, haz lo que vieres;El que ríe el último ríe mejor;Ojos que no ven, corazón que no siente;Creerse el ombligo del mundo;Tener la mosca detrás de la oreja;Estar a dos velas;Más se perdió en Cuba;De tal palo, tal astilla;Quedarse a cuadros;Por la boca muere el pez`};
const W=[]; // {c categoría, d dificultad, m sirve para (m, d o md), t palabra, r respuestas válidas ya simplificadas}
const NO=/^(el|la|los|las|un|una|unos|unas|es|son|al|a|the) /;
const simple=t=>{let x=String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()+' ';while(NO.test(x)&&x.replace(NO,'').trim())x=x.replace(NO,'');return x.replace(/ /g,'')};
for(const c in TXT)TXT[c].split('\n').forEach((l,k)=>l.split(';').forEach(p=>{
  const m=p.includes('*')?'m':p.includes('#')?'d':'md',r=p.replace(/[*#]/g,'').split('/');W.push({c,d:k+1,m,t:r[0],r:r.map(simple)})}));
const TODAS=new Set(W.flatMap(w=>w.r));
function dist(a,b,m){ // letras de diferencia, hasta m
  if(Math.abs(a.length-b.length)>m)return m+1;let p=range(b.length+1,i=>i);
  for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q}return p[b.length]}
// Se perdona alguna errata, salvo que lo escrito sea otra palabra del juego
const acierta=(w,t)=>{const x=simple(t);if(!x)return false;const r=W[w].r;if(r.includes(x))return true;if(TODAS.has(x))return false;
  return r.some(y=>{const m=y.length>=14?3:y.length>=9?2:y.length>=5?1:0;return m&&dist(x,y,m)<=m})};

/* Las palabras no se repiten hasta agotarlas, ni siquiera de un día para otro en el mismo dispositivo. */
let US=null;const usadas=()=>{if(!US){let l=[];try{l=JSON.parse(localStorage.getItem('mimUsadas'))}catch(e){}US=new Set(Array.isArray(l)?l.filter(x=>int(x,0,W.length-1)):[])}return US};
const saca=s=>{
  const u=usadas(),l=all(W.length).filter(i=>{const w=W[i];return (s.ca==='todo'||w.c===s.ca)&&(!s.di||w.d===s.di)&&w.m.includes(s.ac)});
  let f=l.filter(i=>!u.has(i));if(!f.length){l.forEach(i=>u.delete(i));f=l.filter(i=>i!==s.w&&!s.h.some(x=>x[0]===i));if(!f.length)f=l.filter(i=>i!==s.w)}
  const w=f[rnd(f.length)];u.add(w);try{localStorage.setItem('mimUsadas',JSON.stringify([...u]))}catch(e){}return w};

/* ph: pre (lee su palabra), jue (corre el tiempo) y rd (resumen del turno).
   h: palabras del turno con quién la acertó (-1 nadie, -2 cambiada). lo: un solo dispositivo. */
const CAMB=2,bando=(s,e)=>all(s.np).filter(i=>i%2===e);
const actor=s=>{if(!s.eq)return s.tn%s.np;const l=bando(s,s.tn%2);return l[(s.tn>>1)%l.length]};
const adivina=(s,i)=>i!==s.t&&(!s.eq||i%2===s.t%2);
const puntos=(s,i)=>s.eq?bando(s,i%2).reduce((a,x)=>a+s.sc[x],0):s.sc[i];
const hechas=s=>s.h.filter(x=>x[1]>=0).length;
function turno(s){s.t=actor(s);s.ac=s.mo==='mix'?rnd(2)?'m':'d':s.mo;s.h=[];s.gu=[];s.cb=0;s.w=-1;s.w=saca(s);s.ph='pre'}
const cierra=s=>{s.gu=[];s.ph='rd';return 1};
const otra=s=>{s.gu=[];s.w=saca(s);return 1};
const bien=(s,j)=>{s.h.push([s.w,j]);s.sc[s.t]++;if(!s.eq)s.sc[j]++;return s.pa?cierra(s):otra(s)};
G.mimica={min:2,max:12,any:s=>s.ph!=='pre',opts:[
    {k:'mo',l:'Cómo se juega',o:[['m','Mímica','Con gestos, sin hablar ni hacer ruidos. Los demás tienen que verte: en persona o por videollamada.'],['d','Dibujo','Dibujas en la pantalla y los demás ven tu dibujo mientras lo haces.'],['mix','Las dos','En cada turno sale al azar mímica o dibujo.']],d:'mix'},
    {k:'eq',l:'Quién contra quién',o:[[0,'Todos contra todos','Puntúan quien acierta y quien hace los gestos o el dibujo.'],[1,'Dos equipos','Solo adivina tu equipo. Hacen falta al menos cuatro personas.']],d:0},
    {k:'pa',l:'Palabras en cada turno',o:[[1,'Una'],[0,'Todas las que dé tiempo']],d:1},
    {k:'tm',l:'Tiempo',o:[[60,'1 minuto'],[90,'1 minuto y medio'],[120,'2 minutos'],[0,'Sin límite']],d:90},
    {k:'di',l:'Dificultad',o:[[0,'Variada'],[1,'Fácil'],[2,'Normal'],[3,'Difícil']],d:0},
    {k:'ca',l:'Palabras',o:[['todo','De todo'],...Object.entries(CAT)],d:'todo'},
    {k:'vu',l:'Turnos por persona',o:[[1,'1'],[2,'2'],[3,'3']],d:2}],
  init(np,cfg,local){
    const eq=cfg.eq&&np>=4?1:0,s={np,mo:cfg.mo,eq,pa:cfg.pa,tm:cfg.tm,di:cfg.di,ca:cfg.ca,lo:local?1:0,id:rnd(1e9),tn:0,
      nt:(eq?2*Math.ceil(np/2):np)*cfg.vu,sc:range(np,()=>0),gn:range(np,()=>0)};turno(s);return s},
  can:(s,i)=>i===s.t||!s.lo&&(s.ph==='rd'||s.ph==='jue'&&adivina(s,i)),
  act(s,i,a){
    if(s.ph==='rd'){if(a.t!=='next'||s.tn>=s.nt-1)return 0;s.tn++;turno(s);return 1}
    if(i!==s.t){ // una respuesta escrita; el número evita contar dos veces el mismo envío
      if(a.t!=='g'||s.ph!=='jue'||!adivina(s,i)||!(Number.isFinite(a.n)&&a.n>s.gn[i]))return 0;const x=R.burDec(a.x,60);if(!x)return 0;s.gn[i]=a.n;
      if(acierta(s.w,x))return bien(s,i);s.gu.push([i,R.burEnc(x,60)]);s.gu=s.gu.slice(-6);return 2}
    if(a.t==='cam'){if(s.cb>=CAMB)return 0;s.cb++;if(s.ph==='jue')s.h.push([s.w,-2]);return otra(s)}
    if(s.ph==='pre'){if(a.t==='go'){s.ph='jue';return 1}if(a.t==='sal'){s.h.push([s.w,-1]);return cierra(s)}return 0}
    if(a.t==='ok'){const j=s.eq?s.t:a.j;return int(j,0,s.np-1)&&(s.eq||adivina(s,j))?bien(s,j):0}
    if(a.t==='fin'){s.h.push([s.w,-1]);return cierra(s)}
    return 0},
  auto:s=>s.ph==='rd'?{t:'next'}:s.ph==='pre'?{t:'sal'}:{t:'fin'},
  over(s){
    if(s.ph!=='rd'||s.tn<s.nt-1)return null;const l=all(s.np),p=l.map(i=>puntos(s,i)),m=Math.max(...p);
    if(s.np===2)return {w:m?l:[],r:'mimdos'};
    return {w:!m||s.eq&&p[0]===p[1]?[]:l.filter(i=>p[i]===m),r:m?s.eq?'mimeq':'mimica':'mimcero'}}};
R.mim={W,CAT,acierta,simple,adivina,actor};

/* ---------- Pantallas ---------- */
window.MIMICA=({R,esc,range,PCOL,th,pl,ended,tab})=>{
const $=id=>document.getElementById(id),{encD,decD,render,pinta,lienzo,W:AN,H:AL}=R.gar,TROZO=7000;
const EQ=['Equipo rojo','Equipo azul'],ECOL=['#c62f2f','#1f5fae'];
const HACE={m:'Mímica',d:'Dibujo'};
const IC={m:'<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="13" r="7"/><path d="M32 22v19M32 28L15 17M32 28l17 8M32 41L20 58M32 41l13 16"/><path d="M8 9l3 4M5 20h5M56 29l4-3M57 40l4 1" stroke-width="3.500"/></g></svg>',
  d:'<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 38L46 8l10 9-27 29-13 4z"/><path d="M6 57c10-6 14 4 24-1s14-3 26-1"/></g></svg>'};
const chip=s=>`<span class="mi-ch">${IC[s.ac]}${HACE[s.ac]}</span><span class="mi-ch">${CAT[W[s.w].c]}</span>`;
const clave=(s,n=s.h.length)=>`${s.id}.${s.tn}.${n}`;
const lienz=(n,l)=>`<canvas id="${n}" width="${AN}" height="${AL}" role="img" aria-label="${l}"></canvas>`;

/* ---------- Dibujo en directo ----------
   Quien dibuja envía solo lo que cambia: {i dibujo, e pestaña, s número, b trazos que siguen igual, d los demás}.
   Cada dos segundos repite el número ({l:1}), por si se ha perdido el último. Si a alguien le falta un envío, pide el dibujo entero ({q}) y le llega por trozos ({f:1}). */
function emite(g,J){
  const D=J.mio,n=Date.now();if(!D||!g.big||g.mode==='local')return;
  if(!D.cambio){if(D.s&&n-J.lat>2000){J.lat=n;g.big({i:D.i,e:J.e,s:D.s,l:1,d:''})}return}D.cambio=false;J.lat=n;
  const l=D.cur?[...D.ops,D.cur]:D.ops;let b=0;while(b<D.ult.length&&b<D.ops.length&&D.ult[b]===D.ops[b])b++;
  D.ult=D.ops.slice();D.s++;const d=encD(l.slice(b));if(d.length>11000)entero(g,D);else g.big({i:D.i,e:J.e,s:D.s,b,d})}
function entero(g,D){
  const t=encD(D.cur?[...D.ops,D.cur]:D.ops),c=Math.max(1,Math.ceil(t.length/TROZO));D.env=Date.now();
  range(c,n=>g.big({i:D.i,e:g.mim.e,s:D.s,f:1,n,c,d:t.slice(n*TROZO,n*TROZO+TROZO)}))}
function recibe(g,J,quien,m){
  const S=g.S,s=S?.s;if(!s||S.g!=='mimica'||!m||typeof m!=='object')return;
  if(m.q!==undefined){const D=J.dib.get(String(m.q));if(D&&D===D.yo&&Date.now()-(D.env||0)>700)entero(g,D);return}
  const i=String(m.i),[id,tn,n]=i.split('.').map(Number);
  if(S.st[s.t]!==quien||J.mio?.i===i||id!==s.id||tn!==s.tn||!int(n,0,s.h.length)||typeof m.d!=='string'||!Number.isInteger(m.s)||typeof m.e!=='string')return;
  let D=J.dib.get(i);if(!D||D.e!==m.e&&D.e){D={i,e:m.e,s:0,ops:[],falta:0,tr:{}};J.dib.set(i,D)}D.e=m.e;
  if(m.l){if(m.s>D.s)D.falta=1;return}
  if(m.f){
    if(m.s<D.s||!int(m.c,1,6)||!int(m.n,0,m.c-1)||m.d.length>TROZO)return;if(D.tr.s!==m.s||D.tr.c!==m.c)D.tr={s:m.s,c:m.c,l:[]};
    D.tr.l[m.n]=m.d;if(range(m.c,k=>D.tr.l[k]).some(x=>x===undefined))return;const o=decD(D.tr.l.join(''));if(!o)return;D.ops=o;D.s=m.s;D.falta=0;D.ok=1;D.tr={}}
  else{
    if(m.s<=D.s)return; // cada envío llega por dos servidores
    const o=decD(m.d);if(!o||!int(m.b,0,9999))return;
    if(m.b&&(D.falta||m.s!==D.s+1||m.b>D.ops.length)){D.falta=1;return}
    D.ops=[...D.ops.slice(0,m.b),...o];D.s=m.s;D.falta=0;D.ok=1}
  J.ped[i]=0;J.pinta?.(i)}
function motor(c,E){ // un reloj por partida: tiempo, envío del dibujo y lo que falta
  const g=c.g;let J=g.mim;
  if(!J||J.E!==E||J.id!==c.s.id){
    if(J)clearInterval(J.iv);J=g.mim={E,id:c.s.id,e:Math.random().toString(36).slice(2,8),dib:new Map(),mio:null,k:'',t0:0,u:0,fue:0,lat:0,ped:{}};
    g.onBig=(q,h,m)=>{if(g.mim===J)recibe(g,J,q,m)};
    J.iv=setInterval(()=>{
      if(!E.isConnected||g.mim!==J){J.wl?.release?.().catch(()=>{});return clearInterval(J.iv)}
      const n=Date.now(),S=g.S,s=S?.s;if(!s||S.g!=='mimica')return;emite(g,J);J.tick?.();
      if(g.mode!=='local'&&s.ac==='d'&&s.ph!=='pre'&&S.st[s.t]!==J.pid&&n-J.u>1500){
        const l=(s.ph==='jue'?[clave(s)]:range(s.h.length,k=>clave(s,k))).filter(i=>{const D=J.dib.get(i);return (!D||!D.ok||D.falta)&&(J.ped[i]||0)<10});
        if(l.length){J.u=n;l.slice(0,4).forEach(i=>{J.ped[i]=(J.ped[i]||0)+1;g.big?.({q:i})})}}
      if(g.host&&s.ph==='jue'&&S.ph==='play'){ // la página que lleva la partida cierra el turno
        const on=g.mode==='local'||S.pl.some(p=>p.p===S.st[s.t]&&p.on);if(on)J.fue=0;else J.fue=J.fue||n;
        if(s.tm&&n-J.t0>(s.tm+(g.mode==='local'?0:1))*1000||J.fue&&n-J.fue>15000){J.fue=0;g.host.act(S.st[s.t],{t:'fin',k:S.k})}}},300)}
  J.pid=c.me>=0&&g.mode!=='local'?g.S.st[c.me]:'';
  const k=`${c.s.tn}${c.s.ph}`;if(J.k!==k){J.k=k;J.t0=Date.now();J.ped={};J.pi=0;if(c.s.ph==='pre'){J.dib.clear();J.mio=null}
    if(c.s.ph==='jue'&&!c.end)navigator.wakeLock?.request('screen').then(w=>{if(J.k===k&&E.isConnected)J.wl=w;else w.release()}).catch(()=>{});else{J.wl?.release?.().catch(()=>{});J.wl=null}}
  J.tick=null;J.pinta=null;return J}
let AC=null; // el sonido solo puede prepararse al pulsar un botón
const prepara=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){}};
const suena=()=>{try{navigator.vibrate?.([200,100,200]);if(AC?.state!=='running')return;[0,.22,.44].forEach((t,i)=>{const o=AC.createOscillator(),v=AC.createGain(),T=AC.currentTime+t;o.frequency.value=i<2?660:440;v.gain.setValueAtTime(.2,T);v.gain.exponentialRampToValueAtTime(.001,T+(i<2?.18:.5));o.connect(v).connect(AC.destination);o.start(T);o.stop(T+.5)})}catch(e){}};
const reloj=(s,t)=>`<div class="ga-top"><b>${t}</b>${s.tm?'<span class="ga-t" role="timer"></span>':''}</div>${s.tm?'<div class="ga-b"><i></i></div>':''}`;
const cuenta=(J,s,N,avisa)=>()=>{if(!s.tm||!N.isConnected)return;const l=Math.max(0,s.tm-(Date.now()-J.t0)/1000),x=Math.ceil(l);
  N.querySelector('.ga-t').textContent=`${Math.floor(x/60)}:${String(x%60).padStart(2,'0')}`;N.classList.toggle('ya',l<=10);N.querySelector('.ga-b i').style.width=l/s.tm*100+'%';if(!l&&!J.pi){J.pi=1;if(avisa)suena()}};
const dos=(b,f)=>b.onclick=()=>{if(b.dataset.y)return f();const o=b.textContent;b.dataset.y=1;b.textContent='¿Seguro? Pulsa otra vez';setTimeout(()=>{if(b.isConnected){delete b.dataset.y;b.textContent=o}},3000)};
const btCam=s=>s.cb<CAMB?`<button class="mj-btn alt" id="mi-cam">Cambiar palabra (${CAMB-s.cb===1?'queda 1':'quedan '+(CAMB-s.cb)})</button>`:'';

function antes(E,c,J){
  const {s,me}=c,local=c.g.mode==='local',nm=esc(c.n(s.t));
  if(me!==s.t){E.innerHTML=`<div class="mi-es"><span class="mi-ic">${IC[s.ac]}</span><h3>${nm} está leyendo su palabra</h3><p>${me>=0&&adivina(s,me)?s.ac==='m'?'Prepárate para mirar sus gestos.':'Aquí verás su dibujo.':me>=0?'En este turno adivina el otro equipo.':'Estás mirando la partida.'}</p></div>`;return}
  if(local&&J.ve!==s.tn){
    E.innerHTML=`<div class="jg-lock"><h3>Pasa el dispositivo a ${nm}</h3><p>${s.eq?`${EQ[s.t%2]}. `:''}Le toca: ${HACE[s.ac].toLowerCase()}. Que nadie más mire la pantalla.</p><button class="mj-btn" id="mi-ve">Soy ${nm}, ver mi palabra</button></div>`;
    $('mi-ve').onclick=()=>{J.ve=s.tn;c.again()};return}
  E.innerHTML=`<div class="mi"><div class="mi-pa"><div class="mi-cs">${chip(s)}</div><p>${esc(W[s.w].t)}</p></div>
    <p class="mi-tx">${s.ac==='m'?'Hazlo con gestos: sin hablar, sin ruidos y sin señalar objetos.':'Dibújalo sin escribir letras ni números.'}${local?s.ac==='m'?' Al empezar, la palabra se tapa.':' Al empezar, la palabra se tapa y ya pueden mirar todos.':''}</p>
    <button class="mj-btn big2" id="mi-go">Empezar</button>${btCam(s)}</div>`;
  $('mi-go').onclick=()=>{prepara();c.send({t:'go'})};if($('mi-cam'))$('mi-cam').onclick=()=>c.send({t:'cam'})}

const lista=(s,c)=>s.gu.slice().reverse().map(([i,x])=>`<li><i style="background:${PCOL[i]}"></i><b>${esc(c.n(i))}</b> ${esc(R.burDec(x,60))}</li>`).join('');
function juega(E,c,J){
  const {s,me,ui}=c,local=c.g.mode==='local',yo=me===s.t,puede=me>=0&&adivina(s,me),k=clave(s),nm=esc(c.n(s.t));
  // Si solo ha llegado una respuesta fallida, no se toca lo que se está dibujando o escribiendo.
  const listo=ui.node&&ui.node===E.firstChild&&ui.k===k;
  if(!listo){
    E.innerHTML=`<div class="mi ga">${reloj(s,yo&&!local?s.ac==='m'?'Haz los gestos':'Dibuja':`${nm} ${s.ac==='m'?'hace mímica':'dibuja'}`)}
      ${yo?local?`<div class="mi-pa ta" id="mi-pa"><div class="mi-cs">${chip(s)}</div><button class="mj-btn alt" id="mi-mi">Ver mi palabra</button></div>`:`<div class="mi-pa ch"><div class="mi-cs">${chip(s)}</div><p>${esc(W[s.w].t)}</p></div>`:`<div class="mi-cs so">${chip(s)}</div>`}
      ${s.ac==='d'?yo?'<div id="mi-li"></div>':lienz('mi-cv',`Dibujo de ${nm}`):yo?'':`<div class="mi-es"><span class="mi-ic mu">${IC.m}</span><h3>¡Mira a ${nm}!</h3></div>`}
      ${puede||yo&&local&&s.ac==='d'?`<form id="mi-f"><label class="ga-l" for="mi-i">${yo?'¿Qué ven los demás?':'¿Qué es?'}</label><div class="mj-row"><input class="mj-in" id="mi-i" maxlength="60" autocomplete="off" enterkeyhint="send" placeholder="Escribe tu respuesta"><button class="mj-btn">Enviar</button></div></form>`:''}
      <ul class="mi-gu" id="mi-gu" aria-live="polite"></ul>
      ${yo?`<div class="mi-ac">${s.eq?'<button class="mj-btn big2" id="mi-ok">¡Acertada!</button>':`<b id="mi-qt">¿Quién lo ha acertado?</b><div class="mi-qu">${range(s.np,i=>i).filter(i=>i!==s.t).map(i=>`<button class="mj-btn" data-j="${i}"><i style="background:${PCOL[i]}"></i>${esc(c.n(i))}</button>`).join('')}</div>`}
        <div class="jg-row">${btCam(s)}<button class="mj-btn alt" id="mi-fin">${s.pa?'Me rindo':'Terminar el turno'}</button></div></div>`:''}</div>`;
    const N=ui.node=E.firstChild;ui.k=k;ui.tick=cuenta(J,s,N,yo);
    if(yo){
      if($('mi-ok'))$('mi-ok').onclick=()=>c.send({t:'ok',j:s.t});N.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>c.send({t:'ok',j:+b.dataset.j}));
      dos($('mi-fin'),()=>c.send({t:'fin'}));if($('mi-cam'))$('mi-cam').onclick=()=>c.send({t:'cam'});
      // En un solo dispositivo la palabra está tapada; al pulsar se ve tres segundos.
      const mi=$('mi-mi');if(mi)mi.onclick=()=>{mi.textContent=W[s.w].t;mi.classList.add('ve');clearTimeout(ui.to);ui.to=setTimeout(()=>{if(mi.isConnected){mi.textContent='Ver mi palabra';mi.classList.remove('ve')}},3000)};
      if(s.ac==='d'){
        const D=J.mio={i:k,s:0,ops:[],cur:null,ult:[],cambio:false};D.yo=D;J.dib.set(k,D);
        lienzo($('mi-li'),{al:(o,x)=>{D.ops=o;D.cur=x;D.cambio=true}})}}
    // En un solo dispositivo, quien adivina escribe aquí mismo; si es correcta y no se sabe de quién es, se pregunta.
    if(yo&&$('mi-f')){
      const I=$('mi-i');$('mi-f').onsubmit=e=>{e.preventDefault();const x=R.burDec(R.burEnc(I.value,60),60);if(!x)return;I.value='';
        if(!acierta(s.w,x)){(ui.no=ui.no||[]).unshift(x);ui.no.length=Math.min(6,ui.no.length);$('mi-gu').innerHTML=ui.no.map(y=>`<li>«${esc(y)}» no es</li>`).join('');return I.focus()}
        const l=range(s.np,i=>i).filter(i=>adivina(s,i));if(s.eq||l.length===1)return c.send({t:'ok',j:s.eq?s.t:l[0]});
        I.blur();$('mi-f').hidden=true;$('mi-gu').innerHTML='';$('mi-qt').textContent=`¡Sí, es «${W[s.w].t}»! ¿Quién lo ha dicho?`;$('mi-qt').scrollIntoView({block:'center'})}}
    if(puede){
      const I=$('mi-i');$('mi-f').onsubmit=e=>{e.preventDefault();const x=R.burDec(R.burEnc(I.value,60),60);if(!x)return;c.g.send({t:'g',x:R.burEnc(x,60),n:Date.now()});I.value='';I.focus()};
      if(matchMedia('(pointer:fine)').matches)I.focus({preventScroll:true})}}
  if(!local)$('mi-gu').innerHTML=lista(s,c);
  const cv=$('mi-cv');if(cv){const pon=i=>{if(i===k&&cv.isConnected)pinta(cv,render(J.dib.get(k)?.ops||[]))};J.pinta=pon;if(!listo)pon(k)}
  J.tick=ui.tick;ui.tick()}

function resumen(E,c,J){
  const {s}=c,fila=([w,j],n)=>`<article class="mi-re ${j>=0?'si':''}"><header><b>${esc(W[w].t)}</b><span>${j>=0?s.eq?j===s.t?'Acertada':`La acierta ${esc(c.n(j))}`:`La acierta ${esc(c.n(j))}`:j===-2?'Cambiada':'Nadie la ha acertado'}</span></header>${s.ac==='d'?lienz('mi-r'+n,`Dibujo de ${esc(W[w].t)}`):''}</article>`;
  E.innerHTML=`<div class="mi">${s.h.map(fila).join('')}</div>`;
  if(s.ac==='d'){const pon=i=>{const n=+i.split('.')[2],cv=$('mi-r'+n),D=J.dib.get(i);if(cv&&i===clave(s,n)){cv.hidden=!D?.ops.length;if(D)pinta(cv,render(D.ops))}};range(s.h.length,n=>pon(clave(s,n)));J.pinta=pon}
  const filas=s.eq?[0,1].sort((a,b)=>puntos(s,b)-puntos(s,a)).map(e=>[EQ[e],puntos(s,e)]):range(s.np,i=>i).sort((a,b)=>s.sc[b]-s.sc[a]).map(i=>[esc(c.n(i)),s.sc[i]]);
  ended(c,'Puntos',tab(['',`Turno ${s.tn+1} de ${s.nt}`],filas));const b=$('kc-nx');if(b)b.textContent='Siguiente turno'}

const U={mimica:{n:'Mímica y dibujo',grupo:1,time:'10 a 30 min',d:'Te toca una palabra y los demás la adivinan por tus gestos o por tu dibujo. Con películas, animales, refranes y más.',col:(s,i)=>s?.eq?ECOL[i%2]:PCOL[i],
  hl:(s,i)=>i===s.t&&s.ph!=='rd',
  rules:['Por turnos, a una persona le sale una <b>palabra secreta</b>. La lee, pulsa «Empezar» y corre el tiempo.','En <b>mímica</b> la explica con gestos, sin hablar ni hacer ruidos. Tenéis que veros, en persona o por videollamada.','En <b>dibujo</b> la dibuja en la pantalla, sin letras ni números, y los demás ven el dibujo mientras lo hace.','Los demás la dicen <b>en voz alta</b>, y quien tiene la palabra marca quién ha acertado. También se puede <b>escribir</b> la respuesta, cada uno en su móvil o, en los dibujos, en el móvil que compartís: si es correcta, cuenta sola, aunque tenga alguna errata.','Cada acierto da un punto a quien adivina y otro a quien hace los gestos o el dibujo. <b>Por equipos</b>, un punto para el equipo.',`En cada turno puedes <b>cambiar</b> la palabra ${CAMB} veces.`,'Con dos personas jugáis juntos: a ver cuántas sacáis.'],
  stat:(s,i)=>`${s.eq?EQ[i%2]+' · ':''}${pl(puntos(s,i),'punto','puntos')}`,
  who:(s,c)=>{const n=hechas(s);return c.end?s.np===2?`¡${pl(s.sc[0],'acierto','aciertos')}!`:s.eq&&c.end&&puntos(s,0)!==puntos(s,1)?`¡Gana el ${EQ[puntos(s,0)>puntos(s,1)?0:1].toLowerCase()}!`:'':s.ph==='rd'?s.pa?n?'¡Acertada!':'No ha salido':pl(n,'acierto','aciertos'):c.me===s.t&&c.g.mode!=='local'?'Te toca':`Turno de ${c.n(s.t)}`},
  note:s=>s.ph==='rd'?'':`${s.eq?EQ[s.t%2]+'. ':''}Turno ${s.tn+1} de ${s.nt}.`,hint:()=>'',
  paint(E,c){const J=motor(c,E),s=c.s;if(s.ph==='pre')antes(E,c,J);else if(s.ph==='jue')juega(E,c,J);else resumen(E,c,J)}}};
const TH={mimica:th('#c2410c','<g transform="translate(14 12)" fill="none" stroke="#fff3d6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><circle cx="30" cy="13" r="9" fill="#ffd23f" stroke="none"/><path d="M30 28v24M30 34L10 20M30 34l20 9M30 52L15 74M30 52l16 21"/></g><g transform="translate(84 20) rotate(5 30 30)"><rect width="62" height="56" rx="7" fill="#fffdf6" stroke="#3b1505" stroke-width="3"/><circle cx="31" cy="28" r="13" fill="#ffd23f" stroke="#3b1505" stroke-width="3"/><path d="M31 7v3M31 46v3M10 28h3M49 28h3M16 13l2 2M46 13l-2 2M16 43l2-2M46 43l-2-2" stroke="#3b1505" stroke-width="4" stroke-linecap="round"/></g>')};
return {U,TH,REASON:{mimica:'Más aciertos que nadie.',mimeq:'Cuentan los aciertos de todo el equipo.',mimdos:'Jugabais juntos. ¿Lo superáis en la próxima?',mimcero:'Nadie ha acertado ninguna palabra.'}};
};
}
