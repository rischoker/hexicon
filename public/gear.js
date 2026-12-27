// Leonardo's picks, ready for the dungeon: arcane weapons, vases, chests and storybook stones, hearts, bell and fire.
import * as T from './three.module.min.js';
import * as K from './models.js';
import {bake,lite,Q,M} from './bake.js';
import {fire as flame,glow} from './fx.js';
const G=K.grp,V=K.V,PK=[['bow',2],['torch',2],['hook',2],['hammer',2],['shield',2],['bell',1]];
const cut=(g,from)=>{const a=new T.Group(),b=new T.Group();[...g.children].forEach((c,i)=>(i<from?a:b).add(c));return[a,b]};
const parts={};const part=(k,j)=>{if(!parts[k]){const w=Q.v;Q.v=.5;const g=K[k][PK.find(p=>p[0]===k)[1]]();const n=k==='bow'?g.children.length-1:k==='hook'?7:99;parts[k]=cut(g,n).map(bake);parts[k].u=g.userData;Q.v=w}const m=parts[k][j].clone();m.castShadow=m.receiveShadow=true;return m};
/* the grip is at 0,0,0; userData.shot is the piece that flies or burns */
export function weapon(i){const[k]=PK[i],g=new T.Group();g.add(part(k,0));let s=null;if(i===0||i===2){s=part(k,1);g.add(s)}if(i===1){const[x,y,z]=parts[k].u.flame;s=new T.Group();const f=flame(1,2);f.scale.setScalar(z);s.add(f);s.position.set(x,y,0);g.add(s)}g.userData={shot:s,y0:s?s.position.y:0};return g}
export const arrow=()=>part('bow',1),claw=()=>part('hook',1);
/* how each hero holds its weapon: arm swing, hand offset, tilt */
const E=[[-2.7,0,1],[.3,0,.7],[.3,0,.7],[.3,0,.7],[1.8,0,2.8],[.3,-3.6,.7]],TILT=[0,-.18,-.34,-.62,0,0];export const ARM=[-.6,-1.15,-1.15,-1.05,-.95,-1.2];
const q=new T.Quaternion(),q2=new T.Quaternion(),eu=new T.Euler(),v=new T.Vector3();
export function hold(p,w,i,ar=ARM[i],o={}){const az=o.az??.55;p.armR.rotation.set(ar,0,az);q.setFromEuler(eu.set(ar,0,az)).invert();q2.setFromEuler(eu.set(o.rx||0,o.ry||0,(o.rz||0)+TILT[i]*(o.k??1)));w.quaternion.copy(q).multiply(q2);w.scale.setScalar(.7);w.position.set(.15,-5.85,.2).add(v.set(E[i][0],E[i][1],E[i][2]+(o.z||0)).applyQuaternion(q))}
/* walking, breathing and arms for every hero */
export function pose(p,h0,s){const{t,i=0,W=0,b=0,idle=1,lift=0,lean=0}=s;p.head.position.y=h0+b*.12;p.head.rotation.set(Math.abs(W)*.05+b*.012+lean*.35-lift*.26,(s.look||0),-W*.04);p.body.rotation.x=lean*.18;p.body.scale.y=1+b*.008;p.legL.rotation.x=W*.8;p.legR.rotation.x=-W*.8;p.back.rotation.x=.04+Math.abs(W)*.2;
 const at=idle>.5&&!lift&&!lean;p.atti.visible=at;p.rest.visible=!at;p.armL.rotation.set(at?0:-W*.75-1.1*lean-.35*lift,0,at?b*.03+(i===2?Math.sin(t*4)*.1:0):-.10-lift*2.42);for(const[k,q]of[['armL',-1],['armR',1]]){const o=p[k];o.userData.b??=[o.position.x,o.position.y];o.position.x=o.userData.b[0]+q*2.6*lift;o.position.y=o.userData.b[1]+2.4*lift}}
/* loot */
const single=(k,n)=>()=>{const g=K.loot[1]();const c=g.children[n];c.position.set(0,0,0);c.scale.setScalar(1);return G(c)};
export const star=()=>lite('star',single('s',0),.5),heart=()=>lite('heart',single('h',1),.6),keyM=()=>lite('key',K.keyItem[2],.5),bowl=()=>lite('bowl',K.bowl[2],.5);
export const bigKey=()=>lite('bigkey',()=>{const g=G(K.mesh(new T.TorusGeometry(3.4,.9,8,6),K.PC.gold(),0,5,0),K.mesh(K.cyl(.9,.9,10,6),K.PC.gold(),0,-2.4,0),K.mesh(K.rbx(3.6,1.3,1.2,.2),K.PC.gold(),2,-6.4,0),K.mesh(K.rbx(2.8,1.3,1.2,.2),K.PC.gold(),1.6,-4,0),K.mesh(new T.OctahedronGeometry(2.2),M('#ff4a5a',{r:.1,e:'#ff2038',ei:1.6,flat:1}),0,5,0));return g},.6);
export function chest(tint){const k='chest'+(tint||''),g=new T.Group(),lid=lite(k+'l',()=>{const c=K.chest[2]();const l=c.userData.lid;l.removeFromParent();l.position.set(0,0,0);if(tint)l.traverse(o=>{if(o.isMesh&&o.geometry.type==='OctahedronGeometry')o.material=M(tint,{r:.1,e:tint,ei:1.3,flat:1})});return G(l)},.5),b=lite(k+'b',()=>{const c=K.chest[2]();c.userData.lid.removeFromParent();if(tint)c.traverse(o=>{if(o.isMesh&&o.material.userData.o?.ei>2)o.material=M('#0c1c20',{e:tint,ei:1.8,r:.4})});return c},.5);lid.position.set(0,9,-6.4);g.add(b,lid);g.userData.lid=lid;return g}
/* vases: painted, instanced, one draw call for each kind */
const pm={};const vase=k=>{if(pm[k])return pm[k];const w=Q.v;Q.v=.5;const g=[K.vaseC,K.flaskC][k]();Q.v=w;const geo=g.children[0].geometry,[a,e]=geo.userData.map;return pm[k]={geo,mat:new T.MeshStandardMaterial({map:a,emissiveMap:e,emissive:'#ffffff',emissiveIntensity:2.6,roughness:.42,metalness:.18,envMapIntensity:1,side:2})}};
export function vases(list,parent){const M4=new T.Matrix4(),Y=new T.Quaternion(),P=V(0,0),S=V(1,1),out=[];for(const k of[0,1]){const L=list.filter(p=>p.k===k);if(!L.length)continue;const{geo,mat}=vase(k),m=new T.InstancedMesh(geo,mat,L.length);L.forEach((p,i)=>{Y.setFromAxisAngle(V(0,1),p.a);M4.compose(P.set(p.x,0,p.z),Y,S.setScalar(p.s));m.setMatrixAt(i,M4);p.smash=()=>{M4.makeScale(0,0,0);M4.setPosition(p.x,-50,p.z);m.setMatrixAt(i,M4);m.instanceMatrix.needsUpdate=true}});m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();parent.add(m);out.push(m)}return out}
/* fire: storybook flame plus halo */
export function fire(s=1,seed=0){const g=new T.Group(),f=flame(1,seed);f.scale.setScalar(s);const h=glow('#ff7a2a',46*s,.26);h.position.y=8*s;g.add(f,h);g.userData={f,h};return g}
