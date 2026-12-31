// Escenario 3D de El Fiestón: personajes, tableros, dado, podio y base de los minijuegos. Usa three-r188.js, que solo se
// descarga al abrir el juego. Hay un único lienzo, que se mueve de sitio en la página. Si no hay WebGL, el juego usa el mapa plano.
window.F3D=(()=>{
let T,ren=null,cur=null,state=0,loading=null,last=0,slow=0,low=false;
const LIB='three-r188.js',calm=matchMedia('(prefers-reduced-motion:reduce)'),PI=Math.PI,range=(n,f)=>Array.from({length:n},(_,i)=>f(i)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
function load(){
  return loading??=new Promise(ok=>{
    const fin=()=>{try{T=window.THREE;ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.domElement.className='f3';
        ren.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault()});state=1}catch(e){state=2}ok(state===1)};
    if(window.THREE)return fin();const s=document.createElement('script');s.src=LIB;s.onload=fin;s.onerror=()=>{state=2;loading=null;ok(false)};document.head.append(s)})}

/* ---------- Bucle ---------- */
const tweens=new Set();
const wait=ms=>tw(ms,()=>{});
// Cambia algo durante ms. La alarma evita que la partida se pare si el navegador deja de dibujar.
function tw(ms,f){return new Promise(ok=>{const o={t:0,d:ms,f,ok:()=>{if(tweens.delete(o)){clearTimeout(z);ok()}}},z=setTimeout(()=>{try{f(1)}catch(e){}o.ok()},ms*4+3000);tweens.add(o)})}
function size(){const c=ren.domElement,h=c.parentElement;if(!h)return;const w=h.clientWidth,t=h.clientHeight,q=low?1:Math.min(2,devicePixelRatio||1);if(!w||!t)return;if(c._w!==w||c._h!==t||c._q!==q){c._w=w;c._h=t;c._q=q;ren.setPixelRatio(q);ren.setSize(w,t,false);}if(cur){const a=w/t;if(cur.cam.aspect!==a){cur.cam.aspect=a;cur.cam.updateProjectionMatrix();cur.onsize?.(a)}}}
let run=0;
function tick(now){
  if(!cur||!ren.domElement.isConnected){run=0;return}requestAnimationFrame(tick);
  const real=now-last,dt=Math.min(.1,Math.max(0,real/1000));last=now;
  // Si el móvil va justo, menos definición y sin sombras.
  if(!low&&real<400){slow=real>34?slow+1:Math.max(0,slow-1);if(slow>45){low=true;ren.shadowMap.enabled=false;cur.scene.traverse(o=>[o.material].flat().forEach(m=>{if(m)m.needsUpdate=true}))}}
  for(const o of [...tweens]){o.t+=dt*1000;const k=Math.min(1,o.t/o.d);o.f(k);if(k>=1)o.ok()}
  cur.update(dt);size();ren.render(cur.scene,cur.cam)}
function mount(host,v){cur=v;if(ren.domElement.parentElement!==host)host.prepend(ren.domElement);size();if(!run){run=1;last=performance.now();requestAnimationFrame(tick)}}
function dispose(s){s.traverse(o=>{if(o.isLight)o.dispose?.();if(o.geometry&&!o.geometry.keep)o.geometry.dispose();for(const m of [o.material].flat())if(m&&!m.keep){m.map?.dispose();m.dispose()}});s.clear()}

/* ---------- Piezas ---------- */
const G={},M={};
const geo=(k,f)=>G[k]??=(g=>(g.keep=1,g))(f());
const mat=(c,o={})=>{const k=c+JSON.stringify(o);if(M[k])return M[k];const m=o.basic?new T.MeshBasicMaterial({color:c,transparent:!!o.op,opacity:o.op||1,depthWrite:!o.op}):new T.MeshLambertMaterial({color:c,flatShading:!!o.flat,transparent:!!o.op,opacity:o.op||1,emissive:o.em||0,emissiveIntensity:o.em?.7:0});m.keep=1;return M[k]=m};
const put=(m,p,s,r)=>{if(p)m.position.set(...p);if(s!=null)typeof s==='number'?m.scale.setScalar(s):m.scale.set(...s);if(r)m.rotation.set(...r);return m};
const mk=(g,c,p,s,r,o)=>{const m=put(new T.Mesh(g,typeof c==='object'&&c.isMaterial?c:mat(c,o)),p,s,r);m.castShadow=!o?.op;m.receiveShadow=true;return m};
const box=(c,p,s,r,o)=>mk(geo('box',()=>new T.BoxGeometry(1,1,1)),c,p,s,r,o),sph=(c,p,s,r,o)=>mk(geo('sph',()=>new T.SphereGeometry(1,20,14)),c,p,s,r,o),cyl=(c,p,s,r,o)=>mk(geo('cyl',()=>new T.CylinderGeometry(1,1,1,24)),c,p,s,r,o),
  cone=(c,p,s,r,o)=>mk(geo('cone',()=>new T.ConeGeometry(1,1,18)),c,p,s,r,o),tor=(c,p,s,r,o)=>mk(geo('tor',()=>new T.TorusGeometry(1,.12,10,36)),c,p,s,r,o),ico=(c,p,s,r,o)=>mk(geo('ico',()=>new T.IcosahedronGeometry(1,1)),c,p,s,r,{flat:1,...o}),pyr=(c,p,s,r,o)=>mk(geo('pyr',()=>new T.ConeGeometry(1,1,4)),c,p,s,r,{flat:1,...o}),
  cap=(c,p,s,r,o)=>mk(geo('cap',()=>new T.CapsuleGeometry(1,1,6,14)),c,p,s,r,o);
const grp=(...l)=>{const g=new T.Group();g.add(...l.flat().filter(Boolean));return g};
const canv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
function label(t,col='#fff',bg='',sz=1){const s=new T.Sprite(new T.SpriteMaterial({map:canv(256,128,(g,w,h)=>{if(bg){g.fillStyle=bg;g.beginPath();g.roundRect(w/2-58,8,116,112,40);g.fill()}g.font='800 84px "Nunito Sans",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=16;g.lineJoin='round';g.strokeStyle=bg?'#0000':'#1d211f';g.strokeText(t,w/2,h/2+4);g.fillStyle=col;g.fillText(t,w/2,h/2+4)}),depthTest:false,transparent:true}));s.scale.set(6*sz,3*sz,1);s.renderOrder=9;return s}
function lights(s,o={}){s.add(new T.HemisphereLight(o.sky??0xffffff,o.ground??0x9a8a70,o.hemi??1.9));const d=new T.DirectionalLight(o.sun??0xfff1d8,o.dir??2.3);d.position.set(...(o.at||[-30,60,35]));d.castShadow=true;d.shadow.mapSize.set(1024,1024);const r=o.r||30;Object.assign(d.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:1,far:200});d.shadow.bias=-.002;d.shadow.normalBias=.05;s.add(d,d.target);return d}

/* ---------- Personajes: unas 2 unidades de alto, mirando hacia +z ---------- */
const COL=['#e8772e','#4fae55','#d9558c','#5a9bd8','#85736b','#cfc6f7','#29a08d','#2f4058'],BEL=['#fff3e2','#cdeeb8','#f7b6d0','#cfe3f5','#c9bab2','#ece8ff','#7fd0c0','#ffffff'];
function char(i){
  i%=8;const c=COL[i],b=BEL[i],g=new T.Group(),B=new T.Group(),H=new T.Group(),dark='#1d211f',P={};H.position.y=1.32;
  const leg=x=>{const l=grp(cap(i===7?'#f0a020':i===6?'#a8552e':c,[0,-.16,0],[.13,.13,.13]),sph(i===7?'#f0a020':dark,[0,-.36,.07],[.17,.1,.24]));l.position.set(x,.46,0);return l},arm=x=>{const a=grp(cap(c,[0,-.2,0],[.1,.18,.1]),sph(i===3?'#33597c':b,[0,-.45,0],.13));a.position.set(x,1,0);a.rotation.z=x>0?.5:-.5;a.z0=a.rotation.z;return a};
  if(i===3)B.add(box(c,[0,.78,0],[.72,.66,.52]),box('#12283c',[0,.82,.27],[.4,.3,.03]),sph('#8ff0e0',[-.09,.85,.28],.045,null,{em:0x2a8a7a}),sph('#e9b000',[.09,.85,.28],.045));
  else if(i===5)B.add(cone(c,[0,.62,0],[.55,1.1,.55]),...range(6,k=>sph(c,[Math.cos(k*1.047)*.42,.14,Math.sin(k*1.047)*.42],.17)));
  else if(i===6)B.add(cap(c,[0,.85,0],[.42,.4,.42]),cyl('#c5683c',[0,.4,0],[.5,.36,.5]),tor('#d97f50',[0,.58,0],[.5,.5,.6],[PI/2,0,0]));
  else B.add(sph(c,[0,.78,0],[.45,.48,.4]),sph(b,[0,.74,.12],[.34,.38,.32]));
  const eye=(x,y,z,r=.1)=>[sph('#ffffff',[x,y,z],[r*1.1,r*1.35,r*.6]),sph(dark,[x*.96,y,z+r*.42],[r*.62,r*.85,r*.4]),sph('#ffffff',[x*.96+r*.2,y+r*.35,z+r*.74],r*.2,null,{basic:1})];
  if(i===3)H.add(box(c,[0,.3,0],[.95,.72,.75]),box('#12283c',[0,.33,.37],[.76,.36,.05]),sph('#8ff0e0',[-.18,.35,.4],[.1,.12,.03],null,{em:0x3ac0a8}),sph('#8ff0e0',[.18,.35,.4],[.1,.12,.03],null,{em:0x3ac0a8}),cyl('#5b6b7a',[0,.78,0],[.03,.25,.03]),sph('#e9b000',[0,.94,0],.09),cyl('#33597c',[.5,.3,0],[.14,.1,.14],[0,0,PI/2]),cyl('#33597c',[-.5,.3,0],[.14,.1,.14],[0,0,PI/2]));
  else{
    H.add(sph(c,[0,.3,0],i===5?[.52,.52,.5]:[.56,.5,.5]));
    if(i===1)H.add(sph(c,[-.27,.72,.08],.2),sph(c,[.27,.72,.08],.2),...eye(-.27,.75,.23,.12),...eye(.27,.75,.23,.12),tor('#1f5c2a',[0,.26,.37],[.2,.14,.3],[.2,0,PI]),sph('#f29a9a',[-.4,.2,.32],[.08,.05,.05]),sph('#f29a9a',[.4,.2,.32],[.08,.05,.05]));
    else H.add(...eye(-.2,.34,.43,i===5||i===2?.13:.1),...eye(.2,.34,.43,i===5||i===2?.13:.1));
    if(i===0)H.add(cone(c,[-.33,.78,0],[.18,.42,.12],[0,0,.25]),cone(c,[.33,.78,0],[.18,.42,.12],[0,0,-.25]),cone('#5a2a12',[-.35,.88,.02],[.1,.22,.09],[0,0,.25]),cone('#5a2a12',[.35,.88,.02],[.1,.22,.09],[0,0,-.25]),cone(b,[0,.17,.56],[.22,.4,.17],[PI/2,0,0]),sph(dark,[0,.19,.77],.07),sph(b,[-.26,.13,.3],[.25,.2,.22]),sph(b,[.26,.13,.3],[.25,.2,.22]));
    if(i===2){H.add(sph('#f29cc0',[-.25,.66,.2],.08),sph('#f29cc0',[.2,.72,.15],.11),tor(dark,[0,.14,.46],[.09,.07,.12],[0,0,PI]));}
    if(i===4)H.add(cone(c,[-.32,.78,0],[.19,.36,.12],[0,0,.2]),cone(c,[.32,.78,0],[.19,.36,.12],[0,0,-.2]),cone('#e7a3a0',[-.32,.75,.06],[.11,.24,.09],[0,0,.2]),cone('#e7a3a0',[.32,.75,.06],[.11,.24,.09],[0,0,-.2]),sph(b,[-.1,.14,.44],[.14,.1,.1]),sph(b,[.1,.14,.44],[.14,.1,.1]),sph('#e7a3a0',[0,.22,.5],[.06,.045,.04]),...[-1,1].flatMap(s=>[0,1].map(k=>cyl('#2b2320',[s*.42,.12+k*.08,.4],[.008,.36,.008],[0,s*.3,PI/2+s*(k-.5)*.3]))));
    if(i===5)H.add(sph('#3d3270',[0,.12,.47],[.08,.12,.05]),sph('#f0a7c5',[-.34,.18,.38],[.08,.05,.05]),sph('#f0a7c5',[.34,.18,.38],[.08,.05,.05]));
    if(i===6)H.add(sph('#ee6f9c',[0,.84,0],.13),...range(5,k=>sph('#f7a6c4',[Math.cos(k*1.257)*.15,.8,Math.sin(k*1.257)*.15],.09)),...range(8,k=>cone('#e9fff4',[Math.cos(k*.785+.4)*.55,.3+(k%3)*.12-.1,Math.sin(k*.785+.4)*.48],[.025,.12,.025],[Math.sin(k*.785+.4)*1.5,0,-Math.cos(k*.785+.4)*1.5])),tor(dark,[0,.17,.47],[.09,.07,.12],[0,0,PI]));
    if(i===7)H.add(sph('#fff',[-.2,.32,.2],[.24,.27,.28]),sph('#fff',[.2,.32,.2],[.24,.27,.28]),cone('#f0a020',[0,.2,.58],[.13,.28,.09],[PI/2,0,0]),...eye(-.2,.36,.46),...eye(.2,.36,.46));
  }
  P.l=leg(-.2);P.r=leg(.2);P.al=arm(-.46);P.ar=arm(.46);
  if(i===2)B.add(...range(6,k=>{const t=cap(c,[Math.cos(k*1.047)*.4,.26,Math.sin(k*1.047)*.36],[.12,.22,.12],[Math.sin(k*1.047)*.7,0,-Math.cos(k*1.047)*.7]);return t}));else if(i!==5&&i!==6)g.add(P.l,P.r);
  if(i===0){const t=grp(sph(c,[0,.12,-.28],[.17,.17,.36]),sph(b,[0,.24,-.56],[.13,.13,.18]));t.position.set(0,.6,-.3);B.add(t);P.t=t}
  if(i===4){const t=cap(c,[0,.3,-.2],[.07,.32,.07],[-.6,0,0]);const q=grp(t);q.position.set(0,.6,-.35);B.add(q);P.t=q}
  const S=grp(B,H,P.al,P.ar);g.add(S);
  let m='idle',k=Math.random()*6,mt=0;
  return Object.assign(g,{P,mood(x){if(m!==x){m=x;mt=0}},get m(){return m},step(dt){
    k+=dt;mt+=dt;const w=m==='run'?14:m==='cheer'?9:3,s=Math.sin(k*w);
    S.position.y=m==='cheer'?Math.abs(s)*.5:m==='run'?Math.abs(s)*.1:0;S.scale.y=m==='idle'||m==='sad'?1+s*.018:1;S.rotation.x=m==='run'?.16:m==='sad'?.12:0;S.rotation.z=m==='dizzy'?Math.sin(k*8)*.2:0;H.rotation.x=m==='sad'?.45:0;H.rotation.z=m==='idle'?Math.sin(k*1.3)*.05:m==='cheer'?s*.12:0;
    const L=m==='run'?s*1.05:m==='jump'?.7:0;P.l.rotation.x=L;P.r.rotation.x=m==='jump'?-.5:-L;P.l.position.y=P.r.position.y=.46+(m==='cheer'?S.position.y:0);
    const up=m==='cheer'?2.6:m==='jump'?2.1:m==='dizzy'?1.4:0;P.al.rotation.x=m==='run'?-L:0;P.ar.rotation.x=m==='run'?L:0;P.al.rotation.z=lerp(P.al.rotation.z,-(up||.5)-(m==='cheer'?s*.2:0),Math.min(1,dt*14));P.ar.rotation.z=lerp(P.ar.rotation.z,(up||.5)+(m==='cheer'?s*.2:0),Math.min(1,dt*14));if(P.t)P.t.rotation.y=Math.sin(k*4)*.35}})}
const crown=()=>grp(cyl('#ffc928',[0,.3,0],[.95,.55,.95],null,{em:0x6a4800}),...range(6,i=>{const a=i*1.047;return cone('#ffc928',[Math.cos(a)*.78,.95,Math.sin(a)*.78],[.3,.85,.3],null,{em:0x6a4800})}),...range(6,i=>{const a=i*1.047;return sph(['#d8332f','#2a78c9','#2e9e5b'][i%3],[Math.cos(a)*.78,1.42,Math.sin(a)*.78],.15)}),tor('#e09a00',[0,.08,0],[.95,.95,1],[PI/2,0,0]));
const coin=(r=.5,c='#f2b61f')=>grp(cyl(c,null,[r,r*.22,r],[PI/2,0,0],{em:0x5a3c00}),cyl('#ffdf7a',null,[r*.68,r*.26,r*.68],[PI/2,0,0],{em:0x5a3c00}));

/* ---------- Partículas ---------- */
function burst(sc,at,n,cols,o={}){
  const g=new T.Group(),L=range(n,i=>{const m=o.coin?coin(o.sz||.6,cols[i%cols.length]):box(cols[i%cols.length],null,[o.sz||.8,(o.sz||.8)*.6,.1]);m.traverse(q=>q.castShadow=false);m.position.set(...at);const a=Math.random()*6.283,v=(o.v||9)*(.4+Math.random()*.6);m.s0=m.scale.clone();m.v=[Math.cos(a)*v,(o.up||16)*(.6+Math.random()*.6),Math.sin(a)*v];g.add(m);return m});sc.add(g);
  let p=0;return tw(o.ms||1100,k=>{const dt=(k-p)*(o.ms||1100)/1000;p=k;for(const m of L){m.v[1]-=(o.g||32)*dt;m.position.x+=m.v[0]*dt;m.position.y+=m.v[1]*dt;m.position.z+=m.v[2]*dt;m.rotation.x+=dt*9;m.rotation.y+=dt*7;m.scale.copy(m.s0).multiplyScalar(k>.75?Math.max(.01,(1-k)*4):1)}}).then(()=>sc.remove(g))}

/* ---------- Tableros ---------- */
const HT=[(x,y)=>3+2.6*Math.sin(x/21)*Math.cos(y/25),
  (x,y)=>{const d=Math.hypot(x-80,y-72),e=Math.hypot((x-80)*1.02,y-79);return (d<50?40*Math.pow(1-d/50,1.25):0)-(d<9?(9-d)*1.3:0)+(e<78?2.4:e<94?2.4-(e-78)*.55:-6.5)},
  (x,y)=>4+5*Math.sin(x/19)+5*Math.cos(y/23),
  (x,y)=>{const f=clamp((y-48)/22,0,1)*clamp((146-y)/22,0,1),w=clamp((17-Math.abs(x-80))/5,0,1);return 9*f*w}];
const SKY=[0x9fdcf5,0x8fd3ef,0x141838,0x241c33];
const tree=(x,y,z,s=1)=>put(grp(cyl('#7a5230',[0,1.2,0],[.45,2.4,.45]),ico('#3f9a50',[0,4,0],2.3),ico('#55b364',[.9,5.3,.4],1.5)),[x,y,z],s),palm=(x,y,z,s=1)=>put(grp(...range(4,i=>cyl(i%2?'#8a5a30':'#9c6a3c',[i*.22,.8+i*1.5,0],[.42-i*.04,1.6,.42-i*.04],[0,0,-.12])),...range(7,i=>cone('#2f9a50',[1+Math.cos(i*.9)*1.6,6.3,Math.sin(i*.9)*1.6],[.5,3.8,.14],[Math.sin(i*.9)*1.9,0,-Math.cos(i*.9)*1.9])),sph('#6b4423',[.7,5.8,.3],.35)),[x,y,z],s);
function world(b,X,np){
  const D=X.B[b],h=HT[b],s=new T.Scene(),W={scene:s,b,np,spin:[],t:0,items:[]},V=(x,y,o=0)=>new T.Vector3(x-80,h(x,y)+o,y-80);s.background=new T.Color(SKY[b]);if(b<2)s.fog=new T.Fog(SKY[b],170,420);
  const sun=lights(s,b===2?{sky:0xbfc8ff,ground:0x5a4a9a,hemi:1.7,dir:2.2}:b===3?{sky:0xffe9cc,ground:0x6a5078,hemi:1.7,dir:1.7}:{});W.sun=sun;sun.shadow.camera.far=160;
  const free=(x,y,r)=>D.xy.every(([p,q])=>Math.hypot(p-x,q-y)>r);let sd=7+b;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const ground=(col,n=70,w=230)=>{const g=new T.PlaneGeometry(w,w,n,n);g.rotateX(-PI/2);const p=g.attributes.position,c=[],C=new T.Color();for(let i=0;i<p.count;i++){const x=p.getX(i)+80,y=p.getZ(i)+80,z=h(x,y);p.setY(i,z-.35);C.set(col(x,y,z));const k=.94+rr()*.12;c.push(C.r*k,C.g*k,C.b*k)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));const f=g.toNonIndexed();f.computeVertexNormals();const m=new T.Mesh(f,new T.MeshLambertMaterial({vertexColors:true,flatShading:true}));m.receiveShadow=true;s.add(m)};
  const near=(x,y)=>Math.min(...D.xy.map(([p,q])=>Math.hypot(p-x,q-y)));
  if(b===0){
    ground((x,y)=>near(x,y)<6.5?'#e8d6a0':(Math.floor(x/10)+Math.floor(y/10))%2?'#7cc46a':'#86cd74');
    const wh=grp(...range(12,i=>box('#ffffff',[0,0,0],[.35,30,.35],[0,0,i*PI/12])),tor('#e0457b',[0,0,1],15),tor('#e0457b',[0,0,-1],15));W.cab=range(12,i=>{const c=grp(cyl(['#e9b000','#2a78c9','#e0457b','#8a4fbf'][i%4],[0,-1.6,0],[1.6,1.8,1.6]),cone('#ffffff',[0,.1,0],[1.9,1.2,1.9]));wh.add(c);return c});W.wh=wh;const w=grp(wh,box('#7b4a2a',[-5,-9,-2.5],[1,20,1],[0,0,-.5]),box('#7b4a2a',[5,-9,-2.5],[1,20,1],[0,0,.5]),box('#7b4a2a',[-5,-9,2.5],[1,20,1],[0,0,-.5]),box('#7b4a2a',[5,-9,2.5],[1,20,1],[0,0,.5]));w.position.copy(V(80,-6,18));s.add(w);
    const tent=(x,y,r,c)=>{const t=grp(...range(12,i=>{const a=i*PI/6;return box(i%2?c:'#fff3dc',[Math.cos(a)*r*.9,r*.45,Math.sin(a)*r*.9],[.4,r*.9,r*.5],[0,-a,0])}),cone(c,[0,r*1.35,0],[r*1.25,r*.95,r*1.25]),cone('#fff3dc',[0,r*1.62,0],[r*.72,r*.55,r*.72]),cyl('#7b4a2a',[0,r*2,0],[.15,r*.5,.15]),box('#e9b000',[1.1,r*2.15,0],[2.2,1.2,.1]),box('#5a1d28',[0,r*.35,r*.92],[r*.45,r*.7,.5]));t.position.copy(V(x,y,-.5));s.add(t)};tent(80,122,11,'#d8332f');tent(30,92,6,'#2a78c9');tent(130,92,6,'#8a4fbf');
    const car=grp(cyl('#e9b000',[0,.5,0],[7,1,7]),cyl('#fff3dc',[0,4.5,0],[1,8,1]),cone('#e0457b',[0,10,0],[8,4,8]),...range(8,i=>{const a=i*PI/4;return grp(cyl('#c98a2a',[Math.cos(a)*5.4,4.5,Math.sin(a)*5.4],[.15,8,.15]),cap(['#ffffff','#a5642c','#5a9bd8'][i%3],[Math.cos(a)*5.4,3.6,Math.sin(a)*5.4],[.7,.9,.7],[PI/2,0,a]))}));car.position.copy(V(80,20));s.add(car);W.spin.push([car,'y',.7]);
    for(const [x,y,c] of [[30,30,'#e0457b'],[130,30,'#2e9e5b'],[36,128,'#2a78c9'],[126,126,'#ee7623']]){const g=grp(box(c,[0,2,0],[6,4,4]),box('#ffffff',[0,5,1],[7,.4,5],[.25,0,0]),box(c,[-1.7,5.1,1.1],[1.2,.45,5.05],[.25,0,0]),box(c,[1.7,5.1,1.1],[1.2,.45,5.05],[.25,0,0]),...range(3,i=>sph('#e9b000',[-1.6+i*1.6,4.2,1.7],.4)));if(free(x,y,7)){g.position.copy(V(x,y,-.3));s.add(g)}}
    W.ball=range(7,i=>{const c=['#e0457b','#2a78c9','#e9b000','#2e9e5b'][i%4],a=i*.9,g=grp(sph(c,[0,0,0],[4,4.6,4]),box('#8a5a30',[0,-7,0],[2,1.6,2]),cyl('#fff',[-.8,-5,0],[.06,3,.06]),cyl('#fff',[.8,-5,0],[.06,3,.06]));g.position.set(Math.cos(a)*(85+i*5),42+i*4,Math.sin(a)*70-30);s.add(g);return g});
    for(let i=0;i<110;i++){const x=rr()*220-30,y=rr()*220-30;if(free(x,y,10)&&Math.hypot(x-80,y-122)>17&&Math.hypot(x-80,y-20)>12&&Math.hypot(x-80,y+6)>20)s.add(tree(...V(x,y,-.4),.8+rr()*.7))}
  }else if(b===1){
    ground((x,y,z)=>Math.hypot(x-80,y-72)<10?'#ff6a1f':near(x,y)<5.5&&z<9?'#ecd9a0':z>27?'#5a3a34':z>5?(z>15?'#7a5145':'#8b6350'):z>2?'#6fb858':z>.6?'#f0d79a':'#e6cf90',84,240);
    const sea=mk(new T.PlaneGeometry(900,900),'#2f9dc4',[0,-.6,0],null,[-PI/2,0,0]);sea.castShadow=false;s.add(sea);W.sea=sea;
    const lava=cyl('#ff7a1f',[0,30.6,-8],[8.6,1,8.6],null,{em:0xff4400});s.add(lava);W.lava=lava;W.smoke=range(9,i=>{const m=ico('#efe6df',[0,34,-8],2,null,{op:.7});m.k=i/9;s.add(m);return m});W.bombs=range(6,i=>{const m=ico('#ff7a1f',[0,30,-8],.9,null,{em:0xff4400});m.k=i/6;m.a=i*1.05;s.add(m);return m});
    for(let i=0;i<200;i++){const x=rr()*170-5,y=rr()*170-5,z=h(x,y);if(z>1&&z<6&&free(x,y,8))s.add(rr()<.6?palm(...V(x,y,-.4),.8+rr()*.5):put(ico('#8b7d72',null,1),[...V(x,y,-.2)],[1+rr()*1.6,1+rr(),1.3]))}
    const boat=grp(box('#8a4f20',[0,.4,0],[9,2.4,3.6]),cyl('#7b4a2a',[0,6,0],[.2,10,.2]),box('#ffffff',[0,6.6,.3],[5.5,5.5,.15]),box('#d8332f',[0,6.6,.4],[5.5,1.2,.15]));boat.position.set(98,.2,60);s.add(boat);W.boat=boat;
  }else if(b===2){
    const n=900,p=[];for(let i=0;i<n;i++){const a=rr()*6.283,e=Math.acos(2*rr()-1),r=230+rr()*120;p.push(r*Math.sin(e)*Math.cos(a),r*Math.cos(e),r*Math.sin(e)*Math.sin(a))}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const st=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:1.5}));s.add(st);W.spin.push([st,'y',.012]);
    const pl=grp(sph('#e58a4e',null,20),tor('#f3d9a4',null,[31,31,14],[1.3,.3,0]),tor('#c99a5a',null,[36,36,10],[1.3,.3,0]));pl.position.set(-52,-34,-6);s.add(pl);W.spin.push([pl,'y',.1]);const p2=grp(sph('#58b8a6',null,13),...range(6,i=>sph('#3d9484',[Math.cos(i*2)*11,Math.sin(i*1.3)*9,Math.sin(i*2)*7],4)));p2.position.set(50,-26,-40);s.add(p2);W.spin.push([p2,'y',.15]);const p3=sph('#b06ad0',[70,-30,60],11);s.add(p3);
    D.xy.forEach(([x,y],i)=>{const q=V(x,y,-3);s.add(ico(i%3?'#565b86':'#6a5f94',[q.x,q.y,q.z],[4.4,2.8+rr(),4.4],[0,rr()*6,0]))});
    const sat=grp(cyl('#dfe6ee',null,[2.4,7,2.4],[0,0,PI/2]),box('#4f7fd0',[0,0,9],[5,.3,10]),box('#4f7fd0',[0,0,-9],[5,.3,10]),sph('#e9b000',[4,0,0],1.4));sat.position.set(4,16,-10);s.add(sat);W.spin.push([sat,'y',.3]);
    W.rock=grp(cyl('#f4efe4',[0,0,0],[2,7,2]),cone('#d8332f',[0,5.2,0],[2,3.6,2]),...range(3,i=>box('#d8332f',[Math.cos(i*2.09)*2.3,-2.8,Math.sin(i*2.09)*2.3],[1.8,2.6,.4],[0,-i*2.09,0])),sph('#2a78c9',[0,1.4,1.7],.9),cone('#ffb52e',[0,-5,0],[1.3,3.4,1.3],[PI,0,0],{em:0xff7700}));s.add(W.rock);
  }else{
    ground((x,y,z)=>near(x,y)<5.5?'#a83244':(Math.floor(x/9)+Math.floor(y/9))%2?'#d9cfc0':'#8d8396',92,196);
    for(const [x,z,w,r] of [[0,-97,196,0],[-97,0,196,PI/2],[97,0,196,-PI/2]]){const m=box('#5d4a78',[x,17,z],[w,38,2],[0,r,0]);m.castShadow=false;s.add(m,box('#c49a4a',[x*.985,33,z*.985],[w,1.6,1.2],[0,r,0]),box('#3b2d50',[x*.985,2,z*.985],[w,4,1.2],[0,r,0]))}
    const L=new T.TextureLoader(),K=['art-meninas','art-gioconda','art-noche-estrellada','art-joven-perla','art-beso-klimt','art-grito','art-girasoles','art-nacimiento-venus','art-ronda-noche','art-moulin-galette','art-american-gothic'];
    K.forEach((k,i)=>{const wl=i<5?0:i<8?1:2,o=wl?-58+(i-(wl===1?5:8))*52:-76+i*38,m=new T.MeshLambertMaterial({color:'#8a7a5a'}),pic=new T.Mesh(new T.PlaneGeometry(1,1),m),fr=box('#d9ab4e',[0,0,-.4],[1,1,.8]),g=grp(fr,pic);const sz=a=>{const H=17,w=Math.min(28,H*a);pic.scale.set(w,w/a,1);fr.scale.set(w+2.4,w/a+2.4,.8)};sz(1.2);L.load(`img/${k}.jpg`,t=>{t.colorSpace=T.SRGBColorSpace;m.map=t;m.color.set('#ffffff');m.needsUpdate=true;sz(t.image.width/t.image.height)},undefined,()=>{});g.position.set(...(wl===0?[o,18,-95]:wl===1?[-95,18,o]:[95,18,o]));g.rotation.y=wl===0?0:wl===1?PI/2:-PI/2;s.add(g)});
    const bust=(x,y,k)=>{if(!free(x,y,7))return;const g=grp(box('#efe7da',[0,2,0],[4,4,4]),box('#c49a4a',[0,4.2,0],[4.4,.5,4.4]),k%3===0?grp(sph('#fffaf0',[0,7.6,0],[1.4,1.8,1.5]),sph('#fffaf0',[0,5.3,0],[2.1,1.2,1.2])):k%3===1?grp(sph('#c5683c',[0,6.4,0],[1.9,2,1.9]),cyl('#2b1a14',[0,6.6,0],[1.95,.5,1.95]),cyl('#c5683c',[0,8.6,0],[1,1.4,1])):grp(cone('#e9b000',[0,6.8,0],[1.8,4.6,1.8]),sph('#2a78c9',[0,9.6,0],1)));g.position.copy(V(x,y));s.add(g)};
    [[30,30],[130,30],[30,54],[130,54],[28,84],[132,84],[30,118],[130,118],[52,120],[108,120],[52,60],[108,60],[80,26],[26,138],[134,138],[58,136],[102,136]].forEach(([x,y],i)=>bust(x,y,i));
    for(const x of [-60,60])for(const z of [-88,88]){if(z>0)continue;s.add(cyl('#efe7da',[x,17,z],[2.4,36,2.4]),box('#c49a4a',[x,1.4,z],[7,2.8,7]))}
    W.eye=box('#ffe9a8',[0,0,0],[1,1,1]);W.eye.visible=false;s.add(W.eye);
    s.add(...range(5,i=>box('#d8332f',[-20+i*10,h(80,44+i)+0,-60+i],[.01,.01,.01])));
  }
  // Camino: puntos entre casillas; y casillas con su símbolo.
  const pt=[];D.nx.forEach((l,i)=>l.forEach(j=>{const [a,c]=D.xy[i],[e,f]=D.xy[j];for(let k=1;k<5;k++){const t=k/5;pt.push(V(lerp(a,e,t),lerp(c,f,t),b===2?.6:.15))}}));
  const im=new T.InstancedMesh(geo('dot',()=>new T.CylinderGeometry(.75,.75,.35,10)),mat(b===2?'#b9c4ff':'#fff8e6',b===2?{em:0x5a68c0}:{}),pt.length),mx=new T.Matrix4();pt.forEach((p,i)=>im.setMatrixAt(i,mx.makeTranslation(p.x,p.y,p.z)));im.receiveShadow=true;s.add(im);
  const tp={};for(const k in X.TC){const map=canv(160,160,(g)=>{g.fillStyle='#fff';g.fillRect(0,0,160,160);g.fillStyle=X.TC[k];g.beginPath();g.arc(80,80,69,0,7);g.fill();g.translate(80,80);g.scale(19,19);g.lineWidth=.85;g.lineCap=g.lineJoin='round';g.strokeStyle=g.fillStyle='#fff';for(const m of X.TI[k].matchAll(/<path d="([^"]+)"( fill)?/g)){const q=new Path2D(m[1]);if(m[2])g.fill(q);else g.stroke(q)}});tp[k]=new T.MeshLambertMaterial({map})}
  W.tiles=D.xy.map(([x,y],i)=>{const p=V(x,y,.5),k=D.tp[i],m=new T.Mesh(geo('tile',()=>new T.CylinderGeometry(4,4.3,1.1,28)),[mat(X.TC[k]),tp[k],mat('#444')]);m.position.copy(p);m.rotation.y=PI/2;m.castShadow=m.receiveShadow=true;m.y0=p.y;s.add(m);return m});
  if(D.tp.length)D.tp.forEach((k,i)=>{if(k!=='t')return;const [x,y]=D.xy[i],q=[[8.5,0],[-8.5,0],[0,-8.5]].find(([a,c])=>free(x+a,y+c,7.2));if(!q)return;const g=grp(box('#0f7683',[0,2,0],[5,4,3.6]),box('#ffffff',[0,4.7,.9],[6,.35,4.6],[.25,0,0]),box('#0f7683',[0,4.8,1],[2,.4,4.65],[.25,0,0]),box('#f2c14e',[0,2.8,1.9],[3.4,1.2,.1]));g.position.copy(V(x+q[0],y+q[1]));s.add(g)});
  W.at=(n,off=0)=>{const [x,y]=D.xy[n];return V(x,y,1.05+off)};
  W.ch=range(np,i=>{const c=char(i);c.scale.setScalar(3.1);c.goal=new T.Vector3();c.face=0;const ring=tor(X.FC[i%8],[0,.06,0],[.72,.72,.5],[PI/2,0,0]);c.add(ring);s.add(c);return c});
  W.crown=grp(crown());W.crown.children[0].scale.setScalar(2.3);W.crown.add(cyl('#ffe27a',[0,18,0],[3,40,3],null,{op:.2,basic:1}));s.add(W.crown);
  W.trg=new T.Group();s.add(W.trg);W.arrows=new T.Group();s.add(W.arrows);
  W.look=new T.Vector3();W.goal=new T.Vector3();W.cam=new T.PerspectiveCamera(45,1,1,700);W.zoom=1;W.map=0;W.over=null;
  const cp=new T.Vector3(),tmp=new T.Vector3();
  W.wantCam=()=>{const a=W.cam.aspect;if(W.map){const d=Math.max(1,.9/a);tmp.set(0,(b===1?190:182)*d,96*d);W.goal.set(0,0,b===1?6:4)}else{tmp.copy(W.goal).add(cp.set(0,(b===3?28:30)*W.zoom,(a<1?42:38)*W.zoom));if(b!==2)tmp.y=Math.max(tmp.y,h(tmp.x+80,tmp.z+80)+15)}if(s.fog){s.fog.near=W.map?900:170;s.fog.far=W.map?2000:420}return tmp};
  W.snap=()=>{W.cam.position.copy(W.wantCam());W.look.copy(W.goal);W.cam.lookAt(W.look)};
  W.update=dt=>{W.t+=dt;const t=W.t;
    for(const c of W.ch){if(c.hop){}else{c.position.lerp(c.goal,1-Math.exp(-dt*9))}let d=c.face-c.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));c.rotation.y+=d*Math.min(1,dt*14);c.step(dt)}
    W.crown.children[0].rotation.y+=dt*1.6;if(!W.crown.busy)W.crown.position.y=W.crown.y0+Math.sin(t*2.4)*.7;
    for(const [o,a,v] of W.spin)o.rotation[a]+=v*dt;
    if(W.wh){W.wh.rotation.z=t*.16;W.cab.forEach((c,i)=>{const a=i*PI/6;c.position.set(Math.cos(a)*15,Math.sin(a)*15,0);c.rotation.z=-t*.16})}W.ball?.forEach((g,i)=>{g.position.y+=Math.sin(t*.8+i)*dt*1.2;g.rotation.y+=dt*.2});
    if(W.sea)W.sea.position.y=-.6+Math.sin(t*.9)*.35;if(W.boat){W.boat.position.y=.4+Math.sin(t*1.1)*.4;W.boat.rotation.z=Math.sin(t)*.06}
    W.smoke?.forEach(m=>{m.k=(m.k+dt*.11)%1;m.position.set(Math.sin(m.k*9)*3,33+m.k*34,-8+Math.cos(m.k*7)*2);m.scale.setScalar(2+m.k*6)});W.bombs?.forEach(m=>{m.k=(m.k+dt*(W.hot?1:.4))%1;const k=m.k,r=k*(W.hot?46:15);m.position.set(Math.cos(m.a)*r,31+60*k*(1-k)*(W.hot?1.5:.8)-k*k*20,-8+Math.sin(m.a)*r)});
    if(W.rock){const a=t*.25;W.rock.position.set(Math.cos(a)*96,30+Math.sin(a*2)*10,Math.sin(a)*96);W.rock.rotation.set(PI/2,0,a+PI,'YXZ');W.rock.rotation.set(0,-a,0);W.rock.rotateX(PI/2)}
    if(W.alarm>0){W.alarm-=dt;s.background.set(Math.sin(t*16)>0?0x7a1626:SKY[b])}
    W.arrows.children.forEach((a,i)=>{a.position.y=a.y0+Math.abs(Math.sin(t*4))*1.6});W.tiles.forEach((m,i)=>{m.position.y=W.go?.includes(i)?m.y0+.4+Math.sin(t*6)*.4:m.y0});
    if(!W.over){const k=1-Math.exp(-dt*(W.map?5:4.2));W.cam.position.lerp(W.wantCam(),k);W.look.lerp(W.goal,k);W.cam.lookAt(W.look)}
    sun.target.position.copy(W.map?tmp.set(0,0,0):W.goal);sun.position.copy(sun.target.position).add(cp.set(-30,60,32))};
  return W}

/* ---------- Tablero en la página ---------- */
let W=null,wkey='';
const board=(host,s,v,X,go=[],pick)=>{
  const k=s.b+'.'+s.np;if(k!==wkey){if(W)dispose(W.scene);W=world(s.b,X,s.np);wkey=k;W.id=null}
  const fresh=W.id!==s.id;W.id=s.id;W.map=0;W.go=go;W.over=null;goals(s,v);if(fresh||!W.live)W.ch.forEach(c=>{c.position.copy(c.goal);c.hop=0});W.live=1;
  W.ch.forEach(c=>{if(!c.hop)c.mood('idle');c.face=0});setCrown(v.k);
  dispose2(W.trg);v.tr.forEach(([n,o])=>{const q=W.at(n,.2),g=grp(tor(X.FC[o%8],null,[1.5,1.5,2],[PI/2,0,0]),...range(8,i=>cone('#dfe6ee',[Math.cos(i*.785)*1.4,.5,Math.sin(i*.785)*1.4],[.25,.9,.25])));g.position.copy(q).add(new T.Vector3(3,0,3));W.trg.add(g)});
  dispose2(W.arrows);go.forEach((n,j)=>{const a=label(j?'B':'A','#1d211f','#ffd23f',1.5);a.position.copy(W.at(n,5.5));a.y0=a.position.y;W.arrows.add(a)});
  focus(W.ch[v.t]?v.t:0);if(go.length)W.zoom=1.25;else W.zoom=1;mount(host,W);if(fresh)W.snap();
  const c=ren.domElement;c.onpointermove=c.onpointerup=null;c.style.touchAction='';c.onpointerdown=e=>{if(!go.length||!pick)return;const r=c.getBoundingClientRect(),q=new T.Vector3();let best=null;go.forEach((n,j)=>[0,5.5].forEach(o=>{q.copy(W.at(n,o)).project(W.cam);const d=Math.hypot((q.x+1)/2*r.width-(e.clientX-r.left),(1-q.y)/2*r.height-(e.clientY-r.top));if(d<46&&(!best||d<best[0]))best=[d,n]}));if(best)pick(best[1])}};
const dispose2=g=>{const l=[...g.children];g.clear();l.forEach(o=>dispose(grp(o)))};
const goals=(s,v)=>{const by={};v.p.forEach((p,i)=>(by[p]??=[]).push(i));v.p.forEach((p,i)=>{const l=by[p],n=l.length,j=l.indexOf(i),a=j/n*6.283+.6;W.ch[i].goal.copy(W.at(p));if(n>1){W.ch[i].goal.x+=Math.cos(a)*(n>4?3.4:2.4);W.ch[i].goal.z+=Math.sin(a)*(n>4?3.4:2.4)}})};
const setCrown=k=>{const p=W.at(k,7.5);W.crown.position.copy(p);W.crown.y0=p.y};
const focus=i=>{W.who=i;W.goal.copy(W.ch[i].goal);W.goal.y+=3};
async function move(s,v,i,ms=230,hi=3.2,fast){
  const c=W.ch[i],f=c.position.clone();goals(s,v);if(i===W.who)focus(i);if(fast){c.position.copy(c.goal);return}
  c.hop=1;c.face=Math.atan2(c.goal.x-f.x,c.goal.z-f.z);c.mood('jump');const spin=hi>10;await tw(ms,k=>{c.position.lerpVectors(f,c.goal,k);c.position.y+=hi*4*k*(1-k);if(spin)c.rotation.y+=.3});c.hop=0;c.mood('idle')}
const num=(c,t,bg='#fffdf8')=>{const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,128,128);g.strokeStyle='#e0457b';g.lineWidth=12;g.strokeRect(6,6,116,116);g.fillStyle='#1d211f';g.font='800 84px Fraunces,Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,64,70)};
async function dice(i,n,q=1,skip=()=>0){
  const c=W.ch[i],D=n.map((_,j)=>{const t=canv(128,128,()=>{}),m=new T.Mesh(new T.BoxGeometry(3.6,3.6,3.6),new T.MeshLambertMaterial({map:t}));m.position.copy(c.goal).add(new T.Vector3((j-(n.length-1)/2)*4.6,11,0));m.castShadow=true;W.scene.add(m);return m});c.face=0;W.zoom=.72;let z=0;
  await tw(850*q,k=>{if(skip())return;D.forEach(m=>{m.rotation.set(Math.sin(k*12)*.5,k*9,0)});if(k*14>z){z++;D.forEach(m=>{num(m.material.map.image,1+Math.floor(Math.random()*10));m.material.map.needsUpdate=true})}});
  c.hop=1;c.mood('jump');const y=c.goal.y;await tw(260,k=>{c.position.y=y+k*(2-k)*4.4});
  D.forEach((m,j)=>{num(m.material.map.image,n[j],'#ffd23f');m.material.map.needsUpdate=true;m.rotation.set(-.35,0,0)});burst(W.scene,[c.goal.x,c.goal.y+11,c.goal.z],14,['#ffd23f','#e0457b','#2a78c9','#fff'],{v:8,up:9,sz:.6});
  await tw(280,k=>{c.position.y=y+4.4*(1-k*k);D.forEach(m=>{m.position.y=y+11+Math.sin(k*PI)*2;m.scale.setScalar(1+Math.sin(k*PI)*.35)})});c.hop=0;c.mood('idle');await wait(560*q);
  await tw(160,k=>D.forEach(m=>m.scale.setScalar(1.001-k)));D.forEach(m=>{W.scene.remove(m);m.geometry.dispose();m.material.map.dispose();m.material.dispose()});W.zoom=1}
async function coins(i,d){const c=W.ch[i],p=c.goal,l=label((d>0?'+':'−')+Math.abs(d),d>0?'#8dffb0':'#ff9d95');l.position.set(p.x,p.y+9,p.z);W.scene.add(l);
  burst(W.scene,[p.x,p.y+(d>0?9:5),p.z],Math.min(12,Math.abs(d)),[d>0?'#f2b61f':'#c98a2a'],{coin:1,v:d>0?4:10,up:d>0?7:15,sz:.75,ms:900});c.mood(d>0?'cheer':'sad');await tw(950,k=>{l.position.y=p.y+9+k*4;l.material.opacity=k>.7?(1-k)*3.3:1});W.scene.remove(l);l.material.map.dispose();l.material.dispose();if(['cheer','sad'].includes(c.m))c.mood('idle')}
async function crownTo(k,fast){const a=W.crown.position.clone();setCrown(k);if(fast)return;const b=W.crown.position.clone();W.crown.position.copy(a);W.crown.busy=1;const g=W.goal.clone();await tw(500,q=>{W.crown.position.y=a.y+q*q*26;W.crown.children[0].rotation.y+=.3});W.goal.copy(b);W.goal.y-=5;W.zoom=1.1;await tw(900,q=>{W.crown.position.set(b.x,b.y+26*(1-q)*(1-q),b.z);W.crown.children[0].rotation.y+=.2});W.crown.busy=0;burst(W.scene,[b.x,b.y,b.z],16,['#ffd23f','#fff'],{v:10,up:8,sz:.5});await wait(650);W.zoom=1;W.goal.copy(g)}
async function getCrown(i){const c=W.ch[i],p=c.goal,o=W.crown;o.busy=1;W.zoom=.62;c.face=0;const a=o.position.clone();await tw(700,k=>{o.position.lerpVectors(a,new T.Vector3(p.x,p.y+8.4,p.z),k);o.position.y+=Math.sin(k*PI)*6});c.mood('cheer');for(let n=0;n<3;n++)burst(W.scene,[p.x+(n-1)*5,p.y+9,p.z],22,['#ffd23f','#e0457b','#2a78c9','#2e9e5b','#fff'],{v:11,up:15,ms:1500});await wait(1700);o.busy=0;c.mood('idle');W.zoom=1}
const shake=async ms=>{const p=new T.Vector3();await tw(ms,k=>{p.set(Math.random()-.5,Math.random()-.5,0).multiplyScalar((1-k)*3);W.cam.position.add(p)})};
async function event(b){if(b===1){W.hot=1;shake(1400);await wait(1400);W.hot=0}else if(b===3){W.alarm=1.4;await wait(1200)}else if(b===2){const c=W.ch[W.who],h=grp(tor('#8a4fbf',null,[5,5,5],[PI/2,0,0],{em:0x5a2a9a}),cyl('#05030f',null,[4.8,.1,4.8],null,{basic:1}));h.position.copy(c.goal);h.position.y+=.3;W.scene.add(h);await tw(1000,k=>{h.rotation.y+=.3;h.scale.setScalar(Math.sin(k*PI));c.rotation.y+=.4;c.scale.setScalar(3.1*(1-k*.9))});c.scale.setScalar(3.1);W.scene.remove(h)}else{W.ch.forEach(c=>c.mood('dizzy'));await wait(900)}}
async function raccoon(i){const p=W.ch[i].goal,g='#7d7a80',m=grp(sph(g,[0,.7,0],[.5,.55,.45]),sph(g,[0,1.5,0],[.55,.45,.48]),sph('#22252b',[-.2,1.52,.36],[.2,.13,.14]),sph('#22252b',[.2,1.52,.36],[.2,.13,.14]),sph('#fff',[-.18,1.54,.47],.07,null,{basic:1}),sph('#fff',[.18,1.54,.47],.07,null,{basic:1}),cone(g,[-.33,1.95,0],[.15,.25,.1]),cone(g,[.33,1.95,0],[.15,.25,.1]),sph('#e8e6ea',[0,1.36,.42],[.16,.12,.14]),sph('#1d211f',[0,1.42,.56],.05),...range(4,k=>sph(k%2?'#22252b':g,[0,.6+k*.16,-.5-k*.2],[.18,.18,.16])),sph('#8a5a30',[.55,1,-.1],[.4,.45,.35]));m.scale.setScalar(3);W.scene.add(m);
  await tw(900,k=>{m.position.set(p.x+26*(1-k)+3.6,p.y+Math.abs(Math.sin(k*16))*1.5,p.z+2);m.rotation.y=-PI/2});m.rotation.y=-.6;W.ch[i].mood('dizzy');await wait(650);m.rotation.y=PI/2;tw(800,k=>{m.position.set(p.x+3.6+30*k,p.y+Math.abs(Math.sin(k*16))*1.5,p.z+2)}).then(()=>{W.scene.remove(m);W.ch[i].mood('idle')});await wait(300)}
async function intro(b){W.over=1;const c=new T.Vector3(...W.crown.position),st=W.goal.clone();await tw(2600,k=>{const a=-2.2+k*2.2,r=lerp(150,95,k);W.cam.position.set(Math.sin(a)*r,lerp(105,60,k),Math.cos(a)*r);W.cam.lookAt(0,4,0)});await tw(1200,k=>{const e=k*k*(3-2*k),w=W.wantCam().clone();W.cam.position.lerpVectors(new T.Vector3(0,60,95),w,e);W.look.lerpVectors(new T.Vector3(0,4,0),st,e);W.cam.lookAt(W.look)});W.over=null}
const trick=(i,k)=>{const c=W.ch[i];if(k==='cohete'){const p=c.position;burst(W.scene,[p.x,p.y,p.z],18,['#ffb52e','#ff5a1f','#fff'],{v:7,up:3,sz:.9})}else{c.mood('cheer');setTimeout(()=>c.m==='cheer'&&c.mood('idle'),700)}};

/* ---------- Fila de personajes: presentación, resultado y podio ---------- */
let stage=null;
function lineup(host,l,o={}){ // l: [{i,mood,h (altura del cajón),t (color del cajón)}]
  if(stage)dispose(stage.scene);const s=new T.Scene(),n=l.length,w=Math.max(4,n*(o.gap||2));stage={scene:s,cam:new T.PerspectiveCamera(32,1,.1,200),t:0};s.background=new T.Color(o.bg||'#3a2a6b');lights(s,{r:14,at:[-6,14,10]});s.add(cyl(o.floor||'#e0457b',[0,-.5,0],[w*.72+1,1,3.4]),cyl('#ffd23f',[0,-.62,0],[w*.72+1.25,.9,3.65]));
  const rays=grp(...range(12,i=>pyr(i%2?'#ffffff':'#ffd23f',[Math.cos(i*PI/6)*14,Math.sin(i*PI/6)*14,0],[1.8,26,.1],[0,0,i*PI/6+PI/2],{op:.1,basic:1})));rays.position.set(0,2,-7);s.add(rays);o.extra?.(s);if(o.extra)rays.visible=false;
  const C=l.map((q,j)=>{const x=(j-(n-1)/2)*(o.gap||2),c=char(q.i);if(q.h)s.add(box(q.t||'#fff3dc',[x,q.h/2,0],[1.9,q.h,1.9]));c.position.set(x,q.h||0,0);c.mood(q.mood||'idle');s.add(c);return c});
  stage.onsize=a=>{const d=Math.max((n<3?9:7.5)+(o.top||0)*1.4,(w+1.6)/a/.573);stage.cam.position.set(0,2.4+(o.top||0)*.5,d);stage.cam.lookAt(0,1.1+(o.top||0)*.42,0)};stage.onsize(1.6);
  let next=.3;stage.update=dt=>{stage.t+=dt;rays.rotation.z+=dt*.15;C.forEach(c=>c.step(dt));if(o.party&&stage.t>next&&stage.t<9){next=stage.t+.7;burst(s,[(Math.random()-.5)*w,4,0],16,['#ffd23f','#e0457b','#2a78c9','#2e9e5b','#fff'],{v:3,up:4,g:7,sz:.26,ms:1700})}};
  mount(host,stage);ren.domElement.onpointerdown=null;ren.domElement._w=0;size()}

/* ---------- Base de los minijuegos ----------
   go(E,x,o,setup): o {bg,fov,cam,at,r,hud}. setup(A) devuelve {step(dt) (true para acabar), draw(dt)}. Los pasos son de 1/120 s, para que
   vaya igual en todos los móviles. A: t, scene, cam, char, add, hud, joy (dirección), drag (posición -1..1), tap(f), hold, end(puntos). */
let arena=null;
function go(E,x,o,setup){
  if(state!==1){E.innerHTML='<p class="fm-q">Este minijuego necesita gráficos 3D y este navegador no los tiene. Se te da una puntuación al azar.</p>';setTimeout(()=>E.isConnected&&x.end(o.bot()),2500);return}
  if(arena)dispose(arena.scene);const s=new T.Scene();s.background=new T.Color(o.bg||'#9fdcf5');if(o.fog)s.fog=new T.Fog(o.bg,...o.fog);const cam=new T.PerspectiveCamera(o.fov||45,1,.1,300);cam.position.set(...(o.cam||[0,12,14]));cam.lookAt(...(o.at||[0,0,0]));
  E.innerHTML=`<div class="f3-w ${o.cls||''}"><div class="f3-h"><b></b><span></span></div><div class="f3-m"></div>${o.joy?'<div class="f3-j"><i></i></div>':''}</div>${o.foot?`<div class="f3-f">${o.foot}</div>`:''}`;
  const w=E.firstChild,sun=lights(s,{r:o.r||14,at:[-9,24,12],...o.light}),N=w.querySelector('.f3-h b'),S=w.querySelector('.f3-h span'),MS=w.querySelector('.f3-m'),sh={};let acc=0,done=0,fin=0;
  const A={x,r:x.r,t:0,scene:s,cam,sun,E,w,me:x.me,add:(...m)=>{s.add(...m);return m[0]},hud:(a,b='')=>{if(sh.a!==a)N.textContent=sh.a=a;if(sh.b!==b)S.textContent=sh.b=b},say:(t,ms=700)=>{MS.textContent=t;MS.className='f3-m on';clearTimeout(MS.z);MS.z=setTimeout(()=>MS.className='f3-m',ms)},joy:{x:0,y:0},drag:0,hold:0,over:0,
    char:(i=x.me)=>{const c=char(i);s.add(c);A.chars.push(c);return c},chars:[],burst:(p,n,c,q)=>burst(s,p,n,c,{sz:.3,v:4,up:7,g:16,ms:900,...q}),end:(v,ms=1100)=>{if(fin)return;fin=1;setTimeout(()=>E.isConnected&&x.end(v),ms)},cam0:cam.position.clone(),shake:0};
  arena={scene:s,cam,onsize:a=>{const k=Math.tan((o.fov||45)*PI/360);cam.fov=Math.atan(Math.min(.95,o.wide?Math.max(k,o.wide/(A.cam0.distanceTo(new T.Vector3(...(o.at||[0,0,0])))*a)):a<1?k/Math.max(.62,a):k))*360/PI;A.f0=cam.fov;cam.updateProjectionMatrix();o.onsize?.(a,A)},update:dt=>{if(A.of){cam.position.x-=A.of[0];cam.position.y-=A.of[1];A.of=null}if(!done){acc+=dt*(window.FIESTA_SPEED||1);while(acc>=1/120&&!done){acc-=1/120;A.t+=1/120;if(g.step(1/120))done=1}}A.chars.forEach(c=>c.step(dt));g.draw?.(dt);ghosts(dt);if(A.shake>0){A.shake-=dt;A.of=[(Math.random()-.5)*A.shake*.8,(Math.random()-.5)*A.shake*.8];cam.position.x+=A.of[0];cam.position.y+=A.of[1]}}};
  const c=ren.domElement,k={},taps=[];A.tap=f=>taps.push(f);A.keys=k;c.style.touchAction='none';
  const J=w.querySelector('.f3-j'),// si el juego está boca abajo, el dedo también
    at=e=>{const b=c.getBoundingClientRect();let u=(e.clientX-b.left)/b.width,v=(e.clientY-b.top)/b.height;if(w.closest('.sb-giro')){u=1-u;v=1-v}return [u,v]},jm=e=>{const [u,v]=at(e);A.drag=clamp((u*2-1)*1.15,-1,1);if(o.joy&&A.o){let p=(u-A.o[0])*c.clientWidth/42,q=(v-A.o[1])*c.clientHeight/42;const d=Math.hypot(p,q);if(d>1){p/=d;q/=d}A.joy.x=p;A.joy.y=q;J.firstChild.style.transform=`translate(${p*30}px,${q*30}px)`}};
  c.onpointerdown=e=>{e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(q){}A.hold=1;A.dragging=1;const [u,v]=at(e);if(o.joy){A.o=[u,v];J.style.left=u*100+'%';J.style.top=v*100+'%';J.classList.add('on')}jm(e);taps.forEach(f=>f(u*2-1,1-v*2))};
  c.onpointermove=e=>{if(A.dragging||e.pointerType==='mouse'&&!o.joy)jm(e)};c.onpointerup=c.onpointercancel=()=>{A.hold=0;A.dragging=0;A.o=null;A.joy.x=A.joy.y=0;if(J){J.classList.remove('on');J.firstChild.style.transform=''}A.release?.()};
  const kh=e=>{if(!E.isConnected||arena.scene!==s){removeEventListener('keydown',kh);removeEventListener('keyup',kh);return}const m={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',ArrowUp:'u',w:'u',ArrowDown:'d',s:'d',' ':'f',Enter:'f'}[e.key];if(!m)return;e.preventDefault();const dn=e.type==='keydown';if(dn&&!k[m]&&m==='f'){A.hold=1;taps.forEach(f=>f(0,0))}if(dn&&!k[m])A.key?.(m);if(!dn&&m==='f'){A.hold=0;A.release?.()}k[m]=dn;A.kx=(k.r?1:0)-(k.l?1:0);A.joy.x=A.kx;A.joy.y=(k.d?1:0)-(k.u?1:0)};addEventListener('keydown',kh);addEventListener('keyup',kh);
  const g=setup(A);
  // Los rivales, dentro del mismo escenario: pos es dónde estoy, bot dónde estaría la máquina y put coloca a cada uno
  const V=x.v&&g.put?x.v:null,H=V?V.riv.slice(0,5).map((i,k)=>{const c=char(i);c.scale.setScalar(.85);c.visible=false;g.skin?.(c,i);s.add(c);return {i,k,c,q:null}}):[];if(V)V.pos=g.pos;
  const ghosts=dt=>{for(const h of H){const l=V.ghost(h.i);let p=l.p;if(l.bot)p=g.bot(l,h.i,h);if(!p){h.c.visible=false;continue}h.q=h.q&&h.q.length===p.length?h.q.map((v,j)=>lerp(v,p[j],Math.min(1,dt*9))):p.slice();h.c.visible=true;h.c.mood(l.out?g.over||'dizzy':V.stun(h.i)?'dizzy':g.mood||'run');g.put(h.c,h.q,h,l,dt);h.c.step(dt)}};
  mount(w,arena);c._w=0;size();arena.onsize(cam.aspect);return A}
return {load,mount,ok:()=>state===1,failed:()=>state===2,board,move,dice,coins,crownTo,getCrown,event,raccoon,intro,trick,lineup,go,wait,shake,
  focus:i=>focus(i),map:()=>{W.map=W.map?0:1;if(!W.map)focus(W.who);return W.map},cheer:(i,m)=>W.ch[i].mood(m),info:()=>({...ren.info.render,low}),mem:()=>({...ren.info.memory}),
  kit:()=>({T,box,sph,cyl,cone,tor,ico,pyr,cap,grp,char,coin,crown,label,canv,mat,tree,palm,put,lerp,clamp,range,PI,burst,dispose:dispose2})}
})();
