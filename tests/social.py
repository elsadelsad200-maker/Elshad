"""Two isolated Firefox profiles, real PeerJS + WebRTC. No external service needed.
Requires Playwright Firefox, peerjs CLI from npm peer@1.0.2 and a display.
Run from repository root with xvfb-run -a python -u tests/social.py on Linux.
"""
import json
import os
import shutil
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from subprocess import Popen, DEVNULL
from threading import Thread

from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def online(p):
    p.wait_for_function("""document.getElementById('network')?.textContent === 'Çevrimiçi'""")


def message(p, expected):
    p.wait_for_function("value => $('progress').textContent.includes(value)", arg=expected)


def choose(p, index):
    p.locator('#fighters button').nth(index).click()


def shared_link(p, selector):
    # Capture the payload at the platform boundary. No invite is sent to an outside app.
    p.evaluate('''() => {
      window.sharePayload = null
      Object.defineProperty(navigator, 'share', {configurable:true, value:async payload => {
        window.sharePayload = payload
      }})
    }''')
    p.locator(selector).click()
    return p.evaluate('window.sharePayload.url')


def pair(a, b, variant):
    for p in (a, b):
        p.wait_for_function("mode==='fight' && wait<=0")
    assert a.evaluate("role") == 'host' and b.evaluate("role") == 'guest'
    if forced or local:
        for p in (a,b):
            assert bool(p.evaluate("wire.relayed")) == forced
            assert p.evaluate("Boolean(window.mqtt)") == forced
    a.keyboard.press('n' if variant==5 else 'u')
    b.wait_for_function("E.hp < 100")
    if variant == 5:
        a.keyboard.down('w')
        a.wait_for_function("challenge.state.points[0] > 0")
        a.keyboard.up('w')
        b.wait_for_function("challenge.state.points[0] > 12")
    elif variant == 6:
        b.wait_for_function("challenge.state.radius < 10.75")
    a.evaluate('stopGame()')
    b.wait_for_function("mode==='pause'")
    state = [p.evaluate('[P.hp,E.hp,time,arena,mode,gameType,challenge.state?.steps,challenge.state?.radius,challenge.state?.points]') for p in (a, b)]
    assert state[0] == state[1] and state[0][5] == variant, state
    print('Yedek bağlantı' if a.evaluate('wire.relayed') else 'WebRTC', 'vuruş ve mola', state)
    a.locator('#resume').click()
    b.wait_for_function("mode==='fight'")
    b.locator('[data-k="l"]').click()
    a.wait_for_function("E.roll>0")
    b.evaluate('stopGame()')
    b.wait_for_function("mode==='pause'")
    b.keyboard.press('Escape')
    states = [p.evaluate('[P.hp,E.hp,time,mode,E.roll,E.pos.z]') for p in (a, b)]
    assert states[0] == states[1] and states[0][3] == 'pause', states
    a.evaluate("home()")
    b.wait_for_function("mode==='menu' && !role && !$('modal').hidden")
    assert 'kapandı' in b.locator('#title').inner_text()
    b.locator('#resume').click()
    a.get_by_text('İki Oyuncu', exact=True).click()
    for p in (a, b):
        online(p)


def run(browser, url, local):
    pages, errors = [], []
    for width, height in [(360, 800), (800, 360)]:
        p = browser.new_page(viewport=dict(width=width, height=height), has_touch=True)
        pages.append(p)
        p.set_default_timeout(25000)
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
        if forced:
            # The signaling path works, but no direct or TURN candidate can be selected.
            p.add_init_script('''window.RTCPeerConnection = class extends RTCPeerConnection {
              constructor(config) { super({...config,iceServers:[],iceTransportPolicy:'relay'}) }
            }''')
            if local:
                p.add_init_script("window.SOUL_MQTT_URL=" + json.dumps('ws://127.0.0.1:9034/mqtt'))
        if local:
            # Only point the real library at the local broker. No substitute for the data channel.
            p.add_init_script("""
              Object.defineProperty(window, 'Peer', {configurable:true, set(PeerJS) {
                Object.defineProperty(window, 'Peer', {value:class extends PeerJS {
                  constructor(id) {
                    super(id, {host:'127.0.0.1', port:9021, secure:false, config:{iceServers:[]}})
                  }
                }})
              }})
            """)
        p.goto(url)
        p.get_by_text('İki Oyuncu', exact=True).click()
        p.evaluate("options.quality=1;options.fps=30;saveOptions()")
        online(p)
        p.locator('#friendsTab').click()
    a, b = pages
    try:
        for width, height in [(360, 800), (390, 844), (412, 915), (800, 360), (844, 390), (915, 412),
                              (1280, 720), (1920, 1080)]:
            a.set_viewport_size(dict(width=width, height=height))
            for tab in ('#roomsTab', '#friendsTab'):
                a.locator(tab).click()
                assert a.evaluate('''() => [...document.querySelectorAll('#lobby button, #lobby input, #lobby select')]
                    .every(node => { const r=node.getBoundingClientRect()
                      return r.left>=0 && r.right<=innerWidth+0.5 })'''), (width, height, tab)
        a.set_viewport_size(dict(width=360, height=800))
        for p in pages:
            assert p.evaluate("$('lobby').scrollWidth <= $('lobby').clientWidth")
        code = a.locator('#myCode').inner_text()
        assert len(code) == 8 and code != b.locator('#myCode').inner_text()
        a.locator('#guestName').fill('Deniz')
        a.locator('#friendCode').fill(code)
        a.locator('#addFriend').click()
        message(a, 'kendi kodun')
        invitation = shared_link(a, '#shareFriend')
        assert invitation == url + '#arkadas=' + code
        b.goto(invitation)
        online(b)
        b.wait_for_function("expected => $('friendCode').value===expected", arg=code)
        b.locator('#guestName').fill('Bora')
        b.locator('#addFriend').click()
        a.wait_for_selector('#accept')
        assert 'Bora' in a.locator('#knock').inner_text()
        a.locator('#accept').click()
        for p, friend in [(a, 'Bora'), (b, 'Deniz')]:
            message(p, 'Arkadaş eklendi')
            assert friend in p.locator('#savedFriends').inner_text()
        print('Arkadaş bağlantısı ve karşılıklı kayıt geçti')
        a.reload()
        a.goto(url + '#arkadaslar')
        online(a)
        assert a.locator('#myCode').inner_text() == code
        a.locator('.friend-row .main').click()
        b.locator('#decline').click()
        message(a, 'reddedildi')
        a.locator('.friend-row .main').click()
        b.wait_for_selector('#knock')
        a.locator('#cancelCall').click()
        message(b, 'iptal edildi')
        print('Yeniden yükleme, ret ve iptal geçti')
        choose(a, 0)
        choose(b, 0)
        a.locator('.friend-row .main').click()
        b.locator('#accept').click()
        message(a, 'Aynı')
        a.locator('#duoArena').select_option('1')
        b.wait_for_function("$('duoArena').disabled && $('duoArena').value==='1'")
        a.locator('#duoMode').select_option('6')
        b.wait_for_function("$('duoMode').disabled && $('duoMode').value==='6'")
        choose(b, 1)
        pair(a, b, 6)
        print('Kayıtlı davet, arena seçimi ve ayrılma geçti')
        a.goto(url + '#odalar')
        a.locator('#createRoom').click()
        a.wait_for_selector('#roomCode')
        number = a.locator('#roomCode').inner_text()
        assert len(number) == 6 and number.isdigit()
        invitation = shared_link(a, '#shareRoom')
        assert invitation == url + '#oda=' + number
        b.goto(invitation)
        b.wait_for_function("n => $('room').value===n", arg=number)
        online(b)
        b.locator('#joinRoom').click()
        a.locator('#decline').click()
        message(b, 'reddedildi')
        assert a.locator('#roomCode').inner_text() == number
        choose(a, 5)
        choose(b, 4)
        a.locator('#duoMode').select_option('5')
        b.locator('#joinRoom').click()
        a.wait_for_selector('#accept')
        assert 'katılmak' in a.locator('#knock').inner_text()
        a.locator('#accept').click()
        pair(a, b, 5)
        print('Oda bağlantısı, ret sonrası katılma ve maç geçti')
        a.goto(url + '#odalar')
        a.locator('#createRoom').click()
        a.wait_for_selector('#roomCode')
        number = a.locator('#roomCode').inner_text()
        a.locator('#closeRoom').click()
        b.locator('#roomsTab').click()
        b.locator('#room').fill(number)
        b.locator('#joinRoom').click()
        message(b, 'bulunamadı')
        b.locator('#friendsTab').click()
        b.once('dialog', lambda d: d.accept())
        b.locator('.friend-row button:last-child').click()
        assert b.locator('.friend-row').count() == 0
        assert not errors, errors
        print('Kapalı oda, arkadaş silme ve sayfa hata kontrolü geçti')
    except Exception:
        for p in pages:
            print(p.evaluate("""[mode,role,$('network').textContent,$('progress').textContent,
              !$('knock').hidden,$('title').textContent,wire?.readyState]"""))
        print(errors)
        raise


http = ThreadingHTTPServer(('127.0.0.1', 0), Quiet)
Thread(target=http.serve_forever, daemon=True).start()
local = not os.getenv('PUBLIC_BROKER')
forced = bool(os.getenv('TEST_FALLBACK'))
node = mqtt = None
try:
    if forced and local:
        mqtt = Popen([shutil.which('node'), 'tests/mqtt.cjs'])
    if local:
        node = Popen([shutil.which('peerjs'), '--port', '9021', '--host', '127.0.0.1'], stdout=DEVNULL)
    with sync_playwright() as pw:
        browser = pw.firefox.launch(headless=False, firefox_user_prefs={
            'webgl.force-enabled': True, 'gfx.webrender.software': True,
        })
        print('Firefox', browser.version)
        run(browser, os.getenv('GAME_URL', f'http://127.0.0.1:{http.server_port}/'), local)
        browser.close()
finally:
    if node:
        node.terminate()
        node.wait()
    if mqtt:
        assert mqtt.poll() is None
        mqtt.terminate()
        mqtt.wait()
    http.shutdown()
