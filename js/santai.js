'use strict';
/* ====== MODE SANTAI: resepsionis, periksa, obat. Tanpa anamnesis, tanpa hukuman ====== */
(function () {
const UPAH = 20000, BONUS = 30000;
let el = null, chain = false, run = 0, served = 0, earned = 0, timer = null;
const pas = () => { const pool = D.CASES.filter(c => !c.misteri && !c.emerg && c.tier <= G.tier()); const cs = D.pick(pool), age = D.ri(cs.age[0], cs.age[1]), g = cs.sex || (Math.random() < .5 ? 'm' : 'f');
  return { cs, age, g, name: D.name(g), bpjs: Math.random() < .5, ic: age < 13 ? (g === 'f' ? '👧' : '👦') : age > 58 ? (g === 'f' ? '👵' : '👴') : g === 'f' ? '👩' : '👨' }; };
const view = (title, html, back) => { clearTimeout(timer); el.innerHTML = `<div class="snt"><div class="snt-h">${back ? '<button data-s="home" aria-label="Kembali">◀</button>' : ''}<h2>${title}</h2><button data-s="close" aria-label="Tutup">✕</button></div>${html}</div>`;
  el.querySelector('[data-s=close]').onclick = close; const h = el.querySelector('[data-s=home]'); if (h) h.onclick = home; };
const shake = b => { b.classList.remove('snt-no'); void b.getBoundingClientRect(); b.classList.add('snt-no'); G.sfx('click'); };
const later = (fn, ms) => { const r = run; timer = setTimeout(() => { if (el && r === run) fn(); }, ms); };
const pay = n => { G.s.money += n; earned += n; UI.hud(); };
const done = (msg, n, next) => { pay(n); G.sfx('coin'); view('Selesai', `<div class="snt-done">✅ ${msg}<br>+${D.rp(n)}</div>`, true); later(next, 850); };

function home() { run++; view('🎈 Mode Santai', `<div class="snt-card">Waktu klinik berhenti. Main sesukanya.<br><b>${served}</b> pasien · <b>${D.rp(earned)}</b> sesi ini</div><div class="snt-menu">
  <button data-m="all"><i>🔁</i><span>Shift penuh<small>Daftar, periksa, lalu obat</small></span></button>
  <button data-m="reg"><i>📋</i><span>Resepsionis<small>Daftarkan pasien</small></span></button>
  <button data-m="per"><i>🩺</i><span>Periksa<small>Ketuk titik yang menyala</small></span></button>
  <button data-m="obt"><i>💊</i><span>Obat<small>Ambil sesuai resep</small></span></button></div>`);
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { run++; const m = b.dataset.m; chain = m === 'all'; if (m === 'per') periksa(pas()); else if (m === 'obt') obat(pas()); else daftar(pas()); }); }

function daftar(p) {
  const steps = [
    ['Jaminan pasien?', ['🟢 BPJS', '💵 Umum'], p.bpjs ? 0 : 1],
    ['Masuk kelompok usia?', ['🧒 Anak', '🧑 Dewasa', '🧓 Lansia'], p.age < 18 ? 0 : p.age >= 60 ? 2 : 1],
    ['Beri nomor antrean', ['🎫 Cetak nomor ' + (served + 1)], 0]];
  const step = i => { const [q, opts, ok] = steps[i]; view('📋 Resepsionis', `<div class="snt-card"><div class="snt-ic">${p.ic}</div><b>${esc(p.name)}</b>, ${p.age} tahun<br>Kartu: <b class="bp">${p.bpjs ? 'BPJS' : 'Umum (bayar sendiri)'}</b><br>“${esc(p.cs.cc)}, Dok.”</div><div class="snt-ask">${q}</div><div class="snt-row">${opts.map((o, k) => `<button data-k="${k}">${o}</button>`).join('')}</div>`, true);
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (+b.dataset.k !== ok) return shake(b); G.sfx('ok'); if (i < steps.length - 1) return step(i + 1); done('Pasien terdaftar', UPAH, () => { if (chain) periksa(p); else { served++; daftar(pas()); } }); }); };
  step(0); }

const SPOT = [
  ['🌡️', 'Suhu', 100, 30, () => (36.4 + Math.random() * 2).toFixed(1).replace('.', ',') + ' °C'],
  ['🔦', 'Mata', 100, 62, () => 'pupil isokor'],
  ['🩺', 'Dada', 116, 128, () => 'bunyi jantung dan napas terdengar'],
  ['🩹', 'Tensi', 42, 150, () => (D.ri(10, 14) * 10) + '/' + (D.ri(7, 9) * 10) + ' mmHg'],
  ['✋', 'Perut', 100, 182, () => 'perut supel'],
  ['🔨', 'Refleks', 80, 260, () => 'refleks normal']];
function periksa(p) {
  const list = D.shuffle(SPOT.slice()).slice(0, 4); let i = 0, log = '';
  const step = () => { const s = list[i]; view('🩺 Periksa', `<div class="snt-ask">${p.ic} ${esc(p.name)} · ${i + 1}/${list.length}: ${s[1]}</div><div class="snt-log">${log}</div>
    <svg class="snt-body" viewBox="0 0 200 320" role="img" aria-label="Tubuh pasien"><g stroke="#3a2119" stroke-width="3" stroke-linejoin="round"><path d="M70 205h25v95q0 10-12.500 10T70 300zM105 205h25v95q0 10-12.500 10T105 300z" fill="#5b6b8c"/><path d="M68 98Q100 84 132 98l30 88-18 8-18-52v70H74v-70l-18 52-18-8z" fill="#8fd0c6"/><circle cx="100" cy="55" r="36" fill="#f0c4a0"/></g><g fill="#3a2119"><circle cx="87" cy="54" r="3"/><circle cx="113" cy="54" r="3"/></g><path d="M90 72q10 7 20 0" fill="none" stroke="#3a2119" stroke-width="3" stroke-linecap="round"/>
    <g class="snt-spot" tabindex="0" role="button" aria-label="Periksa ${s[1]}"><circle cx="${s[2]}" cy="${s[3]}" r="23"/><text x="${s[2]}" y="${s[3]}">${s[0]}</text></g></svg>`, true);
    const spot = el.querySelector('.snt-spot'); spot.onclick = () => { log = s[0] + ' ' + s[1] + ': ' + s[4](); G.sfx('ok'); if (++i < list.length) return step(); done('Pemeriksaan selesai', UPAH, () => { if (chain) obat(p); else { served++; periksa(pas()); } }); }; };
  step(); }

function obat(p) {
  const jual = i => D.RX[i] && D.RX[i].p > 0 && !D.RX[i].proc && !D.RX[i].trap;
  let resep = p.cs.good.map(x => [].concat(x).find(jual)).filter(Boolean); if (!resep.length) resep = ['para', 'vit']; resep = Array.from(new Set(resep)).slice(0, 3);
  if (resep.length < 2) resep.push(resep[0] === 'vit' ? 'para' : 'vit');
  const rak = D.shuffle(resep.concat(D.shuffle(Object.keys(D.RX).filter(i => jual(i) && !resep.includes(i))).slice(0, 6 - resep.length))); let sisa = resep.length;
  view('💊 Obat', `<div class="snt-card"><b>Resep ${esc(p.name)}</b><br>${resep.map(i => esc(D.RX[i].n)).join('<br>')}</div><div class="snt-ask">Ketuk obat yang tertulis di resep</div><div class="snt-shelf">${rak.map(i => `<button data-i="${i}">💊 ${esc(D.RX[i].n)}</button>`).join('')}</div>`, true);
  el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { if (!resep.includes(b.dataset.i)) return shake(b); b.classList.add('ok'); b.disabled = true; G.sfx('ok'); if (--sisa) return;
    served++; const n = UPAH + (chain ? BONUS : 0); if (chain) { G.s.rep += 1; G.addXp(5); } F.count('game'); done(chain ? 'Pasien pulang senang' : 'Obat diserahkan', n, () => { if (chain) daftar(pas()); else obat(pas()); }); }); }

function open() { if (el || !G.s || UI.cons || G.build) return; if (!$('sheetwrap').classList.contains('hidden')) UI.close(); el = document.createElement('div'); el.id = 'santai'; document.body.appendChild(el); G.modal = 2; home(); }
function close() { run++; clearTimeout(timer); if (!el) return; el.remove(); el = null; G.modal = 0; G.save(); UI.hud(); }
const actBase = UI.act;
UI.act = function (a, id) { if (a === 'santai') { G.sfx('click'); return open(); } actBase.call(UI, a, id); };
F.santai = { open, close };
})();
