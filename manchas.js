// Manchurrón: batallas de pintura en 3D. La simulación y los mapas están en manchas-mapa.js.
// Primero las reglas (mismo contrato que juegos-reglas.js) y después el escenario, los mandos y las pantallas.
// Cada móvil mueve a su personaje y lo cuenta a los demás (net.js, cast). A la partida solo llega el resultado.
{
const R=window.JUEGOS_R,{G,range,rnd}=R,M=window.MANCHAS_M,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,META=.985;
const win=s=>s.mo==='t'?(s.ok?0:-1):s.c[0]===s.c[1]?-1:s.c[0]>s.c[1]?0:1;
const NS=s=>s.mo==='t'?Math.min(6,s.np<3?s.np:s.np+1):0;
G.manchas={min:1,max:8,online:1,need:()=>window.F3D?.load(),
  opts:[{k:'mo',l:'Modo',o:[['b','Batalla','Dos equipos mezclados. Gana el que tenga más mapa pintado.'],['m','Todos contra la máquina','Las personas van juntas contra un equipo de la máquina.'],['t','El mapa entero','Todos juntos: pintad el mapa entero lo antes posible mientras unos borrones lo ensucian.']],d:'b'},
    {k:'ma',l:'Mapa',o:[['a','Al azar'],...M.MAPS.map((m,i)=>[i,m.n])],d:'a'},{k:'du',l:'Minutos',o:[[2,'2'],[3,'3'],[5,'5']],d:3},{k:'tm',l:'Por equipo',o:[[1,'1'],[2,'2'],[3,'3'],[4,'4']],d:4},{k:'ni',l:'Nivel de la máquina',o:[[0,'Fácil'],[1,'Normal'],[2,'Difícil']],d:1}],
  init(h,c){const T=c.tm,A=Math.max(T,h),np=c.mo==='b'?Math.max(2*T,h+h%2):c.mo==='m'?A+T:A;
    return {id:rnd(1e9),sd:rnd(1e9),h,np,mo:c.mo,mi:c.ma==='a'?rnd(M.MAPS.length):c.ma,du:c.mo==='t'?600:c.du*60,ni:c.ni,tm:range(np,i=>c.mo==='b'?i%2:c.mo==='m'?(i<A?0:1):0),cp:rnd(4),ph:'juego',c:[0,0],tot:1,t:0,ok:0,pt:range(np,()=>0),ki:range(np,()=>0),fin:0}},
  can:(s,i)=>!s.fin&&i>=0&&i<s.h,any:()=>true,
  act(s,i,a){if(a.t!=='fin')return 0;const n=M.GN,l=(x,m)=>Array.isArray(x)&&x.length===m&&x.every(v=>int(v,0,1e7));if(!l(a.c,2)||a.c[0]+a.c[1]>n||!int(a.tot,1,n)||!int(a.v,0,6100)||!l(a.pt,s.np)||!l(a.ki,s.np))return 0;
    Object.assign(s,{c:a.c,tot:a.tot,t:a.v,pt:a.pt,ki:a.ki,ok:a.c[0]/a.tot>=META?1:0,ph:'fin',fin:1});return 1},
  auto:s=>({t:'fin',c:[0,0],tot:1,v:0,pt:range(s.np,()=>0),ki:range(s.np,()=>0)}),
  over:s=>{if(!s.fin)return null;const w=win(s);return {w:range(s.h,i=>i).filter(i=>s.tm[i]===w),r:'manchas'}}};

window.MANCHAS=({esc,range,th})=>{
const $=id=>document.getElementById(id),F=window.F3D,ava=window.FIESTA_A,store=window.RUEDA.store,PI=Math.PI,{clamp,wrap,PW,W,D,C,GW,GH,GN,TS,TW,TH}=M;
const CP=[['#ff7a1a','#2d6bff','naranja','azul'],['#ffcc12','#7a3cf0','amarillo','morado'],['#ff3d8b','#0fb3a0','rosa','turquesa'],['#a6d80f','#5a32d6','lima','violeta']],BOTS=['Brocha','Goterón','Rodillo','Témpera','Acuarela','Churrete','Salpicón','Barniz'];
const nm=(c,i)=>i<c.s.h?c.n(i):BOTS[(i-c.s.h)%8],calm=matchMedia('(prefers-reduced-motion:reduce)'),touch=matchMedia('(pointer:coarse)').matches,cfg=()=>({au:touch?1:0,...store.get('mnCfg',{})}),save=o=>store.set('mnCfg',{...cfg(),...o});
const tiempo=v=>`${Math.floor(v/60)}:${String(Math.floor(v%60)).padStart(2,'0')}`,pc=v=>(Math.round(v*1000)/10).toFixed(1).replace('.',',')+' %';
const IC={granada:'<circle cx="19" cy="24" r="13" fill="#fff"/><circle cx="19" cy="24" r="9" fill="#e0457b"/><rect x="15" y="6" width="9" height="7" rx="2" fill="#fff"/><path d="M24 8q8-3 9 6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
 nube:'<path d="M9 22a7 7 0 0 1 2-13 9 9 0 0 1 17-1 7 7 0 0 1 3 14z" fill="#fff"/><path d="M12 27v7M20 27v9M28 27v7" stroke="#7fd4ff" stroke-width="4" stroke-linecap="round"/>',
 turbo:'<path d="M8 8h10v12h9q6 0 6 7H8z" fill="#fff"/><circle cx="13" cy="32" r="4" fill="#ffd23f"/><circle cx="27" cy="32" r="4" fill="#ffd23f"/>',
 tanque:'<rect x="10" y="9" width="20" height="27" rx="6" fill="#fff"/><rect x="14" y="16" width="12" height="16" rx="3" fill="#35c06a"/><rect x="15" y="4" width="10" height="5" rx="2" fill="#fff"/>',
 rodillo:'<rect x="4" y="6" width="27" height="12" rx="4" fill="#fff"/><path d="M31 12h5v9H20v6" fill="none" stroke="#fff" stroke-width="3"/><rect x="17" y="26" width="6" height="12" rx="3" fill="#ffd23f"/>',
 triple:'<g fill="#fff"><circle cx="20" cy="8" r="5"/><circle cx="8" cy="13" r="5"/><circle cx="32" cy="13" r="5"/></g><path d="M20 34V17M17 34L10 21M23 34l7-13" stroke="#ffd23f" stroke-width="3.500" stroke-linecap="round"/>',
 burbuja:'<circle cx="20" cy="20" r="15" fill="#bfe9ff" opacity=".6"/><circle cx="20" cy="20" r="15" fill="none" stroke="#fff" stroke-width="3"/><path d="M12 15q3-5 8-5" stroke="#fff" stroke-width="3.500" fill="none" stroke-linecap="round"/>',
 ola:'<circle cx="20" cy="20" r="5" fill="#fff"/><circle cx="20" cy="20" r="10" fill="none" stroke="#fff" stroke-width="3"/><circle cx="20" cy="20" r="16" fill="none" stroke="#ffd23f" stroke-width="3" stroke-dasharray="7 5"/>',
 salto:'<path d="M20 3v17M12 13l8 9 8-9" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 34q3-9 9-5 2-6 8-4 7-3 9 4 6-2 8 5z" fill="#fff"/>'};
const icon=k=>`<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" width="96" height="96" aria-hidden="true">${IC[k]}</svg>`;
const TE=[{sky:'#bfe6fb',fl:['#ece2cf','#e3d7c1'],si:'#b98f68',wa:'#c9744f',cr:'#8a5d3b',out:'#8fc474',pl:'#f3e9d6'},{sky:'#ffe0bd',fl:['#dcd8d0','#d2cdc4'],si:'#8d8478',wa:'#4f7f9c',cr:'#b98a45',out:'#2f86a8',pl:'#cfae82'},{sky:'#d9d3ff',fl:['#e2e6ee','#d8dde8'],si:'#8f98ad',wa:'#5b6480',cr:'#e07a3f',out:'#7d86a3',pl:'#f0f2f7'}];

/* Mapa visto desde arriba, pintado o en blanco */
function plano(cv,T,grid,cols,k){const g=cv.getContext('2d');if(!cv._d||cv._d.width!==GW){cv.width=GW;cv.height=GH;cv._d=g.createImageData(GW,GH)}const d=cv._d.data,c=cols.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
  for(let i=0;i<GN;i++){const h=T.ch[i],v=grid?grid[i]:0,q=i*4,w=h>50?(T.at(Math.floor(i%GW/M.CT),Math.floor(i/GW/M.CT))==='~'?[70,150,190]:[74,70,82]):v?c[v-1]:h>.8?[250,247,238]:[222,214,200];d[q]=w[0];d[q+1]=w[1];d[q+2]=w[2];d[q+3]=255}
  g.putImageData(cv._d,0,0);if(k)k(g)}

/* ---------- Escenario ---------- */
function mundo(T,cols,sd){
  const K=F.kit(),{T:X,box,sph,cyl,cone,ico,tor,cap,grp}=K,H=TE[T.mi],s=new X.Scene(),Q={s,K,H};s.background=new X.Color(H.sky);s.fog=new X.Fog(H.sky,70,190);s.add(new X.HemisphereLight(0xffffff,0xb8a890,1.9));
  const sun=Q.sun=new X.DirectionalLight(0xfff1d8,2.1);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:1,far:110});sun.shadow.bias=-.002;sun.shadow.normalBias=.06;s.add(sun,sun.target);
  const VC=Q.VC=new X.MeshLambertMaterial({vertexColors:true}),bake=Q.bake=g=>{g.updateMatrixWorld(true);const p=[],n=[],c=[],v=new X.Vector3(),nn=new X.Object3D().normalMatrix;
    g.traverse(m=>{if(!m.isMesh)return;const a=m.geometry,q=a.attributes.position,r=a.attributes.normal,ix=a.index,k=m.material.color;nn.getNormalMatrix(m.matrixWorld);for(let i=0,l=ix?ix.count:q.count;i<l;i++){const j=ix?ix.getX(i):i;v.fromBufferAttribute(q,j).applyMatrix4(m.matrixWorld);p.push(v.x,v.y,v.z);v.fromBufferAttribute(r,j).applyMatrix3(nn).normalize();n.push(v.x,v.y,v.z);c.push(k.r,k.g,k.b)}});
    const o=new X.BufferGeometry();o.setAttribute('position',new X.Float32BufferAttribute(p,3));o.setAttribute('normal',new X.Float32BufferAttribute(n,3));o.setAttribute('color',new X.Float32BufferAttribute(c,3));const m=new X.Mesh(o,VC);m.castShadow=true;return m};
  // Suelo, plataformas, rampas y muros en una sola malla
  const p=[],n=[],col=[],kc=new X.Color(),quad=(a,b,c,d,h,N)=>{kc.set(h);const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],k=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];if(k[0]*N[0]+k[1]*N[1]+k[2]*N[2]<0)[b,d]=[d,b];p.push(...a,...b,...c,...a,...c,...d);const l=Math.hypot(...k)||1,sg=k[0]*N[0]+k[1]*N[1]+k[2]*N[2]<0?-1:1;for(let i=0;i<6;i++){n.push(k[0]/l*sg,k[1]/l*sg,k[2]/l*sg);col.push(kc.r,kc.g,kc.b)}};
  const e=.001,hh=(i,j,u,v)=>{const y=T.h((i+(u?1-e:e))*TS,(j+(v?1-e:e))*TS);return i<0||j<0||i>=TW||j>=TH?-2:y<-1?-2.6:y};
  for(let j=0;j<TH;j++)for(let i=0;i<TW;i++){const t=T.at(i,j),x=i*TS,z=j*TS,y=[hh(i,j,0,0),hh(i,j,1,0),hh(i,j,1,1),hh(i,j,0,1)];
    if(t!=='~'){const base=t==='#'?H.wa:t==='x'?H.cr:t==='.'||t==='o'||t==='S'?H.fl[(i+j)%2]:H.pl;quad([x,y[0],z],[x+TS,y[1],z],[x+TS,y[2],z+TS],[x,y[3],z+TS],base,[0,1,0])}
    for(const [a,b,A,B,N] of [[0,-1,[0,0],[1,0]],[0,1,[0,1],[1,1]],[-1,0,[0,0],[0,1]],[1,0,[1,0],[1,1]]].map(q=>[...q,[q[0],0,q[1]]])){const f=(P)=>hh(i,j,...P),g=(P)=>hh(i+a,j+b,a?1-P[0]:P[0],b?1-P[1]:P[1]),h0=f(A),h1=f(B),l0=g(A),l1=g(B);if(h0<=l0+.01&&h1<=l1+.01)continue;quad([x+A[0]*TS,Math.max(h0,l0),z+A[1]*TS],[x+B[0]*TS,Math.max(h1,l1),z+B[1]*TS],[x+B[0]*TS,l1,z+B[1]*TS],[x+A[0]*TS,l0,z+A[1]*TS],t==='#'?H.wa:t==='x'?H.cr:H.si,N)}}
  const g=new X.BufferGeometry();g.setAttribute('position',new X.Float32BufferAttribute(p,3));g.setAttribute('normal',new X.Float32BufferAttribute(n,3));g.setAttribute('color',new X.Float32BufferAttribute(col,3));
  /* La pintura es una textura de una celda por punto; el sombreador le da borde redondo, relieve y brillo */
  const src=new Int32Array(GN);for(let z=0;z<GH;z++)for(let x=0;x<GW;x++){const c=z*GW+x;src[c]=c;if(T.ch[c]>50){src[c]=-1;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const u=x+a,v=z+b;if(u>=0&&v>=0&&u<GW&&v<GH&&T.ch[v*GW+u]<50){src[c]=v*GW+u;break}}}}
  const cv=document.createElement('canvas');cv.width=GW;cv.height=GH;const c2=cv.getContext('2d'),im=c2.createImageData(GW,GH),px=im.data.fill(255),tex=new X.CanvasTexture(cv);tex.flipY=false;tex.magFilter=tex.minFilter=1006;tex.generateMipmaps=false;tex.needsUpdate=true;
  Q.paint=z=>{if(!z.dirty)return;z.dirty=0;for(let i=0;i<GN;i++){const v=src[i]<0?0:z.grid[src[i]];px[i*4]=v===1?255:0;px[i*4+1]=v===2?255:0}c2.putImageData(im,0,0);tex.needsUpdate=true};
  const mt=new X.MeshLambertMaterial({vertexColors:true}),U={tP:{value:tex},c0:{value:new X.Color(cols[0])},c1:{value:new X.Color(cols[1])},sz:{value:new X.Vector2(W,D)},sN:{value:new X.Vector3(-14,34,12).normalize()}};
  mt.onBeforeCompile=h=>{Object.assign(h.uniforms,U);h.vertexShader='varying vec3 vWp;varying float vUp;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=position;vUp=normal.y;');
    h.fragmentShader='uniform sampler2D tP;uniform vec3 c0,c1;uniform vec2 sz;uniform vec3 sN;varying vec3 vWp;varying float vUp;\n'+h.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 pU=vWp.xz+vec2(sin(vWp.z*3.1+sin(vWp.x*2.3)),sin(vWp.x*2.9+sin(vWp.z*2.7)))*.1,pE=vec2(.3,0.);vec4 pT=texture2D(tP,pU/sz);float pS=pT.r+pT.g,pA=smoothstep(.42,.52,pS)*step(.6,vUp),pB=smoothstep(.45,.55,pT.g/(pS+.001));
      vec4 pX=texture2D(tP,(pU+pE.xy)/sz)-texture2D(tP,(pU-pE.xy)/sz),pZ=texture2D(tP,(pU+pE.yx)/sz)-texture2D(tP,(pU-pE.yx)/sz);vec2 pG=vec2(pX.r+pX.g,pZ.r+pZ.g)+vec2(pX.r-pX.g,pZ.r-pZ.g)*.35;
      diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.25*smoothstep(.15,.42,pS)*(1.-pA)*step(.6,vUp)),mix(c0,c1,pB),pA);`)
      .replace('#include <opaque_fragment>','vec3 pH=normalize(normalize(vViewPosition)+(viewMatrix*vec4(sN,0.)).xyz);outgoingLight+=pA*.42*pow(max(dot(normal,pH),0.),46.);\n#include <opaque_fragment>').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(-pG.x*.7+sin(vWp.x*1.7+vWp.z*.8)*.05,0.,-pG.y*.7+cos(vWp.z*1.9-vWp.x*.6)*.05,0.)).xyz*pA);')};
  const floor=new X.Mesh(g,mt);floor.castShadow=floor.receiveShadow=true;s.add(floor);
  // Alrededores
  const pl=new X.Mesh(new X.PlaneGeometry(700,700),new X.MeshLambertMaterial({color:H.out}));pl.rotation.x=-PI/2;pl.position.set(W/2,-1.7,D/2);s.add(pl);if(T.mi!==1){for(let j=0;j<TH;j++)for(let i=0;i<TW;i++)if(T.at(i,j)==='~')s.add(box('#2f86a8',[(i+.5)*TS,-1.6,(j+.5)*TS],[TS,.2,TS]))}
  let q=5+T.mi;const rr=()=>(q=(q*16807)%2147483647)/2147483647,deco=new X.Group();
  for(let i=0;i<54;i++){const a=i%2,b=i%4<2,far=6+rr()*16,x=i%3?(a?-far:W+far):rr()*W,z=i%3?rr()*D:(b?-far:D+far),k=.8+rr()*.8;
    if(T.mi===0)deco.add(i%5?grp(cyl('#7a5230',[x,-.2,z],[.35,3,.35]),sph('#4f9a45',[x,2.8*k,z],2*k)):box(['#e8b088','#f0d6a0','#d98f70'][i%3],[x+(i%3?(a?-6:6):0),3,z+(i%3?0:b?-6:6)],[8,10,8]));
    else if(T.mi===1)deco.add(i%4?box(['#d9502c','#2a78c9','#e9b000','#2e9e5b'][i%4],[x+(i%3?(a?-3:3):0),-1.2,z+(i%3?0:b?-3:3)],[7,1.6,3.6],[0,rr()*3,0]):grp(cone('#ee7623',[x,-.6,z],[1,2.6,1]),cyl('#fff',[x,-.5,z],[.72,.5,.72])));
    else deco.add(i%3?cyl(['#8a92ad','#a5accb'][i%2],[x+(i%3?(a?-4:4):0),4*k,z],[3,14*k,3]):box('#b4bad2',[x,3*k,z+(b?-4:4)],[7,12*k,6]))}
  s.add(bake(deco));
  // Bases de cada equipo
  T.sp.forEach((l,i)=>{const x=l.reduce((a,b)=>a+b[0],0)/l.length,z=l.reduce((a,b)=>a+b[1],0)/l.length,m=tor(cols[i],[x,.06,z],[4.2,4.2,1.6],[PI/2,0,0],{basic:1});m.castShadow=false;s.add(m);for(const a of [-1,1])s.add(cyl('#f4efe4',[x+a*10.8,1.6,z+(i?-2.6:2.6)],[.14,3.4,.14]),box(cols[i],[x+a*9.9,2.7,z+(i?-2.6:2.6)],[1.7,1.1,.08],null,{basic:1}))});
  Q.dispose=()=>{tex.dispose();s.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry&&!o.geometry.keep)o.geometry.dispose();for(const m of [o.material].flat())if(m&&!m.keep){m.map?.dispose();m.dispose()}});sun.dispose();s.clear()};
  return Q}

function muneco(Q,k,col,name,own){
  const {K}=Q,{T:X,box,sph,cyl,cap,cone,ico,grp,char}=K,g=new X.Group(),B=new X.Group();let legs=[],roller=null,tag=null;g.add(B);
  const eyes=(r,y,z)=>[-1,1].flatMap(x=>[sph('#ffffff',[x*r,y,z],[.17,.21,.12]),sph('#1d211f',[x*r,y,z+.09],[.09,.13,.07])]);
  if(k.slime){B.add(Q.bake(grp(sph(col,[0,.55,0],[1.15,.85,1.15]),sph(col,[.5,.28,.5],[.6,.4,.6]),sph(col,[-.6,.25,-.3],[.6,.4,.6]),...eyes(.32,.85,.88),box('#1d211f',[0,.45,1.05],[.5,.1,.1]))))}
  else{const c=char(k.i),P=c.P,skin=['#e8772e','#4fae55','#d9558c','#5a9bd8','#85736b','#cfc6f7','#29a08d','#2f4058'][k.i%8];for(const l of [P.l,P.r])if(l.parent){l.parent.remove(l);const y=l.position.y,x=l.position.x;l.position.set(0,0,0);const m=Q.bake(grp(l));m.position.set(x,y,0);legs.push(m)}P.al.parent.remove(P.al);P.ar.parent.remove(P.ar);
    B.add(Q.bake(grp(c,cap(skin,[.42,.82,.25],[.1,.2,.1],[PI/2-.2,0,0]),cap(skin,[-.36,.82,.25],[.1,.2,.1],[PI/2-.2,0,.4]),box('#f4efe4',[.3,.84,.72],[.2,.26,.8]),cyl(col,[.3,1.02,.6],[.15,.34,.15]),cyl('#1d211f',[.3,.86,1.16],[.13,.16,.13],[PI/2,0,0]),cyl('#f4efe4',[0,.95,-.52],[.3,.74,.3]),cyl(col,[0,.93,-.52],[.33,.5,.33]),cyl(col,[0,1.18,0],[.4,.14,.36]))),...legs);
    roller=grp(cyl(col,[0,.55,1.5],[.55,4.6,.55],[0,0,PI/2]),box('#f4efe4',[0,.9,.9],[.12,.12,1.3],[.5,0,0]));B.add(roller)}
  const drop=grp(sph(col,[0,.2,0],[.72,.34,.95]),cone(col,[0,.2,-1],[.42,.9,.26],[-PI/2,0,0]),...eyes(.24,.44,.5)),bub=sph('#bfe9ff',[0,1,0],1.65,null,{op:.33}),ring=new X.Mesh(new X.RingGeometry(own?.95:.8,own?1.3:1,28),new X.MeshBasicMaterial({color:own?'#ffffff':col,transparent:true,opacity:.9,depthWrite:false}));ring.rotation.x=-PI/2;ring.position.y=.09;g.add(drop,bub);if(!k.slime)g.add(ring);
  if(name){tag=new X.Sprite(new X.SpriteMaterial({map:K.canv(256,64,(q,w,h)=>{q.font='800 38px "Nunito Sans",sans-serif';q.textAlign='center';q.textBaseline='middle';q.lineWidth=10;q.lineJoin='round';q.strokeStyle='#1d211f';q.strokeText(name,w/2,h/2);q.fillStyle='#fff';q.fillText(name,w/2,h/2)}),transparent:true,depthWrite:false}));tag.scale.set(4,1,1);tag.position.y=2.9;g.add(tag)}
  Q.s.add(g);let f=k.f,w=0,sq=0;
  return {g,upd(dt,t,mate){g.visible=!k.dead;if(!g.visible)return;g.position.set(k.x,Math.max(k.y,-3),k.z);const to=k.fire?k.a:k.f;f+=wrap(to-f)*Math.min(1,dt*16);B.rotation.y=f;drop.rotation.y=f;
    sq+=((k.gl?1:0)-sq)*Math.min(1,dt*18);B.visible=sq<.6;drop.visible=sq>.4&&!k.slime;drop.position.y=Math.sin(t*12)*.05;B.scale.y=k.slime?1+Math.sin(t*6+k.i)*.12:1-sq*.6;if(tag)tag.visible=mate||!k.gl;
    w+=dt*(k.mv?13:0);const L=k.mv?Math.sin(w)*.9:0;if(legs[0]){legs[0].rotation.x=L;legs[1].rotation.x=-L}B.position.y=k.mv&&!k.slime?Math.abs(Math.sin(w))*.09:0;B.rotation.z=k.jump?Math.sin(t*30)*.2:0;if(roller){roller.visible=k.ef.rodillo>0;if(roller.visible)roller.children[0].rotation.x+=dt*10}
    bub.visible=k.ef.burbuja>0||k.inv>0&&!k.jump;if(bub.visible)bub.scale.setScalar(1.6+Math.sin(t*8)*.06);if(k.hurt<.12)B.scale.set(1.12,B.scale.y,1.12);else{B.scale.x=B.scale.z=1}}}}

/* ---------- Partida en pantalla ---------- */
const LAST={};
function partida(c,host){
  const g=c.g,s=c.s,me=c.me,sala=s.h>1,sd=s.sd,cols=CP[s.cp%4],team=me>=0?s.tm[me]:0,ent=s.mo==='t',name=i=>i<s.np?nm(c,i):'un borrón',S=()=>g.S?.s?.sd===sd?g.S.s:s;
  const el=document.createElement('div');el.className='kt mn';el.style.setProperty('--c0',cols[team]);el.style.setProperty('--c1',cols[1-team]);
  el.innerHTML=`<div class="kt-c"></div><div class="mn-top"><b class="a"></b><span class="mn-t"></span><b class="b"></b><i class="mn-bar"><u></u><s></s></i></div><div class="mn-map"><canvas></canvas></div><div class="kt-msg" role="status" aria-live="polite"></div><div class="kt-hit" aria-live="polite"></div>
   <div class="mn-ef"></div><div class="mn-ink"><span>Pintura</span><i><u></u></i></div><div class="mn-st" hidden><i></i></div><div class="mn-ar" hidden><svg viewBox="0 0 40 40"><path d="M20 3l14 30-14-8-14 8z" fill="#fff" stroke="#1d211f" stroke-width="3"/></svg></div>
   <button class="mn-b it" type="button" aria-label="Lanzar"></button><button class="mn-b sp" type="button" aria-label="Manchurrón">${icon('salto')}<small></small></button><button class="kt-m" type="button" aria-label="Menú"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button><div class="kt-menu" hidden></div>`;
  document.body.append(el);document.documentElement.classList.add('kt-on');const q=x=>el.querySelector(x);let dead=0,ph='espera',cd=0,cd0=0,shake=0,tt=0,sent=null,sentAt=0,endT=0,lastC=0,lastB=0,lastM=0,lastS='',mapT=0,snap=1,warn=0;const seen={},t00=performance.now();
  const say=(t,ms=1500,cls='')=>{const m=q('.kt-msg');m.textContent=t;m.className='kt-msg on '+cls;clearTimeout(m.z);m.z=setTimeout(()=>m.className='kt-msg',ms)},hit=t=>{const m=q('.kt-hit');m.textContent=t;m.classList.add('on');clearTimeout(m.z);m.z=setTimeout(()=>m.classList.remove('on'),1900)},buzz=n=>{try{navigator.vibrate?.(n)}catch(e){}},cast=o=>{if(sala)g.cast?.({...o,s:sd})};
  // Dirige la partida la primera persona que esté jugando de verdad. Lleva a la máquina y a quien se ha ido.
  const here=i=>i===me||i<s.h&&performance.now()-(seen[i]||-1e9)<5000,boss=()=>{for(let i=0;i<s.h;i++)if(here(i))return i;return me},lost=i=>i<s.h&&ph==='corre'&&Z.t>3&&!here(i),ai=i=>i>=s.h||lost(i);
  const Z=M.game({mi:s.mi,tm:s.tm,slimes:NS(s),me,sd,level:s.ni,own:i=>i===me||ai(i)&&boss()===me,ai,on(t,a,b,d,e){
    if(dead)return;const mio=a?.i===me;
    if(t==='manda')return cast(a);if(t==='plas'){if(Math.random()<.35)drops(a,b,d,3,e,3);return}
    if(t==='boom'||t==='ola'||t==='aplasta'){orb(b,d,e,a.tm);drops(b,1,d,26,a.tm,9);const l=Math.hypot(b-Cl.x,d-Cl.z);if(l<16){shake=Math.max(shake,.45);if(mio)buzz(50)}return}
    if(t==='da'){if(b.o===me)drops(b.x,b.y,b.z,4,b.tm,5);return}
    if(t==='dano'){if(mio){shake=Math.max(shake,.15);buzz(20)}return}
    if(t==='muere'){drops(a.dx,1,a.dz,30,b&&b!==a?b.tm:1-a.tm,10);if(mio){say(b&&b!==a?`Te ha pillado ${name(b.i)}`:'¡Al agua!',2200,'bad');buzz([70,40,120])}else if(b?.i===me){hit(a.slime?'¡Borrón fuera!':`¡Has pintado a ${name(a.i)}!`);buzz(35)}return}
    if(t==='coge'){if(Math.hypot(a.x-Cl.x,a.z-Cl.z)<30)drops(a.x,a.y+1,a.z,12,b.tm,6);if(b.i===me){const p=PW[d];say(`${p.n}: ${p.v}`,1700,'low');buzz(25)}}}});
  const X0=F.kit().T,Q=mundo(Z.T,cols,sd),X=X0,cam=new X.PerspectiveCamera(48,1,.5,400),me0=me>=0?Z.K[me]:Z.K[0],mate=k=>k.tm===team,U=Z.K.map(k=>muneco(Q,k,cols[k.tm],k.i===me||k.slime?'':name(k.i).slice(0,12),k.i===me));
  const ctl={mx:0,mz:0,aim:null,fire:0,auto:0,item:0,sp:0},key={},dir=team?-1:1;
  /* Gotas: disparos y salpicaduras, dibujadas de una vez */
  const O=new X.Object3D(),TC=cols.slice(0,2).map(h=>new X.Color(h)),sg=new X.SphereGeometry(1,8,6),shot=new X.InstancedMesh(sg,new X.MeshLambertMaterial({color:0xffffff}),230),drop=new X.InstancedMesh(sg,new X.MeshLambertMaterial({color:0xffffff}),200);for(const m of [shot,drop]){m.frustumCulled=false;for(let i=0;i<m.count;i++)m.setColorAt(i,TC[0]);m.nm=m.count;Q.s.add(m)}
  const P=[],drops=(x,y,z,n,tm,v)=>{if(calm.matches)n=Math.min(n,3);for(let i=0;i<n&&P.length<200;i++){const a=Math.random()*6.3,u=Math.random()*v;P.push({x,y,z,vx:Math.sin(a)*u,vz:Math.cos(a)*u,vy:2+Math.random()*v,t:.75,r:.1+Math.random()*.17,tm})}},orbs=[],orb=(x,z,r,tm)=>{const m=new X.Mesh(new X.SphereGeometry(1,20,14),new X.MeshLambertMaterial({color:cols[tm],transparent:true,opacity:.75}));m.position.set(x,Math.max(0,Z.T.h(x,z)),z);m.r=r*.85;m.t=0;Q.s.add(m);orbs.push(m)};
  const bomb=[],cloud=[],{box,sph,cyl,grp,ico}=Q.K;
  // Burbujas de mejora, con su dibujo dentro
  const tx=PW.map(p=>{const v=document.createElement('canvas');v.width=v.height=96;const t=new X.CanvasTexture(v);t.colorSpace=X.SRGBColorSpace;const im=new Image();im.onload=()=>{const k=v.getContext('2d');k.fillStyle='#27364d';k.beginPath();k.arc(48,48,47,0,7);k.fill();k.drawImage(im,14,14,68,68);t.needsUpdate=true};im.src='data:image/svg+xml,'+encodeURIComponent(icon(p.k));return t}),sm=tx.map(t=>new X.SpriteMaterial({map:t}));
  const bx=Z.box.map(b=>{const sp=new X.Sprite(sm[0]);sp.scale.setScalar(1.7);const m=grp(sph('#dff5ff',null,1.25,null,{op:.4}));m.add(sp);m.sp=sp;m.position.set(b.x,b.y+1.5,b.z);Q.s.add(m);return m});

  /* Mandos: a la izquierda te mueves; a la derecha, mantener pulsado dispara y arrastrar apunta */
  const C0=q('.kt-c'),St=q('.mn-st'),L={id:null},Rr={id:null},mouse={x:0,y:0,on:0,dn:0},rad=52;
  const setAim=(dx,dy)=>Math.atan2(dx*dir,dy*dir);
  C0.addEventListener('pointerdown',e=>{e.preventDefault();if(e.pointerType==='mouse'){mouse.dn=1;mouse.on=1;return}try{C0.setPointerCapture(e.pointerId)}catch(x){}if(e.clientX<innerWidth*.5&&L.id===null){Object.assign(L,{id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0});St.hidden=false;St.style.left=L.x+'px';St.style.top=L.y+'px';St.firstChild.style.transform=''}else if(Rr.id===null)Object.assign(Rr,{id:e.pointerId,x:e.clientX,y:e.clientY,a:null})});
  C0.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mouse.x=e.clientX;mouse.y=e.clientY;mouse.on=1;return}
    if(e.pointerId===L.id){let dx=e.clientX-L.x,dy=e.clientY-L.y;const d=Math.hypot(dx,dy);if(d>rad){L.x+=dx*(1-rad/d);L.y+=dy*(1-rad/d);dx*=rad/d;dy*=rad/d;St.style.left=L.x+'px';St.style.top=L.y+'px'}L.dx=dx/rad;L.dy=dy/rad;St.firstChild.style.transform=`translate(${dx}px,${dy}px)`}
    else if(e.pointerId===Rr.id){const dx=e.clientX-Rr.x,dy=e.clientY-Rr.y,d=Math.hypot(dx,dy);if(d>14)Rr.a=setAim(dx,dy);if(d>60){Rr.x+=dx*(1-60/d);Rr.y+=dy*(1-60/d)}}});
  const up=e=>{if(e.pointerType==='mouse')mouse.dn=0;if(e.pointerId===L.id){L.id=null;L.dx=L.dy=0;St.hidden=true}if(e.pointerId===Rr.id)Rr.id=null};for(const t of ['pointerup','pointercancel','lostpointercapture'])C0.addEventListener(t,up);addEventListener('pointerup',up);
  const off=()=>{for(const k in key)key[k]=0;mouse.dn=0;L.id=Rr.id=null;L.dx=L.dy=0;St.hidden=true};addEventListener('blur',off);
  const kd=e=>{const m={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',ArrowUp:'u',w:'u',ArrowDown:'n',s:'n',' ':'f',e:'i',q:'x',Escape:'m'}[e.key.length===1?e.key.toLowerCase():e.key];if(!m||e.ctrlKey||e.metaKey||e.target.closest?.('input'))return;e.preventDefault();const dn=e.type==='keydown';if(dn&&!key[m]){if(m==='i')ctl.item=1;if(m==='x')ctl.sp=1;if(m==='m')menu()}key[m]=dn?1:0};addEventListener('keydown',kd);addEventListener('keyup',kd);el.oncontextmenu=e=>e.preventDefault();
  for(const [k,f] of [['it','item'],['sp','sp']])q('.mn-b.'+k).addEventListener('pointerdown',e=>{e.preventDefault();ctl[f]=1});
  function menu(){const m=q('.kt-menu');if(!m.hidden){m.hidden=true;return}const f=()=>{m.innerHTML=`<b>Disparo</b><div>${['Yo disparo','Dispara solo'].map((t,i)=>`<button data-a="${i}" aria-pressed="${!!cfg().au===!!i}">${t}</button>`).join('')}</div><p>${touch?'Aunque dispare solo, puedes apuntar con el pulgar derecho.':'Aunque dispare solo, puedes apuntar con el ratón.'}</p><div><button data-k>Seguir</button><button data-q>Salir de la partida</button></div>`;
      m.querySelectorAll('button').forEach(b=>b.onclick=()=>{const d=b.dataset;if(d.a){save({au:+d.a});f()}else if('k' in d)m.hidden=true;else if(d.y){api.stop();$('jg-exit')?.click()}else{b.dataset.y=1;b.textContent='¿Seguro? Pulsa otra vez'}})};f();m.hidden=false}
  q('.kt-m').onclick=menu;const fit=()=>{el.style.setProperty('--vw',innerWidth+'px');el.style.setProperty('--vh',innerHeight+'px')};fit();addEventListener('resize',fit);
  let lock=null;const wake=()=>navigator.wakeLock?.request('screen').then(l=>{if(dead)l.release();else lock=l},()=>{});wake();const vis=()=>{if(!document.hidden&&!dead)wake()};document.addEventListener('visibilitychange',vis);

  const Cp=new X.Vector3(),Cl=new X.Vector3(me0.x,0,me0.z),tp=new X.Vector3(),tl=new X.Vector3(),ray=new X.Raycaster(),v2=new X.Vector2(),v3=new X.Vector3();let asp=1;
  const input=()=>{let x=(key.r||0)-(key.l||0),y=(key.n||0)-(key.u||0);if(L.id!==null){x=L.dx;y=L.dy;if(Math.hypot(x,y)<.18)x=y=0}ctl.mx=x*dir;ctl.mz=y*dir;ctl.auto=cfg().au;ctl.fire=0;ctl.aim=null;
    if(Rr.id!==null){ctl.fire=1;ctl.aim=Rr.a}else if(mouse.dn){ctl.fire=1;v2.set(mouse.x/innerWidth*2-1,1-mouse.y/innerHeight*2);ray.setFromCamera(v2,cam);const o=ray.ray,h=(me0.y+.8-o.origin.y)/o.direction.y;v3.copy(o.origin).addScaledVector(o.direction,h);ctl.aim=Math.atan2(v3.x-me0.x,v3.z-me0.z)}else if(key.f)ctl.fire=1};
  const V={scene:Q.s,cam,onsize(a){asp=a},update(dt){
    if(dead)return;tt+=dt;input();
    if(ph==='cuenta'){cd-=dt;const n=Math.ceil(cd);if(n!==cd0){cd0=n;if(n>0&&n<4){say(String(n),900,'big');buzz(30)}}if(cd<=0)arranca()}
    for(let r=dt;r>1e-4;r-=1/30)Z.step(Math.min(r,1/30),me>=0?ctl:null);
    Z.K.forEach((k,i)=>U[i].upd(dt,tt,mate(k)));Q.paint(Z);
    let n=0;for(const b of Z.shots){if(n>=230)break;O.position.set(b.x,b.y,b.z);O.rotation.set(0,Math.atan2(b.vx,b.vz),0);O.scale.set(.2,.2,.42);O.updateMatrix();shot.setMatrixAt(n,O.matrix);shot.setColorAt(n++,TC[b.tm])}shot.count=n;shot.instanceMatrix.needsUpdate=true;shot.instanceColor.needsUpdate=true;
    n=0;for(let i=P.length;i--;){const p=P[i];p.t-=dt;p.vy-=22*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.t<=0||p.y<0&&p.vy<0){P.splice(i,1);continue}O.position.set(p.x,p.y,p.z);O.rotation.set(0,0,0);O.scale.setScalar(p.r);O.updateMatrix();drop.setMatrixAt(n,O.matrix);drop.setColorAt(n++,TC[p.tm])}drop.count=n;drop.instanceMatrix.needsUpdate=true;drop.instanceColor.needsUpdate=true;
    for(let i=orbs.length;i--;){const m=orbs[i];m.t+=dt*2.6;const u=Math.min(1,m.t);m.scale.setScalar(.3+m.r*(1-(1-u)*(1-u)));m.material.opacity=.75*(1-u*u);if(u>=1){Q.s.remove(m);m.geometry.dispose();m.material.dispose();orbs.splice(i,1)}}
    while(bomb.length<Z.bombs.length){const m=grp(sph('#f4efe4',null,.36),sph('#1d211f',[0,.36,0],.13));Q.s.add(m);bomb.push(m)}bomb.forEach((m,i)=>{const b=Z.bombs[i];m.visible=!!b;if(b){const u=b.t;m.position.set(b.x0+(b.x1-b.x0)*u,b.y0*(1-u)+Math.max(0,Z.T.h(b.x1,b.z1))*u+Math.sin(u*PI)*4,b.z0+(b.z1-b.z0)*u);m.rotation.x=tt*14}});
    while(cloud.length<Z.clouds.length){const m=grp(sph('#ffffff',null,[2.6,1,2],null,{op:.5}),sph('#ffffff',[1.7,.2,.4],[1.6,1,1.4],null,{op:.5}),sph('#ffffff',[-1.7,.1,-.3],[1.7,.9,1.5],null,{op:.5}));Q.s.add(m);cloud.push(m)}cloud.forEach((m,i)=>{const b=Z.clouds[i];m.visible=!!b;if(b){m.position.set(b.x,6.4,b.z);if(Math.random()<.6)P.length<195&&P.push({x:b.x+(Math.random()-.5)*5,y:5.6,z:b.z+(Math.random()-.5)*5,vx:0,vz:0,vy:-6,t:.8,r:.17,tm:Z.K[b.o].tm})}});
    bx.forEach((m,i)=>{const b=Z.box[i];m.visible=b.off<=0;if(m.visible){m.sp.material=sm[Z.kind(b)];m.position.y=b.y+1.5+Math.sin(tt*2.5+i)*.18}});
    // Cámara fija detrás, desde el lado de tu equipo
    const k=me0,por=asp<1,H=por?27:20,B=por?18:16,xx=k.dead?k.dx??k.x:k.x,zz=k.dead?k.dz??k.z:k.z,yy=k.jump?Math.min(k.y,2):Math.max(0,k.y);tl.set(clamp(xx,por?7:16,W-(por?7:16)),yy*.6,zz-dir*(por?3:2.5));tp.set(tl.x,H+yy*.6,zz+dir*B);if(cam.fov!==(por?56:48)){cam.fov=por?56:48;cam.updateProjectionMatrix()}if(snap){Cp.copy(tp);Cl.copy(tl);snap=0}else{const f=Math.min(1,dt*(k.dead?3:8));Cp.lerp(tp,f);Cl.lerp(tl,f)}
    cam.position.copy(Cp);if(shake>0){shake-=dt;if(!calm.matches){cam.position.x+=(Math.random()-.5)*shake;cam.position.y+=(Math.random()-.5)*shake}}cam.lookAt(Cl);Q.sun.position.set(Cl.x-14,34,Cl.z+12);Q.sun.target.position.set(Cl.x,0,Cl.z);hud(k)}};
  const setT=(x,t)=>{const e=q(x);if(e.textContent!==t)e.textContent=t};
  function hud(k){const a=Z.pct(team),b=Z.pct(1-team),left=Math.max(0,s.du-Z.t);setT('.mn-t',ent?tiempo(Z.t):tiempo(Math.ceil(left)));setT('.mn-top .a',ent?pc(a).replace('100,0','100'):Math.floor(a*100)+' %');setT('.mn-top .b',ent?'':Math.floor(b*100)+' %');q('.mn-bar u').style.width=a*100+'%';q('.mn-bar s').style.width=b*100+'%';
    q('.mn-ink u').style.width=k.ink+'%';q('.mn-ink').classList.toggle('low',k.ink<18);const h=`${k.it}|${k.n}|${Math.floor(k.sp/M.SPN*50)}|${Object.keys(k.ef).map(e=>e+Math.ceil(k.ef[e])).join()}|${k.dead?Math.ceil(k.dead):0}`;
    if(h!==lastS){lastS=h;const I=q('.mn-b.it');I.classList.toggle('on',k.it>=0);I.innerHTML=k.it>=0?icon(PW[k.it].k)+(k.n>1?`<b>${k.n}</b>`:'')+(touch?'':'<small>E</small>'):'';const sp=q('.mn-b.sp'),u=k.sp/M.SPN;sp.style.setProperty('--u',u);if(u>=1&&!sp.classList.contains('on')){hit('¡Manchurrón listo!');buzz(40)}sp.classList.toggle('on',u>=1);sp.lastChild.textContent=touch?'':'Q';
      q('.mn-ef').innerHTML=Object.entries(k.ef).filter(([,v])=>v>0).map(([e,v])=>`<span>${icon(e)}${Math.ceil(v)}</span>`).join('');if(k.dead>.3&&k.dead<3&&me>=0)say(`Vuelves en ${Math.ceil(k.dead)}`,700,'low')}
    // Flecha hacia lo que falta por pintar
    const ar=q('.mn-ar');if(ent&&a>.8&&a<META){if(!(ar.t>tt)){ar.t=tt+.5;ar.to=Z.miss(k)}const w=ar.to;ar.hidden=!w;if(w){const x=(w[0]-k.x)*dir,z=(w[1]-k.z)*dir;ar.hidden=Math.hypot(x,z)<5;ar.style.transform=`rotate(${Math.atan2(x,-z)}rad)`}}else ar.hidden=true;
    if(tt>mapT){mapT=tt+.25;plano(q('.mn-map canvas'),Z.T,Z.grid,cols,x=>{for(const p of Z.K){if(p.dead||p.tm!==team&&!p.slime&&!p.fire)continue;x.beginPath();x.arc(p.x/C,p.z/C,p.i===me?6:4.5,0,7);x.fillStyle=p.i===me?'#fff':p.slime?'#1d211f':cols[p.tm];x.fill();x.lineWidth=2.5;x.strokeStyle='#1d211f';x.stroke()}});q('.mn-map').style.transform=team?'rotate(180deg)':''}}
  function arranca(t){if(ph==='corre'||ph==='fin')return;ph='corre';Z.go=1;if(t>0)Z.t=t;say(t>2?'¡A pintar!':'¡A PINTAR!',1100,'big');buzz(90)}
  function begin(){if(ph!=='espera')return;ph='cuenta';cd=3.6;cd0=9;q('.kt-msg').className='kt-msg';setTimeout(()=>{if(!dead&&!q('.kt-msg').classList.contains('on'))say(ent?'Pintad el mapa entero':`Sois el equipo ${cols[2+team]}`,600,'low')},10)}
  // Fin: se para todo y quien dirige manda el recuento
  function acaba(){if(ph!=='corre')return;ph='fin';endT=performance.now();Z.go=0;if(ent&&Z.pct(0)>=META){Z.flood();say('¡Mapa entero pintado!',4000,'big mid');for(let i=0;i<5;i++)drops(me0.x+(Math.random()-.5)*12,3,me0.z+(Math.random()-.5)*12,20,0,9);buzz([80,60,80,60,200])}else{say('¡Tiempo!',4000,'big');buzz(200)}LAST[sd]={g:Z.grid.slice()};sent={t:'fin',c:[...Z.cnt],tot:Z.T.tot,v:clamp(Math.round(Z.t*10),0,6100),pt:Z.K.slice(0,s.np).map(k=>k.pt),ki:Z.K.slice(0,s.np).map(k=>k.ki)}}
  function tick(){if(dead)return;if(!host.isConnected)return api.stop();const now=performance.now(),st=S();if(g.S?.s?.sd!==sd||st.ph!=='juego')return;
    if(ph==='espera'){const l=range(s.h,i=>i).filter(i=>i!==me&&!seen[i]&&g.S.pl.find(p=>p.p===g.S.st[i])?.on);if(sala&&now-lastC>300){lastC=now;cast({t:'r'})}if(!l.length&&now-t00>700||now-t00>20000){cast({t:'i'});begin()}else if(l.length)say(`Esperando a ${l.map(name).join(', ')}…`,700,'low');return}
    const b=boss()===me;
    if(sala&&me>=0&&now-lastC>110){lastC=now;cast({t:'p',q:Z.pack(me0)})}
    if(sala&&b&&now-lastB>150){lastB=now;const l=Z.K.filter(k=>k.slime||ai(k.i));for(let i=0;i<l.length;i+=6)cast({t:'b',q:l.slice(i,i+6).map(k=>[k.i,...Z.pack(k)])})}
    if(sala&&b&&ph==='corre'&&now-lastM>2500&&g.big){lastM=now;g.big({t:'mn',s:sd,c:Math.round(Z.t*1000),b:Z.save(),p:Z.K.slice(0,s.np).map(k=>k.pt)})}
    if(ph==='corre'){const left=s.du-Z.t;if(!ent&&left<=60&&!warn){warn=1;say('¡Último minuto!',1500)}if(!ent&&left<=10&&left>0)say(String(Math.ceil(left)),600,'big');if(left<=0||ent&&Z.pct(0)>=META&&(b||Z.pct(0)>=.997))acaba()}
    if(ph==='fin'){if(b&&sala&&now-lastM>700&&now-endT<2300&&g.big){lastM=now;g.big({t:'mn',s:sd,c:Math.round(Z.t*1000),b:Z.save(),f:1})}const d=now-endT;if(d>2600&&(b||d>7000)&&now-sentAt>1500){sentAt=now;g.send(sent)}}}
  const iv=setInterval(tick,50);
  const api={key:s.id+'.'+sd,el,Z,ctl,Q,V,info:()=>({ph,boss:boss()}),
    msg(i,x){if(dead||!x||x.s!==sd||!(i>=0&&i<s.h)||i===me)return;const f=!seen[i]||performance.now()-seen[i]>5000;seen[i]=performance.now();const o=x.o,mio=o===i||o>=s.h&&o<Z.K.length||int(o,0,s.h-1)&&o!==me&&lost(o),xy=int(x.x,-20,W*10+20)&&int(x.z,-20,D*10+20);
      if(x.t==='i')begin();else if(x.t==='p'){Z.unpack(i,x.q)}
      else if(x.t==='b'){if(Array.isArray(x.q)&&i<=boss()&&x.q.length<=6)for(const v of x.q)if(Array.isArray(v)&&int(v[0],0,Z.K.length-1)&&v[0]!==me&&v[0]!==i)Z.unpack(v[0],v.slice(1))}
      else if(x.t==='k'){const v=x.v;if(int(v,0,Z.K.length-1)&&int(o,0,Z.K.length-1)&&xy&&(v===i||v>=s.h||lost(v))&&v!==me)Z.kill(x)}
      else if(x.t==='u'){const b=Z.box[x.b];if(b&&mio&&int(o,0,s.np-1)&&int(x.n,0,999)&&b.off<=0){b.n=x.n;Z.take(b,Z.K[o])}}
      else if('gnwz'.includes(x.t)&&x.t.length===1&&int(o,0,s.np-1)&&mio&&xy&&(x.t!=='n'||int(x.a,-1000,1000)))Z.does(x)},
    big(o){if(dead||!o||o.t!=='mn'||o.s!==sd||typeof o.b!=='string'||!int(o.c,0,7e5))return;const t=o.c/1000,late=ph!=='corre'&&ph!=='fin';if(late&&!o.f){arranca(t);Z.load(o.b,1);snap=1}else if(ph==='corre'){if(Math.abs(Z.t-t)>.5)Z.t=t;Z.load(o.b);if(Array.isArray(o.p))o.p.forEach((v,i)=>{if(Z.K[i]&&int(v,0,1e7))Z.K[i].pt=v});if(o.f){Z.load(o.b,1);acaba()}}else if(ph==='fin'&&o.f){Z.load(o.b,1);LAST[sd]={g:Z.grid.slice()}}},
    stop(){if(dead)return;dead=1;clearInterval(iv);removeEventListener('pointerup',up);removeEventListener('blur',off);removeEventListener('keydown',kd);removeEventListener('keyup',kd);removeEventListener('resize',fit);document.removeEventListener('visibilitychange',vis);lock?.release?.();el.remove();document.documentElement.classList.remove('kt-on');tx.forEach(t=>t.dispose());sm.forEach(m=>m.dispose());Q.dispose();if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});if(g.vivo===api)g.vivo=null}};
  F.mount(C0,V);const cv=q('.kt-c canvas');if(cv){cv.onpointerdown=cv.onpointermove=cv.onpointerup=cv.onpointercancel=null;cv.style.touchAction='none';cv._w=0}g.onCast=(i,o)=>g.vivo?.msg?.(i,o);g.onBig=(p,h,o)=>g.vivo?.big?.(o);window.MANCHAS.last=api;return api}

/* ---------- Pantallas ---------- */
const recs=()=>store.get('mnRec',{})||{},eq=(s,i)=>CP[s.cp%4][2+i];
const lineup=(l,o)=>{if(F?.ok()&&$('fi-ln'))F.lineup($('fi-ln'),l,o)};
function salida(E,c){
  const s=c.s,g=c.g,k=`p${s.sd}`;if(E.firstChild?.dataset?.k===k)return;const T=M.build(s.mi),t=s.tm[c.me]||0,cols=CP[s.cp%4];
  if(!F?.ok()){const f=F?.failed();E.innerHTML=`<div class="fi-mini mnp" data-k="${f?k:''}"><h3>${f?'Aquí no se puede jugar':'Preparando la pintura…'}</h3><p>${f?'Este juego necesita gráficos 3D y este navegador no los tiene. Prueba con otro navegador o con otro móvil.':'Se está descargando el motor 3D.'}</p></div>`;if(!f)F?.load().then(()=>{if(g.S?.s?.sd===s.sd&&E.isConnected)salida(E,c)});return}
  const li=j=>range(s.np,i=>i).filter(i=>s.tm[i]===j).map(i=>esc(nm(c,i))+(i===c.me?' (tú)':'')).join(', '),rec=recs()[s.mi+'.'+s.np];
  E.innerHTML=`<div class="fi-mini mnp" data-k="${k}"><h3>${T.def.n}</h3><div class="ka-2"><canvas class="mn-pl" ${t?'style="transform:rotate(180deg)"':''} role="img" aria-label="Mapa de ${T.def.n}"></canvas><div><p>${T.def.d}</p>${s.mo==='t'?`<p><b>Pintad el mapa entero.</b> Unos borrones lo van ensuciando: dispárales o pásales por encima con el rodillo.</p>${rec?`<p class="fi-kd">Tu récord: ${tiempo(rec/10)}</p>`:''}`:`<p class="mn-eq"><i style="background:${cols[t]}"></i><b>Tu equipo, ${eq(s,t)}:</b> ${li(t)}</p><p class="mn-eq"><i style="background:${cols[1-t]}"></i><b>Rivales, ${eq(s,1-t)}:</b> ${li(1-t)}</p>`}</div></div>
    <p>${touch?'<b>Pulgar izquierdo:</b> moverte. Vas dejando pintura detrás. <b>Dispara solo</b>; si quieres apuntar tú, mantén pulsado y arrastra con el pulgar derecho.':'<b>WASD o flechas:</b> moverte. <b>Ratón o espacio:</b> disparar. <b>E:</b> lanzar granada o nube. <b>Q:</b> manchurrón.'}</p>
    <button class="mj-btn big2" id="mn-go">¡A pintar!</button><p class="fi-wt">${s.h>1?'La cuenta atrás empieza cuando estéis todos listos.':''}</p></div>`;plano(E.querySelector('.mn-pl'),T,null,cols);
  $('mn-go').onclick=async()=>{if(g.vivo)return;const b=$('mn-go');b.disabled=true;if(touch)try{await document.documentElement.requestFullscreen?.({navigationUI:'hidden'})}catch(e){}if(!E.isConnected||g.S?.s?.sd!==s.sd||g.vivo)return;try{g.vivo=partida(c,E)}catch(e){console.error(e);document.querySelectorAll('.kt').forEach(x=>x.remove());document.documentElement.classList.remove('kt-on');b.disabled=false;return}b.textContent='En marcha…'}}
function result(E,c){
  const s=c.s,k=`r${s.sd}`;if(E.firstChild?.dataset?.k===k)return;const w=win(s),mt=s.tm[c.me]||0,cols=CP[s.cp%4],p=j=>s.c[j]/s.tot,o=range(s.np,i=>i).sort((a,b)=>s.pt[b]-s.pt[a]),ent=s.mo==='t',L=LAST[s.sd];let nr=0;
  if(ent&&s.ok&&c.me>=0){const r=recs(),q=s.mi+'.'+s.np;nr=!r[q]||s.t<r[q];if(nr)store.set('mnRec',{...r,[q]:s.t})}
  const row=i=>`<li class="${w===s.tm[i]?'win':''}"><em style="background:${cols[s.tm[i]]}"></em>${ava(i)}<b>${esc(nm(c,i))}${i===c.me?' (tú)':''}<small>${s.ki[i]} ${ent?(s.ki[i]===1?'borrón fuera':'borrones fuera'):(s.ki[i]===1?'rival pintado':'rivales pintados')}</small></b><span>${Math.round(s.pt[i]/4)} m²</span></li>`;
  E.innerHTML=`<div class="fi-mini mnp" data-k="${k}"><h3>${ent?(s.ok?`¡Mapa entero en ${tiempo(s.t/10)}!`:'Se acabó el tiempo'):w<0?'Empate':`Gana el equipo ${eq(s,w)}`}</h3>${nr?'<p class="ol-rec">¡Nuevo récord!</p>':''}
   <div class="mn-res" style="--c0:${cols[mt]};--c1:${cols[1-mt]}"><b>${pc(p(mt))}</b><i class="mn-bar"><u style="width:${p(mt)*100}%"></u><s style="width:${p(1-mt)*100}%"></s></i><b>${ent?'':pc(p(1-mt))}</b></div>
   <div class="${L?'ka-2':''}">${L?`<canvas class="mn-pl" ${mt?'style="transform:rotate(180deg)"':''} role="img" aria-label="Cómo ha quedado el mapa"></canvas>`:''}<div class="fi-ln tall" id="fi-ln"></div></div><ul class="fi-ls">${o.map(row).join('')}</ul></div>`;
  if(L)plano(E.querySelector('.mn-pl'),M.build(s.mi),L.g,cols);const top=o.filter(i=>s.tm[i]===(w<0?mt:w)).slice(0,3);lineup(top.map((i,j)=>({i,mood:w<0?'idle':'cheer',h:[1.2,.7,.4][j],t:cols[s.tm[i]]})),{party:w>=0?1:0,top:1,bg:TE[s.mi].sky,floor:cols[w<0?mt:w]})}
const U={manchas:{n:'Manchurrón',grupo:1,time:'3 a 5 min',d:'Batallas de pintura en 3D. Deja tu rastro por un mapa enorme, dispara, lanza granadas y tapa el color del rival.',col:(s,i)=>CP[s.cp%4][s.tm[i]],
  rules:['Dos equipos con pintura de distinto color. Al acabar el tiempo <b>gana el que tenga más mapa pintado</b>. En «El mapa entero» vais todos juntos y hay que cubrirlo todo cuanto antes.','Por donde pasas <b>siempre dejas pintura</b>. Para pintar más lejos, dispara. Disparar gasta el depósito.','<b>Sobre tu color, sin disparar</b>, te conviertes en gota: vas mucho más rápido, recargas y los rivales te ven peor. Además puedes saltar a las plataformas. Sobre el color rival vas lento.','Si un rival te da varias veces, revientas en su color y vuelves a tu base a los tres segundos y medio.','Las <b>burbujas</b> del mapa dan mejoras que duran unos segundos: patines, depósito sin fondo, rodillo gigante, triple chorro o burbuja protectora. Otras son para lanzar: tres granadas o una nube que llueve pintura. La oleada pinta a tu alrededor al cogerla.','Al pintar se llena el <b>manchurrón</b>: un salto que cae sobre el rival más cercano y lo pinta todo.','En el móvil, el pulgar izquierdo mueve y el disparo sale solo. Con el derecho apuntas tú. En el menú puedes quitar el disparo automático.'],
  who:(s,c)=>c.end?(s.mo==='t'?(s.ok?'¡Mapa entero pintado!':'Se acabó el tiempo'):win(s)<0?'Empate':`Gana el equipo ${eq(s,win(s))}`):'Preparados',stat:()=>'',note:()=>'',hint:()=>'',
  paint(E,c){const {s,g}=c;if(g.vivo&&(s.ph!=='juego'||g.vivo.key!==s.id+'.'+s.sd))g.vivo.stop();if(c.end)return result(E,c);if(c.me<0){E.innerHTML='<div class="fi-mini mnp"><h3>Batalla en marcha</h3><p>Entras en la siguiente partida.</p></div>';return}salida(E,c)}}};
const bl=(x,y,k,c)=>`<path transform="translate(${x} ${y}) scale(${k})" fill="${c}" d="M0-20q9-1 11 7 10-5 13 4 9 3 3 12 6 10-6 12-3 10-12 5-9 9-15-1-12 2-11-9-11-5-3-13-4-11 8-10 2-9 12-7z"/>`;
return {U,TH:{manchas:th('#ece2cf',`${bl(38,40,1.7,'#ff7a1a')}${bl(124,62,1.6,'#2d6bff')}${bl(84,86,.8,'#ff7a1a')}${bl(100,18,.6,'#2d6bff')}<circle cx="146" cy="18" r="6" fill="#2d6bff"/><circle cx="12" cy="86" r="7" fill="#ff7a1a"/><g transform="translate(80 54)"><circle r="16" fill="#e8772e" stroke="#1d211f" stroke-width="2"/><path d="M-14-8l-2-14 11 7zM14-8l2-14-11 7z" fill="#e8772e" stroke="#1d211f" stroke-width="2"/><circle cx="-6" cy="-2" r="4" fill="#fff"/><circle cx="6" cy="-2" r="4" fill="#fff"/><circle cx="-5" cy="-2" r="2"/><circle cx="7" cy="-2" r="2"/><path d="M12 12h22v-7h7v16H12z" fill="#fff" stroke="#1d211f" stroke-width="2"/><circle cx="50" cy="13" r="4" fill="#ff7a1a"/><circle cx="60" cy="10" r="3" fill="#ff7a1a"/></g>`)},REASON:{manchas:'Recuento de pintura.'}}};
}
