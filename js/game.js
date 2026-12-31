'use strict';
/* ====== LOGIKA GAME: klinik, pasien, staf, ekonomi, hari ====== */
const G = { s: null, items: [], pats: [], staff: [], doc: null, uid: 1, speed: 1, modal: 0, build: false, queueReg: [], queuePh: [], phase: 'open', spawnT: [], t: 0, dayT: 0, ui: null };
const DAYLEN = 300;

G.defState = pl => ({ v: 1, player: pl, money: 12000000, rep: 0, day: 1, plotLevel: 0, floorMap: {}, wallColor: '#f4f4f0', items: [], staff: [], xp: 0, lvl: 1, pts: 0, perks: {}, mi: 0, mp: {},
  st: { seen: 0, ok: 0, earned: 0, angry: 0, dayEarn: 0, dayPat: 0, dayOk: 0, dayAngry: 0, dayExp: 0 }, set: { q: 1, snd: 1 }, ev: {} });
G.startItems = () => { const a = []; const P = (id, x, z, r) => a.push({ id, x, z, r: r || 0 });
  [0, 1, 3, 4, 5, 6, 8, 9].forEach(z => P('wall', 8, z)); P('door', 8, 2); P('door', 8, 7); for (let x = 9; x <= 13; x++) P('wall', x, 5);
  P('reg_desk', 1, 6); P('bench', 4, 7); P('chair_wait', 1, 1); P('chair_wait', 2, 1); P('chair_wait', 3, 1); P('plant', 0, 8); P('plant', 7, 0); P('water', 6, 1); P('doc_desk', 10, 1); P('exam_bed', 12, 1); P('pharmacy', 10, 7); P('plant_big', 13, 9); P('cabinet', 13, 6); return a; };
G.startFloors = () => { const m = {}; for (let x = 9; x <= 13; x++) for (let z = 0; z <= 4; z++) m[x + ',' + z] = 'vinyl'; for (let x = 9; x <= 13; x++) for (let z = 6; z <= 9; z++) m[x + ',' + z] = 'marmer'; for (let x = 0; x <= 7; x++) for (let z = 0; z <= 3; z++) m[x + ',' + z] = 'kayu'; return m; };

G.stars = () => Math.max(1, Math.min(5, 1 + Math.floor(G.s.rep / 120)));
G.tier = () => Math.min(4, G.stars());
G.avail = c => !c.req || c.req.every(r => G.has(r));
G.has = eq => G.items.some(i => i.def.eq === eq);
G.count = id => G.items.filter(i => i.id === id).length;
G.comfort = () => G.items.reduce((a, i) => a + (i.def.cf || 0), 0);
G.perk = k => !!G.s.perks[k];

/* ---------- inisialisasi ---------- */
G.begin = function (state, fresh) {
  this.s = state; W.plotLevel = state.plotLevel; W.floorMap = state.floorMap; W.setWallColor(state.wallColor); W.buildPlot();
  this.items.forEach(i => i.mesh && W.itemsGroup.remove(i.mesh)); this.items = []; this.pats.forEach(p => this.killEnt(p)); this.pats = []; this.staff.forEach(p => this.killEnt(p)); this.staff = []; if (this.doc) this.killEnt(this.doc);
  (fresh ? this.startItems() : state.items).forEach(i => this.addItem(i.id, i.x, i.z, i.r, true)); if (fresh) { state.floorMap = this.startFloors(); W.floorMap = state.floorMap; W.buildFloors(); }
  this.refresh(); state.staff.forEach(r => r.uid = this.uid++); if (state.ended) { state.ended = 0; state.day++; } this.doc = this.mkEnt(HUM.player(state.player), 'doc'); this.place(this.doc, 3.5, 7.5); this.doc.name = 'dr. ' + state.player.name;
  state.staff.forEach(r => this.spawnStaff(r, true)); this.phase = 'open'; this.dayT = 0; this.t = 0; this.speed = 1; this.queueReg = []; this.queuePh = [];
  if (fresh) state.clockStart = 1; this.scheduleDay(); this.clock = 8 + this.dayT / 30; W.setTime(this.clock);
  W.camT.tx = W.cam.tx = 6; W.camT.tz = W.cam.tz = 5; W.camT.dist = W.cam.dist = 17; };
G.hour = () => 8 + G.dayT / 30;

G.scheduleDay = function () { const s = this.s, n = Math.floor(5 + this.stars() * 2.6 + this.comfort() / 18 + D.rnd(0, 3)); this.spawnT = []; for (let i = 0; i < n; i++) this.spawnT.push(D.rnd(4, DAYLEN * .9)); this.spawnT.sort((a, b) => a - b);
  this.forced = []; if (s.day === 1) { this.spawnT = [3, 40, 85, 130, 175, 215, 255]; }
  if (s.day > 1) { if (Math.random() < .2 && this.stars() >= 2) { this.forced.push({ k: 'vip' }); } if (Math.random() < .17 && this.tier() >= 2 && this.has('lab')) { this.forced.push({ k: 'outbreak', n: 4 }); if (this.ui) this.ui.toast('🦟 Wabah DBD di sekitar! Banyak pasien demam akan datang.'); }
    if (Math.random() < .14 + (this.tier() >= 3 ? .06 : 0) && this.tier() >= 2) this.forced.push({ k: 'emerg' }); }
  this.dayPay = 0; s.st.dayEarn = 0; s.st.dayPat = 0; s.st.dayOk = 0; s.st.dayAngry = 0; s.st.dayExp = 0; };

/* ---------- barang ---------- */
G.addItem = function (id, x, z, r, silent) { const def = D.ITEMS[id], it = { uid: this.uid++, id, x, z, r, def }; const [rw, rd] = W.size(def, r);
  if (!def.part) { it.mesh = MD.build(def); it.mesh.position.set(x + rw / 2, 0, z + rd / 2); it.mesh.rotation.y = -r * Math.PI / 2; W.itemsGroup.add(it.mesh); }
  it.sl = (def.slots || []).map(s => Object.assign(W.slotWorld(def, x, z, r, s), { occ: null, it })); this.items.push(it); if (!silent) this.refresh(); return it; };
G.evict = function (it) { const ents = new Set(); it.sl.forEach(s => { if (s.occ) ents.add(s.occ); s.occ = null; }); if (it.busy) ents.add(it.busy); it.busy = null;
  const d = this.doc; if (d.task && d.task.p && (ents.has(d.task.p))) { d.task = null; d.ready = false; d.work = null; d.act = null; d.pose = 'stand'; d.path = []; }
  ents.forEach(e => { if (e.dead) return; e.path = []; e.work = null; e.act = null; e.cb = null;
    if (e.kind === 'pat') { const st = e.state; this.dropQ(e); e.station = null; e.inConsult = false; e.ready = false; e.cancelled = false; e.pose = 'stand'; e.lie = null; e.bub && (e.bub.style.display = 'none');
      const c = W.nearestWalk(Math.floor(e.x), Math.floor(e.z), 5); if (c) { e.x = c[0] + .5; e.z = c[1] + .5; }
      if (['toReg', 'atReg', 'queueReg'].includes(st)) this.sendToReg(e); else if (['toPharm', 'atPharm', 'queuePh'].includes(st)) this.toPharm(e); else if (st === 'leave') { } else { if (e.vitals === undefined) e.vitals = false; this.goWait(e); } }
    else if (e.kind === 'staff') { e.pose = 'stand'; e.state = 'idle'; const c = W.nearestWalk(Math.floor(e.x), Math.floor(e.z), 5); if (c) { e.x = c[0] + .5; e.z = c[1] + .5; } e.docBusy = false; } });
  if (d.pose !== 'stand' && !d.task) d.pose = 'stand'; };
G.removeItem = function (it) { this.evict(it); if (it.mesh) { W.itemsGroup.remove(it.mesh); it.mesh.traverse(o => { if (o.geometry && o.geometry.userData && o.geometry.userData.own) o.geometry.dispose(); }); }
  this.items = this.items.filter(i => i !== it); this.refresh(); };
G.refresh = function () { W.blk.fill(0); this.occ = {}; this.occF = {};
  this.items.forEach(it => { const c = W.cellsOf(it.def, it.x, it.z, it.r); const m = it.def.flat ? this.occF : this.occ; c.all.forEach(p => m[p[0] + ',' + p[1]] = it);
    if (!it.def.flat && !it.def.walk) c.blk.forEach(p => { if (W.inGrid(p[0], p[1])) W.blk[W.idx(p[0], p[1])] = 1; }); });
  W.buildParts(this.items); this.s.items = this.items.map(i => ({ id: i.id, x: i.x, z: i.z, r: i.r })); };
G.canPlace = function (def, x, z, r, ignore) { const c = W.cellsOf(def, x, z, r), p = W.plot; if (!c.all.every(q => W.inPlot(q[0], q[1]))) return { ok: false, why: 'Di luar area klinik' };
  const m = def.flat ? this.occF : this.occ;
  for (const q of c.all) { const o = m[q[0] + ',' + q[1]]; if (o && o !== ignore && !(def.part === 'd' && o.def.part === 'w')) return { ok: false, why: 'Terhalang barang lain' }; if (!def.flat && this.occ[q[0] + ',' + q[1]] && this.occ[q[0] + ',' + q[1]] !== ignore && !(def.part === 'd' && this.occ[q[0] + ',' + q[1]].def.part === 'w')) return { ok: false, why: 'Terhalang' }; }
  if (!def.flat) for (const q of c.all) if (q[0] === D.DOORX && q[1] >= p.z1 - 1) return { ok: false, why: 'Jangan tutup pintu masuk' };
  for (const s of def.slots || []) { const w = W.slotWorld(def, x, z, r, s), cx = Math.floor(w.x), cz = Math.floor(w.z); if (!W.inPlot(cx, cz)) return { ok: false, why: 'Sisakan ruang untuk pasien / petugas di sisi barang' };
    const o = this.occ[cx + ',' + cz]; if (o && o !== ignore && !(c.all.some(q => q[0] === cx && q[1] === cz))) return { ok: false, why: 'Tempat berdiri pasien / petugas terhalang' }; }
  if (def.part === 'd') { const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(d => { const o = this.occ[(x + d[0]) + ',' + (z + d[1])]; return o && o.def.part; }); if (!nb.length && !c.all.some(q => { const o = this.occ[q[0] + ',' + q[1]]; return o && o.def.part === 'w'; })) return { ok: false, why: 'Pintu harus di dinding sekat' }; }
  return { ok: true }; };
G.slotsOf = function (k) { const a = []; this.items.forEach(it => it.sl.forEach(s => { if (s.k === k) a.push(s); })); return a; };

/* ---------- entitas ---------- */
G.mkEnt = function (h, kind) { const e = { kind, h, x: 0, z: 0, path: [], mv: 0, face: 0, rot: 0, pose: 'stand', act: null, t: Math.random() * 9, speed: 1.55, cb: null, work: null, bub: null, seatH: .47, lie: null, id: this.uid++ };
  W.entGroup.add(h.root); if (kind !== 'doc') h.root.traverse(m => { if (m.isMesh) m.castShadow = W.quality > 0; });
  if (kind === 'doc') e.speed = 2.1; if (kind === 'staff') e.speed = 1.8; return e; };
G.killEnt = function (e) { e.h.root.traverse(m => { if (m.isSkinnedMesh || (m.isMesh && m.geometry.userData.own)) m.geometry.dispose(); }); e.h.skel && e.h.skel.dispose(); if (e.bub && e.bub.parentNode) e.bub.parentNode.removeChild(e.bub); e.h.root.traverse(m => { if (m.isMesh && m.material && m.material.userData && m.material.userData.own) m.material.dispose(); }); W.entGroup.remove(e.h.root); e.dead = true; };
G.place = function (e, x, z) { e.x = x; e.z = z; e.path = []; e.h.root.position.set(x, 0, z); };
G.goto = function (e, x, z, cb, pose, face, seatH) { e.work = null; e.act = null; e.cb = cb || null; e.arr = { pose: pose || 'stand', face: face, seatH: seatH }; if (e.pose !== 'stand') { e.pose = 'stand'; }
  const sx = Math.floor(e.x), sz = Math.floor(e.z), gx = Math.floor(x), gz = Math.floor(z); let p = W.path(sx, sz, gx, gz);
  if (!p) { const alt = W.nearestWalk(gx, gz, 3); p = alt ? W.path(sx, sz, alt[0], alt[1]) : null; }
  if (!p) { e.x = x; e.z = z; e.path = []; this.arrive(e); return; }
  e.path = p.map(c => [c[0] + .5, c[1] + .5]); if (e.path.length > 1) e.path.shift(); e.path[e.path.length - 1] = [x, z]; };
G.arrive = function (e) { e.mv = 0; const a = e.arr || {}; e.pose = a.pose || 'stand'; if (a.seatH) e.seatH = a.seatH;
  if (a.face) { if (e.pose === 'lie') e.face = Math.atan2(-a.face[0], -a.face[1]); else e.face = Math.atan2(a.face[0], a.face[1]); }
  const cb = e.cb; e.cb = null; if (cb) cb(e); };
G.gotoSlot = function (e, s, cb) { const sit = s.t === 'sit', lie = s.t === 'lie'; this.goto(e, s.x, s.z, cb, sit ? 'sit' : lie ? 'lie' : 'stand', [s.fx, s.fz], sit ? (s.k === 'doc' ? .52 : .46) : undefined); };
G.lerpAng = (a, b, k) => { let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * k; };
G.stepEnt = function (e, dt, rdt) {
  if (e.path.length) { const w = e.path[0], dx = w[0] - e.x, dz = w[1] - e.z, d = Math.hypot(dx, dz), st = e.speed * dt * (e.run || 1);
    if (d <= st) { e.x = w[0]; e.z = w[1]; e.path.shift(); if (!e.path.length) this.arrive(e); } else { e.x += dx / d * st; e.z += dz / d * st; e.face = Math.atan2(dx, dz); e.mv = 1; } }
  else e.mv = e.mv * .0;
  if (e.work) { e.work.t += dt; if (e.work.t >= e.work.dur) { const w = e.work; e.work = null; e.act = null; w.done && w.done(e); } }
  /* tampilan (pakai dt nyata agar animasi tetap halus) */
  const H = e.h, sc = H.sc; let ry = 0, bz = 0, rot = e.face; if (e.pose === 'sit') ry = e.seatH - .92 * sc; if (e.pose === 'lie') { ry = .8; bz = .8 * sc; }
  e.rot = G.lerpAng(e.rot, rot, 1 - Math.exp(-12 * rdt)); H.root.rotation.y = e.rot; H.root.position.set(e.x, HUM.ease(H, 'ry', ry, rdt, 14), e.z); H.body.position.z = HUM.ease(H, 'bz', bz, rdt, 14);
  e.t += rdt; HUM.anim(H, rdt, { mv: e.mv, pose: e.pose, act: e.act, t: e.t }); };

/* ---------- gelembung aksi ---------- */
G.bub = function (e, ic, pct, cls) { if (!ic) { if (e.bub) e.bub.style.display = 'none'; return; }
  if (!e.bub) { const b = document.createElement('div'); b.className = 'bub'; b.innerHTML = '<span class="ic"></span><i><b></b></i>'; b.addEventListener('pointerdown', ev => { ev.stopPropagation(); G.onBubble(e); }); document.getElementById('bubs').appendChild(b); e.bub = b; e.bubIc = b.firstChild; e.bubB = b.querySelector('b'); e.bubI = b.querySelector('i'); }
  if (e.bubIcT !== ic) { e.bubIc.textContent = ic; e.bubIcT = ic; } e.bub.className = 'bub ' + (cls || ''); e.bub.style.display = ''; e.bubI.style.display = pct === null ? 'none' : ''; if (pct !== null) { e.bubB.style.width = Math.max(0, Math.min(100, pct)) + '%'; e.bubB.style.background = pct > 55 ? '#3cc47c' : pct > 25 ? '#f0b429' : '#e5484d'; } };
G.syncBubs = function () { const list = this.pats.concat(this.staff, [this.doc]); list.forEach(e => { if (!e.bub || e.bub.style.display === 'none') return; const h = e.h.sc * 1.85 + (e.pose === 'sit' ? -.45 : 0) + .3; const p = W.toScreen(e.x, e.pose === 'lie' ? 1.4 : h, e.z); e.bub.style.transform = `translate(${p.x.toFixed(0)}px,${p.y.toFixed(0)}px) translate(-50%,-100%)`; e.bub.style.opacity = p.vis ? 1 : 0; }); };

/* ---------- pasien ---------- */
G.pickCase = function () { const t = this.tier(), pool = D.CASES.filter(c => c.tier <= t && !c.emerg && G.avail(c)); const w = pool.map(c => c.tier === t ? 3 : c.tier === t - 1 ? 1.6 : .9); let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < pool.length; i++) { r -= w[i]; if (r <= 0) return pool[i]; } return pool[0]; };
G.spawnPatient = function (opt) { opt = opt || {}; const cs = opt.cs || this.pickCase(); const age = D.ri(cs.age[0], cs.age[1]); let g = cs.sex || (Math.random() < .5 ? 'm' : 'f'); if (!cs.sex && (cs.id === 'isk' || cs.id === 'anemia')) g = Math.random() < .85 ? 'f' : 'm';
  const e = this.mkEnt(HUM.patient(age, g), 'pat'); e.cs = cs; e.age = age; e.g = g; e.name = D.name(g); e.vip = !!opt.vip; e.emerg = !!cs.emerg || !!opt.emerg; e.pat = 100; e.state = 'enter'; e.vitals = false; e.bill = 0; e.speed = age > 60 ? 1.15 : age < 13 ? 1.4 : 1.55;
  const side = Math.random() < .5; this.place(e, side ? -8 : W.plot.x1 + 12, W.plot.z1 + 1.5 + Math.random()); this.pats.push(e);
  this.sendToReg(e); return e; };
/* slot pasien di meja pendaftaran / konter apotek (boleh lebih dari satu) */
G.deskSlots = function (id) { return this.slotsOf('pat').filter(s => s.it.id === id); };
G.slotOf = function (p, id) { return this.deskSlots(id).find(s => s.occ === p); };
G.staffSpot = function (slot) { return slot && slot.it.sl.find(s => s.k === 'staff'); };
G.freeSlot = function (e, id) { let best = null, bd = 1e9; this.deskSlots(id).forEach(s => { const d = Math.hypot(s.x - e.x, s.z - e.z); if (!s.occ && d < bd) { bd = d; best = s; } }); return best; };
G.toSlot = function (e, s, going, at) { s.occ = e; e.state = going; this.gotoSlot(e, s, () => { e.state = at; e.act = null; if (G.ui) G.ui.hint(); }); };
G.sendToReg = function (e) { if (!this.deskSlots('reg_desk').length) { this.goWait(e); return; }
  const s = this.queueReg.length ? null : this.freeSlot(e, 'reg_desk');
  if (s) this.toSlot(e, s, 'toReg', 'atReg'); else { e.state = 'queueReg'; this.queueReg.push(e); this.lineUp(this.queueReg, 'reg_desk'); } };
G.gotoQueue = function (e, s, i) { const p = W.plot; let x = s.x - s.fx * (1.1 + i * .8), z = s.z - s.fz * (1.1 + i * .8);
  if (z > p.z1 + .5) { x = s.x - 1 - i * .7; z = p.z1 + .5; } x = Math.max(p.x0 + .5, Math.min(p.x1 + .5, x)); z = Math.max(p.z0 + .5, z);
  const c = W.nearestWalk(Math.floor(x), Math.floor(z), 3) || [Math.floor(s.x), Math.floor(s.z)]; this.goto(e, c[0] + .5, c[1] + .5, null, 'stand', [s.fx, s.fz]); };
G.lineUp = function (q, id) { const d = this.deskSlots(id); if (d.length) q.forEach((x, i) => this.gotoQueue(x, d[i % d.length], Math.floor(i / d.length))); };
/* isi meja yang kosong dari antrean; bila meja sudah tidak ada, pasien tidak dibiarkan menggantung */
G.pump = function (q, id, going, at) { if (!q.length) return; const d = this.deskSlots(id);
  if (!d.length) { q.splice(0).forEach(p => { if (p.dead) return; if (id === 'reg_desk') this.goWait(p); else this.payAndLeave(p); }); return; }
  let moved = false; while (q.length) { const s = this.freeSlot(q[0], id); if (!s) break; const p = q.shift(); if (!p.dead) { this.toSlot(p, s, going, at); moved = true; } }
  if (moved) this.lineUp(q, id); };
G.goWait = function (e) { const seats = this.slotsOf('sit').filter(s => !s.occ); let best = null, bd = 1e9; seats.forEach(s => { const d = Math.hypot(s.x - e.x, s.z - e.z); if (d < bd) { bd = d; best = s; } });
  e.state = 'toWait'; if (best) { best.occ = e; e.seat = best; this.gotoSlot(e, best, () => { e.state = 'waitDoc'; if (G.ui) G.ui.hint(); }); }
  else { const p = W.plot; let c = null; for (let i = 0; i < 20 && !c; i++) { const x = D.ri(p.x0, Math.min(p.x1, 7)), z = D.ri(p.z0, p.z1 - 1); if (W.walk(x, z)) c = [x, z]; } c = c || [3, 7]; this.goto(e, c[0] + .5, c[1] + .5, () => { e.state = 'waitDoc'; }, 'stand'); } };
G.registerDone = function (e) { const rs = this.slotOf(e, 'reg_desk'); if (rs) rs.occ = null; this.s.st.dayReg = (this.s.st.dayReg || 0) + 1; this.event('register'); this.sfx('ok'); this.goWait(e); this.pump(this.queueReg, 'reg_desk', 'toReg', 'atReg'); };
G.pickStation = function (p) { const cand = this.items.filter(i => (i.id === 'doc_desk' || i.id === 'exam_bed') && !i.busy); if (!cand.length) return null;
  const pref = p.cs.bed ? 'exam_bed' : 'doc_desk'; return cand.find(i => i.id === pref) || cand[0]; };
G.releaseSeat = function (e) { if (e.seat) { e.seat.occ = null; e.seat = null; } };

/* ---------- aksi dokter pemain ---------- */
G.onBubble = function (e) { if (this.modal || this.build) return; if (e.kind === 'pat') { if (e.state === 'atReg') this.cmdRegister(e); else if (e.state === 'waitDoc' || e.state === 'atStation') this.cmdConsult(e); else if (e.state === 'atPharm') this.cmdDispense(e); } };
G.cmdRegister = function (p) { this.cancelWalk(); const rs = this.slotOf(p, 'reg_desk'), d = this.doc; d.task = { k: 'reg', p }; const st = this.staffSpot(rs); const go = (x, z) => this.goto(d, x, z, () => { if (d.task && d.task.p === p && p.state === 'atReg') this.work(d, 1.3, 'write', () => { if (p.state === 'atReg') this.registerDone(p); d.task = null; }); }, 'stand', st ? [st.fx, st.fz] : null);
  st ? go(st.x, st.z) : go(p.x, p.z + .8); };
G.work = function (e, dur, act, done) { e.work = { t: 0, dur, done }; e.act = act; };
G.cancelWalk = function () { const d = this.doc, t = d.task; if (t && t.k === 'consult' && !t.p.inConsult) { const p = t.p; d.task = null; d.ready = false; if (p.ready) p.state = 'atStation'; else p.cancelled = true; } };
G.cmdConsult = function (p) { const d = this.doc; this.cancelWalk(); let st = p.station;
  if (p.state === 'atStation' && st) { d.task = { k: 'consult', p }; d.ready = false; this.gotoSlot(d, st.sl.find(s => s.k === 'doc'), () => { d.ready = true; this.tryStart(p); }); return; }
  st = this.pickStation(p); if (!st) { this.ui.toast('Belum ada meja praktik / tempat tidur kosong. Beli di Mode Desain 🏗️'); return; }
  st.busy = p; p.station = st; p.state = 'toStation'; p.cancelled = false; this.releaseSeat(p); d.task = { k: 'consult', p }; d.ready = false; p.ready = false;
  const ps = st.sl.find(s => s.k === 'pat'), ds = st.sl.find(s => s.k === 'doc'); p.bub && (p.bub.style.display = 'none');
  this.gotoSlot(p, ps, () => { p.ready = true; if (p.cancelled || !(d.task && d.task.p === p)) { p.state = 'atStation'; p.cancelled = false; } this.tryStart(p); }); this.gotoSlot(d, ds, () => { d.ready = true; this.tryStart(p); }); };
G.tryStart = function (p) { const d = this.doc; if (!this.modal && !this.build && p.ready && d.ready && d.task && d.task.p === p && !p.inConsult) { p.inConsult = true; p.state = 'consult'; this.ui.openConsult(p); } };
G.cmdDispense = function (p) { this.cancelWalk(); const d = this.doc, ps = this.slotsOf('staff').find(s => s.it.id === 'pharmacy'); d.task = { k: 'ph', p };
  const go = (x, z) => this.goto(d, x, z, () => { if (d.task && d.task.p === p && p.state === 'atPharm') this.work(d, 1.6, 'write', () => { if (p.state === 'atPharm') this.dispenseDone(p); d.task = null; }); }, 'stand', ps ? [ps.fx, ps.fz] : null);
  ps ? go(ps.x, ps.z) : go(p.x, p.z + .8); };

/* ---------- konsultasi selesai ---------- */
G.finishConsult = function (p, res, byDoc) { /* res: {q,dxOK,fee,tests,meds,ref,stars} */
  p.res = res; p.bill = res.total; p.inConsult = false; const st = p.station; const rel = () => { if (st) { st.busy = null; } };
  if (byDoc) { const d = this.doc; d.task = null; d.pose = 'stand'; const c = W.nearestWalk(Math.floor(d.x), Math.floor(d.z), 4); if (c) this.goto(d, c[0] + .5, c[1] + .5); }
  if (res.ref || (!res.meds && !this.slotsOf('pat').find(s => s.it.id === 'pharmacy'))) { this.goto(p, p.x, p.z, () => { rel(); this.payAndLeave(p); }); return; }
  const ph = this.slotsOf('pat').find(s => s.it.id === 'pharmacy'); if (!ph || !res.meds) { p.pose = 'stand'; rel(); this.payAndLeave(p); return; }
  p.pose = 'stand'; rel(); this.toPharm(p); };
G.toPharm = function (p) { if (!this.deskSlots('pharmacy').length) { this.payAndLeave(p); return; }
  const ph = this.queuePh.length ? null : this.freeSlot(p, 'pharmacy'); if (ph) this.toSlot(p, ph, 'toPharm', 'atPharm'); else { p.state = 'queuePh'; this.queuePh.push(p); this.lineUp(this.queuePh, 'pharmacy'); } };
G.dispenseDone = function (p) { const ph = this.slotOf(p, 'pharmacy'); if (ph) ph.occ = null; this.payAndLeave(p, true); this.pump(this.queuePh, 'pharmacy', 'toPharm', 'atPharm'); };
G.payAndLeave = function (p, atPh) { const s = this.s, r = p.res || { q: .5, total: 0 }; const sat = Math.max(0, Math.min(1, p.pat / 100 * .35 + r.q * .65)); let amt = r.total; if (p.vip) amt *= 2.5;
  s.money += amt; s.st.earned += amt; s.st.dayEarn += amt; s.st.dayPat++; s.st.seen++; if (r.dxOK) { s.st.ok++; s.st.dayOk++; } { const cb = (s.cases = s.cases || {}), k = cb[p.cs.id] = cb[p.cs.id] || { n: 0, ok: 0 }; k.n++; if (r.dxOK) k.ok++; }
  let rp = Math.round((sat - .45) * 14); if (r.dxOK) rp += 1; if (p.vip) rp += 2; s.rep = Math.max(0, s.rep + rp); const oldLvl = this.stars();
  this.addXp(10 + Math.round(r.q * 20)); this.float('+' + D.rp(amt), p.x, p.z, 'gain'); if (rp !== 0) setTimeout(() => this.float((rp > 0 ? '+' : '') + rp + ' ⭐', p.x, p.z, rp > 0 ? 'rep' : 'bad'), 350);
  this.sfx('coin'); this.event('consult'); this.event('stars', this.stars(), true); if (this.stars() > oldLvl && this.ui) this.ui.toast('🌟 Reputasi naik! Klinik jadi ' + this.stars() + ' bintang.'); this.leave(p, sat > .55 ? '😊' : sat > .35 ? '🙂' : '😐'); this.ui && this.ui.hud(); };
G.leave = function (p, face) { p.state = 'leave'; this.releaseSeat(p); p.bub && (p.bub.style.display = 'none'); p.pose = 'stand'; this.float(face || '🙂', p.x, p.z, 'emo'); const right = Math.random() < .5; this.goto(p, W.path(Math.floor(p.x), Math.floor(p.z), D.DOORX, W.plot.z1) ? D.DOORX + .5 : p.x, W.plot.z1 + .5, () => { this.goto(p, right ? -9 : W.plot.x1 + 13, W.plot.z1 + 1.6, () => { this.pats = this.pats.filter(x => x !== p); this.killEnt(p); }); }); };
G.angryLeave = function (p) { const s = this.s; s.rep = Math.max(0, s.rep - 6); s.st.angry++; s.st.dayAngry++; this.float('😡 −6 ⭐', p.x, p.z, 'bad'); this.sfx('bad');
  [this.queueReg, this.queuePh].forEach(q => { const i = q.indexOf(p); if (i >= 0) q.splice(i, 1); }); this.slotsOf('pat').forEach(s => { if (s.occ === p) s.occ = null; });
  if (p.station && p.station.busy === p) p.station.busy = null; p.run = 1.4; this.leave(p, '😡'); if (this.ui) this.ui.hud(); };

/* ---------- XP & misi ---------- */
G.addXp = function (n) { const s = this.s; s.xp += n; while (s.xp >= 60 * s.lvl) { s.xp -= 60 * s.lvl; s.lvl++; s.pts++; if (this.ui) this.ui.toast('🎓 Naik level dokter! Lv.' + s.lvl + ' (+1 poin keahlian)'); } };
G.event = function (name, v, absolute) { const s = this.s, m = D.MISSIONS[s.mi]; if (!m) return; if (m.ev !== name) return; if (absolute) s.mp[m.id] = v; else s.mp[m.id] = (s.mp[m.id] || 0) + 1;
  if ((s.mp[m.id] || 0) >= m.n) { s.money += m.r; s.mi++; this.sfx('level'); if (this.ui) { this.ui.toast('✅ Misi selesai! +' + D.rp(m.r)); this.ui.hud(); } } };

G.checkMission = function () { const s = this.s, m = D.MISSIONS[s.mi]; if (!m) return; let v = null;
  if (m.ev.startsWith('hire_')) v = s.staff.some(r => r.role === m.ev.slice(5)) ? m.n : null; else if (m.ev === 'buy_lab') v = this.count('lab') ? m.n : null; else if (m.ev === 'buy_ekg') v = this.count('ekg') ? m.n : null; else if (m.ev === 'expand') v = s.plotLevel + 1; else if (m.ev === 'stars') v = this.stars();
  if (v !== null && v >= m.n) this.event(m.ev, v, true); };
/* setelah mode desain: hitung ulang rute & keluarkan orang yang tertimpa perabot */
G.repath = function () { this.pats.concat(this.staff, [this.doc]).forEach(e => { if (e.path.length) { const end = e.path[e.path.length - 1], p = W.path(Math.floor(e.x), Math.floor(e.z), Math.floor(end[0]), Math.floor(end[1])); if (p) { e.path = p.map(c => [c[0] + .5, c[1] + .5]); if (e.path.length > 1) e.path.shift(); e.path[e.path.length - 1] = end; } }
  else if (e.pose === 'stand' && !W.walk(Math.floor(e.x), Math.floor(e.z))) { const c = W.nearestWalk(Math.floor(e.x), Math.floor(e.z), 6); if (c) { e.x = c[0] + .5; e.z = c[1] + .5; } } }); };

/* ---------- staf ---------- */
G.spawnStaff = function (r, silent) { const h = HUM.staff(r.role, r.g, r.hijab); const e = this.mkEnt(h, 'staff'); e.rec = r; e.role = r.role; e.name = r.name; this.place(e, D.DOORX + .5, W.plot.z1 + 1.6); e.state = 'idle'; this.staff.push(e); return e; };
G.hire = function (role, cand) { const s = this.s; if (s.money < cand.sal * 2) { this.ui.toast('Uang kurang untuk merekrut (butuh gaji 2 hari di depan).'); return false; }
  const max = this.maxStaff(role); if (this.staff.filter(x => x.role === role).length >= max) { this.ui.toast(this.fullMsg(role)); return false; }
  const r = { role, name: cand.name, g: cand.g, hijab: cand.hijab, skill: cand.skill, sal: cand.sal, uid: this.uid++ }; s.money -= cand.sal; s.staff.push(r); this.spawnStaff(r); this.event('hire_' + role); this.sfx('ok'); return true; };
G.maxStaff = function (role) { if (role === 'resepsionis') return this.count('reg_desk'); if (role === 'apoteker') return this.count('pharmacy'); if (role === 'analis') return this.count('lab'); if (role === 'dokter') return Math.max(0, this.count('doc_desk') + this.count('exam_bed') - 1); return 1 + Math.floor((this.s.plotLevel + 1) / 2); };
G.fullMsg = function (role) { const n = D.ROLES[role].n; return ({ resepsionis: 'Satu meja = satu ' + n + '. Beli Meja Pendaftaran lagi di Bangun.', apoteker: 'Satu konter = satu ' + n + '. Beli Konter Apotek lagi.', analis: 'Satu meja lab = satu ' + n + '. Beli Meja Laboratorium lagi.', dokter: 'Tambah Meja Praktik / Tempat Tidur untuk dokter lagi.' })[role] || 'Perluas klinik untuk menambah ' + n + '.'; };
G.fire = function (e) { const s = this.s; const t = e.target; if (t && !t.dead) { t.srv = false; t.nurse = false; if (e.role === 'dokter' && (t.state === 'toStation' || t.state === 'consult')) { if (t.station) t.station.busy = null; t.station = null; this.goWait(t); } } e.target = null; e.work = null; s.staff = s.staff.filter(r => r !== e.rec); this.staff = this.staff.filter(x => x !== e); this.killEnt(e); };
G.candidates = function (role) { const s = this.s; s.cand = s.cand || {}; if (s.cand.day !== s.day || !s.cand[role]) { s.cand.day = s.day; D.ROLES && Object.keys(D.ROLES).forEach(k => { s.cand[k] = [0, 1, 2].map(() => { const g = Math.random() < .55 ? 'f' : 'm', sk = Math.min(5, D.ri(1, 2 + Math.floor(this.stars() / 2))); return { name: D.name(g), g, hijab: g === 'f' && Math.random() < .35, skill: sk, sal: Math.round(D.ROLES[k].sal * (.8 + sk * .14) / 1000) * 1000 }; }); }); } return s.cand[role]; };

/* ---------- perilaku staf ---------- */
G.staffAI = function (e, dt) { const R = e.role; if (e.work || e.path.length) return; const home = (id, k) => this.slotsOf(k).find(s => s.it.id === id);
  const stay = (s) => { if (s && (Math.abs(e.x - s.x) > .3 || Math.abs(e.z - s.z) > .3)) this.gotoSlot(e, s); else if (s) { e.face = Math.atan2(s.fx, s.fz); } };
  if (R === 'resepsionis' || R === 'apoteker') { const reg = R === 'resepsionis', id = reg ? 'reg_desk' : 'pharmacy', desks = this.deskSlots(id); if (!desks.length) return;
    const slot = desks[this.staff.filter(x => x.role === R).indexOf(e) % desks.length], s = this.staffSpot(slot); stay(s);
    const p = slot.occ; if (p && p.state === (reg ? 'atReg' : 'atPharm') && !p.srv && (!s || (Math.abs(e.x - s.x) < .5 && Math.abs(e.z - s.z) < .5))) { p.srv = true; e.target = p; this.work(e, reg ? 2.4 - e.rec.skill * .25 : 3 - e.rec.skill * .3, 'write', () => { p.srv = false; if (p.state === (reg ? 'atReg' : 'atPharm')) reg ? this.registerDone(p) : this.dispenseDone(p); }); } }
  else if (R === 'analis') { stay(home('lab', 'staff')); }
  else if (R === 'perawat') { const p = this.pats.find(x => x.state === 'waitDoc' && !x.vitals && !x.nurse && !x.emergNo); if (p) { p.nurse = true; e.target = p; const tx = p.x - Math.sin(p.rot) * .7, tz = p.z - Math.cos(p.rot) * .7; this.goto(e, p.x + (Math.random() < .5 ? .6 : -.6), p.z + .1, () => { if (p.state !== 'waitDoc') { p.nurse = false; return; } this.work(e, 4.5, 'exam', () => { p.vitals = true; p.nurse = false; this.sfx('ok'); }); }); }
    else if (!e.idleAt || this.t - e.idleAt > 8) { e.idleAt = this.t; const s = this.slotsOf('pat').find(s => s.it.id === 'reg_desk'); if (s) { const c = W.nearestWalk(Math.floor(s.x) + 1, Math.floor(s.z) + 1, 3); c && this.goto(e, c[0] + .5, c[1] + .5); } } }
  else if (R === 'dokter') { if (e.docBusy) return; const p = this.pats.find(x => x.state === 'waitDoc' && !x.emerg); const st = p && this.pickStation(p); if (p && st) { e.docBusy = true; e.target = p; st.busy = p; p.station = st; p.state = 'toStation'; this.releaseSeat(p); p.bub && (p.bub.style.display = 'none');
      let r1 = false, r2 = false; const go = () => { if (!(r1 && r2)) return; p.state = 'consult'; this.work(e, 11 - e.rec.skill, 'talk', () => { if (p.dead || p.state !== 'consult') { e.docBusy = false; return; } this.autoResult(e, p); }); };
      this.gotoSlot(p, st.sl.find(s => s.k === 'pat'), () => { r1 = true; go(); }); this.gotoSlot(e, st.sl.find(s => s.k === 'doc'), () => { r2 = true; go(); }); } else if (!e.pose || e.pose === 'stand') { /* menunggu */ } } };
G.autoResult = function (e, p) { const sk = e.rec.skill, dxOK = Math.random() < .5 + sk * .09 - (this.tier() - 1) * .05, q = Math.max(.25, Math.min(.95, D.rnd(.45, .75) + sk * .04 - (dxOK ? 0 : .25))); const cs = p.cs; const meds = cs.good.flat().filter(i => !D.RX[i].edu);
  const tests = cs.t ? Object.keys(cs.t).slice(0, 1).map(k => D.TESTS.find(t => t.id === k)).filter(t => t && (!t.eq || this.has(t.eq))) : []; let total = cs.fee * (.5 + q) + tests.reduce((a, t) => a + t.p, 0) + meds.reduce((a, i) => a + D.RX[i].p, 0) * (this.has('pharmacy') ? 1.4 : 1);
  e.docBusy = false; e.pose = 'stand'; const c = W.nearestWalk(Math.floor(e.x), Math.floor(e.z), 4); const res = { q, dxOK, total, meds: meds.length > 0, ref: false }; this.finishConsult(p, res, false); if (c) this.goto(e, c[0] + .5, c[1] + .5); };

/* ---------- simulasi utama ---------- */
G.update = function (rdt) { const s = this.s; if (!s) return; let k = this.speed * (this.modal ? .3 : 1); if (this.build || this.modal === 2 || (this.ui && this.ui.cons)) k = 0; const dt = rdt * k;
  if (dt > 0 && this.phase !== 'summary') { this.t += dt; this.dayT += dt; const h = this.hour(); if (this.phase === 'open') { while (this.spawnT.length && this.spawnT[0] <= this.dayT) { this.spawnT.shift(); if (this.pats.filter(p => p.state !== 'leave').length < 12 + this.s.plotLevel * 4) this.spawnOne(); } if (this.dayT >= DAYLEN) { this.phase = 'closing'; this.closeT = 0; if (this.ui) this.ui.toast('🔔 Klinik tutup. Selesaikan pasien yang tersisa.'); } }
    if (this.phase === 'closing') { this.closeT += dt; this.pats.forEach(p => { if (['enter', 'queueReg', 'atReg', 'toReg', 'toWait', 'waitDoc'].includes(p.state)) { this.dropQ(p); this.s.rep = Math.max(0, this.s.rep - 1); this.leave(p, '😕'); } });
      if (!this.pats.some(p => p.state !== 'leave') || this.closeT > 60) { this.phase = 'summary'; this.pats.filter(p => p.state !== 'leave').forEach(p => this.dropQ(p)); this.endDay(); } }
    W.setTime(Math.min(18.6, h)); }
  /* kesabaran */
  if (dt > 0) { const cf = Math.min(.45, this.comfort() / 70), nurse = this.staff.some(x => x.role === 'perawat') ? .9 : 1, perk = this.perk('komunikator') ? .85 : 1;
    this.pats.forEach(p => { if (['atReg', 'queueReg', 'waitDoc', 'atStation', 'atPharm', 'queuePh', 'toWait', 'toReg', 'toPharm'].includes(p.state)) { p.pat -= dt * (p.emerg ? 1.9 : p.vip ? .85 : .5) * (1 - cf) * nurse * perk; if (p.pat <= 0 && !p.dead) this.angryLeave(p); } }); this.forcedTick(dt); this.coughT = (this.coughT || 0) - dt; if (this.coughT <= 0 && typeof AUD !== 'undefined' && !this.build) { this.coughT = D.rnd(9, 18); const w = this.pats.filter(p => p.state === 'waitDoc' || p.state === 'atReg'); if (w.length) { const p = w[Math.floor(Math.random() * w.length)]; if (!this.modal) AUD.sym(p); } } }
  if (dt > 0 && this.phase !== 'summary') { this.pump(this.queueReg, 'reg_desk', 'toReg', 'atReg'); this.pump(this.queuePh, 'pharmacy', 'toPharm', 'atPharm'); this.checkMission(); }
  const dk = this.doc.task; if (dk && dk.k === 'consult' && this.doc.ready && dk.p.ready && !dk.p.inConsult && !dk.p.dead) this.tryStart(dk.p);
  /* entitas */
  const list = this.pats.concat(this.staff, [this.doc]); list.forEach(e => this.stepEnt(e, dt, rdt)); if (dt > 0) this.staff.forEach(e => this.staffAI(e, dt));
  this.pats.forEach(p => { let ic = null, cls = ''; if (p.state === 'atReg') ic = '📋'; else if (p.state === 'waitDoc' || p.state === 'atStation') { ic = p.emerg ? '🚑' : p.vip ? '👑' : '🩺'; cls = p.emerg ? 'emerg' : ''; } else if (p.state === 'atPharm') ic = '💊'; else if (p.state === 'queueReg' || p.state === 'queuePh') ic = '⏳';
    if (ic) this.bub(p, ic, p.pat, cls); else if (p.bub) p.bub.style.display = 'none'; p.h.root.visible = true; });
  this.syncBubs(); if (this.doc.work) { this.bub(this.doc, this.doc.ic || '⏱', null, 'work'); } else if (this.doc.bub) this.doc.bub.style.display = 'none';
  this.staff.forEach(e => { if (e.work) this.bub(e, e.role === 'perawat' ? '🌡️' : '⚙️', null, 'work'); else if (e.bub) e.bub.style.display = 'none'; }); };
G.dropQ = function (p) { [this.queueReg, this.queuePh].forEach(q => { const i = q.indexOf(p); if (i >= 0) q.splice(i, 1); }); this.slotsOf('pat').forEach(s => { if (s.occ === p) s.occ = null; }); this.releaseSeat(p); if (p.station && p.station.busy === p) p.station.busy = null; };
G.spawnOne = function () { const f = this.forced.shift(); if (f) { if (f.k === 'vip') { this.spawnPatient({ vip: true }); this.ui.toast('👑 Pasien VIP datang! Bayar 2,5x tapi tidak sabaran.'); return; }
    if (f.k === 'outbreak') { const cs = D.CASES.find(c => c.id === 'dbd'); this.spawnPatient({ cs }); if (f.n > 1) this.forced.unshift({ k: 'outbreak', n: f.n - 1 }); return; }
    if (f.k === 'emerg') { const em = D.CASES.filter(c => c.emerg && c.tier <= this.tier() && G.avail(c)); const cs = em.length ? em[Math.floor(Math.random() * em.length)] : D.CASES.find(c => c.id === 'vulnus'); this.spawnPatient({ cs, emerg: true }); this.ui.toast('🚑 PASIEN GAWAT DARURAT! Tangani segera.'); this.sfx('alarm'); return; } }
  this.spawnPatient(); };
G.forcedTick = function () {};
G.endDay = function () { const s = this.s, sal = s.staff.reduce((a, r) => a + r.sal, 0), rent = 150000 + 90000 * s.plotLevel, exp = sal + rent; s.money -= exp; s.st.dayExp = exp; s.ended = 1; const sm = { income: s.st.dayEarn, sal, rent, profit: s.st.dayEarn - exp, pat: s.st.dayPat, ok: s.st.dayOk, angry: s.st.dayAngry };
  this.lastSummary = sm; this.save(); if (this.ui) this.ui.summary(sm); };
G.nextDay = function () { const s = this.s; s.ended = 0; s.day++; this.phase = 'open'; this.dayT = 0; this.queueReg = []; this.queuePh = []; this.items.forEach(i => { i.busy = null; i.sl.forEach(x => x.occ = null); }); this.pats.slice().forEach(p => { this.killEnt(p); }); this.pats = [];
  this.place(this.doc, 3.5, 7.5); this.doc.pose = 'stand'; this.doc.task = null; this.doc.work = null; this.staff.forEach(e => { e.work = null; e.docBusy = false; e.pose = 'stand'; e.path = []; this.place(e, D.DOORX + .5, W.plot.z1 + 1.6); }); this.scheduleDay(); W.setTime(8); if (this.ui) this.ui.hud(); };

/* ---------- pembelian ---------- */
G.expand = function () { const s = this.s, n = s.plotLevel + 1, pl = D.PLOTS[n]; if (!pl) return 'Sudah ukuran maksimum.'; if (this.stars() < pl.stars) return 'Butuh reputasi ' + pl.stars + ' bintang.'; if (s.money < pl.cost) return 'Uang kurang.';
  s.money -= pl.cost; s.plotLevel = n; W.plotLevel = n; W.buildPlot(); this.refresh(); this.event('expand', n + 1, true); this.sfx('level'); return null; };

/* ---------- konsultasi: dasar penilaian ---------- */
G.rxOptions = function (cs) { const good = cs.good.flat(), pool = Object.keys(D.RX).filter(k => !D.RX[k].edu && !D.RX[k].trap && !D.RX[k].proc && !good.includes(k) && !cs.ok.includes(k) && !cs.bad.includes(k)), pickN = (a, n) => D.shuffle(a).slice(0, n);
  const edu = Object.keys(D.RX).filter(k => D.RX[k].edu && !D.RX[k].ref); let list = good.concat(pickN(cs.ok, 2), pickN(cs.bad, this.perk('farmako') ? 1 : 2), pickN(pool, 2), pickN(edu.filter(k => !D.RX[k].trap && !good.includes(k) && !cs.ok.includes(k)), 1)); list.push('rujuk');
  list = Array.from(new Set(list)); return D.shuffle(list); };
G.rxScore = function (cs, sel) { if (!sel.length) return 0; const groups = cs.good.map(g => Array.isArray(g) ? g : [g]); const hit = groups.filter(g => g.some(i => sel.includes(i))).length; const all = new Set(cs.good.flat().concat(cs.ok));
  const bad = sel.filter(i => cs.bad.includes(i)).length, neutral = sel.filter(i => !all.has(i) && !cs.bad.includes(i)).length; return Math.max(0, Math.min(1, hit / groups.length - .35 * bad - .08 * neutral)); };

/* ---------- audio, float, simpan ---------- */
G.sfx = function (k) { if (!this.s || !this.s.set.snd) return; try { const A = this.ac || (this.ac = new (window.AudioContext || window.webkitAudioContext)()); const o = A.createOscillator(), g = A.createGain(); o.connect(g); g.connect(A.destination); const t = A.currentTime;
  const seq = { click: [[660, .05]], ok: [[520, .07], [780, .1]], coin: [[880, .07], [1320, .14]], bad: [[220, .18], [160, .2]], level: [[523, .1], [659, .1], [784, .1], [1046, .22]], alarm: [[900, .12], [600, .12], [900, .12]], err: [[200, .15]] }[k] || [[500, .05]]; let tt = t;
  o.type = k === 'bad' || k === 'err' ? 'sawtooth' : 'triangle'; g.gain.setValueAtTime(.0001, t); seq.forEach(([f, d]) => { o.frequency.setValueAtTime(f, tt); g.gain.exponentialRampToValueAtTime(.12, tt + .01); g.gain.exponentialRampToValueAtTime(.0001, tt + d); tt += d; }); o.start(t); o.stop(tt + .05); } catch (e) {} };
G.float = function (txt, x, z, cls) { const p = W.toScreen(x, 2.2, z), el = document.createElement('div'); el.className = 'float ' + (cls || ''); el.textContent = txt; el.style.left = p.x + 'px'; el.style.top = p.y + 'px'; document.getElementById('bubs').appendChild(el); setTimeout(() => el.remove(), 1700); };
G.save = function () { try { localStorage.setItem('klinikSave1', JSON.stringify(this.s)); } catch (e) {} };
G.load = function () { try { const t = localStorage.getItem('klinikSave1'); return t ? JSON.parse(t) : null; } catch (e) { return null; } };
