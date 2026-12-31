'use strict';
/* ====== ANTARMUKA: HUD, konsultasi, panel, mode desain ====== */
const UI = { cons: null, bp: { tab: 'item', cat: 'Layanan', id: null, r: 0, x: 0, z: 0, sel: null, floor: 'keramik' } };
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const EQN = { lab: 'Meja Laboratorium', ekg: 'Mesin EKG', xray: 'Unit Rontgen', minor: 'Set Bedah Minor' };

UI.toast = function (m) { Array.from($('toasts').children).forEach(c => { if (c.textContent === m) c.remove(); }); const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; $('toasts').appendChild(t); while ($('toasts').children.length > 3) $('toasts').firstChild.remove(); setTimeout(() => t.remove(), 3600); };
UI.hint = function () { };
UI.hud = function () { const s = G.s; if (!s) return; $('money').textContent = D.rp(s.money); const h = G.hour(), hh = Math.min(23, Math.floor(h)), mm = Math.floor((h - hh) * 60 / 5) * 5; $('clock').textContent = G.phase === 'open' ? String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') : 'Tutup';
  $('dayl').textContent = 'Hari ' + s.day; const n = G.stars(); $('stars').textContent = '★'.repeat(n) + '☆'.repeat(5 - n); $('repbar').style.width = (n >= 5 ? 100 : (s.rep % 120) / 120 * 100) + '%';
  const m = D.MISSIONS[s.mi]; if (m) { $('mission').classList.remove('hidden'); $('mtext').textContent = m.t + (m.n > 1 && m.ev !== 'stars' && m.ev !== 'expand' ? ' (' + (s.mp[m.id] || 0) + '/' + m.n + ')' : '') + ' · Hadiah ' + D.rp(m.r); } else $('mission').classList.add('hidden');
  document.querySelectorAll('.spd button').forEach(b => b.classList.toggle('on', +b.dataset.spd === G.speed)); };
UI.sheet = function (html, lvl) { $('sheet').innerHTML = html; $('sheetwrap').classList.remove('hidden'); G.modal = lvl || 2; };
UI.close = function () { $('sheetwrap').classList.add('hidden'); G.modal = 0; UI.cons = null; UI.hud(); };
const shell = (title, sub, body, foot, ic, noX) => `<div class="sh-h">${ic ? '<span class="av">' + ic + '</span>' : ''}<div><h2>${title}</h2>${sub ? '<small>' + sub + '</small>' : ''}</div>${noX ? '' : '<button class="x" data-act="close">✕</button>'}</div><div class="sh-b">${body}</div>${foot ? '<div class="sh-f">' + foot + '</div>' : ''}`;

/* ============ KONSULTASI ============ */
UI.openConsult = function (p) { const c = p.cs, dxOpt = D.shuffle([c.dx].concat(c.diff));
  if (G.perk('diagnos')) { const rm = c.diff[Math.floor(Math.random() * c.diff.length)]; dxOpt.splice(dxOpt.indexOf(rm), 1); }
  UI.cons = { p, c, asked: [], exams: p.vitals ? ['vit'] : [], tests: [], vit: !!p.vitals, dx: null, rx: [], time: 60, log: [], find: [], tab: 'anam', noBed: false, rxOpt: G.rxOptions(c), dxOpt, testBill: 0, pending: false, vd: Object.assign({}, D.VDEF, c.v) };
  G.modal = 1; $('sheetwrap').classList.remove('hidden'); G.sfx('click'); UI.renderCons(); if (typeof AUD !== 'undefined') setTimeout(() => AUD.sym(p), 350); };
UI.spend = n => { UI.cons.time -= n; };
UI.renderCons = function () { const cs = UI.cons; if (!cs) return; const p = cs.p, c = cs.c, tabs = [['anam', '💬 Anamnesis'], ['fisik', '🩺 Pemeriksaan'], ['tes', '🔬 Penunjang'], ['dx', '📝 Diagnosis'], ['rx', '💊 Terapi']];
  const dn = { anam: cs.asked.length > 2, fisik: cs.exams.length > 0, tes: cs.tests.length > 0, dx: !!cs.dx, rx: cs.rx.length > 0 };
  const ic = p.h.o.hijab ? '🧕' : p.age < 13 ? (p.g === 'f' ? '👧' : '👦') : p.age > 58 ? (p.g === 'f' ? '👵' : '👴') : p.g === 'f' ? '👩' : '👨';
  let body = '', foot = '';
  const vit = () => { const v = cs.vd; return `<div class="vt"><div>TD<b>${v.td}</b></div><div>Nadi<b>${v.n}</b></div><div>Suhu<b>${v.s.toFixed ? v.s.toFixed(1) : v.s}°</b></div><div>RR<b>${v.rr}</b></div><div>SpO₂<b>${v.spo2}%</b></div></div>`; };
  const finds = type => { const f = cs.find.filter(x => x.type === type); return f.length ? '<div class="h3">Hasil</div>' + f.map(x => `<div class="res ${x.type === 'tes' ? 'lab' : ''}"><b>${esc(x.t)}:</b> ${esc(x.x)}</div>`).join('') : ''; };
  if (cs.tab === 'anam') { body = `<div class="chat">${cs.log.length ? cs.log.map(m => `<div class="msg q">${esc(m.q)}</div><div class="msg a">${esc(m.a)}</div>`).join('') : '<div class="note">Mulai wawancara medis. Pertanyaan yang tepat mengungkap petunjuk penting.</div>'}</div><div class="opts">${D.QS.map(q => `<button class="opt" data-act="ask" data-id="${q.id}" ${cs.asked.includes(q.id) ? 'disabled' : ''}>${q.t}</button>`).join('')}</div>`; foot = '<button class="btn p" data-act="tab" data-id="fisik">Lanjut ke Pemeriksaan ▶</button>'; }
  else if (cs.tab === 'fisik') { body = (cs.vit ? vit() : '<button class="opt" data-act="vit" style="width:100%;margin-bottom:8px">🌡️ Ukur tanda vital (TD, nadi, suhu, napas, SpO₂) <small>Butuh sedikit waktu. Perawat bisa melakukannya otomatis.</small></button>')
      + '<div class="opts">' + D.EXAMS.map(e => `<button class="opt" data-act="exam" data-id="${e.id}" ${cs.exams.includes(e.id) ? 'disabled' : ''}>${e.t}${e.bed ? '<small>lebih baik di tempat tidur periksa</small>' : ''}</button>`).join('') + '</div>' + finds('exam'); foot = '<button class="btn p" data-act="tab" data-id="tes">Lanjut ▶</button>'; }
  else if (cs.tab === 'tes') { body = '<div class="note">Tes menambah biaya pasien dan butuh waktu. Pilih yang relevan.</div><div class="list">' + D.TESTS.map(t => { const ok = !t.eq || G.has(t.eq), done = cs.tests.includes(t.id);
      return `<button class="item ${done ? 'on' : ''}" data-act="test" data-id="${t.id}" ${done || cs.pending ? 'disabled' : ''} style="text-align:left;background:#fff"><span class="t"><b>${t.t}</b><small>${ok ? D.rp(t.p) : '🔒 Perlu ' + EQN[t.eq]}</small></span>${done ? '✓' : ''}</button>`; }).join('') + '</div>' + (cs.pending ? '<div class="res">⏳ Memproses sampel…</div>' : '') + finds('tes'); foot = '<button class="btn p" data-act="tab" data-id="dx">Lanjut ke Diagnosis ▶</button>'; }
  else if (cs.tab === 'dx') { const fa = cs.log.map(m => `<div class="res"><b>${esc(m.q)}</b><br>${esc(m.a)}</div>`).join('') + (cs.vit ? '<div class="res"><b>TTV:</b> TD ' + cs.vd.td + ', nadi ' + cs.vd.n + ', suhu ' + cs.vd.s + '°C, RR ' + cs.vd.rr + ', SpO₂ ' + cs.vd.spo2 + '%</div>' : '') + cs.find.map(x => `<div class="res ${x.type === 'tes' ? 'lab' : ''}"><b>${esc(x.t)}:</b> ${esc(x.x)}</div>`).join('');
    body = '<div class="h3">Ringkasan temuan</div>' + (fa || '<div class="note">Belum ada temuan. Lakukan anamnesis & pemeriksaan dulu.</div>') + '<div class="h3">Apa diagnosis Anda?</div><div class="list">' + cs.dxOpt.map(d => `<button class="item ${cs.dx === d ? 'on' : ''}" data-act="dx" data-id="${esc(d)}" style="text-align:left;background:#fff"><span class="t"><b>${esc(d)}</b></span>${cs.dx === d ? '✓' : ''}</button>`).join('') + '</div>'; foot = '<button class="btn p" data-act="tab" data-id="rx" ' + (cs.dx ? '' : 'disabled') + '>Lanjut ke Terapi ▶</button>'; }
  else { body = '<div class="note">Pilih obat / tindakan yang tepat. Obat yang salah merugikan pasien.</div><div class="opts">' + cs.rxOpt.map(id => { const r = D.RX[id], lock = r.eq && !G.has(r.eq);
      return `<button class="opt ${cs.rx.includes(id) ? 'on' : ''} ${lock ? 'lockd' : ''}" data-act="rx" data-id="${id}">${r.n}<small>${lock ? '🔒 Perlu ' + EQN[r.eq] : r.p ? D.rp(r.p) : (r.ref ? 'rujukan' : 'edukasi')}</small></button>`; }).join('') + '</div>';
    foot = `<button class="btn g" data-act="finish" ${cs.dx && cs.rx.length ? '' : 'disabled'}>✔ Selesai & Resepkan</button>`; }
  $('sheet').innerHTML = `<div class="sh-h"><span class="av">${ic}</span><div><h2>${esc(p.name)}, ${p.age} th</h2><small>${p.g === 'f' ? 'Perempuan' : 'Laki-laki'} · Keluhan: ${esc(c.cc)}${p.vip ? ' · 👑 VIP' : ''}${p.emerg ? ' · 🚑 GAWAT' : ''}</small><div class="tbar"><b style="width:${Math.max(0, cs.time) / 60 * 100}%;${cs.time < 0 ? 'background:#e5484d' : cs.time < 15 ? 'background:#f0b429' : ''}"></b></div></div></div>
  <div class="tabs">${tabs.map(t => `<button class="${cs.tab === t[0] ? 'on' : ''} ${dn[t[0]] ? 'dn' : ''}" data-act="tab" data-id="${t[0]}">${t[1]}</button>`).join('')}</div><div class="sh-b" id="cb">${body}</div><div class="sh-f">${foot}</div>`;
  const cb = $('cb'); if (cb && cs.tab === 'anam') cb.scrollTop = cb.scrollHeight; };
UI.consAct = function (a, id) { const cs = UI.cons; if (!cs || cs.pending) return; const c = cs.c, p = cs.p;
  if (a === 'tab') cs.tab = id;
  else if (a === 'ask') { const q = D.QS.find(x => x.id === id); cs.asked.push(id); UI.spend(q.c); let ans = c.q[id] || D.QDEF[id] || 'Tidak ada, Dok.'; if (p.age < 8) ans = 'Kata ibunya: ' + ans; cs.log.push({ q: q.t, a: ans }); G.sfx('click'); if (typeof AUD !== 'undefined' && (c.key.includes(id) || Math.random() < .35)) setTimeout(() => AUD.sym(p), 250); }
  else if (a === 'vit') { cs.vit = true; cs.exams.push('vit'); UI.spend(4); G.sfx('ok'); }
  else if (a === 'exam') { const e = D.EXAMS.find(x => x.id === id); cs.exams.push(id); UI.spend(e.c); if (e.bed && cs.p.station && cs.p.station.id !== 'exam_bed') cs.noBed = true; cs.find.push({ type: 'exam', t: e.t, x: (c.e && c.e[id]) || e.def }); G.sfx('click'); }
  else if (a === 'test') { const t = D.TESTS.find(x => x.id === id); if (t.eq && !G.has(t.eq)) { UI.toast('Butuh ' + EQN[t.eq] + '. Beli di Mode Desain 🏗️'); G.sfx('err'); return; }
    cs.tests.push(id); UI.spend(G.staff.some(s => s.role === 'analis') ? Math.ceil(t.c / 2) : t.c); cs.testBill += t.p; cs.pending = true; UI.renderCons(); setTimeout(() => { if (!UI.cons) return; cs.pending = false; cs.find.push({ type: 'tes', t: t.t, x: (c.t && c.t[id]) || t.def }); G.sfx('ok'); UI.renderCons(); }, 900); return; }
  else if (a === 'dx') { cs.dx = id; G.sfx('click'); }
  else if (a === 'rx') { const r = D.RX[id]; if (r.eq && !G.has(r.eq)) { UI.toast('Butuh ' + EQN[r.eq]); G.sfx('err'); return; } const i = cs.rx.indexOf(id); if (i >= 0) cs.rx.splice(i, 1); else cs.rx.push(id); G.sfx('click'); }
  else if (a === 'finish') { UI.finishCons(); return; }
  UI.renderCons(); };
UI.finishCons = function () { const cs = UI.cons, c = cs.c, p = cs.p;
  const key = c.key.filter(k => cs.asked.includes(k)).length / c.key.length; const relEx = Object.keys(c.e || {}); if (c.v && Object.keys(c.v).length) relEx.push('vit'); const exS = relEx.length ? relEx.filter(k => cs.exams.includes(k)).length / relEx.length : 1;
  const relT = Object.keys(c.t || {}).filter(t => { const d = D.TESTS.find(x => x.id === t); return !d.eq || G.has(d.eq); }); const tS = relT.length ? relT.filter(t => cs.tests.includes(t)).length / relT.length : 1; const extra = cs.tests.filter(t => !Object.keys(c.t || {}).includes(t)).length;
  const dxOK = cs.dx === c.dx, rxS = G.rxScore(c, cs.rx); let q = .25 * key + .15 * exS + .08 * tS + .30 * (dxOK ? 1 : 0) + .22 * rxS - .03 * extra; if (cs.time < 0) q *= .85; if (cs.noBed) q -= .04; q = Math.max(0, Math.min(1, q));
  const hasPh = G.has('pharmacy'); const medsP = cs.rx.reduce((a, i) => a + D.RX[i].p * (hasPh && !D.RX[i].proc ? 1.4 : 1), 0); const base = c.fee * (.5 + q) * (G.perk('cekatan') ? 1.1 : 1) * (dxOK ? 1 : .6);
  const total = base + cs.testBill + medsP, meds = cs.rx.some(i => D.RX[i].p > 0 && i !== 'luka' && i !== 'tt'), ref = cs.rx.includes('rujuk'); const stars = q >= .85 ? 5 : q >= .7 ? 4 : q >= .5 ? 3 : q >= .3 ? 2 : 1;
  const res = { q, dxOK, total, meds, ref, stars }; const pc = x => Math.round(x * 100) + '%';
  const row = (a, b, cls) => `<div class="sumrow"><span>${a}</span><b class="${cls || ''}">${b}</b></div>`;
  const body = `<div class="bigstars">${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</div>` + row('Anamnesis (pertanyaan kunci)', pc(key)) + row('Pemeriksaan fisik relevan', pc(exS)) + row('Penunjang relevan', pc(tS)) + row('Diagnosis', dxOK ? '✓ Tepat' : '✗ ' + esc(c.dx), dxOK ? 'g' : 'b') + row('Terapi', pc(rxS), rxS > .7 ? 'g' : rxS < .4 ? 'b' : '') + row('Tagihan pasien', D.rp(total), 'g') + `<div class="tip">💡 <b>${esc(c.n)}.</b> ${esc(c.tip)}</div>`;
  $('sheet').innerHTML = shell('Konsultasi selesai', esc(p.name), body, '<button class="btn p" data-act="done">Lanjut ▶</button>', '🧾'); G.sfx(dxOK ? 'level' : 'bad'); UI._res = { p, res }; };
UI.done = function () { const r = UI._res; UI._res = null; $('sheetwrap').classList.add('hidden'); G.modal = 0; UI.cons = null; G.finishConsult(r.p, r.res, true); UI.hud(); };

/* ============ SUMMARY HARI ============ */
UI.summary = function (sm) { const row = (a, b, cls) => `<div class="sumrow"><span>${a}</span><b class="${cls || ''}">${b}</b></div>`;
  const body = row('Pasien dilayani', sm.pat) + row('Diagnosis tepat', sm.ok + ' / ' + sm.pat) + row('Pasien kecewa pergi', sm.angry, sm.angry ? 'b' : '') + row('Pendapatan', D.rp(sm.income), 'g') + row('Gaji staf', '-' + D.rp(sm.sal), 'b') + row('Sewa & listrik', '-' + D.rp(sm.rent), 'b') + row('Laba hari ini', D.rp(sm.profit), sm.profit >= 0 ? 'g' : 'b') + row('Kas sekarang', D.rp(G.s.money)) + '<div class="tip">Gunakan laba untuk membeli alat, memperluas klinik, atau merekrut staf agar bisa menolong lebih banyak pasien.</div>';
  UI.sheet(shell('Ringkasan Hari ' + G.s.day, 'Klinik tutup', body, '<button class="btn" data-act="gobuild">🏗️ Desain</button><button class="btn p" data-act="next">Hari berikutnya ▶</button>', '🌇', true), 2); G.sfx('level'); UI.hud(); };

/* ============ PANEL STAF ============ */
UI.staffPanel = function () { const s = G.s, role = UI.srole = UI.srole || 'resepsionis', R = D.ROLES;
  const hired = G.staff.length ? G.staff.map(e => `<div class="item"><span class="av" style="font-size:26px">${R[e.role].ic}</span><span class="t"><b>${esc(e.name)}</b><small>${R[e.role].n} · keahlian ${'★'.repeat(e.rec.skill)}${'☆'.repeat(5 - e.rec.skill)} · ${D.rp(e.rec.sal)}/hari</small></span><button class="btn" data-act="train" data-id="${e.rec.uid}" ${e.rec.skill >= 5 ? 'disabled' : ''}>Latih ${D.rp(e.rec.skill * 1000000)}</button><button class="btn r" data-act="fire" data-id="${e.rec.uid}">Pecat</button></div>`).join('') : '<div class="note">Belum ada staf. Rekrut di bawah.</div>';
  const need = R[role].eq && !G.count(R[role].eq) ? 'Butuh ' + D.ITEMS[R[role].eq].n + ' dulu (Mode Desain).' : '';
  const have = G.staff.filter(e => e.role === role).length, max = G.maxStaff(role), full = !need && have >= max; const cands = G.candidates(role).map((c, i) => `<div class="item"><span class="av" style="font-size:26px">${c.g === 'f' ? (c.hijab ? '🧕' : '👩') : '👨'}</span><span class="t"><b>${esc(c.name)}</b><small>keahlian ${'★'.repeat(c.skill)}${'☆'.repeat(5 - c.skill)} · ${D.rp(c.sal)}/hari</small></span><button class="btn p" data-act="hire" data-id="${i}" ${need || full ? 'disabled' : ''}>Rekrut</button></div>`).join('');
  const body = '<div class="h3">Staf Anda</div><div class="list">' + hired + '</div><div class="h3">Rekrut</div><div class="cats" style="margin-bottom:8px">' + Object.keys(R).map(k => `<button class="chip ${k === role ? 'on' : ''}" data-act="srole" data-id="${k}">${R[k].ic} ${R[k].n}</button>`).join('') + `</div><div class="note">${R[role].desc} <b>Terisi ${have}/${max}.</b> ${full ? '<b style="color:#b5301d">' + G.fullMsg(role) + '</b>' : ''} ${need ? '<b style="color:#e5484d">' + need + '</b>' : ''}</div><div class="list">${cands}</div>`;
  UI.sheet(shell('Staf Klinik', 'Kas: ' + D.rp(s.money), body, '', '👥'), 2); };
UI.expandPanel = function () { const s = G.s, nx = D.PLOTS[s.plotLevel + 1], cur = D.PLOTS[s.plotLevel]; let body = `<div class="note">Ukuran sekarang: ${cur.x1 - cur.x0 + 1} × ${cur.z1 - cur.z0 + 1} meter (Level ${s.plotLevel + 1}/${D.PLOTS.length}).</div>`;
  if (nx) { const ok = G.stars() >= nx.stars && s.money >= nx.cost; body += `<div class="item on"><span class="t"><b>Perluas ke Level ${s.plotLevel + 2}</b><small>${nx.x1 - nx.x0 + 1} × ${nx.z1 - nx.z0 + 1} meter · butuh ${nx.stars}⭐ · ${D.rp(nx.cost)}</small></span></div><div class="note">Ruang baru bisa diisi alat, kamar periksa, dan ruang tunggu sesuka Anda. Kasus yang lebih berat juga mulai berdatangan seiring reputasi.</div>`;
    UI.sheet(shell('Perluas Klinik', 'Kas: ' + D.rp(s.money), body, `<button class="btn p" data-act="doexp" ${ok ? '' : 'disabled'}>${G.stars() < nx.stars ? 'Butuh ' + nx.stars + ' bintang' : s.money < nx.cost ? 'Uang kurang' : 'Perluas Sekarang'}</button>`, '🏥'), 2); }
  else UI.sheet(shell('Perluas Klinik', '', body + '<div class="tip">Klinik Anda sudah ukuran maksimum. Kini fokus pada kualitas dan desain!</div>', '', '🏥'), 2); };
UI.perks = { komunikator: ['🗣️', 'Komunikator', 'Pasien lebih sabar menunggu (−15% laju kesabaran).'], cekatan: ['⚡', 'Cekatan', 'Tarif konsultasi +10%.'], diagnos: ['🧠', 'Diagnostikus', 'Pilihan diagnosis dikurangi satu pengecoh.'], farmako: ['💉', 'Farmakolog', 'Daftar obat berisi lebih sedikit pengecoh berbahaya.'] };
UI.skillPanel = function () { const s = G.s; const body = `<div class="tip" style="margin:0 0 8px">Level <b>${s.lvl}</b> · XP ${s.xp}/${60 * s.lvl} · Poin keahlian: <b>${s.pts}</b></div><div class="note">Pasien dilayani: ${s.st.seen} · Diagnosis tepat: ${s.st.ok} · Total pendapatan: ${D.rp(s.st.earned)}</div><div class="list">` + Object.keys(UI.perks).map(k => { const p = UI.perks[k], has = s.perks[k]; return `<div class="item ${has ? 'on' : ''}"><span class="av" style="font-size:26px">${p[0]}</span><span class="t"><b>${p[1]}</b><small>${p[2]}</small></span>${has ? '✓' : `<button class="btn p" data-act="perk" data-id="${k}" ${s.pts < 1 ? 'disabled' : ''}>1 poin</button>`}</div>`; }).join('') + '</div>';
  UI.sheet(shell('Keahlian Dokter', 'dr. ' + esc(s.player.name), body, '', '🎓'), 2); };
UI.caseBook = function () { const s = G.s, cb = s.cases || {}, t = G.tier(); const nm = { 1: 'Mudah', 2: 'Sedang', 3: 'Sulit', 4: 'Pakar' }; const open = D.CASES.filter(c => c.tier <= t && G.avail(c)).length;
  let body = `<div class="tip" style="margin:0 0 8px">Kasus terbuka <b>${open}/${D.CASES.length}</b> · Naikkan reputasi ⭐ dan beli alat (lab, EKG, rontgen, bedah minor) untuk membuka kasus lebih sulit.</div><div class="list">`;
  [1, 2, 3, 4].forEach(k => { body += `<div class="note" style="margin-top:8px"><b>Tingkat ${k} · ${nm[k]}</b></div>`; D.CASES.filter(c => c.tier === k).forEach(c => { const st = cb[c.id], lockR = c.tier > t, lockE = c.req && !G.avail(c); const sub = lockR ? '🔒 Butuh ' + c.tier + '⭐' : lockE ? '🔒 Butuh alat: ' + c.req.map(r => EQN[r] || r).join(', ') : st ? `Ditangani ${st.n}× · tepat ${st.ok}×` : 'Belum pernah ditemui'; body += `<div class="item ${st ? 'on' : ''}" style="${lockR || lockE ? 'opacity:.55' : ''}"><span class="t"><b>${lockR || lockE ? '❓ ' : ''}${st || (!lockR && !lockE) ? esc(c.n) : '???'}${c.emerg ? ' 🚑' : ''}</b><small>${sub}</small></span></div>`; }); });
  UI.sheet(shell('Buku Kasus', 'Standar kompetensi dokter umum', body + '</div>', '', '📚'), 2); };
UI.menuPanel = function () { const s = G.s, q = ['Rendah', 'Sedang', 'Tinggi'][W.quality];
  const body = `<div class="list"><button class="item" data-act="santai"><span class="t"><b>🎈 Mode Santai</b><small>${s.set.santai ? 'Aktif · ketuk untuk mematikan' : 'Main di klinik tanpa anamnesis, langsung periksa'}</small></span></button><button class="item" data-act="cases"><span class="t"><b>📚 Buku Kasus</b><small>Kasus yang pernah ditangani & tatalaksananya</small></span></button><button class="item" data-act="howto"><span class="t"><b>📖 Cara bermain</b></span></button><button class="item" data-act="qual"><span class="t"><b>🎨 Kualitas grafis: ${q}</b><small>Turunkan jika terasa berat di HP</small></span></button><button class="item" data-act="mus"><span class="t"><b>🎵 Musik latar: ${s.set.mus === 0 ? 'Mati' : 'Hidup'}</b></span></button><button class="item" data-act="snd"><span class="t"><b>🔊 Suara: ${s.set.snd ? 'Hidup' : 'Mati'}</b></span></button><button class="item" data-act="save"><span class="t"><b>💾 Simpan permainan</b><small>Tersimpan otomatis setiap beberapa detik</small></span></button><button class="item" data-act="newg"><span class="t"><b>🔄 Mulai game baru</b></span></button></div><div class="note" style="margin-top:10px">Game simulasi hiburan. Kasus & terapi disederhanakan; bukan pengganti nasihat medis.</div>`;
  UI.sheet(shell('Menu', '', body, '', '⚙️'), 2); };
UI.howto = function () { const body = `<div class="list"><div class="item"><span class="t">👆 <b>Geser</b> layar untuk menggeser kamera, <b>cubit</b> untuk zoom, <b>putar dua jari</b> untuk memutar. Ketuk lantai untuk memindahkan dokter. Tombol 🎈 <b>Santai</b> = mode santai: daftar pasien, periksa, ambil obat tanpa anamnesis dan diagnosis.</span></div><div class="item"><span class="t">📋 <b>Daftarkan pasien</b>: ketuk ikon papan di pasien yang berdiri di meja pendaftaran.</span></div><div class="item"><span class="t">🩺 <b>Periksa</b>: ketuk ikon stetoskop pasien di ruang tunggu. Anamnesis dan pemeriksaan bebas tanpa batas (waktu klinik berhenti). Tes mahal perlu persetujuan pasien. Lalu penunjang, tentukan diagnosis, lalu resepkan terapi.</span></div><div class="item"><span class="t">💊 <b>Apotek</b>: ketuk ikon obat untuk menyerahkan resep (atau rekrut apoteker).</span></div><div class="item"><span class="t">🚑 <b>Rujuk</b>: kasus berat atau yang tidak bisa ditegakkan di klinik harus dirujuk: buka tab Rujuk saat konsultasi, pilih poli dan tingkat kegawatan. Surat balasan RS datang besok (menu Tugas).</span></div><div class="item"><span class="t">💊 <b>Apotek</b>: jaga stok obat dan atur harga. 🕹️ Joystick kiri bawah untuk berjalan, 🧹 ketuk noda untuk membersihkan. Tombol hijau di bawah = pasien yang menunggu Anda.</span></div><div class="item"><span class="t">🏗️ <b>Desain</b>: waktu berhenti; beli perabot, <b>seret</b> untuk memindah, ↻ untuk memutar, cat lantai & dinding, bangun sekat dan pintu (pintu bisa ditaruh di dinding yang ada).</span></div><div class="item"><span class="t">⭐ Pasien puas = reputasi naik. Reputasi & alat baru (lab, EKG, rontgen, bedah minor) membuka kasus yang lebih sulit — lihat Buku Kasus & klinik bisa diperluas. Pasien yang menunggu terlalu lama akan pergi marah.</span></div></div>`;
  UI.sheet(shell('Cara Bermain', '', body, '<button class="btn p" data-act="close">Mengerti</button>', '📖'), 2); };

/* ============ MODE DESAIN ============ */
UI.ghostMats = { ok: new THREE.MeshBasicMaterial({ color: 0x3cc47c, transparent: true, opacity: .55, depthWrite: false }), bad: new THREE.MeshBasicMaterial({ color: 0xe5484d, transparent: true, opacity: .55, depthWrite: false }) };
UI.enterBuild = function () { G.build = true; UI.bp.sel = null; UI.bp.id = null; ['bar', 'mission', 'camctl', 'joy', 'queue', 'left'].forEach(i => $(i).classList.add('hidden')); $('buildbar').classList.remove('hidden'); UI.renderBuild(); };
UI.abortMove = function () { if (UI.bp.moving) UI.cancelPlace(); };
UI.exitBuild = function () { UI.abortMove(); G.build = false; UI.bp.id = null; G.repath(); UI.clearGhost(); UI.clearSel(); $('buildbar').classList.add('hidden'); ['bar', 'camctl', 'joy', 'queue', 'left'].forEach(i => $(i).classList.remove('hidden')); UI.hud(); G.save(); if (G.phase === 'summary' && G.lastSummary) UI.summary(G.lastSummary); };
UI.clearGhost = function () { if (UI.ghost) { W.scene.remove(UI.ghost); UI.ghost = null; } };
UI.clearSel = function () { if (UI.selM) { W.scene.remove(UI.selM); UI.selM = null; } UI.bp.sel = null; };
UI.renderBuild = function () { const b = UI.bp, s = G.s; let h = `<div class="btabs">${[['item', '🪑 Barang'], ['floor', '🟫 Lantai'], ['wall', '🎨 Dinding']].map(t => `<button class="${b.tab === t[0] ? 'on' : ''}" data-act="btab" data-id="${t[0]}">${t[1]}</button>`).join('')}<small style="color:#6b7c86;font-size:11px">⏸ waktu berhenti</small><button class="x" data-act="bdone">Selesai</button></div>`;
  if (b.tab === 'item') { h += `<div class="cats">${D.CATS.map(c => `<button class="chip ${b.cat === c ? 'on' : ''}" data-act="bcat" data-id="${c}">${c}</button>`).join('')}</div><div class="cards">`;
    Object.keys(D.ITEMS).filter(k => D.ITEMS[k].cat === b.cat).forEach(k => { const d = D.ITEMS[k], lock = d.u > G.stars(); h += `<div class="card ${b.id === k ? 'on' : ''} ${lock ? 'lock' : ''}" data-act="bitem" data-id="${k}"><span class="em">${d.ic}</span><b>${d.n}</b><span class="pr">${D.rp(d.p)}</span>${lock ? '<div class="lk">🔒 ' + d.u + '⭐</div>' : ''}</div>`; }); h += '</div>';
    const def = b.id && D.ITEMS[b.id]; if (def) h += `<div class="abar"><span class="grow" id="bmsg">${esc(def.desc)}</span><button class="btn" data-act="brot">↻</button><button class="btn p" data-act="bok">✓ Taruh</button><button class="btn r" data-act="bcancel">✕</button></div>`;
    else if (b.sel) h += `<div class="abar"><span class="grow"><b>${b.sel.def.ic} ${b.sel.def.n}</b></span><button class="btn" data-act="srot">↻ Putar</button><button class="btn" data-act="smove">✋ Pindah</button><button class="btn r" data-act="ssell">💰 Jual ${D.rp(b.sel.def.p * .6)}</button></div>`;
    else h += '<div class="abar"><span class="grow">Pilih barang lalu ketuk lantai. Ketuk barang untuk memutar/menjual, atau SERET barang untuk memindahnya sesuka hati.</span></div>'; }
  else if (b.tab === 'floor') { h += '<div class="cards">' + Object.keys(D.FLOORS).map(k => `<div class="card ${b.floor === k ? 'on' : ''}" data-act="bfloor" data-id="${k}"><span class="em" style="width:44px;height:44px;margin:0 auto;border-radius:10px;background:${{ keramik: '#e4e8ea', kayu: '#a8703f', granit: '#585d66', vinyl: '#86bdb8', marmer: '#eadfca' }[k]}"></span><b>${D.FLOORS[k].n}</b><span class="pr">${D.rp(D.FLOORS[k].p)}/m²</span></div>`).join('') + '</div><div class="abar"><span class="grow">Ketuk atau seret di lantai klinik untuk mengecat.</span></div>'; }
  else { h += '<div class="note">Warna dinding semua ruangan:</div><div class="sw" style="margin:6px 0">' + D.WALLS.map(w => `<button class="c ${s.wallColor === w[1] ? 'on' : ''}" title="${w[0]}" data-act="bwall" data-id="${w[1]}" style="background:${w[1]};border:3px solid #fff"></button>`).join('') + '</div>'; }
  $('buildbar').innerHTML = h; if (b.id) UI.updateGhost(); };
UI.ghostFor = function (id) { const def = D.ITEMS[id]; const g = new THREE.Group();
  if (def.part) { const m = new THREE.Mesh(new THREE.BoxGeometry(.9, def.part === 'w' ? 1.2 : 2.1, .9), UI.ghostMats.ok); m.position.y = (def.part === 'w' ? .6 : 1.05); g.add(m); } else { const mdl = MD.build(def); mdl.traverse(o => { if (o.isMesh) { o.material = UI.ghostMats.ok; o.castShadow = false; o.userData.ghost = 1; } }); g.add(mdl); } return g; };
UI.updateGhost = function () { const b = UI.bp; if (!b.id) { UI.clearGhost(); return; } const def = D.ITEMS[b.id]; if (!UI.ghost || UI.ghost.userData.id !== b.id) { UI.clearGhost(); UI.ghost = UI.ghostFor(b.id); UI.ghost.userData.id = b.id; W.scene.add(UI.ghost); }
  const [rw, rd] = W.size(def, b.r); const inner = UI.ghost.children[0]; if (def.part) UI.ghost.position.set(b.x + .5, 0.02, b.z + .5); else { UI.ghost.position.set(b.x + rw / 2, .03, b.z + rd / 2); UI.ghost.rotation.y = -b.r * Math.PI / 2; }
  const res = G.canPlace(def, b.x, b.z, b.r, b.ignore); b.ok = res.ok; const m = res.ok ? UI.ghostMats.ok : UI.ghostMats.bad; UI.ghost.traverse(o => { if (o.isMesh) o.material = m; }); const msg = $('bmsg'); if (msg) msg.textContent = res.ok ? def.desc : '⚠ ' + res.why; };
UI.cellAt = function (x, y) { const p = W.groundAt(x, y); return p ? [Math.floor(p.x), Math.floor(p.z)] : null; };
UI.buildTap = function (x, y) { const c = UI.cellAt(x, y); if (!c) return; const b = UI.bp;
  if (b.tab === 'floor') { UI.paint(c); return; }
  if (b.tab !== 'item') return;
  if (b.id) { const def = D.ITEMS[b.id], [rw, rd] = W.size(def, b.r); const nx = c[0] - Math.floor((rw - 1) / 2), nz = c[1] - Math.floor((rd - 1) / 2); if (nx === b.x && nz === b.z && b.ok) { UI.confirmPlace(); return; } b.x = nx; b.z = nz; UI.updateGhost(); return; }
  const it = G.occ[c[0] + ',' + c[1]] || G.occF[c[0] + ',' + c[1]]; UI.clearSel(); if (it) { b.sel = it; const [rw, rd] = W.size(it.def, it.r); const m = new THREE.Mesh(new THREE.PlaneGeometry(rw, rd), new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: .45, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(it.x + rw / 2, .05, it.z + rd / 2); W.scene.add(m); UI.selM = m; G.sfx('click'); } UI.renderBuild(); };
UI.paint = function (c) { if (!W.inPlot(c[0], c[1])) return; const f = UI.bp.floor, k = c[0] + ',' + c[1]; if (W.floorAt(c[0], c[1]) === f) return; const cost = D.FLOORS[f].p; if (G.s.money < cost) { UI.toast('Uang kurang'); return; } G.s.money -= cost; W.floorMap[k] = f; UI.dirtyFloor = true; UI.hud(); };
UI.confirmPlace = function () { const b = UI.bp, def = D.ITEMS[b.id]; if (!b.ok) { G.sfx('err'); return; } const price = b.free ? 0 : def.p; if (G.s.money < price) { UI.toast('Uang kurang!'); G.sfx('err'); return; } G.s.money -= price; b.free = false; b.ignore = null;
  if (def.part === 'd') { const w = G.occ[b.x + ',' + b.z]; if (w && w.def.part === 'w') { G.s.money += Math.round(w.def.p * .6); G.removeItem(w); } }
  G.addItem(b.id, b.x, b.z, b.r);
  if (b.moving) { b.moving = false; b.orig = null; b.id = null; UI.clearGhost(); G.sfx('ok'); UI.hud(); UI.renderBuild(); return; }
  if (b.id === 'plant' || b.id === 'plant_big') G.event('buy_plant'); if (b.id === 'lab') G.event('buy_lab'); if (b.id === 'ekg') G.event('buy_ekg'); G.sfx('coin'); UI.hud(); UI.updateGhost(); };
UI.buildAct = function (a, id) { const b = UI.bp;
  if (a === 'btab') { UI.abortMove(); b.tab = id; b.id = null; UI.clearGhost(); UI.clearSel(); UI.renderBuild(); }
  else if (a === 'bcat') { b.cat = id; UI.renderBuild(); }
  else if (a === 'bitem') { const d = D.ITEMS[id]; if (d.u > G.stars()) { UI.toast('Butuh reputasi ' + d.u + ' bintang'); return; } UI.abortMove(); UI.clearSel(); b.id = id; b.r = 0; b.free = false; const c = W.cam; b.x = Math.floor(c.tx); b.z = Math.floor(c.tz); UI.renderBuild(); }
  else if (a === 'brot') { b.r = (b.r + 1) % 4; UI.updateGhost(); }
  else if (a === 'bok') UI.confirmPlace();
  else if (a === 'bcancel') { UI.cancelPlace(); }
  else if (a === 'bfloor') { b.floor = id; UI.renderBuild(); }
  else if (a === 'bwall') { W.setWallColor(id); G.s.wallColor = id; UI.renderBuild(); G.sfx('click'); }
  else if (a === 'bdone') UI.exitBuild();
  else if (a === 'srot' || a === 'smove' || a === 'ssell') { const it = b.sel; if (!it) return;
    if (a === 'ssell') { G.s.money += Math.round(it.def.p * .6); G.removeItem(it); UI.clearSel(); G.sfx('coin'); UI.hud(); }
    else if (a === 'smove') UI.startMove(it);
    else { const nr = (it.r + 1) % 4; const res = G.canPlace(it.def, it.x, it.z, nr, it); if (!res.ok) { UI.toast(res.why); return; } if (it.def.part) { /* dinding/pintu: putar tidak berarti */ } const id2 = it.id, x = it.x, z = it.z; G.removeItem(it); const n2 = G.addItem(id2, x, z, nr); UI.clearSel(); b.sel = n2; UI.buildTap2(n2); }
    UI.renderBuild(); } };
UI.startMove = function (it) { const b = UI.bp; b.orig = { id: it.id, x: it.x, z: it.z, r: it.r }; b.id = it.id; b.r = it.r; b.x = it.x; b.z = it.z; b.free = true; b.moving = true; b.ignore = null; G.removeItem(it); UI.clearSel(); UI.renderBuild(); };
UI.cancelPlace = function () { const b = UI.bp; if (b.moving && b.orig) { const o = b.orig; G.addItem(o.id, o.x, o.z, o.r); } b.moving = false; b.orig = null; b.id = null; b.free = false; UI.clearGhost(); UI.renderBuild(); };
UI.dragCell = function (def, c, r) { const [rw, rd] = W.size(def, r); return [c[0] - Math.floor((rw - 1) / 2), c[1] - Math.floor((rd - 1) / 2)]; };
UI.dragBegin = function (x, y) { const b = UI.bp; if (b.tab !== 'item') return null; if (b.id) return { k: 'ghost' }; const c = UI.cellAt(x, y); if (!c) return null; const it = G.occ[c[0] + ',' + c[1]] || G.occF[c[0] + ',' + c[1]]; return it ? { k: 'item', it } : null; };
UI.dragMove = function (dm, x, y) { const b = UI.bp; const c = UI.cellAt(x, y); if (!c) return;
  if (dm.k === 'item') { UI.startMove(dm.it); dm.k = 'ghost'; }
  const def = D.ITEMS[b.id]; if (!def) return; const [nx, nz] = UI.dragCell(def, c, b.r); if (nx === b.x && nz === b.z) return; b.x = nx; b.z = nz; UI.updateGhost();
  if (def.part === 'w' && !b.moving && b.ok) { dm.painted = true; UI.confirmPlace(); } };
UI.dragEnd = function (dm) { const b = UI.bp; if (!b.id || dm.painted) return; if (b.moving) { if (b.ok) UI.confirmPlace(); else { UI.toast('Tidak muat di sini — dikembalikan.'); G.sfx('err'); UI.cancelPlace(); } } };
UI.buildTap2 = function (it) { const [rw, rd] = W.size(it.def, it.r); const m = new THREE.Mesh(new THREE.PlaneGeometry(rw, rd), new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: .45, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(it.x + rw / 2, .05, it.z + rd / 2); W.scene.add(m); UI.selM = m; };

/* ============ EVENT UMUM ============ */
UI.act = function (a, id) {
  if (a === 'close') { if (UI.cons) return; UI.close(); }
  else if (a === 'next') { UI.close(); G.nextDay(); }
  else if (a === 'gobuild') { UI.close(); UI.enterBuild(); }
  else if (a === 'srole') { UI.srole = id; UI.staffPanel(); }
  else if (a === 'hire') { const c = G.candidates(UI.srole)[+id]; if (G.hire(UI.srole, c)) { G.s.cand[UI.srole].splice(+id, 1); G.s.cand[UI.srole].push({ name: D.name('f'), g: 'f', hijab: false, skill: 1, sal: D.ROLES[UI.srole].sal }); UI.hud(); UI.staffPanel(); } }
  else if (a === 'fire') { const e = G.staff.find(x => x.rec.uid === +id); if (e) { G.fire(e); UI.staffPanel(); } }
  else if (a === 'train') { const e = G.staff.find(x => x.rec.uid === +id), cost = e.rec.skill * 1000000; if (G.s.money < cost) { UI.toast('Uang kurang'); return; } G.s.money -= cost; e.rec.skill++; e.rec.sal = Math.round(e.rec.sal * 1.12 / 1000) * 1000; UI.hud(); UI.staffPanel(); G.sfx('ok'); }
  else if (a === 'doexp') { const r = G.expand(); if (r) UI.toast(r); else { UI.toast('🏥 Klinik diperluas! Isi ruang barunya sesuka Anda.'); UI.close(); } UI.hud(); }
  else if (a === 'cases') UI.caseBook();
  else if (a === 'perk') { if (G.s.pts > 0) { G.s.pts--; G.s.perks[id] = 1; G.sfx('level'); UI.skillPanel(); } }
  else if (a === 'howto') UI.howto();
  else if (a === 'qual') { W.setQuality((W.quality + 1) % 3); G.s.set.q = W.quality; UI.menuPanel(); }
  else if (a === 'mus') { G.s.set.mus = G.s.set.mus === 0 ? 1 : 0; if (typeof AUD !== 'undefined') { AUD.startMusic(); AUD.apply(); } UI.menuPanel(); }
  else if (a === 'snd') { G.s.set.snd = G.s.set.snd ? 0 : 1; if (typeof AUD !== 'undefined') AUD.apply(); UI.menuPanel(); }
  else if (a === 'save') { G.save(); UI.toast('💾 Tersimpan'); }
  else if (a === 'newg') { if (confirm('Mulai game baru? Progres lama akan hilang.')) { localStorage.removeItem('klinikSave1'); location.reload(); } }
  else if (a === 'done') UI.done();
  else if (UI.cons) UI.consAct(a, id);
  else UI.buildAct(a, id); };

UI.pickEnt = function (x, y) { let best = null, bd = 46; G.pats.concat(G.staff).forEach(e => { if (e.state === 'leave') return; const p = W.toScreen(e.x, e.h.sc * (e.pose === 'sit' ? .8 : 1.0), e.z); const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = e; } }); return best; };
UI.tap = function (x, y) { if (!G.s) return; if (G.build) return UI.buildTap(x, y); if (G.modal) return;
  const e = UI.pickEnt(x, y); if (e) { if (e.kind === 'pat' && ['atReg', 'waitDoc', 'atStation', 'atPharm'].includes(e.state)) { G.onBubble(e); return; } if (e.kind === 'pat') UI.toast(`${e.name}, ${e.age} th: ${e.cs.cc}`); else UI.toast(`${e.name} · ${D.ROLES[e.role].n}`); return; }
  const p = W.groundAt(x, y); if (!p) return; const d = G.doc; let tx = p.x, tz = p.z; if (!W.walk(Math.floor(tx), Math.floor(tz))) { const c = W.nearestWalk(Math.floor(tx), Math.floor(tz), 2); if (!c) return UI.toast('Tidak bisa ke sana'); tx = c[0] + .5; tz = c[1] + .5; }
  if (!W.path(Math.floor(d.x), Math.floor(d.z), Math.floor(tx), Math.floor(tz))) return UI.toast('Jalan ke sana terhalang'); G.cancelWalk(); d.task = null; G.goto(d, tx, tz, null, 'stand'); G.sfx('click'); };
