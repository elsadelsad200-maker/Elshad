function model(id) {
  const base = group(scene),
    root = group(base),
    body = group(root, 0, 1, 0),
    head = group(body, 0, 0.975, 0.015),
    hair = group(head),
    legs = [],
    arms = [],
    tails = [],
    grips = [],
    palms = [],
    eyes = [],
    brows = [];
  const a = data[id][2],
    tone = [0xffd7bf, 0xebb092, 0xffcdaf, 0xecc1b1, 0xffb788, 0xffd2b3][id],
    w = [0.269, 0.29, 0.244, 0.261, 0.295, 0.25][id];
  const shadow = ball(base, 0x101225, 0, 0.014, 0, 0.56, 0.012, 0.32);
  shadow.userData.dynamic = true;
  jacket(body, id, tone, w);
  head.scale.setScalar(0.823);
  const expression = makeFace(head, id, eyes, brows, tone);
  hairStyle(hair, id);
  for (const s of [-1, 1]) {
    const leg = group(root, s * 0.119, 1, 0),
      knee = group(leg, 0, -0.465, 0.027);
    legs.push([leg, knee]);
    trousers(leg, knee, id, s);
    const arm = group(body, (w + 0.021) * s, 0.613, 0),
      fore = group(arm, 0, -0.353, 0);
    arms.push([arm, fore]);
    grips.push(sleeves(arm, fore, id, s, tone));
    palms.push(castingHand(fore, id, tone));
    tails.push(coatTails(body, id, s));
  }
  const weapon = group(root),
    hook = group(root);
  const kit = arsenal(id, head, arms, weapon);
  if (id === 2) {
    rod(weapon, steel, 0, 0, 0, 0.033, 2.67, 0.033);
    rod(weapon, ink, 0, 0, 0, 0.041, 0.58, 0.041);
    for (let s of [-1, 1])
      for (let j = 0; j < 4; j++)
        rod(weapon, j % 2 ? ink : a, 0, s * (1.32 - j * 0.058), 0, 0.048, 0.057, 0.048);
  } else if (id < RENGA) {
    rod(weapon, ink, 0, 0, 0, 0.042, 0.48, 0.042);
    rod(weapon, id === 1 ? ink : 0xbc9259, 0, 0.19, 0, 0.103, 0.042, 0.103);
    for (let sign of [-1, 1])
      for (let j = 0; j < 9; j++) {
        const wrap = rod(
          weapon,
          id === 0 ? 0xf5f4e9 : id === 3 ? 0x649443 : a,
          0,
          -0.213 + j * 0.046,
          0,
          0.043,
          0.018,
          0.043,
        );
        wrap.rotation.z = sign * 0.44;
      }
    for (let j of [-0.24, 0.155, 0.209])
      rod(
        weapon,
        id === 3 ? 0xb5954c : steel,
        0,
        j,
        0,
        j === 0.209 ? 0.093 : 0.046,
        0.014,
        j === 0.209 ? 0.093 : 0.046,
      );
    const blade = [
      [0.205, 0.048, 0.019],
      [0.87, 0.043, 0.016, 0, 0.022],
      [1.56, 0.034, 0.014, 0, 0.088],
      [1.69, 0.001, 0.001, 0, 0.14],
    ];
    sculpt(weapon, id === 1 ? 0xb51a2f : id === 3 ? ink : steel, blade, 6);
    sculpt(
      weapon,
      id === 0 ? '#ffffff' : a,
      blade.map(([y, w, d, z, x = 0]) => [y, w * 0.17, d, 0, x - w * 0.86]),
      5,
    );
  }
  if (id === 1) {
    rod(hook, 0x342232, 0, 0, 0, 0.042, 0.79, 0.042);
    for (let j = 0; j < 9; j++) rod(hook, 0xbe263a, 0, -0.34 + j * 0.07, 0, 0.045, 0.035, 0.047);
    const shape = new T.Shape();
    shape.moveTo(-0.05, 0.33);
    shape.bezierCurveTo(0.1, 0.65, 0.64, 0.58, 0.77, -0.05);
    shape.quadraticCurveTo(0.47, 0.33, -0.05, 0.26);
    mesh(
      hook,
      new T.ExtrudeGeometry(shape, {
        depth: 0.044,
        bevelThickness: 0.012,
        bevelSize: 0.015,
        bevelSegments: 1,
      }),
      0xd3d8e2,
      0,
      0,
      0,
    );
  }
  boneBake(root);
  for (const part of [body, ...arms.flat(), ...legs.flat()]) {
    const surface = part.children.find((o) => o.material === cel);
    if (surface) inkHull(part, surface.geometry);
  }
  let links;
  if (id === 1) {
    links = new T.InstancedMesh(new T.TorusGeometry(0.041, 0.012, 5, 10), mats[steel], 105);
    links.frustumCulled = false;
    root.add(links);
  }
  let aura = group(root);
  for (let i = 0; i < 10; i++) {
    let ang = (i * pi) / 5;
    mesh(aura, cone, a, 0.58 * sin(ang), 0, 0.55 * cos(ang), 0.042, 0.46, 0.042).rotation.z =
      0.28 * sin(ang);
  }
  const pivot = group(root, 0, 1, 0);
  const rig = group(pivot, 0, -1, 0);
  for (const part of [body, legs[0][0], legs[1][0]]) rig.add(part);
  const seam = group(weapon);
  if (id === 1)
    for (let i = 0; i < 12; i++)
      mesh(seam, cone, i % 3 ? a : '#ffb236', 0.06, 0.33 + 0.104 * i, 0, 0.045, 0.25, 0.037).rotation.z =
        -0.8;
  const f = {
    kit,
    pivot,
    seam,
    base,
    aura,
    root,
    body,
    head,
    hair,
    eyes,
    brows,
    expression,
    arms,
    legs,
    tails,
    grips,
    palms,
    weapon,
    hook,
    links,
    id,
    pos: base.position,
  };
  makeRibbon(f);
  return f;
}
const dummy = new T.Object3D();
function hand(f, i) {
  const arm = f.arms[i][1];
  arm.updateWorldMatrix(true, false);
  return f.root.worldToLocal(new V(0, -0.33, 0).applyMatrix4(arm.matrixWorld));
}
function kama(f, time) {
  const start = hand(f, 0),
    hook = f.hook,
    z = f.chain || 0;
  hook.position.copy(start);
  // The simulated chain tip is relative to the caster, not the swinging wrist.
  hook.position.z += z - start.z * cl(z);
  hook.position.x *= 1 - cl(z) * 0.86;
  hook.position.x -= 0.12;
  hook.position.y += Math.min(0.32, z * 0.16);
  hook.rotation.set(0.3, z ? time * 15 : pi, z ? time * 21 : -0.2);
  let end = hook.localToWorld(new V(0, -0.395, 0));
  f.root.worldToLocal(end);
  const sag = z ? 0.12 + 0.06 * sin(time * 10) : 0.28;
  const count = (f.links.count = cl(Math.ceil((start.distanceTo(end) + sag * 2) / 0.132), 6, 105));
  let last = start;
  for (let i = 0; i < count; i++) {
    const u = (i + 1) / count,
      p = start.clone().lerp(end, u);
    p.y -= sin(u * pi) * sag;
    p.x -= sin(u * pi) * 0.19;
    dummy.position.copy(last).lerp(p, 0.5);
    dummy.quaternion.setFromUnitVectors(up, p.clone().sub(last).normalize());
    dummy.rotateY(((i % 2) * pi) / 2);
    dummy.scale.set(1, p.distanceTo(last) / 0.082 + 0.37, 1);
    dummy.updateMatrix();
    f.links.setMatrixAt(i, dummy.matrix);
    last = p;
  }
  f.links.instanceMatrix.needsUpdate = true;
}
function makeRibbon(f) {
  const geo = new T.BufferGeometry(),
    arr = new Float32Array(60),
    idx = [];
  for (let i = 0; i < 18; i += 2) idx.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
  geo.setIndex(idx);
  geo.setAttribute('position', new T.BufferAttribute(arr, 3));
  f.trail = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      color: accentColor(f),
      transparent: true,
      opacity: 0.42,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  );
  f.trail.visible = false;
  f.trail.frustumCulled = false;
  scene.add(f.trail);
}
function accentColor(f) {
  return data[f.id][2];
}
function ribbon(f) {
  const trail = f.trail,
    geo = trail.geometry,
    attr = geo.attributes.position;
  if (f.id === SOREN || (!f.hit && !f.shield)) {
    trail.visible = false;
    return;
  }
  const a = f.weapon.localToWorld(new V(0, f.id === 2 ? -1.33 : 0.22, 0)),
    b = f.weapon.localToWorld(new V(0, f.id === 2 ? 1.33 : 1.64, 0));
  attr.array.copyWithin(6, 0, 54);
  a.toArray(attr.array, 0);
  b.toArray(attr.array, 3);
  if (!trail.visible) for (let i = 6; i < 60; i += 6) attr.array.copyWithin(i, 0, 6);
  attr.needsUpdate = true;
  trail.visible = true;
}
let heroes = data.map((_, i) => model(i));
function pose(f, t, menu = false) {
  const id = f.id,
    run = f.run || 0,
    stride = sin(t * [14, 12, 17, 13, 11, 18][id]) * run,
    heading = f.move?.clone().applyAxisAngle(up, -f.root.rotation.y).normalize(),
    side = (heading?.x || 0) * run,
    swing = stride * (heading?.z ?? 1),
    d = f.dash > 0 || f.action?.name === 'Rush';
  f.expression(!menu && f.hp <= 0.32 * f.maxHp);
  const attack = f.action?.name,
    sw = sin((1 - (f.hit || 0)) * pi) * (f.hit ? 1 : 0),
    sign = f.sequence % 2 ? 1 : -1;
  const kick = ((id === 3 && f.sequence === 2) || (!id && f.sequence === 3)) && sw;
  const bend = attack === 'JumpStart' || f.land || attack === 'Awakening';
  const crouch = bend ? 0.15 : 0,
    air = f.air > 0;
  const roll = attack === 'Dash' ? f.action.age / f.action.duration : 0;
  const tuck = sin(pi * roll);
  f.pivot.rotation.x = roll ? 2 * pi * roll : 0;
  f.pivot.position.y = 1 - 0.13 * tuck;
  f.seam.visible = id === 1 && !!(f.rage || attack === 'Cut' || attack === 'Tornado');
  f.root.position.y = f.air || 0;
  f.aura.visible = !!((f.id === SOREN && (f.voltage || f.run)) || f.rage || f.ult || d || f.cast);
  if (f.aura.visible)
    f.aura.children.forEach((o, i) => {
      let v = (i * 0.415 + t * 1.24) % 1;
      o.position.y = 0.2 + v * 1.9;
      o.scale.y = (f.rage ? 0.83 : 0.34) * sin(v * pi);
      o.scale.x = o.scale.z = 0.028 * sin(v * pi);
    });
  f.body.rotation.set(
    f.down
      ? -1.16
      : d
        ? 0.71
        : f.stun
          ? -0.31
          : air
            ? -0.15
            : run * 0.31 + [0.096, 0.119, 0.06, 0.159, 0.135, 0.086][id] + sw * 0.16,
    sw * sign * 1.12 - [0.32, 0.39, 0.18, 0.44, 0.32, 0.21][id],
    -0.08 * swing - 0.18 * side,
  );
  f.body.position.y =
    1 + sin(t * 3 + id) * 0.012 + Math.abs(swing) * 0.043 - crouch - (f.down ? 0.55 : 0);
  f.head.rotation.set(
    -f.body.rotation.x * 0.62,
    -f.body.rotation.y * 0.58 + sin(t * 1.3) * 0.05 + (menu ? 0.16 : 0),
    menu ? -0.038 : 0,
  );
  f.hair.rotation.x = 0.019 * sin(t * 4) + run * 0.068;
  f.hair.position.y = f.rage ? 0.011 : 0;
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1,
      [leg, knee] = f.legs[i],
      [arm, fore] = f.arms[i];
    const blink = cl(Math.abs(((t + id * 0.7 + 0.46) % 4.1) - 0.11) / 0.088, 0.055, 1);
    f.eyes[i].scale.y = blink * (f.stun ? 0.68 : sw ? 0.87 : 1);
    arm.rotation.y = 0;
    fore.rotation.y = fore.rotation.z = 0;
    const cast =
      !i &&
      (attack === 'Cast' ||
        attack === 'Pressure' ||
        attack === 'Capacitor' ||
        attack === 'Claw' ||
        (menu && id === SOREN));
    f.palms[i].visible = !!cast;
    f.grips[i].visible = !cast;
    f.brows[i].rotation.z = s * (0.22 + sw * 0.09);
    leg.position.y = 1 - crouch;
    leg.rotation.x = air
      ? i
        ? 0.22
        : -1.08
      : kick && i
        ? -kick * 1.7
        : -0.18 + s * swing * 0.85 - crouch * 3.5 + s * 0.13;
    leg.rotation.z = s * (0.18 + sw * 0.14 + stride * side * 0.5);
    knee.rotation.x = air ? (i ? 0.48 : 1.41) : 0.32 + Math.max(0, -s * swing) * 0.94 + crouch * 6.9;
    arm.rotation.z = s * (0.21 + sw * 0.44);
    arm.rotation.x = f.guard
      ? -1.32
      : f.shield
        ? -1.29
        : i
          ? -sw * 1.59 + swing * 0.58 - 0.22
          : attack === 'Heal'
            ? -0.32
            : f.cast || attack === 'Pressure' || attack === 'Claw'
              ? -1.5
              : -swing * 0.65 - 0.14;
    fore.rotation.x = f.guard ? -1.04 : f.shield ? -0.26 : attack === 'Pressure' && !i ? -0.09 : -0.31;
    if (tuck) {
      leg.rotation.x -= 1.32 * tuck;
      knee.rotation.x += 1.51 * tuck;
      arm.rotation.x -= 0.68 * tuck;
    }
    if (f.shield) {
      arm.rotation.z = -s * 0.52;
      arm.rotation.x = -1.21;
      fore.rotation.x = -0.36;
    }
    if (attack === 'Heal' && !i) {
      arm.rotation.z = 0.43;
      fore.rotation.x = -1.74;
    }
    if (attack === 'Pressure' && !i) {
      const extend = cl(f.action.age / 0.18);
      arm.rotation.x = -0.78 - extend * 0.49;
      arm.rotation.z = extend * 0.35;
      fore.rotation.x = -1.1 + extend * 1.02;
      f.body.rotation.y = 0.39 * extend;
      f.body.rotation.x = 0.29 * extend;
    }
    if (attack === 'HeavyAttack' && i) {
      const phase = f.action.age / 0.78;
      arm.rotation.x = -2.7 * sin(pi * cl(phase * 1.42));
    }
    if (attack === 'Awakening' && !i) {
      leg.rotation.x = 0.36;
      knee.rotation.x = 1.35;
    }
    if (f.chain && !i) arm.rotation.x = -1.21;
    f.tails[i].rotation.x = 0.13 + (d ? 0.84 : run * 0.57) + (0.048 + run * 0.092) * sin(t * 5 + i);
    f.tails[i].rotation.z = s * (0.041 + sw * 0.09 + 0.027 * cos(t * 4 + i));
  }
  f.weapon.position.copy(hand(f, 1));
  f.weapon.rotation.set(
    id === 2 ? 1.21 : 1.96 - 0.56 * sw,
    -sw * sign * 1.5,
    0.04 + sw * sign * 0.65,
    'YXZ',
  );
  if (tuck) f.weapon.rotation.x += 2 * pi * roll;
  if (attack === 'NatureCircle') {
    f.weapon.rotation.set(pi / 2, 0.21, 0);
  }
  if (id === 2 && sw) f.weapon.rotation.z += sw * (f.sequence === 3 ? pi * 2 : sign * 1.38);
  if (!menu && !f.hit && !f.shield && !f.ult && !attack && [0, 1, 3].includes(id)) {
    f.weapon.rotation.set(
      1.89 + 0.041 * sin(t * 2),
      (id === 3 ? 1.32 : 0.84) + run * 0.76,
      -0.04,
      'YXZ',
    );
  }
  if (attack === 'Conduction') f.weapon.rotation.set(pi / 2, -0.1, 0);
  if ((attack === 'Claw' || (attack === 'Ultimate' && id === 3)) && f.action) {
    const phase =
      attack === 'Claw'
        ? cl(f.action.age / 0.2) * cl((0.85 - f.action.age) / 0.18)
        : cl((f.action.age - 1) / 0.16);
    f.body.rotation.y = 0.44 * phase;
    f.body.rotation.x = 0.08 + 0.23 * phase;
    f.arms[0][0].rotation.set(-1.32 * phase, 0, 0.35 * phase);
    f.arms[0][1].rotation.x = -0.4 * phase;
  }
  if (attack === 'Cast' && id === 0) {
    f.arms[0][0].rotation.set(-1.36, 0, -0.05);
    f.arms[0][1].rotation.set(-0.22, 0.07, 0);
    f.palms[0].rotation.y = -pi / 2;
  }
  if (f.id === 1 && f.sequence === 1 && sw) {
    f.arms[0][0].rotation.x = -sw * 1.62;
    f.arms[0][1].rotation.x = -0.15;
  }
  if (f.shield) {
    f.weapon.position.set(0, 1.3, 0.86);
    f.weapon.rotation.set(0, 0, t * 27);
  }
  if (attack === 'Zincir' && f.action.age < 0.11)
    f.arms[0][0].rotation.x = sin((f.action.age / 0.11) * pi);
  if (id >= RENGA) arsenalPose(f, t, menu);
  if (menu) showcase(f, t);
  if (id === 1) kama(f, t);
  if (id === 0 || id === 3) {
    f.edgeFX ??= bladeAura(f);
    f.edgeFX(t, menu);
  }
  ribbon(f);
}
