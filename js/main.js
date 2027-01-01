'use strict';
/* ====== BOOT, INPUT, LOOP ====== */
(function () {
  if (typeof THREE === 'undefined') { $('loading').innerHTML = 'Gagal memuat mesin 3D (Three.js). Periksa koneksi internet lalu muat ulang.'; return; }
  const cv = $('c'); let ready = false;
  try { W.init(cv); } catch (e) { $('loading').innerHTML = 'Perangkat/peramban ini tidak mendukung WebGL.<br><small>' + esc(e.message) + '</small>'; console.error(e); return; }
  G.ui = UI; const lf = $('lfill'); lf && (lf.style.width = '55%');
  const pl = { name: 'Sinta', g: 'f', hijab: true, skin: D.SKIN[1] };
  function startGame(state, fresh) { ['hud', 'bar', 'camctl', 'joy', 'queue', 'left'].forEach(i => $(i).classList.remove('hidden')); W.setQuality(state.set && state.set.q !== undefined ? state.set.q : 1); G.begin(state, fresh); ready = true; UI.hud(); G.sfx && fresh && G.sfx('level'); }
  let saved = G.load(); if (saved && !(saved.items && saved.day)) saved = null;
  if (saved) startGame(saved, false); else { const st = G.defState(Object.assign({}, pl)); st.set.q = /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 1 : 2; startGame(st, true); }
  lf && (lf.style.width = '100%');
  requestAnimationFrame(() => setTimeout(() => $('loading').classList.add('hidden'), 450));
  /* klik delegasi */
  document.addEventListener('click', e => { const a = e.target.closest('[data-act]'); if (a) { e.stopPropagation(); UI.act(a.dataset.act, a.dataset.id); return; }
    const o = e.target.closest('[data-open]'); if (o && G.s) { G.sfx('click'); const k = o.dataset.open; if (k === 'build') UI.enterBuild(); else if (k === 'staff') UI.staffPanel(); else if (k === 'expand') UI.expandPanel(); else if (k === 'skill') UI.skillPanel(); else if (k === 'menu') UI.menuPanel(); return; }
    const sp = e.target.closest('[data-spd]'); if (sp) { G.speed = +sp.dataset.spd; UI.hud(); return; }
    const cm = e.target.closest('[data-cam]'); if (cm) { const t = W.camT, k = cm.dataset.cam; if (k === 'rl') t.yaw -= Math.PI / 4; if (k === 'rr') t.yaw += Math.PI / 4; if (k === 'zi') t.dist *= .8; if (k === 'zo') t.dist *= 1.25; if (k === 'foc') { t.tx = G.doc.x; t.tz = G.doc.z; } W.clampCam(); return; }
    if (e.target.id === 'sheetwrap' && !UI.cons && !UI._res && !F.evOpen && G.phase !== 'summary') UI.close(); });
  /* input kamera & ketuk: gerakan dihitung sekali per frame, titik lantai "menempel" di jari */
  const ptr = new Map(); let moved = false, sx = 0, sy = 0, rotMode = false, dm = null, lock = false, g2 = null, p1 = null, vx = 0, vz = 0;
  cv.addEventListener('contextmenu', e => e.preventDefault());
  const unlock = () => { if (typeof AUD !== 'undefined') { AUD.startMusic(); } }; document.addEventListener('pointerdown', unlock, { once: true });
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); vx = vz = 0; g2 = null;
    if (ptr.size === 1) { moved = false; lock = false; sx = e.clientX; sy = e.clientY; p1 = { x: sx, y: sy }; rotMode = e.button === 2 || e.shiftKey; dm = (G.build && ready && !rotMode) ? UI.dragBegin(e.clientX, e.clientY) : null; }
    else { if (dm) { UI.dragEnd(dm); dm = null; } moved = true; lock = true; } });
  cv.addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); if (!p || !ready) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptr.size !== 1 || lock) return;
    if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) > 9) moved = true; if (!moved) return;
    if (dm) { UI.dragMove(dm, e.clientX, e.clientY); return; }
    if (G.build && UI.bp.tab === 'floor') { const c = UI.cellAt(e.clientX, e.clientY); if (c) UI.paint(c); return; }
    if (rotMode) { W.camT.yaw -= dx * .006; W.camT.pitch += dy * .004; W.clampCam(); } });
  const up = e => { if (!ptr.has(e.pointerId)) return; const had = ptr.size; ptr.delete(e.pointerId); g2 = null; if (had === 1 && dm && moved) UI.dragEnd(dm); else if (had === 1 && !moved && !lock && ready && e.type === 'pointerup') UI.tap(e.clientX, e.clientY); if (had === 1) dm = null; if (ptr.size === 0) { p1 = null; if (UI.dirtyFloor) { UI.dirtyFloor = false; W.buildFloors(); G.s.floorMap = W.floorMap; } } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); W.camT.dist *= e.deltaY > 0 ? 1.1 : .9; W.clampCam(); }, { passive: false });
  /* geser camT sehingga titik lantai di layar (x0,y0) pindah ke (x1,y1) */
  const drag = (x0, y0, x1, y1) => { const a = W.groundAt(x0, y0); if (!a) return null; const ax = a.x, az = a.z, b = W.groundAt(x1, y1); if (!b) return null;
    let dx = ax - b.x, dz = az - b.z; const l = Math.hypot(dx, dz); if (l > 4) { dx *= 4 / l; dz *= 4 / l; } return [dx, dz]; };
  const move = d => { if (!d) return; W.camT.tx += d[0]; W.camT.tz += d[1]; W.clampCam(); W.camSnap(); };
  function gesture(dt) {
    if (!ready) return false;
    if (ptr.size >= 2) { const [a, b] = Array.from(ptr.values()), d = Math.hypot(a.x - b.x, a.y - b.y), ang = Math.atan2(b.y - a.y, b.x - a.x), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      if (!g2) { W.camStop(); g2 = { d, a: ang, mx, my, acc: 0, rot: false }; return true; }
      let da = ang - g2.a; if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2;
      if (!g2.rot) { g2.acc += da; if (Math.abs(g2.acc) > .08) g2.rot = true; da = 0; }
      const hold = W.groundAt(g2.mx, g2.my), hx = hold && hold.x, hz = hold && hold.z;
      if (g2.d > 20 && d > 20) W.camT.dist *= g2.d / d;
      if (g2.rot && d > 40) W.camT.yaw += da; /* dunia ikut arah putaran jari */
      W.clampCam(); W.camSnap();
      if (hold) { const n = W.groundAt(mx, my); if (n) move([hx - n.x, hz - n.z]); }
      g2.d = d; g2.a = ang; g2.mx = mx; g2.my = my; return true; }
    if (ptr.size === 1 && moved && !lock && !rotMode && !dm && !(G.build && UI.bp.tab === 'floor')) { const a = ptr.values().next().value;
      if (p1) { if (a.x !== p1.x || a.y !== p1.y) { W.camSnap(); const d = drag(p1.x, p1.y, a.x, a.y); move(d); if (d && dt > 0) { vx = vx * .4 + d[0] / dt * .6; vz = vz * .4 + d[1] / dt * .6; } } else { vx *= .5; vz *= .5; } }
      p1 = { x: a.x, y: a.y }; return true; }
    if (!ptr.size && Math.hypot(vx, vz) > .15) { W.camT.tx += vx * dt; W.camT.tz += vz * dt; W.clampCam(); const k = Math.exp(-7 * dt); vx *= k; vz *= k; }
    return false;
  }
  const sv = () => { if (ready && G.s) G.save(); }; document.addEventListener('visibilitychange', () => { if (document.hidden) sv(); }); addEventListener('pagehide', sv); addEventListener('beforeunload', sv);
  /* loop */
  let last = performance.now(), hudT = 0, saveT = 0;
  function loop(now) { requestAnimationFrame(loop); const rdt = Math.min(.05, (now - last) / 1000); last = now;
    gesture(rdt); W.camUpdate(rdt);
    if (ready) { try { G.update(rdt); } catch (e) { console.error(e); } hudT += rdt; saveT += rdt; if (hudT > .3) { hudT = 0; UI.hud(); W.setTime(Math.min(18.6, G.hour())); } if (saveT > 8) { saveT = 0; G.save(); } W.updateEnv(rdt); W.updateWalls(rdt); }
    if (W.draw) W.draw(); else W.renderer.render(W.scene, W.camera); }
  requestAnimationFrame(loop);
  window.addEventListener('error', e => { console.error(e.message); });
})();
