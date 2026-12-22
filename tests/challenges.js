() => {
  let n = 0;
  function check(ok, label) {
    if (!ok) throw Error(label);
    n++;
  }
  function open(id, i = 0, j = 1) {
    home();
    chooseMode(id);
    sel = i;
    rival = j;
    arena = 6;
    launch();
    wait = 0;
    return challenge.state;
  }
  function advanceTicks(n) {
    let done = false;
    for (let i = 0; i < n; i++) done = challenge.step();
    return done;
  }
  let s = open(SEAL);
  P.pos.z = 1;
  E.pos.z = -1;
  advanceTicks(59);
  check(s.owner === -2 && s.points.every((x) => !x), 'çekişme');
  E.pos.z = -4;
  advanceTicks(541);
  check(s.points[0] === 541 && s.site === 0, 'mühür süresi');
  advanceTicks(1);
  check(s.points[0] === 541 && s.site === 1 && s.owner === -1, 'mühür taşındı');
  check(challenge.steer(new V()).length() > 0.5, 'yapay zekâ hedefe ilerler');
  P.pos.set(3.6, 0, -1.8);
  check(!advanceTicks(178) && s.points[0] === 719, 'erken zafer');
  stopGame();
  simulate(0.1);
  check(s.steps === 779, 'duraklama');
  unpause();
  P.hp = 1;
  resolveEvents(tick);
  check(mode === 'end' && P.form === 'Victory' && trialRecords[SEAL].wins === 1, 'mühür ile kazanma');
  $('resume').click();
  check(!challenge.state.points[0] && time === 75 && P.hp === 100, 'rövanş');
  challenge.state.points[1] = 1;
  challenge.state.steps = 75 * 60 - 1;
  resolveEvents(tick);
  check(
    mode === 'end' && E.form === 'Victory' && trialRecords[SEAL].wins === 1,
    'süre sonunda mühür önceliği',
  );
  s = open(SEAL);
  s.points[0] = 710;
  P.hp = 0;
  resolveEvents(tick);
  check(E.form === 'Victory' && mode === 'end', 'nakavt önceliği');
  for (const fps of [30, 60, 120]) {
    s = open(STORM);
    shared = true;
    P.pos.set(11.5, 0, 0);
    for (let j = 0; j < 2 * fps; j++) multiFrame(1 / fps);
    check(
      s.steps === 120 && P.hp === 80 && E.hp === 100,
      'dışarıda hasar ' + fps + ' fps / ' + s.steps + ' ' + P.hp,
    );
  }
  s = open(STORM);
  P.pos.set(11, 0, 0);
  challenge.label();
  check(
    $('objective').classList.contains('danger') && $('objective').textContent.includes('←'),
    'çembere dönüş oku',
  );
  P.pos.set(11, 0, 0);
  advanceTicks(29);
  P.pos.x = 0;
  advanceTicks(1);
  P.pos.x = 11;
  advanceTicks(29);
  check(P.hp === 100, 'çembere dönüş');
  P.pos.x = 0;
  E.pos.z = -1;
  advanceTicks(35 * 60);
  check(Math.abs(s.radius - 1.85) < 0.00001, 'son yarıçap');
  P.pos.z = 3;
  E.pos.z = -3;
  P.hp = E.hp = 5;
  advanceTicks(29);
  resolveEvents(tick);
  check(mode === 'end' && $('title').textContent === 'Berabere', 'çifte nakavt');
  for (let i = 0; i < heroes.length; i++) {
    s = open(TITAN, (i + 1) % heroes.length, i);
    check(s.boss === E && E.base.scale.x > 1 && E.hp === 190 && P.en === 80, 'Titan ' + i);
    E.hp -= 10;
    heal(E, 15);
    check(E.hp === 190, 'Titan iyileşme sınırı');
    advanceTicks(240);
    check(s.cast && P.hp === 100, 'ön uyarı');
    advanceTicks(s.cast);
    check(P.hp === 88, 'bekleyince göktaşı hasarı');
    E.hp = 120;
    advanceTicks(1);
    check(s.phase === 2, 'ikinci evre');
    advanceTicks(s.next - s.steps);
    P.pos.x = 3;
    advanceTicks(s.cast + 22);
    check(P.hp === 79, 'ikinci evrede dalga');
    E.hp = 50;
    advanceTicks(1);
    check(s.phase === 3, 'üçüncü evre');
    advanceTicks(s.next - s.steps);
    P.pos.x = 0;
    P.air = 0.9;
    advanceTicks(s.cast + 25);
    check(P.hp === 79, 'zıplayarak kaçma');
    P.air = 0;
    E.hp = 1;
    s.steps = 100 * 60 - 1;
    resolveEvents(tick);
    check(mode === 'end' && E.form === 'Victory', 'Titan süresi');
    $('resume').click();
    wait = 0;
    resolveEvents(tick);
    E.hp = 0;
    resolveEvents(tick);
    check(P.form === 'Victory' && mode === 'end', 'Titan zaferi');
    home();
    check(
      !challenge.state && E.hp === 100 && E.base.scale.x === 1 && $('objective').hidden,
      'Titan temizliği',
    );
  }
  check(JSON.parse(localStorage.getItem(trialsKey))[TITAN].wins === heroes.length, 'rekor');
  open(SEAL);
  shared = true;
  const before = trialRecords[SEAL].wins;
  localKeys[0].go = true;
  for (let j = 0; j < 24; j++) multiFrame(tick);
  check(challenge.state.points[0] > 0, 'tek ekran yaklaş');
  challenge.state.points[0] = 719;
  multiFrame(tick);
  check(mode === 'end' && trialRecords[SEAL].wins === before, 'ikili maç rekoru etkilemez');
  $('resume').click();
  check(challenge.state.steps === 0 && challenge.state.points[0] === 0, 'tek ekran rövanş');
  open(0);
  check(!challenge.state && time === options.round && E.maxHp === 100, 'düello');
  home();
  return n;
};
