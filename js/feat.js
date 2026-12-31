'use strict';
/* ====== FITUR: combo, tugas, stok apotek, mini-game, kebersihan, kejadian, joystick ====== */
const F = { dirt: [], dirtT: 25, joy: { x: 0, y: 0, on: false }, camMode: 0, labels: [] };
F.STOK = { umum: ['💊', 'Obat Umum', 8000], antibiotik: ['🧫', 'Antibiotik', 15000], kronis: ['🫀', 'Obat Rutin', 12000], oles: ['🧴', 'Salep & Tetes', 14000], suntik: ['💉', 'Suntik & Alat', 30000] };
F.group = id => ['amox', 'cipro', 'azit', 'act', 'asv', 'alb', 'sefik', 'doksi', 'metro'].includes(id) ? 'antibiotik' : ['amlo', 'metf', 'simva', 'furo', 'allo', 'fe', 'folat', 'asa', 'isdn'].includes(id) ? 'kronis' : ['miko', 'klor', 'perm', 'mup', 'hc', 'bpo', 'gelst', 'ott', 'ssd', 'bedak', 'nist', 'clot'].includes(id) ? 'oles' : ['iv', 'tt', 'keto', 'var', 'diaz', 'epi', 'luka', 'insisi', 'bidai', 'ceftri'].includes(id) ? 'suntik' : 'umum';
D.ROLES.cs = { n: 'Cleaning Service', sal: 110000, ic: '🧹', eq: null, desc: 'Membersihkan sampah dan noda agar pasien betah.' };

F.ensure = s => { s.stok = s.stok || { umum: 25, antibiotik: 12, kronis: 12, oles: 10, suntik: 8 }; s.price = s.price || 1; s.letters = s.letters || []; s.combo = s.combo || 0; if (!s.tasks || s.tasks.day !== s.day) F.newTasks(s); delete s.cand; };
F.newTasks = s => { const pool = [['pat', 'Layani pasien', 5, 250000], ['ok', 'Diagnosis / rujukan tepat', 3, 350000], ['clean', 'Bersihkan noda', 3, 120000], ['ref', 'Kirim rujukan', 1, 200000], ['game', 'Sukses mini-game', 2, 200000], ['buy', 'Beli stok obat', 1, 100000], ['combo', 'Raih combo 3x', 1, 300000]];
  s.tasks = { day: s.day, list: D.shuffle(pool).slice(0, 3).map(a => ({ k: a[0], t: a[1], n: a[2], r: a[3], p: 0, claimed: 0 })) }; };
F.count = (k, n) => { const s = G.s; if (!s || !s.tasks) return; s.tasks.list.forEach(t => { if (t.k === k && t.p < t.n) { t.p = Math.min(t.n, t.p + (n || 1)); if (t.p >= t.n) { UI.toast('📋 Tugas selesai: ' + t.t + '. Ambil hadiahnya!'); G.sfx('ok'); } } }); };
F.caseCard = c => `<div class="card-i"><b>📖 ${esc(c.dx)}</b>${BLJ.html(c)}${MIK[c.id] ? `<img class="big-slide lazy" data-mik="${c.id}" alt="mikroskop">` : ''}</div>`;

/* ---------- panel ---------- */
F.apotek = () => { const s = G.s; const waiting = G.pats.filter(p => p.state === 'atPharm');
  const orders = waiting.length ? '<div class="list two">' + waiting.map(p => `<div class="item"><span class="t"><b>${esc(p.name)}</b><small>Resep menunggu · ${D.rp(p.bill)}</small></span><button class="btn p" data-act="serve" data-id="${p.id}">Racik</button></div>`).join('') + '</div>' : '<div class="note">Belum ada resep menunggu.</div>';
  const stok = '<div class="list two">' + Object.entries(F.STOK).map(([k, a]) => `<div class="item"><span class="av">${a[0]}</span><span class="t"><b>${a[1]} · Stok ${s.stok[k]}</b><small>Modal ${D.rp(a[2])}/paket</small></span><button class="btn p" data-act="buystok" data-id="${k}">+10<small>${D.rp(a[2] * 10)}</small></button></div>`).join('') + '</div>';
  const price = `<div class="item"><span class="t"><b>Harga jual obat ${Math.round(s.price * 100)}%</b><small>Mahal = untung besar, tapi pasien kurang puas</small></span><button class="btn" data-act="price" data-id="-1">−</button><button class="btn" data-act="price" data-id="1">＋</button></div>`;
  UI.sheet(shell('Apotek Klinik', 'Kas: ' + D.rp(s.money), `<div class="h3">Resep (${waiting.length})</div>${orders}<div class="h3">Stok obat</div>${stok}<div class="h3">Harga</div>${price}`, ''), 2); };
F.tugas = () => { const s = G.s; const m = D.MISSIONS[s.mi];
  const t = s.tasks.list.map((t, i) => `<div class="item ${t.claimed ? 'on' : ''}"><span class="t"><b>${t.t} (${t.p}/${t.n})</b><small>Hadiah ${D.rp(t.r)}</small><div class="tbar"><b style="width:${t.p / t.n * 100}%"></b></div></span>${t.claimed ? '✓' : `<button class="btn g" data-act="claim" data-id="${i}" ${t.p < t.n ? 'disabled' : ''}>Ambil</button>`}</div>`).join('');
  const l = s.letters.map(x => { const c = D.CASES.find(k => k.id === x.id), ready = x.day < s.day; if (!c) return ''; return `<details class="res lab"><summary>✉️ ${esc(x.name)} · hari ${x.day}${ready ? '' : ' · balasan besok'}</summary>${ready ? `<p>Sejawat yang terhormat, diagnosis akhir: <b>${esc(c.dx)}</b>. ${x.ok ? 'Rujukan Anda tepat dan tepat waktu.' : x.need ? 'Lain kali perhatikan poli tujuan dan kegawatannya.' : 'Kasus seperti ini sebenarnya bisa ditangani di klinik.'}</p>${F.caseCard(c)}` : ''}</details>`; }).join('') || '<div class="note">Belum ada surat rujukan.</div>';
  s.letters.forEach(x => { if (x.day < s.day) x.read = 1; });
  UI.sheet(shell('Tugas & Surat', 'Hari ' + s.day + ' · Combo ' + s.combo + 'x', `${m ? '<div class="h3">Misi utama</div><div class="res">' + esc(m.t) + ' · ' + D.rp(m.r) + '</div>' : ''}<div class="h3">Tugas hari ini</div><div class="list">${t}</div><div class="h3">Surat balasan RS</div>${l}`, ''), 2); };
UI.caseBook = () => { const t = G.tier(), s = G.s, cb = s.cases || {}; const body = D.CASES.map(c => { const st = cb[c.id]; if (c.misteri && !st) return '<div class="res"><b>???</b> <small>Kasus sulit, belum pernah ditemui</small></div>'; return `<details class="res"><summary><b>${esc(c.n)}</b> <small>${c.tier > t ? '🔒 ' + c.tier + '★' : st ? 'ditangani ' + st.n + '×' : ''}</small></summary>${F.caseCard(c)}</details>`; }).join(''); UI.sheet(shell('Buku Kasus', D.CASES.length + ' kasus', body, '', '📚'), 2); $('sheet').querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => { const i = d.querySelector('img[data-mik]'); if (i && d.open && !i.src) i.src = MIK.image(i.dataset.mik); })); };

/* ---------- mini-game ---------- */
F.game = (kind, done) => { const el = $('mini'); el.classList.remove('hidden'); G.modal = 2; let over = false, timer = null;
  const end = ok => { if (over) return; over = true; clearInterval(timer); if (ok) F.count('game'); G.sfx(ok ? 'level' : 'bad'); el.classList.add('hidden'); el.innerHTML = ''; G.modal = $('sheetwrap').classList.contains('hidden') ? 0 : 2; done(ok); };
  const frame = (title, sub, inner) => { el.innerHTML = `<div class="mbox"><button class="xr">✕</button><h2>${title}</h2><p>${sub}</p><div class="marea">${inner}</div><div class="mprog"></div></div>`; el.querySelector('.xr').onclick = () => end(false); };
  const prog = el => $('mini').querySelector('.mprog');
  if (kind === 'jahit') { let n = 1; frame('Jahit luka', 'Ketuk titik 1 sampai 6 secara berurutan', '<div class="wound"></div>' + [1, 2, 3, 4, 5, 6].map(i => `<button class="dot" style="left:${8 + (i - 1) * 15}%;top:${i % 2 ? 24 : 62}%" data-n="${i}">${i}</button>`).join(''));
    let left = 9; prog().textContent = left + ' detik'; timer = setInterval(() => { prog().textContent = --left + ' detik'; if (left <= 0) end(false); }, 1000);
    el.querySelectorAll('.dot').forEach(b => b.onpointerdown = () => { if (+b.dataset.n === n) { b.classList.add('ok'); n++; G.sfx('click'); if (n > 6) end(true); } }); }
  else if (kind === 'rjp') { frame('Stabilkan pasien!', 'Tekan tombol saat lingkaran mengecil sampai hijau. Butuh 5 tepat dari 8.', '<div class="ring"></div><button class="press">TEKAN</button>'); let hit = 0, beat = 0, used = false; const t0 = performance.now(), ring = el.querySelector('.ring');
    timer = setInterval(() => { const t = (performance.now() - t0) / 900, ph = t % 1, b = Math.floor(t); if (b !== beat) { beat = b; used = false; } ring.style.transform = `scale(${2 - ph * 1.1})`; ring.classList.toggle('hot', ph > .6); prog().textContent = `Tepat ${hit} · tekanan ${Math.min(8, beat + 1)}/8`; if (beat >= 8) end(hit >= 5); }, 30);
    el.querySelector('.press').onpointerdown = () => { if (used) return; used = true; if (ring.classList.contains('hot')) { hit++; G.sfx('ok'); } else G.sfx('err'); }; }
  else { const want = (kind.ids || []).slice(0, 4); const others = D.shuffle(Object.keys(D.RX).filter(k => D.RX[k].p > 0 && !D.RX[k].proc && !want.includes(k))).slice(0, 6 - want.length); let got = 0, miss = 0;
    frame('Racik resep', 'Ambil: <b>' + want.map(i => D.RX[i].n).join(', ') + '</b>', '<div class="racik">' + D.shuffle(want.concat(others)).map(i => `<button data-i="${i}">📦<small>${D.RX[i].n}</small></button>`).join('') + '</div>');
    el.querySelectorAll('[data-i]').forEach(b => b.onpointerdown = () => { if (b.disabled) return; b.disabled = true; if (want.includes(b.dataset.i)) { b.classList.add('ok'); G.sfx('ok'); if (++got === want.length) end(miss < 2); } else { b.classList.add('no'); G.sfx('err'); if (++miss >= 2) end(false); } }); } };

/* ---------- apotek: pemain meracik sendiri ---------- */
G.cmdDispense = function (p) { const ids = ((p.res && p.res.rxIds) || []).filter(i => !D.RX[i].proc); this.cancelWalk(); const d = this.doc, ps = this.staffSpot(this.slotOf(p, 'pharmacy')); d.task = { k: 'ph', p };
  const fin = () => { d.task = null; if (p.state === 'atPharm') this.dispenseDone(p); };
  const act = () => { if (!(d.task && d.task.p === p && p.state === 'atPharm')) return; if (!ids.length) return this.work(d, 1.4, 'write', fin); F.game({ ids }, ok => { if (ok) { p.bill += 15000; if (p.res) p.res.total += 15000; p.pat = Math.min(100, p.pat + 15); UI.toast('✅ Resep tepat, bonus Rp 15 rb'); } else if (p.res) p.res.q = Math.max(0, p.res.q - .1); fin(); }); };
  if (ps) this.goto(d, ps.x, ps.z, act, 'stand', [ps.fx, ps.fz]); else this.goto(d, p.x, p.z + .8, act); };

/* ---------- bayar: stok, harga, combo ---------- */
const payBase = G.payAndLeave;
G.payAndLeave = function (p, atPh) { const s = this.s, r = p.res;
  if (r) { let ids = r.rxIds; if (!ids && r.meds) ids = p.cs.good.flat().filter(i => D.RX[i] && D.RX[i].p > 0).slice(0, 2); const empty = [];
    (ids || []).forEach(i => { if (!this.has('pharmacy') && !D.RX[i].proc) return; const g = F.group(i); if (s.stok[g] > 0) s.stok[g]--; else { empty.push(F.STOK[g][1]); r.total = Math.max(0, r.total - D.RX[i].p * 1.4 * s.price); } });
    if (empty.length) { p.pat = Math.max(0, p.pat - 30); r.q = Math.max(0, r.q - .15); this.ui.toast('⚠ Stok ' + empty[0] + ' habis! Buka Apotek.'); }
    if (r.meds) r.q = Math.max(0, Math.min(1, r.q - (s.price - 1) * .3));
    const good = r.good !== undefined ? r.good : r.dxOK; s.combo = good ? s.combo + 1 : 0; if (good) F.count('ok');
    const mul = s.combo >= 5 ? 2 : s.combo >= 3 ? 1.5 : s.combo >= 2 ? 1.2 : 1; if (mul > 1) { const tip = Math.round(p.cs.fee * (mul - 1) / 1000) * 1000; r.total += tip; this.ui.toast(`🔥 Combo ${s.combo}x! Tip ${D.rp(tip)}`); if (s.combo === 3) F.count('combo'); } }
  F.count('pat'); payBase.call(this, p, atPh); };
const angryBase = G.angryLeave;
G.angryLeave = function (p) { this.s.combo = 0; angryBase.call(this, p); };
const spawnBase = G.spawnPatient;
G.spawnPatient = function (o) { const e = spawnBase.call(this, o); e.bpjs = !e.vip && Math.random() < .45; Object.assign(e.h, F.body(e.cs)); return e; };

/* ---------- kebersihan ---------- */
F.clearDirt = () => { F.dirt.forEach(d => { d.el.remove(); W.scene.remove(d.m); }); F.dirt = []; };
F.addDirt = () => { const p = W.plot; for (let i = 0; i < 25; i++) { const x = D.ri(p.x0, 7), z = D.ri(p.z0, p.z1 - 1); if (!W.walk(x, z)) continue; const d = { x: x + .5, z: z + .5 };
  d.m = new THREE.Mesh(new THREE.CircleGeometry(.32, 9), GFX.mat('#7a5a34', { roughness: 1, transparent: true, opacity: .75 })); d.m.rotation.x = -Math.PI / 2; d.m.position.set(d.x, .02, d.z); W.scene.add(d.m);
  d.el = document.createElement('button'); d.el.className = 'dirt'; d.el.textContent = '🧹'; d.el.onclick = () => F.clean(d, true); $('bubs').appendChild(d.el); F.dirt.push(d); return; } };
F.clean = (d, byPlayer) => { if (!F.dirt.includes(d)) return; d.el.remove(); W.scene.remove(d.m); F.dirt.splice(F.dirt.indexOf(d), 1); if (byPlayer) { G.s.money += 5000; G.float('✨ +Rp 5 rb', d.x, d.z, 'gain'); F.count('clean'); G.sfx('ok'); } };
const aiBase = G.staffAI;
G.staffAI = function (e, dt) { if (e.role !== 'cs') return aiBase.call(this, e, dt); if (e.work || e.path.length) return; const d = F.dirt[0]; if (d) this.goto(e, d.x, d.z, () => this.work(e, 4 - e.rec.skill * .5, 'write', () => F.clean(d))); };

/* ---------- ambulans ---------- */
F.ambulance = () => { if (!F.amb) { const g = new THREE.Group(); const b = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), GFX.mat(c, { roughness: .4 })); m.position.set(x, y, z); m.castShadow = true; g.add(m); };
    b(3.2, 1.5, 1.8, '#ffffff', -.5, 1.25, 0); b(1.2, 1.05, 1.8, '#ffffff', 1.7, 1.02, 0); b(.06, .55, 1.6, '#35586e', 2.32, 1.25, 0); b(3.25, .2, 1.84, '#d9372c', -.5, 1.1, 0); b(.5, .14, .14, '#d9372c', -.5, 1.65, .92); b(.14, .5, .14, '#d9372c', -.5, 1.65, .92); b(.7, .16, .4, '#2f7fe0', 0, 2.1, 0);
    [-1.4, 1.5].forEach(x => [-.9, .9].forEach(z => b(.65, .65, .25, '#1d1d1d', x, .38, z))); F.amb = g; W.scene.add(g); }
  F.amb.visible = true; F.ambT = 0; G.sfx('alarm'); };

/* ---------- label ruangan ---------- */
F.syncLabels = () => { const names = { reg_desk: 'PENDAFTARAN', doc_desk: 'POLI UMUM', exam_bed: 'RUANG TINDAKAN', pharmacy: 'APOTEK', lab: 'LABORATORIUM', bench: 'RUANG TUNGGU', xray: 'RONTGEN' }; const seen = {}; let n = 0;
  if (!G.build && !G.modal) G.items.forEach(it => { const t = names[it.id]; if (!t || seen[t]) return; seen[t] = 1; let el = F.labels[n]; if (!el) { el = document.createElement('div'); el.className = 'rlabel'; $('bubs').appendChild(el); F.labels[n] = el; } const [w, d] = W.size(it.def, it.r), p = W.toScreen(it.x + w / 2, 2.55, it.z + d / 2); if (el.textContent !== t) el.textContent = t; el.style.display = p.vis ? '' : 'none'; el.style.transform = `translate(${p.x | 0}px,${p.y | 0}px) translate(-50%,-50%)`; n++; });
  F.labels.slice(n).forEach(e => e.style.display = 'none');
  F.dirt.forEach(d => { const p = W.toScreen(d.x, .4, d.z); d.el.style.display = G.build || G.modal ? 'none' : ''; d.el.style.transform = `translate(${p.x | 0}px,${p.y | 0}px) translate(-50%,-50%)`; }); };

/* ---------- antrean ---------- */
F.queue = () => { const ic = { atReg: ['📋', 'Daftarkan'], waitDoc: ['🩺', 'Periksa'], atStation: ['🩺', 'Periksa'], atPharm: ['💊', 'Obat'] };
  const list = G.pats.filter(p => ic[p.state]).sort((a, b) => (b.emerg - a.emerg) || (a.pat - b.pat)).slice(0, 3);
  const h = list.map(p => `<button data-q="${p.id}" class="${p.emerg ? 'emg' : ''}"><span>${p.emerg ? '🚑' : ic[p.state][0]}</span><b>${ic[p.state][1]}<small>${esc(p.name.split(' ')[0])}</small></b><i><em style="width:${Math.round(p.pat / 5) * 5}%"></em></i></button>`).join('');
  if (F.qh !== h) { F.qh = h; $('queue').innerHTML = h; } };

/* ---------- kejadian harian ---------- */
F.event = () => { const s = G.s; const E = [
  ['🏘️ Posyandu RW 05', 'Kader meminta bantuan pemeriksaan balita.', ['Ikut (biaya Rp 200 rb, reputasi +15)', () => { s.money -= 200000; s.rep += 15; }], ['Tidak dulu', () => {}]],
  ['📦 Sales obat datang', 'Paket borongan: semua stok +15.', ['Beli Rp 1,5 jt', () => { if (s.money < 1500000) return UI.toast('Uang kurang'); s.money -= 1500000; for (const k in s.stok) s.stok[k] += 15; }], ['Lewati', () => {}]],
  ['🕵️ Inspeksi Dinas Kesehatan', 'Petugas memeriksa kebersihan dan stok obat.', ['Terima inspeksi', () => { const ok = F.dirt.length < 2 && Object.values(s.stok).every(n => n > 2); if (ok) { s.money += 750000; s.rep += 10; UI.toast('Lulus inspeksi! +Rp 750 rb'); } else { s.rep = Math.max(0, s.rep - 10); UI.toast('Kurang rapi / stok menipis. Reputasi −10'); } }], ['Minta jadwal ulang (−5 reputasi)', () => { s.rep = Math.max(0, s.rep - 5); }]],
  ['⚡ Pemadaman listrik', 'PLN memadamkan listrik pagi ini.', ['Sewa genset Rp 250 rb', () => { s.money -= 250000; }], ['Tetap buka (pasien lebih cepat kesal)', () => { F.blackout = 1; }]]];
  const e = D.pick(E); F.ev = e; UI.sheet(shell(e[0], 'Kejadian hari ini', `<div class="res">${e[1]}</div><div class="list"><button class="item" data-act="ev" data-id="2"><span class="t"><b>${e[2][0]}</b></span></button><button class="item" data-act="ev" data-id="3"><span class="t"><b>${e[3][0]}</b></span></button></div>`, '', '', true), 2); F.evOpen = true; };

/* ---------- kasus sulit & perilaku tubuh pasien ---------- */
const pickBase = G.pickCase;
G.pickCase = function () { if (Math.random() < .2) { const pool = D.CASES.filter(c => c.misteri && !c.emerg && c.tier <= this.tier()); if (pool.length) return D.pick(pool); } const c = pickBase.call(this); return c.misteri ? pickBase.call(this) : c; };
F.body = c => { const s = (c.cc + ' ' + c.n).toLowerCase(); const limp = /lbp|gout|^oa$|fraktur|gbs|pe$/.test(c.id); let sym = null;
  if (c.id === 'lbp') sym = 'back'; else if (/sakit kepala|kepala|migrain|tumor|meningitis|vertigo/.test(s)) sym = 'head'; else if (/dada|jantung|berdebar/.test(s)) sym = 'chest'; else if (/perut|ulu hati|mencret|haid|mual/.test(s)) sym = 'belly';
  else { const k = typeof AUD !== 'undefined' ? AUD.kindFor(c) : ''; sym = { cough: 'cough', sneeze: 'sneeze', sniff: 'sneeze', wheeze: 'chest', scratch: 'scratch', retch: 'belly', shiver: 'shiver', cry: 'cry' }[k] || (/lemas|capek|pucat/.test(s) ? 'weak' : null); }
  return { sym, limp }; };

/* ---------- aksi ---------- */
const actBase = UI.act;
UI.act = function (a, id) { const s = G.s;
  if (a === 'buystok') { const c = F.STOK[id][2] * 10; if (s.money < c) return UI.toast('Uang kurang'); s.money -= c; s.stok[id] += 10; F.count('buy'); G.sfx('coin'); F.apotek(); UI.hud(); }
  else if (a === 'price') { s.price = Math.round(Math.max(.7, Math.min(1.6, s.price + id * .1)) * 10) / 10; F.apotek(); }
  else if (a === 'serve') { const p = G.pats.find(x => x.id === +id); UI.close(); if (p) G.cmdDispense(p); }
  else if (a === 'claim') { const t = s.tasks.list[+id]; if (t.p >= t.n && !t.claimed) { t.claimed = 1; s.money += t.r; G.sfx('coin'); } F.tugas(); UI.hud(); }
  else if (a === 'ev') { const e = F.ev; F.evOpen = false; UI.close(); e && e[+id][1](); F.ev = null; UI.hud(); }
  else if (a === 'close' && F.evOpen) return;
  else actBase.call(UI, a, id); };
const beginBase = G.begin;
G.begin = function (state, fresh) { F.ensure(state); if (fresh) state.wallColor = '#f6e7ae'; F.clearDirt(); beginBase.call(this, state, fresh); if (!state.v2) { state.v2 = 1; setTimeout(() => UI.toast('✨ Baru: tombol Rujuk, Apotek & stok obat, Kamus penyakit, Tugas harian'), 900); } };
const nextBase = G.nextDay;
G.nextDay = function () { F.blackout = 0; nextBase.call(this); if (this.s.tasks.day !== this.s.day) F.newTasks(this.s); if (Math.random() < .55) F.event(); const n = this.s.letters.filter(x => !x.read && x.day < this.s.day).length; if (n) UI.toast('✉️ ' + n + ' surat balasan RS. Buka Tugas.'); };

const updBase = G.update;
G.update = function (rdt) { const s = this.s; if (!s) return;
  const j = F.joy, d = this.doc;
  if (j.on && !this.modal && !this.build && !(d.task && d.task.p && d.task.p.inConsult) && Math.hypot(j.x, j.y) > .2) {
    if (d.task) { this.cancelWalk(); d.task = null; } d.work = null; d.act = null; d.pose = 'stand';
    const y = W.cam.yaw, dx = Math.cos(y) * j.x + Math.sin(y) * j.y, dz = -Math.sin(y) * j.x + Math.cos(y) * j.y, cx = Math.floor(d.x), cz = Math.floor(d.z);
    const go = (nx, nz) => { const gx = Math.floor(nx), gz = Math.floor(nz); if ((gx === cx && gz === cz) || (W.walk(gx, gz) && W.canMove(cx, cz, gx, gz))) { d.path = [[nx, nz]]; d.arr = {}; d.cb = null; return true; } return false; };
    /* titik tuju harus lebih jauh dari satu langkah; kalau tidak, di 2x/3x dokter dianggap 'sampai' tiap frame dan kakinya diam */
    const L = Math.max(.22, d.speed * rdt * this.speed * 1.6);
    const z1 = W.plot.z1, mid = D.DOORX + .5, inside = W.inPlot(cx, cz), lewat = cx >= W.plot.x0 && cx <= W.plot.x1 && (inside ? dz > .4 && d.z > z1 - .2 : dz < -.4 && d.z < z1 + 2.2 && d.z > z1);
    if (lewat && Math.abs(d.x - mid) < 2 && Math.abs(d.x - mid) > .3) go(d.x + Math.sign(mid - d.x) * L, d.z) || go(d.x, d.z + dz * L);
    else go(d.x + dx * L, d.z + dz * L) || go(d.x + dx * L, d.z) || go(d.x, d.z + dz * L); W.camT.tx = d.x; W.camT.tz = d.z; W.clampCam(); }
  updBase.call(this, rdt);
  const dt = rdt * this.speed * (this.modal || this.build ? 0 : 1);
  if (dt > 0 && this.phase === 'open') { F.dirtT -= dt; if (F.dirtT <= 0) { F.dirtT = D.rnd(22, 40); if (F.dirt.length < 5) F.addDirt(); } const extra = dt * (F.dirt.length * .03 + (F.blackout ? .25 : 0)); this.pats.forEach(p => { if (p.state === 'waitDoc' || p.state === 'atReg') p.pat = Math.max(1, p.pat - extra); }); }
  if (F.amb && F.amb.visible) { F.ambT += rdt; const t = F.ambT, z = W.plot.z1 + 7.6, x = t < 2 ? -30 + (D.DOORX + 30) * Math.sin(t / 2 * Math.PI / 2) : t < 4 ? D.DOORX : D.DOORX + (t - 4) * (t - 4) * 8; F.amb.position.set(x, 0, z); if (t > 7) F.amb.visible = false; }
  F.syncLabels(); };

/* ---------- HUD ---------- */
const hudBase = UI.hud;
UI.hud = function () { hudBase.call(UI); const s = G.s; if (!s || !s.tasks) return; $('stars').textContent = '★'.repeat(G.stars()) + '☆'.repeat(5 - G.stars()); $('rating').textContent = (Math.min(5, 1 + s.rep / 120)).toFixed(1).replace('.', ','); $('lvl').textContent = s.lvl; $('clock').textContent = $('clock').textContent.replace(':', '.');
  const n = s.tasks.list.filter(t => t.p >= t.n && !t.claimed).length + s.letters.filter(x => !x.read && x.day < s.day).length; $('tbadge').textContent = n; $('tbadge').classList.toggle('hidden', !n);
  $('combo').textContent = s.combo > 1 ? '🔥 Combo ' + s.combo + 'x' : '⭐ Tugas: ' + s.tasks.list.filter(t => t.p >= t.n).length + '/3 selesai'; $('speedl').textContent = G.speed === 0 ? 'Jeda' : G.speed + '×'; F.queue(); };

/* ---------- input ---------- */
document.addEventListener('click', e => { if (!G.s) return; const q = e.target.closest('[data-q]'); if (q) { const p = G.pats.find(x => x.id === +q.dataset.q); if (p) { W.camT.tx = p.x; W.camT.tz = p.z; W.clampCam(); G.onBubble(p); } return; }
  const b = e.target.closest('[data-f]'); if (!b) return; const k = b.dataset.f; G.sfx('click');
  if (k === 'apotek') F.apotek(); else if (k === 'tugas') F.tugas(); else if (k === 'cases') UI.caseBook();
  else if (k === 'speed') { G.speed = G.speed >= 3 ? 1 : G.speed + 1; UI.hud(); } else if (k === 'pause') { G.speed = G.speed ? 0 : 1; UI.hud(); }
  else if (k === 'cam') { F.camMode = (F.camMode + 1) % 3; const m = [['Standar', 17, .92], ['Drone', 30, 1.22], ['Dekat', 10, .7]][F.camMode]; W.camT.dist = m[1]; W.camT.pitch = m[2]; if (F.camMode === 2) { W.camT.tx = G.doc.x; W.camT.tz = G.doc.z; } $('caml').textContent = m[0]; W.clampCam(); } });
const joy = document.getElementById('joy'), knob = joy.firstElementChild;
const jm = e => { const r = joy.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } F.joy.x = x; F.joy.y = y; knob.style.transform = `translate(${x * r.width * .3}px,${y * r.height * .3}px)`; };
joy.addEventListener('pointerdown', e => { joy.setPointerCapture(e.pointerId); F.joy.on = true; jm(e); }); joy.addEventListener('pointermove', e => F.joy.on && jm(e));
const jend = () => { F.joy.on = false; knob.style.transform = ''; if (G.doc) G.doc.path = []; }; joy.addEventListener('pointerup', jend); joy.addEventListener('pointercancel', jend);

