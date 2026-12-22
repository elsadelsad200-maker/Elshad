const $ = (id) => document.getElementById(id),
  T = THREE,
  V = T.Vector3,
  pi = Math.PI,
  { sin, cos, random } = Math,
  cl = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
let renderer = new T.WebGLRenderer({ canvas: $('screen'), antialias: true, alpha: true }),
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(42, 1, 0.05, 120);
document.body.style.background = 'linear-gradient(#171935,#a77b9e 37%,#ffcda6 55%,#354165)';
let pixelCap = 1.6;
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(pixelCap, devicePixelRatio));
  renderer.setSize(innerWidth, innerHeight, false);
}
onresize = resize;
resize();
scene.fog = new T.FogExp2(0xb59cb6, 0.031);
scene.add(new T.HemisphereLight(0xfffaff, 0x929bd4, 1.8));
let sun = new T.DirectionalLight(0xffe1b1, 2);
sun.position.set(6, 10, 5);
scene.add(sun);
const RENGA = 4,
  SOREN = 5;
const data = [
  ['Kaito', 'Su', '#65caff', 0x192a62, 0x202a61, 'Su atışı', 'Çember', 'Beyaz Kurt'],
  ['Akira', 'Ateş', '#ff5143', 0x722031, 0xc21d29, 'Zincir', 'Basınç', 'Kızıl Felaket'],
  ['Raizen', 'Yıldırım', '#8ceeff', 0x31456b, 0x1686f8, 'Küre', 'Kalkan', 'Gök Gürültüsü'],
  ['Kuro', 'Yeşil lanet', '#a0ff61', 0x505638, 0x161522, 'Sarmaşık', 'Klon', 'Kara Pençe'],
  ['Renga', 'Alan hâkimiyeti', '#ff852e', 0xe45614, 0xf46213, 'Kor Sahası', 'Kehribar Siper', ''],
  ['Soren', 'Yüksek voltaj', '#ffdf38', 0xe4a310, 0xffc535, 'Volt Çekirdeği', 'Akım Çarkı', ''],
];
let mats = {},
  box = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 12, 9),
  tube = new T.CylinderGeometry(1, 1, 1, 9),
  cone = new T.ConeGeometry(1, 1, 6),
  loop = new T.TorusGeometry(1, 0.035, 5, 48);
function add(g, o, x = 0, y = 0, z = 0) {
  g.add(o);
  o.position.set(x, y, z);
  return o;
}
function group(g, ...p) {
  return add(g, new T.Group(), ...p);
}
function mesh(g, geo, color, x, y, z, w = 1, h = w, d = w) {
  let m = (mats[color] ??=
    typeof color === 'string'
      ? new T.MeshBasicMaterial({ color })
      : new T.MeshStandardMaterial({ color, flatShading: true }));
  let o = add(g, new T.Mesh(geo, m), x, y, z);
  o.scale.set(w, h, d);
  return o;
}
const ball = (g, k, ...p) => mesh(g, sphere, k, ...p),
  cube = (g, k, ...p) => mesh(g, box, k, ...p),
  rod = (g, k, ...p) => mesh(g, tube, k, ...p);
function seg(o, a, b, r) {
  o.position.copy(a).lerp(b, 0.5);
  let v = b.clone().sub(a);
  o.scale.set(r, v.length() || 0.001, r);
  o.quaternion.setFromUnitVectors(new V(0, 1, 0), v.normalize());
}
const ink = 0x101226,
  steel = 0x9ba8c3;
