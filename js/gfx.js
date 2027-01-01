'use strict';
/* ====== GRAFIS: tekstur prosedural, material PBR, geometri membulat ====== */
const GFX = { geo:{}, mats:{}, aniso:4 };
const C = hex => new THREE.Color(hex).convertSRGBToLinear();
GFX.lerpHex = (a, b, t) => { const x = new THREE.Color(a), y = new THREE.Color(b); return '#' + x.lerp(y, t).getHexString(); };

GFX.mat = (hex, o) => {
  o = o || {}; const k = hex + JSON.stringify(o); if (GFX.mats[k]) return GFX.mats[k];
  const p = Object.assign({ color: C(hex), roughness: .6, metalness: 0 }, o);
  return GFX.mats[k] = new THREE.MeshStandardMaterial(p);
};
GFX.canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); return c; };
GFX.tex = (c, rx, ry, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rx) t.repeat.set(rx, ry || rx);
  if (srgb !== false) t.encoding = THREE.sRGBEncoding; t.anisotropy = GFX.aniso; return t; };
GFX.noise = (g, w, h, n, a, dark) => { for (let i = 0; i < n; i++) { const v = Math.random();
  g.fillStyle = (dark ? 'rgba(0,0,0,' : 'rgba(255,255,255,') + (v * a) + ')'; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } };

/* ---- lantai (1 sel = 1 m) ---- */
GFX.floorCanvas = {
  keramik: (g, w, h) => { g.fillStyle = '#c9cfd2'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = 208 + Math.random() * 12; g.fillStyle = `rgb(${v - 4},${v},${v + 2})`; g.fillRect(i * w / 2 + 3, j * h / 2 + 3, w / 2 - 6, h / 2 - 6); }
    GFX.noise(g, w, h, 600, .12, true); GFX.noise(g, w, h, 300, .15, false); },
  kayu: (g, w, h) => { const n = 5, ph = h / n; for (let j = 0; j < n; j++) { const base = [[150,98,58],[165,110,66],[140,90,52],[158,104,62]][(j * 7 + 3) % 4];
      const off = (j * 0.37 % 1) * w; for (let s = 0; s < 2; s++) { const x0 = (off + s * w / 2) % w; const bw = w / 2;
        const sh = Math.random() * 14 - 7; g.fillStyle = `rgb(${base[0] + sh},${base[1] + sh},${base[2] + sh})`; g.fillRect(x0, j * ph + 1, bw - 2, ph - 2);
        if (x0 + bw > w) g.fillRect(x0 - w, j * ph + 1, bw - 2, ph - 2);
        for (let k = 0; k < 7; k++) { g.strokeStyle = `rgba(60,35,15,${.06 + Math.random() * .1})`; g.beginPath(); const yy = j * ph + 3 + Math.random() * (ph - 6); g.moveTo(x0, yy); g.bezierCurveTo(x0 + bw * .3, yy + 2, x0 + bw * .6, yy - 2, x0 + bw - 3, yy + 1); g.stroke(); } }
      g.fillStyle = 'rgba(30,18,8,.55)'; g.fillRect(0, j * ph, w, 1.5); } },
  granit: (g, w, h) => { g.fillStyle = '#585d66'; g.fillRect(0, 0, w, h); GFX.noise(g, w, h, 2500, .28, false); GFX.noise(g, w, h, 1500, .3, true);
    g.fillStyle = 'rgba(20,22,26,.6)'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h); g.fillRect(w / 2 - 1, 0, 2, h); g.fillRect(0, h / 2 - 1, w, 2); },
  vinyl: (g, w, h) => { g.fillStyle = '#86bdb8'; g.fillRect(0, 0, w, h); GFX.noise(g, w, h, 900, .1, true); GFX.noise(g, w, h, 600, .12, false);
    g.fillStyle = 'rgba(40,90,86,.25)'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h); },
  marmer: (g, w, h) => { g.fillStyle = '#eadfca'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { g.strokeStyle = `rgba(150,125,95,${.08 + Math.random() * .12})`; g.lineWidth = .6 + Math.random() * 1.4; g.beginPath(); let x = Math.random() * w, y = 0; g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += (Math.random() - .5) * 70; y += h / 6; g.lineTo(x, y); } g.stroke(); }
    GFX.noise(g, w, h, 500, .1, true); g.fillStyle = 'rgba(120,100,70,.4)'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h); }
};
GFX.floorMats = {};
GFX.floorMat = id => { if (GFX.floorMats[id]) return GFX.floorMats[id];
  const c = GFX.canvas(256, 256, GFX.floorCanvas[id]); const t = GFX.tex(c);
  const rough = { keramik:.28, kayu:.55, granit:.35, vinyl:.5, marmer:.2 }[id];
  return GFX.floorMats[id] = new THREE.MeshStandardMaterial({ map: t, roughness: rough, metalness: 0, bumpMap: GFX.tex(c, 0, 0, false), bumpScale: .6 }); };

/* ---- lingkungan luar ---- */
GFX.grass = () => { const c = GFX.canvas(256, 256, (g, w, h) => { g.fillStyle = '#7d9f6c'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${90 + Math.random() * 40},${128 + Math.random() * 45},${74 + Math.random() * 30},.5)`; g.fillRect(Math.random() * w, Math.random() * h, 1, 3 + Math.random() * 3); } });
  return new THREE.MeshStandardMaterial({ map: GFX.tex(c, 40, 40), roughness: 1 }); };
GFX.asphalt = () => { const c = GFX.canvas(256, 256, (g, w, h) => { g.fillStyle = '#6b6e72'; g.fillRect(0, 0, w, h); GFX.noise(g, w, h, 3000, .14, false); GFX.noise(g, w, h, 2000, .16, true); });
  return new THREE.MeshStandardMaterial({ map: GFX.tex(c, 20, 3), roughness: .92 }); };
GFX.paving = () => { const c = GFX.canvas(128, 128, (g, w, h) => { g.fillStyle = '#b9b2a6'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 175 + Math.random() * 25; g.fillStyle = `rgb(${v},${v - 6},${v - 16})`; g.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); } GFX.noise(g, w, h, 400, .15, true); });
  return new THREE.MeshStandardMaterial({ map: GFX.tex(c, 1, 1), roughness: .9 }); };
GFX.wallTex = hex => { const c = GFX.canvas(128, 128, (g, w, h) => { g.fillStyle = hex; g.fillRect(0, 0, w, h); GFX.noise(g, w, h, 500, .06, true); GFX.noise(g, w, h, 500, .06, false); });
  return GFX.tex(c, 1, 1); };
GFX.facade = (base, win) => { const c = GFX.canvas(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); GFX.noise(g, w, h, 1200, .08, true);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = 16 + i * 60, y = 18 + j * 60; g.fillStyle = '#5b4b3a'; g.fillRect(x - 3, y - 3, 46, 50);
    g.fillStyle = win; g.fillRect(x, y, 40, 44); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x, y, 40, 10); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 19, y, 2, 44); } });
  return new THREE.MeshStandardMaterial({ map: GFX.tex(c, 1, 1), roughness: .85 }); };
GFX.roadMark = () => { const c = GFX.canvas(128, 16, (g, w, h) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, w, h); g.fillStyle = '#e8e2c0'; g.fillRect(0, 4, 70, 8); });
  const t = GFX.tex(c, 40, 1); return new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }); };
GFX.sign = (line1, line2) => { const c = GFX.canvas(512, 160, (g, w, h) => { g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f9d6b'; g.fillRect(0, 0, w, 16); g.fillRect(0, h - 16, w, 16);
  g.fillStyle = '#1f9d6b'; g.fillRect(36, 52, 56, 18 + 38); g.fillRect(18, 71, 92, 20); g.fillStyle = '#fbfbf8'; g.fillRect(48, 64, 32, 32); g.fillRect(40, 72, 48, 16); g.fillStyle = '#1f9d6b'; g.fillRect(56, 56, 16, 48); g.fillRect(40, 72, 48, 16);
  g.fillStyle = '#17463a'; g.font = 'bold 44px Arial'; g.fillText(line1, 130, 82); g.fillStyle = '#4a6a60'; g.font = '28px Arial'; g.fillText(line2, 130, 122); });
  return GFX.tex(c, 1, 1); };
GFX.blob = () => { if (GFX.blobTex) return GFX.blobTex; const c = GFX.canvas(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(.6, 'rgba(0,0,0,.25)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  return GFX.blobTex = GFX.tex(c, 0, 0, false); };

/* ---- geometri ---- */
GFX.rbox = (w, h, d, r) => { r = r === undefined ? .02 : r; r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3);
  const k = `rb${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}_${r}`; if (GFX.geo[k]) return GFX.geo[k];
  const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath();
  const dp = Math.max(d - 2 * r, 1e-4); const g = new THREE.ExtrudeGeometry(s, { depth: dp, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 4, curveSegments: 1 });
  g.translate(0, 0, -dp / 2); return GFX.geo[k] = g; };
GFX.lathe = (pts, seg) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(Math.max(p[0], .0001), p[1])), seg || 16);
GFX.limb = (len, r0, r1, seg) => { const pts = [], hs = 4; for (let i = 0; i <= hs; i++) { const a = i / hs * Math.PI / 2; pts.push([r1 * Math.sin(a), -len + r1 - r1 * Math.cos(a)]); }
  for (let i = 0; i <= hs; i++) { const a = i / hs * Math.PI / 2; pts.push([r0 * Math.cos(a), -r0 + r0 * Math.sin(a)]); } return GFX.lathe(pts, seg || 12); };
GFX.cyl = (rt, rb, h, seg) => { const k = `cy${rt}_${rb}_${h}_${seg}`; return GFX.geo[k] || (GFX.geo[k] = new THREE.CylinderGeometry(rt, rb, h, seg || 20)); };
GFX.sph = (r, ws, hs) => { const k = `sp${r}_${ws}_${hs}`; return GFX.geo[k] || (GFX.geo[k] = new THREE.SphereGeometry(r, ws || 20, hs || 14)); };
GFX.box = (w, h, d) => { const k = `bx${w}_${h}_${d}`; return GFX.geo[k] || (GFX.geo[k] = new THREE.BoxGeometry(w, h, d)); };

/* mesh pembantu */
GFX.mesh = (geo, mat, x, y, z, o) => { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = !(o && o.noCast); m.receiveShadow = !(o && o.noRecv); return m; };

/* peta lingkungan untuk pantulan lembut */
GFX.env = renderer => {
  const s = new THREE.Scene(); const g = new THREE.SphereGeometry(50, 32, 16), cols = []; const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) / 50; const t = THREE.MathUtils.clamp(y * .5 + .5, 0, 1);
    const c = new THREE.Color().setRGB(.45 + .45 * t, .52 + .4 * t, .55 + .45 * t); if (y < 0) c.setRGB(.5, .45, .4); cols.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const l = new THREE.Mesh(new THREE.BoxGeometry(18, 1, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 6, 5.5) })); l.position.set(10, 30, 8); s.add(l);
  const l2 = new THREE.Mesh(new THREE.BoxGeometry(2, 12, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3, 3.2) })); l2.position.set(-35, 8, 0); s.add(l2);
  const pm = new THREE.PMREMGenerator(renderer); const rt = pm.fromScene(s, .02); pm.dispose(); return rt.texture; };
