import sys,time
from playwright.sync_api import sync_playwright
def grab(g,n,t,thumbs=0):
    g.evaluate("([t,n])=>{let c=0;for(let i=0;i<4;i++)T.frame(t-150+i*50);const v=document.getElementById('view');T.frame(t);window.__d=v.toDataURL('image/jpeg',.93)}",[t,thumbs])
    import base64;open(n,'wb').write(base64.b64decode(g.evaluate('__d').split(',')[1]))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':1200,'height':760});g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print(m.type,m.text[:1500]) if m.type in('error','warning') else None)
    g.route('**/*googleapis*',lambda r:r.abort())
    g.goto('http://localhost:8123/index.html?test');g.wait_for_function('window.T',timeout=60000)
    exec(open(sys.argv[1]).read())
    b.close()
