// The buried scriptorium: architecture, puzzle pieces and creatures.
import {Vox,rb,el,cap,both,and} from './voxels.js';
import {mat} from './engine.js';
import {zoo} from './toy.js';
const G=['#f5bd3d',0,{m:.3,s:.32}],S='#c2bdb6',S2='#a29d99',S3='#8a8587',DK='#2a2632',ax=x=>x<0?-1-x:x;
const memo={};export const proto=(k,f,fl=true)=>memo[k]||(memo[k]=(()=>{const v=new Vox();v.floor=fl;f(v);const m=v.mesh([0],[[0,0,0]],mat,'hi',.16)[0];m.castShadow=m.receiveShadow=true;return m})());
const get=(k,f,fl)=>{const m=proto(k,f,fl).clone();m.castShadow=m.receiveShadow=true;return m};
let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,ri=n=>rnd()*n|0;
const chip=(v,n,z)=>{for(let i=0;i<n;i++){const x=-6+ri(12),y=1+ri(30);v.cut(rb(x,x+ri(2),y,y+ri(2),z,z+1))}};
/* walls: instanced, tinted per zone */
export const W={
 block:k=>proto('wb'+k,v=>{sd=k*31+3;v.fill(rb(-6,5,0,15,-6,5,.8),S);v.fill(rb(-6,5,14,16,-6,5,1),'#d6d1c9');for(const y of[4,9])v.cut(rb(-6,5,y,y,5,5));for(const y of[4,9])v.cut(rb(-6,-6,y,y,-6,5)),v.cut(rb(5,5,y,y,-6,5));v.cut(rb(k%2?-1:2,k%2?-1:2,5,8,5,5));if(k===1)v.fill(rb(-4,1,10,15,5,6),'#6fae62'),v.fill(rb(-3,-2,6,12,5,6),'#5a9a52');chip(v,5,5)}),
 north:k=>proto('wn'+k,v=>{sd=k*91+5;v.fill(rb(-6,5,0,41,-6,3),S);v.fill(rb(-6,5,0,4,-6,5),S2);v.fill(rb(-6,5,37,42,-6,5),S2);v.fill(rb(-6,5,42,43,-6,4),'#d6d1c9');for(let y=9;y<37;y+=7){v.cut(rb(-6,5,y,y,3,3));const x=(y/7|0)%2?-1:4;v.cut(rb(x,x,y+1,y+6,3,3))}chip(v,8,3);
  if(k===1){for(const[x,y,w,h]of[[-3,14,6,1],[-3,14,1,9],[2,14,1,9],[-3,22,6,1],[-1,17,2,3],[-1,25,2,4]])v.fill(rb(x,x+w-1,y,y+h-1,4,4),'#f0c98a',0,{e:.35})}
  if(k===2){v.fill(rb(-5,-2,18,41,4,5),'#5a9a52');v.fill(rb(-1,1,26,41,4,5),'#6fae62');v.fill(rb(2,4,30,41,4,5),'#4d8847');v.fill(rb(-4,-3,10,18,4,4),'#5a9a52')}
  if(k===3){v.cut(rb(-4,3,12,28,-2,3,0));v.fill(rb(-4,3,10,11,-2,5),S2);v.fill(rb(-3,2,13,18,-1,3,1.5),'#efe6cf');v.cut(both(rb(1,1,15,16,3,3)));v.fill(rb(-2,1,12,12,0,3),'#efe6cf')}}),
 curb:()=>proto('wc',v=>{v.fill(rb(-6,5,0,7,-6,5,1.4),S);v.fill(rb(-5,4,8,8,-5,4,1),'#d6d1c9')}),
 cliff:()=>proto('cl',v=>{for(let y=-23;y<0;y++){const t=(-y)/24;v.fill(rb(-6,5,y,y,-6,5),y>-3?'#a29d99':t<.35?'#6b676c':t<.65?'#3c3a44':'#17161e')}for(const y of[-5,-10,-15])v.cut(rb(-6,5,y,y,5,5))},false)};
export const pillar=()=>zoo('pillar');
export const broken=()=>zoo('broken');
export const statue=k=>zoo('statue'+k);
export const arch=()=>get('arch',v=>{for(const x of[-22,17])v.fill(rb(x,x+4,0,34,-6,5,1),S2);v.fill(rb(-23,22,32,41,-6,5,2),S2);v.fill(rb(-3,2,33,40,5,6,1),...G);v.fill(rb(-1,0,35,38,7,7),'#3b78de',0,{e:.4})});
export const bars=()=>get('dbars',v=>{for(let x=-15;x<16;x+=5)v.fill(rb(x,x+1,0,30,-1,1),'#9aa6bb',0,{m:.35,s:.3});for(const y of[10,23])v.fill(rb(-17,16,y,y+2,-2,2),'#7d6a55')});
export const lock=k=>get('lock'+k,v=>{const c=k==='boss'?'#5b2f45':'#7d5538';v.fill(rb(-17,16,0,31,-2,2),c);for(const x of[-9,0,8])v.cut(rb(x,x,0,31,2,2));for(const y of[6,24])v.fill(rb(-17,16,y,y+2,-3,3),k==='boss'?'#c94a45':'#8d9bb2',0,{m:.3,s:.3});v.fill(rb(-5,4,11,20,3,4,2),...G);v.fill(rb(-1,0,13,17,5,5),DK);v.fill(rb(-2,1,16,18,5,5),DK);if(k==='boss'){v.fill(both(cap([4,21,4],[11,29,4],2,.6)),'#efe6cf');v.fill(both(rb(7,9,14,16,3,3)),'#ff5a4a',0,{e:1})}});
export const sealDoor=()=>get('seald',v=>{v.fill(rb(-17,16,0,31,-3,2),S3);v.fill(rb(-15,14,2,29,3,3,2),'#4a4458');v.fill(rb(-1,0,2,29,4,4),S2);for(const x of[-8,8])v.fill(and(el(x,17,3,6.2,6.2,2),(a,b)=>Math.hypot(a+.5-x,b+.5-17)>4.2),...G)});
export const seal=k=>get('seal'+k,v=>{const c=k?'#ff7a45':'#4cc8f0';v.fill(el(0,8,0,8,8,2),...G);v.fill(el(0,8,0,6,6,2.8),c,0,{e:.5,s:.2});if(k){v.fill(cap([0,5,3],[0,11,3],2,.5),'#fff0a8',0,{e:.8})}else for(const y of[6,9])for(let x=-4;x<4;x++)v.fill(rb(x,x,y+((x+9)%4<2?1:0),y+((x+9)%4<2?1:0),2,3),'#eafcff',0,{e:.8})},false);
export const crack=()=>get('crack',v=>{v.fill(rb(-18,17,0,32,-5,2,1),S);for(let y=9;y<32;y+=7)v.cut(rb(-18,17,y,y,2,2));let x=-6;for(let y=30;y>1;y--){x+=ri(3)-1;v.cut(rb(x,x+1,y,y,0,2));if(y%6===0)for(let i=0;i<7;i++)v.cut(rb(x+i,x+i,y-(i>>1),y-(i>>1),1,2)),v.cut(rb(x-i,x-i,y-(i>>1)-2,y-(i>>1)-2,1,2))}for(const[a,b]of[[-9,20],[4,12],[-2,6]])v.fill(rb(a,a,b-5,b,3,3),'#58c4e8',0,{s:.1,e:.35})});
export const rubble=()=>zoo('rubble');
export const stele=()=>zoo('stele');
export const lever=()=>get('lever',v=>{v.fill(rb(-5,4,0,4,-5,4,1.5),S2);v.fill(rb(-3,2,4,5,-3,2),'#8d9bb2')});
export const handle=()=>get('handle',v=>{v.fill(rb(-1,0,0,11,-1,0),'#8a5633');v.fill(rb(-2,1,10,13,-2,1,1),'#ff5a4a',0,{e:.4})},false);
export const target=()=>get('target',v=>{v.fill(rb(-4,3,0,3,-4,3,1),S2);v.fill(rb(-1,0,3,10,-1,0),S3);v.fill(el(0,15,0,6.5,6.5,2),S);v.fill(el(0,15,1,4.4,4.4,1.8),'#ff5a4a',0,{e:.5});v.fill(el(0,15,2,2.1,2.1,1.6),'#fff0a8',0,{e:.8})});
export const post=()=>get('post',v=>{v.fill(rb(-4,3,0,2,-4,3,1),S2);v.fill(rb(-2,1,2,14,-2,1,.8),'#8a5633');v.fill(rb(-3,2,11,13,-3,2,1),...G);v.fill(and(el(0,18,0,4.6,4.6,1.5),(x,y)=>Math.hypot(x+.5,y+.5-18)>2.6),...G)});
export const plank=()=>get('plank',v=>{v.fill(rb(-6,5,-2,-1,-5,4),'#a06a40');v.fill(rb(-6,5,-1,-1,-5,-5),'#7a4e2e');for(const x of[-5,1])v.cut(rb(x,x,-1,-1,-5,4))},false);
export const boulder=()=>zoo('boulder');
export const mirror=()=>get('mir',v=>{v.fill(rb(-5,4,0,3,-5,4,2),S2);v.fill(rb(-7,6,4,18,-1,0),...G);v.fill(rb(-6,5,5,17,1,1),'#dff6ff',0,{s:.05,m:.2,e:.25});v.fill(rb(-6,5,5,17,-2,-2),'#dff6ff',0,{s:.05,m:.2,e:.25})});
export const crystal=()=>get('cry',v=>{v.fill(rb(-4,3,0,2,-4,3,1),S2);v.fill(cap([0,4,0],[0,17,0],3.4,.6),'#7fd8ff',0,{s:.12,e:.12});v.fill(cap([-3,3,1],[-5,9,2],2,.4),'#a7e6ff',0,{s:.12,e:.12});v.fill(cap([3,3,-1],[5,11,-1],2,.4),'#a7e6ff',0,{s:.12,e:.12})});
export const crystalOn=()=>get('cryon',v=>{v.fill(rb(-4,3,0,2,-4,3,1),S2);v.fill(cap([0,4,0],[0,17,0],3.4,.6),'#fff2b0',0,{e:1});v.fill(cap([-3,3,1],[-5,9,2],2,.4),'#ffe07a',0,{e:1});v.fill(cap([3,3,-1],[5,11,-1],2,.4),'#ffe07a',0,{e:1})});
export const emitter=()=>get('emi',v=>{v.fill(rb(-6,5,0,16,-6,5,2),S2);v.fill(rb(5,7,6,13,-4,3,1),...G);v.fill(rb(7,7,8,11,-2,1),'#fff2b0',0,{e:1.2})});
export const receptor=()=>get('rec',v=>{v.fill(rb(-6,5,0,4,-6,5,1.5),S2);v.fill(rb(-3,2,4,10,-3,2,1),S3);v.fill(el(0,14,0,5,5,5),...G);v.fill(el(0,14,0,3,3,5.6),'#5b5470',0,{s:.1});v.fill(el(0,14,0,5.6,3,3),'#5b5470',0,{s:.1})});
export const slab=()=>get('slab',v=>{v.fill(rb(-6,5,-4,-1,-6,5,1.2),S);v.fill(rb(-4,3,-1,-1,-4,3,1),'#d6d1c9');v.fill(rb(-4,3,-7,-5,-4,3,2),S3)},false);
export const slabOn=()=>get('slabon',v=>{v.fill(rb(-6,5,-4,-1,-6,5,1.2),'#8ff0d8',0,{e:.35});v.fill(rb(-4,3,-1,-1,-4,3,1),'#e2fff7',0,{e:.6})},false);
export const wordStone=()=>zoo('wordStone');
export const slot=()=>get('slot',v=>{v.fill(rb(-6,5,0,0,-6,5),...G);v.cut(rb(-4,3,0,0,-4,3));v.fill(rb(-1,0,0,0,-1,0),'#8ff0d8',0,{e:.8})});
export const plate=()=>get('dpl',v=>{v.fill(rb(-6,5,0,1,-6,5,1),S3);v.fill(rb(-4,3,2,2,-4,3,1),'#8ff0d8',0,{e:.3})});
export const mark=()=>get('mark',v=>{v.fill(rb(-6,5,0,0,-6,5,1),'#3b78de',0,{e:.25});v.fill(rb(-4,3,0,1,-4,3,2),'#dff6ff',0,{e:.35})});
export const chest=c=>get('ch'+c,v=>{const b=c||'#a75c38';v.fill(rb(-7,6,0,6,-5,4,1),b);v.fill(rb(-7,6,7,11,-5,4,2),b);v.fill(rb(-8,7,6,7,-6,5),...G);v.fill(both(rb(5,6,0,11,-5,5)),...G);v.fill(rb(-2,1,5,8,5,6),'#fff0a8')});
export const mimic=()=>zoo('mimic');
export const head=c=>zoo('head'+['#e84f4a','#3b78de','#3fa867'].indexOf(c));
export const slime=()=>zoo('slime');
export const sage=()=>zoo('sage');
export const sym=k=>get('sym'+k,v=>{v.fill(rb(-5,4,0,3,-5,4,1),S2);v.fill(rb(-3,2,4,8,-3,2),S3);v.fill(rb(-7,6,9,22,-2,1,2),'#4a4666');const c=['#ffd24a','#dfe9ff','#ff9bd0','#7df0c0'][k],o={e:.35},z=[2,3],f=(x0,x1,y0,y1)=>v.fill(rb(x0,x1,y0,y1,...z),c,0,o);
 if(k===0){v.fill(el(0,16,2.5,3.4,3.4,2),c,0,o);for(const[x,y]of[[-5,16],[5,16],[0,11],[0,21],[-4,12],[4,12],[-4,20],[4,20]])f(x-(x>0?1:0),x-(x>0?1:0),y-(y>16?1:0),y-(y>16?1:0))}
 if(k===1)v.fill(and(el(0,16,2.5,5,5,2),(x,y)=>Math.hypot(x+.5-2.6,y+.5-17)>4),c,0,o);
 if(k===2){f(-1,0,11,21);f(-5,4,15,17);f(-3,2,13,19)}
 if(k===3){v.fill(el(0,16,2.5,5.6,3.4,2),c,0,o);v.fill(el(0,16,3.5,2,2,2),DK)}});
export const altar=()=>get('alt',v=>{v.fill(rb(-9,8,0,3,-6,5,1),S2);v.fill(rb(-6,5,4,9,-4,3,1),S);v.fill(rb(-10,9,10,12,-7,6,2),S2);v.fill(rb(-6,5,12,13,-4,3,2),'#4fe08f',0,{e:.4,s:.15})});
export const camp=()=>get('camp',v=>{for(let a=0;a<6.2;a+=.7)v.fill(el(Math.cos(a)*8,1,Math.sin(a)*8,2.4,2.6,2.4),S3);v.cut(rb(-31,31,-20,-1,-31,31));v.fill(cap([-6,2,-3],[6,3,3],1.6),'#6b4226');v.fill(cap([6,2,-4],[-5,3,4],1.6),'#5a3620')});
export const torchW=()=>get('twl',v=>{v.fill(rb(-3,2,0,3,-3,2,1),S2);v.fill(rb(-1,0,3,15,-1,0),'#6b4226');v.fill(rb(-3,2,15,18,-3,2,1),'#4a4458')});
export const pot=k=>get('pot'+k,v=>{const c=k?'#b5623a':'#4a86a8';v.fill(el(0,5,0,5,5.4,5),c);v.cut(rb(-31,31,-20,-1,-31,31));v.fill(rb(-3,2,9,11,-3,2,1),c);v.fill(rb(-4,3,12,12,-4,3,1),k?'#d98a5a':'#7fb8d4');v.cut(rb(-2,1,10,12,-2,1));v.fill(and(el(0,5,0,5.6,5.6,5.6),(x,y)=>y===5||y===6),'#f0e0b8')});
export const bones=()=>zoo('bones');
export const shroom=()=>zoo('shroom');
export const spikes=()=>get('spk',v=>{for(const x of[-4,0,4])for(const z of[-4,0,4])v.fill(cap([x,0,z],[x,9,z],1.3,.3),'#c3cfde',0,{m:.35,s:.3})},false);
export const spikeBase=()=>get('spb',v=>{v.fill(rb(-6,5,0,0,-6,5),S3);for(const x of[-4,0,4])for(const z of[-4,0,4])v.fill(rb(x-1,x,0,0,z-1,z),DK)});
export const key=b=>get('key'+b,v=>{const c=b?['#ff6a5a',0,{e:.4}]:G;v.fill(and(el(0,14,0,4.6,4.6,1.4),(x,y)=>Math.hypot(x+.5,y+.5-14)>2.2),...c);v.fill(rb(-1,0,1,10,-1,0),...c);v.fill(rb(1,3,1,2,-1,0),...c);v.fill(rb(1,3,4,5,-1,0),...c)},false);
export const heartBox=()=>get('hbx',v=>{const c=['#ff5a6e',0,{e:.5,s:.2}];v.fill(el(-3,10,0,4,4,3),...c);v.fill(el(3,10,0,4,4,3),...c);for(let y=2;y<10;y++){const w=(y-1)*.8|0;v.fill(rb(-w,w-1,y,y,-2,1),...c)}},false);
export const note=()=>get('note',v=>{v.fill(rb(-4,3,1,11,0,0),'#fff0d2');for(const y of[9,7,5,3])v.fill(rb(-3,y%4?2:0,y,y,1,1),'#a5876a');v.fill(rb(-1,1,0,2,1,1),'#c94a45')},false);
/* creatures */
export const bat=()=>zoo('bat');
export const wing=()=>zoo('wing');
export const beetle=()=>zoo('beetle');
export const shell=()=>zoo('shell');
export const ghost=()=>zoo('ghost');
export const serpHead=()=>zoo('serpHead');
export const serpJaw=()=>zoo('serpJaw');
export const serpGem=()=>zoo('serpGem');
export const serpSeg=k=>zoo('serpSeg'+k);
export const letterS=()=>get('ls',v=>{const c=['#fff0a8',0,{e:.8}];v.fill(rb(-4,3,12,14,-1,0),...c);v.fill(rb(-4,-2,8,13,-1,0),...c);v.fill(rb(-4,3,7,8,-1,0),...c);v.fill(rb(1,3,2,7,-1,0),...c);v.fill(rb(-4,3,1,3,-1,0),...c)},false);
