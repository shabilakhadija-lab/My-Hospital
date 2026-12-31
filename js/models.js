'use strict';
/* ====== MODEL PERABOT 3D (berpusat di tengah jejak, depan = +z) ====== */
const MD = {};
const PM = {
  white: GFX.mat('#f3f4f5', { roughness: .32 }), cream: GFX.mat('#e9e2d3', { roughness: .5 }), wood: GFX.mat('#b27d4e', { roughness: .48 }),
  woodD: GFX.mat('#6d4a2f', { roughness: .5 }), steel: GFX.mat('#cfd3d9', { roughness: .22, metalness: .9 }), dark: GFX.mat('#2b2e33', { roughness: .45 }),
  black: GFX.mat('#15171a', { roughness: .4 }), teal: GFX.mat('#2f9e94', { roughness: .5 }), tealD: GFX.mat('#1e6f68', { roughness: .5 }),
  gray: GFX.mat('#8d949c', { roughness: .85 }), grayD: GFX.mat('#4b5058', { roughness: .8 }), leather: GFX.mat('#3aa89f', { roughness: .38 }),
  glass: GFX.mat('#bfe4ee', { roughness: .05, metalness: .1, transparent: true, opacity: .26, depthWrite: false }),
  red: GFX.mat('#d9433b', { roughness: .5 }), green: GFX.mat('#3c8d4a', { roughness: .8 }), greenL: GFX.mat('#5fae5a', { roughness: .8 }),
  pot: GFX.mat('#e8e3da', { roughness: .4 }), soil: GFX.mat('#3a2a20', { roughness: 1 }), navy: GFX.mat('#26405e', { roughness: .5 }),
  rubber: GFX.mat('#222', { roughness: .9 })
};
{ const serat = (base, line) => GFX.tex(GFX.canvas(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const y = Math.random() * h; g.strokeStyle = line + (.08 + Math.random() * .2) + ')'; g.lineWidth = .5 + Math.random() * 2; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + Math.random() * 8 - 4, w * .7, y + Math.random() * 8 - 4, w, y); g.stroke(); } }), 1.2, 1.2);
  PM.wood.map = serat('#ffffff', 'rgba(70,35,10,'); PM.woodD.map = serat('#ffffff', 'rgba(20,8,0,');
  const kain = GFX.tex(GFX.canvas(128, 128, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); GFX.noise(g, w, h, 2600, .45, true); GFX.noise(g, w, h, 2600, .45, false); }), 3, 3, false);
  [PM.leather, PM.teal].forEach(m => { m.bumpMap = kain; m.bumpScale = .004; }); }
const mk = (g, geo, mat, x, y, z) => { const m = GFX.mesh(geo, mat, x, y, z); g.add(m); return m; };
const rb = (g, w, h, d, r, mat, x, y, z) => mk(g, GFX.rbox(w, h, d, r), mat, x, y, z);
const cy = (g, rt, rbm, h, mat, x, y, z, seg) => mk(g, GFX.cyl(rt, rbm, h, seg), mat, x, y, z);
MD.screenCache = {};
MD.screen = kind => { if (MD.screenCache[kind]) return MD.screenCache[kind];
  const c = GFX.canvas(128, 80, (g, w, h) => { g.fillStyle = kind === 'ecg' ? '#06140f' : kind === 'tv' ? '#16314f' : '#eaf4fb'; g.fillRect(0, 0, w, h);
    if (kind === 'ecg') { g.strokeStyle = '#3dff9a'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 40); for (let x = 0; x < w; x += 32) { g.lineTo(x + 8, 40); g.lineTo(x + 12, 20); g.lineTo(x + 16, 56); g.lineTo(x + 20, 40); g.lineTo(x + 32, 40); } g.stroke(); }
    else if (kind === 'tv') { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#3a8fd8'); gr.addColorStop(1, '#46c19a'); g.fillStyle = gr; g.fillRect(8, 8, w - 16, h - 16); g.fillStyle = 'rgba(255,255,255,.9)'; g.font = 'bold 15px Arial'; g.fillText('Hidup Sehat', 22, 44); }
    else { g.fillStyle = '#2f9e94'; g.fillRect(0, 0, w, 12); g.fillStyle = '#c7d7e2'; for (let i = 0; i < 5; i++) g.fillRect(8, 20 + i * 11, 40 + Math.random() * 60, 6); g.fillStyle = '#6aa5d8'; g.fillRect(84, 24, 34, 28); } });
  const t = GFX.tex(c, 0, 0); return MD.screenCache[kind] = new THREE.MeshBasicMaterial({ map: t }); };
MD.monitor = (g, x, y, z, ry, kind) => { const m = new THREE.Group(); m.position.set(x, y, z); m.rotation.y = ry || 0; g.add(m);
  rb(m, .5, .32, .03, .01, PM.black, 0, .27, 0); const s = mk(m, GFX.box(.46, .28, .004), MD.screen(kind || 'ui'), 0, .27, .018); s.castShadow = false;
  cy(m, .018, .02, .1, PM.dark, 0, .06, 0, 10); cy(m, .09, .1, .015, PM.dark, 0, .008, 0, 14); return m; };
MD.keyboard = (g, x, y, z, ry) => { const k = rb(g, .34, .015, .12, .005, PM.dark, x, y, z); k.rotation.y = ry || 0; return k; };
MD.officeChair = (g, x, z, ry, mat) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c);
  rb(c, .5, .08, .48, .03, mat, 0, .5, 0); rb(c, .46, .5, .07, .03, mat, 0, .82, -.22).rotation.x = -.1;
  cy(c, .025, .025, .3, PM.steel, 0, .31, 0, 10); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const leg = rb(c, .05, .03, .27, .01, PM.dark, Math.sin(a) * .13, .1, Math.cos(a) * .13); leg.rotation.y = a; cy(c, .028, .028, .03, PM.black, Math.sin(a) * .26, .045, Math.cos(a) * .26, 8); }
  rb(c, .04, .03, .3, .01, PM.dark, -.27, .66, -.02); rb(c, .04, .03, .3, .01, PM.dark, .27, .66, -.02); return c; };
MD.plainChair = (g, x, z, ry, mat) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c);
  rb(c, .46, .06, .44, .025, mat, 0, .45, 0); rb(c, .44, .38, .05, .025, mat, 0, .72, -.2).rotation.x = -.08;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(p => cy(c, .014, .014, .44, PM.steel, p[0] * .19, .22, p[1] * .18, 8)); return c; };
MD.plantGeo = (g, x, y, z, s) => { const lm = [PM.green, PM.greenL]; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + Math.random() * .5, r = .1 + Math.random() * .09;
    const l = mk(g, GFX.sph(.1, 10, 8), lm[i % 2], x + Math.sin(a) * r * s, y + (.12 + Math.random() * .22) * s, z + Math.cos(a) * r * s); l.scale.set(.45 * s, 1.5 * s, .22 * s); l.rotation.set(Math.cos(a) * .55, a, -Math.sin(a) * .5); } };
MD.blob = (g, w, d) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w + .35, d + .35), new THREE.MeshBasicMaterial({ map: GFX.blob(), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .012; m.renderOrder = 1; g.add(m); };

MD.build = (it) => { const g = new THREE.Group(); const fn = MD[it.b]; if (fn) fn(g, it); if (!it.flat && it.b !== 'wall' && it.b !== 'door') MD.blob(g, it.w, it.d); return g; };

MD.regDesk = g => {
  rb(g, 1.9, 1.0, .62, .03, PM.white, 0, .5, .05); rb(g, 1.9, .62, .06, .02, PM.teal, 0, .52, .38);
  rb(g, 2.0, .05, .82, .02, PM.wood, 0, 1.02, .02); rb(g, 2.0, .09, .18, .02, PM.white, 0, 1.1, .33);
  rb(g, .7, .7, .5, .03, PM.white, .55, .45, -.32);
  MD.monitor(g, .5, 1.04, -.12, Math.PI, 'ui'); MD.keyboard(g, .5, 1.06, .12, 0);
  rb(g, .12, .05, .14, .015, PM.dark, -.5, 1.07, .0); rb(g, .1, .04, .1, .01, PM.red, -.2, 1.07, .1);
  cy(g, .04, .035, .09, PM.steel, -.78, 1.09, -.1, 10); const bell = mk(g, GFX.sph(.045, 12, 8), PM.steel, -.3, 1.075, .28); bell.scale.y = .6;
  const pot = cy(g, .05, .04, .09, PM.pot, -.75, 1.095, .2, 12); MD.plantGeo(g, -.75, 1.13, .2, .55);
  rb(g, .16, .22, .015, .005, PM.white, .1, 1.17, .3); };
MD.docDesk = g => {
  rb(g, 1.7, .05, .82, .02, PM.wood, 0, .75, 0); rb(g, .5, .7, .72, .02, PM.white, -.6, .38, 0); rb(g, .5, .7, .72, .02, PM.white, .6, .38, 0); rb(g, 1.1, .36, .03, .01, PM.woodD, 0, .5, -.36);
  [-.6, .6].forEach(x => [.55, .37, .19].forEach(y => { rb(g, .4, .02, .02, .008, PM.steel, x, y, .37); }));
  MD.monitor(g, .1, .775, -.14, Math.PI, 'ui'); MD.keyboard(g, .1, .785, -.3, Math.PI);
  rb(g, .22, .012, .3, .004, PM.cream, -.35, .78, .1); rb(g, .02, .02, .2, .008, PM.navy, -.5, .8, .1);
  const st = new THREE.Group(); st.position.set(.55, .78, .15); g.add(st); const sm = PM.dark; const tor = mk(st, new THREE.TorusGeometry(.06, .006, 8, 18), sm, 0, .008, 0); tor.rotation.x = Math.PI / 2; mk(st, GFX.cyl(.02, .02, .012, 12), PM.steel, .07, .01, 0);
  cy(g, .07, .08, .015, PM.dark, .7, .78, -.15, 14); cy(g, .008, .008, .28, PM.dark, .7, .93, -.15, 6); const sh = cy(g, .08, .12, .1, PM.teal, .7, 1.1, -.15, 16);
  rb(g, .3, .03, .06, .01, PM.woodD, -.3, .8, -.28); MD.officeChair(g, -.5, -1.05, 0, PM.tealD); MD.plainChair(g, -.5, 1.0, Math.PI, PM.teal);
  rb(g, .8, 1.5, .42, .03, PM.white, .5, .75, -1.15); rb(g, .74, .6, .02, .01, PM.glass, .5, 1.1, -.93); [.5, .95, 1.3].forEach(y => rb(g, .72, .02, .36, .005, PM.cream, .5, y, -1.15));
  [0, 1, 2].forEach(i => rb(g, .18, .26, .22, .01, [PM.teal, PM.red, PM.navy][i], .3 + i * .2, 1.1, -1.15)); cy(g, .22, .26, .34, PM.gray, .5, .17, 1.15, 14); cy(g, .22, .22, .04, PM.teal, .5, .36, 1.15, 14); };
MD.examBed = g => {
  [[-.34, -.8], [.34, -.8], [-.34, .8], [.34, .8]].forEach(p => { cy(g, .03, .03, .5, PM.steel, p[0], .27, p[1], 8); cy(g, .035, .035, .04, PM.black, p[0], .02, p[1], 8); });
  rb(g, .76, .06, 1.76, .02, PM.steel, 0, .52, 0); rb(g, .74, .13, 1.7, .05, PM.leather, 0, .62, 0);
  const hd = rb(g, .74, .13, .6, .05, PM.leather, 0, .72, -.65); hd.rotation.x = -.25; hd.position.y = .7;
  rb(g, .34, .1, .24, .04, PM.white, 0, .84, -.78); cy(g, .05, .05, .76, PM.white, 0, .78, -.88, 14).rotation.z = Math.PI / 2;
  rb(g, .72, .02, .6, .01, PM.cream, 0, .7, .45); cy(g, .02, .02, .5, PM.steel, .42, .6, .3, 8).rotation.x = Math.PI / 2; rb(g, .03, .03, 1.4, .01, PM.steel, -.4, .45, 0); rb(g, .03, .03, 1.4, .01, PM.steel, .4, .45, 0); };
MD.pharmacy = g => {
  rb(g, 1.9, 1.9, .34, .02, PM.white, 0, .95, -.82); rb(g, 1.84, .02, .36, .005, PM.steel, 0, 1.9, -.82);
  const cols = ['#e56b6f', '#6aa5d8', '#e9c46a', '#2a9d8f', '#f4a261', '#9d8cc0', '#ffffff'];
  for (let r = 0; r < 5; r++) { rb(g, 1.8, .025, .34, .005, PM.cream, 0, .32 + r * .32, -.82); for (let i = 0; i < 9; i++) { const h = .14 + Math.random() * .1; rb(g, .13, h, .2, .01, GFX.mat(cols[(i + r * 3) % 7], { roughness: .5 }), -.8 + i * .2, .335 + r * .32 + h / 2, -.76); } }
  rb(g, 1.9, 1.0, .5, .03, PM.white, 0, .5, .45); rb(g, 1.9, .55, .06, .02, PM.red, 0, .5, .72); rb(g, 1.98, .05, .72, .02, PM.wood, 0, 1.02, .46);
  rb(g, .8, .5, .02, .01, PM.glass, 0, 1.3, .8); MD.monitor(g, -.5, 1.04, .25, Math.PI, 'ui'); rb(g, .36, .16, .22, .02, PM.white, .45, 1.13, .5);
  const cr = rb(g, .16, .05, .02, .01, PM.red, .45, 1.2, .62); rb(g, .06, .16, .02, .005, PM.red, .45, 1.2, .62); };
MD.lab = g => {
  rb(g, 2.9, .9, .64, .03, PM.white, 0, .45, 0); rb(g, 3.0, .05, .76, .015, GFX.mat('#2b3138', { roughness: .3 }), 0, .92, 0);
  rb(g, .02, .02, .5, .005, PM.steel, 0, .5, .33);
  const mic = new THREE.Group(); mic.position.set(-.9, .95, .0); g.add(mic); rb(mic, .2, .04, .24, .01, PM.white, 0, .02, 0); rb(mic, .06, .32, .06, .02, PM.white, 0, .2, -.07); const tu = cy(mic, .03, .03, .22, PM.dark, 0, .3, .02, 10); tu.rotation.x = .5; cy(mic, .03, .03, .06, PM.steel, 0, .22, .1, 10);
  const ce = new THREE.Group(); ce.position.set(-.2, .95, -.05); g.add(ce); cy(ce, .16, .17, .16, PM.white, 0, .08, 0, 20); cy(ce, .15, .15, .02, PM.steel, 0, .17, 0, 20);
  rb(g, .5, .28, .36, .03, PM.white, .55, 1.09, -.05); const sc = mk(g, GFX.box(.28, .16, .004), MD.screen('ecg'), .55, 1.12, .131); sc.castShadow = false;
  for (let i = 0; i < 6; i++) cy(g, .012, .012, .1, i % 2 ? PM.red : PM.glass, 1.05 + i * .04, .98, .1, 6); rb(g, .3, .03, .1, .01, PM.wood, 1.14, .945, .1);
  rb(g, .4, .2, .3, .02, PM.teal, -1.2, 1.05, -.1); cy(g, .02, .02, .5, PM.steel, 1.35, 1.2, -.25, 8); cy(g, .1, .1, .02, PM.steel, 1.35, .95, -.25, 12); };
MD.minor = g => { rb(g, .7, .04, .5, .012, PM.steel, 0, .78, 0); [[-.3, -.2], [.3, -.2], [-.3, .2], [.3, .2]].forEach(p => cy(g, .02, .02, .76, PM.steel, p[0], .38, p[1], 8)); cy(g, .035, .035, .03, PM.black, -.3, .02, -.2, 8);
  rb(g, .7, .03, .5, .01, PM.steel, 0, .25, 0); rb(g, .45, .01, .3, .005, GFX.mat('#7fd0c3', { roughness: .6 }), 0, .805, 0);
  [-.15, -.05, .05, .15].forEach((x, i) => rb(g, .02, .01, .18 + i * .01, .004, PM.steel, x, .815, 0)); rb(g, .14, .05, .1, .01, PM.red, .27, .83, .12); };
MD.ekg = g => { cy(g, .24, .26, .05, PM.black, 0, .03, 0, 16); cy(g, .03, .03, .85, PM.steel, 0, .46, 0, 10);
  rb(g, .56, .1, .4, .03, PM.white, 0, .94, 0).rotation.x = -.12; rb(g, .52, .32, .05, .02, PM.dark, 0, 1.14, -.1).rotation.x = -.1;
  const s = mk(g, GFX.box(.44, .24, .004), MD.screen('ecg'), 0, 1.14, -.07); s.rotation.x = -.1; s.castShadow = false;
  const w = new THREE.TorusGeometry(.18, .008, 6, 16, Math.PI * 1.4); mk(g, w, PM.black, .2, .6, .1).rotation.set(.3, .4, 0); mk(g, new THREE.TorusGeometry(.14, .008, 6, 16, Math.PI * 1.2), PM.red, -.2, .55, .12).rotation.set(.2, -.5, 0); };
MD.xray = g => { rb(g, 1.9, .04, 1.9, .01, GFX.mat('#d4d9de', { roughness: .4 }), 0, .02, 0);
  rb(g, .22, 2.1, .22, .03, PM.white, -.7, 1.07, -.6); rb(g, .16, .16, 1.0, .03, PM.white, -.7, 2.0, -.15); const tube = rb(g, .4, .34, .42, .06, PM.white, -.7, 1.75, .3); cy(g, .1, .12, .12, PM.dark, -.7, 1.52, .3, 16);
  rb(g, .1, .1, .1, .02, PM.red, -.5, 1.9, .3); rb(g, .9, 1.9, .06, .01, PM.white, .55, .95, -.3); rb(g, .62, .88, .07, .01, PM.dark, .55, 1.1, -.25); rb(g, .5, .6, .02, .005, PM.glass, .55, 1.2, -.2);
  rb(g, 1.0, 1.8, .06, .01, GFX.mat('#a9d6a5', { roughness: .1, transparent: true, opacity: .45, depthWrite: false }), .5, .95, .75); rb(g, 1.08, .06, .1, .01, PM.steel, .5, .03, .75); rb(g, 1.08, .06, .1, .01, PM.steel, .5, 1.88, .75); rb(g, .5, .5, .4, .04, PM.white, .9, .25, .2); };
MD.chair = g => { MD.plainChair(g, 0, 0, 0, PM.leather); };
MD.bench = g => { rb(g, 1.9, .04, .5, .02, PM.steel, 0, .38, 0); rb(g, 1.9, .03, .05, .01, PM.steel, 0, .68, -.22).rotation.x = -.05;
  [-.5, .5].forEach(x => { rb(g, .86, .1, .46, .04, PM.leather, x, .45, .0); rb(g, .84, .34, .08, .04, PM.leather, x, .66, -.2).rotation.x = -.1; });
  [-.9, 0, .9].forEach(x => cy(g, .022, .022, .38, PM.steel, x, .19, 0, 8)); cy(g, .02, .02, 1.9, PM.steel, 0, .17, .0, 8).rotation.z = Math.PI / 2; };
MD.sofa = g => { const m = GFX.mat('#6b7f8c', { roughness: .9 }), m2 = GFX.mat('#7e93a0', { roughness: .9 });
  rb(g, 1.9, .26, .86, .08, PM.woodD, 0, .17, 0); rb(g, 1.9, .5, .22, .09, m, 0, .6, -.34); [-.5, .5].forEach(x => { rb(g, .86, .2, .66, .08, m2, x, .38, .08); rb(g, .8, .44, .18, .08, m2, x, .62, -.2).rotation.x = -.12; });
  [-.95, .95].forEach(x => rb(g, .16, .5, .86, .07, m, x, .42, 0)); [[-.8, .85], [.8, -.5]].forEach((p, i) => { const c = rb(g, .3, .3, .09, .04, i ? PM.red : PM.teal, p[0] * .5, .62, .02); c.rotation.set(-.2, i ? .3 : -.3, .1); }); };
MD.tv = g => { rb(g, 1.9, .55, .46, .03, PM.woodD, 0, .28, 0); rb(g, 1.84, .02, .5, .01, PM.wood, 0, .56, 0); rb(g, 1.1, .64, .05, .02, PM.black, 0, 1.0, 0);
  const s = mk(g, GFX.box(1.02, .56, .004), MD.screen('tv'), 0, 1.0, .028); s.castShadow = false; cy(g, .02, .02, .18, PM.dark, 0, .66, 0, 8);
  rb(g, .4, .06, .04, .01, PM.dark, .6, .6, .13); rb(g, .14, .3, .14, .02, PM.cream, -.78, .73, .1); MD.plantGeo(g, -.78, .88, .1, .5); };
MD.water = g => { rb(g, .36, 1.0, .36, .04, PM.white, 0, .5, 0); rb(g, .3, .08, .02, .01, PM.steel, 0, .78, .19); rb(g, .06, .06, .06, .01, PM.red, -.07, .84, .19); rb(g, .06, .06, .06, .01, GFX.mat('#3a8fd8', {}), .07, .84, .19);
  const b = cy(g, .13, .13, .4, GFX.mat('#7ec8ee', { roughness: .1, transparent: true, opacity: .55, depthWrite: false }), 0, 1.2, 0, 18); cy(g, .05, .1, .06, GFX.mat('#7ec8ee', { roughness: .1, transparent: true, opacity: .55 }), 0, 1.43, 0, 14); };
MD.plant = g => { const p = new THREE.Mesh(GFX.lathe([[.001,0],[.1,0],[.14,.12],[.16,.26],[.14,.28]], 16), PM.pot); p.castShadow = true; g.add(p); cy(g, .13, .13, .02, PM.soil, 0, .26, 0, 14); MD.plantGeo(g, 0, .28, 0, 1.2); };
MD.plantBig = g => { const p = new THREE.Mesh(GFX.lathe([[.001,0],[.14,0],[.2,.18],[.23,.4],[.2,.43]], 18), GFX.mat('#d7cfc2', { roughness: .4 })); p.castShadow = true; g.add(p); cy(g, .18, .18, .02, PM.soil, 0, .4, 0, 14);
  const tr = cy(g, .03, .05, .9, PM.woodD, 0, .85, 0, 8); const lm = [PM.green, PM.greenL]; for (let i = 0; i < 16; i++) { const a = i * 2.4, h = 1.0 + (i % 5) * .17, r = .12 + (i % 3) * .1; const l = mk(g, GFX.sph(.17, 12, 10), lm[i % 2], Math.sin(a) * r, h, Math.cos(a) * r); l.scale.set(1.2, .9, 1.1); } };
MD.aquarium = g => { rb(g, 1.9, .6, .44, .03, PM.woodD, 0, .3, 0); rb(g, 1.84, .5, .38, .01, GFX.mat('#2b7fb5', { roughness: .1, transparent: true, opacity: .5, depthWrite: false }), 0, .87, 0); rb(g, 1.9, .5, .4, .01, PM.glass, 0, .87, 0);
  rb(g, 1.9, .04, .44, .01, PM.dark, 0, 1.14, 0); rb(g, 1.7, .05, .3, .02, GFX.mat('#d9c9a0', { roughness: 1 }), 0, .64, 0); const fc = ['#ff8a3d', '#ffd23d', '#4dd0e1', '#ff5d8f'];
  for (let i = 0; i < 6; i++) { const f = mk(g, GFX.sph(.045, 10, 8), GFX.mat(fc[i % 4], { roughness: .4, emissive: C(fc[i % 4]), emissiveIntensity: .2 }), -.7 + i * .28, .78 + (i % 3) * .1, -.05 + (i % 2) * .1); f.scale.set(1.8, 1, .6); mk(g, GFX.sph(.03, 8, 6), GFX.mat(fc[i % 4], {}), f.position.x - (i % 2 ? .08 : -.08), f.position.y, f.position.z).scale.set(.3, 1.1, .3); }
  MD.plantGeo(g, -.6, .66, -.1, .8); MD.plantGeo(g, .65, .66, -.1, .7); const rk = mk(g, GFX.sph(.12, 8, 6), PM.gray, .1, .68, -.05); rk.scale.set(1.4, .8, 1); };
MD.rug = g => { const w = 2.6, d = 1.6; const c = GFX.canvas(256, 160, (cx, W, H) => { cx.fillStyle = '#7d4f50'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#e8d8bd'; cx.fillRect(10, 10, W - 20, H - 20); cx.fillStyle = '#4f7a86'; cx.fillRect(22, 22, W - 44, H - 44);
  cx.strokeStyle = '#e8d8bd'; cx.lineWidth = 3; for (let i = 0; i < 5; i++) { cx.beginPath(); cx.arc(W / 2, H / 2, 14 + i * 12, 0, 7); cx.stroke(); } GFX.noise(cx, W, H, 1200, .15, true); });
  const m = new THREE.Mesh(GFX.rbox(w, .02, d, .008), new THREE.MeshStandardMaterial({ map: GFX.tex(c, 0, 0), roughness: 1 })); m.position.y = .012; m.receiveShadow = true; g.add(m); };
MD.lamp = g => { cy(g, .13, .15, .03, PM.dark, 0, .015, 0, 16); cy(g, .015, .015, 1.5, PM.dark, 0, .78, 0, 8);
  const s = mk(g, new THREE.CylinderGeometry(.13, .2, .26, 18, 1, true), GFX.mat('#fff0cf', { roughness: .8, emissive: C('#ffcf7a'), emissiveIntensity: .75, side: THREE.DoubleSide }), 0, 1.58, 0); s.castShadow = false; };
MD.shelf = g => { rb(g, 1.9, 1.7, .34, .02, PM.white, 0, .85, 0); for (let r = 0; r < 5; r++) { rb(g, 1.8, .025, .34, .005, PM.cream, 0, .1 + r * .38, .02); let x = -.82; while (x < .8) { const w = .04 + Math.random() * .05, h = .22 + Math.random() * .1;
    rb(g, w, h, .22, .006, GFX.mat(D.pick(['#c0504d', '#4f81bd', '#6aa84f', '#e69138', '#8e7cc3', '#f1c232', '#3d85c6']), { roughness: .7 }), x + w / 2, .11 + r * .38 + h / 2, .03); x += w + .005; } } };
MD.cabinet = g => { rb(g, .84, 1.5, .42, .02, PM.white, 0, .75, 0); rb(g, .76, 1.1, .02, .008, PM.glass, 0, .98, .22); [.45, .85, 1.2].forEach((y, i) => { rb(g, .76, .02, .38, .005, PM.cream, 0, y, 0); for (let k = 0; k < 3; k++) rb(g, .16, .18, .2, .01, GFX.mat(D.pick(['#e56b6f', '#6aa5d8', '#e9c46a', '#fff']), { roughness: .6 }), -.25 + k * .25, y + .11, 0); });
  rb(g, .76, .36, .02, .008, PM.teal, 0, .26, .22); rb(g, .03, .14, .02, .005, PM.steel, .28, .98, .24); };
MD.bin = g => { cy(g, .16, .13, .42, GFX.mat('#9aa3ab', { roughness: .4, metalness: .6 }), 0, .21, 0, 16); cy(g, .17, .17, .03, PM.dark, 0, .43, 0, 16); };
MD.wall = g => { rb(g, .98, 1.0, .16, .01, PM.white, 0, .5, 0); rb(g, .98, .8, .03, .005, PM.glass, 0, 1.4, 0); };
MD.door = g => { rb(g, .08, 2.1, .16, .01, PM.white, -.46, 1.05, 0); rb(g, .08, 2.1, .16, .01, PM.white, .46, 1.05, 0); rb(g, 1.0, .08, .16, .01, PM.white, 0, 2.14, 0); rb(g, .8, 1.95, .04, .01, PM.wood, 0, 1.0, 0); };
