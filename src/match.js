let best = 0,
  muted = false,
  peak = 0,
  total = 0,
  power = 0,
  armor = 0,
  life = 100,
  energy = 50;
try {
  best = Number(localStorage.getItem('soulTower4')) || 0;
} catch {}
function toggleSound() {
  muted = !muted;
  $('mute').textContent = muted ? 'Ses kapalı' : 'Ses açık';
}
let mode = 'menu',
  sel = -1,
  P,
  E,
  level = 2,
  time = 0,
  round = 0,
  t = 0,
  yaw = 0,
  shake = 0,
  wait = 0,
  notice = 0,
  ai = 0,
  side = 1,
  keys = {},
  jx = 0,
  jy = 0,
  sound,
  events = [],
  score = [0, 0];
const direction = (f) => f.foe.pos.clone().sub(f.pos).normalize(),
  distance = (f) => f.pos.distanceTo(f.foe.pos),
  accent = (f) => data[f.id][2];
function say(s, k = 'white', dur = 0.85) {
  $('msg').textContent = s;
  $('msg').style.color = k;
  notice = dur;
}
function event(o, d, fn) {
  let e = { o, d, left: d, fn };
  events.push(e);
  return e;
}
function clearFX() {
  clearDomains();
  endPortrait();
  freeze = 0;
  shards.count = 0;
  pool.forEach((b) => (b.life = 0));
  for (let f of [P, E])
    if (f) {
      cancel(f);
      if (f.spirit) f.spirit.visible = false;
      f.trail.visible = false;
      removeClone(f);
    }
  document.querySelectorAll('.float').forEach((o) => o.remove());
  events.forEach((a) => a.o.removeFromParent());
  events = [];
}
function reset(f) {
  f.spiritCD = 0;
  f.spiritHeal = false;
  resetCombat(f);
  f.base.scale.setScalar(1);
  f.root.position.y = 0;
  Object.assign(f, {
    parry: 0,
    held: false,
    rage: 0,
    awoken: false,
    air: 0,
    vy: 0,
    jumpCd: 0,
    dive: false,
    queued: null,
    move: null,
    block: false,
    hp: 100,
    maxHp: 100,
    size: 1,
    en: 50,
    run: 0,
    stun: 0,
    hit: 0,
    dash: 0,
    shield: 0,
    guard: false,
    cast: 0,
    chain: 0,
    cd: 0,
    bind: 0,
    inv: 0,
    combo: 0,
    window: 0,
    ult: 0,
    velocity: new V(),
    dir: new V(),
    spin: false,
    lagHP: 100,
  });
  f.base.visible = true;
}
function start() {
  document.body.classList.toggle('shared', shared);
  acc = 0;
  document.body.classList.remove('front');
  deck = 0;
  rebuildButtons();
  shake = 0;

  enableAudio();
  setArena();
  clearFX();
  heroes.forEach((f) => (f.base.visible = false));
  reset(P);
  reset(E);
  peak = total = 0;
  if (gameType === 4) {
    P.hp = life;
    P.en = energy;
  }
  if (gameType === 3) {
    P.hp = life;
    P.en = energy;
    E.en = Math.min(100, 35 + streak * 8);
  }
  side = 0;
  E.block = false;
  P.foe = E;
  E.foe = P;
  P.pos.set(0, 0, 4);
  E.pos.set(0, 0, -4);
  mode = 'fight';
  yaw = 0;
  time = role ? networkTime : options.round;
  wait = training ? 0.2 : 1.4;
  if (training) {
    P.en = 100;
    if (P.id === 3) P.hp = 65;
  }
  ai = 0.3;
  P.root.rotation.y = pi;
  E.root.rotation.y = 0;
  round = score[0] + score[1] + 1;
  challenge.startRound();
  clearKeys();
  $('menu').hidden = $('modal').hidden = $('full').hidden = true;
  $('hud').hidden = false;
  for (let [f, id, j] of role === 'guest'
    ? [
        [E, 'a', 1],
        [P, 'b', 0],
      ]
    : [
        [P, 'a', 0],
        [E, 'b', 1],
      ]) {
    $(id).innerHTML =
      data[f.id][0] +
      '　' +
      (trials[gameType]
        ? gameType === TITAN && f === E
          ? 'TİTAN'
          : ''
        : '◆'.repeat(score[j]) + '◇'.repeat(2 - score[j])) +
      '<i><mark></mark><b></b></i><i><b></b></i><img alt="" src="./assets/hero' +
      f.id +
      '.webp"><output></output><div class="guard"></div>';
    $(id).style.color = accent(f);
    if (role)
      $(id).firstChild.textContent =
        (id === 'a' ? nick() : friend) + ' · ' + $(id).firstChild.textContent;
  }
  $('buttons').style.setProperty('--a', accent(role === 'guest' ? E : P));
  say(
    trials[gameType]?.name ||
      (training
        ? 'ANTRENMAN'
        : gameType === 3
          ? 'KAT ' + (streak + 1)
          : gameType === 2
            ? 'TUR ' + (streak + 1) + ' / 2'
            : gameType === 4
              ? 'HAYATTA KALMA'
              : 'RAUNT ' + round),
    '#ffe7b0',
    1.3,
  );
  beep(240, 0.26, 610);
}
function popup(title, text, btn, fn) {
  $('resume').hidden = false;
  $('modal').hidden = false;
  $('title').textContent = title;
  $('info').innerHTML = text;
  $('resume').textContent = btn;
  $('resume').onclick = () => {
    $('modal').hidden = true;
    fn();
  };
}
function stopGame() {
  if (mode !== 'fight') return;
  if (role || shared) {
    send({ pause: 1 });
    // A guest must still consume the host's in-flight ticks until its pause acknowledgement arrives.
    if (role !== 'guest') pauseBoth();
    return;
  }
  mode = 'pause';
  clearKeys();
  popup(
    'Mola',
    trials[gameType]
      ? trials[gameType].intro + '<br><br>' + trials[gameType].tip
      : '<strong>' +
          data[P.id][0] +
          '</strong>　' +
          [
            'Çember kapanana kadar darbe alma. Kurt saldırısı can da yeniler.',
            'Zincirle rakibini çek. Avuç basıncı yalnızca yakında işler ve savunmayı kırar.',
            'Kalkan açıkken gelen atışları savuştur. Atıl tuşu hızını artırır.',
            'Sarmaşık rakibi sabitler. Ardından klonla saldır.',
            rules[RENGA].tip,
            rules[SOREN].tip,
          ][P.id] +
          '<br><br>U · ' +
          data[P.id][5] +
          '　I · ' +
          data[P.id][6] +
          '　O · ' +
          data[P.id][7],
    'Devam et',
    () => (mode = 'fight'),
  );
}
function ascend(choice) {
  if (choice === 0) life = Math.min(100, life + 35);
  if (choice === 1) power++;
  if (choice === 2) armor++;
  let i = (E.id + 1) % heroes.length;
  E = heroes[i === P.id ? (i + 1) % heroes.length : i];
  start();
}
function finish() {
  const result = challenge.winner();
  for (let f of [P, E]) {
    f.form = (f === P ? 0 : 1) === result ? 'Victory' : 'Defeat';
    f.body.rotation.x = f.form === 'Defeat' ? 0.94 : -0.15;
    f.body.position.y = f.form === 'Defeat' ? 0.44 : 1;
    f.head.rotation.x = f.form === 'Defeat' ? 0.3 : -0.3;
  }

  if (trials[gameType]) return challenge.finishRound(result);
  if (gameType === 3) {
    mode = 'end';
    let summary = 'En iyi kombo ' + peak + '   ·   Hasar ' + Math.round(total);
    if (P.hp <= E.hp) {
      popup(
        'Kule yolculuğu bitti',
        streak + ' kat geçtin · Rekor ' + best + '<br>' + summary,
        'Yeniden dene',
        () => {
          streak = power = armor = 0;
          life = 100;
          energy = 50;
          start();
        },
      );
      return;
    }
    streak++;
    best = Math.max(best, streak);
    try {
      localStorage.setItem('soulTower4', best);
    } catch {}
    life = Math.min(100, P.hp + 15);
    energy = P.en;
    popup(
      streak + '. kat geçildi',
      summary +
        '<br>Yeni kat · ' +
        Math.ceil(life) +
        ' can · ' +
        Math.floor(energy) +
        ' enerji<br>Bir güç seç ve devam et<br><button onclick="ascend(1)">Güç +%12</button><button onclick="ascend(2)">Zırh +%10</button>',
      'Şifa +35 can',
      () => ascend(0),
    );
    return;
  }

  if (training) {
    start();
    return;
  }
  if (gameType === 4) {
    mode = 'end';
    if (P.hp <= E.hp) {
      popup('Hayatta kalma sona erdi', 'Skor ' + streak + ' · Rekor ' + record, 'Yeniden dene', () => {
        life = 100;
        energy = 50;
        streak = 0;
        start();
      });
      return;
    }
    streak++;
    record = Math.max(streak, record);
    try {
      localStorage.scRecord = record;
    } catch {}
    life = Math.min(100, P.hp + 12);
    energy = Math.min(100, P.en + 20);
    popup(
      'Zafer · ' + streak,
      'Sıradaki savaş · ' + Math.ceil(life) + ' can · ' + Math.floor(energy) + ' enerji',
      'Devam',
      () => {
        E = heroes.filter((f) => f !== P && f !== E)[Math.floor(random() * (heroes.length - 2))];
        start();
      },
    );
    return;
  }
  if (gameType === 2) {
    mode = 'end';
    if (P.hp <= E.hp || streak) {
      popup(P.hp > E.hp ? 'Turnuva şampiyonu!' : 'Elendin', bracket(), 'Yeni turnuva', () => {
        home();
        chooseMode(2);
      });
      return;
    }
    streak = 1;
    finalist = semifinal[random() < 0.5 ? 0 : 1];
    popup(
      'FİNAL',
      bracket() + '<h2>' + data[P.id][0] + ' VS ' + data[finalist.id][0] + '</h2>',
      'Finale başla',
      () => {
        E = finalist;
        start();
      },
    );
    return;
  }
  mode = 'end';
  let winner = P.hp > E.hp ? 0 : E.hp > P.hp ? 1 : -1;
  if (winner >= 0) score[winner]++;
  let done = score.includes(2);
  if (role || shared) {
    let label = winner < 0 ? 'Berabere' : data[winner ? E.id : P.id][0] + ' kazandı';
    popup(
      label,
      data[P.id][0] +
        ' ' +
        score.join(' — ') +
        ' ' +
        data[E.id][0] +
        (role === 'guest' ? '<br>Oda sahibi bekleniyor' : ''),
      done ? 'Rövanş' : 'Sonraki raunt',
      () => {
        if (done) score = [0, 0];
        send({ next: score });
        start();
      },
    );
    $('resume').hidden = role === 'guest';
    return;
  }
  popup(
    winner < 0
      ? 'Berabere'
      : done
        ? winner
          ? 'Yenildin'
          : 'Zafer!'
        : winner
          ? 'Raunt rakibin'
          : 'Raunt senin',
    data[P.id][0] + '　' + score.join(' — ') + '　' + data[E.id][0],
    done ? 'Rövanş' : 'Sonraki raunt',
    () => {
      if (done) score = [0, 0];
      streak = 0;
      start();
    },
  );
  beep(330, 0.55, winner ? 80 : 820);
}
