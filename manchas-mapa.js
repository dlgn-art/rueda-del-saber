// Manchurrón sin pantalla: mapas, pintura, disparos, mejoras y rivales de la máquina.
// Cada página simula toda la partida, pero solo decide sobre los personajes que lleva ella. Quien dirige manda cada poco
// el mapa pintado entero, así que las diferencias pequeñas entre móviles se corrigen solas.
window.MANCHAS_M=(()=>{
const TS=5,TW=16,TH=26,W=TW*TS,D=TH*TS,C=.5,GW=W/C,GH=D/C,GN=GW*GH,CT=TS/C,CC=CT*CT,PL=1.6,WALL=3.4,BOX=1.4,PI=Math.PI;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a},rnd=Math.random;
/* Mitad de abajo de cada mapa; la de arriba es la misma girada, para que nadie tenga ventaja.
   . suelo  a plataforma  u d l r rampa que sube hacia ahí  # muro  x cajón  ~ agua  o O burbuja de mejora  S salida */
const MAPS=[
 {id:'plaza',n:'Plaza Mayor',d:'Soportales a los lados y una tarima en el centro.',m:['#......aa......#','#.o...raal...o.#','...##..aa..##...','...#........#...','.....x....x.....','..aaa......aaa..','..aOa..##..aOa..','..uuu..##..uuu..','................','...#..o..o..#...','...#........#...','.....xSSSSx.....','......SSSS......']},
 {id:'puerto',n:'Puerto Viejo',d:'Muelles con agua: si te caes, vuelves a la salida.',m:['..a....~~....a..','..a.~~.oo.~~.a..','..u.~~....~~.u..','....~~....~~....','.o...x.##.x...o.','.......##.......','~~..aaaaaaaa..~~','~~..aaaOOaaa..~~','....uu#..#uu....','.##..........##.','.#...o....o...#.','.....xSSSSx.....','......SSSS......']},
 {id:'pista',n:'Pista de Patinaje',d:'Rampas y plataformas por todas partes.',m:['aa....x..x....aa','aal..........raa','aa..##.o..##..aa','.....#....#.....','..o....aa....o..','......raal......','.##....aa....##.','.#............#.','.....dd..dd.....','.....aa..aa.....','..o..uu..uu..o..','.#...xSSSSx...#.','......SSSS......']}];
const FL={u:'d',d:'u',l:'r',r:'l'},made=[];
function build(mi){
  if(made[mi])return made[mi];const half=MAPS[mi].m,rot=r=>[...r].reverse().map(c=>FL[c]||c).join(''),rows=[...half.slice().reverse().map(rot),...half],T={mi,def:MAPS[mi],rows};
  const at=(i,j)=>i<0||j<0||i>=TW||j>=TH?'#':rows[j][i];
  T.at=at;T.h=(x,z)=>{const i=Math.floor(x/TS),j=Math.floor(z/TS),c=at(i,j);if(c==='#')return WALL;if(c==='x')return BOX;if(c==='~')return -9;if(c==='a'||c==='O')return PL;
    const u=x/TS-i,v=z/TS-j;return c==='u'?PL*(1-v):c==='d'?PL*v:c==='l'?PL*(1-u):c==='r'?PL*u:0};
  T.solid=(i,j)=>'#x~'.includes(at(i,j));
  T.boxes=[];T.sp=[[],[]];for(let j=0;j<TH;j++)for(let i=0;i<TW;i++){const c=rows[j][i],p=[(i+.5)*TS,(j+.5)*TS];if(c==='o'||c==='O')T.boxes.push({x:p[0],z:p[1],y:c==='O'?PL:0});if(c==='S')T.sp[j>=TH/2?0:1].push(p)}
  // Altura de cada celda; 99 si no se puede pintar
  T.ch=new Float32Array(GN);T.tot=0;for(let z=0;z<GH;z++)for(let x=0;x<GW;x++){const i=Math.floor(x/CT),j=Math.floor(z/CT);if(T.solid(i,j))T.ch[z*GW+x]=99;else{T.ch[z*GW+x]=T.h((x+.5)*C,(z+.5)*C);T.tot++}}
  // Por dónde se puede andar sin trepar
  T.nb=[];for(let j=0;j<TH;j++)for(let i=0;i<TW;i++){const l=[];if(!T.solid(i,j))for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){if(T.solid(i+a,j+b))continue;const e=.02,cx=(i+.5)*TS,cz=(j+.5)*TS,h0=T.h(cx+a*(TS/2-e),cz+b*(TS/2-e)),h1=T.h(cx+a*(TS/2+e),cz+b*(TS/2+e));if(h1-h0<.4)l.push((j+b)*TW+i+a)}T.nb.push(l)}
  return made[mi]=T}
/* Mejoras. t: segundos que dura; n: usos que se guardan para lanzar */
const PW=[{k:'granada',n:'Granadas',v:'tres para lanzar',u:3},{k:'nube',n:'Nube de pintura',v:'llueve por donde la lances',u:1},{k:'turbo',n:'Patines',v:'corres mucho más',t:9},{k:'tanque',n:'Depósito sin fondo',v:'pintura infinita y rastro ancho',t:9},{k:'rodillo',n:'Rodillo gigante',v:'pinta y atropella',t:9},{k:'triple',n:'Triple chorro',v:'tres disparos a la vez',t:9},{k:'burbuja',n:'Burbuja',v:'nada te hace daño',t:7},{k:'ola',n:'Oleada',v:'pintura a tu alrededor'}];
const BAG=[0,0,0,1,2,3,3,4,4,5,5,6,7],RESP=3.5,SPN=3600,GAP=.125,DMG=27,F={fire:1,gl:2,dead:4,roll:8,tri:16,turbo:32,sh:64,tank:128,mv:256,jump:512};
const hash=(a,b,c)=>{let h=(a^Math.imul(b+1,374761393)^Math.imul(c+1,668265263))|0;h=Math.imul(h^h>>>13,1274126177);return (h^h>>>16)>>>0};

/* o: mi mapa, tm equipo de cada uno, slimes, me, own(i), ai(i), level, dur, sd, on(evento) */
function game(o){
  const T=build(o.mi),grid=new Uint8Array(GN),stamp=new Float32Array(GN).fill(-9),cnt=[0,0],tc=[new Uint8Array(TW*TH),new Uint8Array(TW*TH)],on=o.on||(()=>{}),np=o.tm.length;
  const Z={T,grid,cnt,t:0,go:0,shots:[],bombs:[],clouds:[],dirty:1,o};
  const cell=(x,z)=>{const i=Math.floor(x/C),j=Math.floor(z/C);return i<0||j<0||i>=GW||j>=GH?-1:j*GW+i},own=Z.at=(x,z)=>{const c=cell(x,z);return c<0?0:grid[c]};
  const put=(c,v)=>{const a=grid[c];if(a===v)return 0;const t=Math.floor(Math.floor(c/GW)/CT)*TW+Math.floor(c%GW/CT);if(a){cnt[a-1]--;tc[a-1][t]--}if(v){cnt[v-1]++;tc[v-1][t]++}grid[c]=v;return 1};
  // Una mancha con el borde irregular. No pasa de una altura a otra.
  function splat(x,z,r,team,who,y,smooth){const p1=rnd()*6.3,p2=rnd()*6.3,R=r*1.25,v=team+1;let n=0;const a=Math.max(0,Math.floor((x-R)/C)),b=Math.min(GW-1,Math.floor((x+R)/C)),c=Math.max(0,Math.floor((z-R)/C)),d=Math.min(GH-1,Math.floor((z+R)/C));
    for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const q=j*GW+i,h=T.ch[q];if(h>50||y!=null&&Math.abs(h-y)>1.1)continue;const dx=(i+.5)*C-x,dz=(j+.5)*C-z,e=Math.hypot(dx,dz);if(e>R)continue;if(!smooth&&e>r*.7){const w=Math.atan2(dz,dx);if(e>r*(1+.16*Math.sin(w*3+p1)+.09*Math.sin(w*7+p2)))continue}else if(smooth&&e>r)continue;stamp[q]=Z.t;if(put(q,v))n++}
    if(n){Z.dirty=1;const k=K[who];if(k){k.pt+=n;if(k.sp<SPN)k.sp=Math.min(SPN,k.sp+n)}}return n}
  Z.splat=splat;
  const spawnAt=k=>{const l=T.sp[k.tm],p=l[k.slot%l.length];k.x=p[0]+(k.slot>7?1:0);k.z=p[1];k.y=0;k.vy=0;k.f=k.a=k.tm?0:PI};
  const seat=[0,0],K=Z.K=[...o.tm.map((tm,i)=>({i,tm,slime:0})),...Array.from({length:o.slimes||0},(_,j)=>({i:np+j,tm:1,slime:1}))].map(k=>{Object.assign(k,{slot:seat[k.tm]++*3%8,x:0,z:0,y:0,vy:0,f:0,a:0,hp:100,ink:100,sp:0,pt:0,ki:0,de:0,dead:0,inv:2,cd:0,fire:0,gl:0,mv:0,it:-1,n:0,ef:{},hurt:9,jump:0,jx:0,jz:0,tx:0,tz:0,seen:0,bt:0,path:[],sw:rnd()*6,dry:0,ph:0,touch:0});spawnAt(k);if(k.slime)slimeAt(k);return k});
  function slimeAt(k){for(let n=0;n<60;n++){const i=Math.floor(rnd()*TW),j=Math.floor(rnd()*TH*.6);if(!T.solid(i,j)&&T.at(i,j)==='.'){k.x=(i+.5)*TS;k.z=(j+.5)*TS;k.y=0;return}}}
  Z.box=T.boxes.map((b,i)=>({...b,i,n:0,off:3+i%3}));Z.kind=b=>BAG[hash(o.sd||1,b.i,b.n)%BAG.length];
  const mine=k=>o.own(k.i),alive=k=>!k.dead&&!k.jump;
  const see=(a,b)=>{const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d);for(let i=1;i<n;i++){const u=i/n;if(T.h(a.x+(b.x-a.x)*u,a.z+(b.z-a.z)*u)>a.y+1+(b.y-a.y)*u)return 0}return 1};
  const foe=Z.foe=(k,R,cone)=>{let best=null,bd=R;for(const e of K){if(e.tm===k.tm||!alive(e)||e.gl&&!e.slime&&Math.hypot(e.x-k.x,e.z-k.z)>5)continue;const d=Math.hypot(e.x-k.x,e.z-k.z);if(d<bd&&(!cone||Math.abs(wrap(Math.atan2(e.x-k.x,e.z-k.z)-k.f))<cone)&&see(k,e)){bd=d;best=e}}return best};
  /* Daño: decide la página que lleva a la víctima */
  function hurt(k,d,by){if(!mine(k)||k.dead||k.jump||k.inv>0||k.ef.burbuja>0)return 0;k.hp-=d;k.hurt=0;on('dano',k,by);if(k.hp<=0){const m={t:'k',v:k.i,o:by,x:Math.round(k.x*10),z:Math.round(k.z*10)};on('manda',m);Z.kill(m)}return 1}
  Z.kill=m=>{const k=K[m.v],b=K[m.o];if(!k||k.dead)return;k.dead=k.slime?8:RESP;k.hp=0;k.de++;k.it=-1;k.n=0;k.ef={};k.gl=k.fire=0;k.dx=m.x/10;k.dz=m.z/10;if(b&&b!==k){b.ki++;b.sp=Math.min(SPN,b.sp+350);splat(k.dx,k.dz,3.4,b.tm,b.i,null)}on('muere',k,b)};
  Z.bomb=m=>{const k=K[m.o],x=m.x/10,z=m.z/10;Z.bombs.push({o:m.o,x0:k.x,z0:k.z,y0:k.y+1.4,x1:clamp(x,.5,W-.5),z1:clamp(z,.5,D-.5),t:0})};
  Z.cloud=m=>{Z.clouds.push({o:m.o,x:m.x/10,z:m.z/10,a:m.a/100,t:7,q:0});on('nube',K[m.o])};
  Z.wave=m=>{const x=m.x/10,z=m.z/10,k=K[m.o];splat(x,z,7.5,k.tm,k.i,null);on('ola',k,x,z,7.5);area(x,z,4,k.i,60)};
  Z.jump=m=>{const k=K[m.o];k.jump=.95;k.jx=m.x/10;k.jz=m.z/10;k.sx=k.x;k.sz=k.z;k.sp=0;k.gl=0;on('salta',k)};
  const area=(x,z,r,by,d)=>{for(const e of K)if(e.tm!==K[by].tm&&alive(e)){const q=Math.hypot(e.x-x,e.z-z);if(q<r)hurt(e,d,by);else if(q<r*1.5)hurt(e,d*.45,by)}};
  const send=m=>{on('manda',m);return m},act={g:m=>Z.bomb(m),n:m=>Z.cloud(m),w:m=>Z.wave(m),z:m=>Z.jump(m)};
  Z.does=m=>act[m.t]?.(m);
  Z.take=(b,k)=>{const w=Z.kind(b),p=PW[w];b.n++;b.off=11;on('coge',b,k,w);if(!mine(k))return;if(p.u){k.it=w;k.n=p.u}else if(p.t)k.ef[p.k]=p.t;else Z.does(send({t:'w',o:k.i,x:Math.round(k.x*10),z:Math.round(k.z*10)}))};
  function use(k,aim){if(k.it<0||!alive(k))return;const p=PW[k.it].k,e=foe(k,15),a=aim??(e?Math.atan2(e.x-k.x,e.z-k.z):k.f),d=e&&aim==null?Math.hypot(e.x-k.x,e.z-k.z):11,x=k.x+Math.sin(a)*(p==='nube'?5:d),z=k.z+Math.cos(a)*(p==='nube'?5:d);Z.does(send({t:p==='nube'?'n':'g',o:k.i,x:Math.round(x*10),z:Math.round(z*10),...(p==='nube'?{a:Math.round(a*100)}:{})}));if(--k.n<=0)k.it=-1}
  function special(k){if(k.sp<SPN||!alive(k)||k.slime)return;const e=foe(k,12);let x=k.x+Math.sin(k.f)*6,z=k.z+Math.cos(k.f)*6;if(e){x=e.x;z=e.z}const i=Math.floor(x/TS),j=Math.floor(z/TS);if(T.solid(i,j)){x=k.x;z=k.z}Z.does(send({t:'z',o:k.i,x:Math.round(x*10),z:Math.round(z*10)}))}
  Z.use=use;Z.special=special;
  /* Un disparo son gotas que caen al final del recorrido */
  function shoot(k,dt){k.cd-=dt;if(!k.fire){k.cd=Math.max(0,k.cd);return}if(k.cd>0)return;k.cd=GAP;if(mine(k)&&!(k.ef.tanque>0)){if(k.ink<2){k.fire=0;return}k.ink-=2.1}
    const tri=k.ef.triple>0?[-.24,0,.24]:[0];for(const q of tri){if(Z.shots.length>220)Z.shots.shift();const a=k.a+q+(rnd()-.5)*.13,v=30+rnd()*5;Z.shots.push({x:k.x+Math.sin(a)*.7,z:k.z+Math.cos(a)*.7,y:k.y+1.05,vx:Math.sin(a)*v,vz:Math.cos(a)*v,vy:1.6,t:0,o:k.i,tm:k.tm,dr:rnd()*.08})}on('tiro',k)}
  function shots(dt){for(const b of Z.shots){b.t+=dt;b.vy-=(b.t>.2?34:6)*dt;const x=b.x+b.vx*dt,z=b.z+b.vz*dt,y=b.y+b.vy*dt;if(x<0||z<0||x>W||z>D){b.dead=1;continue}const h=T.h(x,z);
      for(const e of K)if(e.tm!==b.tm&&alive(e)&&Math.abs(e.y+.8-y)<1.3&&Math.hypot(e.x-x,e.z-z)<(e.slime?1.15:.85)){b.dead=1;on('da',e,b);hurt(e,DMG,b.o);splat(x,z,1.1,b.tm,b.o,e.y);break}
      if(b.dead)continue;if(h>y){b.dead=1;if(h<0)continue;const w=h-b.y>.3;splat(w?b.x:x,w?b.z:z,w?1.3:1.75,b.tm,b.o,w?null:h);on('plas',w?b.x:x,w?Math.max(.1,y):h+.1,w?b.z:z,b.tm);continue}
      b.x=x;b.y=y;b.z=z;if(y<-3)b.dead=1;b.dr+=dt;if(b.dr>.085){b.dr=0;splat(x,z,.8,b.tm,b.o,h)}}
    if(Z.shots.some(b=>b.dead))Z.shots=Z.shots.filter(b=>!b.dead)}
  /* Moverse. El rastro se pinta siempre; sobre pintura propia y sin disparar, se desliza */
  const free=(k,x,z)=>{if(x<.5||z<.5||x>W-.5||z>D-.5)return 9;let m=-9;for(const [a,b] of [[.42,0],[-.42,0],[0,.42],[0,-.42]])m=Math.max(m,T.h(x+a,z+b));return m-k.y};
  function trail(k,x0,z0){const r=k.slime?1.5:k.ef.rodillo>0?2.9:k.ef.tanque>0?2:1.2,d=Math.hypot(k.x-x0,k.z-z0);if(k.air||T.h(k.x,k.z)<-1)return;if(d<.02&&k.tr)return;k.tr=1;for(let u=0,n=Math.max(1,Math.ceil(d/.5));u<n;u++)splat(k.x+(x0-k.x)*u/n,k.z+(z0-k.z)*u/n,r,k.tm,k.i,k.y,1)}
  function move(k,dt,mx,mz){
    const m=Math.min(1,Math.hypot(mx,mz)),v=k.tm+1,x0=k.x,z0=k.z;k.mv=m>.12?1:0;if(k.mv)k.f=Math.atan2(mx,mz);
    const ax=k.x+Math.sin(k.f)*1.7,az=k.z+Math.cos(k.f)*1.7,ah=k.mv?own(ax,az):own(k.x,k.z);k.gl=!k.slime&&!k.fire&&ah===v&&!(k.ef.rodillo>0)?1:0;
    const sp=(k.slime?4.3:k.gl?13:ah&&ah!==v?5.6:k.fire?7.4:8.8)*(k.ef.turbo>0?1.5:1);k.v=sp*m;
    if(k.mv){const s=Math.hypot(mx,mz)||1,dx=mx/s*sp*m*dt,dz=mz/s*sp*m*dt,go=(a,b)=>{const u=free(k,k.x+a,k.z+b);if(u<.55){k.x+=a;k.z+=b;return 1}if(u<1.75&&!k.slime&&!k.air&&(own(k.x,k.z)===v)&&T.h(k.x+Math.sign(a)*1,k.z+Math.sign(b)*1)<PL+.1&&T.at(Math.floor((k.x+Math.sign(a)*1)/TS),Math.floor((k.z+Math.sign(b)*1)/TS))!=='x'){k.vy=8.6;k.air=1;k.y+=.05}return 0};if(dx)go(dx,0);if(dz)go(0,dz)}
    const h=T.h(k.x,k.z);if(k.y>h+.06||k.vy>0){k.vy-=26*dt;k.y+=k.vy*dt;k.air=1;if(k.y<=h&&k.vy<=0){k.y=h;k.vy=0;k.air=0}else if(k.y-h<.35&&k.vy<=0&&k.vy>-3){k.y=h;k.vy=0;k.air=0}}else{k.y=h;k.vy=0;k.air=0}
    if(k.y<-2.5&&!k.dead){const w={t:'k',v:k.i,o:k.i,x:Math.round(k.x*10),z:Math.round(k.z*10)};on('manda',w);Z.kill(w);return}
    trail(k,x0,z0)}
  function status(k,dt){k.inv=Math.max(0,k.inv-dt);k.hurt+=dt;k.touch-=dt;if(k.hurt>1.8&&k.hp<100)k.hp=Math.min(100,k.hp+45*dt);for(const e in k.ef)if((k.ef[e]-=dt)<=0)delete k.ef[e];if(!k.fire)k.ink=Math.min(100,k.ink+(k.gl?55:11)*dt);if(k.ef.tanque>0)k.ink=100}
  function contact(k){for(const e of K)if(e.tm!==k.tm&&alive(e)&&Math.abs(e.y-k.y)<1.3){const d=Math.hypot(e.x-k.x,e.z-k.z);if(k.slime&&d<1.5&&e.touch<=0){if(mine(e))e.touch=.8;hurt(e,34,k.i)}else if(k.ef.rodillo>0&&d<2.6)hurt(e,200,k.i)}}
  /* Rivales y compañeros de la máquina */
  const LV=[{w:.5,e:.34,r:8},{w:.22,e:.17,r:10.5},{w:.06,e:.08,r:12}][o.level??1],dist=new Int16Array(TW*TH),prev=new Int16Array(TW*TH),Q=[];
  function plan(k){const s=clamp(Math.floor(k.z/TS),0,TH-1)*TW+clamp(Math.floor(k.x/TS),0,TW-1);dist.fill(-1);dist[s]=0;Q.length=0;Q.push(s);let best=-1,bv=-1;const full=o.slimes&&cnt[0]/T.tot>.8;
    for(let q=0;q<Q.length;q++){const a=Q[q],d=dist[a],i=a%TW,j=(a-i)/TW,x=(i+.5)*TS,z=(j+.5)*TS;if(a!==s){const mineN=tc[k.tm][a]/CC,his=tc[1-k.tm][a]/CC;let v=((k.slime?.2+his*0+tc[0][a]/CC:1-mineN+his*.35)+rnd()*.12)/(d+(full?1.2:3));if(1-mineN<.05&&!k.slime)v*=.05;for(const b of Z.box)if(b.off<=0&&k.it<0&&!k.slime&&Math.floor(b.x/TS)===i&&Math.floor(b.z/TS)===j&&d<9)v+=.5/(d+2);for(const e of K)if(e!==k&&e.tm===k.tm&&!e.dead&&e.i<k.i&&Math.hypot(e.tx-x,e.tz-z)<7)v*=.45;if(v>bv){bv=v;best=a}}
      for(const b of T.nb[a])if(dist[b]<0){dist[b]=d+1;prev[b]=a;Q.push(b)}}
    k.path=[];if(best>=0){for(let a=best;a!==s;a=prev[a])k.path.unshift(a);k.tx=(best%TW+.5)*TS;k.tz=(Math.floor(best/TW)+.5)*TS}k.bt=2+rnd()*2.5;k.px=k.x;k.pz=k.z}
  function brain(k,dt){
    k.bt-=dt;k.sw+=dt*(k.slime?1:5);if(!k.path.length||k.bt<0)plan(k);const g=k.path[0];let mx=0,mz=0;if(g!=null){const last=k.path.length===1,j=((g*7+k.i*13)%5-2)*.35,x=(g%TW+.5)*TS+j,z=(Math.floor(g/TW)+.5)*TS+j;mx=x-k.x;mz=z-k.z;const d=Math.hypot(mx,mz);if(d<(last?.7:1.1)){k.path.shift();if(!k.path.length)k.bt=0}if(d){mx/=d;mz/=d}}
    k.st=(k.st||0)+dt;if(k.st>.8){if(Math.hypot(k.x-(k.ux??-9),k.z-(k.uz??-9))<.6){k.path=[];k.bt=0;k.un=.35;k.ua=rnd()*6.3}k.ux=k.x;k.uz=k.z;k.st=0}if(k.un>0){k.un-=dt;const x=k.x+Math.sin(k.ua)*1.5,z=k.z+Math.cos(k.ua)*1.5;if(T.h(x,z)>-1){mx=Math.sin(k.ua);mz=Math.cos(k.ua)}}
    if(k.slime){k.fire=0;return [mx,mz]}
    auto(k,mx,mz,LV,dt);if(k.it>=0&&rnd()<dt*(foe(k,13)?1.6:.25))use(k);if(k.sp>=SPN&&rnd()<dt*(foe(k,11)?1.5:.3))special(k);
    if(k.ef.rodillo>0)k.fire=0;const e=k.fo;if(e&&k.i%2&&!k.dry&&Math.hypot(e.x-k.x,e.z-k.z)<5&&!e.slime){const s=Math.sin(k.sw*.5)>0?1:-1,q=[-(e.z-k.z)*s,(e.x-k.x)*s],n=Math.hypot(...q)||1;if(T.h(k.x+q[0]/n*2,k.z+q[1]/n*2)>-1){mx=q[0]/n;mz=q[1]/n}}
    return [mx,mz]}
  // Disparo solo: a un rival si lo ve; si no, hacia donde falta pintura
  function auto(k,mx,mz,L,dt){if(k.ink<6)k.dry=1;else if(k.ink>(L.dry||55))k.dry=0;k.rt=(k.rt||0)-dt;if(k.rt<=0||k.fo&&(k.fo.dead||k.fo.jump)){k.rt=.12+L.w*rnd();k.fo=foe(k,L.r)}
    if(k.dry){k.fire=0;return}if(k.fo){const lead=Math.hypot(k.fo.x-k.x,k.fo.z-k.z)/32,vx=k.fo.mv?Math.sin(k.fo.f)*(k.fo.v||0):0,vz=k.fo.mv?Math.cos(k.fo.f)*(k.fo.v||0):0;k.a=Math.atan2(k.fo.x+vx*lead*(1-L.w)-k.x,k.fo.z+vz*lead*(1-L.w)-k.z)+Math.sin(k.sw*1.7)*L.e;k.fire=1;return}
    if(Math.hypot(mx,mz)<.12){k.fire=0;return}const a=Math.atan2(mx,mz);let n=0;for(const q of [-.45,0,.45])for(const d of [3,5.5,8]){const x=k.x+Math.sin(a+q)*d,z=k.z+Math.cos(a+q)*d,c=cell(x,z);if(c>=0&&T.ch[c]<50&&grid[c]!==k.tm+1)n++}k.fire=n>(k.fire?1:3)?1:0;k.a=a+Math.sin(k.sw*(L.me?.9:1))*.42}
  const ME={w:0,e:.05,r:11.5,dry:45,me:1};
  Z.step=(dt,ctl)=>{
    if(!Z.go)return;Z.t+=dt;
    for(const k of K){
      if(k.dead){k.dead=Math.max(0,k.dead-dt);if(!k.dead){if(mine(k)){if(k.slime&&cnt[0]/T.tot>.9){k.dead=1;continue}Object.assign(k,{hp:100,ink:100,inv:2,air:0,path:[],tr:0,seen:1});if(k.slime)slimeAt(k);else spawnAt(k);on('vuelve',k)}else k.dead=.01}continue}
      if(k.jump){k.jump-=dt;const u=1-Math.max(0,k.jump)/.95;k.x=k.sx+(k.jx-k.sx)*u;k.z=k.sz+(k.jz-k.sz)*u;const g=Math.max(0,T.h(k.x,k.z));k.y=g+Math.sin(u*PI)*6;if(k.jump<=0){k.jump=0;k.y=g;k.inv=.8;splat(k.x,k.z,7,k.tm,k.i,null);on('aplasta',k,k.x,k.z,7);area(k.x,k.z,5,k.i,200)}continue}
      status(k,dt);
      if(mine(k)){let m;if(o.ai(k.i)||k.slime)m=brain(k,dt);else{k.sw+=dt*5;m=[ctl?.mx||0,ctl?.mz||0];const c=ctl||{};if(c.fire){const e=c.aim==null?foe(k,12,1.1):null;k.a=c.aim??(e?Math.atan2(e.x-k.x,e.z-k.z):k.f);k.fire=k.ink>=2?1:0}else if(c.auto)auto(k,...m,ME,dt);else k.fire=0;if(k.ef.rodillo>0)k.fire=0;if(c.item){c.item=0;use(k,c.fire?c.aim:null)}if(c.sp){c.sp=0;special(k)}}
        move(k,dt,...m);if(!k.dead){contact(k);if(!k.slime)for(const b of Z.box)if(b.off<=0&&Math.hypot(b.x-k.x,b.z-k.z)<1.6&&Math.abs(b.y-k.y)<1.4){on('manda',{t:'u',b:b.i,n:b.n,o:k.i});Z.take(b,k);break}}}
      else{const x=k.x,z=k.z;if(k.seen){const f=Math.min(1,dt*9);k.nx+=k.mv?Math.sin(k.f)*k.v*dt:0;k.nz+=k.mv?Math.cos(k.f)*k.v*dt:0;if(Math.hypot(k.nx-k.x,k.nz-k.z)>7){k.x=k.nx;k.z=k.nz}else{k.x+=(k.nx-k.x)*f;k.z+=(k.nz-k.z)*f}k.y+=(k.ny-k.y)*Math.min(1,dt*14);k.air=0;const y=T.h(k.x,k.z);if(Math.hypot(k.x-x,k.z-z)<3&&Math.abs(y-k.y)<.8){const yy=k.y;k.y=y;trail(k,x,z);k.y=yy}}contact(k)}
      shoot(k,dt)}
    shots(dt);
    for(const b of Z.bombs){b.t+=dt/.75;if(b.t>=1){b.dead=1;const k=K[b.o];splat(b.x1,b.z1,4.6,k.tm,k.i,null);on('boom',k,b.x1,b.z1,4.6);area(b.x1,b.z1,3.2,k.i,130)}}
    for(const c of Z.clouds){c.t-=dt;c.x=clamp(c.x+Math.sin(c.a)*3.4*dt,2,W-2);c.z=clamp(c.z+Math.cos(c.a)*3.4*dt,2,D-2);c.q-=dt;if(c.q<=0){c.q=.09;const k=K[c.o],a=rnd()*6.3,r=Math.sqrt(rnd())*3.4;splat(c.x+Math.sin(a)*r,c.z+Math.cos(a)*r,1.3,k.tm,k.i,null);area(c.x,c.z,2.4,k.i,3.5)}}
    if(Z.bombs.some(b=>b.dead))Z.bombs=Z.bombs.filter(b=>!b.dead);if(Z.clouds.some(c=>c.t<=0))Z.clouds=Z.clouds.filter(c=>c.t>0);
    for(const b of Z.box)if(b.off>0)b.off-=dt};
  /* Red */
  Z.pack=k=>{const e=k.ef,f=(k.fire?1:0)|(k.gl?2:0)|(k.dead?4:0)|(e.rodillo>0?8:0)|(e.triple>0?16:0)|(e.turbo>0?32:0)|(k.inv>0||e.burbuja>0?64:0)|(e.tanque>0?128:0)|(k.mv?256:0)|(k.jump?512:0);return [Math.round(k.x*10),Math.round(k.z*10),Math.round(k.y*10),Math.round(wrap(k.f)*50),Math.round(wrap(k.a)*50),f,Math.max(0,Math.round(k.hp)),Math.round((k.v||0)*5)]};
  Z.unpack=(i,q)=>{const k=K[i];if(!k||mine(k)||!Array.isArray(q)||q.length!==8||!q.every(Number.isFinite))return;const [x,z,y,f,a,b,hp,v]=q;k.nx=clamp(x/10,0,W);k.nz=clamp(z/10,0,D);k.ny=clamp(y/10,-4,9);k.f=f/50;k.a=a/50;k.fire=b&1;k.gl=b&2?1:0;k.mv=b&256?1:0;k.v=clamp(v/5,0,22);k.hp=hp;const s=(n,m)=>{if(b&m)k.ef[n]=.6;else delete k.ef[n]};s('rodillo',8);s('triple',16);s('turbo',32);s('burbuja',64);s('tanque',128);
    if(b&4){if(!k.dead)Z.kill({v:i,o:i,x,z});k.dead=Math.max(k.dead,.5)}else if(k.dead&&k.dead<RESP-.6||!k.seen){k.dead=0;k.x=k.nx;k.z=k.nz;k.y=k.ny}if(!k.dead)k.seen=1};
  Z.save=()=>{const u=new Uint8Array(Math.ceil(GN/5));for(let i=0;i<u.length;i++){let v=0;for(let j=4;j>=0;j--)v=v*3+(grid[i*5+j]||0);u[i]=v}let s='';for(let i=0;i<u.length;i+=4096)s+=String.fromCharCode(...u.subarray(i,i+4096));return btoa(s)};
  Z.load=(b,all)=>{let s;try{s=atob(b)}catch(e){return 0}if(s.length!==Math.ceil(GN/5))return 0;for(let i=0;i<s.length;i++){let v=s.charCodeAt(i);for(let j=0;j<5;j++){const c=i*5+j,q=v%3;v=(v-q)/3;if(c<GN&&T.ch[c]<50&&grid[c]!==q&&(all||Z.t-stamp[c]>1))put(c,q)}}Z.dirty=1;return 1};
  // Dónde queda más sin pintar cerca de alguien
  Z.miss=k=>{let b=null,bv=0;for(let a=0;a<TW*TH;a++){const i=a%TW,j=(a-i)/TW;if(T.solid(i,j))continue;const n=CC-tc[k.tm][a];if(n<3)continue;const x=(i+.5)*TS,z=(j+.5)*TS,v=Math.min(1,n/20)/(8+Math.hypot(x-k.x,z-k.z));if(v>bv){bv=v;b=[x,z]}}return b};
  Z.flood=()=>{for(let c=0;c<GN;c++)if(T.ch[c]<50)put(c,1);Z.dirty=1};
  Z.pct=t=>cnt[t]/T.tot;
  return Z}
return {MAPS,PW,build,game,clamp,wrap,TS,TW,TH,W,D,C,GW,GH,GN,CT,PL,WALL,BOX,SPN,RESP,F}})();
