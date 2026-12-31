'use strict';
/* ====== SUASANA KAMPUNG: warna cahaya & dinding (bangunan luar ada di real.js) ====== */
(function () {
/* cahaya sore hangat, dinding krem, kusen kayu */
const init = W.init;
W.init = function (cv) { init.call(this, cv); this.trimMat = this.trimMat.clone(); this.trimMat.color.copy(C('#8a5530')); this.extMat.color.copy(C('#f0dfa8')); this.buildPlot(); this.sun.color.set('#ffe6bd'); };
const st = W.setTime;
W.setTime = function (h) { st.call(this, h); if (h >= 5.8 && h <= 18.8) { this.sun.color.lerp(new THREE.Color('#ffd9a0'), .35); this.sun.intensity *= .74; this.hemi.intensity *= .62; this.renderer.toneMappingExposure = .8; } };
const bw = W.buildWalls;
W.buildWalls = function () { bw.call(this); const c = this.walls && this.walls.canopy; if (c && c.parent) c.parent.remove(c); };
})();
