// A separate lens sees only the caster's upper body. The arena camera keeps its
// normal orientation, and neither scenery nor a nearby opponent can block the shot.
const portraitLens = new T.PerspectiveCamera(34, 1, 0.025, 6);
const portraitLook = new V();
for (const hero of heroes) hero.body.traverse((part) => part.layers.enable(hero.id + 1));
function renderPortrait(f) {
  const panel = $('ultimateTitle');
  if (panel.hidden || panel.dataset.hero !== String(f.id)) {
    panel.hidden = false;
    panel.dataset.hero = f.id;
    panel.firstElementChild.textContent = data[f.id][0].toUpperCase();
    panel.lastElementChild.textContent = rules[f.id].skills.o.name.toLocaleUpperCase('tr');
    document.body.style.setProperty('--ultimate-color', accent(f));
    document.body.classList.add('ultimate-shot');
  }
  const still = options.calm || options.reduced;
  const u = still ? 0.55 : 1 - f.action.intro / introTicks;
  const ease = 1 - (1 - u) ** 3;
  const aspect = camera.aspect;
  const side = f.id % 2 ? 1 : -1;
  const z = (1.28 - 0.29 * ease - 0.095 * u) * Math.max(1, 0.72 / aspect);
  // Offsets in head space follow airborne characters and the enlarged Titan.
  portraitLens.layers.set(f.id + 1);
  portraitLens.aspect = aspect;
  portraitLens.updateProjectionMatrix();
  f.head.localToWorld(
    portraitLens.position.set(side * (0.32 - 0.24 * ease) * z, 0.065 - 0.105 * ease, z),
  );
  f.head.localToWorld(portraitLook.set(0, aspect < 1 ? -0.085 : -0.045, 0.14));
  portraitLens.lookAt(portraitLook);
  portraitLens.rotateZ(side * (0.055 - 0.04 * ease));
  for (const eye of f.eyes) eye.scale.y = 0.86 + 0.14 * ease;
  renderer.render(scene, portraitLens);
}
function endPortrait() {
  if ($('ultimateTitle').hidden) return;
  document.body.classList.remove('ultimate-shot');
  $('ultimateTitle').hidden = true;
}
function render(dt) {
  // The guest's render pass swaps P and E. Use host order for simultaneous casts.
  const intro = role === 'guest' ? introCaster(E, P) : introCaster();
  if (intro && (mode === 'fight' || mode === 'pause')) return renderPortrait(intro);
  endPortrait();
  if (mode === 'menu') {
    camera.fov = 42;
    camera.updateProjectionMatrix();
    const portrait = camera.aspect < 1;
    if (page === 'home' || page === 'modes') {
      let f = heroes[featured],
        z = portrait ? 2.86 : 2.14;
      camera.position.set(0, 1.72, z);
      camera.lookAt(0, portrait ? 1.53 : 1.615, 0);
      heroes.forEach((x) => (x.base.visible = x === f));
      f.pos.set(z * 0.768 * camera.aspect * (portrait ? 0.294 : 0.205), 0, 0);
      f.root.rotation.y = [-0.44, -0.51, -0.58, -0.48, -0.48, -0.43][f.id] + sin(t * 0.7) * 0.048;
      pose(f, t, true);
    } else if (page === 'map') {
      heroes.forEach((f) => (f.base.visible = false));
      camera.position.set(13 * sin(t * 0.12), 9.4, 13 * cos(t * 0.12));
      camera.lookAt(0, 1.2, 0);
    } else {
      let width = Math.max(7.4, 7.45 * camera.aspect),
        z = width / (0.81 * camera.aspect);
      camera.position.set(0, 1.7, z);
      camera.lookAt(0, 1.12, 0);
      heroes.forEach((f, i) => {
        f.base.visible = true;
        f.pos.set((i - 2.5) * width * 0.146, 0, 0);
        f.root.rotation.y = (2.5 - i) * 0.115 + sin(t * 0.8 + i) * 0.15;
        pose(f, t + i);
      });
    }
  } else {
    let d = distance(P),
      v = direction(P),
      goal = Math.atan2(-v.x, -v.z);
    yaw += Math.atan2(sin(goal - yaw), cos(goal - yaw)) * Math.min(1, dt * 7 * options.sensitivity);
    let cin = options.calm ? 0 : Math.max(P.ult, E.ult),
      s = sin(yaw),
      q = cos(yaw),
      offset = (cin ? 4.4 : 3.3) * Math.min(1, camera.aspect),
      back = 5.4 + Math.min(2, d * 0.16) + Math.max(0, 1 - camera.aspect) * 3;
    // Pull out far enough to see the overhead rotor and converging lances.
    const wolfShot = !options.calm && P.id === 0 && P.ult ? cl(P.action.age * 3) * cl(P.ult * 3) : 0;
    const altitude = Math.max(isFlying(P) ? P.air : 0, isFlying(E) ? E.air : 0);
    const dome = canopy.visible ? canopy.material.uniforms.fade.value * cl(canopy.scale.x / 7) : 0;
    back += altitude * 0.78 + 1.72 * dome;
    camera.position
      .copy(P.pos)
      .add(
        new V(
          s * back + q * offset,
          (cin ? 2.05 : 2.95) + altitude * 0.76 + dome * 3.3,
          q * back - s * offset,
        ),
      );
    if (wolfShot)
      camera.position.add(new V(q * 3.5 - s * 0.96, 1.2, -s * 3.5 - q * 0.96).multiplyScalar(wolfShot));
    let target = P.pos.clone().lerp(E.pos, 0.41);
    target.y = 1.13 + P.air * 0.72 + E.air * 0.16 + shake * (random() - 0.5);
    target.y += wolfShot * 0.67;
    target.y += dome * 1.68 + altitude * (isFlying(P) ? 0.06 : 0.38);
    shake *= Math.exp(-dt * 13);
    if (!cin) {
      const pivot = bodyPoint(P, 1.75),
        arm = camera.position.clone().sub(pivot);
      for (let i = 1; i <= 20; i++) {
        let sample = pivot.clone().addScaledVector(arm, i / 20);
        if (blockAt(sample, 0.26)) {
          camera.position.copy(pivot).addScaledVector(arm, Math.max(0.17, (i - 1) / 20));
          camera.position.y += 1.15;
          break;
        }
      }
    }
    camera.fov +=
      (43 +
        wolfShot * 12 +
        dome * 18 +
        altitude * 3.4 +
        Math.min(8, d * 0.45) +
        (P.dash ? 5 : 0) -
        camera.fov) *
      cl(dt * 5);
    camera.updateProjectionMatrix();
    camera.lookAt(target);
    if (shared) {
      let mid = P.pos.clone().lerp(E.pos, 0.5);
      mid.y = 1 + altitude * 0.56 + dome * 1.5;
      let back = Math.max(6 + altitude * 1.46 + dome * 5, ((d + 3) * 1.5) / camera.aspect);
      camera.position.copy(mid).add(new V(-v.z * back, back * 0.38, v.x * back));
      camera.lookAt(mid);
    }
    for (let [f, id] of [
      [P, 'a'],
      [E, 'b'],
    ]) {
      let bars = $(id).querySelectorAll('b');
      bars[0].style.width = (f.hp / f.maxHp) * 100 + '%';
      bars[0].style.background = f.hp < f.maxHp * 0.25 ? '#ff4657' : accent(f);
      bars[1].style.width = f.en + '%';
      bars[1].style.background = '#ffda85';
      f.lagHP = Math.max(f.hp, f.lagHP - dt * 19);
      $(id).querySelector('mark').style.width = (100 * f.lagHP) / f.maxHp + '%';
      $(id).querySelector('output').textContent = Math.ceil(f.hp);
      $(id).querySelector('.guard').style.width = cl(f.guardHP / (rules[f.id].stats[2] * 10)) * 48 + '%';
    }
    $('clock').textContent = training ? '∞' : Math.max(0, Math.ceil(time));
    challenge.label();
    $('modeLabel').textContent =
      (trials[gameType]?.name ||
        (training
          ? 'ANTRENMAN'
          : gameType === 3
            ? 'KAT ' + (streak + 1)
            : gameType === 2
              ? 'TUR ' + (streak + 1) + ' / 2'
              : gameType === 4
                ? 'SKOR ' + streak
                : 'RAUNT ' + round)) + (P.rage ? ' · UYANIŞ ' + Math.ceil(P.rage) + ' sn' : '');
    $('trainingReset').hidden = !training;
    paintButtons(P);
    let enemy = bodyPoint(E).project(camera);
    $('offscreen').textContent = enemy.x > 1 ? 'Rakip ›' : enemy.x < -1 ? '‹ Rakip' : '';
    $('stats').textContent = training
      ? 'Hasar ' + Math.round(total) + ' · En iyi seri ' + peak
      : gameType === 3
        ? 'Güç +%' + power * 12 + ' · Zırh ×' + armor
        : P.window > 0 && P.combo > 1
          ? P.combo + ' VURUŞ · ' + Math.round(P.comboDamage) + ' hasar'
          : '';
    let range = distance(P);
    $('range').textContent =
      range.toFixed(1) +
      ' m　·　' +
      Math.floor(P.en) +
      ' enerji' +
      domainStatus(P) +
      (P.id === 1 ? (pressureTarget(P) ? '　·　Basınç menzilinde' : '　·　Basınç için yaklaş') : '');
    $('range').style.color = P.id === 1 && pressureTarget(P) ? '#aaff95' : 'white';
    if ((notice -= dt) <= 0) $('msg').textContent = '';
  }
  for (const [i, ring] of boxes.entries()) {
    ring.visible = mode === 'fight' && training && practice.boxes;
    if (ring.visible) {
      const f = i ? E : P;
      ring.position.copy(f.pos);
      ring.position.y = 0.05;
      const r = f.shield ? 2.15 : rules[f.id].reach;
      ring.scale.set(r, r, 0.4);
    }
  }
  if (ice.visible)
    gems.forEach((o, i) => {
      o.position.y = 2 + 0.52 * sin(t * 2 + i);
      o.rotation.y = t;
    });
  sparks.rotation.y = t * 0.034;
  sparks.position.y = arena ? 4 * cos(t * 0.32) : 0;
  weather(t);
  // During the wolf cutaway a pillar can hide the entire stream. Only
  // suppress foreground props for this render, never remove their hitboxes.
  if (mode !== 'menu' && P.id === 0 && P.ult && !options.calm) {
    const centre = P.pos.clone().lerp(E.pos, 0.45).setY(1.7);
    const view = centre.clone().sub(camera.position);
    const hidden = [];
    for (const prop of obstacles) {
      if (!prop.node.visible || prop.hp <= 0) continue;
      const delta = prop.pos.clone().sub(camera.position);
      const u = (delta.x * view.x + delta.z * view.z) / (view.x * view.x + view.z * view.z);
      if (u <= 0 || u >= 0.86) continue;
      const p = camera.position.clone().addScaledVector(view, u);
      if (surface(p, prop) < 1.16) {
        prop.node.visible = false;
        hidden.push(prop.node);
      }
    }
    try {
      renderer.render(scene, camera);
    } finally {
      for (const node of hidden) node.visible = true;
    }
  } else renderer.render(scene, camera);
}

const boxes = [circle(scene, 1, '#99ffbb'), circle(scene, 1, '#ff9999')];
