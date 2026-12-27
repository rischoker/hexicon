// Models every struck, plucked and breathed sound. Runs as a worker; falls back to the page if workers are blocked.
import {BANK,LOOPS,echo,seed} from './sfx.js';
import {struck} from './music.js';
const ROOM={small:[1.7,.8,1],hall:[2.9,.7,1.6],water:[3.4,.9,1.5],cave:[4,.42,1.9],soft:[1.4,.4,1]};
const raw=b=>Array.from({length:b.numberOfChannels},(_,i)=>b.getChannelData(i));
export async function cook(send,rest=async()=>{}){seed(3);for(const k in BANK){const l=[];for(let i=0;i<BANK[k][0];i++){l.push(raw(BANK[k][1]()));await rest()}send('sfx',k,l)}for(const k in ROOM){send('rir',k,[raw(echo(...ROOM[k]))]);await rest()}const I={};await struck(I,rest);for(const k in I.drum)send('drum',k,I.drum[k].map(raw));for(const k in I)if(k!=='drum')send('inst',k,I[k].map(([m,b])=>[m,raw(b)]));for(const k in LOOPS){send('loop',k,[raw(LOOPS[k]())]);await rest()}}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope)self.onmessage=async()=>{await cook((k,n,v)=>{const t=[];const f=x=>{if(x instanceof Float32Array)t.push(x.buffer);else if(Array.isArray(x))x.forEach(f)};f(v);self.postMessage([k,n,v],t)});self.postMessage(['end'])};
