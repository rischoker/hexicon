import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':1600,'height':1100});g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print(m.type,m.text[:900]) if m.type in('error','warning') else None)
    g.goto('http://localhost:8123/t_toy.html');g.wait_for_function('window.ok',timeout=30000)
    import base64
    def sh(n,js):
        d=g.evaluate("()=>{const r=%s;return[r,document.getElementById('c').toDataURL('image/jpeg',.92)]}"%js);print(n,d[0]);open(n,'wb').write(base64.b64decode(d[1].split(',')[1]))
    exec(open(sys.argv[1]).read());b.close()
