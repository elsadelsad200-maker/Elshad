// Auxiliary rigs use the same toon lighting as the fighters. Clone the
// transforms per cast but share buffers, including the articulated jaw and toes.
function taper(parent, color, centres, radii, aspect = 1, n = 9) {
  const geo = new T.BufferGeometry(),
    pos = [],
    indices = [];
  const path = centres.map((p) => new V(...p));
  let axis;
  path.forEach((p, i) => {
    const tangent = path[Math.min(i + 1, path.length - 1)]
      .clone()
      .sub(path[Math.max(i - 1, 0)])
      .normalize();
    if (!axis) axis = Math.abs(tangent.x) < 0.9 ? new V(1, 0, 0) : new V(0, 0, 1);
    const normal = new V().crossVectors(tangent, axis).normalize();
    axis.crossVectors(normal, tangent).normalize();
    for (let j = 0; j < n; j++) {
      const a = (2 * pi * j) / n;
      const q = p
        .clone()
        .addScaledVector(axis, radii[i] * cos(a))
        .addScaledVector(normal, aspect * radii[i] * sin(a));
      pos.push(q.x, q.y, q.z);
      if (i) {
        const b = (i - 1) * n + j,
          c = (i - 1) * n + ((j + 1) % n);
        indices.push(b, c, b + n, b + n, c, c + n);
      }
    }
  });
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  mesh(parent, geo, color, 0, 0, 0);
}
function makeGuardian() {
  const rig = new T.Group(),
    ice = 0xb6d0fc,
    white = 0xf7fcff,
    blue = 0x365594,
    slate = 0x233963;
  taper(
    rig,
    ice,
    [
      [0, 1, -1.22],
      [0, 1, -0.94],
      [0, 1.05, -0.58],
      [0, 1.11, -0.18],
      [0, 1.13, 0.32],
      [0, 1.18, 0.69],
      [0, 1.4, 0.94],
    ],
    [0.02, 0.41, 0.39, 0.32, 0.49, 0.49, 0.15],
    1.12,
    18,
  );
  const tail = group(rig, 0, 1.15, -0.91);
  tail.name = 'plume';
  taper(
    tail,
    white,
    [
      [0, 0, 0],
      [0, -0.09, -0.44],
      [0.03, -0.31, -0.87],
      [0, -0.36, -1.27],
      [0, -0.26, -1.68],
    ],
    [0.109, 0.18, 0.24, 0.16, 0.004],
  );
  const skull = group(rig, 0, 1.52, 0.96);
  skull.name = 'skull';
  taper(
    skull,
    white,
    [
      [0, 0, -0.52],
      [0, 0, -0.19],
      [0, 0.02, 0.12],
      [0, 0.01, 0.32],
      [0, -0.076, 0.5],
      [0, -0.078, 0.83],
      [0, -0.075, 0.88],
    ],
    [0.26, 0.43, 0.416, 0.34, 0.187, 0.151, 0.02],
    0.94,
    16,
  );
  taper(
    skull,
    ink,
    [
      [0, -0.186, 0.35],
      [0, -0.206, 0.54],
      [0, -0.195, 0.81],
    ],
    [0.196, 0.167, 0.112],
    0.33,
  );
  ball(skull, ink, 0, -0.055, 0.831, 0.143, 0.093, 0.102);
  const jaw = group(skull, 0, -0.17, 0.304);
  jaw.name = 'bite';
  taper(
    jaw,
    white,
    [
      [0, -0.039, -0.15],
      [0, -0.091, 0.047],
      [0, -0.104, 0.362],
      [0, -0.094, 0.525],
      [0, -0.072, 0.543],
    ],
    [0.129, 0.181, 0.142, 0.093, 0.01],
    0.48,
  );
  ball(jaw, 0x462242, 0, -0.048, 0.241, 0.141, 0.047, 0.281);
  for (let s of [-1, 1]) {
    const ear = [
      [s * 0.202, 0.167, -0.12],
      [s * 0.294, 0.37, -0.23],
      [s * 0.447, 0.676, -0.398],
    ];
    taper(skull, ice, ear, [0.201, 0.139, 0.003], 0.67);
    taper(
      skull,
      slate,
      ear.map(([x, y, z]) => [x, y, z + 0.065]),
      [0.157, 0.098, 0.001],
      0.68,
    );
    const eye = group(skull, s * 0.242, 0.069, 0.353);
    eye.rotation.set(0, s * 0.74, s * 0.31, 'YXZ');
    ball(eye, 0x0b1741, 0, 0, 0, 0.176, 0.078, 0.047);
    ball(eye, '#0c9fff', 0, 0, 0.029, 0.141, 0.049, 0.029);
    ball(eye, '#ceffff', 0, 0, 0.05, 0.067, 0.034, 0.015);
    taper(
      skull,
      blue,
      [
        [s * 0.106, 0.118, 0.482],
        [s * 0.299, 0.149, 0.313],
        [s * 0.492, 0.294, 0.039],
      ],
      [0.018, 0.107, 0.002],
      0.53,
    );
    for (let i = 0; i < 5; i++) {
      const z = 0.431 + 0.077 * i;
      const len = i === 4 ? 0.194 : 0.088;
      taper(
        skull,
        white,
        [
          [s * (0.176 - 0.015 * i), -0.164, z],
          [s * (0.177 - 0.014 * i), -0.166 - len, z - 0.038],
        ],
        [0.036, 0.002],
      );
      taper(
        jaw,
        white,
        [
          [s * 0.111, -0.064, z - 0.326],
          [s * 0.116, 0.013, z - 0.321],
        ],
        [0.023, 0.003],
      );
    }
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 10; i++) {
        const y = 0.372 - i * 0.073,
          z = 0.107 - j * 0.289,
          len = 0.483 + 0.144 * sin(i * 13 + j * 3);
        const x = s * (0.25 + 0.076 * sin(i * 0.4) + j * 0.081);
        taper(
          skull,
          [white, ice, 0x6f90cb][j],
          [
            [x * 0.46, y * 0.73, z + 0.08],
            [x, y, z - 0.114],
            [x + s * 0.177, y + 0.11 * cos(i * 0.59) - 0.05, z - len],
          ],
          [0.109, 0.122, 0.001],
          0.72,
          6,
        );
      }
    for (const fore of [true, false]) {
      const paw = group(rig, s * 0.308, 0.993, fore ? 0.597 : -0.783);
      paw.name = (fore ? 'front' : 'rear') + s;
      const elbow = fore ? -0.082 : 0.14;
      taper(
        paw,
        ice,
        [
          [0, 0.267, 0],
          [0, 0.056, 0],
          [0, -0.357, elbow],
          [0, -0.521, elbow],
        ],
        [0.104, 0.19, 0.11, 0.095],
      );
      const shin = group(paw, 0, -0.467, elbow);
      taper(
        shin,
        white,
        [
          [0, 0.12, 0],
          [0, -0.22, -elbow],
          [0, -0.451, -elbow + 0.03],
        ],
        [0.104, 0.082, 0.097],
      );
      ball(shin, ice, 0, -0.439, -elbow + 0.102, 0.136, 0.092, 0.183);
      for (let i = -1; i <= 1; i++)
        taper(
          shin,
          0x1eaaff,
          [
            [i * 0.078, -0.442, -elbow + 0.18],
            [i * 0.076, -0.495, -elbow + 0.332],
          ],
          [0.051, 0.002],
        );
    }
  }
  boneBake(rig);
  return rig;
}
let guardian;
function wolf(g) {
  guardian ??= makeGuardian();
  g.add(guardian.clone());
  g.userData.head = g.getObjectByName('skull');
  g.userData.tail = g.getObjectByName('plume');
  g.userData.jaw = g.getObjectByName('bite');
  g.userData.legs = ['front1', 'front-1', 'rear-1', 'rear1'].map((k) => g.getObjectByName(k));
}
function animateWolf(g, phase, cast = false) {
  const { head, tail, jaw, legs } = g.userData;
  tail.rotation.y = sin(phase * 3) * 0.6;
  head.rotation.x = cast
    ? 0.06 - 0.19 * sin(pi * cl((phase - 0.34) * 1.27))
    : -0.09 + 0.143 * sin(phase * 4);
  jaw.rotation.x = cast ? 0.16 + 0.59 * cl((phase - 0.4) * 2) : 0.24 + 0.2 * sin(phase * 4);
  for (let i = 0; i < 4; i++) {
    const step = sin(phase * 5 + i * pi);
    legs[i].rotation.x = cast ? 0 : step * 0.58;
    legs[i].children[0].rotation.x = cast ? 0 : Math.max(0, -step) * 0.67;
  }
}
// Flow along +Z. A helical surface and broken whitecaps follow the hit front.
function oceanMaterial() {
  return new T.ShaderMaterial({
    uniforms: { clock: { value: 0 }, fade: { value: 1 } },
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `uniform float clock; varying vec2 st;varying float rim;
    void main(){
      st=uv;
      float a=uv.x*6.283;
      float w=uv.y;
      float v=a*6.-w*13.+clock*9.;
      float r=.14+1.31*pow(w,.81)+.22*sin(3.14*w);
      r*=1.+.113*sin(v)+.042*cos(13.*a-18.*w+clock*13.);
      r*=1.-.95*smoothstep(.88,1.,w);
      vec3 p=vec3(sin(a)*r,cos(a)*r,w);
      vec4 q=modelViewMatrix*vec4(p,1.);
      rim=1.-abs(dot(normalize(normalMatrix*vec3(sin(a),cos(a),0.)),normalize(-q.xyz)));
      gl_Position=projectionMatrix*q;
    }`,
    fragmentShader: `uniform float clock,fade;varying vec2 st;varying float rim;
    void main(){
      float a=st.x*6.283,w=st.y;
      float wave=6.*a-w*11.+clock*6.;
      float chop=sin(17.*a+w*23.-clock*12.)+.6*sin(27.*a-w*46.+clock*14.);
      float foam=sin(wave+.55*chop)+.19*chop+.35*rim+.14*sin(80.*a+73.*w);
      vec3 c=mix(vec3(.049,.19,.50),vec3(.12,.52,.98),smoothstep(-1.,.4,foam));
      c=mix(c,vec3(.51,.85,1.),smoothstep(.49,.63,foam));
      c=mix(c,vec3(.94,1.,1.),smoothstep(.87,.96,foam));
      gl_FragColor=vec4(c,fade*(.66+.28*rim));
    }`,
  });
}
const surge = new T.Mesh(new T.PlaneGeometry(1, 1, 56, 32), oceanMaterial());
surge.frustumCulled = false;
function oceanStream(container, spirit, position, time) {
  if (surge.parent !== container) container.add(surge);
  const source = spirit.userData.head.localToWorld(new V(0, -0.26, 0.87));
  surge.position.copy(source);
  surge.lookAt(position);
  surge.scale.z = source.distanceTo(position);
  surge.material.uniforms.clock.value = time;
  surge.material.uniforms.fade.value = cl((2 - time) * 3);
}

function makeTalon() {
  const rig = new T.Group(),
    shell = 0x201832,
    stone = 0x100e21,
    glow = '#9cff3e';
  const arm = group(rig);
  arm.name = 'tendril';
  taper(
    arm,
    stone,
    [
      [0, 0, 0],
      [0, 0, 0.25],
      [0, 0, 0.49],
      [0, 0, 0.88],
      [0, 0, 1],
    ],
    [0.091, 0.197, 0.247, 0.153, 0.216],
    1,
    13,
  );
  for (let j = 0; j < 8; j++) {
    const a = (j * pi) / 4;
    const pt = (r, z, angle = a) => [r * sin(angle), r * cos(angle), z];
    for (let k = 0; k < 5; k++) {
      const z = k * 0.158 + 0.09,
        r = 0.175 + 0.073 * sin((pi * k) / 4);
      taper(
        arm,
        k % 2 ? shell : 0x352841,
        [pt(0.11, z + 0.18), pt(r, z + 0.096), pt(r + 0.064, z - 0.044, a + 0.23)],
        [0.119, 0.085, 0.002],
        0.7,
        6,
      );
      taper(
        arm,
        glow,
        [
          pt(r + 0.046, z + 0.19),
          pt(r + 0.054, z + 0.118, a + 0.27),
          pt(r + 0.072, z + 0.012, a + 0.13),
        ],
        [0.002, 0.016, 0.002],
        0.74,
        5,
      );
    }
  }
  const palm = group(rig);
  palm.name = 'fist';
  taper(
    palm,
    shell,
    [
      [0, 0, -0.244],
      [0, 0, 0],
      [0, 0, 0.394],
      [0, 0, 0.647],
    ],
    [0.106, 0.33, 0.524, 0.342],
    0.54,
  );
  for (let i = 0; i < 5; i++) {
    const thumb = i === 4,
      x = thumb ? -0.384 : (i - 1.5) * 0.252;
    const digit = group(
      palm,
      x,
      thumb ? -0.127 : 0.036,
      thumb ? 0.157 : 0.49 - 0.04 * Math.abs(i - 1.5),
    );
    digit.name = 'finger' + i;
    digit.rotation.y = thumb ? -0.87 : x * 0.9;
    const length = [0.91, 1, 0.93, 0.78, 0.83][i];
    digit.scale.z = length;
    taper(
      digit,
      shell,
      [
        [0, 0, -0.115],
        [0, 0.09, 0.129],
        [0, 0.115, 0.44],
        [0, 0.026, 0.694],
      ],
      [0.093, 0.135, 0.095, 0.087],
    );
    taper(
      digit,
      0x0b0715,
      [
        [0, 0.039, 0.561],
        [0, 0.027, 0.71],
        [0, -0.157, 0.938],
        [0, -0.344, 1.039],
      ],
      [0.096, 0.116, 0.064, 0.001],
    );
    taper(
      digit,
      0x706080,
      [
        [0.063, 0.154, 0.46],
        [0.076, 0.075, 0.699],
        [0.036, -0.176, 0.954],
      ],
      [0.002, 0.021, 0.001],
    );
    taper(
      digit,
      glow,
      [
        [0, 0.145, -0.142],
        [0, 0.229, 0.148],
        [0.028, 0.202, 0.451],
      ],
      [0.004, 0.018, 0.001],
    );
  }
  boneBake(rig);
  return rig;
}
let talon;
function drawClaw(g, f, a, s) {
  if (!g.userData.talon) {
    talon ??= makeTalon();
    const rig = (g.userData.talon = talon.clone());
    g.add(rig);
    g.userData.arm = rig.getObjectByName('tendril');
    g.userData.palm = rig.getObjectByName('fist');
    g.userData.digits = Array.from({ length: 5 }, (_, i) => rig.getObjectByName('finger' + i));
  }
  const { arm, palm, digits } = g.userData;
  const from = f.arms[0][1].localToWorld(new V(0, -0.27, 0));
  const target = bodyPoint(a);
  arm.position.copy(from);
  arm.lookAt(target);
  const dist = from.distanceTo(target);
  const reach = Math.max(0, dist - 0.87) * cl(s);
  const volume = cl(s * 4, 0.02, 1) * (f.rage ? 1.26 : 1);
  arm.scale.set(volume, volume, Math.max(0.001, reach));
  palm.position.copy(from).lerp(target, reach / Math.max(0.001, dist));
  palm.quaternion.copy(arm.quaternion);
  palm.scale.setScalar(volume);
  for (let i = 0; i < 5; i++)
    digits[i].rotation.x = (i === 4 ? -1 : 1) * (0.72 * cl((s - 0.75) * 4) - 0.19);
}

// Thin turbulent ribbons hug the blade, with a tapered edge and gaps like
// splashed ink. Nothing here participates in collision or damage calculation.
function bladeAura(f) {
  const color = new T.Color(accentColor(f)),
    clock = { value: 0 },
    strength = { value: 0 };
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: { color: { value: color }, clock, strength },
    vertexShader: `uniform float clock,strength; varying vec2 st;
      void main(){
        st=uv;float y=uv.y;float a=uv.x*6.283;
        float curl=sin(y*38.-clock*12.+3.*a)+.4*sin(y*61.+clock*10.-a*5.);
        float width=.038+.11*strength*(curl*.26+.65);
        width*=smoothstep(0.,.09,y)*(1.-smoothstep(.86,1.,y));
        vec3 p=vec3(.137*y*y+cos(a)*width,.21+1.51*y,sin(a)*width);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `varying vec2 st;uniform float clock,strength;uniform vec3 color;
      void main(){
        float a=st.x*6.283;
        float r=sin(a*4.-st.y*21.+clock*5.)+.49*sin(a*7.+st.y*42.-clock*8.)+.23*cos(a*14.-st.y*60.);
        float ink=smoothstep(.54,1.21,r);
        gl_FragColor=vec4(mix(color,vec3(.91,1.,.87),ink*.76),strength*(.06+.82*ink));
        #include <colorspace_fragment>
      }`,
  });
  const geo = new T.PlaneGeometry(1, 1, 18, 54);
  geo.boundingSphere = new T.Sphere(new V(0, 0.96, 0), 1);
  const effect = add(f.weapon, new T.Mesh(geo, material));
  return (time, menu) => {
    effect.visible = !!(menu || f.rage || f.ult || f.hit || f.cast);
    strength.value = menu ? 0.69 : f.ult || f.rage ? 1 : 0.56;
    clock.value = time;
  };
}
