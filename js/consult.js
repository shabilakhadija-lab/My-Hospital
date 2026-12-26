'use strict';
/* ====== KONSULTASI: bahasa awam, rujukan, konsulen ====== */
(function () {
const UNSURE = 'Belum dapat ditegakkan di FKTP';
const openBase = UI.openConsult;
UI.openConsult = function (p) { openBase.call(UI, p); $('toasts').innerHTML = ''; Object.assign(UI.cons, { poli: null, urg: null, hint: false }); UI.cons.rxOpt = UI.cons.rxOpt.filter(i => i !== 'rujuk'); UI.cons.dxOpt.push(UNSURE);
  UI.cons.asked = ['kel']; UI.cons.log = [{ q: 'Ada keluhan apa?', a: (p.age < 8 ? 'Kata ibunya: ' : '') + D.answer(p.cs, 'kel') }]; p.h.talk = 3; UI.renderCons(); };
const findHtml = x => `<div class="res ${x.type === 'tes' ? 'lab' : ''}"><b>${esc(x.t)}:</b> ${esc(x.x)}${x.img ? `<button class="slide" data-act="zoom" data-id="${x.mik}"><img src="${x.img}" alt="lapang pandang mikroskop"></button><small>${MIK[x.mik].stain}, pembesaran ${MIK[x.mik].mag} · ketuk untuk perbesar (ilustrasi)</small>` : ''}</div>`;
const slides = cs => { cs.find.forEach(f => { if (f.img || f.type !== 'tes') return; const t = D.TESTS.find(x => x.t === f.t), id = cs.c.id; if (MIK[id] && t && (t.id === 'mikro' || (t.id === 'bta' && id === 'tb') || (t.id === 'rdt' && id === 'malaria'))) { f.mik = id; f.img = MIK.image(id); } }); };
UI.renderCons = function () { const cs = UI.cons; if (!cs) return; slides(cs); const p = cs.p, c = cs.c, old = $('cb'), keep = old && old.dataset.tab === cs.tab ? old.scrollTop : 0, keepAsk = old && old.querySelector('.ask') ? old.querySelector('.ask').scrollTop : 0;
  const tabs = [['anam', '💬 Anamnesis'], ['fisik', '🩺 Periksa'], ['tes', '🔬 Penunjang'], ['dx', '📝 Diagnosis'], ['rx', '💊 Terapi'], ['ref', '🚑 Rujuk']];
  const dn = { anam: cs.asked.length > 2, fisik: cs.exams.length > 0, tes: cs.tests.length > 0, dx: !!cs.dx, rx: cs.rx.length > 0, ref: !!(cs.poli && cs.urg) };
  const ic = p.h.o.hijab ? '🧕' : p.age < 13 ? (p.g === 'f' ? '👧' : '👦') : p.age > 58 ? (p.g === 'f' ? '👵' : '👴') : p.g === 'f' ? '👩' : '👨';
  const v = cs.vd, vit = `<div class="vt"><div>TD<b>${v.td}</b></div><div>Nadi<b>${v.n}</b></div><div>Suhu<b>${(+v.s).toFixed(1)}°</b></div><div>RR<b>${v.rr}</b></div><div>SpO₂<b>${v.spo2}%</b></div></div>`;
  const finds = type => cs.find.filter(x => x.type === type).map(findHtml).join('');
  const next = (id, label) => `<button class="btn p" data-act="tab" data-id="${id}">${label} ▶</button>`;
  let body = '', foot = '';
  if (cs.tab === 'anam') { const left = Math.min(D.MAXQ, D.MAXQ - (cs.asked.length - 1)); body = `<div class="chat">${cs.log.map(m => `<div class="msg q">${esc(m.q)}</div><div class="msg a">${esc(m.a)}</div>`).join('')}</div><div class="ask"><div class="quota">Sisa pertanyaan <b>${'●'.repeat(Math.max(0, left))}${'○'.repeat(D.MAXQ - Math.max(0, left))}</b> ${left}/${D.MAXQ}</div><div class="opts">${D.QS.filter(q => q.id !== 'kel').map(q => `<button class="opt" data-act="ask" data-id="${q.id}" ${cs.asked.includes(q.id) || left <= 0 ? 'disabled' : ''}>${q.t}${cs.hint && c.key.includes(q.id) ? ' ⭐' : ''}</button>`).join('')}</div></div>`; foot = next('fisik', 'Periksa'); }
  else if (cs.tab === 'fisik') { body = finds('exam') + (cs.vit ? vit : '<button class="opt" data-act="vit" style="width:100%;margin-bottom:8px">🌡️ Ukur tanda vital<small>Tensi, nadi, suhu, napas, oksigen</small></button>') + '<div class="opts">' + D.EXAMS.map(e => `<button class="opt" data-act="exam" data-id="${e.id}" ${cs.exams.includes(e.id) ? 'disabled' : ''}>${e.t}${cs.hint && c.e && c.e[e.id] ? ' ⭐' : ''}</button>`).join('') + '</div>'; foot = next('tes', 'Penunjang'); }
  else if (cs.tab === 'tes') { body = (cs.pending ? '<div class="res">⏳ Memproses sampel…</div>' : '') + finds('tes') + '<div class="note">Pilih hanya tes yang perlu. Boleh dilewati.</div><div class="list two">' + D.TESTS.map(t => { const ok = !t.eq || G.has(t.eq), done = cs.tests.includes(t.id);
      return `<button class="item ${done ? 'on' : ''}" data-act="test" data-id="${t.id}" ${done || cs.pending ? 'disabled' : ''}><span class="t"><b>${t.t}${cs.hint && c.t && c.t[t.id] ? ' ⭐' : ''}</b><small>${ok ? D.rp(t.p) : '🔒 Perlu ' + EQN[t.eq]}</small></span>${done ? '✓' : ''}</button>`; }).join('') + '</div>'; foot = next('dx', 'Diagnosis'); }
  else if (cs.tab === 'dx') { const fa = cs.log.map(m => `<div class="res"><b>${esc(m.q)}</b><br>${esc(m.a)}</div>`).join('') + (cs.vit ? vit : '') + cs.find.map(findHtml).join('');
    body = '<div class="h3">Diagnosis kerja</div><div class="list two">' + cs.dxOpt.map(d => `<button class="item ${cs.dx === d ? 'on' : ''}" data-act="dx" data-id="${esc(d)}"><span class="t"><b>${esc(d)}</b></span>${cs.dx === d ? '✓' : ''}</button>`).join('') + '</div><details class="sumf"><summary>Lihat ringkasan temuan</summary>' + (fa || '<div class="note">Belum ada temuan.</div>') + '</details>';
    foot = `<button class="btn" data-act="tab" data-id="ref">Ragu? Rujuk 🚑</button><button class="btn p" data-act="tab" data-id="rx" ${cs.dx ? '' : 'disabled'}>Terapi ▶</button>`; }
  else if (cs.tab === 'rx') { body = '<div class="note">Pilih obat / tindakan / nasihat. Kalau pasien harus dikirim ke RS, beri pertolongan pertama di sini lalu buka 🚑 Rujuk.</div><div class="opts">' + cs.rxOpt.map(id => { const r = D.RX[id], lock = r.eq && !G.has(r.eq);
      return `<button class="opt ${cs.rx.includes(id) ? 'on' : ''} ${lock ? 'lockd' : ''}" data-act="rx" data-id="${id}">${r.n}<small>${lock ? '🔒 Perlu ' + EQN[r.eq] : r.p ? D.rp(r.p) : 'edukasi / tindakan'}</small></button>`; }).join('') + '</div>';
    foot = `<button class="btn" data-act="tab" data-id="ref">🚑 Rujuk</button><button class="btn g" data-act="finish" ${cs.dx && cs.rx.length ? '' : 'disabled'}>✔ Selesai</button>`; }
  else { body = '<div class="note">Rujuk bila penyakit butuh dokter spesialis, alat yang tidak ada di klinik, atau Anda belum yakin. RS akan mengirim <b>surat balasan</b> berisi diagnosis sebenarnya.</div><div class="h3">1. Ke poli mana?</div><div class="opts">' + Object.entries(AW.POLI).map(([k, a]) => `<button class="opt ${cs.poli === k ? 'on' : ''}" data-act="poli" data-id="${k}">${a[0]} ${a[1]}</button>`).join('') + '</div><div class="h3">2. Seberapa mendesak?</div><div class="opts"><button class="opt ' + (cs.urg === 'igd' ? 'on' : '') + '" data-act="urg" data-id="igd">🚑 Ambulans ke IGD<small>Nyawa/organ terancam, sekarang juga</small></button><button class="opt ' + (cs.urg === 'poli' ? 'on' : '') + '" data-act="urg" data-id="poli">📄 Surat rujukan poli<small>Stabil, bisa berangkat sendiri</small></button></div>';
    foot = `<button class="btn g" data-act="refer" ${cs.poli && cs.urg ? '' : 'disabled'}>Kirim rujukan ▶</button>`; }
  $('sheet').innerHTML = `<div class="sh-h"><span class="av">${ic}</span><div class="hi"><h2>${esc(p.name)}, ${p.age} th</h2><small>Keluhan: ${esc(c.cc)} · ${p.bpjs ? 'BPJS' : 'Umum'}${p.vip ? ' · 👑 VIP' : ''}${p.emerg ? ' · 🚑 GAWAT' : ''}</small><div class="tbar" title="Waktu konsultasi"><b style="width:${Math.max(0, cs.time) / 60 * 100}%;${cs.time < 15 ? 'background:#c0432c' : ''}"></b></div></div><button class="btn mini-b" data-act="hint" ${cs.hint ? 'disabled' : ''}>👨‍⚕️ Konsulen<small>${cs.hint ? '⭐ aktif' : 'Rp 50 rb'}</small></button></div>
  <div class="tabs">${tabs.map(t => `<button class="${cs.tab === t[0] ? 'on' : ''} ${dn[t[0]] ? 'dn' : ''}" data-act="tab" data-id="${t[0]}">${t[1]}</button>`).join('')}</div><div class="sh-b" id="cb" data-tab="${cs.tab}">${body}</div><div class="sh-f">${foot}</div>`;
  const cb = $('cb'); if (cb) cb.scrollTop = keep; const ch = cb.querySelector('.chat'); if (ch) { ch.scrollTop = ch.scrollHeight; cb.querySelector('.ask').scrollTop = keepAsk; } };
const actBase = UI.consAct;
UI.consAct = function (a, id) { const cs = UI.cons; if (!cs || cs.pending) return;
  if (a === 'ask') { if (cs.asked.includes(id) || cs.asked.length > D.MAXQ) return; const q = D.QS.find(x => x.id === id), p = cs.p; cs.asked.push(id); UI.spend(q.c); cs.log.push({ q: q.t, a: (p.age < 8 ? 'Kata ibunya: ' : '') + D.answer(cs.c, id) }); p.h.talk = 2.8; G.doc.h.nod = 2; G.sfx('click'); if (typeof AUD !== 'undefined' && Math.random() < .3) setTimeout(() => AUD.sym(p), 250); UI.renderCons(); return; }
  if (a === 'zoom') { const f = cs.find.find(f => f.mik === id); if (!f) return; const el = $('mini'); el.classList.remove('hidden'); el.innerHTML = `<div class="mbox"><button class="xr">✕</button><h2>Mikroskop</h2><p>${MIK[id].stain} · ${MIK[id].mag}</p><img class="big-slide" src="${f.img}" alt="mikroskop"></div>`; el.querySelector('.xr').onclick = () => { el.classList.add('hidden'); el.innerHTML = ''; }; return; }
  else if (a === 'poli') { cs.poli = id; G.sfx('click'); } else if (a === 'urg') { cs.urg = id; G.sfx('click'); }
  else if (a === 'hint') { if (G.s.money < 50000) return UI.toast('Uang kurang'); G.s.money -= 50000; cs.hint = true; let n = 2; cs.dxOpt = cs.dxOpt.filter(d => d === cs.c.dx || n-- <= 0); if (cs.dx && !cs.dxOpt.includes(cs.dx)) cs.dx = null; UI.toast('Konsulen: perhatikan yang bertanda ⭐'); UI.hud(); }
  else if (a === 'refer') { UI.finishCons(true); return; }
  else return actBase.call(UI, a, id);
  UI.renderCons(); };
UI.finishCons = function (refer) { const cs = UI.cons, c = cs.c, p = cs.p, s = G.s, need = AW.need(c), to = AW.TO[c.id];
  if (refer) F.count('ref');
  const rx = refer && !cs.rx.includes('rujuk') ? cs.rx.concat('rujuk') : cs.rx;
  const key = c.key.filter(k => cs.asked.includes(k)).length / c.key.length; const relEx = Object.keys(c.e || {}); if (c.v && Object.keys(c.v).length) relEx.push('vit'); const exS = relEx.length ? relEx.filter(k => cs.exams.includes(k)).length / relEx.length : 1;
  const relT = Object.keys(c.t || {}).filter(t => { const d = D.TESTS.find(x => x.id === t); return !d.eq || G.has(d.eq); }); const tS = relT.length ? relT.filter(t => cs.tests.includes(t)).length / relT.length : 1; const extra = cs.tests.filter(t => !Object.keys(c.t || {}).includes(t)).length;
  const dxOK = cs.dx === c.dx, unsure = cs.dx === UNSURE; let rxS = G.rxScore(c, rx.filter(i => need || i !== 'rujuk')); let q, poliOK = false, urgOK = false, verdict = '';
  const base0 = .25 * key + .15 * exS + .08 * tS - .03 * extra;
  if (refer) { poliOK = cs.poli === to || (p.age < 13 && cs.poli === 'anak'); urgOK = (cs.urg === 'igd') === AW.urgent(c);
    if (need) { q = base0 + .22 * (poliOK ? 1 : .2) + .12 * (urgOK ? 1 : 0) + .18 * Math.max(rxS, dxOK ? .6 : 0) + (c.misteri && (dxOK || unsure) ? .1 : 0); verdict = poliOK && urgOK ? 'Rujukan tepat!' : !poliOK ? 'Poli tujuan kurang tepat' : 'Tingkat kegawatan kurang tepat'; }
    else { q = base0 * .8 + (poliOK ? .15 : .05) + (urgOK ? .05 : 0) + (unsure ? .08 : 0) - (c.tier === 1 ? .1 : 0); verdict = c.tier >= 3 ? 'Aman dirujuk' : 'Sebenarnya bisa ditangani di klinik'; }
  } else { q = base0 + .30 * (dxOK ? 1 : 0) + .22 * rxS; if (need && !rx.includes('rujuk')) { q *= .6; verdict = 'Pasien ini seharusnya DIRUJUK. Diagnosis akhir menyusul di surat balasan'; s.letters = s.letters || []; s.letters.unshift({ day: s.day, name: p.name, id: c.id, ok: false, need: true, read: 0 }); } }
  if (cs.time < 0) q *= .85; if (cs.noBed) q -= .04; q = Math.max(0, Math.min(1, q));
  const good = refer ? (need ? poliOK && urgOK : false) : dxOK && !(need && !rx.includes('rujuk'));
  const hasPh = G.has('pharmacy'), mk = hasPh ? 1.4 * (s.price || 1) : 1; const medsP = cs.rx.reduce((a, i) => a + D.RX[i].p * (D.RX[i].proc ? 1 : mk), 0);
  let base = c.fee * (.5 + q) * (G.perk('cekatan') ? 1.1 : 1) * (dxOK || refer ? 1 : .6); if (p.bpjs) base *= .75;
  const total = base + cs.testBill + medsP, meds = !refer && cs.rx.some(i => D.RX[i].p > 0 && !D.RX[i].proc);
  const stars = q >= .85 ? 5 : q >= .7 ? 4 : q >= .5 ? 3 : q >= .3 ? 2 : 1;
  const res = { q, dxOK: refer ? good : dxOK, good, total, meds, ref: !!refer, urg: cs.urg, stars, rxIds: cs.rx.filter(i => D.RX[i].p > 0) };
  if (refer) { s.letters = s.letters || []; s.letters.unshift({ day: s.day, name: p.name, id: c.id, poli: cs.poli, ok: need && poliOK && urgOK, need, read: 0 }); s.letters.length = Math.min(s.letters.length, 20); }
  const pc = x => Math.round(x * 100) + '%', row = (a, b, k) => `<div class="sumrow"><span>${a}</span><b class="${k || ''}">${b}</b></div>`;
  const body = `<div class="bigstars">${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</div>` + (verdict ? `<div class="res"><b>${verdict}</b></div>` : '') + row('Pertanyaan penting', pc(key)) + row('Pemeriksaan penting', pc(exS)) + row('Tes penting', pc(tS))
    + (key < 1 ? row('Pertanyaan terlewat', c.key.filter(k => !cs.asked.includes(k)).map(k => D.QS.find(q => q.id === k).t).join(', '), 'b') : '')
    + (refer ? row('Rujukan ke', AW.POLI[cs.poli][1] + (cs.urg === 'igd' ? ' (IGD)' : ' (poli)'), poliOK && urgOK ? 'g' : 'b') + (need ? row('Seharusnya', AW.POLI[to][1] + (AW.urgent(c) ? ' (IGD)' : ' (poli)')) : '') : row('Diagnosis', dxOK ? '✓ Tepat' : '✗ ' + (c.misteri ? 'tidak bisa dipastikan di sini' : esc(c.dx)), dxOK ? 'g' : 'b') + row('Obat', pc(rxS), rxS > .7 ? 'g' : rxS < .4 ? 'b' : '')) + row('Tagihan pasien', D.rp(total), 'g') + (c.misteri ? '<div class="res lab">Surat balasan RS datang besok. Pembahasan bisa dibuka di bawah.</div>' : '') + BLJ.box(c, cs);
  $('sheet').innerHTML = shell('Konsultasi selesai', esc(p.name), body, '<button class="btn p" data-act="done">Lanjut ▶</button>', '🧾'); G.sfx(good ? 'level' : 'bad'); UI._res = { p, res };
  if (refer && !need && c.tier < 3) UI.toast('Surat balasan RS menyusul besok'); };
const doneBase = UI.done;
UI.done = function () { const r = UI._res; if (!r) return; const proc = r.res.rxIds.some(i => D.RX[i].proc && D.RX[i].eq === 'minor' || i === 'bidai'), emg = r.p.emerg; doneBase.call(UI);
  const bonus = ok => { if (ok) { const b = emg ? 100000 : 50000; G.s.money += b; G.s.rep += 3; UI.toast('👏 Tindakan sukses! Bonus ' + D.rp(b)); } else UI.toast('Tindakan kurang lancar, tanpa bonus.'); UI.hud(); };
  if (emg) F.game('rjp', bonus); else if (proc) F.game('jahit', bonus);
  if (r.res.ref && r.res.urg === 'igd') F.ambulance(); };
})();
