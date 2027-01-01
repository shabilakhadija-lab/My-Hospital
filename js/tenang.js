'use strict';
/* ====== SUASANA TENANG: warna lembut menyeluruh + taman, kolam, gazebo, perbukitan ====== */
(function () {
/* pastel jernih: warna sedikit lebih hidup, tanpa selubung abu-abu (hanya saat tone mapping aktif) */
THREE.ShaderChunk.encodings_fragment += `
#ifdef TONE_MAPPING
{ float lm = dot(gl_FragColor.rgb, vec3(.299, .587, .114)); gl_FragColor.rgb = clamp(mix(vec3(lm), gl_FragColor.rgb, 1.2), 0., 1.); }
#endif`;
/* langit biru muda bersih; kabut didorong jauh agar tidak menutupi apa pun */
const st = W.setTime;
W.setTime = function (h) { st.call(this, h); const night = h < 5.8 || h > 18.8; if (!night) { const sky = new THREE.Color('#aedcff'); if (h > 16) sky.lerp(new THREE.Color('#ffd9c4'), Math.min(1, (h - 16) / 2)); this.scene.background.copy(sky); this.scene.fog.color.copy(sky); this.renderer.toneMappingExposure = .68; } this.scene.fog.near = 120; this.scene.fog.far = 320; };

/* taman di sisi timur, di luar jangkauan perluasan klinik */
const POND = { x: 27, z: 1, rx: 2.6, rz: 3.4 }, GZ = { x: 26.8, z: -6.5 };
const solids = W.solids;
W.solids = () => { const a = solids(); a.push([24.4, 29.6, -2.4, 4.4], [25.2, 28.4, -8.1, -4.9]); return a; };
const env = W.buildEnv;
W.buildEnv = function () { env.call(this);
  const S = new THREE.Group(), z1 = D.PLOTS[0].z1, rnd = (a, b) => a + Math.random() * (b - a), m = (c, r, o) => GFX.mat(c, Object.assign({ roughness: r === undefined ? .8 : r }, o));
  const put = (g, mat, x, y, z, cast) => { const q = new THREE.Mesh(g, mat); q.position.set(x, y, z); q.castShadow = cast !== false; q.receiveShadow = true; S.add(q); return q; };
  const ball = new THREE.SphereGeometry(1, 12, 9), disc = new THREE.CylinderGeometry(1, 1, 1, 36);
  const batu = m('#d9d4c8', .9), kayu = m('#d2a679', .6), krem = m('#fbf3e2', .8), daun = [m('#86cc72'), m('#b0e08a'), m('#63b977')], bunga = [m('#ffadc4'), m('#fff6e0'), m('#cdb4ff'), m('#ffd08a')];
  const ell = (mat, x, y, z, sx, sy, sz, cast) => put(ball, mat, x, y, z, cast).scale.set(sx, sy, sz);
  /* kolam: air tenang, tepi batu, teratai */
  put(disc, m('#7fd3e6', .08, { metalness: .35 }), POND.x, .02, POND.z, false).scale.set(POND.rx, .03, POND.rz);
  for (let i = 0; i < 38; i++) { const a = i / 38 * Math.PI * 2; ell(batu, POND.x + Math.cos(a) * POND.rx, .06, POND.z + Math.sin(a) * POND.rz, rnd(.2, .34), rnd(.1, .18), rnd(.2, .34)); }
  for (let i = 0; i < 11; i++) { const a = rnd(0, 6.28), r = rnd(.1, .75), x = POND.x + Math.cos(a) * POND.rx * r, z = POND.z + Math.sin(a) * POND.rz * r; put(disc, daun[i % 3], x, .045, z, false).scale.set(.2, .012, .2); if (i % 3 === 0) ell(bunga[i % 2], x, .1, z, .09, .06, .09); }
  /* gazebo */
  put(disc, krem, GZ.x, .08, GZ.z).scale.set(1.7, .16, 1.7);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; put(GFX.cyl(.07, .08, 2.2, 12), kayu, GZ.x + Math.cos(a) * 1.4, 1.25, GZ.z + Math.sin(a) * 1.4); }
  put(new THREE.ConeGeometry(2.1, .95, 24), m('#8fd6c4', .7), GZ.x, 2.82, GZ.z); ell(kayu, GZ.x, 3.35, GZ.z, .14, .14, .14); put(GFX.cyl(.55, .55, .08, 24), kayu, GZ.x, .62, GZ.z); put(GFX.cyl(.07, .07, .45, 12), kayu, GZ.x, .38, GZ.z);
  /* bangku taman & jalan batu */
  [[24.1, -.6], [24.1, 2.6]].forEach(([x, z]) => { for (let i = 0; i < 3; i++) put(GFX.rbox(.14, .05, 1.5, .02), kayu, x - .18 + i * .17, .46, z); put(GFX.rbox(.06, .42, 1.5, .02), kayu, x - .3, .75, z).rotation.z = .16; [-.6, .6].forEach(o => put(GFX.rbox(.42, .44, .08, .03), krem, x, .22, z + o)); });
  for (let z = -9; z < z1 + 1; z += .85) put(disc, krem, 23.3 + Math.sin(z) * .18, .012, z, false).scale.set(.34, .02, .34);
  /* hamparan bunga lembut */
  const bed = (x, z, n) => { for (let i = 0; i < n; i++) { const px = x + rnd(-.9, .9), pz = z + rnd(-.5, .5); ell(daun[i % 3], px, .1, pz, .17, .13, .17, false); ell(bunga[(i + (x | 0) + 60) % 4], px + rnd(-.08, .08), .24, pz + rnd(-.08, .08), .065, .05, .065, false); } };
  [[30, -2], [30, 4], [24, 6.4], [28, 7], [29.6, -8.6]].forEach(p => bed(p[0], p[1], 16)); for (let x = -11; x <= 20; x += 6.2) bed(x, -11.8, 12);
  /* pohon berbunga (kamboja) */
  const blossom = (x, z, i) => { put(GFX.cyl(.09, .17, 1.7, 10), kayu, x, .85, z); for (let k = 0; k < 16; k++) ell(k % 4 ? daun[k % 3] : bunga[i % 2], x + rnd(-.8, .8), rnd(1.7, 2.6), z + rnd(-.8, .8), rnd(.28, .5), rnd(.22, .38), rnd(.28, .5));
    for (let k = 0; k < 24; k++) ell(bunga[i % 2], x + rnd(-1, 1), rnd(1.9, 2.9), z + rnd(-1, 1), .09, .07, .09, false); };
  [[29.6, -4], [23.6, -9.8], [29.8, 6.2], [-13.6, 9.8], [-1.6, -11.4], [15, -11.6]].forEach((p, i) => blossom(p[0], p[1], i));
  /* lampu taman */
  [[23.9, -3.6], [23.9, 5.6], [30, 1]].forEach(([x, z]) => { put(GFX.cyl(.04, .06, 2.2, 10), m('#8d938f', .5), x, 1.1, z); ell(m('#fff0cf', .5, { emissive: C('#ffe2a6'), emissiveIntensity: .7 }), x, 2.3, z, .14, .16, .14); });
  /* perbukitan jauh */
  const bukit = [m('#9fd6a8', 1), m('#b2e0c4', 1), m('#c2e6e4', 1)];
  for (let i = 0; i < 16; i++) { const row = i % 3; ell(bukit[row], -70 + i * 11 + rnd(-4, 4), -1.5, -44 - row * 12 - rnd(0, 6), rnd(11, 19), rnd(4, 7) + row * 2, rnd(8, 12), false); }
  [-1, 1].forEach(s => { for (let i = 0; i < 5; i++) ell(bukit[i % 3], s < 0 ? -55 - rnd(0, 10) : 70 + rnd(0, 10), -1.5, -30 + i * 14, rnd(9, 13), rnd(4, 7), rnd(9, 14), false); });
  this.scene.add(W.merge(S)); };
})();
