// Monstrobits: piedra, papel o tijera con monstruos de píxeles de 3, 6 o 10 elementos.
// Primero los monstruos y las reglas (mismo contrato que juegos-reglas.js) y después la pantalla.
{
const R=window.JUEGOS_R,{G,range,mix,rnd}=R;
/* Elementos: nombre, con artículo e icono de 8x8 (una fila por número hexadecimal). Los tres primeros forman el
   triángulo, los seis primeros el segundo nivel y los diez el último; las relaciones no cambian al subir. */
const EL=[['Fuego','10183c7e7e66663c'],['Agua','10183c3c7e7a7e3c'],['Planta','0e1e3e7e7c78a040'],['Rayo','0e1c387e0c183020'],['Tierra','0010387c10386cfe'],
  ['Viento','0c127e00fc02120c'],['Hielo','995a3ce73c5a9900'],['Metal','187eff66e7ff7e18'],['Sombra','3c60c0c0c0c2663c'],['Luz','9918bd3c3cbd1899']];
// Quién gana a quién y por qué. Con 3 elementos cada uno gana a 1; con 6, a 2; con 10, a 3. Y pierde con otros tantos.
const WIN=`02 El fuego quema la planta
10 El agua apaga el fuego
21 La planta se bebe el agua
05 El fuego se crece con el viento
14 El agua se lleva la tierra
23 La planta desvía el rayo con sus raíces
31 El rayo electriza el agua
35 El rayo parte el viento
40 La tierra sofoca el fuego
43 La tierra absorbe el rayo
52 El viento arranca la planta
54 El viento desgasta la tierra
06 El fuego derrite el hielo
17 El agua oxida el metal
29 La planta se alimenta de la luz
38 El rayo ilumina la sombra
47 La tierra entierra el metal
59 El viento trae nubes que tapan la luz
61 El hielo congela el agua
65 El hielo deja quieto el viento
68 El hielo brilla en la sombra
72 El metal corta la planta
76 El metal pica el hielo
79 El metal refleja la luz
80 La sombra ahoga el fuego
84 La sombra deja yerma la tierra
87 La sombra apaga el brillo del metal
93 La luz deslumbra al rayo
96 La luz funde el hielo
98 La luz disipa la sombra`.split('\n').map(l=>[+l[0],+l[1],l.slice(3)]);
const why=(a,b)=>WIN.find(w=>w[0]===a&&w[1]===b)?.[2]||'',beats=(a,b)=>!!why(a,b);
/* Seis monstruos por elemento, de menor a mayor fuerza, y al final uno especial de cada elemento, que sale con cualquier fuerza. De cada uno solo se dibuja la mitad izquierda, de hasta ocho
   píxeles por fila y pegada al centro; la derecha es su reflejo. # oscuro, o medio, - claro, + brillo. */
const ART=`Cerillo #/#o/#oo/#o--/#o-#-/#o---/##oo/###/#+/##+/#.#+/#+/#+/##+/###
Ascuín #/##o/#..#o/##.#oo/#o#oo-/#ooo--/#oo---/#oo+#-/#oo+#-/#oo----/#ooo-##/#oooo--/#ooooo/#####/##..
Brasato ##...../#o#..##/#oo##oo/#ooooooo/#oo##ooo/#oo+#ooo/#oooooo+/.#ooo#+#/##oooo##/#o#oo---/#o#o----/###o----/.#oo---/.#oo##/.###..
Tizorro #......./##....../#o#...../#-o#.###/#-oo#ooo/#ooooooo/#oo##ooo/#oo+#ooo/.#--oooo/.#+---oo/..#++--#/...#++-+/...#o###/..#oooo/..#o#oo/..##.##.
Fogonardo #..#..#./##.##.#o/#o##o#oo/.#oo-ooo/##o-----/#oo-##--/.#o-+#--/##o-----/#oo-+-##/.#oo+#++/##ooo+#+/#oo#ooo+/.##ooooo/.#oo#ooo/.#oo#.##/.###....
Volcanazo #..#..../.#..#..o/..#.#.o-/..##.#o-/...#-o--/..#o#-oo/..#oo#-#/.#ooo##o/.#oo+#oo/.#oo##oo/#ooooooo/#oo#####/#oo#+#+#/#ooo####/#ooooooo/########
Gotín #/#/#-/#-/#-o/#-oo/#+-oo/#+oooo/#-o#oo/#oo#oo/#ooooo/#ooo##/#oooo/#####/##..
Burbulo ####/##----/#-++---/#-+----/#---##--/#---+#--/#-------/#----###/#-----oo/.#------/.##----/#o#####/###..##
Medusilla ####/##oooo/#oo--oo/#oo-oooo/#ooo#ooo/#ooo#ooo/#oooooo#/#o-o-o-o/########/.#-.#-.#/.#-.#-#./..#-.#-#/.#-.#-.#/.#..#..#
Pinzoso .##.##../#o#.#o#./#oo#oo#./#ooooo#./.#ooo#../..##..#./..#.#+#./..#.###./.###ooo#/#o#ooooo/.#ooo---/###o-###/.#oo----/##.#oooo/#..#####/..##.#..
Pulpazo #####/##ooooo/#oo---oo/#oo--ooo/#ooooooo/#o++#ooo/#o+##ooo/#o+++ooo/#ooooo##/.#ooo#++/.##ooo##/#oo#ooo/#o##oo#o/#o##o##o/.#o#o##o/..##.#.#
Marejón ...#...#/..##..#-/.#-#.#--/.#--#--o/#+-ooooo/#-o##ooo/#-o+##oo/#-oo++oo/#-oooooo/#-oo####/#-o#+#+#/#-oo#+#+/#+-oo###/.#+-oooo/#+##--oo/########
Brotín .##..#/#-o##o/.#oo#o/..##o/...#o/.####/#--++/#-+#++/#-+#++/#-++++/#--+##/#---+/####/##..
Setillo ####/##oooo/#o++oo+/#oo++ooo/#ooooo++/#o++oo++/#ooooooo/########/#++#++/#++#++/#+++++/#+++##/#-+++/#####/##..
Cactulo .....#.#/....####/...#oo-o/.##.#o-o/#oo##o-o/#o-##o-o/#o-o#+#o/#oo-o##o/.#oo-ooo/..###-o#/...#oo-o/...#oo-o/..######/..#+++++/...#++++/...#####
Florona ..##.###/.#++#+++/.#+++#++/.##++###/#++##ooo/#+++#o#o/#++##o#o/.###oooo/.#++#o##/.#+++#oo/..##.###/.....#oo/.##..#o/#oo#.#oo/.#oo##oo/..######
Zarzón #..#...#/.#.##.##/..#ooo#o/.#oooooo/##oo##oo/.#oo+#oo/.#oooooo/########/#+#+#+#+/#-#-#-#-/.#------/##+#+#+#/.#o#####/#.#ooooo/.#oo#oo#/.###.##.
Robledón .######/##oo-ooo/#oo-oo-o/#o-ooooo/#oooo-oo/#oo-oooo/.##oo#oo/#.######/##.#-+--/.##-##--/..#-+#--/..#-----/..#--###/..#---#+/.#-#--##/########
Voltito #..#..../.#..#..#/..#.#.#-/...###--/##.#----/.##-#---/..#-#---/###-----/..#---##/.##----/#..#----/...#.###/..#..#..
Pilón ..###/..#oo/########/#+--oooo/#+-ooooo/########/#+------/#+-#----/#+-#----/#+------/#+---###/#+---#++/#+---###/########/###..
Enchufo .##.../.#+#../.#+#../.#+#../######/#o-----/#o-##--/#o-+#--/#o-----/#o--###/#oo----/.#oo---/..#oooo/...####/.....#o/....##.
Bombillo ####/##++++/#++++++/#++---++/#+--#---/#+--#---/#+------/.#+--#--/.#+--###/..#+---/..#####/..#oooo/..#####/..#oooo/..#####/.##..#.
Nubarrayo .....###/..###+++/.#+++++/.#++++++/#+++++++/#++##+++/#+++##++/#-+++++/#--++###/.##-----/...#####/..#-#.#-/.#--#.#-/..#-#..#/.#-#..#-/.##...#.
Tormentón #......#/##....##/#-#..#--/#--#.#--/#---#---/.#------/.#-##---/.#-+##--/.#------/#--#####/#-#+#+#+/.#-#+#+#/..#-####/.#--#---/#--##---/####.###
Guijarrín ####/##---/#+----/#+-----/#+-#---/#--#--o/#-----o/#oo-##o/.#oooo/######/##..
Topillo ####/##oooo/#oooooo/#oooooo/#oo#ooo/#oooo--/#ooo--#/###o----/#--#o-+#/#--##oo+/.##oooo/..#ooooo/.#######/#o-o-o-o/########
Lombrizo ###/#-oo/#-oo/#-o#o/#-o#o/#-ooo/#oo##/######/#--ooo/######/#--oooo/########/#-oooooo/########
Barrote ####/##oooo/#ooooo/#o##oo/#o+#oo/##oooo/#oo#o###/#oooo###/#ooooooo/#o#ooooo/#o#oo--o/.##ooooo/.#ooo#oo/#ooo##oo/#ooo#.##/#####...
Cuarzón .......#/......#+/..#..#+-/.#+#.#+-/.#+-##+-/.#+-#+--/#.#-#---/###-----/#-+##---/#-++#---/#-------/#oo-####/.#oo----/.#oooooo/..######/.###....
Montañote .......#/.....##+/....#+++/...#+++-/..##-+--/..#o----/.#oo----/.#o###--/#oo+##--/#ooo----/#oooo---/#oo#####/#oo#+#+#/#ooo####/#ooooooo/########
Plumín .......#/.....##-/......#-/....####/...#++++/..#+++++/..#+#+++/..#+#++#/.##+++#-/#-#+++##/#--#++++/.##-++++/...#----/....####/....#..#
Soplillo ###/##+++/##++++/#++++++/#+##+++/#++#+++/#+++++#/#-+++#o/#-++++#/.#--+++/..##---/....###/.....#/...#..#
Cometín .......#/......#-/.....#--/....#---/...#----/..#--#--/.#---#--/#-----##/########/#ooooo#o/.#ooooo/..#oooo/...#ooo/....#oo/.....##/....##.#
Búhuelo #......./##....../#o####../#ooooooo/#o+++ooo/#+##++o#/#+##+++#/#+++++#-/#oo++oo#/#ooooooo/#oo-o-o-/#ooo-o-o/#oo-o-o-/.#oooooo/..######/...##.#.
Ventarra .....###/....#+++/....#+++/#...#+#+/##..#+#+/#o#.#++#/#oo##++#/#o-oo#++/#oo-oo++/.#o-oo++/.##oo+++/..##o+++/...#-+++/....#---/....##.#/...###..
Huracanio .#######/#-------/#+++++++/.#######/.#------/.#-##---/.#-+##--/..#-----/..#-####/..#--##+/...#----/...#++++/....####/....#---/.....#++/......##
Copito .......#/.....#.#/......##/..#....#/..##.###/#.###+++/.##+++++/..#+#+++/###+#+++/..#+++++/.##+++##/#.###+++/..##.###/..#....#/......##/.....#.#
Cubitín .#######/#++++++/########/#+-----+/#+-#----/#+-#----/#+------/#+---###/#-------/#------+/########/###...
Polárido .###..../#+-#..../#+-#####/.##+++++/..#+++++/..#+#+++/..#+++++/..#++--#/..#++-##/.##+++--/#++#++++/#++#++++/##+#++++/.##+++++/.#++#+++/.####.##
Carámbalo ########/#+++++++/#+------/#-##----/#-+##---/#-------/#--#####/#--#+#+#/#---#+#+/.#--####/.#-#----/.#-##---/..#.#---/....#---/.....#--/......#-
Pingüelo ....#..#/....##.#/....####/...#oooo/..#oo+oo/..#o+#+o/..#o+++#/.##oo+##/#o#o++++/#oo#++++/#oo#++++/.##o++++/..#oo+++/..#ooo++/...#####/..###...
Glaciardo ..######/.#++++++/#+++++++/#+-##+++/#+-+##++/#+------/#+--####/##-#+#+#/#+##-###/#++#----/#++++---/#+-+++++/#--#++++/###-++++/.#--#+++/.####.##
Tuerquín ...#####/..#-----/.#-+++++/#-++#+++/#-++#+++/#-++++++/#-+++###/.#-+#ooo/..#-+###/...#----/....####/...##...
Tornillejo ..######/..#+----/..#-----/..######/....#---/....#+#-/....#+#-/....#---/...#####/....#--#/...#####/....#---/...#####/....#---/.....#--/......##
Robotijo .......#/......##/.......#/..######/..#-----/.##+##--/.#-+##--/.##-----/..#-#-#-/..######/.#.#oooo/#-##o---/#-##o---/.#.#oooo/...#####/..###...
Yunquete ########/#+++++++/#-------/#-##----/.#+##---/..#-----/...#-###/....#---/....#---/....#---/...#----/..#ooooo/.#oooooo/.#######
Engranón .....###/..#..#--/.#-##---/..#-----/..#-++++/.#-+##++/##-++#++/#--+++++/#--++###/##-++#o#/.#-++###/..#--+++/..#-----/.#-##---/..#..#--/.....###
Acorazón #......#/##....#-/#-####--/#-------/.#------/.#######/.#oooooo/.#o+#ooo/.#######/##------/#-#-#-#-/#-#-----/#-#--+++/###--+++/.#---###/.#####..
Sustín ....####/..##oooo/.#oooooo/.#oo++oo/.#oo+#oo/.#oooooo/.#ooo###/.#oooo#+/.#oooooo/.#oooooo/.#o#oo#o/..#.##.#
Murcigordo #......./##..#.../#o#.##../#oo##o##/#ooo#ooo/#ooo#o+o/#ooo#+#o/#oo#oooo/#o#.#o##/##..#o+#/#...#ooo/.....#oo/.....###/....#.#.
Ojazo ....####/..##++++/.#++++++/.#++++oo/#++++o##/#++++###/#++++##+/.#+++o##/.#++++oo/..##++++/...#####/..#o#o#./.#o#.#o#/.##..#o#/......##
Espectrón .....###/....#ooo/...#oooo/..#oo###/..#o####/..#o#+##/..#o####/..#oo###/.#ooo#oo/#ooooooo/#oo#oooo/#+##oooo/.#.#oooo/..#ooooo/.#oo#oo#/.##.##.#
Arañusco .###..../#...####/#..#oooo/..#ooooo/.##o+#+#/#.#o##oo/#.#ooooo/..#oo#+#/.##ooooo/#..#oooo/#.#.####/..#..#../..#.#...
Pesadillo #......./##....../#o#..###/#oo##ooo/.#oooooo/.#o+oooo/#oo++ooo/#ooo++oo/#ooooooo/#o######/#o#+#+#+/#o##+#+#/#oo#####/.#oooooo/#oo#oo#o/.##.##.#
Luciérnago ..#...../...#..../....####/...#oooo/...#o+oo/...#o#oo/.####ooo/#+++#o##/#++++###/.#++#---/..##-+++/....#-++/....#+++/.....###
Velón .......#/......#+/.....#+-/.....#+-/......##/....###o/...#++#+/...#++++/...#+#++/...#+#++/...#++++/...#++##/..##-+++/.#--++++/.#------/..######
Farolín ......##/.....#../....####/...#oooo/..######/..#+-+++/..#+#+++/..#+#+++/..#+++++/..#++###/..#+++#-/..#-++++/..######/...#oooo/....####
Estrellote .......#/......#+/......#+/.....#++/######++/#+++++++/.#++#+++/..#+#+++/...#++++/...#++##/..#+++#-/..#+++++/.#+++##+/.#+##..#/.##.....
Lunaria .##...../#+#...../#+#..../#++#..##/#+++##++/.#++++++/.#-+++++/..#-##++/..#-+#++/..#-++++/..#--+##/...#--++/....####/...#--++/..#---++/..######
Solazón #..#...#/.#.#..##/..######/.##+++++/#.#+++++/.#++##++/##+++#++/.#++++++/##+-++++/.#+--###/#.#+#ooo/.##++###/..##++++/.#.#####/#..#..##/......#.
Barbacoyote #......./##...#../#o#.##.#/#oo###o#/#ooooooo/#oo##ooo/#oo+#ooo/.#oooooo/..#oo---/...#--##/########/#+#+#+#+/########/.#--#--#/..######/.##..#..
Besugordo .......#/.....##o/..###ooo/.#oooooo/#oo+++oo/#o++##+o/#o++##+o/#oo+++oo/#ooooooo/#o--####/#--#++++/#--#####/.#------/..##----/.#o#####/.##.....
Casisimio ....####/..##oooo/.#oooooo/.#oo--oo/####----/#-##+#--/#-##+#--/.###----/..#---#-/..#-----/..#-####/.##o----/#oo#####/#o#oo---/#o#oo---/####.###
Ayatelele ..#...../...#..../....#..#/########/#ooooooo/#o######/#o#+++++/#o#+##++/#o#+##++/#o#+++++/#o#++###/#o#++#--/#o######/#ooooooo/########/.##.....
Cavernabeu ###...../#+#..###/###.##oo/.#.#oooo/.##oo-oo/#ooo####/#oo#####/#oo##+##/#oo##++#/#oo#####/#oo##+#+/#oo##+++/#oo#####/#oo#----/#ooo#---/########
Abanicornio .......#/......#+/.#.#..#-/#+#+#.#+/#+-+-###/#+-+-#++/.#+-#+++/.#+-#+#+/..#+#+#+/..#-#+++/...##--+/....#-#-/....#---/..######/.#++++++/.##..##.
Helabuelo .....###/...##+++/..#+++++/.#++++++/.#######/.#+##+#+/.#+##+##/.#+++++#/.#+####+/..#---#-/...#----/..######/...#o-o-/....#-o-/.....#o-/......##
Marvin ....####/...#++++/..#++###/..#+#---/..#+#-##/..#+#-#+/..#+#---/..#+##--/.#######/#+++++++/########/#-##-##-/.#######/...#oooo/....####/...#.#..
Vampijama ....####/...#----/..#-++++/..######/#.#+++++/###+##++/#-#++#++/.##+++++/..#+####/..#++#+#/...##+++/.#######/#+#-+-+-/#+#-+-+-/#+#-+-+-/.###.###
Martiañicos ......#./.......#/....####/...#----/...#-##-/...#-##-/.#.#----/..#.####/.####.#o/#----##o/#-#-#.#o/#-#-#.##/#----#.#/.####..#/.#--#.#o/.#..#.##`.split('\n').map(l=>{const [n,a]=l.split(' ');return [n,a.split('/').map(r=>{r=r.padStart(8,'.');return r+[...r].reverse().join('')})]});
const F=6,N=60,type=m=>m%N/F|0,pow=m=>m%N%F+1,art=m=>ART[m<N?m:N+type(m)]; // los especiales suman 60 a su número

// Resultado de a contra b: 1 gana, -1 pierde, 0 empate. Si ningún elemento gana al otro, decide la fuerza.
const duel=(a,b)=>beats(type(a),type(b))?1:beats(type(b),type(a))?-1:Math.sign(pow(a)-pow(b));
const LV=[3,6,10],DU={3:5,6:5,10:7},EXTRA=3;
/* Todos reciben los mismos elementos y las mismas fuerzas, repartidas de otra manera: nadie sale con ventaja. */
const team=n=>{const p=mix(n===10?[1,2,3,4,5,6,2,3,4,5]:[1,2,3,4,5,6]);const sp=range(n,()=>Math.random()<.4?1:0);
  // Un especial como mucho por elemento: cambia el dibujo y el nombre, no el elemento ni la fuerza.
  return p.map((x,k)=>{const e=n===3?k>>1:k,z=sp[e];sp[e]=0;return e*F+x-1+(z?N:0)})};
const lvl=s=>s.fs[s.f];
const deal=s=>{s.tm=range(s.np,()=>team(lvl(s)))};
const lead=s=>{const m=Math.max(...s.sc);return range(s.np,i=>i).filter(i=>s.sc[i]===m)};
// La máquina mira qué puede sacar cada rival y elige entre lo mejor, con algo de azar para no ser previsible.
const bot=(s,i,ni)=>{const o=s.tm.flatMap((t,j)=>j===i?[]:t),v=m=>(ni?o.reduce((a,x)=>a+duel(m,x),0)/o.length:0)+Math.random()*.7;return s.tm[i].map(m=>[v(m),m]).sort((a,b)=>b[0]-a[0])[0][1]};
G.bits={min:1,max:6,hidden:1,opts:[
    {k:'el',l:'Elementos',o:[[0,'Por fases: 3, 6 y 10'],[3,'Solo 3'],[6,'Solo 6'],[10,'Los 10']],d:0},
    {k:'ni',l:'A solas, la máquina juega',o:[[0,'Al azar'],[1,'Con cabeza']],d:1}],
  init(h,cfg){const np=Math.max(2,h),s={np,h,ni:cfg.ni,fs:cfg.el?[cfg.el]:LV,f:0,n:1,ex:0,fin:0,sc:range(np,()=>0),g:range(np,()=>0),p:range(np,()=>-1),ph:'jue'};deal(s);return s},
  can:(s,i)=>!s.fin&&i<s.h&&(s.ph==='rd'||s.p[i]<0),
  act(s,i,a){
    if(s.ph==='rd'){
      if(a.t!=='next')return 0;
      if(s.ex)deal(s);else if(s.n<DU[lvl(s)])s.n++;else{s.f++;s.n=1;deal(s)}
      s.p=range(s.np,()=>-1);s.ph='jue';return 1}
    if(a.t!=='p'||!s.tm[i].includes(a.m))return 0;
    s.p[i]=a.m;if(range(s.h,j=>j).some(j=>s.p[j]<0))return 2;
    for(let j=s.h;j<s.np;j++)s.p[j]=bot(s,j,s.ni);
    s.g=s.p.map((m,j)=>s.p.filter((x,k)=>k!==j&&duel(m,x)>0).length);
    s.sc=s.sc.map((x,j)=>x+s.g[j]);s.tm=s.tm.map((t,j)=>t.filter(m=>m!==s.p[j]));s.ph='rd';
    // Al acabar la última fase, si hay empate en cabeza se juegan hasta tres duelos más.
    if(s.f===s.fs.length-1&&s.n>=DU[lvl(s)]){if(lead(s).length>1&&s.ex<EXTRA)s.ex++;else s.fin=1}
    return 1},
  auto:(s,i=range(s.h,j=>j).find(j=>s.p[j]<0))=>s.ph==='rd'?{t:'next'}:{t:'p',m:bot(s,i,1)},
  over(s){if(!s.fin)return null;const w=lead(s);return {w:s.h===1&&w.length>1?[]:w.filter(i=>i<s.h),r:'bits'}}};
Object.assign(R,{bitArt:ART,bitWin:WIN,bitDuel:duel,bitTeam:team});

/* ---------- Pantalla ---------- */
window.BITS=({R,esc,range,PCOL,pl,acts,list})=>{
const INK={'#':'#1f3a2a',o:'#4d7a4a','-':'#93b558','+':'#e6f2b4'},memo={};
// Cada monstruo es un SVG con un trazado por tono, juntando los píxeles seguidos de cada fila.
const body=m=>memo[m]??=(()=>{const a=art(m)[1],P={};a.forEach((r,y)=>{for(let x=0;x<16;){let e=x+1;while(r[e]===r[x])e++;if(r[x]!=='.')P[r[x]]=(P[r[x]]||'')+`M${x} ${y+16-a.length}h${e-x}v1h${x-e}z`;x=e}});return Object.entries(P).map(([k,d])=>`<path fill="${INK[k]}" d="${d}"/>`).join('')})();
const spr=(m,c='')=>`<svg class="mbs ${c}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${body(m)}</svg>`;
const ico=e=>`<svg class="mbi" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="${EL[e][1].match(/../g).map((h,y)=>range(8,x=>parseInt(h,16)>>(7-x)&1?`M${x} ${y}h1v1h-1z`:'').join('')).join('')}"/></svg>`;
const nm=m=>art(m)[0],wins=(e,n)=>range(n,x=>x).filter(x=>beats(e,x)),loses=(e,n)=>range(n,x=>x).filter(x=>beats(x,e));
const und=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+(/^h?i[^aeo]/i.test(l[l.length-1])?' e ':' y ')+l[l.length-1],els=l=>und(l.map(e=>EL[e][0]));
const chart=n=>`<ul class="mb-ch">${range(n,e=>`<li><b>${ico(e)}${EL[e][0]}</b><span>gana a</span><em>${wins(e,n).map(x=>`<i>${ico(x)}${EL[x][0]}</i>`).join('')}</em></li>`).join('')}</ul>`;
const dex=()=>EL.map(([n],e)=>`<h4>${ico(e)}${n}</h4><div class="mb-dx">${range(F,k=>`<figure>${spr(e*F+k)}<figcaption>${nm(e*F+k)}<small>Fuerza ${k+1}</small></figcaption></figure>`).join('')}<figure>${spr(N+e*F)}<figcaption>${nm(N+e*F)}<small>Especial</small></figcaption></figure></div>`).join('');
const font=()=>{if(document.getElementById('mb-f'))return;const l=document.createElement('link');l.id='mb-f';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=VT323&display=swap';document.head.append(l)};
const name=(s,c,i)=>i<s.h?c.n(i):'La máquina',local=c=>c.g.mode==='local';
const tag=m=>`<span class="mb-t">${ico(type(m))}<b>${pow(m)}</b></span>`;
// Explica el resultado entre dos monstruos
const reason=(a,b)=>{const w=why(type(a),type(b))||why(type(b),type(a));return w?w+'.':(pow(a)===pow(b)?'Ningún elemento gana al otro y tienen la misma fuerza.':`${type(a)===type(b)?'Son del mismo elemento':'Ningún elemento gana al otro'}: decide la fuerza, ${Math.max(pow(a),pow(b))} contra ${Math.min(pow(a),pow(b))}.`)};
const U={bits:{n:'Monstrobits',time:'10 min',d:'Piedra, papel o tijera con 70 monstruos de píxeles: empieza con 3 elementos y sube hasta 10.',col:(s,i)=>PCOL[i],
  hl:(s,i)=>s.ph==='jue'&&s.p[i]<0,lock:s=>s.h>1,eye:s=>`${s.f}.${s.n}.${s.ex}.${s.ph}`,
  get rules(){return ['Todos eligen un monstruo <b>a la vez y en secreto</b>. Cada uno pelea contra los de todos los rivales y suma <b>un punto por cada uno al que gana</b>.','Primero manda el <b>elemento</b>: con 3 es un triángulo, en el que el fuego gana a la planta, la planta al agua y el agua al fuego. Con 6, cada elemento gana a dos y pierde con otros dos; con 10, gana a tres y pierde con tres.','Si ningún elemento gana al otro, manda la <b>fuerza</b>, de 1 a 6. Si también es igual, empatan.','Cada monstruo pelea <b>una sola vez</b> por fase. Ves los que le quedan a cada rival, así que puedes intentar adivinar cuál va a sacar.','Todos reciben los mismos elementos y las mismas fuerzas, combinados de otra manera. Los monstruos <b>especiales</b> pueden salir con cualquier fuerza. Por fases se juegan 5 duelos con 3 elementos, 5 con 6 y 7 con 10. Si hay empate al final, se juegan hasta tres duelos de desempate.',
    `<details class="mb-d"><summary>Quién gana a quién</summary><div class="mb-pa">${chart(10)}</div></details>`,`<details class="mb-d"><summary>Los 70 monstruos</summary><div class="mb-pa">${dex()}</div></details>`]},
  stat:(s,i)=>`${pl(s.sc[i],'punto','puntos')}${s.ph==='jue'?s.p[i]<0?' · eligiendo':' · listo':''}`,
  who(s,c){
    if(c.end){const w=lead(s);return w.length>1?`Empate entre ${und(w.map(i=>name(s,c,i)))}`:s.h===1?w[0]?'Gana la máquina':'¡Has ganado!':`¡Gana ${name(s,c,w[0])}!`}
    if(s.ph==='jue')return c.can?'Elige tu monstruo':c.me<0?'Están eligiendo':'Monstruo elegido';
    if(s.np===2){const d=duel(s.p[0],s.p[1]);return d?`¡${nm(s.p[d>0?0:1])} gana a ${nm(s.p[d>0?1:0])}!`:'¡Empate!'}
    const m=Math.max(...s.g),l=range(s.np,i=>i).filter(i=>s.g[i]===m);return m?`${und(l.map(i=>name(s,c,i)))}: ${pl(m,'punto','puntos')}`:'Nadie puntúa'},
  note:(s,c)=>s.ph==='rd'?s.np===2?reason(s.p[0],s.p[1]):'':s.ex?'Desempate: equipo nuevo para todos.':s.n===1&&s.f?`Fase nueva. Entran ${els(range(lvl(s)-s.fs[s.f-1],k=>k+s.fs[s.f-1]))}.`:'',
  hint:()=>'',
  paint(E,c){
    font();const {s,me,ui}=c,n=lvl(s),rd=s.ph==='rd';E.closest('.jg-game')?.classList.toggle('mbgo',rd&&!!c.fresh); // el resultado no se lee antes de verlo
    const v=Math.max(0,me),opp=range(s.np,i=>(v+i)%s.np).slice(1),mine=me>=0&&s.p[me]>=0,sel=mine?s.p[me]:c.can||ui.sent?ui.sel??-1:-1;
    const head=`<div class="mb-h"><span>${s.ex&&!s.fin||s.ex&&rd?'Desempate':s.fs.length>1?`Fase ${s.f+1} de ${s.fs.length}`:'Fase única'}</span><span>${n} elementos</span>${s.ex?'':`<span>Duelo ${s.n} de ${DU[n]}</span>`}</div>`;
    const who=i=>`<strong>${esc(name(s,c,i))}</strong><span class="mb-sc">${s.sc[i]}</span>`;
    // Arena: con dos, uno a cada lado; con más, en cuadrícula
    const spot=i=>{const m=rd?s.p[i]:i===v?sel:-1,all=rd?range(s.np,j=>j).filter(j=>j!==i).map(j=>duel(s.p[i],s.p[j])):[],st=!rd?'':s.g[i]?'win':all.some(d=>d<0)?'ko':'tie';
      return `<div class="mb-s ${st}"><p>${who(i)}</p><div class="mb-g">${m>=0?spr(m):`<b class="mb-q">${rd||s.p[i]<0?'?':'¡Listo!'}</b>`}</div><small>${m>=0?`${nm(m)} ${tag(m)}`:'&nbsp;'}</small>${rd?`<em>${s.g[i]?`+${s.g[i]}`:'0'}</em>`:''}</div>`};
    const arena=`<div class="mb-a ${s.np>2?'many':''} ${rd?c.fresh?'go':'':'pre'}" ${rd?'':'aria-live="polite"'}>${[v,...opp].map(spot).join(s.np===2?'<i class="mb-vs">VS</i>':'')}</div>`;
    if(rd){E.innerHTML=`<div class="mb">${head}${arena}</div>`;if(!c.end&&c.can)acts(c,[[s.ex?'Duelo de desempate':s.n<DU[n]?'Siguiente duelo':`Pasar a ${s.fs[s.f+1]} elementos`,{t:'next'},'big2']]);this.help(c,n);return}
    // Lo que le queda a cada rival y, si has tocado un monstruo tuyo, cómo le iría contra cada uno
    const chip=m=>{const d=sel<0?null:duel(sel,m);return `<li class="${d==null?'':d>0?'w':d<0?'l':'e'}" aria-label="${nm(m)}, ${EL[type(m)][0]}, fuerza ${pow(m)}${d==null?'':d>0?': le ganas':d<0?': te gana':': empate'}">${spr(m)}${tag(m)}${d==null?'':`<i>${d>0?'✓':d<0?'✗':'='}</i>`}</li>`};
    const srt=l=>l.slice().sort((a,b)=>a%N-b%N);
    const pick=me>=0&&(c.can||ui.sent)&&!mine;
    E.innerHTML=`<div class="mb">${head}${arena}
      ${pick?`<h3>Tu equipo</h3><div class="mb-m">${srt(s.tm[me]).map(m=>`<button data-m="${m}" aria-pressed="${sel===m}" aria-label="${nm(m)}, ${EL[type(m)][0]}, fuerza ${pow(m)}">${spr(m)}<b${nm(m).length>10?' style="letter-spacing:-1px"':''}>${nm(m)}</b><span class="mb-t">${ico(type(m))}${EL[type(m)][0]}<b>${pow(m)}</b></span></button>`).join('')}</div>
      <div class="mb-go"><p class="mb-i" aria-live="polite">${sel<0?'Toca un monstruo para ver a quién gana.':`<b>${nm(sel)}</b> gana a ${els(wins(type(sel),n))} y pierde con ${els(loses(type(sel),n))}. Si no, decide la fuerza.`}</p><button class="mj-btn big2" id="mb-ok" ${sel<0||!c.can?'disabled':''}>${sel<0?'Elige un monstruo':`¡Adelante, ${nm(sel)}!`}</button></div>`:''}
      ${opp.map(i=>`<h3>${s.h===1?'Le quedan a la máquina':`Le quedan a ${esc(name(s,c,i))}`}</h3><ul class="mb-r">${srt(s.tm[i]).map(chip).join('')}</ul>`).join('')}</div>`;
    E.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{if(!c.can)return;ui.sel=+b.dataset.m;c.again();document.querySelector(`.mb-m [data-m="${ui.sel}"]`)?.focus({preventScroll:true})});
    if(c.can)document.getElementById('mb-ok').onclick=()=>{if(ui.sel!=null)c.send({t:'p',m:ui.sel})};
    else if(mine&&!local(c)){const f=range(s.h,i=>i).filter(i=>s.p[i]<0).map(i=>esc(c.n(i)));c.panel.innerHTML=`<p class="gask" style="font-weight:700;margin:0 0 10px">${f.length===1?'Falta':'Faltan'} ${und(f)}.</p>`}
    this.help(c,n)},
  help(c,n){ // la tabla recuerda si estaba abierta
    c.panel.insertAdjacentHTML('beforeend',`<details class="mb-d" ${c.g.mbo??n===3?'open':''}><summary>Quién gana a quién</summary><div class="mb-pa">${chart(n)}</div></details>`);
    c.panel.lastElementChild.querySelector('summary').onclick=e=>c.g.mbo=!e.currentTarget.parentNode.open}
  }};
const at=(m,x,y,z)=>`<svg x="${x}" y="${y}" width="${z}" height="${z}" viewBox="0 0 16 16" shape-rendering="crispEdges">${body(m)}</svg>`;
const TH={bits:`<svg viewBox="0 0 160 100" aria-hidden="true"><rect width="160" height="100" fill="#c9dc8e"/><path fill="#93b558" d="M0 78h160v22H0z"/>${at(5,6,34,48)}${at(11,106,34,48)}${at(17,56,34,48)}<path fill="#1f3a2a" d="M8 10h144v4H8z"/><path fill="#4d7a4a" d="M8 18h96v4H8z"/></svg>`};
return {U,TH,REASON:{bits:'Se han jugado todos los duelos.'}};
};
}
