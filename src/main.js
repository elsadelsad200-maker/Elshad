home();
social.readLink();
window.addEventListener('hashchange', social.readLink);
let last = performance.now(),
  period = last,
  frames = 0,
  carry = 0;
function frame(now) {
  const delta = now - last;
  if (delta + carry < 1000 / options.fps - 0.65) {
    requestAnimationFrame(frame);
    return;
  }
  carry = cl(delta + carry - 1000 / options.fps, 0, 4);
  const dt = cl(delta / 1000, 0, 0.1);
  last = now;
  // The lobby covers the 3D scene. Keep audio and networking alive without drawing behind it.
  if (!$('lobby').hidden) {
    music();
    requestAnimationFrame(frame);
    return;
  }
  if (mode === 'menu' || (mode === 'fight' && !freeze && !introCaster())) t += dt;
  if (mode === 'fight' && (role || shared)) multiFrame(dt);
  else if (mode === 'fight') simulate(dt);
  if (role === 'guest' && mode !== 'menu') {
    const old = P;
    P = E;
    E = old;
    render(dt);
    E = P;
    P = old;
  } else render(dt);
  frames++;
  if (now - period > 650) {
    if (options.showFPS) $('fps').textContent = Math.round((1000 * frames) / (now - period)) + ' FPS';
    frames = 0;
    period = now;
  }
  music();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
