/* =========================================================
   V2 —— 卷二（积分）各章共用的小工具
   ---------------------------------------------------------
   数值：simpson、bellArea、erf、Phi、lgamma、gamma、binomPMF、binomRange
   三维：cam（正交投影相机）、line3、poly3、dot3、revolveX（绕 x 轴的旋转面）、
         revolveZ（绕竖直轴的旋转面，如钟形山 z = e^{-r²}）、surface（z = f(x, y) 的网格）
   三维约定：x 向右、y 向纸里、z 向上；相机 yaw 绕 z 轴转，pitch 是俯视角（0 侧视，π/2 正上方）。
   所有三维函数都画在一个 Plot 的画布上（像素坐标），颜色取 Theme.c（画板配色）。
   ========================================================= */
(function () {
  'use strict';
  const V2 = window.V2 = {};

  /* ---------- 数值 ---------- */
  V2.bell = x => Math.exp(-x * x);
  V2.SQRTPI = Math.sqrt(Math.PI);
  /** 辛普森法求 ∫_a^b f（n 取偶数） */
  V2.simpson = function (f, a, b, n = 400) {
    if (a === b) return 0;
    n = Math.max(2, n + (n % 2));
    const h = (b - a) / n;
    let s = f(a) + f(b);
    for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
    return s * h / 3;
  };
  /** erf(x) = 2/√π ∫_0^x e^{-t²} dt：|x| < 3 用级数，更大时用连分式式的渐近 */
  V2.erf = function (x) {
    const s = Math.sign(x), a = Math.abs(x);
    if (a < 3) {
      let sum = 0, term = a, n = 0;
      while (Math.abs(term) > 1e-17 * Math.max(1, Math.abs(sum)) && n < 300) { sum += term / (2 * n + 1); n++; term *= -a * a / n; }
      return s * 2 / V2.SQRTPI * sum;
    }
    // erfc 的连分式（Lentz），a ≥ 3 时很快收敛
    let f = a, C = a, D = 0;
    for (let k = 1; k < 60; k++) {
      const an = k / 2;
      D = a + an * D; D = D === 0 ? 1e-300 : 1 / D;
      C = a + an / C; if (C === 0) C = 1e-300;
      const delta = C * D; f *= delta;
      if (Math.abs(delta - 1) < 1e-16) break;
    }
    const erfc = Math.exp(-a * a) / V2.SQRTPI / f;
    return s * (1 - erfc);
  };
  /** ∫_a^b e^{-x²} dx（精确到 1e-12 左右） */
  V2.bellArea = (a, b) => V2.SQRTPI / 2 * (V2.erf(b) - V2.erf(a));
  /** 标准正态分布函数 Φ(z) */
  V2.Phi = z => 0.5 * (1 + V2.erf(z / Math.SQRT2));
  /** 标准正态密度 */
  V2.phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  /** ln Γ(x)（Lanczos，x > 0） */
  V2.lgamma = function (x) {
    const g = 7, C = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
      -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - V2.lgamma(1 - x);
    x -= 1;
    let a = C[0];
    const t = x + g + 0.5;
    for (let i = 1; i < 9; i++) a += C[i] / (x + i);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  };
  V2.gamma = x => (x > 0 ? Math.exp(V2.lgamma(x)) : Math.PI / (Math.sin(Math.PI * x) * Math.exp(V2.lgamma(1 - x))));
  /** 二项分布 P(X = k)，n 次、每次概率 p（对数空间里算，n 很大也不溢出） */
  V2.binomPMF = function (n, k, p = 0.5) {
    if (k < 0 || k > n) return 0;
    const lc = V2.lgamma(n + 1) - V2.lgamma(k + 1) - V2.lgamma(n - k + 1);
    return Math.exp(lc + k * Math.log(p) + (n - k) * Math.log(1 - p));
  };
  /** P(lo ≤ X ≤ hi) */
  V2.binomRange = function (n, lo, hi, p = 0.5) {
    let s = 0;
    for (let k = Math.max(0, Math.ceil(lo)); k <= Math.min(n, Math.floor(hi)); k++) s += V2.binomPMF(n, k, p);
    return s;
  };

  /* ---------- 三维 ---------- */
  /**
   * 正交投影相机。o: { yaw, pitch, scale（每单位多少像素）, cx, cy（画布上的原点，像素）}
   * 返回 { P(x, y, z) → [px, py, depth], o }；depth 越大越靠近观者。
   */
  V2.cam = function (o = {}) {
    const yaw = o.yaw != null ? o.yaw : -0.6, pitch = o.pitch != null ? o.pitch : 0.42;
    const cy0 = Math.cos(yaw), sy0 = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const sc = o.scale || 80, cx = o.cx || 0, cy = o.cy || 0, zs = o.zs || 1;   // zs：竖直方向的放大倍数（矮山看得清些）
    return {
      o: { yaw, pitch, scale: sc, cx, cy, zs },
      P(x, y, z) {
        const xr = x * cy0 - y * sy0, yr = x * sy0 + y * cy0;
        const v = z * zs * cp + yr * sp;          // 屏幕"上"
        const d = -yr * cp + z * zs * sp;         // 朝向观者
        return [cx + xr * sc, cy - v * sc, d];
      },
    };
  };
  const C = () => Theme.c;
  /** 三维折线；o 同 Plot 的线条参数（color、width、alpha、dash） */
  V2.line3 = function (p, cam, pts, o = {}) {
    if (pts.length < 2) return;
    const c = p.ctx;
    c.beginPath();
    pts.forEach((q, i) => { const [x, y] = cam.P(q[0], q[1], q[2]); if (i) c.lineTo(x, y); else c.moveTo(x, y); });
    if (o.close) c.closePath();
    p._stroke(o, C().blue, o.width || 1.4);
  };
  /** 三维多边形填充（可描边） */
  V2.poly3 = function (p, cam, pts, o = {}) {
    if (pts.length < 3) return;
    const c = p.ctx;
    c.beginPath();
    pts.forEach((q, i) => { const [x, y] = cam.P(q[0], q[1], q[2]); if (i) c.lineTo(x, y); else c.moveTo(x, y); });
    c.closePath();
    if (o.fill) { c.globalAlpha = (o.fillAlpha != null ? o.fillAlpha : 0.25) * p.ga; c.fillStyle = o.fill; c.fill(); c.globalAlpha = 1; }
    if (o.color) p._stroke(o, o.color, o.width || 1.2);
  };
  V2.dot3 = function (p, cam, x, y, z, o = {}) {
    const [px, py] = cam.P(x, y, z);
    return p.dot(p.ix(px), p.iy(py), o);
  };
  /**
   * 绕 x 轴的旋转面：截面半径 r(x)，x ∈ [a, b]。
   * o: { rings（几圈截面圆）, spokes（几条母线）, color, alpha, width, fill（截面圆盘填充色）, back（背面的透明度系数）}
   */
  V2.revolveX = function (p, cam, r, a, b, o = {}) {
    const rings = o.rings != null ? o.rings : 14, spokes = o.spokes != null ? o.spokes : 16, N = 72;
    const col = o.color || C().blue, al = o.alpha != null ? o.alpha : 0.9, back = o.back != null ? o.back : 0.35;
    // 截面圆：按深度分成前后两半，背面暗一些
    for (let i = 0; i <= rings; i++) {
      const x = a + (b - a) * i / rings, R = r(x);
      if (!(R > 0)) continue;
      const pts = [];
      for (let k = 0; k <= N; k++) { const th = k / N * Math.PI * 2; pts.push([x, R * Math.cos(th), R * Math.sin(th)]); }
      if (o.fill) V2.poly3(p, cam, pts, { fill: o.fill, fillAlpha: o.fillAlpha != null ? o.fillAlpha : 0.06 });
      strokeByDepth(p, cam, pts, col, al, back, o.width || 1, q => cam.P(q[0], 0, 0)[2]);
    }
    // 母线
    for (let k = 0; k < spokes; k++) {
      const th = k / spokes * Math.PI * 2, pts = [];
      for (let i = 0; i <= 80; i++) { const x = a + (b - a) * i / 80, R = r(x); pts.push([x, R * Math.cos(th), R * Math.sin(th)]); }
      strokeByDepth(p, cam, pts, col, al * 0.8, back, o.width || 1, q => cam.P(q[0], 0, 0)[2]);
    }
  };
  /**
   * 绕竖直轴（z 轴）的旋转面 z = h(ρ)，ρ ∈ [0, R]，例如钟形山 h = e^{-ρ²}。
   * o: { rings, spokes, color, alpha, width, back, rFrom（从多大的半径开始画）}
   */
  V2.revolveZ = function (p, cam, h, R, o = {}) {
    const rings = o.rings != null ? o.rings : 12, spokes = o.spokes != null ? o.spokes : 24, N = 96;
    const col = o.color || C().blue, al = o.alpha != null ? o.alpha : 0.9, back = o.back != null ? o.back : 0.3;
    const r0 = o.rFrom || 0;
    for (let i = 1; i <= rings; i++) {
      const rho = r0 + (R - r0) * i / rings, z = h(rho), pts = [];
      for (let k = 0; k <= N; k++) { const th = k / N * Math.PI * 2; pts.push([rho * Math.cos(th), rho * Math.sin(th), z]); }
      strokeByDepth(p, cam, pts, col, al, back, o.width || 1, q => cam.P(0, 0, q[2])[2]);
    }
    for (let k = 0; k < spokes; k++) {
      const th = k / spokes * Math.PI * 2, pts = [];
      for (let i = 0; i <= 60; i++) { const rho = r0 + (R - r0) * i / 60; pts.push([rho * Math.cos(th), rho * Math.sin(th), h(rho)]); }
      strokeByDepth(p, cam, pts, col, al * 0.75, back, o.width || 1, q => cam.P(0, 0, q[2])[2]);
    }
  };
  /**
   * z = f(x, y) 的网格面，x ∈ [x0, x1]，y ∈ [y0, y1]。o: { nx, ny, color, alpha, width, back }
   */
  V2.surface = function (p, cam, f, x0, x1, y0, y1, o = {}) {
    const nx = o.nx || 20, ny = o.ny || 20, col = o.color || C().blue, al = o.alpha != null ? o.alpha : 0.75, back = o.back != null ? o.back : 0.4;
    for (let j = 0; j <= ny; j++) {
      const y = y0 + (y1 - y0) * j / ny, pts = [];
      for (let i = 0; i <= 60; i++) { const x = x0 + (x1 - x0) * i / 60; pts.push([x, y, f(x, y)]); }
      V2.line3(p, cam, pts, { color: col, alpha: al * back + al * (1 - back) * (j / ny), width: o.width || 1, glow: false });
    }
    for (let i = 0; i <= nx; i++) {
      const x = x0 + (x1 - x0) * i / nx, pts = [];
      for (let j = 0; j <= 60; j++) { const y = y0 + (y1 - y0) * j / 60; pts.push([x, y, f(x, y)]); }
      V2.line3(p, cam, pts, { color: col, alpha: al * 0.8, width: o.width || 1, glow: false });
    }
  };
  /** 分前后两层描线：比参照点（轴上对应点）更靠近观者的算"前"，其余用 back 倍透明度（前实后虚） */
  function strokeByDepth(p, cam, pts, col, al, back, width, ref) {
    const c = p.ctx;
    const proj = pts.map(q => cam.P(q[0], q[1], q[2]));
    const front = pts.map((q, i) => proj[i][2] >= ref(q) - 1e-9);
    for (const want of [false, true]) {
      c.beginPath();
      let pen = false;
      for (let i = 0; i < proj.length; i++) {
        if (front[i] === want) { if (!pen) { c.moveTo(proj[i][0], proj[i][1]); pen = true; } else c.lineTo(proj[i][0], proj[i][1]); }
        else if (pen) { c.lineTo(proj[i][0], proj[i][1]); pen = false; }
      }
      p._stroke({ color: col, width, alpha: al * (want ? 1 : back), glow: want && width >= 1.8 }, col, width);
    }
  }
})();
