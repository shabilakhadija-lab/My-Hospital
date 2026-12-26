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
  /* input kamera & ketuk */
  const ptr = new Map(); let moved = false, sx = 0, sy = 0, prev2 = null, rotMode = false, dm = null;
  cv.addEventListener('contextmenu', e => e.preventDefault());
  const unlock = () => { if (typeof AUD !== 'undefined') { AUD.startMusic(); } }; document.addEventListener('pointerdown', unlock, { once: true });
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (ptr.size === 1) { moved = false; sx = e.clientX; sy = e.clientY; rotMode = e.button === 2 || e.shiftKey; dm = (G.build && ready && !rotMode) ? UI.dragBegin(e.clientX, e.clientY) : null; } if (ptr.size === 2) { if (dm) { UI.dragEnd(dm); dm = null; } prev2 = null; moved = true; } });
  cv.addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); if (!p || !ready) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptr.size === 1) { if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) > 9) moved = true; if (!moved) return;
      if (dm) { UI.dragMove(dm, e.clientX, e.clientY); return; }
      if (G.build && UI.bp.tab === 'floor') { const c = UI.cellAt(e.clientX, e.clientY); if (c) UI.paint(c); return; }
      if (rotMode) { W.camT.yaw -= dx * .006; W.camT.pitch += dy * .004; W.clampCam(); } else W.pan(dx, dy); }
    else if (ptr.size === 2) { const a = Array.from(ptr.values()), d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y), ang = Math.atan2(a[1].y - a[0].y, a[1].x - a[0].x), mx = (a[0].x + a[1].x) / 2, my = (a[0].y + a[1].y) / 2;
      if (prev2) { W.camT.dist *= prev2.d / Math.max(d, 1); let da = ang - prev2.a; if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2; W.camT.yaw -= da; W.pan(mx - prev2.mx, my - prev2.my); W.clampCam(); } prev2 = { d, a: ang, mx, my }; } });
  const up = e => { const had = ptr.size; ptr.delete(e.pointerId); if (had === 1 && dm && moved) UI.dragEnd(dm); else if (had === 1 && !moved && ready) UI.tap(e.clientX, e.clientY); if (had === 1) dm = null; if (ptr.size < 2) prev2 = null; if (ptr.size === 0 && UI.dirtyFloor) { UI.dirtyFloor = false; W.buildFloors(); G.s.floorMap = W.floorMap; } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); W.camT.dist *= e.deltaY > 0 ? 1.1 : .9; W.clampCam(); }, { passive: false });
  const sv = () => { if (ready && G.s) G.save(); }; document.addEventListener('visibilitychange', () => { if (document.hidden) sv(); }); addEventListener('pagehide', sv); addEventListener('beforeunload', sv);
  /* loop */
  let last = performance.now(), hudT = 0, saveT = 0;
  function loop(now) { requestAnimationFrame(loop); const rdt = Math.min(.05, (now - last) / 1000); last = now;
    if (ready) { try { G.update(rdt); } catch (e) { console.error(e); } hudT += rdt; saveT += rdt; if (hudT > .3) { hudT = 0; UI.hud(); W.setTime(Math.min(18.6, G.hour())); } if (saveT > 8) { saveT = 0; G.save(); } W.updateEnv(rdt); W.updateWalls(rdt); }
    W.camUpdate(rdt); W.renderer.render(W.scene, W.camera); }
  requestAnimationFrame(loop);
  window.addEventListener('error', e => { console.error(e.message); });
})();
