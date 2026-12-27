'use strict';
/* ====== MODE SANTAI: tetap main di klinik (daftar, periksa, obat), tanpa anamnesis dan diagnosis ====== */
(function () {
const on = () => !!(G.s && G.s.set.santai);
/* dokter sedang memeriksa dalam mode santai: perintah lain ditahan supaya pasien tidak tertinggal di kursi */
const sibuk = () => { const d = G.doc, p = d && d.ex; return !!(p && !p.dead && p.inConsult && d.task && d.task.p === p); };
const tahan = () => { UI.toast('🩺 Selesaikan dulu pemeriksaannya, sebentar lagi.'); };
const aktif = p => G.doc.task && G.doc.task.p === p && !p.dead;
const bed = d => d.ex && d.ex.station && d.ex.station.sl.find(s => s.k === 'doc');

/* ---------- periksa: dokter mendatangi pasien, ukur suhu, stetoskop, lalu tulis resep ---------- */
const openBase = UI.openConsult;
UI.openConsult = function (p) { if (!on()) return openBase.call(UI, p);
  const d = G.doc; d.ex = p; G.sfx('click'); if (typeof AUD !== 'undefined') setTimeout(() => AUD.sym(p), 250);
  const lanjut = () => aktif(p) && p.inConsult;
  const aksi = (ic, dur, act, next) => { if (!lanjut()) return; d.ic = ic; G.work(d, dur, act, () => { d.ic = null; G.sfx('ok'); next(); }); };
  const x = p.x + .65, z = p.z + .15;
  G.goto(d, x, z, () => { if (!lanjut()) return; p.h.talk = 1.6;
    aksi('🌡️', 1.3, 'exam', () => aksi('🩺', 1.8, 'exam', () => { const kembali = () => aksi('📝', 1.2, 'write', () => selesai(p)); const s = bed(d); if (s) G.gotoSlot(d, s, kembali); else kembali(); })); }, 'stand', [p.x - x, p.z - z]); };
function selesai(p) { const c = p.cs, rujuk = AW.need(c);
  const obat = []; c.good.forEach(g => { const i = [].concat(g).find(k => D.RX[k] && !D.RX[k].edu && !D.RX[k].ref && !D.RX[k].trap && (!D.RX[k].eq || G.has(D.RX[k].eq))); if (i) obat.push(i); });
  const mk = G.has('pharmacy') ? 1.4 * (G.s.price || 1) : 1, biaya = obat.reduce((a, i) => a + D.RX[i].p * (D.RX[i].proc ? 1 : mk), 0);
  const q = .75, total = (c.fee * (.5 + q) * (G.perk('cekatan') ? 1.1 : 1) + biaya) * (p.bpjs ? .75 : 1);
  const res = { q, dxOK: true, good: true, total, meds: !rujuk && obat.some(i => D.RX[i].p > 0 && !D.RX[i].proc), ref: rujuk, stars: 4, rxIds: obat.filter(i => D.RX[i].p > 0) };
  G.doc.ex = null; UI.toast((rujuk ? '🚑 Dirujuk: ' : '✅ ') + p.name + ' · ' + c.n); G.finishConsult(p, res, true); if (rujuk) { F.count('ref'); if (AW.urgent(c)) F.ambulance(); } UI.hud(); }

/* ---------- obat: ambil dari lemari, lalu serahkan ke pasien di apotek ---------- */
const dispBase = G.cmdDispense;
G.cmdDispense = function (p) { if (!on()) return dispBase.call(this, p); if (sibuk()) return tahan();
  this.cancelWalk(); const d = this.doc; d.task = { k: 'ph', p };
  const meja = this.slotsOf('staff').find(s => s.it.id === 'pharmacy'), lemari = this.items.find(i => i.id === 'cabinet');
  const lanjut = () => aktif(p) && p.state === 'atPharm';
  const serah = () => { const beri = () => { if (!lanjut()) return; d.ic = '💊'; this.work(d, 1, 'talk', () => { d.ic = null; d.task = null; if (p.state === 'atPharm') this.dispenseDone(p); }); };
    if (meja) this.goto(d, meja.x, meja.z, beri, 'stand', [meja.fx, meja.fz]); else this.goto(d, p.x, p.z + .8, beri); };
  const c = lemari && W.nearestWalk(lemari.x, lemari.z, 2); if (!c) return serah();
  this.goto(d, c[0] + .5, c[1] + .5, () => { if (!lanjut()) return; d.ic = '🗄️'; this.work(d, .9, 'write', () => { d.ic = null; serah(); }); }, 'stand', [lemari.x + .5 - (c[0] + .5), lemari.z + .5 - (c[1] + .5)]); };

/* ---------- tanpa drama, pasien lebih sabar ---------- */
const bubble = G.onBubble;
G.onBubble = function (e) { if (on()) { if (sibuk()) return tahan(); e.met = true; } bubble.call(this, e); };
const goto = G.goto;
G.goto = function (e, ...a) { if (e === this.doc) e.ic = null; return goto.call(this, e, ...a); };
const tap = UI.tap;
UI.tap = function (x, y) { if (on() && !G.build && !G.modal && sibuk()) return tahan(); tap.call(UI, x, y); };
const upd = G.update;
G.update = function (rdt) { if (on()) this.pats.forEach(p => { p.wasAngry = true; if (!this.modal && !this.build && ['atReg', 'queueReg', 'waitDoc', 'atStation', 'atPharm', 'queuePh'].includes(p.state)) p.pat = Math.min(100, p.pat + rdt * this.speed * .3); }); upd.call(this, rdt); };

/* ---------- tombol ---------- */
const tombol = () => { const b = document.querySelector('#left [data-act=santai]'); if (!b) return; b.classList.toggle('on', on()); b.querySelector('span').textContent = on() ? 'Santai ✓' : 'Santai'; };
const hud = UI.hud;
UI.hud = function () { hud.call(UI); tombol(); };
const act = UI.act;
UI.act = function (a, id) { if (a !== 'santai') return act.call(UI, a, id);
  if (!G.s || UI.cons) return; G.s.set.santai = on() ? 0 : 1; if (!$('sheetwrap').classList.contains('hidden')) UI.close(); G.sfx('click'); G.save(); UI.hud();
  UI.toast(on() ? '🎈 Mode Santai aktif: ketuk 🩺, dokter langsung memeriksa.' : '📚 Mode biasa: anamnesis dan diagnosis kembali.'); };
F.santai = { on, sibuk };
})();
