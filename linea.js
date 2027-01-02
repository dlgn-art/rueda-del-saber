// La línea del arte: cada jugador ordena obras de arte por fecha en su propia línea temporal.
// Primero las obras, después las reglas y al final la pantalla. Las reglas y la pantalla sirven también para
// La línea de la historia (linea-historia.js): cada juego pasa su lista de fichas y sus textos.
{
const R=window.JUEGOS_R,{G,range,mix,rnd}=R,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
/* Obras: imagen, nombre, autor, primer año, último año, aproximada (1) y, si hace falta, la fecha escrita.
   Los años antes de Cristo son negativos. Las partidas guardan la posición de cada obra: las nuevas van al final.
   Hacen falta al menos (jugadores por obras para ganar) + 1, para que el mazo no se acabe a mitad de ronda. */
const O=[
['art-altamira','Bisontes de Altamira','Anónimo paleolítico',-16000,-11000,1,'Hace unos 15 000 años'],
['art-gansos-meidum','Las ocas de Meidum','Anónimo egipcio',-2630,-2500,1,'Hacia 2600\u00a0a.\u00a0C.'],
['art-salto-toro','Fresco del salto del toro','Anónimo minoico',-1600,-1400,1,'Hacia 1450\u00a0a.\u00a0C.'],
['art-villa-misterios','Frescos de la Villa de los Misterios','Anónimo romano',-80,-40,1,'Hacia 60\u00a0a.\u00a0C.'],
['art-pantocrator-taull','Pantocrátor de Sant Climent de Taüll','Maestro de Taüll',1123,1123,0],
['art-llanto-giotto','Llanto sobre Cristo muerto','Giotto',1303,1306,1,'Hacia 1305'],
['art-arnolfini','El matrimonio Arnolfini','Jan van Eyck',1434,1434,0],
['art-jardin-delicias','El jardín de las delicias','El Bosco',1490,1505,1,'Hacia 1490-1500'],
['art-gioconda','La Gioconda','Leonardo da Vinci',1503,1519,1],
['art-ultima-cena','La última cena','Leonardo da Vinci',1495,1498,0],
['art-nacimiento-venus','El nacimiento de Venus','Sandro Botticelli',1484,1486,1],
['art-creacion-adan','La creación de Adán','Miguel Ángel',1508,1512,1,'Hacia 1511'],
['art-escuela-atenas','La escuela de Atenas','Rafael',1509,1511,0],
['art-entierro-orgaz','El entierro del señor de Orgaz','El Greco',1586,1588,0],
['art-cazadores-nieve','Cazadores en la nieve','Pieter Brueghel el Viejo',1565,1565,0],
['art-vista-toledo','Vista de Toledo','El Greco',1596,1600,1],
['art-vocacion-mateo','La vocación de san Mateo','Caravaggio',1599,1600,0],
['art-rendicion-breda','La rendición de Breda','Diego Velázquez',1634,1635,0],
['art-tres-gracias','Las tres Gracias','Pedro Pablo Rubens',1630,1635,1],
['art-meninas','Las meninas','Diego Velázquez',1656,1656,0],
['art-ronda-noche','La ronda de noche','Rembrandt',1642,1642,0],
['art-joven-perla','La joven de la perla','Johannes Vermeer',1664,1667,1,'Hacia 1665'],
['art-columpio','El columpio','Jean-Honoré Fragonard',1767,1768,1,'Hacia 1767'],
['art-muerte-marat','La muerte de Marat','Jacques-Louis David',1793,1793,0],
['art-tres-mayo','El 3 de mayo en Madrid','Francisco de Goya',1814,1814,0],
['art-perro-semihundido','Perro semihundido','Francisco de Goya',1819,1823,1],
['art-caminante','El caminante sobre el mar de nubes','Caspar David Friedrich',1817,1818,1,'Hacia 1818'],
['art-balsa-medusa','La balsa de la Medusa','Théodore Géricault',1818,1819,0],
['art-libertad-guiando','La Libertad guiando al pueblo','Eugène Delacroix',1830,1830,0],
['art-espigadoras','Las espigadoras','Jean-François Millet',1857,1857,0],
['art-impresion-sol-naciente','Impresión, sol naciente','Claude Monet',1872,1872,0],
['art-moulin-galette','Baile en el Moulin de la Galette','Pierre-Auguste Renoir',1876,1876,0],
['art-clase-danza','La clase de danza','Edgar Degas',1873,1876,0],
['art-grande-jatte','Tarde de domingo en la isla de la Grande Jatte','Georges Seurat',1884,1886,0],
['art-girasoles','Los girasoles','Vincent van Gogh',1888,1888,0],
['art-noche-estrellada','La noche estrellada','Vincent van Gogh',1889,1889,0],
['art-grito','El grito','Edvard Munch',1893,1893,0],
['art-nenufares','Los nenúfares','Claude Monet',1897,1926,0],
['art-beso-klimt','El beso','Gustav Klimt',1907,1908,0],
['art-paseo-sorolla','Paseo a orillas del mar','Joaquín Sorolla',1909,1909,0],
['art-sueno-rousseau','El sueño','Henri Rousseau',1910,1910,0],
['art-caballos-azules','Los grandes caballos azules','Franz Marc',1911,1911,0],
['art-cuadrado-negro','Cuadrado negro','Kazimir Malévich',1915,1915,0],
['art-composicion-kandinsky','Composición VIII','Vasili Kandinsky',1923,1923,0],
['art-mondrian','Composición II en rojo, azul y amarillo','Piet Mondrian',1930,1930,0],
['art-american-gothic','American Gothic','Grant Wood',1930,1930,0],
['lin-gante','Políptico de Gante','Hubert y Jan van Eyck',1432,1432,0],
['lin-virgen-rocas','La Virgen de las rocas','Leonardo da Vinci',1483,1486,0],
['lin-carro-bosco','El carro de heno (tríptico)','El Bosco',1510,1516,1,'Hacia 1512-1516'],
['lin-juicio-final','El juicio final','Miguel Ángel',1536,1541,0],
['lin-juegos-ninos','Juegos de niños','Pieter Brueghel el Viejo',1560,1560,0],
['lin-triunfo-muerte','El triunfo de la Muerte','Pieter Brueghel el Viejo',1561,1563,1,'Hacia 1562'],
['lin-bodas-cana','Las bodas de Caná','Paolo Veronese',1562,1563,0],
['lin-boda-campesina','La boda campesina','Pieter Brueghel el Viejo',1566,1569,1,'Hacia 1567'],
['lin-expolio','El expolio','El Greco',1577,1579,0],
['lin-vertumno','Vertumno','Giuseppe Arcimboldo',1590,1591,1,'Hacia 1591'],
['lin-baco','Baco','Caravaggio',1595,1598,1,'Hacia 1596'],
['lin-arcadia','Los pastores de la Arcadia','Nicolas Poussin',1637,1640,1,'Hacia 1637-1638'],
['lin-inocencio-x','Retrato de Inocencio X','Diego Velázquez',1649,1650,1,'Hacia 1650'],
['lin-delft','Vista de Delft','Johannes Vermeer',1660,1661,1],
['lin-arte-pintura','El arte de la pintura','Johannes Vermeer',1666,1668,1],
['lin-hijo-prodigo','El regreso del hijo pródigo','Rembrandt',1661,1669,1],
['lin-andrews','El señor y la señora Andrews','Thomas Gainsborough',1748,1750,1,'Hacia 1750'],
['lin-nino-azul','El niño azul','Thomas Gainsborough',1769,1770,1,'Hacia 1770'],
['lin-dos-mayo','El 2 de mayo de 1808 en Madrid','Francisco de Goya',1814,1814,0],
['lin-ornans','Entierro en Ornans','Gustave Courbet',1849,1850,0],
['lin-novena-ola','La novena ola','Iván Aivazovski',1850,1850,0],
['lin-washington','Washington cruzando el Delaware','Emanuel Leutze',1851,1851,0],
['lin-vagon','El vagón de tercera clase','Honoré Daumier',1862,1864,1],
['lin-pifano','El pífano','Édouard Manet',1866,1866,0],
['lin-venus-willendorf','Venus de Willendorf','Anónimo paleolítico',-30000,-22000,1,'Hace unos 30 000 años'],
['lin-lascaux','Pinturas de Lascaux','Anónimo paleolítico',-20000,-14000,1,'Hace unos 17 000 años'],
['lin-estandarte-ur','Estandarte de Ur','Anónimo sumerio',-2600,-2400,1,'Hacia 2550 a.\u00a0C.'],
['lin-escriba','El escriba sentado','Anónimo egipcio',-2620,-2350,1,'Hacia 2600-2350 a.\u00a0C.'],
['lin-nefertiti','Busto de Nefertiti','Tutmose',-1351,-1334,1,'Hacia 1345 a.\u00a0C.'],
['lin-tutankamon','Máscara de Tutankamón','Anónimo egipcio',-1327,-1323,1,'Hacia 1323 a.\u00a0C.'],
['lin-ishtar','Puerta de Istar','Anónimo babilonio',-605,-562,1,'Hacia 569 a.\u00a0C.'],
['lin-discobolo','Discóbolo (copia romana)','Mirón',-460,-450,1,'Original de 460-450 a.\u00a0C.'],
['lin-dama-elche','Dama de Elche','Anónimo ibero',-500,-300,1,'Siglos V-IV a.\u00a0C.'],
['lin-terracota','Guerreros de terracota','Anónimo chino',-246,-206,1,'Hacia 210 a.\u00a0C.'],
['lin-samotracia','Victoria de Samotracia','Anónimo griego',-200,-175,1,'Hacia 190 a.\u00a0C.'],
['lin-venus-milo','Venus de Milo','Anónimo griego',-160,-100,1,'Siglo II a.\u00a0C.'],
['lin-marco-aurelio','Estatua ecuestre de Marco Aurelio','Anónimo romano',161,180,1,'Hacia 175 d.\u00a0C.'],
['lin-bayeux','Tapiz de Bayeux','Anónimo medieval',1066,1090,1,'Hacia 1070'],
['lin-david-miguel-angel','David','Miguel Ángel',1501,1504,0],
['lin-gran-ola','La gran ola de Kanagawa','Katsushika Hokusai',1830,1833,1,'Hacia 1831'],
['lin-sirgadores','Los sirgadores del Volga','Iliá Repin',1870,1873,0],
['lin-cuna','La cuna','Berthe Morisot',1872,1872,0],
['lin-acuchilladores','Los acuchilladores de parqué','Gustave Caillebotte',1875,1875,0],
['lin-absenta','La absenta','Edgar Degas',1875,1876,0],
['lin-calle-paris','Calle de París, día lluvioso','Gustave Caillebotte',1877,1877,0],
['lin-rodano','Noche estrellada sobre el Ródano','Vincent van Gogh',1888,1888,0],
['lin-terraza-cafe','Terraza de café por la noche','Vincent van Gogh',1888,1888,0],
['lin-habitacion','El dormitorio en Arlés','Vincent van Gogh',1888,1888,0],
['lin-vision-sermon','La visión tras el sermón','Paul Gauguin',1888,1888,0],
['lin-cristo-amarillo','El Cristo amarillo','Paul Gauguin',1889,1889,0],
['lin-trigal','Trigal con cuervos','Vincent van Gogh',1890,1890,0],
['lin-moulin-rouge','En el Moulin Rouge','Henri de Toulouse-Lautrec',1892,1895,0],
['lin-gitana','La gitana dormida','Henri Rousseau',1897,1897,0],
['lin-composicion-vii','Composición VII','Vasili Kandinsky',1913,1913,0],
['lin-rublev','La Trinidad (icono)','Andréi Rubliov',1408,1427,1],
['lin-masaccio','La Trinidad (fresco)','Masaccio',1425,1428,1,'Hacia 1426-1428'],
['lin-descendimiento','El descendimiento de la cruz','Rogier van der Weyden',1432,1443,1,'Hacia 1435'],
['lin-primavera','La primavera','Sandro Botticelli',1477,1482,1,'Hacia 1480'],
['lin-armino','La dama del armiño','Leonardo da Vinci',1489,1491,1],
['lin-piedad','La Piedad','Miguel Ángel',1498,1499,0],
['lin-durero','Autorretrato','Alberto Durero',1500,1500,0],
['lin-tempestad','La tempestad','Giorgione',1505,1508,1,'Hacia 1506-1508'],
['lin-sixtina','La Madonna Sixtina','Rafael',1512,1514,1,'Hacia 1513'],
['lin-embajadores','Los embajadores','Hans Holbein el Joven',1533,1533,0],
['lin-babel','La torre de Babel','Pieter Brueghel el Viejo',1563,1563,0],
['lin-mano-pecho','El caballero de la mano en el pecho','El Greco',1578,1582,1,'Hacia 1580'],
['lin-apolo-dafne','Apolo y Dafne','Gian Lorenzo Bernini',1622,1625,0],
['lin-anatomia','La lección de anatomía','Rembrandt',1632,1632,0],
['lin-santa-teresa','Éxtasis de santa Teresa','Gian Lorenzo Bernini',1647,1652,0],
['lin-hilanderas','Las hilanderas','Diego Velázquez',1655,1660,1],
['lin-lechera','La lechera','Johannes Vermeer',1657,1660,1,'Hacia 1658'],
['lin-citera','Peregrinación a la isla de Citera','Antoine Watteau',1717,1717,0],
['lin-pesadilla','La pesadilla','Henry Fuseli',1781,1781,0],
['lin-horacios','El juramento de los Horacios','Jacques-Louis David',1784,1785,0],
['lin-carlos-iv','La familia de Carlos IV','Francisco de Goya',1800,1801,0],
['lin-napoleon-alpes','Napoleón cruzando los Alpes','Jacques-Louis David',1800,1801,0],
['lin-maja','La maja vestida','Francisco de Goya',1800,1807,1],
['lin-saturno','Saturno devorando a su hijo','Francisco de Goya',1819,1823,1],
['lin-carro-heno','El carro de heno (paisaje)','John Constable',1821,1821,0],
['lin-temerario','El «Temerario» remolcado a dique seco','William Turner',1838,1839,0],
['lin-lluvia-vapor','Lluvia, vapor y velocidad','William Turner',1844,1844,0],
['lin-ofelia','Ofelia','John Everett Millais',1851,1852,0],
['lin-angelus','El ángelus','Jean-François Millet',1857,1859,0],
['lin-whistler','Retrato de la madre del artista','James McNeill Whistler',1871,1871,0],
['lin-sombrilla','La mujer de la sombrilla','Claude Monet',1875,1875,0],
['lin-remeros','El almuerzo de los remeros','Pierre-Auguste Renoir',1880,1881,0],
['lin-folies','El bar del Folies-Bergère','Édouard Manet',1882,1882,0],
['lin-patatas','Los comedores de patatas','Vincent van Gogh',1885,1885,0],
['lin-jugadores','Los jugadores de cartas','Paul Cézanne',1890,1895,1],
['lin-gauguin','¿De dónde venimos? ¿Quiénes somos? ¿Adónde vamos?','Paul Gauguin',1897,1898,0],
['lin-triste-herencia','¡Triste herencia!','Joaquín Sorolla',1899,1899,0],
['lin-adele','Retrato de Adele Bloch-Bauer I','Gustav Klimt',1903,1907,0],
['lin-danza','La danza','Henri Matisse',1909,1910,0,'1910'],
['lin-senecio','Senecio','Paul Klee',1922,1922,0],
['lin-borrachos','El triunfo de Baco (Los borrachos)','Diego Velázquez',1628,1629,0],
['lin-quitasol','El quitasol','Francisco de Goya',1777,1777,0],
];
/* Reglas comunes. O es la lista de fichas; c.id, el identificador del juego; c.go, la opción de meta;
   c.temas, una opción más para jugar solo con parte de la lista (la ficha lleva su tema en la octava posición);
   c.antes, que las opciones salgan por encima del botón de jugar a solas; c.todo, el motivo de fin al agotar la lista;
   c.vale, qué fichas entran en el mazo (si faltan, todas); c.salto, que se pueda cambiar una ficha que no se puede enseñar. */
const reglas=(O,c)=>{
const yr=n=>n<0?String(-n).replace(/(\d+)(\d{3})$/,(m,a,b)=>+(a+b)>9999?a+' '+b:m):String(n);
const when=x=>{const [,,,a,b,h,t]=O[x];return t||(h?'Hacia ':'')+(a===b?yr(a):b<0?`${yr(-Math.max(-a,-b))}-${yr(-Math.min(-a,-b))}`:`${yr(a)}-${yr(b)}`)+(b<0?'\u00a0a.\u00a0C.':b<1000?'\u00a0d.\u00a0C.':'')};
/* Un sitio vale si ninguna obra de la izquierda es claramente posterior ni ninguna de la derecha claramente anterior.
   Si dos fechas se solapan (1503-1519 y 1509-1511), se acepta cualquiera de los dos órdenes. */
const fits=(l,x,p)=>l.every((y,k)=>k<p?O[y][3]<=O[x][4]:O[y][4]>=O[x][3]);
const spot=(l,x)=>range(l.length+1,p=>p).find(p=>fits(l,x,p));
const deal=s=>{if(!s.q.length&&s.np>1){s.q=mix(s.d);s.d=[]}if(!s.q.length){s.fin=1;return}s.c=s.q.pop();s.ph='col'};
G[c.id]={min:1,max:5,antes:c.antes,opts:[...(c.temas?[c.temas]:[]),c.go],
  init(np,cfg){const q=mix(range(O.length,i=>i).filter(i=>(!c.vale||c.vale(O[i]))&&(!c.temas||cfg.tm==='todo'||O[i][7]===cfg.tm))),s={np,go:cfg.go,t:0,ph:'col',l:range(np,()=>[q.pop()]),q,d:[],f:range(np,()=>0),c:-1,u:[],fin:0};deal(s);if(c.temas)s.tm=cfg.tm;return s},
  can:(s,i)=>s.t===i&&!s.fin,
  act(s,i,a){
    if(s.ph==='ver'){
      if(a.t!=='sig')return 0;
      s.t=(i+1)%s.np;s.u=[];
      // Entre varios se termina la ronda, para que todos tengan los mismos turnos.
      if(s.np===1?s.f[0]>=FAIL:!s.t&&s.l.some(l=>l.length>=s.go))s.fin=1;else deal(s);
      return 1}
    if(a.t==='otra'&&c.salto){if(!s.q.length&&!(s.np>1&&s.d.length))return 0;const x=s.c;deal(s);s.d.push(x);return 1}
    const l=s.l[i];if(a.t!=='pon'||!int(a.p,0,l.length))return 0;
    const ok=fits(l,s.c,a.p),p=ok?a.p:spot(l,s.c);
    if(ok)l.splice(p,0,s.c);else{s.f[i]++;s.d.push(s.c)}
    s.u=[s.c,ok?1:0,p];s.ph='ver';return 1},
  auto:s=>s.ph==='ver'?{t:'sig'}:{t:'pon',p:rnd(s.l[s.t].length+1)},
  over(s){if(!s.fin)return null;if(s.np===1)return {w:[],r:s.f[0]>=FAIL?'lin3':c.todo};
    const m=Math.max(...s.l.map(l=>l.length));return {w:range(s.np,i=>i).filter(i=>s.l[i].length===m),r:'linea1'}}};
return {O,fits,spot,when}};
const FAIL=3,arte=reglas(O,{id:'linea',todo:'lintodo',go:{k:'go',l:'Entre varios, gana quien reúna',o:[[5,'5 obras'],[7,'7 obras'],[9,'9 obras']],d:7}});
Object.assign(R,{linO:O,linFits:arte.fits,linSpot:arte.spot,linWhen:arte.when,linReglas:reglas});

/* ---------- Pantalla ---------- */
/* T son los textos del juego: n y ns, cómo se llama una ficha y varias; donde, bien y sig, frases sueltas; best, la clave
   del récord o una función que la da. Opcionales: clase, etiqueta, dato y foto, que dan el color, el tema, la explicación y la imagen de cada ficha;
   oculta, el título que se ve antes de resolver (para adivinar de oído); credito y creditos, los créditos; tras, lo que se hace al acabar de pintar. */
const pantalla=({O,when},T,{esc,range,PCOL,pl,acts})=>{
const {illHtml,credList,capHtml,store}=window.RUEDA,num=k=>pl(k,T.n,T.ns),cls=x=>T.clase?' '+T.clase(x):'';
const pic=T.foto||(x=>illHtml(O[x][0])),au=x=>esc(O[x][2]);
const card=(x,c='')=>`<li class="lc${cls(x)} ${c}">${pic(x)}<time>${when(x)}</time><b>${esc(O[x][1])}</b></li>`;
const line=(l,o={})=>`<ol class="lnl" ${o.id?`id="${o.id}"`:''}>${range(l.length+1,p=>`${o.on?`<li class="ls"><button data-p="${p}" aria-pressed="${o.sel===p}" aria-label="${place(l,p)}"><i>＋</i>${p?p===l.length?'Después':'Aquí':'Antes'}</button></li>`:''}${p<l.length?card(l[p],o.nw===p?'nw':''):''}`).join('')}</ol>`;
const qt=x=>`«${esc(O[x][1].replace(/^«([^«»]*)»$/,'$1').replace(/«/g,'“').replace(/»/g,'”'))}»`; // sin comillas dobladas
const place=(l,p)=>p?p===l.length?`Después de ${qt(l[p-1])}`:`Entre ${qt(l[p-1])} y ${qt(l[p])}`:`Antes de ${qt(l[0])}`;
return {time:'10 min',col:(s,i)=>PCOL[i],
  who:(s,c)=>c.end?s.np===1?`Tu línea: ${num(s.l[0].length)}`:'':s.ph==='ver'?s.u[1]?s.np===1?'¡Acierto!':`¡${c.n(s.t)} acierta!`:s.np===1?'No iba ahí':`${c.n(s.t)} falla`:s.np===1?T.donde:'',
  stat:(s,i)=>`${num(s.l[i].length)} · ${s.np===1?`${s.f[0]} de ${FAIL} fallos`:pl(s.f[i],'fallo','fallos')}`,
  note:()=>'',
  hint:c=>c.s.ph==='ver'?'':c.s.l[c.me].length===1?'¿Es de antes o de después?':'Elige el hueco en tu línea.',
  paint(E,c){
    const {s,me,ui}=c,solo=s.np===1,t=s.t,old=E.querySelector('#lin-a'),x0=old&&old.dataset.t==t?old.scrollLeft:null;
    if(c.end){
      let rec='';if(solo){const bk=typeof T.best==='function'?T.best(s):T.best,n=s.l[0].length,b=ui.best??(ui.best=store.get(bk,0));if(n>b)store.set(bk,n);rec=`<p class="lrec">${n>b?b?`¡Nuevo récord! El anterior era ${b}.`:'Este es tu primer récord.':`Tu récord: ${num(b)}.`}</p>`}
      E.innerHTML=`<div class="lin">${rec}${s.l.map((l,i)=>`${solo?'':`<h3>${esc(c.n(i))}: ${num(l.length)}</h3>`}${line(l)}`).join('')}${(T.creditos||(l=>credList(l.map(x=>[O[x][0],O[x][1]]))))([...new Set(s.l.flat())])}</div>`;T.tras?.(E,c);return}
    const ver=s.ph==='ver',l=s.l[t],on=c.can&&!ver,ok=s.u[1],cur=ver?s.u[0]:s.c;
    E.innerHTML=`<div class="lin"><div class="lnow${cls(cur)} ${ver?ok?'ok':'ko':''}">${pic(cur)}<div>${T.etiqueta?`<span class="ltm">${T.etiqueta(cur)}</span>`:''}<h3>${T.oculta&&!ver?T.oculta:esc(O[cur][1])}</h3>${T.oculta&&!ver?'':`<p>${au(cur)}</p>`}${ver?`<time>${when(cur)}</time><p class="lres">${ok?T.bien:`Iba ${place(l,s.u[2]).replace(/^./,m=>m.toLowerCase())}.`}</p>`:'<time>¿Cuándo?</time>'}</div></div>
      ${ver&&T.dato?`<p class="ldt">${esc(T.dato(cur))}</p>`:''}${ver?`<div class="lcr">${T.credito?T.credito(cur):capHtml(O[cur][0])}</div>`:''}
      ${solo?'':`<h3>${t===me?'Tu línea':`Línea de ${esc(c.n(t))}`}</h3>`}${line(l,{id:'lin-a',on,sel:ui.p,nw:ver&&ok?s.u[2]:-1})}
      ${me>=0&&me!==t?`<h3>Tu línea</h3>${line(s.l[me])}`:''}</div>`;
    const L=E.querySelector('#lin-a'),nw=L.querySelector('.nw');L.dataset.t=t;
    if(x0!=null)L.scrollLeft=x0;
    if(nw)L.scrollLeft=nw.offsetLeft-(L.clientWidth-nw.offsetWidth)/2;
    L.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ui.p=ui.p===+b.dataset.p?null:+b.dataset.p;c.again();document.querySelector(`#lin-a [data-p="${b.dataset.p}"]`)?.focus({preventScroll:true})});
    T.tras?.(E,c);
    if(!c.can)return;
    if(ver)acts(c,[[solo?s.f[0]>=FAIL||!s.q.length?'Ver mi línea':T.sig:'Siguiente turno',{t:'sig'}]]);
    else if(ui.p!=null){c.panel.insertAdjacentHTML('beforeend',`<p class="gcs" aria-live="polite">${place(l,ui.p)}</p>`);acts(c,[['Colocar aquí',{t:'pon',p:ui.p}]])}
  }}};
window.LINEA_V=pantalla;
window.LINEA=H=>{const {illHtml}=window.RUEDA;
const U={linea:{...pantalla(arte,{n:'obra',ns:'obras',donde:'¿Dónde va esta obra?',bien:'Se une a la línea.',sig:'Siguiente obra',best:'lineaBest'},H),
  n:'La línea del arte',d:'Coloca cada obra de arte antes o después de las que ya tienes y haz crecer tu línea temporal.',
  rules:['Cada jugador empieza con una obra ya colocada y su fecha a la vista.','En tu turno sale otra obra sin fecha. Decide si es de <b>antes</b> o de <b>después</b>. Cuando tengas varias, elige entre cuáles va.','Si aciertas, la obra se une a tu línea. Si fallas, la pierdes.','<b>A solas</b>, juegas hasta el tercer fallo e intentas batir tu récord. <b>Entre varios</b>, gana quien antes reúna las obras acordadas; la ronda se termina para que todos jueguen los mismos turnos.','Algunas fechas son aproximadas. Si las de dos obras se solapan, vale cualquier orden entre ellas.']}};
return {U,TH:{linea:()=>`<span class="thn">${[['art-meninas','1656'],['art-noche-estrellada','1889'],['art-beso-klimt','1908']].map(([k,y])=>`<i>${illHtml(k)}<b>${y}</b></i>`).join('')}</span>`},
  REASON:{lin3:'Tercer fallo: fin de la partida.',lintodo:'Has colocado todas las obras.',linea1:'La línea más larga.'}};
};
}
