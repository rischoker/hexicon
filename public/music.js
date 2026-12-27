// The Hexicon score. One idea of six notes (1 5 4 2 3 6), one for each hero, hides in every zone.
import {SR,mk,pluck,modal,noise,tone,rn,seed} from './sfx.js';
const hz=m=>440*Math.pow(2,(m-69)/12),off=async(d,f)=>{const c=new OfflineAudioContext(2,d*SR|0,SR);f(c);return c.startRendering()};
const nrm=(b,p)=>{let m=0;for(let c=0;c<b.numberOfChannels;c++)for(const v of b.getChannelData(c))if(!Number.isFinite(v))globalThis.BAD=1e9;else if(Math.abs(v)>m)m=Math.abs(v);for(let c=0;c<b.numberOfChannels;c++){const a=b.getChannelData(c);for(let i=0;i<a.length;i++)a[i]*=p/(m||1)}return b};
/* sustained sound that can loop for ever: the end melts into the beginning */
const seam=(b,s=1.2,e=4.4,x=.9)=>{const S=s*SR|0,E=e*SR|0,X=x*SR|0;for(let c=0;c<b.numberOfChannels;c++){const a=b.getChannelData(c);for(let i=0;i<X;i++){const u=i/X;a[E-X+i]=a[E-X+i]*Math.sqrt(1-u)+a[S-X+i]*Math.sqrt(u)}}b.L=[s,e];return b};
const pan=(c,p)=>{const n=c.createStereoPanner();n.pan.value=p;return n},osc=(c,t,f,d=0)=>{const o=c.createOscillator();o.type=t;o.frequency.value=f;o.detune.value=d;o.start();return o},gn=(c,v)=>{const g=c.createGain();g.gain.value=v;return g},bq=(c,t,f,q=.7)=>{const b=c.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;return b};
const lfo=(c,p,r,d)=>{const o=osc(c,'sine',r),g=gn(c,d);o.connect(g).connect(p)};
const breath=c=>{const b=c.createBufferSource();b.buffer=mk(4.6,a=>{for(let i=0;i<a.length;i++)a[i]=rn()*2-1});b.start();return b};
const SUS={
 strings:[[38,47,56,65,74],(c,f)=>{const lp=bq(c,'lowpass',Math.min(4200,900+f*3.2),.4),hp=bq(c,'highpass',f*.7,.5);lp.connect(hp).connect(c.destination);for(let i=0;i<7;i++){const o=osc(c,'sawtooth',f,(i-3)*5.5+rn()*3),p=pan(c,(i-3)/3.4);lfo(c,o.detune,4.6+rn()*1.3,5+rn()*4);o.connect(gn(c,.12)).connect(p).connect(lp)}}],
 choir:[[45,54,63,72],(c,f)=>{const out=gn(c,1);out.connect(c.destination);const F=[[620,7,1],[1040,8,.62],[2550,9,.22],[3300,10,.13]];for(let i=0;i<8;i++){const o=osc(c,'sawtooth',f,(i-3.5)*5+rn()*4-2),p=pan(c,(i-3.5)/4);lfo(c,o.detune,4.4+rn()*1.6,11+rn()*8);lfo(c,o.detune,.3+rn()*.4,7);const g=gn(c,.16);o.connect(g);for(const[a,q,l]of F){const b=bq(c,'bandpass',a*(.95+rn()*.1),q);g.connect(b);b.connect(gn(c,l)).connect(p)}g.connect(bq(c,'lowpass',f*1.6,.5)).connect(gn(c,.34)).connect(p);p.connect(out)}const n=breath(c),h=bq(c,'bandpass',2200,1.1);n.connect(h).connect(gn(c,.012)).connect(out)}],
 flute:[[62,70,78,86],(c,f)=>{const o=[1,.32,.12,.05].map((l,i)=>{const x=osc(c,'sine',f*(i+1));lfo(c,x.detune,5.1,9);x.connect(gn(c,l)).connect(c.destination);return x});const n=breath(c);const b=bq(c,'bandpass',f*2,2.4);n.connect(b).connect(gn(c,.10)).connect(c.destination)}],
 reed:[[50,58,66,74],(c,f)=>{const o=osc(c,'sawtooth',f),p=osc(c,'square',f,4);lfo(c,o.detune,5.3,14);lfo(c,p.detune,5.3,14);const m=gn(c,.3);o.connect(m);p.connect(gn(c,.7)).connect(m);for(const[a,q,l]of[[460,3,1],[1150,5,.55],[2600,6,.14]]){const b=bq(c,'bandpass',a,q);m.connect(b);b.connect(gn(c,l)).connect(c.destination)}m.connect(bq(c,'lowpass',f*1.3,.6)).connect(gn(c,.45)).connect(c.destination);const n=breath(c);n.connect(bq(c,'bandpass',1700,1)).connect(gn(c,.012)).connect(c.destination)}],
 brass:[[38,47,56,65],(c,f)=>{for(let i=0;i<4;i++){const o=osc(c,'sawtooth',f,(i-1.5)*6);lfo(c,o.detune,4.8+rn(),4);o.connect(gn(c,.25)).connect(pan(c,(i-1.5)/3)).connect(c.destination)}}]};
export async function struck(I,rest){seed(77);
 I.harp=[];for(const m of[33,38,43,48,53,58,63,68,73,78,83,88]){I.harp.push([m,nrm(mk(m<50?4:3,a=>{pluck(a,0,hz(m),a.length/SR,{g:.8,bright:.34,damp:.9985,pos:.32});modal(a,0,[[180,.10,.05],[310,.07,.04]],1)}),.85)]);await rest()}
 I.lute=[];for(const m of[43,49,55,61,67,73,79]){I.lute.push([m,nrm(mk(2,a=>{pluck(a,0,hz(m),1.9,{g:.7,bright:.8,damp:.9945,pos:.12});pluck(a,.006,hz(m)*1.0026,1.9,{g:.55,bright:.7,damp:.994,pos:.16});modal(a,0,[[230,.25,.04],[420,.16,.03]],1)}),.85)]);await rest()}
 I.bass=[];for(const m of[26,33,40,47]){I.bass.push([m,nrm(mk(2.6,a=>{pluck(a,0,hz(m),2.5,{g:.9,bright:.42,damp:.9962,pos:.24});tone(a,0,2,hz(m)*2,{g:.10,e:t=>Math.min(1,t/.01)*Math.exp(-t/.7)})}),.9)]);await rest()}
 I.cel=[];for(const m of[60,68,76,84,92]){const f=hz(m);I.cel.push([m,nrm(mk(2.6,a=>{modal(a,0,[[f,1,.62],[f*3.0,.10,.3],[f*4.02,.26,.2],[f*8.1,.06,.06]],.6);noise(a,0,.02,{f:2600,g:.15})}),.8)])}await rest();
 I.box=[];for(const m of[64,74,84,94]){const f=hz(m);I.box.push([m,nrm(mk(2.4,a=>{modal(a,0,[[f,1,.5],[f*2.76,.35,.22],[f*5.4,.22,.09],[f*8.9,.1,.04]],.6);noise(a,0,.008,{f:5000,g:.3})}),.8)])}await rest();
 I.glass=[];for(const m of[57,67,77,87]){const f=hz(m);I.glass.push([m,nrm(mk(4.2,a=>{tone(a,0,4.1,f,{g:.6,e:t=>Math.min(1,t/.05)*Math.exp(-t/1),vib:.003,vr:4});tone(a,0,4,f*2.003,{g:.18,e:t=>Math.min(1,t/.09)*Math.exp(-t/.7)});modal(a,0,[[f*2.71,.16,.5],[f*4.95,.07,.25]],1)}),.75)])}await rest();
 const D=I.drum={};const d=(k,t,n,f,p=.9)=>D[k]=Array.from({length:n},(_,i)=>nrm(mk(t,a=>f(a,i)),p));
 d('taiko',1.4,3,(a,i)=>{const f=96+i*4;tone(a,0,1.3,u=>f*(1-.28*Math.min(1,u*5)),{g:.8,e:t=>Math.min(1,t/.002)*Math.exp(-t/.15)});tone(a,0,.5,u=>f*1.6*(1-.2*u),{g:.4,e:t=>Math.exp(-t/.07)});noise(a,0,.12,{f:1500,type:0,g:1.5,e:t=>Math.exp(-t/.018)});modal(a,0,[[430,.2,.03]],1)});
 d('low',2,2,a=>{tone(a,0,1.9,u=>66-20*Math.min(1,u*4),{g:.8,e:t=>Math.min(1,t/.003)*Math.exp(-t/.26)});tone(a,0,.6,u=>132-40*Math.min(1,u*4),{g:.5,e:t=>Math.exp(-t/.09)});noise(a,0,.2,{f:420,type:0,g:1.6,e:t=>Math.exp(-t/.04)})});
 d('dum',.8,3,(a,i)=>{tone(a,0,.7,u=>118+i*4-30*u,{g:1,e:t=>Math.min(1,t/.002)*Math.exp(-t/.13)});noise(a,0,.06,{f:1400,g:.35,e:t=>Math.exp(-t/.01)})});
 d('tek',.3,3,a=>{noise(a,0,.12,{f:2900,q:1.6,g:1,e:t=>Math.exp(-t/.016)});modal(a,0,[[620,.5,.03],[1240,.3,.02]],1)});
 d('shk',.16,3,a=>noise(a,0,.12,{f:7200,type:1,q:.9,g:1,e:t=>Math.min(1,t/.018)*Math.exp(-Math.max(0,t-.018)/.018)}));
 d('jin',.6,2,a=>{for(const f of[5200,6700,8100,9400])modal(a,0,[[f*(1+rn()*.02),.3,.09]],1);noise(a,0,.1,{f:8000,g:.4,e:t=>Math.exp(-t/.02)})});
 d('rim',.2,2,a=>modal(a,0,[[1650,.7,.012],[820,.6,.018]],1));
 d('anv',1.6,2,a=>modal(a,0,[[743,.5,.4],[1210,.5,.35],[1893,.4,.3],[2840,.3,.2],[4300,.2,.1]],1));
 d('sss',.3,3,a=>noise(a,0,.24,{f:6800,q:1.1,g:1,e:t=>Math.min(1,t/.02)*Math.exp(-t/.06)}));
 d('crash',3,1,a=>{noise(a,0,2.9,{f:u=>7600-3600*u,q:.5,g:1,e:t=>Math.exp(-t/.6)});modal(a,0,[[417,.12,.7],[983,.1,.6],[2310,.1,.5]],1)});
 d('heart',.8,1,a=>{tone(a,0,.3,u=>60-18*u,{g:1,e:t=>Math.min(1,t/.008)*Math.exp(-t/.07)});tone(a,.23,.3,u=>50-14*u,{g:.75,e:t=>Math.min(1,t/.008)*Math.exp(-t/.07)})})}
export const sustained=(I,rest)=>Promise.all(Object.keys(SUS).map(async k=>{I[k]=[];const l=[];for(const m of SUS[k][0]){l.push([m,seam(nrm(await off(4.5,c=>SUS[k][1](c,hz(m))),.7))]);await rest()}I[k]=l}));
/* ---------- themes. Melodies: degree, optional ' or , for octave, then .length in sixteenths ---------- */
const S={dor:[0,2,3,5,7,9,10],aeo:[0,2,3,5,7,8,10],phd:[0,1,4,5,7,8,10],hm:[0,2,3,5,7,8,11],ion:[0,2,4,5,7,9,11],lyd:[0,2,4,6,7,9,11],ndm:[0,1,3,5,7,8,11]};
const A1=[0,2,4,2,5,4,2,1,0,2,4,2,6,4,5,4],A2=[0,-1,3,-1,1,-1,4,-1,2,-1,5,-1,3,-1,4,-1],A3=[0,-1,2,4,-1,2,5,-1,0,-1,2,4,-1,5,4,2],A4=[0,3,4,6,-1,4,7,-1,6,-1,4,3,-1,4,-1,-1];
const FIGHT={taiko:'X..x..X.x..xX.x.',low:'X.......X.......',tek:'..x..x...x..x.xx',shk:'xoxxxoxxxoxxxoxx'};
export const THEMES={
 moss:{bpm:84,root:38,sc:'dor',ch:[1,4,1,7,3,7,4,5,1,4,3,7,4,2,1,1],mel:"1'.4 5'.6 4'.2 -.4|2'.4 3'.4 6'.8|5.4 1'.6 7.2 5.4|5.3 4.1 4.4 2.8|3.4 5.6 4.2 3.4|4.4 2.4 7,.8|4.6 6.2 1'.8|7.4 2'.4 5.8|1'.4 5'.6 4'.2 -.4|2'.4 3'.4 6'.8|7.6 1'.2 7.4 5.4|4.4 2.4 4.8|6.6 5.2 4.8|2.4 4.4 6.4 5.4|5.6 4.2 3.4 2.4|1.12 -.4",cnt:"5.16|6.16|5.8 3.8|4.16|3.8 5.8|2.16|6.8 4.8|5.16|5.16|6.16|7.8 5.8|4.16|4.16|2.8 4.8|3.8 2.8|1.16",
  arp:[A1,'harp',50],bass:[[0,6,0],[6,4,1],[10,6,0]],m1:['flute',74],m2:['cel',74],c:['strings',50],dr:{dum:'X.....x.x.....x.',tek:'....x.......x..x',shk:'x.x.x.x.x.x.x.x.'},
  form:[['pad','arp'],['pad','arp','mel','bass'],['pad','bass','mel2','drum'],['pad','arp','cnt','bass','drum'],['pad','arp','mel','cnt','bass','drum'],['pad']]},
 tide:{bpm:66,root:40,sc:'aeo',ch:[6,6,1,1,3,7,4,5],sev:1,mel:"1'.4 5'.6 4'.2 -.4|2'.4 3'.4 6'.8|5'.6 1''.2 7'.8|5'.4 4'.4 5'.8|7'.4 5'.4 3'.8|4'.4 2'.4 7.8|4'.6 6'.2 1''.8|5'.6 4'.2 2'.8",cnt:"3.16|1.16|5.16|7.16|5.8 7.8|2.16|1.8 4.8|2.16",
  arp:[A4,'cel',64,1],bass:[[0,14,0]],m1:['glass',64],m2:['flute',64],c:['choir',52],pd:'choir',dr:{low:'X...............',jin:'..........x.....',shk:'....x.......x...'},
  form:[['pad','arp'],['pad','arp','mel'],['pad','bass','arp','cnt'],['pad','arp','mel2','bass','drum'],['pad','mel']]},
 ember:{bpm:104,root:43,sc:'phd',ch:[1,1,2,1,4,7,2,1],mel:"5.6 4.1 3.1 4.4 3.4|2.4 3.4 1.8|4.4 6.4 5.2 4.2 2.4|3.6 2.2 1.8|1'.6 2'.2 1'.4 6.4|7.6 6.2 4.8|6.4 4.4 2.4 4.4|3.4 2.4 1.8",cnt:"1.16|1.16|2.8 4.8|1.16|4.16|4.16|2.16|1.16",
  arp:[A3,'lute',50],bass:[[0,3,0],[3,3,0],[6,2,1],[8,3,0],[11,3,2],[14,2,1]],m1:['reed',62],m2:['lute',62],c:['strings',43],dr:{dum:'X..x..x.X..x....',tek:'..x..x....x..xx.',jin:'x...x...x...x...',shk:'xxxxxxxxxxxxxxxx'},
  form:[['pad','arp','bass'],['pad','arp','bass','mel','drum'],['arp','bass','drum','mel2'],['pad','arp','cnt','mel','drum','bass'],['pad','bass']]},
 deep:{bpm:56,root:37,sc:'ndm',ch:[1,1,2,1,6,1,2,1],mel:"1'.6 5'.10|4'.6 2'.10|-.16|3'.6 6'.10|-.16|1''.4 7'.4 6'.8|-.16|5'.16",cnt:"1.16|1.16|2.16|1.16|1.16|1.16|2.16|1.16",
  arp:[[0,-1,-1,-1,-1,-1,5,-1,-1,-1,-1,-1,-1,3,-1,-1],'glass',62,1],bass:[[0,15,0]],m1:['cel',61],m2:['glass',61],c:['choir',49],pd:'choir',dr:{low:'X.........x.....'},
  form:[['pad','bass'],['pad','bass','mel'],['pad','arp','cnt'],['bass','mel2','cnt'],['pad','arp','mel','drum']]},
 camp:{bpm:72,root:41,sc:'ion',ch:[1,4,6,5,4,1,2,5],mel:"1'.4 5'.6 4'.2 -.4|2'.4 3'.4 6'.8|1''.6 7'.2 6'.8|5'.6 6'.2 7'.4 5'.4|6'.4 5'.4 4'.8|3'.6 4'.2 5'.8|4'.4 3'.4 2'.8|2'.6 3'.2 5.8",cnt:"3.16|6.16|3.16|2.16|1.16|5.16|4.16|2.16",
  arp:[A2,'lute',53],bass:[[0,8,0],[8,8,1]],m1:['flute',65],m2:['harp',65],c:['strings',53],dr:{dum:'x...............'},
  form:[['pad','arp'],['pad','arp','mel2'],['pad','arp','mel','bass'],['pad','arp','mel','cnt','bass']]},
 gold:{bpm:72,root:46,sc:'lyd',ch:[1,2,1,2,6,2,5,1],mel:"5'.2 1''.2 7'.2 5'.2 4'.4 3'.4|6'.4 4'.4 2'.8|1'.4 5'.6 4'.2 -.4|2'.4 3'.4 6'.8|3''.4 1''.4 6'.8|2''.4 6'.4 4'.8|5'.4 7'.4 2''.8|1''.16",cnt:"5.16|6.16|5.16|6.16|3.16|6.16|7.16|5.16",
  arp:[A2,'box',58,1],bass:[[0,16,0]],m1:['box',58],m2:['cel',58],c:['choir',58],pd:'choir',dr:{},
  form:[['pad','arp'],['pad','arp','mel'],['pad','arp','mel2','cnt']]},
 market:{bpm:100,root:45,sc:'dor',ch:[1,1,4,4,1,7,3,4,1,1,4,2,3,7,1,1],mel:"5.3 1'.3 7.2 5.4 4.4|3.3 5.3 4.2 1.8|4.3 6.3 1'.2 7.4 6.4|4.6 6.2 5.8|5.3 1'.3 2'.2 3'.4 1'.4|7.3 5.3 4.2 2.8|3.3 5.3 7.2 1'.4 7.4|6.4 5.4 4.8|1'.3 3'.3 2'.2 1'.4 5.4|5.3 7.3 1'.2 5.8|6.3 1'.3 7.2 6.4 4.4|2.4 4.4 6.8|5.3 7.3 1'.2 2'.4 3'.4|2'.4 7.4 5.8|1'.6 5.2 4.4 3.4|1.12 -.4",cnt:"5.16|3.16|6.16|4.16|3.16|2.16|5.8 3.8|4.16|5.16|5.16|6.16|2.16|7.16|2.16|3.8 2.8|1.16",
  arp:[[0,-1,2,4,-1,2,0,-1,3,-1,2,4,-1,2,3,-1],'lute',50],bass:[[0,3,0],[3,3,1],[6,2,0],[8,3,0],[11,3,1],[14,2,2]],m1:['reed',62],m2:['box',74],c:['strings',50],dr:{dum:'X..x..x.X..x..x.',tek:'...x..x....x..x.',shk:'x.xx.xx.x.xx.xx.',jin:'......x.......x.'},
  form:[['pad','arp'],['pad','arp','mel2','bass'],['pad','arp','mel','bass','drum'],['pad','arp','cnt','bass','drum'],['pad','arp','mel','cnt','bass','drum'],['pad','mel2','bass']]},
 reef:{bpm:63,root:42,sc:'lyd',ch:[1,2,1,2,6,3,2,5],sev:1,mel:"5.6 7.2 1'.8|2'.6 1'.2 7.8|5'.6 4'.2 3'.8|2'.4 7.4 6.8|1'.6 3'.2 5'.8|4'.4 3'.4 2'.8|1'.6 7.2 6.4 4.4|5.16",cnt:"3.16|4.16|5.16|6.16|3.16|5.16|4.16|2.16",
  arp:[[0,-1,2,-1,4,-1,6,-1,5,-1,3,-1,4,-1,2,-1],'glass',66,1],bass:[[0,14,0]],m1:['flute',66],m2:['cel',78],c:['choir',54],pd:'strings',dr:{low:'X...............',shk:'......x.......x.',jin:'............x...'},
  form:[['pad','arp'],['pad','arp','mel'],['pad','arp','mel2','bass'],['pad','cnt','bass','mel','drum'],['pad','arp']]},
 rush:{bpm:152,root:40,sc:'aeo',ch:[1,1,6,6,7,7,1,5],mel:"1'.4 5'.6 4'.2 3'.4|2'.4 3'.4 1'.8|6.4 1'.6 7.2 6.4|5.4 6.4 1'.8|7.4 2'.6 1'.2 7.4|2'.4 4'.4 2'.8|3'.6 2'.2 1'.4 7.4|5.8 7.8",cnt:"1.16|5.16|1.16|3.16|2.16|7.16|1.16|2.16",
  arp:[A1,'lute',52],bass:[[0,2,0],[2,2,0],[4,2,1],[6,2,0],[8,2,0],[10,2,0],[12,2,1],[14,2,2]],m1:['brass',52],m2:['reed',64],c:['strings',52],dr:{dum:'X..x..x.X..x..x.',tek:'....X.......X..x',shk:'xxxxxxxxxxxxxxxx'},
  form:[['pad','arp','bass','cost','drum'],['pad','arp','bass','cost','cdr','mel'],['pad','bass','cost','cdr','mel2','cbr'],['pad','arp','bass','cost','cdr','mel','cnt']]},
 choir:{bpm:76,root:41,sc:'lyd',ch:[1,2,6,5,1,2,3,1],mel:"1'.4 5'.6 4'.2 -.4|2'.4 3'.4 6'.8|5'.6 3'.2 1'.8|2'.4 1'.4 7.8|3'.4 5'.6 6'.2 -.4|4'.4 2'.4 6.8|7.6 2'.2 5.8|1'.12 -.4",cnt:"5.16|6.16|3.16|7.16|5.16|4.16|5.8 7.8|1.16",
  arp:[A2,'box',65,1],bass:[[0,14,0]],m1:['choir',65],m2:['glass',65],c:['choir',53],pd:'choir',dr:{jin:'x.......x.......'},
  form:[['pad','arp'],['pad','arp','mel'],['pad','arp','mel2','cnt'],['pad','mel','bass']]},
 octo:{bpm:132,root:36,sc:'phd',ch:[1,1,2,2,4,7,2,1],mel:"1'.6 2'.2 3'.8|2'.4 1'.4 5.8|4'.6 3'.2 2'.8|1'.4 7.4 6.8|4'.4 5'.4 6'.8|5'.4 4'.4 2'.8|3'.6 2'.2 7.4 2'.4|1'.12 -.4",cnt:"1.16|5.16|2.16|6.16|4.16|2.16|7.16|1.16",
  arp:[A3,'lute',48],bass:[[0,3,0],[3,3,0],[6,2,1],[8,3,0],[11,3,0],[14,2,2]],m1:['brass',48],m2:['reed',60],c:['choir',48],dr:{taiko:'X..x..X.X..x..X.',low:'X.......X.......',tek:'..x..x....x..x.x'},form:[[]]},
 boss:{bpm:140,root:38,sc:'hm',ch:[1,1,6,6,4,4,5,5],mel:"1'.8 5'.8|4'.8 2'.8|3'.8 6'.8|1''.4 6'.12|4'.6 5'.2 6'.8|1''.8 6'.8|7'.8 5'.8|2''.12 7'.4",cnt:"1.16|5.16|1.16|3.16|6.16|4.16|2.16|7.16",
  arp:[A1,'lute',50],bass:[[0,2,0],[3,2,0],[6,2,0],[8,2,2],[11,2,0],[14,2,1]],m1:['brass',50],m2:['choir',62],c:['choir',50],dr:{taiko:'X..x..X..xX.x.X.',low:'X.......X...X...',tek:'....X..x....X.xx',jin:'x...x...x...x...'},form:[[]]},
 win:{bpm:92,root:38,sc:'ion',ch:[1,4,6,5,4,1,2,5,1,4,6,3,4,5,1,1],mel:"1'.4 5'.6 4'.2 -.4|2'.4 3'.4 6'.8|1''.6 7'.2 6'.8|5'.6 6'.2 7'.8|6'.4 5'.4 4'.8|3'.6 4'.2 5'.8|4'.4 3'.4 2'.8|2'.6 3'.2 5.8|1'.4 5'.6 4'.2 -.4|2'.4 3'.4 6'.8|1''.6 7'.2 6'.4 1''.4|7'.4 5'.4 3'.8|4'.4 6'.4 1''.8|2''.6 1''.2 7'.8|1''.16|1''.12 -.4",cnt:"3.16|6.16|3.16|2.16|1.16|5.16|4.16|2.16|3.16|6.16|3.16|5.16|6.16|7.16|3.16|3.16",
  arp:[A1,'harp',50],bass:[[0,6,0],[6,4,1],[10,6,0]],m1:['flute',62],m2:['strings',62],c:['brass',50],dr:{taiko:'X.......x...x.x.',shk:'x.x.x.x.x.x.x.x.',jin:'....x.......x...'},form:[['pad','arp','mel','bass','drum'],['pad','arp','mel','mel2','cnt','bass','drum']]}};
THEMES.title={...THEMES.moss,bpm:72,form:[['pad','arp','mel'],['pad','arp','cnt','bass'],['pad','arp','mel2','cnt','bass']]};
const degM=(T,n)=>{const s=S[T.sc],k=n-1,o=Math.floor(k/7);return s[((k%7)+7)%7]+12*o};
/* turn a theme into notes, beat by beat */
export function compile(T){if(T.L)return T;const nb=T.ch.length,L={},put=(l,bar,st,o)=>{const b=bar*4+(st>>2);((L[l]??=[])[b]??=[]).push({s:st&3,...o})};let prev=[58,62,65];
 T.ch.forEach((d,bar)=>{const tones=[d,d+2,d+4,...(T.sev?[d+6]:[])].map(n=>((T.root+degM(T,n))%12+12)%12),pd=T.pd||'strings';
  const near=tones.map((pc,i)=>{let b=0,m=99;for(let k=50;k<71;k++)if(k%12===pc){const q=Math.abs(k-prev[Math.min(i,prev.length-1)])+(k<52?3:0);if(q<m){m=q;b=k}}return b});prev=near;near.forEach((m,i)=>put('pad',bar,0,{i:pd,m,d:16.6,v:.5,p:(i-1)*.45}));
  const ladder=[];for(let k=T.arp[2]-2;ladder.length<10;k++)if(tones.includes(k%12))ladder.push(k);
  T.arp[0].forEach((x,s)=>{if(x>=0)put('arp',bar,s,{i:T.arp[1],m:ladder[x]+(T.sev&&x>4?0:0),d:T.arp[1]==='lute'?3:7,v:(s%8===0?.62:s%4===0?.5:.36)+.05*((s*7+bar)%3),p:-.3+.12*x,e:T.arp[3]})});
  let r=T.root+degM(T,d);while(r>45)r-=12;while(r<31)r+=12;for(const[s,l,k]of T.bass)put('bass',bar,s,{i:'bass',m:r+[0,7,12][k]-(r>40&&k?12:0),d:l,v:s?.55:.75});
  const lo=[];for(let k=r+12;lo.length<6;k++)if(tones.includes(k%12))lo.push(k);
  [0,0,2,0,1,0,2,0,0,0,3,0,2,0,1,2].forEach((x,s)=>put('cost',bar,s,{i:'spic',m:lo[x],d:1.1,v:[.8,.36,.5,.36][s%4]*(s%8===0?1.1:1),p:-.25}));
  if(bar%2===0){put('cbr',bar,0,{i:'brass',m:r+12,d:5,v:.75,c:1});put('cbr',bar,0,{i:'brass',m:lo[2],d:5,v:.55,c:1})}else{put('cbr',bar,10,{i:'brass',m:r+12,d:2,v:.6,c:1});put('cbr',bar,12,{i:'brass',m:lo[1],d:4,v:.7,c:1})}
  for(const m of[lo[0],lo[1],lo[2]])for(let s=0;s<16;s++)put('trem',bar,s,{i:'spic',m:m+12,d:.9,v:.18+.12*Math.sin((bar*16+s)/20),p:.3});
  const drums=(l,P)=>{for(const k in P)[...P[k]].forEach((c,s)=>{if(c!=='.')put(l,bar,s,{i:'drum',k,v:{X:.95,o:.55,x:.38}[c],p:{tek:.3,shk:-.35,jin:.4,taiko:-.08}[k]||0})})};drums('drum',T.dr);drums('cdr',FIGHT);if(bar%4===3){put('cdr',bar,13,{i:'drum',k:'taiko',v:.6});put('cdr',bar,14,{i:'drum',k:'taiko',v:.8});put('cdr',bar,15,{i:'drum',k:'taiko',v:.95})}
  put('heart',bar,0,{i:'drum',k:'heart',v:1});put('heart',bar,8,{i:'drum',k:'heart',v:.85});for(const s of[2,6,10,11,14])put('sss',bar,s,{i:'drum',k:'sss',v:s===11?.3:.55,p:s%4?.5:-.5})});
 const line=(l,str,[i,base],v,x={})=>str.split('|').forEach((b,bar)=>{let s=0;for(const t of b.trim().split(/\s+/)){const[a,n]=t.split('.'),g=/^(\d)('*)(,*)$/.exec(a);if(g){let m=base-base%12+T.root%12;if(m>base+5)m-=12;if(m<base-6)m+=12;m+=degM(T,+g[1])+12*(g[2].length-g[3].length);put(l,bar,s,{i,m,d:+n*.97,v,...x})}s+=+n}});
 const lowr=q=>q.replace(/'/g,(_,k)=>'');line('mel',T.mel,[T.m1[0],T.m1[1]-12],.62,{lead:1,e:1});line('mel2',T.mel,[T.m2[0],T.m2[1]-12],.55,{lead:1,p:.2,e:1});line('cnt',T.cnt,T.c,.42,{p:-.4});T.L=L;T.beats=nb*4;return T}
