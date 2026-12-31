// Diez en treinta: juego propio de dibujar diez conceptos de un tema en 30 segundos, pasando de hoja, y que los demás los adivinen.
// Primero los temas, después las reglas (mismo contrato que juegos-reglas.js) y al final las pantallas. Usa el códec de dibujos de garabato.js.
{
const R=window.JUEGOS_R,{G,range,mix,rnd}=R,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,HOJAS=10;

/* ---------- Temas ----------
   [nivel, nombre, palabras]. Tras cada palabra, separadas por /, otras respuestas que también valen. */
const NIV=[,'Fácil','Intermedio','Difícil'];
const T=[
[1,'Frutas','Plátano/banana,Manzana,Pera,Uvas/racimo de uvas,Sandía,Melón,Piña/ananás,Fresa,Cereza,Naranja,Limón,Kiwi,Coco,Aguacate,Granada,Higo,Mora/zarzamora,Melocotón/durazno,Mango,Papaya,Ciruela,Arándano'],
[1,'Verduras y hortalizas','Zanahoria,Tomate,Pimiento,Lechuga,Cebolla,Ajo,Calabaza,Brócoli/brécol,Berenjena,Pepino,Maíz/mazorca,Guisantes/vaina de guisantes,Champiñón/seta,Patata/papa,Espárrago,Coliflor,Alcachofa,Rábano,Puerro,Calabacín,Guindilla/chile/picante,Remolacha,Apio'],
[1,'Juegos y juguetes','Dado,Peonza/trompo,Cometa,Yoyó,Balón/pelota,Muñeca,Parchís,Ajedrez,Dominó,Tres en raya,Rayuela,Comba/saltar a la comba/cuerda de saltar,Oso de peluche/peluche/osito,Puzle/rompecabezas,Canicas,Dardos/diana,Bolos,Futbolín,Columpio,Tobogán,Cubo de Rubik/Rubik,Naipes/baraja/cartas,Patinete,Tren de juguete/tren'],
[1,'Animales','Gato,Perro,Pez,Elefante,Jirafa,Serpiente,Tortuga,Caracol,Mariposa,Araña,Conejo,Cerdo,Pájaro,Pulpo,León,Pato,Cangrejo,Ballena,Oso,Vaca,Ratón,Erizo,Abeja,Rana,Medusa'],
[1,'Ropa y complementos','Camiseta,Pantalón,Calcetín,Zapato,Gorra,Gafas,Bufanda,Guante,Falda,Vestido,Cinturón,Corbata,Bota,Paraguas,Bañador/biquini,Calzoncillos/bragas,Reloj,Anillo,Collar,Bolso,Mochila,Chanclas,Sombrero,Pajarita'],
[1,'Cosas de casa','Silla,Mesa,Cama,Lámpara,Puerta,Ventana,Televisión/tele,Sofá,Nevera/frigorífico,Escalera,Espejo,Llave,Váter/retrete/inodoro,Ducha,Bañera,Escoba,Bombilla,Cuadro,Percha,Vela,Lavadora,Cojín/almohada,Enchufe,Maceta'],
[1,'Comida','Pizza,Hamburguesa,Huevo frito/huevo,Helado,Tarta/pastel,Queso,Perrito caliente,Pan/barra de pan,Paella,Sopa,Rosquilla/dónut,Croissant/cruasán,Patatas fritas,Sushi,Taco,Espaguetis,Chupachups/piruleta,Galleta,Palomitas,Bocadillo/sándwich,Jamón,Tortilla,Magdalena,Tostada'],
[1,'Transportes','Coche,Bicicleta/bici,Barco,Avión,Tren,Moto,Autobús/bus,Cohete,Helicóptero,Globo aerostático/globo,Submarino,Camión,Tractor,Monopatín/skate,Velero,Ambulancia,Canoa/piragua,Trineo,Taxi,Grúa,Teleférico,Paracaídas'],
[1,'El cuerpo','Ojo,Nariz,Boca,Oreja,Mano,Pie,Diente/muela,Corazón,Lengua,Pelo,Dedo,Brazo,Pierna,Barba,Bigote,Cerebro,Rodilla,Ombligo,Calavera/cráneo,Hueso,Ceja,Uña,Estómago/barriga'],
[1,'En la playa','Sombrilla,Toalla,Castillo de arena,Ola,Cubo,Pala,Palmera,Concha,Estrella de mar,Tiburón,Sol,Isla,Gaviota,Tabla de surf/surf,Flotador,Socorrista,Gafas de bucear/gafas de buceo,Aletas,Crema solar/protector solar,Ancla,Faro,Barca,Hamaca/tumbona,Cangrejo'],
[1,'En el cole','Lápiz,Goma/goma de borrar,Tijeras,Regla,Pizarra,Libro,Cuaderno/libreta,Sacapuntas,Mochila,Pegamento,Pincel,Globo terráqueo/bola del mundo,Compás,Calculadora,Pupitre/mesa,Campana/timbre,Clip,Grapadora,Rotulador,Autobús escolar/autobús,Microscopio,Estuche,Mapa'],

[2,'Ciudades','París,Londres,Roma,Nueva York,Venecia,Pisa,El Cairo,Sídney,Río de Janeiro,Barcelona,Moscú,Ámsterdam,Atenas,Las Vegas,Tokio,Sevilla,San Francisco,Pamplona,Hollywood/Los Ángeles,Dubái,Bruselas,Valencia,Segovia,Berlín,Estambul'],
[2,'Maravillas y monumentos','Torre Eiffel/Eiffel,Pirámides de Guiza/pirámide,Gran Muralla china/muralla,Coliseo,Taj Mahal,Machu Picchu,Cristo Redentor/cristo,Estatua de la Libertad/libertad,Torre de Pisa/torre inclinada,Big Ben,Stonehenge,Partenón,Sagrada Familia,Esfinge,Petra,Chichén Itzá,Moáis/isla de Pascua,Ópera de Sídney,Alhambra,Acueducto de Segovia/acueducto,Arco del Triunfo,Puerta de Alcalá,Monte Rushmore,Atomium,Golden Gate,Faro de Alejandría,Coloso de Rodas'],
[2,'Países','Italia,Japón,Egipto,México,España,Francia,Estados Unidos/EEUU/USA,Australia,China,Brasil,Grecia,Holanda/Países Bajos,Suiza,Canadá,India,Rusia,Reino Unido/Inglaterra,Alemania,Argentina,Jamaica,Noruega,Escocia,Chile,Portugal,Turquía'],
[2,'Deportes','Fútbol,Baloncesto,Tenis,Natación,Golf,Boxeo,Esquí,Ciclismo,Surf,Voleibol,Béisbol,Tiro con arco,Halterofilia/levantar pesas/pesas,Hípica/equitación,Esgrima,Kárate/judo,Bolos,Rugby,Escalada,Waterpolo,Ping-pong/tenis de mesa,Salto de altura,Fórmula 1,Patinaje,Lanzamiento de jabalina/jabalina'],
[2,'Profesiones','Bombero,Cocinero/chef,Médico/doctor,Astronauta,Policía,Pintor,Granjero/agricultor,Peluquero,Profesor/maestro,Dentista,Fontanero,Carpintero,Cartero,Payaso,Mago,Pescador,Fotógrafo,Camarero,Jardinero,Juez,Piloto,Torero,Barrendero,Minero,Electricista'],
[2,'Instrumentos musicales','Guitarra,Piano,Batería,Violín,Flauta,Trompeta,Tambor,Arpa,Maracas,Acordeón,Saxofón/saxo,Pandereta,Triángulo,Xilófono,Castañuelas,Gaita,Armónica,Platillos,Banjo,Órgano,Trombón,Ukelele,Cajón flamenco/cajón,Cencerro'],
[2,'Cuentos y leyendas','Caperucita Roja/Caperucita,Los tres cerditos/tres cerditos,Cenicienta,Blancanieves,Pinocho,El gato con botas,Aladino/lámpara maravillosa,Peter Pan,La sirenita/sirena,El patito feo,Hansel y Gretel/casita de chocolate,Rapunzel,Alicia en el país de las maravillas/Alicia,La bella y la bestia,El ratoncito Pérez/ratón Pérez,Robin Hood,La bella durmiente,Jack y las habichuelas mágicas/habichuelas mágicas,El flautista de Hamelín/flautista,Drácula/vampiro,Los tres reyes magos/reyes magos,El hombre lobo/hombre lobo,Frankenstein'],
[2,'Herramientas y aparatos','Martillo,Sierra,Destornillador,Taladro,Llave inglesa,Hacha,Metro/cinta métrica,Alicates,Tornillo,Clavo,Microondas,Ventilador,Aspiradora,Batidora,Secador,Plancha,Tostadora,Cámara de fotos/cámara,Auriculares/cascos,Teléfono/móvil,Impresora,Mando a distancia/mando,Linterna,Carretilla'],
[2,'Fiestas y celebraciones','Navidad,Halloween,Cumpleaños,Boda,Carnaval,Nochevieja/uvas/fin de año,San Valentín,Reyes Magos,San Fermín/sanfermines/encierro,Las Fallas/fallas,Semana Santa/procesión,La Tomatina/tomatina,Feria de Abril/feria,Día de Muertos,San Juan/hoguera,Bautizo,Graduación,Oktoberfest,San Patricio,Año nuevo chino,Despedida de soltero/despedida de soltera,Sant Jordi/día del libro'],
[2,'Naturaleza y tiempo','Volcán,Arcoíris,Tornado,Rayo/relámpago,Cascada/catarata,Desierto,Montaña,Isla,Cueva,Río,Nieve/muñeco de nieve,Lluvia,Eclipse,Luna,Bosque,Terremoto,Iceberg,Géiser,Oasis,Tsunami,Acantilado,Estrella fugaz,Niebla,Glaciar,Amanecer/atardecer'],
[2,'Lugares','Hospital,Aeropuerto,Supermercado,Iglesia,Castillo,Cine,Biblioteca,Zoo/zoológico,Cárcel,Gimnasio,Piscina,Restaurante,Gasolinera,Farmacia,Museo,Circo,Granja,Parque de atracciones,Cementerio,Estadio,Peluquería,Colegio/escuela,Discoteca,Hotel'],

[3,'Películas','Titanic,Tiburón,Parque Jurásico/Jurassic Park,E.T./ET el extraterrestre,El rey león,Buscando a Nemo/Nemo,King Kong,Star Wars/La guerra de las galaxias,Spider-Man,Batman,Up,Frozen,Ratatouille,Matrix,Gladiator,Harry Potter,El señor de los anillos,Regreso al futuro,Psicosis,Náufrago,Avatar,Solo en casa,Cazafantasmas,Forrest Gump,Toy Story,El exorcista,Indiana Jones,Tiempos modernos'],
[3,'Emociones y estados','Alegría/felicidad,Tristeza/pena,Miedo/terror,Enfado/ira/rabia,Amor,Sorpresa,Vergüenza,Celos,Aburrimiento,Nervios/ansiedad,Sueño/cansancio,Hambre,Asco,Envidia,Orgullo,Soledad,Calma/paz/tranquilidad,Estrés,Culpa,Nostalgia,Esperanza,Confusión/duda,Locura,Dolor'],
[3,'Ideas abstractas','Tiempo,Libertad,Justicia,Muerte,Suerte,Amistad,Dinero/riqueza,Guerra,Paz,Silencio,Futuro,Fuerza,Infinito,Democracia/votar,Belleza,Verdad,Mentira,Inteligencia,Velocidad,Familia,Secreto,Memoria,Éxito,Caos,Equilibrio,Evolución,Traición'],
[3,'Dichos y expresiones','Estar en las nubes,Tirar la toalla,Ser pan comido/pan comido,Meter la pata,Llover a cántaros,Costar un ojo de la cara/ojo de la cara,Tomar el pelo,Matar dos pájaros de un tiro/dos pájaros de un tiro,Perro ladrador poco mordedor/perro ladrador,Dar calabazas,Ponerse las botas,Pedir peras al olmo/peras al olmo,Tener mariposas en el estómago/mariposas en el estómago,Buscar una aguja en un pajar/aguja en un pajar,Estar como una cabra,Tener la cabeza cuadrada/cabeza cuadrada,Romper el hielo,Caer como moscas,Dormir como un tronco/dormir como un lirón,Tragarse un sapo,A caballo regalado no le mires el dentado/a caballo regalado,La gota que colma el vaso/gota que colma el vaso,Tener pájaros en la cabeza/pájaros en la cabeza,Marear la perdiz,Ahogarse en un vaso de agua'],
[3,'Mitología y seres fantásticos','Medusa,Minotauro,Caballo de Troya,Zeus,Poseidón/Neptuno,Ícaro,Cupido/Eros,Pegaso,Cíclope/Polifemo,Hércules/Heracles,Thor,Unicornio,Dragón,Centauro,Sirena,Atlas,Cerbero/Cancerbero,Anubis,Caja de Pandora/Pandora,Kraken,Yeti,Ave fénix/fénix,Sísifo,Laberinto,Rómulo y Remo,Rey Midas/Midas'],
[3,'Ciencia','Gravedad,Átomo,ADN,Agujero negro,Big Bang,Fotosíntesis,Imán/magnetismo,Virus,Vacuna,Electricidad,Célula,Sistema solar,Telescopio,Esqueleto,Fósil,Gen/genética/genes,Clonación/clon,Radiactividad,Tabla periódica,Bacteria,Ciclo del agua,Robot,Energía solar/panel solar,Teoría de la relatividad/relatividad,Efecto invernadero,Neurona'],
[3,'Momentos de la historia','La llegada a la Luna/hombre en la Luna/alunizaje,Descubrimiento de América/Colón,Revolución francesa/guillotina,Caída del Muro de Berlín/muro de Berlín,Extinción de los dinosaurios,Descubrimiento del fuego/fuego,Invención de la rueda/rueda,Hundimiento del Titanic/Titanic,Bomba atómica/Hiroshima,Construcción de las pirámides/pirámides,Asesinato de Julio César/Julio César,Peste negra/peste,Las Cruzadas/cruzadas,Fiebre del oro,Erupción de Pompeya/Pompeya,Invención de la imprenta/imprenta,Revolución industrial,Primeros Juegos Olímpicos/juegos olímpicos,Vuelta al mundo/Magallanes/Elcano,Pandemia de covid/covid/coronavirus/pandemia,Desembarco de Normandía/Normandía,Primer vuelo en avión/hermanos Wright,Pinturas de Altamira/pinturas rupestres/Altamira'],
[3,'Obras de arte','La Gioconda/Mona Lisa,El grito,Los girasoles,La noche estrellada,Guernica,Las meninas,La última cena,La creación de Adán,El nacimiento de Venus,David de Miguel Ángel/David,La persistencia de la memoria/relojes blandos,El beso,El pensador,Venus de Milo,La joven de la perla,Los fusilamientos del tres de mayo/fusilamientos/tres de mayo,La gran ola de Kanagawa/gran ola,Latas de sopa Campbell/sopa Campbell/latas Campbell,Saturno devorando a su hijo/Saturno,El hijo del hombre/hombre de la manzana,Nenúfares,El jardín de las delicias,Discóbolo,Composición con rojo amarillo y azul/Mondrian'],
[3,'Acciones y situaciones','Llegar tarde,Hacer la mudanza/mudanza,Atasco,Perder el avión,Suspender un examen,Quedarse dormido,Ligar,Hacer cola,Pinchar una rueda/pinchazo,Quedarse sin batería/sin batería,Tener resaca/resaca,Roncar,Pedir un deseo,Estornudar,Robar un banco/atraco,Hacer la compra,Pasar la aspiradora/aspirar,Copiar en un examen/copiar,Quemarse con el sol/quemadura,Cambiar un pañal/pañal,Cortar la luz/apagón,Hacerse un selfi/selfi/selfie,Perder las llaves,Tropezar']
].map(([n,t,p])=>({n,t,p:p.split(',').map(x=>x.split('/'))}));

/* ---------- Respuestas ---------- */
const VACIA=new Set('el la los las un una unos unas de del al a en y con lo'.split(' '));
const toks=x=>{const l=String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,x=>x==='.'?'':' ').split(' ').filter(Boolean),m=l.filter(t=>!VACIA.has(t));return (m.length?m:l).map(t=>t.length>3?t.replace(/s$/,''):t)};
function lev(a,b){if(Math.abs(a.length-b.length)>2)return 9;let p=range(b.length+1,i=>i);for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q}return p[b.length]}
const cerca=(a,b)=>lev(a,b)<=(b.length<5?0:b.length<9?1:2);
const TOK=T.map(c=>c.p.map(v=>v.map(toks)));
function acierta(c,w,x){ // admite faltas pequeñas y palabras de más, salvo que sea justo otra palabra del tema
  const a=toks(x),j=a.join('');if(!j)return false;const es=v=>v.join('')===j;
  if(TOK[c][w].some(es))return true;if(TOK[c].some(l=>l.some(es)))return false;
  return TOK[c][w].some(v=>v.every(t=>a.some(y=>cerca(y,t)))||cerca(j,v.join('')))}
// Las respuestas viajan solo con letras, cifras y guiones: la sala no deja pasar otra cosa.
const RARA='áaéeíióoúuüwñnçc',DE=Object.fromEntries(range(8,i=>[RARA[2*i],'-'+RARA[2*i+1]])),A=Object.fromEntries(range(8,i=>[RARA[2*i+1],RARA[2*i]]));
const enc=x=>[...String(x??'').slice(0,200).normalize('NFC').toLowerCase().replace(/[^a-z0-9áéíóúüñç]+/g,' ').trim()].slice(0,40).map(c=>c===' '?'_':DE[c]||c).join('');
const dec=x=>String(x??'').replace(/-(.)/g,(_,c)=>A[c]||'').replace(/_/g,' ');

/* ---------- Reglas ----------
   ph: el (elige tema), di (dibuja), ad (los demás escriben; en sala), vo (en voz alta; en un solo móvil), rv (se descubre) y fin.
   w: las diez palabras; h: qué hojas tienen dibujo; g[i]: respuestas; ok[i]: cuáles valen. Los dibujos viajan aparte. */
const artista=s=>s.t%s.np,hojas=s=>range(HOJAS,i=>i).filter(i=>s.h[i]==='1'),CERO='0'.repeat(HOJAS),pon=(x,i,v)=>x.slice(0,i)+v+x.slice(i+1);
const gana=(s,i)=>{const v=T[s.c]?.n||0,k=i===artista(s)?hojas(s).filter(p=>s.ok.some(o=>o[p]==='1')).length:hojas(s).filter(p=>s.ok[i][p]==='1').length;return k*v};
function reparte(s){ // tres temas para elegir, sin repetir los ya jugados mientras queden
  const de=n=>{const l=T.map((_,i)=>i).filter(i=>T[i].n===n),q=l.filter(i=>!s.us.includes(i));return mix(q.length?q:l)};
  if(s.nv){let l=de(s.nv);if(l.length<3)l=[...l,...mix(T.map((_,i)=>i).filter(i=>T[i].n===s.nv&&!l.includes(i)))];s.op=l.slice(0,3)}else s.op=[1,2,3].map(n=>de(n)[0]);
  s.ph='el';s.c=-1;s.w=[];s.h=CERO;s.g=range(s.np,()=>[]);s.ok=range(s.np,()=>CERO);s.p=0;s.n=''}
G.bloc={min:2,max:12,hidden:1,any:s=>s.ph==='ad',opts:[
    {k:'nv',l:'Dificultad',o:[[0,'De todo','Cada vez eliges entre un tema fácil, uno intermedio y uno difícil.'],[1,'Fácil','Frutas, verduras, juegos, animales… Cada acierto vale 1 punto.'],[2,'Intermedio','Ciudades, maravillas del mundo, profesiones… Cada acierto vale 2 puntos.'],[3,'Difícil','Películas, dichos, emociones, ideas abstractas… Cada acierto vale 3 puntos.']],d:0},
    {k:'sg',l:'Tiempo para los diez dibujos',o:[[30,'30 segundos'],[45,'45 segundos'],[60,'1 minuto']],d:30},
    {k:'vu',l:'Veces que dibuja cada uno',o:[[1,'Una'],[2,'Dos'],[3,'Tres']],d:1}],
  init(np,cfg,local){const s={np,nv:cfg.nv,sg:cfg.sg,nt:np*cfg.vu,id:rnd(1e9),lo:local?1:0,t:0,us:[],sc:range(np,()=>0)};reparte(s);return s},
  can:(s,i)=>s.ph==='ad'?i!==artista(s)&&!s.g[i].length:s.ph!=='fin'&&i===artista(s),
  act(s,i,a){
    if(s.ph==='el'){if(a.t!=='c'||!int(a.v,0,2))return 0;s.c=s.op[a.v];s.us.push(s.c);s.w=mix(range(T[s.c].p.length,j=>j)).slice(0,HOJAS);s.ph='di';return 1}
    if(s.ph==='di'){if(a.t!=='e'||typeof a.h!=='string'||!/^[01]{10}$/.test(a.h))return 0;s.h=a.h;s.ph=a.h===CERO?'rv':s.lo?'vo':'ad';return 1}
    if(s.ph==='ad'){
      if(a.t!=='g'||!Array.isArray(a.v)||a.v.length>HOJAS)return 0;
      s.g[i]=range(HOJAS,p=>s.h[p]==='1'&&typeof a.v[p]==='string'&&/^[\w-]{1,80}$/.test(a.v[p])?enc(dec(a.v[p])):'');
      s.ok[i]=s.g[i].map((x,p)=>x&&acierta(s.c,s.w[p],dec(x))?'1':'0').join('');
      if(s.g.some((g,j)=>j!==artista(s)&&!g.length))return 2;s.ph='rv';return 1}
    if(s.ph==='vo'){
      if(a.t!=='q'||!int(a.v,-1,s.np-1)||a.v===artista(s))return 0;const l=hojas(s),p=l[s.p];if(a.v>=0)s.ok[a.v]=pon(s.ok[a.v],p,'1');s.n=`${p}.${a.v}`;if(++s.p>=l.length)s.ph='rv';return 1}
    if(s.ph!=='rv')return 0;
    if(a.t==='ok'){if(!int(a.i,0,s.np-1)||a.i===artista(s)||!int(a.p,0,HOJAS-1)||s.h[a.p]!=='1'||!int(a.v,0,1)||!s.lo&&!s.g[a.i][a.p])return 0;s.ok[a.i]=pon(s.ok[a.i],a.p,String(a.v));return 1}
    if(a.t!=='next')return 0;
    range(s.np,j=>j).map(j=>gana(s,j)).forEach((v,j)=>s.sc[j]+=v);
    if(s.t<s.nt-1){s.t++;reparte(s)}else s.ph='fin';return 1},
  auto:s=>s.ph==='el'?{t:'c',v:0}:s.ph==='di'?{t:'e',h:CERO}:s.ph==='ad'?{t:'g',v:[]}:s.ph==='vo'?{t:'q',v:-1}:{t:'next'},
  over(s){if(s.ph!=='fin')return null;const m=Math.max(...s.sc);return {w:m?range(s.np,i=>i).filter(i=>s.sc[i]===m):[],r:'bloc'}}};
R.bloc={T,toks,acierta,enc,dec,artista,hojas,gana,HOJAS};

/* ---------- Pantallas ---------- */
window.BLOC=({R,esc,range,PCOL,th,pl})=>{
const $=id=>document.getElementById(id),calm=matchMedia('(prefers-reduced-motion:reduce)');
const {encD,decD,thin}=R.gar,W=800,H=600,TOPE=20000,ADIVINA=100,TROZO=7000,SS='jgBloc:';
// Los números de color son los de Garabato escacharrado, que usa el mismo formato de dibujo
const COL={2:['Negro','#111111'],5:['Rojo','#d62828'],7:['Naranja','#f77f00'],8:['Amarillo','#ffc400'],10:['Verde','#2a9d4a'],13:['Azul','#1d6fd1'],19:['Rosa','#ff8fb0'],20:['Marrón','#7a4a24']};
const palabra=(s,p)=>T[s.c].p[s.w[p]][0],llave=(s,t=s.t)=>`${s.id}.${t}`;
function trazo(x,o){const p=o.p;x.strokeStyle=x.fillStyle=COL[o.c]?.[1]||'#111';x.lineWidth=11;x.lineCap=x.lineJoin='round';x.beginPath();
  if(p.length===2){x.arc(p[0],p[1],7,0,7);x.fill();return}x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()}
function pinta(cv,ops){const x=cv.getContext('2d');x.setTransform(cv.width/W,0,0,cv.width/W,0,0);x.fillStyle='#fff';x.fillRect(0,0,W,H);(ops||[]).forEach(o=>trazo(x,o))}

/* Los diez dibujos de un turno viajan juntos. Quien dibuja los envía a la sala en trozos; si a alguien le faltan, los pide. */
const CA=new Map();
const okP=e=>{const l=e?.d;if(!Array.isArray(l)||l.length!==HOJAS)return null;const o=l.map(d=>d===''?[]:decD(d));return o.every((v,i)=>v&&(l[i]===''||v.length&&v.every(q=>q.k==='P')))?{d:l,o}:null};
const lee=k=>{try{return JSON.parse(sessionStorage.getItem(SS+k))}catch(e){return null}};
const escribe=(k,v)=>{try{for(const x of Object.keys(sessionStorage))if(x.startsWith(SS)&&x!==SS+k)sessionStorage.removeItem(x);sessionStorage.setItem(SS+k,JSON.stringify(v))}catch(e){}};
const saca=k=>{if(!CA.has(k)){const v=lee(k),e=v?.fin?okP(v):null;if(e)CA.set(k,e)}return CA.get(k)};
const guarda=(k,e)=>{if(CA.size>30)CA.clear();CA.set(k,e);escribe(k,{fin:1,d:e.d})};
function manda(g,k){const e=saca(k),J=g.bloc,n=Date.now();if(!e||!g.big||n-J.env<1200)return;J.env=n;const t=JSON.stringify({d:e.d}),c=Math.ceil(t.length/TROZO);for(let i=0;i<c;i++)g.big({b:k,n:i,c,d:t.slice(i*TROZO,(i+1)*TROZO)})}
function recibe(g,quien,host,m){
  const J=g.bloc,s=g.S?.s;if(!s||g.S.g!=='bloc'||!m||typeof m!=='object')return;const k=llave(s),art=g.S.st[artista(s)];
  if(m.q===k){if(J.pid===art||m.v>2&&g.host||m.v>5)manda(g,k);return}
  if(m.b!==k||s.ph==='el'||!int(m.c,1,4)||!int(m.n,0,m.c-1)||typeof m.d!=='string'||m.d.length>TROZO||saca(k)||quien!==art&&!host&&J.v<6)return;
  if(J.pk!==k){J.pk=k;J.par={}}const p=J.par[quien]?.c===m.c?J.par[quien]:J.par[quien]={c:m.c,l:[]};p.l[m.n]=m.d;if(range(m.c,i=>p.l[i]).some(x=>x===undefined))return;
  delete J.par[quien];let e=null;try{e=okP(JSON.parse(p.l.join('')))}catch(x){}if(e){guarda(k,e);J.again?.()}}
function motor(c,E){ // un reloj por partida: pide los dibujos que faltan y, en quien lleva la sala, cierra lo que se agota
  const g=c.g;let J=g.bloc;
  if(!J||J.E!==E||J.id!==c.s.id){
    if(J)clearInterval(J.iv);
    J=g.bloc={E,id:c.s.id,pid:c.me>=0?g.S.st[c.me]:'',env:0,par:{},v:0,u:0,t0:Date.now(),fk:'',tick:null};
    g.onBig=(q,h,m)=>{if(g.bloc===J)recibe(g,q,h,m)};
    J.iv=setInterval(()=>{
      if(!E.isConnected||g.bloc!==J)return clearInterval(J.iv);const n=Date.now(),S=g.S,s=S?.s;J.tick?.();if(!s||S.ph!=='play')return;
      if('ad rv'.includes(s.ph)&&s.h!==CERO&&!saca(llave(s))&&n-J.u>1300&&J.v<25){J.u=n;J.v++;g.big?.({q:llave(s),v:J.v});if(J.v===25)J.again?.()}
      if(g.host&&g.mode!=='local'){const d=s.ph==='di'?s.sg+15:s.ph==='ad'?ADIVINA+20:0;
        if(d&&n-J.t0>d*1000){J.t0=n;const k=S.k;range(s.np,i=>i).filter(i=>G.bloc.can(s,i)).forEach(i=>g.host.act(S.st[i],{...G.bloc.auto(s),k}))}}},200)}
  const f=`${c.s.ph}${c.s.t}`;if(J.fk!==f){J.fk=f;J.t0=Date.now();J.v=0}
  J.again=c.again;J.tick=null;return J}
const reloj=(N,l,d)=>{const x=Math.ceil(l),e=N.querySelector('.bl-t');e.textContent=x>59?`${Math.floor(x/60)}:${String(x%60).padStart(2,'0')}`:x;N.classList.toggle('ya',l<=(d>60?15:7));N.querySelector('.bl-b i').style.width=l/d*100+'%'};
const cabeza=(t,x='')=>`<div class="bl-top"><span>${t}</span><b class="bl-t" role="timer"></b></div><div class="bl-b"><i></i></div>${x}`;

/* Dibujar: diez hojas seguidas con el mismo reloj. Una hoja en blanco se guarda para el final. */
function dibuja(E,c,J){
  const {s,ui}=c,k=llave(s);
  if(ui.node&&ui.node===E.firstChild)return void(J.tick=ui.tick);
  const fin=e=>{manda(c.g,k);c.send({t:'e',h:e.d.map(d=>d?1:0).join('')})},ya=saca(k);
  if(ya){E.innerHTML='<p class="bl-w">Enviando tus dibujos…</p>';setTimeout(()=>{if(E.isConnected&&c.g.S.s.ph==='di')fin(ya)});return}
  let v=lee(k);if(!v||!Array.isArray(v.d)||v.d.length!==HOJAS||!okP(v)||!Array.isArray(v.q)||!v.q.length)v={t0:Date.now()+3000,d:Array(HOJAS).fill(''),q:range(HOJAS,i=>i)};
  const {d,q}=v,vista=new Set(range(HOJAS,i=>i).filter(i=>i<q[0]||d[i]));escribe(k,v);
  E.innerHTML=`<div class="bl">${cabeza(`${esc(T[s.c].t)}`)}<div class="bl-pal" id="bl-pal" aria-live="polite"></div>
    <div class="bl-h"><canvas width="${W}" height="${H}" role="img" aria-label="Hoja para dibujar"></canvas><span class="bl-3" id="bl-3"></span></div>
    <div class="bl-co" role="group" aria-label="Colores">${Object.entries(COL).map(([i,[n,x]])=>`<button data-c="${i}" style="--c:${x}" aria-label="${n}" aria-pressed="${i==='2'}"></button>`).join('')}</div>
    <div class="bl-ac"><button class="mj-btn alt" id="bl-un">Deshacer</button><button class="mj-btn" id="bl-nx"></button></div>
    <div class="bl-ho" aria-hidden="true">${range(HOJAS,()=>'<i></i>').join('')}</div></div>`;
  const N=E.firstChild,cv=N.querySelector('canvas'),x=cv.getContext('2d'),NX=$('bl-nx');let ops=[],cur=null,pid=null,col=2,len=d.join('').length,listo=false,cerrado=false;
  const marca=()=>{$('bl-un').disabled=!listo||!ops.length;NX.disabled=!listo;NX.textContent=q.length>1?ops.length?'Pasar hoja':'Dejar para luego':'Terminar';
    N.querySelectorAll('.bl-ho i').forEach((e,i)=>e.className=i===q[0]?'on':d[i]?'si':'')};
  const suelta=()=>{if(!cur)return;const o=cur;cur=null;pid=null;o.p=thin(o.p);const n=encD([o]).length;if(len+n<=TOPE){len+=n;ops.push(o)}pinta(cv,ops);marca()};
  const hoja=()=>{ops=[];pinta(cv);const w=palabra(s,q[0]),P=$('bl-pal');P.textContent=listo?w:'¿Preparado?';P.classList.toggle('lg',w.length>22);marca();
    if(listo&&!calm.matches)cv.animate([{transform:'translateX(18%) rotate(2deg)',opacity:.4},{transform:'none',opacity:1}],{duration:130})};
  const acaba=()=>{if(cerrado)return;suelta();cerrado=true;if(ops.length)d[q[0]]=encD(ops);const e=okP({d})||okP({d:Array(HOJAS).fill('')});guarda(k,e);ui.node=null;J.tick=null;fin(e)};
  const pasa=()=>{suelta();const i=q.shift();if(ops.length)d[i]=encD(ops);else if(q.length)q.push(i);if(!q.length)return q.push(i),acaba();escribe(k,v);hoja()};
  const at=e=>{const r=cv.getBoundingClientRect();return [Math.max(0,Math.min(W-1,Math.round((e.clientX-r.left)*W/r.width))),Math.max(0,Math.min(H-1,Math.round((e.clientY-r.top)*H/r.height)))]};
  cv.addEventListener('pointerdown',e=>{if(cur||!listo||cerrado||e.button>0)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}pid=e.pointerId;cur={k:'P',c:col,s:1,p:at(e)};trazo(x,cur)});
  cv.addEventListener('pointermove',e=>{if(!cur||e.pointerId!==pid)return;const p=cur.p;
    for(const v of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const [a,b]=at(v),n=p.length;if(n>=4000||Math.abs(p[n-2]-a)+Math.abs(p[n-1]-b)<3)continue;p.push(a,b);trazo(x,{c:cur.c,p:p.slice(-4)})}});
  for(const t of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(t,e=>{if(e.pointerId===pid)suelta()});
  N.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{col=+b.dataset.c;N.querySelectorAll('[data-c]').forEach(z=>z.setAttribute('aria-pressed',z===b))});
  $('bl-un').onclick=()=>{suelta();const o=ops.pop();if(o)len-=encD([o]).length;pinta(cv,ops);marca()};NX.onclick=()=>{if(listo&&!cerrado)pasa()};
  ui.node=N;ui.tick=()=>{if(!N.isConnected||cerrado)return;const n=Date.now(),f=v.t0-n;
    if(f>0){$('bl-3').textContent=Math.ceil(f/1000);reloj(N,s.sg,s.sg);return}
    if(!listo){listo=true;$('bl-3').remove();hoja()}
    const l=Math.max(0,s.sg-(n-v.t0)/1000);reloj(N,l,s.sg);if(!l)acaba()};
  J.tick=ui.tick;hoja();ui.tick()}

/* Adivinar: una hoja grande cada vez; el campo de texto es siempre el mismo para que no se cierre el teclado. */
function visor(E,s,o,{escribe:ed,palabras,cab='',pie=''}){
  const L=hojas(s),v={};let j=0;
  E.innerHTML=`<div class="bl">${cab}<div class="bl-h"><canvas width="${W}" height="${H}" role="img"></canvas></div>${palabras?'<p class="bl-pal" id="bl-pal"></p>':''}
    ${ed?`<form class="bl-f" id="bl-f"><input class="mj-in" id="bl-i" maxlength="40" autocomplete="off" autocapitalize="off" enterkeyhint="next" aria-label="¿Qué es?" placeholder="¿Qué es?"><button class="mj-btn">Siguiente</button></form>`:''}
    <div class="bl-mi" role="group" aria-label="Dibujos">${L.map((p,i)=>`<button data-j="${i}" aria-label="Dibujo ${i+1}"><canvas width="160" height="120"></canvas></button>`).join('')}</div>${pie}</div>`;
  const N=E.firstChild,cv=N.querySelector('.bl-h canvas'),I=$('bl-i');N.querySelectorAll('.bl-mi canvas').forEach((m,i)=>pinta(m,o[L[i]]));
  const ve=i=>{j=i;pinta(cv,o[L[j]]);cv.setAttribute('aria-label',`Dibujo ${j+1} de ${L.length}`);if(I)I.value=v[L[j]]||'';if(palabras)$('bl-pal').textContent=palabra(s,L[j]);
    N.querySelectorAll('[data-j]').forEach((b,n)=>{b.setAttribute('aria-pressed',n===j);b.classList.toggle('si',!!v[L[n]]?.trim())})};
  N.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>ve(+b.dataset.j));
  if(I){I.oninput=()=>{v[L[j]]=I.value;N.querySelectorAll('[data-j]')[j].classList.toggle('si',!!I.value.trim())};
    $('bl-f').onsubmit=e=>{e.preventDefault();const n=range(L.length,i=>(j+1+i)%L.length).find(i=>!v[L[i]]?.trim());ve(n??(j+1)%L.length);I.focus({preventScroll:true})};
    if(matchMedia('(pointer:fine)').matches)I.focus({preventScroll:true})}
  ve(0);return {N,v}}
const faltan=c=>{const {s}=c,f=range(s.np,i=>i).filter(i=>i!==artista(s)&&!s.g[i].length&&!(i===c.me&&c.ui.sent));return f.length>3?`Faltan ${f.length} personas.`:f.length?`Falta${f.length>1?'n':''} ${esc(f.map(c.n).join(', ').replace(/, ([^,]*)$/,' y $1'))}.`:''};
function adivina(E,c,J){
  const {s,ui,me}=c,k=llave(s),e=saca(k),juega=me>=0&&me!==artista(s);
  if(!e&&!(J.v>=25)){E.innerHTML='<p class="bl-w">Recibiendo los dibujos…</p>';return}
  const o=e?e.o:Array(HOJAS).fill([]),manda1=()=>c.send({t:'g',v:ui.v});
  if(juega&&!s.g[me].length&&!ui.sent){
    if(ui.v){E.innerHTML='<p class="bl-w">Enviando tus respuestas…</p>';setTimeout(()=>{if(E.isConnected&&c.g.S.s.ph==='ad')manda1()});return}
    if(ui.node&&ui.node===E.firstChild)return void(J.tick=ui.tick);
    const t0=Date.now(),{N,v}=visor(E,s,o,{escribe:1,cab:cabeza(`Tema: <b>${esc(T[s.c].t)}</b>`),pie:'<button class="mj-btn big2" id="bl-ok">Entregar mis respuestas</button>'});
    const da=()=>{if(ui.v)return;ui.v=range(HOJAS,p=>enc(v[p]));ui.node=null;J.tick=null;c.send({t:'g',v:ui.v})},B=$('bl-ok');
    B.onclick=()=>{const n=hojas(s).filter(p=>!v[p]?.trim()).length;if(!n||B.dataset.y)return da();B.dataset.y=1;B.textContent=`Te ${n===1?'falta 1':'faltan '+n}. Entregar igualmente`};
    ui.node=N;ui.tick=()=>{if(!N.isConnected)return;const l=Math.max(0,ADIVINA-(Date.now()-t0)/1000);reloj(N,l,ADIVINA);if(!l)da()};J.tick=ui.tick;ui.tick();return}
  // Quien ha dibujado, quien ya ha entregado y quien mira
  let N=E.querySelector('.bl.mira');if(!N){N=visor(E,s,o,{palabras:me===artista(s),cab:'<p class="bl-w2" id="bl-fa"></p>'}).N;N.classList.add('mira')}
  $('bl-fa').innerHTML=`${me===artista(s)?'Los demás están adivinando tus dibujos.':juega?'¡Entregado!':'Están adivinando.'} ${faltan(c)}`}

/* En un solo móvil se dice en voz alta y se apunta quién lo ha sacado. */
function voz(E,c){
  const {s}=c,L=hojas(s),p=L[s.p],a=artista(s);
  E.innerHTML=`<div class="bl"><div class="bl-top"><span>Tema: <b>${esc(T[s.c].t)}</b></span><span>${s.p+1} de ${L.length}</span></div><div class="bl-h"><canvas width="${W}" height="${H}" role="img" aria-label="Dibujo ${s.p+1}"></canvas></div>
    <button class="mj-btn alt bl-se" id="bl-se">Enseñar la palabra</button><p class="bl-q">¿Quién lo ha sacado?</p><div class="bl-qu">${range(s.np,i=>i).filter(i=>i!==a).map(i=>`<button class="mj-btn" data-q="${i}" style="background:${PCOL[i]}">${esc(c.n(i))}</button>`).join('')}<button class="mj-btn alt" data-q="-1">Nadie</button></div></div>`;
  pinta(E.querySelector('canvas'),saca(llave(s))?.o[p]);$('bl-se').onclick=()=>{const b=$('bl-se'),q=document.createElement('p');q.className='bl-pal';q.textContent=palabra(s,p);b.replaceWith(q)};
  E.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>c.send({t:'q',v:+b.dataset.q}))}

function descubre(E,c,J){
  const {s}=c,e=saca(llave(s)),L=hojas(s),a=artista(s),no=range(HOJAS,i=>i).filter(p=>!L.includes(p)),edita=c.can;
  const ficha=(i,p)=>{const x=s.g[i][p],b=s.ok[i][p]==='1';if(!x&&!s.lo)return '';const t=`<i style="background:${PCOL[i]}"></i><span>${esc(s.lo?c.n(i):dec(x))}${s.lo?'':`<small>${esc(c.n(i))}</small>`}</span><b aria-label="${b?'Acierto':'Fallo'}">${b?'✓':'✗'}</b>`;
    return edita?`<button class="bl-fi ${b?'si':''}" data-i="${i}" data-p="${p}" aria-pressed="${b}">${t}</button>`:`<span class="bl-fi ${b?'si':''}">${t}</span>`};
  E.innerHTML=`<div class="bl"><p class="bl-w2">Tema: <b>${esc(T[s.c].t)}</b>. ${L.length?`${esc(c.n(a))} ha hecho ${pl(L.length,'dibujo','dibujos')}.`:`${esc(c.n(a))} no ha llegado a dibujar nada.`}${edita&&L.length?` ${s.lo?'Toca un nombre para corregir quién acertó.':'Si una respuesta vale aunque esté escrita de otra manera, tócala para darla por buena.'}`:''}</p>
    <div class="bl-gr">${L.map(p=>`<article><canvas width="400" height="300" role="img" aria-label="Dibujo de ${esc(palabra(s,p))}"></canvas><h3>${esc(palabra(s,p))}</h3>${range(s.np,i=>i).filter(i=>i!==a).map(i=>ficha(i,p)).join('')||'<p>Nadie ha respondido</p>'}</article>`).join('')}</div>
    ${no.length?`<p class="bl-w2">Sin dibujar: ${esc(no.map(p=>palabra(s,p)).join(', '))}.</p>`:''}</div>`;
  E.querySelectorAll('article canvas').forEach((cv,i)=>pinta(cv,e?.o[L[i]]));
  E.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>c.send({t:'ok',i:+b.dataset.i,p:+b.dataset.p,v:b.getAttribute('aria-pressed')==='true'?0:1}));
  if(edita){c.panel.innerHTML=`<div class="bl-go"><button class="mj-btn big2" id="bl-sg">${s.t<s.nt-1?`Siguiente: dibuja ${esc(c.n((s.t+1)%s.np))}`:'Ver quién gana'}</button></div>`;$('bl-sg').onclick=()=>c.send({t:'next'})}}

const U={bloc:{n:'Diez en treinta',grupo:1,time:'10 a 20 min',d:'Dibuja diez cosas en 30 segundos, pasando de hoja. Luego los demás tienen que sacarlas.',col:(s,i)=>PCOL[i],
  hl:(s,i)=>G.bloc.can(s,i),eye:s=>s.t,lock:s=>s.ph==='el',
  rules:['Por turnos, uno dibuja y los demás adivinan. Quien dibuja elige un <b>tema</b>: fácil, intermedio o difícil.','Tienes <b>30 segundos en total para diez dibujos</b>. Cuando acabes uno, <b>pasa de hoja</b> y sale la siguiente palabra. Si una se te resiste, déjala para luego.','Al terminar los diez, o cuando se acaba el tiempo, los demás ven los dibujos <b>sabiendo el tema</b> y dicen qué es cada uno. No valen letras ni números.','<b>En una sala</b>, cada uno escribe sus respuestas en su móvil. Las faltas pequeñas no importan, y quien ha dibujado puede dar por buena una respuesta parecida.','<b>En un solo móvil</b>, se dicen en voz alta y quien ha dibujado apunta quién lo saca primero.','Cada acierto vale <b>1, 2 o 3 puntos</b> según la dificultad del tema. Quien dibuja suma lo mismo por cada dibujo que saque al menos una persona.'],
  stat:(s,i)=>`${pl(s.sc[i],'punto','puntos')}${s.ph==='rv'&&gana(s,i)?` · +${gana(s,i)}`:s.ph==='ad'?i===artista(s)?' · ha dibujado':s.g[i].length?' · listo':' · adivinando':s.ph==='di'&&i===artista(s)?' · dibujando':''}`,
  who:(s,c)=>c.end?'':s.ph==='rv'?'¿Qué era cada cosa?':s.ph==='vo'?'¿Qué es esto?':s.ph==='ad'?c.me===artista(s)?'A ver si lo sacan':'¿Qué ha dibujado?':c.me===artista(s)&&!s.lo?'Te toca dibujar':`Dibuja ${c.n(artista(s))}`,
  note:(s,c)=>{if(s.ph!=='vo'||!s.n)return '';const [p,q]=s.n.split('.');return `Era: ${palabra(s,+p)}. ${+q>=0?`Lo saca ${c.n(+q)}.`:'No lo saca nadie.'}`},
  hint:c=>({el:'Elige el tema. Empiezas a los tres segundos.',di:'Diez dibujos. ¡Rápido!',vo:c.s.n?'':'Enseña la pantalla a los demás: lo dicen en voz alta.'})[c.s.ph]||'',
  paint(E,c){
    const {s}=c,J=motor(c,E),a=artista(s);
    if(c.end||s.ph==='rv')return descubre(E,c,J);
    if(s.ph==='ad')return adivina(E,c,J);if(s.ph==='vo')return voz(E,c);
    if(!c.can){
      if(c.me===a){E.innerHTML='<p class="bl-w">Un momento…</p>';return}
      E.innerHTML=`<div class="bl-w"><svg viewBox="0 0 80 70" width="110" aria-hidden="true"><rect x="8" y="10" width="64" height="52" rx="6" fill="#fffdf6" stroke="#17302c" stroke-width="3"/><path d="M20 5v11M34 5v11M48 5v11M62 5v11" stroke="#17302c" stroke-width="3" stroke-linecap="round"/><path class="ga-gb" d="M18 50C22 24 32 24 31 40S42 54 46 34 58 26 60 44" fill="none" stroke="#e0457b" stroke-width="4.500" stroke-linecap="round" pathLength="100"/></svg><p>${s.ph==='el'?`${esc(c.n(a))} está eligiendo tema.`:`${esc(c.n(a))} está dibujando diez cosas de:`}</p>${s.ph==='di'?`<p class="bl-pal">${esc(T[s.c].t)}</p><p>Prepárate para adivinarlas.</p>`:''}</div>`;return}
    if(s.ph==='di')return dibuja(E,c,J);
    E.innerHTML=`<div class="bl-el">${s.op.map((t,v)=>`<button data-v="${v}" class="n${T[t].n}"><small>${NIV[T[t].n]} · ${pl(T[t].n,'punto','puntos')} por acierto</small><b>${esc(T[t].t)}</b></button>`).join('')}</div>`;
    E.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>c.send({t:'c',v:+b.dataset.v}))}}};
const hj=(x,y,r,d)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect width="54" height="46" rx="4" fill="#fffdf6" stroke="#17302c" stroke-width="2.500"/><path d="M10-4v8M22-4v8M34-4v8M46-4v8" stroke="#17302c" stroke-width="2.500" stroke-linecap="round"/>${d}</g>`;
const TH={bloc:th('#c2476b',hj(12,42,-9,'<path d="M14 18c4 16 22 18 30 4-8 5-20 4-30-4z" fill="#ffc400" stroke="#17302c" stroke-width="2"/>')+hj(92,36,8,'<path d="M15 25l12-12 12 12M18 23v15h18V23M25 38v-8h5v8" fill="none" stroke="#1d6fd1" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>')+hj(52,30,-1,'<path d="M27 38C8 26 13 13 21 14c4 0 6 4 6 6 0-2 2-6 6-6 8-1 13 12-6 24z" fill="#d62828"/>')+'<circle cx="80" cy="17" r="12" fill="#ffd23f" stroke="#17302c" stroke-width="2.500"/><text x="80" y="22" text-anchor="middle" font-size="14" font-weight="800" fill="#17302c" font-family="Nunito Sans,sans-serif">30</text>')};
return {U,TH,REASON:{bloc:'Quien más puntos ha juntado entre dibujar y adivinar.'}};
};
}
