'use strict';
/* ====== KEHIDUPAN SEKITAR: warung makan, traktir staf, bersih-bersih berproses ====== */
(function () {
/* dua warung di sisi BARAT klinik (perluasan klinik hanya ke timur & utara) */
const WR = [
  { id: 'padang', n: 'Warung Makan Bu Sri', sub: 'masakan rumahan', ic: '🍛', z: 2, col: '#ff9f8f', menu: [['Nasi rames', 18000], ['Nasi Padang lengkap', 28000]] },
  { id: 'bakso', n: 'Kedai Bakso & Kopi', sub: 'bakso · kopi · es teh', ic: '🍜', z: -7, col: '#6fd0b4', menu: [['Kopi & roti bakar', 15000], ['Bakso urat spesial', 22000]] }];
WR.forEach(w => { w.seats = []; [2, 5].forEach(dz => { const z = w.z + dz; w.seats.push({ x: -7.5, z: z + .5, f: [1, 0] }, { x: -5.5, z: z + .5, f: [-1, 0] }); }); });
F.warung = WR;
const solids = W.solids;
W.solids = () => { const a = solids(); WR.forEach(w => { a.push([-12, -10, w.z, w.z + 7], [-10, -9, w.z + 1, w.z + 6], [-7, -6, w.z + 2, w.z + 3], [-7, -6, w.z + 5, w.z + 6]); }); return a; };

const env = W.buildEnv;
W.buildEnv = function () { env.call(this);
  const S = new THREE.Group(), M = (c, r) => GFX.mat(c, { roughness: r === undefined ? .6 : r }), add = (geo, m, x, y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; S.add(q); return q; };
  const box = (w, h, d, m, x, y, z, r) => add(GFX.rbox(w, h, d, r === undefined ? .03 : r), m, x, y, z), cyl = (a, b, h, m, x, y, z) => add(GFX.cyl(a, b, h, 20), m, x, y, z);
  const lantai = M('#b8ada0', .85);
  WR.forEach(w => { const z = w.z, roof = M(w.col, .55);
    box(8.4, .03, 7.2, lantai, -7.8, .01, z + 3.5, .01);
    box(.25, 2.7, 7, M('#efe3c4', .9), -11.6, 1.35, z + 3.5);
    [z + .15, z + 6.85].forEach(pz => { cyl(.07, .07, 2.7, PM.woodD, -11.4, 1.35, pz); cyl(.07, .07, 2.45, PM.woodD, -9.1, 1.22, pz); });
    box(3.2, .1, 7.4, roof, -10.3, 2.62, z + 3.5).rotation.z = -.14;
    for (let i = 0; i < 12; i++) box(.06, .28, .55, i % 2 ? M('#f6f1e4') : roof, -8.72, 2.28, z + .48 + i * .55, .02);
    box(.8, 1.0, 4.8, PM.wood, -9.45, .5, z + 3.5); box(.95, .07, 5, PM.woodD, -9.45, 1.04, z + 3.5);
    box(.55, .42, 1.7, PM.glass, -9.45, 1.3, z + 2.4); for (let i = 0; i < 7; i++) add(GFX.sph(.1, 16, 10), M(['#c9792f', '#8f3b1f', '#e0b23c', '#5a8a3a'][i % 4]), -9.45, 1.18, z + 1.75 + i * .22).scale.y = .5;
    cyl(.26, .24, .42, PM.steel, -9.45, 1.3, z + 4.7); add(GFX.sph(.26, 24, 14), PM.steel, -9.45, 1.5, z + 4.7).scale.y = .3;
    [2, 5].forEach(dz => { const tz = z + dz + .5; box(.95, .07, .95, PM.wood, -6.5, .76, tz); cyl(.06, .06, .74, PM.steel, -6.5, .37, tz); cyl(.3, .32, .04, PM.dark, -6.5, .03, tz);
      [-.2, .2].forEach(o => { cyl(.13, .11, .03, PM.white, -6.5 + o, .81, tz); add(GFX.sph(.07, 14, 8), M('#d98a2b'), -6.5 + o, .83, tz).scale.y = .5; cyl(.035, .03, .13, PM.glass, -6.5 + o, .86, tz + .26); }); });
    w.seats.forEach(s => { box(.44, .07, .44, roof, s.x, .43, s.z); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(p => cyl(.022, .022, .42, PM.steel, s.x + p[0] * .16, .21, s.z + p[1] * .16)); });
    const face = new THREE.MeshStandardMaterial({ map: GFX.sign(w.n.toUpperCase(), w.sub), roughness: .5 }), side = M('#f4efe0');
    const sg = new THREE.Mesh(new THREE.BoxGeometry(.1, .85, 3.4), [face, side, side, side, side, side]); sg.position.set(-8.75, 3.0, z + 3.5); S.add(sg);
  });
  const path = M('#a89d90', .9); box(1.6, .02, 22, path, -2.6, .012, 2, .005);
  this.scene.add(W.merge(S));
  /* penjual di balik meja */
  F.penjual = WR.map((w, i) => { const h = HUM.make({ g: i ? 'm' : 'f', skin: D.SKIN[2], hair: '#1b1512', hs: i ? 'peci' : 'bun', hijab: i ? null : '#8a3b4a', top: i ? '#2d5f4a' : '#a5486a', bottom: '#2c2c34', sleeve: 'long' }); h.root.position.set(-10.3, 0, w.z + 3.5); h.root.rotation.y = Math.PI / 2; W.scene.add(h.root); return h; });
};
const clamp = W.clampCam;
W.clampCam = function () { const x = this.camT.tx, z = this.camT.tz; clamp.call(this); this.camT.tx = Math.max(Math.min(x, this.camT.tx), Math.min(Math.max(x, -10), this.camT.tx)); if (x < 0) this.camT.tz = Math.max(Math.min(z, this.camT.tz), Math.min(Math.max(z, -8), this.camT.tz)); };

/* ---------- makan & traktir ---------- */
const fed = e => e.fed === G.s.day;
const takenSeats = () => new Set(G.staff.concat(G.doc).filter(e => e.meal && e.meal.seat).map(e => e.meal.seat));
const freeSeat = w => { const t = takenSeats(); return w.seats.find(s => !t.has(s)); };
F.makanPanel = function (only) { if (!G.s || G.modal || G.build) return; if (G.phase === 'summary') return;
  const belum = G.staff.filter(e => !fed(e) && !e.meal);
  const body = `<div class="note">Yang sudah makan jadi <b>semangat</b> sampai tutup: staf bekerja 25% lebih cepat, dokter berjalan lebih cepat. Sekali sehari per orang.</div>` + WR.filter(w => !only || w.id === only).map(w => `<div class="h3">${w.ic} ${w.n}</div><div class="list">` + w.menu.map((m, i) => `<div class="item mkn"><span class="t"><b>${m[0]}</b><small>${D.rp(m[1])} per orang</small></span><button class="btn" data-act="makan" data-id="${w.id}:${i}" ${fed(G.doc) || G.doc.meal ? 'disabled' : ''}>Makan sendiri</button><button class="btn p" data-act="traktir" data-id="${w.id}:${i}" ${belum.length ? '' : 'disabled'}>${belum.length ? `Traktir ${belum.length} staf` : G.staff.length ? "Staf sudah makan" : "Belum ada staf"}<small>${D.rp(m[1] * (belum.length + (fed(G.doc) || G.doc.meal ? 0 : 1)))}</small></button></div>`).join('') + '</div>').join('');
  UI.sheet(shell('Makan di Warung', 'Kas: ' + D.rp(G.s.money), body, '', '🍜'), 2); };
F.pesan = function (key, ramai) { const [id, i] = key.split(':'), w = WR.find(x => x.id === id), m = w.menu[+i], d = G.doc;
  const who = (ramai ? G.staff.filter(e => !fed(e) && !e.meal) : []).concat(!fed(d) && !d.meal ? [d] : []); if (!who.length) return;
  if (d.work && d.task && d.task.p && d.task.p.inConsult) return UI.toast('Selesaikan dulu pemeriksaannya');
  const cost = m[1] * who.length; if (G.s.money < cost) return UI.toast('Uang kurang');
  G.s.money -= cost; who.forEach(e => e.meal = { w, state: 'wait', seat: null, mahal: +i }); if (d.meal) { G.cancelWalk(); d.task = { k: 'makan' }; d.path = []; d.work = null; d.act = null; }
  if (ramai) { G.s.rep += +i ? 4 : 2; UI.toast('🍽️ Kamu mentraktir ' + (who.length - (d.meal ? 1 : 0)) + ' staf di ' + w.n); } G.sfx('coin'); };
const busy = e => e.work || e.docBusy || (e.target && !e.target.dead && (e.target.srv || e.target.nurse));
function mealStep(e) { const m = e.meal; if (m.state !== 'wait' || e.path.length || busy(e)) return; const s = freeSeat(m.w); if (!s) return; m.seat = s; m.state = 'go';
  G.goto(e, s.x, s.z, () => { if (e.meal !== m) return; m.state = 'eat'; G.work(e, 9, 'eat', () => { e.fed = G.s.day; e.meal = null; e.pose = 'stand'; G.float('😋 Semangat!', e.x, e.z, 'rep'); if (e === G.doc) e.task = null; }); }, 'sit', s.f, .47); }
const work = G.work;
G.work = function (e, dur, act, done) { work.call(this, e, e.kind === 'staff' && fed(e) && act !== 'eat' ? dur * .75 : dur, act, done); };

/* ---------- bersih-bersih: datangi noda, pel sampai bersih ---------- */
const lama = e => e.kind === 'staff' ? Math.max(2.5, 5 - e.rec.skill * .5) : 6;
F.addDirt = () => { const p = W.plot; for (let i = 0; i < 40; i++) { const x = D.ri(p.x0, p.x1), z = D.ri(p.z0, p.z1 - 1); if (!W.walk(x, z) || F.dirt.some(q => Math.floor(q.x) === x && Math.floor(q.z) === z)) continue; const d = { x: x + .5, z: z + .5, p: 0, who: null };
  d.m = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color: C('#6e5030'), roughness: .35, transparent: true, opacity: .8, depthWrite: false }); mat.userData.own = 1; d.mat = mat;
  [[0, 0, .34], [.26, .12, .17], [-.22, .2, .14], [-.12, -.28, .11], [.3, -.2, .07]].forEach(c => { const q = new THREE.Mesh(new THREE.CircleGeometry(c[2], 18), mat); q.rotation.x = -Math.PI / 2; q.position.set(c[0], .001 * Math.random(), c[1]); d.m.add(q); });
  d.m.position.set(d.x, .02, d.z); W.scene.add(d.m); d.el = document.createElement('button'); d.el.className = 'dirt'; d.el.textContent = '🧹'; d.el.onclick = () => F.suruh(d); $('bubs').appendChild(d.el); F.dirt.push(d); return; } };
function gosok(e, d) { const c = W.nearestWalk(Math.floor(d.x), Math.floor(d.z), 3) || [Math.floor(d.x), Math.floor(d.z)];
  const sx = e.x <= d.x ? -.6 : .6, tx = W.walk(Math.floor(d.x + sx), Math.floor(d.z)) ? d.x + sx : c[0] + .5, tz = W.walk(Math.floor(d.x + sx), Math.floor(d.z)) ? d.z : c[1] + .5;
  G.goto(e, tx, tz, () => { if (!F.dirt.includes(d) || d.who !== e) return; const total = lama(e); G.work(e, total * (1 - d.p), 'mop', () => F.clean(d, e === G.doc)); if (e.work) e.work.total = e.work.dur / Math.max(.05, 1 - d.p); }, 'stand', [d.x - tx || .01, d.z - tz]); }
F.suruh = d => { const doc = G.doc; if (!F.dirt.includes(d) || G.modal || G.build) return; if (F.santai && F.santai.sibuk()) return UI.toast('Selesaikan dulu pemeriksaannya');
  if (doc.task && doc.task.k === 'clean' && doc.task.d === d) return; if (d.who && d.who !== doc && d.who.work) return UI.toast('Sedang dibersihkan cleaning service');
  G.cancelWalk(); doc.meal = null; if (d.who && d.who !== doc) { d.who.path = []; d.who.cb = null; } d.who = doc; doc.task = { k: 'clean', d }; gosok(doc, d); };
const clean = F.clean;
F.clean = (d, byPlayer) => { const doc = G.doc; if (doc.task && doc.task.d === d) doc.task = null; clean(d, byPlayer); if (!byPlayer) F.count('clean'); };
const ai = G.staffAI;
G.staffAI = function (e, dt) { if (e.meal) return mealStep(e); if (e.role !== 'cs') return ai.call(this, e, dt); if (e.work || e.path.length) return;
  let d = F.dirt.find(q => q.who === e) || F.dirt.find(q => !q.who || q.who.dead || (q.who !== this.doc && q.who.meal)); if (d) { d.who = e; gosok(e, d); return; }
  if (!e.idleAt || this.t - e.idleAt > 7) { e.idleAt = this.t; const p = W.plot, x = D.ri(p.x0, p.x1), z = D.ri(p.z0, p.z1 - 1); if (W.walk(x, z)) this.goto(e, x + .5, z + .5); } };
/* gagang pel & ember */
function alat(e) { if (e.mop) return e.mop; const g = new THREE.Group(), sw = new THREE.Group(); g.add(sw);
  const st = new THREE.Mesh(GFX.cyl(.014, .014, 1.15, 10), PM.wood); st.position.set(0, .52, .42); st.rotation.x = -.62; sw.add(st); const hd = new THREE.Mesh(GFX.rbox(.34, .06, .13, .02), GFX.mat('#3a8fd8', { roughness: .8 })); hd.position.set(0, .05, .76); sw.add(hd);
  const em = new THREE.Mesh(GFX.cyl(.14, .11, .26, 20), GFX.mat('#e0a82e', { roughness: .4 })); em.position.set(.45, .13, .2); g.add(em); g.userData.sw = sw; e.h.root.add(g); return e.mop = g; }

const upd = G.update;
G.update = function (rdt) { if (!this.s) return; const d = this.doc; d.speed = fed(d) ? 2.6 : 2.1;
  if (d.meal) { if (!d.task || d.task.k !== 'makan') d.meal = null; else if (!this.modal && !this.build) mealStep(d); }
  upd.call(this, rdt);
  this.staff.concat(d).forEach(e => { const on = e.act === 'mop' && !!e.work; if (on) { alat(e).visible = true; e.mop.userData.sw.rotation.y = Math.sin(e.t * 5) * .45; } else if (e.mop) e.mop.visible = false;
    if (e.act === 'eat' && e.work) this.bub(e, '🍜', e.work.t / e.work.dur * 100, 'work'); });
  F.dirt.forEach(q => { const e = q.who; if (e && !e.dead && e.act === 'mop' && e.work) { q.p = Math.max(q.p, 1 - (e.work.dur - e.work.t) / (e.work.total || e.work.dur)); this.bub(e, '🧹', q.p * 100, 'work'); }
    q.m.scale.setScalar(1 - q.p * .7); q.mat.opacity = .8 * (1 - q.p * .75); });
  if (F.penjual) F.penjual.forEach(h => HUM.anim(h, rdt, { mv: 0, pose: 'stand', t: performance.now() / 1000 })); };
const next = G.nextDay;
G.nextDay = function () { const kotor = F.dirt.length; [this.doc].concat(this.staff).forEach(e => { e.meal = null; }); this.doc.task = null; next.call(this);
  if (kotor) { this.s.rep = Math.max(0, this.s.rep - kotor * 2); this.ui.toast('🧹 ' + kotor + ' noda tertinggal semalam: reputasi −' + kotor * 2); F.clearDirt(); } };

const act = UI.act;
UI.act = function (a, id) { if (a === 'makan' || a === 'traktir') { UI.close(); F.pesan(id, a === 'traktir'); UI.hud(); return; } act.call(UI, a, id); };
const tap = UI.tap;
UI.tap = function (x, y) { if (G.s && !G.build && !G.modal && !UI.pickEnt(x, y)) { const p = W.groundAt(x, y); if (p && p.x < -2 && p.x > -12) { const w = WR.find(w => p.z >= w.z && p.z < w.z + 7); if (w) return F.makanPanel(w.id); } } tap.call(UI, x, y); };
document.addEventListener('click', e => { if (e.target.closest('[data-makan]')) { G.sfx('click'); F.makanPanel(); } });
})();
