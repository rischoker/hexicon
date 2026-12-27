// Folds a model made of many small pieces into one mesh, so six heroes cost six draw calls and not six hundred.
import * as T from './three.module.min.js';
import {NOISE,Q,M} from './models.js';
export const hm=new T.MeshStandardMaterial({vertexColors:true,side:2});
hm.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aP;attribute vec4 aE;varying vec4 vS,vE;varying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvS=aP;vE=aE;vO=position;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec4 vS,vE;varying vec3 vO;\nfloat gS=0.;vec3 gRim=vec3(0.);\n${NOISE}
vec3 toyBump(vec3 N,vec3 P,float h){vec3 a=dFdx(P),b=dFdy(P),r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-g);}`)
 .replace('#include <color_fragment>',`#include <color_fragment>
 float nn=.5,hh=0.;float uK=floor(vS.z+.5);float ao=vE.a;if(uK>6.5&&uK<7.5)ao=mix(ao,1.,.55);if(uK>6.5){vec3 p=vO;float w=length(fwidth(p));gS=uK<7.5?1.:uK>11.5?.3:.55;
  /* moulded PVC: flat paint, no grain. Only the hair keeps its carved grooves, and only stone (12) keeps a texture */
  if(uK>7.5&&uK<8.5&&vE.z>=0.){float s=vE.x,wd=length(vec2(dFdx(s),dFdy(s))),st=vS.w*(1.-smoothstep(1.4,2.6,wd/max(1e-4,length(vec2(length(dFdx(p)),length(dFdy(p)))))));
    float q1=sin(s*3.14159),r1=pow(sqrt(q1*q1+.02),.75);r1=mix(.55,r1,st);
    float a1=mix(1.,1.-smoothstep(.12,.35,wd),smoothstep(0.,.5,st));
    hh=r1*a1*.7*smoothstep(.05,.6,st);
    vec3 hc=diffuseColor.rgb,dp=hc*pow(max(hc,vec3(.01)),vec3(.30))*.86;diffuseColor.rgb=mix(hc,mix(dp,hc*1.03,smoothstep(.10,.62,r1)),a1*.85);}
  else if(uK>11.5){float f=1.-smoothstep(.12,.5,w);nn=n3(p*3.1)*.6+n3(p*6.3)*.4;hh=-abs(nn-.5)*1.6*f;diffuseColor.rgb*=.90+.20*n3(p*.7);}
  vec3 al=diffuseColor.rgb;vec3 mb=max(vec3(ao),((ao*(2.0404*al-.3324)+(-4.7951*al+.6417))*ao+(2.7552*al+.6903))*ao);diffuseColor.rgb*=mix(vec3(1.),uK<7.5?mix(mb,vec3(1.,.80,.72),.42*(1.-ao)):mb,uK<7.5?.8:.86);nn=.5;}else if(uK>2.5){vec3 p=vO;if(uK>5.5){nn=fb(p*.35);diffuseColor.rgb*=.80+.36*nn;hh=nn*.35;}else if(uK<3.5){nn=n3(p*.6)*.6+n3(p*1.7)*.4;diffuseColor.rgb*=.74+.52*nn;}else{nn=fb(p*.5);diffuseColor.rgb*=.62+.8*nn;hh=nn;}}`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=vS.x;if(uK>2.5&&uK<6.5)roughnessFactor=clamp(roughnessFactor*(.72+.6*nn),.05,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vS.y;')
 .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif((uK>7.5&&uK<8.5)||uK>11.5)normal=toyBump(normal,-vViewPosition,hh*(uK<8.5?.15:.04));')
 .replace('#include <lights_physical_pars_fragment>',()=>T.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );','float rawNL=dot(geometryNormal,directLight.direction);vec3 wr=smoothstep(vec3(-.42,-.24,-.18),vec3(1.05,1.,1.),vec3(rawNL));wr=max(vec3(0.),wr-vec3(dotNL))*gS;reflectedLight.directDiffuse += (irradiance+wr*directLight.color)*BRDF_Lambert(material.diffuseColor);'))
 .replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\nfloat eV=uK>7.5&&uK<8.5?.9:vS.w;iblIrradiance*=eV;radiance*=eV*(uK>6.5?mix(.35,1.,ao):1.);')
 .replace('#include <emissivemap_fragment>','if(uK<7.5||uK>8.5)totalEmissiveRadiance+=vE.rgb;')
 .replace('#include <opaque_fragment>','if(uK>6.5){float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.2);if(uK<7.5)outgoingLight+=reflectedLight.indirectDiffuse*vec3(.24,-.03,-.10)+vColor*(reflectedLight.indirectDiffuse/(diffuseColor.rgb+.04)*.5+.02)*vec3(.46,.17,.13)*(1.15-ao*.5);outgoingLight+=diffuseColor.rgb*(reflectedLight.indirectDiffuse/(diffuseColor.rgb+.04)*.55+.03)*fr*ao*vec3(1.,.96,.92);}\n#include <opaque_fragment>')};
hm.customProgramCacheKey=()=>'baked';
const NM=new T.Matrix3(),v=new T.Vector3(),c=new T.Color(),e=new T.Color();
export function bake(root){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),P=[],N=[],C=[],A=[],E=[],I=[],left=[];let base=0;
 root.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(m.transparent||m.map||o.userData.keep||!m.isMeshStandardMaterial){left.push(o);return}const q=m.userData.o||{r:m.roughness,m:m.metalness,k:0,ei:m.emissiveIntensity,env:1};let g=o.geometry;if(q.flat){if(g.index)g=g.toNonIndexed();g.computeVertexNormals()}
  const M4=inv.clone().multiply(o.matrixWorld);NM.getNormalMatrix(M4);const p=g.attributes.position,n=g.attributes.normal;c.copy(m.color);e.copy(m.emissive).multiplyScalar(q.ei);const r=q.coat?Math.max(.2,q.r*.8):q.r;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M4);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(NM).normalize();N.push(v.x,v.y,v.z);C.push(c.r,c.g,c.b);A.push(r,q.m,q.k,q.env);E.push(e.r,e.g,e.b,1)}
  if(g.index){const x=g.index.array;for(let i=0;i<x.length;i++)I.push(x[i]+base)}else for(let i=0;i<p.count;i++)I.push(i+base);base+=p.count});
 const g=new T.BufferGeometry(),f=(k,a,n)=>g.setAttribute(k,new T.Float32BufferAttribute(a,n));f('position',P,3);f('normal',N,3);f('color',C,3);f('aP',A,4);f('aE',E,4);g.setIndex(I);const out=new T.Mesh(g,hm);out.castShadow=out.receiveShadow=true;
 for(const o of left){o.updateMatrixWorld();const M4=inv.clone().multiply(o.matrixWorld);o.removeFromParent();M4.decompose(o.position,o.quaternion,o.scale);out.add(o)}return out}
/* cached, light copies of finished models */
const memo={};export const lite=(k,f,q=.45)=>{if(!memo[k]){const w=Q.v;Q.v=q;const g=f();memo[k]=bake(g);memo[k].userData.src={...g.userData};Q.v=w}const m=memo[k].clone();m.castShadow=m.receiveShadow=true;return m};
export{M,Q};
