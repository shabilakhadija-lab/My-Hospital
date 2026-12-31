'use strict';
/* ====== TAMPILAN REALISTIS: kepala berpahat, tanaman berdaun, pohon, kendaraan, rumah, penggabungan mesh ====== */
(function () {
const std = (hex, o) => GFX.mat(hex, o);
const g2 = (dx, dy, sx, sy) => Math.exp(-(dx * dx) / (2 * sx * sx) - (dy * dy) / (2 * sy * sy));
const add = (p, geo, m, x, y, z, cast) => { const q = new THREE.Mesh(geo, m); q.position.set(x || 0, y || 0, z || 0); q.castShadow = cast !== false; q.receiveShadow = true; p.add(q); return q; };
const rb = (p, w, h, d, r, m, x, y, z) => add(p, GFX.rbox(w, h, d, r), m, x, y, z);
const cyl = (p, a, b, h, m, x, y, z, s) => add(p, GFX.cyl(a, b, h, s || 16), m, x, y, z);

/* ---------- kepala: satu bola halus yang dipahat (±4.500 segitiga) ---------- */
HUM.head = function (female, skin) { const k = 'hd' + (female ? 'f' : 'm') + skin; if (GFX.geo[k]) return GFX.geo[k];
  const g = new THREE.SphereGeometry(.105, 56, 44), p = g.attributes.position, col = [], base = C(skin), lip = C(female ? '#a8434a' : '#94483f'), blush = C('#c4604e');
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const t = Math.max(0, -y / .105), front = z > 0 ? Math.min(1, z / .06) : 0;
    x *= 1 - (female ? .3 : .2) * t * t; z = z > 0 ? z * (1 - .06 * t) + .012 * t * t : z * (1 - .32 * t * t); x *= .97; y *= 1.16; z *= 1.02;
    let d = 0, wl = 0, wb = 0;
    if (front > 0) { const ax = Math.abs(x);
      d -= .010 * g2(ax - .037, y - .012, .013, .009);                 /* rongga mata */
      d += (female ? .0025 : .0045) * g2(ax - .036, y - .036, .022, .006); /* tulang alis */
      const ny = Math.max(0, Math.min(1, (.012 - y) / .036));
      if (y < .02 && y > -.036) d += (.003 + .011 * ny) * g2(x, 0, .0068, 1) * (y < -.024 ? g2(0, y + .024, 1, .0055) : 1); /* batang hidung */
      d += .005 * g2(ax - .010, y + .023, .0055, .005);                 /* cuping hidung */
      d += .0035 * g2(ax - .048, y + .012, .017, .016);                 /* pipi */
      d += .0045 * g2(x, y + .052, .016, .0045) + .004 * g2(x, y + .063, .013, .0045) - .0025 * g2(x, y + .0575, .018, .0016); /* bibir */
      d += .006 * g2(x, y + .098, .02, .012);                           /* dagu */
      wl = Math.max(g2(x, y + .0525, .013, .0036), g2(x, y + .0625, .011, .0038)); wb = g2(ax - .052, y + .018, .015, .012) * (female ? .3 : .16); }
    p.setXYZ(i, x, y, z + d * front);
    const c = base.clone().lerp(blush, wb).lerp(lip, Math.min(.85, wl)); col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return GFX.geo[k] = g; };
HUM.headMat = () => HUM._hm || (HUM._hm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55 }));

/* ---------- tekstur rambut & kain ---------- */
let hairTex, clothTex;
HUM.hairTex = () => hairTex || (hairTex = GFX.tex(GFX.canvas(128, 128, (g, w, h) => { g.fillStyle = '#b8b8b8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { const x = Math.random() * w, v = Math.floor(90 + Math.random() * 165); g.strokeStyle = `rgba(${v},${v},${v},.55)`; g.lineWidth = .6 + Math.random(); g.beginPath(); g.moveTo(x, -4); g.bezierCurveTo(x + 6, h * .3, x - 6, h * .7, x + 2, h + 4); g.stroke(); } }), 3, 1));
HUM.clothTex = () => clothTex || (clothTex = GFX.tex(GFX.canvas(128, 128, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const v = ((x + y) % 4 ? 118 : 140) + Math.random() * 14; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 2, 2); } }), 6, 10, false));
const hairMats = {};
HUM.hairMat = hex => hairMats[hex] || (hairMats[hex] = new THREE.MeshStandardMaterial({ color: C(hex).multiplyScalar(1.5), map: HUM.hairTex(), bumpMap: HUM.hairTex(), bumpScale: .004, roughness: .5, side: THREE.DoubleSide }));
/* helai bergelombang pada permukaan rambut */
HUM.strands = (geo, amp) => { const p = geo.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const a = Math.atan2(v.x, v.z), k = 1 + amp * (Math.sin(a * 23 + v.y * 60) * .5 + Math.sin(a * 41 - v.y * 90) * .3); p.setXYZ(i, v.x * k, v.y, v.z * k); } geo.computeVertexNormals(); return geo; };

/* ---------- daun sungguhan (bentuk, bukan bola) ---------- */
function leaves(n, place, len, wid) { const pos = [], nor = [], q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), nv = new THREE.Vector3();
  const shape = [[0, 0, 0], [wid / 2, len * .4, wid * .18], [0, len * .45, 0], [0, 0, 0], [0, len * .45, 0], [-wid / 2, len * .4, wid * .18], [wid / 2, len * .4, wid * .18], [0, len, -wid * .1], [0, len * .45, 0], [0, len * .45, 0], [0, len, -wid * .1], [-wid / 2, len * .4, wid * .18]];
  for (let i = 0; i < n; i++) { const L = place(i); e.set(L.rx, L.ry, L.rz, 'YXZ'); q.setFromEuler(e);
    for (let t = 0; t < shape.length; t += 3) { const tri = [0, 1, 2].map(j => new THREE.Vector3(...shape[t + j]).multiplyScalar(L.s || 1).applyQuaternion(q).add(v.set(L.x, L.y, L.z)));
      nv.subVectors(tri[1], tri[0]).cross(new THREE.Vector3().subVectors(tri[2], tri[0])).normalize(); tri.forEach(a => { pos.push(a.x, a.y, a.z); nor.push(nv.x, nv.y, nv.z); }); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); return g; }
const R = (a, b) => a + Math.random() * (b - a);
const leafM = hex => std(hex, { roughness: .65, side: THREE.DoubleSide });

/* tanaman pot: ±1.000 segitiga */
const potLeaf = [];
MD.plantGeo = (g, x, y, z, s) => { if (!potLeaf.length) for (let k = 0; k < 2; k++) potLeaf.push(leaves(130, () => { const a = R(0, 6.283), r = R(0, .08); return { x: Math.sin(a) * r, y: R(0, .16), z: Math.cos(a) * r, ry: a, rx: R(.1, 1.1), rz: R(-.3, .3), s: R(.7, 1.2) }; }, .17, .065));
  [['#3f7f36', 0], ['#66a94a', 1]].forEach(([c, k]) => { const m = add(g, potLeaf[k], leafM(c), x, y, z); m.scale.setScalar(s); m.rotation.y = k * 1.7; }); };
let bigLeaf;
MD.plantBig = g => { add(g, GFX.lathe([[.001, 0], [.14, 0], [.16, .03], [.2, .18], [.23, .4], [.245, .42], [.23, .45], [.2, .43]], 32), std('#d7cfc2', { roughness: .35 }));
  cyl(g, .19, .19, .02, PM.soil, 0, .41, 0, 24); [[0, 0, .05], [.06, .03, -.14], [-.05, -.04, .16]].forEach(([x, z, r]) => { cyl(g, .014, .024, .9, PM.woodD, x, .86, z, 8).rotation.z = r; });
  bigLeaf = bigLeaf || leaves(230, () => { const a = R(0, 6.283), u = R(-1, 1), r = Math.sqrt(1 - u * u) * R(.1, .34); return { x: Math.sin(a) * r, y: u * .4, z: Math.cos(a) * r, ry: a, rx: R(.6, 1.9), rz: R(-.4, .4), s: R(.7, 1.15) }; }, .17, .095);
  add(g, bigLeaf, leafM('#3e8a3c'), 0, 1.38, 0); const b = add(g, bigLeaf, leafM('#5ca548'), 0, 1.3, 0); b.rotation.y = 2.2; b.scale.setScalar(.85); };

/* ---------- pohon luar: batang, dahan, ±2.500 segitiga daun ---------- */
const crowns = [];
function tree(S, x, z, s) { if (!crowns.length) for (let k = 0; k < 3; k++) crowns.push(leaves(330, () => { const a = R(0, 6.283), u = R(-1, 1), r = Math.sqrt(1 - u * u) * Math.cbrt(R(.25, 1)); return { x: Math.sin(a) * r * 1.35, y: u * .95 * Math.cbrt(R(.4, 1)), z: Math.cos(a) * r * 1.35, ry: R(0, 6.283), rx: R(.3, 2.4), rz: R(-1, 1), s: R(.7, 1.3) }; }, .42, .24));
  const g = new THREE.Group(), bark = std('#6b4a31', { roughness: .95 });
  cyl(g, .1, .2, 2.1, bark, 0, 1.05, 0, 14); [[.55, .2, .1], [-.5, -.25, .2], [.1, .1, -.6]].forEach(d => { const b = cyl(g, .045, .09, 1.2, bark, d[0] * .5, 2.3, d[2] * .5, 8); b.rotation.z = -d[0] * .8; b.rotation.x = d[2] * .8; });
  const tones = ['#3c7a34', '#4f9440', '#6aa94a']; [[0, 3.15, 0, 1], [.65, 2.8, .25, .72], [-.6, 2.85, -.2, .78]].forEach((c, i) => { const m = add(g, crowns[i % 3], leafM(tones[(i + Math.abs(x | 0)) % 3]), c[0], c[1], c[2]); m.scale.setScalar(c[3]); m.rotation.y = i * 2.1; });
  g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = x * 1.3; S.add(g); }

/* ---------- kendaraan ---------- */
function extr(pts, depth, bev) { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const q = pts[i]; q.length === 4 ? s.quadraticCurveTo(q[2], q[3], q[0], q[1]) : s.lineTo(q[0], q[1]); }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 5, curveSegments: 10 }); g.translate(0, 0, -depth / 2); return g; }
function wheel(g, x, y, z, r, w) { const t = add(g, new THREE.TorusGeometry(r - w / 2, w / 2, 12, 28), PM.rubber, x, y, z); const rim = cyl(g, r - w * .9, r - w * .9, w * .7, PM.steel, x, y, z, 24); rim.rotation.x = Math.PI / 2;
  const hub = cyl(g, r * .16, r * .16, w * .9, PM.dark, x, y, z, 12); hub.rotation.x = Math.PI / 2; for (let i = 0; i < 5; i++) { const sp = add(g, GFX.box(.03, r * 1.1, w * .75), PM.dark, x, y, z); sp.rotation.z = i * Math.PI / 5; } return t; }
let carBody, carCab;
function car(col) { const g = new THREE.Group(), paint = std(col, { roughness: .22, metalness: .45 }), glass = std('#1d2c3a', { roughness: .06, metalness: .7 });
  carBody = carBody || extr([[-1.95, .42], [-1.6, .34], [1.65, .34], [1.98, .55], [1.92, .84, 2.02, .72], [1.1, .98, 1.6, .96], [-1.75, 1.04], [-1.98, .8, -2, 1], [-1.95, .42]], 1.5, .12);
  carCab = carCab || extr([[-1.55, 1.0], [1.05, .96], [.35, 1.55, .7, 1.45], [-.95, 1.58, -.3, 1.66], [-1.55, 1.0, -1.4, 1.45]], 1.34, .09);
  add(g, carBody, paint); add(g, carCab, glass); rb(g, 1.15, .07, 1.44, .03, paint, -.42, 1.62, 0); [-.45, .45].forEach(x => rb(g, .07, .56, 1.54, .02, paint, x - .1, 1.3, 0));
  [-1.25, 1.28].forEach(x => [-.82, .82].forEach(z => wheel(g, x, .36, z, .36, .2)));
  [-.55, .55].forEach(z => { rb(g, .1, .14, .34, .04, std('#fff6d8', { emissive: C('#fff0b0'), emissiveIntensity: .5 }), 2.04, .68, z); rb(g, .08, .16, .3, .03, std('#c9302c', { emissive: C('#d33'), emissiveIntensity: .35 }), -2.08, .8, z); });
  [-.93, .93].forEach(z => rb(g, .2, .13, .2, .05, paint, .8, 1.08, z)); rb(g, .08, .18, 1.0, .03, PM.dark, 2.08, .48, 0); rb(g, .03, .12, .42, .008, PM.white, 2.13, .46, 0); return g; }
let bikeBody;
function motor(S, x, z, col) { const g = new THREE.Group(), paint = std(col, { roughness: .25, metalness: .4 });
  bikeBody = bikeBody || extr([[-.66, .62], [-.15, .4], [.2, .42], [.5, .88], [.38, .95], [.08, .68, .2, .7], [-.6, .76], [-.66, .62, -.74, .72]], .2, .05);
  [-.55, .56].forEach(k => wheel(g, k, .28, 0, .28, .1)); add(g, bikeBody, paint); rb(g, .58, .09, .24, .04, PM.black, -.3, .82, 0); rb(g, .34, .22, .2, .06, PM.dark, .02, .32, 0);
  [-.09, .09].forEach(k => { const f = cyl(g, .022, .022, .75, PM.steel, .49, .62, k, 10); f.rotation.z = .32; const sh = cyl(g, .025, .025, .5, PM.steel, -.42, .45, k, 10); sh.rotation.z = -1.05; });
  cyl(g, .018, .018, .6, PM.dark, .37, 1.04, 0, 10).rotation.x = Math.PI / 2; rb(g, .14, .14, .18, .06, paint, .42, .96, 0); rb(g, .04, .07, .1, .02, std('#fff6d8', { emissive: C('#fff0b0'), emissiveIntensity: .4 }), .5, .97, 0);
  cyl(g, .04, .03, .55, PM.steel, -.4, .27, .15, 10).rotation.z = Math.PI / 2 + .1; rb(g, .4, .05, .14, .02, paint, .55, .57, 0);
  g.position.set(x, 0, z); g.rotation.y = .12; S.add(g); }

/* ---------- rumah kampung ---------- */
let genteng, plaster;
const gentengMat = () => { if (genteng) return genteng; const c = GFX.canvas(256, 256, (g, w, h) => { g.fillStyle = '#7e2f1c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) { const x = i * 16, y = j * 32, v = Math.random() * 26, gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, `rgb(${120 + v},${45 + v / 2},28)`); gr.addColorStop(.45, `rgb(${205 + v},${92 + v / 2},55)`); gr.addColorStop(1, `rgb(${125 + v},${48 + v / 2},30)`); g.fillStyle = gr; g.fillRect(x + 1, y, 14, 30); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, y + 28, 16, 4); } });
  const t = GFX.tex(c, 4, 2); return genteng = new THREE.MeshStandardMaterial({ map: t, bumpMap: GFX.tex(c, 4, 2, false), bumpScale: .09, roughness: .7 }); };
const plasterMat = hex => { plaster = plaster || GFX.tex(GFX.canvas(256, 256, (g, w, h) => { g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, h); GFX.noise(g, w, h, 2600, .09, true); GFX.noise(g, w, h, 1200, .2, false); }), 2, 1);
  return std(hex, { roughness: .9, map: plaster }); };
function house(S, x, z, w, d, col, ry) { const g = new THREE.Group(), H = 3, frame = std('#6e4126', { roughness: .55 }), glass = std('#41657a', { roughness: .08, metalness: .6 }), white = std('#f4efe2', { roughness: .7 }), stone = std('#77706a', { roughness: .95 });
  rb(g, w, H, d, .04, plasterMat(col), 0, H / 2, 0); rb(g, w + .1, .45, d + .1, .03, stone, 0, .22, 0);
  const h = 1.7, sl = Math.hypot(d / 2 + .6, h), a = Math.atan2(h, d / 2 + .6);
  [-1, 1].forEach(s => { rb(g, w + 1.1, .12, sl, .03, gentengMat(), 0, H + h / 2, s * (d / 2 + .6) / 2).rotation.x = s * a; rb(g, w + 1.15, .16, .1, .02, white, 0, H + .02, s * (d / 2 + .6)); });
  cyl(g, .14, .14, w + 1.15, std('#8c3520', { roughness: .7 }), 0, H + h + .07, 0, 16).rotation.z = Math.PI / 2;
  const sh = new THREE.Shape(); sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(0, h * .92); sh.closePath();
  [-1, 1].forEach(s => { const q = add(g, new THREE.ShapeGeometry(sh), std(col, { roughness: .9, side: THREE.DoubleSide }), s * w / 2, H, 0); q.rotation.y = Math.PI / 2; });
  [-1, 1].forEach(s => { const f = s * (d / 2 + .03);
    [-w / 3, w / 3].forEach(wx => { rb(g, 1.36, 1.2, .1, .02, frame, wx, 1.65, f); rb(g, 1.14, .98, .11, .005, glass, wx, 1.65, f); rb(g, .06, .98, .14, .01, frame, wx, 1.65, f); rb(g, 1.14, .05, .14, .01, frame, wx, 1.82, f); rb(g, 1.5, .09, .24, .02, white, wx, 1.02, f + s * .06); rb(g, 1.55, .08, .42, .02, std('#8c3520', { roughness: .7 }), wx, 2.36, f + s * .12).rotation.x = s * .28; });
    rb(g, 1.16, 2.22, .1, .02, frame, 0, 1.11, f); rb(g, .98, 2.08, .14, .02, std('#8a5530', { roughness: .45 }), 0, 1.04, f); [1.55, .6].forEach(y => rb(g, .7, .7, .17, .03, std('#9a6438', { roughness: .45 }), 0, y, f)); add(g, GFX.sph(.045, 12, 8), PM.steel, .34, 1.05, f + s * .11);
    rb(g, 1.7, .14, .6, .03, stone, 0, .07, f + s * .26); });
  g.position.set(x, 0, z); g.rotation.y = ry || 0; S.add(g); }

/* ---------- gabungkan benda diam per material (hemat draw call) ---------- */
function merge(src) { src.updateMatrixWorld(true); const by = new Map();
  src.traverse(o => { if (!o.isMesh || Array.isArray(o.material)) return; const k = o.material.uuid + (o.castShadow ? 'c' : ''); if (!by.has(k)) by.set(k, { m: o.material, c: o.castShadow, list: [] }); by.get(k).list.push(o); });
  const out = new THREE.Group(); by.forEach(b => { const P = [], N = [], U = []; b.list.forEach(o => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld); const p = g.attributes.position.array, n = g.attributes.normal.array, u = g.attributes.uv ? g.attributes.uv.array : new Float32Array(p.length / 3 * 2);
      for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); } for (let i = 0; i < u.length; i++) U.push(u[i]); g.dispose(); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    const m = new THREE.Mesh(g, b.m); m.castShadow = b.c; m.receiveShadow = true; out.add(m); });
  src.traverse(o => { if (o.isMesh && Array.isArray(o.material)) { const c = o.clone(); o.matrixWorld.decompose(c.position, c.quaternion, c.scale); out.add(c); } });
  return out; }
W.merge = merge;

/* ---------- lingkungan ---------- */
W.buildEnv = function () { const S = new THREE.Group(), live = this.scene, z1 = D.PLOTS[0].z1;
  const flat = (w, d, m, x, y, z) => { const q = add(live, new THREE.PlaneGeometry(w, d), m, x, y, z, false); q.rotation.x = -Math.PI / 2; return q; };
  const bata = new THREE.MeshStandardMaterial({ roughness: .9 }); { const c = GFX.canvas(256, 256, (g, w, h) => { g.fillStyle = '#7b7168'; g.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 5; i++) { const v = Math.random() * 30; g.fillStyle = `rgb(${150 + v},${136 + v},${122 + v})`; g.fillRect(i * 64 - (j % 2) * 32 + 2, j * 32 + 2, 60, 28); } GFX.noise(g, w, h, 1500, .2, true); });
    bata.map = GFX.tex(c, 30, 1.2); bata.bumpMap = GFX.tex(c, 30, 1.2, false); bata.bumpScale = .03; }
  flat(400, 400, GFX.grass(), 0, -.012, 0); flat(90, 3.6, bata, 12, .004, z1 + 2.8); flat(120, 8.4, GFX.asphalt(), 12, .003, z1 + 9.2); flat(120, .2, GFX.roadMark(), 12, .009, z1 + 9.2);
  [z1 + 4.8, z1 + 13.6].forEach(z => rb(S, 90, .16, .28, .05, std('#d8d2c4', { roughness: .85 }), 12, .06, z));
  const cols = ['#f3e2a9', '#f1d2bd', '#cfe3cf', '#f5efe0', '#cfdfee'];
  [-12, -1, 10, 21, 32, 43].forEach((x, i) => house(S, x, z1 + 19, 8.5, 6, cols[i % 5]));
  [-8, 4, 16, 28, 40].forEach((x, i) => house(S, x, -17 - (i % 2) * 2, 8, 6, cols[(i + 2) % 5]));
  [-9, 1, 11].forEach((z, i) => { house(S, -18, z - 2, 7.5, 6, cols[i % 5], Math.PI / 2); house(S, 34, z - 2, 7.5, 6, cols[(i + 3) % 5], Math.PI / 2); });
  const white = std('#f6f3ea', { roughness: .7 }), iron = std('#2e3238', { roughness: .35, metalness: .7 });
  for (let x = -10; x < 26; x += 2) { if (x + 2 > D.DOORX - 1 && x < D.DOORX + 2) continue; const z = z1 + 4.2; rb(S, .24, 1, .24, .03, white, x, .5, z); add(S, GFX.sph(.14, 14, 10), white, x, 1.08, z); rb(S, 2, .28, .16, .03, white, x + 1, .14, z); [.4, .84].forEach(y => cyl(S, .022, .022, 2, iron, x + 1, y, z, 8).rotation.z = Math.PI / 2);
    for (let k = .35; k < 2; k += .28) { cyl(S, .018, .018, .66, iron, x + k, .6, z, 8); add(S, new THREE.ConeGeometry(.035, .09, 8), iron, x + k, .97, z); } }
  const pole = std('#8b8478', { roughness: .85 }); [-16, -2, 12, 26, 40].forEach(x => { cyl(S, .08, .13, 6, pole, x, 3, z1 + 14.2, 14); rb(S, .1, .1, 1.3, .02, iron, x, 5.75, z1 + 14.2); });
  [-.5, 0, .5].forEach(o => cyl(S, .012, .012, 56, iron, 12, 5.82, z1 + 14.2 + o, 6).rotation.z = Math.PI / 2);
  [-13, -5, 24.5, 28].forEach((x, i) => tree(S, x, z1 + 3.6, .8 + (i % 2) * .15)); for (let i = 0; i < 10; i++) tree(S, -12 + i * 5.4, -11.5 - (i % 2), 1 + (i % 3) * .2);
  /* rumput liar di sepanjang pagar */
  const tuft = leaves(34, () => ({ x: R(-.15, .15), y: 0, z: R(-.12, .12), ry: R(0, 6.28), rx: R(-.5, .5), rz: R(-.4, .4), s: R(.6, 1.3) }), .24, .035);
  for (let i = 0; i < 70; i++) { const x = -12 + i * .72 + R(-.2, .2); if (x > 1.5 && x < 5.5) continue; add(S, tuft, leafM('#5a9440'), x, 0, z1 + 4.45 + R(-.05, .1), false); }
  /* gerobak bakso */
  const cart = new THREE.Group(), green = std('#2f8f6a', { roughness: .45 }); rb(cart, 1.7, .72, .82, .08, green, 0, .76, 0); rb(cart, 1.74, .07, .86, .02, PM.wood, 0, 1.15, 0); rb(cart, 1.0, .42, .7, .03, PM.glass, -.2, 1.4, 0); cyl(cart, .2, .18, .3, PM.steel, .55, 1.33, 0, 24); add(cart, GFX.sph(.2, 20, 12), PM.steel, .55, 1.48, 0).scale.y = .35;
  [-.8, .8].forEach(x => [-.38, .38].forEach(z => cyl(cart, .025, .025, .95, iron, x, 1.62, z, 10))); const atap = cyl(cart, .66, .66, 2, std('#d9432f', { roughness: .5 }), 0, 1.98, 0, 32); atap.rotation.z = Math.PI / 2; atap.scale.set(.42, 1, 1);
  [-.6, .6].forEach(x => wheel(cart, x, .28, .45, .28, .08)); const tx = GFX.sign('BAKSO PAK DE', 'mie ayam · es teh'); rb(cart, 1.3, .4, .02, .004, new THREE.MeshStandardMaterial({ map: tx }), 0, .74, -.43).rotation.y = Math.PI; cart.position.set(11.5, 0, z1 + 5.55); S.add(cart);
  motor(S, 8, z1 + 3.55, '#c23a2e'); motor(S, 9.5, z1 + 3.55, '#2d5fa8'); motor(S, -2.5, z1 + 3.55, '#2b2b2e');
  [-1.2, 1.2].forEach(x => cyl(S, .05, .05, 1.4, iron, D.DOORX + 3.4 + x, .7, z1 + 4.2, 12));
  live.add(merge(S));
  const plain = std('#ffffff'), face = new THREE.MeshStandardMaterial({ map: GFX.sign('KLINIK SEHAT', 'dokter keluarga · BPJS'), roughness: .45 });
  const board = add(live, new THREE.BoxGeometry(2.8, .9, .1), [plain, plain, plain, plain, face, plain], D.DOORX + 3.4, 1.7, z1 + 4.2); this.signBoard = board;
  ['#b9302a', '#2d6fb7', '#e4e4e2', '#dc9a22'].forEach((c, i) => { const src = new THREE.Group(); src.add(car(c)); const m = merge(src), dir = i % 2 ? 1 : -1; m.position.set(-30 + i * 24, 0, z1 + 9.2 + dir * 2); m.rotation.y = dir > 0 ? 0 : Math.PI; live.add(m); this.cars.push({ m, dir, v: 3 + Math.random() * 3 }); }); };

/* ---------- interior: lis lantai & bayangan sudut dinding ---------- */
let aoTex;
const bw = W.buildWalls;
W.buildWalls = function () { bw.call(this); const p = this.plot, w = p.x1 - p.x0 + 1, d = p.z1 - p.z0 + 1;
  aoTex = aoTex || GFX.tex(GFX.canvas(8, 64, (g, cw, ch) => { const gr = g.createLinearGradient(0, 0, 0, ch); gr.addColorStop(0, 'rgba(0,0,0,.36)'); gr.addColorStop(.4, 'rgba(0,0,0,.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, cw, ch); }), 0, 0, false);
  const m = this.aoMat || (this.aoMat = new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false }));
  const strip = (len, x, z, rot) => { const geo = new THREE.PlaneGeometry(len, .7); geo.userData.own = 1; geo.rotateX(-Math.PI / 2); geo.translate(0, 0, .35); const q = new THREE.Mesh(geo, m); q.position.set(x, .008, z); q.rotation.y = rot; this.wallGroup.add(q); };
  strip(w, p.x0 + w / 2, p.z0, 0); strip(d, p.x0, p.z0 + d / 2, Math.PI / 2); strip(d, p.x1 + 1, p.z0 + d / 2, -Math.PI / 2); };
})();
