// The two new fighters use the original articulated rig. Moving parts stay on
// separate bones so only the static sections are merged by boneBake.
const amber = '#ff790e',
  gold = '#ffdf35',
  hot = '#fff8ad',
  iron = 0x242034;
// A short pair of luminous swept arcs makes the metal visible even when
// the spinning bar points straight at the lens.
function rotorArcs(parent, radius, axis) {
  const arcs = group(parent);
  const arc = new T.TorusGeometry(radius, 0.013, 4, 26, pi * 0.79);
  for (let i = 0; i < 2; i++) {
    const segment = mesh(arcs, arc, gold, 0, 0, 0);
    segment.rotation.z = i * pi;
  }
  if (axis === 'x') arcs.rotation.y = pi / 2;
  arcs.visible = false;
  return arcs;
}
function arsenal(id, body, head, hair, arms, weapon) {
  const kit = {};
  if (id !== RENGA && id !== SOREN) return kit;
  const orange = id === RENGA,
    color = orange ? amber : gold,
    coat = orange ? 0xe95512 : 0xffbf12;
  // Standing collar, hood and crossed webbing.
  ball(body, coat, 0, 0.69, -0.205, 0.32, 0.19, 0.205);
  sculpt(
    body,
    coat,
    [
      [0.67, 0.295, 0.21],
      [0.73, 0.276, 0.23],
      [0.84, 0.26, 0.254],
    ],
    16,
  );
  sculpt(
    body,
    ink,
    [
      [0.79, 0.27, 0.249],
      [0.84, 0.266, 0.259],
      [0.855, 0.249, 0.25],
    ],
    16,
  );
  for (const side of [-1, 1]) {
    const strap = group(body, side * 0.185, 0.445, 0.196);
    strap.rotation.z = -side * (orange ? 0.52 : 0.19);
    cube(strap, 0x161528, 0, 0, 0, 0.077, 0.59, 0.038);
    for (const y of [-0.125, 0.115]) cube(strap, steel, 0, y, 0.024, 0.087, 0.025, 0.012);
    cube(body, ink, side * 0.07, 0.4, -0.206, 0.084, 0.72, 0.04).rotation.z = -side * 0.71;
    rod(arms[side > 0 ? 1 : 0][0], coat, 0, -0.18, 0, 0.128, 0.112, 0.126);
    for (const h of [-0.145, -0.211]) rod(arms[side > 0 ? 1 : 0][0], ink, 0, h, 0, 0.13, 0.025, 0.128);
  }
  if (orange) {
    for (let i = 0; i < 12; i++) {
      const theta = (i * pi) / 6;
      const tuft = group(hair, 0.135 * sin(theta), 0.138, 0.114 * cos(theta));
      tuft.rotation.y = theta;
      sculpt(
        tuft,
        i % 3 ? 0xff5a09 : 0xff9831,
        [
          [0, 0.074, 0.072],
          [0.06, 0.066, 0.046, 0.048],
          [0.14 + 0.065 * sin(i * 7), 0.002, 0.002, 0.162, 0.042],
        ],
        6,
      );
    }
    rod(weapon, iron, 0, 0.62, 0, 0.052, 1.99, 0.052);
    for (let j = 0; j < 16; j++)
      rod(weapon, j % 4 ? 0x653125 : amber, 0, -0.34 + 0.076 * j, 0, 0.055, 0.023, 0.055);
    const barrel = group(weapon, 0, 1.55, 0);
    barrel.rotation.z = pi / 2;
    rod(barrel, 0x401e1a, 0, 0, 0, 0.438, 1.17, 0.438);
    for (let j = 0; j < 14; j++) {
      const band = group(barrel);
      band.rotation.y = (j * pi) / 7;
      cube(band, j % 2 ? iron : 0x2c1921, 0, 0, 0.431, 0.175, 1.11, 0.046);
      cube(band, j % 3 === 0 ? hot : amber, 0, 0, 0.459, 0.026, 0.55, 0.019);
    }
    for (const sign of [-1, 1]) {
      for (const [p, r, w, k] of [
        [0.23, 0.477, 0.054, amber],
        [0.31, 0.486, 0.09, iron],
        [0.51, 0.49, 0.106, 0x883116],
        [0.572, 0.481, 0.027, hot],
        [0.61, 0.461, 0.052, iron],
        [0.646, 0.376, 0.026, amber],
        [0.666, 0.282, 0.03, 0xc4470e],
      ]) {
        rod(barrel, k, 0, sign * p, 0, r, w, r);
      }
      for (let i = 0; i < 8; i++)
        ball(barrel, ink, 0.331 * sin((i * pi) / 4), sign * 0.67, 0.331 * cos((i * pi) / 4), 0.033);
    }
    // Additive shell and two orbiting bands, independent of the metal head.
    const glow = group(barrel);
    const m = new T.MeshBasicMaterial({
      color: 0xff6600,
      transparent: true,
      opacity: 0.21,
      depthWrite: false,
      blending: T.AdditiveBlending,
    });
    const shell = add(glow, new T.Mesh(tube, m), 0, 0, 0);
    shell.scale.set(0.525, 1.44, 0.525);
    shell.userData.dynamic = true;
    for (const s of [-1, 1]) {
      const halo = mesh(glow, loop, amber, 0, s * 0.39, 0, 0.55, 0.55, 0.24);
      halo.rotation.set(pi / 2 + 0.22 * s, 0.13, 0);
    }
    kit.glow = glow;
  } else {
    // Spectacles follow the head, including the close-up camera.
    for (const side of [-1, 1]) {
      const frame = group(head, 0.083 * side, -0.031, 0.208);
      frame.rotation.y = side * 0.25;
      mesh(frame, loop, 0x261c28, 0, 0, 0, 0.077, 0.069, 0.133);
      mesh(frame, loop, 0xd69936, 0, 0, 0.001, 0.073, 0.065, 0.055);
      cube(frame, 0x302332, side * 0.078, 0.012, 0, 0.029, 0.014, 0.015);
      cube(head, iron, 0.174 * side, -0.005, 0.095, 0.01, 0.011, 0.189).rotation.x = 0.12;
      cube(frame, '#fffad1', -0.05, 0.039, 0.005, 0.021, 0.004, 0.002).rotation.z = 0.78;
      sculpt(
        hair,
        0xffd147,
        [
          [-0.149, 0.007, 0.007, 0.092, 0.205 * side],
          [-0.005, 0.039, 0.043, 0.135, 0.181 * side],
          [0.149, 0.075, 0.059, 0.085, 0.136 * side],
        ],
        8,
      );
    }
    rod(head, iron, 0, -0.021, 0.218, 0.005, 0.039, 0.005).rotation.z = pi / 2;
    rod(hair, ink, 0, -0.061, -0.214, 0.066, 0.069, 0.064).rotation.x = pi / 2;
    for (let i = 0; i < 7; i++)
      sculpt(
        hair,
        i % 2 ? 0xffdc4d : 0xf6ad17,
        [
          [-0.32 + 0.065 * cos(i), 0.002, 0.002, -0.37, 0.14 * sin(i * 7)],
          [-0.19, 0.062, 0.063, -0.3, 0.068 * sin(i * 7)],
          [-0.04, 0.04, 0.045, -0.204, 0],
        ],
        6,
      );
    const fore = arms[1][1];
    const axis = group(fore, 0.118, -0.178, 0);
    rod(axis, iron, 0, 0, 0, 0.118, 0.151, 0.118).rotation.z = pi / 2;
    rod(axis, gold, 0.08, 0, 0, 0.089, 0.02, 0.089).rotation.z = pi / 2;
    kit.blade = group(axis, 0.1, 0, 0);
    kit.wake = rotorArcs(kit.blade, 0.374, 'x');
    kit.lift = rotorArcs(weapon, 1.155, 'z');
    cube(kit.blade, 0xb96c00, 0, 0, 0, 0.045, 0.78, 0.098);
    cube(kit.blade, gold, 0.016, 0, 0, 0.032, 0.77, 0.069);
    for (let s of [-1, 1]) {
      cube(kit.blade, hot, 0.03, s * 0.34, 0, 0.029, 0.071, 0.113);
      rod(weapon, steel, 0, s * 0.56, 0, 0.028, 0.96, 0.028);
      rod(weapon, gold, 0, s * 0.96, 0, 0.038, 0.42, 0.038);
      rod(weapon, iron, 0, s * 0.38, 0, 0.033, 0.13, 0.033);
    }
    rod(weapon, ink, 0, 0, 0, 0.04, 0.36, 0.04);
    kit.core = group(arms[0][1], 0, -0.585, 0);
    ball(kit.core, hot, 0, 0, 0, 0.21);
    for (let i = 0; i < 9; i++) {
      const strand = group(kit.core);
      strand.rotation.set(i * 1.79, i * 0.76, 0);
      mesh(strand, loop, i % 2 ? gold : '#fffffc', 0, 0, 0, 0.255 + i * 0.012, 0.23, 0.48);
      mesh(strand, oct, gold, 0.3, 0, 0, 0.21, 0.019, 0.022).rotation.z = 0.4;
    }
    kit.core.visible = false;
  }
  return kit;
}
const armDown = new V(0, -1, 0);
// Solve two equal-length arm segments in the torso's local coordinates.
function reachHands(f, side, target, pole) {
  const [arm, fore] = f.arms[side];
  const v = target.sub(arm.position),
    len = v.length();
  v.normalize();
  pole.addScaledVector(v, -pole.dot(v)).normalize();
  const elbow = pole
    .multiplyScalar(Math.sqrt(Math.max(0, 0.348 ** 2 - (len * len) / 4)))
    .addScaledVector(v, len / 2);
  arm.quaternion.setFromUnitVectors(armDown, elbow.clone().normalize());
  fore.quaternion.setFromUnitVectors(
    armDown,
    v.multiplyScalar(len).sub(elbow).normalize().applyQuaternion(arm.quaternion.clone().invert()),
  );
}
function arsenalPose(f, now, menu) {
  const m = f.action,
    name = m?.name,
    u = m ? m.age / m.duration : 0;
  const { weapon: w, kit } = f;
  if (f.id === RENGA) {
    const seal = name === 'AmberGuard' || name === 'Ultimate';
    const slam = name === 'Fracture' || name === 'HeavyAttack';
    if (seal) {
      f.body.rotation.y = 0;
      for (let i = 0; i < 2; i++)
        reachHands(f, i, new V((i ? 1 : -1) * 0.052, 0.49, 0.44), new V(i ? 1 : -1, -1, 0));
      w.position.set(0.55, 0.41, -0.34);
      w.rotation.set(-0.27, 0, -0.16);
    } else {
      const swing = m && f.hit ? sin(u * pi) : 0;
      if (slam) {
        const down = cl((u - 0.24) / 0.23);
        f.arms[1][0].rotation.x = -0.2 - 2.54 * cl(u / 0.22) * (1 - down) - 0.69 * down * (1 - u);
        f.body.rotation.set(0.05 + 0.4 * down * sin(pi * u), -0.26, 0);
        w.rotation.set(-0.6 + 2.58 * down, 0.05, -0.08);
      } else if (name === 'Orbit') {
        f.root.rotation.y = Math.atan2(m.dir.x, m.dir.z) + pi * 6 * u;
        w.rotation.set(1.53, 0.46, 0, 'YXZ');
      } else if (menu) w.rotation.set(-1.27 + sin(now * 1.7) * 0.05, 0.23, 0.38, 'XYZ');
      else w.rotation.set(-1.81 + 3.28 * swing, -0.26 + 0.72 * swing, -0.31 - 0.32 * swing, 'YXZ');
      w.position.copy(hand(f, 1));
    }
    kit.glow.rotation.y = now * 4;
    kit.glow.scale.setScalar(1.015 + 0.04 * sin(now * 9) + (f.hit ? 0.13 : 0));
  } else if (f.id === SOREN) {
    const flying = name === 'Helix' || (name === 'Ultimate' && u < 0.52);
    const spinning = name === 'Rotor' || name === 'VoltRush' || f.hit;
    const orb = name === 'Capacitor' || (name === 'Ultimate' && u >= 0.45);
    kit.blade.rotation.x = spinning ? (m?.age || 0) * 35 : 0;
    kit.blade.scale.y = spinning ? 1.95 : 1;
    kit.wake.visible = !!spinning;
    kit.wake.scale.x = spinning ? 1.95 : 1;
    kit.lift.visible = flying;
    kit.lift.scale.x = flying ? 1.22 : 1;
    kit.core.visible = orb;
    if (orb) {
      f.arms[0][0].rotation.x = -1.42;
      f.arms[0][1].rotation.x = -0.27;
      f.body.rotation.y = 0.36;
      kit.core.rotation.set(now * 8, now * 11, now * 4);
      kit.core.scale.setScalar(name === 'Ultimate' ? 2.2 : cl(u * 4) * 1.31);
    }
    if (flying) {
      f.arms[1][0].rotation.set(-pi, 0, 0.18);
      f.arms[1][1].rotation.x = 0.04;
      w.position.copy(hand(f, 1));
      w.rotation.set(pi / 2, now * 33, 0, 'YXZ');
      w.scale.y = 1.22;
    } else {
      w.position.set(-0.025, 1.31, -0.315);
      w.rotation.set(-0.21, 0, 0.74);
      w.scale.y = 0.58;
      if (spinning) {
        f.arms[1][0].rotation.x = -1.33;
        f.arms[1][1].rotation.x = -0.22;
        f.body.rotation.y = -0.42;
      }
    }
  }
}
