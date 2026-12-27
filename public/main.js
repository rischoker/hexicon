import * as THREE from './three.module.min.js';
import * as H from './heroes.js';
import {makeRenderer,softEnv,mat,gain,makeFloor,mirror as mirrorPass} from './engine.js';
import {build as hero,warm,ready,warmZoo} from './toy.js';
import * as W3 from './gear.js';
import * as FX from './fx.js';
import {makeSound,prepare} from './sound.js';
import {online,openRoom,lastRoom} from './net.js';
const $=i=>document.getElementById(i),q=new URLSearchParams(location.search);
const cv=$('view');let R;
try{R=makeRenderer(cv)}catch(e){$('nogl').hidden=false;throw e}
const BG=new THREE.Color('#1f7478'),scene=new THREE.Scene();scene.background=BG;scene.fog=new THREE.Fog(BG,190,420);
const cam=new THREE.PerspectiveCamera(26,1,5,900);
scene.environment=softEnv(R);scene.environmentIntensity=.75;const bloom=FX.makeBloom(R,{strength:.36,threshold:1.1,samples:4});let useBloom=true;
const key=new THREE.DirectionalLight('#ffe0b4',3.2),rim=new THREE.DirectionalLight('#a9f1ff',.75);
key.position.set(-92,92,62);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0006;key.shadow.normalBias=.6;const kc=key.shadow.camera;kc.near=20;kc.far=300;
rim.position.set(70,50,-80);scene.add(key,key.target,rim);
const torch=new THREE.PointLight('#ff8a3c',0,90,1.4);scene.add(torch);
const RT=new THREE.WebGLRenderTarget(512,512,{type:THREE.HalfFloatType}),{U,fm}=makeFloor();
const floor=new THREE.Mesh(new THREE.CircleGeometry(520,48).rotateX(-Math.PI/2),fm);floor.receiveShadow=true;scene.add(floor);scene.add(new THREE.HemisphereLight('#dff6ff','#1d5a5e',.65));
const mirror=()=>mirrorPass(R,scene,cam,RT,U,[floor,book,...pages]);
/* ---------- the codex and its loose pages ---------- */
const book=H.codexBook(mat);book.scale.setScalar(1.3);scene.add(book);
const bit=H.pageBit(mat),pages=Array.from({length:13},(_,i)=>{const m=i?bit.clone():bit;m.userData={a:i*2.4,r:46+(i*37%40),y:30+(i*23%36),s:.6+(i%4)*.22};m.castShadow=false;scene.add(m);return m});
/* ---------- party ---------- */
export const WEP=[{n:'Bow',c:'#7ddb63',t:'Hits far switches. Shot through the torch flame, it becomes a fire arrow.'},{n:'Torch',c:'#ff8b45',t:'Reveals hidden words on dark walls and lights the archer’s arrows.'},{n:'Grappling hook',c:'#b79bff',t:'Crosses gaps and pulls teammates or far blocks across.'},{n:'Hammer',c:'#ff8294',t:'Breaks fossils and pounds posts so the party can get through.'},{n:'Shield',c:'#66b2ff',t:'Covers everyone behind it and holds heavy doors open.'},{n:'Bell',c:'#ffd24a',t:'Lures and stuns enemies, and wakes sleeping statues.'}];
const D0={eyes:'Bright',hat:'None',hatC:'#8d5bd6',face:'None',faceC:'#2c2a38',back:'None',backC:'#e84f4a',neck:'None',neckC:'#e84f4a',c3:'#5b4636'};
const START=[
 {name:'Wren',sex:'girl',skin:'#cf8c5c',eye:'#3f9a58',hair:'Ponytail',hairC:'#d9503a',fit:'Tunic',c1:'#f6b13c',c2:'#f7f0e2',c3:'#8f6040',face:'Freckles'},
 {name:'Ember',sex:'boy',skin:'#8d5432',eye:'#96622c',hair:'Locs',hairC:'#29222e',fit:'Coat',c1:'#e84f4a',c2:'#f7f0e2',c3:'#545b70',face:'Goggles',faceC:'#f6b13c'},
 {name:'Reed',sex:'boy',skin:'#f7c39c',eye:'#8a5cd8',hair:'Swept',hairC:'#f1edf2',fit:'Hoodie',c1:'#8d5bd6',c2:'#f7f0e2',c3:'#3e479f',eyes:'Wink'},
 {name:'Bram',sex:'boy',skin:'#e8aa7c',eye:'#4a2c22',hair:'Short',hairC:'#f28b46',fit:'Overalls',c1:'#3b78de',c2:'#f8e08a',c3:'#8f6040',face:'Beard'},
 {name:'Opal',sex:'girl',skin:'#6b3d25',eye:'#59bfd6',hair:'Afro',hairC:'#4a2f25',fit:'Armor',c1:'#f58fb3',c2:'#f6b13c',c3:'#f7f0e2',eyes:'Calm'},
 {name:'Tilly',sex:'girl',skin:'#ffdcc2',eye:'#3a86dc',hair:'Braids',hairC:'#f48db4',fit:'Dress',c1:'#3e479f',c2:'#f6b13c',c3:'#8f6040',hat:'Wizard',hatC:'#3e479f'}].map(h=>({...D0,...h}));
const cl=o=>JSON.parse(JSON.stringify(o)),KEY='hexicon-voxel-1';let L=null,S={hs:cl(START),i:0,all:false,tab:'Body'},hist=[];
const load=d=>{if(d?.hs?.length===6)S={hs:d.hs.map((h,i)=>({...START[i],...h})),i:d.i|0,all:!!d.all,tab:d.tab||'Body'}},save=()=>{if(L)return;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const act=WEP.map((_,i)=>{const g=new THREE.Group(),w=W3.weapon(i);scene.add(g);return{g,w,m:null,use:0,pop:0,vis:0}});
const HQ=.6,TQ=.34;
function rebuild(i){const a=act[i];if(!ready(S.hs[i],i,HQ)){const k=JSON.stringify(S.hs[i]);warm(S.hs[i],i,HQ,true).then(()=>{if(JSON.stringify(S.hs[i])===k)rebuild(i)});return}if(a.m){a.g.remove(a.m);for(const k in a.m.userData.p)a.m.userData.p[k].geometry?.dispose()}a.m=hero(S.hs[i],i,HQ);a.g.add(a.m);const p=a.m.userData.p;p.armR.add(a.w);U.hc.value[i].set(S.hs[i].c1)}
const spot=i=>S.all?[(i-2.5)*27,(i===2||i===3?0:i===1||i===4?5:12)]:[0,0];
/* effects */
const dome=new THREE.Mesh(new THREE.IcosahedronGeometry(1,3),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:0}},vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,v;uniform float k;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(mix(vec3(.35,.7,1.),vec3(1.),f*f),(.08+.8*f*f*f)*k);}'}));dome.visible=false;scene.add(dome);
const bitsG=new THREE.BoxGeometry(1,1,1),bits=new THREE.InstancedMesh(bitsG,new THREE.MeshBasicMaterial({toneMapped:false}),90);bits.frustumCulled=false;bits.count=0;scene.add(bits);const M4=new THREE.Matrix4(),QQ=new THREE.Quaternion(),V=new THREE.Vector3(),V2=new THREE.Vector3(),CC=new THREE.Color();
const cube=(x,y,z,s,c,r=0)=>{if(bits.count>=90||s<=0)return;QQ.setFromAxisAngle(V2.set(.4,.8,.3).normalize(),r);M4.compose(V.set(x,y,z),QQ,V2.set(s,s,s));bits.setMatrixAt(bits.count,M4);bits.setColorAt(bits.count++,CC.set(c))};
const slow=matchMedia('(prefers-reduced-motion:reduce)').matches;let walk=false,yaw=-.34,yawT=-.34,shake=0;
const ez=t=>t*t*(3-2*t),seg=(p,a,b)=>ez(Math.max(0,Math.min(1,(p-a)/(b-a))));
function pose(i,t,dt){
 const a=act[i];if(!a.m){a.g.visible=false;a.vis=0;U.hp.value[i].z=0;return}const p=a.m.userData.p,on=S.all||S.i===i,[x,z]=spot(i);a.vis+=((on?1:0)-a.vis)*Math.min(1,dt*9);if(!on&&a.vis<.03)a.vis=0;
 a.g.visible=a.vis>0&&(S.all||S.i===i);a.pop=Math.max(0,a.pop-dt*2.6);const k=(S.all?a.vis:Math.max(.6,a.vis))*(1+Math.sin(a.pop*Math.PI*2)*.06*a.pop);a.g.scale.set(k*(2-Math.min(1.1,k))**.0,k,k);
 a.g.position.set(x,0,z);a.g.rotation.y=S.all?-(i-2.5)*.045:0;U.hp.value[i].set(x,z,a.g.visible?a.vis:0);
 const T=t*1.0+i*1.3,b=slow?0:Math.sin(T*2.2),W=walk?Math.sin(T*8.5):0,W2=walk?Math.abs(Math.cos(T*8.5)):0;let u=0;if(a.use){u=(t-a.use)/1.15;if(u>=1){a.use=0;u=0}}
 const m=a.m;m.position.y=W2*1.1;m.rotation.set(0,0,W*.03);a.idle=walk?0:(a.idle||0)+dt;W3.pose(p,m.userData.h0,{t,i,W,b,idle:walk?0:1,look:Math.sin(T*.6)*(slow||walk?0:.12)});
 let ar=W3.ARM[i]+b*.02+W*.06,o={};const s=a.w.userData.shot,w=a.w;if(s){s.position.x=0;s.position.y=w.userData.y0;s.scale.setScalar(1);s.visible=true}
 if(u){
  if(i===0){ar=-.95;if(s){if(u<.3)s.position.x-=seg(u,0,.28)*4;else if(u<.8)s.position.x+=(u-.3)*330;else s.scale.setScalar(seg(u,.8,1))}}
  if(i===1){ar-=.55*Math.sin(u*3.14);s.scale.setScalar(1+Math.sin(u*Math.PI)*.75)}
  if(i===2){o.rz=-Math.PI/2*seg(u,0,.14)*(1-seg(u,.88,1));o.k=1-seg(u,0,.14)*(1-seg(u,.88,1));s.position.y+=Math.sin(seg(u,.14,.85)*Math.PI)*46}
  if(i===3){const up=seg(u,0,.32),dn=seg(u,.36,.46),bk=seg(u,.7,1),sw=dn*(1-bk);ar-=1.5*up*(1-dn);o={rx:1.45*sw,k:1-sw};if(u>.45&&!a.hit){a.hit=1;shake=1}m.position.y+=Math.sin(Math.min(1,u/.46)*Math.PI)*5}else a.hit=0;
  if(i===4){ar=-1.4;o.z=Math.sin(u*Math.PI)*5}
  if(i===5){ar=-1.45;o.rz=Math.sin(u*26)*.5*(1-u)}
 }else a.hit=0;
 W3.hold(p,w,i,ar,o);
 // particles and light
 if(!a.g.visible){if(i===1)torch.visible=false;if(i===4)dome.visible=false;return}
 const gx=x+9,gz=z+9;
 if(i===1&&!a.g.visible)torch.visible=false;else if(i===1){torch.visible=a.g.visible;torch.position.set(gx+2,24,gz+6);torch.intensity=(90+Math.sin(T*13)*14+420*Math.sin(u*Math.PI)*(u?1:0))*a.vis;for(let n=0;n<(u?22:4);n++){const f=(t*.7+n*.618)%1;cube(gx+Math.sin(n*4+f*5)*(u?9:3),27+f*(u?30:15),gz+Math.cos(n*7+f*4)*(u?7:2),(1-f)*1.1,n%2?'#ffd24a':'#ff7a35',f*4)}}
 if(u&&i===0&&u>.3&&u<.8)for(let n=0;n<10;n++)cube(gx+4+(u-.3)*330-n*5-9,9.5,gz+3,1.1-n*.1,'#eaffd0',n);
 if(u&&i===2){const d=Math.sin(seg(u,.14,.85)*Math.PI)*46;for(let n=0;n<d/2.2;n++)cube(gx+3+n*2.2+4,9.2,gz+2,1.25,n%2?'#eef4fb':'#8d9bb2',n%2?.8:0)}
 if(u&&i===3&&u>.44){const f=(u-.44)/.56;for(let n=0;n<34;n++){const an=n/34*6.283,r=5+f*27;cube(gx+Math.cos(an)*r,.8+Math.abs(Math.sin(f*Math.PI))*(1+n%3*3),gz+13+Math.sin(an)*r,(1-f)*(1.4+n%3*.6),n%3?'#d8f3ea':'#ff8294',n+f*5)}}
 if(i===4){dome.visible=!!u&&a.g.visible;if(u){dome.position.set(x,14,z);dome.scale.setScalar(30*seg(u,0,.25)+.01);dome.material.uniforms.k.value=Math.sin(Math.min(1,u*1.05)*Math.PI)*1.1}}
 if(u&&i===5)for(let r=0;r<3;r++){const f=u*1.35-r*.2;if(f>0&&f<1)for(let n=0;n<24;n++){const an=n/24*6.283;cube(gx+Math.cos(an)*(9+f*24),5+Math.sin(an)*(9+f*24),gz+4,(1-f)*1.5,n%2?'#fff6d8':'#ffd24a',an)}}
}
/* ---------- thumbnails, rendered with the same engine ---------- */
const ts=new THREE.Scene(),tc=new THREE.PerspectiveCamera(22,1,5,300);ts.environment=scene.environment;{const a=new THREE.DirectionalLight('#ffe3bd',2.8);a.position.set(40,60,70);const b=rim.clone();ts.add(a,b)}
let jobs=[];const CROP={full:[18,43,-.38],head:[23,30,-.42],face:[21.8,19,-.1],body:[9.5,22,-.3],back:[15,42,2.75],hat:[26,37,-.42]};
function thumb(j){const o=hero(j.h,j.w??S.i,TQ);if(j.w!=null){const w=W3.weapon(j.w);W3.hold(o.userData.p,w,j.w);o.userData.p.armR.add(w)}ts.add(o);const[y,s,r]=CROP[j.crop],d=s/2/Math.tan(11*Math.PI/180);tc.position.set(Math.sin(r)*d,y+d*.16,Math.cos(r)*d);tc.lookAt(j.w!=null?2:0,y,0);
 const n=Math.min(150,cv.clientWidth,cv.clientHeight),pr=R.getPixelRatio();ts.background=new THREE.Color(j.bg||'#1a6569');R.setViewport(0,0,n,n);R.setScissor(0,0,n,n);R.setScissorTest(true);R.shadowMap.autoUpdate=false;R.render(ts,tc);const c=j.c;c.width=c.height=Math.round(n*pr);c.getContext('2d').drawImage(cv,0,cv.height-c.height,c.width,c.height,0,0,c.width,c.height);
 R.setScissorTest(false);R.shadowMap.autoUpdate=true;R.setViewport(0,0,cv.clientWidth,cv.clientHeight);ts.remove(o);for(const k in o.userData.p)o.userData.p[k].geometry?.dispose()}
/* ---------- loop ---------- */
let pr=Math.min(devicePixelRatio||1,1.75),last=0,slowN=0,cx=new THREE.Vector3(0,16,0),cd=120,cw=0,ch=0;
function size(){const w=cv.parentElement.clientWidth,h=cv.parentElement.clientHeight;if(!w||!h)return;cw=w;ch=h;R.setPixelRatio(pr);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();const s=Math.min(1,900/Math.max(w,h))*Math.min(pr,1.2);RT.setSize(w*s|0,h*s|0);bloom.size(w*pr|0,h*pr|0);U.px.value.set(1/(w*s),1/(h*s))}
export function frame(ms){
 const t=ms/1000,dt=Math.max(0,Math.min(.05,last?t-last:.016));last=t;if(jobs.length){const e=performance.now();jobs=jobs.filter(j=>{if(!j.c.isConnected&&!j.cb)return false;if(!j.a){j.a=1;warm(j.h,j.w??S.i,TQ,j.w!=null)}if(performance.now()-e>14||!ready(j.h,j.w??S.i,TQ))return true;thumb(j);j.cb?.(j.c);return false})}
 bits.count=0;act.forEach((_,i)=>pose(i,t,dt));bits.instanceMatrix.needsUpdate=true;if(bits.instanceColor)bits.instanceColor.needsUpdate=true;
 const asp=cam.aspect,tn=Math.tan(cam.fov*Math.PI/360);const D=S.all?Math.max((L?186:172)/(2*tn*asp),76/(2*tn)):Math.max(52/(2*tn*asp),67/(2*tn)),Y=S.all?16:13.5;
 const k=snap?1:Math.min(1,dt*5);cd+=(D-cd)*k;cx.y+=(Y-cx.y)*k;cx.x+=((S.all?5:3)-cx.x)*k;yaw+=((S.all?yawT*.35:yawT)-yaw)*(snap?1:Math.min(1,dt*8));shake*=.88;
 const el=S.all?.20:.19;cam.position.set(cx.x+Math.sin(yaw)*Math.cos(el)*cd,cx.y+Math.sin(el)*cd,Math.cos(yaw)*Math.cos(el)*cd);cam.lookAt(cx.x,cx.y+Math.sin(t*70)*shake*1.1,0);cam.updateMatrixWorld();scene.fog.near=cd+45;scene.fog.far=cd+300;
 const sh=S.all?74:44;if(kc.right!==sh){kc.left=kc.bottom=-sh;kc.right=kc.top=sh;kc.updateProjectionMatrix()}
 const by=S.all?46:47;book.position.set(-Math.sin(yaw)*135,by+(slow?0:Math.sin(t*.7)*1.6),-Math.cos(yaw)*135);book.rotation.set(-.08,yaw,0);
 pages.forEach((m,i)=>{const u=m.userData,a=u.a+(slow?0:t*.06);m.position.set(Math.cos(a)*u.r*1.4,u.y+Math.sin(t*.8+i)*2,-34-Math.abs(Math.sin(a))*u.r);m.rotation.set(Math.sin(t*.5+i)*.5,t*.3+i,.3*Math.sin(t*.4+i*2));m.scale.setScalar(u.s)});
 const rs=S.all?[0,0]:spot(S.i);U.ring.value.set(rs[0],rs[1],17,S.all?0:1);U.rc.value.set(WEP[S.i].c);
 FX.time.value=t;if(U.on.value){mirror()}useBloom?bloom.render(scene,cam):R.render(scene,cam);
 if(S.all)plates();
}
let snap=0;let auto=[],pt=0;let paused=false;function loop(ms){if(paused){pt=0;return}if(pt&&ms-pt<900)auto.push(ms-pt);pt=ms;if(auto.length>70){const a=auto.slice(20).sort((x,y)=>x-y)[25];auto=[];if(!act.every(a=>a.m));else if(a>30&&pr>.7){pr=Math.max(.7,pr*.8);size()}else if(a>40&&pr<=.7){if(useBloom)useBloom=false;else U.on.value=0}}frame(ms);requestAnimationFrame(loop)}
function plates(){[...$('plates').children].forEach((e,i)=>{const[x,z]=spot(i);V.set(x,0,z+7).project(cam);e.style.left=(V.x*.5+.5)*100+'%';e.style.top=(-V.y*.5+.5)*100+'%'})}
/* ---------- interface ---------- */
const G={Body:[['sex','Hero',['boy','girl'],'face'],['skin','Skin',H.SKIN],['eyes','Expression',H.EYES,'face'],['eye','Eyes',H.EYEC]],
 Hair:[['hair','Hairstyle',H.HAIR,'head'],['hairC','Hair colour',H.HAIRC]],
 Outfit:[['fit','Outfit',H.FITS,'body'],['c1','Main colour',H.COL],['c2','Second colour',H.COL],['c3','Boots and trousers',H.COL]],
 Extras:[['hat','Headwear',H.HATS,'hat'],['hatC','Headwear colour',H.COL],['face','Face',H.FACES,'face'],['faceC','Face item colour',H.COL],['back','Back',H.BACKS,'back'],['backC','Back colour',H.COL],['neck','Neck',H.NECKS,'body'],['neckC','Neck colour',H.COL]]};
const cur=()=>S.hs[S.i],push=()=>{hist.push(JSON.stringify(S.hs));if(hist.length>60)hist.shift()};
function rost(){if(L)return;const r=$('roster');if(!r.children.length){WEP.forEach((w,i)=>{const b=document.createElement('button');b.style.setProperty('--c',w.c);b.append(document.createElement('canvas'));b.onclick=()=>pick(i);r.append(b)});const b=document.createElement('button');b.id='all';b.textContent='Party';b.onclick=()=>{S.all=!S.all;save();ui()};r.append(b)}
 [...r.children].forEach((b,i)=>{if(i<6){b.setAttribute('aria-pressed',!S.all&&i===S.i);b.setAttribute('aria-label',S.hs[i].name+', '+WEP[i].n);const k=JSON.stringify(S.hs[i]);if(b.k!==k){b.k=k;jobs.push({c:b.firstChild,h:cl(S.hs[i]),crop:'full',w:i})}}else b.setAttribute('aria-pressed',S.all)});
 $('plates').innerHTML='';if(S.all)S.hs.forEach((h,i)=>{const e=document.createElement('span');e.textContent=h.name||WEP[i].n;e.style.setProperty('--c',WEP[i].c);$('plates').append(e)})}
function pick(i){if(L)return;S.i=i;S.all=false;act[i].pop=1;act[i].use=0;save();ui()}
function ui(live){if(L)return lobby();const h=cur(),w=WEP[S.i];$('wn').textContent=S.all?'The party':h.name||w.n;$('ww').textContent=S.all?'Tap a hero to edit':w.n;if(document.activeElement!==$('name'))$('name').value=h.name;$('role').innerHTML=`<b>${w.n}.</b> ${w.t} The weapon never changes.`;$('undo').disabled=!hist.length;document.documentElement.style.setProperty('--hero',w.c);
 if(live){return}jobs=jobs.filter(j=>j.crop==='full');rost();
 const T=$('tabs');T.innerHTML='';for(const k in G){const b=document.createElement('button');b.textContent=k;b.setAttribute('role','tab');b.setAttribute('aria-selected',k===S.tab);b.onclick=()=>{S.tab=k;save();ui()};T.append(b)}
 const p=$('panel');p.innerHTML='';for(const[k,title,list,crop]of G[S.tab]||G.Body){const base=k.slice(0,-1);if(['hat','face','back','neck'].includes(base)&&k.endsWith('C')&&(h[base]==='None'||(k==='faceC'&&['Freckles','Beard','Mustache'].includes(h.face))||(k==='hatC'&&h.hat==='Horns')))continue;
  const t=document.createElement('h3');t.textContent=title;const d=document.createElement('div');d.className=crop?'opts':'sw';
  list.forEach(v=>{const b=document.createElement('button');b.setAttribute('aria-pressed',h[k]===v);if(!crop){b.style.setProperty('--k',v);b.setAttribute('aria-label',title+' '+v)}else{const c=document.createElement('canvas');c.width=c.height=8;b.append(c,v[0].toUpperCase()+v.slice(1));jobs.push({c,h:{...cl(h),[k]:v,...(k==='hair'?{hat:'None'}:k==='fit'?{neck:'None',back:'None'}:{})},crop})}b.onclick=()=>set(k,v);d.append(b)});
  if(!crop){const l=document.createElement('label'),n=document.createElement('input');n.type='color';n.value=h[k];n.setAttribute('aria-label',title+', any colour');let f=0;n.oninput=()=>{if(!f){push();f=1}cur()[k]=n.value;rebuild(S.i);save();ui(1)};n.onchange=()=>{f=0;ui()};l.append('Any',n);d.append(l)}p.append(t,d)}}
function set(k,v){push();cur()[k]=v;S.all=false;rebuild(S.i);act[S.i].pop=1;save();ui()}
const one=a=>a[Math.random()*a.length|0];
/* random picks stay tidy: one accessory, colours that belong together */
const COMBO=[['#23958f','#f8e08a','#8f6040'],['#e84f4a','#f7f0e2','#545b70'],['#8d5bd6','#f7f0e2','#3e479f'],['#3b78de','#f8e08a','#8f6040'],['#f58fb3','#f6b13c','#f7f0e2'],['#3e479f','#f6b13c','#8f6040'],['#f7f0e2','#f2784b','#23958f'],['#3fa867','#f7f0e2','#8f6040'],['#f6b13c','#e84f4a','#545b70'],['#4cbde6','#f7f0e2','#3e479f'],['#2c2a38','#e84f4a','#545b70'],['#cf6fcf','#4cbde6','#3e479f']];
function rnd(h){const[c1,c2,c3]=one(COMBO),o={...D0,name:h.name,sex:one(['boy','girl']),skin:one(H.SKIN.slice(0,8)),eye:one(H.EYEC),eyes:one(H.EYES),hair:one(H.HAIR),hairC:one(H.HAIRC),fit:one(H.FITS),c1,c2,c3};const a=one(['hat','face','back','neck','hat','none']);if(a==='hat'){o.hat=one(H.HATS);o.hatC=one([c1,c2])}if(a==='face'){o.face=one(o.sex==='girl'?H.FACES.slice(0,6):H.FACES);o.faceC=one(['#2c2a38',c2])}if(a==='back'){o.back=one(H.BACKS);o.backC=c2}if(a==='neck'){o.neck=one(H.NECKS);o.neckC=c2}return o}
const redo=()=>{S.hs.forEach((_,i)=>rebuild(i));save();ui()};
$('rand').onclick=()=>{push();if(S.all){S.hs=S.hs.map(rnd);redo()}else{S.hs[S.i]=rnd(cur());rebuild(S.i);act[S.i].pop=1;save();ui()}};
const LB={deep:$('deep').innerHTML,deep2:$('deep2').innerHTML},app=document.querySelector('.app');
/* one door for every way of playing: alone, or with phones */
async function launch(two,b,html,op,after){const all=[...document.querySelectorAll('.duns button,#lgo,#lcont')];all.forEach(x=>x.disabled=true);b.textContent='Opening…';paused=true;const undo=()=>{all.forEach(x=>x.disabled=false);b.innerHTML=html;paused=false;last=0};
 try{const[m,dn]=await Promise.all([import('./dungeon.js'),two?import('./dun2.js'):null,warmZoo(true,two?2:1),...S.hs.map((h,i)=>warm(h,i,.36,true))]);paused=true;app.hidden=true;snd?.close();snd=null;m.start(cl(S.hs),S.i,()=>{gain.value=1;app.hidden=false;undo();size();after?.();ui();requestAnimationFrame(loop)},{...op,...(two?{dun:dn.default}:{})});all.forEach(x=>x.disabled=false);b.innerHTML=html;return true}catch(e){console.error(e);undo();b.textContent='Could not open it';requestAnimationFrame(loop);return false}}
for(const id of['deep','deep2'])$(id).onclick=()=>launch(id==='deep2',$(id),LB[id],{});
/* ---------- the lobby: everyone comes in with a phone ---------- */
const shot=i=>{clearTimeout(L.pt[i]);L.pt[i]=setTimeout(()=>{if(L)jobs.push({c:document.createElement('canvas'),h:cl(S.hs[i]),crop:'full',w:i,cb:c=>{if(!L)return;const o=document.createElement('canvas');o.width=o.height=180;o.getContext('2d').drawImage(c,0,0,180,180);L.net.pic(i,o.toDataURL('image/jpeg',.74))}})},160)};
async function openLobby(){if(L||!await online())return;const keep=cl(S);S.all=true;if(lastRoom())try{const a=JSON.parse(sessionStorage.getItem('hexicon-looks'));if(a?.length===6)a.forEach((h,i)=>{if(JSON.stringify(h)!==JSON.stringify(S.hs[i])){S.hs[i]={...S.hs[i],...h};rebuild(i)}})}catch(e){}else try{sessionStorage.removeItem('hexicon-looks')}catch(e){}L={keep,pt:[],rd:[],dun:0,lv:'A2',nk:0};app.classList.add('lobby');$('lob').hidden=false;document.querySelector('.ed').hidden=true;$('lob').scrollTop=0;
 L.net=openRoom(()=>S.hs,{open(){S.hs.forEach((_,i)=>shot(i));lobby()},paint(u){const i=$('lqr');if(u&&i.getAttribute('src')!==u)i.src=u;$('lcode').textContent=L?.net?.code||'…'},
  roster(l){if(!L)return;for(const p of l)if(p.slot>=0){const r=p.ready&&p.on;if(r&&!L.rd[p.slot]&&!paused){act[p.slot].use=performance.now()/1000;act[p.slot].pop=1}L.rd[p.slot]=r}lobby()},ms(){lobby()},
  look(i,v){if(!L)return;Object.assign(S.hs[i],v);try{sessionStorage.setItem('hexicon-looks',JSON.stringify(S.hs))}catch(e){}rebuild(i);act[i].pop=1;shot(i)},
  taken(){closeLobby(true)}});L.net.corner(false);size();lobby()}
function closeLobby(q){if(!L)return;const k=L.keep;if(!q)L.net.close();L=null;const old=S.hs;S=k;app.classList.remove('lobby');$('lob').hidden=true;document.querySelector('.ed').hidden=false;S.hs.forEach((h,i)=>{if(JSON.stringify(h)!==JSON.stringify(old[i]))rebuild(i)});size();ui()}
const sig=v=>!v?'':v<150?'g':v<320?'y':'r';
function lobby(){if(!L?.net)return;const l=L.net.roster,P=$('plates');$('wn').textContent='Hexicon';$('ww').textContent=l.length?'Choose your hero on your phone':'Scan the code with your phone';
 if(P.children.length!==6||!P.children[0].classList.contains('lp')){P.innerHTML='';WEP.forEach(w=>{const e=document.createElement('span');e.className='lp';e.style.setProperty('--c',w.c);e.append(document.createElement('b'),document.createElement('i'));P.append(e)})}
 WEP.forEach((w,i)=>{const p=l.find(p=>p.slot===i),e=P.children[i];e.className='lp'+(p?p.on?p.ready?' ok':' in':' off':'');e.children[0].textContent=p?p.name:w.n.replace('Grappling hook','Hook');e.children[1].textContent=p?p.on?p.ready?'Ready!':'Not ready':'Offline':'Computer'});
 const b=$('lpl');b.innerHTML='';for(const p of l){const d=document.createElement('div');d.className=p.on?'':'off';d.style.setProperty('--c',p.slot>=0?WEP[p.slot].c:'#b5dcd6');const n=document.createElement('b'),t=document.createElement('span'),x=document.createElement('button');n.textContent=p.name;t.textContent=!p.on?'Offline':p.slot<0?'Choosing a hero':(p.ready?'Ready':'Not ready')+(p.ms?' · '+p.ms+' ms':'');t.className=p.on?sig(p.ms):'';x.textContent='×';x.setAttribute('aria-label','Remove '+p.name);x.onclick=()=>L.net.kick(p.id);d.append(n,t,x);b.append(d)}if(!l.length)b.innerHTML='<p>Nobody yet. Up to six people can play, and the computer plays the heroes that are free.</p>';
 $('lc').textContent=l.length?l.length+' of 6':'';const on=l.filter(p=>p.on&&p.slot>=0),w=l.filter(p=>p.on&&!(p.slot>=0&&p.ready)).length;$('lgo').disabled=!on.length||paused;$('lwait').textContent=on.length&&w?(w===1?'One person is':w+' people are')+' still choosing. You can start anyway.':on.length?'':'Start when somebody has a hero.';
 document.querySelectorAll('[data-ld]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.ld===L.dun));document.querySelectorAll('[data-lv]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.lv===L.lv));
 let sv=null;try{sv=JSON.parse(localStorage.getItem('hexicon-dungeon-'+(L.dun+1)+'-party'))}catch(e){}const c=$('lcont');c.hidden=!sv||!!sv.won||!sv.rn;c.disabled=!on.length||paused;if(sv&&!paused)c.textContent='Continue: '+sv.rn}
const play=async cont=>{const n=L.net,b=$(cont?'lcont':'lgo');n.level=L.lv;n.cont=cont;b.disabled=true;for(let k=0;k<30&&jobs.some(j=>j.cb);k++)await new Promise(r=>setTimeout(r,100));n.phase('play');if(await launch(!!L.dun,b,b.innerHTML,{net:n},()=>{n.phase('lobby');n.corner(false);S.hs.forEach((_,i)=>shot(i))}))n.corner(true);else n.phase('lobby')};
$('phones').onclick=async()=>{const b=$('phones');b.disabled=true;await openLobby();b.disabled=false};$('lgo').onclick=()=>play(false);$('lcont').onclick=()=>play(true);$('lout').onclick=()=>closeLobby();
$('lob').addEventListener('click',e=>{const t=e.target.closest('button,img');if(!t||!L)return;const d=t.dataset;if(d.ld){L.dun=+d.ld;lobby()}if(d.lv){L.lv=d.lv;lobby()}if(d.lq==='full')L.net.qr('full');if(d.lq==='less'||d.lq==='more'){L.sz=Math.max(0,Math.min(3,(L.sz??1)+(d.lq==='more'?1:-1)));$('lqr').style.width=[150,220,300,380][L.sz]+'px'}});
online().then(ok=>{$('phones').hidden=!ok;$('soloh').hidden=!ok});
$('undo').onclick=()=>{if(hist.length){S.hs=JSON.parse(hist.pop());redo()}};$('reset').onclick=()=>{push();S.hs=cl(START);redo()};
let nf=0;$('name').onfocus=()=>nf=0;$('name').oninput=e=>{if(!nf){push();nf=1}cur().name=e.target.value;save();ui(1)};
/* the creator can already hear the weapons */
let snd=null;const hear=i=>{if(!snd){snd=makeSound();snd.onready=()=>{snd.room('hub','moss',{});hear(i)};snd.open();return}if(snd.ready){snd.resume();snd.use(i,0,0);if(i===3)snd.play('slam',0,0,{g:.8,at:.45})}};
$('use').onclick=()=>{hear(S.all?Math.random()*6|0:S.i);const t=performance.now()/1000;if(S.all)act.forEach((a,i)=>a.use=t+i*.001);else act[S.i].use=t};
$('walk').onclick=e=>{walk=!walk;e.target.textContent=walk?'Stand':'Walk';e.target.setAttribute('aria-pressed',walk)};
$('copy').onclick=async e=>{const b=e.target;try{await navigator.clipboard.writeText(JSON.stringify(S.hs));b.textContent='Copied'}catch(x){b.textContent='Copy blocked here'}setTimeout(()=>b.textContent='Copy my heroes',1800)};
let dr=null;cv.onpointerdown=e=>{dr={x:e.clientX,y:yawT,m:0};cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(dr){const d=e.clientX-dr.x;dr.m=Math.max(dr.m,Math.abs(d));yawT=dr.y-d*.011}};
cv.onpointerup=e=>{if(dr&&dr.m<6&&S.all){const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;let b=0,m=9;for(let i=0;i<6;i++){const[a,z]=spot(i);V.set(a,14,z).project(cam);const d=Math.abs(V.x*.5+.5-x);if(d<m){m=d;b=i}}pick(b)}dr=null};
cv.onkeydown=e=>{if(e.key==='ArrowLeft')yawT-=.3;if(e.key==='ArrowRight')yawT+=.3};
const boot=async d=>{try{load(JSON.parse(localStorage.getItem(KEY)))}catch(e){}load(d);{const w=S.hs.map((h,i)=>warm(h,i,HQ,!S.all&&i===S.i));await(S.all?Promise.all(w):w[S.i])}S.hs.forEach((_,i)=>rebuild(i));size();const ro=new ResizeObserver(size);ro.observe(cv.parentElement);ui();$('wait').remove();if(lastRoom())openLobby();
 if(q.has('test')){window.T={snap:v=>snap=v,U,fm,key,scene,frame,S,ui,act,pick,set,R,yaw:v=>{yaw=yawT=v},jobs:()=>jobs.length,get L(){return L},walk:v=>walk=v,rebuild}}else requestAnimationFrame(loop);setTimeout(prepare,900);setTimeout(()=>{if(!paused){warmZoo();S.hs.forEach((h,i)=>warm(h,i,.36))}},2500)};
const hot=window.claude?.hot;hot?.snapshot?.(()=>S);hot?.ready?hot.ready(boot):boot(hot?.data);
