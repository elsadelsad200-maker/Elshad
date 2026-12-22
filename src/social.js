// Friends live in this browser. PeerJS routes calls while the lobby is open.
// A directory ID alone is not proof of identity. Pin the full public key on acceptance.
const social = (() => {
  const protocolVersion = 44;
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const personPrefix = 'soulclash41-player-',
    roomPrefix = 'soulclash41-room-';
  const keyType = { name: 'ECDSA', namedCurve: 'P-256' };
  const signing = { name: 'ECDSA', hash: 'SHA-256' };
  const encode = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
  const decode = (str) => Uint8Array.from(atob(str), (c) => c.charCodeAt(0));
  const randomBytes = (n) => crypto.getRandomValues(new Uint8Array(n));
  const codeOf = async (raw) => {
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', raw));
    return Array.from(hash.slice(0, 8), (v) => alphabet[v % 32]).join('');
  };
  const validCode = (code) =>
    typeof code === 'string' && code.length === 8 && [...code].every((c) => alphabet.includes(c));
  const safeNick = (name) =>
    typeof name === 'string'
      ? name
          .replace(/[\x00-\x1F\u202a-\u202e\u2066-\u2069]/g, '')
          .slice(0, 12)
          .trim() || 'Misafir'
      : 'Misafir';
  const bytes = (...fields) => new TextEncoder().encode(JSON.stringify(['soulclash-4.1', ...fields]));
  let generation = 0,
    directory = null,
    roomPeer = null,
    session = null,
    roomTimer,
    connectionTimer,
    service;
  let identity,
    me,
    list = [],
    roomNumber = '',
    activeLobby = false,
    tabChosen = false;
  function loadPeer() {
    if (window.Peer) return Promise.resolve();
    if (!service)
      service = new Promise((resolve, reject) => {
        let s = document.createElement('script');
        s.src = './vendor/peerjs.min.js';
        s.onload = () => (window.Peer ? resolve() : reject());
        s.onerror = reject;
        document.head.append(s);
      }).catch((e) => {
        service = null;
        throw e;
      });
    return service;
  }
  async function loadIdentity() {
    // Store a non-exportable signing key, never the profile's real name.
    const pair = await crypto.subtle.generateKey(keyType, false, ['sign', 'verify']);
    const keys = await new Promise((resolve, reject) => {
      const open = indexedDB.open('soul-clash-lobby', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('players');
      open.onerror = open.onblocked = reject;
      open.onsuccess = () => {
        const db = open.result;
        const tx = db.transaction('players', 'readwrite'),
          store = tx.objectStore('players'),
          get = store.get('device');
        get.onsuccess = () => {
          if (!get.result) store.put(pair, 'device');
        };
        tx.oncomplete = () => {
          db.close();
          resolve(get.result || pair);
        };
        tx.onabort = () => {
          db.close();
          reject(tx.error);
        };
      };
    });
    const raw = await crypto.subtle.exportKey('raw', keys.publicKey);
    return { code: await codeOf(raw), pub: encode(raw), key: keys.privateKey };
  }
  function save(next) {
    try {
      localStorage.setItem('sc-friends-' + me.code, JSON.stringify(next));
    } catch {
      statusText('Kayıt yapılamadı. Tarayıcı depolamasını kontrol et.');
      return false;
    }
    list = next;
    drawFriends();
    return true;
  }
  function add(entry) {
    return save([...list.filter((x) => x.code !== entry.code), entry]);
  }
  function drawFriends() {
    const root = $('savedFriends');
    root.replaceChildren();
    if (!list.length) return;
    for (const item of list) {
      const row = document.createElement('div'),
        tag = document.createElement('div');
      const small = document.createElement('small'),
        invite = document.createElement('button'),
        remove = document.createElement('button');
      row.className = 'friend-row';
      tag.textContent = item.name;
      small.textContent = item.code;
      tag.append(small);
      invite.textContent = 'Davet et';
      invite.className = 'main';
      invite.onclick = () => dial('invite', item.code);
      remove.textContent = '×';
      remove.setAttribute('aria-label', item.name + ' adlı arkadaşı sil');
      remove.onclick = () => {
        if (confirm(item.name + ' arkadaş listenden çıkarılsın mı?'))
          save(list.filter((x) => x !== item));
      };
      row.append(tag, invite, remove);
      root.append(row);
    }
    buttons();
  }
  function tab(friends, explicit = true) {
    tabChosen = explicit;
    $('friendsTab').setAttribute('aria-pressed', friends);
    $('roomsTab').setAttribute('aria-pressed', !friends);
    $('rooms').hidden = friends;
    $('friends').hidden = !friends;
  }
  function buttons() {
    const busy = !!(role || session || roomPeer);
    const usable = directory?.open && !busy;
    for (const id of ['addFriend', 'joinRoom', 'createRoom'])
      $(id).disabled = !(usable || (!busy && window.SOUL_ROOM_URL && id !== 'addFriend'));
    for (const b of $('savedFriends').querySelectorAll('button')) b.disabled = !usable;
    $('guestName').disabled = busy;
    $('friendsTab').disabled = !!roomPeer || !!roomNumber;
    $('shareFriend').disabled = !me;
    $('cancelCall').hidden = !session || (session.incoming && session.prompted) || !!role;
    $('duoArena').disabled = $('duoMode').disabled = role === 'guest';
    $('manual').hidden = !!session || !!roomPeer || (!!role && !!wire);
  }
  function network(text, retry = false) {
    $('network').textContent = text;
    $('retryNet').hidden = !retry;
    buttons();
  }
  function closeRoom() {
    clearTimeout(roomTimer);
    const old = roomPeer;
    roomPeer = null;
    old?.destroy();
    showRoom('');
  }
  function showRoom(number) {
    roomNumber = number;
    $('roomCode').textContent = number;
    $('newRoom').hidden = !!number;
    $('waitingRoom').hidden = !number;
    buttons();
  }
  function finishCall(text, reply) {
    const s = session;
    if (!s) return;
    session = null;
    clearTimeout(s.timer);
    $('knock').hidden = true;
    if (reply && s.conn.open) {
      s.conn.send({ type: reply });
      setTimeout(() => s.conn.close(), 350);
    } else s.conn.close();
    buttons();
    statusText(text);
  }
  function leave() {
    generation++;
    activeLobby = false;
    clearTimeout(connectionTimer);
    if (session) finishCall('');
    closeRoom();
    const old = directory;
    directory = null;
    old?.destroy();
    $('knock').hidden = true;
  }
  function serviceLost(node, why) {
    if (node !== directory || !activeLobby) return;
    if (role && wire) return; // Established WebRTC sessions can survive signaling loss.
    clearTimeout(connectionTimer);
    directory = null;
    node.destroy();
    if (session) finishCall('Bağlantı kesildi.');
    closeRoom();
    network(why, true);
  }
  async function enter() {
    const gen = ++generation;
    activeLobby = true;
    $('lobby').scrollTop = 0;
    $('manual').open = false;
    $('manual').hidden = false;
    $('pairing').hidden = false;
    $('duoPair').hidden = true;
    $('room').value = $('friendCode').value = '';
    $('guestName').value = guestName;
    $('guestField').hidden = !!profiles[active];
    $('duoMode').replaceChildren(...versusModes.map((i) => new Option(trials[i]?.name || labels[i], i)));
    setVersusVariant(0);
    $('duoArena').replaceChildren(...skies.map(([name], i) => new Option(name, i)));
    $('duoArena').value = arena;
    tab(!!list.length, false);
    statusText('Bir dövüşçü seç, sonra oda kur veya arkadaşını davet et.');
    network('Bağlanıyor…');
    try {
      identity ??= loadIdentity();
      const [device] = await Promise.all([identity, loadPeer()]);
      if (gen !== generation) return;
      me = device;
      $('myCode').textContent = me.code;
      try {
        list = JSON.parse(localStorage.getItem('sc-friends-' + me.code) || '[]').filter(
          (x) => validCode(x?.code) && typeof x.pub === 'string',
        );
      } catch {
        list = [];
      }
      drawFriends();
      if (list.length && !tabChosen) tab(true, false);
      const node = (directory = new Peer(personPrefix + me.code));
      connectionTimer = setTimeout(() => serviceLost(node, 'Servise ulaşılamadı'), 16000);
      node.on('open', () => {
        if (directory !== node) return;
        clearTimeout(connectionTimer);
        network('Çevrimiçi');
      });
      node.on('connection', (c) => incoming(node, c));
      node.on('disconnected', () => serviceLost(node, 'Bağlantı kesildi'));
      node.on('error', (e) => {
        if (node !== directory) return;
        if (e.type === 'peer-unavailable') {
          if (session && !session.incoming)
            finishCall(
              session.kind === 'room'
                ? 'Oda bulunamadı. Kodu kontrol et.'
                : 'Oyuncuya ulaşılamadı. İkiniz de lobiyi açık tutun.',
            );
        } else if (e.type === 'unavailable-id')
          serviceLost(node, 'Diğer oyun sekmesini kapatıp tekrar dene.');
        else if (node.destroyed || !node.open) serviceLost(node, 'Bağlantı kurulamadı');
      });
    } catch {
      identity = null;
      if (gen === generation)
        network('Bağlanılamadı. İnterneti ve tarayıcı saklama iznini kontrol et.', true);
    }
  }
  function selection() {
    const mine = data[chosen]?.[0] || 'Seçim bekleniyor';
    const theirs = data[other]?.[0] || 'Seçim bekleniyor';
    $('duoPair').textContent = mine + '   /   ' + (friend || 'Rakip') + ' · ' + theirs;
    if (other >= 0 && other === chosen) statusText('Aynı dövüşçüyü seçtiniz. Biriniz değiştirsin.');
    else if (!role && !session && !roomPeer && chosen >= 0)
      statusText(mine + ' seçildi. Oda kurabilir veya arkadaşını davet edebilirsin.');
    else if (role && wire && chosen >= 0 && other < 0) statusText('Rakibin dövüşçü seçmesi bekleniyor.');
  }
  function paired() {
    clearTimeout(roomTimer);
    $('duoPair').hidden = false;
    $('pairing').hidden = $('manual').hidden = true;
    $('knock').hidden = true;
    network(wire?.relayed ? 'Eşleştiniz · Yedek bağlantı' : 'Eşleştiniz');
    selection();
    $('lobby').scrollTop = 0;
  }
  function hostRoom() {
    if (session || role || roomPeer) return;
    if (window.SOUL_ROOM_URL) {
      room(true);
      return;
    }
    if (!directory?.open) return;
    const code = Array.from(randomBytes(6), (n) => n % 10).join('');
    const node = (roomPeer = new Peer(roomPrefix + code));
    statusText('Oda açılıyor…');
    buttons();
    const fail = () => {
      if (roomPeer === node && !role) {
        if (session) finishCall('');
        closeRoom();
        statusText('Oda açılamadı. Tekrar dene.');
      }
    };
    roomTimer = setTimeout(fail, 16000);
    node.on('open', () => {
      if (roomPeer !== node) return;
      clearTimeout(roomTimer);
      showRoom(code);
      statusText('Oda hazır. Arkadaşın katılınca isteği onayla.');
      roomTimer = setTimeout(() => {
        if (!role && node === roomPeer) {
          if (session) finishCall('');
          closeRoom();
          statusText('Odanın 5 dakikalık bekleme süresi doldu.');
        }
      }, 300000);
    });
    node.on('connection', (c) => incoming(node, c));
    node.on('error', (e) => {
      if (e.type !== 'webrtc') fail();
    });
    node.on('disconnected', fail);
  }
  function incoming(node, c) {
    const kind = c.metadata?.kind;
    const allowed =
      node === roomPeer
        ? kind === 'room'
        : node === directory && ['add', 'invite'].includes(kind) && !roomPeer;
    if (
      !allowed ||
      !activeLobby ||
      role ||
      session ||
      !c.peer.startsWith(personPrefix) ||
      !validCode(c.peer.slice(personPrefix.length))
    ) {
      c.on('open', () => {
        c.send({ type: 'busy' });
        setTimeout(() => c.close(), 350);
      });
      return;
    }
    connect(c, kind, true, c.peer.slice(personPrefix.length));
  }
  function dial(kind, code) {
    if (kind === 'room') {
      if (!/^[0-9]{6}$/.test(code)) return statusText('6 haneli oda kodunu gir.');
      if (window.SOUL_ROOM_URL) {
        room(false);
        return;
      }
    } else if (!validCode(code)) return statusText('8 karakterli arkadaş kodunu kontrol et.');
    if (!directory?.open || session || role || roomPeer) return;
    if (kind !== 'room' && code === me.code) return statusText('Bu senin kendi kodun.');
    if (kind === 'add' && list.some((x) => x.code === code))
      return statusText('Zaten arkadaşsınız. Listeden davet gönderebilirsin.');
    const target = (kind === 'room' ? roomPrefix : personPrefix) + code;
    const c = directory.connect(target, {
      serialization: 'json',
      reliable: true,
      metadata: { kind, bridge: encode(randomBytes(32)) },
    });
    if (!c) return statusText('Bağlantı açılamadı. Tekrar dene.');
    connect(c, kind, false, code);
  }
  function connect(direct, kind, incoming, code) {
    const conn = duelTransport(direct, incoming, (message) => {
      if (session?.conn === conn) statusText(message);
    });
    const s = (session = {
      conn,
      kind,
      incoming,
      code,
      nonce: encode(randomBytes(16)),
      verified: false,
    });
    buttons();
    statusText('Doğrudan bağlantı deneniyor… İki ekranda da oyunu açık tutun.');
    const timeout = (ms, msg) => {
      clearTimeout(s.timer);
      s.timer = setTimeout(() => {
        if (s === session) finishCall(msg);
      }, ms);
    };
    timeout(
      19000,
      'Bağlantı kurulamadı. İki telefonda da sayfayı yenileyip aynı sürümde tekrar deneyin.',
    );
    const lost = () => {
      if (session === s) finishCall('Bağlantı kapandı. Tekrar deneyebilirsin.');
    };
    conn.on('close', lost);
    conn.on('error', lost);
    conn.on('open', () => {
      if (s !== session) return;
      statusText((conn.relayed ? 'Yedek bağlantı kuruldu. ' : '') + 'Oyuncu doğrulanıyor…');
      conn.send({ type: 'hello', challenge: s.nonce, version: protocolVersion });
    });
    conn.on('data', async (msg) => {
      if (s !== session || !msg || typeof msg !== 'object') return;
      try {
        if (['busy', 'decline', 'cancel'].includes(msg.type)) {
          finishCall(
            msg.type === 'busy'
              ? 'Oyuncu şu an meşgul.'
              : msg.type === 'cancel'
                ? 'İstek iptal edildi.'
                : 'İstek reddedildi.',
          );
          return;
        }
        if (
          msg.type === 'hello' &&
          !s.answered &&
          typeof msg.challenge === 'string' &&
          msg.challenge.length === 24
        ) {
          // Both players must simulate the same arena, objectives and cinematic holds.
          if (kind !== 'add' && msg.version !== protocolVersion) {
            finishCall('Sürümler farklı. İkiniz de oyunu kapatıp güncel bağlantıyı açın.', 'cancel');
            return;
          }
          s.answered = true;
          const name = safeNick(nick());
          const proof = await crypto.subtle.sign(signing, me.key, bytes(kind, msg.challenge, name));
          if (s === session) conn.send({ type: 'proof', pub: me.pub, proof: encode(proof), name });
          return;
        }
        if (msg.type === 'proof' && !s.checking) {
          s.checking = true;
          if (msg.pub?.length !== 88 || msg.proof?.length !== 88) throw Error();
          const raw = decode(msg.pub),
            theirCode = await codeOf(raw),
            name = safeNick(msg.name);
          const known = list.find((x) => x.code === theirCode);
          if (
            ((incoming || kind !== 'room') && theirCode !== code) ||
            (known && known.pub !== msg.pub) ||
            theirCode === me.code
          )
            throw Error();
          const key = await crypto.subtle.importKey('raw', raw, keyType, false, ['verify']);
          if (!(await crypto.subtle.verify(signing, key, decode(msg.proof), bytes(kind, s.nonce, name))))
            throw Error();
          if (s !== session) return;
          if (kind === 'invite' && !known) {
            finishCall('Önce arkadaş ekle.', 'decline');
            return;
          }
          s.entry = { code: theirCode, name, pub: msg.pub };
          s.verified = true;
          conn.send({ type: 'verified' });
        }
        if (msg.type === 'verified') s.confirmed = true;
        if (!s.verified || !s.confirmed) return;
        if (!s.prompted) {
          s.prompted = true;
          buttons();
          timeout(60000, 'İstek zaman aşımına uğradı.');
          if (!incoming) {
            statusText('İstek gönderildi. Karşı tarafın onayı bekleniyor.');
          } else {
            const who = s.entry.name + ' · ' + s.entry.code;
            $('knockText').textContent =
              who +
              ' — ' +
              { add: 'Arkadaşlık isteği', invite: 'Düello daveti', room: 'Odana katılmak istiyor' }[
                kind
              ];
            $('knock').hidden = false;
            $('lobby').scrollTop = 0;
            beep(640, 0.26, 980);
            statusText('Yalnızca tanıdığın bir oyuncuysa kabul et.');
          }
        }
        if (!incoming && msg.type === 'accepted') approved(s);
        if (!incoming && msg.type === 'saved' && kind === 'add') {
          finishCall('Arkadaş eklendi. Artık doğrudan davet edebilirsin.');
        }
        if (incoming && kind === 'add' && s.accepted && msg.type === 'ack') {
          if (!add(s.entry)) {
            finishCall('Kayıt yapılamadı.', 'decline');
            return;
          }
          tab(true);
          finishCall('Arkadaş eklendi.', 'saved');
        }
      } catch {
        if (session === s) finishCall('Oyuncu kimliği doğrulanamadı.');
      }
    });
  }
  function approved(s) {
    if (s.kind === 'add') {
      if (s.incoming) {
        s.accepted = true;
        $('knock').hidden = true;
        s.conn.send({ type: 'accepted' });
      } else {
        if (!add(s.entry)) {
          finishCall('Arkadaş kaydedilemedi.', 'cancel');
          return;
        }
        $('friendCode').value = '';
        s.conn.send({ type: 'ack' });
      }
      return;
    }
    // The existing lockstep simulation takes over this reliable channel.
    const c = s.conn;
    if (s.incoming) c.send({ type: 'accepted' });
    session = null;
    clearTimeout(s.timer);
    friend = s.entry.name;
    const known = list.find((x) => x.code === s.entry.code);
    if (known && known.name !== friend) add(s.entry);
    role = (s.kind === 'room' ? s.incoming : !s.incoming) ? 'host' : 'guest';
    const channel = {
      relayed: c.relayed,
      readyState: 'open',
      send: (payload) => c.send(payload),
      close: () => c.close(),
    };
    attach(channel);
    c.on('data', (payload) => {
      if (typeof payload === 'string' && payload.length <= 8192) channel.onmessage?.({ data: payload });
    });
    c.on('close', () => channel.onclose?.());
    c.on('error', () => channel.onclose?.());
    connected();
  }
  async function share(kind, code) {
    if (!code) return;
    const url = new URL(location.href);
    url.hash = kind + '=' + code;
    const text = (kind === 'oda' ? 'Soul Clash oda kodum · ' : 'Soul Clash arkadaş kodum · ') + code;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Soul Clash', text, url: url.href });
        return;
      }
      await navigator.clipboard.writeText(url.href);
      statusText('Bağlantı kopyalandı.');
    } catch (e) {
      if (e.name !== 'AbortError') statusText('Kodu arkadaşına söyleyebilirsin · ' + code);
    }
  }
  function readLink() {
    if (mode !== 'menu' || role || session || roomPeer) return;
    const section = location.hash.slice(1);
    if (['arkadaslar', 'odalar'].includes(section)) {
      if ($('lobby').hidden) lobby();
      tab(section === 'arkadaslar');
      history.replaceState(null, '', location.pathname + location.search);
      return;
    }
    const params = new URLSearchParams(location.hash.slice(1)),
      code = params.get('arkadas') || params.get('oda');
    if (!code) return;
    const isFriend = params.has('arkadas');
    if (isFriend ? !validCode(code) : !/^\d{6}$/.test(code)) return;
    if ($('lobby').hidden) lobby();
    tab(isFriend);
    $(isFriend ? 'friendCode' : 'room').value = code;
    statusText(
      isFriend ? 'Arkadaş kodu hazır. İstek gönder.' : 'Oda kodu hazır. Katıl düğmesine dokun.',
    );
    history.replaceState(null, '', location.pathname + location.search);
  }
  $('roomsTab').onclick = () => tab(false);
  $('friendsTab').onclick = () => tab(true);
  $('retryNet').onclick = () => {
    const friends = !$('friends').hidden,
      room = $('room').value,
      code = $('friendCode').value;
    leave();
    enter();
    tab(friends);
    $('room').value = room;
    $('friendCode').value = code;
    selection();
  };
  $('guestName').oninput = () => {
    guestName = safeNick($('guestName').value);
    if (!$('guestName').value.trim()) guestName = '';
    try {
      localStorage.setItem('scGuestName', guestName);
    } catch {}
  };
  $('duoMode').onchange = () => {
    if (role === 'guest') return;
    const variant = Number($('duoMode').value);
    setVersusVariant(variant);
    if (role === 'host' && !$('duoPair').hidden) send({ variant });
  };
  $('duoArena').onchange = () => {
    if (role === 'guest') return;
    arena = Number($('duoArena').value);
    if (role === 'host' && !$('duoPair').hidden) send({ arena });
  };
  $('createRoom').onclick = hostRoom;
  $('joinForm').onsubmit = (e) => {
    e.preventDefault();
    dial('room', $('room').value.trim());
  };
  $('friendForm').onsubmit = (e) => {
    e.preventDefault();
    dial('add', $('friendCode').value.trim().toUpperCase());
  };
  $('closeRoom').onclick = () => {
    if (role) return lobby();
    if (session) finishCall('', 'cancel');
    closeRoom();
    statusText('Oda kapatıldı.');
  };
  $('accept').onclick = () => {
    if (session?.incoming && session.prompted && !session.accepted) approved(session);
  };
  $('decline').onclick = () => finishCall('İstek reddedildi.', 'decline');
  $('cancelCall').onclick = () => finishCall('İstek iptal edildi.', 'cancel');
  $('shareRoom').onclick = () => share('oda', roomNumber);
  $('shareFriend').onclick = () => share('arkadas', me?.code);
  return { leave, enter, selection, paired, showRoom, readLink, buttons };
})();
