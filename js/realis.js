'use strict';
/* ====== GRAFIS REALISTIS: sudut membulat, tekstur PBR (normal+roughness), bayangan, bloom & anti-alias, detail lingkungan ====== */
(function () {
/* ---------- 1. geometri: kotak bersudut bulat dengan normal halus; silinder lebih bundar ---------- */
const rbGeo = (w, h, d, r, k) => {
  const n = 2 * k + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
  const half = [w / 2, h / 2, d / 2], v = [0, 0, 0], c = [0, 0, 0], e = [0, 0, 0];
  for (let i = 0; i < p.count; i++) {
    const src = [p.getX(i), p.getY(i), p.getZ(i)], face = [Math.abs(nor.getX(i)), Math.abs(nor.getY(i)), Math.abs(nor.getZ(i))];
    for (let a = 0; a < 3; a++) { const j = Math.round((src[a] + .5) * n), s = j <= k ? -1 : 1, t = (j <= k ? k - j : j - k - 1) / k;
      c[a] = s * (half[a] - r); v[a] = c[a] + s * r * Math.tan(t * Math.PI / 4); e[a] = v[a] - c[a]; }
    const l = Math.hypot(e[0], e[1], e[2]) || 1; for (let a = 0; a < 3; a++) e[a] /= l;
    const q = [c[0] + e[0] * r, c[1] + e[1] * r, c[2] + e[2] * r];
    p.setXYZ(i, q[0], q[1], q[2]); nor.setXYZ(i, e[0], e[1], e[2]);
    /* uv dalam meter agar serat tekstur tidak melar */
    uv.setXY(i, face[0] ? q[2] : q[0], face[1] ? q[2] : q[1]);
  }
  return g; };
GFX.rbox = (w, h, d, r) => {
  const m = Math.min(w, h, d); r = Math.max(r === undefined ? .02 : r, Math.min(.045, m * .3)); r = Math.max(.001, Math.min(r, m / 2 - 5e-4));
  const key = `rr${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}_${r.toFixed(4)}`;
  return GFX.geo[key] || (GFX.geo[key] = rbGeo(w, h, d, r, r > .03 ? 2 : 1)); };
GFX.cyl = (rt, rb, h, seg) => { seg = Math.max(seg || 20, Math.max(rt, rb) > .08 ? 24 : Math.max(rt, rb) > .03 ? 16 : 10); const k = `cy${rt}_${rb}_${h}_${seg}`; return GFX.geo[k] || (GFX.geo[k] = new THREE.CylinderGeometry(rt, rb, h, seg)); };

/* ---------- 2. tekstur PBR prosedural ---------- */
const lumOf = img => { const d = img.getContext('2d').getImageData(0, 0, img.width, img.height).data, a = new Float32Array(img.width * img.height);
  for (let i = 0; i < a.length; i++) a[i] = (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255; return a; };
const dataTex = (w, h, fill, like) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h); fill(im.data); g.putImageData(im, 0, 0);
  const t = GFX.tex(c, 0, 0, false); if (like) t.repeat.copy(like.repeat); return t; };
const normalFrom = (img, k, like) => { const w = img.width, h = img.height, a = lumOf(img), at = (x, y) => a[((y + h) % h) * w + (x + w) % w];
  return dataTex(w, h, d => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (at(x - 1, y) - at(x + 1, y)) * k, dy = (at(x, y + 1) - at(x, y - 1)) * k, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    d[i] = (dx / l * .5 + .5) * 255; d[i + 1] = (dy / l * .5 + .5) * 255; d[i + 2] = (1 / l * .5 + .5) * 255; d[i + 3] = 255; } }, like); };
/* bagian gelap (nat, goresan) lebih kasar daripada bagian terang */
const roughFrom = (img, base, vary, like) => { const w = img.width, h = img.height, a = lumOf(img); let avg = 0; a.forEach(v => avg += v); avg /= a.length;
  return dataTex(w, h, d => { for (let i = 0; i < a.length; i++) { const r = Math.max(.04, Math.min(1, base + (avg - a[i]) * vary)) * 255; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = r; d[i * 4 + 3] = 255; } }, like); };
const pbr = (m, img, o) => { m.bumpMap = null; m.normalMap = normalFrom(img, o.k, m.map); m.normalScale = new THREE.Vector2(o.s || 1, o.s || 1);
  if (o.rough !== undefined) { m.roughness = 1; m.roughnessMap = roughFrom(img, o.rough, o.vary || .8, m.map); }
  if (o.env !== undefined) m.envMapIntensity = o.env; m.needsUpdate = true; return m; };

const floor = GFX.floorMat;
GFX.floorMat = id => { const had = GFX.floorMats[id], m = floor(id); if (!had) { const o = { keramik: { k: 2.2, rough: .3, env: .75 }, kayu: { k: 2, rough: .42, env: 1 }, granit: { k: 1.6, rough: .28, env: 1 }, vinyl: { k: 1.2, rough: .4, env: 1 }, marmer: { k: .8, rough: .2, env: .85 } }[id]; if (o) pbr(m, m.map.image, o); if (id === 'keramik' || id === 'marmer') m.color.setScalar(.72); } return m; };
['grass', 'asphalt', 'paving'].forEach(n => { const f = GFX[n]; GFX[n] = () => { const m = f(); return pbr(m, m.map.image, n === 'grass' ? { k: 2.5 } : n === 'asphalt' ? { k: 3, rough: .82, vary: .9 } : { k: 2.5 }); }; });

const gores = GFX.canvas(256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { const x = Math.random() * w, y = Math.random() * h, l = 4 + Math.random() * 26; g.strokeStyle = Math.random() < .5 ? 'rgba(60,60,60,.5)' : 'rgba(190,190,190,.4)'; g.lineWidth = .6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (Math.random() - .5) * 3); g.stroke(); } });
const bintik = GFX.canvas(128, 128, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); GFX.noise(g, w, h, 1800, .5, true); GFX.noise(g, w, h, 1800, .5, false); });
const setRep = (t, r) => { t.repeat.set(r, r); return t; };
/* logam tergores */
PM.steel.roughness = 1; PM.steel.roughnessMap = setRep(roughFrom(gores, .24, .9), 2); PM.steel.normalMap = setRep(normalFrom(gores, .35), 2); PM.steel.envMapIntensity = 1.3;
/* serat kayu */
[PM.wood, PM.woodD].forEach(m => { if (!m.map) return; m.normalMap = normalFrom(m.map.image, 1.4, m.map); m.roughnessMap = roughFrom(m.map.image, .42, .7, m.map); m.roughness = 1; });
/* anyaman kain & kulit sintetis */
[PM.leather, PM.teal, PM.tealD, PM.gray].forEach(m => { m.bumpMap = null; m.normalMap = setRep(normalFrom(bintik, .9), 3); m.normalScale = new THREE.Vector2(.5, .5); });
/* cat mengilap: sedikit tekstur kulit jeruk */
[PM.white, PM.cream].forEach(m => { m.normalMap = setRep(normalFrom(bintik, .25), 2); m.envMapIntensity = .85; });

/* benda bercahaya (layar, lampu) ditandai lewat kanal alpha = 0, jadi bloom hanya mengenai mereka (tembok putih tidak) */
const glow = m => { if (m && !m.transparent) { m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.ZeroFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.ZeroFactor; } return m; };
const mat = GFX.mat;
GFX.mat = (hex, o) => { const m = mat(hex, o); if (o && o.emissive && (o.emissiveIntensity === undefined ? 1 : o.emissiveIntensity) >= .3) glow(m); return m; };
const screen = MD.screen; MD.screen = kind => glow(screen(kind));

/* ---------- 3. bayangan sentuh di bawah orang (ambient occlusion sederhana) ---------- */
const make = HUM.make;
HUM.make = o => { const h = make(o); const m = new THREE.Mesh(new THREE.PlaneGeometry(.75, .75), HUM._ao || (HUM._ao = new THREE.MeshBasicMaterial({ map: GFX.blob(), transparent: true, depthWrite: false, opacity: .8 })));
  m.geometry.userData.own = 1; m.rotation.x = -Math.PI / 2; m.position.y = .016; m.renderOrder = 1; m.raycast = () => {}; h.root.add(m); return h; };

/* ---------- 4. detail lingkungan ---------- */
const env = W.buildEnv;
W.buildEnv = function () { env.call(this);
  const S = new THREE.Group(), rnd = (a, b) => a + Math.random() * (b - a), z1 = D.PLOTS[0].z1;
  const put = (geo, mat, x, y, z) => { const q = new THREE.Mesh(geo, mat); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; S.add(q); return q; };
  const batuGeo = [0, 1, 2].map(() => { const g = new THREE.SphereGeometry(1, 12, 9), p = g.attributes.position, s = [rnd(1, 9), rnd(1, 9), rnd(1, 9)];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .18 * Math.sin(x * 4 + s[0]) * Math.sin(y * 5 + s[1]) + .12 * Math.sin(z * 7 + s[2]); p.setXYZ(i, x * k, y * k * .65, z * k); } g.computeVertexNormals(); return g; });
  const batu = GFX.mat('#8d8a83', { roughness: .9, normalMap: setRep(normalFrom(bintik, 2.5), 3) });
  const semak = ['#3f7f36', '#4f9440', '#6aa94a'].map(c => GFX.mat(c, { roughness: .85, normalMap: setRep(normalFrom(bintik, 5), 4) }));
  const bunga = ['#e8556b', '#f2c14e', '#ffffff', '#b07ad9'].map(c => GFX.mat(c, { roughness: .6 }));
  const bola = new THREE.SphereGeometry(1, 10, 8);
  const rumpun = (x, z) => { for (let i = 0; i < 4; i++) { const r = rnd(.18, .34); put(bola, semak[i % 3], x + rnd(-.3, .3), r * .7, z + rnd(-.2, .2)).scale.set(r, r * .85, r); }
    for (let i = 0; i < 7; i++) put(bola, bunga[(i + (x | 0) + 40) % 4], x + rnd(-.45, .45), rnd(.3, .5), z + rnd(-.25, .35)).scale.setScalar(.035); };
  const batuan = (x, z) => { for (let i = 0; i < 3; i++) { const r = i ? rnd(.08, .16) : rnd(.22, .36); put(batuGeo[i], batu, x + (i ? rnd(-.5, .5) : 0), r * .35, z + (i ? rnd(-.4, .4) : 0)).scale.setScalar(r).y = r; } };
  /* semua di luar jangkauan jalan & perluasan klinik */
  for (let x = -12; x <= 30; x += 3.5) { (Math.random() < .6 ? rumpun : batuan)(x + rnd(-.8, .8), -10.6); }
  for (let z = -8; z <= z1; z += 3.2) { batuan(-13.8, z); rumpun(26 + rnd(0, 2), z); }
  this.scene.add(W.merge(S)); };

/* debu halus melayang di dalam klinik */
const debu = () => { const N = 220, a = new Float32Array(N * 3), g = new THREE.BufferGeometry(); for (let i = 0; i < N; i++) { a[i * 3] = Math.random(); a[i * 3 + 1] = Math.random(); a[i * 3 + 2] = Math.random(); }
  g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  const dot = GFX.canvas(32, 32, c => { const r = c.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,245,220,1)'); r.addColorStop(1, 'rgba(255,245,220,0)'); c.fillStyle = r; c.fillRect(0, 0, 32, 32); });
  const p = new THREE.Points(g, new THREE.PointsMaterial({ map: GFX.tex(dot, 0, 0), size: .055, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending }));
  p.frustumCulled = false; p.renderOrder = 3; return p; };

/* ---------- 5. anti-alias + bloom ---------- */
const FX = W.fx = { on: true, w: 0, h: 0, msaa: 0, slow: 0, t: 0 };
const vs = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const pass = (fs, uni) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: 'precision highp float; varying vec2 v;\n' + fs, uniforms: uni, depthTest: false, depthWrite: false, toneMapped: false });
const init = () => { const r = W.renderer; FX.scene = new THREE.Scene(); FX.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); FX.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); FX.quad.frustumCulled = false; FX.scene.add(FX.quad);
  FX.msaa = r.capabilities.isWebGL2 ? 4 : 0;
  FX.bright = pass('uniform sampler2D t; uniform vec2 px; void main(){ vec3 s = vec3(0.); for(int i=0;i<2;i++) for(int j=0;j<2;j++){ vec4 c = texture2D(t, v + px*(vec2(float(i),float(j))*2.-1.)); s += c.rgb * (1. - c.a); } gl_FragColor = vec4(s*.25, 1.); }', { t: { value: null }, px: { value: new THREE.Vector2() } });
  FX.blur = pass('uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = texture2D(t, v).rgb*.227; c += (texture2D(t, v+d*1.385).rgb + texture2D(t, v-d*1.385).rgb)*.316; c += (texture2D(t, v+d*3.231).rgb + texture2D(t, v-d*3.231).rgb)*.070; gl_FragColor = vec4(c, 1.); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
  FX.out = pass(`uniform sampler2D t, b1, b2; uniform vec2 px; uniform float fxaa;
float L(vec3 c){ return dot(c, vec3(.299,.587,.114)); }
void main(){ vec3 m = texture2D(t, v).rgb;
  if (fxaa > .5) { float a = L(texture2D(t, v+px*vec2(-1.,-1.)).rgb), b = L(texture2D(t, v+px*vec2(1.,-1.)).rgb), c = L(texture2D(t, v+px*vec2(-1.,1.)).rgb), d = L(texture2D(t, v+px*vec2(1.,1.)).rgb), e = L(m);
    float lo = min(e, min(min(a,b), min(c,d))), hi = max(e, max(max(a,b), max(c,d)));
    vec2 dir = vec2(-((a+b)-(c+d)), (a+c)-(b+d)); float k = 1. / (min(abs(dir.x), abs(dir.y)) + max((a+b+c+d)*.03125, .0078)); dir = clamp(dir*k, -8., 8.) * px;
    vec3 x = .5*(texture2D(t, v+dir*(1./3.-.5)).rgb + texture2D(t, v+dir*(2./3.-.5)).rgb), y = x*.5 + .25*(texture2D(t, v-dir*.5).rgb + texture2D(t, v+dir*.5).rgb);
    m = (L(y) < lo || L(y) > hi) ? x : y; }
  m += texture2D(b1, v).rgb*.6 + texture2D(b2, v).rgb*.55;
  vec2 q = v - .5; m *= 1. - dot(q,q)*.22;
  gl_FragColor = vec4(m, 1.); }`, { t: { value: null }, b1: { value: null }, b2: { value: null }, px: { value: new THREE.Vector2() }, fxaa: { value: 0 } }); };
const target = (w, h, ms) => { const t = ms ? new THREE.WebGLMultisampleRenderTarget(w, h) : new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }); if (ms) t.samples = ms; t.texture.minFilter = t.texture.magFilter = THREE.LinearFilter; t.texture.generateMipmaps = false; return t; };
const resize = (w, h) => { if (FX.w === w && FX.h === h) return; [FX.main, FX.a1, FX.a2, FX.c1, FX.c2].forEach(t => t && t.dispose()); FX.w = w; FX.h = h;
  FX.main = target(w, h, FX.msaa); if (!FX.msaa) FX.main.depthBuffer = true; FX.main.texture.encoding = THREE.sRGBEncoding; /* warna sama persis dengan tanpa efek */
  FX.a1 = target(w >> 2 || 1, h >> 2 || 1); FX.a2 = target(w >> 2 || 1, h >> 2 || 1); FX.c1 = target(w >> 3 || 1, h >> 3 || 1); FX.c2 = target(w >> 3 || 1, h >> 3 || 1); };
const run = (mat, to) => { FX.quad.material = mat; W.renderer.setRenderTarget(to); W.renderer.render(FX.scene, FX.cam); };
const blur = (src, tmp, dst) => { const u = FX.blur.uniforms; u.t.value = src.texture; u.d.value.set(1 / tmp.width, 0); run(FX.blur, tmp); u.t.value = tmp.texture; u.d.value.set(0, 1 / tmp.height); run(FX.blur, dst); };

let dust, last = performance.now(), half = 0;
W.draw = function () { const r = this.renderer, now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now; FX.t += dt;
  /* bayangan lebih tajam saat kamera dekat */
  const want = Math.round(Math.max(14, Math.min(26, this.cam.dist * 1.05)));
  if (want !== half) { half = want; const s = this.sun.shadow.camera; s.left = s.bottom = -want; s.right = s.top = want; s.updateProjectionMatrix(); }
  if (!dust) this.scene.add(dust = debu());
  { const p = this.plot; dust.position.set(p.x0, .2 + Math.sin(FX.t * .25) * .12, p.z0); dust.scale.set(p.x1 - p.x0 + 1, 2.2, p.z1 - p.z0 + 1); dust.visible = this.quality > 0; dust.material.opacity = .4 + Math.sin(FX.t * .7) * .12; }
  if (!FX.on || this.quality <= 0) { r.setRenderTarget(null); r.render(this.scene, this.camera); return; }
  /* perangkat terlalu berat: matikan efek otomatis */
  FX.slow = dt > 1 / 22 ? FX.slow + dt : Math.max(0, FX.slow - dt * .5);
  if (FX.slow > 6 && FX.t > 12) { FX.on = false; if (typeof UI !== 'undefined') UI.toast('Efek cahaya dimatikan agar game tetap lancar.'); return; }
  try {
    if (!FX.out) init(); const s = r.getDrawingBufferSize(FX.v || (FX.v = new THREE.Vector2())); resize(s.x, s.y);
    r.setRenderTarget(FX.main); r.render(this.scene, this.camera);
    FX.bright.uniforms.t.value = FX.main.texture; FX.bright.uniforms.px.value.set(1 / s.x, 1 / s.y); run(FX.bright, FX.a1); blur(FX.a1, FX.a2, FX.a1);
    FX.blur.uniforms.t.value = FX.a1.texture; FX.blur.uniforms.d.value.set(1 / FX.c1.width, 0); run(FX.blur, FX.c1); blur(FX.c1, FX.c2, FX.c1);
    const u = FX.out.uniforms; u.t.value = FX.main.texture; u.b1.value = FX.a1.texture; u.b2.value = FX.c1.texture; u.px.value.set(1 / s.x, 1 / s.y); u.fxaa.value = FX.msaa ? 0 : 1; run(FX.out, null);
  } catch (e) { console.warn('fx', e); FX.on = false; r.setRenderTarget(null); r.render(this.scene, this.camera); } };
})();
