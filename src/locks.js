// A lock is a sectioned, tapered volume swept down a curved centre line.
// Model all sides of the hairstyle, including the nape visible during combat.
const dyes = [
  [0x08091b, 0x141939, 0x233175, 0x5665b6],
  [0x26071c, 0x670c25, 0xc31d34, 0xff5754],
  [0x0a174e, 0x103fa2, 0x168dff, 0x8efbff],
  [0x080710, 0x14131d, 0x292934, 0x504b63],
  [0x56142a, 0xa32910, 0xf86409, 0xffb04e],
  [0x56222a, 0xb16219, 0xf6bc38, 0xffeda0],
];
function hairStyle(hair, id) {
  const colors = dyes[id].map((k) => new T.Color(k)),
    pos = [],
    shade = [],
    indices = [],
    far = [];
  const hairBase = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
  function vertex(p, c) {
    pos.push(p.x, p.y, p.z);
    shade.push(c.r, c.g, c.b);
  }
  function lock(points, width, light = 1, depth = 1, outward = front) {
    const curve = new T.CubicBezierCurve3(...points.map((p) => new V(...p).multiplyScalar(0.001)));
    const ridges = [-1, -0.91, -0.54, -0.43, -0.26, 0.1, 0.38, 0.79, 0.94, 1, 0.46, -0.46, -1];
    const height = [0, 0.14, 0.61, 0.68, 0.76, 1, 0.69, 0.32, 0.12, 0, -0.47, -0.47, 0];
    const steps = [0, 0.17, 0.31, 0.436, 0.48, 0.535, 0.68, 0.81, 0.92, 1];
    // The low-detail mesh samples the same silhouette and section colours
    // using six rows and six ridges. Omit only the tiny flyaway hairs.
    if (width > 6) {
      const base = pos.length / 3;
      const rings = [0, 2, 4, 6, 8, 9],
        sides = [0, 2, 5, 7, 9, 11, 12];
      for (let j = 1; j < rings.length; j++)
        for (let i = 1; i < sides.length; i++) {
          const a = base + rings[j - 1] * ridges.length;
          const b = base + rings[j] * ridges.length;
          const x = sides[i - 1],
            y = sides[i];
          far.push(a + x, a + y, b + x, a + y, b + y, b + x);
        }
    }
    let last;
    for (let j = 0; j < steps.length; j++) {
      const u = steps[j],
        center = curve.getPoint(u),
        tangent = curve.getTangent(u);
      const guide = outward.y > 0.6 ? new V(outward.x * u, 0.92, outward.z * u) : outward;
      const across = new V().crossVectors(tangent, guide).normalize();
      if (last && last.dot(across) < 0) across.negate();
      last = across;
      const normal = new V().crossVectors(across, tangent).normalize();
      const r = width * 0.001 * (0.64 + 0.59 * sin(pi * Math.pow(u, 0.78))) * (1 - u ** 1.8) + 0.00018;
      for (let i = 0; i < ridges.length; i++) {
        const offset = across
          .clone()
          .multiplyScalar(r * ridges[i])
          .addScaledVector(normal, r * height[i] * depth);
        const p = center.clone().add(offset);
        let c = i === 0 || i === 9 ? 0 : i > 9 ? 1 : i === 1 || i === 7 || i === 8 || j < 1 ? 1 : 2;
        if (i === 3 && j >= 1 && j < 8) c = 1;
        if (j === 4 && [2, 4].includes(i) && width > 13) c = 3;
        const mix = colors[c].clone().multiplyScalar(light * (1 - u * 0.36));
        if (i === 6 && j > 1) mix.lerp(colors[1], 0.51);
        vertex(p, mix);
        if (i && j) {
          const b = pos.length / 3 - 2 - ridges.length,
            n = b + ridges.length;
          indices.push(b, b + 1, n, b + 1, n + 1, n);
        }
      }
    }
  }
  const spiky = id === 2 || id === 1,
    short = id === 4,
    tied = id === 5;
  sculpt(
    hair,
    dyes[id][1],
    [
      [-0.139, 0.06, 0.066, -0.112],
      [-0.067, 0.178, 0.164, -0.062],
      [0.01, 0.188, 0.185, -0.032],
      [0.091, 0.204, 0.207, -0.019],
      [0.165, 0.174, 0.18, -0.014],
      [0.208, 0.113, 0.121, -0.019],
      [0.235, 0.012, 0.015, -0.025],
    ],
    24,
  );
  // Crown, side layers and the back fan lean in different directions.
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 19; i++) {
      const th = (i / 19 - 0.5) * 2 * pi + 0.14 * row;
      if (cos(th) > 0.52) continue;
      const s = sin(th),
        c = cos(th),
        jitter = sin(17 * i + row * 4 + id);
      const high = spiky ? 1 : short ? 0.42 : 0;
      const length = (tied ? 196 : 241) + 24 * jitter + high * 27;
      const h = 219 - row * 56,
        tip = h - 224 + high * 130 + 44 * jitter;
      const twist = (c < 0 ? 1 : 0.53) * (tied ? 30 : 45) * cos(5 * i + row);
      const point = (r, y, bias = 0) => [s * r + c * bias, y, c * r - 26 - s * bias];
      const end = point(length, tip, twist);
      if (tied) {
        end[0] *= 0.79;
        end[2] -= 69;
        end[1] -= 24;
      } else if (c < 0 && id === 0) end[2] -= 57;
      lock(
        [
          point(72, h),
          point(171, h + 26 + high * 34, twist * 0.3),
          point(213, h - 100 + high * 95, twist * 0.62),
          end,
        ],
        37 + 9 * jitter,
        0.65 + row * 0.08 + 0.17 * jitter,
        0.7,
        new V(s, 0.35, c),
      );
    }
  }
  // Swept crown, upward lightning crest and wild tufts.
  for (let i = -8; i <= 8; i++) {
    const s = i / 8,
      k = cos(i * 8 + id),
      x = s * (spiky ? 253 : 229);
    const rise = spiky ? (id === 2 ? 147 : 96) : short ? 45 : 5;
    const y = 210 - 116 * s * s + rise * (1 - 0.37 * s * s) + k * 36;
    const z = -75 + sin(i * 2) * 117;
    if (tied && i % 2) continue;
    lock(
      [
        [s * 57, 165, 0],
        [x * 0.47, 258, 37],
        [x * 0.81, 226 + rise * 0.65, z * 0.66],
        [x + 28 * k + (id === 2 ? 61 : 0), y, z - (tied ? 92 : 0)],
      ],
      31 + 11 * k,
      0.85 + 0.19 * k,
      0.8,
      new V(0.55 * s, 0.7, 1),
    );
  }
  // Front fringe. Each triplet is an offset, final height and half-width.
  const cuts = [
    [
      [-184, -91, 25],
      [-132, -44, 39],
      [-102, -72, 22],
      [-47, -8, 36],
      [-31, -83, 19],
      [12, -54, 29],
      [36, -11, 43],
      [94, -50, 20],
      [151, -72, 33],
      [173, -121, 19],
    ],
    [
      [-178, -107, 32],
      [-143, -30, 32],
      [-107, 13, 35],
      [-61, -37, 19],
      [-35, 20, 42],
      [19, -51, 18],
      [61, 16, 33],
      [127, -22, 36],
      [167, -78, 37],
    ],
    [
      [-180, -51, 24],
      [-135, -4, 26],
      [-85, 39, 45],
      [-37, -48, 20],
      [42, 55, 46],
      [96, 12, 36],
      [132, -17, 21],
      [187, -80, 35],
    ],
    [
      [-175, -103, 28],
      [-135, -65, 32],
      [-98, -65, 19],
      [-64, -36, 29],
      [-36, -96, 21],
      [3, -68, 32],
      [42, -45, 29],
      [96, -60, 24],
      [135, -63, 34],
      [181, -105, 27],
    ],
    [
      [-189, -82, 33],
      [-131, -41, 37],
      [-86, 15, 31],
      [-53, -42, 22],
      [-3, -26, 40],
      [33, -54, 21],
      [88, 14, 35],
      [127, -30, 43],
      [165, -87, 30],
    ],
    [
      [-176, -141, 23],
      [-155, -87, 36],
      [-115, -21, 27],
      [-55, 5, 46],
      [-28, -63, 24],
      [68, 4, 40],
      [120, -47, 26],
      [161, -121, 38],
      [196, -96, 17],
    ],
  ][id];
  for (const [i, [x, y, w]] of cuts.entries()) {
    const j = sin(13 * i + 3 * id),
      u = x / 190;
    const a = tied ? (u < 0 ? -30 : 17) : u * 56 + 27 * j;
    const b = tied ? x * 0.32 + u * 40 : x * 0.41 + 36 * j;
    const c = x * 0.86 + 24 * j;
    const z = 228 - u * u * 107;
    lock(
      [
        [a, 214 - 24 * u * u, 39],
        [b, 199, 208 - u * u * 36],
        [c, 47 + j * 24, z + 8],
        [x, y, z],
      ],
      w,
      0.94 + j * 0.17,
      0.52,
    );
    const slant = 17 + 9 * j;
    lock(
      [
        [a, 190, 87],
        [b + 8, 160, 218 - u * u * 39],
        [c + slant, 31, z + 23],
        [x + slant - 7, y + 13 * j, z + 5],
      ],
      6 + j * 3,
      0.66,
      0.61,
    );
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      let z = 93 - j * 28;
      lock(
        [
          [116 * s, 157, z],
          [196 * s, 146, z + 38],
          [201 * s, 10, z + 18],
          [s * (174 + 20 * sin(j + id)), (j < 3 ? -123 : -60) + sin(9 * j) * 36, z - 13],
        ],
        21 + sin(j) * 5,
        0.72,
        0.73,
        new V(s, 0.06, 0.4),
      );
    }
  }
  // Shorter overlapping locks break up the part, longer flyaways cut
  // across the fringe. Kaito's hair sweeps back, Kuro's falls forward.
  for (let i = 0; i < 34; i++) {
    const a = i * 2.39996,
      s = sin(a),
      c = cos(a),
      j = sin(i * 34 + id * 3);
    const top = spiky ? (id === 2 ? 155 : 103) : short ? 81 : 25;
    const point = (r, y, x = 0) => [s * r + x * c, y, c * r - x * s];
    const bend = 44 * j + (id === 0 ? -29 : 14);
    const end = point(tied ? 176 : 238 + j * 27, top + 89 + 63 * j, bend);
    if (c > 0.62) end[1] -= 53;
    if (tied) end[2] -= 71;
    if (spiky) {
      end[1] += id === 2 ? 95 : 58;
      end[0] += id === 2 ? 66 : -44;
      end[2] -= 52;
    }
    if (id === 0) end[2] -= 44;
    if (short) end[1] += 28;
    const surface = new V(s, 0.64, c);
    lock(
      [
        point(20, 212),
        point(115, 277 + top * 0.55, bend * 0.28),
        point(192, 176 + top * 0.8, bend * 0.6),
        end,
      ],
      22 + 6 * j,
      0.85 + j * 0.24,
      0.66,
      surface,
    );
    if (!tied && c < 0.6) {
      lock(
        [
          point(102, 180),
          point(181, 238 + top * 0.42),
          point(239, 97 + top * 0.58, bend),
          point(269 + 28 * j, 36 + top + 55 * j, bend + 49),
        ],
        13,
        0.71 + 0.21 * j,
        0.77,
        surface,
      );
    }
  }
  for (let s of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      const seed = sin(8 * j + 2.3 * id),
        xx = s * (89 + 14 * j);
      const tip = (tied ? 26 : spiky ? 6 : -37) + seed * 36 - (j > 4 ? 34 : 0);
      const z = 217 - (xx / 192) ** 2 * 86;
      lock(
        [
          [s * 32, 204, 62],
          [s * (101 + j * 5), 164, 188],
          [xx + s * (42 * seed), 29, z + 36],
          [xx + s * seed * 24, tip, z],
        ],
        j % 3 ? 9 : 21,
        0.69 + 0.19 * seed,
        0.49,
      );
    }
    for (let j = 0; j < (tied ? 2 : 7); j++) {
      const seed = sin(58 * j + id),
        xx = s * (11 + 21 * j);
      const z = 241 - (xx / 190) ** 2 * 104;
      lock(
        [
          [s * 67, 183, 75],
          [xx * 0.55 + s * 31, 133, 237 - 35 * (xx / 140) ** 2],
          [xx - s * 26 * seed, 46, z + 17],
          [xx + s * seed * 24, spiky ? seed * 51 : -51 + seed * 42, z],
        ],
        3 + seed * 1.1,
        0.42 + 0.26 * seed,
        0.67,
      );
    }
  }
  if (tied) {
    rod(hair, ink, 0, -0.047, -0.209, 0.074, 0.085, 0.074).rotation.x = pi / 2;
    for (let i = -5; i <= 5; i++) {
      const x = i * 23;
      lock(
        [
          [0, -57, -220],
          [x * 0.17, 65, -337],
          [x, -114, -356],
          [x * 0.8, -331 + sin(i * 4) * 65, -387 + cos(i) * 41],
        ],
        40,
        0.92,
        0.8,
        new V(0, 0, -1),
      );
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(shade, 3));
  geo.setIndex(indices);
  const low = new T.BufferGeometry();
  low.setAttribute('position', geo.attributes.position);
  low.setAttribute('color', geo.attributes.color);
  low.setIndex(far);
  const lod = add(hair, new T.LOD());
  lod.addLevel(new T.Mesh(geo, hairBase), 0);
  lod.addLevel(new T.Mesh(low, hairBase), 4.4, 0.1);
}
