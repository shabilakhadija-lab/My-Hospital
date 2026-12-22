'use strict';
/* ====== AUDIO: musik latar generatif yang menenangkan + suara pasien sesuai keluhan (semua disintesis, tanpa file) ====== */
const AUD = (function () {
  let A = null, master = null, musG = null, sfxG = null, started = false, timer = null, step = 0, noiseBuf = null;
  const ctx = () => { if (A) return A; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; A = new AC(); G.ac = A; master = A.createGain(); master.gain.value = 1; master.connect(A.destination);
    musG = A.createGain(); musG.gain.value = 0.0001; sfxG = A.createGain(); sfxG.gain.value = .9; musG.connect(master); sfxG.connect(master);
    const len = A.sampleRate * 2; noiseBuf = A.createBuffer(1, len, A.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; return A; };
  const on = k => G.s && G.s.set && G.s.set[k] !== 0 && G.s.set[k] !== false && (k === 'snd' ? !!G.s.set.snd : true);
  /* ---- musik: akor lembut + arpeggio pentatonik + reverb tiruan (delay berumpan balik) ---- */
  const NOTE = m => 440 * Math.pow(2, (m - 69) / 12);
  const CH = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]]; /* Cmaj7 Am7 Fmaj7 G6 */
  const PENT = [0, 2, 4, 7, 9];
  let delay = null;
  function bus() { if (delay) return delay; const d = A.createDelay(1); d.delayTime.value = .42; const fb = A.createGain(); fb.gain.value = .38; const lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200; d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(musG); delay = d; return d; }
  function tone(f, t, dur, vol, type, tail) { const o = A.createOscillator(), g = A.createGain(), lp = A.createBiquadFilter(); o.type = type || 'sine'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = type === 'triangle' ? 1800 : 1200;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + (tail ? .9 : .02)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(lp); lp.connect(g); g.connect(musG); if (!tail) g.connect(bus()); o.start(t); o.stop(t + dur + .1); }
  function bar() { if (!A) return; const t = A.currentTime + .05, beat = .92, c = CH[step % 4]; step++;
    c.forEach((m, i) => { tone(NOTE(m - 12), t + i * .01, beat * 4.2, .035, 'sine', true); }); tone(NOTE(c[0] - 24), t, beat * 4.2, .05, 'sine', true);
    let last = -1; for (let i = 0; i < 8; i++) { if (Math.random() < .22) continue; const base = c[Math.floor(Math.random() * 4)] + 12 * (Math.random() < .35 ? 1 : 0); let m = base; if (Math.random() < .4) { m = 60 + 12 + PENT[Math.floor(Math.random() * 5)]; } if (m === last) continue; last = m; tone(NOTE(m), t + i * beat * .5, 1.8, .05, 'triangle'); } }
  function startMusic() { if (started) return; if (!ctx()) return; started = true; if (A.state === 'suspended') A.resume(); bar(); timer = setInterval(() => { if (A.state === 'running' && musG.gain.value > .01) bar(); }, 3680); AUD.apply(); }
  function apply() { if (!A) return; const want = G.s && G.s.set.mus !== 0 && G.s.set.snd !== 0 ? .55 : 0.0001; musG.gain.cancelScheduledValues(A.currentTime); musG.gain.linearRampToValueAtTime(want, A.currentTime + 1.2); }
  /* ---- suara pasien ---- */
  function noise(t, dur, f1, f2, vol, q, type) { const s = A.createBufferSource(); s.buffer = noiseBuf; const bp = A.createBiquadFilter(), g = A.createGain(); bp.type = type || 'bandpass'; bp.frequency.setValueAtTime(f1, t); bp.frequency.exponentialRampToValueAtTime(Math.max(40, f2), t + dur); bp.Q.value = q || 1.2; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.03, dur / 3)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(bp); bp.connect(g); g.connect(sfxG); s.start(t, Math.random()); s.stop(t + dur + .05); }
  function voice(t, dur, f0, f1, vol, form, vib, type) { const o = A.createOscillator(), g = A.createGain(), f = A.createBiquadFilter(); o.type = type || 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + dur);
    if (vib) { const l = A.createOscillator(), lg = A.createGain(); l.frequency.value = vib; lg.gain.value = f0 * .04; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur); }
    f.type = 'bandpass'; f.frequency.value = form; f.Q.value = 2.2; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.08, dur / 3)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(f); f.connect(g); g.connect(sfxG); o.start(t); o.stop(t + dur + .05); }
  const KINDS = {
    cough(t, p) { for (let i = 0; i < 3; i++) { const u = t + i * .22; noise(u, .16, 1400 * p, 500 * p, .55, 1.0); voice(u, .15, 150 * p, 110 * p, .12, 700, 0); } },
    sneeze(t, p) { noise(t, .35, 2500, 5200, .22, 2, 'highpass'); voice(t + .12, .22, 210 * p, 260 * p, .09, 900, 0); noise(t + .42, .22, 3500, 900, .7, .8); voice(t + .42, .2, 190 * p, 130 * p, .13, 800, 0); },
    groan(t, p) { voice(t, .9, 150 * p, 95 * p, .2, 500, 5); voice(t + .05, .85, 300 * p, 190 * p, .06, 900, 5); },
    cry(t, p) { for (let i = 0; i < 3; i++) voice(t + i * .5, .42, 520 * p, 380 * p, .17, 1100, 7); },
    wheeze(t, p) { for (let i = 0; i < 2; i++) { noise(t + i * .7, .55, 1500, 2300, .26, 5); voice(t + i * .7, .5, 700 * p, 900 * p, .035, 1800, 6, 'sine'); } },
    retch(t, p) { for (let i = 0; i < 3; i++) { voice(t + i * .35, .3, 110 * p, 70 * p, .17, 380, 8); noise(t + i * .35 + .1, .22, 600, 250, .35, 1); } },
    scratch(t) { for (let i = 0; i < 5; i++) noise(t + i * .13, .1, 4200, 2500, .26, .6, 'highpass'); },
    moan(t, p) { voice(t, .55, 220 * p, 170 * p, .17, 650, 4); voice(t + .65, .6, 200 * p, 140 * p, .17, 600, 4); },
    shiver(t) { for (let i = 0; i < 9; i++) noise(t + i * .07, .05, 3000, 2200, .12, 1.5, 'highpass'); voice(t, .6, 190, 210, .05, 700, 14); },
    sniff(t) { for (let i = 0; i < 3; i++) noise(t + i * .2, .13, 900, 2800, .22, 1.8); } };
  const BY = { rinitis: 'sneeze', ispa: 'sneeze', influenza: 'cough', sinusitis: 'sniff', bronkitis: 'cough', pneu: 'cough', tb: 'cough', asma: 'wheeze', anafilaksis: 'wheeze', chf: 'wheeze', skabies: 'scratch', dermatitis: 'scratch', panu: 'scratch', cacingan: 'scratch', impetigo: 'scratch', morbili: 'cough', gastro: 'retch', diare: 'retch', dispepsia: 'retch', appen: 'moan', kolik: 'moan', lbp: 'groan', gout: 'moan', fraktur: 'moan', gigit: 'moan', bakar: 'moan', acs: 'moan', stroke: 'groan', dbd: 'shiver', tifoid: 'shiver', malaria: 'shiver', kejdem: 'cry', oe: 'moan', dismenore: 'moan', aftosa: 'groan', hipo: 'shiver' };
  function kindFor(cs) { if (BY[cs.id]) return BY[cs.id]; const s = (cs.cc + ' ' + cs.n).toLowerCase(); if (/batuk/.test(s)) return 'cough'; if (/bersin|pilek|hidung/.test(s)) return 'sneeze'; if (/sesak|mengi/.test(s)) return 'wheeze'; if (/gatal|ruam|kulit/.test(s)) return 'scratch'; if (/mual|muntah|diare|bab|perut/.test(s)) return 'retch'; if (/demam|menggigil/.test(s)) return 'shiver'; return 'groan'; }
  function sym(p, force) { if (!A || !G.s || !G.s.set.snd) return; try { if (A.state === 'suspended') A.resume(); const cs = p.cs; let k = kindFor(cs); if (p.age < 7 && (k === 'groan' || k === 'moan')) k = 'cry';
    const pitch = (p.g === 'f' ? 1.55 : 1) * (p.age < 13 ? 1.5 : p.age > 60 ? .92 : 1) * (.94 + Math.random() * .12); KINDS[k](A.currentTime + .02, pitch); } catch (e) {} }
  return { ctx, startMusic, apply, sym, kindFor, kinds: KINDS };
})();
