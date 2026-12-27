# Lobby con celulares de verdad (páginas móviles) y capturas: python3 lobby.py [url]
import sys,time
from playwright.sync_api import sync_playwright
U=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8130'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':1280,'height':720});g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print(m.type,m.text[:300]) if m.type=='error' else None)
    g.goto(U+'/?test');g.wait_for_function("!document.getElementById('wait')",timeout=120000);g.wait_for_selector('#phones:not([hidden])')
    fr=lambda n=1,w=60:[(g.evaluate("t=>T.frame(t)",time.time()*1000%1e8),g.wait_for_timeout(w)) for _ in range(n)]
    g.evaluate("T.snap(1)");fr();g.screenshot(path='l0.png',timeout=90000)
    g.click('#phones');g.wait_for_function("T.L?.net?.code");code=g.evaluate("T.L.net.code");print('sala',code);g.wait_for_timeout(500);fr(10,150)
    ph=[]
    for i,(n,w,h) in enumerate([('Valentina',390,844),('Don Jorge',320,568),('Samu',844,390),('Kevin',360,640)]):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,has_touch=True,is_mobile=True);q=c.new_page();q.on('pageerror',lambda e:print('ERR tel',e));ph.append(q)
        q.goto(U+'/j/'+code);q.fill('#name',n);
        if i==1:q.screenshot(path='t_join.png')
        q.tap('#go');q.wait_for_selector('#h.on')
    fr(20,120);ph[0].wait_for_timeout(300);ph[0].screenshot(path='t_hero.png')
    for i,q in enumerate(ph[:3]):q.tap('#hs button:nth-child(%d)'%[3,4,6][i]);q.wait_for_selector('#l.on')
    ph[3].wait_for_timeout(200);ph[3].screenshot(path='t_taken.png')
    ph[0].tap('#opt .pk:nth-child(1) .r');ph[0].tap('#rnd');ph[0].wait_for_timeout(400);fr(25,150)
    ph[0].screenshot(path='t_look.png');ph[2].screenshot(path='t_lookw.png');ph[1].tap('#rdy');ph[1].wait_for_selector('#w.on');ph[1].wait_for_timeout(200);ph[1].screenshot(path='t_wait.png')
    fr(3);g.screenshot(path='l1.png',timeout=90000);g.click('[data-lq=full] >> nth=1');g.wait_for_timeout(300);g.screenshot(path='l2.png',timeout=90000)
    print('roster',g.evaluate("T.L.net.roster.map(p=>[p.name,p.slot,p.on,p.ready,p.ms])"));b.close()
