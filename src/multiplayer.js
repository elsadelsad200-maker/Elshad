let profiles = [],
  active = -1,
  friend = '';
try {
  [profiles, active] = JSON.parse(localStorage.scProfiles || '[[],-1]');
} catch {}
let guestName = '';
try {
  guestName = localStorage.getItem('scGuestName') || '';
} catch {}
function nick() {
  return profiles[active]?.[2] || guestName || 'Misafir';
}
function saveProfiles() {
  $('profile').textContent = '♙ ' + (profiles[active]?.[2] || 'Profil');
  try {
    localStorage.scProfiles = JSON.stringify([profiles, active]);
  } catch {}
}
function profileMenu() {
  popup(
    'Oyuncu profili',
    'Bu tarayıcıda saklanır. Sadece görünen ad paylaşılır.<div id=names></div><input maxlength=24 id=first placeholder="Ad"><input maxlength=24 id=family placeholder="Soyad"><input maxlength=12 id=alias placeholder="Görünen ad"><div id=warn></div>',
    'Profil oluştur',
    () => {
      let row = ['first', 'family', 'alias'].map((id) => $(id).value.trim());
      if (row.some((v) => !v)) {
        $('modal').hidden = false;
        $('warn').textContent = 'Üç alanı da doldur.';
        return;
      }
      active = profiles.push(row) - 1;
      saveProfiles();
    },
  );
  profiles.forEach(([a, b, c], i) => {
    let line = document.createElement('div'),
      use = document.createElement('button'),
      del = document.createElement('button');
    use.textContent = a + ' ' + b + ' · ' + c;
    use.onclick = () => {
      active = i;
      saveProfiles();
      home();
    };
    del.textContent = 'Sil';
    del.onclick = () => {
      if (confirm('Profil silinsin mi?')) {
        profiles.splice(i, 1);
        active = -1;
        saveProfiles();
        profileMenu();
      }
    };
    line.append(use, del);
    $('names').append(line);
  });
}
saveProfiles();

let networkTime = 90,
  role = '',
  peer,
  wire,
  other = -1,
  chosen = -1,
  pending = [],
  remote = [0, 0, false, false, []],
  acc = 0,
  shared = false,
  localKeys = [{}, {}];
const idle = () => [0, 0, false, false, []];
// Relay batches arrive several simulation steps at once. Spread playback across frames,
// draining outstanding steps at state transitions so the host and guest stop together.
const guestTicks = [];
function playGuestTicks(count) {
  while (count-- > 0 && guestTicks.length && mode === 'fight') duel(...guestTicks.shift());
  if (mode !== 'fight') guestTicks.length = 0;
}
function disconnect() {
  guestTicks.length = 0;
  if (wire) wire.onclose = null;
  social.leave();
  friend = '';
  role = '';
  other = chosen = -1;
  shared = false;
  document.body.classList.remove('shared');
  if (wire) {
    wire.onclose = wire.onmessage = null;
    wire.close();
    wire = null;
  }
  if (peer) {
    peer.close();
    peer = null;
  }
  $('lobby').hidden = true;
}
function setVersusVariant(id) {
  if (!versusModes.includes(id)) return;
  $('duoMode').value = id;
  $('duoGoal').textContent = trials[id]?.intro || '';
  $('duoGoal').hidden = !trials[id];
}
function lobby() {
  home();
  gameType = 0;
  training = false;
  $('level').hidden = false;
  $('lobby').hidden = false;
  $('menu').hidden = $('full').hidden = true;
  $('fighters').innerHTML = '';
  data.forEach((d, i) => {
    let b = document.createElement('button');
    b.innerHTML = '<img alt="" src="./assets/hero' + i + '.webp"><span>' + d[0] + '</span>';
    b.style.setProperty('--fighter', d[2]);
    b.style.color = d[2];
    b.onclick = () => {
      chosen = i;
      for (let x of $('fighters').children) x.setAttribute('aria-pressed', String(x === b));
      social.selection();
      if (role && !$('duoPair').hidden) send({ pick: i, nick: nick() });
      match();
    };
    $('fighters').append(b);
  });
  $('incoming').value = $('outgoing').value = '';
  social.enter();
}
function statusText(s) {
  $('progress').textContent = s;
}
function send(msg) {
  if (wire && (wire.readyState === 'open' || wire.readyState === 1)) wire.send(JSON.stringify(msg));
}
function match() {
  if (other < 0 || chosen < 0) return;
  if (other === chosen) {
    statusText('Aynı karakter seçildi. Biriniz değiştirin.');
    return;
  }
  if (role === 'host' && mode === 'menu') {
    let m = { start: [chosen, other, arena, options.round, Number($('duoMode').value)] };
    send(m);
    begin(m.start);
  }
}
function begin([a, b, r, seconds, variant = 0]) {
  if (
    !versusModes.includes(variant) ||
    ![a, b, r].every(Number.isInteger) ||
    !heroes[a] ||
    !heroes[b] ||
    a === b ||
    r < 0 ||
    r >= maps.length
  )
    return;
  $('lobby').hidden = true;
  gameType = variant;
  networkTime = [60, 90, 120, 180].includes(seconds) ? seconds : 90;
  P = heroes[a];
  E = heroes[b];
  arena = r;
  setArena();
  score = [0, 0];
  start();
}
function connected() {
  statusText('Bağlandı · İkiniz de farklı bir dövüşçü seçince maç başlar.');
  social.paired();
  if (role === 'host') send({ arena, variant: Number($('duoMode').value) });
  if (chosen >= 0) send({ pick: chosen, nick: nick() });
}
function receive(ev) {
  let m;
  try {
    m = JSON.parse(ev.data);
  } catch {
    return;
  }
  if (!m || typeof m !== 'object') return;
  const ok = (v) =>
    Array.isArray(v) &&
    v.length === 5 &&
    v.slice(0, 2).every((n) => Number.isFinite(n) && Math.abs(n) <= 3) &&
    Array.isArray(v[4]) &&
    v[4].length <= 32;
  if (m.input && !ok(m.input)) return;
  if (
    m.tick &&
    (!Array.isArray(m.tick) ||
      !m.tick.every((pair) => Array.isArray(pair) && pair.length === 2 && pair.every(ok)))
  )
    return;
  if (window.SOUL_ROOM_URL && role === 'host' && mode === 'menu' && /^\d{6}$/.test(m.code)) {
    social.showRoom(m.code);
    statusText('Oda kodu  ' + m.code + ' · Arkadaşını bekliyorsun');
    return;
  }
  if (window.SOUL_ROOM_URL && m.ready && mode === 'menu') {
    connected();
    return;
  }
  if (mode === 'menu') {
    if (role === 'guest' && m.variant !== undefined) setVersusVariant(m.variant);
    if (role === 'guest' && Number.isInteger(m.arena) && m.arena >= 0 && m.arena < maps.length) {
      arena = m.arena;
      $('duoArena').value = arena;
    }
    if (Number.isInteger(m.pick) && m.pick >= 0 && m.pick < heroes.length) {
      other = m.pick;
      friend = String(m.nick || 'Misafir').slice(0, 12);
      social.selection();
      match();
    }
    // A second tap can cross the host's start packet. Use the roster the host already started.
    if (role === 'guest' && Array.isArray(m.start) && chosen >= 0) begin(m.start);
    return;
  }
  if (role === 'guest') {
    if (Array.isArray(m.tick) && mode === 'fight') {
      if (wire?.relayed) {
        guestTicks.push(...m.tick.slice(0, 6));
        if (guestTicks.length > 14) playGuestTicks(guestTicks.length - 6);
      } else {
        for (let i = 0; i < m.tick.length && i < 6 && mode === 'fight'; i++) duel(...m.tick[i]);
      }
      return;
    }
    if (m.pause || m.next) playGuestTicks(guestTicks.length);
    if (Array.isArray(m.next) && m.next.length === 2 && m.next.every((x) => x === 0 || x === 1)) {
      score = m.next;
      start();
    }
    if (m.pause && mode === 'fight') pauseBoth();
    if (m.play && mode === 'pause') unpause();
  } else {
    if (Array.isArray(m.input) && mode === 'fight') {
      m.input[4] = remote[4].concat(m.input[4]).slice(-5);
      remote = m.input;
    }
    if (m.pause && mode === 'fight') stopGame();
  }
}
function attach(c) {
  wire = c;
  c.onmessage = receive;
  c.onclose = () => {
    if (wire === c) {
      home();
      popup('Bağlantı kapandı', 'Arkadaşın ayrıldı veya bağlantı kurulamadı.', 'Tekrar dene', lobby);
    }
  };
  if (peer) c.onopen = connected;
}
function room(host) {
  let code = $('room').value.trim().toUpperCase();
  if (!host && !/^[0-9]{6}$/.test(code)) return statusText('6 haneli kodu gir.');
  if (role) return statusText('Yeni bağlantı için önce Geri tuşuna bas.');
  role = host ? 'host' : 'guest';
  social.buttons();
  statusText(host ? 'Oda açılıyor…' : 'Odaya bağlanılıyor…');
  attach(new WebSocket(window.SOUL_ROOM_URL + '/room/' + (host ? 'new' : code)));
}
async function linkPeer(host) {
  try {
    let text = $('incoming').value.trim();
    if (peer && role === 'host' && !host) {
      await peer.setRemoteDescription(JSON.parse(atob(text)));
      statusText('Yanıt alındı · Bağlanıyor…');
      return;
    }
    if (role) return statusText('Yeni bağlantı için önce Geri tuşuna bas.');
    social.leave();
    $('network').textContent = 'Elle eşleştirme';
    $('pairing').hidden = true;
    $('retryNet').hidden = true;
    let offer = host ? null : JSON.parse(atob(text));
    role = host ? 'host' : 'guest';
    let pc = (peer = new RTCPeerConnection({
      iceServers: $('net').checked ? [{ urls: 'stun:stun.l.google.com:19302' }] : [],
    }));
    statusText('Bağlantı metni hazırlanıyor…');
    pc.onconnectionstatechange = () => {
      if (pc === peer && pc.connectionState === 'failed')
        statusText('Bağlantı kurulamadı. Ağı ve tarayıcı izinlerini kontrol et.');
    };
    if (host) attach(pc.createDataChannel('duel'));
    else {
      pc.ondatachannel = (e) => {
        if (pc === peer) {
          attach(e.channel);
          if (wire.readyState === 'open') connected();
        }
      };
      await pc.setRemoteDescription(offer);
    }
    await pc.setLocalDescription(host ? await pc.createOffer() : await pc.createAnswer());
    await new Promise((resolve) => {
      if (pc.iceGatheringState === 'complete') resolve();
      pc.onicegatheringstatechange = () => {
        if (pc.iceGatheringState === 'complete') resolve();
      };
      setTimeout(resolve, 6500);
    });
    if (pc !== peer) return;
    if (!pc.localDescription.sdp.includes('a=candidate:')) {
      statusText('Tarayıcı bağlantı adresi vermedi. Aynı ağda bir tarayıcıyla tekrar dene.');
      return;
    }
    $('outgoing').value = btoa(JSON.stringify(pc.localDescription));
    statusText(
      host
        ? 'Daveti gönder. Gelen yanıtı aşağıya yapıştırıp Uygula’ya bas.'
        : 'Yanıtı davet sahibine gönder ve bekle.',
    );
  } catch {
    statusText('Metni ve WebRTC desteğini kontrol et. Geri ile yeniden dene.');
  }
}
async function copyInvite() {
  let o = $('outgoing');
  o.select();
  try {
    await navigator.clipboard.writeText(o.value);
  } catch {
    document.execCommand('copy');
  }
}
function sample() {
  return [
    jx + Number(!!keys.d) - Number(!!keys.a),
    jy + Number(!!keys.s) - Number(!!keys.w),
    !!keys.k,
    !!keys.j,
    pending.splice(0),
  ];
}
function duel(a, b) {
  let dt = 1 / 60;
  const intro = introCaster();
  if (intro || freeze > 0) {
    for (let [f, list] of [
      [P, a[4]],
      [E, b[4]],
    ])
      for (let key of list)
        if (typeof key === 'string' && key.length === 1 && 'jbluiohyngr '.includes(key))
          requestMove(f, key);
    if (intro) intro.action.intro--;
    else freeze = Math.max(0, freeze - dt);
    return;
  }
  if (wait > 0) {
    step(dt);
    return;
  }
  if (!challenge.state) time -= dt;
  for (let [f, [x, z, k, j, list]] of [
    [P, a],
    [E, b],
  ]) {
    let v = direction(f),
      move = new V(-v.z * x - v.x * z, 0, v.x * x - v.z * z);
    if (shared && z < 0 && trials[gameType]) move = challenge.objectiveVector(f) || move;
    update(f, dt, move, k);
    dequeue(f, dt);
    for (let key of list)
      if (typeof key === 'string' && key.length === 1 && 'jbluiohyngr '.includes(key))
        requestMove(f, key);
    if (j) act(f, 'j');
  }
  resolveEvents(dt);
}
function multiFrame(dt) {
  if (role === 'guest') {
    if (wire?.relayed) {
      acc += dt * 60;
      const steps = Math.floor(acc);
      acc -= steps;
      playGuestTicks(steps + (guestTicks.length > 8 ? 1 : 0));
    }
    if (mode === 'fight') send({ input: sample() });
    return;
  }
  acc += dt;
  let tick = [];
  while (acc >= 1 / 60 && mode === 'fight') {
    acc -= 1 / 60;
    let pair = shared
      ? localKeys.map((k) => [0, k.back ? 1 : k.go ? -1 : 0, !!k.k, !!k.j, (k.actions || []).splice(0)])
      : [sample(), remote];
    remote = [...remote.slice(0, 4), []];
    tick.push(pair);
    duel(...pair);
  }
  if (tick.length) send({ tick });
}
function pauseBoth() {
  mode = 'pause';
  clearKeys();
  popup(
    'Mola',
    (trials[gameType] ? trials[gameType].intro + '<br>' + trials[gameType].tip + '<br>' : '') +
      (role === 'guest'
        ? 'Oda sahibi devam ettirebilir.'
        : shared && trials[gameType]
          ? 'Yaklaş tuşu önce güvenli alana götürür.'
          : 'Dövüş duraklatıldı.'),
    'Devam',
    () => {
      send({ play: 1 });
      unpause();
    },
  );
  $('resume').hidden = role === 'guest';
}
function unpause() {
  $('modal').hidden = true;
  mode = 'fight';
  clearKeys();
}
function together() {
  const id = Number($('duoMode').value);
  home();
  $('lobby').hidden = true;
  shared = true;
  chooseMode(id);
  $('tip').textContent = (trials[id]?.name || 'Düello') + ' · 1. oyuncu seçsin';
}
for (let i of [0, 1]) {
  let pad = document.createElement('div');
  $('pads').append(pad);
  for (let [key, name] of Object.entries({
    back: 'Uzaklaş',
    go: 'Yaklaş',
    k: 'Koru',
    j: 'Vur',
    u: 'I',
    i: 'II',
    h: 'Teknik',
    o: 'Ulti',
    b: 'Ağır',
    y: 'III',
    n: 'IV',
    g: 'V',
    r: 'Uyan',
    l: 'Atıl',
    ' ': 'Zıpla',
  })) {
    let b = document.createElement('button');
    pad.append(b);
    b.textContent = name;
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      let k = localKeys[i];
      k[key] = true;
      if (key.length === 1 && key !== 'k') (k.actions ??= []).push(key);
    };
    b.onlostpointercapture = b.onpointerup = b.onpointercancel = () => (localKeys[i][key] = false);
  }
}
