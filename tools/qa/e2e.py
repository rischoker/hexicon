# Partida real: pantalla, tres celulares, caída, vuelta, entrada tarde, recarga y final. python3 e2e.py [url]
import sys,time
from playwright.sync_api import sync_playwright
U=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8130'
T0=time.time();log=lambda *a:print('%4ds'%(time.time()-T0),*a,flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    hc=b.new_context(viewport={'width':760,'height':428});g=hc.new_page();g.on('pageerror',lambda e:log('ERR',e));g.on('console',lambda m:log(m.text[:300]) if m.type=='error' else None)
    g.add_init_script("window.__hook=1");g.goto(U+'/');g.wait_for_function("!document.getElementById('wait')",timeout=120000);g.wait_for_selector('#phones:not([hidden])');log('listo')
    g.click('#phones');g.wait_for_function("document.getElementById('lcode').textContent.length===4");code=g.text_content('#lcode');log('sala',code)
    def phone(n,w=390,h=844,hero=None):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,has_touch=True,is_mobile=True);q=c.new_page();q.on('pageerror',lambda e:log('ERR tel',e));q.goto(U+'/j/'+code);q.fill('#name',n);q.tap('#go');q.wait_for_selector('#h.on',timeout=60000)
        if hero:q.tap('#hs button:nth-child(%d)'%hero)
        return c,q
    A=phone('Valentina',hero=1);B=phone('Don Jorge',320,568,2);C=phone('Samu',844,390,3)
    for _,q in(A,B,C):q.wait_for_selector('#l.on');q.tap('#rdy')
    g.wait_for_selector('#lgo:not([disabled])');log(g.text_content('#lpl')[:120]);g.click('#lgo');g.wait_for_selector('.game .team .me',timeout=200000);A[1].wait_for_selector('#c.on');log('en juego')
    g.wait_for_timeout(4000);team=lambda:g.evaluate("[...document.querySelectorAll('.team button')].map(b=>b.className+':'+b.firstChild.textContent)");log(team())
    pos=lambda:g.evaluate("document.querySelectorAll('.nm2')[0].style.transform.slice(0,40)")
    a=pos();q=A[1];cd=q.context.new_cdp_session(q);cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':110,'y':560}]});cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':180,'y':560}]});g.wait_for_timeout(5000);q.screenshot(path='c_port.png');cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});log('se mueve',a,'->',pos())
    q.tap('#fire');q.tap('#ask');B[1].screenshot(path='c_old.png');C[1].screenshot(path='c_land.png');q.tap('#sig');q.screenshot(path='c_diag.png');q.tap('#dg')
    g.screenshot(path='g1.png',timeout=90000)
    B[0].set_offline(True);t=time.time();g.wait_for_selector('.team .off',timeout=60000);log('caída vista en %.0fs'%(time.time()-t),team());B[1].wait_for_function("document.getElementById('ov').style.display==='block'",timeout=30000);B[1].screenshot(path='c_off.png');B[0].set_offline(False);t=time.time();g.wait_for_function("!document.querySelector('.team .off')",timeout=60000);log('vuelve en %.0fs'%(time.time()-t),team())
    g.click('.qr .pill');g.wait_for_timeout(500);g.screenshot(path='g2.png',timeout=90000);g.click('.qr [data-q=more]');g.click('.qr .r [data-q=full]');g.wait_for_timeout(300);g.screenshot(path='g3.png',timeout=90000);g.click('.qr .full')
    D=phone('Tarde',360,640);D[1].screenshot(path='c_late.png');D[1].tap('#hs button:nth-child(5)');D[1].wait_for_selector('#c.on');g.wait_for_timeout(2500);log('entra tarde',team())
    g.reload();log('recarga');g.wait_for_function("document.getElementById('lcode')?.textContent.length===4&&document.querySelectorAll('#lpl div').length===4",timeout=150000);log(g.text_content('#lcode'),g.text_content('#lpl')[:160]);A[1].wait_for_timeout(500);log('A',A[1].evaluate("document.querySelector('.s.on').id"),'cont',g.text_content('#lcont'))
    g.click('#lout');A[1].wait_for_function("/ended/.test(document.getElementById('ov').textContent)",timeout=20000);log('sala cerrada');b.close()
