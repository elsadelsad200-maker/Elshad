// The roster allows one instance of each fighter. Reuse the geometry across
// casts, but keep gameplay data (positions, timers and hit windows) on the actor.
function amberSurface(shape) {
  const floor = shape === 'ground',
    guard = shape === 'guard';
  const geo = floor
    ? new T.CircleGeometry(1, 72)
    : new T.SphereGeometry(1, 64, 32, 0, 2 * pi, 0, guard ? pi : pi / 2);
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { pulse: { value: 0 }, fade: { value: 1 } },
    vertexShader: `
      varying vec2 grid;
      varying vec3 eye, n;
      void main(){
        grid=uv;
        vec4 p=modelViewMatrix*vec4(position,1.);
        n=normalMatrix*normal;eye=-p.xyz;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
      varying vec2 grid;
      varying vec3 eye, n;
      uniform float pulse, fade;
      void main(){
        vec2 st=grid*vec2(${floor ? '14.,14.' : guard ? '18.,10.' : '40.,11.'});
        vec2 cell=abs(fract(st-.5)-.5)/max(fwidth(st),vec2(.001));
        float line=1.-smoothstep(.05,1.15,min(cell.x,cell.y));
        float edge=${floor ? 'smoothstep(.48,.5,length(grid-.5))' : 'pow(1.-abs(dot(normalize(eye),normalize(n))),2.)'};
        float wave=pow(.5+.5*cos(36.*${floor ? 'length(grid-.5)' : 'grid.y'}-pulse*5.),7.);
        float light=clamp(.65*line+edge+.22*wave,0.,1.);
        vec3 c=mix(vec3(1.,.255,.013),vec3(1.,.81,.23),light);
        gl_FragColor=vec4(c,fade*(${floor ? '.51' : guard ? '.115' : '.235'}+.46*light)*(gl_FrontFacing?1.:.72));
      }`,
  });
  const o = add(scene, new T.Mesh(geo, mat));
  if (floor) o.rotation.x = -pi / 2;
  o.visible = false;
  return o;
}
const embers = amberSurface('ground'),
  canopy = amberSurface('dome'),
  shell = amberSurface('guard');
function showAmber(o, p, r, y = 0, fade = 1) {
  o.visible = true;
  o.position.copy(p);
  o.position.y += y;
  o.scale.setScalar(Math.max(r, 0.001));
  o.material.uniforms.pulse.value = t;
  o.material.uniforms.fade.value = fade;
}
function makeLance() {
  const g = group(scene);
  mesh(g, cone, amber, 0, -0.89, 0, 0.241, 1.78, 0.241);
  mesh(g, cone, '#ffcf55', 0, -0.66, 0, 0.18, 1.38, 0.18);
  for (const y of [-1.76, -1.48]) {
    mesh(g, loop, hot, 0, y, 0, 0.31, 0.31, 0.47).rotation.x = pi / 2;
    rod(g, '#ff4d0a', 0, y + 0.04, 0, 0.277, 0.079, 0.277);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i * pi) / 2;
    const rib = cube(g, hot, 0.13 * sin(a), -0.92, 0.13 * cos(a), 0.024, 1.68, 0.024);
    rib.rotation.set(-0.135, a, 0, 'YXZ');
  }
  bake(g, new T.MeshBasicMaterial({ vertexColors: true }));
  g.visible = false;
  return g;
}
const lanceTemplate = makeLance();
const stakes = Array.from({ length: 9 }, (_, i) =>
  i ? add(scene, lanceTemplate.clone()) : lanceTemplate,
);
function hideStakes() {
  for (const o of stakes) o.visible = false;
}
function aimStake(o, from, to, progress, size) {
  o.visible = true;
  o.position.copy(from).lerp(to, progress);
  o.quaternion.setFromUnitVectors(up, to.clone().sub(from).normalize());
  o.scale.setScalar(size);
}
// Snapshot the target before each volley. A dash, an altitude change or leaving
// the volume can avoid the whole volley. The nine lances share one damage event.
function skyLances(f, { range, damage }) {
  const center = f.pos.clone(),
    a = f.foe;
  let target, origins;
  beginMove(
    f,
    'Ultimate',
    2.96,
    (s, u, at) => {
      const r = range * cl(s / 0.37),
        fade = cl((2.96 - s) / 0.32);
      showAmber(canopy, center, r, 0, fade);
      showAmber(embers, center, r, 0.04, fade);
      if (s < 0.38) return;
      const wave = Math.floor((s - 0.38) / 0.58),
        phase = (s - 0.38) / 0.58 - wave;
      if (wave >= 4) return;
      if (at(0.38 + wave * 0.58)) {
        target = bodyPoint(a, 1);
        if (target.distanceTo(center) > range) {
          target = null;
          return;
        }
        origins = stakes.map((_, i) => {
          const theta = wave * 1.3 + i * pi * 0.75;
          const h = i === 8 ? 1 : i % 2 ? 0.26 : 0.68;
          const radial = Math.sqrt(1 - h * h);
          // Form each lance inside the canopy, including at the outer edge.
          const source = target
            .clone()
            .addScaledVector(new V(sin(theta) * radial, h, cos(theta) * radial), i === 8 ? 6 : 4.7);
          return source
            .sub(center)
            .clampLength(0, range * 0.97)
            .add(center);
        });
        beep(640, 0.16, 230);
      }
      if (!target) return;
      if (phase < 0.84) {
        for (const [i, o] of stakes.entries())
          aimStake(o, origins[i], target, cl((phase - 0.32) / 0.51) ** 1.65, cl(phase * 5) * 1.18);
      } else {
        hideStakes();
        burst(target.clone().addScaledVector(up, -1), amber, 24);
        ripple(target, amber, 2);
        if (bodyPoint(a, 1).distanceTo(center) <= range && surface(target, a) < 0.89)
          hurt(f, damage, wave === 3 ? 3 : 0.13, wave === 3);
        target = null;
      }
    },
    () => {
      hideStakes();
      canopy.visible = embers.visible = false;
    },
  );
  f.territory = null;
}
function setTerritory(f, radius) {
  f.territory = { center: f.pos.clone(), radius, left: 7 };
  ripple(f.pos, amber, radius);
}
function insideField(f) {
  return f.territory && f.pos.distanceTo(f.territory.center) <= f.territory.radius;
}
function domainSpeed(f) {
  if (f.id === RENGA && insideField(f)) return 1.4;
  if (f.id === SOREN) return 1 + Math.min(1, f.voltage / 2) * 0.16;
  return 1;
}
function domainStatus(f) {
  if (f.id === RENGA && insideField(f)) return ' · Kor +%40';
  if (f.id === SOREN && f.voltage > 0) return ' · Voltaj ' + f.voltage.toFixed(1) + ' sn';
  return '';
}
// A single dynamic line buffer for Soren's current and a short trail pool.
const currentGeo = new T.BufferGeometry();
const wires = new T.BufferAttribute(new Float32Array(3 * 2 * 12 * 5), 3);
currentGeo.setAttribute('position', wires);
const current = add(scene, new T.LineSegments(currentGeo, new T.LineBasicMaterial({ color: gold })));
current.visible = false;
current.frustumCulled = false;
const footprints = Array.from({ length: 12 }, () => {
  const g = group(scene);
  for (let i = -1; i <= 1; i++)
    mesh(g, oct, i ? gold : hot, i * 0.2, 0.055, 0, 0.095, 0.03, i ? 0.51 : 0.76);
  g.visible = false;
  return g;
});
let printIndex = 0;
function clearDomains() {
  hideStakes();
  for (const o of [current, shell, canopy, embers, ...footprints]) o.visible = false;
}
function electricity(f, dt) {
  f.voltage = Math.max(0, f.voltage - dt);
  current.visible = !!(f.run || f.voltage || f.rage || f.ult);
  if (current.visible) {
    let idx = 0;
    for (let i = 0; i < 5; i++) {
      const a = t * 7 + i * 1.26;
      let p = bodyPoint(f, 0.06);
      for (let j = 1; j <= 12; j++) {
        const r = 0.42 + 0.22 * sin(30 * t + 12 * i + 3 * j);
        const q = bodyPoint(f, j * 0.18);
        q.x += r * sin(a + j * 0.31);
        q.z += r * cos(a + j * 0.31);
        wires.setXYZ(idx++, p.x, p.y, p.z);
        wires.setXYZ(idx++, q.x, q.y, q.z);
        p = q;
      }
    }
    wires.needsUpdate = true;
  }
  for (const g of footprints)
    if (g.visible) {
      g.scale.multiplyScalar(0.904);
      if (g.scale.x < 0.12) g.visible = false;
    }
  f.nextPrint -= dt;
  if (f.run > 0.3 && f.air < 0.1 && f.nextPrint <= 0) {
    const g = footprints[printIndex++ % footprints.length];
    g.visible = true;
    g.position.copy(f.pos);
    g.rotation.y = Math.atan2(f.move.x, f.move.z);
    g.scale.setScalar(f.voltage ? 1.25 : 1);
    f.nextPrint = 0.05;
  }
}
function domainTick(f, dt) {
  if (f.id === SOREN) electricity(f, dt);
  const area = f.territory;
  if (!area) return;
  area.left -= dt;
  if (area.left <= 0) {
    f.territory = null;
    embers.visible = false;
    return;
  }
  showAmber(embers, area.center, area.radius * cl((7 - area.left) * 4), 0.04, cl(area.left * 2));
}
function shockArc(start, end) {
  const g = group(scene);
  for (let i = 0; i < 3; i++) {
    let prev = start;
    for (let j = 1; j <= 12; j++) {
      const p = start.clone().lerp(end, j / 12);
      if (j < 12)
        p.add(new V(sin(9 * j - i), cos(5 * j + i), sin(17 * j + i)).multiplyScalar(0.1 + i * 0.103));
      seg(rod(g, i ? gold : hot, 0, 0, 0), prev, p, i ? 0.027 : 0.054);
      prev = p;
    }
  }
  event(g, 0.14, () => {});
}
function withinReach(f, r) {
  return distance(f) <= r && Math.abs(f.air - f.foe.air) < 1.42 && !cover(f, f.foe);
}
function stepTowards(f, v, amount) {
  if (f.bind) return;
  const p = f.pos.clone().addScaledVector(v, amount);
  if (!blockAt(p, 0.5)) f.pos.copy(constrain(p));
}
function rush(f, skill) {
  const orange = f.id === RENGA;
  let done = false;
  beginMove(
    f,
    orange ? 'Meteor' : 'VoltRush',
    0.57,
    (s, u, at, m) => {
      if (done) return;
      if (orange) showAmber(shell, bodyPoint(f, 1), 1.37);
      if (s < 0.09) return;
      if (s > 0.49) {
        done = true;
        if (orange) shell.visible = false;
        return;
      }
      const n = Math.min((skill.range * tick) / 0.4, Math.max(0, distance(f) - 1.32));
      stepTowards(f, m.dir, n);
      burst(f.pos, accent(f), 3);
      if (withinReach(f, 1.88) && within(f, f.foe.pos, -0.05)) {
        done = true;
        ripple(f.pos, accent(f), 3);
        hurt(f, skill.damage, 2.4);
      }
    },
    () => {
      if (orange) shell.visible = false;
    },
  );
}
function rengaMove(f, key, skill) {
  const a = f.foe,
    { damage, range } = skill;
  if (key === 'u')
    beginMove(f, 'Territory', 0.36, (s, u, at) => {
      if (at(0.19)) setTerritory(f, range);
    });
  if (key === 'i')
    beginMove(
      f,
      'AmberGuard',
      2.05,
      (s, u) => {
        showAmber(shell, bodyPoint(f, 1.05), range * cl(s * 10), 0, cl((1 - u) * 9));
      },
      () => (shell.visible = false),
    );
  if (key === 'h')
    beginMove(f, 'Fracture', 0.86, (s, u, at, m) => {
      if (!at(0.404)) return;
      const p = f.pos.clone().addScaledVector(m.dir, 1.65);
      ripple(p, hot, range);
      ripple(p, amber, range * 1.42);
      burst(p, amber, 43);
      for (const o of obstacles) if (o.hp > 0 && surface(p, o) < range) damageObject(o, damage);
      if (a.pos.distanceTo(p) < range && a.air < 1.03) hurt(f, damage, 2.35, true);
      beep(115, 0.34, 28);
    });
  if (key === 'y')
    beginMove(
      f,
      'Orbit',
      1.13,
      (s, u, at) => {
        if ([0.16, 0.53, 0.91].some(at)) {
          ripple(f.pos, amber, range);
          if (withinReach(f, range)) hurt(f, damage, s > 0.9 ? 2 : 0.25);
        }
      },
      () => turn(f, direction(f)),
    );
  if (key === 'n') {
    const p = f.pos.clone().addScaledVector(direction(f), Math.min(distance(f), range));
    const from = p.clone().setY(-0.3),
      end = p.clone().setY(2.86);
    ripple(p, amber, 1.36);
    beginMove(
      f,
      'Stake',
      0.72,
      (s, u, at) => {
        aimStake(stakes[0], from, end, cl((s - 0.24) * 6), 1.55 * cl((1 - u) * 4));
        if (at(0.36)) {
          burst(p, amber, 15);
          if (a.pos.distanceTo(p) < 1.24 && a.air < 2.12 && hurt(f, damage, 0.4)) {
            a.air = Math.max(0.01, a.air);
            a.vy = 6;
          }
        }
      },
      hideStakes,
    );
  }
  if (key === 'o') skyLances(f, skill);
}
function isFlying(f) {
  return f.id === SOREN && (f.action?.name === 'Helix' || f.action?.name === 'Ultimate');
}
function flight(f, skill, ult) {
  const duration = ult ? 1.99 : 2.4,
    descend = ult ? 1.15 : duration - 0.38;
  const start = f.air,
    a = f.foe;
  let aim;
  f.vy = 0;
  beginMove(
    f,
    ult ? 'Ultimate' : 'Helix',
    duration,
    (s, u, at, m) => {
      turn(f, direction(f));
      const lift = cl(s / 0.43),
        dive = cl((s - descend) / 0.31);
      f.air =
        (m.exitHeight ?? start * (1 - lift) + sin((pi / 2) * lift) * (ult ? 3.76 : 2.82)) *
        (1 - dive * dive);
      if (ult && (at(0.45) || at(0.85))) {
        if (distance(f) <= skill.range && !cover(f, a)) {
          shockArc(bodyPoint(f), bodyPoint(a));
          hurt(f, 5, 0.13);
        }
      }
      if (s >= descend && !aim) {
        aim = f.pos
          .clone()
          .addScaledVector(direction(f), Math.min(distance(f), ult ? skill.range : 2.4));
        ripple(aim, gold, ult ? 3.22 : skill.range);
      }
      if (aim && dive < 1) {
        const v = aim.clone().sub(f.pos);
        stepTowards(f, v.clone().normalize(), Math.min(v.length(), tick * (ult ? 41 : 9)));
      }
      if (at(descend + 0.31)) {
        const radius = ult ? 3.22 : skill.range;
        shockArc(bodyPoint(f, 7), f.pos);
        burst(f.pos, gold, 38);
        ripple(f.pos, gold, radius);
        if (a.air < 1.4 && distance(f) < radius && !cover(f, a))
          hurt(f, skill.damage, ult ? 3.25 : 1.6, ult);
        beep(380, 0.32, 39);
      }
    },
    () => {
      f.vy = 0;
      f.airDash = false;
    },
  );
}
function sorenMove(f, key, skill) {
  const a = f.foe,
    { damage, range } = skill;
  if (key === 'u')
    beginMove(f, 'Capacitor', 0.73, (s, u, at, m) => {
      if (s > 0.19 && s < 0.36 && distance(f) > 1.45) stepTowards(f, m.dir, 0.058);
      if (at(0.365) && withinReach(f, range) && within(f, a.pos, 0.4)) {
        shockArc(bodyPoint(f).addScaledVector(m.dir, 0.75), bodyPoint(a));
        hurt(f, damage, 2.37);
        ripple(a.pos, gold, 2.16);
      }
    });
  if (key === 'i')
    beginMove(f, 'Rotor', 0.94, (s, u, at) => {
      if ([0.16, 0.35, 0.54, 0.73].some(at) && withinReach(f, range) && within(f, a.pos, 0.18)) {
        hurt(f, damage, s > 0.7 ? 1.9 : 0.12);
        burst(a.pos, gold, 6);
      }
    });
  if (key === 'h' || key === 'o') flight(f, skill, key === 'o');
  if (key === 'y') {
    f.voltage = 4;
    ripple(f.pos, gold, 2);
    beginMove(f, 'Overdrive', 0.19);
  }
  if (key === 'n')
    beginMove(f, 'Arc', 0.55, (s, u, at) => {
      if (!at(0.29)) return;
      const v = bodyPoint(a).sub(bodyPoint(f)).normalize();
      let end = bodyPoint(f),
        hit = false;
      for (let d = 0.22; d <= range; d += 0.22) {
        end = bodyPoint(f).addScaledVector(v, d);
        if (blockAt(end, 0.08)) break;
        if (surface(end, a) < 0.13) {
          hit = true;
          break;
        }
      }
      shockArc(bodyPoint(f), end);
      if (hit) hurt(f, damage, 1);
    });
}
function domainMove(f, key, skill) {
  if (key === 'o') {
    f.inv = 1.45;
    notice = 0;
    ripple(f.pos, accent(f), 4);
    beep(130, 0.6, 900);
  }
  if (f.id === SOREN) f.voltage = Math.min(4, f.voltage + skill.cost * 0.078);
  if (key === 'g') return rush(f, skill);
  if (f.id === RENGA) rengaMove(f, key, skill);
  else sorenMove(f, key, skill);
}
function domainAI(f, d, threat) {
  const orange = f.id === RENGA;
  const order = orange
    ? threat && d < 4
      ? 'ihy'
      : d < 3.15
        ? 'hyu'
        : d < 8
          ? 'ugny'
          : 'nu'
    : d < 2.4
      ? 'uih'
      : d < 7
        ? 'ghny'
        : 'ny';
  for (const key of order) {
    const skill = rules[f.id].skills[key];
    if (!f.cool[key] && f.en >= skill.cost) return key;
  }
  return d < rules[f.id].reach ? 'j' : null;
}
