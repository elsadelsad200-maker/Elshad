// Cross sections [y, half-width, depth, forward offset, lateral offset].
function sculpt(g, color, rows, n = 12) {
  const geo = new T.BufferGeometry(),
    pos = [],
    faces = [];
  rows.forEach(([y, w, d, z = 0, x = 0], j) => {
    for (let i = 0; i < n; i++) {
      const a = (2 * pi * i) / n;
      pos.push(x + w * sin(a), y, z + d * cos(a));
      if (j) {
        const b = (j - 1) * n + i,
          c = (j - 1) * n + ((i + 1) % n);
        faces.push(b, c, b + n, b + n, c, c + n);
      }
    }
  });
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  return mesh(g, geo, color, 0, 0, 0);
}
const edgeUniform = { value: options.outline ? 1 : 0 };
const cel = new T.ShaderMaterial({
  vertexColors: true,
  uniforms: { outline: edgeUniform },
  vertexShader: `varying vec3 paint, norm, eye;
 void main(){
 paint=color;norm=normalMatrix*normal;
 vec4 pos=modelViewMatrix*vec4(position,1.);
 eye=-pos.xyz;gl_Position=projectionMatrix*pos;}`,
  fragmentShader: `varying vec3 paint,norm,eye;
 uniform float outline;
 void main(){
 vec3 n=normalize(norm);float l=dot(n,normalize(vec3(.43,.72,.55)));
 float v=max(dot(n,normalize(eye)),0.);
 float ink=1.-outline*(1.-smoothstep(.05,.16,v));
 vec3 c=paint*(l>.51?1.09:l>-.09?.635:.27)*vec3(.97,.99,1.06);
 c+=vec3(.17,.26,.45)*pow(1.-v,3.)*max(0.,n.y+n.x*.52);
 gl_FragColor=vec4(mix(vec3(.003,.004,.011),c,ink),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
});
// Bake the rigid pieces of each bone into one vertex-coloured surface.
function bake(g, mat = cel) {
  const p = [],
    n = [],
    colors = [],
    indices = [],
    v = new V(),
    normal = new T.Matrix3();
  for (let o of [...g.children]) {
    if (!o.isMesh || o.isInstancedMesh || o.material === cel || o.userData.dynamic) continue;
    o.updateMatrix();
    normal.getNormalMatrix(o.matrix);
    const geo = o.geometry,
      at = geo.attributes,
      offset = p.length / 3;
    for (let i = 0; i < at.position.count; i++) {
      v.fromBufferAttribute(at.position, i).applyMatrix4(o.matrix).toArray(p, p.length);
      v.fromBufferAttribute(at.normal, i).applyNormalMatrix(normal).toArray(n, n.length);
      const ao = o.userData.ambient?.[i] ?? 1;
      const color = o.material.color;
      colors.push(color.r * ao, color.g * ao, color.b * ao);
    }
    const count = geo.index?.count ?? at.position.count;
    for (let i = 0; i < count; i++) indices.push(offset + (geo.index ? geo.index.getX(i) : i));
    o.removeFromParent();
  }
  if (!p.length) return;
  const geo = new T.BufferGeometry();
  for (let [k, a] of [
    ['position', p],
    ['normal', n],
    ['color', colors],
  ])
    geo.setAttribute(k, new T.Float32BufferAttribute(a, 3));
  geo.setIndex(indices);
  g.add(new T.Mesh(geo, mat));
}
function boneBake(g) {
  for (let node of g.children) if (node.isGroup) boneBake(node);
  bake(g);
}

// Inverted hull on articulated surfaces. Offset before projecting so the
// stroke follows perspective and the same skinned part in every pose.
const silhouette = new T.ShaderMaterial({
  uniforms: { stroke: edgeUniform },
  side: T.BackSide,
  vertexShader: `uniform float stroke;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      vec3 n=normalize(normalMatrix*normal);
      p.xyz+=n*min(.0045,-p.z*.0024)*stroke;
      gl_Position=projectionMatrix*p;
    }`,
  fragmentShader: `uniform float stroke;void main(){
    if(stroke<.1)discard;
    gl_FragColor=vec4(.045,.031,.084,1.);
  }`,
});
function inkHull(parent, geo) {
  const o = add(parent, new T.Mesh(geo, silhouette));
  o.userData.dynamic = true;
  return o;
}
