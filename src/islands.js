// Kor Adaları. Keep the silhouettes and engraved bronze floor in two static batches.
function buildIslands(map) {
  const stone = group(map),
    light = group(map),
    drifters = group(map);
  const dark = 0x241f38,
    metal = 0x8c5347;
  const drum = new T.CylinderGeometry(1, 1, 1, 96);
  mesh(stone, drum, dark, 0, -0.65, 0, 13.65, 1.29, 13.65);
  mesh(light, drum, '#ff653b', 0, -3, 0, 60, 0.12, 60);
  for (const r of [2.8, 3, 6.7, 11.6, 12.8, 13.15]) {
    const line = mesh(light, new T.RingGeometry(r - 0.03, r + 0.03, 96), '#f89359', 0, 0.018, 0);
    line.rotation.x = -pi / 2;
  }
  for (let j = 0; j < 32; j++) {
    const a = (j * pi) / 16,
      band = group(stone),
      bronze = group(light);
    band.rotation.y = bronze.rotation.y = a;
    const slot = j % 4 === 0;
    for (let i = 0; i < 3; i++) {
      cube(band, i === 0 ? metal : 0x49303c, 0, 0.006, 4.8 + 3.1 * i, 0.033, 0.01, 3.04);
      cube(
        bronze,
        i === 0 ? '#ffd58c' : '#be6548',
        0,
        0.02,
        12.05 + i * 0.32,
        0.27 - i * 0.065,
        0.02,
        0.27 - i * 0.065,
      ).rotation.y = pi / 4;
    }
    cube(band, 0x49303c, 0, -0.26, 13.46, 2.53, 0.65, 0.75);
    if (j % 2 === 0) {
      const crest = group(bronze, 0, 0.023, 8.6);
      for (let x of [-1, 1]) {
        cube(crest, '#bc6446', x * 0.28, 0, 0, 0.055, 0.011, 1.23).rotation.y = x * 0.48;
        cube(crest, '#bc6446', x * 0.28, 0, 1.07, 0.055, 0.011, 1.23).rotation.y = -x * 0.48;
      }
    }
    if (slot) {
      const gate = group(band, 0, 0, 16);
      for (let x of [-1, 1]) {
        const column = group(gate, x * 1.55, 0, 0);
        column.rotation.z = x * 0.1;
        cube(column, 0x362238, 0, 1.95, 0, 0.67, 6, 0.73);
        for (let h of [0.45, 3.9, 4.8]) cube(column, metal, 0, h, 0, 0.8, 0.18, 0.87);
        mesh(column, oct, 0x42314b, 0, 5.24, 0, 0.52, 1, 0.52);
        cube(bronze, x > 0 ? '#ff9546' : '#ffe390', x * 1.55, 1.66, 15.59, 0.11, 3.75, 0.05).rotation.z =
          x * 0.1;
      }
      cube(gate, 0x352233, 0, 3.98, 0, 4.49, 0.35, 0.94);
      cube(bronze, '#ffb65c', 0, 3.92, 15.49, 4.65, 0.079, 0.09);
      mesh(bronze, oct, '#ffcb67', 0, 3.41, 15.45, 0.22, 0.54, 0.22);
    }
    const far = group(stone, Math.sin(a) * 35, -4, Math.cos(a) * 35);
    mesh(far, cone, 0x462539, 0, 0, 0, 5.2, 9 + Math.abs(12 * sin(a * 6)), 4.9).rotation.z = 0.27;
    const p = group(stone, 21 * sin(a + 0.097), -0.7 + sin(a * 7) * 1.16, 21 * cos(a + 0.097));
    const s = 0.7 + Math.abs(sin(j * 11.4)) * 1.6;
    mesh(p, cone, 0x29253e, 0, -1.46 * s, 0, s, 3.2 * s, s).rotation.z = pi;
    rod(p, 0x572739, 0, 0, 0, s, 0.31, s);
    if (j % 3) mesh(p, oct, 0x302038, 0, 1.24, 0, 0.64, 2.5, 0.58).rotation.z = sin(j) * 0.4;
    if (j % 2 === 0) {
      const shard = mesh(
        drifters,
        oct,
        '#ffa952',
        16 * sin(a + 0.2),
        0,
        16 * cos(a + 0.2),
        0.072,
        0.39,
        0.072,
      );
      shard.rotation.z = j * 0.83;
    }
  }
  flatten(stone);
  flatten(light, new T.MeshBasicMaterial({ vertexColors: true }));
  // A soft, tinted solar corona, independent of the arena fog.
  const disk = add(
    map,
    new T.Mesh(
      new T.PlaneGeometry(24, 24),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader:
          'varying vec2 p; void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec2 p;
    void main(){
      float r=length(p);
      float glow=exp(-6.5*abs(r-.46));
      vec3 c=mix(vec3(1.,.23,.05),vec3(1.,.89,.52),glow*glow);
      c=mix(vec3(.13,.027,.083),c,smoothstep(.428,.46,r));
      gl_FragColor=vec4(c,1.-smoothstep(.46,1.,r));
    }`,
      }),
    ),
    3.6,
    7.8,
    -30,
  );
  return (now) => {
    disk.lookAt(camera.position);
    drifters.rotation.y = 0.038 * now;
    drifters.children.forEach((o, i) => {
      o.position.y = 2.4 + sin(i * 4 + now) * 1.08;
    });
  };
}
