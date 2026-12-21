// PeerJS sends the single-use seed only to the requested peer, over its TLS signaling path.
// MQTT carries opaque packets on per-attempt, directional topics. Neither a room number nor a
// persistent player identifier is a transport key. The lobby still verifies both device signatures.
const duelTransport = (() => {
  const endpoint = window.SOUL_MQTT_URL ?? 'wss://broker.emqx.io:8084/mqtt';
  const utf8 = new TextEncoder(),
    utf8Decoder = new TextDecoder();
  let library;
  function loadClient() {
    if (!library)
      library = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = './vendor/mqtt.min.js';
        script.onload = () => (window.mqtt?.connect ? resolve(window.mqtt) : reject());
        script.onerror = reject;
        document.head.append(script);
      }).catch((e) => {
        library = null;
        throw e;
      });
    return library;
  }

  async function routes(seed, incoming) {
    const raw = Uint8Array.from(atob(seed), (c) => c.charCodeAt(0));
    if (raw.length !== 32) throw Error('Geçersiz bağlantı');
    const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', raw));
    const topic =
      'soulclash/v41/' + Array.from(hash.slice(0, 16), (x) => x.toString(16).padStart(2, '0')).join('');
    const up = topic + '/a',
      down = topic + '/b';
    return { key, out: incoming ? down : up, into: incoming ? up : down };
  }

  function relay(seed, incoming, ready, receive, failed) {
    let client,
      paths,
      closed = false,
      subscribed = false,
      selected = false;
    let unacked = 0,
      seq = 0,
      received = 0,
      lastIn = 0,
      lastOut = 0,
      heartbeat,
      flushTimer;
    let tx = Promise.resolve(),
      rx = Promise.resolve(),
      batch = [],
      lastInput,
      backlog = 0;
    const fail = () => {
      if (!closed) failed();
    };
    // Authenticated directional messages. Permit a missed pre-subscription ready notice.
    function publish(kind, payload) {
      if (!subscribed) return;
      const text = JSON.stringify([kind, ++seq, payload]);
      lastOut = performance.now();
      tx = tx
        .then(async () => {
          const iv = crypto.getRandomValues(new Uint8Array(12));
          const cipher = await crypto.subtle.encrypt(
            { name: 'AES-GCM', iv, additionalData: utf8.encode(paths.out) },
            paths.key,
            utf8.encode(text),
          );
          const bytes = new Uint8Array(12 + cipher.byteLength);
          bytes.set(iv);
          bytes.set(new Uint8Array(cipher), 12);
          if (!client.connected) return fail();
          if (++unacked > 48) return fail();
          client.publish(paths.out, bytes, { qos: 1, retain: false }, (err) => {
            unacked--;
            if (err) fail();
          });
        })
        .catch(fail);
    }
    async function unpack(buf) {
      if (closed) return;
      let clear;
      try {
        clear = await crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: buf.slice(0, 12), additionalData: utf8.encode(paths.into) },
          paths.key,
          buf.slice(12),
        );
      } catch {
        return;
      } // Unrelated traffic on a shared broker.
      if (closed) return;
      const [kind, number, body] = JSON.parse(utf8Decoder.decode(clear));
      if (!Number.isSafeInteger(number) || number <= received) return;
      if (selected && number !== received + 1) return fail();
      received = number;
      lastIn = performance.now();
      if (kind === 'end') return fail();
      if (kind === 'ready') {
        if (!incoming) ready();
        return;
      }
      if (kind !== 'data' || !Array.isArray(body) || body.length > 32) return;
      for (const msg of body) {
        if (closed) break;
        if (typeof msg === 'string' && /^\{"(pause|play|start|next)"/.test(msg)) lastInput = null;
        receive(msg);
      }
    }
    function flush() {
      clearTimeout(flushTimer);
      flushTimer = null;
      if (batch.length) publish('data', batch.splice(0));
    }
    function send(msg) {
      if (closed) return;
      // Send changes to held controls and all discrete presses. Batch ordered 60 Hz simulation
      // ticks into at most ten regular packets/second. Lobby, pause and round changes go at once.
      let timed = false;
      if (typeof msg === 'string') {
        const m = JSON.parse(msg);
        if (m.input) {
          if (!m.input[4].length && msg === lastInput) return;
          lastInput = msg;
        }
        if (m.pause || m.play || m.next || m.start) lastInput = null;
        timed = !!m.tick || !!(m.input && !m.input[4].length);
      }
      batch.push(msg);
      if (!timed || batch.length >= 24) flush();
      else if (!flushTimer) flushTimer = setTimeout(flush, 95);
    }
    function close(notify = false) {
      if (closed) return;
      if (notify && subscribed && selected && client.connected) {
        flush();
        publish('end');
      }
      closed = true;
      clearInterval(heartbeat);
      clearTimeout(flushTimer);
      if (client) {
        const force = setTimeout(() => client.end(true), 1200);
        tx.finally(() => client.end(!notify, {}, () => clearTimeout(force)));
      }
    }
    Promise.all([loadClient(), routes(seed, incoming)])
      .then(([lib, path]) => {
        if (closed) return;
        paths = path;
        client = lib.connect(endpoint, {
          protocolVersion: 4,
          reconnectPeriod: 0,
          clean: true,
          connectTimeout: 7000,
          keepalive: 15,
          clientId:
            'sc' +
            Array.from(crypto.getRandomValues(new Uint8Array(10)), (n) =>
              n.toString(16).padStart(2, '0'),
            ).join(''),
        });
        client.on('error', fail);
        client.on('close', fail);
        client.on('message', (topic, value) => {
          if (closed || topic !== paths.into || value.length < 28 || value.length > 49152) return;
          if (++backlog > 64) return fail();
          rx = rx
            .then(() => unpack(value))
            .catch(fail)
            .finally(() => backlog--);
        });
        client.once('connect', () => {
          if (closed) return;
          client.subscribe(paths.into, { qos: 1 }, (error, granted) => {
            if (closed) return;
            if (error || !granted?.length || granted[0].qos > 1) return fail();
            subscribed = true;
            lastIn = performance.now();
            if (incoming) publish('ready');
            heartbeat = setInterval(() => {
              const now = performance.now();
              if (selected && now - lastIn > 18000) return fail();
              if (!selected && incoming) publish('ready');
              else if (selected && now - lastOut > 4500) publish('ping');
            }, 850);
          });
        });
      })
      .catch(fail);
    return {
      send,
      close,
      select() {
        selected = true;
      },
    };
  }

  // Pick one path only. The caller sends the first hello, the receiver follows that path.
  // An old peer has no fallback metadata and uses the original symmetric WebRTC handshake.
  return function transport(direct, incoming, report) {
    const seed = direct.metadata?.bridge;
    if (!endpoint || typeof seed !== 'string' || !/^[A-Za-z0-9+/]{43}=$/.test(seed)) return direct;
    const handlers = new Map();
    let path,
      backup,
      closed = false,
      tried = false,
      directLost = false;
    const timer = setTimeout(tryBackup, 4200);
    const api = {
      get open() {
        return !!path && !closed;
      },
      get relayed() {
        return !!backup && path === backup;
      },
      on(event, fn) {
        if (!handlers.has(event)) handlers.set(event, []);
        handlers.get(event).push(fn);
      },
      send(payload) {
        if (api.open) path.send(payload);
      },
      close() {
        stop(true);
      },
    };
    function emit(event, value) {
      for (const fn of handlers.get(event) || []) fn(value);
    }
    function stop(notify) {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      backup?.close(notify);
      direct.close();
      emit('close');
    }
    function choose(candidate) {
      if (path || closed || !candidate) return;
      path = candidate;
      clearTimeout(timer);
      if (candidate === direct) backup?.close();
      else {
        backup.select();
        direct.close();
      }
      emit('open');
    }
    function deliver(candidate, msg) {
      if (closed) return;
      if (!path && incoming && msg?.type === 'hello') choose(candidate);
      if (path === candidate) emit('data', msg);
    }
    function tryBackup() {
      if (closed || path || tried) return;
      tried = true;
      report('Doğrudan bağlantı gecikti. Yedek bağlantı deneniyor…');
      backup = relay(
        seed,
        incoming,
        () => choose(backup),
        (msg) => deliver(backup, msg),
        () => {
          if (closed || path === direct) return;
          backup.close();
          if (path === backup || directLost) stop(false);
          else report('Yedek hizmete ulaşılamadı. Doğrudan bağlantı bekleniyor…');
        },
      );
    }
    function lost() {
      if (closed || (path && path !== direct)) return;
      if (path === direct) return stop(false);
      directLost = true;
      tryBackup();
    }
    direct.on('open', () => {
      if (!incoming) choose(direct);
    });
    direct.on('data', (msg) => deliver(direct, msg));
    direct.on('close', lost);
    direct.on('error', lost);
    return api;
  };
})();
