'use strict';
/* ====== DUNIA 3D: renderer, cahaya, kamera, lantai, dinding, lingkungan luar, pathfinding ====== */
const W = {
  GX0: -14, GZ0: -18, GW: 64, GD: 44, plotLevel: 0, plot: D.PLOTS[0], blk: null, floorMap: {}, parts: {},
  cam: { yaw: .35, pitch: .92, dist: 19, tx: 7, tz: 5, ty: 0 }, camT: { yaw: .35, pitch: .92, dist: 19, tx: 7, tz: 5 },
  wallColor: '#f4f4f0', quality: 2, time: 9, cars: [], wallVis: {}
};
W.init = function (canvas) {
  const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  GFX.aniso = Math.min(8, r.capabilities.getMaxAnisotropy());
  this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#bcd9ee'); this.scene.fog = new THREE.Fog('#bcd9ee', 60, 190);
  this.camera = new THREE.PerspectiveCamera(38, 1, .5, 400);
  try { this.scene.environment = GFX.env(r); } catch (e) { console.warn('env', e); }
  this.hemi = new THREE.HemisphereLight(0xdfeeff, 0x9a8a70, .55); this.scene.add(this.hemi);
  this.sun = new THREE.DirectionalLight(0xfff1dc, 2.4); this.sun.castShadow = true; this.scene.add(this.sun); this.scene.add(this.sun.target);
  const sc = this.sun.shadow.camera; sc.left = -22; sc.right = 22; sc.top = 22; sc.bottom = -22; sc.near = 5; sc.far = 160; this.sun.shadow.bias = -.0006; this.sun.shadow.normalBias = .03;
  this.lamps = []; for (let i = 0; i < 3; i++) { const l = new THREE.PointLight(0xffd9a0, 0, 16, 1.6); l.position.set(4 + i * 4, 2.4, 4); this.scene.add(l); this.lamps.push(l); }
  this.itemsGroup = new THREE.Group(); this.scene.add(this.itemsGroup);
  this.entGroup = new THREE.Group(); this.scene.add(this.entGroup);
  this.partGroup = new THREE.Group(); this.scene.add(this.partGroup);
  this.floorGroup = new THREE.Group(); this.scene.add(this.floorGroup);
  this.wallGroup = new THREE.Group(); this.scene.add(this.wallGroup);
  this.wallMat = new THREE.MeshStandardMaterial({ map: GFX.wallTex('#ffffff'), color: C(this.wallColor), roughness: .8 });
  this.extMat = new THREE.MeshStandardMaterial({ color: C('#e3dccd'), roughness: .85 });
  this.trimMat = GFX.mat('#ffffff', { roughness: .5 });
  this.blk = new Uint8Array(this.GW * this.GD);
  this.buildEnv(); this.buildPlot();
  this.raycaster = new THREE.Raycaster(); this.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  this.resize(); window.addEventListener('resize', () => this.resize()); this.setQuality(this.quality); this.setTime(9);
};
W.setQuality = function (q) { this.quality = q; const r = this.renderer;
  r.shadowMap.enabled = q > 0; this.sun.castShadow = q > 0; const sz = q >= 2 ? 2048 : 1024;
  if (this.sun.shadow.mapSize.x !== sz) { this.sun.shadow.mapSize.set(sz, sz); if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; } }
  this.pr = q >= 2 ? Math.min(window.devicePixelRatio || 1, 2) : q === 1 ? Math.min(window.devicePixelRatio || 1, 1.5) : 1; this.resize();
  this.scene.traverse(o => { if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.needsUpdate = true); } }); };
W.resize = function () { const w = window.innerWidth, h = window.innerHeight; this.renderer.setPixelRatio(this.pr || 1); this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.W = w; this.H = h; };

/* ---------- koordinat & grid ---------- */
W.idx = (x, z) => (z - W.GZ0) * W.GW + (x - W.GX0);
W.inGrid = (x, z) => x >= W.GX0 && x < W.GX0 + W.GW && z >= W.GZ0 && z < W.GZ0 + W.GD;
W.inPlot = (x, z) => x >= W.plot.x0 && x <= W.plot.x1 && z >= W.plot.z0 && z <= W.plot.z1;
W.isSide = (x, z) => (z === W.plot.z1 + 1 || z === W.plot.z1 + 2) && x >= -9 && x <= W.plot.x1 + 14;
/* benda padat di luar klinik (koordinat dunia x0,x1,z0,z1), relatif z1 = tepi depan klinik */
W.solids = () => { const z1 = D.PLOTS[0].z1, a = [[31, 38, -15, 14], [-10, 2, z1 + 4, z1 + 5], [5, 26, z1 + 4, z1 + 5], [11, 13, z1 + 5, z1 + 6]];
  [-13, -5, 24.5, 28].forEach(x => a.push([x - .2, x + .2, z1 + 3.4, z1 + 3.8])); [8, 9.5, -2.5].forEach(x => a.push([x - .5, x + .5, z1 + 3.3, z1 + 3.8])); return a; };
W.outOk = (x, z) => { if (x < -13 || x > 45 || z < -10 || z > D.PLOTS[0].z1 + 13) return false; const S = W._solids || (W._solids = W.solids()), cx = x + .5, cz = z + .5; return !S.some(r => cx >= r[0] && cx < r[1] && cz >= r[2] && cz < r[3]); };
W.walk = (x, z) => W.inGrid(x, z) && (W.inPlot(x, z) ? !W.blk[W.idx(x, z)] : W.outOk(x, z));
W.rotL = (lx, lz, w, d, r) => r === 0 ? [lx, lz] : r === 1 ? [d - lz, lx] : r === 2 ? [w - lx, d - lz] : [lz, w - lx];
W.rotV = (v, r) => r === 0 ? [v[0], v[1]] : r === 1 ? [-v[1], v[0]] : r === 2 ? [-v[0], -v[1]] : [v[1], -v[0]];
W.size = (def, r) => r % 2 ? [def.d, def.w] : [def.w, def.d];
W.cellsOf = (def, x, z, r) => { const [rw, rd] = W.size(def, r), a = [], blk = []; const fr = (def.free || []).map(f => { const p = W.rotL(f[0] + .5, f[1] + .5, def.w, def.d, r); return (x + Math.floor(p[0])) + ',' + (z + Math.floor(p[1])); });
  for (let i = 0; i < rw; i++) for (let j = 0; j < rd; j++) { a.push([x + i, z + j]); if (fr.indexOf((x + i) + ',' + (z + j)) < 0) blk.push([x + i, z + j]); } return { all: a, blk }; };
W.slotWorld = (def, x, z, r, s) => { const p = W.rotL(s.x, s.z, def.w, def.d, r), f = W.rotV(s.f, r); return { x: x + p[0], z: z + p[1], fx: f[0], fz: f[1], k: s.k, t: s.t }; };

/* ---------- pathfinding A* ---------- */
W.canMove = (x, z, nx, nz) => {
  if (W.inPlot(x, z) !== W.inPlot(nx, nz)) { if (!(x === nx && x === D.DOORX && Math.max(z, nz) === W.plot.z1 + 1)) return false; }
  if (x !== nx && z !== nz) return W.walk(nx, z) && W.walk(x, nz); return true; };
W.path = function (sx, sz, gx, gz) { /* sel integer, mengembalikan array sel [x,z] atau null */
  if (sx === gx && sz === gz) return [[gx, gz]];
  const GW = this.GW, key = (x, z) => this.idx(x, z), open = [[0, sx, sz]], g = new Map(), from = new Map(), closed = new Set(); g.set(key(sx, sz), 0);
  const dirs = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.41], [1, -1, 1.41], [-1, 1, 1.41], [-1, -1, 1.41]]; let it = 0;
  while (open.length && it++ < 9000) {
    let bi = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i; const [, cx, cz] = open.splice(bi, 1)[0]; const ck = key(cx, cz);
    if (closed.has(ck)) continue; closed.add(ck);
    if (cx === gx && cz === gz) { const p = [[cx, cz]]; let k = ck; while (from.has(k)) { const f = from.get(k); p.push([f[0], f[1]]); k = key(f[0], f[1]); } return p.reverse(); }
    for (const [dx, dz, c] of dirs) { const nx = cx + dx, nz = cz + dz; if (!this.inGrid(nx, nz)) continue; const nk = key(nx, nz); if (closed.has(nk)) continue;
      if (!(nx === gx && nz === gz) && !this.walk(nx, nz)) continue; if (!this.canMove(cx, cz, nx, nz)) continue;
      const ng = g.get(ck) + c; if (g.has(nk) && g.get(nk) <= ng) continue; g.set(nk, ng); from.set(nk, [cx, cz]);
      open.push([ng + Math.hypot(gx - nx, gz - nz) * 1.05, nx, nz]); }
  } return null; };
W.nearestWalk = function (x, z, rad) { rad = rad || 4; if (this.walk(x, z)) return [x, z]; const side = this.inPlot(x, z); for (const same of [true, false]) for (let r = 1; r <= rad; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; if (same && this.inPlot(x + i, z + j) !== side) continue; if (this.walk(x + i, z + j)) return [x + i, z + j]; } return null; };

/* ---------- kamera ---------- */
W.camUpdate = function (dt) { const c = this.cam, t = this.camT, k = 1 - Math.exp(-10 * dt);
  c.yaw += (t.yaw - c.yaw) * k; c.pitch += (t.pitch - c.pitch) * k; c.dist += (t.dist - c.dist) * k; c.tx += (t.tx - c.tx) * k; c.tz += (t.tz - c.tz) * k;
  const cp = Math.cos(c.pitch); this.camera.position.set(c.tx + Math.sin(c.yaw) * cp * c.dist, Math.sin(c.pitch) * c.dist, c.tz + Math.cos(c.yaw) * cp * c.dist);
  this.camera.lookAt(c.tx, .6, c.tz); this.camera.updateMatrixWorld(); };
W.camSnap = function () { const c = this.cam, t = this.camT; c.yaw = t.yaw; c.pitch = t.pitch; c.dist = t.dist; c.tx = t.tx; c.tz = t.tz; this.camUpdate(0); };
/* hentikan sisa animasi kamera saat jari mulai memegang layar */
W.camStop = function () { const c = this.cam, t = this.camT; t.yaw = c.yaw; t.pitch = c.pitch; t.dist = c.dist; t.tx = c.tx; t.tz = c.tz; };
W.pan = function (dx, dy) { const t = this.camT, k = this.cam.dist * .0021, cy = Math.cos(t.yaw), sy = Math.sin(t.yaw);
  t.tx += -cy * dx * k - sy * dy * k; t.tz += sy * dx * k - cy * dy * k; this.clampCam(); };
W.clampCam = function () { const t = this.camT, p = this.plot; const d = typeof G !== 'undefined' && G.doc; t.tx = Math.max(Math.min(p.x0 - 3, d ? d.x : 0), Math.min(Math.max(p.x1 + 4, d ? d.x : 0), t.tx)); t.tz = Math.max(Math.min(p.z0 - 3, d ? d.z : 0), Math.min(Math.max(p.z1 + 6, d ? d.z : 0), t.tz)); t.dist = Math.max(7, Math.min(36, t.dist)); t.pitch = Math.max(.5, Math.min(1.3, t.pitch)); };
W.groundAt = function (cx, cy) { const v = new THREE.Vector2(cx / this.W * 2 - 1, -(cy / this.H) * 2 + 1); this.raycaster.setFromCamera(v, this.camera); const p = new THREE.Vector3();
  return this.raycaster.ray.intersectPlane(this.plane, p) ? p : null; };
W.toScreen = function (x, y, z) { const v = new THREE.Vector3(x, y, z).project(this.camera); return { x: (v.x * .5 + .5) * this.W, y: (-v.y * .5 + .5) * this.H, vis: v.z < 1 && v.z > -1 }; };

/* ---------- waktu & cahaya ---------- */
W.setTime = function (h) { this.time = h; const lerp = THREE.MathUtils.lerp;
  const day = Math.max(0, Math.min(1, (h - 5.5) / 13)), el = Math.sin(day * Math.PI), tw = Math.pow(1 - el, 2.2);
  const sunCol = new THREE.Color().setRGB(1, lerp(.97, .62, tw), lerp(.9, .38, tw)), sky = new THREE.Color('#bcd9ee').lerp(new THREE.Color('#f2b894'), tw * .8);
  const night = h < 5.8 || h > 18.8; if (night) sky.set('#1a2440');
  const inten = night ? .12 : Math.max(.25, el) * 2.1; this.sun.color.copy(sunCol); this.sun.intensity = inten;
  const az = (day - .5) * 2.2; const ax = Math.sin(az) * 45, ay = Math.max(8, 60 * Math.max(.2, el)), az2 = -Math.cos(az) * 20 + 20;
  const t = this.cam; this.sun.position.set(t.tx + ax, ay, t.tz + az2 - 10); this.sun.target.position.set(t.tx, 0, t.tz);
  this.hemi.intensity = night ? .22 : .45 + .25 * el; this.hemi.color.set(night ? '#4a5a8a' : '#dff0ff'); this.scene.background.copy(sky); this.scene.fog.color.copy(sky);
  this.renderer.toneMappingExposure = night ? .8 : 1.05;
  const lampI = night ? 1.4 : Math.max(0, .35 - el * .3); this.lamps.forEach(l => l.intensity = lampI * 6); };
W.placeLamps = function () { const p = this.plot, n = this.lamps.length; this.lamps.forEach((l, i) => l.position.set(p.x0 + (p.x1 - p.x0 + 1) * (i + .5) / n, 2.5, (p.z0 + p.z1 + 1) / 2)); };

/* ---------- lantai ---------- */
W.floorAt = (x, z) => W.floorMap[x + ',' + z] || 'keramik';
W.buildFloors = function () { const g = this.floorGroup; while (g.children.length) { const c = g.children.pop(); if (c.dispose) c.dispose(); }
  const by = {}; const p = this.plot; for (let x = p.x0; x <= p.x1; x++) for (let z = p.z0; z <= p.z1; z++) { const f = this.floorAt(x, z); (by[f] = by[f] || []).push([x, z]); }
  const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2); const m4 = new THREE.Matrix4();
  for (const f in by) { const im = new THREE.InstancedMesh(geo, GFX.floorMat(f), by[f].length); by[f].forEach((c, i) => { m4.makeTranslation(c[0] + .5, .002, c[1] + .5); im.setMatrixAt(i, m4); }); im.receiveShadow = true; im.frustumCulled = false; im.instanceMatrix.needsUpdate = true; g.add(im); }
  /* lantai bawah dinding (alas) */ };

/* ---------- dinding keliling ---------- */
W.buildWalls = function () { const g = this.wallGroup; g.traverse(o => { if (o.geometry && o.geometry.userData.own) o.geometry.dispose(); }); while (g.children.length) g.remove(g.children[0]);
  const p = this.plot, t = .22, sides = {}; this.walls = sides;
  const mk = (len, inSign, opens, door) => { const grp = new THREE.Group(); const mats = [this.extMat, this.extMat, this.trimMat, this.extMat, this.extMat, this.extMat]; mats[inSign > 0 ? 4 : 5] = this.wallMat;
    const box = (a, b, y0, y1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(b - a, y1 - y0, t), mats); m.geometry.userData.own = 1; m.position.set((a + b) / 2, (y0 + y1) / 2, 0); m.castShadow = m.receiveShadow = true; grp.add(m); return m; };
    const wins = []; for (let a = 0; a + 2 < len; a += 3) wins.push([a + .45, Math.min(a + 2.55, len - .3)]);
    const ok = wins.filter(w => !door || (w[1] < door[0] - .3 || w[0] > door[1] + .3)); const hole = ok.slice(); if (door) hole.push(door); hole.sort((x, y) => x[0] - y[0]);
    let cur = 0; hole.forEach(h => { if (h[0] > cur + .01) box(cur, h[0], 0, 2.8); cur = h[1]; }); if (cur < len - .01) box(cur, len, 0, 2.8);
    ok.forEach(w => { box(w[0], w[1], 0, .92); box(w[0], w[1], 2.15, 2.8); const gl = new THREE.Mesh(new THREE.BoxGeometry(w[1] - w[0], 1.23, .04), PM.glass); gl.position.set((w[0] + w[1]) / 2, 1.535, 0); gl.renderOrder = 2; grp.add(gl);
      const sl = new THREE.Mesh(new THREE.BoxGeometry(w[1] - w[0] + .1, .05, t + .1), this.trimMat); sl.position.set((w[0] + w[1]) / 2, .94, 0); sl.castShadow = true; grp.add(sl);
      const mu = new THREE.Mesh(new THREE.BoxGeometry(.05, 1.23, .06), PM.steel); mu.position.set((w[0] + w[1]) / 2, 1.535, 0); grp.add(mu); });
    if (door) { box(door[0], door[1], 2.15, 2.8); [door[0], door[1]].forEach(x => { const j = new THREE.Mesh(new THREE.BoxGeometry(.1, 2.15, t + .06), this.trimMat); j.position.set(x, 1.075, 0); j.castShadow = true; grp.add(j); });
      const gd = new THREE.Mesh(new THREE.BoxGeometry(door[1] - door[0] - .1, 2.1, .04), PM.glass); gd.position.set((door[0] + door[1]) / 2, 1.05, 0); grp.add(gd); gd.visible = false; }
    return grp; };
  const lenX = p.x1 - p.x0 + 1, lenZ = p.z1 - p.z0 + 1;
  const n = mk(lenX, 1), s = mk(lenX, -1, null, [D.DOORX - p.x0 - .3, D.DOORX - p.x0 + 1.3]), w = mk(lenZ, -1), e = mk(lenZ, 1);
  n.position.set(p.x0, 0, p.z0 - t / 2); s.position.set(p.x0, 0, p.z1 + 1 + t / 2);
  w.rotation.y = -Math.PI / 2; w.position.set(p.x0 - t / 2, 0, p.z0); e.rotation.y = -Math.PI / 2; e.position.set(p.x1 + 1 + t / 2, 0, p.z0);
  sides.n = n; sides.s = s; sides.w = w; sides.e = e; for (const k in sides) g.add(sides[k]);
  /* sudut */
  [[p.x0 - t / 2, p.z0 - t / 2], [p.x1 + 1 + t / 2, p.z0 - t / 2], [p.x0 - t / 2, p.z1 + 1 + t / 2], [p.x1 + 1 + t / 2, p.z1 + 1 + t / 2]].forEach(c => { const m = new THREE.Mesh(new THREE.BoxGeometry(t, 2.8, t), this.extMat); m.position.set(c[0], 1.4, c[1]); m.castShadow = true; g.add(m); });
  /* alas luar (trotoar sudah ada); atap kanopi pintu depan */
  const can = new THREE.Mesh(GFX.rbox(3.2, .14, 1.4, .04), GFX.mat('#2f9e94', { roughness: .4 })); can.position.set(D.DOORX + .5, 2.95, p.z1 + 1.7); can.castShadow = true; g.add(can); sides.canopy = can; };
W.updateWalls = function (dt) { if (!this.walls) return; const p = this.plot, cx = (p.x0 + p.x1 + 1) / 2, cz = (p.z0 + p.z1 + 1) / 2, cp = this.camera.position;
  const vis = { n: cp.z > cz + 2, s: cp.z < cz - 2, w: cp.x > cx + 2, e: cp.x < cx - 2 }; const k = 1 - Math.exp(-9 * dt);
  for (const s in vis) { const g = this.walls[s]; const t = vis[s] ? 1 : .09; g.scale.y += (t - g.scale.y) * k; }
  this.walls.canopy.visible = !vis.s ? true : true; };

/* ---------- sekat & pintu interior ---------- */
W.buildParts = function (items) { const g = this.partGroup; g.traverse(o => { if (o.geometry && o.geometry.userData.own) o.geometry.dispose(); }); while (g.children.length) g.remove(g.children[0]);
  const P = this.parts = {}; items.forEach(it => { const d = D.ITEMS[it.id]; if (d.part) P[it.x + ',' + it.z] = { t: d.part, it }; });
  const has = (x, z) => P[x + ',' + z] ? 1 : 0, lm = this.wallMat, T = .14;
  const bx = (w, h, d, m, x, y, z, cast) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.geometry.userData.own = 1; q.position.set(x, y, z); q.castShadow = cast !== false; q.receiveShadow = true; g.add(q); return q; };
  for (const k in P) { const [x, z] = k.split(',').map(Number), cx = x + .5, cz = z + .5, n = { e: has(x + 1, z), w: has(x - 1, z), s: has(x, z + 1), nn: has(x, z - 1) };
    if (P[k].t === 'w') { bx(.16, 2.2, .16, lm, cx, 1.1, cz);
      const arm = (dx, dz) => { const horiz = dx !== 0; const L = .5 - .08, mx = cx + dx * (.08 + L / 2), mz = cz + dz * (.08 + L / 2);
        bx(horiz ? L : T, 1.0, horiz ? T : L, lm, mx, .5, mz); bx(horiz ? L : .04, 1.0, horiz ? .04 : L, PM.glass, mx, 1.6, mz, false).renderOrder = 2; bx(horiz ? L : T + .02, .06, horiz ? T + .02 : L, this.trimMat, mx, 2.17, mz); };
      if (n.e) arm(1, 0); if (n.w) arm(-1, 0); if (n.s) arm(0, 1); if (n.nn) arm(0, -1); }
    else { const ax = (n.e || n.w) || !(n.s || n.nn); const sx = ax ? 1 : 0, sz = ax ? 0 : 1;
      [-1, 1].forEach(s => bx(ax ? .09 : T + .02, 2.1, ax ? T + .02 : .09, this.trimMat, cx + s * .455 * sx, 1.05, cz + s * .455 * sz)); bx(ax ? 1 : T + .02, .1, ax ? T + .02 : 1, this.trimMat, cx, 2.15, cz);
      const lf = bx(ax ? .035 : .84, 2.0, ax ? .84 : .035, GFX.mat('#c79a6b', { roughness: .5 }), ax ? cx - .43 : cx + .43, 1.0, ax ? cz + .43 : cz - .43); } } };

/* ---------- lingkungan luar ---------- */
W.buildEnv = function () { const S = this.scene, z1 = D.PLOTS[0].z1;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), GFX.grass()); ground.rotation.x = -Math.PI / 2; ground.position.y = -.01; ground.receiveShadow = true; S.add(ground);
  const sw = new THREE.Mesh(new THREE.PlaneGeometry(90, 3.4), GFX.paving()); sw.material.map.repeat.set(30, 1.2); sw.rotation.x = -Math.PI / 2; sw.position.set(12, .004, z1 + 2.7 + .0); sw.receiveShadow = true; S.add(sw);
  const curb = new THREE.Mesh(GFX.rbox(90, .16, .2, .03), GFX.mat('#cfcac0', { roughness: .8 })); curb.position.set(12, .06, z1 + 4.5); curb.receiveShadow = true; S.add(curb);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(120, 9), GFX.asphalt()); road.rotation.x = -Math.PI / 2; road.position.set(12, .003, z1 + 9.1); road.receiveShadow = true; S.add(road);
  const mk = new THREE.Mesh(new THREE.PlaneGeometry(120, .25), GFX.roadMark()); mk.rotation.x = -Math.PI / 2; mk.position.set(12, .008, z1 + 9.1); S.add(mk);
  /* halaman depan & pagar belakang */
  const sign = new THREE.Group(); const board = new THREE.Mesh(new THREE.BoxGeometry(2.6, .85, .08), [GFX.mat('#ffffff'), GFX.mat('#ffffff'), GFX.mat('#ffffff'), GFX.mat('#ffffff'), new THREE.MeshStandardMaterial({ map: GFX.sign('KLINIK SEHAT', 'dokter keluarga'), roughness: .5 }), GFX.mat('#dddddd')]);
  board.position.y = 2.2; board.castShadow = true; sign.add(board); this.signBoard = board; [-1.1, 1.1].forEach(x => { const p = new THREE.Mesh(GFX.cyl(.04, .04, 2.4, 8), PM.steel); p.position.set(x, 1.2, 0); p.castShadow = true; sign.add(p); });
  sign.position.set(D.DOORX + 5.8, 0, z1 + 4.0); S.add(sign);
  /* pohon */
  const tree = (x, z, s) => { const g = new THREE.Group(); const tr = new THREE.Mesh(GFX.cyl(.12 * s, .2 * s, 2.4 * s, 8), GFX.mat('#6d4a2f', { roughness: 1 })); tr.position.y = 1.2 * s; tr.castShadow = true; g.add(tr);
    const fm = [GFX.mat('#4f8f3e', { roughness: .9 }), GFX.mat('#5fa04a', { roughness: .9 }), GFX.mat('#3f7d37', { roughness: .9 })]; for (let i = 0; i < 6; i++) { const a = i * 1.1, f = new THREE.Mesh(new THREE.IcosahedronGeometry((.9 + (i % 3) * .2) * s, 1), fm[i % 3]); f.position.set(Math.sin(a) * .7 * s, (3 + (i % 3) * .5) * s, Math.cos(a) * .7 * s); f.castShadow = true; g.add(f); }
    g.position.set(x, 0, z); S.add(g); };
  [-6, 1, 9.5, 16, 24, 31, 40].forEach((x, i) => tree(x, z1 + 4.1, .8 + (i % 3) * .12));
  for (let i = 0; i < 14; i++) tree(-12 + i * 5.2 + (i % 2) * 2, -22 - (i % 3) * 3, 1.3 + (i % 3) * .3);
  [-10, 36, 44].forEach((x, i) => { for (let j = 0; j < 5; j++) tree(x + (j % 2) * 2.5, -14 + j * 6, 1.1 + (j % 3) * .25); });
  /* rumah/ruko tetangga */
  const bld = (x, z, w, h, d, col, win, roof) => { const g = new THREE.Group(); const m = GFX.facade(col, win); m.map.repeat.set(w / 7, h / 7); const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; g.add(b);
    const rf = new THREE.Mesh(GFX.rbox(w + .8, .5, d + .8, .06), GFX.mat(roof, { roughness: .8 })); rf.position.y = h + .25; rf.castShadow = true; g.add(rf);
    for (let i = 0; i < 2; i++) { const ac = new THREE.Mesh(GFX.rbox(1.2, .6, .5, .08), PM.white); ac.position.set(-w / 4 + i * w / 2, h + .8, 0); g.add(ac); } g.position.set(x, 0, z); S.add(g); };
  bld(-9, -12, 8, 8, 8, '#d9cdb5', '#8fb4cc', '#8a5a44'); bld(0, -26, 12, 11, 8, '#c8d6c5', '#9ec0d4', '#6e6a62'); bld(16, -28, 10, 9, 8, '#e0c9b3', '#8fb4cc', '#8a5a44'); bld(30, -22, 14, 13, 9, '#d3d6dc', '#a5c3d8', '#5f6670');
  bld(48, -10, 9, 9, 10, '#dccfba', '#8fb4cc', '#8a5a44'); bld(-24, 4, 9, 10, 10, '#d6c2b0', '#9ec0d4', '#6e6a62'); bld(52, 6, 9, 11, 10, '#c9d4d9', '#8fb4cc', '#6e6a62');
  [-16, 0, 14, 28, 44].forEach((x, i) => bld(x, z1 + 26, 10, 7 + (i % 3) * 3, 7, ['#d9cdb5', '#c8d6c5', '#e0c9b3'][i % 3], '#8fb4cc', '#8a5a44'));
  /* lampu jalan */
  [-4, 12, 28, 44].forEach(x => { const g = new THREE.Group(); const pl = new THREE.Mesh(GFX.cyl(.05, .07, 4.2, 8), PM.dark); pl.position.y = 2.1; pl.castShadow = true; g.add(pl); const arm = new THREE.Mesh(GFX.box(1.1, .06, .06), PM.dark); arm.position.set(.5, 4.2, 0); g.add(arm);
    const hd = new THREE.Mesh(GFX.rbox(.4, .1, .2, .04), GFX.mat('#fffbe6', { emissive: C('#ffe9a8'), emissiveIntensity: .6 })); hd.position.set(1.0, 4.15, 0); g.add(hd); g.position.set(x, 0, z1 + 4.3); S.add(g); });
  /* mobil */
  const car = col => { const g = new THREE.Group(); const body = new THREE.Mesh(GFX.rbox(4.2, .7, 1.8, .22), GFX.mat(col, { roughness: .25, metalness: .5 })); body.position.y = .72; body.castShadow = true; g.add(body);
    const cab = new THREE.Mesh(GFX.rbox(2.2, .62, 1.6, .24), GFX.mat('#1b2630', { roughness: .1, metalness: .6 })); cab.position.set(-.1, 1.3, 0); cab.castShadow = true; g.add(cab);
    const roof = new THREE.Mesh(GFX.rbox(2.0, .08, 1.5, .03), GFX.mat(col, { roughness: .25, metalness: .5 })); roof.position.set(-.1, 1.62, 0); g.add(roof);
    [[-1.3, .85], [1.3, .85], [-1.3, -.85], [1.3, -.85]].forEach(p => { const w = new THREE.Mesh(GFX.cyl(.38, .38, .28, 16), PM.rubber); w.rotation.x = Math.PI / 2; w.position.set(p[0], .38, p[1]); w.castShadow = true; g.add(w); });
    [-.6, .6].forEach(z => { const l = new THREE.Mesh(GFX.box(.05, .14, .3), GFX.mat('#fff6d0', { emissive: C('#fff0b0'), emissiveIntensity: .6 })); l.position.set(2.12, .8, z); g.add(l); const t = new THREE.Mesh(GFX.box(.05, .12, .3), GFX.mat('#d33', { emissive: C('#d33'), emissiveIntensity: .4 })); t.position.set(-2.12, .8, z); g.add(t); });
    return g; };
  ['#c0392b', '#2d6fb7', '#e8e8e8', '#2a2a2a', '#e0a82e', '#4a8f5a'].forEach((c, i) => { const m = car(c); const dir = i % 2 ? 1 : -1; m.position.set(-30 + i * 22, 0, z1 + 9.1 + (dir > 0 ? 1.5 : -1.5)); m.rotation.y = dir > 0 ? 0 : Math.PI; S.add(m); this.cars.push({ m, dir, v: 4 + Math.random() * 4 }); }); };
W.updateEnv = function (dt) { this.cars.forEach(c => { c.m.position.x += c.dir * c.v * dt; if (c.m.position.x > 70) c.m.position.x = -50; if (c.m.position.x < -50) c.m.position.x = 70; }); };

/* ---------- plot ---------- */
W.buildPlot = function () { this.plot = D.PLOTS[this.plotLevel]; this.buildFloors(); this.buildWalls(); this.placeLamps(); this.clampCam(); };
W.setWallColor = function (hex) { this.wallColor = hex; this.wallMat.color.copy(C(hex)); };
