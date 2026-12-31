'use strict';
/* ====== MODE DESAIN: pilih & geser mudah, putar pintar, urungkan, cegah jalan tertutup ====== */
(function () {
/* ---------- cek jalan: semua tempat duduk/berdiri harus tetap bisa dicapai dari pintu ---------- */
function reach(list) { const p = W.plot, blk = new Map(), seen = new Set();
  list.forEach(it => { if (it.def.flat || it.def.walk) return; W.cellsOf(it.def, it.x, it.z, it.r).blk.forEach(c => blk.set(c[0] + ',' + c[1], it)); });
  const q = [[D.DOORX, p.z1]]; if (!blk.has(D.DOORX + ',' + p.z1)) seen.add(D.DOORX + ',' + p.z1);
  while (q.length) { const [x, z] = q.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([i, j]) => { const a = x + i, b = z + j, k = a + ',' + b; if (!W.inPlot(a, b) || seen.has(k) || blk.has(k)) return; seen.add(k); q.push([a, b]); }); }
  return (it, s) => { const w = W.slotWorld(it.def, it.x, it.z, it.r, s), x = Math.floor(w.x), z = Math.floor(w.z), o = blk.get(x + ',' + z); if (!W.inPlot(x, z)) return false; if (!o) return seen.has(x + ',' + z); if (o !== it) return false;
    return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => seen.has((x + i) + ',' + (z + j))); }; }
const can = G.canPlace;
G.canPlace = function (def, x, z, r, ignore) { const res = can.call(this, def, x, z, r, ignore); if (!res.ok || def.flat || def.walk) return res;
  const base = this.items.filter(i => i !== ignore), neu = { def, x, z, r }, before = reach(base), after = reach(base.concat(neu));
  for (const it of base) for (const s of it.def.slots || []) if (before(it, s) && !after(it, s)) return { ok: false, why: 'Menutup jalan ke ' + it.def.n + '. Sisakan celah atau taruh Pintu dulu.' };
  for (const s of def.slots || []) if (!after(neu, s)) return { ok: false, why: 'Tempat orang di ' + def.n + ' tidak bisa dicapai. Geser atau putar.' };
  return res; };

/* ---------- selama mode desain orang tidak diutak-atik; semua dirapikan sekali saat selesai ---------- */
const add = G.addItem, rem = G.removeItem;
G.addItem = function (...a) { if (this.build) this.layoutDirty = true; return add.apply(this, a); };
G.removeItem = function (it) { if (!this.build) return rem.call(this, it); this.layoutDirty = true; if (it.mesh) W.itemsGroup.remove(it.mesh); this.items = this.items.filter(i => i !== it); this.refresh(); };
G.walkOut = function (p) { p.state = 'leave'; const right = p.x > D.DOORX; this.goto(p, D.DOORX + .5, W.plot.z1 + 1.5, () => this.goto(p, right ? W.plot.x1 + 13 : -9, W.plot.z1 + 1.6, () => { this.pats = this.pats.filter(x => x !== p); this.killEnt(p); })); };
G.reconcile = function () { this.queueReg = []; this.queuePh = []; this.items.forEach(i => { i.busy = null; i.sl.forEach(s => s.occ = null); });
  const reset = e => { e.path = []; e.work = null; e.act = null; e.cb = null; e.pose = 'stand'; e.lie = null; const x = Math.floor(e.x), z = Math.floor(e.z); if (!W.walk(x, z)) { const c = W.nearestWalk(x, z, 8); if (c) { e.x = c[0] + .5; e.z = c[1] + .5; } } if (e.bub) e.bub.style.display = 'none'; };
  const d = this.doc; reset(d); d.task = null; d.ready = false; d.ex = null; d.meal = null; d.ic = null;
  this.staff.forEach(e => { reset(e); e.docBusy = false; e.target = null; e.idleAt = 0; if (e.meal) { e.meal.state = 'wait'; e.meal.seat = null; } });
  this.pats.slice().forEach(p => { const st = p.state; reset(p); Object.assign(p, { seat: null, station: null, inConsult: false, ready: false, cancelled: false, srv: false, nurse: false });
    if (st === 'leave') this.walkOut(p); else if (['enter', 'toReg', 'atReg', 'queueReg'].includes(st)) this.sendToReg(p); else if (['toPharm', 'atPharm', 'queuePh'].includes(st)) this.toPharm(p); else this.goWait(p); });
  F.dirt.forEach(q => { q.who = null; const x = Math.floor(q.x), z = Math.floor(q.z); if (!W.walk(x, z)) { const c = W.nearestWalk(x, z, 8); if (c) { q.x = c[0] + .5; q.z = c[1] + .5; q.m.position.set(q.x, .02, q.z); } } }); };
G.repath = function () { if (this.layoutDirty) { this.layoutDirty = false; this.reconcile(); } };

/* ---------- urungkan ---------- */
const hist = [];
const snap = () => JSON.stringify({ items: G.items.map(i => ({ id: i.id, x: i.x, z: i.z, r: i.r })), money: G.s.money, floor: W.floorMap, wall: G.s.wallColor });
const remember = s => { if (hist[hist.length - 1] !== s) { hist.push(s); if (hist.length > 30) hist.shift(); } };
UI.undo = function () { UI.abortMove(); const now = snap(); let s = hist.pop(); while (s === now) s = hist.pop(); if (!s) return UI.toast('Tidak ada yang bisa diurungkan'); const o = JSON.parse(s);
  UI.clearSel(); UI.bp.id = null; UI.clearGhost(); G.items.slice().forEach(i => G.removeItem(i)); o.items.forEach(i => G.addItem(i.id, i.x, i.z, i.r, true)); G.refresh();
  G.s.money = o.money; G.s.floorMap = W.floorMap = o.floor; W.buildFloors(); G.s.wallColor = o.wall; W.setWallColor(o.wall); G.sfx('click'); UI.hud(); UI.renderBuild(); };
const paint = UI.paint;
UI.paint = function (c) { const s = snap(), m = G.s.money; paint.call(UI, c); if (G.s.money !== m) { const o = JSON.parse(s); remember(JSON.stringify(o)); } };
const confirm = UI.confirmPlace;
UI.confirmPlace = function () { const b = UI.bp; let s = null; if (b.ok) { s = snap(); if (b.moving && b.orig) { const o = JSON.parse(s); o.items.push(b.orig); s = JSON.stringify(o); } } confirm.call(UI); if (s && snap() !== s) remember(s); };

/* ---------- putar: kalau tidak muat di tempat, cari posisi terdekat yang muat ---------- */
const around = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1], [2, 0], [-2, 0], [0, 2], [0, -2]];
function fit(def, x, z, r, ignore) { for (const [i, j] of around) if (G.canPlace(def, x + i, z + j, r, ignore).ok) return [x + i, z + j]; return null; }
function rotate(it) { const def = it.def, [w0, d0] = W.size(def, it.r), cx = it.x + w0 / 2, cz = it.z + d0 / 2;
  for (let k = 1; k < 4; k++) { const r = (it.r + k) % 4, [w, d] = W.size(def, r), f = fit(def, Math.floor(cx - w / 2), Math.floor(cz - d / 2), r, it); if (!f) continue;
    remember(snap()); const id = it.id; UI.clearSel(); G.removeItem(it); const n = G.addItem(id, f[0], f[1], r); UI.bp.sel = n; UI.buildTap2(n); G.sfx('click'); return UI.renderBuild(); }
  UI.toast('Tidak ada ruang untuk memutar'); G.sfx('err'); }
/* geser satu kotak sesuai arah pandang kamera */
function nudge(dir) { const b = UI.bp, y = W.cam.yaw, q = Math.round(y / (Math.PI / 2)), v = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }[dir], a = q * Math.PI / 2;
  const dx = Math.round(Math.cos(a) * v[0] + Math.sin(a) * v[1]), dz = Math.round(-Math.sin(a) * v[0] + Math.cos(a) * v[1]);
  if (b.id) { b.x += dx; b.z += dz; UI.updateGhost(); return; }
  const it = b.sel; if (!it) return; const res = G.canPlace(it.def, it.x + dx, it.z + dz, it.r, it); if (!res.ok) { UI.toast(res.why); G.sfx('err'); return; }
  remember(snap()); const { id, x, z, r } = it; UI.clearSel(); G.removeItem(it); const n = G.addItem(id, x + dx, z + dz, r); b.sel = n; UI.buildTap2(n); G.sfx('click'); UI.renderBuild(); }

/* ---------- pilih barang dengan menyentuh bendanya, bukan hanya lantainya ---------- */
UI.itemAt = function (x, y) { const v = new THREE.Vector2(x / W.W * 2 - 1, -(y / W.H) * 2 + 1); W.raycaster.setFromCamera(v, W.camera);
  const hit = W.raycaster.intersectObjects(W.itemsGroup.children, true).find(h => h.object.geometry.type !== 'PlaneGeometry'); let it = null;
  if (hit) { let o = hit.object; while (o.parent !== W.itemsGroup) o = o.parent; it = G.items.find(i => i.mesh === o && !i.def.flat); }
  const c = UI.cellAt(x, y); if (c) { const k = c[0] + ',' + c[1]; if (G.occ[k] && G.occ[k].def.part) return G.occ[k]; it = it || G.occ[k] || G.occF[k]; }
  return it || null; };
UI.dragBegin = function (x, y) { const b = UI.bp; if (b.tab !== 'item') return null; if (b.id) return { k: 'ghost' }; const it = UI.itemAt(x, y); if (!it) return null; const c = UI.cellAt(x, y); return { k: 'item', it, off: c ? [c[0] - it.x, c[1] - it.z] : null }; };
UI.dragMove = function (dm, x, y) { const b = UI.bp, c = UI.cellAt(x, y); if (!c) return;
  if (dm.k === 'item') { UI.startMove(dm.it); dm.k = 'ghost'; }
  const def = D.ITEMS[b.id]; if (!def) return; const [w, d] = W.size(def, b.r);
  if (dm.off && (Math.abs(dm.off[0]) > w || Math.abs(dm.off[1]) > d)) dm.off = null;
  const [nx, nz] = dm.off ? [c[0] - dm.off[0], c[1] - dm.off[1]] : UI.dragCell(def, c, b.r); if (nx === b.x && nz === b.z) return; b.x = nx; b.z = nz; UI.updateGhost();
  if (def.part === 'w' && !b.moving && b.ok) { dm.painted = true; UI.confirmPlace(); } };
UI.dragEnd = function (dm) { const b = UI.bp; if (dm.k !== 'ghost' || !b.id || dm.painted || !b.moving) return; if (!b.ok) { const def = D.ITEMS[b.id], f = fit(def, b.x, b.z, b.r, b.ignore); if (f && Math.abs(f[0] - b.x) + Math.abs(f[1] - b.z) <= 1) { b.x = f[0]; b.z = f[1]; UI.updateGhost(); } }
  if (b.ok) UI.confirmPlace(); else { UI.toast('Tidak muat di sini, barang dikembalikan.'); G.sfx('err'); UI.cancelPlace(); } };
const tap = UI.buildTap;
UI.buildTap = function (x, y) { const b = UI.bp; if (b.tab !== 'item' || b.id) return tap.call(UI, x, y); const it = UI.itemAt(x, y); UI.clearSel(); if (it) { b.sel = it; UI.buildTap2(it); G.sfx('click'); } UI.renderBuild(); };

/* ---------- tombol & grid ---------- */
const arrows = '<button class="btn nd" data-act="nl">◀</button><button class="btn nd" data-act="nu">▲</button><button class="btn nd" data-act="nd">▼</button><button class="btn nd" data-act="nr">▶</button>';
const render = UI.renderBuild;
UI.renderBuild = function () { render.call(UI); const bar = $('buildbar'), b = UI.bp, done = bar.querySelector('[data-act=bdone]');
  if (done) done.insertAdjacentHTML('beforebegin', '<button data-act="undo" class="undo">↩ Urungkan</button>');
  const ab = bar.querySelector('.abar'); if (ab && b.tab === 'item' && (b.id || b.sel)) ab.insertAdjacentHTML('afterbegin', arrows);
  const def = b.id ? D.ITEMS[b.id] : b.sel && b.sel.def; if (def && def.part) bar.querySelectorAll('[data-act=brot],[data-act=srot]').forEach(e => e.remove()); };
const bact = UI.buildAct;
UI.buildAct = function (a, id) { const b = UI.bp;
  if (a === 'undo') return UI.undo(); if (a[0] === 'n' && a.length === 2) return nudge(a[1]);
  if (a === 'srot') return b.sel && rotate(b.sel);
  if (a === 'ssell' || a === 'bwall') remember(snap());
  if (a === 'smove' && b.sel) { b.moveFrom = snap(); }
  bact.call(UI, a, id); };
let grid = null;
const enter = UI.enterBuild;
UI.enterBuild = function () { hist.length = 0; G.layoutDirty = false; enter.call(UI); const p = W.plot, pts = [];
  for (let x = p.x0; x <= p.x1 + 1; x++) pts.push(x, .03, p.z0, x, .03, p.z1 + 1); for (let z = p.z0; z <= p.z1 + 1; z++) pts.push(p.x0, .03, z, p.x1 + 1, .03, z);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); grid = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x25545a, transparent: true, opacity: .35 })); W.scene.add(grid); };
const exit = UI.exitBuild;
UI.exitBuild = function () { if (grid) { W.scene.remove(grid); grid.geometry.dispose(); grid = null; } exit.call(UI); };
})();
