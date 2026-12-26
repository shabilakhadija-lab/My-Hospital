'use strict';
/* ====== KARAKTER MANUSIA 3D (dibangun dari bentuk organik: lathe, kapsul, bola) ====== */
const HUM = {};
/* tabung berkulit (skinned): cincin [y, rx, rz, tulangA, tulangB, bobotB, material] */
HUM.tube = function (rings, cx, cz, seg, fat) {
  if (fat) rings = rings.map(r => [r[0], r[1] * fat, r[2] * fat].concat(r.slice(3)));
  const pos = [], si = [], sw = [], idx = [], groups = [], n = seg + 1;
  rings.forEach(r => { for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2; pos.push(cx + Math.sin(a) * r[1], r[0], cz + Math.cos(a) * r[2]); si.push(r[3], r[4], 0, 0); sw.push(1 - r[5], r[5], 0, 0); } });
  for (let j = 0; j < rings.length - 1; j++) { const start = idx.length, up = rings[j + 1][0] > rings[j][0];
    for (let i = 0; i < seg; i++) { const p = j * n + i, q = p + n; if (up) idx.push(p, p + 1, q, p + 1, q + 1, q); else idx.push(p, q, p + 1, p + 1, q, q + 1); }
    const m = rings[j + 1][6] || 0, last = groups[groups.length - 1]; if (last && last.m === m) last.n += idx.length - start; else groups.push({ s: start, n: idx.length - start, m }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.setIndex(idx); groups.forEach(q => g.addGroup(q.s, q.n, q.m)); g.computeVertexNormals();
  const nr = g.attributes.normal; for (let j = 0; j < rings.length; j++) { const a = j * n, b = a + seg; const x = (nr.getX(a) + nr.getX(b)) / 2, y = (nr.getY(a) + nr.getY(b)) / 2, z = (nr.getZ(a) + nr.getZ(b)) / 2; nr.setXYZ(a, x, y, z); nr.setXYZ(b, x, y, z); }
  return g;
};
HUM.headGeo = function (female) { const k = 'head' + (female ? 'f' : 'm'); if (GFX.geo[k]) return GFX.geo[k];
  const g = new THREE.SphereGeometry(.105, 36, 28), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const t = Math.max(0, -y / .105);
    x *= 1 - (female ? .3 : .2) * t * t; z = z > 0 ? z * (1 - .06 * t) + .012 * t * t : z * (1 - .32 * t * t); p.setXYZ(i, x * .97, y * 1.16, z * 1.02); }
  g.computeVertexNormals(); return GFX.geo[k] = g; };
HUM.make = function (o) {
  const sc = o.h || 1, female = o.g === 'f';
  const SK = (hex, r) => GFX.mat(hex, { roughness: r || .6, skinning: true });
  const skin = GFX.mat(o.skin, { roughness: .6 }), shoe = GFX.mat(o.shoe || '#2a2623', { roughness: .45 }), hairM = GFX.mat(o.hair, { roughness: .55, side: THREE.DoubleSide });
  const coatHex = '#f4f5f7', topHex = o.coat ? coatHex : o.top, skirt = o.skirt && female;
  const root = new THREE.Group(), body = new THREE.Group(); body.scale.setScalar(sc); root.add(body);
  const bones = []; const bone = (parent, x, y, z) => { const b = new THREE.Bone(); b.position.set(x, y, z); parent.add(b); bones.push(b); return b; };
  const pelvis = bone(body, 0, .92, 0), chest = bone(pelvis, 0, .1, 0), head = bone(chest, 0, .49, .004);
  const mkArm = s => { const sh = bone(chest, s * .19, .36, 0), el = bone(sh, 0, -.29, 0); return { sh, el }; };
  const mkLeg = s => { const hp = bone(pelvis, s * .088, -.02, 0), kn = bone(hp, 0, -.42, 0), an = bone(kn, 0, -.42, 0); return { hp, kn, an }; };
  const aL = mkArm(-1), aR = mkArm(1), lL = mkLeg(-1), lR = mkLeg(1);
  const B = b => bones.indexOf(b), P = B(pelvis), C0 = B(chest), H0 = B(head), meshes = [];
  const skinned = (geo, mats) => { const m = new THREE.SkinnedMesh(geo, mats); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; body.add(m); meshes.push(m); };
  /* badan: pinggul - pinggang - dada - bahu - leher (y dalam ruang tubuh) */
  const w = female ? [.135,.158,.128,.14,.163,.17,.13] : [.13,.145,.138,.156,.184,.19,.15];
  const low = skirt || !o.coat ? 1 : 0;
  skinned(HUM.tube([
    [.84,.02,.02,P,P,0,1],[.865,w[0]*.72,.062,P,P,0,1],[.91,w[1]*.97,.094,P,P,0,1],[.965,w[0]+.012,.096,P,P,0,1],[.968,w[0]+.016,.1,P,P,0,0],
    [1.05,w[2],.088,P,C0,.3,0],[1.13,w[3],.096,P,C0,.75,0],[1.23,w[4],female?.118:.11,C0,C0,0,0],[1.32,w[5],.108,C0,C0,0,0],[1.385,w[5]*.97,.092,C0,C0,0,0],
    [1.43,w[6],.072,C0,C0,0,0],[1.465,.075,.056,C0,C0,0,0],[1.48,.047,.047,C0,C0,0,2],[1.53,.043,.043,C0,H0,.4,2],[1.60,.045,.045,H0,H0,0,2]], 0, 0, 22),
    [SK(topHex, .85), SK(o.coat || skirt ? o.bottom : o.bottom, .85), SK(o.skin)]);
  /* lengan menyatu dengan siku */
  const sleeve = o.sleeve === 'long' || o.coat || o.hijab;
  [[-1, aL], [1, aR]].forEach(([s, a]) => { const U = B(a.sh), E = B(a.el), cut = sleeve ? 0 : 1, x = s * .19;
    skinned(HUM.tube([[1.425,.02,.02,C0,U,.2,0],[1.41,.05,.05,C0,U,.45,0],[1.37,.062,.06,C0,U,.75,0],[1.31,.052,.052,U,U,0,0],[1.23,.047,.047,U,U,0,0],[1.228,.043,.043,U,U,0,cut],[1.15,.039,.04,U,U,0,cut],
      [1.11,.036,.037,U,E,.2,cut],[1.09,.035,.036,U,E,.5,cut],[1.07,.036,.036,U,E,.8,cut],[1.01,.039,.036,E,E,0,cut],[.92,.031,.028,E,E,0,cut],[.845,.026,.02,E,E,0,cut],[.83,.001,.001,E,E,0,cut]], x, 0, 14), [SK(topHex, .85), SK(o.skin)]); });
  /* kaki menyatu dengan lutut */
  [[-1, lL], [1, lR]].forEach(([s, l]) => { const T = B(l.hp), K = B(l.kn), sm = skirt ? 1 : 0;
    skinned(HUM.tube([[.94,.02,.02,P,P,0,0],[.91,.078,.084,P,T,.35,0],[.85,.082,.088,P,T,.8,0],[.74,.071,.077,T,T,0,0],[.62,.058,.063,T,T,0,0],[.56,.05,.055,T,T,0,0],
      [.53,.049,.053,T,K,.2,0],[.50,.048,.052,T,K,.5,sm],[.47,.047,.052,T,K,.8,sm],[.38,.052,.058,K,K,0,sm],[.28,.046,.05,K,K,0,sm],[.15,.036,.038,K,K,0,sm],[.07,.036,.038,K,K,0,sm],[.05,.001,.001,K,K,0,sm]], s * .09, 0, 16, 1.09), [SK(o.bottom, .85), SK(o.skin)]); });
  if (skirt) skinned(HUM.tube([[.965,w[0]+.018,.102,P,P,0,0],[.9,w[1]+.014,.128,P,P,0,0],[.74,w[1]+.02,.14,P,P,0,0],[.56,w[1]+.028,.15,P,P,0,0]], 0, 0, 22), [GFX.mat(o.bottom, { roughness: .85, skinning: true, side: THREE.DoubleSide })]);
  if (o.coat) skinned(HUM.tube([[1.06,w[2]+.012,.1,P,C0,.4,0],[.93,w[1]+.012,.125,P,P,0,0],[.72,w[1]+.022,.135,P,P,0,0]], 0, 0, 22), [GFX.mat(coatHex, { roughness: .75, skinning: true, side: THREE.DoubleSide })]);
  /* sepatu */
  [lL, lR].forEach(l => { const u = GFX.mesh(GFX.rbox(.094, .062, .205, .03), shoe, 0, -.038, .042); l.an.add(u); l.an.add(GFX.mesh(GFX.rbox(.1, .022, .215, .01), GFX.mat('#d8d2c8', { roughness: .8 }), 0, -.074, .042)); });
  /* tangan berjari */
  [[-1, aL], [1, aR]].forEach(([s, a]) => { const hm = o.gloves ? GFX.mat('#6cc3e0', { roughness: .5 }) : skin, hand = new THREE.Group(); hand.position.y = -.265; a.el.add(hand);
    hand.add(GFX.mesh(GFX.rbox(.026, .06, .055, .012), hm, 0, -.028, 0, { noCast: 1 }));
    for (let i = 0; i < 4; i++) { const f = GFX.mesh(GFX.limb(i === 1 || i === 2 ? .056 : .046, .0085, .007, 6), hm, 0, -.055, -.02 + i * .0135, { noCast: 1 }); f.rotation.z = -s * .22; hand.add(f); }
    const th = GFX.mesh(GFX.limb(.046, .011, .008, 6), hm, -s * .012, -.012, .028, { noCast: 1 }); th.rotation.set(-.55, 0, -s * .3); hand.add(th); });
  /* ---- kepala ---- */
  const face = new THREE.Group(); face.scale.setScalar(o.headScale || 1.1); head.add(face);
  const add = (g, m, x, y, z) => { const q = GFX.mesh(g, m, x, y, z, { noCast: 1 }); face.add(q); return q; };
  const hm = GFX.mesh(HUM.headGeo(female), skin, 0, .12, 0); face.add(hm);
  const eyeM = GFX.mat('#24150f', { roughness: .15 }), wM = GFX.mat('#f4efe9', { roughness: .3 }), lipM = GFX.mat(female ? '#b9554c' : GFX.lerpHex(o.skin, '#8a3b30', .4), { roughness: .4 }), shade = GFX.mat(GFX.lerpHex(o.skin, '#6a2f22', .18), { roughness: .65 }), eyes = [];
  [-1, 1].forEach(s => { const wq = add(GFX.sph(.015, 12, 10), wM, s * .037, .132, .087); wq.scale.set(1.15, .7, .55);
    const iris = new THREE.Group(); iris.position.set(s * .037, .132, .0945); iris.add(GFX.mesh(GFX.sph(.0078, 10, 8), eyeM, 0, 0, 0, { noCast: 1 })); iris.add(GFX.mesh(GFX.sph(.0024, 6, 5), wM, .003, .003, .0072, { noCast: 1 })); face.add(iris); eyes.push(wq, iris);
    const lid = add(GFX.sph(.018, 12, 8), shade, s * .037, .1425, .083); lid.scale.set(1.15, .32, .6);
    const eb = add(GFX.sph(.02, 10, 6), GFX.mat(o.hair, { roughness: .8 }), s * .039, .162, .092); eb.scale.set(1.15, female ? .14 : .2, .25); eb.rotation.z = -s * .1;
    const ear = add(GFX.sph(.022, 10, 8), skin, s * .102, .118, -.006); ear.scale.set(.42, 1.15, .72);
    add(GFX.sph(.0085, 8, 6), shade, s * .011, .096, .1); });
  const br = add(GFX.cyl(.0065, .012, .05, 8), skin, 0, .118, .101); br.rotation.x = -.22; add(GFX.sph(.0135, 12, 10), skin, 0, .096, .106);
  const mouth = add(GFX.sph(.022, 14, 10), lipM, 0, .063, .092); mouth.scale.set(1.05, .22, .42);
  if (o.beard) { const bd = add(GFX.sph(.062, 16, 12), GFX.mat(o.hair, { roughness: .9 }), 0, .035, .045); bd.scale.set(1.05, .55, .9); const ms = add(GFX.sph(.022, 10, 8), GFX.mat(o.hair, { roughness: .9 }), 0, .077, .097); ms.scale.set(1.5, .3, .4); }
  /* rambut / kerudung */
  const hs = o.hs || 'short';
  if (o.hijab) { const hj = GFX.mat(o.hijab, { roughness: .8, side: THREE.DoubleSide });
    const dome = add(new THREE.SphereGeometry(.121, 30, 20, Math.PI / 2 + .82, Math.PI * 2 - 1.64), hj, 0, .128, -.006); dome.scale.set(1, 1.2, 1.1);
    const brow = add(new THREE.TorusGeometry(.094, .013, 8, 30, Math.PI), hj, 0, .168, .048); brow.rotation.x = -.35;
    const cape = add(GFX.lathe([[.19,-.17],[.205,-.11],[.165,-.02],[.1,.045],[.078,.08]], 28), hj, 0, -.035, -.008); cape.scale.set(1.05, 1, .74); }
  else if (hs !== 'bald') { const cap = add(new THREE.SphereGeometry(.112, 30, 18, 0, Math.PI * 2, 0, Math.PI * .5), hairM, 0, .137, -.006); cap.scale.set(1, 1.13, 1.08); cap.rotation.x = -.42;
    const back = add(new THREE.SphereGeometry(.108, 24, 16, Math.PI, Math.PI, Math.PI * .3, Math.PI * .42), hairM, 0, .132, -.006); back.scale.set(1.01, 1.1, 1.06);
    if (!female) [-1, 1].forEach(s => { const sb = add(GFX.sph(.02, 8, 6), hairM, s * .094, .15, .035); sb.scale.set(.35, 1.2, .9); });
    if (female && hs === 'short') { const bk = add(GFX.sph(.1, 20, 14), hairM, 0, .075, -.035); bk.scale.set(1.14, 1.0, .82); }
    if (hs === 'long') { const bk = add(GFX.lathe([[.001,-.2],[.085,-.18],[.112,-.08],[.112,.04],[.08,.1]], 24), hairM, 0, .08, -.035); bk.scale.set(1.05, 1, .68); }
    if (hs === 'bun') add(GFX.sph(.052, 16, 12), hairM, 0, .19, -.105);
    if (hs === 'peci') { const pc = add(GFX.cyl(.09, .103, .072, 24), GFX.mat('#17130f', { roughness: .8 }), 0, .228, -.004); pc.rotation.x = -.08; } }
  if (o.nurseCap) { const nc = add(GFX.rbox(.14, .035, .1, .012), GFX.mat('#ffffff', { roughness: .7 }), 0, .245, .012); nc.rotation.x = -.15; add(GFX.box(.03, .012, .004), GFX.mat('#dd3333'), 0, .246, .064); }
  if (o.glasses) { const gm = GFX.mat('#222222', { roughness: .3, metalness: .6 }); [-1, 1].forEach(s => add(new THREE.TorusGeometry(.024, .003, 6, 20), gm, s * .037, .132, .104)); add(GFX.box(.028, .003, .003), gm, 0, .136, .106); }
  /* detail baju (koordinat relatif dada) */
  const dress = (g, m, x, y, z) => { const q = GFX.mesh(g, m, x, y, z, { noCast: 1 }); chest.add(q); return q; };
  if (o.coat) { const sm = GFX.mat(o.shirt || '#6fa8dc', { roughness: .8 }); const v = dress(GFX.box(.075, .17, .008), sm, 0, .3, .108); v.rotation.x = -.06;
    [-1, 1].forEach(s => { const lp = dress(GFX.box(.036, .2, .01), GFX.mat('#ffffff', { roughness: .7 }), s * .046, .29, .115); lp.rotation.z = -s * .2; }); for (let i = 0; i < 3; i++) dress(GFX.sph(.008, 8, 6), GFX.mat('#b9c0c8'), 0, .17 - i * .07, .104 - i * .006); }
  else if (!o.hijab) { const col = dress(new THREE.TorusGeometry(.052, .009, 8, 24), GFX.mat(GFX.lerpHex(o.top, '#000000', .25), { roughness: .8 }), 0, .38, .006); col.rotation.x = Math.PI / 2 - .25; }
  if (o.steth) { const sm = GFX.mat('#2b2f36', { roughness: .4, metalness: .3 }); [-1, 1].forEach(s => { const t = dress(GFX.cyl(.006, .006, .19, 8), sm, s * .05, .3, .122); t.rotation.z = s * .22; });
    const cp = dress(GFX.cyl(.021, .021, .012, 16), GFX.mat('#b7bcc4', { roughness: .25, metalness: .8 }), -.028, .2, .122); cp.rotation.x = Math.PI / 2; }
  if (o.lencana) { dress(GFX.box(.05, .03, .01), GFX.mat('#f2c14e', { roughness: .3, metalness: .7 }), -.08, .3, .112); }
  root.updateMatrixWorld(true); const skel = new THREE.Skeleton(bones); meshes.forEach(m => m.bind(skel));
  return { root, body, pelvis, chest, head, eyes, mouth, aL, aR, lL, lR, sc, skel, ph: 0, cur: {}, o, bob: 0, blink: Math.random() * 4, talk: 0, nod: 0, sym: null, limp: false, amp: 0, clk: Math.random() * 20 };
};

HUM.ease = (H, k, v, dt, sp) => { const c = H.cur[k] === undefined ? v : H.cur[k]; const n = c + (v - c) * (1 - Math.exp(-(sp || 12) * dt)); H.cur[k] = n; return n; };
/* st: {mv:0..1, pose:'stand'|'sit'|'lie', act:null|'exam'|'write'|'talk'|'wave'|'hurt', t} */
HUM.anim = function (H, dt, st) {
  const e = (k, v, sp) => HUM.ease(H, k, v, dt, sp), pi = Math.PI, sin = Math.sin, cos = Math.cos, t = st.t || 0;
  H.clk += dt;
  /* fase langkah mengikuti jarak yang benar-benar ditempuh, jadi kaki tidak meluncur */
  const x = +H.root.position.x || 0, z = +H.root.position.z || 0; let dist = H.lx === undefined ? 0 : Math.hypot(x - H.lx, z - H.lz); H.lx = x; H.lz = z; if (dist > .5) dist = 0;
  const walking = st.pose === 'stand' && st.mv > .3; if (walking) H.ph += dist * 2 * pi / (1.25 * H.sc);
  H.amp += ((walking ? 1 : 0) - H.amp) * (1 - Math.exp(-9 * dt)); const m = H.amp, idle = 1 - m, ph = H.ph, s1 = sin(ph), c1 = cos(ph);
  /* a = sisi kiri, b = sisi kanan */
  const P = { tl: s1 * .55 * m, tr: -s1 * .55 * m, kl: (Math.max(0, -c1) * 1.05 + .08) * m, kr: (Math.max(0, c1) * 1.05 + .08) * m, fl: 0, fr: 0,
    al: -s1 * .5 * m + .02, ar: s1 * .5 * m + .02, el: -.18 - (.25 + Math.max(0, s1) * .35) * m, er: -.18 - (.25 + Math.max(0, -s1) * .35) * m,
    zl: -.09, zr: .09, yl: 0, yr: 0, cx: .07 * m, cy: s1 * .11 * m, cz: 0, py: -s1 * .09 * m, pz: s1 * .035 * m, hx: 0, hy: -s1 * .05 * m, hz: 0,
    bob: (Math.abs(c1) * .045 - .022) * m, brx: 0 };
  P.fl = -(P.tl + P.kl) * .65; P.fr = -(P.tr + P.kr) * .65;
  const breath = sin(H.clk * 1.7); P.cx += breath * .012 * idle; P.al += breath * .02 * idle; P.ar += breath * .02 * idle;
  if (st.pose === 'stand' && !st.act) { const sway = sin(H.clk * .45); P.pz += sway * .035 * idle; P.cz -= sway * .025 * idle; P.tl += Math.max(0, sway) * -.06 * idle; P.kl += Math.max(0, sway) * .12 * idle; P.tr += Math.max(0, -sway) * -.06 * idle; P.kr += Math.max(0, -sway) * .12 * idle;
    P.hy += sin(H.clk * .31) * sin(H.clk * .73) * .7 * idle; P.hx += sin(H.clk * .57) * .05 * idle; }
  if (st.pose === 'sit') { Object.assign(P, { tl: -1.52, tr: -1.52, kl: 1.5 + sin(H.clk * .6) * .05, kr: 1.5, fl: 0, fr: 0, al: -.38, ar: -.38, el: -1.0, er: -1.0, yl: .25, yr: -.25, bob: 0, py: 0, pz: 0 });
    P.cx = .03 + breath * .012; P.hy += sin(H.clk * .4) * .25; if (sin(H.clk * .23) > .86) { P.tr = -1.72; P.kr = 1.25; } }
  if (st.pose === 'lie') Object.assign(P, { tl: 0, tr: 0, kl: .06, kr: .06, al: .05, ar: .05, el: -.15, er: -.15, zl: -.14, zr: .14, brx: -pi / 2, bob: 0, cx: breath * .02, cy: 0, py: 0, pz: 0, hy: sin(H.clk * .3) * .2 });
  const act = st.act;
  if (act === 'exam') { P.cx += .22; P.ar = -1.15 + sin(t * 3) * .14; P.er = -.65 + sin(t * 4.2) * .12; P.al = -.7; P.el = -1.25; P.hx = .2; P.hy = sin(t * 1.3) * .12; }
  else if (act === 'write') { P.cx += .12; P.ar = -.72 + sin(t * 11) * .025; P.er = -1.2; P.yr = -.35 + sin(t * 7) * .07; P.al = -.6; P.el = -1.15; P.yl = .5; P.hx = .32 + (sin(t * 1.1) > .7 ? -.28 : 0); }
  else if (act === 'talk' || H.talk > 0) { P.ar = -.55 + sin(t * 3.1) * .22; P.er = -1.15 + sin(t * 4.3) * .3; P.yr = -.2 + sin(t * 2.2) * .25; P.al = -.3 + sin(t * 2.4 + 1) * .12; P.el = -.8 + sin(t * 3.3) * .2; P.hx = sin(t * 5) * .05; P.hz = sin(t * 1.7) * .09; }
  else if (act === 'wave') { P.ar = -2.7; P.er = -.6 + sin(t * 9) * .6; P.zr = .3; }
  if (H.nod > 0) P.hx += Math.max(0, sin(H.nod * 9)) * .2;
  /* gestur sesuai keluhan; l = tangan kiri, r = tangan kanan */
  const sym = act === 'hurt' ? 'belly' : (st.pose !== 'lie' && !act && H.sym !== 'angry') ? H.sym : null;
  if (sym) { const cyc = H.clk % 4.2, burst = cyc < 1.3 ? sin(cyc / 1.3 * pi) : 0, on = burst > .15, talking = H.talk > 0;
    const hand = (side, sh, el, inward) => { const r = side === 'r'; P[r ? 'ar' : 'al'] = sh; P[r ? 'er' : 'el'] = el; P[r ? 'yr' : 'yl'] = r ? -inward : inward; };
    if (sym === 'belly') { hand('r', -.22, -1.55, 1.35); hand('l', -.16, -1.45, 1.3); P.cx += .24 + burst * .14; P.hx += .14; if (walking) P.bob -= .02; }
    else if (sym === 'chest') { hand('r', -.32, -2.05, 1.3); P.cx += .1 + sin(H.clk * 5) * .045; P.hx -= .04; }
    else if (sym === 'head' && !talking) { hand('r', -1.5, -2.4, .25); P.hz -= .1; P.hx += .16; P.ar += sin(H.clk * 3) * .04; }
    else if (sym === 'back') { hand('l', .85, -1.45, .9); P.cx += .2; }
    else if (sym === 'cough' && on) { hand('r', -.75, -2.35, .5); P.cx += .2 + Math.max(0, sin(H.clk * 17)) * .17 * burst; P.hx += .2; }
    else if (sym === 'sneeze' && on) { hand('r', -.8, -2.35, .5); hand('l', -.7, -2.2, .5); const snap = cyc < .65 ? -.15 : .38; P.cx += snap; P.hx += snap; }
    else if (sym === 'scratch' && cyc < 2.4) { hand('l', -.45, -1.25, .5); hand('r', -.55, -1.5 + sin(H.clk * 19) * .16, 1.2); P.hx += .22; P.hy = -.15; }
    else if (sym === 'shiver') { hand('r', -.45, -1.9, 1.25); hand('l', -.38, -2.0, 1.25); P.cz += sin(H.clk * 43) * .016; P.hz += sin(H.clk * 37) * .025; P.cx += .12; }
    else if (sym === 'cry') { hand('r', -1.0, -2.3, .45); hand('l', -1.0, -2.3, .45); P.cz += sin(H.clk * 7) * .05; P.hx += .25; }
    else if (sym === 'weak') { P.cx += .18; P.hx += .2; P.pz += sin(H.clk * .9) * .04 * idle; } }
  if (H.sym === 'angry' && st.pose !== 'lie') { const j = sin(H.clk * 11); P.ar = -1.42 + j * .13; P.er = -.45 - Math.abs(j) * .25; P.yr = -.25; P.al = .2; P.el = -1.75; P.zl = -.55; P.yl = .9; P.cx = .14 + j * .025; P.hx = .05; P.hy = sin(H.clk * 6) * .16; }
  if (H.limp && walking) { P.tr *= .45; P.kr *= .35; P.bob -= Math.max(0, -s1) * .05 * m; P.cz += Math.max(0, -s1) * .1 * m; }
  H.lL.hp.rotation.x = e('tl', P.tl); H.lR.hp.rotation.x = e('tr', P.tr); H.lL.kn.rotation.x = e('kl', P.kl); H.lR.kn.rotation.x = e('kr', P.kr); H.lL.an.rotation.x = e('fl', P.fl); H.lR.an.rotation.x = e('fr', P.fr);
  [['L', H.aL, 'l'], ['R', H.aR, 'r']].forEach(([k, a, q]) => { a.sh.rotation.x = e('a' + q, P['a' + q]); a.sh.rotation.y = e('y' + q, P['y' + q]); a.sh.rotation.z = e('z' + q, P['z' + q]); a.el.rotation.x = e('e' + q, P['e' + q]); });
  H.pelvis.position.y = .92 + P.bob * .8; H.pelvis.rotation.y = e('py', P.py); H.pelvis.rotation.z = e('pz', P.pz);
  H.chest.rotation.x = e('cx', P.cx); H.chest.rotation.y = e('cy', P.cy); H.chest.rotation.z = e('cz', P.cz, 24); H.chest.scale.z = 1 + breath * .014;
  H.body.rotation.x = e('brx', P.brx, 8);
  H.head.rotation.x = e('hx', P.hx, 8); H.head.rotation.y = e('hy', (st.look || 0) + P.hy, 5); H.head.rotation.z = e('hz', P.hz, 8);
  /* kedip & gerak mulut */
  H.blink -= dt; if (H.blink < -.13) H.blink = 1.8 + Math.random() * 3.5; const lid = H.blink < 0 ? .12 : 1; H.eyes.forEach((q, i) => q.scale.y = (i % 2 ? 1 : .8) * lid);
  const speak = H.talk > 0 || act === 'talk' || H.sym === 'angry'; H.mouth.scale.y = speak ? .25 + Math.abs(sin(H.clk * 13)) * .55 : .22;
  H.talk = Math.max(0, H.talk - dt); H.nod = Math.max(0, H.nod - dt);
};

/* ---- pembuat karakter siap pakai ---- */
HUM.patient = function (age, g, big) {
  const kid = age < 13, elder = age > 58;
  const o = { g, skin: D.pick(D.SKIN), hair: elder ? D.pick(['#8b8b8b', '#c9c9c9', '#8b8b8b']) : D.pick(D.HAIR.slice(0, 4)), top: D.pick(D.CLOTH), bottom: D.pick(['#2e3a52', '#3b3b3b', '#5b4a3a', '#2f4f4f', '#4a4e69', '#6b705c']), sleeve: Math.random() < .4 ? 'long' : 'short' };
  if (kid) { o.h = .55 + age * .028; o.headScale = 1.28; o.bottom = D.pick(['#3d85c6', '#6b705c', '#c27ba0', '#f1c232']); }
  else o.h = D.rnd(.93, 1.05) * (g === 'f' ? .96 : 1);
  if (g === 'f') { o.hs = D.pick(['long', 'bun', 'short', 'long']); if (!kid && Math.random() < .3) { o.hijab = D.pick(['#d98aa6', '#7fb2a5', '#c9a96e', '#6c8ebf', '#a37fbf', '#e8e0d0']); o.sleeve = 'long'; } if (kid && Math.random() < .12) o.hijab = '#f0b6c8'; if (!o.hijab && Math.random() < .35) o.skirt = 1; }
  else { o.hs = elder && Math.random() < .35 ? 'bald' : (Math.random() < .13 && !kid ? 'peci' : 'short'); }
  if (elder) o.h *= .97;
  return HUM.make(o);
};
HUM.staff = function (role, g, hijab) {
  const o = { g, skin: D.pick(D.SKIN), hair: D.pick(D.HAIR.slice(0, 3)), hs: g === 'f' ? D.pick(['bun', 'long', 'short']) : 'short', h: g === 'f' ? .97 : 1.02, shoe: '#f2f2f2', sleeve: 'long' };
  if (g === 'f' && hijab) o.hijab = '#ffffff';
  if (role === 'resepsionis') { o.top = '#23364f'; o.bottom = '#2b2b30'; o.shoe = '#222'; if (g === 'f' && hijab) o.hijab = '#c9d6e8'; }
  if (role === 'perawat') { o.top = '#2aa6a0'; o.bottom = '#2aa6a0'; o.nurseCap = !hijab; o.sleeve = 'short'; if (hijab) o.hijab = '#2aa6a0'; }
  if (role === 'apoteker') { o.top = '#3a8f5c'; o.bottom = '#2d3f35'; o.coat = 1; o.shirt = '#9ad0b0'; }
  if (role === 'analis') { o.top = '#4a5f9e'; o.bottom = '#2b3350'; o.coat = 1; o.glasses = 1; o.gloves = 1; o.shirt = '#9fb4e0'; }
  if (role === 'cs') { o.top = '#2d6fb7'; o.bottom = '#24384f'; o.sleeve = 'short'; }
  if (role === 'dokter') { o.top = '#2e7d6f'; o.bottom = '#2c3340'; o.coat = 1; o.steth = 1; o.shirt = '#6fa8dc'; }
  return HUM.make(o);
};
HUM.player = function (p) {
  const o = { g: p.g, skin: p.skin, hair: p.g === 'f' ? '#1b1512' : '#1b1512', hs: p.g === 'f' ? 'long' : 'short', top: '#2e7d6f', bottom: '#2c3340', coat: 1, steth: 1, shirt: '#6fa8dc', shoe: '#2a2623', h: p.g === 'f' ? .98 : 1.03, sleeve: 'long' };
  if (p.g === 'f' && p.hijab) o.hijab = '#f4f4f4';
  return HUM.make(o);
};
