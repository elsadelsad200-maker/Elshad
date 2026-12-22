let noise,
  beat = 0,
  nextBeat = 0,
  playing = 0;
function enableAudio() {
  try {
    sound ??= new AudioContext();
    if (sound.state === 'suspended') sound.resume();
    if (!noise) {
      noise = sound.createBuffer(1, sound.sampleRate * 2, sound.sampleRate);
      const buf = noise.getChannelData(0);
      for (let i = 0; i < buf.length; i++) buf[i] = random() * 2 - 1;
    }
  } catch {}
}
function voice(channel, type, hz, end, seconds, gain) {
  if (!sound || !noise || muted || playing >= 26 || !options[channel]) return;
  const now = sound.currentTime,
    amp = sound.createGain();
  const hiss = type === 'noise';
  const src = hiss ? sound.createBufferSource() : sound.createOscillator();
  let pitch = src.frequency;
  if (hiss) {
    src.buffer = noise;
    const filter = sound.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.8;
    src.connect(filter);
    filter.connect(amp);
    pitch = filter.frequency;
  } else {
    src.type = type;
    src.connect(amp);
  }
  pitch.setValueAtTime(hz, now);
  pitch.exponentialRampToValueAtTime(end, now + seconds);
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.exponentialRampToValueAtTime(
    Math.max(0.0001, gain * options.volume * options[channel]),
    now + Math.min(seconds * 0.2, 0.024),
  );
  amp.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  amp.connect(sound.destination);
  playing++;
  src.onended = () => {
    playing--;
    amp.disconnect();
    src.disconnect();
  };
  src.start();
  src.stop(now + seconds);
}
function beep(f, d = 0.12, b = 50) {
  voice('sfx', 'triangle', f, b, d, 0.24);
  if (f < 220) voice('sfx', 'noise', 700, 48, d * 1.6, 0.54);
  if (f > 600) voice('sfx', 'sine', f * 2.31, f * 2.03, d * 1.5, 0.1);
}
function soundSkill(id, key) {
  if (id === 1 && key === 'i') {
    voice('sfx', 'noise', 2900, 93, 0.38, 0.93);
    voice('sfx', 'sine', 110, 26, 0.6, 0.8);
    return;
  }
  voice(
    'sfx',
    'noise',
    [540, 1700, 7400, 450, 820, 6500][id],
    [4300, 91, 213, 60, 47, 850][id],
    0.51,
    0.43,
  );
  if (id === RENGA) voice('sfx', 'sine', key === 'i' ? 430 : 115, 40, 0.58, 0.6);
  if (id === SOREN) voice('sfx', 'sawtooth', 120, key === 'h' ? 780 : 510, 0.39, 0.085);
  if (id === 2) voice('sfx', 'sawtooth', 380, 94, 0.21, 0.058);
  if (id === 1 && key === 'u')
    for (let hz of [1200, 1630, 2100]) voice('sfx', 'triangle', hz, 880, 0.26, 0.086);
}
function music() {
  if (!sound || muted || mode === 'pause' || sound.currentTime < nextBeat) return;
  const notes = [110, 165, 220, 247, 196, 165, 147, 165, 98, 147, 220, 196, 130.81, 164.8, 196, 147];
  const step = beat++ % 16,
    base = notes[step];
  nextBeat = sound.currentTime + (mode === 'fight' ? 0.244 : 0.39);
  voice('music', 'triangle', base, base, 0.73, 0.13);
  if (step % 4 === 0) {
    voice('music', 'sine', base * 0.5, base * 0.5, 1.4, 0.38);
    voice('ambient', 'noise', arena === 1 ? 740 : 200, 550, 1.82, 0.12);
  }
  if (mode === 'fight' && step % 2 === 0) voice('music', 'sine', 112, 33, 0.21, 0.23);
}
document.addEventListener(
  'pointerdown',
  (e) => {
    enableAudio();
    if (mode === 'menu' && e.target.closest('button')) beep(710, 0.08, 930);
  },
  true,
);
document.addEventListener('keydown', enableAudio);
