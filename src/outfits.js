// Garments are cut as curved panels around the rig. Each horizontal pattern row
// defines height, width, depth, opening angle, fold depth, pitch and centre.
const wardrobe = [
  [0x2d3b7b, 0x161c43, 0x768bd0, 0x25233a],
  [0x9c192d, 0x381126, 0xff5d49, 0x1c182c],
  [0xe8f3ff, 0x163262, 0x55dfff, 0x162345],
  [0x64683e, 0x313424, 0xce9e60, 0x24202c],
  [0xf36013, 0x652018, 0xffc068, 0x201a29],
  [0xf6bd1c, 0x563610, 0xfff098, 0x1a1a28],
];
function fabric(
  parent,
  color,
  rows,
  { s = 1, phase = 0, n = 24, angle, lining, edge, hem = false } = {},
) {
  const points = [],
    faces = [],
    ambient = [];
  const sample = (i, j) => new V().fromArray(points, 3 * ((n + 1) * j + i));
  rows.forEach(([y, w, d, gap = 0, wrinkle = 0, tilt = 0, z = 0, x = 0], j) => {
    for (let i = 0; i <= n; i++) {
      const v = i / n,
        theta = angle ? angle(v, j) : gap + (2 * pi - 2 * gap) * v;
      const folds = sin(theta * 7 + 0.9 * j + phase) * 0.57 + sin(4 * theta - j * 0.9) * 0.43;
      const r = wrinkle * folds;
      const wave = wrinkle * 0.61 * sin(3 * theta + j * 1.4);
      // Shadow inside pressed folds and under the overhanging rows.
      const crease = cl(-folds - 0.1) * cl(wrinkle * 56);
      const occlusion = 1 - crease * 0.55 - (j === 0 ? 0.19 : 0);
      ambient.push(occlusion);
      points.push(
        s * ((w + r) * sin(theta) + x),
        y + wave + tilt * cos(theta),
        z + (d + r) * cos(theta),
      );
      if (i && j) {
        const b = (j - 1) * (n + 1) + i - 1,
          c = b + n + 1;
        if (s > 0) faces.push(b, b + 1, c, b + 1, c + 1, c);
        else faces.push(b, c, b + 1, b + 1, c, c + 1);
      }
    }
  });
  const make = (points, faces, c) => {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
    geo.setIndex(faces);
    geo.computeVertexNormals();
    const panel = mesh(parent, geo, c, 0, 0, 0);
    panel.userData.ambient = ambient;
  };
  make(points, faces, color);
  if (lining) make(points, faces.slice().reverse(), lining);
  if (edge) {
    const sew = (a, b) => seg(rod(parent, edge, 0, 0, 0), a, b, 0.004);
    for (let i of [0, n]) for (let j = 1; j < rows.length; j++) sew(sample(i, j - 1), sample(i, j));
    for (let i = 1; i <= n; i++)
      sew(sample(i - 1, hem ? 0 : rows.length - 1), sample(i, hem ? 0 : rows.length - 1));
  }
  return sample;
}
function stringLine(g, color, points, r) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new V(...p)));
  mesh(g, new T.TubeGeometry(curve, 12, r, 5, false), color, 0, 0, 0);
}
function snap(g, p, metal, r = 0.023) {
  const stud = group(g, p.x, p.y, p.z);
  for (const [k, size, z] of [
    [ink, 1, 0.002],
    [metal, 0.86, 0.008],
    [0x624235, 0.56, 0.013],
    [metal, 0.47, 0.015],
  ]) {
    rod(stud, k, 0, 0, z, r * size, 0.006, r * size).rotation.x = pi / 2;
  }
}
function jacket(body, id, tone, w) {
  const [base, dark, trim, pants] = wardrobe[id],
    light = id === 2,
    hood = [0, 3, 4, 5].includes(id);
  sculpt(
    body,
    pants,
    [
      [-0.097, 0.129, 0.115],
      [-0.034, 0.221, 0.145],
      [0.09, 0.22, 0.141],
      [0.25, 0.155, 0.102],
      [0.53, w - 0.031, 0.139],
      [0.637, w - 0.03, 0.119],
      [0.702, 0.173, 0.112],
      [0.755, 0.09, 0.085],
    ],
    22,
  );
  sculpt(
    body,
    tone,
    [
      [0.635, 0.16, 0.108],
      [0.719, 0.094, 0.094],
      [0.806, 0.075, 0.079],
      [0.93, 0.092, 0.109, -0.015],
    ],
    16,
  );
  fabric(
    body,
    ink,
    [
      [0.21, 0.186, 0.126],
      [0.41, w * 0.69, 0.13],
      [0.529, w * 0.84, 0.158],
      [0.61, w * 0.85, 0.145],
      [0.71, 0.144, 0.104],
      [0.743, 0.099, 0.098],
    ],
    {},
  );
  fabric(
    body,
    0x11101e,
    [
      [0.028, 0.239, 0.15],
      [0.105, 0.23, 0.147],
    ],
    { n: 24 },
  );
  for (const y of [0.032, 0.104])
    fabric(body, 0x545263, [
      [y - 0.004, 0.239, 0.151],
      [y + 0.004, 0.239, 0.151],
    ]);
  cube(body, steel, 0, 0.066, 0.155, 0.101, 0.058, 0.012);
  cube(body, ink, 0.005, 0.066, 0.163, 0.069, 0.037, 0.009);
  cube(body, steel, 0.039, 0.066, 0.169, 0.059, 0.012, 0.01);
  const closed = id === 0 || id === 3;
  const gap = closed ? 0.034 : id === 1 ? 0.55 : light ? 0.61 : 0.39;
  const rows = [
    [0.061, 0.248, 0.168, gap + 0.14, 0.014, -0.021],
    [0.135, 0.243, 0.163, gap, 0.013, 0.026],
    [0.181, 0.219, 0.153, gap, 0.024, 0.011],
    [0.209, 0.218, 0.156, gap, 0.02, -0.025],
    [0.257, 0.208, 0.149, gap, 0.009, -0.024],
    [0.36, w * 0.88, 0.16, gap, 0.028, 0.018],
    [0.412, w * 0.92, 0.161, gap, 0.018, -0.022],
    [0.526, w + 0.01, 0.192, gap + 0.04, 0.006],
    [0.606, w + 0.039, 0.177, gap + 0.09, 0.014, -0.014],
    [0.665, w + 0.008, 0.16, gap + 0.19, 0.019, -0.038],
    [0.737, 0.143, 0.111, 0.67, 0.008, -0.04],
  ];
  const flap = fabric(body, base, rows, { lining: dark, edge: closed ? dark : ink, phase: id });
  // Narrow stitched tucks on the folded canvas. Each follows three sampled
  // vertices rather than a decal floating in front of the coat.
  function dart(i, j, k, l) {
    const a = flap(i, j),
      b = flap(k, l),
      c = flap(i, j + 1).lerp(a, 0.69);
    const geo = new T.BufferGeometry().setFromPoints([a, b, c]);
    geo.setIndex([0, 1, 2, 2, 1, 0]);
    geo.computeVertexNormals();
    mesh(body, geo, dark, 0, 0, a.z > 0 ? 0.002 : -0.002);
  }
  for (let q of [1, 9, 13, 19]) {
    dart(q, 4, q + 3, 5);
    dart(q + 1, 2, q + 3, 3);
    dart(q + 1, 6, q + 3, 7);
  }
  if (id === 3) {
    for (const j of [2, 5, 7]) snap(body, flap(0, j).add(new V(0.04, 0, 0.004)), trim, 0.024);
  }
  if (id === 0) {
    for (const side of [-1, 1]) {
      const p = new V(side * 0.119, 0.638, 0.184);
      snap(body, p, steel, 0.016);
      stringLine(
        body,
        ink,
        [
          p.toArray(),
          [side * 0.105, 0.545, 0.222],
          [side * 0.079, 0.395, 0.21],
          [side * 0.085, 0.34 + side * 0.055, 0.201],
        ],
        0.006,
      );
      rod(body, steel, side * 0.085, 0.34 + side * 0.055, 0.201, 0.007, 0.036, 0.007);
    }
  }
  if (id === 4 || id === 5) {
    for (const s of [-1, 1]) {
      const belt = group(body, s * 0.119, 0.444, 0.186);
      belt.rotation.z = -s * (id === 4 ? 0.44 : 0.18);
      cube(belt, 0x1e1424, 0, 0, 0, 0.062, 0.528, 0.021);
      for (let y of [-0.116, 0.136]) {
        cube(belt, steel, 0, y, 0.013, 0.074, 0.044, 0.008);
        cube(belt, ink, 0, y, 0.019, 0.053, 0.025, 0.006);
      }
      cube(body, ink, s * 0.066, 0.453, -0.188, 0.055, 0.611, 0.021).rotation.z = -s * 0.63;
    }
  }
  if (hood) {
    fabric(
      body,
      base,
      [
        [0.423, 0.088, 0.074, 0, 0.014, 0, -0.129],
        [0.526, 0.231, 0.116, 0, 0.027, 0.073, -0.146],
        [0.624, 0.28, 0.158, 0, 0.031, 0.03, -0.112],
        [0.69, 0.259, 0.178, 0, 0.018, 0.05, -0.088],
        [0.759, 0.242, 0.171, 0, 0.016, -0.034, -0.085],
        [0.832, 0.213, 0.18, 0, 0.019, -0.072, -0.047],
        [0.847, 0.193, 0.155, 0, 0.01, -0.07, -0.051],
        [0.719, 0.151, 0.131, 0, 0.015, -0.042, -0.048],
      ],
      { phase: id },
    );
  }
  const high = id === 3 ? 0.839 : id === 2 ? 0.754 : 0.801;
  const collar = fabric(
    body,
    id === 4 ? ink : base,
    [
      [0.557, 0.14, 0.172, 0.051, 0.008, -0.013],
      [0.635, 0.192, 0.192, 0.088, 0.02, -0.017],
      [0.688, 0.176, 0.19, 0.162, 0.009, -0.026],
      [0.743, 0.195, 0.204, 0.221, 0.018, -0.049],
      [high, 0.222, 0.205, id === 0 ? 0.24 : id === 3 ? 0.65 : 0.49, 0.009, -0.087],
      [high + 0.037, 0.238, 0.207, id === 0 ? 0.32 : id === 3 ? 0.63 : 0.54, 0.008, -0.072],
    ],
    { lining: ink, edge: light ? trim : dark, n: 26, phase: id },
  );
  if (id === 3) snap(body, collar(0, 1).add(new V(0.028, 0.012, 0)), trim, 0.027);
  if (id === 1 || light) {
    for (const s of [-1, 1]) {
      const panel = group(body, s * 0.178, 0.475, -0.17);
      panel.rotation.z = s * 0.58;
      cube(panel, dark, 0, 0, 0, 0.103, 0.391, 0.024);
      cube(panel, trim, 0.011 * s, 0, -0.011, 0.021, 0.371, 0.008);
    }
  }
}
function sleeves(arm, fore, id, s, tone) {
  const [base, dark, trim] = wardrobe[id],
    loose = [0, 3, 4, 5].includes(id);
  const size = loose ? 1 : 0.85;
  const rows = [
    [-0.396, 0.09, 0.091, 0, 0.009],
    [-0.368, 0.116, 0.114, 0, 0.01, -0.014],
    [-0.327, 0.129, 0.124, 0, 0.021, 0.006],
    [-0.306, 0.099, 0.096, 0, 0.009, 0.024],
    [-0.261, 0.127, 0.122, 0, 0.024, 0.03],
    [-0.178, 0.109, 0.115, 0, 0.018, -0.03],
    [-0.147, 0.118, 0.11, 0, 0.016, -0.027],
    [-0.048, 0.121, 0.12, 0, 0.008, 0.014],
    [0.008, 0.119, 0.117],
    [0.052, 0.096, 0.098],
    [0.084, 0.054, 0.047],
    [0.091, 0.001, 0.001],
  ];
  fabric(
    arm,
    base,
    rows.map(([y, w, d, ...r]) => [y, w * size, d * size, ...r]),
    { phase: s * id, s, n: 16 },
  );
  fabric(
    arm,
    id === 0 || id === 3 ? dark : ink,
    [
      [-0.391, 0.112 * size, 0.115 * size, 0, 0.005, -0.021],
      [-0.349, 0.119 * size, 0.121 * size, 0, 0.008, -0.021],
    ],
    { phase: id },
  );
  if (!loose || id >= 4) {
    for (let j = 0; j < 2; j++) {
      const y = -0.084 - j * 0.04;
      fabric(
        arm,
        j ? trim : ink,
        [
          [y - 0.029, 0.135 * size, 0.137 * size, 0, 0.002, -0.014],
          [y + (j ? -0.018 : 0.026), 0.135 * size, 0.136 * size, 0, 0.002, -0.014],
        ],
        { n: 16 },
      );
    }
  }
  const skin = id === 0 || id === 3 || id === 4;
  sculpt(
    fore,
    skin ? tone : ink,
    [
      [-0.306, 0.047, 0.053],
      [-0.223, 0.048, 0.058],
      [-0.127, 0.065, 0.069],
      [-0.066, 0.069, 0.076],
      [0.007, 0.067, 0.069],
      [0.045, 0.05, 0.045],
    ],
    14,
  );
  if (!skin) {
    fabric(fore, dark, [
      [-0.25, 0.059, 0.068, 0, 0, 0.012],
      [-0.122, 0.08, 0.088],
      [-0.052, 0.08, 0.085, 0, 0, -0.029],
    ]);
    for (let y of [-0.224, -0.101])
      rod(fore, trim, 0, y, 0, y < -0.15 ? 0.071 : 0.086, 0.015, y < -0.15 ? 0.078 : 0.094).rotation.x =
        0.2;
  }
  const grip = group(fore);
  const glove = id === 1 ? ink : tone;
  sculpt(
    grip,
    ink,
    [
      [-0.365, 0.053, 0.057],
      [-0.318, 0.062, 0.071],
      [-0.286, 0.052, 0.055],
      [-0.248, 0.057, 0.062],
    ],
    12,
  );
  for (let j = 0; j < 4; j++) {
    const y = -0.299 - j * 0.025;
    ball(grip, glove, -s * 0.029, y, 0.046, 0.034, 0.014, 0.031);
    ball(grip, glove, -s * 0.051, y, 0.027, 0.014, 0.013, 0.024);
  }
  ball(grip, glove, -s * 0.041, -0.306, -0.024, 0.024, 0.041, 0.026).rotation.x = 0.4;
  return grip;
}
function trousers(leg, knee, id, s) {
  const [base, dark, trim, k] = wardrobe[id],
    slim = id === 2 || id === 5;
  const q = slim ? 0.83 : 1;
  const thigh = [
    [-0.521, 0.085, 0.088],
    [-0.467, 0.113, 0.121, 0, 0.012, 0.01, 0.02],
    [-0.422, 0.129, 0.128, 0, 0.019, -0.016],
    [-0.385, 0.125, 0.127, 0, 0.012, 0.013],
    [-0.353, 0.141, 0.141, 0, 0.018, 0.023],
    [-0.216, 0.143, 0.148, 0, 0.014, -0.024],
    [-0.083, 0.14, 0.15, 0, 0.012, 0.018],
    [0.037, 0.104, 0.13],
  ];
  fabric(
    leg,
    k,
    thigh.map(([y, w, d, ...r]) => [y, w * q, d * q, ...r]),
    { phase: s * 3, s, n: 18 },
  );
  fabric(
    knee,
    k,
    [
      [-0.322, 0.061, 0.069],
      [-0.282, 0.095 * q, 0.096 * q, 0, 0.005, 0.007],
      [-0.253, 0.126 * q, 0.126 * q, 0, 0.022, -0.016],
      [-0.204, 0.105 * q, 0.113 * q, 0, 0.015, 0.01],
      [-0.181, 0.115 * q, 0.122 * q, 0, 0.014, 0.009],
      [-0.137, 0.113 * q, 0.12 * q, 0, 0.013, -0.015],
      [-0.064, 0.097 * q, 0.114 * q, 0, 0.013, 0.019],
      [0.012, 0.115 * q, 0.107 * q],
      [0.081, 0.087, 0.096],
    ],
    { phase: id, s, n: 16 },
  );
  const light = id === 0 || id === 3;
  for (let j = 0; j < 4; j++)
    rod(knee, id === 0 ? 0xeae6f1 : ink, 0, -0.307 - j * 0.023, 0, 0.076, 0.027, 0.084).rotation.z =
      -s * 0.086;
  sculpt(
    knee,
    light ? base : dark,
    [
      [-0.52, 0.087, 0.162, 0.061],
      [-0.466, 0.091, 0.166, 0.064],
      [-0.431, 0.087, 0.149, 0.046],
      [-0.394, 0.081, 0.093, 0.01],
      [-0.353, 0.079, 0.087, -0.007],
    ],
    18,
  );
  const rubber = light ? 0xe9e4e1 : ink;
  sculpt(
    knee,
    rubber,
    [
      [-0.539, 0.078, 0.159, 0.062],
      [-0.531, 0.094, 0.177, 0.063],
      [-0.502, 0.096, 0.178, 0.063],
      [-0.494, 0.094, 0.175, 0.061],
    ],
    18,
  );
  if (light) ball(knee, rubber, 0, -0.488, 0.187, 0.068, 0.032, 0.052);
  for (let j = 0; j < 4; j++) {
    const z = 0.116 + 0.021 * j,
      y = -0.389 - 0.015 * j;
    for (let side of [-1, 1]) {
      seg(
        rod(knee, light ? 0xdcd9eb : trim, 0, 0, 0),
        new V(side * 0.048, y, z - 0.019),
        new V(-side * 0.049, y - 0.019, z + 0.024),
        0.0057,
      );
    }
  }
}
function coatTails(body, id, s) {
  const [base, dark] = wardrobe[id];
  const panel = group(body, 0, 0.155, 0);
  const length = [0.86, 0.32, 0.235, 0.96, 0.59, 0.74][id];
  const rows = [];
  for (let j = 0; j < 9; j++) {
    const u = j / 8;
    rows.push([
      -0.012 - length * u,
      0.244 + u * 0.19,
      0.171 + u * 0.14,
      0,
      0.012 + 0.015 * u,
      -u * u * 0.071,
      -u * u * 0.057,
    ]);
  }
  fabric(panel, base, rows, {
    angle: (u, j) => 0.96 + u * 2.16 + j * 0.025 * (1 - 2 * u),
    s,
    phase: s * 0.73,
    n: 12,
    lining: dark,
    edge: dark,
    hem: true,
  });
  return panel;
}

// Open casting hand on the off arm. The knuckles and fingertips are modelled
// separately from the grip so they can extend while preparing a technique.
function castingHand(fore, id, tone) {
  const open = group(fore, 0, -0.274, 0);
  const skin = id === 1 ? ink : tone;
  sculpt(open, ink, [
    [-0.086, 0.054, 0.038],
    [-0.047, 0.061, 0.034],
    [0, 0.046, 0.041],
  ]);
  for (let i = 0; i < 4; i++) {
    const finger = group(open, (i - 1.5) * 0.026, -0.078, 0);
    finger.rotation.z = (i - 1.5) * 0.18;
    finger.rotation.x = id === 0 && i !== 0 ? -1.92 : -0.16;
    const len = [0.098, 0.11, 0.096, 0.074][i];
    sculpt(
      finger,
      skin,
      [
        [-len, 0.009, 0.01, 0.009],
        [-len * 0.76, 0.012, 0.011],
        [-len * 0.53, 0.012, 0.012],
        [-0.019, 0.014, 0.014],
        [0, 0.012, 0.013, 0.002],
      ],
      7,
    );
    ball(finger, skin, 0, -len, 0.01, 0.01, 0.011, 0.01);
    rod(finger, ink, 0, -0.011, 0, 0.014, 0.023, 0.015);
  }
  const thumb = group(open, -0.045, -0.026, 0.004);
  thumb.rotation.z = id === 0 ? -1.52 : -0.98;
  sculpt(
    thumb,
    skin,
    [
      [-0.083, 0.01, 0.011, 0.01],
      [-0.069, 0.014, 0.014, 0.01],
      [-0.039, 0.017, 0.016],
      [0, 0.021, 0.022],
    ],
    8,
  );
  return open;
}

function showcase(f, t) {
  const { id, body, head, weapon } = f;
  const breathe = sin(t * 2.1) * 0.014;
  const pitch = [0.17, 0.11, 0.09, 0.29, 0.19, 0.08][id];
  body.rotation.set(
    pitch + breathe,
    [-0.42, 0.19, -0.21, -0.62, -0.32, 0.32][id],
    [-0.042, 0.05, 0.013, -0.106, -0.05, 0.043][id],
  );
  head.rotation.set(
    -pitch * 0.41 + breathe,
    [0.36, -0.15, 0.16, 0.54, 0.26, -0.26][id] + 0.048 * sin(t * 0.85),
    -0.04,
  );
  const right = [
    [0.21, 0.25, 0.41],
    [0.344, 0.197, 0.445],
    [0.39, 0.274, 0.22],
    [0.236, 0.317, 0.441],
    [0.446, 0.394, 0.293],
    [0.42, 0.044, 0.185],
  ][id];
  reachHands(f, 1, new V(...right), new V(1, -1, -0.58));
  if (id === 1) reachHands(f, 0, new V(-0.303, 0.452, 0.29), new V(-1, -1, -0.6));
  if (id === 5) {
    reachHands(f, 0, new V(-0.428, 0.466, 0.414), new V(-0.55, -1, -0.6));
    f.kit.core.visible = true;
    f.kit.core.rotation.set(t * 3, t * 5, t * 4);
    f.kit.core.scale.setScalar((camera.aspect < 1 ? 0.39 : 0.58) + breathe * 2);
  }
  weapon.position.copy(hand(f, 1));
  if (id === 2) weapon.rotation.set(-0.54, 0.08, -0.31, 'YXZ');
  else if (id === 4) weapon.rotation.set(-1.366 + breathe, -0.18, 0.46, 'XYZ');
  else if (id !== 5) {
    const rise = [0.77, 0.74, 0, 0.37][id];
    const axis = new V(-1, rise + 2 * breathe, id === 1 ? 0.27 : -0.08).normalize();
    weapon.quaternion.setFromUnitVectors(up, axis);
  }
}
