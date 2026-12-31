// Conexión entre navegadores para el multijugador de la web pública.
// Cada página publica su propio estado en dos servidores MQTT públicos y gratuitos a la vez; con que
// funcione uno, la sala funciona. No se guarda nada: solo viajan los apodos y las jugadas.
window.RUEDA_NET=code=>{
  const URLS=window.RUEDA_BROKERS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
  const BEAT=3000,GONE=11000;
  const me=Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('');
  const base=`rueda-del-saber/v1/${code}/`,peers=new Map([[me,{peer:me,sameTab:true,presence:{},at:Infinity,n:0}]]);
  let fn=null,castFn=null,bigFn=null,cn=Date.now();const got=new Map();let queued=false,n=Date.now(),closed=false,sendT=0;
  const list=()=>[...peers.values()];
  const tell=()=>{if(queued||closed)return;queued=true;setTimeout(()=>{queued=false;if(!closed)fn?.({peers:list()})},0)};
  const clients=URLS.map(u=>{
    const c=mqtt.connect(u,{clientId:'rueda_'+me+Math.random().toString(36).slice(2,6),clean:true,keepalive:20,reconnectPeriod:2500,connectTimeout:9000,queueQoSZero:false,
      will:{topic:base+me,payload:JSON.stringify({bye:1}),qos:0,retain:false}});
    c.on('error',()=>{});
    c.on('connect',()=>c.subscribe([base+'+',base+'+/l',base+'+/b'],{qos:0},e=>{if(!e){send(true);tell()}}));
    c.on('message',(topic,buf)=>{
      if(topic.endsWith('/l')){ // mensaje suelto: no se guarda, y llega por los dos servidores
        const id=topic.slice(base.length,-2);if(id===me||!/^[0-9a-f]{16}$/.test(id)||buf.length>400)return;let m;try{m=JSON.parse(buf.toString())}catch(e){return}
        if(!m||typeof m.o!=='object'||!m.o||!(m.c>(got.get(id)||0)))return;const p=peers.get(id);if(!p)return;got.set(id,m.c);castFn?.(p,m.o);return}
      if(topic.endsWith('/b')){ // contenido grande por trozos; puede llegar repetido
        const p=peers.get(topic.slice(base.length,-2));if(!p||p.peer===me||buf.length>16000)return;let m;try{m=JSON.parse(buf.toString())}catch(e){return}
        if(m&&typeof m==='object')bigFn?.(p,m);return}
      const id=topic.slice(base.length);if(id===me||!/^[0-9a-f]{16}$/.test(id)||buf.length>16000)return;
      let m;try{m=JSON.parse(buf.toString())}catch(e){return}
      if(!m||typeof m!=='object')return;
      const old=peers.get(id);
      // Un adiós por un solo servidor puede ser un corte de ese servidor: se espera al siguiente latido.
      if(m.bye){if(m.bye===2){if(peers.delete(id))tell()}else if(old)old.at=Math.min(old.at,Date.now()-GONE+BEAT+1500);return}
      if(!m.pr||typeof m.pr!=='object'||!(m.n>0))return;
      if(!old&&peers.size>=40)return;
      if(old&&m.n<old.n)return;
      if(old&&m.n===old.n){old.at=Date.now();return}
      peers.set(id,{peer:id,sameTab:false,presence:m.pr,n:m.n,at:Date.now()});
      if(m.hi)send();tell();
    });
    return c;
  });
  const push=hi=>{const p=JSON.stringify({pr:peers.get(me).presence,n,...(hi?{hi:1}:{})});clients.forEach(c=>{if(c.connected)c.publish(base+me,p,{qos:0})})};
  let hiNext=false;
  const send=hi=>{hiNext=hiNext||!!hi;if(hi)n++;if(!sendT)sendT=setTimeout(()=>{sendT=0;push(hiNext);hiNext=false},30)};
  const beat=setInterval(()=>{push();const t=Date.now();let ch=false;peers.forEach((p,id)=>{if(t-p.at>GONE){peers.delete(id);ch=true}});if(ch)tell()},BEAT);
  const bye=()=>clients.forEach(c=>{if(c.connected)c.publish(base+me,JSON.stringify({bye:2}),{qos:0})});
  addEventListener('pagehide',bye);
  return {
    presence(x){const p={...peers.get(me).presence,...x};for(const k in p)if(p[k]===null)delete p[k];peers.get(me).presence=p;n++;send();tell()},
    cast(o){const p=JSON.stringify({c:++cn,o});clients.forEach(c=>{if(c.connected)c.publish(base+me+'/l',p,{qos:0})})},onCast(f){castFn=f},
    big(o){const p=JSON.stringify(o);clients.forEach(c=>{if(c.connected)c.publish(base+me+'/b',p,{qos:0})})},onBig(f){bigFn=f},
    peers:list,connected:()=>clients.some(c=>c.connected),
    onPeers(f){fn=f;tell()},
    close(){bye();closed=true;clearInterval(beat);clearTimeout(sendT);removeEventListener('pagehide',bye);setTimeout(()=>clients.forEach(c=>c.end(true)),200)}
  };
};
