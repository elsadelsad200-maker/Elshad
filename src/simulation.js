function update(f, dt, move, guard) {
  const a = f.foe,
    v = direction(f),
    r = rules[f.id];
  f.move = move;
  for (const key of [
    'stun',
    'bind',
    'inv',
    'dash',
    'cast',
    'window',
    'rage',
    'parry',
    'jumpCd',
    'roll',
    'link',
    'down',
    'land',
    'burn',
  ])
    f[key] = Math.max(0, f[key] - dt);
  for (const key in f.cool) f.cool[key] = Math.max(0, f.cool[key] - dt);
  if (f.burn > 0 && Math.floor(f.burn * 2) !== Math.floor((f.burn + dt) * 2)) {
    f.hp = Math.max(training && practice.hp ? 1 : 0, f.hp - 1);
    floatHit(f, 1, false);
    burst(f.pos, '#ff7331', 4);
  }
  if (f.air > 0 && !isFlying(f)) {
    f.vy -= 23 * dt;
    f.air = Math.max(0, f.air + f.vy * dt);
    if (f.dive && distance(f) > 1.45) f.pos.addScaledVector(v, dt * 10);
    if (!f.air) {
      f.airDash = false;
      f.land = 0.18;
      ripple(f.pos, accent(f), f.dive ? 3 : 1);
      if (f.dive) {
        burst(f.pos, accent(f));
        if (distance(f) < 3.15 && a.air < 0.95) hurt(f, 15, 2);
        f.dive = false;
      }
    }
  }
  f.guard = guard && !f.air && !f.action && !f.stun && !f.down;
  if (f.guard && !f.held) f.parry = 0.18;
  f.held = guard;
  if (!f.guard && !f.shield && f.action?.name !== 'AmberGuard')
    f.guardHP = Math.min(r.stats[2] * 10, f.guardHP + dt * 16);
  f.en = training && practice.en && f === P ? 100 : Math.min(100, f.en + dt * (f.rage ? 10 : 5));
  if (!f.action) turn(f, v);
  f.run = 0;
  if (f.dash > 0) {
    f.pos.addScaledVector(f.dir, dt * (f.id === 2 ? 32 : 21));
    ripple(f.pos, accent(f), 0.64);
  } else if (
    !f.stun &&
    !f.down &&
    !f.bind &&
    (!f.action || f.hit || f.healing || f.shield || f.action?.name === 'Helix') &&
    !f.ult
  ) {
    f.run = Math.min(1, move.length());
    f.pos.addScaledVector(
      move.clone().clampLength(0, 1),
      dt *
        r.speed *
        domainSpeed(f) *
        (f.rage ? 1.18 : 1) *
        (f.guard || f.healing || f.shield ? 0.3 : f.hit ? 0.48 : 1),
    );
  }
  f.pos.addScaledVector(f.velocity, dt);
  f.velocity.multiplyScalar(Math.exp(-5 * dt));
  constrain(f.pos);
  if (f.bind > 0 && random() < 0.3) ripple(f.pos, '#9cf566', 0.75);
  advance(f, dt);
  domainTick(f, dt);
  f.form =
    f.action?.name ||
    (f.down
      ? 'Knockdown'
      : f.stun
        ? 'HitStun'
        : f.guard
          ? 'Block'
          : f.air
            ? 'Airborne'
            : f.land
              ? 'Landing'
              : f.run > 0.7
                ? 'Run'
                : f.run
                  ? 'Walk'
                  : 'Idle');
  pose(f, t);
}
function decide() {
  let d = distance(E),
    v = direction(E),
    id = E.id,
    l = Math.min(4, level + Math.floor(streak / 2));
  if (training) {
    if (practice.dummy === 2) act(E, 'j');
    return [practice.dummy === 3 ? v.applyAxisAngle(up, pi * 0.5) : new V(), practice.dummy === 1];
  }
  if (ai <= 0) {
    ai = [0.94, 0.69, 0.46, 0.31, 0.21][l] + random() * 0.17;
    side = (random() - 0.5) * (id === 2 ? 1.9 : 1.2);
    const threat = P.hit || P.cast || P.dash;
    E.block = !!(threat && d < 4 && random() < 0.12 + 0.15 * l);
    let key;
    if (E.hp <= E.maxHp * 0.32 && !E.awoken) key = 'r';
    else if (E.en >= 100 && d < 10) key = 'o';
    else if (id >= RENGA) key = domainAI(E, d, threat);
    else if (P.healing) key = 'u';
    else if (threat && l > 1 && random() < 0.25) key = 'l';
    else if (d < 2.8) {
      key =
        id === 1 && pressureTarget(E) && !E.cool.i
          ? 'i'
          : id === 2 && !E.cool.i
            ? 'i'
            : P.guard
              ? 'b'
              : 'j';
      if (l >= 3 && P.air && !E.air) key = ' ';
    } else if (id === 3 && E.hp < E.maxHp * 0.62 && !E.cool.h) key = 'h';
    else if (id === 3 && P.bind) key = 'i';
    else if (!E.cool.u && d < 13) key = 'u';
    else key = random() < 0.5 ? 'y' : d > 7 ? 'g' : 'h';
    if (!E.block && key) act(E, key);
    if (E.action?.name === 'Zincir') requestMove(E, 'i');
  }
  const flank = cover(E, P);
  let forward = flank
    ? 0.24
    : d > 2.25
      ? [0.47, 0.61, 0.75, 0.89, 1][l]
      : (id === 0 && E.en > 25) || (id === 2 && E.cool.i)
        ? -0.44
        : 0;
  return [
    challenge.steer(
      v
        .clone()
        .multiplyScalar(forward)
        .add(new V(v.z, 0, -v.x).multiplyScalar(flank ? 1 : side)),
    ),
    E.block,
  ];
}
function step(dt) {
  const intro = introCaster();
  if (intro) {
    intro.action.intro--;
    return;
  }
  if (freeze > 0) {
    freeze = Math.max(0, freeze - dt);
    return;
  }
  if (wait > 0) {
    pose(P, t);
    pose(E, t);
    wait -= dt;
    if (wait <= 0) say('DÖVÜŞ!', '#ffdc97', 0.6);
    return;
  }
  if (!training) {
    if (!challenge.state) time -= dt;
    ai -= dt;
  }
  let x = jx + Number(!!keys.d) - Number(!!keys.a),
    z = jy + Number(!!keys.s) - Number(!!keys.w);
  update(P, dt, new V(x * cos(yaw) + z * sin(yaw), 0, -x * sin(yaw) + z * cos(yaw)), !!keys.k);
  dequeue(P, dt);
  if (!P.queued && keys.j) act(P, 'j');
  update(E, dt, ...decide());
  dequeue(E, dt);
  resolveEvents(dt);
}
function resolveEvents(dt) {
  if (P.hp && E.hp) {
    updateSpirit(P, dt);
    updateSpirit(E, dt);
  }
  particles(dt);
  const d = distance(P);
  if (d < 1.25) {
    const v = d ? direction(P) : new V(1, 0, 0);
    for (let i = 0; i < 2; i++) {
      let amount = (1.25 - distance(P)) * 0.5;
      constrain(P.pos.addScaledVector(v, -amount));
      constrain(E.pos.addScaledVector(v, amount));
    }
  }
  for (let i = events.length - 1; i >= 0 && P.hp > 0 && E.hp > 0; i--) {
    const e = events[i];
    if (e.left > 0) {
      e.left -= dt;
      e.fn(cl(1 - e.left / e.d), dt, e);
    }
    if (e.left <= 0) {
      e.o.removeFromParent();
      events.splice(i, 1);
    }
  }
  if (challenge.step() || P.hp <= 0 || E.hp <= 0 || time <= 0) {
    clearFX();
    finish();
  }
}
function simulate(dt) {
  acc += dt;
  while (acc + 1e-9 >= tick && mode === 'fight') {
    acc -= tick;
    step(tick);
  }
}
