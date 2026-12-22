// Challenge rules use simulation ticks only. P and E always refer to host and guest here.
// Rendering temporarily swaps the two fighters for the guest's camera.
const SEAL = 5,
  STORM = 6,
  TITAN = 7;
const trials = {
  [SEAL]: {
    name: 'Mühür Savaşı',
    arena: 3,
    damageScale: 0.7,
    duration: 75,
    target: 12,
    radius: 2.45,
    period: 10,
    sites: [
      [0, 0],
      [3.6, -1.8],
      [-2.5, -3.3],
      [-2, 3.5],
      [3.3, 1.2],
    ],
    color: '#68f4dc',
    intro: 'Mühürde tek başına 12 saniye geçir veya rakibini yen.',
    tip: 'İkiniz de içindeyken puan durur. Ağır vuruşla rakibini çıkar. Mühür her 10 saniyede yer değiştirir.',
  },
  [STORM]: {
    name: 'Son Çember',
    arena: 2,
    knockback: 1.45,
    duration: 60,
    radius: 10.8,
    limit: 1.85,
    grace: 3,
    shrink: 32,
    interval: 30,
    damage: 5,
    color: '#abacff',
    intro: 'Daralan çemberde kal. Dışarıda kalan can kaybeder.',
    tip: 'Ağır vuruşlar daha uzağa savurur. Rakibini sınırın dışına it. Süre biterse en çok canı kalan kazanır.',
  },
  [TITAN]: {
    name: 'Titan Avı',
    arena: 6,
    knockback: 0.65,
    duration: 100,
    hp: 190,
    scale: 1.15,
    periods: [5.6, 4.7, 3.9],
    lead: [1.22, 1, 0.86],
    radius: 2.4,
    wave: 8,
    color: '#ffb15f',
    intro: 'Üç evreli Titan’ı süre bitmeden alt et.',
    tip: 'Kırmızı hedeften uzaklaş. İkinci evreden itibaren yerden yayılan dalganın üzerinden zıpla.',
  },
};
const versusModes = [0, SEAL, STORM];
const trialsKey = 'sc-challenges-1';
const trialRecords = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem(trialsKey));
    if (saved && typeof saved === 'object')
      return Object.fromEntries(
        Object.entries(saved).filter(
          ([id, row]) =>
            trials[id] && Number.isInteger(row?.wins) && row.wins > 0 && Number.isFinite(row.fastest),
        ),
      );
  } catch {}
  return {};
})();
function recordText(id) {
  const log = trialRecords[id];
  return log?.wins ? log.wins + ' zafer　·　En iyi ' + secondsText(log.fastest) + ' sn' : '';
}
function secondsText(n) {
  return n.toFixed(1).replace('.', ',');
}
const challenge = (() => {
  const stage = group(scene),
    field = group(stage),
    warning = group(stage);
  const glyphs = group(field),
    crown = group(scene),
    center = new V(),
    aim = new V();
  const tint = new T.Color();
  // The same ground marker is used for the seal, the arena boundary and the Titan's target.
  const floor = add(
    field,
    new T.Mesh(
      new T.CircleGeometry(1, 96),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { tint: { value: tint }, dim: { value: 0 } },
        vertexShader: `varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 p;uniform vec3 tint;uniform float dim;
    void main(){float r=length(p); float edge=smoothstep(.79,1.,r);
      float line=1.-smoothstep(.003,.009,abs(r-.92));
      float mark=step(.68,cos(36.*atan(p.y,p.x)))*smoothstep(.84,.89,r);
      gl_FragColor=vec4(tint, .12*(1.-dim)+.32*edge+.43*line+.35*mark);
      #include <colorspace_fragment>
    }`,
      }),
    ),
    0,
    0.078,
    0,
  );
  floor.rotation.x = -pi / 2;
  const curtain = add(
    field,
    new T.Mesh(
      new T.CylinderGeometry(1, 1, 1, 96, 1, true),
      new T.ShaderMaterial({
        transparent: true,
        side: T.DoubleSide,
        depthWrite: false,
        uniforms: { tint: { value: tint }, clock: { value: 0 } },
        vertexShader: `varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 uv0;uniform vec3 tint;uniform float clock;
    void main(){
      float h=uv0.y;float streak=pow(abs(sin(uv0.x*175.93+clock)),18.);
      gl_FragColor=vec4(tint,(.24+.46*streak)*pow(1.-h,2.)+(.44*(1.-smoothstep(.01,.05,h))));
      #include <colorspace_fragment>
    }`,
      }),
    ),
    0,
    0,
    0,
  );
  for (let i = 0; i < 4; i++) {
    const mark = group(glyphs);
    mark.rotation.y = (i * pi) / 2;
    mesh(mark, oct, '#fff9b5', 0, 0.5, 0.99, 0.042, 0.35, 0.042);
    for (let x of [-1, 1])
      cube(mark, '#fff9b5', 0.25 * x, 0.11, 0.48, 0.014, 0.009, 0.73).rotation.y = -x * 0.76;
  }
  const wave = circle(warning, 1, '#ffcf6a', 0.17);
  const strike = mesh(warning, new T.CylinderGeometry(0.36, 0.07, 14, 8), '#ffc567', 0, 7, 0);
  const lock = circle(warning, 1, '#fff1a5', 0.1);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const shard = group(crown, s * (0.43 + i * 0.18), 1.49 + i * 0.13, -0.39);
      shard.rotation.z = -s * (0.19 + i * 0.12);
      mesh(shard, oct, 0x381735, 0, 0, 0, 0.17, 0.57, 0.14);
      mesh(shard, oct, '#ffb55f', 0, 0.07, 0.08, 0.051, 0.59, 0.062);
    }
  }
  for (let j = 0; j < 7; j++) {
    const a = (j - 3) * 0.48;
    mesh(
      crown,
      oct,
      '#ffe184',
      sin(a) * 0.42,
      2.41 + 0.1 * cos(a),
      -0.18 + 0.34 * cos(a),
      0.072,
      j === 3 ? 0.32 : 0.19,
      0.056,
    ).rotation.z = -a * 0.4;
  }
  mesh(crown, loop, '#ff963f', 0, 1.85, -0.61, 1.06, 1.06, 0.37);
  bake(crown, new T.MeshBasicMaterial({ vertexColors: true }));
  let state = null;
  function reset() {
    stage.visible = field.visible = warning.visible = crown.visible = false;
    crown.removeFromParent();
    if (state?.boss) state.boss.base.scale.setScalar(1);
    state = null;
    $('objective').hidden = true;
    $('hud').classList.remove('trial');
  }
  reset();
  function startRound() {
    reset();
    const config = trials[gameType];
    if (!config) return;
    state = {
      config,
      steps: 0,
      points: [0, 0],
      owner: -1,
      exposure: [0, 0],
      radius: config.radius,
      phase: 1,
      site: 0,
      next: 240,
      cast: 0,
      shock: -1,
    };
    time = config.duration;
    stage.visible = true;
    $('objective').hidden = false;
    $('hud').classList.add('trial');
    center.set(0, 0, 0);
    field.position.copy(center);
    field.visible = gameType !== TITAN;
    glyphs.visible = gameType === SEAL;
    floor.material.uniforms.dim.value = gameType === STORM ? 1 : 0;
    if (gameType === TITAN) {
      state.boss = E;
      E.size = config.scale;
      E.base.scale.setScalar(E.size);
      E.hp = E.maxHp = E.lagHP = config.hp;
      E.root.add(crown);
      crown.visible = true;
      P.en = 80;
      warning.visible = true;
      wave.visible = strike.visible = lock.visible = false;
    }
    draw();
  }
  function inside(f) {
    return f.pos.distanceToSquared(center) <= state.radius * state.radius;
  }
  function hazard(f, n, k) {
    if (!f.hp) return;
    const damage = Math.min(n, f.hp);
    f.hp -= damage;
    floatHit(f, damage, false);
    burst(f.pos, k, 8);
    if (!f.hp) cancel(f);
  }
  function seal() {
    const s = state,
      c = s.config;
    const site = Math.floor((s.steps - 1) / (c.period * 60)) % c.sites.length;
    if (site !== s.site) {
      s.site = site;
      const [x, z] = c.sites[site];
      center.set(x, 0, z);
      field.position.copy(center);
      ripple(center, c.color, c.radius);
      say('MÜHÜR TAŞINDI', c.color, 0.65);
      beep(705, 0.18, 1040);
    }
    const a = inside(P),
      b = inside(E);
    s.owner = a === b ? (a ? -2 : -1) : a ? 0 : 1;
    if (s.owner >= 0) s.points[s.owner]++;
  }
  function storm() {
    const s = state,
      c = s.config;
    s.radius = c.radius - (c.radius - c.limit) * cl((s.steps / 60 - c.grace) / c.shrink);
    for (let i = 0; i < 2; i++) {
      const f = i ? E : P;
      if (inside(f)) s.exposure[i] = 0;
      else if (++s.exposure[i] >= c.interval) {
        hazard(f, c.damage, '#ba9dff');
        s.exposure[i] = 0;
      }
    }
  }
  function hunt() {
    const s = state,
      c = s.config;
    const phase = E.hp <= E.maxHp / 3 ? 3 : E.hp <= (E.maxHp * 2) / 3 ? 2 : 1;
    if (phase > s.phase) {
      s.phase = phase;
      E.en = Math.min(100, E.en + 16);
      burst(E.pos, c.color, 28);
      ripple(E.pos, c.color, 4);
      say('TİTAN · EVRE ' + phase, c.color, 1);
      if (!s.cast) s.next = Math.min(s.next, s.steps + 85);
    }
    if (s.steps === s.next) {
      s.lead = s.cast = Math.round(c.lead[s.phase - 1] * 60);
      s.shock = -1;
      s.next += Math.round(c.periods[s.phase - 1] * 60);
      center.copy(P.pos);
      field.position.copy(center);
      warning.position.copy(center);
      beep(510, 0.27, 190);
    }
    if (s.cast > 0 && --s.cast === 0) {
      s.shock = 0;
      s.hit = false;
      if (inside(P) && !P.inv) {
        hazard(P, 12, '#ff613b');
        s.hit = true;
        impact(12);
      }
      burst(center, '#ff7924', 30);
      beep(92, 0.34, 31);
    } else if (s.shock >= 0) {
      s.shock++;
      const d = P.pos.distanceTo(center);
      if (
        s.phase >= 2 &&
        !s.hit &&
        d <= c.wave &&
        Math.abs(d - s.shock * 0.15) < 0.34 &&
        P.air < 0.38 &&
        !P.inv
      ) {
        hazard(P, P.guard ? 3 : 9, c.color);
        s.hit = true;
      }
      if (s.shock > 55) s.shock = -1;
    }
  }
  function draw() {
    if (!state) return;
    const s = state;
    const h = gameType === STORM ? 1.18 : 0.66;
    tint.set(
      gameType === SEAL
        ? s.owner === (role === 'guest' ? 1 : 0)
          ? '#59deff'
          : s.owner >= 0
            ? '#ff6b75'
            : s.owner === -2
              ? '#ffda86'
              : '#61f9b8'
        : gameType === STORM
          ? '#b685ff'
          : '#ff4627',
    );
    field.scale.set(s.radius, 1, s.radius);
    curtain.position.y = h * 0.5 + 0.08;
    curtain.scale.y = h;
    curtain.material.uniforms.clock.value = options.reduced ? 0 : s.steps / 48;
    glyphs.rotation.y = s.steps / 110;
    if (gameType === TITAN) {
      field.visible = lock.visible = s.cast > 0;
      lock.scale.setScalar((s.radius * s.cast) / (s.lead || 1));
      crown.position.y = 0.04 * sin(s.steps / 19);
      strike.visible = s.shock >= 0 && s.shock < 15;
      strike.scale.setScalar(strike.visible ? (15 - s.shock) / 15 : 0);
      wave.visible = s.phase >= 2 && s.shock > 0;
      if (wave.visible) wave.scale.set(s.shock * 0.15, s.shock * 0.15, 1.4);
    }
  }
  function step() {
    if (!state) return false;
    state.steps++;
    time = Math.max(0, (state.config.duration * 60 - state.steps) / 60);
    if (!P.hp || !E.hp) return true;
    if (gameType === SEAL) seal();
    if (gameType === STORM) storm();
    if (gameType === TITAN) hunt();
    draw();
    return gameType === SEAL && Math.max(...state.points) >= state.config.target * 60;
  }
  function objectiveVector(f) {
    if (!state || gameType === TITAN) return null;
    const to = center.clone().sub(f.pos);
    if (to.length() < state.radius * (gameType === STORM ? 0.73 : 0.72)) return null;
    const dir = to.normalize();
    if (blockAt(f.pos.clone().addScaledVector(dir, 0.7), 0.52)) dir.applyAxisAngle(up, 1.1);
    return dir;
  }
  function steer(move) {
    if (!state || gameType === TITAN) return move;
    const to = objectiveVector(E);
    if (to) return to.multiplyScalar(0.72 + 0.07 * level);
    if (gameType === SEAL && !inside(P)) return move.multiplyScalar(0.1);
    return move;
  }
  function arrow() {
    if (shared) return ' · Yaklaş';
    aim.copy(center).sub(P.pos);
    let heading = yaw;
    if (role) {
      const v = direction(P);
      heading = Math.atan2(-v.x, -v.z);
    }
    const bearing = Math.atan2(aim.x, -aim.z) + heading;
    return ' ' + ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][(Math.round((bearing * 4) / pi) + 8) % 8];
  }
  function label() {
    const s = state;
    if (!s) return;
    let note = '',
      alert = false;
    if (gameType === SEAL) {
      const local = role === 'guest' ? 1 : 0;
      note =
        secondsText(s.points[local] / 60) +
        ' – ' +
        secondsText(s.points[1 - local] / 60) +
        '  ·  Hedef ' +
        s.config.target +
        ' sn';
      if (s.owner === -2) note += '　·　Çekişme';
      else if (shared && s.owner === 1) note += '　·　2. oyuncu';
      else if (!inside(P)) note += '　·　Mühür' + arrow();
      else note += '　·　' + (shared ? '1. oyuncu' : 'Sende');
    } else if (gameType === STORM) {
      alert = !inside(P) || (shared && !inside(E));
      note = alert
        ? 'Çembere dön' + arrow() + '　·　−' + s.config.damage + ' can'
        : 'Güvenli alan　·　' + secondsText(s.radius) + ' m';
    } else {
      alert = s.cast > 0 && inside(P);
      note =
        'Evre ' +
        s.phase +
        ' / 3　·　' +
        (s.cast
          ? alert
            ? 'Hedeften çık!'
            : 'Hedefin dışındasın'
          : s.shock >= 0 && s.phase >= 2
            ? 'Dalgayı aş!'
            : 'Titan Avı');
    }
    if (shared && gameType === STORM && alert) {
      note =
        (!inside(P) ? (!inside(E) ? 'İkiniz de' : '1. oyuncu') : '2. oyuncu') + ' dışarıda · Yaklaş';
    }
    const el = $('objective');
    el.classList.toggle('danger', alert);
    if (el.textContent !== note) el.textContent = note;
  }
  function winner() {
    if (!state) return P.hp === E.hp ? -1 : P.hp > E.hp ? 0 : 1;
    if (gameType === TITAN) return E.hp <= 0 && P.hp > 0 ? 0 : 1;
    if (P.hp && E.hp && gameType === SEAL && state.points[0] !== state.points[1])
      return state.points[0] > state.points[1] ? 0 : 1;
    return P.hp === E.hp ? -1 : P.hp > E.hp ? 0 : 1;
  }
  function finishRound(win) {
    mode = 'end';
    const elapsed = state.steps / 60,
      vs = role || shared;
    let result = state.config.name + '　·　' + secondsText(elapsed) + ' sn';
    if (gameType === SEAL)
      result +=
        '<br>Mühür süresi　' +
        (role === 'guest' ? [...state.points].reverse() : state.points)
          .map((x) => secondsText(x / 60))
          .join(' – ');
    if (gameType === TITAN && win !== 0) result += '<br>Titanın kalan canı　' + Math.ceil(E.hp);
    if (!vs && win === 0) {
      const prev = trialRecords[gameType];
      const faster = !prev || elapsed < prev.fastest;
      trialRecords[gameType] = { wins: (prev?.wins || 0) + 1, fastest: faster ? elapsed : prev.fastest };
      try {
        localStorage.setItem(trialsKey, JSON.stringify(trialRecords));
      } catch {}
      result += '<br>' + (faster ? 'Yeni rekor!　' : '') + recordText(gameType);
    }
    if (role === 'guest') result += '<br>Rövanşı oda sahibi başlatır.';
    const title =
      win < 0
        ? 'Berabere'
        : vs
          ? data[win ? E.id : P.id][0] + ' kazandı'
          : win === 0
            ? 'Zafer!'
            : time <= 0
              ? 'Süre doldu'
              : 'Yenildin';
    popup(title, result, 'Rövanş', () => {
      send({ next: [0, 0] });
      start();
    });
    $('resume').hidden = role === 'guest';
    beep(350, 0.45, win === 0 ? 880 : 118);
  }
  return {
    reset,
    startRound,
    step,
    steer,
    label,
    winner,
    finishRound,
    objectiveVector,
    get state() {
      return state;
    },
  };
})();
