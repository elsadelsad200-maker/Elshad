function hairStyle(hair, id, h) {
  const high = [0x254889, 0xfa2936, 0x51daff, 0x263445, 0xff9829, 0xffed7a][id];
  sculpt(
    hair,
    h,
    [
      [-0.105, 0.08, 0.08, -0.117],
      [0.01, 0.195, 0.18, -0.06],
      [0.13, 0.221, 0.203, -0.028],
      [0.216, 0.155, 0.17, -0.04],
      [0.248, 0.025, 0.03],
    ],
    18,
  );
  for (let i = 0; i < 28; i++) {
    let a = i * 2.4,
      fore = cos(a) > 0.53,
      raised = id === 2 || (id !== SOREN && i >= (id === 3 ? 24 : 20)) || (id === 1 && i % 2);
    const l = raised
      ? 0.16 + 0.071 * cos(7 * i)
      : fore
        ? 0.148 + 0.036 * sin(4 * i) + (id === 3 ? 0.019 : 0)
        : 0.32 + 0.053 * sin(i);
    let lock = group(hair, 0.126 * sin(a), raised ? 0.122 : 0.177, 0.117 * cos(a) - 0.02);
    lock.rotation.y = a;
    let rows = [
      [0, 0.067, 0.049],
      [l * 0.38, 0.092, 0.061, 0.064, 0.02],
      [l * 0.74, 0.05, 0.027, 0.098, 0.044],
      [l, 0.001, 0.001, fore && !raised ? 0.13 : 0.18, 0.111],
    ];
    if (!raised) rows = rows.map(([y, ...v]) => [-y, ...v]).reverse();
    sculpt(lock, i % 4 === 0 ? high : h, rows, 5);
    let strand = lock.children[0];
    strand.updateMatrix();
    lock.updateMatrix();
    strand.applyMatrix4(lock.matrix);
    hair.add(strand);
    lock.removeFromParent();
  }
}
function model(id, alternate = false) {
  const base = group(scene),
    root = group(base),
    body = group(root, 0, 1, 0),
    head = group(body, 0, 1, 0),
    hair = group(head),
    legs = [],
    arms = [],
    tails = [],
    eyes = [],
    brows = [];
  const [, , a, coat, h] = data[id],
    k = alternate ? 0x726587 : coat,
    trim = id === 2 ? 0xe6efff : k,
    tone = [0xffd1b6, 0xf2ac85, 0xffcba6, 0xecc1a8, 0xf8b18a, 0xffdbb8][id],
    w = [0.318, 0.37, 0.305, 0.34, 0.39, 0.304][id];
  const shadow = ball(base, 0x101225, 0, 0.014, 0, 0.56, 0.012, 0.32);
  shadow.userData.dynamic = true;
  sculpt(body, ink, [
    [-0.1, 0.19, 0.133],
    [0.05, 0.268, 0.17],
    [0.3, 0.218, 0.131],
    [0.61, w, 0.185],
    [0.7, w * 0.83, 0.129],
    [0.76, 0.11, 0.109],
  ]);
  sculpt(body, k, [
    [0.06, 0.278, 0.176],
    [0.15, 0.266, 0.17],
    [0.32, 0.234, 0.14],
    [0.56, w + 0.024, 0.19],
    [0.68, w + 0.01, 0.167],
    [0.714, 0.18, 0.135],
  ]);
  sculpt(body, ink, [
    [0.022, 0.29, 0.18],
    [0.134, 0.29, 0.18],
  ]);
  cube(body, steel, 0, 0.08, 0.183, 0.13, 0.076, 0.016);
  rod(body, tone, 0, 0.78, 0, 0.1, 0.24, 0.1);
  if (id === 0 || id === 3) {
    ball(body, k, 0, 0.69, -0.18, 0.315, 0.24, 0.205);
    sculpt(body, k, [
      [0.6, 0.24, 0.18],
      [0.77, 0.274, 0.222],
      [0.828, 0.286, 0.25],
    ]);
    sculpt(body, id === 3 ? 0xc99354 : a, [
      [0.81, 0.285, 0.244],
      [0.824, 0.289, 0.25],
    ]);
  }
  cube(body, ink, 0, 0.435, 0.172, 0.18, 0.537, 0.039);
  for (let i = 0; i < 4; i++) cube(body, steel, 0, 0.24 + i * 0.107, 0.201, 0.056, 0.011, 0.008);
  for (let s of [-1, 1]) {
    let lapel = group(body, s * 0.11, 0.18, 0.19);
    lapel.rotation.z = -s * 0.15;
    cube(lapel, trim, 0, 0.225, 0, 0.107, 0.53, 0.048);
    cube(lapel, a, -s * 0.054, 0.225, 0.026, 0.014, 0.53, 0.006);
    for (let j = 0; j < 3; j++)
      ball(lapel, id === 3 ? 0xdca96c : steel, 0.019 * s, 0.095 + j * 0.116, 0.027, 0.014);
    cube(body, a, s * 0.06, 0.47, -0.195, 0.028, 0.25, 0.018).rotation.z = -s * 0.52;
    cube(body, steel, s * 0.093, 0.42, -0.19, 0.016, 0.18, 0.015).rotation.z = -s * 0.52;
  }
  sculpt(
    head,
    tone,
    [
      [-0.189, 0.018, 0.026, 0.113],
      [-0.145, 0.102, 0.119, 0.055],
      [-0.072, 0.165, 0.17, 0.023],
      [0.028, 0.185, 0.195],
      [0.132, 0.17, 0.151],
      [0.166, 0.069, 0.08],
    ],
    20,
  );
  sculpt(
    head,
    tone,
    [
      [-0.087, 0.013, 0.013, 0.186],
      [-0.073, 0.021, 0.026, 0.2],
      [0.006, 0.009, 0.007, 0.19],
    ],
    5,
  );
  cube(head, 0x8c5051, 0, -0.116, 0.187, 0.067, 0.007, 0.006);
  hairStyle(hair, id, h);
  for (let s of [-1, 1]) {
    ball(head, tone, 0.176 * s, -0.037, -0.009, 0.031, 0.058, 0.031);
    const eye = group(head, s * 0.078, -0.028, 0.177);
    eye.rotation.order = 'YXZ';
    eye.rotation.y = s * 0.42;
    eye.rotation.z = s * 0.19;
    eyes.push(eye);
    ball(eye, 0xfffaff, 0, 0, 0, 0.058, 0.021, 0.009);
    ball(eye, ink, -0.008 * s, 0, 0.008, 0.022, 0.023, 0.004);
    ball(eye, a, -0.008 * s, -0.002, 0.012, 0.018, 0.019, 0.003);
    ball(eye, ink, -0.008 * s, 0, 0.015, 0.009, 0.015, 0.002);
    ball(eye, 0xffffff, -0.012 * s, 0.007, 0.018, 0.005);
    cube(eye, ink, 0.004 * s, 0.018, 0.012, 0.124, 0.009, 0.006);
    let brow = group(head, s * 0.079, 0.013, 0.181);
    brow.rotation.order = 'YXZ';
    brow.rotation.y = s * 0.42;
    cube(brow, h, 0, 0, 0, 0.109, 0.014, 0.009);
    brows.push(brow);
    const leg = group(root, s * 0.144, 1, 0),
      knee = group(leg, 0, -0.465, 0.027);
    legs.push([leg, knee]);
    const bulk = id === 2 ? 0.119 : 0.151;
    sculpt(leg, ink, [
      [-0.53, 0.095, 0.09],
      [-0.43, bulk, 0.132],
      [-0.4, bulk * 0.88, 0.129],
      [-0.36, bulk, 0.14],
      [-0.18, bulk, 0.157],
      [0.028, 0.121, 0.119],
    ]);
    sculpt(knee, id === 3 ? 0x24332d : ink, [
      [-0.46, 0.092, 0.093],
      [-0.33, 0.081, 0.084],
      [-0.119, 0.112, 0.121],
      [0.018, 0.108, 0.103],
    ]);
    for (let j = 0; j < 4; j++)
      rod(
        knee,
        id === 0 ? 0xf8f3ec : j === 1 ? a : trim,
        0,
        -0.214 - 0.034 * j,
        0,
        0.11 - j * 0.003,
        0.032,
        0.12 - j * 0.003,
      ).rotation.z = 0.09 * s;
    sculpt(knee, id === 3 ? 0x25372b : k, [
      [-0.524, 0.111, 0.183, 0.058],
      [-0.451, 0.112, 0.19, 0.073],
      [-0.391, 0.097, 0.142, 0.031],
      [-0.343, 0.082, 0.087],
    ]);
    ball(knee, ink, 0, -0.513, 0.065, 0.119, 0.036, 0.209);
    const arm = group(body, (w + 0.025) * s, 0.624, 0),
      fore = group(arm, 0, -0.353, 0);
    arms.push([arm, fore]);
    sculpt(arm, trim, [
      [-0.4, 0.088, 0.091],
      [-0.29, 0.096, 0.1],
      [-0.14, 0.117, 0.115],
      [0.02, 0.128, 0.125],
      [0.075, 0.061, 0.078],
      [0.085, 0.001, 0.001],
    ]);
    for (let j = 0; j < 2; j++)
      rod(arm, j ? ink : a, 0, -0.09 - j * 0.036, 0, 0.127, j ? 0.038 : 0.013, 0.124);
    sculpt(fore, ink, [
      [-0.32, 0.066, 0.062],
      [-0.17, 0.089, 0.087],
      [-0.05, 0.099, 0.1],
      [0.03, 0.075, 0.079],
    ]);
    cube(fore, id === 1 ? 0x303444 : trim, 0.063 * s, -0.129, 0, 0.057, 0.22, 0.118).rotation.z =
      -s * 0.095;
    rod(fore, a, 0, -0.244, 0, 0.078, 0.019, 0.081);
    ball(fore, ink, 0, -0.333, 0, 0.075, 0.093, 0.082);
    for (let j = 0; j < 4; j++)
      ball(fore, id === 1 ? ink : tone, -s * 0.041, -0.3 - 0.027 * j, 0.044, 0.034, 0.014, 0.041);
    ball(fore, tone, -s * 0.056, -0.306, -0.027, 0.031, 0.049, 0.027);
    const flap = group(body, s * 0.142, 0.15, -0.144);
    tails.push(flap);
    let len = [0.8, 0.34, 0.23, 0.94, 0.63, 0.76][id];
    for (let j = 0; j < 2; j++) {
      const panel = group(flap, s * j * 0.119, 0, j * 0.097);
      panel.rotation.z = s * (0.19 + j * 0.082);
      panel.rotation.y = -s * j * 1.18;
      cube(panel, k, 0, -len * 0.5, 0, 0.31, len, 0.035);
      cube(panel, j ? a : ink, 0, -len * 0.94, 0, 0.311, 0.019, 0.038);
    }
  }
  const weapon = group(root),
    hook = group(root);
  const kit = arsenal(id, body, head, hair, arms, weapon);
  if (id === 2) {
    rod(weapon, steel, 0, 0, 0, 0.033, 2.67, 0.033);
    rod(weapon, ink, 0, 0, 0, 0.041, 0.58, 0.041);
    for (let s of [-1, 1])
      for (let j = 0; j < 4; j++)
        rod(weapon, j % 2 ? ink : a, 0, s * (1.32 - j * 0.058), 0, 0.048, 0.057, 0.048);
  } else if (id < RENGA) {
    rod(weapon, ink, 0, 0, 0, 0.042, 0.48, 0.042);
    rod(weapon, id === 1 ? ink : 0xbc9259, 0, 0.19, 0, 0.103, 0.042, 0.103);
    for (let j = 0; j < 9; j++)
      rod(weapon, id === 0 ? 0xf5f4e9 : a, 0, -0.216 + j * 0.045, 0, 0.044, 0.022, 0.045).rotation.z =
        0.31;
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
    arms,
    legs,
    tails,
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
    f.down ? -1.16 : d ? 0.71 : f.stun ? -0.31 : air ? -0.15 : run * 0.28 + 0.06 + sw * 0.16,
    sw * sign * 1.12 - [0.24, 0.36, 0.18, 0.27, 0.32, 0.21][id],
    -0.08 * swing - 0.18 * side,
  );
  f.body.position.y =
    1 + sin(t * 3 + id) * 0.012 + Math.abs(swing) * 0.043 - crouch - (f.down ? 0.55 : 0);
  f.head.rotation.set(
    -f.body.rotation.x * 0.62,
    -f.body.rotation.y * 0.58 + sin(t * 1.3) * 0.08,
    menu ? -0.062 : 0,
  );
  f.hair.rotation.x = 0.065 * sin(t * 4) + run * 0.22;
  f.hair.position.y = f.rage ? 0.026 : 0;
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1,
      [leg, knee] = f.legs[i],
      [arm, fore] = f.arms[i];
    f.eyes[i].scale.y = (t + id) % 4 < 0.105 ? 0.07 : 1;
    f.brows[i].rotation.z = s * (0.26 + sw * 0.16);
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
    f.tails[i].rotation.x = 0.29 + (d ? 1 : run * 0.74) + 0.11 * sin(t * 5 + i);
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
  if (attack === 'Conduction') f.weapon.rotation.set(pi / 2, -0.1, 0);
  if (menu) f.weapon.rotation.set(1.83, -0.89, 0.14);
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
  if (id === 1) kama(f, t);
  if (id >= RENGA) arsenalPose(f, t, menu);
  ribbon(f);
}
