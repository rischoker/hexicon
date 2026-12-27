// The mixer: rooms with their own echo, sounds with a place, and a score that follows the action.
import {SR} from './sfx.js';
import {cook} from './synth.js';
import {THEMES,compile,sustained} from './music.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),KEY='hexicon-sound-1';
const MG=.72;
export const roomOf=(id,z)=>id==='cell'||id==='library'?'small':id==='camp'?'soft':z==='tide'||z==='sea'||z==='reef'?'water':z==='pearl'||z==='trench'?'cave':z==='deep'?'cave':id==='pit'||id==='hub'||id==='stones'?'hall':'hall';
/* everything is prepared once, on another thread, while people choose their heroes */
const lib={sfx:{},loop:{},I:{drum:{}},rir:{}};let ready=null;
const unpack=l=>{const b=new AudioBuffer({length:l[0].length,sampleRate:SR,numberOfChannels:l.length});l.forEach((a,i)=>b.copyToChannel(a,i));return b};
const take=(k,n,v)=>{if(k==='sfx')lib.sfx[n]=v.map(unpack);else if(k==='loop'||k==='rir')lib[k][n]=unpack(v[0]);else if(k==='drum')lib.I.drum[n]=v.map(unpack);else if(k==='inst')lib.I[n]=v.map(([m,c])=>[m,unpack(c)])};
const threaded=()=>new Promise((ok,no)=>{let w;try{w=new Worker(new URL('./synth.js',import.meta.url),{type:'module'})}catch(e){return no(e)}let any=0;const to=setTimeout(()=>{if(!any){w.terminate();no(new Error('slow worker'))}},6000);w.onerror=e=>{e.preventDefault?.();clearTimeout(to);w.terminate();no(e)};w.onmessage=e=>{any=1;const[k,n,v]=e.data;if(k==='end'){w.terminate();ok()}else take(k,n,v)};w.postMessage('go')});
export const prepare=()=>ready??=(async()=>{let t=performance.now();const rest=async()=>{if(performance.now()-t>14){await new Promise(r=>setTimeout(r));t=performance.now()}};await Promise.all([threaded().then(()=>lib.how='worker').catch(()=>{lib.how='page';return cook(take,rest)}),sustained(lib.I,rest)]);for(const k in THEMES){compile(THEMES[k]);await rest()}return lib})();
export function makeSound(o={}){
 let C=null,mute=false,N={},now=()=>C?C.currentTime:0;const vol=(()=>{try{return{m:.8,s:.9,...JSON.parse(localStorage.getItem(KEY))}}catch(e){return{m:.8,s:.9}}})();
 const g=(v,to)=>{const x=C.createGain();x.gain.value=v;if(to)x.connect(to);return x},ramp=(p,v,t=.3,at=now())=>{p.cancelScheduledValues(at);p.setTargetAtTime(v,at,t/3)};
 function graph(){const lim=C.createDynamicsCompressor();lim.threshold.value=-3;lim.knee.value=2;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.12;lim.connect(C.destination);const glue=C.createDynamicsCompressor();glue.threshold.value=-17;glue.knee.value=12;glue.ratio.value=2.2;glue.attack.value=.012;glue.release.value=.22;const hp=C.createBiquadFilter();hp.type='highpass';hp.frequency.value=42;glue.connect(hp).connect(lim);
  N.master=g(1,glue);N.sfx=g(vol.s,N.master);N.amb=g(vol.s,N.master);N.mv=g(vol.m*MG,N.master);N.duck=g(1,N.mv);N.muf=C.createBiquadFilter();N.muf.type='lowpass';N.muf.frequency.value=18000;N.muf.Q.value=.4;N.muf.connect(N.duck);
  N.wetS=g(1);N.wetM=g(1);N.rv=[0,1].map(()=>{const c=C.createConvolver();const i=g(0),out=g(.9,N.master);const hp=C.createBiquadFilter();hp.type='highpass';hp.frequency.value=170;N.wetS.connect(i);N.wetM.connect(i);i.connect(hp).connect(c).connect(out);return{c,i,k:null}});N.ri=0;N.wetMv=N.wetM;
  const L=C.createDelay(2),R=C.createDelay(2),fl=C.createBiquadFilter();fl.type='lowpass';fl.frequency.value=2600;N.dl=g(1);N.dl.connect(L);const pl=C.createStereoPanner(),pr=C.createStereoPanner();pl.pan.value=-.7;pr.pan.value=.7;L.connect(pl).connect(N.muf);L.connect(R);R.connect(pr).connect(N.muf);R.connect(fl).connect(g(.36,L));N.dL=L;N.dR=R;
  N.loops={};for(const k in lib.loop){const s=C.createBufferSource();s.buffer=lib.loop[k];s.loop=true;const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=9000;const v=g(0),p=C.createStereoPanner();s.connect(f).connect(v).connect(p).connect(N.amb);p.connect(g(.22,N.wetS));s.start(now(),Math.random()*2);N.loops[k]={v,p,f,s,g:0}}}
 /* ---- effects ---- */
 let ear={x:0,z:0},last={},voices=0,combo=0,ct=0,root=38;
 const place=(x,z)=>{if(x==null)return[0,1,18000];const dx=x-ear.x,dz=z-ear.z,d=Math.hypot(dx,dz);return[clamp(dx/170,-.85,.85),1/(1+(d/150)**2),clamp(19000-d*62,1500,18000)]};
 function play(name,x,z,a={}){if(!C||!N.master||mute||!lib.sfx[name])return;const t=(a.at||0)+now();if(!a.at&&t-(last[name]||-9)<(a.gap??.03))return;if(voices>46&&!a.key)return;last[name]=t;const l=lib.sfx[name],s=C.createBufferSource();s.buffer=l[Math.random()*l.length|0];s.playbackRate.value=(a.rate||1)*(a.tuned?1:.95+Math.random()*.1);const[p,v,f]=place(x,z),G=g((a.g??.6)*v),P=C.createStereoPanner();P.pan.value=p;let n=s;if(f<14000){const b=C.createBiquadFilter();b.type='lowpass';b.frequency.value=f;s.connect(b);n=b}n.connect(G).connect(P).connect(N.sfx);P.connect(g((a.wet??.35)*vol.s*(1.5-v*.5),N.wetS));voices++;s.onended=()=>{voices--};s.start(t);return s}
 const semi=n=>Math.pow(2,n/12),tr=b=>semi((((root-b)%12)+18)%12-6),PENT=[0,2,4,7,9,12,14,16,19];
 const SFX={
  use:(i,x,z)=>[()=>play('bow',x,z,{g:.55}),()=>play('torch',x,z,{g:.75}),()=>play('hook',x,z,{g:.55}),()=>play('swing',x,z,{g:.6}),()=>play('guard',x,z,{g:.6,wet:.5}),()=>play('bell',x,z,{g:.62,wet:.7,key:1})][i]?.(),
  gem(x,z){const t=now();combo=t-ct<1.1?Math.min(8,combo+1):0;ct=t;play('gem',x,z,{g:.34,rate:tr(4)*semi(PENT[combo]),tuned:1,gap:.045,wet:.4})},
  ok(){play('ok',null,null,{g:.6,rate:tr(2),tuned:1,wet:.6,key:1})},no(){play('no',null,null,{g:.7,wet:.6,key:1})},
  step(h,wet,g0){play(wet?'wet':'step',h.x,h.z,{g:g0*(wet?.8:1),rate:[1.08,1,1.04,.8,.9,1.2][h.i],gap:0,wet:.28});if(h.i===4)play('metal',h.x,h.z,{g:g0*.16,gap:0})},
  secret(){stinger('secret')},fan(){stinger('fan')},rise(){stinger('rise')},key(){stinger('key')},found(){stinger('found')},lost(){stinger('lost')}};
 /* ---- ambience: one loop of each kind, placed where its nearest sources are ---- */
 let scene={src:{},one:[],id:''},nx=0;
 function room(id,z,src){if(!C||!N.master)return;const k=roomOf(id,z);const cur=N.rv[N.ri];if(cur.k!==k){N.ri=1-N.ri;const n=N.rv[N.ri];n.c.buffer=lib.rir[k];n.k=k;ramp(n.i.gain,1,.5);ramp(cur.i.gain,0,.9)}scene={src,id,z};nx=now()+2+Math.random()*3}
 const SEA=[['bubble',.3],['drip',.4],['bubble',.22],['groan',.1]],ONE={sea:SEA,reef:SEA,rush:SEA,pearl:[['bubble',.3],['whisper',.2]],trench:[['groan',.26],['bubble',.3],['whisper',.16]],moss:[['drip',.4],['pebble',.22],['groan',.14]],tide:[['drip',.55],['drip',.5],['drip',.45],['groan',.12]],ember:[['chain',.24],['pebble',.3],['groan',.16]],deep:[['whisper',.34],['groan',.2],['whisper',.28],['chain',.16]],soft:[['pebble',.12],['drip',.16]],gold:[['drip',.2],['pebble',.14]]};
 function ambient(dt){for(const k in N.loops){const L=N.loops[k],s=scene.src[k];let v=0,p=0,w=0,d1=1e9;if(typeof s==='number')v=s;else if(s)for(const q of s){const dx=q.x-ear.x,d=Math.hypot(dx,q.z-ear.z),a=(q.g||1)/(1+(d/62)**2);w+=a;p+=a*clamp(dx/130,-1,1);d1=Math.min(d1,d)}if(s&&typeof s!=='number'){v=Math.min(1,w*.8);p=w?p/w:0;L.f.frequency.setTargetAtTime(clamp(12000-d1*45,1100,12000),now(),.2)}v*={fire:.5,water:.42,wind:.32,abyss:.6,roll:.95,beam:.17,slither:.5}[k];if(Math.abs(v-L.g)>.004){L.g=v;L.v.gain.setTargetAtTime(v,now(),.18)}L.p.pan.setTargetAtTime(clamp(p,-.8,.8)||0,now(),.2)}
  if(now()>nx&&scene.id){nx=now()+3+Math.random()*7;const l=ONE[scene.id==='camp'?'soft':scene.z]||[],q=l[Math.random()*l.length|0];if(q){const a=Math.random()*6.28,r=90+Math.random()*130;play(q[0],ear.x+Math.cos(a)*r,ear.z+Math.sin(a)*r,{g:q[1]*1.5,wet:1.1})}}}
 /* ---- the score ---- */
 const near=(l,m)=>l.reduce((a,b)=>Math.abs(b[0]-m)<Math.abs(a[0]-m)?b:a);
 function note(q,t,st,out,o2={}){const I=lib.I;let buf,rate=1,L=null;const v=q.v*(o2.v??1);if(q.i==='drum'){const l=I.drum[q.k];buf=l[Math.random()*l.length|0];rate=.985+Math.random()*.03}else{const[m,b]=near(I[q.i==='spic'?'strings':q.i],q.m);buf=b;rate=semi(q.m-m);L=b.L}
  const s=C.createBufferSource();s.buffer=buf;s.playbackRate.value=rate;const G=C.createGain(),A=G.gain,d=(q.d||4)*st;t=Math.max(now(),t);
  if(q.i==='drum'){A.value=v*({taiko:.5,low:.42,dum:.38,tek:.24,shk:.13,jin:.13,rim:.2,anv:.3,sss:.2,crash:.36,heart:.7}[q.k]||.5);s.start(t)}
  else if(L){s.loop=true;s.loopStart=L[0];s.loopEnd=L[1];const at={strings:.45,choir:.6,flute:.07,reed:.06,brass:.045,spic:.012}[q.i],re={strings:.7,choir:.9,flute:.18,reed:.14,brass:.16,spic:.07}[q.i],lv={strings:.2,choir:.17,flute:.26,reed:.2,brass:.36,spic:.46}[q.i]*v;A.setValueAtTime(0,t);A.linearRampToValueAtTime(lv,t+Math.min(at,d*.6));if(q.i==='flute'||q.i==='reed')A.setTargetAtTime(lv*.82,t+at,.3);if(q.i==='spic')A.setTargetAtTime(lv*.3,t+.03,.05);A.setTargetAtTime(0,t+Math.max(at*.7,d),re/3);s.start(t,L[0]+Math.random()*1.4);s.stop(t+d+re*2)}
  else{const lv={harp:.42,lute:.34,bass:.4,cel:.3,box:.27,glass:.26}[q.i]*v;A.setValueAtTime(lv,t);A.setTargetAtTime(0,t+d+({harp:1.4,glass:1.6,cel:.9,box:.9}[q.i]||.12),.25);s.start(t);s.stop(t+d+3.5)}
  let n=s;if(q.i==='brass'||q.i==='spic'){const f=C.createBiquadFilter();f.type='lowpass';f.Q.value=.6;const F=f.frequency,top=q.i==='brass'?600+2900*q.v:900+4200*q.v;F.automationRate='k-rate';F.setValueAtTime(q.i==='brass'?380:top,t);if(q.i==='brass'){F.linearRampToValueAtTime(top,t+.07);F.setTargetAtTime(top*.45,t+.1,.25)}else F.setTargetAtTime(500,t+.02,.06);s.connect(f);n=f}
  const P=C.createStereoPanner();P.pan.value=clamp(q.p||0,-.9,.9);n.connect(G).connect(P).connect(out);const w={strings:.32,choir:.55,flute:.5,reed:.42,brass:.38,spic:.2,harp:.42,lute:.24,cel:.5,box:.5,glass:.7,bass:.06,drum:.2}[q.i];P.connect(out.wet[w>.45?2:w>.28?1:0]);if(q.e)P.connect(out.dly)}
 let M=null;const LAY=['pad','arp','bass','mel','mel2','cnt','drum','cdr','cost','cbr','trem','heart','sss'];
 function theme(name,quick){if(!C||!N.master||!lib.I.harp||M?.name===name)return;const T=compile(THEMES[name]),t=now()+(M&&!quick?.9:.1);if(M){const o=M;ramp(o.out.gain,0,quick?.5:2);ramp(o.wv.gain,0,quick?.5:2);const dead=o;setTimeout(()=>{dead.out.disconnect();dead.wv.disconnect()},7000)}
  const out=g(0,N.muf),wv=g(0,N.wetM);const lv={ember:1.4,market:1.15,reef:1.35,choir:1.3,octo:1.1,gold:1.3,camp:1.2,boss:1.15}[name]||1;out.gain.setTargetAtTime(lv,t,.5);wv.gain.setTargetAtTime(vol.m*MG*lv,t,.5);const lay={};for(const l of LAY){const x=g(0,out),y=g(0,wv);x.wet=[.2,.36,.6].map(k=>g(k,y));x.dly=g(T.arp[3]?.34:.13,N.dl);x.y=y;x.on=0;lay[l]=x}
  const st=60/T.bpm/4;N.dL.delayTime.setTargetAtTime(Math.min(1.9,st*3),now(),.05);N.dR.delayTime.setTargetAtTime(Math.min(1.9,st*3),now(),.05);root=T.root;M={name,T,st,t,beat:0,out,wv,lay}}
 const S={fight:0,read:0,fear:0,boss:0,open:0};
 function wants(){const T=M.T,bars=M.T.ch.length,pass=Math.floor(M.beat/M.T.beats),w={};const f=T.form[pass%T.form.length];for(const l of f)w[l]=1;
  if(S.boss){for(const l of LAY)w[l]=0;w.pad=.7;if(S.boss===1){w.bass=w.cost=w.cdr=1;w.cbr=.9;w.mel=pass%2||S.open?1:0}else if(S.boss===2){w.bass=w.cost=w.cdr=w.sss=1;w.mel2=1;w.cbr=.8;w.arp=.6}else{w.trem=1;w.heart=1;w.cnt=.8;if(S.open){w.bass=w.cost=w.cdr=w.mel=1;w.mel2=1;w.heart=0}}}
  else if(S.fight){w.cdr=w.cost=1;w.cbr=.8;w.bass=1;w.drum=0;w.arp=w.arp?.4:0;w.mel2=0;w.pad=.8}
  if(S.fear>.05){w.heart=S.fear;w.trem=Math.max(w.trem||0,S.fear*.8)}if(S.read&&!S.fight&&!S.boss){w.drum=0;w.mel=w.mel2=0;w.bass=(w.bass||0)*.6}return w}
 /* writes the next beats a moment before they are heard */
 function pump(ahead=.22){if(!C||!M)return;const n=now();if(M.t<n-1.5)M.t=n+.05;while(M.t<n+ahead){const w=wants();for(const l of LAY){const x=M.lay[l],v=w[l]||0;if(v!==x.on){x.on=v;const k=l==='cdr'||l==='cost'||l==='cbr'?.35:1.6;x.gain.setTargetAtTime(v,Math.max(n,M.t-.05),k/3);x.y.gain.setTargetAtTime(v,Math.max(n,M.t-.05),k/3)}if(v>.02)for(const q of M.T.L[l]?.[M.beat%M.T.beats]||[])note(q,M.t+q.s*M.st+(q.i==='drum'?Math.random()*.004:Math.random()*.011),M.st,x)}M.beat++;M.t+=M.st*4}}
 let dk=0;const duck=(v,d)=>{if(!C||!N.master)return;const n=now();N.duck.gain.cancelScheduledValues(n);N.duck.gain.setTargetAtTime(v,n,.07);dk=n+d;N.duck.gain.setTargetAtTime(1,n+d,.45)};
 /* short musical moments, always in the key of the room */
 function stinger(k){if(!C||!N.master||mute||!lib.I.harp)return;const t=now()+.02,b=60+((root%12)+12)%12-(root%12>6?12:0),mv=vol.m,out=g(mv*.66,N.master);const wy=g(mv,N.wetM);out.wet=[.25,.45,.8].map(x=>g(x,wy));out.dly=g(.2,N.dl);const p=(i,m,at,d,v,pn=0,x={})=>note({i,m,d,v,p:pn,...x},t+at,1,out),dr=(d,at,v,pn=0)=>note({i:'drum',k:d,v,p:pn},t+at,1,out);
  const MO=[0,7,5,2,4,9];
  if(k==='rise'){for(let i=0;i<15;i++)p('harp',b-12+[0,4,7,11,14,16,19,23,24,28,31,35,36,40,43][i],.35+i*.058,.3,.3+.03*i,-.5+i/14);for(const m of[0,7,12,16])p('spic',b+m,.3,.9,.4);dr('low',.3,.35);play('swell',null,null,{g:.3,at:.12,wet:.6});duck(.22,6.2)}
  if(k==='fan'){[0,7,5,2,4].forEach((n,i)=>{const a=[0,.13,.26,.39,.52][i];p('brass',b+n,a,.12,.8,-.15);p('cel',b+12+n,a,.2,.8,.2);p('strings',b+n,a,.1,.9);dr('taiko',a,.35+.1*i)});const h=.68;for(const m of[-24,-12,0,4,7,12])p('brass',b+m,h,1.5,.75,(m%5)*.1);for(const m of[0,4,7,12,16])p('strings',b+m,h,2.1,1.1,m*.02);for(const m of[12,16,19])p('choir',b-12+m,h,1.9,1);dr('crash',h,.8);dr('low',h,1);dr('taiko',h,.9);[12,16,19,24,28,31,36].forEach((m,i)=>{p('harp',b+m,h+i*.055,.6,.75,-.4+i*.13);p('cel',b+12+m,h+.03+i*.055,.5,.5,.4)});p('flute',b+24,h+.02,1.8,.8);duck(.12,3.2)}
  if(k==='secret'){MO.forEach((n,i)=>{p('box',b+24+n,i*.115,.5,.9,-.4+i*.16,{e:1});p('harp',b+12+n,i*.115,.5,.6)});for(const m of[2,6,9,14])p('strings',b+m,.6,1.6,.9);for(const m of[14,18])p('choir',b+m,.6,1.6,.8);p('glass',b+26,.72,1.6,.9,0,{e:1});duck(.3,2.2)}
  if(k==='key'){[7,12,16,19].forEach((m,i)=>{p('cel',b+12+m,i*.08,.5,.8,-.2+i*.15,{e:1});p('harp',b+m,i*.08,.5,.6)});duck(.55,.9)}
  if(k==='found'){dr('low',0,.55);p('strings',b-12,0,2.4,.9);p('strings',b-5,0,2.4,.7);[0,7,5].forEach((n,i)=>p('glass',b+12+n,.35+i*.32,1.1,.8,-.3+i*.3,{e:1}));p('choir',b,.2,2,.7)}
  if(k==='lost'){[12,9,7,5,2,0].forEach((n,i)=>p('strings',b-12+n,i*.28,.34,1));for(const m of[-12,-9,-5])p('choir',b+m,1.6,2.2,1);dr('low',0,.9);dr('low',1.7,1);p('brass',b-24,1.7,1.8,.6);duck(.08,4)}
  setTimeout(()=>out.disconnect(),9000)}
 let tm=0;const E={play,...SFX,room,theme,stinger,duck,S,vol,prepare,
  open(ctx){if(C)return;try{C=ctx||new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});if(!ctx)C.resume?.()}catch(e){return}const go=()=>{if(!C||N.master)return;graph();if(mute)N.master.gain.value=0;E.ready=true;E.onready?.();if(!ctx)tm=setInterval(()=>pump(document.hidden?1.4:.22),50)};if(ctx){go();return}prepare().then(go).catch(e=>console.error('sound',e))},
  resume(){C?.resume?.()},pauseAll(v){v?C?.suspend?.():C?.resume?.()},get ctx(){return C},get muted(){return mute},get music(){return M},pump,N,lib,
  update(dt,x,z){if(!C||!N.master)return;ear={x,z};ambient(dt);const n=now();if(n>dk){const f=S.read?950:18000;if(N.mf!==f){N.mf=f;N.muf.frequency.setTargetAtTime(f,n,.22);N.duck.gain.setTargetAtTime(S.read?.55:1,n,.25)}}},
  mute(v){mute=v;if(N.master)ramp(N.master.gain,v?0:1,.15)},
  setVol(k,v){vol[k]=v;try{localStorage.setItem(KEY,JSON.stringify(vol))}catch(e){}if(!N.master)return;if(k==='m'){ramp(N.mv.gain,v*MG,.1);if(M)ramp(M.wv.gain,v*MG,.1)}else{ramp(N.sfx.gain,v,.1);ramp(N.amb.gain,v,.1)}},
  hold(v){if(N.amb)ramp(N.amb.gain,v?vol.s*.25:vol.s,.4);if(N.master){N.muf.frequency.setTargetAtTime(v?1300:18000,now(),.15);N.mf=v?1300:18000}},
  close(){clearInterval(tm);const c=C;if(N.master)ramp(N.master.gain,0,.5);C=null;setTimeout(()=>c?.close?.(),700)}};
 return E}
