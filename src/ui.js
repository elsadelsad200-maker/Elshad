let featured = 0,
  page = 'home',
  rival = -1,
  finalist,
  record = 0,
  deck = 0;
try {
  record = Number(localStorage.scRecord || 0);
} catch {}
const labels = ['Düello', 'Antrenman', 'Turnuva', 'Ruh Kulesi', 'Hayatta Kalma'];
const paths = {
  hammer: 'M3 6l4-4 10 10-4 4zM12 10 3 19l2 2 9-9M16 4l3-2m0 5h3m-5 10 3 3',
  rotor: 'M10 10 4 2 2 6l7 6M14 14l6 8 2-4-7-6M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M18 6l3 5M6 18l-3-5',
  dome: 'M2 17a10 10 0 0 1 20 0zM7 17q5-20 10 0M2 20h20',
  spike: 'M2 20 18 3l4 5zM11 7l7 8M3 13l5-6',
  orbit: 'M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0M2 16q3 6 18-8t-9 4',

  fight: 'M4 3l4 1 12 15-1 1L4 7zM20 3l-4 1-5 6 3 3 6-6zM8 14l-5 6m0-7 8 8m10-8-8 8',
  duel: 'M3 4l5 1 8 10-2 2L3 7zM11 19l8-8m-4 5 6 5',
  cup: 'M7 3h10v6q-5 12-10 0zM7 5H3q0 6 5 6m9-6h4q0 6-5 6m-4 4v5m-5 1h10',
  target: 'M12 2v5m10 5h-5M2 12h5m5 10v-5M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0M10 12h4',
  shield: 'M12 2l9 4v6q-2 6-9 10-7-4-9-10V6zM12 6v11',
  tower: 'M4 21h16M7 21l2-12H5V4h3v2h3V4h2v2h3V4h3v5h-4l2 12M9 10h6',
  duo: 'M4 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M1 20q7-12 14 0M15 4q8 4 0 8m2 3q4 0 5 5',
  user: 'M7 8a5 5 0 1 0 10 0 5 5 0 1 0-10 0M3 21q9-14 18 0',
  shuffle: 'M3 6h3q3 0 5 5l2 4q1.5 3 4 3h4m-3-3 3 3-3 3M3 18h3q2 0 3-3m4-7q1-2 4-2h4m-3-3 3 3-3 3',
  book: 'M3 4l9 3 9-3v15l-9 2-9-2zM12 7v14',
  gear: 'M9 2h6l1 3 4 1 2 5-2 2v5l-5 3-3-1-4 1-5-4 1-4-2-4 3-4 3 1zM8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
  drop: 'M12 2Q2 14 6 18q6 7 12 0Q22 14 12 2zM8 14l2 3',
  fire: 'M12 2q8 6 7 13-2 8-10 5Q1 16 6 8l4 4zM12 14l3 4',
  bolt: 'M14 2L4 14h7l-1 8 10-12h-8z',
  leaf: 'M21 3Q0 4 5 18q15 6 16-15zM3 21l12-12',
  hand: 'M5 14V7h3V4h3V2h3v3h3v8l4-2-1 5-6 5H9zM8 7v5m3-8v7m3-6v6',
  run: 'M3 5l8 7-8 7m10-14 8 7-8 7',
  jump: 'M3 12l9-9 9 9m-9-8v17',
  star: 'M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z',
};
function icon(id) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + paths[id] + '"/></svg>';
}
const elements = ['drop', 'fire', 'bolt', 'leaf', 'hammer', 'rotor'];
function button(parent, text, run, id) {
  const b = document.createElement('button');
  b.innerHTML = (id ? icon(id) : '') + text;
  b.onclick = run;
  $(parent).append(b);
  return b;
}
for (const [name, action, id] of [
  ['Hızlı Savaş', quick, 'fight'],
  ['Oyun Modları', () => modeMenu(), 'cup'],
  ['İki Oyuncu', lobby, 'duo'],
  ['Karakterler', () => bio(featured), 'user'],
  ['Ayarlar', settings, 'gear'],
])
  button('mainNav', name, action, id);
data.forEach((a, i) => {
  const b = button('carousel', '', () => feature(i), elements[i]);
  b.setAttribute('aria-label', a[0]);
  b.style.setProperty('--element', a[2]);
});
function feature(i) {
  featured = i;
  let a = data[i];
  document.documentElement.style.setProperty('--accent', a[2]);
  $('heroTag').innerHTML = '<small>0' + (i + 1) + '　 /　 ' + a[1] + '</small>' + a[0].toUpperCase();
  Array.from($('carousel').children).forEach((b, j) => b.classList.toggle('chosen', i === j));
  sparks.material.color.set(a[2]);
}
function showPanel(name) {
  page = name;
  for (let [i, k] of ['landing', 'pick', 'mapPanel', 'modePanel'].entries())
    $(k).hidden = name !== ['home', 'select', 'map', 'modes'][i];
  document.querySelector('#menu header').hidden = name !== 'home';
  maps.forEach((m, i) => (m.visible = name === 'map' && arena === i));
  moon.visible = name === 'map' && arena !== 2 && maps[arena] !== islands;
  document.body.classList.toggle('front', name !== 'map');
}
function home() {
  challenge.reset();
  disconnect();
  clearKeys();
  clearFX();
  mode = 'menu';
  sel = rival = -1;
  streak = 0;
  training = false;
  gameType = 0;
  $('menu').hidden = false;
  $('hud').hidden = $('modal').hidden = true;
  $('full').hidden = false;
  heroes.forEach((f) => {
    reset(f);
    f.base.visible = false;
  });
  setArena();
  showPanel('home');
  feature(featured);
}
function difficulty() {
  level = (level + 1) % 5;
  $('level').textContent = 'Seviye · ' + ['Başlangıç', 'Kolay', 'Normal', 'Zor', 'Usta'][level];
}
const classics = [
  ['duel', 'İki raunt kazan, düelloyu al.'],
  ['target', 'Tekniklerini çalış ve hasarını ölç.'],
  ['cup', 'Yarı finali geç, kupayı kazan.'],
  ['tower', 'Her katta bir güç seç ve yüksel.'],
  ['shield', 'Tek canla art arda rakipleri yen.'],
];
function modeMenu(special = true) {
  showPanel('modes');
  document
    .querySelectorAll('.modeTabs button')
    .forEach((b, i) => b.setAttribute('aria-pressed', String(special === (i === 0))));
  const list = $('modeList');
  list.className = special ? 'newModes' : 'classics';
  list.replaceChildren();
  if (special) {
    for (const id of [SEAL, STORM, TITAN]) {
      const item = trials[id];
      const record = recordText(id);
      const b = button(
        'modeList',
        '<img alt="" src="./assets/trial' +
          id +
          '.webp"><div><strong>' +
          item.name +
          '</strong><small>' +
          item.duration +
          ' sn</small><p>' +
          item.intro +
          '</p>' +
          (record ? '<span>' + record + '</span>' : '') +
          '</div>',
        () => {
          arena = item.arena;
          chooseMode(id);
        },
      );
      b.style.setProperty('--tint', item.color);
    }
  } else {
    classics.forEach(([symbol, info], i) =>
      button(
        'modeList',
        '<strong>' + labels[i] + '</strong><p>' + info + '</p>',
        () => chooseMode(i),
        symbol,
      ),
    );
  }
}
function chooseMode(n) {
  gameType = n;
  training = n === 1;
  sel = rival = -1;
  showPanel('select');
  $('tip').textContent = (trials[n]?.name || (shared ? 'İki Oyuncu' : labels[n])) + '　/　Dövüşçünü seç';
  $('level').hidden = training || shared;
  $('arena').disabled = true;
  $('cards').replaceChildren();
  $('versus').textContent = '';
  heroes.forEach((f, i) => {
    reset(f);
    const a = data[i],
      b = button('cards', a[0] + '<span>' + a[1] + ' · ' + rules[i].weapon + '</span>', () => {
        if (sel < 0) {
          sel = i;
          b.classList.add('selected');
          $('tip').textContent = shared
            ? '2. oyuncu seçsin'
            : n === TITAN
              ? 'Titan olacak rakibi seç'
              : 'Rakibini seç';
          $('versus').innerHTML = '<img alt="" src="./assets/hero' + i + '.webp">' + a[0] + '　VS　?';
        } else if (i === sel) {
          chooseMode(n);
        } else {
          rival = i;
          $('arena').disabled = false;
          mapScreen();
        }
      });
    b.style.setProperty('--a', a[2]);
  });
}
function chooseMap(i) {
  arena = i;
  setArena();
  $('mapDesc').textContent = skies[i][1] + '　 /　6 kırılabilir siper';
  Array.from($('mapChoices').children).forEach((b, j) => b.classList.toggle('chosen', i === j));
}
function mapScreen() {
  showPanel('map');
  $('mapChoices').replaceChildren();
  skies.forEach(([name], i) =>
    button('mapChoices', '<img alt="" src="./assets/map' + i + '.webp"><span>' + name + '</span>', () =>
      chooseMap(i),
    ),
  );
  button(
    'mapChoices',
    '<span>Rastgele</span>',
    () => chooseMap((arena + 1 + Math.floor(Math.random() * (maps.length - 1))) % maps.length),
    'shuffle',
  );
  chooseMap(arena);
  $('tip').textContent = data[sel][0] + ' VS ' + data[rival][0];
  $('mapPanel').querySelector('h2').textContent = $('tip').textContent + '　 /　 Arena seç';
}
function quick() {
  gameType = 0;
  training = false;
  sel = featured;
  rival = (featured + 1 + Math.floor(random() * (heroes.length - 1))) % heroes.length;
  arena = Math.floor(random() * maps.length);
  launch();
}
let semifinal = [];
function bracket() {
  return (
    '<div class="bracket">' +
    [P, E, ...semifinal]
      .map((f) => '<strong style="color:' + accent(f) + '">' + data[f.id][0] + '</strong>')
      .join('') +
    '</div>' +
    (finalist
      ? 'İkinci yarı finalin kura galibi · ' + data[finalist.id][0]
      : 'İkinci yarı final kura ile belirlenir.')
  );
}
function launch() {
  power = armor = streak = 0;
  life = 100;
  energy = 50;
  P = heroes[sel];
  E = heroes[rival];
  score = [0, 0];
  finalist = null;
  if (gameType === 2) {
    const pool = heroes.filter((f) => f !== P && f !== E);
    semifinal = Array.from({ length: 2 }, () => pool.splice(Math.floor(random() * pool.length), 1)[0]);
    popup('Yarı final', bracket(), 'Dövüşe başla', start);
  } else start();
}
function bio(i) {
  feature(i);
  const r = rules[i];
  popup(
    data[i][0] + ' · ' + data[i][1],
    '<img class="portrait" alt="" src="./assets/hero' +
      i +
      '.webp"><br>' +
      r.weapon +
      '　/　' +
      r.style +
      '<br>Uyanış · ' +
      r.wake +
      '<div class="skills">' +
      r.stats
        .map(
          (v, j) =>
            [
              'Hız',
              'Saldırı',
              'Savunma',
              'Dayanıklılık',
              'Yakın dövüş',
              'Uzak menzil',
              'Teknik zorluğu',
            ][j] +
            ' <meter min=0 max=10 value="' +
            v +
            '"></meter> ' +
            v,
        )
        .join('<br>') +
      '</div>' +
      r.moves.map((x) => x[0]).join(' · ') +
      '<br><button onclick="guide()">Teknik Rehberi</button>',
    'Sıradaki ›',
    () => bio((i + 1) % heroes.length),
  );
}
function guide() {
  popup(
    'Teknik rehberi',
    'WASD · Hareket　 J · Seri vuruş　 B · Ağır / havada dalış　 K · Koru　 L · Atıl　 Boşluk · Zıpla　 R · Uyanış (32 can ve altı)　 Esc · Mola<br>Son 180 ms içinde koru. Zincirden sonra basıncı önceden gir. Çember kapanmadan dışarı çık veya Kaito’ya vur. Mobilde II ile teknik grubunu değiştir.<br><br>Teknik · Enerji / Bekleme (sn)' +
      rules
        .map(
          (r, i) =>
            '<h3 style="color:' +
            data[i][2] +
            '">' +
            data[i][0] +
            '　 /　' +
            r.wake +
            '</h3>' +
            (r.tip ? r.tip + '<br>' : '') +
            r.moves
              .map(
                ([name, cost, cd], j) =>
                  skillKeys[j].toUpperCase() + ' · ' + name + '　' + cost + ' / ' + cd,
              )
              .join('<br>'),
        )
        .join('') +
      '<br><br>Ruh Kulesi · Her zaferde güç seç. Rekor ' +
      best +
      ' kat. Hayatta Kalma · Rekor ' +
      record,
    'Kapat',
    () => {},
  );
}
function controlsPanel(fields, obj, after) {
  const wrap = document.createElement('div');
  wrap.className = 'fields';
  $('info').append(wrap);
  for (const [name, key, a, b, step] of fields) {
    const line = document.createElement('label');
    line.textContent = name;
    const input = document.createElement(Array.isArray(a) ? 'select' : 'input');
    if (Array.isArray(a)) {
      a.forEach(([v, s]) => input.add(new Option(s, v)));
      input.value = obj[key];
    } else if (a !== undefined) {
      Object.assign(input, { type: 'range', min: a, max: b, step, value: obj[key] });
    } else {
      input.type = 'checkbox';
      input.checked = obj[key];
    }
    input.oninput = () => {
      obj[key] = input.type === 'checkbox' ? input.checked : +input.value;
      after();
    };
    line.append(input);
    wrap.append(line);
  }
}
function saveOptions() {
  try {
    localStorage.scV4 = JSON.stringify(options);
  } catch {}
  pixelCap = [innerWidth < 800 ? 1.25 : 1.6, 0.8, 1.2, 2][options.quality] * options.scale;
  resize();
  edgeUniform.value = +options.outline;
  const s = document.documentElement.style;
  for (let k of ['stick', 'buttons', 'opacity']) s.setProperty('--' + k, options[k]);
  document.body.classList.toggle('left', options.left);
  $('fps').hidden = !options.showFPS;
}
function settings() {
  popup(
    'Ayarlar',
    '<button onclick="Object.assign(options,defaults);saveOptions();settings()">Varsayılana dön</button>',
    'Kaydet',
    () => {},
  );
  controlsPanel(
    [
      ['Raunt süresi', 'round', [60, 90, 120, 180].map((n) => [n, n + ' sn'])],
      [
        'Grafik',
        'quality',
        [
          [0, 'Otomatik'],
          [1, 'Düşük'],
          [2, 'Orta'],
          [3, 'Yüksek'],
        ],
      ],
      ['Kare sınırı', 'fps', [30, 60, 90, 120].map((n) => [n, n + ' FPS'])],
      ['Çözünürlük', 'scale', 0.5, 1, 0.05],
      ['Parçacıklar', 'particles', 0, 1, 0.1],
      ['Kontur', 'outline'],
      ['Kamera sarsıntısı', 'shake'],
      ['Sakin kamera', 'calm'],
      ['Az ışık efekti', 'reduced'],
      ['Hasar sayıları', 'numbers'],
      ['FPS göster', 'showFPS'],
      ['Kamera hızı', 'sensitivity', 0.5, 1.5, 0.1],
      ['Joystick', 'stick', 0.75, 1.32, 0.05],
      ['Tuş boyutu', 'buttons', 0.82, 1.15, 0.01],
      ['Tuş görünürlüğü', 'opacity', 0.35, 1, 0.05],
      ['Solak düzen', 'left'],
      ['Ana ses', 'volume', 0, 1, 0.05],
      ['Müzik', 'music', 0, 1, 0.05],
      ['Efektler', 'sfx', 0, 1, 0.05],
      ['Ortam', 'ambient', 0, 1, 0.05],
      ['Karakter', 'voices', 0, 1, 0.05],
    ],
    options,
    saveOptions,
  );
}
function practicePanel() {
  mode = 'pause';
  clearKeys();
  popup(
    'Antrenman',
    '<button onclick="P.cool={};P.roll=0;P.jumpCd=0;this.disabled=true">Beklemeleri sıfırla</button><button onclick="start()">Yeniden başlat</button><button onclick="P.hp=30">Kritik can</button>',
    'Devam et',
    unpause,
  );
  controlsPanel(
    [
      [
        'Rakip',
        'dummy',
        [
          [0, 'Sabit'],
          [1, 'Savunma'],
          [2, 'Saldırı'],
          [3, 'Hareketli'],
        ],
      ],
      ['Ölümsüzlük', 'hp'],
      ['Sonsuz enerji', 'en'],
      ['Temas bölgeleri', 'boxes'],
    ],
    practice,
    () => {},
  );
}
saveOptions();
