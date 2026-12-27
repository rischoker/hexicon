import time
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':390,'height':800},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print(m.type,m.text[:400]) if m.type in('error',) else None)
    g.on('requestfailed',lambda r:print('fail',r.url[-60:]))
    g.route('**/*googleapis*',lambda r:r.abort())
    t=time.time();g.goto('http://localhost:8123/index.html');g.wait_for_function("!document.getElementById('wait')",timeout=90000);print('ready',time.time()-t)
    g.click('text=Extras');g.wait_for_timeout(9000)
    g.click('.opts button:nth-child(4)');g.wait_for_timeout(5000);g.screenshot(path='p1.png',timeout=90000)
    t=time.time();g.click('#deep');g.wait_for_selector('.app[hidden]',state='attached',timeout=90000);print('dungeon',time.time()-t);g.wait_for_timeout(4000);g.screenshot(path='p2.png',timeout=90000);b.close()
