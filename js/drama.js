'use strict';
/* ====== ADEGAN: pasien marah, pejabat, konsulen senior ====== */
(function () {
const scene = (face, who, say, choices, p) => { const el = $('mini'); el.classList.remove('hidden'); G.modal = 2; if (p) { W.camT.tx = p.x; W.camT.tz = p.z; W.clampCam(); }
  const close = () => { el.classList.add('hidden'); el.innerHTML = ''; G.modal = $('sheetwrap').classList.contains('hidden') ? 0 : 2; UI.hud(); };
  el.innerHTML = `<div class="mbox scene"><div class="who"><span class="pf">${face}</span><b>${esc(who)}</b></div><div class="say">${say}</div><div class="choices">${choices.map((c, i) => `<button class="opt" data-c="${i}">${c.t}</button>`).join('')}</div></div>`;
  el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const c = choices[+b.dataset.c]; const out = c.fx() || {}; el.querySelector('.say').innerHTML = out.say || ''; el.querySelector('.choices').innerHTML = `<div class="res ${out.ok ? '' : 'bad'}">${out.note || ''}</div><button class="btn p">Lanjut ▶</button>`; G.sfx(out.ok ? 'ok' : 'bad'); el.querySelector('.choices .btn').onclick = () => { close(); out.then && out.then(); }; }); };
F.scene = scene;
const rep = n => { G.s.rep = Math.max(0, G.s.rep + n); };
const calm = p => { if (p.dead) return; p.h.sym = p.oldSym || null; };
F.angry = p => { p.wasAngry = true; p.oldSym = p.h.sym; p.h.sym = 'angry'; G.sfx('alarm');
  const line = D.pick(['“Dok!! Saya sudah nunggu lama banget! Yang datang belakangan kok duluan?!”', '“Ini klinik apa kantor kelurahan?! Lambat sekali pelayanannya!”', '“Saya ini sakit, bukan mau piknik! Kapan giliran saya?!”']);
  scene('😡', p.name, line, [
    { t: '🙏 “Mohon maaf sudah menunggu lama. Saya paham Bapak/Ibu tidak nyaman. Setelah ini saya periksa, ya.”', fx: () => { p.pat = Math.min(100, p.pat + 45); rep(3); return { ok: 1, say: '“…Ya sudah, Dok. Jangan lama-lama.”', note: 'Bagus: minta maaf, validasi emosi, beri kepastian. Reputasi +3.', then: () => calm(p) }; } },
    { t: '📋 “Di sini antre sesuai urutan. Silakan tunggu.”', fx: () => { p.pat = Math.min(100, p.pat + 10); return { say: '“Huh! Jawabannya cuma begitu?!”', note: 'Informasinya benar, tapi emosi pasien belum diakui.', then: () => calm(p) }; } },
    { t: '😤 “Kalau tidak sabar, silakan cari klinik lain!”', fx: () => { rep(-10); return { say: '“Oke! Saya viralkan klinik ini!”', note: 'Konfrontatif. Pasien pergi, reputasi −10.', then: () => G.angryLeave(p) }; } }], p); };
F.pejabat = (p, then) => { p.met = true; p.oldSym = p.h.sym; p.h.sym = 'angry';
  scene('🤵', p.name, '“Kamu gatau siapa saya?? Saya ini KEPALA DINAS! Saya tidak mau antre, layani saya sekarang!”', [
    { t: '🤝 “Selamat datang, Pak. Semua pasien kami nilai berdasar kegawatan. Saya cek sebentar keluhan Bapak; bila stabil, mohon menunggu giliran.”', fx: () => { rep(8); return { ok: 1, say: '“Hmm… tegas juga kamu. Ya sudah, silakan.”', note: 'Sopan, tegas, berbasis triase. Adil untuk semua pasien. Reputasi +8.', then: () => { calm(p); then(); } }; } },
    { t: '🙇 “Siap, Pak! Bapak langsung saya dahulukan.”', fx: () => { rep(-4); G.pats.forEach(q => { if (q !== p) q.pat = Math.max(5, q.pat - 18); }); return { say: '“Nah, begitu dong.”', note: 'Pasien lain protes: prioritas seharusnya berdasar triase. Reputasi −4, antrean makin kesal.', then: () => { calm(p); then(); } }; } },
    { t: '😒 “Saya juga tidak peduli Bapak siapa.”', fx: () => { rep(-8); p.pat = Math.max(10, p.pat - 40); return { say: '“KURANG AJAR! Izin klinik ini saya periksa!”', note: 'Tegas boleh, meremehkan jangan. Reputasi −8.', then: () => { calm(p); then(); } }; } }], p); };
const QUIZ = [
 ['Pasien anafilaksis. Obat PERTAMA dan rutenya?', ['Adrenalin IM', 'Deksametason IV', 'Difenhidramin IM'], 'Adrenalin IM di anterolateral paha; antihistamin dan steroid hanya tambahan.'],
 ['Tanda paling khas apendisitis pada palpasi?', ['Nyeri lepas di McBurney', 'Murphy sign', 'Nyeri ketok CVA'], 'Murphy untuk kolesistitis, CVA untuk ginjal.'],
 ['Duh uretra: PMN dengan diplokokus Gram negatif intraseluler. Penyebab?', ['Neisseria gonorrhoeae', 'Chlamydia trachomatis', 'Staphylococcus aureus'], 'Chlamydia tidak terlihat pada pewarnaan Gram.'],
 ['Demam hari ke-4, trombosit turun, Ht naik. Analgesik pilihan?', ['Parasetamol', 'Ibuprofen', 'Aspirin'], 'OAINS dan aspirin meningkatkan risiko perdarahan pada dengue.'],
 ['STEMI anterior terlihat di sadapan?', ['V1–V4', 'II, III, aVF', 'I, aVL, V5–V6'], 'II, III, aVF untuk inferior.'],
 ['KOH: “spaghetti and meatballs”. Diagnosisnya?', ['Pitiriasis versikolor', 'Tinea korporis', 'Kandidiasis kutis'], 'Malassezia: hifa pendek dan spora bergerombol.'],
 ['Kriteria Amsel dipakai untuk?', ['Vaginosis bakterial', 'Kandidiasis vaginalis', 'Trikomoniasis'], 'Sekret homogen, pH >4,5, whiff test, clue cells.'],
 ['Stroke akut di FKTP: yang JANGAN dilakukan?', ['Memberi aspirin sebelum CT', 'Cek gula darah', 'Rujuk segera'], 'Perdarahan belum tersingkirkan.'],
 ['Paralisis flaksid asendens dengan arefleksia pasca diare?', ['Sindrom Guillain-Barré', 'Miastenia gravis', 'Stroke'], 'Pantau kapasitas vital; risiko gagal napas.']];
F.konsulen = (p, res) => { const good = res.q >= .65; const q = D.pick(QUIZ), opts = D.shuffle(q[1]);
  scene('👴', p.name, (good ? '“Sebentar, Dok. Sebenarnya saya dokter konsulen, sudah 30 tahun praktik. Anamnesis dan penalaran Anda rapi.' : '“Sebentar. Saya ini dokter konsulen. Jujur saja, pemeriksaan Anda tadi masih banyak yang bolong, baca lagi pembahasannya.') + ` Coba jawab ini:<br><b>${q[0]}</b>”`,
    opts.map(a => ({ t: a, fx: () => { const ok = a === q[1][0], bonus = ok ? (good ? 750000 : 300000) : 0; G.s.money += bonus; if (ok) { rep(good ? 15 : 6); G.addXp(40); } return { ok, say: ok ? '“Tepat. Teruskan belajarnya.”' : '“Belum. Jawabannya ' + q[1][0] + '.”', note: q[2] + (bonus ? ' Honor berbagi ilmu ' + D.rp(bonus) + '.' : '') }; } })), p); };
/* ---- persetujuan pemeriksaan mahal ---- */
F.MAHAL = 60000;
const sikap = p => p.sikap || (p.sikap = p.pejabat ? 'setuju' : (r => r < .4 ? 'setuju' : r < .75 || p.emerg ? 'ragu' : 'tolak')(Math.random()));
const KATA = {
  setuju: ['“{h} ya, Dok? Kalau memang perlu, saya ikut saja.”', '“Boleh, Dok. Yang penting ketahuan sakitnya apa.”'],
  ragu: ['“{h}?! Mahal juga, Dok… memang harus, ya?”', '“Aduh, saya tanya keluarga dulu… Itu gunanya apa, Dok? Kok {h}?”'],
  tolak: ['“Waduh, {h}?! Saya nggak pegang uang segitu, Dok.”', '“Nggak usah dites-tes, Dok! Kasih obat saja. {h} itu mahal!”'] };
const BPJS = { setuju: ['“Kalau memang perlu, silakan, Dok.”'], ragu: ['“Itu ditanggung BPJS nggak, Dok? Kalau nambah {h} saya pikir-pikir.”'], tolak: ['“Saya kan pakai BPJS, kok masih ditawari yang {h}? Nggak usah, Dok.”'] };
const consBase = UI.consAct;
UI.consAct = function (a, id) { const cs = UI.cons; if (a !== 'test' || !cs || cs.pending) return consBase.call(UI, a, id);
  const t = D.TESTS.find(x => x.id === id), p = cs.p;
  if (cs.refused && cs.refused[id]) return;
  if (t.p < F.MAHAL || cs.tests.includes(id) || (t.eq && !G.has(t.eq))) return consBase.call(UI, a, id);
  const s = sikap(p), say = (p.age < 17 ? 'Orang tuanya: ' : '') + D.pick((p.bpjs ? BPJS : KATA)[s]).replace('{h}', D.rp(t.p));
  const yes = () => { G.modal = 1; if (UI.cons === cs) consBase.call(UI, 'test', id); };
  const no = () => { G.modal = 1; if (UI.cons !== cs) return; cs.refused = cs.refused || {}; cs.refused[id] = 1; UI.renderCons(); };
  scene(s === 'tolak' ? '😠' : s === 'ragu' ? '😟' : '🙂', p.name + ' · ' + t.t, say, [
    { t: '🗣️ Jelaskan indikasi, manfaat, risiko bila tidak diperiksa, dan biayanya', fx: () => s === 'tolak'
      ? { ok: 1, say: '“Saya paham, Dok, tapi tetap tidak dulu. Kalau memburuk saya balik lagi.”', note: 'Penolakan setelah dijelaskan (informed refusal) adalah hak pasien. Catat di rekam medis dan beri tanda bahaya.', then: no }
      : { ok: 1, say: '“Oh, begitu. Baik, Dok, saya setuju.”', note: 'Informed consent baik. Reputasi +2.', then: () => { rep(2); yes(); } } },
    { t: '☝️ “Pokoknya harus diperiksa. Ikuti saja.”', fx: () => s === 'setuju'
      ? { ok: 1, say: '“Ya sudah, Dok, saya manut.”', note: 'Pasien setuju, tetapi persetujuan tanpa penjelasan bukan informed consent yang baik.', then: yes }
      : { say: '“Kok maksa?! Nggak jadi, Dok!”', note: 'Memaksa melanggar otonomi pasien. Reputasi −3.', then: () => { rep(-3); no(); } } },
    { t: '↩️ “Baik, tidak usah dulu. Kita nilai dari klinis.”', fx: () => ({ ok: 1, say: '“Terima kasih, Dok.”', note: 'Pemeriksaan dibatalkan.', then: () => { G.modal = 1; } }) }]); };

/* ---- pemicu ---- */
const spawn = G.spawnPatient;
G.spawnPatient = function (o) { o = o || {}; const s = this.s; s.drama = s.drama && s.drama.day === s.day ? s.drama : { day: s.day, n: 0, pj: 0, ks: 0 }; const d = s.drama; d.n++;
  let kind = null; if (!o.cs && !o.emerg && !o.vip) { if (!d.pj && (s.day === 1 ? d.n === 2 : Math.random() < .09)) kind = 'pj'; else if (!d.ks && (s.day === 1 ? d.n === 4 : Math.random() < .07)) kind = 'ks'; }
  if (kind) { let c = this.pickCase(), i = 0; while (i++ < 40 && (c.sex === 'f' || c.age[1] < 45)) c = this.pickCase(); o = { cs: c }; }
  const e = spawn.call(this, o); if (!kind) return e; d[kind] = 1;
  const age = Math.max(52, Math.min(68, e.cs.age[1])), g = kind === 'pj' ? 'm' : (e.cs.sex || 'm'); W.entGroup.remove(e.h.root);
  const h = HUM.make({ g, skin: D.pick(D.SKIN.slice(0, 4)), hair: '#8b8b8b', top: kind === 'pj' ? '#7a5a2e' : '#e9eef2', bottom: '#2c2c34', sleeve: 'long', glasses: 1, lencana: kind === 'pj', hs: kind === 'pj' ? 'peci' : (g === 'f' ? 'bun' : 'short'), h: 1.0 });
  Object.assign(h, F.body(e.cs)); e.h = h; e.age = age; e.g = g; W.entGroup.add(h.root); h.root.position.set(e.x, 0, e.z);
  if (kind === 'pj') { e.pejabat = true; e.name = 'Bpk. Drs. H. ' + D.pick(D.MN) + ' ' + D.pick(D.LN) + ', M.M.'; } else { e.konsulen = true; e.name = (g === 'f' ? 'Ibu ' : 'Bapak ') + D.name(g); e.ksName = 'Prof. dr. ' + e.name.replace(/^(Ibu|Bapak) /, '') + ', Sp.PD'; }
  return e; };
const bubble = G.onBubble;
G.onBubble = function (e) { if (this.modal || this.build) return; if (e.kind === 'pat' && e.pejabat && !e.met && ['atReg', 'waitDoc', 'atStation'].includes(e.state)) return F.pejabat(e, () => bubble.call(this, e)); bubble.call(this, e); };
const done = UI.done;
UI.done = function () { const r = UI._res; done.call(UI); if (r && r.p.konsulen) { r.p.name = r.p.ksName; const show = () => { if (!$('mini').classList.contains('hidden')) return setTimeout(show, 600); F.konsulen(r.p, r.res); }; show(); } };
const upd = G.update; let cool = 20;
G.update = function (rdt) { upd.call(this, rdt); if (!this.s || this.modal || this.build || this.speed === 0 || this.phase !== 'open') return; cool -= rdt; if (cool > 0) return;
  const p = this.pats.find(x => !x.wasAngry && !x.pejabat && x.state === 'waitDoc' && x.pat < 48); if (p) { cool = 50; F.angry(p); } };
})();
