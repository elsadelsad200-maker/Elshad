function resetCombat(f) {
  Object.assign(f, {
    action: null,
    territory: null,
    voltage: 0,
    nextPrint: 0,
    healing: 0,
    shield: 0,
    parry: 0,
    spin: false,
    dive: false,
    chain: 0,
    guardHP: rules[f.id].stats[2] * 10,
    sequence: 0,
    link: 0,
    down: 0,
    land: 0,
    airDash: false,
    roll: 0,
    burn: 0,
    comboDamage: 0,
    form: 'Idle',
    cool: {},
    summon: null,
    shadow: null,
    awakeTime: 0,
    inv: 0,
    queued: null,
    stun: 0,
  });
}
function cancel(f) {
  const circle = f.spin;
  f.action?.clean?.();
  Object.assign(f, {
    action: null,
    spin: false,
    shield: 0,
    chain: 0,
    cast: 0,
    hit: 0,
    dash: 0,
    dive: false,
    guard: false,
    healing: 0,
    ult: 0,
    cd: 0,
    link: 0,
    queued: null,
  });
  if (circle) f.stun = Math.max(f.stun, 0.45);
}
// Count presentation time in lockstep, outside the combat clock. Keeping the
// timer on the action lets cancellation, KO and rematches clear it automatically.
const introTicks = 30;
function introCaster(first = P, second = E) {
  return first?.action?.intro ? first : second?.action?.intro ? second : null;
}
function beginMove(f, name, duration, run, clean) {
  const move = { name, duration, age: 0, run, clean, dir: direction(f) };
  if (name === 'Ultimate') {
    move.intro = introTicks;
    f.ult = duration;
  }
  f.action = move;
  f.cd = duration;
  f.guard = false;
  f.form = name;
  turn(f, move.dir);
  return move;
}
function advance(f, dt) {
  const m = f.action;
  if (!m) return;
  let old = m.age;
  m.age = Math.min(m.duration, m.age + dt + 1e-10);
  m.run?.(m.age, m.age / m.duration, (at) => old < at && m.age >= at, m);
  if (m === f.action && m.name === 'Ultimate') f.ult = m.duration - m.age;
  if (m === f.action && m.age >= m.duration) {
    m.clean?.();
    f.action = null;
    f.cd = 0;
    f.hit = f.cast = f.ult = f.shield = f.chain = f.dash = 0;
    f.spin = false;
  }
}
function impact(n) {
  shake = options.shake ? Math.max(shake, Math.min(0.38, n * 0.012)) : 0;
  freeze = Math.max(freeze, n >= 30 ? 0.12 : n >= 15 ? 0.08 : n >= 10 ? 0.05 : n >= 5 ? 0.033 : 0);
}
function breakGuard(a) {
  cancel(a);
  a.guardHP = 0;
  a.stun = 0.65;
  say('SAVUNMA KIRILDI', '#ffbf77');
}
function hurt(f, n, force = 1, pierce = false, kind = 'hit') {
  const a = f.foe,
    contact = kind === 'contact';
  if (f.hp <= 0 || a.hp <= 0 || a.inv > 0 || mode !== 'fight') return false;
  if (a.action?.name === 'AmberGuard') {
    a.guardHP = Math.max(0, a.guardHP - n * 2);
    if (!pierce && a.guardHP > 0) {
      burst(a.pos, amber, 14);
      ripple(a.pos, amber, 1.62);
      beep(530, 0.16, 260);
      return false;
    }
    breakGuard(a);
  }
  const shield = a.shield > 0 && within(a, f.pos);
  if (a.parry > 0 && a.guard && !pierce && within(a, f.pos, -0.1)) {
    a.parry = 0;
    a.inv = 0.31;
    a.en = Math.min(100, a.en + 14);
    cancel(f);
    f.stun = 0.6;
    burst(a.pos, '#fff399', 28);
    ripple(a.pos, '#ffe393', 2.7);
    say('TAM SAVUNMA', '#ffef8a');
    beep(1040, 0.3, 520);
    return false;
  }
  if (gameType === 3) n *= f === P ? 1 + 0.12 * power : (1 + 0.14 * streak) * Math.pow(0.9, armor);
  if (gameType === SEAL) n *= trials[SEAL].damageScale;
  if (gameType === STORM && force >= 2) force *= trials[STORM].knockback;
  if (gameType === TITAN && a === E) force *= trials[TITAN].knockback;
  if (f.rage > 0 && !contact) n *= 1.2;
  let block = (a.guard && within(a, f.pos, -0.15)) || shield;
  if (block) {
    a.guardHP -= n * (shield ? 0.85 : 1.6);
    if (pierce || a.guardHP <= 0) {
      breakGuard(a);
      block = false;
    }
  }
  let color = block ? '#a8dfff' : kind === 'pressure' ? '#fafaff' : accent(f);
  if (block) n *= 0.15;
  else if (!contact) {
    const counter = a.action?.name.includes('Attack');
    cancel(a);
    a.stun = Math.max(a.stun, 0.21);
    if (f.window <= 0) {
      f.combo = f.comboDamage = 0;
    }
    f.combo++;
    f.window = 0.86;
    if (kind === 'melee') n *= Math.max(0.58, 1 - (f.combo - 1) * 0.08);
    f.comboDamage += n;
    if (counter) say('KARŞI VURUŞ', color, 0.42);
  }
  if (f === P) {
    peak = Math.max(peak, f.combo);
    total += Math.min(n, a.hp);
  }
  a.velocity.copy(direction(f)).multiplyScalar(force * (block ? 1 : 5));
  a.hp = Math.max(training && practice.hp ? 1 : 0, a.hp - n);
  floatHit(a, n, block);
  a.en = Math.min(100, a.en + n * 0.9);
  f.en = Math.min(100, f.en + (contact ? 0 : block ? 2 : 7));
  if (!contact && !block) {
    impact(n);
    if (n >= 15 && !options.reduced)
      $('screen').animate([{ filter: 'saturate(0.25) contrast(1.55)' }, { filter: 'none' }], {
        duration: 95,
      });
  }
  burst(a.pos, color, contact ? 5 : 12);
  beep(block ? 630 : contact ? 800 : 170, 0.14, 40);
  if (a.hp <= 0) cancel(a);
  return !block;
}
function melee(f, heavy) {
  let a = f.foe,
    r = rules[f.id],
    air = f.air > 0;
  f.sequence = heavy ? 0 : f.link > 0 ? (f.sequence % 5) + 1 : 1;
  let fin = f.sequence === 5,
    active = heavy ? 0.34 : fin ? 0.23 : 0.14,
    span = heavy ? 0.78 : fin ? 0.65 : 0.34;
  if (heavy && air) {
    f.dive = true;
    f.vy = -9;
  }
  f.hit = 1;
  f.link = heavy || fin ? 0 : span + 0.31;
  beep(330, 0.08);
  beginMove(
    f,
    heavy ? 'HeavyAttack' : air ? 'AirAttack' : f.sequence > 1 ? 'ComboAttack' : 'LightAttack',
    span,
    (s, u, at, m) => {
      f.hit = 1 - u;
      if (f.id === 1 && f.sequence === 4) f.chain = 1.65 * sin(pi * u);
      if (f.dive || m.done || s < active || s > active + 0.1) return;
      let reach = r.reach + (heavy ? 0.35 : 0),
        p = bodyPoint(f, 1.25);
      // Sweep a short capsule from hilt to tip during the active window.
      for (let l = 0.4; l <= reach; l += 0.22) {
        const pt = p.clone().addScaledVector(m.dir, l);
        const wall = blockAt(pt, 0.19);
        if (wall) {
          damageObject(wall, heavy ? 30 : 10);
          m.done = true;
          return;
        }
        if (a.shadow && pt.distanceTo(a.shadow.pos.clone().setY(1)) < 0.75) {
          removeClone(a);
          m.done = true;
          return;
        }
        if (surface(pt, a) > 0.28) continue;
        m.done = true;
        if (
          a.action?.name.includes('Attack') &&
          Math.abs(a.action.age - (a.action.name === 'HeavyAttack' ? 0.34 : 0.14)) < 0.065 &&
          within(a, f.pos)
        ) {
          for (let x of [f, a]) {
            cancel(x);
            x.velocity.copy(direction(x)).multiplyScalar(-6);
            x.stun = 0.22;
          }
          impact(13);
          burst(pt, '#ffe896', 26);
          beep(1800, 0.24, 320);
          say('ÇARPIŞMA');
          return;
        }
        if (
          hurt(f, r.attack * (heavy ? 2 : fin ? 1.75 : 1), heavy || fin ? 2.4 : 0.32, false, 'melee')
        ) {
          if ((heavy || f.sequence === 4) && !air) {
            a.air = 0.02;
            a.vy = 7.6;
          }
          if (fin || heavy) {
            a.down = 0.52;
            a.stun = 0.52;
          }
          if (f.id === 3 && f.sequence === 4 && !f.shadow) summonClone(f, 3);
          if (f.id === 0 && f.rage && fin) shoot(f, 'wolf', 6, 10);
        }
        return;
      }
    },
  );
}
function requestMove(f, key) {
  if (wait > 0 || mode !== 'fight' || !f.hp || !f.foe.hp) return;
  if (f.action?.name === 'Helix' && key === 'h' && f.action.age > 0.18) {
    if (f.action.age < f.action.duration - 0.38) {
      f.action.exitHeight = f.air;
      f.action.age = f.action.duration - 0.38;
    }
    return;
  }
  const chain = f.action?.name === 'Zincir' && key === 'i';
  if (f.action || f.stun || f.guard || freeze > 0 || introCaster()) {
    if (chain || !f.queued?.chain) f.queued = { key, chain, ttl: chain ? 1.13 : 0.26 };
    return;
  }
  act(f, key);
}
function dequeue(f, dt) {
  const q = f.queued;
  if (!q) return;
  q.ttl -= dt;
  if (q.ttl <= 0) {
    f.queued = null;
    return;
  }
  if (f.action || f.stun || f.guard || (q.chain && pressureTarget(f) !== f.foe)) return;
  f.queued = null;
  act(f, q.key);
}
function act(f, key) {
  if (wait > 0 || mode !== 'fight' || !f.hp || !f.foe.hp || f.stun || f.down || f.action || f.guard)
    return;
  const warn = (msg) => {
    if (f === (role === 'guest' ? E : P)) say(msg, '#ffce96', 0.53);
  };
  if (key === ' ') {
    if (f.air || f.jumpCd || f.bind) return;
    f.jumpCd = 0.94;
    beginMove(f, 'JumpStart', 0.083, (_, u) => {
      if (u === 1) {
        f.vy = 9.6;
        f.air = 0.01;
        ripple(f.pos, accent(f), 1.15);
        beep(200, 0.22, 780);
      }
    });
    return;
  }
  if (key === 'j' || key === 'b') {
    melee(f, key === 'b');
    return;
  }
  if (key === 'l') {
    if (f.bind || f.roll || f.en < 8 || (f.air && f.airDash)) return;
    if (f.air) f.airDash = true;
    f.roll = f.id === 2 && f.rage ? 0.42 : 0.8;
    f.dash = 0.17;
    f.inv = 0.2;
    f.en -= 8;
    f.dir = f.move?.length() > 0.15 ? f.move.clone().normalize() : direction(f);
    beginMove(f, f.air ? 'AirDash' : 'Dash', 0.34);
    beep(180, 0.15, 650);
    return;
  }
  if (key === 'r') {
    if (f.awoken || f.hp > f.maxHp * 0.32) return warn('Uyanış için can en fazla 32 olmalı');
    voice('voices', 'triangle', 180, 530, 1.2, 0.29);
    f.awoken = true;
    f.rage = 8;
    f.en = Math.min(100, f.en + 25);
    f.inv = 0.56;
    beginMove(f, 'Awakening', 0.55);
    ripple(f.pos, accent(f), 4);
    say(rules[f.id].wake, accent(f), 1.3);
    return;
  }
  const skill = rules[f.id].skills[key];
  if (!skill) return;
  if (f.cool[key] > 0 || f.en < skill.cost)
    return warn(f.cool[key] ? 'Teknik hazırlanıyor' : skill.cost + ' enerji gerek');
  if (f.id === 1 && key === 'i') {
    const target = pressureTarget(f);
    if (!target) return warn('Basınç için yaklaş');
    pressure(f, target, skill);
    return;
  }
  if (f.id === 1 && 'uo'.includes(key) && distance(f) > skill.range) return warn('Zincir menzili 13 m');
  if (f.id === 3 && key === 'h' && f.hp >= f.maxHp) return warn('Canın zaten dolu');
  if (
    f.bind &&
    (((f.id === 1 || f.id === 2) && key === 'n') ||
      (f.id >= RENGA && key === 'g') ||
      (f.id === SOREN && 'ho'.includes(key)))
  )
    return;
  if (f.air && f.id === RENGA && 'hio'.includes(key)) return warn('Önce yere in');
  spend(f, key);
  ability(f, key, skill);
}
function spend(f, key) {
  const s = rules[f.id].skills[key];
  soundSkill(f.id, key);
  f.en -= s.cost;
  f.cool[key] = s.cooldown;
  f.cast = 0.34;
  beep(360, 0.23, 870);
}
