'use strict';
/* ====== GAYA KLINIK MODERN: fasad putih-kayu, atap dinding gelap, portal "KLINIK", planter, lantai krem ====== */
(function () {
const m = (hex, o) => GFX.mat(hex, o);
/* lantai: keramik krem & parket kenari */
GFX.floorCanvas.keramik = (g, w, h) => { g.fillStyle = '#b9ad99'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = Math.random() * 8; g.fillStyle = `rgb(${226 + v},${215 + v},${196 + v})`; g.fillRect(i * w / 2 + 2, j * h / 2 + 2, w / 2 - 4, h / 2 - 4); }
  GFX.noise(g, w, h, 1400, .1, true); GFX.noise(g, w, h, 800, .18, false); };
GFX.floorCanvas.kayu = (g, w, h) => { const n = 6, ph = h / n; for (let j = 0; j < n; j++) { const off = (j * .37 % 1) * w; for (let s = 0; s < 2; s++) { const x0 = (off + s * w / 2) % w, v = Math.random() * 20 - 10;
  g.fillStyle = `rgb(${206 + v},${160 + v},${112 + v})`; g.fillRect(x0, j * ph, w / 2 - 1.5, ph - 1.5); g.fillRect(x0 - w, j * ph, w / 2 - 1.5, ph - 1.5);
  for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(45,25,10,${.08 + Math.random() * .16})`; const yy = j * ph + 2 + Math.random() * (ph - 5); g.beginPath(); g.moveTo(x0, yy); g.bezierCurveTo(x0 + w * .15, yy + 2, x0 + w * .3, yy - 2, x0 + w / 2 - 2, yy + 1); g.stroke(); } } } };

let M;
const mats = () => M || (M = {
  charcoal: m('#5f7a96', { roughness: .45, metalness: .35 }), base: m('#7890a8', { roughness: .8 }), wood: m('#d9a066', { roughness: .45, map: PM.wood.map }), white: m('#f3f1ec', { roughness: .55 }),
  leaf: m('#3f6f33', { roughness: .85 }), leaf2: m('#5a8a3e', { roughness: .85 }), teal: m('#1d6f80', { roughness: .45 }), glow: m('#ffd9a0', { emissive: C('#ffb45a'), emissiveIntensity: 1.1 }), seat: m('#5a6f88', { roughness: .35 }) });
const mk = (p, geo, mat, x, y, z) => { const q = new THREE.Mesh(geo, mat); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; p.add(q); return q; };
const box = (p, w, h, d, mat, x, y, z, r) => mk(p, GFX.rbox(w, h, d, r === undefined ? .012 : r), mat, x, y, z);
const signTex = (lines, w, h, bg, fg) => GFX.tex(GFX.canvas(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textBaseline = 'middle';
  if (!lines.length) return;
  const r = h * .12, cx = h * .52, cy = h * .5; [[0, -1], [0, 1], [-1, 0], [1, 0], [0, 0]].forEach(([a, b]) => { g.beginPath(); g.arc(cx + a * r * 1.5, cy + b * r * 1.5, r * 1.15, 0, 7); g.fill(); });
  g.fillStyle = bg; g.beginPath(); g.moveTo(cx, cy + r); g.bezierCurveTo(cx - r * 2, cy - r * .4, cx - r * .6, cy - r * 1.6, cx, cy - r * .5); g.bezierCurveTo(cx + r * .6, cy - r * 1.6, cx + r * 2, cy - r * .4, cx, cy + r); g.fill();
  g.fillStyle = fg; g.font = `bold ${h * .52}px Arial`; g.fillText(lines[0], h * 1.02, h * .54); }), 0, 0);
let signM, dirM;
const signs = () => { if (signM) return; signM = new THREE.MeshStandardMaterial({ map: signTex(['KLINIK'], 512, 176, '#f7f6f2', '#1d6f80'), roughness: .5 });
  dirM = new THREE.MeshStandardMaterial({ roughness: .5, map: GFX.tex(GFX.canvas(160, 320, (g, w, h) => { g.fillStyle = '#1d6f80'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 34px Arial'; g.fillText('KLINIK', 18, 48); g.fillRect(18, 62, 124, 3); g.font = '18px Arial'; ['Pendaftaran', 'Poli Umum', 'Tindakan', 'Apotek', 'Laboratorium'].forEach((t, i) => { g.fillText(t, 18, 100 + i * 42); g.fillText('›', 138, 100 + i * 42); }); }), 0, 0) }); };

/* semak bulat rapi dalam bak */
let bola;
const planter = (p, x0, x1, z, dir) => { const L = x1 - x0; if (L < .5) return; bola = bola || new THREE.SphereGeometry(1, 10, 8);
  box(p, L, .24, .24, M.base, (x0 + x1) / 2, .12, z, .025);
  const n = Math.max(1, Math.floor(L / .3)); for (let i = 0; i < n; i++) { const q = mk(p, bola, i % 3 ? M.leaf : M.leaf2, x0 + (i + .5) * L / n, .33, z); q.scale.set(.13, .12 + (i % 2) * .02, .12); } };

/* geometri gabungan dibuang saat dinding dibangun ulang (perluasan) */
const own = g => { g.traverse(o => { if (o.geometry) o.geometry.userData.own = 1; }); return g; };
const bw = W.buildWalls;
W.buildWalls = function () { bw.call(this); mats(); signs();
  const p = this.plot, w = p.x1 - p.x0 + 1, d = p.z1 - p.z0 + 1, t = .22, S = this.walls, G0 = this.wallGroup;
  const door = [D.DOORX - p.x0 - .3, D.DOORX - p.x0 + 1.3];
  /* hiasan dinding ikut turun bersama dindingnya: panel kayu & lampu dinding di sisi luar */
  const decor = (side, len, out, skip) => { const g = new THREE.Group(), z = out * (t / 2 + .025);
    for (let a = 0; a + 2 < len; a += 3) { const x = a + 2.55 + .45; if (x + .4 > len || (skip && x > skip[0] - .6 && x < skip[1] + .6)) continue;
      for (let i = 0; i < 6; i++) box(g, .09, 2.62, .05, M.wood, x - .3 + i * .12, 1.35, z);
      box(g, .1, .2, .08, M.charcoal, x, 1.75, z + out * .06); box(g, .07, .025, .06, M.glow, x, 1.63, z + out * .06); }
    /* plin gelap di kaki dinding */
    (skip ? [[0, skip[0]], [skip[1], len]] : [[0, len]]).forEach(([a, b]) => { if (b > a) box(g, b - a, .22, .05, M.charcoal, (a + b) / 2, .11, z); });
    side.add(own(W.merge(g))); };
  decor(S.s, w, 1, door); decor(S.n, w, -1); decor(S.w, d, 1); decor(S.e, d, -1);
  /* dinding dalam belakang: bilah kayu di antara jendela */
  const inner = new THREE.Group(); for (let a = 0; a + 2 < w; a += 3) { const x = a + 3; if (x + .4 > w) continue; for (let i = 0; i < 6; i++) box(inner, .08, 2.6, .04, M.wood, x - .3 + i * .12, 1.34, t / 2 + .02); }
  S.n.add(own(W.merge(inner)));
  /* benda tetap dikumpulkan lalu digabung agar ringan */
  const F0 = new THREE.Group(), H0 = new THREE.Group(); /* H0 = papan atas pintu */
  /* planter di luar: tetap, tidak ikut turun */
  const zs = p.z1 + 1 + t + .14;
  planter(F0, p.x0, p.x0 + door[0] - .35, zs); planter(F0, p.x0 + door[1] + .35, p.x1 + 1, zs);
  const side = (x) => { const g = new THREE.Group(); g.rotation.y = -Math.PI / 2; g.position.set(x, 0, p.z0); F0.add(g); planter(g, .3, d - .3, 0); };
  side(p.x0 - t - .14); side(p.x1 + 1 + t + .14);
  /* portal pintu masuk dengan papan KLINIK (selalu terlihat) */
  const pz = p.z1 + 1 + t + .02, xa = D.DOORX - .42, xb = D.DOORX + 1.42, cx = (xa + xb) / 2;
  [xa, xb].forEach(x => { box(F0, .18, 2.5, .2, M.wood, x, 1.25, pz); box(F0, .08, .18, .06, M.charcoal, x, 1.8, pz + .12); box(F0, .06, .025, .05, M.glow, x, 1.69, pz + .12); });
  box(H0, xb - xa + .3, .1, .4, M.charcoal, cx, 2.52, pz + .08);
  box(H0, 1.8, .62, .12, M.white, cx, 2.88, pz);
  [1, -1].forEach(s => { const q = mk(H0, new THREE.PlaneGeometry(1.72, .59), signM, cx, 2.88, pz + s * .064); q.rotation.y = s > 0 ? 0 : Math.PI; });
  box(F0, xb - xa + .3, .05, .5, M.base, cx, .025, pz + .2); box(F0, 1.0, .012, .34, M.charcoal, cx, .056, pz + .22);
  /* papan petunjuk di sudut depan kanan */
  const dx = p.x1 + 1.05, dz = p.z1 + 1 + t + .42; box(F0, .72, 1.7, .14, M.white, dx, .95, dz); const f = mk(F0, new THREE.PlaneGeometry(.64, 1.28), dirM, dx, 1.1, dz + .072); f.castShadow = false;
  G0.add(own(W.merge(F0))); this.header = own(W.merge(H0)); G0.add(this.header); };

/* papan atas pintu disembunyikan saat kamera dekat agar tidak menutupi pasien */
const uw = W.updateWalls;
W.updateWalls = function (dt) { uw.call(this, dt); if (this.header) this.header.visible = this.cam.dist > 14; };

/* warna bangunan: putih hangat dengan bingkai & atap dinding abu gelap */
const init = W.init;
W.init = function (cv) { init.call(this, cv); this.trimMat.color.copy(C('#5f7a96')); this.trimMat.roughness = .45; this.extMat.color.copy(C('#efece4')); };

/* kursi tunggu: dudukan hitam berangka logam; meja depan berbilah kayu */
['bench', 'chair'].forEach(k => { const f = MD[k]; MD[k] = (g, it) => { mats(); const old = PM.leather; PM.leather = M.seat; try { f(g, it); } finally { PM.leather = old; } }; });
const desk = MD.regDesk;
MD.regDesk = (g, it) => { desk(g, it); mats(); for (let i = 0; i < 23; i++) box(g, .045, .86, .035, M.wood, -.9 + i * .0818, .52, .425, .008); box(g, 1.92, .05, .05, M.white, 0, .97, .425); };
})();
