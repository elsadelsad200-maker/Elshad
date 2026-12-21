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
        state=[p.evaluate('[P.hp,E.hp,time,mode]') for p in pages]
        print(state,errors)
        assert state[0]==state[1] and not errors
        a.evaluate('home()')
        b.wait_for_function("mode==='menu'&&role==='';".rstrip(';'))
        browser.close()
finally:
    process.terminate()
    process.wait()
    http.shutdown()
