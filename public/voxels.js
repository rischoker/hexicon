// Voxel modelling + baked ray-traced light. No textures: every model is code.
import * as THREE from './three.module.min.js';
const NX=64,NY=96,NZ=64,OX=32,OY=24,OZ=32,SZ=NX*NY*NZ,SY=NX,SX=1,SW=NX*NY;
const id=(x,y,z)=>(x+OX)+(y+OY)*SY+(z+OZ)*SW;
// shapes
export const rb=(x0,x1,y0,y1,z0,z1,r=0)=>{const f=(v,a,b)=>{const c=v+.5,l=a+r,h=b+1-r;return c<l?l-c:c>h?c-h:0};
  const p=(x,y,z)=>x>=x0&&x<=x1&&y>=y0&&y<=y1&&z>=z0&&z<=z1&&(!r||f(x,x0,x1)**2+f(y,y0,y1)**2+f(z,z0,z1)**2<=r*r+.01);p.b=[x0,x1,y0,y1,z0,z1];return p};
export const el=(cx,cy,cz,rx,ry,rz)=>{const p=(x,y,z)=>((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2+((z+.5-cz)/rz)**2<=1;p.b=[cx-rx-1|0,cx+rx+1|0,cy-ry-1|0,cy+ry+1|0,cz-rz-1|0,cz+rz+1|0];return p};
export const cap=(a,b,r,r2=r)=>{const d=b.map((v,i)=>v-a[i]),L=d[0]**2+d[1]**2+d[2]**2||1;const p=(x,y,z)=>{const q=[x+.5-a[0],y+.5-a[1],z+.5-a[2]];const t=Math.max(0,Math.min(1,(q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/L));return Math.hypot(q[0]-d[0]*t,q[1]-d[1]*t,q[2]-d[2]*t)<=r+(r2-r)*t};
  const R=Math.max(r,r2)+1;p.b=[0,1,2].flatMap(i=>[Math.floor(Math.min(a[i],b[i])-R),Math.ceil(Math.max(a[i],b[i])+R)]);return p};
export const both=s=>{const p=(x,y,z)=>s(x,y,z)||s(-1-x,y,z);const m=Math.max(Math.abs(s.b[0]),Math.abs(s.b[1]))+1;p.b=[-m,m,...s.b.slice(2)];return p};
export const and=(s,f)=>{const p=(x,y,z)=>s(x,y,z)&&f(x,y,z);p.b=s.b;return p};
const DIRS=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
// ray paths are identical for every face with the same normal, so walk them once
const rays=n=>DIRS.map(N=>{const T=N[0]?[0,1,0]:[1,0,0],B=[N[1]*T[2]-N[2]*T[1],N[2]*T[0]-N[0]*T[2],N[0]*T[1]-N[1]*T[0]];
  return Array.from({length:n},(_,i)=>{const u=(i+.5)/n,a=i*2.39996,r=Math.sqrt(u),h=Math.sqrt(1-u);const d=[0,1,2].map(k=>T[k]*Math.cos(a)*r+B[k]*Math.sin(a)*r+N[k]*h);
    const o=[.5+N[0]*.51,.5+N[1]*.51,.5+N[2]*.51],c=o.map(Math.floor),st=d.map(Math.sign),tm=d.map((v,k)=>v?((v>0?c[k]+1:c[k])-o[k])/v:1e9),td=d.map(v=>v?Math.abs(1/v):1e9),cells=[];
    for(let s=0;s<22;s++){cells.push(c[0]+c[1]*SY+c[2]*SW,c[1]);const k=tm[0]<tm[1]?(tm[0]<tm[2]?0:2):(tm[1]<tm[2]?1:2);if(tm[k]>14)break;c[k]+=st[k];tm[k]+=td[k]}
    const y=d[1],sky=y>=0?[.50+.62*y,.60+.50*y,.66+.42*y]:[.50+.2*y,.60+.14*y,.66+.1*y];
    sky[0]+=.30*Math.max(0,d[2]*.7+d[0]*.4);sky[1]+=.2*Math.max(0,d[2]*.7+d[0]*.4);sky[2]+=.12*Math.max(0,d[2]*.7);
    return{cells:Int32Array.from(cells),sky,down:y}})});
const RAYS={hi:rays(40),lo:rays(12)};
const scratch=new Int32Array(SZ*6);
export class Vox{
  constructor(){this.g=new Uint8Array(SZ);this.p=new Uint8Array(SZ);this.pal=[null];this.k=new Map();this.floor=true}
  color(c,o={}){const key=c+JSON.stringify(o);let i=this.k.get(key);if(!i){const q=new THREE.Color(c);i=this.pal.push({r:q.r,g:q.g,b:q.b,m:o.m||0,s:o.s??.62,e:o.e||0})-1;this.k.set(key,i)}return i}
  at(x,y,z){return this.g[id(x,y,z)]}
  set(x,y,z,c,part=0,o){const i=id(x,y,z);this.g[i]=typeof c==='number'?c:this.color(c,o);this.p[i]=part}
  // mode: 'over' (default) or 'air' (only empty cells)
  fill(s,c,part=0,o={}){const i=typeof c==='number'?c:this.color(c,o),b=s.b;for(let z=Math.max(-31,b[4]);z<=Math.min(31,b[5]);z++)for(let y=Math.max(-23,b[2]);y<=Math.min(70,b[3]);y++)for(let x=Math.max(-31,b[0]);x<=Math.min(31,b[1]);x++){const k=id(x,y,z);if((o.air&&this.g[k])||!s(x,y,z))continue;this.g[k]=i;this.p[k]=part}return i}
  cut(s,only){const b=s.b;for(let z=Math.max(-31,b[4]);z<=b[5];z++)for(let y=Math.max(-23,b[2]);y<=b[3];y++)for(let x=Math.max(-31,b[0]);x<=b[1];x++){const k=id(x,y,z);if(this.g[k]&&(!only||this.g[k]===only)&&s(x,y,z))this.g[k]=0}}
  // recolour the front-most voxel at x,y
  front(x,y,c,o){for(let z=16;z>-8;z--){const k=id(x,y,z);if(this.g[k]){this.g[k]=typeof c==='number'?c:this.color(c,o);return}}}
  mesh(parts,pivots,mat,q='hi',tol=0){
    const g=this.g,P=this.p,R=RAYS[q],F=[];const used=[];
    for(let i=0;i<SZ;i++)if(g[i]){const y=((i/SY|0)%NY)-OY;for(let n=0;n<6;n++){const D=DIRS[n],j=i+D[0]+D[1]*SY+D[2]*SW;if(g[j]&&P[j]===P[i])continue;
      let r=0,gg=0,b=0;for(const ry of R[n]){const c=ry.cells;let hit=0;for(let s=0;s<c.length;s+=2){if(this.floor&&y+c[s+1]<0){r+=.10;gg+=.20;b+=.22;hit=1;break}const h=g[i+c[s]];if(h){const p=this.pal[h],e=p.e*2.6+.34;r+=p.r*e;gg+=p.g*e;b+=p.b*e;hit=1;break}}
        if(!hit){r+=ry.sky[0];gg+=ry.sky[1];b+=ry.sky[2]}}
      const k=R[n].length,lo=P[i]>1&&P[i]<6?.3*k:.07*k;r=Math.max(r,lo);gg=Math.max(gg,lo);b=Math.max(b,lo);F.push([i,n,r/k,gg/k,b/k]);scratch[i*6+n]=F.length;used.push(i*6+n)}}
    const out=parts.map(()=>({pos:[],nor:[],col:[],gi:[],mt:[],ix:[]}));
    const seen=tol?new Uint8Array(F.length):null,like=(a,b)=>{const f=scratch[b],A=F[a];if(!f||seen[f-1])return 0;const B=F[f-1];return B[1]===A[1]&&g[B[0]]===g[A[0]]&&P[B[0]]===P[A[0]]&&Math.abs(A[2]+A[3]+A[4]-B[2]-B[3]-B[4])<tol?f:0};
    for(let fi=0;fi<F.length;fi++){const[i,n]=F[fi];if(tol&&seen[fi])continue;const pi=parts.indexOf(P[i]);if(pi<0)continue;const o=out[pi],pv=pivots[pi],N=DIRS[n],p=this.pal[g[i]];
      const x=i%NX-OX,y=(i/SY|0)%NY-OY,z=(i/SW|0)-OZ,T=N[0]?[0,1,0]:[1,0,0],B=[N[1]*T[2]-N[2]*T[1],N[2]*T[0]-N[0]*T[2],N[0]*T[1]-N[1]*T[0]];
      const base=o.pos.length/3,dt=T[0]+T[1]*SY+T[2]*SW,db=B[0]+B[1]*SY+B[2]*SW;const v=[];let lu=1,lv=1;if(tol){while(lu<40&&like(fi,(i+lu*dt)*6+n))lu++;grow:while(lv<60){for(let u=0;u<lu;u++)if(!like(fi,(i+u*dt+lv*db)*6+n))break grow;lv++}for(let a=0;a<lu;a++)for(let b=0;b<lv;b++)seen[scratch[(i+a*dt+b*db)*6+n]-1]=1}
      for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const ou=a>0?lu-1:0,ov=b>0?lv-1:0,I=i+ou*dt+ov*db;let c=0,R0=0,G0=0,B0=0;for(const q of[I,I+a*dt,I+b*db,I+a*dt+b*db]){const f=scratch[q*6+n];if(f&&P[q]===P[i]){const w=F[f-1];R0+=w[2];G0+=w[3];B0+=w[4];c++}}
        o.pos.push(x+.5+T[0]*ou+B[0]*ov+(N[0]+T[0]*a+B[0]*b)*.5-pv[0],y+.5+T[1]*ou+B[1]*ov+(N[1]+T[1]*a+B[1]*b)*.5-pv[1],z+.5+T[2]*ou+B[2]*ov+(N[2]+T[2]*a+B[2]*b)*.5-pv[2]);
        o.nor.push(...N);o.col.push(p.r,p.g,p.b);o.gi.push(R0/c,G0/c,B0/c);o.mt.push(p.m,p.s,p.e);v.push(R0+G0+B0)}
      if(v[0]+v[2]>v[1]+v[3])o.ix.push(base,base+1,base+2,base,base+2,base+3);else o.ix.push(base+1,base+2,base+3,base+1,base+3,base)}
    for(const u of used)scratch[u]=0;
    return out.map((o,k)=>{const G=new THREE.BufferGeometry(),f=(n,a,s)=>G.setAttribute(n,new THREE.Float32BufferAttribute(a,s));f('position',o.pos,3);f('normal',o.nor,3);f('color',o.col,3);f('gi',o.gi,3);f('mt',o.mt,3);G.setIndex(o.ix);const m=new THREE.Mesh(G,mat);m.castShadow=m.receiveShadow=true;m.position.set(...pivots[k]);return m})}
}
