// Coordinates in the face studio are thousandths of a local unit.
// Construct a continuous cheek, jaw and nose surface. Both eyelids follow it.
const faces = [
  // skin, warm shadow, iris, rim, eye height, jaw, lip corners
  ['#ffdfcd', '#cc8f8b', '#506ed7', '#b4faff', 1, 0.96, 0],
  ['#faccb4', '#bc6c64', '#ce1530', '#ff9659', 0.92, 1.08, 6],
  ['#ffdecb', '#d88b79', '#009dff', '#c0ffff', 1.07, 0.94, 3],
  ['#f3d1c4', '#b57773', '#239750', '#bbff7b', 0.76, 0.98, -2],
  ['#ffcca4', '#cc7350', '#ff6208', '#ffe252', 1.03, 1.09, -4],
  ['#ffdfc3', '#d68d70', '#db8104', '#fffd8d', 1, 0.97, 2],
];
function skinSample(id, x, y) {
  const [, , , , , jaw] = faces[id];
  const width =
    177 *
    Math.sqrt(cl(1 - (y / 203) ** 2)) *
    (y < -65 ? 1 - (1 - jaw) * cl((-y - 65) / 87) - 0.46 * cl((-y - 65) / 138) ** 1.65 : 1);
  const nose = cl((20 - y) / 97) * cl((y + 93) / 16);
  const z = 189 - 11 * cl(-y / 110) - 38 * cl((-y - 126) / 77) ** 1.5 - 184 * cl(y / 203) ** 3;
  return [
    width,
    z * Math.pow(cl(1 - (x / Math.max(width, 0.01)) ** 2), 0.36) +
      nose * cl(1 - Math.abs(x) / (11 + 10 * nose)) ** 1.5 * 37 +
      3.2 * Math.exp(-((y + 118) ** 2 + x * x * 0.09) / 270),
  ];
}

function inkMap(width, height, draw) {
  const sheet = document.createElement('canvas');
  sheet.width = width;
  sheet.height = height;
  const ctx = sheet.getContext('2d');
  ctx.lineCap = ctx.lineJoin = 'round';
  const fill = (paint, d) => {
    ctx.fillStyle = paint;
    ctx.fill(new Path2D(d));
  };
  const line = (paint, w, d) => {
    ctx.lineWidth = w;
    ctx.strokeStyle = paint;
    ctx.stroke(new Path2D(d));
  };
  draw(ctx, fill, line);
  const map = new T.CanvasTexture(sheet);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
function skinArt(id, strained = false) {
  const [base, shade, , , , , lip] = faces[id];
  return inkMap(512, 512, (c, fill, line) => {
    c.scale(1.28, 1.28);
    c.translate(200, 200);
    c.fillStyle = base;
    c.fillRect(-200, -200, 400, 400);
    // Cast shadow under the fringe, eye sockets, and a narrow plane on the cheek.
    c.save();
    c.globalAlpha = id === 3 ? 0.89 : 0.76;
    fill(
      shade,
      'M-200 -200H200V88L141 45 115 18 93 30 73 6 29 29 36 -14 4 21 -20 0 -44 18 -54 -3 -105 17 -148 18 -200 105Z',
    );
    c.restore();
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      fill('#873b4a3c', 'M21 31Q82 45 154 6Q127 59 68 55L44 47 58 49Z');
      fill('#bf434216', 'M36 49Q88 60 142 34L116 64 57 67Z');
      line('#592438a6', 1.3, 'M45 44Q83 55 115 37M118 43L130 35');
      line('#8e493d', 1, 'M62 54L73 56');
      for (let j = 0; j < 7; j++) line('#6f343f69', 0.85, `M${110 + j * 4} ${52 - j * 1.8}l-5 8`);
      fill('#78373d30', 'M169 0L200 0 189 151 63 186 113 131 137 112 134 99 157 77Z');
      c.restore();
    }
    fill('#c16d615e', 'M-12 6L-2 21 -2 73 12 82 -3 87 -16 79 -6 64Z');
    fill('#fffcde', 'M1 51L5 74 2 77 0 75Z');
    line('#54212d', 1.65, 'M-8 81L-2 85M7 85L12 83');
    fill('#7c33454d', 'M-18 134Q-1 139 18 133L4 141 -11 139Z');
    if (id === 0 || id === 3) {
      c.save();
      c.globalAlpha = 0.16;
      for (let s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        fill('#341d3c', 'M18 -69L7 63 27 19 39 55 40 22 79 7 117 24 160 -13 144 -76Z');
        for (let j = 0; j < 11; j++) line('#24102e', 1.2, `M${38 + 6 * j} 43l${13 - j / 2} 6`);
        c.restore();
      }
      c.restore();
    }
    if (strained) {
      c.save();
      if (id % 2 === 0) c.scale(-1, 1);
      fill('#702634', 'M99 47L87 73 85 72 83 86 78 89 67 132 71 99 69 97 80 78 81 69Z');
      line('#78303c', 1.3, 'M91 58L85 69M106 57L99 72M92 83L83 113M67 128L66 137');
      for (let i = 0; i < 12; i++) {
        const x = 95 + 20 * sin(i * 5.4),
          y = 87 + 25 * cos(i);
        line('#683444', 0.9, `M${x} ${y}l-1 1`);
      }
      c.restore();
      fill('#200f25', 'M-46 119 Q-23 103 19 110L46 119 41 125 Q10 121 -43 126Z');
      fill('#f3e7e5', 'M-38 119 Q-7 107 37 119L31 122 Q-9 118 -35 123Z');
      line('#b298aa', 1, 'M-26 117L-25 121M23 117L23 120');
      return;
    }
    const mouth = 116 - lip;
    fill('#271522', `M-41 ${mouth} Q-12 111 -3 114L10 113Q26 114 42 ${mouth}Q13 115 2 118L-10 116Z`);
    line('#421926', 1.5, `M-42 ${mouth}Q-19 113 -9 114M15 114Q32 114 42 ${mouth}`);
    line('#fff3ed', 2, 'M-9 126L4 126');
    if (id === 1 || id === 4) {
      for (const x of [97, 107]) line('#7a313a', 1.4, `M${x} 64l-8 15`);
    }
  });
}
function irisArt(id) {
  const [, , color, light] = faces[id];
  return inkMap(512, 256, (c, fill, line) => {
    c.scale(2.56, 2.56);
    const eye = 'M19 69C54 43 105 29 170 25Q153 71 102 76Q60 80 19 69Z';
    fill('#fff9f5', eye);
    c.save();
    c.clip(new Path2D(eye));
    function spot(x, y, w, h, k) {
      c.fillStyle = k;
      c.beginPath();
      c.ellipse(x, y, w, h, 0, 0, pi * 2);
      c.fill();
    }
    fill('#b2abbb', 'M0 0H200L162 48Q84 48 10 75Z');
    spot(91, 48, 31, 35, '#181025');
    const g = c.createLinearGradient(0, 25, 0, 79);
    g.addColorStop(0, '#130d23');
    g.addColorStop(0.49, color);
    g.addColorStop(1, light);
    spot(91, 48, 27, 31, g);
    for (let k = 0; k < 16; k++) {
      let a = 0.16 + (k * pi) / 17;
      line('#fffccb90', 1.2, `M${91 + 19 * cos(a)} ${48 + 22 * sin(a)}l${6 * cos(a)} ${6 * sin(a)}`);
    }
    spot(91, 47, 12, 19, '#180f26');
    spot(91, 44, 6, 14, '#0b0813');
    fill('#170e2559', 'M0 0H200V39L0 63Z');
    spot(77, 44, 7, 5, '#fff');
    spot(103, 63, 3, 3, 'white');
    line(light, 2, 'M82 71Q91 75 102 70');
    c.restore();
    fill('#130d19', 'M13 75 Q47 42 149 19L177 11 169 20 190 15 160 36 Q88 34 13 75Z');
    fill('#120e19', 'M159 30L174 26Q161 52 135 62Q154 45 159 30Z');
    line('#3e1d28', 2, 'M37 73Q94 87 134 64L148 55');
    line('#6e3740', 1.8, 'M37 46Q85 18 145 10M44 37L60 28');
    line('#191120', 2, 'M152 49L166 39');
  });
}
function portraitMesh(parent, pos, uv, indices, material, outline = false) {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const o = add(parent, new T.Mesh(geo, material));
  o.userData.dynamic = true;
  if (outline) inkHull(parent, geo);
  return o;
}
const faceMaterials = [];
function makeFace(head, id, eyes, brows, tone) {
  const [skin, eyePaint] = (faceMaterials[id] ??= [
    new T.ShaderMaterial({
      uniforms: { art: { value: skinArt(id) }, edge: edgeUniform },
      vertexShader: `varying vec3 n,v; varying vec2 st;
        void main(){st=uv;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;gl_Position=projectionMatrix*p;}`,
      fragmentShader: `uniform sampler2D art; uniform float edge;varying vec3 n,v;varying vec2 st;
        void main(){
          vec3 N=normalize(n);float d=dot(N,normalize(vec3(.56,.35,.76)));
          float dotEye=max(dot(N,normalize(v)),0.);
          vec3 c=texture2D(art,st).rgb;
          c*=mix(vec3(.60,.45,.55),vec3(1.,.993,.98),smoothstep(.13,.155,d));
          c+=vec3(.14,.105,.12)*pow(1.-dotEye,4.);
          gl_FragColor=vec4(c*(1.-edge*(1.-smoothstep(.02,.08,dotEye))),1.);
          #include <colorspace_fragment>
        }`,
    }),
    new T.MeshBasicMaterial({ map: irisArt(id), alphaTest: 0.35, side: T.DoubleSide }),
  ]);
  const pos = [],
    uv = [],
    idx = [];
  const rows = [
    -199.8, -199, -197, -191, -181, -165, -150, -135, -125, -118, -110, -97, -93, -86, -80, -77, -73,
    -65, -58, -48, -36, -26, -14, 0, 12, 28, 50, 76, 100, 124, 149, 171, 188, 198, 202.99,
  ];
  function join(faces, a, stride, flip) {
    if (flip) faces.push(a, a + stride, a + 1, a + 1, a + stride, a + stride + 1);
    else faces.push(a, a + 1, a + stride, a + 1, a + stride + 1, a + stride);
  }
  const count = 80;
  for (const [j, y] of rows.entries()) {
    const w = skinSample(id, 0, y)[0];
    for (let i = 0; i <= count; i++) {
      // Increase density around the bridge without raising the back-of-head cost.
      const t = (i / count - 0.5) * 2 * pi,
        a = t - 0.7 * sin(t);
      const x = w * sin(a);
      const z = cos(a) >= 0 ? skinSample(id, x, y)[1] : cos(a) * w * 1.08;
      pos.push(x * 0.001, y * 0.001, z * 0.001);
      uv.push(cos(a) >= 0 ? 0.5 + x / 400 : 0, 0.5 + y / 400);
      if (j && i) join(idx, pos.length / 3 - count - 3, count + 1, false);
    }
  }
  const face = portraitMesh(head, pos, uv, idx, skin, true);
  for (const side of [-1, 1]) {
    const ear = group(head, side * 0.17, -0.047, -0.006);
    ear.rotation.y = side * 0.57;
    ball(ear, tone, 0, 0, 0, 0.036, 0.054, 0.024);
    ball(ear, 0xbb7266, 0, 0.003, 0.013, 0.025, 0.039, 0.015);
    ball(ear, 0x5b3235, -side * 0.009, -0.005, 0.026, 0.009, 0.017, 0.006);
    const eye = group(head, side * 0.076, -0.025, 0);
    eyes.push(eye);
    const p = [],
      coords = [],
      tri = [];
    for (let j = 0; j <= 6; j++)
      for (let i = 0; i <= 18; i++) {
        const u = i / 18,
          v = j / 6,
          x = 15 + u * 131,
          y = -25 + (v - 0.5) * 74 * faces[id][4];
        p.push(side * (x - 76) * 0.001, (y + 25) * 0.001, skinSample(id, x, y)[1] * 0.001 + 0.005);
        coords.push(u, v);
        if (i && j) join(tri, p.length / 3 - 21, 19, side < 0);
      }
    portraitMesh(eye, p, coords, tri, eyePaint);
    const brow = group(head, 0.078 * side, 0.016, 0);
    brows.push(brow);
    const browPos = [],
      indices = [];
    for (let j = 0; j < 9; j++) {
      const u = j / 8,
        x = 23 + u * 116,
        y = 5 * sin(u * pi) - 6 * u,
        w = 6 * (1 - u ** 4) + 0.3;
      for (const sign of [-1, 1])
        browPos.push(
          side * (x - 78) * 0.001,
          (y + w * sign) * 0.001,
          0.006 + skinSample(id, x, 16 + y)[1] * 0.001,
        );
      if (j) join(indices, j * 2 - 2, 2, side > 0);
    }
    portraitMesh(
      brow,
      browPos,
      new Array(36).fill(0),
      indices,
      new T.MeshBasicMaterial({
        color: [0x151425, 0x54101d, 0x153a7a, 0x130e15, 0x6a2413, 0x6b410f][id],
        side: T.DoubleSide,
      }),
    );
  }
  return (hurt) => {
    if (hurt && !faceMaterials[id][2]) {
      const strained = skin.clone();
      strained.uniforms.art.value = skinArt(id, true);
      strained.uniforms.edge = edgeUniform;
      faceMaterials[id][2] = strained;
    }
    face.material = hurt ? faceMaterials[id][2] : skin;
  };
}
