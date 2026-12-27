// Shared look: soft shadows, voxel material, polished floor with mirror pass.
import * as THREE from './three.module.min.js';
THREE.ShaderChunk.shadowmap_pars_fragment=THREE.ShaderChunk.shadowmap_pars_fragment.replace('float getShadow(',`
 vec2 vogel(int i,float n,float a){float r=sqrt(float(i)+.5)/sqrt(n),t=float(i)*2.39996+a;return vec2(cos(t),sin(t))*r;}
 float softShadow(sampler2D m,vec3 c){float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;float s=0.,n=0.;
  for(int i=0;i<12;i++){float d=unpackRGBAToDepth(texture2D(m,c.xy+vogel(i,12.,a)*.016));if(d<c.z-.0005){s+=d;n+=1.;}}
  if(n<.5)return 1.;float w=clamp((c.z-s/n)*.30,.0009,.022);float l=0.;for(int i=0;i<20;i++)l+=step(c.z,unpackRGBAToDepth(texture2D(m,c.xy+vogel(i,20.,a)*w)));return l/20.;}
 float getShadow(`).replace('#if defined( SHADOWMAP_TYPE_PCF )','return mix(1.,softShadow(shadowMap,shadowCoord.xyz),shadowIntensity);\n#if defined( SHADOWMAP_TYPE_PCF )');
export function makeRenderer(canvas){const R=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;return R}
export function softEnv(R){const e=new THREE.Scene(),b=(c,i,x,y,z,s)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 e.background=new THREE.Color('#3b8f90');b('#fff1d6',9,6,8,7,6);b('#ffd0b0',4,-9,3,5,5);b('#bff4ff',6,-4,6,-9,6);b('#0d3a40',1,0,-8,0,18);return new THREE.PMREMGenerator(R).fromScene(e,.03).texture}
export const mat=new THREE.MeshStandardMaterial({vertexColors:true});
export const gain={value:1};
mat.onBeforeCompile=s=>{s.uniforms.gain=gain;
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 gi;attribute vec3 mt;varying vec3 vGi,vMt,vP,vLN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvGi=gi;vMt=mt;vP=position;vLN=normal;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vGi,vMt,vP,vLN;uniform mat3 normalMatrix;uniform float gain;')
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=vMt.y;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vMt.x;')
 .replace('#include <normal_fragment_maps>',`vec3 an=abs(vLN),q=fract(vP+.0001)-.5;vec3 w=smoothstep(.36,.5,abs(q))*sign(q)*(1.-step(.5,an));float fd=1.-smoothstep(.10,.34,max(length(fwidth(vP)),0.));normal=normalize(normal+normalMatrix*w*.24*fd);`)
 .replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\nirradiance=vGi*1.75*gain;iblIrradiance=vec3(0.);')
 .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vMt.z*1.9;')
 .replace('#include <opaque_fragment>','float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=vec3(.55,.9,1.)*fr*.16*(.4+vGi)*gain;\n#include <opaque_fragment>')};
export function makeFloor(o={}){
 const v4=n=>Array.from({length:n},()=>new THREE.Vector4(0,0,0,0));
 const U={tRef:{value:null},tM:{value:new THREE.Matrix4()},px:{value:new THREE.Vector2(1/512,1/512)},hp:{value:Array.from({length:6},()=>new THREE.Vector3())},hc:{value:Array.from({length:6},()=>new THREE.Color())},ring:{value:new THREE.Vector4(0,0,18,0)},rc:{value:new THREE.Color()},on:{value:1},pit:{value:new THREE.Vector4(9e3,9e3,9e3,9e3)},tc:{value:v4(8)},far:{value:o.far||120},shift:{value:o.shift||0},mask:{value:null},msz:{value:new THREE.Vector2(1,1)},has:{value:0},tm:{value:0},cau:{value:0}};
 const fm=new THREE.MeshStandardMaterial({color:o.color||'#1c6a70',roughness:1,envMapIntensity:0});
 fm.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec4 vR;varying vec3 vW;uniform mat4 tM;').replace('#include <project_vertex>','#include <project_vertex>\nvec4 wq=modelMatrix*vec4(transformed,1.);vW=wq.xyz;vR=tM*wq;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec4 vR;varying vec3 vW;uniform sampler2D tRef;uniform vec2 px;uniform vec3 hp[6];uniform vec3 hc[6];uniform vec4 ring;uniform vec3 rc;uniform float on,far,shift,has,tm;uniform sampler2D mask;uniform vec2 msz;uniform vec4 pit;uniform vec4 tc[8];uniform float cau;
 float net(vec2 p,float t){vec2 i=p;float c=0.;for(int n=0;n<4;n++){float k=t*(1.-.3*float(n));i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));c+=1./length(vec2(p.x/(sin(i.x+k)*170.),p.y/(cos(i.y+k)*170.)));}c=1.17-pow(c/4.,1.4);return pow(abs(c),8.);}
 float hx(vec2 p){p=abs(p);return max(p.x*.866+p.y*.5,p.y);}float h1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}`)
 .replace('#include <color_fragment>',`float wat=0.,dk=1.;if(has>.5){vec2 mu=(vW.xz/12.+msz*.5)/msz;if(mu.x>0.&&mu.y>0.&&mu.x<1.&&mu.y<1.){float mk=texture2D(mask,mu).r*255.;if(mk>.5&&mk<1.5)discard;wat=step(1.5,mk);}
 float od=max(abs(vW.x)-msz.x*6.,abs(vW.z)-msz.y*6.);dk=1.-smoothstep(6.,30.,od);vec2 np=vW.xz*.045;float ns=sin(np.x*1.7+sin(np.y*2.3)*1.6)*sin(np.y*1.9+sin(np.x*1.4)*1.8);diffuseColor.rgb*=1.+ns*.16;}
 if(vW.x>pit.x&&vW.x<pit.y&&vW.z>pit.z&&vW.z<pit.w)discard;
 vec2 t=(vW.xz+shift)/12.;vec2 c=floor(t),f=abs(fract(t)-.5);float fw=max(fwidth(t.x),fwidth(t.y))*1.2;float ln=smoothstep(.485-fw,.485+fw,max(f.x,f.y))*(1.-smoothstep(.02,.12,fw)*step(.12,fw));diffuseColor.rgb*=1.+(h1(c)-.5)*.10*(1.-wat);ln*=1.-wat;diffuseColor.rgb*=1.-ln*.34;diffuseColor.rgb*=mix(1.25,.62,smoothstep(14.,far,length(vW.xz)));
 float wv=sin(vW.x*.32+tm*1.6+sin(vW.z*.21+tm)*2.)*sin(vW.z*.37-tm*1.2);if(wat>.5)diffuseColor.rgb=mix(vec3(.015,.10,.17),vec3(.07,.34,.42),.35+.3*wv);float oc=1.;vec3 bl=vec3(0.);for(int i=0;i<6;i++){vec2 d=vW.xz-hp[i].xy;float r2=dot(d,d);oc*=1.-hp[i].z*.62*exp(-r2/46.);bl+=hc[i]*hp[i].z*.30*exp(-r2/210.);}
 diffuseColor.rgb=diffuseColor.rgb*oc+bl*oc*.5;float hd=hx(vW.xz-ring.xy)-ring.z;float hr=smoothstep(.75,.45,abs(hd))+smoothstep(.3,.1,abs(hd+2.))*.7;
 vec3 tel=vec3(0.);for(int i=0;i<8;i++)if(tc[i].z>0.){float d=length(vW.xz-tc[i].xy);vec3 k=tc[i].w>=0.?vec3(1.,.16,.12):vec3(1.,.8,.25);float p=abs(tc[i].w);tel+=k*(smoothstep(1.3,.5,abs(d-tc[i].z))*2.6+step(d,tc[i].z*p)*.95+step(d,tc[i].z)*.25);}`)
 .replace('#include <emissivemap_fragment>','if(cau>0.){vec2 cp=mod(vW.xz*.078,6.28318)-250.;totalEmissiveRadiance+=vec3(.35,.95,1.)*min(1.6,net(cp,tm*.55+23.))*cau*(1.-wat)*dk;}\ntotalEmissiveRadiance+=tel+rc*hr*ring.w*1.25+rc*ring.w*.10*smoothstep(0.,-14.,hd);')
 .replace('#include <opaque_fragment>',`vec2 ru=vR.xy/vR.w+wat*vec2(wv,wv)*.008;vec3 rf=vec3(0.);float an=h1(floor(gl_FragCoord.xy))*6.2832;for(int i=0;i<10;i++){float r=sqrt((float(i)+.5)/10.);float a=float(i)*2.39996+an;rf+=texture2D(tRef,ru+vec2(cos(a),sin(a)*1.7)*r*px*3.4).rgb;}rf/=10.;
 float nv=saturate(dot(normalize(vViewPosition),normal));float k=(cau>0.?1.-wat*.55:1.)*mix(.78,.24,nv)*(1.-ln*.6)*(1.+wat*1.1)*on*(1.-.8*min(1.,tel.r));outgoingLight=mix(outgoingLight,rf,min(.9,k*(.85+.3*mix(h1(c),.5,wat))));outgoingLight+=wat*vec3(.5,.85,.9)*smoothstep(.72,.98,wv)*.22;outgoingLight*=dk;
 #include <opaque_fragment>`)};
 return{U,fm}}
const mcam=new THREE.PerspectiveCamera(),dv=new THREE.Vector3();
export function mirror(R,scene,cam,RT,U,hide){const p=cam.position;mcam.copy(cam,false);mcam.position.set(p.x,-p.y,p.z);mcam.up.set(0,-1,0);const d=dv.set(0,0,-1).applyQuaternion(cam.quaternion);mcam.lookAt(p.x+d.x,-p.y-d.y,p.z+d.z);mcam.updateMatrixWorld();mcam.projectionMatrix.copy(cam.projectionMatrix);
 U.tRef.value=RT.texture;U.tM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mcam.projectionMatrix).multiply(mcam.matrixWorldInverse);
 const was=hide.map(o=>o.visible);hide.forEach(o=>o.visible=false);const tm=R.toneMapping,au=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;R.toneMapping=THREE.NoToneMapping;R.setRenderTarget(RT);R.clear();R.render(scene,mcam);R.setRenderTarget(null);R.toneMapping=tm;R.shadowMap.autoUpdate=au;hide.forEach((o,i)=>o.visible=was[i])}
