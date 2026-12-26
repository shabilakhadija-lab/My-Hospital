'use strict';
/* ====== LINGKUNGAN KAMPUNG: genteng merah, pagar, tiang listrik, gerobak ====== */
(function () {
const tex = (w, h, draw, rx, ry) => new THREE.MeshStandardMaterial({ map: GFX.tex(GFX.canvas(w, h, draw), rx, ry), roughness: .85 });
W.buildEnv = function () { const S = this.scene, z1 = D.PLOTS[0].z1;
  const M = c => GFX.mat(c, { roughness: .8 });
  const box = (p, w, h, d, m, x, y, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; p.add(q); return q; };
  const flat = (w, d, m, x, y, z) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); q.rotation.x = -Math.PI / 2; q.position.set(x, y, z); q.receiveShadow = true; S.add(q); return q; };
  const genteng = tex(128, 128, (g, w, h) => { g.fillStyle = '#b4492c'; g.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 9; i++) { const x = i * 16 - (j % 2) * 8, y = j * 16; g.fillStyle = `rgb(${165 + Math.random() * 40},${65 + Math.random() * 25},${40 + Math.random() * 15})`; g.beginPath(); g.moveTo(x + 1, y); g.lineTo(x + 15, y); g.lineTo(x + 15, y + 10); g.quadraticCurveTo(x + 8, y + 18, x + 1, y + 10); g.fill(); } }, 4, 3);
  const bata = tex(128, 128, (g, w, h) => { g.fillStyle = '#8d8176'; g.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 5; i++) { const v = Math.random() * 22; g.fillStyle = `rgb(${158 + v},${142 + v},${128 + v})`; g.fillRect(i * 32 - (j % 2) * 16 + 1, j * 16 + 1, 30, 14); } }, 60, 6);
  flat(400, 400, GFX.grass(), 0, -.012, 0);
  flat(90, 3.6, bata, 12, .004, z1 + 2.8);
  flat(120, 8.4, GFX.asphalt(), 12, .003, z1 + 9.2); flat(120, .2, GFX.roadMark(), 12, .009, z1 + 9.2);
  [z1 + 4.8, z1 + 13.6].forEach(z => box(S, 90, .16, .28, M('#d8d2c4'), 12, .06, z));
  /* atap pelana */
  const gable = (p, w, d, h, y) => { const sl = Math.hypot(d / 2 + .5, h), a = Math.atan2(h, d / 2 + .5);
    [-1, 1].forEach(s => { const r = box(p, w + 1, .16, sl, genteng, 0, y + h / 2, s * (d / 2 + .5) / 2); r.rotation.x = s * a; });
    box(p, w + 1.05, .2, .3, M('#8c3520'), 0, y + h + .05, 0);
    const sh = new THREE.Shape(); sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(0, h * .93); sh.closePath(); const gm = new THREE.MeshStandardMaterial({ color: C('#efe0b4'), roughness: .85, side: THREE.DoubleSide });
    [-1, 1].forEach(s => { const q = new THREE.Mesh(new THREE.ShapeGeometry(sh), gm); q.rotation.y = Math.PI / 2; q.position.set(s * w / 2, y, 0); p.add(q); }); };
  const house = (x, z, w, d, col, ry) => { const g = new THREE.Group(); box(g, w, 3, d, M(col), 0, 1.5, 0); gable(g, w, d, 1.7, 3);
    [-1, 1].forEach(s => { const f = s * (d / 2 + .02); [-w / 3, w / 3].forEach(wx => { box(g, 1.3, 1.1, .06, M('#7a4a2a'), wx, 1.6, f); box(g, 1.08, .9, .07, M('#8fc0d8'), wx, 1.6, f); box(g, .07, .9, .09, M('#7a4a2a'), wx, 1.6, f); }); box(g, 1, 2.1, .08, M('#8a5530'), 0, 1.05, f); });
    g.position.set(x, 0, z); g.rotation.y = ry || 0; S.add(g); };
  const cols = ['#f3e2a9', '#f1d2bd', '#cfe3cf', '#f5efe0', '#cfdfee'];
  [-12, -1, 10, 21, 32, 43].forEach((x, i) => house(x, z1 + 19, 8.5, 6, cols[i % 5]));
  [-8, 4, 16, 28, 40].forEach((x, i) => house(x, -17 - (i % 2) * 2, 8, 6, cols[(i + 2) % 5]));
  [-9, 1, 11].forEach((z, i) => { house(-18, z - 2, 7.5, 6, cols[i % 5], Math.PI / 2); house(34, z - 2, 7.5, 6, cols[(i + 3) % 5], Math.PI / 2); });
  /* pagar putih dengan celah gerbang */
  const white = M('#f6f3ea'), iron = M('#2e3238');
  for (let x = -10; x < 26; x += 2) { if (x + 2 > D.DOORX - 1 && x < D.DOORX + 2) continue; box(S, .24, 1, .24, white, x, .5, z1 + 4.2); box(S, 2, .28, .14, white, x + 1, .14, z1 + 4.2); box(S, 2, .05, .05, iron, x + 1, .82, z1 + 4.2); for (let k = .35; k < 2; k += .28) box(S, .04, .62, .04, iron, x + k, .58, z1 + 4.2); }
  /* tiang listrik & kabel di seberang jalan */
  const poles = [-16, -2, 12, 26, 40]; poles.forEach(x => { box(S, .18, 6, .18, M('#8b8478'), x, 3, z1 + 14.2); box(S, .1, .1, 1.2, iron, x, 5.7, z1 + 14.2); });
  [-.5, 0, .5].forEach(o => box(S, 56, .025, .025, iron, 12, 5.78, z1 + 14.2 + o));
  /* pohon & pot */
  const leaf = [M('#4f8f3e'), M('#63a548'), M('#3f7d37')];
  const tree = (x, z, s) => { box(S, .22 * s, 2 * s, .22 * s, M('#6d4a2f'), x, s, z); for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry((.85 - i * .1) * s, 1), leaf[i % 3]); f.position.set(x + Math.sin(i * 2) * .5 * s, (2.3 + i * .35) * s, z + Math.cos(i * 2) * .5 * s); f.castShadow = true; S.add(f); } };
  [-13, -5, 24.5, 28].forEach((x, i) => tree(x, z1 + 3.6, .8 + (i % 2) * .15));
  for (let i = 0; i < 10; i++) tree(-12 + i * 5.4, -11.5 - (i % 2), 1 + (i % 3) * .2);
  /* gerobak bakso */
  const cart = new THREE.Group(); box(cart, 1.7, .8, .8, M('#2f8f6a'), 0, .75, 0); box(cart, 1.7, .5, .8, M('#bfe0ea'), 0, 1.4, 0); box(cart, 2, .12, 1.1, M('#d9432f'), 0, 2.05, 0); [-.8, .8].forEach(x => { box(cart, .06, .9, .06, iron, x, 1.6, .38); box(cart, .5, .5, .1, iron, x * .75, .26, .45); }); cart.position.set(11.5, 0, z1 + 5.6); S.add(cart);
  /* motor parkir */
  const motor = (x, c) => { const g = new THREE.Group(); [-.55, .55].forEach(k => box(g, .42, .42, .12, iron, k, .22, 0)); box(g, 1, .32, .3, M(c), 0, .55, 0); box(g, .55, .12, .32, iron, -.22, .77, 0); box(g, .18, .6, .26, M(c), .48, .75, 0); box(g, .08, .08, .7, iron, .5, 1.08, 0); g.position.set(x, 0, z1 + 3.55); S.add(g); };
  motor(8, '#c23a2e'); motor(9.5, '#2d5fa8'); motor(-2.5, '#333333');
  /* papan nama */
  const sign = GFX.mat('#ffffff'), face = new THREE.MeshStandardMaterial({ map: GFX.sign('KLINIK SEHAT', 'dokter keluarga · BPJS'), roughness: .5 });
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.8, .9, .1), [sign, sign, sign, sign, face, sign]); board.position.set(D.DOORX + 3.4, 1.7, z1 + 4.2); S.add(board); this.signBoard = board; [-1.2, 1.2].forEach(x => box(S, .1, 1.4, .1, iron, D.DOORX + 3.4 + x, .7, z1 + 4.2));
  /* kendaraan lewat */
  const car = col => { const g = new THREE.Group(); box(g, 3.8, .65, 1.7, M(col), 0, .68, 0); box(g, 2, .6, 1.55, M('#24323f'), -.2, 1.3, 0); box(g, 1.9, .08, 1.5, M(col), -.2, 1.63, 0); [-1.2, 1.2].forEach(x => [-.82, .82].forEach(z => box(g, .62, .62, .24, iron, x, .36, z))); return g; };
  ['#c0392b', '#2d6fb7', '#e8e8e8', '#e0a82e'].forEach((c, i) => { const m = car(c), dir = i % 2 ? 1 : -1; m.position.set(-30 + i * 24, 0, z1 + 9.2 + dir * 2); m.rotation.y = dir > 0 ? 0 : Math.PI; S.add(m); this.cars.push({ m, dir, v: 3 + Math.random() * 3 }); }); };
/* cahaya sore hangat, dinding krem, kusen kayu */
const init = W.init;
W.init = function (cv) { init.call(this, cv); this.trimMat = this.trimMat.clone(); this.trimMat.color.copy(C('#8a5530')); this.extMat.color.copy(C('#f0dfa8')); this.buildPlot(); this.sun.color.set('#ffe6bd'); };
const st = W.setTime;
W.setTime = function (h) { st.call(this, h); if (h >= 5.8 && h <= 18.8) { this.sun.color.lerp(new THREE.Color('#ffd9a0'), .35); this.sun.intensity *= .72; this.hemi.intensity *= .68; this.renderer.toneMappingExposure = .86; } };
const bw = W.buildWalls;
W.buildWalls = function () { bw.call(this); const c = this.walls && this.walls.canopy; if (c && c.parent) c.parent.remove(c); };
})();
