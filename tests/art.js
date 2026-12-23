() => {
  let checks = 0;
  const check = (value, name) => {
    if (!value) throw Error(name);
    checks++;
  };
  const run = (n) => {
    for (let i = 0; i < n; i++) step(tick);
  };
  const begin = (id, key, d = 6) => {
    home();
    chooseMode(1);
    sel = id;
    rival = (id + 3) % 6;
    arena = 0;
    launch();
    wait = 0;
    P.en = 100;
    P.hp = 30;
    E.pos.z = 4 - d;
    step(tick);
    act(P, key);
  };
  const textures = new Set();
  for (const [id, f] of heroes.entries()) {
    home();
    feature(id);
    render(0);
    check(f.base.visible && heroes.filter((x) => x.base.visible).length === 1, 'seçim ' + id);
    check(f.eyes.length === 2 && f.brows.length === 2, 'yüz ' + id);
    textures.add(f.eyes[0].children[0].material.map);
    const lod = f.hair.children.find((o) => o.isLOD);
    check(
      lod.levels[1].object.geometry.index.count < lod.levels[0].object.geometry.index.count / 3,
      'saç detayları ' + id,
    );
    const bounds = new T.Box3().setFromObject(f.hair);
    const span = bounds.getSize(new V());
    check(span.z > 0.24 && span.y > 0.2 && span.x > 0.28, 'saç hacmi ' + id);
    f.root.traverse((o) => {
      if (!o.isMesh) return;
      const at = o.geometry.getAttribute('position');
      if (!at.array.every(Number.isFinite)) throw Error('geometri ' + id);
      if (!o.matrixWorld.elements.every(Number.isFinite)) throw Error('iskelet ' + id);
    });
    check(
      f.arms.every(([arm, fore]) => arm === fore.parent),
      'dirsek ' + id,
    );
    check(
      f.legs.every(([leg, knee]) => leg === knee.parent),
      'diz ' + id,
    );
    check(
      f.tails.every((panel) => panel.parent === f.body),
      'ceket ' + id,
    );
    // Clear per-hero menu IK. The same pose should not inherit a wrist angle.
    home();
    pose(f, 1.25);
    check(f.grips.every((o) => o.visible) && !f.palms.some((o) => o.visible), 'el ' + id);
  }
  check(textures.size === 6, 'irisler');
  begin(0, 'u');
  run(8);
  check(P.palms[0].visible && !P.grips[0].visible, 'su atışı');
  begin(0, 'r');
  run(94);
  check(P.spirit.visible && P.spirit.userData.legs.length === 4, 'kurt');
  begin(0, 'o', 8);
  run(111);
  render(0.03);
  check(surge.parent && E.hp === 64, 'akıntı hasarı');
  check(
    obstacles.every((o) => o.node.visible),
    'sütunlar',
  );
  run(68);
  check(!surge.parent, 'dalga temizliği');
  begin(3, 'y');
  run(17);
  const g = scene.children.find((o) => o.userData.talon);
  check(g?.userData.digits.length === 5, 'beş pençe');
  check(g.userData.arm.scale.z > 2, 'uzanan kol');
  cancel(P);
  check(!g.parent, 'iptal edilen pençe');
  home();
  return checks;
};
