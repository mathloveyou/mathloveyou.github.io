/* =========================================================
   《纵横》卷三 · 第五章 数据云的主轴（协方差矩阵与谱定理）
   ---------------------------------------------------------
   幕表：
    1 pearson     叙事              最贴近的直线
    2 cov         讲解              方差与协方差                   → 卡 c5-cov
    3 spectral    讲解              对称矩阵的主轴                 → 卡 c5-spectral
      ＋ 长镜头「数据云的主轴」插在 spectral 之后（js/v3/films/f5-spectral.js）
    5 variance    讲解              哪个方向最伸展                 → 卡 c5-var
    6 spearman    应用 · 心理学      一般智力因素
    7 yield       应用 · 金融        收益率曲线的三种动作
    8 enso        应用 · 气候科学    厄尔尼诺的形状
    9 body        应用 · 人体测量    大小与体型
   10 rotate      趣题              转到互不相关                   → 卡 c5-uncorr
   11 quad        高观点            二次型：碗与马鞍
   12 quiz        挑战（3 星）       主轴练习
   13 milestone   收获              里程碑：地图的两个方向
   色彩：数据点 金 · 投影 / 重建 紫 · 误差 朱 · 第一主轴、λ₁ 蓝 · 第二主轴、λ₂ 绿；第三条主轴用墨色虚线。
         海温图里"偏暖"用金、"偏冷"用灰蓝（不占用蓝色）。
   示意数据都由固定种子的随机数生成，每次一样；正文与图注都写明"示意"。
   规格见 zongheng/SPEC-v3.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const D2R = Math.PI / 180;

  Book.card({ id: 'c5-cov', chapter: 'spectral', name: '协方差矩阵', formula: 'C=\\tfrac1n X^{\\mathsf T}X=\\begin{bmatrix}\\mathrm{Var}(x)&\\mathrm{Cov}(x,y)\\\\\\mathrm{Cov}(x,y)&\\mathrm{Var}(y)\\end{bmatrix}', desc: '$X$ 的每一行是一个数据点（已减去平均值）。对角线是各个量的方差（离平均的距离的平方的平均），其余是两两的协方差（偏离相乘再平均）。它总是对称的。' });
  Book.card({ id: 'c5-spectral', chapter: 'spectral', name: '谱定理', formula: 'A=A^{\\mathsf T}\\ \\Longrightarrow\\ A=Q\\Lambda Q^{\\mathsf T},\\quad Q^{\\mathsf T}Q=I', desc: '实对称矩阵的特征值都是实数，特征向量可以取成互相垂直的单位向量（$Q$ 的列）。$Q\\Lambda Q^{\\mathsf T}$：转过去、沿坐标轴伸缩、再转回来。' });
  Book.card({ id: 'c5-var', chapter: 'spectral', name: '沿一个方向的方差', formula: '\\frac1n\\sum_i(\\ck{\\vec u}\\cdot\\cx{\\vec x_i})^2=\\ck{\\vec u}^{\\mathsf T}C\\,\\ck{\\vec u}\\ \\le\\ \\ck{\\lambda_1}', desc: '单位方向 $\\vec u$ 上的方差是 $\\vec u^{\\mathsf T}C\\vec u$。它最大是 $C$ 最大的特征值 $\\lambda_1$，在第一主轴（第一特征向量）上取到；这也是误差平方和最小的方向。' });
  Book.card({ id: 'c5-uncorr', chapter: 'spectral', name: '转到主轴上', formula: 'Q^{\\mathsf T}CQ=\\Lambda=\\begin{bmatrix}\\ck{\\lambda_1}&0\\\\0&\\ci{\\lambda_2}\\end{bmatrix}', desc: '把坐标轴转到主轴上，新坐标的协方差矩阵是对角的：各坐标互不相关，方差就是特征值。总方差（对角线之和）不变。' });

  /* 本章额外的几条样式（只用 style.css 里已有的变量） */
  if (!document.getElementById('css-z3-spectral')) {
    document.head.appendChild(el('style', { id: 'css-z3-spectral', text: [
      '.z3s-eq { padding: 7px 14px 8px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 15px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.z3s-eq .katex { font-size: 1.02em; }',
      '.z3s-q .num-input { margin: .2em 0 .4em; }',
      '.z3s-q .quiz-opt .katex { font-size: .98em; }',
      '.fig-controls .seg.z3s-seg button { padding-left: 9px; padding-right: 9px; }',
    ].join('\n') }));
  }

  /* =========================================================
     小工具
     ========================================================= */
  const more = (ctx, text, els) => { els = [].concat(els); if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const f2 = (v, d = 2) => U.fmt(v, d, { fixed: true });
  /** TeX 里用的数字（普通减号） */
  const tn = (v, d = 2) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d);
  const R2 = t => [[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]];
  const mv2 = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]];
  const mm2 = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
  const dirv = t => [Math.cos(t * D2R), Math.sin(t * D2R)];
  const dot2 = (a, b) => a[0] * b[0] + a[1] * b[1];
  /** 角度（度）归到 (−90, 90]：直线的方向 */
  const fold90 = t => { t = ((t + 90) % 180 + 180) % 180 - 90; return t <= -90 ? t + 180 : t; };
  /** 两条直线方向（度）之间的夹角，0–90 */
  const lineDiff = (a, b) => { const d = ((a - b) % 180 + 180) % 180; return Math.min(d, 180 - d); };
  /** 2×2 矩阵的 TeX；o.off：非对角元素的颜色宏；o.diag：对角元素的颜色宏 [m1, m2] */
  function texM(M, d = 2, o = {}) {
    const w = (v, m) => (m ? m + '{' + tn(v, d) + '}' : tn(v, d));
    const od = o.off || '', dg = o.diag || ['', ''];
    return '\\begin{bmatrix}' + w(M[0][0], dg[0]) + '&' + w(M[0][1], od) + '\\\\' + w(M[1][0], od) + '&' + w(M[1][1], dg[1]) + '\\end{bmatrix}';
  }
  /** n 个二维标准正态点：中心化并"白化"，样本协方差恰好是单位矩阵（种子固定，每次一样） */
  function normals(n, seed) {
    const R = LA.rng(seed), z = [];
    for (let i = 0; i < n; i++) z.push([LA.gauss(R), LA.gauss(R)]);
    let mx = 0, my = 0; z.forEach(q => { mx += q[0]; my += q[1]; }); mx /= n; my /= n;
    z.forEach(q => { q[0] -= mx; q[1] -= my; });
    let a = 0, b = 0, d = 0; z.forEach(([x, y]) => { a += x * x; b += x * y; d += y * y; }); a /= n; b /= n; d /= n;
    const l11 = Math.sqrt(a), l21 = b / l11, l22 = Math.sqrt(d - l21 * l21);
    return z.map(([x, y]) => { const u = x / l11; return [u, (y - l21 * u) / l22]; });
  }
  /** 点云：把白化的点先沿坐标轴伸缩 (s1, s2)，再转 th（弧度）。样本协方差恰好是 R diag(s1², s2²) Rᵀ */
  const cloud = (Z, th, s1, s2) => { const c = Math.cos(th), s = Math.sin(th); return Z.map(([x, y]) => [c * s1 * x - s * s2 * y, s * s1 * x + c * s2 * y]); };
  /** 平均值与协方差矩阵（除以 n） */
  function stats(P) {
    const n = P.length;
    let mx = 0, my = 0; P.forEach(q => { mx += q[0]; my += q[1]; }); mx /= n; my /= n;
    let a = 0, b = 0, d = 0; P.forEach(([x, y]) => { const u = x - mx, v = y - my; a += u * u; b += u * v; d += v * v; });
    return { mx, my, C: [[a / n, b / n], [b / n, d / n]] };
  }
  /** 2×2 对称矩阵的特征分解：λ₁ ≥ λ₂，th 是第一主轴的方向（弧度，(−π/2, π/2]） */
  function eigS(M) {
    const a = M[0][0], b = M[0][1], d = M[1][1], m = (a + d) / 2, r = Math.hypot((a - d) / 2, b);
    const th = 0.5 * Math.atan2(2 * b, a - d);
    return { l1: m + r, l2: m - r, th, u1: [Math.cos(th), Math.sin(th)], u2: [-Math.sin(th), Math.cos(th)] };
  }
  /** k 倍标准差的椭圆 */
  function ellipsePts(m, E, k, n = 96) {
    const a = k * Math.sqrt(Math.max(0, E.l1)), b = k * Math.sqrt(Math.max(0, E.l2)), out = [];
    for (let j = 0; j <= n; j++) { const t = j / n * 2 * Math.PI, c = Math.cos(t) * a, s = Math.sin(t) * b; out.push([m[0] + c * E.u1[0] + s * E.u2[0], m[1] + c * E.u1[1] + s * E.u2[1]]); }
    return out;
  }
  /** 过点 m、方向 u 的直线，贯穿视窗 */
  function fullLine(p, m, u, o = {}) { const L = 40; p.seg(m[0] - L * u[0], m[1] - L * u[1], m[0] + L * u[0], m[1] + L * u[1], o); }
  /** 箭头尖外侧的 KaTeX 标签 */
  function tipLabel(p, key, tex, v, o = {}) {
    const px = p.X(v[0]), py = p.Y(v[1]), dx = px - p.X(o.from ? o.from[0] : 0), dy = py - p.Y(o.from ? o.from[1] : 0), L = Math.hypot(dx, dy);
    const off = o.off || 16, ux = L > 4 ? dx / L : 0.7, uy = L > 4 ? dy / L : -0.7;
    p.texPx(key, tex, px + ux * off, py + uy * off, { size: o.size || 15, color: o.color, alpha: o.alpha, bg: o.bg });
  }
  /** 原点处的直角记号 */
  function rightMark(p, u1, u2, s = 0.17, o = {}) {
    p.path([[s * u1[0], s * u1[1]], [s * (u1[0] + u2[0]), s * (u1[1] + u2[1])], [s * u2[0], s * u2[1]]], Object.assign({ color: C().ink, width: 1.3, alpha: 0.75, glow: false }, o));
  }
  /** 变形后的方格（墨色，淡） */
  function warpGrid(p, M, al = 0.22) {
    const c = C(), g = p.ctx, R = 7;
    const P = (x, y) => [p.X(M[0][0] * x + M[0][1] * y), p.Y(M[1][0] * x + M[1][1] * y)];
    g.save(); g.lineCap = 'butt';
    const lines = ks => { g.beginPath(); for (const k of ks) { let a = P(k, -R), b = P(k, R); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); a = P(-R, k); b = P(R, k); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); } };
    const ks = []; for (let k = -R; k <= R; k++) if (k) ks.push(k);
    lines(ks); g.strokeStyle = c.ink2; g.globalAlpha = al * p.ga; g.lineWidth = 1; g.stroke();
    lines([0]); g.strokeStyle = c.ink; g.globalAlpha = Math.min(1, al * 2.2) * p.ga; g.lineWidth = 1.3; g.stroke();
    g.restore();
  }
  const plane = o => Object.assign({ grid: true, axes: true, ticks: false, xlabel: '', ylabel: '', xstep: 1, ystep: 1, minor: false, equal: true }, o);
  /** 图框里、画布下方的一行公式 */
  function eqStrip(F) {
    const d = el('div', { class: 'z3s-eq' });
    F.el.insertBefore(d, F.controls);
    let last = null;
    d.set = html => { if (html !== last) { last = html; d.innerHTML = html; } };
    return d;
  }
  /** 等高线（行进方块）：grid 是 (ny+1)×(nx+1) 的函数值，返回像素线段 */
  function contour(grid, lev, X, Y) {
    const segs = [], ny = grid.length - 1, nx = grid[0].length - 1;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const v = [grid[j][i] - lev, grid[j][i + 1] - lev, grid[j + 1][i + 1] - lev, grid[j + 1][i] - lev];
      const P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], pts = [];
      for (let k = 0; k < 4; k++) {
        const a = v[k], b = v[(k + 1) % 4];
        if ((a < 0) !== (b < 0)) { const t = a / (a - b), A = P[k], B = P[(k + 1) % 4]; pts.push([X(A[0] + (B[0] - A[0]) * t), Y(A[1] + (B[1] - A[1]) * t)]); }
      }
      if (pts.length >= 2) segs.push([pts[0], pts[1]]);
      if (pts.length === 4) segs.push([pts[2], pts[3]]);
    }
    return segs;
  }
  function strokeSegs(g, segs, color, width, alpha, dash) {
    g.save(); g.beginPath();
    segs.forEach(([a, b]) => { g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); });
    g.strokeStyle = color; g.lineWidth = width; g.globalAlpha = alpha; g.setLineDash(dash || []); g.lineCap = 'round'; g.stroke();
    g.restore();
  }

  /* 共用的白化点（各幕的点云都从这里伸缩、旋转出来） */
  const Z120 = normals(120, 1901);
  const Z90 = normals(90, 1933);

  /* =========================================================
     示意数据（第一次用到时生成）
     ========================================================= */
  /* ---- 收益率曲线：10 个期限、750 个交易日的每日变化（单位：基点，0.01%） ---- */
  let YD = null;
  function yieldData() {
    if (YD) return YD;
    const R = LA.rng(1991), g = () => LA.gauss(R);
    const TAU = [0.25, 0.5, 1, 2, 3, 5, 7, 10, 20, 30];
    const LBL = ['3月', '6月', '1年', '2年', '3年', '5年', '7年', '10年', '20年', '30年'];
    const lam = 2.2, S = TAU.map(t => (1 - Math.exp(-t / lam)) / (t / lam)), Cv = TAU.map((t, i) => S[i] - Math.exp(-t / lam));
    const D = 750, X = [];
    for (let d = 0; d < D; d++) { const a = 6 * g(), b = 5 * g(), c = 4.5 * g(); X.push(TAU.map((_, i) => a + b * (S[i] - 0.5) + c * (Cv[i] - 0.12) + 0.8 * g())); }
    const n = TAU.length, mu = TAU.map((_, i) => X.reduce((s, r) => s + r[i], 0) / D);
    const Cm = TAU.map((_, i) => TAU.map((_, j) => X.reduce((s, r) => s + (r[i] - mu[i]) * (r[j] - mu[j]), 0) / D));
    const E = LA.eigSym(Cm), tot = E.values.reduce((a, b) => a + b, 0);
    const V = [0, 1, 2].map(k => E.vectors.map(r => r[k]));
    if (V[0].reduce((s, v) => s + v, 0) < 0) V[0] = V[0].map(v => -v);
    if (V[1][n - 1] - V[1][0] < 0) V[1] = V[1].map(v => -v);
    if (V[2][5] > 0) V[2] = V[2].map(v => -v);          // 曲率：中段向下、两端向上
    const share = E.values.map(v => v / tot);
    const coef = x => V.map(v => v.reduce((s, vi, i) => s + vi * (x[i] - mu[i]), 0));
    // "换一天"：挑一些陡度、曲率比较明显的日子轮流看
    const pick = X.map((x, d) => { const c = coef(x); return { d, w: Math.abs(c[1]) * 1.2 + Math.abs(c[2]) * 1.6, m: Math.max(...x.map(Math.abs)) }; })
      .filter(o => o.m < 24).sort((a, b) => b.w - a.w).slice(0, 14).map(o => o.d);
    YD = { TAU, LBL, X, mu, V, share, coef, pick, D };
    return YD;
  }
  /* ---- 热带太平洋海温异常：15×7 个格点、40 年的每个月（单位：°C） ---- */
  let ED = null;
  function ensoData() {
    if (ED) return ED;
    const R = LA.rng(1956), g = () => LA.gauss(R);
    const LON = [], LAT = [];
    for (let lo = 130; lo <= 270; lo += 10) LON.push(lo);
    for (let la = 15; la >= -15; la -= 5) LAT.push(la);
    const A1 = [], A2 = [];
    LAT.forEach(la => LON.forEach(lo => {
      A1.push(Math.exp(-((la / 7) ** 2)) * Math.exp(-(((lo - 235) / 38) ** 2)) - 0.3 * Math.exp(-(((lo - 140) / 16) ** 2)) * Math.exp(-((la / 13) ** 2)));
      A2.push(Math.exp(-((la / 8) ** 2)) * (Math.exp(-(((lo - 190) / 22) ** 2)) - 0.7 * Math.exp(-(((lo - 262) / 14) ** 2))));
    }));
    const T = 480, NG = A1.length;
    let ar1 = 0, ar2 = 0;
    const ph1 = R() * 6.28, ph2 = R() * 6.28, ph3 = R() * 6.28;
    const I1 = [], I2 = [];
    for (let t = 0; t < T; t++) {
      ar1 = 0.9 * ar1 + 0.25 * g(); ar2 = 0.85 * ar2 + 0.3 * g();
      I1.push(1.1 * Math.sin(2 * Math.PI * t / 46 + ph1) * (0.7 + 0.5 * Math.sin(2 * Math.PI * t / 170 + ph3)) + 0.45 * Math.sin(2 * Math.PI * t / 63 + ph2) + ar1);
      I2.push(0.4 * Math.sin(2 * Math.PI * t / 29 + ph2) + ar2 * 0.6);
    }
    const X = I1.map((a, t) => A1.map((v, k) => a * v + I2[t] * A2[k] + 0.18 * g()));
    const mean = A1.map((_, k) => X.reduce((s, r) => s + r[k], 0) / T);
    X.forEach(r => r.forEach((v, k) => { r[k] = v - mean[k]; }));
    const Cm = A1.map((_, i) => A1.map((_, j) => { let s = 0; for (const r of X) s += r[i] * r[j]; return s / T; }));
    const E = LA.eigSym(Cm), tot = E.values.reduce((a, b) => a + b, 0);
    const EOF = [0, 1].map(k => E.vectors.map(r => r[k]));
    const at = (lo, la) => LAT.indexOf(la) * LON.length + LON.indexOf(lo);
    if (EOF[0][at(240, 0)] < 0) EOF[0] = EOF[0].map(v => -v);
    if (EOF[1][at(190, 0)] < 0) EOF[1] = EOF[1].map(v => -v);
    const PC = EOF.map(v => X.map(r => r.reduce((s, x, k) => s + x * v[k], 0)));
    const sd = PC.map(a => Math.sqrt(a.reduce((s, x) => s + x * x, 0) / T));
    ED = { LON, LAT, X, T, NG, EOF, PC, sd, share: E.values.map(v => v / tot) };
    return ED;
  }
  /* ---- 人体测量：220 个人的身高、臂展、腿长（单位：厘米） ---- */
  let BD = null;
  function bodyData() {
    if (BD) return BD;
    const R = LA.rng(1490), g = () => LA.gauss(R);
    const N = 220, P = [];
    for (let i = 0; i < N; i++) { const s = g(), t = g(); P.push([170 + 7.5 * s + 1.0 * g(), 171 + 7.8 * s + 0.4 * t + 1.8 * g(), 80 + 3.9 * s + 3.0 * t + 1.0 * g()]); }
    const mu = [0, 1, 2].map(j => P.reduce((a, r) => a + r[j], 0) / N);
    const Cm = [0, 1, 2].map(i => [0, 1, 2].map(j => P.reduce((a, r) => a + (r[i] - mu[i]) * (r[j] - mu[j]), 0) / N));
    const E = LA.eigSym(Cm), tot = E.values.reduce((a, b) => a + b, 0);
    const V = [0, 1, 2].map(k => E.vectors.map(r => r[k]));
    if (V[0][0] < 0) V[0] = V[0].map(v => -v);
    if (V[1][2] < 0) V[1] = V[1].map(v => -v);
    if (V[2][0] < 0) V[2] = V[2].map(v => -v);
    const Dc = P.map(r => r.map((v, j) => v - mu[j]));
    BD = { P, Dc, mu, C: Cm, V, vals: E.values, sd: E.values.map(v => Math.sqrt(v)), share: E.values.map(v => v / tot) };
    return BD;
  }

  Book.chapter({
    id: "spectral",
    title: "数据云的主轴",
    subtitle: "协方差矩阵与谱定理",
    blurb: "对称矩阵的特征向量互相垂直：数据云的椭圆有两条垂直的主轴。",
    question: "一团数据点像一个斜着的椭圆。**它最长的那个方向在哪里？为什么主轴总是互相垂直？**",
    outro: "协方差矩阵是对称的，谱定理保证它的特征向量互相垂直；特征值就是沿各条主轴的方差。",
    scenes: [
      /* ================= 1 叙事：最贴近的直线 ================= */
      {
        id: 'pearson', kind: 'story', title: '最贴近的直线',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1901 年，英国统计学家**卡尔·皮尔逊**在《哲学杂志》上发表了一篇十几页的论文：《论空间点系最贴近的直线与平面》。',
            '他问：平面上（或者空间里）有一大团测量出来的点，**哪一条直线离它们最近？**',
            '第三章的最小二乘量的是**竖直**的距离：把 $y$ 当作要预测的量，$x$ 当作准确的。可如果两个量地位平等、都有误差——比如同一群人的身高与臂展——就该量每个点到直线的**垂直**距离。',
            '右图（示意数据）：拖动{k|蓝线}的手柄，让它绕着点云的中心转；{t|朱色}线段是每个点的误差。两种量法各找一条"最好"的直线，比一比。',
            '皮尔逊证明：按垂直距离，最贴近的直线穿过点云的中心，方向是这团点那个"椭圆"**最长的轴**；与它垂直的方向，点云最扁。到了三维、更高维，道理一样，只是轴更多。',
            '1933 年，美国统计学家**霍特林**在《教育心理学杂志》上把这套方法系统地写出来，给这些轴起名**主成分**。今天它叫**主成分分析**，是整理数据最常用的工具之一。',
            '回到终极问题：诺文布雷那张基因地图的两个方向，正是一团约 20 万维的数据云**最长的两条轴**。这一章就来找数据云的主轴，并回答：**它们为什么总是互相垂直？**',
          ]);

          const P = cloud(Z120, 35 * D2R, 1.25, 0.62), Cm = stats(P).C, E = eigS(Cm);
          const best = { perp: E.th / D2R, vert: Math.atan(Cm[0][1] / Cm[0][0]) / D2R };
          const minV = { perp: E.l2, vert: Cm[1][1] - Cm[0][1] * Cm[0][1] / Cm[0][0] };
          const NAME = { perp: '垂直距离', vert: '竖直距离' };
          let mode = 'perp', th = -25, tw = null, told = false;
          const found = {};
          const err = (t, md) => {
            const u = dirv(t), m = Math.tan(t * D2R);
            let s = 0;
            P.forEach(([x, y]) => { s += md === 'perp' ? (-u[1] * x + u[0] * y) ** 2 : (y - m * x) ** 2; });
            return s / P.length;
          };
          const F = W.figure(fig, { title: '哪条直线离这团点最近', legend: [['gold', '数据点'], ['blue', '直线'], ['accent', '误差']] });
          const p = new Plot(F.body, plane({
            xmin: -3.3, xmax: 3.3, ymin: -2.3, ymax: 2.3, height: 360,
            draw(p) {
              const c = C(), u = dirv(th), m = Math.tan(th * D2R);
              Object.keys(found).forEach(k => {
                if (k === mode) return;
                const v = dirv(best[k]);
                fullLine(p, [0, 0], v, { color: c.ink2, width: 1.4, dash: [6, 5], alpha: 0.75 });
                p.label(NAME[k] + '的最好直线', 2.75 * v[0], 2.75 * v[1], { dy: k === 'vert' ? 14 : -14, size: 11, color: c.ink2, bg: true, align: 'right' });
              });
              fullLine(p, [0, 0], u, { color: c.blue, width: 2.4 });
              P.forEach(([x, y]) => {
                let q;
                if (mode === 'perp') { const s = x * u[0] + y * u[1]; q = [s * u[0], s * u[1]]; } else q = [x, m * x];
                p.seg(x, y, q[0], q[1], { color: c.accent, width: 1, alpha: 0.55, glow: false });
              });
              P.forEach(([x, y]) => p.dot(x, y, { color: c.gold, r: 3, ring: 0, glow: false, alpha: 0.92 }));
              p.dot(0, 0, { color: c.ink, r: 3.5 });
              if (Math.abs(th - best[mode]) < 0.05) p.label('最好', 2.2 * u[0], 2.2 * u[1], { dy: -14, size: 12, color: c.blue, bg: true });
            },
          }));
          const setTh = t => {
            t = fold90(t);
            if (mode === 'vert') t = U.clamp(t, -78, 78);
            if (Math.abs(t - best[mode]) < 1.6) t = best[mode];
            th = t; upd();
          };
          p.handle({ get: () => LA.scale(dirv(th), 2.5), set: (x, y) => { stop(); setTh(Math.atan2(y, x) / D2R); }, color: 'blue' });
          const seg = W.seg([{ label: '垂直距离（皮尔逊）', value: 'perp' }, { label: '竖直距离（第三章）', value: 'vert' }], { value: mode, onChange: v => { stop(); mode = v; setTh(th); } });
          const bBest = W.btn('找最好的', () => { stop(); const a = th, b = best[mode]; tw = U.tween(900, e => { th = a + (b - a) * e; upd(); }, () => { tw = null; th = b; upd(); }, U.sine); }, { small: true, kind: 'quiet' });
          F.controls.append(seg, bBest);
          const ro = W.readouts(fig);
          const rE = W.readout('误差平方的平均', { parent: ro, color: 'accent' });
          const rM = W.readout('这种量法的最小值', { parent: ro });
          const rT = W.readout('直线方向', { parent: ro, color: 'blue' });
          function stop() { if (tw) { tw.stop(); tw = null; } }
          function upd() {
            rE.set(f2(err(th, mode), 3));
            rM.set(f2(minV[mode], 3));
            rT.set(Math.round(th) + '°');
            if (Math.abs(th - best[mode]) < 0.05) found[mode] = true;
            F.setCaption(mode === 'perp' ? '量垂直距离：两个量一视同仁。示意数据，120 个点。' : '量竖直距离：只看 $y$ 偏了多少（第三章的最小二乘）。直线不能竖起来。');
            p.request();
            if (!told && found.perp && found.vert) {
              told = true;
              more(ctx, text, W.callout(null, { kind: 'good', title: '两条"最好"的直线不一样', text: [
                '按竖直距离，最好的直线是第三章的回归直线：斜率 $\\mathrm{Cov}/\\mathrm{Var}(x)\\approx' + f2(Math.tan(best.vert * D2R)) + '$，方向约 ' + Math.round(best.vert) + '°。按垂直距离，最好的是点云的长轴，方向约 ' + Math.round(best.perp) + '°。',
                '回归直线总是更"平"一些：它只想把 $y$ 预测准。长轴把两个量同等看待，描述的是数据云自己的形状——主成分分析要的是它。',
              ] }));
            }
          }
          upd();
        },
      },

      /* ================= 2 讲解：方差与协方差 ================= */
      {
        id: 'cov', kind: 'lesson', title: '方差与协方差',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '一团点像一个斜着的椭圆。要让电脑找出它"最长的方向"，先得用几个数说清它的**形状**：散得多开、往哪边斜。平均值只说出了中心在哪里。' });
          U.paras(text, [
            '**方差**：每个数离平均值的距离，平方，再平均。它量的是数据沿这个方向散得多开；开平方就是**标准差**，单位与数据相同。',
            '$$\\mathrm{Var}(x)=\\frac1n\\sum_{i=1}^n(x_i-\\bar x)^2$$',
            '可是两个方差说不出"斜"：向右上斜的点云和向右下斜的点云，$\\mathrm{Var}(x)$、$\\mathrm{Var}(y)$ 可以一模一样。',
            '**协方差**：把一个点在两个方向上的偏离**相乘**，再平均。右上、左下两块里的点乘积为正，左上、右下为负。点云向右上斜，正的占多数，协方差为正；向右下斜为负；不斜，正负抵消，接近 0。',
            '$$\\mathrm{Cov}(x,y)=\\frac1n\\sum_{i=1}^n(x_i-\\bar x)(y_i-\\bar y)$$',
            '右图（示意数据）：拖"倾斜""胖瘦"滑块改变点云，**把倾斜拖到负的**，看协方差变号。也可以拖动那个大一点的{x|金点}：它的长方形就是"两个偏离的乘积"。',
          ]);
          W.keybox(text, {
            title: '协方差矩阵',
            tex: 'C=\\begin{bmatrix}\\mathrm{Var}(x)&\\mathrm{Cov}(x,y)\\\\\\mathrm{Cov}(x,y)&\\mathrm{Var}(y)\\end{bmatrix}=\\frac1n\\,X^{\\mathsf T}X',
            note: '$X$ 是 $n\\times2$ 的数据表，每一行是一个点减去平均值。$X^{\\mathsf T}X$ 的每一格是两列的**内积**（第一章），所以 $C$ 一定**对称**。有 $m$ 个量，$C$ 就是 $m\\times m$ 的。',
          });
          U.paras(text, [
            '和第一章接上：协方差是两列（减去平均之后）的内积除以 $n$；再除以两列的长度，就是相关系数——两列夹角的余弦。',
          ]);
          W.callout(text, { kind: 'world', title: '终极问题', text: [
            '终章的示意数据有 600 个位点，协方差矩阵是 $600\\times600$ 的。诺文布雷的真实数据约 20 万个位点：这张对称矩阵有近 400 亿个数。数据云的"形状"全在里面。',
          ] });

          const S1 = 1.3;
          let th = 30, ratio = 0.45, got = false;
          const seen = { pos: false, neg: false };
          const base = () => cloud(Z120, th * D2R, S1, S1 * ratio);
          let free = base()[7].slice();
          const pts = () => { const P = base(); P[7] = free.slice(); return P; };
          let P = pts(), st = stats(P);
          const F = W.figure(fig, { title: '一团点的方差与协方差', legend: [['gold', '数据点'], ['ink2', '离平均值的偏离']] });
          const p = new Plot(F.body, plane({
            xmin: -3.2, xmax: 3.2, ymin: -2.35, ymax: 2.35, height: 360,
            draw(p) {
              const c = C(), mx = st.mx, my = st.my, E = eigS(st.C);
              // 平均值的十字与四个象限的符号
              p.seg(mx, -9, mx, 9, { color: c.ink2, width: 1.2, dash: [5, 5], alpha: 0.7 });
              p.seg(-9, my, 9, my, { color: c.ink2, width: 1.2, dash: [5, 5], alpha: 0.7 });
              [[1, 1, '+'], [-1, -1, '+'], [-1, 1, '−'], [1, -1, '−']].forEach(([sx, sy, s]) => p.label(s, mx + sx * 2.65, my + sy * 1.85, { size: 22, weight: '700', align: 'center', color: s === '+' ? c.gold : c.ink2, alpha: 0.55 }));
              p.path(ellipsePts([mx, my], E, 2), { color: c.gold, width: 1.2, dash: [5, 5], alpha: 0.55, glow: false });
              // 大金点的长方形：两个偏离的乘积
              const q = P[7], pr = (q[0] - mx) * (q[1] - my);
              p.rect(mx, my, q[0] - mx, q[1] - my, { fill: pr >= 0 ? Theme.a('gold', 0.2) : Theme.a('ink2', 0.18), color: pr >= 0 ? c.gold : c.ink2, width: 1.2, dash: [4, 3], alpha: 0.85, glow: false });
              p.label((pr >= 0 ? '+' : '−') + f2(Math.abs(pr)), (q[0] + mx) / 2, (q[1] + my) / 2, { align: 'center', size: 11.5, mono: true, color: pr >= 0 ? c.gold : c.ink2, bg: true });
              P.forEach(([x, y], i) => { if (i !== 7) p.dot(x, y, { color: c.gold, r: 3, ring: 0, glow: false, alpha: 0.9 }); });
              p.dot(mx, my, { color: c.ink, r: 3.5 });
              p.texPx('C', 'C=' + texM(st.C, 2), 12, 12, { ax: 0, ay: 0, size: 15, bg: true });
            },
          }));
          p.handle({ get: () => free, set: (x, y) => { free = [U.clamp(x, -3, 3), U.clamp(y, -2.2, 2.2)]; refresh(); }, color: 'gold' });
          const sT = W.slider({ label: '倾斜', min: -80, max: 80, step: 1, value: th, fmt: v => Math.round(v) + '°', onInput: v => { th = v; refresh(); } });
          const sR = W.slider({ label: '胖瘦', min: 0.08, max: 1, step: 0.01, value: ratio, fmt: v => f2(v), onInput: v => { ratio = v; refresh(); } });
          F.controls.append(sT, sR);
          F.setCaption('虚线椭圆大致圈出点云（第十一幕再讲它的方程）。示意数据，120 个点。');
          const ro = W.readouts(fig);
          const rX = W.readout('$\\mathrm{Var}(x)$', { parent: ro });
          const rY = W.readout('$\\mathrm{Var}(y)$', { parent: ro });
          const rC = W.readout('$\\mathrm{Cov}(x,y)$', { parent: ro, color: 'gold' });
          const rP = W.readout('金点的乘积', { parent: ro, color: 'gold' });
          function refresh() { P = pts(); st = stats(P); upd(); }
          function upd() {
            const cv = st.C[0][1], q = P[7];
            rX.set(f2(st.C[0][0])); rY.set(f2(st.C[1][1])); rC.set(f2(cv));
            rP.set(f2((q[0] - st.mx) * (q[1] - st.my)));
            if (cv > 0.2) seen.pos = true;
            if (cv < -0.2) seen.neg = true;
            p.request();
            if (!got && seen.pos && seen.neg) {
              got = true; ctx.award('c5-cov');
              more(ctx, text, W.callout(null, { kind: 'good', title: '协方差的正负就是"斜"的方向', text: [
                '向右上斜，协方差为正；向右下斜，为负；胖到接近圆、或者正好不斜，接近 0。它的大小还和散开的程度有关：同样斜，点云越大，协方差越大。',
                '两个方差加一个协方差，三个数就把这团点的"椭圆"定下来了。下一幕看：这个对称矩阵的特征向量，正好是椭圆的两条轴。',
              ] }));
            }
          }
          upd();
        },
      },

      /* ================= 3 讲解：对称矩阵的主轴 ================= */
      {
        id: 'spectral', kind: 'lesson', title: '对称矩阵的主轴',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '协方差矩阵总是**对称**的。卷二里，一般矩阵的特征直线斜着相交，有时只有一条，有时一条也没有。数据云的"主轴"要是特征向量，先得弄清：**对称矩阵的特征向量有什么特别？**' });
          U.paras(text, [
            '右图：{x|金色}的单位圆被对称矩阵 $A=\\begin{bmatrix}a&b\\\\b&1\\end{bmatrix}$ 变成{b|紫色}的椭圆，{k|蓝线}、{i|绿线}是 $A$ 的两条特征直线。拖动滑块改 $a$、$b$：两条线跟着转，却始终**互相垂直**，而且正好是椭圆的长轴与短轴。',
            '切到"不对称"（左下角换成 $0$）：两条特征直线立刻斜了；$a=1$ 时只剩一条。椭圆的长轴也不再是特征方向。',
          ]);
          W.keybox(text, {
            title: '谱定理（实对称矩阵）',
            tex: 'A=A^{\\mathsf T}\\ \\Longrightarrow\\ A=Q\\Lambda Q^{\\mathsf T}=\\begin{bmatrix}\\ck{\\vec q_1}&\\ci{\\vec q_2}\\end{bmatrix}\\begin{bmatrix}\\ck{\\lambda_1}&0\\\\0&\\ci{\\lambda_2}\\end{bmatrix}\\begin{bmatrix}\\ck{\\vec q_1}^{\\mathsf T}\\\\\\ci{\\vec q_2}^{\\mathsf T}\\end{bmatrix}',
            note: '特征值都是**实数**；特征向量可以取成**互相垂直的单位向量**，排成正交矩阵 $Q$（$Q^{\\mathsf T}Q=I$）。$n\\times n$ 时也一样：$n$ 条互相垂直的特征直线。',
          });
          U.paras(text, [
            '读法：$A\\vec x=Q\\Lambda Q^{\\mathsf T}\\vec x$ 是三步。$Q^{\\mathsf T}$ 把向量**转**到特征向量的坐标里（第四章：正交矩阵的逆就是转置，新坐标就是内积 $\\vec q_i\\cdot\\vec x$）；$\\Lambda$ 沿两条坐标轴各自**伸缩** $\\lambda_1$、$\\lambda_2$ 倍；$Q$ 再**转回来**。按"拆成三步"看一遍。',
          ]);
          W.reveal(text, {
            label: '为什么一定垂直？（三行证明）',
            build(b) {
              U.paras(b, [
                '设 $A\\ck{\\vec u}=\\lambda_1\\ck{\\vec u}$，$A\\ci{\\vec v}=\\lambda_2\\ci{\\vec v}$，$\\lambda_1\\ne\\lambda_2$。把 $A\\vec u$ 与 $\\vec v$ 做内积，用两种办法算：',
                '$$(A\\vec u)\\cdot\\vec v=\\lambda_1\\,(\\vec u\\cdot\\vec v),\\qquad (A\\vec u)\\cdot\\vec v=\\vec u^{\\mathsf T}A^{\\mathsf T}\\vec v=\\vec u^{\\mathsf T}A\\vec v=\\lambda_2\\,(\\vec u\\cdot\\vec v)$$',
                '中间一步用到了 $A^{\\mathsf T}=A$。两式相减：$(\\lambda_1-\\lambda_2)(\\vec u\\cdot\\vec v)=0$，而 $\\lambda_1\\ne\\lambda_2$，所以 $\\vec u\\cdot\\vec v=0$——垂直。',
                '卷二第二章讲应力时说"对称矩阵总有两个互相垂直的主方向，卷三再证明"，就是这三行。（两个特征值相等时，每个方向都是特征向量，随便挑两条垂直的即可。）',
              ]);
              W.qed(b);
            },
          });
          U.paras(text, [
            '1829 年，柯西证明对称矩阵的特征值都是实数（卷二第三章）。"谱"这个名字来自 20 世纪初希尔伯特对积分方程的研究；后来人们发现，原子发光的谱线对应的正是一个对称"矩阵"（能量算子）的特征值之差——据说希尔伯特自己也没料到。',
          ]);
          W.callout(text, { kind: 'world', title: '终极问题', text: [
            '协方差矩阵是对称的，所以数据云的主轴一定**互相垂直**。诺文布雷把第一、第二主成分画成地图的横轴与纵轴——能这样画，靠的就是谱定理。',
          ] });

          let mode = 'sym', a = 1.8, b = 0.7, s = null, loop = null, got = false;
          const Am = () => (mode === 'sym' ? [[a, b], [b, 1]] : [[a, b], [0, 1]]);
          function info() {
            if (Math.abs(b) < 1e-9 && Math.abs(a - 1) < 1e-9) return { kind: 'all' };
            if (mode === 'sym') { const E = eigS(Am()); return { kind: 'two', vals: [E.l1, E.l2], vecs: [E.u1, E.u2], E }; }
            if (Math.abs(a - 1) < 0.015) return { kind: 'one', vals: [1], vecs: [[1, 0]] };
            const w = [b, 1 - a], n = Math.hypot(w[0], w[1]);
            return { kind: 'two', vals: [a, 1], vecs: [[1, 0], [w[0] / n, w[1] / n]] };
          }
          /** 三步动画里此刻的矩阵：s ∈ [0,1] 转过去，[1,2] 伸缩，[2,3] 转回来 */
          function Mt() {
            const A = Am();
            if (s == null || mode !== 'sym') return A;
            const E = eigS(A), th = E.th;
            if (s <= 1) return R2(-th * U.sine(s));
            if (s <= 2) { const e = U.sine(s - 1); return mm2([[1 + (E.l1 - 1) * e, 0], [0, 1 + (E.l2 - 1) * e]], R2(-th)); }
            const e = U.sine(s - 2);
            return mm2(mm2(R2(th * e), [[E.l1, 0], [0, E.l2]]), R2(-th));
          }
          const F = W.figure(fig, { title: '单位圆、椭圆与特征直线', legend: [['gold', '单位圆'], ['violet', '$A$ 作用后'], ['blue', '$\\vec q_1$'], ['green', '$\\vec q_2$']] });
          const p = new Plot(F.body, plane({
            xmin: -2.9, xmax: 2.9, ymin: -2.15, ymax: 2.15, height: 370,
            draw(p) {
              const c = C(), M = Mt(), I = info(), anim = s != null && mode === 'sym';
              warpGrid(p, M, 0.2);
              p.circle(0, 0, 1, { color: c.gold, width: 1.3, dash: [4, 4], alpha: 0.7, glow: false });
              const ell = [];
              for (let j = 0; j <= 120; j++) { const t = j / 120 * 2 * Math.PI; ell.push(mv2(M, [Math.cos(t), Math.sin(t)])); }
              p.path(ell, { color: c.violet, width: 2.2 });
              if (I.kind === 'all') {
                p.label('每个方向都是特征向量（A = I）', 0, -1.6, { align: 'center', size: 12, color: c.ink2, bg: true });
              } else if (mode === 'sym') {
                I.vecs.forEach((v, k) => fullLine(p, [0, 0], v, { color: k ? c.green : c.blue, width: 1.6, alpha: anim ? 0.22 : 0.6 }));
                if (!anim) rightMark(p, I.vecs[0], I.vecs[1]);
                I.vecs.forEach((v, k) => {
                  const w = mv2(M, v);
                  p.vec(0, 0, w[0], w[1], { color: k ? c.green : c.blue, width: 3, head: 11 });
                  if (!anim || s >= 2.98) tipLabel(p, 'l' + k, (k ? '\\ci{\\lambda_2=' : '\\ck{\\lambda_1=') + tn(I.vals[k]) + '}', w, { off: 26, size: 14, bg: true });
                });
              } else {
                I.vecs.forEach((v, k) => {
                  fullLine(p, [0, 0], v, { color: c.ink, width: 1.5, dash: [7, 5], alpha: 0.75 });
                  const w = LA.scale(v, I.vals[k]);
                  p.vec(0, 0, w[0], w[1], { color: c.ink, width: 2.6, head: 10 });
                  tipLabel(p, 'n' + k, '\\lambda=' + tn(I.vals[k]), w, { off: 24, size: 14, bg: true });
                });
              }
              p.dot(0, 0, { color: c.ink, r: 3 });
              p.texPx('M', 'A=' + (mode === 'sym' ? texM(Am(), 2, { off: '\\cx' }) : texM(Am(), 2)), 12, 12, { ax: 0, ay: 0, size: 15, bg: true });
              if (anim) {
                const st = s < 1 ? '\\text{① }Q^{\\mathsf T}\\text{：转到坐标轴上}' : s < 2 ? '\\text{② }\\Lambda\\text{：沿坐标轴伸缩}' : '\\text{③ }Q\\text{：再转回来}';
                p.texPx('S', st, p.W - 12, 12, { ax: 1, ay: 0, size: 14, bg: true });
              }
            },
          }));
          const seg = W.seg([{ label: '对称', value: 'sym' }, { label: '不对称', value: 'asym' }], { value: mode, onChange: v => { stopAnim(); mode = v; upd(); } });
          const sA = W.slider({ label: '$a$', min: 0.2, max: 2.6, step: 0.05, value: a, fmt: v => f2(v), onInput: v => { stopAnim(); a = Math.round(v * 100) / 100; upd(); } });
          const sB = W.slider({ label: '$b$', min: -1.2, max: 1.2, step: 0.05, value: b, color: 'gold', fmt: v => f2(v), onInput: v => { stopAnim(); b = Math.round(v * 100) / 100; upd(); } });
          const play = W.btn('拆成三步', () => startAnim(), { small: true, icon: 'playbtn' });
          F.controls.append(seg, sA, sB, play);
          const ro = W.readouts(fig);
          const rL1 = W.readout('$\\lambda_1$', { parent: ro, color: 'blue' });
          const rL2 = W.readout('$\\lambda_2$', { parent: ro, color: 'green' });
          const rAng = W.readout('两条特征直线的夹角', { parent: ro });
          function stopAnim() { if (loop) { loop.stop(); loop = null; } s = null; }
          function startAnim() {
            stopAnim();
            if (mode !== 'sym') { mode = 'sym'; seg.value = 'sym'; }
            if (info().kind !== 'two') return;
            let t = 0;
            // 每步 1.6 秒，步与步之间停 0.45 秒
            loop = U.loop(dt => {
              t += dt;
              const k = Math.floor(t / 2.05), r = t - k * 2.05;
              s = Math.min(3, k + Math.min(1, r / 1.6));
              p.request(); upd(true);
              if (t >= 3 * 2.05) { loop = null; s = null; upd(); done(); return false; }
            });
          }
          function done() {
            if (got) return;
            got = true; ctx.award('c5-spectral');
            more(ctx, text, W.callout(null, { kind: 'good', title: '三步合起来就是 A', text: [
              '转过去、沿坐标轴伸缩、再转回来：$Q\\Lambda Q^{\\mathsf T}=A$。在特征向量的坐标里，对称矩阵只做最简单的事——每个方向各自伸缩。',
              '这也说明了为什么椭圆的长轴、短轴就是两条特征直线：单位圆先被转了一下（还是单位圆），再沿两条垂直的轴拉伸，最后整体转回去。',
            ] }));
          }
          function upd(quiet) {
            const I = info();
            if (I.kind === 'all') { rL1.set('1'); rL2.set('1'); rAng.set('每个方向都是'); }
            else if (I.kind === 'one') { rL1.set('1'); rL2.set('1（重根）'); rAng.set('只有一条'); }
            else {
              rL1.set(f2(I.vals[0])); rL2.set(f2(I.vals[1]));
              const d = lineDiff(Math.atan2(I.vecs[0][1], I.vecs[0][0]) / D2R, Math.atan2(I.vecs[1][1], I.vecs[1][0]) / D2R);
              rAng.set(U.fmt(d, 1, { fixed: true }) + '°');
            }
            if (!quiet) F.setCaption(mode === 'sym'
              ? '对称：右上角和左下角都是 $b$（金色）。不管 $a$、$b$ 取什么，蓝线与绿线都垂直，并且就是紫色椭圆的长轴与短轴。'
              : '不对称：左下角是 $0$。特征直线（墨色虚线）一般不垂直，也不再是椭圆的轴。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 讲解：哪个方向最伸展 ================= */
      {
        id: 'variance', kind: 'lesson', title: '哪个方向最伸展',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '要让电脑找"最长的方向"，得先把"沿某个方向散得多开"写成一个能算的数，再求它的最大值。二维里可以转着试；终章的数据有 600 维，方向多得试不完。' });
          U.paras(text, [
            '取一个单位方向 $\\ck{\\vec u}$。每个点 $\\cx{\\vec x_i}$（先减去中心）在 $\\vec u$ 上的影子长度是 $\\vec u\\cdot\\vec x_i$（第二章的投影），画成{b|紫点}。这些影子的方差，就是"沿 $\\vec u$ 散得多开"：',
            '$$\\frac1n\\sum_i(\\vec u\\cdot\\vec x_i)^2=\\frac1n\\sum_i\\vec u^{\\mathsf T}\\vec x_i\\,\\vec x_i^{\\mathsf T}\\vec u=\\ck{\\vec u}^{\\mathsf T}C\\,\\ck{\\vec u}$$',
            '协方差矩阵 $C$ 把**所有方向**上的方差一次装下了：给出方向，左右各乘一次，就是那个方向上的方差。',
            '右图拖动{k|蓝线}（或按"转一圈"），下面的小图记下 $\\vec u^{\\mathsf T}C\\vec u$ 怎样随方向变化。**找到它最大的地方。**',
          ]);

          const CL = [
            { label: '细长', th: 28, s1: 1.35, s2: 0.42 },
            { label: '稍胖', th: -40, s1: 1.2, s2: 0.78 },
            { label: '接近圆', th: 64, s1: 1.0, s2: 0.88 },
          ];
          let ci = 0, th = 118, sweep = null, swept = 0, hold = 0, got = false;
          let P = [], Cm = null, E = null;
          function load(i) { ci = i; const o = CL[i]; P = cloud(Z90, o.th * D2R, o.s1, o.s2); Cm = stats(P).C; E = eigS(Cm); }
          load(0);
          const vAt = t => { const u = dirv(t); return u[0] * u[0] * Cm[0][0] + 2 * u[0] * u[1] * Cm[0][1] + u[1] * u[1] * Cm[1][1]; };
          const tot = () => Cm[0][0] + Cm[1][1];
          const a1 = () => E.th / D2R, a2 = () => fold90(E.th / D2R + 90);
          const at = () => (lineDiff(th, a1()) < 0.05 ? 1 : lineDiff(th, a2()) < 0.05 ? 2 : 0);
          const F = W.figure(fig, { title: '沿一个方向的方差', legend: [['gold', '数据点'], ['blue', '方向 $\\vec u$'], ['violet', '投影'], ['accent', '误差']] });
          const p = new Plot(F.body, plane({
            xmin: -3.2, xmax: 3.2, ymin: -2.25, ymax: 2.25, height: 310,
            draw(p) {
              const c = C(), u = dirv(th), k = at(), col = k === 2 ? c.green : c.blue;
              fullLine(p, [0, 0], u, { color: col, width: 2.4 });
              P.forEach(([x, y]) => { const s = x * u[0] + y * u[1]; p.seg(x, y, s * u[0], s * u[1], { color: c.accent, width: 1, alpha: 0.45, glow: false }); });
              P.forEach(([x, y]) => p.dot(x, y, { color: c.gold, r: 2.9, ring: 0, glow: false, alpha: 0.9 }));
              P.forEach(([x, y]) => { const s = x * u[0] + y * u[1]; p.dot(s * u[0], s * u[1], { color: c.violet, r: 2.3, ring: 0, glow: false, alpha: 0.85 }); });
              p.dot(0, 0, { color: c.ink, r: 3.2 });
              if (k) p.texPx('ax', k === 1 ? '\\ck{\\text{第一主轴：}\\lambda_1=' + tn(E.l1) + '}' : '\\ci{\\text{第二主轴：}\\lambda_2=' + tn(E.l2) + '}', p.X(2.3 * u[0]), p.Y(2.3 * u[1]) + (u[1] >= 0 ? -16 : 16), { size: 13.5, bg: true });
            },
          }));
          const VMAX = () => Math.max(...CL.map((o, i) => (i === ci ? E.l1 : 0))) * 1.18 + 0.05;
          const q = new Plot(F.body, {
            xmin: -8, xmax: 188, ymin: -0.08, ymax: 2.2, height: 112, grid: false, axes: false,
            draw(q) {
              const c = C(), g = q.ctx;
              q.seg(0, 0, 180, 0, { color: c.axis, width: 1, glow: false });
              q.seg(0, E.l1, 180, E.l1, { color: c.blue, width: 1, dash: [4, 4], alpha: 0.75, glow: false });
              q.seg(0, E.l2, 180, E.l2, { color: c.green, width: 1, dash: [4, 4], alpha: 0.75, glow: false });
              const pts = []; for (let t = 0; t <= 180; t += 1) pts.push([t, vAt(t - 90)]);
              q.path(pts, { color: c.ink, width: 1.8, alpha: 0.85, glow: false });
              const mk = t => ((fold90(t) + 90) % 180);
              q.dot(mk(a1()), E.l1, { color: c.blue, r: 3.6 });
              q.dot(mk(a2()), E.l2, { color: c.green, r: 3.6 });
              const xt = mk(th);
              q.seg(xt, 0, xt, vAt(th), { color: c.gold, width: 1.2, dash: [3, 3], alpha: 0.9, glow: false });
              q.dot(xt, vAt(th), { color: c.gold, r: 4.4 });
              q.labelPx('uᵀCu', 6, 11, { size: 11, color: c.muted });
              q.labelPx('λ₁', q.W - 6, q.Y(E.l1) - 8, { size: 11, color: c.blue, align: 'right' });
              q.labelPx('λ₂', q.W - 6, q.Y(E.l2) + 9, { size: 11, color: c.green, align: 'right' });
              ['−90°', '−45°', '0°', '45°', '90°'].forEach((s, i) => q.labelPx(s, q.X(i * 45), q.H - 7, { size: 10, num: true, color: c.muted, align: 'center' }));
              void g;
            },
          });
          q.pointer({ down: x => { stopSweep(); setTh(x - 90); }, move: (x, y, pressed) => { if (pressed) setTh(x - 90); } });
          p.handle({ get: () => LA.scale(dirv(th), 2.4), set: (x, y) => { stopSweep(); setTh(Math.atan2(y, x) / D2R); }, color: () => (at() === 2 ? C().green : C().blue) });
          const seg = W.seg(CL.map((o, i) => ({ label: o.label, value: i })), { value: ci, onChange: v => { stopSweep(); load(v); q.setView(-8, 188, -0.08, VMAX()); setTh(th); } });
          const play = W.playBtn(on => { if (on) startSweep(); else stopSweep(); }, { small: true, label: '转一圈' });
          F.controls.append(seg, play);
          q.setView(-8, 188, -0.08, VMAX());
          const ro = W.readouts(fig);
          const rT = W.readout('方向', { parent: ro, color: 'blue' });
          const rV = W.readout('$\\vec u^{\\mathsf T}C\\vec u$', { parent: ro, color: 'blue' });
          const rE = W.readout('误差平方的平均', { parent: ro, color: 'accent' });
          const rS = W.readout('两者之和', { parent: ro });
          function setTh(t, noSnap) {
            t = fold90(t);
            if (!noSnap) for (const a of [a1(), a2()]) if (lineDiff(t, a) < 2) { t = a; break; }
            th = t; upd();
          }
          function startSweep() {
            stopSweep(); swept = 0; hold = 0; play.playing = true;
            sweep = U.loop(dt => {
              if (hold > 0) { hold -= dt; return; }
              const step = 40 * dt;
              const hits = [a1(), a2()].map(a => ((a - th) % 180 + 180) % 180).filter(d => d > 0.02 && d <= step).sort((x, y) => x - y);
              if (hits.length) { setTh(th + hits[0], true); swept += hits[0]; hold = 1.1; }
              else { setTh(th + step, true); swept += step; }
              if (swept >= 180) stopSweep();
            });
          }
          function stopSweep() { if (sweep) { sweep.stop(); sweep = null; } if (play.playing) play.playing = false; }
          function upd() {
            const v = vAt(th), T = tot();
            rT.set(Math.round(th) + '°');
            rV.set(f2(v, 3)); rE.set(f2(T - v, 3)); rS.set(f2(T, 3));
            F.setCaption(at() === 1 ? '在第一主轴上：方差最大，误差最小。' : at() === 2 ? '在第二主轴上：方差最小（与第一主轴垂直）。' : '示意数据，90 个点。"接近圆"的点云，各个方向的方差差不多——主轴就很难找准。');
            p.request(); q.request();
            if (!got && at() === 1) { got = true; ctx.award('c5-var'); reveal(); }
          }
          function reveal() {
            const tmp = el('div');
            W.keybox(tmp, {
              title: '最伸展的方向',
              tex: '\\max_{|\\vec u|=1}\\ \\ck{\\vec u}^{\\mathsf T}C\\,\\ck{\\vec u}=\\ck{\\lambda_1},\\qquad \\text{取到最大值时 }\\vec u=\\ck{\\vec q_1}',
              note: '沿单位方向的方差，最大是 $C$ 最大的特征值，方向是对应的特征向量——**第一主轴**。最小是 $\\lambda_2$，在与它垂直的第二主轴上。',
            });
            W.steps(tmp, [
              '把 $\\vec u$ 写成两条主轴的组合：$\\vec u=c_1\\ck{\\vec q_1}+c_2\\ci{\\vec q_2}$。主轴互相垂直、长度为 1，所以 $c_1^2+c_2^2=1$（勾股定理）。',
              '$C\\vec u=c_1\\lambda_1\\vec q_1+c_2\\lambda_2\\vec q_2$，再与 $\\vec u$ 做内积（$\\vec q_1\\cdot\\vec q_2=0$）：$\\vec u^{\\mathsf T}C\\vec u=\\lambda_1c_1^2+\\lambda_2c_2^2$。',
              '这是 $\\lambda_1$ 与 $\\lambda_2$ 的加权平均（权重 $c_1^2+c_2^2=1$），所以不超过 $\\lambda_1$；只有 $\\vec u=\\pm\\vec q_1$ 时取到。最小值 $\\lambda_2$ 在 $\\vec q_2$ 上。',
            ]);
            U.paras(tmp, [
              '再看{t|朱色}的误差：每个点到中心的距离平方 = 影子的平方 + 误差的平方（勾股定理）。平均起来，"沿 $\\vec u$ 的方差 + 误差平方的平均"等于总方差，不随方向改变（第四个读数）。所以**方差最大的方向，就是误差最小的方向**——正是皮尔逊那条最贴近的直线。',
            ]);
            W.callout(tmp, { kind: 'note', title: '封面上的蓝线', text: '本卷封面上那条转动的蓝线，找的就是它：读数"沿蓝线的方差 / 总方差"在主轴上最大，此刻所有点的误差线也最短。' });
            W.callout(tmp, { kind: 'world', title: '终极问题', text: [
              '600 维、20 万维时也一样：$\\vec u^{\\mathsf T}C\\vec u$ 的最大值是 $C$ 最大的特征值，方向是第一主轴；只在与它垂直的方向里再找最大，就是第二主轴。诺文布雷地图的两个方向，就是这样找到的。',
            ] });
            more(ctx, text, Array.from(tmp.children));
          }
          upd();
        },
      },

      /* ================= 6 应用 · 心理学：一般智力因素 ================= */
      {
        id: 'spearman', kind: 'world', tag: '心理学', title: '一般智力因素',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1904 年，英国心理学家**斯皮尔曼**发表《客观测定与度量的"一般智力"》。他手里有一所预备学校男孩们的古典语文、法语、英语、数学成绩，还有音高辨别和音乐的测验。',
            '他发现：这些成绩两两**都是正相关**——一科好的学生，别的科也常常不错；而且相关的强弱排成整齐的次序：古典语文、法语、英语、数学……他推测背后有一个共同的因素，叫它"一般智力因素" $g$。',
            '今天的说法：先把每门课标准化（减平均、除以标准差），协方差矩阵就成了**相关矩阵**：对角线都是 1，其余是两两的相关系数。它的第一主轴，几乎就是斯皮尔曼的 $g$。',
            '右图是一张**示意**的相关矩阵（不是斯皮尔曼的原始数字）。拖"共同因素"，相关整体变强变弱；右边的柱子是第一主轴的六个分量：它们**同号**——每门课都朝同一个方向，说的是"总体好不好"。',
            '再拖"文理之分"，切到第二主轴（{i|绿}）：前三门一个符号，后三门另一个——"偏语文还是偏数学、音乐"。它与第一主轴垂直：描述的变化与"总体好不好"互不相关。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '相关矩阵对称，主轴互相垂直；矩阵里全是正数时，第一特征向量的分量全为正（卷二第七章，佩龙—弗罗贝尼乌斯定理）。$\\lambda_1/6$ 就是第一主轴解释的那一份。' });
          W.callout(text, { kind: 'think', title: '小心', text: '斯皮尔曼用的是"因子分析"，与主成分分析相近但不相同；智力能不能用一个数概括，心理学界至今仍有争论。1933 年霍特林的主成分论文，就登在《教育心理学杂志》上。' });

          const SUB = ['古典语文', '法语', '英语', '数学', '音高辨别', '音乐'];
          const LG = [0.92, 0.88, 0.84, 0.80, 0.72, 0.68], MG = [0.45, 0.45, 0.45, -0.3, -0.3, -0.3];
          let gs = 0.85, hs = 0.35, k = 0;
          let Rm = null, E = null, V = null;
          function compute() {
            Rm = LG.map((_, i) => LG.map((_, j) => (i === j ? 1 : gs * gs * LG[i] * LG[j] + hs * hs * MG[i] * MG[j])));
            E = LA.eigSym(Rm);
            V = [0, 1].map(c => E.vectors.map(r => r[c]));
            if (V[0].reduce((s, v) => s + v, 0) < 0) V[0] = V[0].map(v => -v);
            if (V[1][0] < 0) V[1] = V[1].map(v => -v);
          }
          compute();
          const F = W.figure(fig, { title: '六门课的相关矩阵（示意）与主轴', legend: [['gold', '相关系数'], ['blue', '第一主轴'], ['green', '第二主轴']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 330, grid: false, axes: false,
            draw(p) {
              const c = C(), g = p.ctx, n = 6;
              const lw = 64, top = 30, cs = Math.min((p.W * 0.58 - lw) / n, (p.H - top - 14) / n), x0 = lw, y0 = top;
              p.px(() => {
                for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
                  const v = Rm[i][j], x = x0 + j * cs, y = y0 + i * cs;
                  g.fillStyle = i === j ? Theme.a('ink2', 0.12) : v >= 0 ? Theme.a('gold', 0.07 + 0.8 * v) : Theme.a('ink2', 0.08 + 0.6 * -v);
                  g.fillRect(x + 1, y + 1, cs - 2, cs - 2);
                }
              });
              for (let i = 0; i < n; i++) {
                p.labelPx(SUB[i], x0 - 6, y0 + (i + 0.5) * cs, { size: 11, color: c.ink2, align: 'right' });
                for (let j = 0; j < n; j++) p.labelPx(i === j ? '1' : f2(Rm[i][j]), x0 + (j + 0.5) * cs, y0 + (i + 0.5) * cs, { size: Math.min(11, cs * 0.3), mono: true, color: i === j ? c.muted : Rm[i][j] > 0.45 ? c.panel : c.ink, align: 'center' });
              }
              // 右边：主轴的六个分量
              const bx0 = x0 + n * cs + 30, bx1 = p.W - 14, mid = (bx0 + bx1) / 2, half = (bx1 - bx0) / 2 - 4;
              const v = V[k], col = k ? c.green : c.blue;
              g.save(); g.strokeStyle = c.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(mid, y0 - 4); g.lineTo(mid, y0 + n * cs + 4); g.stroke(); g.restore();
              for (let i = 0; i < n; i++) {
                const w = v[i] / 0.75 * half, y = y0 + (i + 0.5) * cs;
                p.px(() => { g.fillStyle = Theme.a(col, 0.8); g.fillRect(Math.min(mid, mid + w), y - cs * 0.28, Math.abs(w), cs * 0.56); });
                p.labelPx(f2(v[i]), mid + w + (w >= 0 ? 5 : -5), y, { size: 10.5, mono: true, color: col, align: w >= 0 ? 'left' : 'right' });
              }
              p.labelPx(k ? '第二主轴的分量' : '第一主轴的分量', mid, 14, { size: 11.5, color: col, align: 'center' });
              p.labelPx('相关矩阵', x0 + n * cs / 2, 14, { size: 11.5, color: c.muted, align: 'center' });
            },
          });
          const sG = W.slider({ label: '共同因素', min: 0, max: 1, step: 0.01, value: gs, color: 'blue', fmt: v => f2(v), onInput: v => { gs = v; compute(); upd(); } });
          const sH = W.slider({ label: '文理之分', min: 0, max: 0.8, step: 0.01, value: hs, color: 'green', fmt: v => f2(v), onInput: v => { hs = v; compute(); upd(); } });
          const seg = W.seg([{ label: '第一主轴', value: 0 }, { label: '第二主轴', value: 1 }], { value: k, onChange: v => { k = v; upd(); } });
          F.controls.append(sG, sH, seg);
          const ro = W.readouts(fig);
          const rL1 = W.readout('$\\lambda_1$', { parent: ro, color: 'blue' });
          const rS = W.readout('第一主轴解释', { parent: ro, color: 'blue' });
          const rL2 = W.readout('$\\lambda_2$', { parent: ro, color: 'green' });
          const rM = W.readout('最小的相关系数', { parent: ro, color: 'gold' });
          function upd() {
            rL1.set(f2(E.values[0])); rS.set(Math.round(E.values[0] / 6 * 100) + '%'); rL2.set(f2(E.values[1]));
            let mn = 1; Rm.forEach((r, i) => r.forEach((v, j) => { if (i !== j) mn = Math.min(mn, v); }));
            rM.set(f2(mn));
            const allPos = V[0].every(v => v > 0);
            F.setCaption(k === 0
              ? (allPos ? '第一主轴的分量全是正的：六门课一起好、一起差——这就是"总体"的那个方向。' : '共同因素太弱时，第一主轴不再是"总体好不好"。')
              : (hs < 0.08 ? '"文理之分"接近 0 时，第二主轴几乎说不出什么——剩下的只是噪声。' : '第二主轴：前三门与后三门符号相反，描述"偏哪一边"。它与第一主轴垂直。'));
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用 · 金融：收益率曲线 ================= */
      {
        id: 'yield', kind: 'world', tag: '金融', title: '收益率曲线的三种动作',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '买美国国债就是借钱给美国政府：借 3 个月、2 年、10 年、30 年，利率各不相同。把各个期限的利率连成一条线，叫**收益率曲线**。它每天都在动——10 个期限就是 10 个数一起动，每天是 10 维空间里的一个点。',
            '1991 年，利特曼与沙因克曼发表《影响债券收益的共同因素》：用主成分分析，几乎全部的变动只来自三个方向，他们叫它们**水平**（整条曲线一起升降）、**陡度**（短端与长端反向）、**曲率**（中段与两端反向）。',
            '右上图：一组**示意**数据（按这种结构生成的 750 个交易日、10 个期限的每日变化）算出的前三条主轴。右下图：某一天的实际变化（{x|金点}）和只用前 $k$ 条主轴的重建（{b|紫线}）；{t|朱色}是重建的误差。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '$10\\times10$ 的协方差矩阵对称，有 10 条互相垂直的主轴。每天的变化 = 它在各条主轴上的投影之和（第四章：在正交基上，坐标就是内积）。只留前几项，就是把 10 维压成 3 维。' });
          U.paras(text, ['交易员用这三个数描述、对冲利率风险：先管住"水平"，再管"陡度"，剩下的往往已经很小。']);

          const Y = yieldData(), n = Y.TAU.length;
          let K = 1, di = 0;
          const day = () => Y.X[Y.pick[di % Y.pick.length]];
          const recon = (x, k) => { const c = Y.coef(x); return Y.mu.map((m, i) => m + Y.V.slice(0, k).reduce((s, v, j) => s + c[j] * v[i], 0)); };
          const F = W.figure(fig, { title: '前三条主轴，与某一天的变化', legend: [['blue', '水平'], ['green', '陡度'], ['ink2', '曲率', 'dash'], ['gold', '实际'], ['violet', '重建']] });
          const xl = i => i;
          const p1 = new Plot(F.body, {
            xmin: -0.6, xmax: n - 0.4, ymin: -0.62, ymax: 0.8, height: 190, grid: false, axes: false,
            draw(p) {
              const c = C();
              p.seg(-0.6, 0, n, 0, { color: c.ink2, width: 1, alpha: 0.45, dash: [3, 4], glow: false });
              const cols = [c.blue, c.green, c.ink2];
              [2, 1, 0].forEach(k => {
                const on = k < K, pts = Y.V[k].map((v, i) => [xl(i), v]);
                p.path(pts, { color: cols[k], width: on ? 2.4 : 1.2, alpha: on ? 1 : 0.3, dash: k === 2 ? [6, 4] : null, glow: on });
                pts.forEach(q => p.dot(q[0], q[1], { color: cols[k], r: on ? 3.2 : 2, alpha: on ? 1 : 0.35, glow: false, ring: 0 }));
              });
              p.labelPx('主轴的 10 个分量（按期限）', 8, 11, { size: 11, color: c.muted });
            },
          });
          let M = 20;
          const p2 = new Plot(F.body, {
            xmin: -0.6, xmax: n - 0.4, ymin: -20, ymax: 20, height: 190, grid: false, axes: false,
            draw(p) {
              const c = C(), x = day(), r = recon(x, K);
              p.seg(-0.6, 0, n, 0, { color: c.ink2, width: 1, alpha: 0.45, dash: [3, 4], glow: false });
              p.labelPx('0', p.W - 6, p.Y(0), { size: 10, mono: true, color: c.muted, align: 'right' });
              x.forEach((v, i) => p.seg(xl(i), v, xl(i), r[i], { color: c.accent, width: 2, alpha: 0.85, glow: false }));
              p.path(r.map((v, i) => [xl(i), v]), { color: c.violet, width: 2.4 });
              x.forEach((v, i) => p.dot(xl(i), v, { color: c.gold, r: 4 }));
              Y.LBL.forEach((s, i) => p.labelPx(s, p.X(xl(i)), p.H - 8, { size: 10, color: c.muted, align: 'center' }));
              p.labelPx('这一天的变化（基点）', 8, 11, { size: 11, color: c.muted });
              [M * 0.8, -M * 0.8].forEach(v => p.labelPx((v > 0 ? '+' : '−') + Math.round(Math.abs(v)), p.W - 6, p.Y(v), { size: 10, mono: true, color: c.muted, align: 'right' }));
            },
          });
          const seg = W.seg([{ label: '只用水平', value: 1 }, { label: '＋陡度', value: 2 }, { label: '＋曲率', value: 3 }], { value: K, onChange: v => { K = v; upd(); } });
          seg.classList.add('z3s-seg');
          F.controls.append(seg, W.btn('换一天', () => { di++; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          const ro = W.readouts(fig);
          const rS = W.readout('前 k 条主轴解释', { parent: ro, color: 'blue' });
          const rE = W.readout('这一天的重建误差', { parent: ro, color: 'accent' });
          const rC = W.readout('这一天的三个坐标', { parent: ro });
          function upd() {
            const x = day(), r = recon(x, K), c = Y.coef(x);
            M = Math.max(10, Math.ceil(Math.max(...x.map(Math.abs), ...r.map(Math.abs)) * 1.25));
            p2.setView(-0.6, n - 0.4, -M, M * 1.3);
            rS.setLabel('前 ' + K + ' 条主轴解释');
            rS.set(f2(Y.share.slice(0, K).reduce((s, v) => s + v, 0) * 100, 1) + '%');
            rE.set(f2(Math.sqrt(x.reduce((s, v, i) => s + (v - r[i]) ** 2, 0) / n), 1) + ' 基点');
            rC.set(c.map(v => (v >= 0 ? '+' : '−') + f2(Math.abs(v), 1)).join('　'));
            F.setCaption('1 基点 = 0.01 个百分点。示意数据：' + Y.D + ' 个交易日。水平一条主轴就解释了约 ' + Math.round(Y.share[0] * 100) + '% 的方差。');
            p1.request(); p2.request();
          }
          upd();
        },
      },

      /* ================= 8 应用 · 气候科学：厄尔尼诺 ================= */
      {
        id: 'enso', kind: 'world', tag: '气候科学', title: '厄尔尼诺的形状',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '秘鲁的渔民很早就注意到：有些年份，圣诞节前后海水变暖，鱼群不见了。他们把这股暖流叫作 **El Niño**（圣婴）。今天知道，这是整个热带太平洋的海温与大气一起起伏，每隔两到七年来一次，牵动全世界的天气。',
            '气象学家手里是一张张海温图：每个月一张，每张几百、几千个格点。1956 年，**洛伦茨**（后来以"蝴蝶效应"闻名）在麻省理工学院的一份报告里把主成分分析引进气象学，叫它**经验正交函数**（EOF）：每个格点是一个维度，每个月的海温图是这个高维空间里的一个点。',
            '右图：**示意**的热带太平洋网格（15×7 个格点）上 40 年、每个月的海温异常——比常年偏暖为{x|金}、偏冷为灰蓝。拖动月份或按播放，看暖水来去。',
            '切到"第一模态"：$105\\times105$ 协方差矩阵的第一条主轴画成一张图——东太平洋赤道上一条暖舌，这就是厄尔尼诺的样子。下面的{k|蓝线}是每个月在这条主轴上的坐标，它的一个个高峰就是一次次厄尔尼诺。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: [
            '主轴互相垂直，所以叫"正交"函数。每个月的海温图 ≈ 平均 + 第一模态 × 它的坐标 + 第二模态 × 它的坐标 + ……：105 个数，压成两三个数就抓住了大半。',
          ] });

          const D = ensoData(), NX = D.LON.length, NY = D.LAT.length;
          let mode = 'sst', t = D.PC[0].indexOf(Math.max(...D.PC[0])), loop = null;     // 开场停在最强的一次厄尔尼诺
          const COLD = '#8FA3BF';
          const F = W.figure(fig, { title: '热带太平洋的海温异常（示意）', legend: [['gold', '偏暖'], ['ink2', '偏冷'], ['blue', '第一模态的坐标'], ['green', '第二模态的坐标']] });
          const lay = p => { const ml = 34, mr = 10, mt = 20, mh = Math.round(p.H * 0.47); return { ml, mr, mt, mh, cw: (p.W - ml - mr) / NX, ch: mh / NY, ty0: mt + mh + 30, ty1: p.H - 18 }; };
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 360, grid: false, axes: false,
            draw(p) {
              const c = C(), g = p.ctx, Lo = lay(p);
              const field = mode === 'sst' ? D.X[t] : D.EOF[mode === 'eof1' ? 0 : 1];
              const vmax = mode === 'sst' ? 2.0 : Math.max(...field.map(Math.abs));
              p.px(() => {
                for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
                  const v = field[j * NX + i] / vmax, a = U.clamp(Math.abs(v), 0, 1);
                  g.fillStyle = v >= 0 ? Theme.a('gold', 0.05 + 0.9 * a) : Theme.a(COLD, 0.05 + 0.85 * a);
                  g.fillRect(Lo.ml + i * Lo.cw + 0.5, Lo.mt + j * Lo.ch + 0.5, Lo.cw - 1, Lo.ch - 1);
                }
                g.strokeStyle = c.ink2; g.globalAlpha = 0.5; g.lineWidth = 1; g.setLineDash([3, 3]);
                g.beginPath(); g.moveTo(Lo.ml, Lo.mt + 3.5 * Lo.ch); g.lineTo(p.W - Lo.mr, Lo.mt + 3.5 * Lo.ch); g.stroke(); g.setLineDash([]);
              });
              p.labelPx('赤道', Lo.ml - 4, Lo.mt + 3.5 * Lo.ch, { size: 10, color: c.muted, align: 'right' });
              p.labelPx('15°N', Lo.ml - 4, Lo.mt + 0.5 * Lo.ch, { size: 9.5, num: true, color: c.muted, align: 'right' });
              p.labelPx('15°S', Lo.ml - 4, Lo.mt + 6.5 * Lo.ch, { size: 9.5, num: true, color: c.muted, align: 'right' });
              [[150, '150°E'], [180, '180°'], [210, '150°W'], [240, '120°W'], [270, '90°W']].forEach(([lo, s]) => p.labelPx(s, Lo.ml + ((lo - 130) / 10 + 0.5) * Lo.cw, Lo.mt + Lo.mh + 10, { size: 9.5, num: true, color: c.muted, align: 'center' }));
              p.labelPx('← 亚洲、澳洲', Lo.ml + 2, 9, { size: 10, color: c.muted });
              p.labelPx('南美洲 →', p.W - Lo.mr - 2, 9, { size: 10, color: c.muted, align: 'right' });
              const ttl = mode === 'sst' ? '第 ' + (Math.floor(t / 12) + 1) + ' 年 ' + (t % 12 + 1) + ' 月' : mode === 'eof1' ? '第一模态（第一主轴）' : '第二模态（第二主轴）';
              p.labelPx(ttl, (Lo.ml + p.W) / 2, 9, { size: 11, color: mode === 'eof1' ? c.blue : mode === 'eof2' ? c.green : c.ink, align: 'center', bg: true });
              // 下面：每个月在两条主轴上的坐标（除以标准差）
              const X = m => Lo.ml + (p.W - Lo.ml - Lo.mr) * m / (D.T - 1), Yv = v => (Lo.ty0 + Lo.ty1) / 2 - U.clamp(v, -3.2, 3.2) / 3.2 * (Lo.ty1 - Lo.ty0) / 2;
              p.px(() => {
                g.strokeStyle = c.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(Lo.ml, Yv(0)); g.lineTo(p.W - Lo.mr, Yv(0)); g.stroke();
                [[1, c.green, mode === 'eof2' ? 1.8 : 1.1, mode === 'eof2' ? 0.95 : 0.5], [0, c.blue, mode === 'eof2' ? 1.1 : 1.8, mode === 'eof2' ? 0.5 : 0.95]].forEach(([k, col, w, a]) => {
                  g.strokeStyle = col; g.lineWidth = w; g.globalAlpha = a; g.beginPath();
                  D.PC[k].forEach((v, m) => { const x = X(m), y = Yv(v / D.sd[k]); if (m) g.lineTo(x, y); else g.moveTo(x, y); });
                  g.stroke(); g.globalAlpha = 1;
                });
                g.strokeStyle = c.gold; g.lineWidth = 1.4; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(X(t), Lo.ty0 - 4); g.lineTo(X(t), Lo.ty1 + 2); g.stroke(); g.setLineDash([]);
              });
              p.dot(p.ix(X(t)), p.iy(Yv(D.PC[0][t] / D.sd[0])), { color: c.gold, r: 4 });
              for (let y = 0; y <= 40; y += 10) p.labelPx(y ? '第 ' + y + ' 年' : '0', X(Math.min(D.T - 1, y * 12)), p.H - 7, { size: 9.5, color: c.muted, align: y === 40 ? 'right' : y ? 'center' : 'left' });
              p.labelPx('每个月的坐标', Lo.ml + 2, Lo.ty0 - 10, { size: 10, color: c.muted });
            },
          });
          const setT = m => { t = U.clamp(Math.round(m), 0, D.T - 1); sT.value = t; upd(); };
          p.pointer({
            down: (x, y) => { const Lo = lay(p), py = p.H - y * p.H; if (py < Lo.ty0 - 14) return; stopPlay(); setT((x * p.W - Lo.ml) / (p.W - Lo.ml - Lo.mr) * (D.T - 1)); },
            move: (x, y, pressed) => { if (!pressed) return; const Lo = lay(p); setT((x * p.W - Lo.ml) / (p.W - Lo.ml - Lo.mr) * (D.T - 1)); },
          });
          const seg = W.seg([{ label: '海温', value: 'sst' }, { label: '第一模态', value: 'eof1' }, { label: '第二模态', value: 'eof2' }], { value: mode, onChange: v => { mode = v; upd(); } });
          const sT = W.slider({ label: '月份', min: 0, max: D.T - 1, step: 1, value: t, color: 'gold', fmt: v => (Math.floor(v / 12) + 1) + ' 年 ' + (v % 12 + 1) + ' 月', onInput: v => { stopPlay(); mode = 'sst'; seg.value = 'sst'; setT(v); } });
          const play = W.playBtn(on => { if (on) startPlay(); else stopPlay(); }, { small: true });
          F.controls.append(seg, sT, play);
          const ro = W.readouts(fig);
          const r1 = W.readout('第一模态解释', { parent: ro, color: 'blue' });
          const r2 = W.readout('第二模态解释', { parent: ro, color: 'green' });
          const rP = W.readout('这个月的第一坐标', { parent: ro, color: 'blue' });
          let acc = 0;
          function startPlay() { stopPlay(); play.playing = true; mode = 'sst'; seg.value = 'sst'; loop = U.loop(dt => { acc += dt * 8; if (acc >= 1) { const k = Math.floor(acc); acc -= k; setT((t + k) % D.T); } }); }
          function stopPlay() { if (loop) { loop.stop(); loop = null; } if (play.playing) play.playing = false; }
          function upd() {
            r1.set(f2(D.share[0] * 100, 1) + '%'); r2.set(f2(D.share[1] * 100, 1) + '%');
            const z = D.PC[0][t] / D.sd[0];
            rP.set((z >= 0 ? '+' : '−') + f2(Math.abs(z), 2) + ' 倍标准差');
            F.setCaption(mode === 'sst' ? (z > 1.2 ? '这个月东太平洋明显偏暖：一次厄尔尼诺。' : z < -1.2 ? '这个月东太平洋偏冷：拉尼娜（La Niña），与厄尔尼诺相反。' : '示意数据。点下面的曲线可以跳到那个月。')
              : mode === 'eof1' ? '第一模态：东太平洋赤道一条暖舌，西太平洋略冷。符号只是约定，反过来就是拉尼娜。' : '第二模态：与第一模态垂直，描述暖水偏中太平洋还是偏东。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 应用 · 人体测量：大小与体型 ================= */
      {
        id: 'body', kind: 'world', tag: '人体测量', title: '大小与体型',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const B = bodyData();
          U.paras(text, [
            '约 1490 年，达·芬奇画下《维特鲁威人》，旁边的笔记写道：人张开双臂的宽度等于他的身高——这条比例出自古罗马建筑师维特鲁威的《建筑十书》。',
            '量一群人的身高、臂展、腿长：三个数高度相关——个子高的人，臂展、腿也长。每个人是三维空间里的一个点，这团点像一根斜着的"雪茄"。',
            '右图：**示意**的 ' + B.P.length + ' 个人（按成年人的大致量级生成，单位厘米），已减去平均值。拖动画面转着看：$3\\times3$ 的协方差矩阵对称，**三条主轴互相垂直**。',
            '{k|第一主轴}的三个分量同号：三样一起变大，就是"整体大小"，一条轴解释了约 ' + Math.round(B.share[0] * 100) + '% 的方差。{i|第二主轴}主要是腿长，而且与另外两样反号：同样的个子，腿长一点还是短一点——"体型比例"。',
            '拖下面两个滑块，沿两条主轴走，看右边的小人怎么变（{b|紫色}：用两个坐标重建出来的人）。',
            '1960 年，约利克尔与莫西曼量了一批彩龟的甲壳（长、宽、高），用主成分分析把"大小"与"形状"分开，成为生物形态学的经典做法。服装、座舱的尺寸设计，也常用主成分来概括几十个人体尺寸。',
          ]);

          const view = { yaw: -0.7, pitch: 0.32 };
          let s1 = 1.2, s2 = -1.5;
          const person = () => B.mu.map((m, j) => m + s1 * B.sd[0] * B.V[0][j] + s2 * B.sd[1] * B.V[1][j]);
          const F = W.figure(fig, { title: '身高 · 臂展 · 腿长（示意）', legend: [['gold', '一个人'], ['blue', '第一主轴'], ['green', '第二主轴'], ['ink2', '第三主轴', 'dash'], ['violet', '重建的人']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 360, grid: false, axes: false,
            draw(p) {
              const c = C(), g = p.ctx;
              const cw = p.W * 0.64, sc = Math.min(cw, p.H) / (2.3 * 31);
              const cam = LA.cam({ yaw: view.yaw, pitch: view.pitch, scale: sc, cx: cw * 0.52, cy: p.H * 0.52 });
              // 坐标轴（墨色）
              [['身高', [24, 0, 0]], ['臂展', [0, 24, 0]], ['腿长', [0, 0, 24]]].forEach(([s, e]) => {
                LA.line3(p, cam, [[0, 0, 0], e], { color: c.ink2, width: 1, alpha: 0.5, glow: false });
                const q = cam.P(e[0] * 1.1, e[1] * 1.1, e[2] * 1.1);
                p.labelPx(s, q[0], q[1], { size: 10.5, color: c.muted, align: 'center' });
              });
              p.px(() => {
                g.fillStyle = Theme.a('gold', 0.78);
                B.Dc.forEach(r => { const q = cam.P(r[0], r[1], r[2]); g.beginPath(); g.arc(q[0], q[1], 2.1, 0, 2 * Math.PI); g.fill(); });
              });
              [[0, c.blue, 2.4, null], [1, c.green, 2.4, null], [2, c.ink2, 1.4, [5, 4]]].forEach(([k, col, w, dash]) => {
                const L2 = 2.6 * B.sd[k], v = B.V[k];
                LA.line3(p, cam, [LA.scale(v, -L2), LA.scale(v, L2)], { color: col, width: w, dash, alpha: 0.95 });
              });
              const r = person().map((v, j) => v - B.mu[j]), q = cam.P(r[0], r[1], r[2]);
              p.dot(p.ix(q[0]), p.iy(q[1]), { color: c.violet, r: 5.5 });
              p.labelPx('拖动画面可以转着看', 10, p.H - 12, { size: 10.5, color: c.muted });
              // 右边：小人（真实比例）
              const px0 = cw + 6, pw = p.W - px0 - 8, base = p.H - 30;
              const k = Math.min((p.H - 70) / 205, (pw - 8) / 205), xc = px0 + pw / 2;
              const fig1 = (m, col, alpha, dash) => {
                const [Hh, Ar, Lg] = m, r0 = 0.065 * Hh, ys = base - 0.82 * Hh * k, yh = base - Lg * k, yhead = base - (Hh - r0) * k;
                g.save(); g.strokeStyle = col; g.globalAlpha = alpha; g.lineWidth = 2; g.lineCap = 'round'; g.setLineDash(dash || []);
                g.beginPath();
                g.moveTo(xc - Ar / 2 * k, ys); g.lineTo(xc + Ar / 2 * k, ys);
                g.moveTo(xc, yhead + r0 * k); g.lineTo(xc, yh);
                g.moveTo(xc, yh); g.lineTo(xc - 0.09 * Hh * k, base); g.moveTo(xc, yh); g.lineTo(xc + 0.09 * Hh * k, base);
                g.stroke();
                g.beginPath(); g.arc(xc, yhead, r0 * k, 0, 2 * Math.PI); g.stroke();
                g.restore();
              };
              p.px(() => {
                g.strokeStyle = c.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(px0, base + 0.5); g.lineTo(p.W - 6, base + 0.5); g.stroke();
              });
              fig1(B.mu, c.ink2, 0.45, [3, 3]);
              const m = person();
              fig1(m, c.violet, 1);
              p.labelPx('虚线：平均的人', xc, base + 14, { size: 10, color: c.muted, align: 'center' });
              p.labelPx('腿长 ÷ 身高 = ' + f2(m[2] / m[0], 3), xc, 14, { size: 10.5, mono: true, color: c.violet, align: 'center' });
            },
          });
          LA.orbit(p, view, { minPitch: -0.3, maxPitch: 1.4 });
          const sl1 = W.slider({ label: '沿第一主轴', min: -2.5, max: 2.5, step: 0.05, value: s1, color: 'blue', fmt: v => (v >= 0 ? '+' : '−') + f2(Math.abs(v), 1) + 'σ', onInput: v => { s1 = v; upd(); } });
          const sl2 = W.slider({ label: '沿第二主轴', min: -2.5, max: 2.5, step: 0.05, value: s2, color: 'green', fmt: v => (v >= 0 ? '+' : '−') + f2(Math.abs(v), 1) + 'σ', onInput: v => { s2 = v; upd(); } });
          F.controls.append(sl1, sl2);
          const ro = W.readouts(fig);
          const rH = W.readout('身高', { parent: ro, color: 'violet' });
          const rA = W.readout('臂展', { parent: ro, color: 'violet' });
          const rL = W.readout('腿长', { parent: ro, color: 'violet' });
          const rS = W.readout('三条主轴各解释', { parent: ro });
          function upd() {
            const m = person();
            rH.set(f2(m[0], 1)); rA.set(f2(m[1], 1)); rL.set(f2(m[2], 1));
            rS.set(B.share.map(v => Math.round(v * 1000) / 10 + '%').join(' · '));
            F.setCaption('σ 是沿那条主轴的标准差：第一主轴约 ' + f2(B.sd[0], 1) + ' 厘米，第二主轴只有约 ' + f2(B.sd[1], 1) + ' 厘米——体型的差别比大小的差别小得多。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 趣题：转到互不相关 ================= */
      {
        id: 'rotate', kind: 'puzzle', title: '转到互不相关',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '点云斜着的时候，$x$ 与 $y$ 相关：协方差不是 0。把坐标轴绕中心转一个角度 $\\theta$，换成新坐标 $(x\',y\')$，协方差也跟着变。',
            '问题：**转多少度，$x\'$ 与 $y\'$ 的协方差恰好是 0？** 三团点，每团先猜一个角度（逆时针为正），再拖金色手柄亲手转到位。',
          ]);
          const ROUNDS = [
            { th: 27, s1: 1.35, s2: 0.55 },
            { th: -52, s1: 1.25, s2: 0.62 },
            { th: 45, s1: 1.2, s2: 0.66 },
          ];
          let ri = 0, ang = 0, phase = 'guess', tw = null, hits = 0, got = false;
          let P = [], Cm = null, E = null;
          function load(i) { ri = i; const o = ROUNDS[i]; P = cloud(Z90, o.th * D2R, o.s1, o.s2); Cm = stats(P).C; E = eigS(Cm); ang = 0; phase = 'guess'; }
          load(0);
          const best = () => E.th / D2R;
          const nearest = v => best() + 90 * Math.round((v - best()) / 90);
          const Cp = t => { const R = R2(t * D2R); return mm2(mm2([[R[0][0], R[1][0]], [R[0][1], R[1][1]]], Cm), R); };
          const aligned = () => Math.abs(ang - nearest(ang)) < 0.05;
          const F = W.figure(fig, { title: '', legend: [['gold', '数据点'], ['ink2', '新坐标轴'], ['blue', '$x\'$ 在第一主轴上'], ['green', '$y\'$']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, plane({
            xmin: -3.1, xmax: 3.1, ymin: -2.3, ymax: 2.3, height: 360,
            draw(p) {
              const c = C(), u = dirv(ang), v = [-u[1], u[0]], ok = aligned();
              const big = ok && lineDiff(ang, best()) < 1;
              P.forEach(([x, y]) => p.dot(x, y, { color: c.gold, r: 3, ring: 0, glow: false, alpha: 0.9 }));
              fullLine(p, [0, 0], u, { color: ok ? (big ? c.blue : c.green) : c.ink, width: ok ? 2.4 : 1.6, alpha: ok ? 1 : 0.8 });
              fullLine(p, [0, 0], v, { color: ok ? (big ? c.green : c.blue) : c.ink, width: ok ? 2.4 : 1.6, alpha: ok ? 1 : 0.8, dash: ok ? null : [7, 5] });
              p.label('x′', 2.75 * u[0], 2.75 * u[1], { dy: -12, size: 15, math: true, color: c.ink, bg: true });
              p.label('y′', 1.95 * v[0], 1.95 * v[1], { dx: 12, size: 15, math: true, color: c.ink, bg: true });
              if (Math.abs(ang) > 0.5) p.arc(0, 0, 0.55, 0, ang * D2R, { color: c.ink2, width: 1.3, alpha: 0.7, glow: false });
              p.seg(0, 0, 0.9, 0, { color: c.ink2, width: 1, alpha: 0.6, glow: false });
              p.dot(0, 0, { color: c.ink, r: 3 });
              const M = Cp(ang), off = Math.abs(M[0][1]) < 0.005 ? '' : '\\ct';
              p.texPx('Cp', 'C\'=' + texM(M, 2, { off }), 12, 12, { ax: 0, ay: 0, size: 15, bg: true });
              p.texPx('C0', 'C=' + texM(Cm, 2), p.W - 12, 12, { ax: 1, ay: 0, size: 13, bg: true, alpha: 0.85 });
            },
          }));
          p.handle({
            get: () => LA.scale(dirv(ang), 2.3), color: 'gold', hidden: () => phase === 'guess',
            set: (x, y) => {
              if (tw) { tw.stop(); tw = null; }
              let t = Math.atan2(y, x) / D2R;
              const nr = nearest(t);
              if (Math.abs(t - nr) < 1.5) t = nr;
              ang = t; upd();
            },
          });
          const bNext = W.btn('下一团', () => { load(ri + 1); upd(); more(ctx, text, ask(ri)); }, { small: true, icon: 'right' });
          bNext.style.display = 'none';
          F.controls.append(bNext);
          const ro = W.readouts(fig);
          const rA = W.readout('转角 $\\theta$', { parent: ro, color: 'gold' });
          const rC = W.readout("$\\mathrm{Cov}(x',y')$", { parent: ro, color: 'accent' });
          const rV1 = W.readout("$\\mathrm{Var}(x')$", { parent: ro });
          const rV2 = W.readout("$\\mathrm{Var}(y')$", { parent: ro });
          function ask(i) {
            const box = el('div', { class: 'z3s-q' });
            L.p(box, '**第 ' + (i + 1) + ' 团**：坐标轴要转多少度？' + (i === 2 ? '（看一眼右上角的 $C$：两个方差一样大。）' : ''));
            const ni = W.numInput(box, {
              label: '转', unit: '度', placeholder: '例如 30', tol: 8,
              answer: () => nearest(U.parseNum(ni.input.value)),
              okText: '✓ 很接近！',
              noText: () => '差得有点远——转过去看看',
              onResult: (ok, v) => { ni.input.disabled = true; ni.querySelector('button').disabled = true; guessed(ok, v); },
            });
            return box;
          }
          function guessed(ok, v) {
            if (ok) hits++;
            phase = 'turn';
            const target = U.clamp(v, -180, 180);
            tw = U.tween(900, e => { ang = target * e; upd(); }, () => { tw = null; ang = target; upd(); }, U.sine);
          }
          function upd() {
            const M = Cp(ang);
            head.innerHTML = '第 ' + (ri + 1) + ' / ' + ROUNDS.length + ' 团';
            rA.set((ang >= 0 ? '' : '−') + U.fmt(Math.abs(ang), 1, { fixed: true }) + '°');
            rC.set(f2(M[0][1], 3)); rV1.set(f2(M[0][0], 3)); rV2.set(f2(M[1][1], 3));
            if (phase === 'guess') F.setCaption('先在左边填一个角度。');
            else if (aligned()) F.setCaption('转正了：$\\mathrm{Cov}(x\',y\')=0$。两个方差变成了 $\\lambda_1=' + tn(E.l1) + '$、$\\lambda_2=' + tn(E.l2) + '$，加起来仍是 $' + tn(Cm[0][0] + Cm[1][1]) + '$。');
            else F.setCaption('拖动金色手柄继续转，直到右上角 $C\'$ 的非对角元素变成 0。');
            p.request();
            if (phase === 'turn' && aligned() && !tw) roundDone();
          }
          function roundDone() {
            phase = 'done';
            if (!got) { got = true; ctx.award('c5-uncorr'); }
            if (ri < ROUNDS.length - 1) { bNext.style.display = ''; return; }
            bNext.style.display = 'none';
            const tmp = el('div');
            W.callout(tmp, { kind: hits >= 2 ? 'good' : 'think', title: '三团点，猜中 ' + hits + ' 团', text: [
              '答案就是**主轴**的方向：$\\tan2\\theta=\\dfrac{2\\,\\mathrm{Cov}(x,y)}{\\mathrm{Var}(x)-\\mathrm{Var}(y)}$。第三团两个方差相等，分母是 0，所以不管多斜，都是 $45^\\circ$。',
              '每隔 $90^\\circ$ 都行：转 $90^\\circ$ 只是把 $x\'$、$y\'$ 换个位置（或换个正负号）。',
            ] });
            W.keybox(tmp, {
              title: '转到主轴上，坐标互不相关',
              tex: 'Q^{\\mathsf T}CQ=\\Lambda=\\begin{bmatrix}\\ck{\\lambda_1}&0\\\\0&\\ci{\\lambda_2}\\end{bmatrix}',
              note: '新坐标 $\\vec x\'=Q^{\\mathsf T}\\vec x$ 的协方差矩阵是 $Q^{\\mathsf T}CQ$。$Q$ 的列取成主轴时它是对角的：各坐标**互不相关**，方差就是特征值；对角线之和（总方差）不变。',
            });
            U.paras(tmp, [
              '1846 年，**雅可比**发表了一个"容易的办法"来解天文学里的这类方程：每次只挑两个坐标，像这样转一个角度，把它们的协方差转成 0；一对一对反复转，大矩阵就越来越接近对角矩阵。这本书里算对称矩阵的特征向量（`LA.eigSym`），用的就是雅可比的方法。',
            ]);
            more(ctx, text, Array.from(tmp.children));
          }
          text.appendChild(ask(0));
          upd();
        },
      },

      /* ================= 11 高观点：二次型 ================= */
      {
        id: 'quad', kind: 'deep', title: '二次型：碗与马鞍',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '方程 $ax^2+2bxy+dy^2=1$ 画出来是椭圆、双曲线，还是什么都没有？只看 $a$、$b$、$d$ 很难说——交叉项 $2bxy$ 把一切搅在一起。数据云的椭圆也是这种方程。谱定理把它拆开。' });
          U.paras(text, [
            '这种式子叫**二次型**：$\\vec x^{\\mathsf T}A\\vec x=ax^2+2bxy+dy^2$，$A=\\begin{bmatrix}a&b\\\\b&d\\end{bmatrix}$ 对称。把坐标转到 $A$ 的主轴上，$\\vec x=Q\\vec y$：',
            '$$\\vec x^{\\mathsf T}A\\vec x=\\vec y^{\\mathsf T}Q^{\\mathsf T}AQ\\,\\vec y=\\vec y^{\\mathsf T}\\Lambda\\vec y=\\ck{\\lambda_1}y_1^2+\\ci{\\lambda_2}y_2^2$$',
            '交叉项不见了。两个 $\\lambda$ 都是正数时，$\\lambda_1y_1^2+\\lambda_2y_2^2=1$ 是椭圆，半轴长 $1/\\sqrt{\\lambda_1}$、$1/\\sqrt{\\lambda_2}$，沿着两条主轴——$\\lambda$ 越大，那个方向越窄。一正一负：双曲线；有一个是 0：两条平行线。',
            '右图拖动滑块改 $\\lambda_1$、$\\lambda_2$（可以拖成负的），拖{k|蓝色手柄}转主轴，拖{x|金点}读 $\\vec x^{\\mathsf T}A\\vec x$ 的值。切到"曲面"，看 $z=\\vec x^{\\mathsf T}A\\vec x$ 是碗还是马鞍。',
          ]);
          W.keybox(text, {
            title: '正定',
            tex: '\\vec x^{\\mathsf T}A\\vec x>0\\ \\ (\\text{对所有 }\\vec x\\ne\\vec 0)\\iff \\text{所有特征值}>0',
            note: '正定的二次型画出来是一只**碗**，等高线全是椭圆。协方差矩阵满足 $\\vec u^{\\mathsf T}C\\vec u=$ 沿 $\\vec u$ 的方差 $\\ge0$（"半正定"）；等于 0 只在数据全落在一条直线上时发生。',
          });
          U.paras(text, [
            '数据云的椭圆是 $\\vec x^{\\mathsf T}C^{-1}\\vec x=1$：$C^{-1}$ 的特征值是 $1/\\lambda$，所以半轴是 $\\sqrt{\\lambda}$——沿主轴的**标准差**。1936 年，印度统计学家马哈拉诺比斯用 $\\vec x^{\\mathsf T}C^{-1}\\vec x$ 量一个点离平均"有多远"（马氏距离）：同一个椭圆上的点，一样远。',
          ]);

          let l1 = 2.0, l2 = 0.6, th = 30, mode = 'flat', x0 = [0.55, 0.62];
          const view = { yaw: -0.6, pitch: 0.55 };
          const Am = () => { const Q = R2(th * D2R); return mm2(mm2(Q, [[l1, 0], [0, l2]]), [[Q[0][0], Q[1][0]], [Q[0][1], Q[1][1]]]); };
          const fq = (A, x, y) => A[0][0] * x * x + 2 * A[0][1] * x * y + A[1][1] * y * y;
          const F = W.figure(fig, { title: '$\\vec x^{\\mathsf T}A\\vec x$ 的等高线', legend: [['blue', '第一主轴'], ['green', '第二主轴'], ['ink', '$=1$'], ['gold', '$\\vec x$']] });
          const p = new Plot(F.body, plane({
            xmin: -2.3, xmax: 2.3, ymin: -1.75, ymax: 1.75, height: 350, grid: false, axes: false,
            draw(p) {
              const c = C(), A = Am(), u1 = dirv(th), u2 = [-u1[1], u1[0]], g = p.ctx;
              if (mode === 'flat') {
                p.drawGrid(); p.drawAxes();
                const NX = 92, NY = 70, x0w = p.v.xmin, x1w = p.v.xmax, y0w = p.v.ymin, y1w = p.v.ymax;
                const grid = [];
                for (let j = 0; j <= NY; j++) { const row = []; const y = y0w + (y1w - y0w) * j / NY; for (let i = 0; i <= NX; i++) row.push(fq(A, x0w + (x1w - x0w) * i / NX, y)); grid.push(row); }
                const X = i => p.X(x0w + (x1w - x0w) * i / NX), Y = j => p.Y(y0w + (y1w - y0w) * j / NY);
                [0.25, 2.25, 4].forEach(lv => strokeSegs(g, contour(grid, lv, X, Y), c.ink2, 1, 0.5 * p.ga));
                [-0.25, -1, -2.25].forEach(lv => strokeSegs(g, contour(grid, lv, X, Y), c.ink2, 1, 0.45 * p.ga, [4, 4]));
                strokeSegs(g, contour(grid, 1, X, Y), c.ink, 2.4, 0.95 * p.ga);
                fullLine(p, [0, 0], u1, { color: c.blue, width: 1.8, alpha: 0.75 });
                fullLine(p, [0, 0], u2, { color: c.green, width: 1.8, alpha: 0.75 });
                [[l1, u1, c.blue, '1/\\sqrt{\\lambda_1}', 'b1'], [l2, u2, c.green, '1/\\sqrt{\\lambda_2}', 'b2']].forEach(([l, u, col, tx, key]) => {
                  if (l <= 1e-6) return;
                  const r = 1 / Math.sqrt(l);
                  if (r > 3) return;
                  p.dot(r * u[0], r * u[1], { color: col, r: 3.6 });
                  p.dot(-r * u[0], -r * u[1], { color: col, r: 3.6 });
                  p.tex(key, '\\htmlStyle{color:' + col + '}{' + tx + '}', r * u[0], r * u[1], { dx: 16 * (u[0] >= 0 ? 1 : -1), dy: -14, size: 13, bg: true });
                });
                const v = fq(A, x0[0], x0[1]);
                p.label('xᵀAx = ' + f2(v), x0[0], x0[1], { dx: 12, dy: -14, size: 12, mono: true, color: c.gold, bg: true });
                p.dot(0, 0, { color: c.ink, r: 2.8 });
              } else {
                const sc = Math.min(p.W, p.H) / 4.4;
                const cam = LA.cam({ yaw: view.yaw, pitch: view.pitch, scale: sc, cx: p.W / 2, cy: p.H * 0.6 });
                const N = 18, Rr = 1.5, ZC = [-1.6, 2.6], zs = 0.42;
                const P3 = (x, y) => { const z = fq(A, x, y); return z < ZC[0] || z > ZC[1] ? null : [x, y, z * zs]; };
                const lineThrough = pts => { let run = []; pts.forEach(q => { if (q) run.push(q); else { if (run.length > 1) LA.line3(p, cam, run, { color: c.ink2, width: 1, alpha: 0.5, glow: false }); run = []; } }); if (run.length > 1) LA.line3(p, cam, run, { color: c.ink2, width: 1, alpha: 0.5, glow: false }); };
                for (let i = 0; i <= N; i++) {
                  const s = -Rr + 2 * Rr * i / N, a = [], b = [];
                  for (let j = 0; j <= 40; j++) { const t = -Rr + 2 * Rr * j / 40; a.push(P3(s, t)); b.push(P3(t, s)); }
                  lineThrough(a); lineThrough(b);
                }
                // 沿两条主轴的截线：λ t²
                [[l1, u1, c.blue], [l2, u2, c.green]].forEach(([l, u, col]) => {
                  const pts = [];
                  for (let j = 0; j <= 60; j++) { const t = -1.9 + 3.8 * j / 60, z = l * t * t; if (z >= ZC[0] && z <= ZC[1]) pts.push([t * u[0], t * u[1], z * zs]); }
                  if (pts.length > 1) LA.line3(p, cam, pts, { color: col, width: 2.6 });
                });
                LA.line3(p, cam, [[-1.9, 0, 0], [1.9, 0, 0]], { color: c.axis, width: 1, glow: false });
                LA.line3(p, cam, [[0, -1.9, 0], [0, 1.9, 0]], { color: c.axis, width: 1, glow: false });
                p.labelPx('拖动画面可以转着看', 10, p.H - 12, { size: 10.5, color: c.muted });
              }
              p.texPx('A', 'A=' + texM(A, 2), 12, 12, { ax: 0, ay: 0, size: 14, bg: true });
            },
          }));
          LA.orbit(p, view, { minPitch: 0.05, maxPitch: 1.4 });
          p.handle({ get: () => LA.scale(dirv(th), 1.55), set: (x, y) => { th = fold90(Math.atan2(y, x) / D2R); upd(); }, color: 'blue', hidden: () => mode !== 'flat' });
          p.handle({ get: () => x0, set: (x, y) => { x0 = [U.clamp(x, -2.1, 2.1), U.clamp(y, -1.6, 1.6)]; upd(); }, color: 'gold', hidden: () => mode !== 'flat' });
          const sl1 = W.slider({ label: '$\\lambda_1$', min: -1, max: 3, step: 0.05, value: l1, color: 'blue', fmt: v => f2(v), onInput: v => { l1 = Math.round(v * 100) / 100; upd(); } });
          const sl2 = W.slider({ label: '$\\lambda_2$', min: -1, max: 3, step: 0.05, value: l2, color: 'green', fmt: v => f2(v), onInput: v => { l2 = Math.round(v * 100) / 100; upd(); } });
          const seg = W.seg([{ label: '等高线', value: 'flat' }, { label: '曲面', value: 'surf' }], { value: mode, onChange: v => { mode = v; upd(); } });
          F.controls.append(sl1, sl2, seg);
          const ro = W.readouts(fig);
          const rK = W.readout('$\\vec x^{\\mathsf T}A\\vec x=1$ 是', { parent: ro });
          const rP = W.readout('正定？', { parent: ro });
          const rX = W.readout('金点处的值', { parent: ro, color: 'gold' });
          function shape() {
            const z = v => Math.abs(v) < 1e-9;
            if (l1 > 0 && l2 > 0) return '椭圆';
            if ((l1 > 0 && l2 < 0) || (l1 < 0 && l2 > 0)) return '双曲线';
            if ((l1 > 0 && z(l2)) || (l2 > 0 && z(l1))) return '两条平行线';
            return '空集（画不出来）';
          }
          function upd() {
            const A = Am();
            rK.set(shape());
            rP.set(l1 > 0 && l2 > 0 ? '是：碗'
              : l1 >= 0 && l2 >= 0 ? (l1 === 0 && l2 === 0 ? '否：一张平面' : '半正定：槽')
              : l1 <= 0 && l2 <= 0 ? (l1 < 0 && l2 < 0 ? '否：倒扣的碗' : '否：倒扣的槽') : '否：马鞍');
            rX.set(f2(fq(A, x0[0], x0[1])));
            F.setCaption(mode === 'flat' ? '粗线是 $\\vec x^{\\mathsf T}A\\vec x=1$，细线是 $0.25$、$2.25$、$4$，虚线是负的等高线。蓝点、绿点标出半轴 $1/\\sqrt\\lambda$。' : '曲面 $z=\\vec x^{\\mathsf T}A\\vec x$（竖直方向缩小了）。蓝、绿两条截线是 $z=\\lambda_1t^2$、$z=\\lambda_2t^2$：两条都向上是碗，一上一下是马鞍。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 挑战：主轴练习 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '主轴练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：协方差、主轴、沿主轴的方差、垂直、转正，最后回到地图。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const C1 = [[5, 2], [2, 2]], C2 = [[3, 1], [1, 3]];
          const QS = [
            { kind: 'num', pts: [[1, 1], [2, 4], [3, 4]], ans: 1, ansTex: '1',
              q: '三个点 $(1,1)$、$(2,4)$、$(3,4)$。它们的协方差 $\\mathrm{Cov}(x,y)$（除以 $n=3$）是多少？',
              hint: '平均值是 $(2,3)$；三个点的偏离是 $(-1,-2)$、$(0,1)$、$(1,1)$。', sol: '偏离的乘积是 $2$、$0$、$1$，平均 $\\tfrac{2+0+1}{3}=1$。点云向右上斜，协方差为正。' },
            { kind: 'mc', M: C1, cands: [[2, 1], [1, 2], [1, -2], [1, 0]], answer: 0,
              q: '协方差矩阵 $C=\\begin{bmatrix}5&2\\\\2&2\\end{bmatrix}$。哪一个是第一主轴的方向？',
              options: ['A：$(2,1)$', 'B：$(1,2)$', 'C：$(1,-2)$', 'D：$(1,0)$'],
              explain: '$C(2,1)=(12,6)=6\\,(2,1)$：特征向量，$\\lambda=6$。$(1,-2)$ 也是特征向量：$C(1,-2)=(1,-2)$，$\\lambda=1$——它是第二主轴，与 $(2,1)$ 垂直。' },
            { kind: 'num', M: C1, ans: 6, ansTex: '6',
              q: '还是 $C=\\begin{bmatrix}5&2\\\\2&2\\end{bmatrix}$：沿第一主轴的方差 $\\lambda_1$ 是多少？',
              hint: '算 $C\\,(2,1)$，看它是 $(2,1)$ 的几倍。', sol: '$C(2,1)=(12,6)=6\\,(2,1)$，$\\lambda_1=6$。验算：$\\lambda_1+\\lambda_2=6+1=7=5+2$（对角线之和），$\\lambda_1\\lambda_2=6=\\det C$。' },
            { kind: 'num', perp: true, ans: -2, ansTex: '-2',
              q: '一个对称矩阵有两个不同的特征值，对应的特征向量是 $(1,2)$ 和 $(a,1)$。$a=$ ？',
              hint: '对称矩阵不同特征值的特征向量互相垂直：内积为 0。', sol: '$(1,2)\\cdot(a,1)=a+2=0$，$a=-2$。' },
            { kind: 'mc', M: C2, answer: 0,
              q: '点云的协方差矩阵是 $\\begin{bmatrix}3&1\\\\1&3\\end{bmatrix}$。把坐标轴转到主轴上以后，新的协方差矩阵是？',
              options: ['$\\begin{bmatrix}4&0\\\\0&2\\end{bmatrix}$', '$\\begin{bmatrix}3&0\\\\0&3\\end{bmatrix}$', '$\\begin{bmatrix}3&1\\\\1&3\\end{bmatrix}$', '$\\begin{bmatrix}4&1\\\\1&2\\end{bmatrix}$'], cols: 2,
              explain: '转到主轴上，协方差变成 0，对角线是两个特征值：$(1,1)$ 方向 $\\lambda=4$，$(1,-1)$ 方向 $\\lambda=2$。总方差 $3+3=4+2$ 不变。' },
            { kind: 'mc', europe: true, answer: 0,
              q: '诺文布雷那张基因地图的两个方向，是 600（真实数据约 20 万）维数据云的？',
              options: ['协方差矩阵最大的两个特征值对应的特征向量', '协方差矩阵最小的两个特征值对应的特征向量', '任意两个互相垂直的方向', '出现次数最多的两个位点'],
              explain: '方差最大的方向是第一主轴（$\\lambda_1$ 的特征向量）；在与它垂直的方向里方差最大的是第二主轴。谱定理保证它们互相垂直，正好当作地图的两条轴。' },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const EUP = cloud(Z120, 20 * D2R, 1.3, 0.85);
          const p = new Plot(F.body, plane({
            xmin: -4.2, xmax: 4.2, ymin: -3.2, ymax: 3.2, height: 380,
            draw(p) {
              const c = C(), qq = QS[qi];
              if (qq.pts) {
                p.setView(-0.5, 4.5, -0.6, 5.2);
                qq.pts.forEach(q => { if (shown) p.rect(2, 3, q[0] - 2, q[1] - 3, { fill: Theme.a('gold', 0.18), color: c.gold, width: 1, dash: [4, 3], glow: false }); });
                p.seg(2, -9, 2, 9, { color: c.ink2, width: 1, dash: [5, 5], alpha: 0.7 });
                p.seg(-9, 3, 9, 3, { color: c.ink2, width: 1, dash: [5, 5], alpha: 0.7 });
                qq.pts.forEach(q => { p.dot(q[0], q[1], { color: c.gold, r: 6 }); p.label('(' + q[0] + ', ' + q[1] + ')', q[0], q[1], { dx: 10, dy: -12, size: 12, mono: true, color: c.gold, bg: true }); });
                p.dot(2, 3, { color: c.ink, r: 4 });
                p.label('平均', 2, 3, { dx: -8, dy: 14, size: 11, color: c.ink2, align: 'right' });
                return;
              }
              p.setView(-4.2, 4.2, -3.2, 3.2);
              if (qq.perp) {
                const u = [1, 2], L = Math.hypot(1, 2);
                fullLine(p, [0, 0], [u[0] / L, u[1] / L], { color: c.blue, width: 2 });
                p.vec(0, 0, 1, 2, { color: c.blue, width: 3, head: 11 }); tipLabel(p, 'u', '\\ck{(1,2)}', [1, 2], { off: 18 });
                if (shown) { fullLine(p, [0, 0], [-2 / L, 1 / L], { color: c.green, width: 2 }); p.vec(0, 0, -2, 1, { color: c.green, width: 3, head: 11 }); tipLabel(p, 'v', '\\ci{(-2,1)}', [-2, 1], { off: 18 }); rightMark(p, [1 / L, 2 / L], [-2 / L, 1 / L], 0.35); }
                else p.label('(a, 1) 在哪？', -1.6, 1.4, { size: 13, color: c.ink2, bg: true });
                p.dot(0, 0, { color: c.ink, r: 3 });
                return;
              }
              if (qq.europe) {
                const E = eigS(stats(EUP).C);
                EUP.forEach(([x, y]) => p.dot(x * 1.15, y * 1.15, { color: c.gold, r: 3, ring: 0, glow: false, alpha: 0.85 }));
                if (shown) {
                  p.vec(0, 0, 2.6 * E.u1[0], 2.6 * E.u1[1], { color: c.blue, width: 3, head: 11 });
                  p.vec(0, 0, 1.9 * E.u2[0], 1.9 * E.u2[1], { color: c.green, width: 3, head: 11 });
                  rightMark(p, E.u1, E.u2, 0.3);
                  tipLabel(p, 'e1', '\\ck{\\text{PC1}}', LA.scale(E.u1, 2.6), { off: 22 });
                  tipLabel(p, 'e2', '\\ci{\\text{PC2}}', LA.scale(E.u2, 1.9), { off: 22 });
                }
                p.labelPx('示意：一团高维数据投影到两个方向上', 12, p.H - 14, { size: 11, color: c.muted });
                return;
              }
              const M = qq.M, E = eigS(M);
              p.path(ellipsePts([0, 0], E, 1), { color: c.gold, width: 2, glow: false });
              p.path(ellipsePts([0, 0], E, 0.5), { color: c.gold, width: 1, alpha: 0.5, dash: [4, 4], glow: false });
              if (qq.cands) qq.cands.forEach((v, i) => {
                const L = Math.hypot(v[0], v[1]), w = [v[0] / L * 1.6, v[1] / L * 1.6];
                const isE = Math.abs(LA.mv(M, v)[0] * v[1] - LA.mv(M, v)[1] * v[0]) < 1e-9;
                p.vec(0, 0, w[0], w[1], { color: shown && isE ? (i === 0 ? c.blue : c.green) : c.ink, width: 2.4, head: 10 });
                p.label('ABCD'[i], w[0], w[1], { dx: w[0] >= 0 ? 10 : -16, dy: w[1] >= 0 ? -10 : 12, size: 13, weight: '700', color: c.ink, bg: true });
              });
              if (!qq.cands && shown) {
                p.vec(0, 0, Math.sqrt(E.l1) * E.u1[0], Math.sqrt(E.l1) * E.u1[1], { color: c.blue, width: 3, head: 11 });
                p.vec(0, 0, Math.sqrt(E.l2) * E.u2[0], Math.sqrt(E.l2) * E.u2[1], { color: c.green, width: 3, head: 11 });
                rightMark(p, E.u1, E.u2, 0.3);
                tipLabel(p, 'l1', '\\ck{\\sqrt{\\lambda_1}=\\sqrt{' + tn(E.l1, 0) + '}}', LA.scale(E.u1, Math.sqrt(E.l1)), { off: 30, size: 14, bg: true });
              }
              p.dot(0, 0, { color: c.ink, r: 3 });
              p.texPx('qM', 'C=' + texM(M, 0), p.W - 12, 12, { ax: 1, ay: 0, size: 15, bg: true });
              p.labelPx('实线：1 倍标准差的椭圆', 12, p.H - 14, { size: 11, color: c.muted });
            },
          }));
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function sync() { info.textContent = '得分 ' + score + ' / ' + QS.length; p.request(); }
          function load(i) { qi = i; shown = false; head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题'; nextBtn.style.display = 'none'; sync(); }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'z3s-q' });
            if (qq.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + qq.q);
              W.numInput(box, {
                label: '答：', answer: qq.ans, tol: 1e-6, placeholder: '输入一个数',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + qq.hint : '答案是 $' + qq.ansTex + '$'); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              W.quiz(box, { q: '**' + (i + 1) + '.**　' + qq.q, options: qq.options, answer: qq.answer, cols: qq.cols || (qq.europe ? 1 : 2), explain: qq.explain, onResult: ok => finish(i, ok) });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            shown = true; sync();
            const qq = QS[i], els = [];
            if (qq.kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: qq.sol }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, [ask(i)]); }
          function result() {
            const stars = score >= 6 ? 3 : score >= 4 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '协方差矩阵、主轴与谱定理，已经连成一气了。' : '记住一句话：协方差矩阵对称，它的特征向量就是数据云互相垂直的主轴，特征值是沿主轴的方差。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 13 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：地图的两个方向',
        render(body, ctx) {
          let pc = null;
          try { const EU = LA.EUROPE(); pc = { n: EU.n || EU.people.length, m: EU.m, r: LA.pca(EU.G, 2, { standardize: true }) }; } catch (e) { console.error(e); }
          Book.milestone(body, ctx, {
            text: [
              '回到终极问题。把每个人看成高维空间里的一个点——每个位点一个维度——这一大团点也有它的"椭圆"：一个高维的椭球。',
              '它的形状全写在协方差矩阵里。协方差矩阵是对称的，谱定理保证：它有一整套**互相垂直**的主轴，沿每条主轴的方差就是对应的特征值。',
              '诺文布雷地图的两个方向，就是最长的两条主轴——第一、第二主成分。它们互相垂直，所以能当作地图的横轴与纵轴。',
            ],
            extra(t) {
              if (pc) U.paras(t, [
                '终章的示意数据（约 ' + pc.n + ' 人、' + pc.m + ' 个位点，标准化之后）在这里就能算：最长的两条主轴各占总方差的 **' + f2(pc.r.explained[0] * 100, 1) + '%** 与 **' + f2(pc.r.explained[1] * 100, 1) + '%**，其余 ' + (pc.m - 2) + ' 条轴分掉剩下的部分。',
              ]);
              U.paras(t, [
                '可是真实数据约 20 万个位点，协方差矩阵有近 400 亿个数，根本写不下来。下一章换一条路：不算 $C$，直接从数据表本身找"最伸展"的方向——奇异值分解。',
              ]);
            },
            notes: [
              '**方差**：离平均值的距离的平方的平均；**协方差**：两个偏离相乘再平均，正负表示斜的方向。',
              '**协方差矩阵** $C=\\tfrac1nX^{\\mathsf T}X$：对角线是方差，其余是协方差；它总是对称的。',
              '**谱定理**：实对称矩阵 $A=Q\\Lambda Q^{\\mathsf T}$，特征值是实数，特征向量互相垂直。三行证明：$\\lambda_1(\\vec u\\cdot\\vec v)=(A\\vec u)\\cdot\\vec v=\\lambda_2(\\vec u\\cdot\\vec v)$。',
              '**沿方向 $\\vec u$ 的方差** $=\\vec u^{\\mathsf T}C\\vec u$，最大是 $\\lambda_1$，在第一主轴上；方差最大 ⇔ 垂直误差最小（皮尔逊，1901）。',
              '**转到主轴上**：$Q^{\\mathsf T}CQ=\\Lambda$，新坐标互不相关；雅可比（1846）一对一对地转，算出特征向量。',
              '**二次型** $\\vec x^{\\mathsf T}A\\vec x$：正定是碗，等高线是椭圆，半轴 $1/\\sqrt\\lambda$；数据云的椭圆 $\\vec x^{\\mathsf T}C^{-1}\\vec x=1$ 半轴是标准差 $\\sqrt\\lambda$。',
              '主轴无处不在：斯皮尔曼的 $g$（心理学）、收益率曲线的水平、陡度、曲率（金融）、厄尔尼诺的模态（气候）、"大小"与"体型"（人体测量）。',
            ],
            next: '第六章：旋转、拉伸、再旋转。不对称、甚至不是方阵的矩阵，没有垂直的特征向量，却总把单位圆变成椭圆：$A=U\\Sigma V^{\\mathsf T}$。$A^{\\mathsf T}A$ 的特征向量，就是这一章的主轴。',
          });
        },
      },
    ],
  });
})();
