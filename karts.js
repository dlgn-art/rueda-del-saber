// Volantazo: carreras de karts en 3D en las que el móvil es el volante. La física y los circuitos están en karts-pista.js.
// Primero las reglas (mismo contrato que juegos-reglas.js) y después el volante, el escenario y las pantallas.
// Cada móvil mueve su kart y manda su posición a los demás (net.js, cast). A la partida solo llegan los tiempos.
{
const R=window.JUEGOS_R,{G,range,mix,rnd}=R,P=window.KARTS_P,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const PT=[10,8,6,5,4,3,2,1],OUT=8e6; // a partir de OUT, no ha llegado: cuanto más lejos, menos
const setup=s=>{s.sd=rnd(1e9);s.r=range(s.np,()=>null);s.pz=range(s.np,()=>0);s.ph='carrera'};
const order=s=>range(s.np,i=>i).sort((a,b)=>(s.r[a]??9e6)-(s.r[b]??9e6)||a-b);
const table=s=>range(s.np,i=>i).sort((a,b)=>s.pt[b]-s.pt[a]||s.wn[b]-s.wn[a]||s.r[a]-s.r[b]||a-b);
const guess=s=>range(s.np-s.h,()=>Math.round((P.build(s.ci[s.e]).N*s.vu/(P.VMAX*[.78,.88,.96][s.ni]))*1000*(.97+Math.random()*.14)));
function close(s){order(s).forEach((i,j)=>{s.pz[i]=PT[j]||0;s.pt[i]+=s.pz[i];if(!j)s.wn[i]++});s.ph='res';if(s.ci.length<2){s.ph='fin';s.fin=1}}
G.karts={min:1,max:8,online:1,need:()=>window.F3D?.load(),
  opts:[{k:'ci',l:'Circuito',o:[['c','Copa de 4'],...P.C.map((c,i)=>[i,c.n])],d:'c'},{k:'vu',l:'Vueltas',o:[[2,'2'],[3,'3'],[4,'4']],d:3},{k:'mq',l:'Completar con la máquina',o:[[8,'Hasta 8'],[4,'Hasta 4'],[0,'Solo personas']],d:8},{k:'ni',l:'Nivel de la máquina',o:[[0,'Fácil'],[1,'Normal'],[2,'Difícil']],d:1}],
  init(h,c){const np=Math.max(h,c.mq),z=()=>range(np,()=>0),s={id:rnd(1e9),h,np,ni:c.ni,vu:c.vu,ci:c.ci==='c'?mix(range(P.C.length,i=>i)).slice(0,4).sort((a,b)=>P.C[a].dif-P.C[b].dif||a-b):[c.ci],e:0,pt:z(),wn:z(),fin:0};setup(s);return s},
  can:(s,i)=>!s.fin&&i>=0&&i<s.h&&(s.ph==='res'||s.r[i]==null||s.r.slice(0,s.h).every(v=>v!=null)),
  any:s=>s.ph==='res',
  act(s,i,a){
    if(s.ph==='res'){if(a.t!=='sig')return 0;if(s.e+1>=s.ci.length){s.ph='fin';s.fin=1}else{s.e++;setup(s)}return 1}
    if(a.t==='fin'){if(s.r[i]!=null||!int(a.v,5000,9e6))return 0;s.r[i]=a.v}
    else if(a.t==='bots'){if(s.np===s.h||s.r.slice(0,s.h).some(v=>v==null)||!Array.isArray(a.r)||a.r.length!==s.np-s.h||!a.r.every(v=>int(v,5000,9e6)))return 0;a.r.forEach((v,j)=>s.r[s.h+j]=v)}
    else return 0;
    if(s.r.some(v=>v==null))return 2;close(s);return 1},
  auto:(s,i)=>s.ph==='res'?{t:'sig'}:s.r[i]==null?{t:'fin',v:9e6}:{t:'bots',r:guess(s)},
  over:s=>{if(!s.fin)return null;const w=table(s)[0];return {w:w<s.h?[w]:[],r:'karts'}}};
Object.assign(R,{ktTable:table,ktGuess:guess});

window.KARTS=({esc,range,th})=>{
const $=id=>document.getElementById(id),F=window.F3D,ava=window.FIESTA_A,store=window.RUEDA.store,NET=window.RUEDA_NET,WEB='https://dlgn-art.github.io/rueda-del-saber/#mesa-karts',PI=Math.PI,{clamp,lerp,mod,wrap,IT}=P;
const FC=['#e8772e','#3f9b45','#d9558c','#3c78b8','#6b5a52','#8d7bd8','#0f8a7e','#27364d'],MC=['#f2b61f','#b9c2cc','#c67b3c'],BOTS=['Tuerca','Chispa','Bulón','Muelle','Arandela','Pistón','Bobina'];
const nm=(c,i)=>i<c.s.h?c.s.h===1&&c.n(i)==='Tú'?'Zorro':c.n(i):BOTS[(i-c.s.h)%7],calm=matchMedia('(prefers-reduced-motion:reduce)'),touch=matchMedia('(pointer:coarse)').matches;
const time=v=>v>=OUT?'No llega':`${Math.floor(v/60000)}:${((v%60000)/1000).toFixed(2).padStart(5,'0').replace('.',',')}`;
const cfg=()=>({s:1,...store.get('ktCfg',{})}),save=o=>store.set('ktCfg',{...cfg(),...o});

/* ---------- El móvil como volante ----------
   Se usa la dirección de la gravedad vista desde la pantalla, así que da igual en qué posición se sujete.
   deviceorientation da el mismo signo en Android y en iPhone; el acelerómetro queda de reserva. */
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent),VOL=(()=>{
  let on=0,seen=0,src=0,at=0,ang=0,zero=0,raw=0,up=1,flip=1;const D=PI/180,full=[34,24,16];
  const base=()=>(typeof window.orientation==='number'?window.orientation:screen.orientation?.angle||0)+(V.rot||0);
  const g3=[0,1,0],feed=(x,y,z)=>{g3[0]=x;g3[1]=y;g3[2]=z;seen=performance.now()},now=()=>{const [x,y,z]=g3,a=base()*D,sx=x*Math.cos(a)-y*Math.sin(a),sy=x*Math.sin(a)+y*Math.cos(a);up=sy;return raw=Math.atan2(-sx*flip,Math.hypot(sy,z*.7))/D*(cfg().i?-1:1)},soft=()=>{const n=performance.now();now();ang+=(raw-ang)*(1-Math.exp((at-n)/clamp(48-Math.abs(raw-ang)*8,8,48)));at=n;return ang-zero};
  const ori=e=>{if(e.beta==null||e.gamma==null)return;src=performance.now();const b=e.beta*D,g=e.gamma*D;feed(-Math.cos(b)*Math.sin(g),Math.sin(b),Math.cos(b)*Math.cos(g))};
  const mot=e=>{const q=e.accelerationIncludingGravity;if(!q||q.x==null||performance.now()-src<700)return;const k=IOS?-1:1,m=Math.hypot(q.x,q.y,q.z)||1;feed(k*q.x/m,k*q.y/m,k*q.z/m)};
  const V={rot:0,
    start(){if(on)return;on=1;addEventListener('deviceorientation',ori);addEventListener('devicemotion',mot)},
    stop(){on=0;removeEventListener('deviceorientation',ori);removeEventListener('devicemotion',mot)},
    // En iPhone hay que pedir permiso desde un toque
    async ask(){try{if(typeof window.DeviceOrientationEvent?.requestPermission==='function'&&await DeviceOrientationEvent.requestPermission()!=='granted')return false}catch(e){return false}V.start();return true},
    ok:()=>seen>0&&performance.now()-seen<1e4, // con el móvil quieto casi no llegan avisos
    center(k=1){zero+=(clamp(now(),-28,28)-zero)*k},reset(){zero=0;flip=1},
    // Si al salir la gravedad dice que la pantalla está cabeza abajo, se corrige
    down:()=>(now(),up<-.2),flip(){flip=-flip},deg:soft,
    st(){const a=soft(),f=full[cfg().s]??30,q=clamp((Math.abs(a)-1.2)/(f-1.2),0,1);return Math.sign(a)*q**1.1}};
  return V})();
const wheelSvg='<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="41" fill="none" stroke="#1d211f" stroke-width="14"/><circle cx="50" cy="50" r="41" fill="none" stroke="#f4efe4" stroke-width="7"/><path d="M12 50h26M62 50h26M50 62v26" stroke="#1d211f" stroke-width="15"/><path d="M10 50h28M62 50h28M50 62v28" stroke="#f4efe4" stroke-width="8"/><circle cx="50" cy="50" r="14" fill="#d9302c" stroke="#f4efe4" stroke-width="4"/><path d="M50 4v12" stroke="#ffd23f" stroke-width="8"/></svg>';
const IC={turbo:'<path d="M12 9q14-2 18 10t-8 18Q8 34 8 22q0-9 4-13z" fill="#d9302c"/><path d="M12 10q-2-6 4-8" fill="none" stroke="#2e9e5b" stroke-width="4" stroke-linecap="round"/>',escudo:'<circle cx="20" cy="20" r="16" fill="#8fd8ff" opacity=".75"/><circle cx="20" cy="20" r="16" fill="none" stroke="#fff" stroke-width="2.500"/><path d="M11 15q3-6 9-6" stroke="#fff" stroke-width="3.500" fill="none" stroke-linecap="round"/>',
  alas:'<path d="M20 26Q14 6 2 8q0 14 9 18zM20 26q6-20 18-18 0 14-9 18z" fill="#fff" stroke="#5a9bd8" stroke-width="2"/><circle cx="20" cy="27" r="6" fill="#ffd23f"/>',erizo:'<path d="M20 2l4 6 7-3 0 7 7 3-5 6 4 7-8 1-2 7-7-3-7 3-2-7-8-1 4-7-5-6 7-3 0-7 7 3z" fill="#7a4a22"/><circle cx="20" cy="20" r="9" fill="#f0c890"/><circle cx="16.500" cy="19" r="2"/><circle cx="23.500" cy="19" r="2"/><circle cx="20" cy="23.500" r="2"/>',
  pringue:'<path d="M5 25q-3-9 8-10 2-8 10-5 9-2 9 6 7 3 3 10-4 8-15 7T5 25z" fill="#6fae2a"/><circle cx="14" cy="22" r="3" fill="#c9f08a"/><circle cx="25" cy="18" r="2" fill="#c9f08a"/>',tarta:'<path d="M5 22h30l-4 13H9z" fill="#c98a45"/><path d="M4 22q-1-8 7-8 1-8 9-8t9 8q8 0 7 8z" fill="#fffaf0"/><circle cx="20" cy="6" r="4" fill="#d9302c"/>',
  seismo:'<path d="M3 24l7-10 6 15 6-20 6 18 4-8h5" fill="none" stroke="#ffb52e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',petardo:'<rect x="13" y="13" width="14" height="23" rx="3" fill="#d9302c"/><path d="M13 20h14M13 28h14" stroke="#ffd23f" stroke-width="3"/><path d="M20 13q0-7 7-8" fill="none" stroke="#fff" stroke-width="2.500"/><circle cx="29" cy="5" r="4" fill="#ffb52e"/>',
  loco:'<circle cx="20" cy="20" r="14" fill="none" stroke="#c58bff" stroke-width="5"/><path d="M12 24l-4-4 4-4M28 16l4 4-4 4M9 20h22" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',pinchazo:'<path d="M5 32q-1-22 15-24 16 2 15 24z" fill="#3b3f46"/><path d="M12 32q0-13 8-14 8 1 8 14z" fill="#cfd6dd"/><path d="M27 3l-3 11" stroke="#ffd23f" stroke-width="3.500" stroke-linecap="round"/>'};
const icon=i=>`<svg viewBox="0 0 40 40" aria-hidden="true">${IC[IT[i].k]}</svg>`;

/* ---------- Mapa ---------- */
function mapa(ci,cls='',extra=''){const T=P.build(ci);let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<T.N;i+=4){a=Math.min(a,T.x[i]);b=Math.max(b,T.x[i]);c=Math.min(c,T.z[i]);d=Math.max(d,T.z[i])}
  const seg=(f,l)=>{let s='',on=0;for(let i=0;i<=T.N;i+=2){const j=i%T.N;if(f(j)){s+=`${on?'L':'M'}${T.x[j].toFixed(0)} ${T.z[j].toFixed(0)}`;on=1}else on=0}return s},ab=i=>T.el[i]==='a'||T.er[i]==='a';
  return `<svg class="${cls}" viewBox="${a-20} ${c-20} ${b-a+40} ${d-c+40}" role="img" aria-label="Mapa de ${P.C[ci].n}"><g fill="none" stroke-linejoin="round"><path d="${seg(()=>1)}" stroke="#1d211f" stroke-width="25"/><path d="${seg(i=>!T.gap[i])}" stroke="#f4efe4" stroke-width="17"/><path d="${seg(i=>ab(i)&&!T.gap[i])}" stroke="#ff8a3c" stroke-width="17"/></g><path d="M0-14v28" stroke="#d9302c" stroke-width="9"/>${T.jumps.map(j=>`<circle class="j" cx="${T.x[j.s].toFixed(0)}" cy="${T.z[j.s].toFixed(0)}" r="6" fill="#2a78c9"/>`).join('')}${extra}</svg>`}

/* ---------- Escenario ---------- */
const TH={
 huerta:{sky:'#9fdcf5',fog:[90,300],pl:'#79bf5c',road:'#77716c',k:['#ffffff','#d9302c'],side:'#6db553',wall:'#b98a4e',skirt:'#8a6a44',line:'#fff3c4'},
 puerto:{sky:'#ffd9ae',fog:[90,320],pl:'#2f86a8',road:'#b98a58',k:['#fff3dc','#2a78c9'],side:'#8a6a44',wall:'#d8d2c4',skirt:'#7a5636',line:'#e9c48c'},
 desierto:{sky:'#ffcf94',fog:[100,330],pl:'#d58a4c',road:'#a9684a',k:['#fff0cf','#c2461f'],side:'#e0a262',wall:'#b45a32',skirt:'#a04c2a',line:'#ffe2a6'},
 glaciar:{sky:'#cfeaff',fog:[80,290],pl:'#3f8fc4',road:'#a9bccb',k:['#ffffff','#2a6fd0'],side:'#f4fbff',wall:'#9fd4f2',skirt:'#bfe2f5',line:'#ffffff'},
 volcan:{sky:'#4a2230',fog:[80,300],pl:'#ff6a1a',road:'#4b4348',k:['#ffd23f','#2a2226'],side:'#5f4a48',wall:'#3a2d32',skirt:'#33262b',line:'#ff9d3c'},
 estacion:{sky:'#0d1030',fog:null,pl:null,road:'#38407c',k:['#4ff0ff','#ff5ad0'],side:'#38407c',wall:'#8a4fbf',skirt:'#1b2050',line:'#9fb0ff'}};
function mundo(T){
  const K=F.kit(),{T:X,box,sph,cyl,cone,tor,ico,pyr,grp,range:_,tree,palm}=K,D=T.D,H=TH[D.id],s=new X.Scene(),W={s,K,own:[]},N=T.N;s.background=new X.Color(H.sky);if(H.fog)s.fog=new X.Fog(H.sky,H.fog[0]*1.2,H.fog[1]*1.35);
  const lava=D.id==='volcan',esp=D.id==='estacion';s.add(new X.HemisphereLight(lava?0xffc9a8:0xffffff,lava?0xff7a3a:esp?0x8a7ae0:0xb0a080,esp?2.3:2));
  const sun=W.sun=new X.DirectionalLight(lava?0xffb78a:0xfff1d8,esp?1.8:2.2);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:1,far:120});sun.shadow.bias=-.002;sun.shadow.normalBias=.06;s.add(sun,sun.target);
  // Junta un grupo de piezas en una sola malla con color por vértice, para dibujar mucho con pocas llamadas
  const VC=new X.MeshLambertMaterial({vertexColors:true}),bake=g=>{g.updateMatrixWorld(true);const p=[],n=[],c=[],v=new X.Vector3(),nm=new X.Object3D().normalMatrix;
    g.traverse(m=>{if(!m.isMesh)return;const G=m.geometry,q=G.attributes.position,r=G.attributes.normal,ix=G.index,C=m.material.color,e=m.material.emissive,f=m.material.emissiveIntensity||0,col=e&&f?[Math.min(1,C.r+e.r*f*.5),Math.min(1,C.g+e.g*f*.5),Math.min(1,C.b+e.b*f*.5)]:[C.r,C.g,C.b];nm.getNormalMatrix(m.matrixWorld);const flat=m.material.flatShading,M=ix?ix.count:q.count,A=[];
      for(let i=0;i<M;i++){const j=ix?ix.getX(i):i;v.fromBufferAttribute(q,j).applyMatrix4(m.matrixWorld);p.push(v.x,v.y,v.z);A.push(v.x,v.y,v.z);if(!flat){v.fromBufferAttribute(r,j).applyMatrix3(nm).normalize();n.push(v.x,v.y,v.z)}else if(i%3===2){const a=A.slice(-9),u=[a[3]-a[0],a[4]-a[1],a[5]-a[2]],w=[a[6]-a[0],a[7]-a[1],a[8]-a[2]];v.set(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]).normalize();for(let k=0;k<3;k++)n.push(v.x,v.y,v.z)}c.push(...col)}});
    const G=new X.BufferGeometry();G.setAttribute('position',new X.Float32BufferAttribute(p,3));G.setAttribute('normal',new X.Float32BufferAttribute(n,3));G.setAttribute('color',new X.Float32BufferAttribute(c,3));return G};
  W.bake=g=>{const m=new X.Mesh(bake(g),VC);m.castShadow=m.receiveShadow=true;return m};
  const inst=(g,l,sh)=>{if(!l.length)return;const m=new X.InstancedMesh(bake(g),VC,l.length),o=new X.Object3D();l.forEach((q,i)=>{o.position.set(q[0],q[1],q[2]);o.scale.setScalar(q[3]||1);o.rotation.set(0,q[4]||0,0);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=!!sh;m.computeBoundingSphere();s.add(m);return m};
  let sd=11+T.ci*7;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;
  // La pista, en una sola malla
  const p=[],col=[],C=new X.Color(),quad=(a,b,c,d,h,dn)=>{C.set(h);const ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);if(ny<0!==!!dn)[b,c]=[c,b];p.push(...a,...b,...c,...b,...d,...c);for(let i=0;i<6;i++)col.push(C.r,C.g,C.b)};
  const at=(i,d,y)=>[T.x[i]-T.tz[i]*d,y,T.z[i]+T.tx[i]*d],shade=(h,k)=>'#'+C.set(h).multiplyScalar(k).getHexString();
  const dk=shade(H.road,.93),kr=H.k,ic='#7fd0f5',ic2='#95dcf9',base=T.y0-1;
  for(let i=0;i<N;i++){if(T.gap[i])continue;const j=(i+1)%N,ya=T.y[i],yb=T.gap[j]?T.y[i]:T.y[j],a=T.w[i]/2,b=T.w[j]/2,q=(da,db,ea,eb,h,ua=0,ub=0,va=0,vb=0,dn)=>quad(at(i,da,ya+ua),at(j,db,yb+va),at(i,ea,ya+ub),at(j,eb,yb+vb),h,dn);
    const rc=T.ramp[i]?(i%4<2?'#ffd23f':'#1d211f'):T.ice[i]?(i%8<4?ic:ic2):D.id==='puerto'?(i%2?H.road:dk):i%12<6?H.road:dk,kc=kr[(i>>2)%2];
    q(-a+.7,-b+.7,a-.7,b-.7,rc);if(!T.ramp[i]&&!T.ice[i]&&i%8<4)q(-.12,-.12,.12,.12,H.line,.02,.02,.02,.02);
    for(const sg of [-1,1]){const e=sg<0?T.el[i]:T.er[i];q(sg*(a-.7),sg*(b-.7),sg*a,sg*b,kc,0,.06,0,.06);
      if(e==='g'){const S=P.SH;q(sg*a,sg*b,sg*(a+S),sg*(b+S),i%10<5?H.side:shade(H.side,.95));q(sg*(a+S),sg*(b+S),sg*(a+S),sg*(b+S),H.wall,0,.7,0,.7);q(sg*(a+S),sg*(b+S),sg*(a+S+.4),sg*(b+S+.4),shade(H.wall,1.12),.7,.7,.7,.7);quad(at(i,sg*(a+S+.4),ya+.7),at(j,sg*(b+S+.4),yb+.7),at(i,sg*(a+S+1+(ya-base)*.3),base),at(j,sg*(b+S+1+(yb-base)*.3),base),H.skirt)}
      else if(e==='m'){const w=(i>>2)%2?H.wall:shade(H.wall,.86);q(sg*a,sg*b,sg*a,sg*b,w,0,.95,0,.95);q(sg*a,sg*b,sg*(a+.5),sg*(b+.5),kc,.95,.95,.95,.95);const dn=ya-base>5?-1.5:base-ya;q(sg*(a+.5),sg*(b+.5),sg*(a+.5),sg*(b+.5),shade(H.wall,.8),.95,dn,.95,dn)}
      else{q(sg*a,sg*b,sg*a,sg*b,H.skirt,.06,-1.4,.06,-1.4)}}
    if(T.el[i]!=='g'||T.er[i]!=='g')q(-a,-b,a,b,shade(H.skirt,.7),-1.4,-1.4,-1.4,-1.4,1);
    if(T.gap[mod(i-1,N)]||T.gap[j]){const v=T.gap[j]?[i,ya]:[i,ya];quad(at(i,-a,v[1]),at(i,a,v[1]),at(i,-a,v[1]-1.4),at(i,a,v[1]-1.4),kr[1])}}
  // Salida a cuadros
  for(let r=0;r<3;r++)for(let c=0;c<14;c++){const w=T.w[0]-1.4,u=c/14*w-w/2,v=u+w/14,z=(r-1.5)*.95,Q=(d,k)=>[T.x[0]+T.tx[0]*(z+k)-T.tz[0]*d,T.y[0]+.03,T.z[0]+T.tz[0]*(z+k)+T.tx[0]*d];quad(Q(u,0),Q(u,.95),Q(v,0),Q(v,.95),(r+c)%2?'#1d211f':'#ffffff')}
  const g=new X.BufferGeometry();g.setAttribute('position',new X.Float32BufferAttribute(p,3));g.setAttribute('color',new X.Float32BufferAttribute(col,3));g.computeVertexNormals();
  const road=new X.Mesh(g,new X.MeshLambertMaterial({vertexColors:true,side:X.DoubleSide,emissive:esp?0x1a2050:lava?0x1a0e0c:0}));road.receiveShadow=true;s.add(road);
  if(esp)road.material=new X.MeshBasicMaterial({vertexColors:true,side:X.DoubleSide});
  if(H.pl){const m=new X.Mesh(new X.PlaneGeometry(1400,1400),new X.MeshLambertMaterial({color:H.pl,emissive:lava?0xff4a00:0,emissiveIntensity:lava?.55:0}));m.rotation.x=-PI/2;m.position.y=T.y0;m.receiveShadow=true;s.add(m);W.plane=m}
  // Salida, bandas de turbo y pilares
  const yw=(i)=>Math.atan2(T.tx[i],T.tz[i]),w0=T.w[0]/2+1.2,ban=K.canv(512,96,(c,w,h)=>{c.fillStyle='#d9302c';c.fillRect(0,0,w,h);for(let i=0;i<32;i++){c.fillStyle=i%2?'#fff':'#1d211f';c.fillRect(i*16,0,16,12);c.fillRect(i*16+16,h-12,16,12)}c.fillStyle='#fff';c.font='800 54px Fraunces,Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('VOLANTAZO',w/2,h/2+3)}),sg=new X.Mesh(new X.PlaneGeometry(w0*2,2.2),new X.MeshBasicMaterial({map:ban,side:X.DoubleSide})),arch=grp(sg,box('#f4efe4',[-w0,2.6,0],[.6,6.6,.6]),box('#f4efe4',[w0,2.6,0],[.6,6.6,.6]));
  sg.position.y=5;sg.rotation.y=PI;arch.position.set(...at(0,0,T.y[0]));arch.rotation.y=yw(0);s.add(arch);
  const pt=K.canv(64,128,(c,w,h)=>{c.fillStyle='#ff7a1a';c.fillRect(0,0,w,h);c.fillStyle='#ffe95a';for(let i=0;i<3;i++){c.beginPath();c.moveTo(4,38+i*42);c.lineTo(32,8+i*42);c.lineTo(60,38+i*42);c.lineTo(60,52+i*42);c.lineTo(32,22+i*42);c.lineTo(4,52+i*42);c.fill()}});pt.wrapT=pt.wrapS=X.RepeatWrapping;W.pt=pt;
  const pm=new X.MeshBasicMaterial({map:pt,side:X.DoubleSide});for(const b of T.pads){const i=b.s,j=(i+3)%N,k=mod(i-2,N),u=b.w||2.1,A=new X.BufferGeometry(),v=[...at(k,b.d-u,T.y[k]+.05),...at(k,b.d+u,T.y[k]+.05),...at(j,b.d-u,T.y[j]+.05),...at(j,b.d+u,T.y[j]+.05)],m=Math.max(1,Math.round(u/2.1));A.setAttribute('position',new X.Float32BufferAttribute(v,3));A.setAttribute('uv',new X.Float32BufferAttribute([0,0,m,0,0,1,m,1],2));A.setIndex([0,1,2,1,3,2]);s.add(new X.Mesh(A,pm))}
  if(H.pl){const l=[];for(let i=6;i<N;i+=13)if(!T.gap[i]&&(T.el[i]!=='g'||T.er[i]!=='g')&&T.y[i]-T.y0>1.5)for(const d of [-1,1]){const q=at(i,d*(T.w[i]/2-1.2),T.y0-1);let bad=0;for(let j=0;j<N;j+=2)if(Math.min(mod(i-j,N),mod(j-i,N))>20&&Math.hypot(T.x[j]-q[0],T.z[j]-q[2])<T.w[j]/2+1)bad=1;if(!bad)l.push([...q,T.y[i]-T.y0-.3])}const o=new X.Object3D(),m=new X.InstancedMesh(bake(cyl(H.skirt,[0,.5,0],[.55,1,.55])),VC,l.length||1);l.forEach((q,i)=>{o.position.set(q[0],q[1],q[2]);o.scale.set(1,q[3]+1,1);o.updateMatrix();m.setMatrixAt(i,o.matrix)});if(l.length){m.computeBoundingSphere();s.add(m)}}
  // Decorado, lejos de la pista
  const free=(x,z,r)=>{for(let i=0;i<N;i+=3)if(Math.hypot(T.x[i]-x,T.z[i]-z)<T.w[i]/2+r)return 0;return 1},sc=(n,r,far,y,a=.8,b=.6)=>{const l=[];n=Math.round(n*(D.id==='glaciar'?.95:1.3));for(let t=0;t<n*8&&l.length<n;t++){const i=Math.floor(rr()*N),d=(rr()<.5?-1:1)*(T.w[i]/2+r+rr()*far),q=at(i,d,y);if(free(q[0],q[2],r))l.push([...q,a+rr()*b,rr()*6.3])}return l};
  let cx=0,cz=0;for(let i=0;i<N;i++){cx+=T.x[i]/N;cz+=T.z[i]/N}
  const y=T.y0,far=(n,r0,r1)=>range(n,i=>{const a=i/n*6.283+rr()*.4,r=r0*1.35+rr()*(r1-r0);return [cx+Math.cos(a)*r,cz+Math.sin(a)*r]});
  if(D.id==='huerta'){
    inst(tree(0,0,0,1),sc(90,9,60,y,.9,.7),1);inst(grp(cyl('#7a5230',[0,.9,0],[.3,1.8,.3]),ico('#3f8f3a',[0,3,0],1.8),...range(9,i=>pyr('#ff8a1f',[Math.cos(i*2.4)*1.65,2.5+i%4*.45,Math.sin(i*2.4)*1.65],.36))),sc(70,8.5,30,y),1);
    inst(grp(box('#d9302c',[0,2.2,0],[8,4.4,6]),box('#fff3dc',[0,1.5,3.05],[2.4,3,.1]),pyr('#6b4a3a',[0,5.8,0],[6.4,3,5.2],[0,PI/4,0])),sc(5,16,30,y,1,.3),1);inst(grp(...range(5,i=>box('#5a8f2f',[0,.35,i*1.6-3.2],[8,.7,.8]))),sc(26,14,40,y,1,.3));
    for(const [x,z] of far(14,230,290))s.add(ico('#8fcf7a',[x,y-8,z],[45,26,45]))}
  else if(D.id==='puerto'){
    const boat=(c)=>grp(box(c,[0,.7,0],[3,1.6,8]),pyr(c,[0,.7,4.4],[2.1,2.6,.8],[PI/2,PI/4,0]),box('#fffaf0',[0,2.2,-1.5],[2.2,1.8,3]),cyl('#7b4a2a',[0,3.4,1.4],[.12,5,.12]),box('#fff3dc',[.9,3.8,1.4],[1.8,2.8,.08]));inst(boat('#d9302c'),sc(12,9,50,y));inst(boat('#2a78c9'),sc(12,9,60,y));inst(boat('#2e9e5b'),sc(9,12,70,y));
    inst(grp(...range(9,i=>box(['#d9302c','#2a78c9','#e9b000','#2e9e5b','#ee7623'][i*7%5],[(i%3-1)*2.7,1.7+Math.floor(i/3)*2.6,0],[2.5,2.5,7])),box('#4a4f58',[0,.1,0],[9.5,1,8.5])),sc(12,11,34,y),1);inst(grp(cone('#ee7623',[0,1.2,0],[.7,2.4,.7]),cyl('#fff',[0,1.1,0],[.5,.4,.5])),sc(30,4,20,y));
    const f=grp(...range(5,i=>cyl(i%2?'#d9302c':'#fffaf0',[0,3+i*5,0],[3.4-i*.35,5,3.4-i*.35])),cyl('#ffd23f',[0,29,0],[1.5,3,1.5],null,{em:0xffaa00}),cone('#d9302c',[0,31.6,0],[2.3,2.4,2.3]),ico('#7d7468',[0,0,0],[9,4,9]));const q=sc(1,22,30,y)[0];if(q){f.position.set(q[0],y,q[2]);s.add(W.bake(f))}W.sea=1}
  else if(D.id==='desierto'){
    inst(grp(cyl('#c4683a',[0,5,0],[7,10,7]),cyl('#e09a5a',[0,10.6,0],[7.4,1.4,7.4]),cyl('#b35530',[1.5,13,0],[5,5,5]),cyl('#e6aa6c',[1.5,16,0],[5.2,1,5.2])),sc(30,14,60,y,.8,.9),1);inst(grp(cyl('#3f8f4a',[0,2.6,0],[.6,5.2,.6]),sph('#3f8f4a',[0,5.2,0],.6),cyl('#3f8f4a',[1.2,2.8,0],[.35,1.6,.35]),box('#3f8f4a',[.7,2.2,0],[1.2,.6,.6]),cyl('#3f8f4a',[-1.1,3.6,0],[.35,1.4,.35]),box('#3f8f4a',[-.6,3,0],[1.2,.6,.6])),sc(60,8.5,40,y,1,.9),1);inst(ico('#b86a40',[0,.5,0],1.5),sc(60,8.5,50,y,.6,1.6));
    for(const [x,z] of far(16,210,280))s.add(cyl('#c4683a',[x,y+16,z],[26,50,26]),cyl('#e6aa6c',[x,y+42,z],[27,3,27]))}
  else if(D.id==='glaciar'){
    inst(grp(ico('#ffffff',[0,.6,0],[3.6,3.2,3]),ico('#bfe8ff',[2,.2,1],[2.2,2,2])),sc(70,9,60,y,.7,1.4));inst(grp(ico('#f4fbff',[0,-.2,0],[3.4,1.6,3.4]),cyl('#6b4a33',[0,1.6,0],[.3,1.4,.3]),cone('#2f7f6a',[0,3,0],[1.9,2.6,1.9]),cone('#3f937c',[0,4.6,0],[1.4,2.2,1.4]),cone('#ffffff',[0,5.9,0],[.9,1.5,.9])),sc(50,9.5,40,y),1);
    for(const [x,z] of far(15,210,280))s.add(pyr('#e8f6ff',[x,y+20,z],[34,60,34],[0,rr()*3,0]))}
  else if(D.id==='volcan'){
    inst(grp(ico('#3a2b30',[0,.5,0],[2.4,3,2.2]),ico('#5a3f3c',[1.6,.2,.8],[1.5,1.6,1.4])),sc(110,8,60,y,.6,1.4));inst(ico('#ffb52e',[0,.2,0],[1.6,.5,1.6]),sc(50,5,50,y));let best=[0,0,0];for(let k=0;k<200;k++){const x=cx+(rr()-.5)*220,z=cz+(rr()-.5)*220;let r=1e9;for(let i=0;i<N;i+=4)r=Math.min(r,Math.hypot(T.x[i]-x,T.z[i]-z)-T.w[i]/2);if(r>best[2])best=[x,z,r]}
    const r=Math.min(34,best[2]-3);s.add(W.bake(grp(cone('#4a353a',[best[0],y+r*.55,best[1]],[r,r*1.2,r]),cyl('#ff7a1f',[best[0],y+r*.98,best[1]],[r*.2,r*.06,r*.2],null,{em:0xff5500}))));W.smoke=range(6,i=>{const m=ico('#8a6a68',[best[0],y+r,best[1]],1,null,{op:.55});m.k=i/6;m.y0=y+r*1.02;m.r=r*.13;s.add(m);return m});
    for(const [x,z] of far(12,210,270))s.add(cone('#5a3038',[x,y+24,z],[46,70,46]))}
  else{
    const v=[];for(let i=0;i<1100;i++){const a=rr()*6.283,e=Math.acos(2*rr()-1),r=330+rr()*120;v.push(cx+r*Math.sin(e)*Math.cos(a),r*Math.cos(e),cz+r*Math.sin(e)*Math.sin(a))}const q=new X.BufferGeometry();q.setAttribute('position',new X.Float32BufferAttribute(v,3));s.add(new X.Points(q,new X.PointsMaterial({color:0xffffff,size:1.9})));
    s.add(sph('#e58a4e',[cx-260,-30,cz-200],60),tor('#f3d9a4',[cx-260,-30,cz-200],[92,92,26],[1.3,.3,0]),sph('#58b8a6',[cx+270,20,cz+90],44),sph('#b06ad0',[cx-20,-120,cz+30],50),sph('#e9d36a',[cx+90,80,cz-320],26));
    for(let i=60;i<N-20;i+=88){if(T.gap[i])continue;const h=tor(i%2?'#ff5ad0':'#4ff0ff',[0,0,0],[T.w[i]/2+2.4,T.w[i]/2+2.4,2.6],null,{em:i%2?0xaa2288:0x1188aa});h.position.set(...at(i,0,T.y[i]+1.6));h.rotation.y=yw(i);s.add(h)}
    inst(grp(cyl('#dfe6ee',null,[1.2,3.4,1.2],[0,0,PI/2]),box('#4f7fd0',[0,0,4.5],[2.6,.2,5]),box('#4f7fd0',[0,0,-4.5],[2.6,.2,5])),sc(16,16,40,6,1,1));inst(ico('#6a5f94',null,2.4),sc(60,11,70,-10,.5,1.8))}
  // Cajas sorpresa
  const bt=K.canv(128,128,(c,w)=>{c.fillStyle='#ffb52e';c.fillRect(0,0,w,w);c.strokeStyle='#8a4f10';c.lineWidth=14;c.strokeRect(7,7,w-14,w-14);c.fillStyle='#fff';c.strokeStyle='#8a4f10';c.lineWidth=12;c.lineJoin='round';c.font='800 92px Fraunces,Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.strokeText('?',w/2,w/2+6);c.fillText('?',w/2,w/2+6)}),bg=new X.BoxGeometry(1.7,1.7,1.7),bm=new X.MeshLambertMaterial({map:bt,emissive:0x553300});
  W.box=T.boxes.map(b=>{const m=new X.Mesh(bg,bm);m.castShadow=true;m.position.set(...at(b.s,b.d,T.y[b.s]+1.35));m.y0=m.position.y;s.add(m);return m});
  // Estorbos que cruzan la pista
  const hz={huerta:()=>grp(ico('#fffaf0',[0,1.1,0],[1,.85,1.3]),sph('#3b3338',[0,1.5,1.3],[.4,.45,.5]),...[-1,1].flatMap(a=>[-1,1].map(b=>cyl('#3b3338',[a*.45,.3,b*.6],[.13,.7,.13])))),puerto:()=>grp(cyl('#8a4f20',[0,1.1,0],[1.1,2.2,1.1]),tor('#4a4f58',[0,.6,0],[1.1,1.1,1],[PI/2,0,0]),tor('#4a4f58',[0,1.7,0],[1.1,1.1,1],[PI/2,0,0])),desierto:()=>ico('#a5542f',[0,1.3,0],1.4),glaciar:()=>grp(sph('#27364d',[0,1.1,0],[.85,1.15,.75]),sph('#ffffff',[0,1,.25],[.62,.9,.6]),sph('#27364d',[0,2.4,0],.6),cone('#f0a020',[0,2.35,.7],[.2,.5,.2],[PI/2,0,0])),volcan:()=>ico('#ff7a1f',[0,1.3,0],1.4,null,{em:0xff4400}),estacion:()=>grp(sph('#c9d4e2',[0,1.4,0],1.2),tor('#ff5ad0',[0,1.4,0],[1.7,1.7,1.4],[PI/2,0,0]),sph('#4ff0ff',[0,2,.8],.4))}[D.id];
  // Los que no se mueven y los que caen o brotan por turnos, con su marca de aviso en el suelo
  const fx={huerta:()=>grp(sph('#ee7623',[0,1,0],[1.5,1.1,1.5]),...range(6,i=>sph('#d9601a',[Math.cos(i*1.05)*.75,1,Math.sin(i*1.05)*.75],[.85,1.12,.85])),cyl('#4f7f2a',[0,2.2,0],[.2,.6,.2])),puerto:()=>grp(box('#a8672f',[0,1.1,0],[2.4,2.2,2.4]),box('#6e4019',[0,.25,0],[2.55,.3,2.55]),box('#6e4019',[0,1.95,0],[2.55,.3,2.55])),desierto:()=>grp(cyl('#3f8f4a',[0,1.6,0],[.7,3.2,.7]),sph('#3f8f4a',[0,3.2,0],.7),box('#3f8f4a',[0,1.6,0],[2.6,.5,.5]),cyl('#3f8f4a',[1.25,2.2,0],[.35,1.4,.35]),cyl('#3f8f4a',[-1.25,2.1,0],[.35,1.2,.35])),glaciar:()=>grp(box('#8fd4f5',[0,1.1,0],[2.4,2.2,2.2],[0,.3,0]),box('#d5f1ff',[.1,2.3,0],[1.9,.35,1.7],[0,.3,0])),volcan:()=>grp(ico('#2c2126',[0,1,0],[1.6,1.7,1.5]),ico('#ff7a1f',[.5,.5,.9],.6,null,{em:0xff4400})),estacion:()=>grp(ico('#8f82c0',[0,1.3,0],1.5),ico('#6a5f94',[.9,.9,.5],.8))}[D.id];
  const cae={huerta:()=>grp(cyl('#a8672f',[0,1.3,0],[1.9,2.6,1.9]),cyl('#6e4019',[0,.5,0],[2,.35,2]),cyl('#6e4019',[0,2.1,0],[2,.35,2]),cyl('#e7c98f',[0,5.6,0],[.18,6,.18])),puerto:()=>grp(cyl('#4a4f58',[0,3,0],[.35,4.6,.35]),tor('#4a4f58',[0,5.4,0],[.7,.7,.7]),box('#4a4f58',[0,.6,0],[3.4,.7,.7]),pyr('#4a4f58',[1.7,1.2,0],[.6,1.2,.6]),pyr('#4a4f58',[-1.7,1.2,0],[.6,1.2,.6])),desierto:()=>grp(ico('#b86a40',[0,1.6,0],[2,1.7,2]),ico('#8f4a2a',[.8,2.6,.3],1)),glaciar:()=>cone('#a9e2ff',[0,2.6,0],[1.7,5.2,1.7],[PI,0,0]),volcan:()=>grp(cyl('#ff5a10',[0,3,0],[1.3,6.4,1.3],null,{em:0xff4400}),cyl('#ffd23f',[0,3.2,0],[.7,7,.7],null,{em:0xffaa00}),ico('#ffb52e',[0,6.4,0],1.7,null,{em:0xff6600})),estacion:()=>grp(cyl('#ff5ad0',[0,6,0],[.9,12,.9],null,{em:0xff2299}),cyl('#ffffff',[0,.15,0],[2,.3,2],null,{em:0xffffff}))}[D.id];
  // Los chorros salen del suelo; lo demás cae de arriba
  W.up=lava?1:0;const once={},mk=(k,f)=>{const g=once[k]||=bake(f()),m=new X.Mesh(g,VC);m.castShadow=true;return m},rg=new X.CircleGeometry(2.5,24),avi=K.canv(128,128,(c,w)=>{c.fillStyle='#1d211f';c.beginPath();c.arc(64,64,63,0,7);c.fill();c.fillStyle='#ffd23f';c.beginPath();c.arc(64,64,54,0,7);c.fill();c.fillStyle='#d9302c';c.font='800 92px Fraunces,Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('!',64,70)});rg.rotateX(-PI/2);
  W.haz=T.haz.map(h=>{const m=h.k==='m'?mk('m',hz):h.k==='f'?mk('f',fx):mk('c',cae);m.h=h;s.add(m);m.position.set(...at(h.s,h.d0,T.y[h.s]));m.rotation.y=yw(h.s)+(h.k==='f'?h.d0:0);if(h.k==='c'){const a=m.av=new X.Mesh(rg,new X.MeshBasicMaterial({map:avi,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}));a.position.set(...at(h.s,h.d0,T.y[h.s]+.07));a.rotation.y=yw(h.s)+PI;s.add(a)}return m});
  W.at=at;W.dispose=()=>{s.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry&&!o.geometry.keep)o.geometry.dispose();for(const m of [o.material].flat())if(m&&!m.keep){m.map?.dispose();m.dispose()}});sun.dispose();s.clear()};
  return W}
function kart(W,i,name){
  const {K}=W,{T:X,box,sph,cyl,cone,ico,grp,char}=K,c=FC[i%8],d='#1d211f',g=new X.Group(),B=new X.Group(),ch=char(i);ch.scale.setScalar(.82);ch.position.set(0,.12,-.25);if(ch.P){ch.P.l.visible=ch.P.r.visible=false}
  const w=(x,z,r)=>grp(cyl(d,[x,r,z],[r,.42,r],[0,0,PI/2]),cyl('#f4efe4',[x*1.02,r,z],[r*.5,.45,r*.5],[0,0,PI/2])),vis=grp(box(c,[0,.42,.1],[1.25,.34,2.5]),box(c,[0,.52,1.25],[.85,.3,.8]),box('#fffaf0',[0,.3,1.72],[1.5,.16,.3]),box('#fffaf0',[0,.45,0],[1.5,.18,1.1]),box(c,[0,.95,-1.05],[1.2,.8,.22]),cyl('#8a929c',[-.4,.62,-1.4],[.15,.5,.15],[PI/2,0,0]),cyl('#8a929c',[.4,.62,-1.4],[.15,.5,.15],[PI/2,0,0]),box('#ffd23f',[0,.69,1.2],[.3,.06,.8]),cyl(d,[0,1.02,.55],[.3,.07,.3],[1.1,0,0]),w(-.82,-.85,.44),w(.82,-.85,.44));
  const ho=[];ch.traverse(m=>{if(m.isMesh&&(m.parent===ch.P?.l||m.parent===ch.P?.r))ho.push(m)});ho.forEach(m=>m.parent.remove(m));vis.add(ch);const body=W.bake(vis);B.add(body);
  const f=[-1,1].map(x=>{const h=new X.Group(),m=W.bake(grp(cyl(d,null,[.38,.36,.38],[0,0,PI/2]),cyl('#f4efe4',[x*.03,0,0],[.2,.38,.2],[0,0,PI/2])));h.add(m);h.position.set(x*.78,.38,1.02);B.add(h);return h});
  const sh=sph('#9fdcff',[0,1.1,0],2,null,{op:.33}),fl=grp(cone('#ffb52e',[-.4,.62,-2.1],[.24,1.2,.24],[-PI/2,0,0],{em:0xff7a00}),cone('#ffb52e',[.4,.62,-2.1],[.24,1.2,.24],[-PI/2,0,0],{em:0xff7a00})),al=[-1,1].map(x=>{const q=grp(cone('#ffffff',[x*1.5,.2,0],[.7,2.6,.12],[0,0,-x*PI/2+x*.25]),cone('#dbeeff',[x*1.2,-.2,-.35],[.5,2,.1],[0,0,-x*PI/2-x*.1]));q.position.set(x*.55,1.2,-.4);return q}),sp=[-1,1].map(x=>ico('#ffd23f',[x*.85,.15,-1.3],.26,null,{basic:1}));
  B.add(sh,fl,...al,...sp);g.add(B);let tag=null;
  if(name){tag=new X.Sprite(new X.SpriteMaterial({map:K.canv(256,64,(q,w,h)=>{q.font='800 38px "Nunito Sans",sans-serif';q.textAlign='center';q.textBaseline='middle';q.lineWidth=9;q.lineJoin='round';q.strokeStyle='#1d211f';q.strokeText(name,w/2,h/2);q.fillStyle='#fff';q.fillText(name,w/2,h/2)}),transparent:true,depthWrite:false}));tag.scale.set(4.4,1.1,1);tag.position.y=3.3;g.add(tag)}
  W.s.add(g);let sn=0,yaw=0,roll=0;
  return {g,B,tag,upd(k,dt,t,go){
    g.visible=k.own||!!k.seen;g.position.set(k.x,k.y,k.z);g.rotation.y=k.th;const T=k.trk;sn=k.spin>0?sn+dt*13:0;yaw+=((k.dr?-k.dr*.42:0)-yaw)*Math.min(1,dt*9);roll+=((k.steer||0)*clamp(k.v/25,0,1)*.1-roll)*Math.min(1,dt*8);B.rotation.set(k.air?-.12:k.slope||0,yaw+sn,roll+(k.st?Math.sin(t*9)*.5:0));
    B.position.y=k.air?0:Math.abs(Math.sin(t*22+i))*.03*(k.v>3?1:0)+(k.flat>0?Math.abs(Math.sin(t*16))*.16:0);f.forEach(h=>h.rotation.y=-(k.steer||0)*.45);
    sh.visible=k.shield>0;fl.visible=k.turbo>0;if(fl.visible)fl.scale.set(1,1,.8+Math.random()*.6);al.forEach((q,j)=>{q.visible=k.fly>0;q.rotation.z=(j?1:-1)*Math.sin(t*14)*.4});sp.forEach(q=>{q.visible=!!k.dr&&!k.air;q.scale.setScalar(.12+Math.random()*.24);q.position.y=.1+Math.random()*.25});
    body.visible=!(k.inv>0&&!k.spin&&Math.floor(t*12)%3===0)}}}

/* ---------- Carrera en pantalla ---------- */
function carrera(c,host){
  const g=c.g,s=c.s,me=c.me,T=P.build(s.ci[s.e]),D=T.D,sala=s.h>1,boss=!sala||!!g.host,sd=s.sd,name=i=>nm(c,i),K=()=>g.S?.s?.sd===sd?g.S.s:s,onAir=i=>!!g.S?.pl.find(p=>p.p===g.S.st[i])?.on;
  const el=document.createElement('div');el.className='kt';const N8=s.np;
  el.innerHTML=`<div class="kt-c"></div><div class="kt-nata" hidden></div><div class="kt-pos"><b>1</b><span>º</span></div><div class="kt-top"><span class="kt-lap"></span><span class="kt-tm">0:00,0</span></div><div class="kt-map">${mapa(T.ci,'',range(N8,i=>`<circle r="${i===me?16:12}" fill="${FC[i%8]}" stroke="${i===me?'#fff':'#1d211f'}" stroke-width="${i===me?5:3}"/>`).join(''))}</div>
   <div class="kt-msg" role="status" aria-live="polite"></div><div class="kt-hit" aria-live="polite"></div><div class="kt-w">${wheelSvg}</div>
   <div class="kt-it"><i></i><small></small></div><div class="kt-lado"><span>◀ Toca este lado</span><span>Toca este lado ▶</span></div><button class="kt-m" type="button" aria-label="Menú"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button><div class="kt-menu" hidden></div>`;
  document.body.append(el);document.documentElement.classList.add('kt-on');const q=x=>el.querySelector(x),W=mundo(T),X=W.K.T,cam=new X.PerspectiveCamera(66,1,.1,700);let dead=0,ph='espera',lastC=0,lastB=0,lastA=0,cd=0,cd0=0,endAt=0,sent=0,ready={},goAt=0,shake=0,fov=66,wrong=0,resAt=0;
  const ctl={st:0,dr:0,br:0,use:0},key={},btn={l:0,r:0};let man=0;
  const say=(t,ms=1500,cls='')=>{const m=q('.kt-msg');m.textContent=t;m.className='kt-msg on '+cls;clearTimeout(m.z);m.z=setTimeout(()=>m.className='kt-msg',ms)},hit=(t)=>{const m=q('.kt-hit');m.textContent=t;m.classList.add('on');clearTimeout(m.z);m.z=setTimeout(()=>m.classList.remove('on'),1900)};
  const buzz=n=>{try{navigator.vibrate?.(n)}catch(e){}},pos=k=>[k.x,k.y+1,k.z],B=(k,n,cols,o)=>{if(!calm.matches)W.K.burst(W.s,pos(k),n,cols,{sz:.35,v:5,up:8,g:20,ms:800,...o})};
  const cast=o=>{if(sala)g.cast?.({...o,s:sd})},WHY={erizo:'un erizo',pringue:'el pringue',petardo:'el petardo',estorbo:''};
  const Z=P.race({track:T,np:s.np,laps:s.vu,me,own:i=>i===me||boss&&i>=s.h,level:s.ni,on(t,a,b,d){
    if(dead)return;const mio=a?.i===me;
    if(t==='manda')return cast(a);
    if(t==='caja'){const m=W.box[a];if(!calm.matches&&Math.hypot(m.position.x-cam.position.x,m.position.z-cam.position.z)<70)W.K.burst(W.s,[m.position.x,m.position.y,m.position.z],9,['#ffb52e','#ffe08a','#8a4f10'],{sz:.55,v:6,up:7,g:22,ms:700});if(b.i===me)buzz(25);return}
    if(t==='golpe'){B(a,10,['#ffd23f','#ff5a1f','#fff']);if(mio){shake=.6;buzz([60,40,90]);if(b!=='petardo')hit(b==='estorbo'?'¡Cuidado con los peligros!':`¡Te ha dado ${WHY[b]}${d>=0&&d!==me?' de '+name(d):''}!`)}else if(d===me)hit(`¡Le has dado a ${name(a.i)}!`);return}
    if(t==='efecto'){if(b===me)hit(a==='tarta'?'¡Tarta para los de delante!':'¡Tiembla toda la pista!');else if(a==='seismo'){shake=.9;hit(`${name(b)} hace temblar la pista`)}else if(Z.K[me]?.nata>0){hit(`${name(b)} te tira una tarta`);nata()}return}
    if(t==='cae'&&!mio)return;if(t==='chispa'){B(a,6,['#ffd23f','#ff9d3c'],{v:3,up:4});return}
    if(!mio)return;
    if(t==='cae'){say('¡Te caes!',1100,'bad');buzz(160)}else if(t==='objeto'){buzz(20);say(`${IT[b].n}`,900)}else if(t==='malo'){say(`${IT[b].n}: ${IT[b].v}`,2000,'bad');buzz([80,50,80])}else if(t==='escudo'){hit('La pompa te ha salvado');buzz(40)}else if(t==='choca'){shake=.25;buzz(35)}else if(t==='roce')buzz(12);else if(t==='banda')buzz(20);else if(t==='meta')meta(a)}});
  const M=Z.K[me],view=()=>M||Z.K[0],U=Z.K.map(k=>kart(W,k.i,k.i===me?'':name(k.i).slice(0,12))),dots=[...el.querySelectorAll('.kt-map circle:not(.j)')],obj=new Map();
  const nata=()=>{const n=q('.kt-nata');n.innerHTML=range(6,i=>`<svg viewBox="0 0 100 100" style="left:${[8,42,66,20,54,34][i]}%;top:${[6,-4,18,42,48,20][i]}%;width:${26+i%3*7}%;transform:rotate(${i*70}deg)"><path d="M50 6q14 0 18 14t18 12q12 8 4 20t2 22q-4 16-20 12t-20 8q-16 6-22-8T12 68q-10-12 0-24T20 22Q32 6 50 6z" fill="#fffaf0"/><path d="M34 34q14-12 30 2" stroke="#ead9bd" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`).join('')};
  function meta(k){Z.rank();const p=k.rk;say(p===1?'¡Primero!':`¡${p}.º!`,3000,'big');buzz([80,60,80,60,200]);B(k,24,['#ffd23f','#e0457b','#2a78c9','#2e9e5b'],{ms:1500,up:12});finish(k.fin);el.classList.add('done');if(sala)setTimeout(()=>!dead&&say('Esperando a que lleguen los demás…',6e4,'low'),3000)}
  const finish=v=>{if(sent)return;sent=v;g.send({t:'fin',v})};
  /* Mandos */
  const mode=()=>touch?'v':'t',setMode=()=>{man=mode()==='t'||!VOL.ok();el.classList.toggle('tac',!!man&&touch)};
  // Un toque en cualquier sitio lanza el objeto antes de tiempo. Sin sensor de giro, se conduce tocando un lado u otro.
  const C0=q('.kt-c'),lado=e=>{const o=VOL.rot;return (o?(o>0?e.clientY/innerHeight:1-e.clientY/innerHeight):e.clientX/innerWidth)<.5?'l':'r'};
  C0.onpointerdown=e=>{e.preventDefault();if(!man)return void(ctl.use=1);if(touch){btn.l=btn.r=0;btn[lado(e)]=1;el.classList.add('ya')}};C0.onpointermove=e=>{if(touch&&man&&(btn.l||btn.r)){btn.l=btn.r=0;btn[lado(e)]=1}};C0.onpointerup=C0.onpointercancel=C0.onpointerleave=()=>{btn.l=btn.r=0};
  // En el móvil los objetos se lanzan solos cuando vienen bien, y como mucho a los seis segundos
  let itT=0;const solo=dt=>{if(!M||M.it<0||M.fin){itT=0;return}itT+=dt;const t=IT[M.it].k,i=Math.floor(M.s),ahead=(n,f)=>range(n,j=>f((i+j)%T.N)).some(Boolean),near=(a,b)=>Z.K.some(k=>k!==M&&!k.fin&&k.T-M.T>a&&k.T-M.T<b);
    const ok=t==='turbo'?!ahead(26,j=>Math.abs(T.k[j])>.025||T.gap[j]):t==='alas'?ahead(24,j=>T.el[j]==='a'||T.er[j]==='a'):t==='erizo'?near(4,60):t==='pringue'?near(-25,-3):t==='tarta'||t==='seismo'?M.rk>1:1;if(itT>.9&&ok||itT>6)ctl.use=1};
  const kd=e=>{const m={ArrowLeft:'l',a:'l',A:'l',ArrowRight:'r',d:'r',D:'r',ArrowDown:'b',s:'b',S:'b',Shift:'d',' ':'u',ArrowUp:'u',w:'u',W:'u',Escape:'x'}[e.key];if(!m||e.target.closest?.('input'))return;e.preventDefault();const dn=e.type==='keydown';if(m==='u'&&dn&&!key.u)ctl.use=1;if(m==='x'&&dn)menu();key[m]=dn?1:0};
  addEventListener('keydown',kd);addEventListener('keyup',kd);el.oncontextmenu=e=>e.preventDefault();
  function menu(){const m=q('.kt-menu');if(!m.hidden){m.hidden=true;return}const f=()=>{const o=cfg();m.innerHTML=`<b>Sensibilidad del volante</b><div>${['Suave','Normal','Alta'].map((t,i)=>`<button data-s="${i}" aria-pressed="${o.s===i}">${t}</button>`).join('')}</div><div><button data-z>Centrar el volante aquí</button><button data-i aria-pressed="${!!o.i}">Invertir el giro</button></div><div><button data-k>Seguir</button><button data-q>Salir de la partida</button></div>`;
      m.querySelectorAll('button').forEach(b=>b.onclick=async()=>{const d=b.dataset;if(d.s){save({s:+d.s});f()}else if('i' in d){save({i:cfg().i?0:1});f()}else if('z' in d){VOL.center();m.hidden=true}else if('k' in d)m.hidden=true;else if(d.y){api.stop();$('jg-exit')?.click()}else{b.dataset.y=1;b.textContent='¿Seguro? Pulsa otra vez'}})};f();m.hidden=false}
  q('.kt-m').onclick=menu;
  // El juego siempre va apaisado: si la pantalla está de pie, se gira el dibujo
  let lastO=90;const fit=()=>{const o=typeof window.orientation==='number'?window.orientation:screen.orientation?.angle||0;if(Math.abs(o)===90||o===270)lastO=o===270?-90:o;const r=touch&&innerHeight>innerWidth?lastO:0;VOL.rot=r;el.classList.toggle('rot',!!r);el.style.setProperty('--vw',innerWidth+'px');el.style.setProperty('--vh',innerHeight+'px');el.style.setProperty('--ro',r+'deg')};
  fit();addEventListener('resize',fit);addEventListener('orientationchange',fit);let lock=null;const wake=()=>navigator.wakeLock?.request('screen').then(l=>{if(dead)l.release();else lock=l},()=>{});wake();const vis=()=>{if(!document.hidden&&!dead)wake()};document.addEventListener('visibilitychange',vis);

  const Cp=new X.Vector3(),Cl=new X.Vector3(),tp=new X.Vector3(),tl=new X.Vector3();let snap=1,tt=0,shA='';
  const V={scene:W.s,cam,onsize(a){cam.fov=fov;cam.updateProjectionMatrix()},update(dt){
    if(dead)return;tt+=dt;const now=performance.now();
    // Volante
    const auto=man&&mode()==='v'&&VOL.ok();if(auto||!man&&mode()==='v'&&!VOL.ok()&&now-t00>1500)setMode();
    const kx=(key.r||btn.r?1:0)-(key.l||btn.l?1:0);ctl.st=kx?ctl.st+(kx-ctl.st)*Math.min(1,dt*10):!man?VOL.st():ctl.st*Math.max(0,1-dt*14);ctl.dr=key.d||0;ctl.br=key.b||0;ctl.ez=touch?1:0;if(touch)solo(dt);
    // Cuenta atrás
    if(ph==='cuenta'){cd-=dt;if(!man)VOL.center(Math.min(1,dt*1.5));const n=Math.ceil(cd);if(n!==cd0){cd0=n;if(n>0&&n<4){say(String(n),900,'big');buzz(30)}else if(n<=0){say('¡YA!',900,'big');buzz(90)}}if(cd<=0){ph='corre';Z.go=1}}
    Z.step(dt,ctl);const k=view(),i=Math.floor(k.s)%T.N;
    for(const u of Z.K){const a=Math.floor(u.s)%T.N;u.slope=-Math.atan2(T.y[(a+2)%T.N]-T.y[a],2);if(Math.abs(u.slope)>.6||T.gap[(a+2)%T.N])u.slope=0;if(!u.own&&u.lost>6)u.seen=0;U[u.i].upd(u,dt,tt,Z.go);dots[u.i].setAttribute('cx',u.x.toFixed(1));dots[u.i].setAttribute('cy',u.z.toFixed(1))}
    if(M&&(M.dr||M.turbo>1)&&Math.random()<dt*9)B(M,2,M.dr?['#ffd23f','#ff9d3c']:['#ff5a1f','#ffd23f'],{v:2,up:3,ms:450,sz:.22});
    W.box.forEach((m,j)=>{m.visible=!(Z.box[j]>0);m.rotation.set(.4,tt*1.6+j,.3);m.position.y=m.y0+Math.sin(tt*3+j)*.15});
    W.haz.forEach(m=>{const h=m.h;if(h.k==='f')return;if(h.k==='c'){const y=P.hazY(h,Z.t),u=P.mod(Z.t/h.p+h.o,1),pre=u>.42&&u<.6;m.position.y=T.y[h.s]+(W.up?-7.5*y:7.5*y)+(pre&&!W.up?Math.sin(tt*50)*.12:0);m.visible=!(W.up?y>.97:D.id==='estacion'&&y>.5);if(D.id==='estacion')m.position.y=T.y[h.s];m.av.material.color.setScalar(u<.42||u>.84?.5:pre&&Math.sin(tt*26)<0?.7:1);return}const d=P.hazD(h,Z.t),a=W.at(h.s,d,T.y[h.s]);m.position.set(...a);m.rotation.y=Math.atan2(T.tx[h.s],T.tz[h.s])+(P.hazD(h,Z.t+.05)>d?-PI/2:PI/2);if(D.id==='desierto'||D.id==='volcan'){m.position.y+=Math.abs(Math.sin(Z.t*4+h.o))*.5}else m.position.y+=Math.abs(Math.sin(Z.t*7))*.12});
    for(const b of Z.objs){let m=obj.get(b.id);if(b.dead){if(m){W.s.remove(m);m.geometry.dispose();obj.delete(b.id)}continue}if(!m){const {ico,cone,grp,sph,cyl}=W.K;m=W.bake(b.k==='erizo'?grp(sph('#f0c890',null,.6),...range(22,j=>{const y=1-j/10.5,r=Math.sqrt(Math.max(0,1-y*y)),a=j*2.4,v=new X.Vector3(Math.cos(a)*r,y,Math.sin(a)*r),O=new X.Object3D();O.quaternion.setFromUnitVectors(new X.Vector3(0,1,0),v);const e=O.rotation;return cone('#7a4a22',v.clone().multiplyScalar(.7).toArray(),[.2,.6,.2],[e.x,e.y,e.z])})):grp(cyl('#6fae2a',[0,.05,0],[1.5,.08,1.3]),cyl('#8fd044',[.9,.06,.6],[.8,.09,.7]),sph('#c9f08a',[-.4,.12,.2],[.3,.1,.3]),sph('#c9f08a',[.5,.12,-.4],[.2,.08,.2])));W.s.add(m);obj.set(b.id,m)}
      const e=b.k==='erizo',a=mod(Math.floor(b.T),T.N),p=P.put(T,b.T,b.d);m.position.set(p[0],p[3]+(e?.85:.05),p[1]);if(e){m.rotation.y=p[2];m.rotation.x+=dt*14}}
    for(const [id,m] of obj)if(!Z.objs.some(b=>b.id===id)){W.s.remove(m);m.geometry.dispose();obj.delete(id)}
    if(W.plane&&W.sea)W.plane.position.y=T.y0+Math.sin(tt)*.15;W.pt.offset.y=-(tt*1.4)%1;W.smoke?.forEach(m=>{m.k=(m.k+dt*.1)%1;m.position.y=m.y0+m.k*26;m.scale.setScalar(m.r*(1+m.k*2.4));m.visible=m.k<.95});
    // Cámara
    const a=k.st||k.spin>0?Math.atan2(T.tx[i],T.tz[i]):k.vd,dx=Math.sin(a),dz=Math.cos(a),bk=ph==='espera'||ph==='cuenta'?8.6:7.6;tp.set(k.x-dx*bk,(k.st?T.y[i]:k.y)+4.1,k.z-dz*bk);tl.set(k.x+dx*7,(k.st?Math.max(k.y,T.y[i]-6):k.y)+1.1,k.z+dz*7);
    if(snap){Cp.copy(tp);Cl.copy(tl);snap=0}else{const f=Math.min(1,dt*(k.st?4:9));Cp.lerp(tp,f);Cl.lerp(tl,Math.min(1,dt*12))}
    cam.position.copy(Cp);if(shake>0&&!calm.matches){shake-=dt;cam.position.x+=(Math.random()-.5)*shake;cam.position.y+=(Math.random()-.5)*shake}cam.lookAt(Cl);const wf=66+(k.turbo>0&&!calm.matches?12:0);fov+=(wf-fov)*Math.min(1,dt*5);if(Math.abs(cam.fov-fov)>.1){cam.fov=fov;cam.updateProjectionMatrix()}
    W.sun.position.set(k.x-18,k.y+42,k.z+16);W.sun.target.position.set(k.x+dx*8,k.y,k.z+dz*8);
    // Marcador
    const lap=clamp(Math.floor(k.T/T.N)+1,1,s.vu),h=`${k.rk}|${lap}|${k.rol>0?'r'+Math.floor(tt*12):k.it}|${Math.floor(Z.t*10)}`;
    for(const u of U)if(u.tag){const l=Math.hypot(u.g.position.x-cam.position.x,u.g.position.z-cam.position.z);u.tag.visible=l>8.5&&l<70;const z=clamp(l/16,.6,2.2);u.tag.scale.set(4.4*z,1.1*z,1)}
    if(h!==shA){shA=h;q('.kt-pos b').textContent=k.rk;q('.kt-pos').dataset.p=k.rk;q('.kt-lap').textContent=lap===s.vu?'Última vuelta':`Vuelta ${lap} de ${s.vu}`;q('.kt-tm').textContent=time(M?.fin||Z.t*1000).slice(0,-1);
      const I=q('.kt-it'),v=k.rol>0?Math.floor(tt*12)%IT.length:M?k.it:-1;if(I.dataset.v!==String(v)){I.dataset.v=v;I.classList.toggle('on',v>=0);I.classList.toggle('rol',k.rol>0);I.firstChild.innerHTML=v>=0?icon(v):'?';I.lastChild.textContent=k.rol>0?'':v>=0?IT[v].n:''}}
    q('.kt-w').style.transform=`rotate(${(M?.loco>0?-1:1)*(man?ctl.st*60:clamp(VOL.deg(),-100,100))}deg)`;q('.kt-nata').hidden=!(M?.nata>0);el.classList.toggle('loco',M?.loco>0);
    if(M&&!M.fin&&Z.go&&!M.st){const o=Math.abs(wrap(M.vd-Math.atan2(T.tx[i],T.tz[i])));wrong=o>1.9&&M.v>3?wrong+dt:0;if(wrong>.8){wrong=0;say('Vas al revés: da la vuelta',1300,'bad')}}}};
  const t00=performance.now();
  // Lo que no depende del dibujo: espera, envíos y final
  function begin(){if(ph!=='espera')return;ph='cuenta';cd=3.9;cd0=9;if(mode()==='v'&&VOL.ok()&&VOL.down()){if(VOL.rot){lastO=-lastO;fit()}else VOL.flip()}if(mode()==='v'&&VOL.ok())VOL.center()}
  function tick(){if(dead)return;if(!host.isConnected)return api.stop();const now=performance.now(),S=K();if(g.S?.s?.sd!==sd||S.ph!=='carrera')return;
    if(ph==='espera'){const l=range(s.h,i=>i).filter(i=>i!==me&&onAir(i)&&!ready[i]&&S.r[i]==null);if(sala&&now-lastC>300){lastC=now;cast({t:'r'})}if(!l.length&&(now-t00>900)||now-t00>25000){cast({t:'g'});begin()}else if(l.length)say(`Esperando a ${l.map(name).join(', ')}…`,700,'low');return}
    if(sala&&M&&now-lastC>120){lastC=now;cast({t:'p',q:Z.pack(M)})}
    if(sala&&boss&&s.np>s.h&&now-lastB>150){lastB=now;cast({t:'b',q:Z.K.slice(s.h).map(k=>Z.pack(k))})}
    if(sent&&M&&S.r[me]==null&&now-lastA>1500){lastA=now;g.send({t:'fin',v:sent})}
    // Cuando llega la primera persona, el resto tiene 45 segundos
    if(!sent&&sala&&S.r.some((v,i)=>i<s.h&&i!==me&&v!=null&&v<OUT)){endAt=endAt||now+45e3;const n=Math.ceil((endAt-now)/1000);if(n<=10&&n>0)say(`Quedan ${n} s`,600,'low');if(n<=0&&M){finish(9e6-clamp(Math.round(M.T),0,9e5));say('¡Tiempo!',2000,'bad')}}
    if(!sent&&Z.t>480&&M)finish(9e6-clamp(Math.round(M.T),0,9e5));
    if(boss&&s.np>s.h&&S.r.slice(0,s.h).every(v=>v!=null)){resAt=resAt||now+2600;if(now>resAt&&now-lastA>1500){lastA=now;g.send({t:'bots',r:Z.K.slice(s.h).map(k=>clamp(Math.round(Z.guess(k)),5000,7.9e6))})}}}
  const iv=setInterval(tick,60);
  const api={key:s.id+'.'+s.e+'.'+sd,el,Z,ctl,VOL,W,info:()=>({ph,man,sent}),
    msg(i,x){if(dead||x.s!==sd||!(i>=0&&i<s.h)||i===me)return;const fn=Number.isFinite;
      if(x.t==='r')ready[i]=1;else if(x.t==='g'){ready[i]=1;begin()}
      else if(x.t==='p'){ready[i]=1;Z.unpack(i,x.q)}else if(x.t==='b'){if(!boss&&Array.isArray(x.q)&&x.q.length===s.np-s.h)x.q.forEach((v,j)=>Z.unpack(s.h+j,v))}
      else if(x.t==='o'){if((x.k===0||x.k===1)&&int(x.id,0,1e5)&&int(x.o,0,s.np-1)&&(x.o===i||x.o>=s.h)&&Array.isArray(x.q)&&x.q.length===2&&x.q.every(fn))Z.spawn({k:x.k?'pringue':'erizo',id:x.id,o:x.o,T:clamp(x.q[0]/10,-50,Z.goal+T.N),d:clamp(x.q[1]/10,-11,11)})}
      else if(x.t==='x'){if(int(x.id,0,1e5))Z.kill(x.id)}else if(x.t==='e'){if(int(x.k,0,IT.length-1)&&(IT[x.k].k==='tarta'||IT[x.k].k==='seismo')&&int(x.o,0,s.np-1)&&(x.o===i||x.o>=s.h))Z.fx(IT[x.k].k,x.o)}},
    stop(){if(dead)return;dead=1;clearInterval(iv);removeEventListener('keydown',kd);removeEventListener('keyup',kd);removeEventListener('resize',fit);removeEventListener('orientationchange',fit);document.removeEventListener('visibilitychange',vis);lock?.release?.();VOL.rot=0;VOL.stop();el.remove();document.documentElement.classList.remove('kt-on');W.dispose();try{screen.orientation?.unlock?.()}catch(e){}if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});if(g.vivo===api)g.vivo=null}};
  F.mount(q('.kt-c'),V);const cv=q('canvas');if(cv){cv.onpointerdown=cv.onpointermove=cv.onpointerup=cv.onpointercancel=null;cv.style.touchAction='none';cv._w=0}VOL.reset();setMode();g.onCast=(i,o)=>g.vivo?.msg?.(i,o);window.KARTS.last=api;return api}

/* ---------- Pantallas ---------- */
const pts=v=>`${v} ${v===1?'punto':'puntos'}`,recs=()=>store.get('ktRec2',{})||{},rk=s=>s.ci[s.e]+'.'+s.vu;
const lineup=(l,o)=>{if(F?.ok()&&$('fi-ln'))F.lineup($('fi-ln'),l,o)};
function salida(E,c){
  const s=c.s,g=c.g,ci=s.ci[s.e],D=P.C[ci],k=`p${s.sd}`;if(E.firstChild?.dataset?.k===k){const w=$('kt-wt');if(w)w.textContent=falta(c);return}
  if(!F?.ok()){E.innerHTML=`<div class="fi-mini ka" data-k="${F?.failed()?k:''}"><h3>${F?.failed()?'Aquí no se puede correr':'Preparando el circuito…'}</h3><p>${F?.failed()?'Este juego necesita gráficos 3D y este navegador no los tiene. Prueba con otro navegador o con otro móvil.':'Se está descargando el motor 3D.'}</p>${F?.failed()?'<button class="mj-btn big2" id="kt-no">Seguir sin correr</button>':''}</div>`;if($('kt-no'))$('kt-no').onclick=()=>{g.send({t:'fin',v:9e6});if(g.host||s.h<2)setTimeout(()=>g.send({t:'bots',r:R.ktGuess(s)}),400)};else F?.load().then(()=>{if(g.S?.s?.sd===s.sd&&E.isConnected)salida(E,c)});return}
  const rec=recs()[rk(s)];VOL.rot=0;
  const paint=()=>{E.innerHTML=`<div class="fi-mini ka" data-k="${k}">${s.ci.length>1?`<p class="fi-kd">Carrera ${s.e+1} de ${s.ci.length}</p>`:''}<h3>${D.n}</h3><div class="ka-2"><div class="ka-map">${mapa(ci)}</div><div><p>${D.d}</p><p class="ka-dif">Dificultad <span aria-label="${D.dif} de 4">${range(4,i=>`<i class="${i<D.dif?'on':''}"></i>`).join('')}</span></p><p class="ka-ley"><i></i>En naranja, los tramos sin borde. Los puntos azules son saltos.</p>${rec?`<p class="fi-kd">Tu récord: ${time(rec)}</p>`:''}</div></div>
     ${touch?`<div class="ka-vol"><div class="ka-w" id="kt-pr">${wheelSvg}</div><div id="kt-vt"></div></div>`:'<p>Flechas para girar, Mayús para derrapar, abajo para frenar y espacio para lanzar el objeto. En un móvil se conduce girándolo.</p>'}
     ${touch&&!NET?`<a class="mj-btn big2 ka-web" href="${WEB}" target="_blank" rel="noopener">Abrir en la web y conducir moviendo el móvil</a>`:''}<button class="mj-btn ${touch&&!NET?'alt':'big2'}" id="kt-go">${touch&&!NET?'Correr aquí, tocando la pantalla':'¡A correr!'}</button><p class="fi-wt" id="kt-wt">${falta(c)}</p></div>`;
    $('kt-go').onclick=go;if(touch){VOL.start();prueba()}};
  // Volante de prueba: gira con el móvil antes de empezar
  const vt=h=>{const t=$('kt-vt');if(t&&t.dataset.h!==h){t.dataset.h=h;t.innerHTML=h}},t0=performance.now();
  const prueba=()=>{const w=$('kt-pr');if(!w||g.vivo)return;if(VOL.ok()){w.firstChild.style.transform=`rotate(${clamp(VOL.deg(),-100,100)}deg)`;vt('<b>El móvil responde.</b> Inclínalo a un lado y a otro y verás moverse el volante. Corre con él apaisado: tumbado o de pie, como te sea más cómodo.')}
        else if(performance.now()-t0<1300)vt('Buscando el sensor de giro…');
    else if(NET&&IOS)vt('Coge el móvil apaisado, tumbado o de pie. Al pulsar «¡A correr!» el móvil te pedirá permiso para usar el sensor de movimiento: acéptalo.');
    else vt(NET?'<b>No llega el movimiento de este móvil.</b> Comprueba que el navegador tenga permitidos los sensores de movimiento. Mientras, puedes conducir tocando un lado u otro de la pantalla.':'<b>Dentro de la app de Claude no se puede leer el movimiento del móvil.</b> En la web sí: el kart va hacia donde lo inclinas.');
    requestAnimationFrame(prueba)};
  const go=async()=>{if(g.vivo)return;const b=$('kt-go');b.disabled=true;if(touch)try{await document.documentElement.requestFullscreen?.({navigationUI:'hidden'});await screen.orientation?.lock?.('landscape')}catch(e){}
    if(touch)await VOL.ask();if(!E.isConnected||g.S?.s?.sd!==s.sd||g.vivo)return;try{g.vivo=carrera(c,E)}catch(e){console.error(e);document.querySelectorAll('.kt').forEach(x=>x.remove());document.documentElement.classList.remove('kt-on');b.disabled=false;return}b.textContent='En carrera…'};
  paint();
  // Quien no llega a salir no bloquea al resto
  if(s.h>1){let t=0;const iv=setInterval(()=>{const S=g.S?.s;if(!S||S.sd!==s.sd||S.ph!=='carrera'||!E.isConnected||S.r[c.me]!=null)return clearInterval(iv);if(g.vivo||c.me<0)return;if(S.r.some((v,i)=>i<S.h&&v!=null&&v<OUT)&&(t++>45)){clearInterval(iv);g.send({t:'fin',v:9e6})}},1000)}}
const falta=c=>{const l=c.s.h>1?range(c.s.h,i=>i).filter(i=>i!==c.me&&c.s.r[i]!=null):[];return l.length?`Ya ha${l.length>1?'n':''} terminado: ${l.map(i=>nm(c,i)).join(', ')}.`:c.s.h>1?'La cuenta atrás empieza cuando estéis todos listos.':''};
const row=(c,i,j,sub,val)=>`<li class="${j?'':'win'}"><em>${j+1}</em>${ava(i)}<b>${esc(nm(c,i))}${i===c.me?' (tú)':''}${sub?`<small>${sub}</small>`:''}</b><span>${val}</span></li>`,H=[1.7,1.1,.6,.01],pod=(o)=>{const l=[];o.forEach((i,j)=>j%2?l.unshift(i):l.push(i));return l.map(i=>{const j=o.indexOf(i);return {i,mood:j<1?'cheer':j<3?'idle':'sad',h:H[Math.min(3,j)],t:MC[j]||'#fff'}})};
function result(E,c){
  const s=c.s,k=`r${s.sd}`;if(E.firstChild?.dataset?.k===k)return;const o=range(s.np,i=>i).sort((a,b)=>s.r[a]-s.r[b]||a-b),v=c.me>=0?s.r[c.me]:OUT,R0=recs(),nr=v<OUT&&(!R0[rk(s)]||v<R0[rk(s)]);if(nr)store.set('ktRec2',{...R0,[rk(s)]:v});
  E.innerHTML=`<div class="fi-mini ka" data-k="${k}"><div class="fi-ln tall" id="fi-ln"></div><h3>Gana ${esc(nm(c,o[0]))}</h3>${nr&&R0[rk(s)]?'<p class="ol-rec">¡Nuevo récord personal!</p>':''}<ul class="fi-ls">${o.map((i,j)=>row(c,i,j,time(s.r[i]),`+${s.pz[i]}`)).join('')}</ul>${s.ci.length>1?`<h3 class="fi-h">Clasificación de la copa</h3><ul class="fi-ls">${table(s).map((i,j)=>row(c,i,j,'',`${pts(s.pt[i])}`)).join('')}</ul>`:''}</div>`;lineup(pod(o),{party:1,top:1,bg:TH[P.C[s.ci[s.e]].id].sky,floor:'#f4f6f8'})}
function final(E,c){const s=c.s,k=`f${s.id}`;if(E.firstChild?.dataset?.k===k)return;const o=table(s);
  E.innerHTML=`<div class="fi-mini ka" data-k="${k}"><div class="fi-ln tall" id="fi-ln"></div><h3>${s.ci.length>1?'Clasificación de la copa':'Clasificación'}</h3><ul class="fi-ls">${o.map((i,j)=>row(c,i,j,s.wn[i]?`${s.wn[i]} ${s.wn[i]===1?'carrera ganada':'carreras ganadas'}`:'',`${pts(s.pt[i])}`)).join('')}</ul></div>`;lineup(pod(o),{party:1,top:1.6,bg:'#7cc3ee',floor:'#ffd23f'})}
const U={karts:{n:'Volantazo',grupo:1,time:'3 a 15 min',d:'Carreras de karts en 3D con el móvil como volante. Seis circuitos con saltos y caídas, y cajas sorpresa para atacar.',col:(s,i)=>FC[i%8],
  rules:['Pon el móvil <b>apaisado, tumbado o de pie</b>, e inclínalo a un lado u otro: el kart va hacia donde lo mueves. Acelera solo y no hay botones.','El centro es la postura que tengas al salir. Puedes volver a centrarlo o cambiar la sensibilidad en el menú.','En la pista hay <b>peligros</b>: unos se pasean, otros están quietos y otros caen o brotan donde ves una marca amarilla con «!», que parpadea justo antes. Las bandas naranjas anchas te lanzan hacia un salto.','En los tramos sin borde <b>te puedes caer</b>, pero el borde te sujeta: solo te caes si insistes en girar hacia fuera o fallas un salto. Vuelves a la pista, pero pierdes unos segundos. Si te caes tres veces seguidas en el mismo sitio, vuelves con alas.','Rompe las <b>cajas</b>. Pueden darte algo bueno (guindilla, pompa, alas), un ataque (erizo rodante, pringue, tarta, terremoto) o un disgusto (petardo, volante loco, pinchazo).','Los objetos <b>se lanzan solos</b> en buen momento. Si quieres adelantarte, toca la pantalla. Quien va último recibe mejores cosas.','La <b>copa</b> son cuatro carreras: 10, 8, 6, 5, 4, 3, 2 y 1 puntos según el puesto.','El movimiento del móvil funciona en la web, no dentro de la app de Claude. Con ordenador se juega con las flechas, y Mayús derrapa.'],
  who:(s,c)=>{if(c.end){const w=table(s)[0];return `¡Gana ${nm(c,w)}!`}return s.ph==='res'?'Resultado':s.ci.length>1?'Copa':'En la salida'},stat:()=>'',note:()=>'',hint:()=>'',
  paint(E,c){
    const {s,g}=c;if(g.vivo&&(s.ph!=='carrera'||g.vivo.key!==s.id+'.'+s.e+'.'+s.sd))g.vivo.stop();
    if(c.end)return s.ci.length>1?final(E,c):result(E,c);if(s.ph==='carrera'){if(c.me<0){E.innerHTML='<div class="fi-mini ka"><h3>Carrera en marcha</h3><p>Entras en la siguiente partida.</p></div>';return}return salida(E,c)}
    result(E,c);if(!c.can)return;c.panel.innerHTML=`<button class="mj-btn big2" id="fi-nx">${s.e+1<s.ci.length?'Siguiente carrera':'Ver el podio'}</button>`;$('fi-nx').onclick=()=>c.send({t:'sig'})}}};
const kt=(x,y,c,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><rect x="-13" y="-8" width="7" height="9" rx="2" fill="#1d211f"/><rect x="6" y="-8" width="7" height="9" rx="2" fill="#1d211f"/><rect x="-9" y="-11" width="18" height="9" rx="3" fill="${c}"/><circle cx="0" cy="-17" r="7" fill="#fff3e2"/><path d="M-7-18a7 7 0 0 1 14 0z" fill="${c}"/></g>`;
return {U,TH:{karts:th('#8fd3ef',`<path d="M0 46h160v54H0z" fill="#2f86a8"/><path d="M66 46h28l52 54H14z" fill="#5f5a58"/><path d="M66 46h4L30 100H14zM90 46h4l52 54h-16z" fill="#fff"/><path d="M58 57l-9 9h5l8-9zM39 76l-10 10h6l9-10zM102 57l9 9h-5l-8-9zM121 76l10 10h-6l-9-10z" fill="#d9302c"/><rect x="71" y="52" width="9" height="9" fill="#ffb52e" stroke="#8a4f10"/><rect x="84" y="52" width="9" height="9" fill="#ffb52e" stroke="#8a4f10"/>${kt(98,72,'#3f9b45',.8)}${kt(66,92,'#e8772e',1.5)}<circle cx="134" cy="24" r="15" fill="none" stroke="#1d211f" stroke-width="5"/><path d="M119 24h30M134 24v15" stroke="#1d211f" stroke-width="4"/>`)},REASON:{karts:'Bandera a cuadros.'}}};
}
