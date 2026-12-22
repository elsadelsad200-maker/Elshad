// Süreler saniye, uzaklıklar metre. Yetenek sırası aynı zamanda giriş eşlemesidir.
const tick = 1 / 60,
  up = new V(0, 1, 0),
  front = new V(0, 0, 1);
const rules = [
  {
    stats: [9, 8, 7, 8, 9, 9, 8],
    speed: 6.4,
    attack: 8,
    reach: 2.8,
    weapon: 'Katana',
    style: 'Çevik karşı saldırı',
    wake: 'Beyaz Kurt',
    moves: [
      ['Su Mermisi', 17, 2, 12, 20],
      ['Doğa Çemberi', 30, 4, 24, 3.2],
      ['Akıntı', 25, 5, 8, 16],
      ['Su Bıçağı', 18, 3, 14, 10],
      ['Su Kayışı', 15, 3, 0, 9],
      ['Doğada İz Sürüsü', 32, 6, 13, 14],
      ['Okyanusun Beyaz Hükmü', 100, 0, 36, 25],
    ],
  },
  {
    stats: [7, 10, 7, 9, 10, 7, 7],
    speed: 5.7,
    attack: 10,
    reach: 2.65,
    weapon: 'Kızıl katana · Kusarigama',
    style: 'Yakın mesafe baskısı',
    wake: 'Kızıl Felaket',
    moves: [
      ['Zincir', 20, 2.5, 8, 13],
      ['Genetik Basınç', 30, 4.5, 23, 0.66],
      ['Alev Çemberi', 25, 5, 20, 2.6],
      ['Alev Kesiği', 18, 3, 12, 12],
      ['Basınç Adımı', 15, 3, 0, 7],
      ['Alev Kasırgası', 32, 6, 4, 3],
      ['Cehennem Çöküşü', 100, 0, 21, 13],
    ],
  },
  {
    stats: [10, 8, 9, 6, 8, 10, 9],
    speed: 7.9,
    attack: 7,
    reach: 3,
    weapon: 'Çelik Bō',
    style: 'Yüksek hız · Savuşturma',
    wake: 'Sınır Ötesi',
    moves: [
      ['Yıldırım Küresi', 20, 2.1, 13, 23],
      ['Dönen Kalkan', 30, 4, 2, 2.15],
      ['Gök Darbesi', 25, 5, 18, 1.85],
      ['Yıldırım İletimi', 22, 3, 16, 11],
      ['Sonik Adım', 15, 2, 0, 10],
      ['Sonik Kombo', 32, 6, 5, 8],
      ['Bin Yıldırım', 100, 0, 15, 14],
    ],
  },
  {
    stats: [8, 9, 8, 10, 9, 8, 9],
    speed: 6,
    attack: 9,
    reach: 2.75,
    weapon: 'Siyah katana',
    style: 'Tuzak · Alan kontrolü',
    wake: 'Lanetin Gerçek Yüzü',
    moves: [
      ['Dikenli Sarmaşık', 20, 2.1, 6, 17],
      ['Klon Tekniği', 30, 4, 14, 16],
      ['Rejenerasyon', 25, 5, 22, 0],
      ['Kara Pençe', 26, 4, 17, 6],
      ['Kunai', 12, 1.6, 7, 15],
      ['Yeşil Enerji Hücumu', 24, 4, 16, 9],
      ['Lanetin Son Hükmü', 100, 0, 20, 12],
    ],
  },
  {
    stats: [7, 10, 9, 9, 10, 7, 8],
    speed: 5.55,
    attack: 9.6,
    reach: 3.02,
    weapon: 'Dev çekiç',
    style: 'Alan kontrolü ve yıkım',
    wake: 'Kor Hükümdarı',
    moves: [
      ['Kor Sahası', 18, 8, 0, 5.6],
      ['Kehribar Siper', 24, 7, 0, 1.55],
      ['Fay Kıran', 26, 4.5, 21, 3.1],
      ['Kor Yörüngesi', 23, 5, 6, 3.5],
      ['Yer Mızrağı', 18, 3, 12, 11],
      ['Meteor Koşusu', 25, 5, 15, 8],
      ['Gök Kubbenin Mızrakları', 100, 0, 9, 10],
    ],
  },
  {
    stats: [10, 8, 6, 7, 9, 8, 9],
    speed: 7.45,
    attack: 7.5,
    reach: 2.45,
    weapon: 'Türbin kolu',
    style: 'Yüksek hız ve hava saldırıları',
    wake: 'Aşırı Yük',
    moves: [
      ['Volt Çekirdeği', 22, 3, 19, 2.42],
      ['Akım Çarkı', 20, 4, 4, 2.65],
      ['Gök Pervanesi', 25, 6, 14, 2.9],
      ['Voltaj Koşusu', 16, 7, 0, 0],
      ['Ark Atışı', 19, 3.5, 12, 13],
      ['Akım Hücumu', 24, 4, 15, 7.5],
      ['Altın Fırtına', 100, 0, 27, 12],
    ],
  },
];
rules[RENGA].tip =
  'Kor Sahası içinde hızlanırsın. Siper için ellerini birleştir. Ulti, kubbenin içindeki rakibe dört dalga mızrak yollar.';
rules[SOREN].tip =
  'Enerji harcadıkça voltajın ve hızın artar. Çekirdeği yakından kullan. Uçarken Pervane tuşuna tekrar basarak dal.';
const shieldRule = { duration: 2.6, interval: 0.4, cap: 14, arc: 0.28 };
const skillKeys = 'uihyngo';
for (const [id, r] of rules.entries()) {
  r.skills = Object.fromEntries(
    r.moves.map(([name, cost, cooldown, damage, range], i) => [
      skillKeys[i],
      { name, cost, cooldown, damage, range },
    ]),
  );
  data[id][7] = r.skills.o.name;
}
const options = {
  shake: true,
  numbers: true,
  reduced: false,
  calm: false,
  fps: 60,
  quality: 0,
  scale: 1,
  particles: 1,
  sensitivity: 1,
  round: 90,
  stick: 1,
  buttons: 1,
  opacity: 1,
  left: false,
  showFPS: false,
  volume: 0.7,
  music: 0.25,
  sfx: 0.7,
  ambient: 0.25,
  voices: 0.5,
  outline: true,
};
const defaults = { ...options };
try {
  Object.assign(options, JSON.parse(localStorage.scV4 || '{}'));
} catch {}
const practice = { hp: false, en: true, dummy: 0, boxes: false };
let obstacles = [],
  freeze = 0;
function facing(f) {
  return new V(sin(f.root.rotation.y), 0, cos(f.root.rotation.y));
}
function turn(f, v) {
  f.root.rotation.y = Math.atan2(v.x, v.z);
}
function within(f, p, arc = shieldRule.arc) {
  return facing(f).dot(p.clone().sub(f.pos).normalize()) >= arc;
}
function bodyPoint(f, height = 1.18) {
  return f.pos.clone().setY((f.air + height) * (f.size || 1));
}
// Spheres on the articulated fighter's vertical axis and shoulder/leg offsets.
function surface(p, a) {
  if (a.node) {
    const dy = Math.max(0, p.y - a.height, -p.y);
    return Math.hypot(dy, Math.max(0, Math.hypot(p.x - a.pos.x, p.z - a.pos.z) - a.radius));
  }
  const scale = a.size || 1;
  const v = p.clone().sub(a.pos).divideScalar(scale).applyAxisAngle(up, -a.root.rotation.y);
  const x = Math.abs(v.x),
    y = v.y - a.air,
    z = v.z;
  return (
    scale *
    Math.min(
      Math.hypot(x, y - 1.94, z) - 0.22,
      Math.hypot(x, y - 1.28, z) - 0.51,
      Math.hypot(x - 0.37, y - 1.43, z - 0.13) - 0.24,
      Math.hypot(x - 0.16, cl(y, 0.18, 0.86) - y, z) - 0.19,
    )
  );
}
function palm(f, target) {
  let v = target.pos.clone().sub(f.pos).normalize();
  return bodyPoint(f, 1.34)
    .addScaledVector(v, 1.01)
    .addScaledVector(new V(v.z, 0, -v.x), -0.15);
}
function pressureTarget(f) {
  let near = null,
    best = Infinity;
  for (let a of [f.foe, ...obstacles]) {
    if (a.hp <= 0) continue;
    const gap = surface(palm(f, a), a);
    if (gap <= rules[1].skills.i.range && gap < best) {
      near = a;
      best = gap;
    }
  }
  return near;
}
function blockAt(p, r = 0) {
  return obstacles.find((o) => o.hp > 0 && surface(p, o) <= r);
}
function constrain(p, r = 0.5) {
  p.clampLength(0, 12.7);
  for (const o of obstacles)
    if (o.hp > 0 && p.distanceTo(o.pos) < r + o.radius) {
      let d = p.clone().sub(o.pos);
      if (!d.lengthSq()) d.x = 1;
      p.copy(o.pos).addScaledVector(d.normalize(), r + o.radius);
    }
  return p.clampLength(0, 12.7);
}
