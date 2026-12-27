// Every sound effect is modelled here with maths: struck stone, metal, wood, glass, breath, water and fire. No audio files.
export const SR=44100;
/* the worker thread has no AudioBuffer, so a plain stand-in carries the samples home */
const AudioBuffer=globalThis.AudioBuffer||class{constructor(o){this.length=o.length;this.c=Array.from({length:o.numberOfChannels},()=>new Float32Array(o.length))}getChannelData(i){return this.c[i]}get numberOfChannels(){return this.c.length}};
const TAU=Math.PI*2;
let sd=9301;export const rn=()=>(sd=(sd*48271)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rn(),seed=s=>{sd=s*7919%2147483647+1};
export const mk=(d,f,ch=1)=>{const n=Math.ceil(d*SR),b=new AudioBuffer({length:n,sampleRate:SR,numberOfChannels:ch});for(let c=0;c<ch;c++)f(b.getChannelData(c),n,c);return b};
const norm=(a,p=.9)=>{let m=0;for(let i=0;i<a.length;i++)if(!Number.isFinite(a[i])){globalThis.BAD=(globalThis.BAD||0)+1;a[i]=0}for(let i=0;i<a.length;i++){const v=Math.abs(a[i]);if(v>m)m=v}if(m)for(let i=0;i<a.length;i++)a[i]*=p/m;const k=Math.min(400,a.length>>2);for(let i=0;i<k;i++)a[a.length-1-i]*=i/k;return a};
const val=(v,u)=>typeof v==='function'?v(u):v;
/* envelope: attack and decay in seconds */
const env=(at,de)=>t=>t<at?t/at:Math.exp(-(t-at)/de);
/* filtered noise. type 0 low, 1 band, 2 high; f, g may be functions of progress 0..1 */
export const noise=(a,t0,d,{f=1000,q=1,type=1,g=.5,e=env(.004,d/4)}={})=>{const s=t0*SR|0,n=Math.min(d*SR|0,a.length-s);let lo=0,ba=0,F=0;const D=1/q,FM=.92*(Math.sqrt(D*D+8)-D)/2;for(let i=0;i<n;i++){if(!(i&15))F=Math.min(FM,2*Math.sin(Math.PI*Math.min(.16,val(f,i/n)/SR)));const x=rn()*2-1;lo+=F*ba;const hi=x-lo-D*ba;ba+=F*hi;const y=type===0?lo:type===1?ba*D:hi;a[s+i]+=y*val(g,i/n)*e(i/SR)}};
/* struck object: a set of ringing modes [frequency, level, decay] */
export const modal=(a,t0,m,g=.5,at=.0006)=>{const s=t0*SR|0;for(const[f,l,d]of m){if(f>18000)continue;const w=TAU*f/SR,c=2*Math.cos(w),n=Math.min(a.length-s,d*7*SR|0),k=Math.exp(-1/(d*SR)),A=at*SR;let y1=Math.sin(-w),y2=Math.sin(-2*w),e=g*l;for(let i=0;i<n;i++){const y=c*y1-y2;y2=y1;y1=y;a[s+i]+=y*e*(i<A?i/A:1);e*=k}}};
/* gliding tone; shape 0 sine, 1 triangle, 2 soft saw */
export const tone=(a,t0,d,f,{g=.5,e=env(.004,d/4),shape=0,vib=0,vr=6}={})=>{const s=t0*SR|0,n=Math.min(d*SR|0,a.length-s);let p=0;for(let i=0;i<n;i++){const u=i/n,t=i/SR;p+=val(f,u)*(1+vib*Math.sin(TAU*vr*t))/SR;p-=p|0;const y=shape===0?Math.sin(TAU*p):shape===1?1-4*Math.abs(p-.5):Math.sin(TAU*p)+.5*Math.sin(TAU*2*p)+.33*Math.sin(TAU*3*p)+.22*Math.sin(TAU*4*p)+.15*Math.sin(TAU*5*p);a[s+i]+=y*val(g,u)*e(t)}};
/* plucked string */
export const pluck=(a,t0,f,d,{g=.6,bright=.5,damp=.996,pos=.18}={})=>{const s=t0*SR|0,N=SR/f,S=.5+.5*(1-bright)*.5,L=Math.floor(N-S*.5-.1),fr=N-S*.5-L,b=new Float32Array(L+2);let l=0;for(let i=0;i<L;i++){const x=rn()*2-1;l+=(x-l)*(.12+.85*bright);b[i]=l}const c=Float32Array.from(b),pp=Math.max(1,L*pos|0);for(let i=0;i<L;i++)b[i]=c[i]-c[(i+pp)%L];let p=0,z=0,ap=0,ax=0;const n=Math.min(d*SR|0,a.length-s),al=(1-fr)/(1+fr);for(let i=0;i<n;i++){const x=b[p];const y=(x*(1-S*.5)+z*S*.5)*damp;z=x;const o=al*y+ax-al*ap;ax=y;ap=o;b[p]=o;p=p+1>=L?0:p+1;a[s+i]+=x*g}};
/* throat: buzzing source through vowel resonances */
export const vox=(a,t0,d,f0,fm,{g=.5,e=env(.05,d),air=.05}={})=>{const s=t0*SR|0,n=Math.min(d*SR|0,a.length-s),st=fm.map(()=>[0,0]);let p=0;for(let i=0;i<n;i++){const u=i/n;p+=val(f0,u)*(1+.008*Math.sin(i/SR*34))/SR;p-=p|0;const x=(p<.4?Math.sin(p/.4*Math.PI)**2:0)*2-.6+(rn()*2-1)*air;let y=0;fm.forEach(([f,q,l],k)=>{const F=2*Math.sin(Math.PI*Math.min(.16,val(f,u)/SR)),z=st[k];z[0]+=F*z[1];z[1]+=F*(x-z[0]-z[1]/q);y+=z[1]/q*l});a[s+i]+=y*g*e(i/SR)}};
const grains=(a,t0,d,n,f,sh=1)=>{for(let i=0;i<n;i++)f(t0+d*Math.pow(rn(),sh),rn())};
const STONE=f=>[[f,1,.03],[f*1.72,.7,.022],[f*2.61,.5,.016],[f*4.1,.35,.01]],METAL=(f,d=.4)=>[[f,1,d],[f*1.483,.7,d*.8],[f*2.17,.8,d*.65],[f*2.94,.5,d*.5],[f*4.16,.4,d*.35],[f*5.43,.3,d*.2]],WOOD=f=>[[f,1,.045],[f*2.42,.5,.025],[f*4.3,.25,.012]],GLASS=(f,d=.5)=>[[f,1,d],[f*2.32,.45,d*.6],[f*4.25,.25,d*.35],[f*6.63,.12,d*.2]],BELL=(f,d=2.6)=>[[f*.5,.5,d*1.2],[f,.9,d],[f*1.19,.7,d*.8],[f*1.5,.35,d*.6],[f*2,.9,d*.6],[f*2.52,.35,d*.4],[f*3.01,.4,d*.32],[f*4.1,.28,d*.2],[f*5.4,.2,d*.12]];
/* a loop without a seam */
const loop=(d,f,ch=2)=>{const x=.8,r=mk(d+x,f,ch),o=new AudioBuffer({length:d*SR|0,sampleRate:SR,numberOfChannels:ch}),X=x*SR|0;for(let c=0;c<ch;c++){const s=r.getChannelData(c),q=o.getChannelData(c);for(let i=0;i<q.length;i++)q[i]=i<X?s[i]*Math.sqrt(i/X)+s[q.length+i]*Math.sqrt(1-i/X):s[i];norm(q,.8);const k=0;for(let i=0;i<k;i++)q[i]*=1}return o};
const N=(d,f,p)=>()=>mk(d,a=>{f(a);norm(a,p)});
/* name -> [variations, maker] */
export const BANK={
 bow:[3,N(.55,a=>{pluck(a,0,rr(92,112),.4,{g:1,bright:.9,damp:.96,pos:.4});noise(a,.01,.28,{f:u=>5200-3600*u,q:1.4,g:.5,e:env(.01,.07)});modal(a,0,WOOD(420),.35)})],
 torch:[2,N(1,a=>{noise(a,0,.9,{f:u=>260+900*Math.sin(u*3.14),q:.8,g:u=>.9*(1+.4*Math.sin(u*70)),e:t=>Math.sin(Math.min(1,t/.9)*3.14)**.7});noise(a,0,.8,{f:90,type:0,q:1,g:2.4,e:env(.08,.2)});grains(a,.05,.7,26,t=>noise(a,t,.012,{f:rr(2000,6000),q:3,g:.7,e:env(.0005,.003)}))})],
 hook:[2,N(.9,a=>{noise(a,0,.4,{f:u=>1400+1800*u,q:2,g:.45,e:env(.05,.12)});for(let i=0;i<16;i++)modal(a,i*.032+rr(0,.008),METAL(rr(1700,2600),.035),.16);modal(a,0,METAL(880,.12),.3)})],
 hooked:[2,N(.7,a=>{modal(a,0,METAL(rr(620,700),.22),.6);noise(a,0,.1,{f:2400,g:.5,e:env(.001,.02)})})],
 swing:[2,N(.5,a=>noise(a,0,.42,{f:u=>300+900*Math.sin(u*3),q:1.3,g:1,e:t=>Math.sin(Math.min(1,t/.42)*3.14)**2}))],
 slam:[3,N(1.1,a=>{tone(a,0,.5,u=>95-58*u,{g:1.3,e:env(.002,.13)});noise(a,0,.3,{f:500,type:0,g:1.2,e:env(.001,.05)});modal(a,0,METAL(rr(300,340),.28),.22);grains(a,.02,.35,14,t=>modal(a,t,STONE(rr(500,1500)),.16),2)})],
 guard:[1,N(1.6,a=>{modal(a,0,METAL(210,.7),.4);noise(a,0,.12,{f:1800,g:.5,e:env(.001,.02)});[330,495,660,990].forEach((f,i)=>tone(a,.04*i,1.5,f,{g:.16,e:env(.12,.4),vib:.004}))})],
 block:[2,N(.8,a=>{modal(a,0,METAL(rr(480,540),.32),.6);tone(a,0,.6,990,{g:.2,e:env(.01,.15)})})],
 bell:[2,N(4.4,a=>{const f=rr(612,622);modal(a,0,BELL(f,1.5),.42);modal(a,.12,BELL(f*1.003,1.2),.2);noise(a,0,.03,{f:4000,g:.4,e:env(.0005,.006)})})],
 hit:[4,N(.32,a=>{tone(a,0,.2,u=>rr(170,210)*(1-u*.6),{g:1,e:env(.001,.04)});noise(a,0,.12,{f:rr(700,1200),q:.9,g:.9,e:env(.001,.022)})})],
 clank:[3,N(.5,a=>{modal(a,0,METAL(rr(1100,1500),.12),.5);modal(a,0,STONE(rr(500,700)),.5)})],
 crack:[3,N(1.1,a=>{noise(a,0,.2,{f:900,type:0,g:1.6,e:env(.001,.04)});tone(a,0,.3,u=>110-50*u,{g:.8,e:env(.001,.07)});grains(a,0,.7,34,(t,r)=>modal(a,t,STONE(rr(380,2100)),.32*(1.1-t)),2.4)})],
 pot:[4,N(1,a=>{noise(a,0,.05,{f:3000,g:.8,e:env(.0005,.01)});modal(a,0,GLASS(rr(700,900),.09),.6);grains(a,.005,.55,26,t=>modal(a,t,GLASS(rr(1300,4300),rr(.02,.09)),.2*(1-t)),2)})],
 gem:[1,N(1.2,a=>{modal(a,0,GLASS(1318.5,.42),.5);modal(a,.055,GLASS(1975.5,.5),.42);tone(a,0,.05,3000,{g:.05})})],
 heart:[1,N(1.6,a=>{[659,831,988,1319].forEach((f,i)=>{modal(a,i*.075,GLASS(f,.45),.32);tone(a,i*.075,1,f/2,{g:.13,e:env(.03,.25)})})})],
 step:[6,N(.2,a=>{noise(a,0,.09,{f:rr(260,380),type:0,g:1.2,e:env(.002,.018)});noise(a,rr(.01,.03),.08,{f:rr(1600,2800),q:.8,g:.16,e:env(.008,.016)});modal(a,0,STONE(rr(300,420)),.14)})],
 wet:[4,N(.32,a=>{noise(a,0,.16,{f:u=>700+1700*u,q:1.1,g:.7,e:env(.008,.04)});for(let i=0;i<4;i++){const f=rr(500,1100);tone(a,rr(.02,.14),.05,u=>f*(1+u),{g:.16,e:env(.003,.012)})}})],
 metal:[4,N(.22,a=>modal(a,0,METAL(rr(2100,3100),.03),.6))],
 push:[3,N(.5,a=>{noise(a,0,.42,{f:u=>240+120*Math.sin(u*31),q:.7,g:u=>1.2+.7*Math.sin(u*90),e:t=>Math.sin(Math.min(1,t/.42)*3.14)**.6});grains(a,0,.38,18,t=>modal(a,t,STONE(rr(300,900)),.14));tone(a,.34,.16,u=>90-30*u,{g:.8,e:env(.002,.04)})})],
 door:[2,N(2.1,a=>{noise(a,0,1.25,{f:u=>150+80*Math.sin(u*40),type:0,q:1.2,g:u=>2+1.1*Math.sin(u*120),e:t=>Math.min(1,t/.12)*Math.min(1,Math.max(0,1.25-t)/.1)});grains(a,.02,1.2,54,t=>modal(a,t,STONE(rr(260,1000)),.17));tone(a,0,1.2,u=>44+6*Math.sin(u*60),{g:.55,e:t=>Math.min(1,t/.1)});tone(a,1.2,.7,u=>78-44*u,{g:1.7,e:env(.002,.16)});noise(a,1.2,.3,{f:420,type:0,g:1.6,e:env(.001,.05)});grains(a,1.25,.6,12,t=>modal(a,t,STONE(rr(600,1700)),.12),2)})],
 gate:[1,N(2,a=>{for(let i=0;i<34;i++)modal(a,i*.036+rr(0,.012),METAL(rr(420,900),.07),.22);noise(a,0,1.2,{f:300,type:0,g:1,e:t=>Math.min(1,t/.1)});modal(a,1.26,METAL(190,.5),.9);tone(a,1.26,.4,u=>90-40*u,{g:1,e:env(.002,.1)})})],
 boom:[2,N(1.8,a=>{tone(a,0,1.3,u=>74-46*u,{g:1.6,e:env(.003,.34)});noise(a,0,.7,{f:u=>620-500*u,type:0,g:1.6,e:env(.002,.12)});grains(a,.03,.9,22,t=>modal(a,t,STONE(rr(200,900)),.13),2)})],
 creak:[1,N(1.5,a=>{let t=.02;for(let i=0;i<44;i++){t+=.034-.022*Math.sin(i/44*3.14);modal(a,t,WOOD(rr(330,380)*(1+i*.008)),.32)}noise(a,.95,.5,{f:u=>1400+4000*u,q:2,g:.16,e:env(.2,.12)});[880,1109,1319,1760].forEach((f,i)=>modal(a,.8+i*.06,GLASS(f,.4),.12))})],
 glint:[1,N(1.5,a=>{modal(a,0,GLASS(2093,.5),.3);modal(a,.09,GLASS(3136,.6),.28);modal(a,.2,GLASS(4186,.4),.14)})],
 poof:[2,N(.6,a=>{noise(a,0,.5,{f:u=>500+1700*u,q:.7,g:1,e:env(.03,.1)});[988,1319,1760].forEach((f,i)=>modal(a,.04+i*.04,GLASS(f,.12),.12))})],
 fall:[1,N(1.1,a=>{tone(a,0,1,u=>720*Math.pow(.18,u),{g:.35,e:t=>Math.min(1,t/.03)*Math.max(0,1-t),vib:.02,vr:9});noise(a,0,1,{f:u=>2000-1500*u,q:1.2,g:.6,e:t=>Math.min(1,t/.3)*Math.max(0,1-t)})})],
 fossil:[1,N(1.6,a=>{grains(a,0,.9,60,t=>modal(a,t,STONE(rr(700,3200)*(1.3-t)),.18));tone(a,0,1.3,u=>150-90*u,{g:.6,e:env(.2,.4)});modal(a,.95,STONE(220),1);tone(a,.95,.5,u=>85-40*u,{g:1.1,e:env(.002,.1)})})],
 thaw:[1,N(1.6,a=>{grains(a,0,.35,20,t=>modal(a,t,STONE(rr(900,2600)),.2));[523,659,784,1047,1319].forEach((f,i)=>modal(a,.18+i*.06,GLASS(f,.4),.24))})],
 hurt:[3,N(.4,a=>{tone(a,0,.25,u=>330*(1-u*.45),{g:.5,shape:1,e:env(.003,.06)});noise(a,0,.14,{f:900,g:.8,e:env(.001,.03)});tone(a,0,.2,u=>140-60*u,{g:.8,e:env(.001,.05)})})],
 umm:[5,N(.75,a=>{const f=rr(98,150);vox(a,0,.62,u=>f*(1.06-.16*u+.05*Math.sin(u*9)),[[250,5,1.4],[u=>950-250*u,7,.35],[2100,8,.10]],{g:1,e:t=>Math.min(1,t/.06)*Math.min(1,Math.max(0,.62-t)/.16)})})],
 squish:[4,N(.35,a=>{noise(a,0,.2,{f:u=>500+900*Math.sin(u*3),q:2.6,g:1,e:env(.01,.05)});tone(a,.02,.16,u=>150+220*u,{g:.5,e:env(.006,.04)})})],
 pop:[3,N(.6,a=>{noise(a,0,.3,{f:u=>1800-1300*u,q:1.4,g:1.2,e:env(.001,.05)});tone(a,0,.2,u=>260+500*u,{g:.8,e:env(.001,.04)});for(let i=0;i<6;i++){const f=rr(500,1500);tone(a,rr(.05,.35),.06,u=>f*(1+u*.7),{g:.18,e:env(.003,.015)})}})],
 squeak:[3,N(.4,a=>{for(let i=0;i<3;i++)tone(a,i*.09+rr(0,.02),.08,u=>rr(4800,5000)-1700*u,{g:.5,e:env(.004,.02),shape:1})})],
 flap:[3,N(.2,a=>noise(a,0,.14,{f:rr(300,420),q:.9,g:1,e:t=>Math.sin(Math.min(1,t/.14)*3.14)**2}))],
 ghost:[3,N(2.4,a=>{const f=rr(210,270);vox(a,0,2.3,u=>f*(1+.35*Math.sin(u*3.1)),[[u=>380+240*u,9,1],[u=>900+200*Math.sin(u*6),11,.5],[2600,9,.12]],{g:.8,air:.5,e:t=>Math.sin(Math.min(1,t/2.3)*3.14)**1.5})})],
 burn:[1,N(1.2,a=>{noise(a,0,1,{f:u=>3200-2200*u,q:.8,g:1,e:env(.01,.22)});vox(a,0,.8,u=>420-260*u,[[700,6,1],[1300,7,.6]],{g:.5,air:.6,e:env(.02,.2)})})],
 skitter:[3,N(.4,a=>{for(let i=0;i<9;i++)modal(a,i*.036+rr(0,.01),WOOD(rr(900,1500)),.35)})],
 hiss:[3,N(1.7,a=>{noise(a,0,1.6,{f:u=>6200-1500*Math.sin(u*3),q:1.1,type:1,g:u=>.9*(1+.3*Math.sin(u*160)),e:t=>Math.min(1,t/.18)*Math.min(1,Math.max(0,1.6-t)/.7)});vox(a,0,1.4,u=>62-14*u,[[300,4,1],[640,5,.5]],{g:.35,air:.3,e:env(.2,.5)})})],
 roar:[2,N(2.2,a=>{vox(a,0,2,u=>78+60*Math.sin(u*2.6),[[u=>420+400*Math.sin(u*3),3.5,1.2],[1150,4,.8],[2500,4,.4]],{g:1,air:.9,e:t=>Math.min(1,t/.07)*Math.exp(-Math.max(0,t-.5)/.5)});noise(a,0,1.8,{f:u=>3600-2400*u,q:.8,g:.55,e:env(.05,.5)});tone(a,0,1.4,u=>64-26*u,{g:.8,e:env(.02,.4)})})],
 ink:[3,N(.35,a=>{noise(a,0,.2,{f:u=>400+500*u,q:3,g:1,e:env(.004,.05)});tone(a,0,.14,u=>240-120*u,{g:.8,e:env(.003,.04)})})],
 spikes:[2,N(.45,a=>{noise(a,0,.14,{f:u=>2200+3800*u,q:3,g:.8,e:env(.01,.04)});modal(a,.02,METAL(rr(1500,1700),.1),.4)})],
 turn:[2,N(1,a=>{noise(a,0,.3,{f:700,q:1.6,g:u=>.7+.5*Math.sin(u*80),e:env(.03,.1)});modal(a,.24,GLASS(1568,.35),.3)})],
 crystal:[3,N(2.4,a=>{[1047,1319,1568,2093].forEach((f,i)=>modal(a,i*.05,GLASS(f*rr(.998,1.002),.8),.24));tone(a,0,2,523,{g:.12,e:env(.2,.5)})})],
 ok:[1,N(1.8,a=>{[587,740,880,1175].forEach((f,i)=>{modal(a,i*.08,GLASS(f,.55),.32);pluck(a,i*.08,f/2,1.2,{g:.25,bright:.5})})})],
 no:[1,N(1.6,a=>{modal(a,0,METAL(118,.6),.7);tone(a,0,1.1,u=>139-6*u,{g:.35,shape:2,e:env(.03,.3)});tone(a,0,1.1,u=>98-4*u,{g:.45,shape:2,e:env(.03,.3)});modal(a,.02,STONE(300),.6)})],
 call:[1,N(.35,a=>{modal(a,0,WOOD(740),.5);modal(a,.08,WOOD(988),.5)})],
 page:[2,N(.6,a=>{noise(a,0,.4,{f:u=>1800+2600*Math.sin(u*3),q:.9,g:u=>.8+.6*Math.sin(u*120),e:t=>Math.sin(Math.min(1,t/.4)*3.14)});noise(a,.38,.1,{f:1200,g:.6,e:env(.002,.02)})})],
 click:[2,N(.12,a=>modal(a,0,WOOD(rr(820,900)),.6))],
 stone:[2,N(2,a=>{tone(a,0,1.8,u=>96+10*Math.sin(u*20),{g:.8,shape:2,e:env(.08,.5)});modal(a,0,METAL(196,.8),.4);grains(a,0,.6,10,t=>modal(a,t,STONE(rr(300,700)),.2))})],
 speak:[3,N(.5,a=>{const f=rr(70,90);for(let i=0;i<3;i++)vox(a,i*.13,.12,f*rr(.9,1.15),[[rr(350,700),5,1],[rr(900,1500),6,.6]],{g:.8,air:.2,e:t=>Math.sin(Math.min(1,t/.12)*3.14)})})],
 slab:[1,N(1.3,a=>{modal(a,0,GLASS(784,.5),.4);tone(a,0,1.1,392,{g:.25,e:env(.02,.3)});modal(a,0,STONE(240),.6)})],
 plank:[1,N(1.3,a=>{for(let i=0;i<5;i++){modal(a,i*.13,WOOD(rr(180,260)),.8);noise(a,i*.13,.05,{f:900,g:.4,e:env(.001,.01)})}})],
 drain:[1,N(4,a=>{noise(a,0,3.9,{f:u=>1500-1100*u,q:.7,g:1,e:t=>Math.min(1,t/.4)*Math.max(0,1-t/3.9)});for(let i=0;i<70;i++){const f=rr(240,800),t=3.6*Math.pow(rn(),.6);tone(a,t,.09,u=>f*(1+u*.9),{g:.26,e:env(.006,.02)})}tone(a,0,3,u=>60-20*u,{g:.8,e:env(.3,1)})})],
 drip:[5,N(.4,a=>{const f=rr(700,1500);tone(a,0,.07,u=>f*(1+.9*u*u),{g:.7,e:env(.002,.016)});tone(a,.05,.06,u=>f*1.4*(1+u*.6),{g:.25,e:env(.003,.014)})})],
 bigbell:[2,N(2.6,a=>{const f=rr(212,220);modal(a,0,[[f*.5,.5,1.1],[f,.9,.9],[f*1.19,.55,.7],[f*1.5,.4,.6],[f*2,.5,.45],[f*2.67,.25,.3],[f*3.01,.2,.22]],.8);noise(a,0,.03,{f:1800,g:.5,e:env(.0005,.008)})})],
 splash:[4,N(.9,a=>{noise(a,0,.8,{f:u=>2600-1700*u,q:.7,g:1,e:env(.008,.16)});noise(a,0,.5,{f:500,type:0,g:1.2,e:env(.004,.08)});for(let i=0;i<9;i++){const f=rr(500,1500);tone(a,.1+rn()*.5,.06,u=>f*(1+u*.8),{g:.16,e:env(.003,.014)})}})],
 surge:[2,N(3.4,a=>{noise(a,0,3.3,{f:u=>260+1500*Math.sin(Math.min(1,u*1.25)*2.6),q:.6,g:1,e:t=>Math.min(1,t/.9)**1.6*Math.exp(-Math.max(0,t-1.1)/.7)});noise(a,0,3.2,{f:120,type:0,g:2.2,e:t=>Math.min(1,t/.7)*Math.exp(-Math.max(0,t-1)/.8)});noise(a,.9,1.8,{f:5200,type:2,g:.35,e:env(.12,.4)})})],
 bubble:[4,N(.7,a=>{for(let i=0;i<9;i++){const f=rr(300,900);tone(a,rn()*.5,.09,u=>f*(1+u*1.2),{g:.3,e:env(.006,.022)})}})],
 zap:[3,N(.5,a=>{for(let i=0;i<14;i++){const t=rn()*.34;noise(a,t,.03,{f:rr(2500,7000),q:2,g:.8,e:env(.0005,.006)})}tone(a,0,.42,u=>rr(118,122)*(1+.02*Math.sin(u*90)),{g:.5,shape:2,e:t=>Math.min(1,t/.01)*Math.exp(-t/.13)})})],
 puff:[2,N(.6,a=>{noise(a,0,.5,{f:u=>500+1900*u,q:2.4,g:.9,e:t=>Math.sin(Math.min(1,t/.5)*3.14)});tone(a,0,.4,u=>150+260*u,{g:.5,e:t=>Math.sin(Math.min(1,t/.4)*3.14)})})],
 snap:[3,N(.35,a=>{modal(a,0,WOOD(rr(620,760)),1);modal(a,.035,WOOD(rr(820,940)),.6);noise(a,0,.02,{f:4200,g:.6,e:env(.0004,.004)})})],
 dig:[3,N(.5,a=>{noise(a,0,.3,{f:u=>1500-900*u,q:.8,g:1,e:env(.004,.05)});grains(a,.03,.3,16,t=>noise(a,t,.012,{f:rr(1800,4200),q:2,g:.3,e:env(.0005,.004)}));tone(a,0,.2,u=>120-50*u,{g:.6,e:env(.002,.05)})})],
 place:[2,N(.5,a=>{modal(a,0,WOOD(rr(300,340)),.9);noise(a,0,.08,{f:700,type:0,g:.8,e:env(.001,.02)})})],
 pebble:[4,N(1,a=>{let t=0;for(let i=0;i<7;i++){modal(a,t,STONE(rr(900,1700)),.5*Math.pow(.72,i));t+=.19*Math.pow(.76,i)+rr(0,.03)}})],
 chain:[3,N(1.3,a=>grains(a,0,1.1,16,t=>modal(a,t,METAL(rr(900,1900),.09),.24)))],
 groan:[3,N(3.4,a=>{const f=rr(38,52);tone(a,0,3.2,u=>f*(1+.12*Math.sin(u*5)),{g:.8,shape:2,e:t=>Math.sin(Math.min(1,t/3.2)*3.14)});noise(a,0,3.2,{f:u=>130+70*Math.sin(u*7),q:4,g:1,e:t=>Math.sin(Math.min(1,t/3.2)*3.14)})})],
 whisper:[5,N(1.6,a=>{let t=.02;for(let i=0;i<6;i++){const d=rr(.09,.24);noise(a,t,d,{f:rr(900,2600),q:2.4,g:rr(.5,1),e:x=>Math.sin(Math.min(1,x/d)*3.14)});noise(a,t,d,{f:rr(3500,6500),q:1.5,g:rr(.1,.5),e:x=>Math.sin(Math.min(1,x/d)*3.14)});t+=d+rr(0,.06)}})],
 swell:[1,N(2.6,a=>{noise(a,0,2.5,{f:u=>3000+4500*u,type:1,q:.6,g:1,e:t=>t<1.45?Math.pow(t/1.45,2.4):Math.exp(-(t-1.45)/.35)});modal(a,1.44,METAL(410,.7),.3)})],
 beat:[1,N(.8,a=>{tone(a,0,.25,u=>62-20*u,{g:1,e:env(.006,.06)});tone(a,.24,.25,u=>52-16*u,{g:.7,e:env(.006,.06)})})]};
export const LOOPS={
 fire:()=>loop(5,(a)=>{noise(a,0,5.8,{f:u=>210+70*Math.sin(u*47),type:0,g:u=>1+.4*Math.sin(u*83)+.3*Math.sin(u*151),e:()=>1});noise(a,0,5.8,{f:900,q:.6,g:.13,e:()=>1});grains(a,0,5.7,110,(t,r)=>noise(a,t,.02,{f:rr(1200,5200),q:rr(1,5),g:r*r*2.4,e:env(.0004,rr(.001,.005))}))}),
 water:()=>loop(6,(a)=>{noise(a,0,6.8,{f:u=>620+160*Math.sin(u*38),q:.6,g:.7,e:()=>1});noise(a,0,6.8,{f:2600,q:.7,g:.22,e:()=>1});for(let i=0;i<150;i++){const f=rr(320,1300);tone(a,rr(0,6.7),rr(.03,.08),u=>f*(1+u*.8),{g:rr(.05,.3),e:env(.005,.015)})}}),
 wind:()=>loop(9,(a,n,c)=>{const p=c*1.7;noise(a,0,9.8,{f:u=>260+190*Math.sin(u*15+p)+70*Math.sin(u*41),q:3,g:u=>.8+.6*Math.sin(u*11+p),e:()=>1});noise(a,0,9.8,{f:u=>720+240*Math.sin(u*19+p),q:7,g:u=>.25+.22*Math.sin(u*23+p),e:()=>1})}),
 abyss:()=>loop(8,(a,n,c)=>{noise(a,0,8.8,{f:u=>85+25*Math.sin(u*20+c),type:0,q:1.4,g:1.4,e:()=>1});tone(a,0,8.8,55,{g:.12,e:()=>1});noise(a,0,8.8,{f:u=>400+120*Math.sin(u*13+c),q:9,g:.3,e:()=>1})}),
 roll:()=>loop(3,a=>{noise(a,0,3.8,{f:140,type:0,q:1,g:u=>1.4+.8*Math.sin(u*3.8*TAU*2.6),e:()=>1});grains(a,0,3.7,70,t=>modal(a,t,STONE(rr(200,700)),.28))},1),
 beam:()=>loop(4,(a,n,c)=>{[220,330,440,660.7,881].forEach((f,i)=>{const F=Math.round((f+c*.5)*4)/4;tone(a,0,4.8,F,{g:u=>[.4,.3,.3,.14,.1][i]*(1+.4*Math.sin(u*4.8*TAU*(i+1)*.5)),e:()=>1})})}),
 slither:()=>loop(3,a=>{noise(a,0,3.8,{f:1500,q:.8,g:u=>.6+.6*Math.sin(u*3.8*TAU*3),e:()=>1});noise(a,0,3.8,{f:200,type:0,g:.8,e:()=>1})},1)};
/* room echo: early reflections, then a tail that darkens */
export const echo=(d,dark,pre=.012,wide=1)=>{const b=mk(d,(a,n,c)=>{let l=0;for(let i=0;i<n;i++){const t=i/SR,x=rn()*2-1,k=Math.min(1,(.9-.72*Math.min(1,t/d*1.6))*dark);l+=(x-l)*k;a[i]=t<pre?0:l*Math.exp(-t*6.2/d)*(t<pre+.03?(t-pre)/.03:1)}for(let i=0;i<14;i++){const t=pre+Math.pow(rn(),1.4)*.09*wide,s=t*SR|0,g=(rn()<.5?-1:1)*.9*Math.exp(-t*14);for(let j=0;j<24;j++)if(s+j<n)a[s+j]+=g*(1-j/24)*(rn()*.6+.4)}},2);let e=0;for(let c=0;c<2;c++){const a=b.getChannelData(c);for(let i=0;i<a.length;i++)e+=a[i]*a[i]}const k=1/Math.sqrt(e/2);for(let c=0;c<2;c++){const a=b.getChannelData(c);for(let i=0;i<a.length;i++)a[i]*=k}return b};
