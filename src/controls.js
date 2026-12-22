function clearKeys() {
  pressed.clear();
  stickId = null;
  remote = idle();
  pending = [];
  localKeys = [{}, {}];
  keys = {};
  jx = jy = 0;
  $('nub').style.transform = 'none';
  document.querySelectorAll('.on').forEach((b) => b.classList.remove('on'));
}
function press(k) {
  keys[k] = true;
  if (mode === 'fight' && 'jbluiohyngr '.includes(k)) {
    if (role) {
      if (pending.length < 5) pending.push(k);
    } else requestMove(P, k);
  }
}
let stickId = null,
  stick = $('stick');
stick.onpointerdown = (ev) => {
  if (stickId !== null) return;
  stickId = ev.pointerId;
  stick.setPointerCapture(ev.pointerId);
  stick.onpointermove(ev);
};
stick.onpointermove = (ev) => {
  if (stickId !== ev.pointerId || !stick.hasPointerCapture(ev.pointerId)) return;
  let r = stick.getBoundingClientRect(),
    x = (ev.clientX - r.left - r.width / 2) / (0.34 * r.width),
    y = (ev.clientY - r.top - r.height / 2) / (0.34 * r.height),
    l = Math.max(1, Math.hypot(x, y));
  jx = x / l;
  jy = y / l;
  $('nub').style.transform = 'translate(' + jx * 75 + '%,' + jy * 75 + '%)';
};
stick.onlostpointercapture =
  stick.onpointerup =
  stick.onpointercancel =
    (ev) => {
      if (stickId !== ev.pointerId) return;
      stickId = null;
      jx = jy = 0;
      $('nub').style.transform = 'none';
    };
onkeydown = (ev) => {
  if (!$('lobby').hidden || ev.target.tagName === 'INPUT') return;
  if (ev.key === ' ') ev.preventDefault();
  if (ev.repeat) return;
  if (ev.key === 'Escape') {
    if (mode === 'pause' && !$('resume').hidden) $('resume').click();
    else stopGame();
  } else press(ev.key.toLowerCase());
};
onkeyup = (ev) => (keys[ev.key.toLowerCase()] = false);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearKeys();
    stopGame();
  }
});
onblur = () => {
  clearKeys();
  stopGame();
};
oncontextmenu = () => false;
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else {
      await document.documentElement.requestFullscreen();
      await window.screen.orientation.lock('landscape');
    }
  } catch {}
}
const pressed = new Map();
function rebuildButtons() {
  const f = role === 'guest' ? E : P;
  const skills = [
    ['drop', 'target', 'run', 'duel', 'run', 'star'],
    ['duel', 'hand', 'fire', 'fire', 'run', 'target'],
    ['bolt', 'shield', 'star', 'bolt', 'run', 'fight'],
    ['leaf', 'duo', 'hand', 'hand', 'duel', 'run'],
    ['target', 'dome', 'hammer', 'orbit', 'spike', 'run'],
    ['orbit', 'rotor', 'jump', 'run', 'bolt', 'spike'],
  ][f.id];
  const labels = [
    ['Mermi', 'Çember', 'Akıntı', 'Bıçak', 'Kayış', 'Kurt'],
    ['Zincir', 'Basınç', 'Alev', 'Kesik', 'Adım', 'Kasırga'],
    ['Küre', 'Kalkan', 'Darbe', 'İletim', 'Sonik', 'Seri'],
    ['Sarmaşık', 'Klon', 'Yenile', 'Pençe', 'Kunai', 'Hücum'],
    ['Saha', 'Siper', 'Çekiç', 'Dönüş', 'Mızrak', 'Meteor'],
    ['Çekirdek', 'Çark', 'Pervane', 'Voltaj', 'Ark', 'Hücum'],
  ][f.id];
  const basic = {
    ' ': ['Zıpla', 'jump'],
    l: ['Atıl', 'run'],
    k: ['Koru', 'shield'],
    j: ['Vur', 'duel'],
    b: ['Ağır', 'fight'],
    o: ['Ulti', 'star'],
    r: ['Uyan', 'fire'],
    x: [deck ? 'I' : 'II', 'book'],
  };
  for (let i = 0; i < 12; i++) {
    let key = ((deck ? 'yng' : 'uih') + 'x' + 'rl k' + 'obj')[i];
    if (!key) break;
    let j = skillKeys.indexOf(key);
    const [name, path] = basic[key] || [labels[j], skills[j]];
    let b = $('buttons').children[i];
    if (b && b.dataset.k === key && b.dataset.char === String(f.id) && key !== 'x') continue;
    if (!b) {
      b = document.createElement('button');
      $('buttons').append(b);
    }
    b.dataset.k = key;
    b.dataset.char = f.id;
    b.setAttribute('aria-label', name);
    b.innerHTML = icon(path) + '<small>' + name + '</small><strong></strong>';
    b.onpointerdown = (e) => {
      if (key === 'x') {
        deck = 1 - deck;
        rebuildButtons();
        return;
      }
      b.setPointerCapture(e.pointerId);
      pressed.set(e.pointerId, key);
      b.classList.add('on');
      press(key);
    };
    b.onpointerup =
      b.onlostpointercapture =
      b.onpointercancel =
        (e) => {
          const held = pressed.get(e.pointerId);
          pressed.delete(e.pointerId);
          if (held && ![...pressed.values()].includes(held)) {
            keys[held] = false;
            b.classList.remove('on');
          }
        };
  }
}
function paintButtons(f) {
  for (let b of $('buttons').children) {
    const k = b.dataset.k,
      skill = rules[f.id].skills[k],
      dive = k === 'h' && f.action?.name === 'Helix',
      cd = dive ? 0 : k === 'l' ? f.roll : f.cool[k] || 0;
    const need = skill?.cost || (k === 'l' ? 8 : 0);
    const lack = (!dive && f.en < need) || (k === 'r' && (f.awoken || f.hp > 32));
    b.classList.toggle(
      'ready',
      !lack &&
        !cd &&
        (dive || k === 'o' || k === 'r' || (k === 'i' && f.id === 1 && !!pressureTarget(f))),
    );
    b.classList.toggle('dim', lack || cd > 0);
    b.style.setProperty('--cool', cd ? (360 * cd) / (skill?.cooldown || 0.8) + 'deg' : '0deg');
    const text = dive ? 'DAL' : cd ? cd.toFixed(1) : need ? String(need) : '';
    if (b.lastChild.textContent !== text) b.lastChild.textContent = text;
  }
}
