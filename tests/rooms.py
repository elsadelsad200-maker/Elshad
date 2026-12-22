"""Run python tests/rooms.py with playwright and server/requirements.txt."""
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from subprocess import Popen
from playwright.sync_api import sync_playwright
import shutil

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

http=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
Thread(target=http.serve_forever,daemon=True).start()
process=Popen([sys.executable,'server/rooms.py'])
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
        pages=[]
        errors=[]
        for i in range(2):
            p=browser.new_page(viewport={'width':480,'height':300})
            pages.append(p)
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.add_init_script("window.SOUL_ROOM_URL='ws://127.0.0.1:8765'")
            p.goto(f'http://127.0.0.1:{http.server_port}/')
            p.evaluate('options.quality=1;saveOptions();lobby()')
            p.locator('#fighters button').nth(i).click()
        a,b=pages
        a.locator('#duoMode').select_option('5')
        a.evaluate('room(true)')
        a.wait_for_function("$('progress').textContent.includes('Oda kodu')")
        code=a.locator('#progress').inner_text().split()[2]
        b.locator('#room').fill(code)
        b.evaluate('room(false)')
        a.wait_for_function('mode==="fight"&&wait<=0')
        a.keyboard.press('u')
        b.wait_for_function('E.hp<100')
        a.evaluate('stopGame()')
        b.wait_for_function('mode==="pause"')
        state=[p.evaluate('[P.hp,E.hp,time,mode,gameType,challenge.state?.steps,challenge.state?.points]') for p in pages]
        print(state,errors)
        assert state[0]==state[1] and state[0][4]==5 and state[0][5]>0 and not errors
        # Steer only the host joystick. The match must finish on points after the seal moves.
        a.locator('#resume').click()
        a.evaluate('''() => {
          function follow(){
            if(mode!=='fight')return
            const target=challenge.objectiveVector(P),v=direction(P)
            jx=target ? v.x*target.z-v.z*target.x : 0
            jy=target ? -v.dot(target) : 0
            requestAnimationFrame(follow)
          }
          follow()
        }''')
        for p in pages:
            p.wait_for_function("mode==='end'",timeout=90000)
            assert p.evaluate("[challenge.state.points,challenge.state.site,P.form,E.form]")==[[720,0],1,'Victory','Defeat']
        assert b.locator('#resume').is_hidden()
        a.locator('#resume').click()
        for p in pages:
            p.wait_for_function("mode==='fight' && gameType===5 && time===75")
            assert p.evaluate("[P.hp,E.hp,challenge.state.points]")==[100,100,[0,0]]
        print('Mühür zaferi ve rövanş iki tarafta da geçti')
        a.evaluate('home()')
        b.wait_for_function("mode==='menu'&&role==='';".rstrip(';'))
        browser.close()
finally:
    process.terminate()
    process.wait()
    http.shutdown()
