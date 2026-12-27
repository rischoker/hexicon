// The Buried Scriptorium: map, texts and language puzzles.
// # wall  ~ abyss  w water  P pillar  O broken pillar  S statue  p pot  B bones  m mushroom  T lit fire  b cold brazier
// s Umm  v bat  k beetle  ^ spikes  x rubble  1-9 inscription  N torn note  C chest  L lever  H hook post  . floor
export const ZONE={moss:{f:'#2b6456',w:'#a9bda4',bg:'#0a1f1c'},tide:{f:'#1f5878',w:'#9dbbd0',bg:'#081a2a'},ember:{f:'#7d4534',w:'#dcae92',bg:'#26100c'},deep:{f:'#39335f',w:'#a79fd0',bg:'#0d0a1c'},gold:{f:'#6b5a30',w:'#e0cfa0',bg:'#1f180a'}};
/* a small drawing kit: R fills a rectangle, P puts single things */
export const mk=(w,h,f,bg='.')=>{const g=Array.from({length:h},()=>Array(w).fill(bg));f((c,x,y,a,b)=>{for(let j=y;j<y+b;j++)for(let i=x;i<x+a;i++)if(g[j]?.[i]!=null)g[j][i]=c},(c,...xy)=>{for(const[x,y]of xy)g[y][x]=c});return g.map(r=>r.join(''))};
// c small chest with stones, h chest that heals everyone
export const ROOMS={
stair:{n:'The Broken Stair',at:[2,4],z:'moss',g:.5,start:[17,19],d:[['N',17,'hub','gate','stair'],['W',14,'cell','crack','cell']],m:mk(35,23,(R,P)=>{
 R('~',24,0,11,12);P('X',[29,4]);R('#',23,0,1,8);R('#',0,8,10,1);R('#',9,0,1,3);R('#',9,7,1,2);R('#',25,16,10,1);R('#',25,17,1,6);P('x',[25,19],[25,20]);R('w',0,10,5,2);
 P('p',[0,0],[1,0],[0,1],[7,0],[34,22],[33,22],[34,21],[34,17],[0,22],[1,22],[0,21],[21,8],[22,8]);P('c',[4,2]);P('h',[30,19]);P('m',[7,1],[0,12],[33,13],[27,22]);P('s',[5,5],[30,14],[20,4]);P('P',[12,11],[22,14],[12,19],[21,19]);P('O',[8,17]);P('T',[13,0],[21,0],[34,14],[3,20]);P('B',[28,21],[6,11]);P('1',[13,15]);P('2',[4,17])}),
 t:['Strangers, listen. Nobody opens this gate with a hand. The red eye across the abyss is waiting for something that flies.','My sister says the west wall cries at night. Walls don’t cry. Water does, when there is an empty room behind the stone.']},
cell:{n:'The Weeping Cell',at:[1,4],z:'gold',g:.42,secret:1,d:[['E',6,'stair']],m:mk(19,13,(R,P)=>{P('C',[4,3]);P('p',[0,0],[1,0],[0,1],[10,0],[11,0],[0,12],[18,12]);P('N',[4,9]);P('T',[8,0],[14,11]);P('B',[8,5],[11,9]);P('m',[0,11],[17,0]);P('P',[7,8]);R('w',12,2,4,2)})},
hub:{n:'Hall of the Six',at:[2,3],z:'moss',g:.5,save:1,d:[['S',21,'stair'],['N',21,'maze','seals','seals'],['W',14,'sluice'],['E',14,'stones']],m:mk(43,29,(R,P)=>{
 for(const[x,w]of[[0,10],[33,10]]){R('#',x,8,w,1);R('#',x,20,w,1)}for(const x of[10,32]){R('#',x,0,1,3);R('#',x,6,1,3);R('#',x,20,1,3);R('#',x,26,1,3)}P('x',[32,23],[32,24],[32,25]);
 P('S',[16,4],[16,9],[16,20],[26,4],[26,9],[26,20]);P('F',[21,14]);P('T',[14,0],[28,0],[0,10],[42,10],[12,28],[30,28]);R('w',13,23,5,4);R('w',25,23,5,4);
 P('p',[0,0],[1,0],[0,1],[9,7],[42,0],[41,0],[42,7],[0,28],[1,28],[0,21],[42,28],[41,28],[42,21],[35,0]);P('c',[4,3]);P('h',[38,24]);P('N',[4,24]);P('s',[36,3],[39,5]);P('m',[0,18],[42,18],[34,1],[8,27],[12,10]);P('O',[12,18],[30,18]);P('B',[7,23],[38,2]);P('1',[25,1])}),
 t:['Two seals keep the north door asleep. One is sleeping where the water never rests. The other lives with the people who fight and never stop. Bring both.']},
sluice:{n:'The Sluice Gallery',at:[1,3],z:'tide',g:.5,mid:19.5,d:[['E',13,'hub'],['W',13,'quarry'],['N',27,'whisper','key','k1']],m:mk(45,27,(R,P)=>{
 R('w',18,0,4,27);R('w',22,5,23,3);R('#',0,7,9,1);R('#',8,0,1,3);R('#',8,6,1,1);R('#',0,19,11,1);R('#',10,20,1,2);R('#',10,24,1,3);P('x',[10,22],[10,23]);R('#',31,19,14,1);R('#',31,20,1,2);R('#',31,25,1,2);
 P('H',[15,13]);P('L',[2,24]);P('C',[3,3]);P('c',[41,2],[41,23]);P('p',[0,0],[1,0],[0,6],[44,0],[43,0],[30,0],[44,26],[43,26],[33,26],[6,26],[7,26],[16,0],[16,26],[17,26],[23,26],[23,9]);P('P',[13,6],[13,20],[28,16],[37,12],[28,10]);P('v',[36,22],[7,16],[34,2],[6,22]);P('T',[31,8],[16,20],[23,0],[42,17]);P('m',[0,17],[44,10],[8,20],[26,25]);P('B',[5,5],[38,21]);P('1',[33,14])}),
 t:['The keeper pulls the lever in the south-west corner every spring, and the water goes home. He is not here this year. He never left, either.']},
quarry:{n:'The Word Quarry',at:[0,3],z:'tide',g:.55,d:[['E',10,'sluice']],m:mk(31,21,(R,P)=>{
 R('#',0,14,6,1);R('#',5,15,1,2);R('#',5,20,1,1);R('#',26,0,1,4);R('#',26,16,5,1);R('#',26,17,1,1);P('c',[1,18]);P('p',[0,15],[0,20],[30,0],[29,0],[30,1],[30,20],[29,20],[30,17],[0,0]);P('m',[28,3],[3,20],[0,12]);P('T',[3,0],[24,0],[7,20]);P('P',[24,19]);P('B',[28,18]);P('1',[4,6])}),
 t:['PUSH']},
whisper:{n:'The Whispering Floor',at:[1,2],z:'tide',g:.42,ox:11,oy:8,d:[['S',15,'sluice'],['W',3,'moon']],m:mk(31,27,(R,P)=>{
 R('~',0,8,31,9);R('#',22,20,1,3);R('#',22,26,1,1);R('#',22,20,9,1);R('#',21,0,1,2);R('#',21,5,1,3);P('c',[27,3]);P('h',[27,23]);P('T',[8,0],[18,0],[12,26],[19,26]);P('p',[30,0],[29,0],[30,1],[30,26],[29,26],[30,21],[0,26],[1,26],[0,7]);P('m',[0,17],[26,18],[24,1],[14,0]);P('P',[4,22],[4,5]);P('B',[25,25]);P('1',[8,20])}),
 t:['PATH']},
moon:{n:'The Moon Chamber',at:[0,2],z:'tide',g:.36,d:[['E',11,'whisper']],m:mk(35,23,(R,P)=>{
 for(let y=0;y<8;y++){const n=Math.round(Math.sqrt(64-y*y))-1;R('w',0,y,9-y>0?9-y:0,1);R('w',35-(9-y),y,9-y,1);R('w',0,22-y,7-y>0?7-y:0,1);R('w',35-Math.max(0,7-y),22-y,Math.max(0,7-y),1)}
 P('1',[17,19]);P('N',[10,20]);P('c',[1,11]);P('m',[12,22],[22,22],[10,0],[24,0]);P('P',[5,14],[29,15]);P('p',[0,9],[0,13],[34,14],[0,8],[34,8])}),
 t:['The old one knows the order of the sky. He is asleep. Only one sound wakes him.']},
stones:{n:'Hall of Rolling Stones',at:[3,3],z:'ember',g:.62,d:[['W',10,'hub'],['E',10,'liars'],['N',50,'mirror','key','k2']],m:mk(58,20,(R,P)=>{
 R('.',0,6,58,8);R('.',4,1,8,5);R('.',17,0,9,6);R('.',31,2,6,4);R('.',45,0,10,6);R('.',6,14,7,5);R('.',20,14,8,6);R('.',34,14,6,4);R('.',46,14,8,5);
 R('^',19,8,2,4);R('^',38,8,2,4);P('p',[4,1],[5,1],[11,1],[31,2],[36,2],[6,18],[12,18],[27,19],[39,17],[39,16],[46,0],[54,5],[53,18]);P('T',[8,1],[21,0],[45,0],[9,18],[50,18]);P('c',[33,3]);P('h',[36,16]);P('N',[24,17]);P('s',[19,2],[23,3],[22,17],[37,15]);P('m',[25,0],[20,19],[34,17]);P('B',[18,1],[26,16]);P('L',[52,16]);P('1',[8,16])},'#'),
 t:['The giants are always rolling, so don’t stand where they are rolling now. Somebody at the far end can put them to sleep.']},
liars:{n:'The Three Liars',at:[4,3],z:'ember',g:.5,d:[['W',10,'stones']],m:mk(31,21,(R,P)=>{
 R('#',22,15,1,2);R('#',22,20,1,1);R('#',22,15,9,1);P('c',[27,18]);P('p',[0,0],[30,0],[30,1],[0,20],[1,20],[0,19],[30,20],[29,20],[30,16]);P('T',[4,0],[26,0],[12,0],[18,0]);P('P',[4,5],[26,5],[11,17]);P('O',[18,17]);P('B',[7,19],[24,19]);P('m',[30,13],[24,16]);P('1',[5,15])}),
 t:['Three heads guard three chests. Only ONE of them tells the truth. The key is in one chest. Something hungry is in the others. Listen to each head before you touch anything.']},
mirror:{n:'The Mirror Vault',at:[3,2],z:'ember',g:.34,d:[['S',15,'stones'],['E',2,'pit','gate','mirror']],m:mk(31,23,(R,P)=>{
 P('P',[4,20],[27,20],[4,2],[18,12]);P('p',[0,0],[1,0],[0,1],[30,22],[29,22],[30,21],[0,12],[30,12]);P('m',[2,6],[0,9],[29,8],[10,21],[20,1]);P('T',[8,0],[19,0],[9,22],[21,22]);P('B',[25,11],[3,14]);P('c',[29,16]);P('1',[25,18])}),
 t:['The light walks in a straight line and turns where you teach it. It is looking for three sleeping crystals before it goes home. One mirror is missing. One of you is carrying it.']},
pit:{n:'The Colosseum',at:[4,2],z:'ember',g:.7,d:[['W',12,'mirror'],['N',18,'library','crack','library']],m:mk(37,25,(R,P)=>{
 P('T',[0,0],[36,0],[0,24],[36,24],[12,0],[24,0]);P('P',[7,6],[29,6],[7,18],[29,18],[13,3],[23,3],[13,21],[23,21]);P('N',[4,22]);P('p',[36,11],[36,12],[36,13],[18,24],[19,24],[17,24],[1,0],[35,0],[1,24],[35,24]);P('m',[33,22]);P('B',[10,9],[26,15],[19,20])})},
library:{n:'The Secret Reading Room',at:[4,1],z:'gold',g:.75,secret:1,d:[['S',9,'pit']],m:mk(19,13,(R,P)=>{P('C',[4,4]);P('N',[14,5]);P('p',[0,9],[18,9],[0,10],[18,10]);P('m',[0,12],[18,12]);P('T',[1,2],[17,2]);R('w',7,5,5,2)})},
maze:{n:'The Blind Labyrinth',at:[2,2],z:'deep',g:.05,maze:1,d:[['S',18,'hub'],['N',18,'camp','gate','maze']],m:null,w:41,h:25,
 t:['Something here is afraid of fire. Stay close to the torch. Three cold braziers are waiting in the corners of the dark.']},
camp:{n:'The Last Campfire',at:[2,1],z:'deep',g:.55,save:1,d:[['S',14,'maze'],['N',14,'boss','boss','kb']],m:mk(29,19,(R,P)=>{
 P('S',[3,2],[25,2],[9,1],[19,1]);P('1',[4,7]);P('A',[23,7]);P('F',[14,9]);P('N',[7,13]);R('w',19,13,6,3);P('p',[0,18],[1,18],[0,17],[28,18],[27,18],[28,0],[0,0]);P('m',[26,12],[2,11],[17,16]);P('O',[23,17],[6,17]);P('B',[10,15])}),
 t:['It has no legs, but it runs. It has no hands, but it steals. It takes one small letter from everything we say. If you hear a hiss at the end of a word, it is smiling.']},
boss:{n:'The S-Thief',at:[2,0],z:'deep',g:.6,boss:1,d:[['S',18,'camp']],m:mk(37,25,(R,P)=>{P('T',[0,0],[36,0],[0,24],[36,24],[12,0],[24,0]);P('P',[9,6],[27,6],[9,18],[27,18])})}};
export const NOTES=[
 ['stair','Page 1','My name is Inés Arrieta. I am a teacher, not an explorer. I am looking for the first dictionary in the world. People say it is under this hill. I have six candles.'],
 ['cell','Page 2','Somebody built this room to hide a book, not a person. The shelves are empty. The dust isn’t. Another person visits this place.'],
 ['hub','Page 3','The six statues don’t have names, but each one carries a tool. I think the builders were waiting for six people. I am only one.'],
 ['stones','Page 4','The stones roll all day. Nobody is pushing them. I counted: they always leave a space. I slept in that space last night.'],
 ['moon','Page 5','The old statue spoke when I dropped my cup. The sound of metal wakes him. He asked me, “Is he still counting the words?” I don’t know who “he” is.'],
 ['pit','Page 6','I know the truth now. The Fossil King was the first librarian. He loved words so much that he wanted them to stop changing. Words that never change turn to stone.'],
 ['library','Page 7','This was his room. His last note says: “They make mistakes, and the mistakes become new words. I can’t let them.” He was afraid of us. Poor man.'],
 ['camp','Page 8','I hear it behind the door. It eats the last letter of my sentences. I am leaving my torch here for the six people who come after me. Don’t be perfect. Be loud.']];
const pick=a=>a[Math.random()*a.length|0],shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const ORDER={A2:[[['She','always','opens','the door'],'She does it every day.'],[['He','is','never','late'],'It doesn’t happen. Not even once.'],[['They','usually','eat','together'],'It happens on most days.'],[['The king','is','always','alone'],'Every day, all day.']],B1:[[['I','hardly ever','see','him'],'It happens once a year, maybe.'],[['She','has','just','left'],'Two minutes ago. The chair is still warm.'],[['They','are','still','waiting'],'They started yesterday and they haven’t stopped.'],[['He','doesn’t','usually','answer'],'You can knock. Most days nothing happens.']]};
export function makePath(level){ // slab grid 9x9; col 0-8 left to right, row 8 (near) to 0 (far)
 let c=2+(Math.random()*5|0),r=8;const seg=[],cells=[[c,r]],say=[];const nth=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth'],num=['','one stone','two stones','three stones'];const start=c;
 let last=0;while(r>0){const f=Math.min(r,1+(Math.random()*3|0));for(let i=0;i<f;i++)cells.push([c,--r]);seg.push(cells.length);say.push(level==='A2'?`Go forward ${num[f]}.`:pick([`Keep going until you’ve crossed ${num[f].replace('stone','more stone')}.`,`Move ${num[f]} away from me.`]));
  if(r>0){let d=Math.random()<.5?-1:1,n=1+(Math.random()*3|0);if(c+d*n<0||c+d*n>8)d=-d;while(c+d*n<0||c+d*n>8)n--;for(let i=0;i<n;i++)cells.push([c+=d,r]);seg.push(cells.length);const s=d<0?'left':'right';say.push(level==='A2'?`Go ${s} ${num[n]}.`:pick([`Take ${n===1?'one step':n===2?'a couple of steps':'three steps'} to your ${s}.`,`Turn ${s} and don’t stop until you’ve taken ${n===1?'one step':n+' steps'}.`]))}}
 return{start,cells,seg,say,intro:`Start on the ${nth[start]} stone from the left.`}}
export function makeSky(level){const N=['the sun','the moon','the star','the eye'],o=shuf([0,1,2,3]),[a,b,c,d]=o.map(i=>N[i]),U=s=>s[0].toUpperCase()+s.slice(1);
 const v=level==='A2'?[[`${U(a)} wakes up first.`,`${U(d)} wakes up last.`,`${U(b)} wakes up before ${c}.`],[`${U(b)} wakes up after ${a}.`,`${U(c)} wakes up after ${b}, but before ${d}.`],[`${U(d)} is always the last one.`,`When ${c} wakes up, ${a} and ${b} are already working.`,`${U(a)} doesn’t follow anybody.`]]
  :[[`Nobody is awake when ${a} opens its eyes.`,`By the time ${d} wakes up, ${c} has already risen.`,`${U(b)} can’t wait: it rises as soon as ${a} does.`],[`${U(c)} never rises until ${b} has risen.`,`${U(d)} is still sleeping while the other three are shining.`,`${U(b)} isn’t the first, although it would like to be.`]];
 return{o,clue:pick(v)}}
export function makeLiars(level){const C=['red','blue','green'],st=[];for(let i=0;i<3;i++){st.push({t:level==='A2'?`The key is in the ${C[i]} chest.`:`I saw them put the key in the ${C[i]} chest.`,f:k=>k===i});st.push({t:level==='A2'?`The key isn’t in the ${C[i]} chest.`:`The ${C[i]} chest has never had a key in it.`,f:k=>k!==i});const o=C.filter((_,j)=>j!==i);st.push({t:level==='A2'?`The key is in the ${o[0]} chest or in the ${o[1]} chest.`:`It’s either in the ${o[0]} chest or in the ${o[1]} one.`,f:k=>k!==i})}
 for(let n=0;n<500;n++){const s=shuf(st).slice(0,3),ok=[0,1,2].filter(k=>s.filter(x=>x.f(k)).length===1);const uniq=new Set(s.map(x=>x.t)).size===3;if(ok.length===1&&uniq)return{s:s.map(x=>x.t),k:ok[0],truth:s.findIndex(x=>x.f(ok[0]))}}}
export const THIEF={A2:[['My brother play the guitar',2,'plays'],['She never drink coffee',2,'drinks'],['The cat sleep all day',2,'sleeps'],['He watch TV at night',1,'watches'],['Ana and Luis eat here but she cook',7,'cooks'],['It rain a lot in April',1,'rains'],['My dogs run and my cat sleep',6,'sleeps']],B1:[['Everyone in my family speak Spanish',4,'speaks'],['The news always start at six',3,'starts'],['Nobody here know the answer',2,'knows'],['One of my friends live nearby',4,'lives'],['The man with two dogs walk alone',5,'walks'],['Each of these doors open slowly',4,'opens'],['What he say makes no sense',2,'says']]};
export function makeMaze(nx,ny,seed){let s=seed%2147483646+1;const R=()=>(s=s*16807%2147483647)/2147483647,K=4,W=K*nx+1,H=K*ny+1,g=Array.from({length:H},()=>Array(W).fill('#')),seen=new Set(),st=[[Math.min(4,nx-1),ny-1]];const open=(x,y)=>{for(let a=1;a<K;a++)for(let b=1;b<K;b++)g[y*K+b][x*K+a]='.'};open(...st[0]);seen.add(st[0].join());
 const link=(x,y,u,v)=>{if(u!==x)for(let b=1;b<K;b++)g[y*K+b][Math.max(x,u)*K]='.';else for(let a=1;a<K;a++)g[Math.max(y,v)*K][x*K+a]='.'};
 while(st.length){const[x,y]=st[st.length-1],n=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[x+a,y+b]).filter(([u,v])=>u>=0&&v>=0&&u<nx&&v<ny&&!seen.has(u+','+v));if(!n.length){st.pop();continue}const[u,v]=n[R()*n.length|0];link(x,y,u,v);open(u,v);seen.add(u+','+v);st.push([u,v])}
 for(let i=0;i<10;i++){const x=R()*(nx-1)|0,y=R()*(ny-1)|0;R()<.5?link(x,y,x+1,y):link(x,y,x,y+1)}
 const put=(x,y,c)=>g[y*K+2][x*K+2]=c;put(0,0,'b');put(nx-1,0,'b');put(0,ny-1,'b');put(nx-1,ny-1,'C');put(6,1,'c');put(5,2,'g');put(2,2,'g');put(8,3,'g');put(1,4,'g');put(7,0,'g');put(8,0,'m');put(2,4,'p');put(6,5,'m');put(9,2,'p');put(0,3,'B');put(4,3,'B');put(3,1,'m');
 for(const y of[0,H-1])for(let x=17;x<20;x++)g[y][x]='.';g[H-2][17]='1';return g.map(r=>r.join(''))}
