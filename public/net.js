// The room: who is connected, what their phones are doing, the QR code and the messages to every phone.
// The game itself runs here, on the big screen. The server (rooms.js) only carries messages.
const STORE='hexicon-room',SZ=[132,190,260,360];
export const online=()=>new Promise(ok=>{if(window.io)return ok(true);const s=document.createElement('script');s.src=new URL('./socket.io.js',import.meta.url).href;s.onload=()=>ok(!!window.io);s.onerror=()=>{s.remove();ok(false)};document.head.append(s)});
/* a reload must not lose the class */
export const lastRoom=()=>{try{const r=JSON.parse(sessionStorage.getItem(STORE));return r&&Date.now()-r.t<3*36e5?r:null}catch(e){return null}};
export function openRoom(heroes,ev){
 let mem=lastRoom()||{},dead=false,lost=0,phase='lobby',roster=[];const keepIt=()=>{mem.t=Date.now();try{sessionStorage.setItem(STORE,JSON.stringify(mem))}catch(e){}};
 const sock=io({reconnectionDelay:400,reconnectionDelayMax:2500,timeout:9000}),sent=[{},{},{},{},{},{}],sAll={};
 const pads=Array(6).fill(null),seen=[0,0,0,0,0,0];
 const net={pads,get roster(){return roster},get code(){return mem.code||''},get url(){return location.origin+'/j/'+(mem.code||'')},get down(){return !sock.connected&&performance.now()-lost>1200},level:'A2',cont:false,onb:null,
  /* only what changed since last time */
  send(i,v){const o={};let n=0;for(const k in v){const j=JSON.stringify(v[k]);if(k==='call'||sent[i][k]!==j){if(k!=='call')sent[i][k]=j;o[k]=v[k];n++}}if(n)sock.emit('st',i,o)},
  all(v){const o={};let n=0;for(const k in v){const j=JSON.stringify(v[k]);if(sAll[k]!==j){sAll[k]=j;o[k]=v[k];n++}}if(n)sock.emit('all',o)},
  phase(p){phase=p;for(const o of sent)for(const k in o)delete o[k];for(const k in sAll)delete sAll[k];sock.emit('phase',p)},
  looks(h){sock.emit('looks',h.map(x=>({name:x.name,look:x})))},pic(i,u){sock.emit('pic',i,u)},kick(id){sock.emit('kick',id)},
  close(){dead=true;clearInterval(tm);sock.emit('close');setTimeout(()=>sock.disconnect(),150);try{sessionStorage.removeItem(STORE)}catch(e){}ui.remove()}};
 const hello=()=>sock.emit('host',{code:mem.code,key:mem.key,roster:mem.roster,phase,heroes:heroes().map(x=>({name:x.name,look:x}))},a=>{const nw=a.code!==mem.code;mem.code=a.code;mem.key=a.key;keepIt();for(const o of sent)for(const k in o)delete o[k];for(const k in sAll)delete sAll[k];if(nw)paint();ev.open?.(a.code)});
 sock.on('connect',hello);sock.on('disconnect',()=>{lost=performance.now();pads.forEach(p=>{if(p)p.x=p.z=p.hit=0})});
 sock.on('taken',()=>{dead=true;clearInterval(tm);sock.disconnect();ui.remove();ev.taken?.()});
 sock.on('keep',l=>{mem.roster=l;keepIt()});
 sock.on('roster',l=>{roster=l;for(let i=0;i<6;i++){const p=l.find(p=>p.slot===i);if(!p){pads[i]=null;continue}if(pads[i]?.id!==p.id)pads[i]={id:p.id,x:0,z:0,hit:0};pads[i].name=p.name;pads[i].on=p.on;if(!p.on)pads[i].x=pads[i].z=pads[i].hit=0}ev.roster?.(l)});
 sock.on('m',([i,x,y])=>{const p=pads[i];if(p){p.x=x/100;p.z=y/100;seen[i]=performance.now()}});
 sock.on('b',(i,k)=>{const p=pads[i];if(!p)return;if(k===0){p.hit=1;p.hw=0}net.onb?.(i,k)});
 sock.on('ms',(i,v)=>{const p=roster.find(p=>p.slot===i);if(p){p.ms=v;ev.ms?.(i,v)}});
 sock.on('look',(i,v)=>ev.look?.(i,v));
 const tm=setInterval(()=>{const n=performance.now();pads.forEach((p,i)=>{if(p&&(p.x||p.z)&&n-seen[i]>1200)p.x=p.z=0})},300);
 /* the QR code, always at hand: small in a corner, or as big as the wall */
 const ui=document.createElement('div');ui.className='qr';ui.innerHTML='<style>.qr{position:fixed;left:12px;top:122px;z-index:20;font-family:Fredoka,"Nunito Sans",sans-serif;font-weight:600;color:#12383b}.qr[hidden]{display:none}.qr .pill{display:flex;align-items:center;gap:9px;min-height:46px;padding:0 14px;border-radius:12px;background:#fff7e8;color:#12383b;font-size:19px;letter-spacing:.04em}.qr .box{background:#fff;border-radius:16px;padding:10px;display:grid;gap:6px;justify-items:center;box-shadow:0 8px 26px #0006}.qr .box[hidden],.qr .pill[hidden],.qr .full[hidden]{display:none}.qr img{display:block;border-radius:8px}.qr .box b{font-size:26px;letter-spacing:.14em;line-height:1}.qr .r{display:flex;gap:6px}.qr .r button{width:44px;height:44px;border-radius:11px;background:#e3f0ee;font-size:24px;line-height:1}.qr .full{position:fixed;inset:0;background:#fff;display:grid;place-content:center;justify-items:center;gap:1.6vh;text-align:center;cursor:pointer}.qr .full img{width:min(72vh,86vw)}.qr .full b{font-size:clamp(46px,11vh,130px);letter-spacing:.16em;line-height:1;margin-right:-.16em}.qr .full span{font-size:clamp(17px,2.7vh,30px)}</style><button class="pill"></button><div class="box" hidden><img alt="QR code to join" data-q="full"><b></b><div class="r"><button data-q="less" aria-label="Smaller">−</button><button data-q="more" aria-label="Bigger">+</button><button data-q="full" aria-label="Full screen">⛶</button><button data-q="hide" aria-label="Hide">×</button></div></div><div class="full" hidden data-q="unfull"><img alt="QR code to join"><b></b><span></span></div>';ui.hidden=true;document.body.append(ui);
 const Q=s=>ui.querySelector(s),pill=Q('.pill'),box=Q('.box'),full=Q('.full');let sz=1;try{sz=Math.max(0,Math.min(3,+(localStorage.getItem('hexicon-qr')??1)))}catch(e){}
 const paint=()=>{const u=mem.code?'/qr.svg?t='+encodeURIComponent(net.url):'';pill.textContent='Join: '+(mem.code||'…');for(const e of[box,full]){const i=e.querySelector('img');if(u&&i.getAttribute('src')!==u)i.src=u;e.querySelector('b').textContent=mem.code||'…'}box.querySelector('img').style.width='min('+SZ[sz]+'px,calc(100vh - 285px))';full.querySelector('span').textContent='Point your camera here, or open '+location.host+'/play';ev.paint?.(u)};
 net.qr=k=>{if(k==='less')sz=Math.max(0,sz-1);if(k==='more')sz=Math.min(3,sz+1);if(k==='less'||k==='more')try{localStorage.setItem('hexicon-qr',sz)}catch(e){}if(k==='hide'){box.hidden=true;pill.hidden=false}if(k==='show'){box.hidden=false;pill.hidden=true}if(k==='full')full.hidden=false;if(k==='unfull')full.hidden=true;paint()};
 net.corner=on=>{ui.hidden=false;pill.hidden=!on;box.hidden=true;full.hidden=true;paint()};
 pill.onclick=()=>net.qr('show');ui.addEventListener('click',e=>{const k=e.target.closest('[data-q]')?.dataset.q;if(k)net.qr(k);if(document.activeElement!==document.body)document.activeElement.blur()});
 paint();return net}
