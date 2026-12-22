let ruins = group(scene),
  shrine = group(scene),
  arena = 0,
  training = false,
  streak = 0,
  gameType = 0;
rod(ruins, 0x394361, 0, -0.17, 0, 36, 0.32, 36);
function circle(g, r, k, y = 0.012) {
  let o = mesh(g, loop, k, 0, y, 0, r, r, 0.14);
  o.rotation.x = pi / 2;
  return o;
}
for (let i of [3, 12.8, 13, 14]) circle(ruins, i, i === 13 ? '#ffd2a5' : 0x697391);
for (let i = 0; i < 36; i++) {
  let ang = (i * pi) / 18;
  let o = cube(ruins, 0x526080, 7 * sin(ang), 0.001, 7 * cos(ang), 0.025, 0.01, 14);
  o.rotation.y = ang;
}
for (let i = 0; i < 55; i++) {
  let ang = i * 2.4,
    r = 17 + random() * 17,
    h = 2 + random() * 10,
    g = group(ruins, r * sin(ang), 0, r * cos(ang));
  g.rotation.z = (random() - 0.5) * 0.22;
  rod(g, 0x353450, 0, h / 2, 0, 0.5, h, 0.5);
  for (let j of [0.1, 0.78, 0.98]) rod(g, 0x222842, 0, h * j, 0, 0.65, 0.19, 0.65);
  if (i % 3 === 0) rod(g, '#ffba81', 0, h * 0.81, 0, 0.52, 0.065, 0.52);
  let rock = mesh(g, cone, 0x272b46, 2, 0.1, 0, 3, random() * 8, 3);
  rock.rotation.z = 0.45;
}
let moon = ball(scene, '#ffdfbf', -13, 8, -34, 4);
moon.material.fog = false;
let dust = new T.BufferGeometry(),
  points = Array.from({ length: 1050 }, () => random() * 40 - 20);
dust.setAttribute('position', new T.Float32BufferAttribute(points, 3));
let sparks = new T.Points(dust, new T.PointsMaterial({ size: 0.055, color: 0xffe2bd }));
scene.add(sparks);
rod(shrine, 0x172d49, 0, -0.15, 0, 35, 0.29, 35);
for (let i = 0; i < 48; i++) {
  let ang = (i * pi) / 24,
    r = 13.5;
  let tile = group(shrine, r * sin(ang), 0, r * cos(ang));
  tile.rotation.y = ang;
  cube(tile, 0x543249, 0, 0.01, 0, 1.72, 0.035, 0.86);
  cube(tile, '#ffbd8a', 0, 0.05, 0, 0.23, 0.03, 0.23).rotation.y = pi / 4;
  if (i % 3 === 0) {
    rod(tile, 0x281831, 0, 0.66, 1, 0.11, 1.35, 0.11);
    rod(tile, '#ff955f', 0, 1.56, 1, 0.25, 0.58, 0.25);
    mesh(tile, cone, 0x151526, 0, 1.99, 1, 0.46, 0.33, 0.46);
  }
  if (i % 12 === 0) {
    let gate = group(tile, 0, 0, 3);
    for (let s of [-1, 1]) {
      rod(gate, 0xb52e26, 3 * s, 3.4, 0, 0.32, 6.8, 0.32);
      rod(gate, 0x10152a, 3 * s, 0.78, 0, 0.42, 1.56, 0.42);
      rod(gate, 0xef8633, 3 * s, 1.6, 0, 0.36, 0.13, 0.36);
    }
    cube(gate, 0xc83627, 0, 5.4, 0, 8.7, 0.37, 0.42);
    cube(gate, 0xcc3927, 0, 6.62, 0, 10, 0.57, 0.6);
    cube(gate, 0x191626, 0, 7.1, 0, 10.6, 0.38, 0.85);
    cube(gate, 0x191626, 0, 5.98, 0, 1.07, 1.29, 0.55);
    cube(gate, '#ffc678', 0, 5.98, -0.32, 0.47, 0.47, 0.12).rotation.z = pi / 4;
  }
  let tree = group(tile, 0, 0, 7 + random() * 6);
  rod(tree, 0x23182c, 0, 2, 0, 0.26, 5, 0.26).rotation.z = 0.16;
  branches(tree, true, i);
}
for (let r of [2, 5.5, 12.95]) circle(shrine, r, '#967aa0');
for (let i = 0; i < 12; i++) {
  let o = mesh(
    shrine,
    loop,
    0x806285,
    2 * sin((i * pi) / 6),
    0.012,
    2 * cos((i * pi) / 6),
    0.85,
    2.3,
    0.16,
  );
  o.rotation.order = 'YXZ';
  o.rotation.x = pi / 2;
  o.rotation.y = (i * pi) / 6;
}

const ice = group(scene),
  gems = [],
  oct = new T.OctahedronGeometry(1);
rod(ice, 0x181735, 0, -0.16, 0, 36, 0.3, 36);
for (let r of [2, 2.15, 6, 12.7, 13]) circle(ice, r, r === 13 ? '#7fffff' : '#655ca3');
for (let j = 0; j < 24; j++) {
  let a = (j * pi) / 12,
    g = group(ice);
  g.rotation.y = a;
  cube(g, 0x474071, 0, 0.004, 9, 0.028, 0.01, 6);
  cube(g, '#8aeaff', 0, 0.01, 12, 0.3, 0.015, 0.3).rotation.y = pi / 4;
  let h = 3 + 4 * (1 + sin(j * 7.7));
  let crystal = mesh(g, oct, j % 2 ? 0x402b80 : 0x216196, 0, h * 0.4, 19 + (j % 3), 2, h, 2);
  crystal.rotation.z = 0.22 * sin(j);
  let gem = mesh(g, oct, j % 3 ? '#64ebff' : '#ffaaff', 0, 2, 14, 0.26, 0.8, 0.26);
  gems.push(gem);
}
let eclipse = group(ice, -9, 8, -32);
ball(eclipse, '#130f37', 0, 0, 0, 4);
for (let r of [4.12, 4.65, 5.7]) mesh(eclipse, loop, '#9ffaff', 0, 0, 0, r, r, 0.1);
function branches(tree, pink, i) {
  for (let j = 0; j < 6; j++) {
    let top = new V(sin(j * 2 + i) * 1.72, 4.6 + cos(j * 4 + i), cos(j * 2 + i) * 1.72);
    seg(rod(tree, 0x261c31, 0, 0, 0), new V(0, 2, 0), top, 0.12);
    for (let n = 0; n < 3; n++)
      mesh(
        tree,
        octLeaf(),
        pink ? [0xbd3662, 0xff98ac, 0x733153][n] : [0x1e5351, 0x38605a, 0x0e3033][n],
        top.x + 0.67 * sin(n * 2),
        top.y + 0.55 * cos(n * 2),
        top.z + 0.56 * cos(n),
        1.74,
        0.91,
        1.7,
      ).rotation.z = 0.21 * sin(n + i);
  }
}
function octLeaf() {
  return (leafShape ??= new T.DodecahedronGeometry(1));
}
var leafShape;
const islands = group(scene);
const maps = [ruins, shrine, ice, group(scene), group(scene), group(scene), islands];
const skies = [
  ['Yıkık Sütunlar', 'Yağmur · Alacakaranlık', 0x574a71, '#221c39', '#957894'],
  ['Kiraz Tapınağı', 'Yapraklar · Gece', 0x62355c, '#170f35', '#d67e91'],
  ['Ay Kristalleri', 'Kutup ışıkları · Gece', 0x393477, '#100c39', '#51b9cb'],
  ['Karanlık Orman', 'Sis · Gece', 0x254655, '#081831', '#7bc6ae'],
  ['Yıkılmış Şehir', 'Yağmur · Gece', 0x382450, '#0d0f30', '#ff5088'],
  ['Fırtına Vadisi', 'Fırtına · Akşam', 0x415c73, '#0f2039', '#80b3d4'],
  ['Kor Adaları', 'Kül yağışı · Tutulma', 0x983b47, '#270e31', '#fe733f'],
];
const structures = maps.map(() => []);
const terrain = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.81 });
function flatten(g, material = terrain) {
  g.updateWorldMatrix(true, true);
  const inv = g.matrixWorld.clone().invert(),
    nodes = [];
  g.traverse((n) => {
    if (n.isMesh) nodes.push(n);
  });
  for (let o of nodes)
    if (o.parent !== g) {
      let m = inv.clone().multiply(o.matrixWorld);
      g.add(o);
      m.decompose(o.position, o.quaternion, o.scale);
    }
  bake(g, material);
}
// Merge only immutable scenery, before attaching movable/destructible pieces.
flatten(shrine);
flatten(ruins);
const driftIslands = buildIslands(islands);
for (let [id, map] of maps.entries()) {
  const scenery = group(map);
  if (id >= 3 && map !== islands)
    rod(scenery, [0x183336, 0x1a1b34, 0x243745][id - 3], 0, -0.163, 0, 36, 0.32, 36);
  const city = id === 4,
    forest = id === 3,
    valley = id === 5;
  for (let i = 0; map !== islands && i < 46; i++) {
    let a = i * 2.4,
      r = 17 + (i % 16),
      h = 6 + 7 * (1 + sin(i * 14)),
      p = group(scenery, sin(a) * r, 0, cos(a) * r);
    p.rotation.y = a;
    if (forest) {
      rod(p, 0x302532, 0, 3, 0, 0.54, 6, 0.59);
      branches(p, false, i);
      for (let j = -1; j <= 1; j++)
        rod(p, 0x232127, j * 0.52, 0.21, 0, 0.28, 2, 0.39).rotation.z = j * 1.12;
    } else if (city) {
      cube(p, 0x1b1e36, 0, h * 0.5, 0, 4, h, 5).rotation.z = sin(i) * 0.068;
      for (let j = 0; j < h - 2; j += 1.15) {
        cube(p, j % 3 < 1 ? 0x684e87 : 0x242740, 0, j + 1, -2.51, 3.4, 0.35, 0.04);
      }
      cube(p, i % 2 ? 0xff3e6e : 0x36bbff, 1.6, 4, -2.65, 0.24, 6, 0.12);
    } else if (valley) {
      mesh(p, octLeaf(), 0x253955, 0, h * 0.2, 0, 5, h * 0.85, 4).rotation.x = 0.36;
      if (i < 2)
        for (let j = 0; j < 19; j++)
          cube(p, j % 3 ? 0x69b5ca : 0xcdfaff, j * 0.25 - 2, 5, -5, 0.3, 11, 0.19).rotation.x = 0.08;
    }
  }
  for (let i = 0; map !== islands && i < 105; i++) {
    let a = i * 2.4,
      r = 1 + ((i * 1.47) % 13);
    let x = sin(a) * r,
      z = cos(a) * r;
    if (i % 5 === 0)
      ball(
        scenery,
        forest ? 0x193d38 : city ? 0x483250 : 0x456480,
        x,
        0.012,
        z,
        0.34,
        0.008,
        1.17,
      ).rotation.y = a;
    else cube(scenery, 0x17162b, x, 0.015, z, 0.023, 0.011, 0.21 + (i % 3) * 0.21).rotation.y = a;
  }
  if (!id)
    for (let i = 0; i < 15; i++)
      cube(scenery, 0x44445c, 16 * sin(i), 1.25, 16 * cos(i), 3, 2.5, 1).rotation.y = i;
  if (id === 1)
    for (let i = 0; i < 4; i++) {
      let hall = group(scenery, 18 * sin((i * pi) / 2), 0, 18 * cos((i * pi) / 2));
      hall.rotation.y = (i * pi) / 2;
      cube(hall, 0x522739, 0, 2, 0, 12, 4, 4);
      for (let j = 0; j < 3; j++) {
        const roof = mesh(hall, cone, 0x231a34, 0, 5 + 2 * j, 0, 9 - j * 2, 3, 5 - j);
        roof.rotation.y = pi / 6;
        cube(hall, 0xff9152, 0, 4 + j * 2, 0, 8 - j, 0.81, 4 - j);
      }
    }
  flatten(scenery);
  // All gameplay positions are shared by peers, independent of cosmetic randomness.
  for (let i = 0; i < 6; i++) {
    let a = 0.67 + (i * pi) / 3,
      r = i % 2 ? 10 : 6.4,
      x = r * sin(a),
      z = r * cos(a),
      node = group(map, x, 0, z);
    let tree = id === 1 || forest,
      height = tree ? 5 : valley ? 2 : 3.6,
      radius = 0.68;
    if (map === islands) {
      for (let h = 0; h < 5; h++) {
        const ring = group(node, 0, h * 0.6, 0);
        ring.rotation.y = h * 0.19;
        cube(ring, 0x312039, 0, 0.28, 0, 1.05, 0.55, 1.05);
        cube(ring, 0xff8a30, 0, 0.57, 0, 0.88, 0.05, 0.88);
      }
      mesh(node, oct, 0xffb344, 0, 3.32, 0, 0.36, 0.68, 0.36);
    } else if (tree) {
      rod(node, 0x39212a, 0, 2, 0, 0.58, 4, 0.58);
      branches(node, id === 1, i);
    } else if (valley || id === 2)
      mesh(node, octLeaf(), valley ? 0x526477 : 0x587bff, 0, 0.86, 0, 0.84, 1.36, 0.83);
    else {
      rod(node, city ? 0x414356 : 0x515369, 0, 1.8, 0, 0.66, 3.6, 0.66);
      for (let h of [0.33, 2.94, 3.45]) rod(node, 0x292839, 0, h, 0, 0.75, 0.24, 0.75);
      rod(node, city ? '#ff3366' : '#ffbf85', 0, 3.1, 0, 0.724, 0.048, 0.724);
    }
    flatten(node);
    structures[id].push({ pos: node.position, node, height, radius, hp: 40 });
  }
}
function resetArena() {
  obstacles = structures[arena];
  for (let o of obstacles) {
    o.hp = 40;
    o.node.visible = true;
    o.node.scale.setScalar(1);
  }
}
function setArena() {
  maps.forEach((m, i) => (m.visible = i === arena));
  moon.visible = arena !== 2 && maps[arena] !== islands;
  let [name, , fog, top, base] = skies[arena];
  document.body.style.background = 'linear-gradient(' + top + ',' + base + ' 56%,#161728)';
  scene.fog.color.set(fog);
  sparks.material.color.set(maps[arena] === islands ? 0xffb860 : arena === 1 ? 0xffa3be : 0xc3e9ff);
  sparks.material.size = arena === 1 ? 0.088 : 0.052;
  $('arena').textContent = name;
  resetArena();
}
function damageObject(o, n) {
  if (o.hp <= 0) return;
  o.hp -= n;
  burst(o.pos, '#c3b6ad', 14);
  if (o.hp > 0) return;
  o.node.scale.y = 0.09;
  beep(90, 0.33, 25);
  let g = group(scene);
  g.position.copy(o.pos);
  for (let j = 0; j < 8; j++) mesh(g, octLeaf(), 0x535161, 0, 0, 0, 0.41, 0.38, 0.45);
  event(g, 1.4, (u) =>
    g.children.forEach((rock, i) => {
      rock.position.set(
        sin(i * 8) * u * 3,
        Math.max(0.12, i * 0.35 + u * 3 - u * u * 13),
        cos(i * 8) * u * 3,
      );
      rock.rotation.z = i + u * 5;
      rock.scale.setScalar(0.38 * cl((1 - u) * 4));
    }),
  );
}
const rain = new T.InstancedMesh(
  box,
  new T.MeshBasicMaterial({ color: 0xb9daff, transparent: true, opacity: 0.36, depthWrite: false }),
  310,
);
rain.frustumCulled = false;
scene.add(rain);
function weather(time) {
  if (islands.visible) driftIslands(time);
  rain.visible = mode !== 'menu' && [0, 4, 5].includes(arena) && options.particles > 0;
  if (!rain.visible) return;
  rain.count = Math.floor(310 * options.particles);
  dummy.rotation.set(0, 0, 0.14);
  dummy.scale.set(0.009, 0.33, 0.009);
  for (let i = 0; i < rain.count; i++) {
    let y = 13 - ((time * 21 + i * 0.71) % 13);
    dummy.position.set(sin(i * 122) * 16 - y * 0.14, y, cos(i * 77) * 16);
    dummy.updateMatrix();
    rain.setMatrixAt(i, dummy.matrix);
  }
  rain.instanceMatrix.needsUpdate = true;
}
