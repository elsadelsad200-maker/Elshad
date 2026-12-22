function blast(p, v) {
  for (let i = 0; i < 4; i++) {
    let o = mesh(scene, loop, '#edfcff', 0, 0, 0);
    o.position.copy(p);
    o.quaternion.setFromUnitVectors(front, v);
    event(o, 0.3 + i * 0.045, (u) => {
      o.position.copy(p).addScaledVector(v, 2 * u);
      let r = 0.12 + u * (1 + i * 0.5);
      o.scale.set(r, r, 1 - u);
    });
  }
  ripple(p, '#d4ddeb', 3);
  burst(p, '#cbd2dd', 25);
  beep(107, 0.5, 23);
}
function pressure(f, target, skill) {
  beginMove(f, 'Pressure', 0.53, (s, u, at, m) => {
    if (m.done) return;
    turn(f, target.pos.clone().sub(f.pos));
    const p = palm(f, target);
    if (at(0.04) || at(0.1)) blastRing(p, facing(f));
    if (!at(0.2)) return;
    m.done = true;
    // Reservation only. Charge at contact, after the target had a chance to move.
    if (target.hp <= 0 || surface(p, target) > skill.range || f.en < skill.cost || target.inv > 0) {
      if (f === P) say('Basınç menzil dışında');
      return;
    }
    spend(f, 'i');
    blast(p, facing(f));
    if (target.node) damageObject(target, 50);
    else hurt(f, skill.damage, f.rage ? 6 : 4, true, 'pressure');
  });
}
function blastRing(p, v) {
  let o = mesh(scene, loop, '#ffffff', 0, 0, 0);
  o.position.copy(p);
  o.quaternion.setFromUnitVectors(front, v);
  event(o, 0.13, (u) => o.scale.set(0.5 - 0.42 * u, 0.5 - 0.42 * u, 1));
}
function chain(f, ultimate = false) {
  const a = f.foe,
    start = f.pos.clone(),
    goal = a.pos.clone(),
    delta = goal.clone().sub(start),
    length = delta.length(),
    speed = f.rage ? 0.8 : 1;
  const duration = (ultimate ? 2 : 0.74) * speed;
  let caught = false,
    initial,
    anchor;
  beginMove(
    f,
    ultimate ? 'Ultimate' : 'Zincir',
    duration,
    (age, u, at, m) => {
      const s = age / speed;
      f.chain = Math.min(1, cl((s - 0.11) / 0.26), cl((0.72 - s) / 0.34)) * length;
      if (m.retract !== undefined) f.chain = m.retract * cl((0.72 - s) / 0.31);
      if (!caught && s >= 0.11 && s < 0.41) {
        const tip = start
          .clone()
          .addScaledVector(m.dir, f.chain)
          .setY(1.22 + f.air);
        if (blockAt(tip, 0.22)) {
          m.retract = f.chain;
          m.age = 0.41 * speed;
          return;
        }
        if (surface(tip, a) < 0.49 && !a.inv) {
          caught = hurt(f, ultimate ? 4 : rules[1].skills.u.damage, 0, ultimate);
          m.age = 0.4 * speed;
          if (caught) {
            initial = a.pos.clone();
            a.stun = ultimate ? 1.18 : 0.52;
            a.velocity.setScalar(0);
          }
        }
      }
      if (caught && s <= 0.74) {
        const end = f.pos.clone().addScaledVector(m.dir, 1.5);
        a.pos.copy(initial).lerp(end, cl((s - 0.4) / 0.32));
        constrain(a.pos);
        f.chain = distance(f) * cl((0.74 - s) / 0.06);
      }
      if (!ultimate) return;
      if (caught && s > 0.77 && s < 1.21) f.hit = 1 - ((s - 0.77) % 0.15) / 0.15;
      else f.hit = 0;
      if (!caught && s > 0.72) {
        m.age = duration;
        f.inv = 0;
        return;
      }
      if (!caught) return;
      for (let x of [0.78, 0.93, 1.08])
        if (at(x * speed) && distance(f) < 3) {
          hurt(f, 4, 0);
          a.stun = 0.39;
        }
      if (at(1.22 * speed)) blastRing(palm(f, a), facing(f));
      if (at(1.39 * speed) && surface(palm(f, a), a) <= 0.66) {
        blast(palm(f, a), m.dir);
        if (hurt(f, 21, 4, true, 'pressure')) anchor = a.pos.clone();
      }
      if (anchor && at(1.65 * speed)) {
        flames(a.pos);
        if (anchor.distanceTo(a.pos) < 5) hurt(f, 8, 2);
      }
    },
    () => {
      f.chain = 0;
    },
  );
  f.cast = 0.5;
}
function shield(f, skill) {
  const a = f.foe,
    k = accent(f),
    g = group(scene);
  let next = 0.05,
    spent = 0;
  for (let r of [1.19, 1.34, 1.39]) mesh(g, loop, r === 1.34 ? '#e4ffff' : k, 0, 0, 0, r, r, 0.32);
  for (let i = 0; i < 28; i++) {
    let t = (i * pi) / 14;
    cube(
      g,
      i % 2 ? '#48c6ff' : '#b9f6ff',
      1.25 * sin(t),
      1.25 * cos(t),
      0,
      0.035,
      0.39,
      0.035,
    ).rotation.z = -t + 1.1 + 0.35 * sin(i * 9);
  }
  f.shield = shieldRule.duration;
  f.guardHP = f.rage ? 155 : 90;
  beginMove(
    f,
    'Shield',
    shieldRule.duration,
    (s, u, at, m) => {
      f.shield = m.duration - s;
      g.position.copy(bodyPoint(f, 1.3)).addScaledVector(m.dir, 0.86);
      g.rotation.set(0, f.root.rotation.y, s * 11, 'YXZ');
      if (
        !f.shield ||
        s < next ||
        spent >= shieldRule.cap ||
        distance(f) > skill.range ||
        !within(f, a.pos) ||
        Math.abs(a.air - f.air) > 1.25 ||
        a.inv
      )
        return;
      next = s + shieldRule.interval;
      spent += skill.damage;
      hurt(f, skill.damage, 0.062, false, 'contact');
    },
    () => {
      g.removeFromParent();
      f.shield = 0;
    },
  );
}
function natureCircle(f, skill) {
  const g = group(scene),
    a = f.foe,
    center = a.pos.clone(),
    r = skill.range;
  if (distance(f) > 4.5) center.copy(f.pos).addScaledVector(direction(f), 1.5);
  g.position.copy(center);
  f.spin = true;
  for (let i = 0; i < 72; i++) {
    let v = (i * pi) / 36,
      o = cube(
        g,
        i % 4 ? '#a2e4ff' : '#ffffff',
        r * sin(v),
        1 + 0.24 * sin(v * 2),
        r * cos(v),
        0.31,
        0.045,
        0.07,
      );
    o.rotation.y = v;
    o.visible = false;
  }
  beginMove(
    f,
    'NatureCircle',
    0.82,
    (s, u, at, m) => {
      let progress = cl(s / 0.7);
      f.root.rotation.y = Math.atan2(m.dir.x, m.dir.z) + 2 * pi * progress;
      g.children.forEach((o, i) => (o.visible = i + 1 <= progress * 72));
      if (at(0.77)) {
        if (a.pos.distanceTo(center) <= r && Math.abs(f.air - a.air) < 1.45) hurt(f, skill.damage, 3);
        for (let o of obstacles) if (o.pos.distanceTo(center) <= r) damageObject(o, 50);
        ripple(center, '#efffff', 4);
        beep(1400, 0.2, 70);
      }
    },
    () => {
      g.removeFromParent();
      f.spin = false;
    },
  );
}
function shoot(f, type, damage, range) {
  const g = group(scene),
    v = direction(f),
    a = f.foe,
    k = accent(f),
    speed = type === 'wolf' ? 17 : type === 'bolt' ? 25 : type === 'vine' && f.rage ? 23 : 18;
  const arc = type === 'waterCut' || type === 'fire',
    h = type === 'vine' ? 0.3 : 1.23;
  g.position.copy(f.pos).setY(f.air);
  g.rotation.y = Math.atan2(v.x, v.z);
  if (type === 'wolf') wolf(g);
  else if (type === 'vine') {
    for (let i = 0; i < 13; i++) {
      ball(g, i % 2 ? k : 0x415638, 0.12 * sin(i), h + 0.14 * cos(i), -i * 0.24, 0.11, 0.11, 0.24);
      mesh(g, cone, k, 0.12 * sin(i), h + 0.12, -i * 0.24, 0.07, 0.4, 0.05).rotation.z = sin(i);
    }
  } else if (arc)
    for (let i = -14; i <= 14; i++) {
      let w = i * 0.088;
      cube(
        g,
        i % 3 ? k : type === 'fire' ? '#ffb24f' : '#ffffff',
        1.42 * sin(w),
        h + 0.37 * sin(w),
        1.42 * cos(w) - 1,
        0.18,
        0.13,
        0.11,
      ).rotation.y = w;
    }
  else if (type === 'kunai') {
    mesh(g, oct, steel, 0, h, 0, 0.12, 0.05, 0.45);
    rod(g, 0x297934, 0, h, -0.5, 0.055, 0.42).rotation.x = pi / 2;
  } else {
    mesh(
      g,
      type === 'bolt' ? sphere : cone,
      k,
      0,
      h,
      0,
      0.24,
      type === 'bolt' ? 0.24 : 1.1,
      0.24,
    ).rotation.x = pi / 2;
    for (let i = 0; i < 7; i++)
      cube(g, i % 2 ? '#ffffff' : k, 0.18 * cos(i), h + 0.18 * sin(i), -0.48, 0.027, 0.027, 1.21);
  }
  let ev = event(g, range / speed, (u, dt, ev) => {
    g.position.addScaledVector(v, dt * speed);
    if (type === 'bolt' || type === 'kunai') g.children.forEach((o) => (o.rotation.z += dt * 14));
    if (type === 'wolf') animateWolf(g, u * 9);
    const p = g.position.clone();
    p.y += h;
    if (type === 'waterCut')
      for (let other of events)
        if (['fire', 'vine'].includes(other.type) && other.o.position.distanceTo(g.position) < 1.8)
          other.left = 0;
    let wall = blockAt(p, 0.25);
    if (wall) {
      if (arc || type === 'wolf') damageObject(wall, damage);
      burst(g.position, k);
      ev.left = 0;
      return;
    }
    if (a.shadow && a.shadow.pos.distanceTo(g.position) < 1) {
      removeClone(a);
      ev.left = 0;
      return;
    }
    if (surface(p, a) > (arc ? (f.rage ? 1.45 : 1) : type === 'wolf' ? 1 : 0.34) || a.inv) return;
    if (
      (a.shield && within(a, v.clone().negate().add(a.pos))) ||
      (a.action?.name === 'Tornado' && type !== 'wolf')
    ) {
      a.guardHP -= damage;
      if (a.guardHP <= 0 || type === 'wolf') breakGuard(a);
      burst(a.pos, '#8ceaff');
      say('SAVUŞTURMA', accent(a));
    } else if (hurt(f, damage, type === 'wolf' ? 4 : 0.67)) {
      if (type === 'vine') a.bind = 1.55;
      if (type === 'fire') a.burn = 2;
      if (type === 'bolt') a.stun = 0.38;
    }
    ev.left = 0;
  });
  ev.type = type;
}
function removeClone(f) {
  if (!f.shadow) return;
  burst(f.shadow.pos, accent(f));
  f.shadow.trail.visible = false;
  f.shadow.base.visible = false;
  f.shadow = null;
}
function summonClone(f, damage) {
  removeClone(f);
  const c = (f.copy ??= model(3));
  reset(c);
  f.shadow = c;
  c.pos.copy(f.pos);
  c.run = 1;
  c.foe = f.foe;
  const a = f.foe,
    g = group(scene);
  event(g, 1.8, (u, dt, ev) => {
    if (f.shadow !== c) {
      ev.left = 0;
      return;
    }
    let v = direction(c);
    if (u < 0.16) v.applyAxisAngle(up, 0.75);
    c.pos.addScaledVector(v, dt * (f.rage ? 16 : 12));
    constrain(c.pos);
    turn(c, v);
    c.hit = distance(c) < 2.8 ? 0.6 : 0;
    c.sequence = 2;
    pose(c, t);
    if (distance(c) < 1.5 && a.air < 0.8) {
      if (hurt(f, damage, 0)) a.stun = 0.55;
      ev.left = 0;
    }
    if (ev.left <= 0) removeClone(f);
  });
}
function flames(p) {
  let g = group(scene);
  g.position.copy(p);
  for (let i = 0; i < 14; i++)
    mesh(g, cone, i % 2 ? '#ff4527' : '#ffbd3e', 1.7 * sin(i), 0, 1.7 * cos(i), 0.58, 5, 0.58);
  event(g, 0.51, (v) => (g.scale.y = 1.6 * sin(v * pi)));
}
function heal(f, n) {
  const amount = Math.min(f.maxHp - f.hp, n);
  f.hp += amount;
  if (amount > 0) floatHit(f, -amount, false);
}
function ability(f, key, skill) {
  if (f.id === RENGA || f.id === SOREN) return domainMove(f, key, skill);
  const a = f.foe,
    id = f.id,
    k = accent(f),
    { damage, range } = skill;
  if (key === 'o') {
    ultimate(f, skill);
    return;
  }
  if (key === 'u') {
    if (id === 1) {
      chain(f);
      return;
    }
    beginMove(f, 'Cast', 0.43, (s, u, at) => {
      if (at(0.14)) shoot(f, ['water', '', 'bolt', 'vine'][id], damage, range);
    });
    return;
  }
  if (key === 'i') {
    if (!id) natureCircle(f, skill);
    if (id === 2) shield(f, skill);
    if (id === 3) {
      beginMove(f, 'Cast', 0.43);
      summonClone(f, damage);
    }
    return;
  }
  if (key === 'h') {
    if (!id) {
      f.bind = 0;
      f.inv = 0.48;
      f.dir = direction(f).applyAxisAngle(up, pi / 2);
      f.dash = 0.42;
      beginMove(f, 'Current', 0.56, (s, u, at) => {
        for (let x of [0.12, 0.22, 0.32]) if (at(x)) shoot(f, 'water', damage, range);
      });
    } else if (id === 3) {
      f.healing = 2;
      beginMove(
        f,
        'Heal',
        2,
        (s, u, at) => {
          if (at(0.5) || at(1) || at(1.5) || at(2)) {
            heal(f, (damage / 4) * (f.rage ? 1.22 : 1));
            ripple(f.pos, k, 1);
          }
        },
        () => (f.healing = 0),
      );
    } else {
      const p = a.pos.clone();
      if (id === 1) f.bind = 0;
      ripple(p, k, range);
      beginMove(f, 'Cast', 0.67, (s, u, at) => {
        if (at(0.49)) {
          if (id === 1) flames(p);
          else lightning(f, p);
          if (p.distanceTo(a.pos) < range && hurt(f, damage, id === 1 ? 2 : 0.3) && id === 2)
            a.stun = 0.65;
        }
      });
    }
    return;
  }
  if (key === 'y') {
    if (id < 2) {
      f.bind = 0;
      beginMove(f, 'Cut', 0.49, (s, u, at) => {
        f.hit = 1 - u;
        if (at(0.2)) shoot(f, id ? 'fire' : 'waterCut', damage, range);
      });
    }
    if (id === 2)
      beginMove(f, 'Conduction', 0.52, (s, u, at) => {
        if (at(0.21) && distance(f) <= range && !cover(f, a)) {
          electric(bodyPoint(f), bodyPoint(a));
          hurt(f, damage, 1);
        }
      });
    if (id === 3) claw(f, damage, range * (f.rage ? 1.32 : 1));
    return;
  }
  if (key === 'n') {
    if (id === 3) {
      beginMove(f, 'Cast', 0.32, (s, u, at) => {
        if (at(0.1)) shoot(f, 'kunai', damage, range);
      });
      return;
    }
    if (!id) f.bind = 0;
    if (id === 1) blast(f.pos, up);
    else ripple(f.pos, k, 3);
    beginMove(f, 'Rush', 0.48, (s, u, at, m) => {
      if (u < 0.85) {
        if (!id && f.move?.length()) m.dir.lerp(f.move, 0.032).normalize();
        f.pos.addScaledVector(m.dir, (tick * range) / 0.408);
        constrain(f.pos);
        if (Math.floor(s * 60) % 3 === 0) burst(f.pos, id === 1 ? '#c4c8d1' : k, 4);
      }
    });
    return;
  }
  if (key === 'g') {
    if (id === 1) {
      f.bind = 0;
      beginMove(f, 'Tornado', 1.8, (s, u, at) => {
        f.chain = 2.55;
        f.root.rotation.y = s * 18;
        for (let x of [0.2, 0.5, 0.8, 1.1, 1.4, 1.7])
          if (at(x)) {
            ripple(f.pos, k, range);
            if (distance(f) < range && a.air < 1.6) hurt(f, damage, 0.17);
          }
      });
      return;
    }
    if (!id) shoot(f, 'wolf', damage, range);
    beginMove(f, 'Pursuit', id === 2 ? 1.1 : 0.76, (s, u, at, m) => {
      f.hit = 1 - u;
      if (s < 0.49 && distance(f) > 1.6) {
        f.pos.addScaledVector(m.dir, (range * tick) / 0.49);
        constrain(f.pos);
      }
      for (let x of id === 2 ? [0.46, 0.59, 0.71, 0.85, 1] : [0.51])
        if (at(x) && distance(f) < 2.8 && Math.abs(f.air - a.air) < 1.8) {
          if (hurt(f, damage, x === 1 || id !== 2 ? 2 : 0.1) && id === 2) {
            if (x === 0.46) {
              a.air = f.air = 0.01;
              a.vy = f.vy = 6;
            }
            if (x === 1) {
              a.vy = -10;
              lightning(f);
            }
          }
        }
    });
  }
}
function cover(f, a) {
  const v = direction(f);
  for (let d = 0.4; d < distance(f); d += 0.38)
    if (blockAt(bodyPoint(f).addScaledVector(v, d), 0.1)) return true;
  return false;
}
function ultimate(f, { damage, range }) {
  const a = f.foe,
    k = accent(f),
    id = f.id;
  f.inv = 1.45;
  notice = 0;
  ripple(f.pos, k, 4);
  beep(130, 0.6, 900);
  if (id === 1) {
    chain(f, true);
    return;
  }
  const g = group(scene),
    target = a.pos.clone(),
    origin = f.pos.clone();
  let caught = false,
    spirit,
    ballCharge;
  if (!id) {
    spirit = group(g);
    wolf(spirit);
    spirit.scale.setScalar(1.65);
    spirit.position.copy(f.pos).addScaledVector(direction(f), -2.6);
    spirit.rotation.y = Math.atan2(direction(f).x, direction(f).z);
    ballCharge = ball(spirit, '#baf6ff', 0, 1.32, 2.3, 0.01);
  }
  if (id === 3)
    for (let i = 0; i < 13; i++)
      rod(g, i % 2 ? k : ink, target.x + sin(i) * 1.35, 0, target.z + cos(i) * 1.35, 0.11, 0.01, 0.11);
  beginMove(
    f,
    'Ultimate',
    2,
    (s, u, at, m) => {
      if (!id) {
        spirit.visible = s > 0.32;
        animateWolf(spirit, s);
        ballCharge.scale.setScalar(cl((s - 0.45) * 0.93) * cl((1.33 - s) * 8));
        if (at(1.18)) {
          heal(f, 10);
          blast(bodyPoint(f), m.dir);
        }
        if (s >= 1.18) {
          let d = (s - 1.18) * 36;
          if (!m.done) {
            let p = origin.clone().addScaledVector(m.dir, d);
            if (blockAt(p, 0.3)) m.done = true;
            if (!m.done && p.distanceTo(a.pos) < 2.15 && a.air < 2.4) {
              hurt(f, damage, 5, true);
              m.done = true;
            }
            for (let i = 0; i < 5; i++) {
              let o = ball(
                g,
                i ? '#419eff' : '#e4ffff',
                p.x + 0.87 * sin(i * 4 + s * 23),
                1.28 + 0.68 * cos(i * 4 + s * 23),
                p.z,
                0.48,
                0.49,
                1.28,
              );
              o.rotation.y = spirit.rotation.y;
            }
            burst(p, '#a8eaff', 4);
          }
        }
      } else if (id === 2) {
        if (s > 0.28 && s < 1.58 && target.distanceTo(origin) < range) {
          let end = target.clone().add(new V(sin(s * 10) * 1.9, 0, cos(s * 10) * 1.9));
          let old = bodyPoint(f);
          f.pos.add(end.sub(f.pos).clampLength(0, 28 * tick));
          constrain(f.pos);
          for (let i = 0; i < 7; i++)
            if (at(0.52 + i * 0.16)) {
              electric(old, bodyPoint(a));
              if (distance(f) < 3.3) hurt(f, 3, 0);
            }
        }
        if (at(1.56)) {
          f.air = 0.01;
          f.vy = 8;
        }
        if (at(1.81)) {
          lightning(f, target);
          if (target.distanceTo(a.pos) < 3.3) hurt(f, damage, 3);
        }
      } else {
        g.children.forEach((o) => (o.scale.y = cl((s - 0.2) * 4) * 3 * cl((1.6 - s) * 4)));
        if (at(0.53) && distance(f) < range && a.pos.distanceTo(target) < 1.86 && a.air < 1) {
          caught = hurt(f, 5, 0);
          if (caught) {
            a.bind = 1.38;
            summonClone(f, 6);
          }
        }
        if (caught) {
          if (at(1.17)) {
            a.air = 0.01;
            a.vy = 6;
            hurt(f, 5, 0);
            f.pos.lerp(target, 0.72);
            constrain(f.pos);
          }
          if (s > 1.18) drawClaw(g, f, a, s);
          if (at(1.73) && distance(f) < 5) {
            hurt(f, damage, 3, true);
            heal(f, 8);
            burst(a.pos, k, 30);
          }
        }
      }
    },
    () => g.removeFromParent(),
  );
}
function drawClaw(g, f, a, s) {
  if (!g.userData.hand) {
    const hand = (g.userData.hand = group(g));
    ball(hand, ink, 0, 0, 0, 0.62, 0.57, 0.78);
    for (let i = -2; i <= 2; i++) {
      const digit = group(hand, i * 0.28, 0.24 - 0.09 * i * i, 0.45);
      digit.rotation.z = -i * 0.24;
      rod(digit, ink, 0, 0, 0.41, 0.13, 0.92, 0.13).rotation.x = pi / 2;
      mesh(digit, cone, ink, 0, -0.17, 0.99, 0.135, 0.68, 0.13).rotation.x = 2.36;
      cube(digit, '#92ff61', 0, 0.12, 0.43, 0.033, 0.031, 0.84);
    }
    g.userData.arm = rod(g, ink, 0, 0, 0);
  }
  const hand = g.userData.hand;
  const from = bodyPoint(f, 1.44);
  hand.position.copy(from).lerp(bodyPoint(a), cl(s));
  hand.rotation.y = f.root.rotation.y;
  seg(g.userData.arm, from, hand.position, 0.27);
}
function claw(f, damage, range) {
  let g = group(scene),
    a = f.foe,
    caught = false;
  beginMove(
    f,
    'Claw',
    0.85,
    (s, u, at) => {
      drawClaw(
        g,
        f,
        a,
        Math.min(cl(s / 0.34), range / Math.max(0.01, distance(f)), cl((0.85 - s) / 0.25)),
      );
      if (at(0.34) && distance(f) < range && a.air < 1.7 && !cover(f, a)) caught = hurt(f, damage, 0);
      if (caught && s < 0.64) {
        a.stun = 0.28;
        if (distance(f) > 1.6) a.pos.addScaledVector(direction(f), -0.25);
        constrain(a.pos);
      }
    },
    () => g.removeFromParent(),
  );
}
