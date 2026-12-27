import sys,os,time
W,H=int(os.environ.get('W',1280)),int(os.environ.get('H',720))
g.set_viewport_size({'width':W,'height':H})
g.evaluate("""async()=>{const T2=await import('./toy.js'),m=await import('./dungeon.js'),DN=(await import('./dun2.js')).default;document.querySelector('.app').hidden=true;await Promise.all([...T.S.hs.map((h,i)=>T2.warm(h,i,.36)),T2.warmZoo(true,2)]);window.G=m.start(T.S.hs,0,()=>{},{test:1,dun:DN});G.begin();window.h=G.hs[0];window.go=(id,c,r)=>{G.build(id);h.x=G.X(c);h.z=G.Z(r)};window.run=(n,f)=>{for(let i=0;i<n;i++){f&&f(i);G.update(1/30)}};window.until=(c,m=2000,f)=>{let i=0;for(;i<m&&!c();i++){f&&f(i);G.update(1/30)}return i};document.querySelector('.fade').style.display='none'}""")
def shot(n,js):
    r=g.evaluate("(c)=>{let out;try{out=eval(c)}catch(e){out='ERR '+e.stack.slice(0,500)}document.querySelector('.menu').hidden=true;G.draw();G.draw();return out}",js);print(n,r,flush=True);g.screenshot(path=f'w_{n}.png',timeout=90000);SH.append(n)
SH=[]
exec(open(os.environ['S']).read())
from PIL import Image
o=Image.new('RGB',(1600,450*((len(SH)+1)//2)))
for i,n in enumerate(SH):o.paste(Image.open(f'w_{n}.png').convert('RGB').resize((800,450)),(i%2*800,i//2*450))
o.save('R9.png')
