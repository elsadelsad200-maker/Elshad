"""Run with python tests/verify.py, with Chromium and playwright installed."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import shutil
import tempfile
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    (Path(tmp)/'Elshad').symlink_to(root,target_is_directory=True)
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=tmp))
    Thread(target=server.serve_forever,daemon=True).start()
    br=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    p=br.new_page(has_touch=True)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    p.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
    p.goto(f'http://127.0.0.1:{server.server_port}/Elshad/')
    ev=p.evaluate
    assert not errors,errors
    p.wait_for_selector('#loading',state='detached')
    print('Dövüş kontrolleri',ev((root/'tests/combat.js').read_text()),flush=True)
    print('Yeni modlar',ev((root/'tests/challenges.js').read_text()),flush=True)
    print('Renga ve Soren',ev((root/'tests/domains.js').read_text()),flush=True)
    print('Model ve efektler',ev((root/'tests/art.js').read_text()),flush=True)
    for width,height in [(360,800),(800,360)]:
        p.set_viewport_size(dict(width=width,height=height))
        ev('resize()')
        print('Ulti kamerası',width,ev((root/'tests/camera.js').read_text()),flush=True)
    ev('home();practice.en=true;options.quality=1;saveOptions()')
    for width,height in [(360,800),(390,844),(412,915),(800,360),(844,390),(915,412),(1280,720),(1920,1080)]:
        p.set_viewport_size({'width':width,'height':height})
        ev("home();resize();render(0)")
        assert ev("""()=>[...document.querySelectorAll('nav button')].every(b=>{const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth})""")
        assert ev("""()=>{
            // End the brief panel slide before measuring the interactive layout.
            const fits = selector => {
              document.getAnimations().filter(a=>a.animationName==='enter').forEach(a=>a.finish())
              return  [...document.querySelectorAll(selector)].every(b=>{
              const r=b.getBoundingClientRect()
              return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1
            })}
            if($('mainNav').children.length!==5)return false
            modeMenu(); if(!fits('#modeList button'))throw Error('kartlar '+innerWidth)
            modeMenu(false);if(!fits('#modeList button'))throw Error('klasikler '+innerWidth)
            chooseMode(TITAN)
            if($('cards').children.length!==6||!fits('#cards button'))throw Error('altı dövüşçü '+innerWidth)
            sel=0;rival=1;mapScreen()
            if(!fits('#mapChoices button,#fightNow'))throw Error('haritalar '+innerWidth)
            return true
        }"""),(width,height)
        ev("chooseMode(1);sel=1;rival=2;launch();wait=0;render(0)")
        for side in [False,True]:
            result=ev("""left=>{
              options.left=left;saveOptions()
              const rects=[...document.querySelectorAll('#stick,#buttons button')].map(b=>b.getBoundingClientRect())
              return rects.filter((r,i)=>r.top<0||r.bottom>innerHeight||r.left<0||r.right>innerWidth||rects.some((q,j)=>j<i&&q.left<r.right&&q.right>r.left&&q.top<r.bottom&&q.bottom>r.top))
            }""",side)
            assert not result,(width,height,result)
        print(width,height,'sol / sağ',flush=True)
    p.set_viewport_size({'width':800,'height':360})
    print('Arenalar',ev("""()=>{
      let rows=[]
      for(let i=0;i<maps.length;i++){
        arena=i;start();wait=0;render(0)
        const o=obstacles[0]
        P.pos.copy(o.pos).multiplyScalar(.74);act(P,'i');for(let j=0;j<20;j++)step(tick)
        if(o.hp>0||blockAt(o.pos))throw Error('siper '+i)
        start();if(o.hp!==40)throw Error('sıfırlama')
        rows.push([skies[i][0],renderer.info.render.calls,renderer.info.memory.geometries])
      }
      return rows
    }"""),flush=True)
    print('Maçlar',ev("""()=>{
      let rows=[]
      for(let i=0;i<7;i++){
        home();chooseMode(0);sel=1;rival=2;launch();wait=0;E.pos.z=2.4
        act(P,'u');requestMove(P,'i')
        for(let j=0;j<80;j++)step(tick)
        stopGame();let paused=time;simulate(.033)
        if(mode!=='pause'||time!==paused)throw Error('duraklatma')
        unpause();E.hp=0;step(tick)
        if(mode!=='end'||score[0]!==1||events.length)throw Error('maç sonu')
        $('resume').click();render(0)
        if(P.action||P.hp!==100||E.hp!==100||P.en!==50)throw Error('rövanş')
        rows.push([scene.children.length,renderer.info.memory.geometries,renderer.info.memory.textures])
      }
      return rows
    }"""),flush=True)
    ev("home();options.left=false;saveOptions()")
    print('Mod geçişleri', ev("""()=>{
      home()
      const choose=n=>{home();chooseMode(n);sel=2;rival=1;launch()}
      const win=()=>{wait=0;E.hp=0;step(tick);$('resume').click()}
      choose(2);$('resume').click();win()
      if(streak!==1||E!==finalist||mode!=='fight')throw Error('final')
      win()
      if(page!=='select'||mode!=='menu'||$('menu').hidden)throw Error('turnuva sonu')
      choose(3);P.hp=25;E.hp=0;wait=0;step(tick);ascend(1)
      if(streak!==1||P.hp!==40||power!==1)throw Error('kule')
      choose(4);P.hp=34;win()
      if(streak!==1||P.hp!==46||record<1)throw Error('hayatta kalma')
      home();together();sel=1;rival=2;launch();wait=0
      localKeys[0].actions=['u','i'];for(let i=0;i<80;i++)multiFrame(1/60)
      if(E.hp!==69)throw Error('ortak ekran '+E.hp)
      home();return true
    }"""))
    p.locator('#mainNav').get_by_text('Oyun Modları',exact=True).click()
    p.get_by_text('Klasikler',exact=True).click()
    p.get_by_text('Antrenman',exact=True).click()
    p.locator('#cards button').first.click()
    p.locator('#cards button').nth(1).click()
    p.locator('#fightNow').click()
    p.wait_for_function("mode==='fight'&&wait<=0")
    p.locator('[data-k=x]').click()
    assert p.locator('[data-k=y]').is_visible()
    touch=p.context.new_cdp_session(p)
    def finger(selector,index,offset=0.5):
        r=p.locator(selector).bounding_box()
        return {'id':index,'x':r['x']+r['width']*offset,'y':r['y']+r['height']/2}
    move=finger('#stick',1,.8)
    strike=finger('[data-k=j]',2)
    def send_touch(kind,points):
        touch.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':points})
    send_touch('touchStart',[move])
    send_touch('touchStart',[move,strike])
    assert ev('jx>0.3&&keys.j')
    send_touch('touchEnd',[strike])
    assert ev('jx>0.3&&!keys.j')
    send_touch('touchEnd',[])
    assert ev('!jx&&!jy&&!keys.j')
    send_touch('touchStart',[move])
    send_touch('touchStart',[move,strike])
    send_touch('touchEnd',[move])
    assert ev('!jx&&!jy&&keys.j')
    send_touch('touchEnd',[])
    assert ev('!jx&&!jy&&!keys.j')
    print('İki temas geçti',flush=True)
    p.keyboard.press('Escape')
    assert ev("mode==='pause'")
    p.locator('#resume').click()
    assert ev("mode==='fight'")
    p.reload()
    assert ev('options.quality===1')
    p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
    p.wait_for_function('!!navigator.serviceWorker.controller')
    p.context.set_offline(True)
    p.reload()
    p.wait_for_selector('#loading',state='detached')
    assert ev("mode==='menu'&&heroes.length===6")
    for i in range(3):
        p.locator('#mainNav').get_by_text('Oyun Modları',exact=True).click()
        p.wait_for_function("[...$('modeList').querySelectorAll('img')].every(o=>o.complete&&o.naturalWidth>0)")
        p.locator('#modeList button').nth(i).click()
        p.locator('#cards button').nth(4).click()
        p.locator('#cards button').nth(5).click()
        p.locator('#mapChoices button').nth(6).click()
        p.locator('#fightNow').click()
        assert ev("mode==='fight'&&arena===6&&!$('objective').hidden&&gameType==="+str(i+5))
        ev('home()')
    p.context.set_offline(False)
    print('Çevrimdışı yükleme geçti')

    assert not errors,errors
    print('Chromium',br.version,'OK')
    br.close()
    server.shutdown()
