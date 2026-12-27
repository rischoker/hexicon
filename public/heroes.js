// The six heroes: body, hair, clothes, accessories and fixed weapons.
import * as THREE from './three.module.min.js';
import {Vox,rb,el,cap,both,and} from './voxels.js';
export const SKIN=['#ffdcc2','#f7c39c','#e8aa7c','#cf8c5c','#b06f43','#8d5432','#6b3d25','#4e2b1c','#a5d8c0','#b9a5ec'];
export const HAIRC=['#29222e','#4a2f25','#7b4a2c','#ad6a34','#d99b48','#f3cf74','#fff0c4','#d9503a','#f28b46','#f1edf2','#9aa6b8','#f48db4','#9c67dc','#4b86e8','#39bdb2','#6cbb5a'];
export const COL=['#e84f4a','#f2784b','#f6b13c','#f8e08a','#9acb52','#3fa867','#23958f','#4cbde6','#3b78de','#3e479f','#8d5bd6','#cf6fcf','#f58fb3','#8f6040','#f7f0e2','#a4aebc','#545b70','#2c2a38'];
export const EYEC=['#4a2c22','#96622c','#3f9a58','#3a86dc','#59bfd6','#8a5cd8','#8c96a8','#d94c3c'];
export const HAIR=['Short','Swept','Spiky','Bob','Long','Ponytail','Pigtails','Buns','Braids','Afro','Curls','Locs','Mohawk','Buzz','Bald'];
export const HATS=['None','Explorer','Wizard','Beanie','Beret','Crown','Flowers','Cat ears','Hood','Knight','Headphones','Grad cap','Horns'];
export const FITS=['Tunic','Coat','Dress','Overalls','Armor','Robe','Hoodie'];
export const FACES=['None','Freckles','Glasses','Eye patch','Goggles','Mask','Mustache','Beard'];
export const EYES=['Bright','Calm','Happy','Fierce','Wink'];
export const BACKS=['None','Cape','Backpack','Wings','Fox tail','Codex'];
export const NECKS=['None','Scarf','Pendant','Bandana'];
const GOLD=['#f5bd3d',{m:.3,s:.32}],STEEL=['#c3cfde',{m:.35,s:.3}],DARK='#2b2130';
const ax=x=>x<0?-1-x:x;
const cone=(cx,cz,y0,h,r,lx=0,lz=0)=>{const p=(x,y,z)=>{const t=(y-y0)/h;return t>=0&&t<=1&&Math.hypot(x+.5-cx-lx*t*t,z+.5-cz-lz*t*t)<=r*(1-t)+.35};const R=r+Math.abs(lx)+2;p.b=[Math.floor(cx-R),Math.ceil(cx+R),y0,y0+h,Math.floor(cz-R-Math.abs(lz)),Math.ceil(cz+R+Math.abs(lz))];return p};
const cyl=(cx,cz,y0,y1,r)=>{const p=(x,y,z)=>y>=y0&&y<=y1&&Math.hypot(x+.5-cx,z+.5-cz)<=r;p.b=[Math.floor(cx-r-1),Math.ceil(cx+r+1),y0,y1,Math.floor(cz-r-1),Math.ceil(cz+r+1)];return p};

function hair(v,h,clip){
  const H=v.color(h.hairC,{s:.66}),add=s=>v.fill(and(s,clip),H,1,{air:1}),shell=rb(-9,8,15,32,-8,7,5);
  const sh=f=>add(and(shell,(x,y,z)=>f(ax(x),y,z,x)));
  const base=(fr,side=22,back=17)=>sh((a,y,z,x)=>z>=5?y>=fr(x,a):z>=1?y>=side:y>=back);
  switch(h.hair){
   case'Short':base((x,a)=>26-(a>5?2:0));add(el(-2,31.5,2,7,2.6,5));break;
   case'Swept':base((x)=>23.4+(x+8)*.26,21);add(el(2.5,32,1,7.5,3,6.5));add(el(7,30.5,3,3.4,2.4,4));break;
   case'Spiky':base((x)=>26-((x+20)%4<2?1:0),22);[[-6,2,-3,0],[-2,4,-1,1],[3,3,2,1],[6,0,4,0],[-5,-4,-3,-2],[0,-3,0,-2],[5,-5,3,-3]].forEach(([x,z,a,b])=>add(cone(x,z,30,8,3.4,a,b)));break;
   case'Bob':base((x,a)=>25,16,14);add(and(rb(-10,9,15,27,-9,4,4),(x,y,z)=>z<4||ax(x)>7));break;
   case'Long':base((x,a)=>a<2?27:25-(a>5?1:0),16,14);add(rb(-9,8,5,27,-10,-5,3));add(both(rb(7,9,9,27,-4,3,1.4)));break;
   case'Ponytail':base((x)=>24+(x>0?1:0)+(x<-4?-1:0),21,20);add(el(0,29,-10,3,3,3));add(cap([0,28,-12],[1,12,-15],3.6,1.4));break;
   case'Pigtails':base((x,a)=>25-(a>6?1:0),20,19);add(both(cap([12,26,-1],[14.5,13,0],3.7,1.6)));v.fill(both(el(10.4,26,-1,1.6,2.2,2.2)),h.c1,1);break;
   case'Buns':base((x,a)=>a<1?27:25.5-(a>5?1:0),20,18);add(both(el(6.8,34,-1,4.4,4.2,4.4)));break;
   case'Braids':base((x,a)=>Math.min(28,29-a*.9)-(a>5?1:0),17,17);for(let i=0;i<5;i++)add(both(el(9.6,17-i*2.6,3.5,2.1,1.7,2.1)));v.fill(both(rb(9,10,3,4,3,4)),h.c1,1);break;
   case'Afro':add(and(el(0,27.5,-1,13.4,12,12.4),(x,y,z)=>z<4||(y>25+(ax(x)>6?-3:0)&&(z<8||y>29))));base((x,a)=>25,18);break;
   case'Curls':base((x,a)=>26,19);[[-7,31,4],[-2.5,33,5],[3,33,4.5],[7.5,31,3],[-8.5,27,3],[9,27,3],[-9,22,-1],[9,22,-1],[-6,33,-2],[0,35,-1],[6,33,-3],[-8,28,-5],[8,28,-5],[0,31,-7],[-5,24,-8],[5,24,-8],[0,19,-8]].forEach(p=>add(el(...p,3.5,3.3,3.5)));break;
   case'Locs':base((x,a)=>27-(a%3),19,17);for(let i=0;i<9;i++){const x=-8+i*2;add(rb(x,x,9+(i%3)*2,24,-9,-8))}[[-4],[-1],[2]].forEach(([z],i)=>add(both(rb(9,10,11+i*2,25,z,z+1))));add(el(0,31.5,0,8,2.4,6.5));break;
   case'Mohawk':sh((a,y,z)=>a<2&&y>=26);add(and(el(0,28,0,2.2,10.5,10),(x,y,z)=>y>25||z<-4));break;
  }
  if(h.hair==='Buzz'||h.hair==='Mohawk'){const b=v.color('#'+new THREE.Color(h.skin).lerp(new THREE.Color(h.hairC),h.hair==='Buzz'?.85:.4).getHexString());for(let x=-9;x<9;x++)for(let y=20;y<32;y++)for(let z=-8;z<8;z++)if(v.at(x,y,z)===v._skin&&(y>=26||(z<1&&y>=22)))v.set(x,y,z,b,1)}
}
export function build(h,mat,q='hi'){
  const v=new Vox(),S=v._skin=v.color(h.skin,{s:.55}),mix=(a,b,t)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString();
  const c1=h.c1,c2=h.c2,boot=h.c3,long=h.fit==='Overalls'?c1:h.fit==='Dress'?'#f7f0e2':mix(h.c3,'#ffffff',.12);
  // legs
  v.fill(rb(-4,-1,2,8,-2,1),long,4);v.fill(rb(0,3,2,8,-2,1),long,5);
  v.fill(rb(-5,-1,0,2,-3,3,1.2),boot,4);v.fill(rb(0,4,0,2,-3,3,1.2),boot,5);
  // arms, slightly away from the body
  const slv=h.fit==='Overalls'?c2:h.fit==='Armor'?null:c1;
  for(const[a,b,p]of[[-9,-7,2],[6,8,3]]){v.fill(rb(a,b,7,15,-2,1,1.1),slv||'#6d7486',p);v.fill(rb(a,b,6,8,-2,1,1),S,p);v.fill(rb(a,b,9,9,-2,1),h.fit==='Armor'?STEEL[0]:c2,p,h.fit==='Armor'?STEEL[1]:{});}
  // torso
  const T=rb(-6,5,7,15,-4,3,2);v.fill(T,h.fit==='Overalls'?c2:c1,0);
  const belt=(y,c=DARK)=>{v.fill(and(rb(-7,6,y,y+1,-5,4,2.6),(x,yy,z)=>1),c,0);v.fill(rb(-1,0,y,y+1,4,4),...[GOLD[0],0,GOLD[1]])};
  if(h.fit==='Tunic'){v.fill(rb(-7,6,5,9,-5,4,2.4),c1,0);v.fill(rb(-7,6,5,5,-5,4),c2,0,{});v.cut((()=>{const p=(x,y,z)=>y===5&&!rb(-7,6,5,9,-5,4,2)(x,7,z);p.b=[-8,7,5,5,-6,5];return p})());belt(9);v.fill(rb(-2,1,13,15,3,3),c2,0)}
  if(h.fit==='Coat'){v.fill(rb(-7,6,3,12,-5,4,2),c1,0);v.fill(rb(-2,1,3,15,3,4),c2,0);v.cut(rb(-2,1,3,6,-1,6));v.fill(both(rb(2,2,3,14,4,4)),mix(c1,'#000000',.25),0);v.fill(both(rb(3,3,8,8,5,5)),GOLD[0],0,GOLD[1])}
  if(h.fit==='Dress'){for(let y=3;y<=9;y++){const w=Math.round((9-y)*.6);v.fill(rb(-7-w,6+w,y,y,-5-w,4+w),y===3?c2:c1,0);v.cut((()=>{const s=rb(-7-w,6+w,y-6,y+6,-5-w,4+w,4);const p=(x,yy,z)=>yy===y&&!s(x,yy,z);p.b=[-12,11,y,y,-10,9];return p})())}belt(9,c2);v.fill(both(rb(1,3,14,15,3,3)),c2,0)}
  if(h.fit==='Overalls'){v.fill(rb(-6,5,7,9,-4,3,1),c1,0);v.fill(rb(-7,6,6,8,-5,4,2.4),c1,0);v.fill(rb(-3,2,9,13,4,4),c1,0);v.fill(both(rb(2,3,13,15,3,3)),c1,0);v.fill(both(rb(2,2,13,13,4,4)),GOLD[0],0,GOLD[1]);v.fill(rb(-1,0,10,11,5,5),mix(c1,'#000000',.2),0)}
  if(h.fit==='Armor'){v.fill(T,STEEL[0],0,STEEL[1]);v.fill(rb(-7,6,5,8,-5,4,2),c1,0);v.fill(rb(-6,5,10,15,3,4,1.2),STEEL[0],0,STEEL[1]);belt(8);v.fill(rb(-1,0,11,14,5,5),c2,0);v.fill(rb(-2,1,12,13,5,5),c2,0);v.fill(el(-8,14.5,0,3,2.6,3.4),STEEL[0],2,STEEL[1]);v.fill(el(8,14.5,0,3,2.6,3.4),STEEL[0],3,STEEL[1])}
  if(h.fit==='Robe'){v.fill(rb(-7,6,1,12,-5,4,2),c1,0);v.fill(and(rb(-8,7,1,2,-6,5,2),(x,y,z)=>rb(-8,7,-8,9,-6,5,2.6)(x,2,z)),c2,0);v.fill(rb(-1,0,1,15,4,4),c2,0);belt(9,c2)}
  if(h.fit==='Hoodie'){v.fill(rb(-7,6,6,11,-5,4,2.4),c1,0);v.fill(rb(-4,3,7,9,4,5,1),mix(c1,'#000000',.14),0);v.fill(both(rb(1,1,11,14,4,4)),c2,0);v.fill(el(0,14.5,-5,6,2.6,3),c1,0)}
  // head
  v.fill(rb(-8,7,16,30,-7,6,4.3),S,1);v.fill(both(rb(8,8,20,23,-1,1)),S,1);
  // back
  const bc=h.backC;
  if(h.back==='Cape')for(let y=2;y<=15;y++){const w=Math.round((15-y)*.22);v.fill(rb(-6-w,5+w,y,y,-6-Math.round((15-y)*.14),-6-Math.round((15-y)*.14)+(y>13?1:0)),y<4?c2:bc,6)}
  if(h.back==='Backpack'){v.fill(rb(-5,4,6,14,-10,-5,2),bc,6);v.fill(rb(-3,2,7,10,-11,-10,1),mix(bc,'#000000',.2),6);v.fill(cap([-6,15.5,-7.5],[6,15.5,-7.5],1.9),'#f7f0e2',6)}
  if(h.back==='Wings'){const f=both(el(11,16.5,-6.5,8,6.4,1)),g=both(el(9.5,8.5,-6.5,5,4.6,1));v.fill(f,bc,6);v.fill(g,mix(bc,'#ffffff',.35),6);v.fill(both(el(13,17.5,-6.5,3,2.6,1)),mix(bc,'#ffffff',.65),6);v.fill(rb(-1,0,8,16,-7,-5),mix(bc,'#000000',.4),6)}
  if(h.back==='Fox tail'){v.fill(cap([0,7,-6],[5,9,-14],1.8,3.4),bc,6);v.fill(cap([5,10,-14],[7,20,-14],3.6,1.2),bc,6);v.fill(and(cap([5,10,-14],[7,20,-14],3.6,1.2),(x,y)=>y>16),'#fff6e6',6)}
  if(h.back==='Codex'){v.fill(rb(-7,6,4,16,-9,-6),bc,6);v.fill(rb(-6,7,5,15,-8,-7),'#fff3d9',6);v.fill(rb(-7,-6,4,16,-9,-6),mix(bc,'#000000',.25),6);v.fill(rb(-1,2,9,12,-10,-10),GOLD[0],6,GOLD[1])}
  // neck
  if(h.neck==='Scarf'){v.fill(rb(-7,6,14,16,-6,5,2),h.neckC,0);v.fill(rb(2,4,8,14,5,5),h.neckC,0);v.fill(rb(2,4,8,8,5,5),mix(h.neckC,'#ffffff',.5),0)}
  if(h.neck==='Pendant'){v.fill(both(rb(2,3,14,15,4,4)),GOLD[0],0,GOLD[1]);v.fill(both(rb(1,1,13,13,4,4)),GOLD[0],0,GOLD[1]);v.fill(rb(-1,0,11,12,4,5),h.neckC,0,{s:.15,e:.25})}
  if(h.neck==='Bandana')for(let i=0;i<4;i++)v.fill(rb(-6+i*1.5|0,5-(i*1.5|0),15-i,15-i,4,4),h.neckC,0);
  // face
  const eyeD='#241a26',ec=v.color(mix(h.eye,eyeD,.15),{s:.2}),ek=v.color(eyeD,{s:.18}),wh=v.color('#ffffff',{s:.3}),pk=v.color(mix(h.skin,'#ef5f78',.34)),br=v.color(mix(h.hair==='Bald'?'#4a2f25':h.hairC,'#20141c',.45)),ln=v.color(mix(h.skin,'#5a1c2c',.62));
  const E=(x,y,c)=>v.front(x,y,c);
  for(const s of[0,1]){const X=k=>s?3+k:-4-k,shut=h.eyes==='Happy'||(h.eyes==='Wink'&&s);
    if(shut){E(X(-1),21,ek);E(X(0),22,ek);E(X(1),22,ek);E(X(2),21,ek)}
    else{for(const k of[0,1]){for(let y=20;y<24-(h.eyes==='Calm'?1:0);y++)E(X(k),y,y<22?ec:ek)}E(s?3:-5,h.eyes==='Calm'?22:23,wh);if(h.sex==='girl')E(X(2),h.eyes==='Calm'?22:23,ek)}
    if(h.sex==='girl'){if(!shut)E(X(2),24,ek)}else if(h.eyes!=='Fierce'){E(X(0),25,br);E(X(1),25,br);E(X(2),25,br)}
    if(h.eyes==='Fierce'){E(X(-1),24,br);E(X(0),24,br);E(X(1),25,br);E(X(2),25,br)}
    E(X(2),19,pk);E(X(3),19,pk)}
  if(h.sex==='girl'){const l=v.color(mix(h.skin,'#d83a62',.6));E(-1,18,l);E(0,18,l)}else{E(-1,18,ln);E(0,18,ln)}
  if(h.eyes!=='Fierce'&&h.eyes!=='Calm'){E(-2,19,ln);E(1,19,ln);if(h.sex!=='girl'){}}
  // hair + hats
  const hat=h.hat,hc=h.hatC;let clip=()=>true;
  if(['Explorer','Wizard','Grad cap'].includes(hat))clip=(x,y)=>y<28;if(hat==='Beanie'||hat==='Knight')clip=(x,y,z)=>y<26&&(hat==='Beanie'||z>3&&ax(x)<7||y<19);if(hat==='Beret')clip=(x,y)=>y<30;if(hat==='Hood')clip=(x,y,z)=>z>=4&&ax(x)<7&&y<28;
  if(['Crown','Flowers','Cat ears','Horns','Headphones'].includes(hat)){const sh=rb(-9,8,15,32,-8,7,5);clip=(x,y,z)=>y<(hat==='Headphones'?18:26)||sh(x,y,z)}
  hair(v,h,clip);
  if(hat==='Explorer'){v.fill(cyl(0,0,28,28,13.4),hc,1);v.fill(cyl(0,0,29,29,12),hc,1);v.fill(rb(-9,8,29,36,-8,7,4.5),hc,1);v.fill(and(rb(-10,9,30,31,-9,8,5),(x,y,z)=>rb(-10,9,22,40,-9,8,5.4)(x,y,z)),mix(hc,'#1a0f14',.6),1)}
  if(hat==='Wizard'){v.fill(cyl(0,0,28,28,14.4),hc,1);v.fill(cone(0,0,29,17,9.4,4,-7),hc,1);v.fill(cyl(0,0,29,30,9.8),GOLD[0],1,GOLD[1]);v.fill(rb(-1,0,33,36,7,8),GOLD[0],1,GOLD[1]);v.fill(rb(-2,1,34,35,7,8),GOLD[0],1,GOLD[1])}
  if(hat==='Beanie'){v.fill(rb(-9,8,26,35,-8,7,5),hc,1);v.fill(and(rb(-10,9,26,28,-9,8),(x,y,z)=>rb(-10,9,15,40,-9,8,5)(x,y,z)),mix(hc,'#ffffff',.55),1);v.fill(el(0,37,0,3,3,3),'#fff6e6',1)}
  if(hat==='Beret'){v.fill(el(-1.5,32,-.5,12,3.4,10.6),hc,1);v.fill(rb(-2,-1,35,36,-1,0),hc,1)}
  if(hat==='Crown')v.fill((()=>{const p=(x,y,z)=>{const r=Math.hypot(x+.5,z+.5),a=Math.atan2(z+.5,x+.5)/6.2832*8+.5;return r<8.6&&r>6.9&&y<=34+Math.max(0,3.4-Math.abs((a%1+1)%1-.5)*9)};p.b=[-9,9,31,39,-9,9];return p})(),GOLD[0],1,GOLD[1]),v.fill(rb(-1,0,33,34,8,8),hc,1,{s:.15,e:.3});
  if(hat==='Flowers'){v.fill(and(rb(-10,9,27,28,-9,8),(x,y,z)=>rb(-10,9,16,40,-9,8,5)(x,y,z)&&!rb(-9,8,16,40,-8,7,5)(x,y,z)),'#5aa350',1);[[-7,7],[-2.5,8.5],[2.5,8.5],[7,7],[9.5,2],[-9.5,2],[9.5,-4],[-9.5,-4]].forEach(([x,z],i)=>{v.fill(el(x,28,z,2.3,2.3,1.9),i%2?'#fff6e6':hc,1);v.fill(el(x*1.12,28,z*1.16,1,1,1),'#f6b13c',1)})}
  if(hat==='Cat ears'){for(let y=0;y<6;y++){v.fill(both(rb(3+(y>>1),8-(y>>1),31+y,31+y,-1,1)),hc,1)}v.fill(both(rb(5,6,31,34,2,2)),'#f79ab0',1)}
  if(hat==='Hood'){v.fill(and(rb(-10,9,14,33,-9,7,5.6),(x,y,z)=>!(z>=3&&rb(-7,6,16,28,0,12,2.4)(x,y,4))),hc,1,{air:1});v.fill(cone(0,-5,31,6,4,0,-4),hc,1)}
  if(hat==='Knight'){v.fill(and(rb(-9,8,17,32,-8,7,4.6),(x,y,z)=>y>=26||z<3||ax(x)>7),STEEL[0],1,{...STEEL[1],air:1});v.fill(and(rb(-10,9,25,26,-9,8),(x,y,z)=>rb(-10,9,15,40,-9,8,5)(x,y,z)),GOLD[0],1,GOLD[1]);v.fill(and(el(0,31,-2,1.6,9,9),(x,y)=>y>31),hc,1)}
  if(hat==='Headphones'){v.fill(and(el(0,23,0,11.4,11.4,1.6),(x,y,z)=>y>22&&Math.hypot(x+.5,y+.5-23)>9.7),DARK,1);v.fill(both(el(10,22,0,2,4,4)),hc,1);v.fill(both(rb(11,11,21,22,-1,0)),'#fff6e6',1)}
  if(hat==='Grad cap'){v.fill(rb(-9,8,28,31,-8,7,2.5),hc,1);v.fill(rb(-12,11,32,32,-11,10),hc,1);v.fill(rb(-1,0,33,33,-1,0),GOLD[0],1);v.fill(rb(0,10,33,33,0,0),GOLD[0],1);v.fill(rb(10,11,26,33,0,0),GOLD[0],1);v.fill(rb(9,12,24,26,-1,1),GOLD[0],1)}
  if(hat==='Horns'){v.fill(both(cap([8,28,0],[13,30,1],2.6,2.2)),'#f1e2c4',1);v.fill(both(cap([13,30,1],[14,37,2],2.1,.7)),'#f1e2c4',1)}
  // things on the face
  const fc=h.faceC;
  if(h.face==='Freckles'){const f=v.color(mix(h.skin,'#a3482c',.5));[[4,20],[6,20],[5,18]].forEach(([x,y])=>{E(x,y-1,f);E(-1-x,y-1,f)})}
  if(h.face==='Glasses'){v.fill(both((()=>{const p=(x,y,z)=>z===7&&((x===1||x===6)?(y>19&&y<24):(y===19||y===24)&&x>1&&x<6);p.b=[1,6,19,24,7,7];return p})()),fc,1,{s:.25});v.fill(rb(-1,0,22,22,7,7),fc,1);v.fill(both(rb(7,8,22,22,0,6)),fc,1,{air:1})}
  if(h.face==='Eye patch'){v.fill(rb(2,5,20,24,6,7,.8),fc,1);for(let x=-8;x<8;x++)E(x,24+Math.round((3-x)*.22),v.color(fc))}
  if(h.face==='Goggles'){v.fill(and(rb(-10,9,26,27,-9,8),(x,y,z)=>rb(-10,9,15,40,-9,8,5)(x,y,z)),DARK,1);v.fill(both(el(4,27,8,3.4,3,1.6)),GOLD[0],1,GOLD[1]);v.fill(both(el(4,27,9,2.2,1.9,1.4)),fc,1,{s:.08,e:.12})}
  if(h.face==='Mask')v.fill(and(rb(-9,8,15,20,-8,7),(x,y,z)=>rb(-9,8,15,32,-8,7,5)(x,y,z)),fc,1,{air:1});
  if(h.face==='Mustache'){v.fill(both(rb(0,3,18,18,7,7)),h.hairC,1);v.fill(both(rb(1,2,19,19,7,7)),h.hairC,1);v.fill(both(rb(4,4,19,19,7,7)),h.hairC,1)}
  if(h.face==='Beard')v.fill(and(rb(-9,8,13,21,-3,7,3.6),(x,y,z)=>z>=0&&(y<18||ax(x)>5||(y===19&&ax(x)<4))&&!(y===18&&ax(x)<2)),h.hairC,1,{air:1});
  const PV=[[0,8,0],[0,16,0],[-7.5,14.5,0],[7.5,14.5,0],[-2,8,0],[2,8,0],[0,15,-5]];
  const m=v.mesh([0,1,2,3,4,5,6],PV,mat,q),root=new THREE.Group();m.forEach(o=>root.add(o));
  root.userData.p={body:m[0],head:m[1],armL:m[2],armR:m[3],legL:m[4],legR:m[5],back:m[6]};return root;
}
/* ---------- weapons: fixed forms and colours; the grip is at 0,0,0 ---------- */
const WD='#8a5633',WD2='#5f3823';
export function weapon(i,mat){
  const v=new Vox();v.floor=false;
  const shot=new Vox();shot.floor=false;
  const arrow=o=>{o.fill(rb(-6,9,0,0,0,0),'#f1e2c4',9);o.fill(cap([9,.5,.5],[13,.5,.5],2.4,.3),STEEL[0],9,STEEL[1]);o.fill(rb(-8,-5,-1,2,0,0),'#e84f4a',9);o.fill(rb(-8,-5,0,0,-1,1),'#e84f4a',9)};
  if(i===0){for(let y=-15;y<=15;y++){const t=y/15,x=Math.round(7*(1-t*t)-1.5+(Math.abs(y)>13?-1:0));v.fill(rb(x,x+1+(Math.abs(y)<5?1:0),y,y,-1,1),Math.abs(y)<4?'#f5bd3d':Math.abs(y)>13?'#f5bd3d':'#b5623a',8);v.fill(rb(-3,-3,y,y,0,0),'#fff6e6',8)}arrow(shot)}
  if(i===1){v.fill(cap([.5,-7,.5],[.5,7,.5],1.5,1.9),WD,8);v.fill(rb(-2,2,2,3,-2,2,1),WD2,8);v.fill(cyl(.5,.5,8,9,3),STEEL[0],8,STEEL[1]);v.fill(cyl(.5,.5,10,10,3.8),STEEL[0],8,STEEL[1]);
    shot.fill(el(.5,14,.5,4.4,4.6,4.4),'#ff6a2b',9,{e:.8});shot.fill(cap([.5,16,.5],[1.5,22,.5],3.4,.5),'#ff6a2b',9,{e:.8});shot.fill(and(el(.5,13.6,1.5,3.1,3.8,4),()=>1),'#ffb02e',9,{e:1});shot.fill(el(.5,12.8,2.6,1.8,2.4,3.4),'#fff0a8',9,{e:1.2})}
  if(i===2){v.fill(cap([.5,-6,.5],[.5,5,.5],1.6),WD,8);v.fill(rb(-1,1,5,6,-1,1),GOLD[0],8,GOLD[1]);v.fill((()=>{const p=(x,y,z)=>{const r=Math.hypot(x+.5,y+.5+10)-4;return r*r+(z)**2<=2.4};p.b=[-7,6,-17,-4,-2,2];return p})(),'#e3c08a',8);
    shot.fill(rb(-1,1,7,16,-1,1),STEEL[0],9,STEEL[1]);shot.fill(both((()=>{const p=(x,y,z)=>{const a=x+.5,r=Math.hypot(a,(y+.5-10));return a>=0&&z>=-1&&z<=1&&r<8.2&&r>5.6&&y>=8};p.b=[0,9,8,19,-1,1];return p})()),STEEL[0],9,STEEL[1]);shot.fill(both(cone(7.5,.5,3,5,2.2)),STEEL[0],9,STEEL[1]);shot.cut(both(rb(5,10,1,4,-3,3)));shot.fill(both(rb(6,8,5,7,-1,1)),STEEL[0],9,STEEL[1]);shot.fill(both(rb(7,7,3,4,0,0)),STEEL[0],9,STEEL[1]);shot.fill(rb(-1,1,8,9,-2,2),GOLD[0],9,GOLD[1])}
  if(i===3){v.fill(cap([.5,-9,.5],[.5,13,.5],1.5),WD,8);v.fill(rb(-2,2,-10,-8,-2,2,1),GOLD[0],8,GOLD[1]);v.fill(rb(-8,8,12,20,-4,4,1.4),'#8d9bb2',8,{m:.6,s:.35});v.fill(both(rb(6,9,11,21,-5,5,1.6)),STEEL[0],8,STEEL[1]);v.fill(rb(-2,1,11,21,-5,5,1),GOLD[0],8,GOLD[1])}
  if(i===4){const sh=(w,y0,y1,z0,z1)=>{const p=(x,y,z)=>{if(z<z0||z>z1||y<y0||y>y1)return false;const t=(y1-y)/(y1-y0);return Math.abs(x+.5)<=w*(t<.42?1:Math.sqrt(Math.max(0,1-((t-.42)/.62)**2)))};p.b=[-w-1|0,w+1|0,y0,y1,z0,z1];return p};
    v.fill(sh(10,-13,11,2,3),GOLD[0],8,GOLD[1]);v.fill(sh(8,-10,9,3,4),'#3b78de',8,{s:.4});v.fill(rb(-6,-2,-3,4,5,5),'#fff3d9',8);v.fill(rb(1,5,-3,4,5,5),'#fff3d9',8);v.fill(rb(-1,0,-4,3,5,5),GOLD[0],8,GOLD[1]);for(const y of[2,0])v.fill(both(rb(2,4,y,y,5,5)),'#9ec1f5',8)}
  if(i===5){v.fill(cap([.5,-3,.5],[.5,3,.5],1.5),WD,8);v.fill(el(.5,4.6,.5,2.2,1.8,2.2),GOLD[0],8,GOLD[1]);v.fill(cyl(.5,.5,-5,-4,2.6),GOLD[0],8,GOLD[1]);
    const prof=[4.4,6,6.8,7.1,7.2,7.3,7.5,7.8,8.3,9.1,10.2,10.6];prof.forEach((r,k)=>v.fill(cyl(.5,.5,-6-k,-6-k,r),k===7||k===11?'#fff0a8':'#ffc02e',8,GOLD[1]));v.cut(cyl(.5,.5,-17,-11,6.2));v.fill(el(.5,-17.6,.5,2.4,2.4,2.4),'#b5623a',8)}
  const g=new THREE.Group();g.add(v.mesh([8],[[.5,.5,.5]],mat)[0]);let s=null;if(i<3){s=shot.mesh([9],[[.5,.5,.5]],mat)[0];g.add(s)}
  g.userData={shot:s};return g;
}
export function codexBook(mat){const v=new Vox();v.floor=false;
  v.fill(rb(-30,29,2,42,-3,-2,1),'#c94a45',7,{s:.5});v.fill(rb(-1,0,2,42,-4,-1),GOLD[0],7,GOLD[1]);v.fill(both(rb(26,29,2,5,-4,-1)),GOLD[0],7,GOLD[1]);v.fill(both(rb(26,29,39,42,-4,-1)),GOLD[0],7,GOLD[1]);
  const pg=(x,y,z)=>{const a=ax(x),d=Math.round(1.2+4.4*Math.sin(Math.min(1,a/27)*3.0));return a<28&&y>=4&&y<=40&&z>=-1&&z<=d&&!(x>4&&y<18-Math.abs((x*7)%5)-(x-5)*.15)};pg.b=[-29,28,4,40,-1,7];v.fill(pg,'#fff0d2',7);
  const ink=v.color('#c9a98a'),bl=v.color('#3b78de');for(let r=0;r<9;r++)for(let x=-24;x<25;x++){const a=ax(x);if(a<4||a>23)continue;const y=36-r*3-(r>1?1:0);if(x>4&&y<22)continue;if((x*13+r*31)%7===0||(r%4===3&&a>14))continue;v.front(x,y,r===0&&(x<-12||(x>4&&x<14))?bl:ink)}
  return v.mesh([7],[[0,20,0]],mat)[0]}
export function pageBit(mat){const v=new Vox();v.floor=false;v.fill(rb(-3,2,-4,3,0,0),'#fff0d2',7);for(const y of[1,-1])v.fill(rb(-2,1,y,y,0,0),'#c9a98a',7);return v.mesh([7],[[0,0,0]],mat)[0]}
