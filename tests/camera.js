() => {
  let checks = 0;
  function assert(ok, name) {
    if (!ok) throw Error(name);
    checks++;
  }
  const calm = options.calm;
  const reduced = options.reduced;
  for (let id = 0; id < heroes.length; id++) {
    home();
    chooseMode(1);
    sel = id;
    rival = (id + 1) % heroes.length;
    launch();
    wait = 0;
    step(tick);
    options.calm = id === 2;
    options.reduced = id === 3;
    const initial = time,
      health = E.hp,
      position = E.pos.clone();
    act(P, 'o');
    const advance = () => (shared ? duel(idle(), idle()) : step(tick));
    shared = id === 1;
    for (let i = 0; i < 30; i++) {
      assert(
        introCaster() === P && time === initial && E.hp === health && E.pos.equals(position),
        'erken isabet ' + id,
      );
      if (i === 0 || i === 29) {
        render(tick);
        assert(
          $('ultimateTitle').dataset.hero === String(id) && !$('ultimateTitle').hidden,
          'başlık ' + id,
        );
        for (const eye of P.eyes) {
          const ndc = eye.getWorldPosition(new V()).project(portraitLens);
          assert(Math.abs(ndc.x) < 0.85 && Math.abs(ndc.y) < 0.55 && Math.abs(ndc.z) < 1, 'göz ' + id);
        }
        assert(
          portraitLens.layers.test(P.body.layers) && !portraitLens.layers.test(E.body.layers),
          'kadraj ' + id,
        );
      }
      advance();
    }
    render(tick);
    assert(!introCaster() && $('ultimateTitle').hidden && P.action.age === 0, 'arena dönüşü ' + id);
    advance();
    assert(P.ult > 0 && P.ult < P.action.duration, 'aktif ulti ' + id);
    cancel(P);
    P.en = 100;
    act(P, 'o');
    render(tick);
    home();
    assert(!introCaster() && $('ultimateTitle').hidden, 'menüye dönüş ' + id);
  }
  options.calm = calm;
  options.reduced = reduced;
  return checks;
};
