'use strict';
/* ====== KARAKTER MANUSIA 3D (dibangun dari bentuk organik: lathe, kapsul, bola) ====== */
const HUM = {};
HUM.make = function (o) {
  const sc = o.h || 1, female = o.g === 'f';
  const skin = GFX.mat(o.skin, { roughness: .55 }), cloth = GFX.mat(o.top, { roughness: .85 }), pants = GFX.mat(o.bottom, { roughness: .85 }),
        shoe = GFX.mat(o.shoe || '#2a2623', { roughness: .5 }), hairM = GFX.mat(o.hair, { roughness: .7 });
  const root = new THREE.Group(), body = new THREE.Group(); body.scale.setScalar(sc); root.add(body);
  const pelvis = new THREE.Group(); pelvis.position.y = .92; body.add(pelvis);
  const add = (p, m) => { p.add(m); return m; };
  const dbl = c => { const m = c.clone(); m.side = THREE.DoubleSide; return m; };
  /* torso */
  const tp = female ? [[.001,0],[.15,.01],[.165,.08],[.14,.22],[.152,.36],[.165,.45],[.15,.51],[.09,.553],[.001,.565]]
                    : [[.001,0],[.14,.01],[.155,.08],[.15,.2],[.17,.34],[.186,.44],[.16,.51],[.09,.555],[.001,.565]];
  const torso = GFX.mesh(GFX.lathe(tp, 18), dbl(cloth)); torso.scale.set(1, 1, .72); pelvis.add(torso);
  /* pinggul/celana atas */
  const hip = GFX.mesh(GFX.sph(.16, 16, 10), pants, 0, .02, 0); hip.scale.set(1, .6, .75); pelvis.add(hip);
  /* leher & kepala */
  const neck = GFX.mesh(GFX.cyl(.042, .048, .1, 12), skin, 0, .6, 0, { noCast: 1 }); pelvis.add(neck);
  const head = new THREE.Group(); head.position.set(0, .58, 0); pelvis.add(head);
  if (o.headScale) head.scale.setScalar(o.headScale);
  const cr = GFX.mesh(GFX.sph(.105, 24, 18), skin, 0, .13, 0); cr.scale.set(1, 1.12, 1.04); head.add(cr);
  const ch = GFX.mesh(GFX.sph(.075, 18, 12), skin, 0, .06, .032, { noCast: 1 }); ch.scale.set(1, .9, 1); head.add(ch);
  const eyeM = GFX.mat('#1a1210', { roughness: .2 }), wM = GFX.mat('#f6f2ec', { roughness: .4 });
  [-1, 1].forEach(s => { const w = GFX.mesh(GFX.sph(.017, 10, 8), wM, s * .04, .14, .09, { noCast: 1 }); w.scale.set(1, .8, .6); head.add(w);
    head.add(GFX.mesh(GFX.sph(.0105, 8, 6), eyeM, s * .04, .14, .098, { noCast: 1 }));
    const eb = GFX.mesh(GFX.box(.04, .008, .01), hairM, s * .042, .168, .098, { noCast: 1 }); eb.rotation.z = -s * .12; head.add(eb);
    if (!o.hijab || true) { const ea = GFX.mesh(GFX.sph(.02, 8, 6), skin, s * .105, .125, 0, { noCast: 1 }); ea.scale.set(.5, 1, .8); head.add(ea); } });
  head.add(GFX.mesh(GFX.sph(.017, 10, 8), GFX.mat(GFX.lerpHex(o.skin, '#7a3a2a', .12), { roughness: .5 }), 0, .108, .108, { noCast: 1 }));
  head.add(GFX.mesh(GFX.box(.042, .008, .006), GFX.mat(female ? '#b3483f' : '#9a5a4a', { roughness: .4 }), 0, .066, .106, { noCast: 1 }));
  /* rambut / kerudung */
  const hs = o.hs || 'short';
  if (o.hijab) {
    const hj = GFX.mat(o.hijab, { roughness: .8, side: THREE.DoubleSide });
    const dome = GFX.mesh(new THREE.SphereGeometry(.12, 24, 16, Math.PI / 2 + .62, Math.PI * 2 - 1.24, 0, Math.PI), hj, 0, .125, -.005); dome.scale.set(1, 1.14, 1.08); head.add(dome);
    const brow = GFX.mesh(new THREE.TorusGeometry(.098, .012, 8, 24, Math.PI * 1.0), hj, 0, .185, .02); brow.rotation.set(.1, 0, 0); head.add(brow);
    const cape = GFX.mesh(GFX.lathe([[.001,-.2],[.17,-.18],[.215,-.1],[.17,0],[.11,.055],[.085,.1]], 20), hj, 0, -.04, -.012); cape.scale.set(1, 1, .8); head.add(cape);
  } else if (hs === 'bald') { /* tanpa rambut */ }
  else {
    const cap = GFX.mesh(new THREE.SphereGeometry(.114, 22, 14, 0, Math.PI * 2, 0, Math.PI * (hs === 'peci' ? .42 : .5)), dbl(hairM), 0, .125, -.004); cap.scale.set(1, 1.12, 1.07); cap.rotation.x = hs === 'peci' ? -.15 : -.5; head.add(cap);
    if (hs === 'long') { const bk = GFX.mesh(GFX.sph(.1, 14, 10), hairM, 0, -.01, -.06); bk.scale.set(1.0, 1.9, .75); head.add(bk); }
    if (hs === 'bun') head.add(GFX.mesh(GFX.sph(.05, 12, 10), hairM, 0, .22, -.09));
    if (hs === 'peci') { const pc = GFX.mesh(GFX.cyl(.088, .1, .075, 20), GFX.mat('#17130f', { roughness: .8 }), 0, .225, 0); pc.rotation.x = -.08; head.add(pc); }
  }
  if (o.nurseCap) { const nc = GFX.mesh(GFX.rbox(.14, .035, .1, .012), GFX.mat('#ffffff', { roughness: .7 }), 0, .225, .02); nc.rotation.x = -.15; head.add(nc);
    head.add(GFX.mesh(GFX.box(.03, .012, .004), GFX.mat('#d33', {}), 0, .226, .072, { noCast: 1 })); }
  if (o.glasses) { const gm = GFX.mat('#222', { roughness: .3, metalness: .6 }); [-1, 1].forEach(s => { const r = GFX.mesh(new THREE.TorusGeometry(.027, .004, 6, 14), gm, s * .042, .14, .104, { noCast: 1 }); head.add(r); });
    head.add(GFX.mesh(GFX.box(.02, .004, .004), gm, 0, .142, .108, { noCast: 1 })); }
  /* jas dokter */
  if (o.coat) {
    const cm = GFX.mat('#f7f8fa', { roughness: .75, side: THREE.DoubleSide });
    const cp = [[.2,-.42],[.19,-.25],[.176,-.05],[.162,.12],[.155,.25],[.172,.38],[.192,.46],[.165,.52],[.095,.557],[.001,.568]];
    const coat = GFX.mesh(GFX.lathe(cp, 20), cm, 0, 0, 0); coat.scale.set(1.04, 1, .8); pelvis.add(coat);
    const shirt = GFX.mesh(GFX.box(.1, .27, .01), GFX.mat(o.shirt || '#6fa8dc', { roughness: .8 }), 0, .4, .137, { noCast: 1 }); shirt.rotation.x = .04; pelvis.add(shirt);
    [-1, 1].forEach(s => { const lp = GFX.mesh(GFX.box(.05, .26, .012), cm, s * .062, .4, .144, { noCast: 1 }); lp.rotation.z = s * .22; pelvis.add(lp); });
  }
  if (o.steth) { const sm = GFX.mat('#2b2f36', { roughness: .4, metalness: .3 });
    const a = GFX.mesh(new THREE.TorusGeometry(.085, .008, 8, 20), sm, 0, .52, .0, { noCast: 1 }); a.rotation.x = Math.PI / 2; a.scale.set(1.1, .9, 1); pelvis.add(a);
    const b = GFX.mesh(new THREE.TorusGeometry(.07, .007, 8, 16, Math.PI), sm, 0, .52, .095, { noCast: 1 }); b.rotation.set(0, 0, Math.PI); b.scale.set(1, 3.2, 1); pelvis.add(b);
    const cpc = GFX.mesh(GFX.cyl(.021, .021, .012, 14), GFX.mat('#b7bcc4', { roughness: .25, metalness: .8 }), 0, .27, .13, { noCast: 1 }); cpc.rotation.x = Math.PI / 2; pelvis.add(cpc); }
  /* lengan */
  const sleeveM = o.coat ? GFX.mat('#f7f8fa', { roughness: .75 }) : cloth, foreM = (o.sleeve === 'long' || o.coat) ? sleeveM : skin;
  const mkArm = s => { const sh = new THREE.Group(); sh.position.set(s * .195, .5, 0); pelvis.add(sh);
    sh.add(GFX.mesh(GFX.sph(.055, 12, 10), sleeveM));
    sh.add(GFX.mesh(GFX.limb(.29, .046, .038, 12), sleeveM));
    const el = new THREE.Group(); el.position.y = -.285; sh.add(el);
    el.add(GFX.mesh(GFX.limb(.26, .038, .03, 12), foreM));
    const hd = GFX.mesh(GFX.sph(.032, 10, 8), o.gloves ? GFX.mat('#6cc3e0', { roughness: .5 }) : skin, 0, -.29, 0, { noCast: 1 }); hd.scale.set(.9, 1.15, .65); el.add(hd);
    return { sh, el }; };
  const aL = mkArm(-1), aR = mkArm(1);
  /* kaki */
  const mkLeg = s => { const hp = new THREE.Group(); hp.position.set(s * .09, 0, 0); pelvis.add(hp);
    const legM = (o.skirt && female) ? skin : pants;
    hp.add(GFX.mesh(GFX.limb(.45, .08, .056, 12), pants));
    const kn = new THREE.Group(); kn.position.y = -.44; hp.add(kn);
    kn.add(GFX.mesh(GFX.limb(.44, .054, .04, 12), legM === skin ? skin : pants));
    const ft = GFX.mesh(GFX.rbox(.095, .065, .21, .028), shoe, 0, -.435, .045); kn.add(ft);
    return { hp, kn }; };
  const lL = mkLeg(-1), lR = mkLeg(1);
  root.traverse(m => { if (m.isMesh && m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius < .04) m.castShadow = false; });
  const H = { root, body, pelvis, head, aL, aR, lL, lR, sc, ph: 0, cur: {}, o, bob: 0 };
  return H;
};

HUM.ease = (H, k, v, dt, sp) => { const c = H.cur[k] === undefined ? v : H.cur[k]; const n = c + (v - c) * (1 - Math.exp(-(sp || 12) * dt)); H.cur[k] = n; return n; };
/* st: {mv:0..1, pose:'stand'|'sit'|'lie', act:null|'exam'|'write'|'talk'|'wave', t} */
HUM.anim = function (H, dt, st) {
  const e = (k, v, sp) => HUM.ease(H, k, v, dt, sp), pi = Math.PI;
  H.ph += dt * 7.5 * st.mv; const sw = Math.sin(H.ph) * .75 * st.mv, kb = Math.max(0, Math.cos(H.ph)) * .8 * st.mv, kb2 = Math.max(0, -Math.cos(H.ph)) * .8 * st.mv;
  let tl = sw, tr = -sw, kl = kb2, kr = kb, al = -sw * .9, ar = sw * .9, el = -.2 - st.mv * .3, er = el, bob = Math.abs(Math.sin(H.ph)) * .025 * st.mv, ry = 0, rx = 0, ro = 0;
  let pel = .92, bodyRot = 0, shr = ar, elr = er;
  if (st.pose === 'sit') { tl = tr = -pi / 2 + .05; kl = kr = pi / 2 - .05; al = ar = -.35; el = er = -1.1; pel = .92; bob = 0; }
  if (st.pose === 'lie') { tl = tr = 0; kl = kr = .05; al = ar = .05; el = er = -.15; bodyRot = -pi / 2; bob = 0; }
  const t = st.t || 0;
  if (st.act === 'exam') { shr = -1.25 + Math.sin(t * 5) * .08; elr = -.7; }
  else if (st.act === 'write') { shr = -.75 + Math.sin(t * 9) * .04; elr = -1.2; }
  else if (st.act === 'talk') { shr = -.6 + Math.sin(t * 3.1) * .25; elr = -.9 + Math.sin(t * 4.3) * .3; al = al - .1; }
  else if (st.act === 'wave') { shr = -2.7; elr = -.6 + Math.sin(t * 9) * .6; }
  else if (st.act === 'hurt') { shr = -1.0; elr = -2.0; }
  H.lL.hp.rotation.x = e('tl', tl); H.lR.hp.rotation.x = e('tr', tr); H.lL.kn.rotation.x = e('kl', kl); H.lR.kn.rotation.x = e('kr', kr);
  H.aL.sh.rotation.x = e('al', al); H.aR.sh.rotation.x = e('ar', shr); H.aL.el.rotation.x = e('el', el); H.aR.el.rotation.x = e('er', elr);
  H.aL.sh.rotation.z = e('zl', st.pose === 'lie' ? -.12 : -.06); H.aR.sh.rotation.z = e('zr', st.pose === 'lie' ? .12 : .06);
  H.pelvis.position.y = .92 + bob;
  H.body.rotation.x = e('brx', bodyRot, 8);
  H.head.rotation.x = e('hx', st.pose === 'lie' ? .0 : (st.act === 'write' ? .25 : .0)); H.head.rotation.y = e('hy', st.look || 0, 6);
  H.pelvis.rotation.x = e('prx', st.pose === 'sit' ? .0 : (st.mv > .3 ? .07 : 0));
  /* napas halus */
  H.pelvis.scale.y = 1 + Math.sin(performance.now() / 700 + H.ph) * .006;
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
  if (role === 'dokter') { o.top = '#2e7d6f'; o.bottom = '#2c3340'; o.coat = 1; o.steth = 1; o.shirt = '#6fa8dc'; }
  return HUM.make(o);
};
HUM.player = function (p) {
  const o = { g: p.g, skin: p.skin, hair: p.g === 'f' ? '#1b1512' : '#1b1512', hs: p.g === 'f' ? 'long' : 'short', top: '#2e7d6f', bottom: '#2c3340', coat: 1, steth: 1, shirt: '#6fa8dc', shoe: '#2a2623', h: p.g === 'f' ? .98 : 1.03, sleeve: 'long' };
  if (p.g === 'f' && p.hijab) o.hijab = '#f4f4f4';
  return HUM.make(o);
};
