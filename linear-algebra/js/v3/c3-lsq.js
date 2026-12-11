/* =========================================================
   《纵横》卷三 · 第三章 最贴近（最小二乘）
   ---------------------------------------------------------
   幕表：
    1 legendre   · story              · 勒让德的附录（迈耶 1750、勒让德 1805、高斯 1809、阿德雷恩 1808）
    2 bestline   · lesson             · 哪一条直线最贴近（残差、残差平方和）
    3 normaleq   · lesson             · 落到列空间上（投影 ⇒ 法方程）              → 卡 c3-normal
      film       · film               · 长镜头：最贴近（js/v3/films/f3-lsq.js，插在 normaleq 之后）
    4 curves     · lesson             · 不只是直线（多项式的列；R²；过拟合）       → 卡 c3-r2
    5 galton     · world · 遗传学 · 统计 · 向平均回归（高尔顿 1886；斜率 = 协方差 / 方差） → 卡 c3-line
    6 hubble     · world · 宇宙学     · 越远，退得越快（哈勃 1929 年的真实数据：表 1 的 24 个星系）
    7 keeling    · world · 气候科学   · 基林曲线（1958 起，莫纳罗亚；趋势 + 季节，示意数据）
    8 gps        · lesson             · 回到卫星（卷一的 GPS：方程比未知数多）
    9 outlier    · puzzle             · 一个点能拽多远（杠杆）
   10 squares    · deep               · 为什么是平方（平均数与中位数；博斯科维奇、高斯、拉普拉斯）
   11 quiz       · challenge（3 星）  · 最贴近练习
   12 milestone  · reward             · 里程碑：最贴近的平面
   色彩：金 数据点 / 向量 b；紫 拟合值 Ax̂ / 投影；朱 残差 e；蓝 直线 / 列空间（A 的第二列也画蓝）；绿 A 的第一列（全 1 列）。
   规格见 zongheng/SPEC-v3.md。title / subtitle / blurb / question / outro 已定，不要改。
   长镜头要用的画图小件挂在 window.Lsq3 上（panel、frame、cam3、colSpace、resid、lineIn）。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const TAU = Math.PI * 2, D2R = Math.PI / 180;
  const f1 = v => U.fmt(v, 1, { fixed: true });
  const f2 = v => U.fmt(v, 2, { fixed: true });
  const f3 = v => U.fmt(v, 3, { fixed: true });
  /** TeX 里的数字（去掉多余的 0、用 ASCII 负号） */
  const tn = (v, d = 2) => LA.fmt(v, d).replace('−', '-');
  const sq = v => v * v;
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const std = a => { const m = mean(a); return Math.sqrt(mean(a.map(v => sq(v - m)))); };
  const more = (ctx, text, els) => { els = [].concat(els); if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const strip = () => el('div', { class: 'zl-strip' });
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const sub = n => String(n).split('').map(d => SUB[+d] || d).join('');

  Book.card({ id: 'c3-normal', chapter: 'lsq', name: '法方程',
    formula: '\\begin{gathered}A^{\\mathsf T}A\\,\\hat x=A^{\\mathsf T}\\cx{\\vec b}\\\\ \\ct{\\vec e}=\\cx{\\vec b}-\\cb{A\\hat x}\\;\\perp\\;\\ck{A\\text{ 的每一列}}\\end{gathered}',
    desc: '方程比未知数多、$A\\vec x=\\vec b$ 无解时，找让 $|\\vec b-A\\vec x|^2$ 最小的 $\\hat x$：把 $\\vec b$ 投影到 $A$ 的列空间上。误差垂直于每一列，$A^{\\mathsf T}\\vec e=\\vec 0$，整理就是法方程。$A$ 的列线性无关时 $A^{\\mathsf T}A$ 可逆，解唯一。' });
  Book.card({ id: 'c3-r2', chapter: 'lsq', name: '残差平方和与 R²',
    formula: 'R^2=1-\\dfrac{\\sum\\ct{e_i}^2}{\\sum(\\cx{y_i}-\\bar y)^2}',
    desc: '分子是拟合后剩下的残差平方和，分母是"只用平均值 $\\bar y$ 去猜"的残差平方和。$R^2$ 是拟合消掉的比例：1 是全部贴上，0 是比平均值好不了多少。列加得越多，$R^2$ 只会更大——它本身不能说明模型更好。' });
  Book.card({ id: 'c3-line', chapter: 'lsq', name: '直线拟合',
    formula: '\\hat m=\\dfrac{\\sum(x_i-\\bar x)(y_i-\\bar y)}{\\sum(x_i-\\bar x)^2}=\\dfrac{\\text{协方差}}{\\text{方差}},\\qquad \\hat c=\\bar y-\\hat m\\,\\bar x',
    desc: '最小二乘直线 $y=\\hat c+\\hat m x$ 一定穿过平均点 $(\\bar x,\\bar y)$；斜率是 $x$、$y$ 的协方差除以 $x$ 的方差，也等于 $r\\,\\sigma_y/\\sigma_x$（$r$ 是相关系数）。它由 $A=[\\,\\vec 1\\ \\ \\vec x\\,]$ 的 $2\\times2$ 法方程解出。' });

  /* 本章额外的样式（只用 style.css 里已有的变量） */
  if (!document.getElementById('css-z3-lsq')) {
    document.head.appendChild(el('style', { id: 'css-z3-lsq', text: [
      '.zl-strip { padding: 8px 12px 9px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 14px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.zl-strip .katex { font-size: 1em; }',
      '.zl-strip .katex-display { margin: 0; }',
      '.zl-q .num-input { margin: .2em 0 .4em; }',
      '@media (max-width: 960px) { .zl-strip { font-size: 12px; padding: 6px 8px; } }',
    ].join('\n') }));
  }

  /* =========================================================
     画图小件（长镜头 f3-lsq.js 也用：window.Lsq3）
     ========================================================= */
  /** 画布里的一块二维小坐标系：r = { x, y, w, h }（像素），v = { x0, x1, y0, y1 }（数据）；wx / wy 换成 Plot 的世界坐标 */
  function panel(p, r, v) {
    const X = x => r.x + (x - v.x0) / (v.x1 - v.x0) * r.w;
    const Y = y => r.y + r.h - (y - v.y0) / (v.y1 - v.y0) * r.h;
    return {
      r, v, X, Y,
      ix: px => v.x0 + (px - r.x) / r.w * (v.x1 - v.x0),
      iy: py => v.y0 + (r.y + r.h - py) / r.h * (v.y1 - v.y0),
      wx: x => p.ix(X(x)), wy: y => p.iy(Y(y)),
    };
  }
  /** 小坐标系的网格、两条边轴和刻度；o: { alpha, xstep, ystep, xfmt, yfmt, xlabel, ylabel, ticks } */
  function frame(p, M, o = {}) {
    const c = C(), r = M.r, v = M.v, a = o.alpha != null ? o.alpha : 1;
    if (a <= 0.01) return;
    const sx = o.xstep || U.niceStep((v.x1 - v.x0) / Math.max(2, r.w / 72));
    const sy = o.ystep || U.niceStep((v.y1 - v.y0) / Math.max(2, r.h / 46));
    p.px(g => {
      g.globalAlpha = a * p.ga * 0.9;
      g.strokeStyle = c.grid; g.lineWidth = 1;
      g.beginPath();
      for (let k = Math.ceil(v.x0 / sx - 1e-9); k * sx <= v.x1 + 1e-9; k++) { const x = Math.round(M.X(k * sx)) + 0.5; g.moveTo(x, r.y); g.lineTo(x, r.y + r.h); }
      for (let k = Math.ceil(v.y0 / sy - 1e-9); k * sy <= v.y1 + 1e-9; k++) { const y = Math.round(M.Y(k * sy)) + 0.5; g.moveTo(r.x, y); g.lineTo(r.x + r.w, y); }
      g.stroke();
      g.globalAlpha = a * p.ga;
      g.strokeStyle = c.axis;
      g.beginPath(); g.moveTo(r.x + 0.5, r.y); g.lineTo(r.x + 0.5, r.y + r.h + 0.5); g.lineTo(r.x + r.w, r.y + r.h + 0.5); g.stroke();
    });
    if (o.ticks !== false) {
      for (let k = Math.ceil(v.x0 / sx - 1e-9); k * sx <= v.x1 + 1e-9; k++) {
        const x = k * sx, px = M.X(x);
        if (px < r.x + 4 || px > r.x + r.w - 6) continue;
        p.labelPx(o.xfmt ? o.xfmt(x) : U.fmt(x, 3), px, r.y + r.h + 10, { align: 'center', size: 10.5, num: true, color: c.muted, alpha: a });
      }
      for (let k = Math.ceil(v.y0 / sy - 1e-9); k * sy <= v.y1 + 1e-9; k++) {
        const y = k * sy, py = M.Y(y);
        if (py < r.y + 6 || py > r.y + r.h - 4) continue;
        p.labelPx(o.yfmt ? o.yfmt(y) : U.fmt(y, 3), r.x - 6, py, { align: 'right', size: 10.5, num: true, color: c.muted, alpha: a });
      }
    }
    if (o.xlabel) p.labelPx(o.xlabel, r.x + r.w, r.y + r.h - 9, { align: 'right', size: 11, color: c.muted, alpha: a, math: o.mathLabels });
    if (o.ylabel) p.labelPx(o.ylabel, r.x + 7, r.y + 8, { align: 'left', size: 11, color: c.muted, alpha: a, math: o.mathLabels });
  }
  /** 在 rect 里放一台正交相机：fit 是场景半径，center 是场景中心 */
  function cam3(r, view, fit, center) {
    const sc = Math.min(r.w, r.h * 1.1) / (2.3 * fit);
    const c0 = LA.cam({ yaw: view.yaw, pitch: view.pitch, scale: sc });
    const ce = c0.P(center[0], center[1], center[2]);
    return LA.cam({ yaw: view.yaw, pitch: view.pitch, scale: sc, cx: r.x + r.w / 2 - ce[0], cy: r.y + r.h / 2 - ce[1] });
  }
  /**
   * 列空间的三维图：三个数据点的 y 值排成 b ∈ ℝ³，A = [1 x] 的两列张成一张平面。
   * o: { xs, b, x（候选 [c, m]，可空）, foot（0..1：画出垂足与直角）, alpha, labels, axes, colA（两列的透明度）}
   */
  function colSpace(p, cam, o) {
    const c = C(), al = o.alpha != null ? o.alpha : 1;
    if (al <= 0.01) return null;
    const xs = o.xs, b = o.b;
    const a1 = xs.map(() => 1), a2 = xs.slice();
    const P = (cc, mm) => a1.map((v, i) => cc * v + mm * a2[i]);
    const hat = LA.lsq(xs.map(x => [1, x]), b).x;
    const foot = P(hat[0], hat[1]);
    const cur = o.x ? P(o.x[0], o.x[1]) : null;
    if (o.clip) { const g = p.ctx; g.save(); g.beginPath(); g.rect(o.clip.x, o.clip.y, o.clip.w, o.clip.h); g.clip(); }
    try {
    /* 坐标轴：第 1、2、3 个点的 y 值 */
    if (o.axes !== false) {
      const Lx = o.axisLen || 3;
      ['y₁', 'y₂', 'y₃'].forEach((lab, i) => {
        const e = [0, 0, 0]; e[i] = Lx;
        LA.line3(p, cam, [[0, 0, 0], e], { color: c.ink2, width: 1, alpha: 0.42 * al, glow: false });
        const q = cam.P(e[0] * 1.08, e[1] * 1.08, e[2] * 1.08);
        p.labelPx(lab, q[0], q[1], { size: 12, color: c.muted, align: 'center', alpha: al, math: true });
      });
    }
    /* 平面（列空间）：用平面里两条互相垂直的方向铺一块方形，包住原点、两列、垂足与候选点 */
    const U1 = LA.scale(a1, 1 / LA.norm(a1));
    let U2 = LA.sub(a2, LA.scale(U1, LA.dot(a2, U1))); U2 = LA.scale(U2, 1 / LA.norm(U2));
    const Q = (s, t) => LA.add(LA.scale(U1, s), LA.scale(U2, t));
    let s0 = 0, s1 = 0, t0 = 0, t1 = 0;
    [[0, 0, 0], a1, a2, foot, cur].forEach(v => { if (!v) return; const s = LA.dot(v, U1), t = LA.dot(v, U2); s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); });
    s0 -= 0.45; s1 += 0.45; t0 -= 0.45; t1 += 0.45;
    LA.poly3(p, cam, [Q(s0, t0), Q(s1, t0), Q(s1, t1), Q(s0, t1)], { fill: c.blue, fillAlpha: 0.11 * al, color: c.blue, width: 1, alpha: 0.45 * al, glow: false });
    for (let k = Math.ceil(s0 * 2); k <= Math.floor(s1 * 2); k++) LA.line3(p, cam, [Q(k / 2, t0), Q(k / 2, t1)], { color: c.blue, width: 0.8, alpha: 0.15 * al, glow: false });
    for (let k = Math.ceil(t0 * 2); k <= Math.floor(t1 * 2); k++) LA.line3(p, cam, [Q(s0, k / 2), Q(s1, k / 2)], { color: c.blue, width: 0.8, alpha: 0.15 * al, glow: false });
    if (o.labels !== false) { const q = cam.P(...Q(s1, t0)); p.labelPx('列空间', q[0] + 6, q[1] + 4, { size: 11.5, color: c.blue, alpha: al }); }
    /* 两列 */
    const ca = (o.colA != null ? o.colA : 1) * al;
    if (ca > 0.01) {
      LA.arrow3(p, cam, [0, 0, 0], a1, { color: c.green, width: 2.2, alpha: ca, label: o.labels !== false ? 'a₁' : null, labelOpts: { math: true, alpha: ca, size: 14 } });
      LA.arrow3(p, cam, [0, 0, 0], a2, { color: c.blue, width: 2.2, alpha: ca, label: o.labels !== false ? 'a₂' : null, labelOpts: { math: true, alpha: ca, size: 14 } });
    }
    /* 垂足、直角 */
    const fa = (o.foot || 0) * al;
    if (fa > 0.01) {
      LA.line3(p, cam, [b, foot], { color: c.accent, width: 1.2, alpha: 0.55 * fa, dash: [4, 4], glow: false });
      const ev = LA.sub(b, foot), L = LA.norm(ev);
      if (L > 1e-6) {
        const u = LA.scale(a1, 1 / LA.norm(a1));
        let w = LA.sub(a2, LA.scale(u, LA.dot(a2, u))); w = LA.scale(w, 1 / LA.norm(w));
        const eu = LA.scale(ev, 1 / L), s = Math.min(0.22, L * 0.45);
        [u, w].forEach(d => {
          const q1 = LA.add(foot, LA.scale(d, s)), q2 = LA.add(q1, LA.scale(eu, s)), q3 = LA.add(foot, LA.scale(eu, s));
          LA.line3(p, cam, [q1, q2, q3], { color: c.ink, width: 1.2, alpha: 0.85 * fa, glow: false });
        });
      }
      LA.dot3(p, cam, foot[0], foot[1], foot[2], { color: c.violet, r: 4.5, alpha: fa });
      if (o.labels !== false && (!cur || fa >= 0.5)) { const q = cam.P(...foot); p.labelPx('垂足 p = Ax̂', q[0] + 10, q[1] + 16, { size: 12.5, color: c.violet, bg: true, alpha: fa }); }
    }
    /* b、候选点、误差 */
    LA.arrow3(p, cam, [0, 0, 0], b, { color: c.gold, width: 2.6, alpha: al, label: o.labels !== false ? 'b' : null, labelOpts: { math: true, alpha: al, size: 15 } });
    if (cur) {
      LA.line3(p, cam, [cur, b], { color: c.accent, width: 2.2, alpha: al });
      LA.dot3(p, cam, cur[0], cur[1], cur[2], { color: c.violet, r: 5, alpha: al });
      if (o.labels !== false && fa < 0.5) { const q = cam.P(...cur); p.labelPx('Ax', q[0] + 10, q[1] + 13, { size: 13, color: c.violet, bg: true, alpha: al, math: true }); }
    }
    } finally { if (o.clip) p.ctx.restore(); }
    return { hat, foot, cur };
  }
  /** 残差：竖直的朱色线段（可选画成正方形）。f 是拟合函数；M 是 panel 或 null（null 时用 Plot 自己的坐标） */
  function resid(p, M, pts, f, o = {}) {
    const c = C(), al = o.alpha != null ? o.alpha : 1;
    if (al <= 0.01) return;
    const X = M ? M.X : (x => p.X(x)), Y = M ? M.Y : (y => p.Y(y));
    const mid = M ? M.r.x + M.r.w * 0.62 : p.W * 0.62;
    pts.forEach(([x, y]) => {
      const px = X(x), y1 = Y(y), y2 = Y(f(x));
      if (o.squares) {
        const s = Math.abs(y1 - y2), dir = px > mid ? -1 : 1;
        p.px(g => {
          g.globalAlpha = al * p.ga * (o.sqAlpha || 0.2); g.fillStyle = c.accent;
          g.fillRect(dir > 0 ? px : px - s, Math.min(y1, y2), s, s);
          g.globalAlpha = al * p.ga * 0.65; g.strokeStyle = c.accent; g.lineWidth = 1;
          g.strokeRect(dir > 0 ? px + 0.5 : px - s + 0.5, Math.min(y1, y2) + 0.5, s, s);
        });
      }
      p.seg(p.ix(px), p.iy(y1), p.ix(px), p.iy(y2), { color: c.accent, width: o.width || 2, alpha: al });
      if (o.fitted !== false) p.dot(p.ix(px), p.iy(y2), { color: c.violet, r: o.fr || 3.2, ring: 0, glow: false, alpha: al });
    });
  }
  /** 在小坐标系里画直线 y = c + m x，截在坐标框以内 */
  function lineIn(p, M, cc, mm, o) {
    const v = M.v;
    let xa = v.x0, xb = v.x1;
    if (Math.abs(mm) > 1e-12) {
      const xl = (v.y0 - cc) / mm, xh = (v.y1 - cc) / mm;
      xa = Math.max(xa, Math.min(xl, xh)); xb = Math.min(xb, Math.max(xl, xh));
    } else if (cc < v.y0 || cc > v.y1) return;
    if (xb <= xa) return;
    p.seg(M.wx(xa), M.wy(cc + mm * xa), M.wx(xb), M.wy(cc + mm * xb), o);
  }
  window.Lsq3 = { panel, frame, cam3, colSpace, resid, lineIn };

  /** 拖动画布的某一块来转动三维视角（只在 inside(px, py) 为真时接手） */
  function orbitIn(p, view, inside, o = {}) {
    let last = null;
    p.pointer({
      down: (x, y, e) => { if (inside(p.X(x), p.Y(y))) last = [e.clientX, e.clientY]; },
      move: (x, y, pressed, e) => {
        if (!last || !pressed) return;
        view.yaw += (e.clientX - last[0]) * 0.01;
        view.pitch = U.clamp(view.pitch + (e.clientY - last[1]) * 0.008, o.min != null ? o.min : -0.15, o.max != null ? o.max : 1.4);
        last = [e.clientX, e.clientY];
        p.request();
      },
      up: () => { last = null; },
    });
  }
  /** 多项式的最小二乘（自变量先换到 [-1, 1] 上，数值更稳）：返回 f(t) */
  function polyFit(ts, ys, d, t0, t1) {
    const s = t => (2 * t - t0 - t1) / (t1 - t0);
    const A = ts.map(t => { const v = s(t), r = [1]; for (let k = 1; k <= d; k++) r.push(r[k - 1] * v); return r; });
    const res = LA.lsq(A, ys);
    const co = res ? res.x : new Array(d + 1).fill(0);
    return t => { const v = s(t); let y = 0, pw = 1; for (let k = 0; k <= d; k++) { y += co[k] * pw; pw *= v; } return y; };
  }

  /* ---------- 基林曲线的示意数据：趋势锚在 NOAA 公布的真实年平均值上，季节起伏与噪声是示意 ---------- */
  const KEEL = (function () {
    const AN = [[1959.5, 315.98], [1960.5, 316.91], [1970.5, 325.68], [1980.5, 338.76], [1990.5, 354.45], [2000.5, 369.71], [2010.5, 390.10], [2020.5, 414.21], [2023.5, 421.08]];
    // 单调三次插值（弗里奇—卡尔森）
    const n = AN.length, d = [], m = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) d.push((AN[i + 1][1] - AN[i][1]) / (AN[i + 1][0] - AN[i][0]));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    const trend = t => {
      if (t <= AN[0][0]) return AN[0][1] + m[0] * (t - AN[0][0]);
      if (t >= AN[n - 1][0]) return AN[n - 1][1] + m[n - 1] * (t - AN[n - 1][0]);
      let i = 0; while (t > AN[i + 1][0]) i++;
      const h = AN[i + 1][0] - AN[i][0], s = (t - AN[i][0]) / h;
      const h00 = 2 * s * s * s - 3 * s * s + 1, h10 = s * s * s - 2 * s * s + s, h01 = -2 * s * s * s + 3 * s * s, h11 = s * s * s - s * s;
      return h00 * AN[i][1] + h10 * h * m[i] + h01 * AN[i + 1][1] + h11 * h * m[i + 1];
    };
    // 季节：五月最高、十月初最低，峰谷差约 6.3 ppm（示意）
    const season = t => 2.92 * Math.cos(TAU * (t - 0.32)) + 0.63 * Math.cos(2 * TAU * (t - 0.43));
    const R = LA.rng(1958);
    const T = [], Y = [];
    for (let k = 2; k < 12 * 66; k++) { const t = 1958 + (k + 0.5) / 12; if (t > 2024) break; T.push(t); Y.push(trend(t) + season(t) + 0.28 * LA.gauss(R)); }
    return { T, Y, trend, season, AN };
  })();

  /* ---------- GPS：卷一终章的 5 颗卫星 + 7 颗示意的卫星（同样的轨道半径，按方位角 / 仰角摆在北京上空） ---------- */
  const SKY = (function () {
    const G = LA.GPS, X = G.X, B = G.enu;
    const put = (az, el) => {
      const A = az * D2R, E = el * D2R;
      const u = LA.add(LA.add(LA.scale(B.E, Math.cos(E) * Math.sin(A)), LA.scale(B.N, Math.cos(E) * Math.cos(A))), LA.scale(B.U, Math.sin(E)));
      const bq = LA.dot(X, u), cq = LA.dot(X, X) - G.RS * G.RS, r = -bq + Math.sqrt(bq * bq - cq);
      return LA.add(X, LA.scale(u, r)).map(v => Math.round(v * 1000) / 1000);
    };
    const extra = [[75, 30], [160, 64], [245, 15], [310, 72], [5, 22], [130, 12], [220, 50]];
    const azel = G.azel.concat(extra);
    const sats = G.sats.concat(extra.map(([a, e]) => put(a, e)));
    const rows = sats.map(s => { const d = LA.sub(s, X), L = LA.norm(d); return [-d[0] / L, -d[1] / L, -d[2] / L, 1]; });
    return { azel, sats, rows, G };
  })();

  Book.chapter({
    id: "lsq",
    title: "最贴近",
    subtitle: "最小二乘",
    blurb: "方程比未知数多、又各有误差：找最接近满足所有方程的解。",
    question: "一团数据点，没有一条直线能穿过所有的点。**哪一条直线\"最贴近\"它们？**",
    outro: "最小二乘就是把 $\\vec b$ 投影到 $A$ 的列空间上：$A^{\\mathsf T}A\\hat x=A^{\\mathsf T}\\vec b$。",
    scenes: [
      /* ================= 1 叙事：勒让德的附录 ================= */
      {
        id: 'legendre', kind: 'story', title: '勒让德的附录',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '18 世纪的天文学家和测量员常被同一件事难住：**观测太多了**。为了定一条轨道、地球的扁率，他们观测几十次，每次给出一个方程；要求的未知数却只有几个。',
            '方程比未知数多，本来不怕：挑几个出来解就是。可每次观测都带着一点误差，挑不同的几个，解出来就不一样——**没有一组数能让所有方程同时成立**。该信哪一组？',
            '1750 年，德国天文学家迈耶（Tobias Mayer）研究月球的"天平动"，手里有 27 个方程、3 个未知数。他把方程分成三组、每组九个，各自加起来，凑成 3 个方程再解。办法管用，可怎么分组要靠经验和技巧。',
            '1805 年，法国数学家勒让德（Adrien-Marie Legendre）出版了一本讲怎样确定彗星轨道的书，书末附了一篇短文《论最小二乘法》。他的主意是：既然不能让每个误差都是 0，那就让**所有误差的平方加起来最小**。',
            '他指出，这样要解的方程正好和未知数一样多，而且都是一次方程；误差之间达到一种"平衡"，没有哪一个大得离谱。',
            '1809 年，高斯（Carl Friedrich Gauss）在《天体运动论》里也写了这个方法，说自己从 1795 年起就在用；据他说，1801 年推算谷神星的轨道时也用过它（卷一第六章）。两人为谁先发现争了很多年。1808 年，美国的阿德雷恩（Robert Adrain）也独立地想到了它。',
            '右图是一个示意：一颗新天体被观测了 12 次，随后隐没在太阳的光芒里。只挑 3 次观测，恰好能定出一条曲线；用全部 12 次，就要找"最贴近"所有观测的那一条。按"再观测一遍"换一组误差，看看哪一种预报更稳。',
          ]);
          W.callout(text, { kind: 'note', title: '回到终极问题', text: '卷三要从一千多个人的 DNA 里看出一张地图，要找的是一团数据"最贴近"的平面。"最贴近"该怎么说清楚？最小二乘是第一个答案：**误差的平方和最小**。这一章说清它是什么，以及为什么它就是第二章的**投影**。' });

          const T = U.range(12).map(k => 41 * k / 11), TP = 70, SIG = 0.3, PICK3 = [0, 6, 11];
          const truth = t => 8 + 0.36 * t - 0.0024 * t * t;
          const obs = sd => { const R = LA.rng(500 + sd); return T.map(t => truth(t) + SIG * LA.gauss(R)); };
          const fitQ = (idx, y) => { const r = LA.lsq(idx.map(i => [1, T[i], T[i] * T[i]]), idx.map(i => y[i])); return r ? r.x : [0, 0, 0]; };
          const qf = (co, t) => co[0] + co[1] * t + co[2] * t * t;
          const idxOf = m => (m === 3 ? PICK3 : U.range(12));
          const GH = {};
          [3, 12].forEach(m => { GH[m] = U.range(40).map(s => qf(fitQ(idxOf(m), obs(s + 1)), TP)); });
          let mode = 3, seed = 0, told = false, toggled = false;
          const F = W.figure(fig, { title: '观测、曲线与预报（示意）', legend: [['gold', '观测'], ['blue', '定出的曲线'], ['violet', '预报']] });
          const p = new Plot(F.body, {
            xmin: -4, xmax: 80, ymin: 3, ymax: 29, height: 320, xlabel: '天', ylabel: '',
            draw(p) {
              const c = C(), y = obs(seed + 1), idx = idxOf(mode), co = fitQ(idx, y);
              p.rect(42, 3, 38, 26, { fill: Theme.a('ink2', 0.07) });
              p.label('隐没在太阳的光芒里', 61, 27.6, { align: 'center', size: 11.5, color: c.muted });
              GH[mode].forEach(v => p.dot(TP, v, { color: c.violet, r: 3, ring: 0, glow: false, alpha: 0.32 }));
              p.fn(t => qf(co, t), { color: c.blue, width: 2.2, from: -2, to: TP + 4 });
              T.forEach((t, i) => {
                if (idx.includes(i)) p.dot(t, y[i], { color: c.gold, r: 4.6 });
                else p.hole(t, y[i], { color: Theme.a('gold', 0.55), r: 3.6 });
              });
              p.hole(TP, truth(TP), { color: c.ink, r: 6 });
              p.label('后来找到它的地方', TP, truth(TP), { dx: -10, dy: -16, align: 'right', size: 11, color: c.ink2, bg: true });
              const pr = qf(co, TP);
              p.dot(TP, pr, { color: c.violet, r: 6 });
              p.label('预报', TP, pr, { dx: 10, dy: 0, size: 12, color: c.violet, bg: true });
              p.labelPx('位置（度，示意）', 40, 12, { size: 11, color: c.muted });
            },
          });
          const seg = W.seg([{ label: '只用 3 次观测', value: 3 }, { label: '全部 12 次（最小二乘）', value: 12 }], { value: mode, onChange: v => { mode = v; toggled = true; upd(); } });
          const bAgain = W.btn('再观测一遍', () => { seed = (seed + 1) % 40; upd(); }, { small: true, icon: 'refresh' });
          F.controls.append(seg, bAgain);
          F.setCaption('淡紫色的点是 40 组不同误差下的预报；空心圈是这次没用上的观测。');
          const ro = W.readouts(fig);
          const rN = W.readout('方程 × 未知数', { parent: ro });
          const rE = W.readout('这一次预报差了', { parent: ro, color: 'violet' });
          const rS = W.readout('40 次预报的分散', { parent: ro, color: 'violet' });
          function upd() {
            const y = obs(seed + 1), pr = qf(fitQ(idxOf(mode), y), TP);
            rN.set(mode + ' × 3');
            rE.set(f1(Math.abs(pr - truth(TP))) + '°');
            rS.set('±' + f1(std(GH[mode])) + '°');
            p.request();
            if (toggled && mode === 12 && !told) {
              told = true;
              more(ctx, text, W.callout(null, { kind: 'good', title: '多观测，再取"最贴近"', text: '只用 3 次观测，误差全都原样传给预报，40 次预报散开 $\\pm' + f1(std(GH[3])) + '^\\circ$；用全部 12 次做最小二乘，误差彼此抵消了不少，只散开 $\\pm' + f1(std(GH[12])) + '^\\circ$。观测越多，越值得用最小二乘。' }));
            }
          }
          upd();
        },
      },

      /* ================= 2 讲解：哪一条直线最贴近 ================= */
      {
        id: 'bestline', kind: 'lesson', title: '哪一条直线最贴近',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '测量总有误差，几个点几乎不会恰好排成一条直线。可我们还是想用一条直线概括它们、拿它去预测。**没有一条直线穿过所有点**，那"最贴近"的是哪一条？先得把"贴近"说成一个数。' });
          U.paras(text, [
            '一个示意的实验：给弹簧挂上不同质量的重物，量它的长度。1678 年胡克（Robert Hooke）写下：弹簧的伸长与拉力成正比——所以这些点"应该"在一条直线上，只是每次量都差一点。',
            '对一条候选直线 $y=c+mx$，在每个 $x_i$ 处，直线给出一个**拟合值** $\\cb{c+mx_i}$，量到的是 $\\cx{y_i}$。两者之差叫**残差**：$$\\ct{e_i}=\\cx{y_i}-\\cb{(c+mx_i)}$$',
            '用竖直的差，是因为我们要用 $x$ 去预测 $y$：误差出在 $y$ 上。',
            '把残差**平方**再加起来，就是这条直线的"不贴近程度"：',
          ]);
          W.keybox(text, { title: '残差平方和', tex: 'S(c,m)=\\sum_i \\ct{e_i}^2=\\sum_i\\big(\\cx{y_i}-c-mx_i\\big)^2', note: '让 $S$ 最小的那条直线，就是**最小二乘直线**。平方让正负误差不会相互抵消，也让大的误差罚得更重；为什么偏偏是平方，第十幕再谈。' });
          U.paras(text, [
            '右图：拖动蓝线两端的手柄，自己找一条直线，看朱色的残差与左下角的读数怎样变；切到"平方"，残差变成一个个正方形，$S$ 就是它们的面积之和。',
            '找到满意的直线后，按"最小二乘直线"对一对答案。金色的数据点也可以拖。',
          ]);

          const MS = [50, 100, 150, 200, 250, 300, 350, 400];
          const R = LA.rng(17);
          const pts = MS.map(m => [m, 10 + 0.02 * m + 0.28 * LA.gauss(R)]);
          const XL = 20, XR = 430;
          let yL = 10.3, yR = 15.6, show = 'seg', revealed = false, told = false, tw = null;
          const lineF = x => yL + (yR - yL) * (x - XL) / (XR - XL);
          const sseOf = f => pts.reduce((s, [x, y]) => s + sq(y - f(x)), 0);
          const F = W.figure(fig, { title: '弹簧的长度与重物的质量（示意）', legend: [['gold', '数据'], ['blue', '你的直线'], ['violet', '拟合值'], ['accent', '残差']] });
          const p = new Plot(F.body, {
            xmin: -15, xmax: 455, ymin: 8, ymax: 20.5, height: 330, xlabel: '', ylabel: '',
            draw(p) {
              const c = C(), b = LA.fitLine(pts);
              if (revealed) {
                p.seg(-15, b.c - 15 * b.m, 455, b.c + 455 * b.m, { color: c.ink2, width: 1.6, dash: [6, 5], alpha: 0.9 });
                p.label('最小二乘直线', 440, b.c + 440 * b.m, { dx: 0, dy: 16, align: 'right', size: 11.5, color: c.ink2, bg: true });
                p.circle(b.mx, b.my, 7, { color: c.ink, width: 1.4 });
                p.label('平均点', b.mx, b.my, { dx: 14, dy: 14, size: 11, color: c.ink2, bg: true });
              }
              p.seg(-15, lineF(-15), 455, lineF(455), { color: c.blue, width: 2.4 });
              resid(p, null, pts, lineF, { squares: show === 'sq' });
              p.labelPx('长度 L（厘米）', 40, 12, { size: 11, color: c.muted });
              p.labelPx('质量 m（克）', p.W - 10, p.H - 32, { align: 'right', size: 11, color: c.muted });
            },
          });
          const stop = () => { if (tw) { tw.stop(); tw = null; } };
          p.handle({ get: () => [XL, yL], set: (x, y) => { stop(); yL = U.clamp(y, 8.2, 20.3); upd(); }, color: 'blue', r: 7 });
          p.handle({ get: () => [XR, yR], set: (x, y) => { stop(); yR = U.clamp(y, 8.2, 20.3); upd(); }, color: 'blue', r: 7 });
          pts.forEach(q => p.handle({ get: () => q, set: (x, y) => { q[1] = U.clamp(y, 8.3, 20.2); upd(); }, color: 'gold', r: 5.5 }));
          const seg = W.seg([{ label: '竖直的差', value: 'seg' }, { label: '平方', value: 'sq' }], { value: show, onChange: v => { show = v; p.request(); } });
          const bBest = W.btn('最小二乘直线', () => {
            if (!revealed) { revealed = true; bBest.setLabel('让我的直线跳过去'); upd(); explain(); return; }
            const b = LA.fitLine(pts), a0 = yL, a1 = yR, t0 = b.c + b.m * XL, t1 = b.c + b.m * XR;
            stop();
            tw = U.tween(700, e => { yL = U.lerp(a0, t0, e); yR = U.lerp(a1, t1, e); upd(); }, () => { tw = null; }, U.smoother);
          }, { small: true, kind: 'primary' });
          F.controls.append(seg, bBest);
          const ro = W.readouts(fig);
          const rS = W.readout('你的残差平方和 $S$', { parent: ro, color: 'accent' });
          const rB = W.readout('最小可能的 $S$', { parent: ro, color: 'blue', value: '?' });
          const rX = W.readout('比最小的多', { parent: ro });
          function upd() {
            const s = sseOf(lineF), b = LA.fitLine(pts), smin = sseOf(x => b.c + b.m * x);
            rS.set(f3(s));
            rB.set(revealed ? f3(smin) : '?');
            rX.set(revealed ? '+' + U.fmt(Math.max(0, (s / smin - 1) * 100), 1, { fixed: true }) + '%' : '?');
            p.request();
            if (!told && s < smin * 1.03) {
              told = true;
              more(ctx, text, W.callout(null, { kind: 'good', title: '几乎就是它了', text: '你的直线的 $S$ 只比最小值多 3% 以内。用手调已经很接近；可要**精确地**找到它、又不靠一条条去试，需要一个办法——下一幕。' }));
            }
          }
          function explain() {
            const b = LA.fitLine(pts), e = pts.map(([x, y]) => y - b.c - b.m * x);
            more(ctx, text, W.callout(null, { kind: 'key', title: '最小二乘直线的两个特点', text: [
              '它穿过**平均点** $(\\bar x,\\bar y)=(' + U.fmt(b.mx, 0) + ',\\,' + f2(b.my) + ')$（黑圈）。',
              '它的残差加起来正好是 0：这一组是 $' + U.fmt(e.reduce((s, v) => s + v, 0), 6) + '$（数值误差以内）——正的和负的恰好抵消。斜率 $' + U.fmt(b.m, 4) + '$ 厘米 / 克：每多挂 100 克，大约长 $' + f1(b.m * 100) + '$ 厘米。',
            ] }));
          }
          upd();
        },
      },

      /* ================= 3 讲解：落到列空间上 ================= */
      {
        id: 'normaleq', kind: 'lesson', title: '落到列空间上',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '要找让残差平方和最小的直线，难道要把所有直线一条条试过去？卷一第七章的结尾给过一个公式 $A^{\\mathsf T}A\\hat x=A^{\\mathsf T}\\vec b$，却没有说为什么。用第二章的**投影**，它几乎是一眼看出来的。' });
          U.paras(text, [
            '最简单的情形：三个点，横坐标是 0、1、2，纵坐标 $\\cx{y_1},\\cx{y_2},\\cx{y_3}$。要直线 $y=c+mx$ 穿过每个点，就是三个方程、两个未知数：',
            '$$\\begin{bmatrix}\\ci1&\\ck0\\\\\\ci1&\\ck1\\\\\\ci1&\\ck2\\end{bmatrix}\\begin{bmatrix}c\\\\m\\end{bmatrix}=\\begin{bmatrix}\\cx{y_1}\\\\\\cx{y_2}\\\\\\cx{y_3}\\end{bmatrix},\\qquad A\\vec x=\\cx{\\vec b}$$',
            '换个角度看（卷一第二章）：$A\\vec x=c\\,\\ci{\\vec a_1}+m\\,\\ck{\\vec a_2}$ 是 $A$ 两列的组合。$c,m$ 取遍所有值，这些组合铺成三维空间里的一张平面——$A$ 的**{k|列空间}**。$\\cx{\\vec b}$ 一般不在这张平面上，所以方程无解。',
            '退一步：在平面上找离 $\\cx{\\vec b}$ **最近**的点。而 $|\\cx{\\vec b}-A\\vec x|^2=(y_1-c)^2+(y_2-c-m)^2+(y_3-c-2m)^2$——正是残差平方和！',
            '所以"最贴近的直线"就是"平面上离 $\\vec b$ 最近的点"，就是 $\\vec b$ 在列空间上的**投影**。第二章说过：最近点处的误差 $\\ct{\\vec e}$ 垂直于平面，也就垂直于平面里的每一列：',
          ]);
          W.keybox(text, { title: '法方程', tex: '\\ci{\\vec a_1}\\cdot\\ct{\\vec e}=0,\\ \\ \\ck{\\vec a_2}\\cdot\\ct{\\vec e}=0\\iff A^{\\mathsf T}(\\cx{\\vec b}-A\\hat x)=\\vec 0\\iff A^{\\mathsf T}A\\,\\hat x=A^{\\mathsf T}\\cx{\\vec b}', note: '$A^{\\mathsf T}$ 是 $A$ 的转置（行列对调）：$A^{\\mathsf T}\\vec e$ 的两个分量，正是两列分别与 $\\vec e$ 的内积。$A^{\\mathsf T}A$ 是 $2\\times2$ 的方阵——方程又和未知数一样多了。' });
          U.paras(text, [
            '右图左边是直线与三个点，右边是三维空间里的 $\\cx{\\vec b}$ 与列空间。拖动滑块换一条直线，看平面上的{b|紫点} $A\\vec x$ 怎样跟着走；{t|朱色}线段的长度平方就是残差平方和。',
            '按"投影"，让它落到垂足上。拖动右半边可以转着看；左边的金点也能拖。',
          ]);

          const XS = [0, 1, 2];
          const Y = [0.6, 2.4, 2.2];
          const view = { yaw: 0.45, pitch: 0.35 };
          let cm = [1.7, 0.15], tw = null, awarded = false, told = false, M2 = null, R3 = null;
          const hatOf = () => LA.lsq(XS.map(x => [1, x]), Y).x;
          const eOf = q => XS.map((x, i) => Y[i] - q[0] - q[1] * x);
          const F = W.figure(fig, { title: '直线与列空间', legend: [['gold', '$\\vec b$'], ['violet', '$A\\vec x$'], ['accent', '$\\vec e$'], ['blue', '列空间']] });
          const p = new Plot(F.body, {
            height: w => U.clamp(w >= 520 ? w * 0.58 : w * 1.12, 250, 420), grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), Wd = p.W, H = p.H, wide = Wd >= 520 || H < Wd * 0.8;
              const r2 = wide ? { x: 40, y: 22, w: Wd * 0.38 - 46, h: H - 56 } : { x: 38, y: 18, w: Wd - 54, h: H * 0.36 };
              R3 = wide ? { x: Wd * 0.4, y: 4, w: Wd * 0.6 - 4, h: H - 8 } : { x: 0, y: H * 0.44, w: Wd, h: H * 0.56 - 4 };
              M2 = panel(p, r2, { x0: -0.4, x1: 2.4, y0: -0.8, y1: 3.8 });
              frame(p, M2, { xstep: 1, ystep: 1, xlabel: 'x', ylabel: 'y', mathLabels: true });
              const f = x => cm[0] + cm[1] * x;
              const g = p.ctx; g.save(); g.beginPath(); g.rect(r2.x - 10, r2.y - 6, r2.w + 20, r2.h + 12); g.clip();
              lineIn(p, M2, cm[0], cm[1], { color: c.blue, width: 2.2 });
              resid(p, M2, XS.map((x, i) => [x, Y[i]]), f, {});
              XS.forEach((x, i) => p.labelPx('e' + sub(i + 1), M2.X(x) + 7, (M2.Y(Y[i]) + M2.Y(f(x))) / 2, { size: 11, color: c.accent, math: true }));
              g.restore();
              const cam = cam3(R3, view, 2.6, [0.9, 1.25, 1.55]);
              const e = eOf(cm), near = Math.abs(e[0] + e[1] + e[2]) < 0.012 && Math.abs(e[1] + 2 * e[2]) < 0.012;
              colSpace(p, cam, { xs: XS, b: Y, x: cm, foot: near ? 1 : 0, clip: R3 });
              if (wide) p.px(g => { g.strokeStyle = Theme.a('ink2', 0.18); g.lineWidth = 1; g.beginPath(); g.moveTo(Wd * 0.395, 14); g.lineTo(Wd * 0.395, H - 14); g.stroke(); });
              p.labelPx('拖动这里转动', R3.x + R3.w - 8, R3.y + R3.h - 10, { align: 'right', size: 10.5, color: c.muted });
            },
          });
          const stop = () => { if (tw) { tw.stop(); tw = null; } };
          XS.forEach((x, i) => p.handle({
            get: () => (M2 ? [M2.wx(x), M2.wy(Y[i])] : [0, 0]),
            set: (wx, wy) => { stop(); Y[i] = U.clamp(M2.iy(p.Y(wy)), -0.6, 3.6); upd(); },
            color: 'gold', r: 6,
          }));
          orbitIn(p, view, (px, py) => R3 && px >= R3.x && py >= R3.y);
          const sC = W.slider({ label: '截距 $c$', min: -1, max: 3, step: 0.01, value: cm[0], color: 'blue', onInput: v => { stop(); cm = [v, cm[1]]; upd(); } });
          const sM = W.slider({ label: '斜率 $m$', min: -1.5, max: 2.5, step: 0.01, value: cm[1], color: 'blue', onInput: v => { stop(); cm = [cm[0], v]; upd(); } });
          const bP = W.btn('投影', () => {
            stop();
            const a = cm.slice(), h = hatOf();
            tw = U.tween(900, k => { cm = [U.lerp(a[0], h[0], k), U.lerp(a[1], h[1], k)]; upd(); }, () => { tw = null; cm = hatOf(); upd(); award(); }, U.smoother);
          }, { small: true, kind: 'primary' });
          F.controls.append(sC, sM, bP);
          const sp = strip();
          F.body.appendChild(sp);
          const ro = W.readouts(fig);
          const rS = W.readout('$|\\vec b-A\\vec x|^2$', { parent: ro, color: 'accent' });
          const r1 = W.readout('$\\vec a_1\\cdot\\vec e$', { parent: ro, color: 'green' });
          const r2r = W.readout('$\\vec a_2\\cdot\\vec e$', { parent: ro, color: 'blue' });
          function award() {
            if (!awarded) { awarded = true; ctx.award('c3-normal'); }
            if (!told) {
              told = true;
              more(ctx, text, [
                W.callout(null, { kind: 'good', title: '误差垂直于两列', text: '落到垂足时，两个内积同时变成 0。翻译回数据的语言：$\\ci{\\vec a_1}\\cdot\\ct{\\vec e}=e_1+e_2+e_3=0$（残差加起来是 0，上一幕见过），$\\ck{\\vec a_2}\\cdot\\ct{\\vec e}=0e_1+1e_2+2e_3=0$（按 $x$ 加权也抵消）。' }),
                el('p', { html: U.md('点再多也一样：$n$ 个点，$\\vec b$ 就在 $n$ 维空间里，列空间仍是两列张成的"平面"，法方程仍是 $2\\times2$ 的。只要 $A$ 的列线性无关，$A^{\\mathsf T}A$ 就可逆（卷一第七章），$\\hat x=(A^{\\mathsf T}A)^{-1}A^{\\mathsf T}\\vec b$。') }),
              ]);
            }
          }
          function upd() {
            const e = eOf(cm), d1 = e[0] + e[1] + e[2], d2 = e[1] + 2 * e[2];
            sC.value = cm[0]; sM.value = cm[1];
            rS.set(f3(e.reduce((s, v) => s + v * v, 0)));
            r1.set(f3(d1)); r2r.set(f3(d2));
            const sy = Y[0] + Y[1] + Y[2], sxy = Y[1] + 2 * Y[2], h = hatOf();
            sp.innerHTML = U.tex('\\underbrace{\\begin{bmatrix}3&3\\\\3&5\\end{bmatrix}}_{A^{\\mathsf T}A}\\hat x=\\underbrace{\\begin{bmatrix}' + tn(sy) + '\\\\' + tn(sxy) + '\\end{bmatrix}}_{A^{\\mathsf T}\\cx{\\vec b}}\\;\\Rightarrow\\;\\hat x=\\begin{bmatrix}' + tn(h[0], 3) + '\\\\' + tn(h[1], 3) + '\\end{bmatrix}', false);
            if (!tw && Math.abs(d1) < 0.01 && Math.abs(d2) < 0.01) award();
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：不只是直线 ================= */
      {
        id: 'curves', kind: 'lesson', title: '不只是直线',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '有些数据明显是弯的：抛出去的球，高度先升后降。直线怎么调也贴不住。最小二乘只能拟合直线吗？' });
          U.paras(text, [
            '不。上一幕里 $A$ 的两列是 $\\vec 1$ 和 $\\vec x$，可它们完全可以换成别的。要拟合抛物线 $h=c_0+c_1t+c_2t^2$，就给 $A$ 三列：',
            '$$A=\\begin{bmatrix}1&t_1&t_1^2\\\\1&t_2&t_2^2\\\\\\vdots&\\vdots&\\vdots\\\\1&t_n&t_n^2\\end{bmatrix},\\qquad A\\begin{bmatrix}c_0\\\\c_1\\\\c_2\\end{bmatrix}\\approx\\cx{\\vec h}$$',
            '曲线是弯的，但它**对系数 $c_0,c_1,c_2$ 是一次的**：拟合值是三列的组合，法方程照样成立，只是变成 $3\\times3$。列可以是 $t^2$、$\\sin t$、$\\log t$……只要系数是乘在列前面的数。',
            '怎样比较几个模型贴得好不好？残差平方和带着单位，换一组数据就没法比。常用的是一个比例：',
          ]);
          W.keybox(text, { title: '决定系数 $R^2$', tex: 'R^2=1-\\frac{\\sum\\ct{e_i}^2}{\\sum(\\cx{y_i}-\\bar y)^2}', note: '分母是"只用一个平均值去猜"的残差平方和。$R^2=0.9$ 的意思是：比起只用平均值，残差平方和少了 90%。' });
          U.paras(text, [
            '右图是一个示意：每隔 0.2 秒量一次球的高度，共 10 次。拖动滑块改变多项式的次数（列数 = 次数 + 1），看 $R^2$ 怎样变。次数为 2 时，$t^2$ 的系数是 $-\\tfrac12g$：从这组数据里还能读出重力加速度。',
          ]);

          const TT = U.range(10).map(i => 0.2 * i), TV = U.range(9).map(i => 0.2 * i + 0.1);
          const h = t => 1.5 + 9 * t - 4.9 * t * t;
          const R = LA.rng(37);
          const Hd = TT.map(t => h(t) + 0.2 * LA.gauss(R));
          const Hv = TV.map(t => h(t) + 0.2 * LA.gauss(R));
          let d = 1, test = false, awarded = false, told2 = false, told7 = false, f = null;
          const refit = () => { f = polyFit(TT, Hd, d, 0, 1.8); };
          refit();
          const F = W.figure(fig, { title: '抛出的球（示意）', legend: [['gold', '量到的高度'], ['violet', '拟合的曲线'], ['accent', '残差']] });
          const p = new Plot(F.body, {
            xmin: -0.12, xmax: 1.98, ymin: -0.8, ymax: 8, height: 320, xlabel: 't', ylabel: 'h',
            draw(p) {
              const c = C();
              p.fn(f, { color: c.violet, width: 2.4, from: -0.05, to: 1.88 });
              TT.forEach((t, i) => p.seg(t, Hd[i], t, f(t), { color: c.accent, width: 1.8 }));
              TT.forEach((t, i) => p.dot(t, Hd[i], { color: c.gold, r: 4.6 }));
              if (test) {
                TV.forEach((t, i) => { p.seg(t, Hv[i], t, f(t), { color: c.accent, width: 1.2, dash: [3, 3] }); p.hole(t, Hv[i], { color: c.gold, r: 4 }); });
              }
              p.labelPx('高度 h（米）', 40, 12, { size: 11, color: c.muted });
              p.labelPx('时间 t（秒）', p.W - 10, p.H - 32, { align: 'right', size: 11, color: c.muted });
            },
          });
          const sD = W.slider({ label: '多项式的次数', min: 1, max: 9, step: 1, value: d, decimals: 0, color: 'violet', onInput: v => { d = Math.round(v); refit(); upd(); } });
          const seg = W.seg([{ label: '这组数据', value: false }, { label: '再测一组来检验', value: true }], { value: test, onChange: v => { test = v; upd(); } });
          F.controls.append(sD, seg);
          const ro = W.readouts(fig);
          const rK = W.readout('列数', { parent: ro });
          const rR = W.readout('$R^2$', { parent: ro, color: 'violet' });
          const rV = W.readout('新数据的残差平方和', { parent: ro, color: 'accent' });
          const rG = W.readout('$g$ 的估计', { parent: ro });
          function upd() {
            const yb = mean(Hd), sse = Hd.reduce((s, y, i) => s + sq(y - f(TT[i])), 0), sst = Hd.reduce((s, y) => s + sq(y - yb), 0);
            const r2 = 1 - sse / sst;
            rK.set(String(d + 1));
            rR.set(U.fmt(Math.min(1, r2), 4, { fixed: true }));
            rV.set(test ? f2(Hv.reduce((s, y, i) => s + sq(y - f(TV[i])), 0)) : '—');
            if (d === 2) { const q = LA.lsq(TT.map(t => [1, t, t * t]), Hd).x; rG.set(f2(-2 * q[2]) + ' 米/秒²'); } else rG.set('—');
            F.setCaption(test ? '空心点是新测的一组（同样的误差大小）：好的模型对它们也该贴得住。' : '残差平方和只看这 10 个点。');
            p.request();
            if (d !== 1 && !awarded) { awarded = true; ctx.award('c3-r2'); }
            if (d === 2 && !told2) {
              told2 = true;
              more(ctx, text, W.callout(null, { kind: 'good', title: '抛物线贴上了', text: '次数为 2 时，$R^2$ 跳到 $' + U.fmt(r2, 4, { fixed: true }) + '$，残差变得又小又杂乱——剩下的只是测量误差了。$t^2$ 的系数读出 $g\\approx' + rG.querySelector('.r-value').textContent.replace(' 米/秒²', '') + '$ 米/秒²（这组示意数据按 $g=9.8$ 生成）。' }));
            }
            if (d >= 7 && !told7) {
              told7 = true;
              more(ctx, text, W.callout(null, { kind: 'think', title: '贴得越紧越好吗？', text: [
                '次数到 9 时有 10 列，和数据点一样多：方程不再"比未知数多"，曲线穿过每一个点，$R^2=1$。可它在点与点之间乱扭——切到"再测一组"，新数据上的残差平方和反而变大了。',
                '这叫**过拟合**：多出来的列在拟合测量误差，而不是规律。列越多，列空间越大，投影只会更近，$R^2$ 只升不降；所以挑模型时，要拿没用来拟合的数据检验。',
              ] }));
            }
          }
          upd();
        },
      },

      /* ================= 5 应用：向平均回归（高尔顿） ================= */
      {
        id: 'galton', kind: 'world', tag: '遗传学 · 统计', title: '向平均回归',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1886 年，英国学者高尔顿（Francis Galton）发表《身高遗传中向平庸的回归》。他收集了 205 对父母和他们 928 个成年子女的身高；女性的身高先乘 1.08，折算成男性的尺度，父母两人取平均，叫"中亲"身高。',
            '他发现：父母高，子女也偏高，但**高得没那么多**——子女偏离平均的程度，大约只有中亲的三分之二。父母矮的，子女也往平均"拉回来"。他把这叫作向平庸（平均）的**回归**。',
            '"回归"这个词后来成了整套方法的名字：今天的统计软件里，拟合直线就叫"线性回归"。',
          ]);
          W.why(text, { text: '高尔顿的"三分之二"就是一条最小二乘直线的斜率。这个斜率有没有一个简单的公式？它为什么小于 1？' });
          U.paras(text, ['对 $n$ 个点拟合 $y=c+mx$，$A=[\\,\\ci{\\vec 1}\\ \\ \\ck{\\vec x}\\,]$。把法方程的两行写出来：']);
          W.steps(text, [
            '$A^{\\mathsf T}A=\\begin{bmatrix}n&\\sum x_i\\\\\\sum x_i&\\sum x_i^2\\end{bmatrix}$，$A^{\\mathsf T}\\vec b=\\begin{bmatrix}\\sum y_i\\\\\\sum x_iy_i\\end{bmatrix}$。',
            '第一行：$nc+m\\sum x_i=\\sum y_i$，两边除以 $n$：$\\bar y=c+m\\bar x$。直线一定穿过**平均点** $(\\bar x,\\bar y)$。',
            '把 $c=\\bar y-m\\bar x$ 代入第二行，整理得 $m\\sum(x_i-\\bar x)^2=\\sum(x_i-\\bar x)(y_i-\\bar y)$。',
            '两边同除以 $n$：$(x_i-\\bar x)^2$ 的平均叫 $x$ 的**方差**；$(x_i-\\bar x)(y_i-\\bar y)$ 的平均叫 $x$、$y$ 的**协方差**——它为正，说明 $x$ 大时 $y$ 往往也大。所以斜率 = 协方差 ÷ 方差。',
          ], { onDone: () => ctx.award('c3-line') });
          W.keybox(text, { title: '直线拟合', tex: '\\hat m=\\frac{\\text{协方差}(x,y)}{\\text{方差}(x)}=r\\,\\frac{\\sigma_y}{\\sigma_x},\\qquad \\hat c=\\bar y-\\hat m\\,\\bar x', note: '$\\sigma$ 是标准差（方差开平方），$r$ 是第一章的相关系数（中心化后两列数的余弦）。$|r|<1$ 时，用标准差做单位，预测值总比 $x$ 更靠近平均——这就是"回归"。' });
          U.paras(text, [
            '右图是按高尔顿数据的量级生成的示意数据（400 个家庭，单位厘米）。切到"用子女预测父母"：那条直线也"回归"了——高个子女的父母，平均也没那么高。回归是统计上的必然，不是遗传让一代代人越来越接近平均。',
          ]);

          const MU = 173.4, R = LA.rng(1886);
          const pts = U.range(400).map(() => { const mp = MU + 4.5 * LA.gauss(R); return [mp, MU + (2 / 3) * (mp - MU) + 5.65 * LA.gauss(R)]; });
          const fy = LA.fitLine(pts), fx = LA.fitLine(pts.map(([x, y]) => [y, x]));
          const sdx = std(pts.map(q => q[0])), sdy = std(pts.map(q => q[1]));
          const r = Math.sqrt(fy.r2) * Math.sign(fy.m);
          const bins = [];
          for (let a = 164; a < 184; a += 2) { const g = pts.filter(q => q[0] >= a && q[0] < a + 2); if (g.length >= 8) bins.push([a + 1, mean(g.map(q => q[1]))]); }
          let mode = 'yx', showBins = false, seen = false;
          const F = W.figure(fig, { title: '中亲身高与子女身高（示意）', legend: [['gold', '一个家庭'], ['blue', '子女 ← 父母'], ['green', '父母 ← 子女']] });
          const p = new Plot(F.body, {
            xmin: 159, xmax: 189, ymin: 153, ymax: 195, height: 340, xlabel: '', ylabel: '',
            draw(p) {
              const c = C();
              p.seg(150, 150, 200, 200, { color: c.ink2, width: 1.2, dash: [5, 5], alpha: 0.7 });
              p.label('子女 = 父母', 186.5, 186.5, { dx: -4, dy: -12, align: 'right', size: 11, color: c.ink2, bg: true });
              pts.forEach(([x, y]) => p.dot(x, y, { color: c.gold, r: 2.4, ring: 0, glow: false, alpha: 0.6 }));
              if (mode !== 'xy') { p.seg(150, fy.c + fy.m * 150, 200, fy.c + fy.m * 200, { color: c.blue, width: 2.6 }); }
              if (mode !== 'yx') { const yy = x => (x - fx.c) / fx.m; p.seg(yy(150), 150, yy(200), 200, { color: c.green, width: 2.6 }); }
              if (showBins) bins.forEach(([x, y]) => { p.dot(x, y, { color: c.ink, r: 4.5 }); });
              p.circle(fy.mx, fy.my, 0.5, { color: c.ink, width: 1.6 });
              p.labelPx('子女身高（厘米）', 40, 12, { size: 11, color: c.muted });
              p.labelPx('中亲身高（厘米）', p.W - 10, p.H - 32, { align: 'right', size: 11, color: c.muted });
            },
          });
          const seg = W.seg([{ label: '用父母预测子女', value: 'yx' }, { label: '用子女预测父母', value: 'xy' }, { label: '两条', value: 'both' }], { value: mode, onChange: v => { mode = v; upd(); } });
          const bB = W.btn('分组求平均', () => { showBins = !showBins; bB.setLabel(showBins ? '隐藏分组平均' : '分组求平均'); upd(); }, { small: true });
          F.controls.append(seg, bB);
          const ro = W.readouts(fig);
          W.readout('斜率（子女 ← 父母）', { parent: ro, color: 'blue', value: f2(fy.m) });
          W.readout('斜率（父母 ← 子女）', { parent: ro, color: 'green', value: f2(fx.m) });
          W.readout('相关系数 $r$', { parent: ro, value: f2(r) });
          W.readout('$\\sigma_{\\text{子}}/\\sigma_{\\text{亲}}$', { parent: ro, value: f2(sdy / sdx) });
          function upd() {
            F.setCaption(showBins ? '黑点：把中亲身高按 2 厘米分组，每组子女的平均身高——它们几乎落在蓝线上：回归直线就是"给定 $x$ 时 $y$ 的平均"。' : '虚线是"子女和父母一样高"。两条回归直线都比它平：都朝平均点（小圈）"回归"。');
            p.request();
            if (mode !== 'yx' && !seen) {
              seen = true; ctx.award('c3-line');
              more(ctx, text, W.callout(null, { kind: 'world', title: '这里的线性代数', text: '两条直线来自两个不同的投影：一条把子女身高投影到 $[\\vec 1\\ \\vec x]$ 的列空间上，另一条反过来。斜率分别是 $r\\,\\sigma_{\\text{子}}/\\sigma_{\\text{亲}}\\approx' + f2(fy.m) + '$ 与 $r\\,\\sigma_{\\text{亲}}/\\sigma_{\\text{子}}\\approx' + f2(fx.m) + '$，相乘正好是 $r^2$。只有所有点都在一条直线上（$|r|=1$）时，两条才重合。' }));
            }
          }
          upd();
        },
      },

      /* ================= 6 应用：越远，退得越快（哈勃） ================= */
      {
        id: 'hubble', kind: 'world', tag: '宇宙学', title: '越远，退得越快',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1929 年，美国天文学家哈勃（Edwin Hubble）在《美国国家科学院院刊》上发表了一张表：24 个"河外星云"（今天叫星系）的距离和视向速度。距离由其中的造父变星、最亮的恒星等估计；速度来自光谱的红移，大多是斯里弗（Vesto Slipher）此前测出的。',
            '把它们画出来，越远的星系，离我们退得越快，大致成正比：$v\\approx Kr$。右图是哈勃表 1 里的**真实数据**。',
            '只有一个未知数 $K$ 时，$A$ 只有一列 $\\vec r$（24 个距离），法方程是一个数的方程：$$K=\\frac{\\vec r\\cdot\\cx{\\vec v}}{\\vec r\\cdot\\vec r}$$这正是第二章 $\\vec v$ 在直线 $\\vec r$ 上的投影公式。',
            '哈勃自己解的方程更大，每个星系一个：$$rK+X\\cos\\alpha\\cos\\delta+Y\\sin\\alpha\\cos\\delta+Z\\sin\\delta=v$$后三项是太阳自身的运动（$\\alpha,\\delta$ 是星系在天上的方位）——24 个方程、4 个未知数，最小二乘解出 $K=465\\pm50$；把星系分成 9 组再解得 $513\\pm60$；他取了个整数 500（单位：千米每秒每百万秒差距）。他说，两种解的差别主要来自室女座的 4 个星系：它们最远，又一起带着星系团自己的运动，对 $K$ 影响过大。',
          ]);
          W.callout(text, { kind: 'world', title: '今天的数', text: [
            '今天测得的哈勃常数约为 70，比哈勃的小了约 7 倍：当年的距离普遍估小了，主要是造父变星的定标有误，20 世纪 50 年代起被逐步修正。拖动"距离的标尺"滑块：所有距离乘同一个倍数，斜率就除以这个倍数。',
            '比利时的勒梅特（Georges Lemaître）1927 年就从理论推出了这个关系，并用已发表的数据估过比例；2018 年国际天文学联合会建议把它称为"哈勃—勒梅特定律"。$1/K$ 大致是宇宙的年龄：$K=500$ 给出约 20 亿年，比当时地质学家估计的地球年龄还短——这个矛盾直到距离被修正才消失。',
          ] });

          const H = [['小麦哲伦云', 0.032, 170], ['大麦哲伦云', 0.034, 290], ['NGC 6822', 0.214, -130], ['NGC 598', 0.263, -70], ['NGC 221', 0.275, -185], ['NGC 224', 0.275, -220],
            ['NGC 5457', 0.45, 200], ['NGC 4736', 0.5, 290], ['NGC 5194', 0.5, 270], ['NGC 4449', 0.63, 200], ['NGC 4214', 0.8, 300], ['NGC 3031', 0.9, -30],
            ['NGC 3627', 0.9, 650], ['NGC 4826', 0.9, 150], ['NGC 5236', 0.9, 500], ['NGC 1068', 1.0, 920], ['NGC 5055', 1.1, 450], ['NGC 7331', 1.1, 500],
            ['NGC 4258', 1.4, 500], ['NGC 4151', 1.7, 960], ['NGC 4382', 2.0, 500], ['NGC 4472', 2.0, 850], ['NGC 4486', 2.0, 800], ['NGC 4649', 2.0, 1090]];
          const VIRGO = [20, 21, 22, 23];
          let model = 'origin', set = 'all', s = 1, told = false;
          const used = () => H.map((q, i) => i).filter(i => set === 'all' || !VIRGO.includes(i));
          function fitNow() {
            const idx = used(), pts = idx.map(i => [H[i][1] * s, H[i][2]]);
            if (model === 'origin') { const K = pts.reduce((a, [x, y]) => a + x * y, 0) / pts.reduce((a, [x]) => a + x * x, 0); return { c: 0, m: K, pts }; }
            const fl = LA.fitLine(pts); return { c: fl.c, m: fl.m, pts };
          }
          const F = W.figure(fig, { title: '哈勃 1929 年的表 1（真实数据）', legend: [['gold', '星系'], ['blue', '拟合的直线'], ['accent', '残差']] });
          const p = new Plot(F.body, {
            xmin: -0.12, xmax: 2.3, ymin: -420, ymax: 1250, height: 330, xlabel: 'r', ylabel: 'v', yfmt: v => U.fmt(v, 0),
            draw(p) {
              const c = C(), fn = fitNow();
              p.seg(-1, fn.c - fn.m, 20, fn.c + fn.m * 20, { color: c.blue, width: 2.4 });
              resid(p, null, fn.pts, x => fn.c + fn.m * x, { width: 1.3, alpha: 0.6, fitted: false });
              H.forEach((q, i) => {
                const x = q[1] * s, out = set !== 'all' && VIRGO.includes(i);
                if (out) p.hole(x, q[2], { color: Theme.a('gold', 0.6), r: 4.2 }); else p.dot(x, q[2], { color: c.gold, r: 4.2 });
              });
              p.label('室女座星系团', 2 * s, 1090, { dx: -8, dy: -14, align: 'right', size: 11, color: c.muted });
              p.labelPx('速度 v（千米/秒）', 40, 12, { size: 11, color: c.muted });
              p.labelPx('距离 r（百万秒差距）', p.W - 10, p.H - 32, { align: 'right', size: 11, color: c.muted });
            },
          });
          const segM = W.seg([{ label: '$v=Kr$', value: 'origin' }, { label: '$v=c+Kr$', value: 'line' }], { value: model, onChange: v => { model = v; upd(); } });
          const segS = W.seg([{ label: '24 个', value: 'all' }, { label: '去掉室女座 4 个', value: 'novirgo' }], { value: set, onChange: v => { set = v; upd(); } });
          const sl = W.slider({ label: '距离的标尺 ×', min: 1, max: 8, step: 0.1, value: 1, color: 'gold', onInput: v => { s = v; p.setView(-0.12 * s, 2.3 * s, -420, 1250); upd(); } });
          F.controls.append(segM, segS, sl);
          const ro = W.readouts(fig);
          const rK = W.readout('斜率 $K$', { parent: ro, color: 'blue' });
          const rA = W.readout('$1/K$：宇宙年龄的粗估', { parent: ro });
          const rE = W.readout('残差的典型大小', { parent: ro, color: 'accent' });
          function upd() {
            const fn = fitNow(), rms = Math.sqrt(mean(fn.pts.map(([x, y]) => sq(y - fn.c - fn.m * x))));
            rK.set(U.fmt(fn.m, 0));
            rA.set(U.fmt(9778 / fn.m, 0) + ' 亿年');
            rE.set('±' + U.fmt(rms, 0) + ' 千米/秒');
            F.setCaption(model === 'line' ? '带截距的直线：截距 $c=' + U.fmt(fn.c, 0) + '$ 千米/秒（哈勃也试过加一个常数项，发现它"小而为负"）。' : '过原点的直线：一个未知数，一列，$K=\\vec r\\cdot\\vec v/\\vec r\\cdot\\vec r$。');
            p.request();
            if (s > 5.5 && !told) {
              told = true;
              more(ctx, text, W.callout(null, { kind: 'good', title: '标尺放大，斜率缩小', text: '距离都乘 $' + f1(s) + '$，$K$ 就除以 $' + f1(s) + '$，变成 $' + U.fmt(fn.m, 0) + '$，接近今天的约 70；$1/K$ 也长到 ' + U.fmt(9778 / fn.m, 0) + ' 亿年，与今天估计的宇宙年龄（约 138 亿年）是同一个量级。最小二乘本身没有错：错的是喂给它的距离。' }));
            }
          }
          upd();
        },
      },

      /* ================= 7 应用：基林曲线 ================= */
      {
        id: 'keeling', kind: 'world', tag: '气候科学', title: '基林曲线',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1958 年 3 月，美国科学家基林（Charles David Keeling）开始在夏威夷莫纳罗亚山上测量大气里的二氧化碳。山高约 3400 米，四周是大洋，空气很少受近处的城市和森林影响。',
            '测量至今没有停过。年平均浓度从 1959 年的约 316 ppm（百万分之一）升到 2023 年的约 421 ppm；每年还叠着一次起伏：北半球的植物春夏生长、吸进二氧化碳，浓度在五月前后最高、十月前后最低。',
            '这条锯齿般上升的曲线叫**基林曲线**。怎样把"长期趋势"和"季节起伏"分开，各自量出多大？',
          ]);
          W.why(text, { text: '趋势是弯的，季节是周期的，测量又带着噪声。能不能用一个最小二乘同时拟合它们？' });
          U.paras(text, [
            '能。把每个月写成一个方程，$t$ 是以年为单位的时间：$$c_0+c_1t+c_2t^2+a\\cos2\\pi t+b\\sin2\\pi t\\approx\\cx{y(t)}$$',
            '$A$ 有五列：$1$、$t$、$t^2$、$\\cos2\\pi t$、$\\sin2\\pi t$——全是已知的函数，未知的只是乘在前面的五个系数。七百多个月就是七百多个方程、5 个未知数；$A^{\\mathsf T}A$ 是 $5\\times5$ 的。',
            '右图的数据是示意：长期趋势按 NOAA 公布的真实年平均值生成，季节起伏和噪声按真实的量级生成。一列一列地加进模型，看残差（下面的朱线）怎样变小；再放大最近几年看季节。',
          ]);

          const { T, Y } = KEEL;
          const tau = t => (t - 1991) / 33;
          const COLS = [t => 1, t => tau(t), t => sq(tau(t)), t => Math.cos(TAU * t), t => Math.sin(TAU * t)];
          const fits = {};
          ['lin', 'quad', 'season'].forEach(k => {
            const nc = k === 'lin' ? 2 : k === 'quad' ? 3 : 5, use = k === 'lin' ? [0, 1] : k === 'quad' ? [0, 1, 2] : [0, 1, 2, 3, 4];
            const A = T.map(t => use.map(j => COLS[j](t)));
            const x = LA.lsq(A, Y).x;
            const co = [0, 0, 0, 0, 0]; use.forEach((j, i) => { co[j] = x[i]; });
            const f = t => co.reduce((s, v, j) => s + v * COLS[j](t), 0);
            const res = Y.map((y, i) => y - f(T[i]));
            fits[k] = { co, f, res, nc };
          });
          const yb = mean(Y), sst = Y.reduce((s, y) => s + sq(y - yb), 0);
          let model = 'lin', zoom = false, told = false;
          const VIEW = z => (z ? [2018.6, 2024.15, 403, 428] : [1955.5, 2026.5, 302, 432]);
          const F = W.figure(fig, { title: '莫纳罗亚的二氧化碳（示意数据）', legend: [['gold', '月平均'], ['violet', '拟合'], ['accent', '残差']] });
          const v0 = VIEW(false);
          const p = new Plot(F.body, {
            xmin: v0[0], xmax: v0[1], ymin: v0[2], ymax: v0[3], height: 250, xlabel: '', ylabel: '', xfmt: v => U.fmt(v, 0), yfmt: v => U.fmt(v, 0),
            draw(p) {
              const c = C(), ft = fits[model];
              p.px(g => {
                g.strokeStyle = Theme.a('gold', zoom ? 0.85 : 0.55); g.lineWidth = zoom ? 1.6 : 1; g.beginPath();
                T.forEach((t, i) => { const x = p.X(t), y = p.Y(Y[i]); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke();
              });
              if (zoom) T.forEach((t, i) => { if (t > 2018.5) p.dot(t, Y[i], { color: c.gold, r: 2.6, ring: 0, glow: false }); });
              p.fn(ft.f, { color: c.violet, width: zoom ? 2.4 : 2, res: zoom ? 1 : 2 });
              p.labelPx('ppm', 40, 12, { size: 11, color: c.muted });
            },
          });
          const pr = new Plot(F.body, {
            xmin: v0[0], xmax: v0[1], ymin: -5, ymax: 5, height: 110, xlabel: '', ylabel: '', xfmt: v => U.fmt(v, 0), ystep: 5,
            draw(pr) {
              const c = C(), ft = fits[model], lim = Math.max(1.6, ...ft.res.map(Math.abs)) * 1.1;
              if (Math.abs(pr.v.ymax - lim) > 1e-6) { pr.camera(pr.base.xmin, pr.base.xmax, -lim, lim); }
              pr.hline(0, { color: c.ink2, alpha: 0.6 });
              pr.px(g => {
                g.strokeStyle = c.accent; g.lineWidth = 1.1; g.globalAlpha = 0.85; g.beginPath();
                T.forEach((t, i) => { const x = pr.X(t), y = pr.Y(ft.res[i]); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke();
              });
              pr.labelPx('残差', 40, 12, { size: 11, color: c.accent });
            },
          });
          const segM = W.seg([{ label: '直线', value: 'lin' }, { label: '＋ $t^2$', value: 'quad' }, { label: '＋ 季节', value: 'season' }], { value: model, onChange: v => { model = v; upd(); } });
          const segZ = W.seg([{ label: '全部 66 年', value: false }, { label: '最近 5 年', value: true }], { value: zoom, onChange: v => { zoom = v; const w = VIEW(v); p.setView(w[0], w[1], w[2], w[3]); pr.setView(w[0], w[1], -5, 5); upd(); } });
          F.controls.append(segM, segZ);
          const ro = W.readouts(fig);
          const rM = W.readout('列数 · $R^2$', { parent: ro, color: 'violet' });
          const rE = W.readout('残差的典型大小', { parent: ro, color: 'accent' });
          const rG = W.readout('2023 年的增速', { parent: ro });
          const rS = W.readout('季节起伏（峰到谷）', { parent: ro });
          function upd() {
            const ft = fits[model], sse = ft.res.reduce((s, v) => s + v * v, 0);
            rM.set(ft.nc + ' · ' + U.fmt(1 - sse / sst, 4, { fixed: true }));
            rE.set('±' + f2(Math.sqrt(sse / T.length)) + ' ppm');
            const tt = tau(2023.5);
            rG.set(f2((ft.co[1] + 2 * ft.co[2] * tt) / 33) + ' ppm/年');
            rS.set(model === 'season' ? f1(2 * Math.hypot(ft.co[3], ft.co[4])) + ' ppm' : '—');
            F.setCaption(model === 'lin' ? '只用直线：残差弯成一个"笑脸"——趋势在加速。' : model === 'quad' ? '加上 $t^2$：趋势贴上了，残差里只剩每年一次的起伏。' : '再加两列正弦、余弦：季节也被"认出来"，残差只剩噪声和这五列描述不了的细节。');
            p.request(); pr.request();
            if (model === 'season' && !told) {
              told = true;
              const ga = (ft.co[1] + 2 * ft.co[2] * tau(1960.5)) / 33;
              more(ctx, text, W.callout(null, { kind: 'world', title: '这里的线性代数', text: '五列张成一个五维的列空间，七百多维的数据向量 $\\vec y$ 投影上去。系数各有含义：$t^2$ 项说明增速在变大（这个模型给出 1960 年约 $' + f2(ga) + '$、2023 年约 $' + f2((ft.co[1] + 2 * ft.co[2] * tau(2023.5)) / 33) + '$ ppm/年）；$\\sqrt{a^2+b^2}$ 是季节起伏的半幅。真实的研究还会加上更多的列（例如一年两次的谐波），道理一样。' }));
            }
          }
          upd();
        },
      },

      /* ================= 8 讲解：回到卫星 ================= */
      {
        id: 'gps', kind: 'lesson', title: '回到卫星',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '卷一终章，5 颗卫星、4 个未知数（位置 $x,y,z$ 和钟差 $b$），方程刚好够。可手机通常同时看得到 8 到 12 颗 GPS 卫星，每个距离又都带着误差：方程比未知数多，**没有一个点同时满足所有方程**。多出来的卫星是麻烦，还是帮手？' });
          U.paras(text, [
            '先看平面上的示意：6 个基站，各自测得到你的距离，每个距离都差一点。每个距离给一个圆：$(x-p_i)^2+(y-q_i)^2=r_i^2$。',
            '卷一用过的把戏：圆的方程展开后，$x^2+y^2$ 在每个方程里都一样。这里让每个方程**减去所有方程的平均**，平方项就消掉了，每个圆变成一条直线（右图的蓝线）。',
            '3 个基站时，3 条直线恰好交于一点。6 个基站时，6 条直线**不再交于一点**——方程比未知数多。那就取最小二乘解：6 个方程、2 个未知数，法方程是 $2\\times2$ 的。',
            '拖动"你"，调大测距误差，按"再测一次"。淡色的点云是 120 次测量各自的估计：灰的只用 3 个基站，紫的用全部 6 个。哪一团更紧？',
          ]);

          /* ---------- 图一：六个基站 ---------- */
          const ST = [[-8, -5], [7, -6], [1, 8], [-7, 5], [9, 4], [0, -9]];
          let me = [1.2, 0.6], sig = 0.4, n = 6, seed = 0, told = false, moved = false;
          let cloud3 = [], cloud6 = [], cur = null;
          function measure(R, k) { return ST.slice(0, k).map(s => Math.hypot(s[0] - me[0], s[1] - me[1]) + sig * LA.gauss(R)); }
          function solve(r, k) {
            const S = ST.slice(0, k), q = S.map((s, i) => s[0] * s[0] + s[1] * s[1] - r[i] * r[i]);
            const mx = mean(S.map(s => s[0])), my = mean(S.map(s => s[1])), mq = mean(q);
            const A = S.map(s => [2 * (s[0] - mx), 2 * (s[1] - my)]), y = q.map(v => v - mq);
            const res = LA.lsq(A, y);
            return { x: res ? res.x : [NaN, NaN], A, y };
          }
          function recompute() {
            const R = LA.rng(4242);
            cloud3 = []; cloud6 = [];
            for (let k = 0; k < 120; k++) { const r = measure(R, 6); cloud3.push(solve(r.slice(0, 3), 3).x); cloud6.push(solve(r, 6).x); }
            const R2 = LA.rng(77 + seed);
            const r = measure(R2, 6).slice(0, n);
            cur = Object.assign(solve(r, n), { r });
          }
          const err = q => Math.hypot(q[0] - me[0], q[1] - me[1]);
          recompute();
          const F = W.figure(fig, { title: '六个基站，六条直线（示意）', legend: [['gold', '测得的距离'], ['blue', '相减后的直线'], ['violet', '最小二乘的估计'], ['accent', '误差']] });
          const p = new Plot(F.body, {
            xmin: -11.5, xmax: 11.5, ymin: -10.5, ymax: 10.5, equal: true, height: 330, axes: false,
            draw(p) {
              const c = C();
              cloud3.forEach(q => p.dot(q[0], q[1], { color: c.ink2, r: 1.9, ring: 0, glow: false, alpha: 0.5 }));
              cloud6.forEach(q => p.dot(q[0], q[1], { color: c.violet, r: 1.9, ring: 0, glow: false, alpha: 0.6 }));
              ST.forEach((s, i) => { if (i < n) p.circle(s[0], s[1], cur.r[i], { color: c.gold, width: 1.3, alpha: 0.45 }); });
              cur.A.forEach((row, i) => {
                const nn = Math.hypot(row[0], row[1]); if (nn < 1e-9) return;
                const u = [row[0] / nn, row[1] / nn], d0 = cur.y[i] / nn, o = [u[0] * d0, u[1] * d0];
                p.seg(o[0] - u[1] * 30, o[1] + u[0] * 30, o[0] + u[1] * 30, o[1] - u[0] * 30, { color: c.blue, width: 1.5, alpha: 0.75 });
              });
              ST.forEach((s, i) => {
                p.dot(s[0], s[1], { color: i < n ? c.ink : c.muted, r: 4.5, ring: 0, alpha: i < n ? 1 : 0.4 });
                p.label(String(i + 1), s[0], s[1], { dx: 9, dy: -10, size: 12, color: c.ink2, alpha: i < n ? 1 : 0.4 });
              });
              p.seg(cur.x[0], cur.x[1], me[0], me[1], { color: c.accent, width: 2 });
              p.dot(cur.x[0], cur.x[1], { color: c.violet, r: 5.5 });
              /* 右上角放大："你"附近的两团估计 */
              const sz = Math.min(130, p.W * 0.28), half = Math.max(0.25, 2.6 * sig);
              const M = panel(p, { x: p.W - sz - 10, y: 10, w: sz, h: sz }, { x0: me[0] - half, x1: me[0] + half, y0: me[1] - half, y1: me[1] + half });
              p.px(g => { g.fillStyle = Theme.a(c.panel, 0.92); g.fillRect(M.r.x, M.r.y, sz, sz); g.strokeStyle = Theme.a('ink2', 0.5); g.lineWidth = 1; g.strokeRect(M.r.x + 0.5, M.r.y + 0.5, sz, sz); });
              const inside = q => Math.abs(q[0] - me[0]) < half && Math.abs(q[1] - me[1]) < half;
              cloud3.forEach(q => { if (inside(q)) p.dot(M.wx(q[0]), M.wy(q[1]), { color: c.ink2, r: 1.7, ring: 0, glow: false, alpha: 0.55 }); });
              cloud6.forEach(q => { if (inside(q)) p.dot(M.wx(q[0]), M.wy(q[1]), { color: c.violet, r: 1.7, ring: 0, glow: false, alpha: 0.75 }); });
              p.px(g => { g.strokeStyle = c.ink; g.lineWidth = 1.5; g.beginPath(); g.arc(M.X(me[0]), M.Y(me[1]), 4, 0, TAU); g.stroke(); });
              p.labelPx('放大：边长 ' + f1(2 * half) + ' km', M.r.x + 6, M.r.y + sz - 9, { size: 10, color: c.muted });
            },
          });
          p.handle({ get: () => me, set: (x, y) => { moved = true; me = [U.clamp(x, -9, 9), U.clamp(y, -8, 8)]; recompute(); upd(); }, color: 'ink', r: 7, label: '你' });
          const segN = W.seg([{ label: '3 个基站', value: 3 }, { label: '6 个基站', value: 6 }], { value: n, onChange: v => { moved = true; n = v; recompute(); upd(); } });
          const sS = W.slider({ label: '测距误差', min: 0, max: 1, step: 0.05, value: sig, color: 'accent', fmt: v => f2(v) + ' km', onInput: v => { moved = true; sig = v; recompute(); upd(); } });
          const bR = W.btn('再测一次', () => { moved = true; seed++; recompute(); upd(); }, { small: true, icon: 'refresh' });
          F.controls.append(segN, sS, bR);
          const ro = W.readouts(fig);
          const rN = W.readout('方程 × 未知数', { parent: ro });
          const rE = W.readout('这一次的误差', { parent: ro, color: 'accent' });
          const rA = W.readout('平均误差：3 站 · 6 站', { parent: ro, color: 'violet' });
          function upd() {
            const a3 = mean(cloud3.map(err)), a6 = mean(cloud6.map(err));
            rN.set(n + ' × 2');
            rE.set(f2(err(cur.x)) + ' km');
            rA.set(f2(a3) + ' · ' + f2(a6) + ' km');
            F.setCaption((n === 3 ? '3 条蓝线交于一点：方程刚好够，误差原样传给位置。' : '6 条蓝线围出一小块，没有公共点；紫点是让 6 个方程"错得最少"的那一点。') + '右上角放大了"你"附近：灰点只用 3 个基站，紫点用 6 个。');
            p.request();
            if (moved && n === 6 && sig > 0.05 && !told) {
              told = true;
              more(ctx, text, W.callout(null, { kind: 'good', title: '多出来的方程是帮手', text: '同样的测距误差，只用 3 个基站时平均偏 $' + f2(a3) + '$ km，用 6 个做最小二乘只偏 $' + f2(a6) + '$ km。误差有正有负，方程一多，就互相抵消掉一部分。' }));
            }
          }
          upd();

          /* ---------- 图二：北京上空的卫星（卷一的 LA.GPS） ---------- */
          U.paras(text, [
            '回到卷一终章的北京。真实的接收机从一个猜测出发一步步修正（卷一终章的"一步步逼近"），每一步解的方程组，每一行都是 $(-\\vec u_i,\\,1)$：$\\vec u_i$ 是指向第 $i$ 颗卫星的单位向量（卷一第五章的精度因子用的也是它）。卫星多于 4 颗，这就是一个最小二乘问题。（卷一终章把方程两两相减，5 颗卫星正好凑出 4 个方程；一步步修正的做法不必相减，4 颗就够，从第 5 颗起就是最小二乘。）',
            '下面第二张图是"天空图"：圆心是头顶，外圈是地平线。①—⑤ 是卷一的 5 颗，另外 7 颗是示意。点卫星可以选用或不用；右边是伪距各差 1 米（示意）时，300 次定位在地面上的偏差。',
          ]);
          const sel = SKY.sats.map((_, i) => i < 5);
          let errs = [], mean3 = 0;
          function sim(only) {
            const idx = only || sel.map((v, i) => (v ? i : -1)).filter(i => i >= 0);
            errs = []; mean3 = NaN;
            if (idx.length < 4) return idx.length;
            const A = idx.map(i => SKY.rows[i]);
            const R = LA.rng(2020);
            let tot = 0;
            for (let k = 0; k < 300; k++) {
              const eps = idx.map(() => LA.gauss(R));
              const res = LA.lsq(A, eps);
              if (!res) { errs = []; return -1; }
              const d = res.x.slice(0, 3);
              errs.push([LA.dot(d, SKY.G.enu.E), LA.dot(d, SKY.G.enu.N)]);
              tot += LA.norm(d);
            }
            mean3 = tot / 300;
            return idx.length;
          }
          const NUMC = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫';
          let skyR = null, cnt = sim();
          const F2 = W.figure(fig, { title: '北京上空的卫星', legend: [['gold', '选用的卫星'], ['violet', '定位的偏差']] });
          const p2 = new Plot(F2.body, {
            height: w => U.clamp(w >= 520 ? w * 0.48 : w * 1.05, 230, 320), grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), Wd = p.W, H = p.H, wide = Wd >= 520 || H < Wd * 0.8;
              const side = wide ? Math.min(H - 24, Wd * 0.48) : Math.min(Wd - 40, H * 0.5 - 20);
              const cx = wide ? 14 + side / 2 : Wd / 2, cy = wide ? H / 2 : 12 + side / 2, rad = side / 2;
              skyR = { cx, cy, rad };
              p.px(g => {
                g.strokeStyle = Theme.a('ink2', 0.35); g.lineWidth = 1;
                [0, 30, 60].forEach(e => { g.beginPath(); g.arc(cx, cy, rad * (90 - e) / 90, 0, TAU); g.stroke(); });
                g.beginPath(); g.moveTo(cx - rad, cy); g.lineTo(cx + rad, cy); g.moveTo(cx, cy - rad); g.lineTo(cx, cy + rad); g.stroke();
              });
              [['北', 0, -1], ['东', 1, 0], ['南', 0, 1], ['西', -1, 0]].forEach(([s, dx, dy]) => p.labelPx(s, cx + dx * (rad + 9), cy + dy * (rad + 9), { align: 'center', size: 11, color: c.muted }));
              SKY.azel.forEach(([az, el], i) => {
                const rr = rad * (90 - el) / 90, x = cx + rr * Math.sin(az * D2R), y = cy - rr * Math.cos(az * D2R);
                if (sel[i]) p.dot(p.ix(x), p.iy(y), { color: c.gold, r: 7 });
                else p.hole(p.ix(x), p.iy(y), { color: Theme.a('ink2', 0.7), r: 6 });
                p.labelPx(NUMC[i], x + 10, y - 9, { size: 11.5, color: i < 5 ? c.ink : c.ink2 });
              });
              /* 偏差散点 */
              const r = wide ? { x: Wd * 0.58, y: 18, w: Wd * 0.4 - 8, h: H - 46 } : { x: 46, y: H * 0.55, w: Wd - 62, h: H * 0.45 - 30 };
              const half = 6;
              const s0 = Math.min(r.w, r.h);
              const M = panel(p, { x: r.x + (r.w - s0) / 2, y: r.y + (r.h - s0) / 2, w: s0, h: s0 }, { x0: -half, x1: half, y0: -half, y1: half });
              frame(p, M, { xstep: 2, ystep: 2, xlabel: '东（米）', ylabel: '北（米）' });
              errs.forEach(([e, nn]) => { if (Math.abs(e) < half && Math.abs(nn) < half) p.dot(M.wx(e), M.wy(nn), { color: c.violet, r: 1.8, ring: 0, glow: false, alpha: 0.6 }); });
              p.dot(M.wx(0), M.wy(0), { color: c.ink, r: 3, ring: 0 });
              if (!errs.length) p.labelPx(cnt < 4 ? '不到 4 颗：解不出来' : '—', M.r.x + M.r.w / 2, M.r.y + M.r.h / 2, { align: 'center', size: 13, color: c.accent, bg: true });
            },
          });
          p2.pointer({
            down: (x, y) => {
              if (!skyR) return;
              const px = p2.X(x), py = p2.Y(y);
              let best = -1, bd = 18;
              SKY.azel.forEach(([az, el], i) => { const rr = skyR.rad * (90 - el) / 90, d = Math.hypot(px - (skyR.cx + rr * Math.sin(az * D2R)), py - (skyR.cy - rr * Math.cos(az * D2R))); if (d < bd) { bd = d; best = i; } });
              if (best >= 0) { sel[best] = !sel[best]; upd2(); }
            },
          });
          const seg2 = W.seg([{ label: '卷一的 5 颗', value: 5 }, { label: '全部 12 颗', value: 12 }], { value: 5, onChange: v => { sel.forEach((_, i) => { sel[i] = i < v; }); upd2(); } });
          F2.controls.append(seg2);
          const ro2 = W.readouts(fig);
          const q1 = W.readout('卫星 · 方程 × 未知数', { parent: ro2, color: 'gold' });
          const q2 = W.readout('平均偏差（伪距各差 1 米）', { parent: ro2, color: 'violet' });
          let told2 = false;
          function upd2() {
            cnt = sim();
            const k = sel.filter(Boolean).length;
            q1.set(k + ' 颗 · ' + k + ' × 4');
            q2.set(errs.length ? f2(mean3) + ' 米' : '—');
            F2.setCaption(k < 4 ? '未知数有 4 个，至少要 4 颗卫星。' : k === 4 ? '4 颗：方程刚好够。' : k + ' 个方程、4 个未知数：最小二乘。点击卫星可以选用或不用。');
            p2.request();
            if (k >= 10 && !told2) {
              told2 = true;
              const keep = [errs, mean3], e5 = (sim(U.range(5)), mean3), e12 = (sim(U.range(12)), mean3);
              errs = keep[0]; mean3 = keep[1];
              more(ctx, text, W.callout(null, { kind: 'world', title: '真实的手机', text: '伪距的误差一样大，卷一的 5 颗卫星平均偏 ' + f2(e5) + ' 米，12 颗做最小二乘只偏 ' + f2(e12) + ' 米。今天的手机还同时接收北斗、伽利略、格洛纳斯等系统的卫星，常常一次就是二三十个方程、几个未知数——每一次定位，都是一次最小二乘。' }));
            }
          }
          upd2();
        },
      },

      /* ================= 9 趣题：一个点能拽多远 ================= */
      {
        id: 'outlier', kind: 'puzzle', title: '一个点能拽多远',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '$x=1,2,\\dots,10$ 处的十个点，几乎排成一条直线。现在把其中一个点往上拉高 10 格——它成了一个**离群点**（比如记录时多写了一位）。最小二乘直线会被它拽走多少？先猜。',
          ]);
          const XO = U.range(10).map(i => i + 1);
          const R = LA.rng(29);
          const Y0 = XO.map(x => 1 + 0.5 * x + 0.15 * LA.gauss(R));
          const base = LA.fitLine(XO.map((x, i) => [x, Y0[i]]));
          let which = 9, lift = 0, unlocked = false, mid = false;
          const ptsNow = () => XO.map((x, i) => [x, Y0[i] + (i === which ? lift : 0)]);
          const F = W.figure(fig, { title: '十个点与一个离群点', legend: [['gold', '数据'], ['blue', '最小二乘直线'], ['violet', '直线被抬高'], ['accent', '残差']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 11, ymin: -0.5, ymax: 17.5, height: 330, xstep: 1, xlabel: 'x', ylabel: 'y',
            draw(p) {
              const c = C(), pts = ptsNow(), fl = LA.fitLine(pts), x0 = XO[which];
              p.seg(0, base.c, 11, base.c + 11 * base.m, { color: c.ink2, width: 1.4, dash: [6, 5], alpha: 0.75 });
              p.seg(0, fl.c, 11, fl.c + 11 * fl.m, { color: c.blue, width: 2.4 });
              resid(p, null, pts, x => fl.c + fl.m * x, { width: 1.6, fitted: false, alpha: 0.8 });
              pts.forEach(([x, y], i) => { if (i !== which || !unlocked) p.dot(x, y, { color: c.gold, r: 4.6 }); });
              const yb = base.c + base.m * x0, yc = fl.c + fl.m * x0;
              if (Math.abs(yc - yb) > 0.02) {
                p.seg(x0 + 0.28, yb, x0 + 0.28, yc, { color: c.violet, width: 3, arrow: true, head: 8 });
                p.label('抬高 ' + f1(yc - yb), x0 + 0.28, (yb + yc) / 2, { dx: which > 6 ? -10 : 10, align: which > 6 ? 'right' : 'left', size: 12, color: c.violet, bg: true });
              }
              if (!unlocked) p.labelPx('先在左边猜一猜', p.W / 2, 22, { align: 'center', size: 12.5, color: c.muted, bg: true });
            },
          });
          p.handle({ get: () => [XO[which], Y0[which] + lift], set: (x, y) => { lift = U.clamp(y - Y0[which], -3, 12); upd(); }, color: 'gold', r: 7, hidden: () => !unlocked });
          const seg = W.seg([{ label: '拽最右边的点', value: 9 }, { label: '拽正中间的点', value: 5 }], { value: 9, onChange: v => { which = v; lift = 10; upd(); } });
          seg.style.display = 'none';
          F.controls.append(seg);
          const ro = W.readouts(fig);
          const rL = W.readout('点被拉高', { parent: ro, color: 'gold' });
          const rU = W.readout('直线在那里抬高', { parent: ro, color: 'violet' });
          const rH = W.readout('比例（杠杆）', { parent: ro });
          const rP = W.readout('它占残差平方和', { parent: ro, color: 'accent' });
          function upd() {
            const pts = ptsNow(), fl = LA.fitLine(pts), x0 = XO[which];
            const up = (fl.c + fl.m * x0) - (base.c + base.m * x0);
            const e = pts.map(([x, y]) => y - fl.c - fl.m * x), tot = e.reduce((s, v) => s + v * v, 0);
            rL.set(f1(lift)); rU.set(f2(up));
            rH.set(Math.abs(lift) > 0.05 ? f3(up / lift) : '—');
            rP.set(tot > 1e-9 ? U.fmt(e[which] * e[which] / tot * 100, 0) + '%' : '—');
            p.request();
          }
          W.quiz(text, {
            q: '把**最右边**（$x=10$）的点往上拉高 10 格，最小二乘直线在 $x=10$ 处会被抬高多少？',
            options: ['几乎不动：不到 1 格', '三到四格', '七到八格', '整整 10 格：直线跟着点走'],
            answer: 1,
            explain: '大约 3.5 格。直线不会跟着它走（那样别的九个点的残差都会变大），也不会不理它：它的残差一旦变大，**平方**之后就压倒其余所有残差。',
            wrongExplain: '大约 3.5 格。直线既不会完全不理它，也不会跟着它走——右图里拖一拖试试。',
            onResult: () => {
              unlocked = true; lift = 10; seg.style.display = ''; upd();
              more(ctx, text, [
                el('p', { html: U.md('右图里已经把它拉高了 10 格。拖动它，看"比例"一栏：不管拉多高，直线在那里抬高的总是同一个比例。') }),
                W.quiz(null, {
                  q: '换成**正中间**（$x=6$）的点，同样拉高 10 格，直线在 $x=6$ 处会被抬高多少？',
                  options: ['大约 1 格', '还是三到四格', '更多：五格以上'], answer: 0,
                  explain: '只抬高约 1 格：中间的点"拧"不动直线，只能把整条线平平地抬一点。',
                  wrongExplain: '只抬高约 1 格：中间的点"拧"不动直线，只能把整条线平平地抬一点。',
                  onResult: () => {
                    which = 5; lift = 10; seg.value = 5; mid = true; upd();
                    more(ctx, text, W.callout(null, { kind: 'key', title: '杠杆', text: [
                      '这个比例叫这个点的**杠杆**：$$h=\\frac1n+\\frac{(x-\\bar x)^2}{\\sum_j(x_j-\\bar x)^2}$$十个点时，$x=10$ 处 $h\\approx0.35$，$x=6$ 处 $h\\approx0.10$。离中心越远，越像握在杠杆的长端。',
                      '平方让一个大误差抵得上很多小误差：残差 10 的平方是 100，抵得上 400 个残差 0.5。所以拟合之前要先看看数据：一个记错的数，尤其是在边上的，能把结论拽偏。下一幕看看，不用平方会怎样。',
                    ] }));
                  },
                }),
              ]);
            },
          });
          upd();
        },
      },

      /* ================= 10 高观点：为什么是平方 ================= */
      {
        id: 'squares', kind: 'deep', title: '为什么是平方',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '要让误差"总体最小"，办法不止一种：可以让误差的**绝对值**之和最小，也可以让最大的那个误差最小。为什么偏偏是平方？' });
          U.paras(text, [
            '先看最简单的情形：同一个量测了 7 次，得到 7 个数，只有一个未知数 $c$。7 个方程 $c=x_1,\\ c=x_2,\\dots$ 互相矛盾。',
            '让 $\\sum(x_i-c)^2$ 最小，答案是**平均数**；让 $\\sum|x_i-c|$ 最小，答案是**中位数**（排在正中间的那个）。右图下方画出了这两个"代价"随 $c$ 的变化：拖动蓝色的 $c$，找它们的最低点。',
            '再按"记错一个数"：平均数被拽走，中位数几乎不动。平方对离群点敏感，绝对值"稳"得多。',
          ]);
          L.h(text, '历史上的三条理由');
          U.paras(text, [
            '**绝对值更早**：18 世纪 50 年代，博斯科维奇（Roger Boscovich）处理子午线弧长的测量，就用"误差绝对值之和最小"；拉普拉斯后来也用过。可绝对值的最小点要一点点去找，参数一多就很难算——直到 20 世纪有了线性规划。',
            '**平方能直接解**：勒让德（1805）看重的正是这一点。平方和的最低点满足一组一次方程（法方程），几何上就是投影，一步算出。',
            '**平方有道理**：高斯（1809）证明，如果误差服从钟形的分布（后来叫正态分布或高斯分布），最小二乘给出的就是"最可能"的答案；拉普拉斯（1810）说明，很多个小误差加在一起，总会近似成钟形。1821—1823 年高斯又证明：误差即使不是钟形，只要平均为 0、彼此无关、大小相当，在所有"线性、平均来说不偏"的估计里，最小二乘的误差也最小。',
          ]);
          U.paras(text, ['今天，大误差少、数据干净时用最小二乘；离群点多时，人们会改用绝对值或"对大误差手下留情"的稳健方法。终章的主成分分析，量的仍是距离的平方——平方和与勾股定理、与投影是一回事。']);

          const ORIG = [9.8, 10.1, 10.4, 9.6, 10.0, 10.3, 9.9];
          let xs = ORIG.slice(), cand = 11.4, mode = 'both', typo = false, M1 = null, M2 = null;
          const med = a => { const s = a.slice().sort((u, v) => u - v); return s[(s.length - 1) / 2]; };
          const cost2 = c => xs.reduce((s, x) => s + sq(x - c), 0), cost1 = c => xs.reduce((s, x) => s + Math.abs(x - c), 0);
          const V = { x0: 8.6, x1: 13.4 };
          const F = W.figure(fig, { title: '平均数与中位数', legend: [['gold', '7 次测量'], ['violet', '平方和 · 平均数'], ['green', '绝对值之和 · 中位数']] });
          const p = new Plot(F.body, {
            height: 330, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), Wd = p.W, H = p.H;
              M1 = panel(p, { x: 34, y: 18, w: Wd - 50, h: 50 }, { x0: V.x0, x1: V.x1, y0: 0, y1: 1 });
              M2 = panel(p, { x: 34, y: 104, w: Wd - 50, h: H - 132 }, { x0: V.x0, x1: V.x1, y0: 0, y1: 1.08 });
              /* 数轴 */
              p.px(g => { g.strokeStyle = Theme.a('ink2', 0.6); g.lineWidth = 1.2; g.beginPath(); g.moveTo(M1.r.x, M1.Y(0.35)); g.lineTo(M1.r.x + M1.r.w, M1.Y(0.35)); g.stroke(); });
              for (let k = 9; k <= 13; k++) p.labelPx(String(k), M1.X(k), M1.Y(0.35) + 14, { align: 'center', size: 10.5, num: true, color: c.muted });
              frame(p, M2, { ticks: false, alpha: 0.8 });
              p.labelPx('代价（各自按最大值缩放）', M2.r.x + 6, M2.r.y + 9, { size: 10.5, color: c.muted });
              const m = mean(xs), md = med(xs);
              const N = 160, cs = U.range(N + 1).map(k => V.x0 + (V.x1 - V.x0) * k / N);
              const curve = (f, col) => {
                const vals = cs.map(f), mx = Math.max(...vals);
                p.px(g => { g.strokeStyle = col; g.lineWidth = 2.2; g.beginPath(); cs.forEach((cc, i) => { const x = M2.X(cc), y = M2.Y(vals[i] / mx); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); });
                return mx;
              };
              if (mode !== 'abs') {
                const mx = curve(cost2, c.violet);
                p.seg(M2.wx(m), M2.wy(0), M2.wx(m), M1.wy(1), { color: c.violet, width: 1.2, dash: [4, 4] });
                p.dot(M2.wx(cand), M2.wy(cost2(cand) / mx), { color: c.violet, r: 4.5 });
                p.labelPx('平均数', M2.X(m) + 5, M2.r.y + M2.r.h - 10, { size: 11, color: c.violet, bg: true });
              }
              if (mode !== 'sq') {
                const mx = curve(cost1, c.green);
                p.seg(M2.wx(md), M2.wy(0), M2.wx(md), M1.wy(1), { color: c.green, width: 1.2, dash: [2, 3] });
                p.dot(M2.wx(cand), M2.wy(cost1(cand) / mx), { color: c.green, r: 4.5 });
                p.labelPx('中位数', M2.X(md) - 5, M2.r.y + M2.r.h - 26, { align: 'right', size: 11, color: c.green, bg: true });
              }
              p.seg(M1.wx(cand), M1.wy(0.1), M2.wx(cand), M2.wy(0), { color: c.blue, width: 1, alpha: 0.5 });
            },
          });
          xs.forEach((_, i) => p.handle({ get: () => (M1 ? [M1.wx(xs[i]), M1.wy(0.62 + 0.0 * i)] : [0, 0]), set: (wx) => { xs[i] = U.clamp(M1.ix(p.X(wx)), V.x0 + 0.05, V.x1 - 0.05); upd(); }, color: 'gold', r: 5.5 }));
          p.handle({ get: () => (M1 ? [M1.wx(cand), M1.wy(0.1)] : [0, 0]), set: (wx) => { cand = U.clamp(M1.ix(p.X(wx)), V.x0, V.x1); upd(); }, color: 'blue', r: 7, label: 'c' });
          const seg = W.seg([{ label: '平方和', value: 'sq' }, { label: '绝对值之和', value: 'abs' }, { label: '两个都看', value: 'both' }], { value: mode, onChange: v => { mode = v; p.request(); } });
          const bT = W.btn('记错一个数', () => {
            typo = !typo;
            xs = ORIG.slice(); if (typo) xs[6] = 12.9;
            bT.setLabel(typo ? '复原' : '记错一个数'); upd();
          }, { small: true });
          F.controls.append(seg, bT);
          F.setCaption('金点可以拖；"记错一个数"把 9.9 写成了 12.9。');
          const ro = W.readouts(fig);
          const rM = W.readout('平均数', { parent: ro, color: 'violet' });
          const rD = W.readout('中位数', { parent: ro, color: 'green' });
          const rC = W.readout('你的 $c$', { parent: ro, color: 'blue' });
          function upd() {
            rM.set(f2(mean(xs))); rD.set(f2(med(xs))); rC.set(f2(cand));
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 挑战：最贴近练习 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '最贴近练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '四道题。数值题可以写分数（如 5/2）。每道第一次就答对记一分：4 分 ✦✦✦，3 分 ✦✦，其余 ✦。',
            '前两道用同一组数据：三个点 $(0,1)$、$(1,2)$、$(2,6)$。',
          ]);
          const PT = [[0, 1], [1, 2], [2, 6]];
          const FL = LA.fitLine(PT);
          const QS = [
            { kind: 'num', fig: 'line', q: '这三个点的最小二乘直线，斜率是多少？', ans: FL.m, tol: 0.01, hint: '$\\bar x=1$，$\\bar y=3$；斜率 = $\\sum(x_i-\\bar x)(y_i-\\bar y)\\div\\sum(x_i-\\bar x)^2$。',
              ex: '$\\sum(x_i-\\bar x)(y_i-\\bar y)=(-1)(-2)+0+(1)(3)=5$，$\\sum(x_i-\\bar x)^2=2$，斜率 $=5/2=2.5$；截距 $=\\bar y-2.5\\bar x=0.5$。' },
            { kind: 'num', fig: 'r2', q: '这条直线的 $R^2$ 是多少？（保留两位小数）', ans: 1 - 1.5 / 14, tol: 0.01, hint: '残差是 $0.5,\\,-1,\\,0.5$；分母是 $\\sum(y_i-\\bar y)^2$。',
              ex: '残差平方和 $0.25+1+0.25=1.5$；$\\sum(y_i-\\bar y)^2=4+1+9=14$；$R^2=1-1.5/14\\approx0.89$。' },
            { kind: 'num', fig: 'bars', q: '一条带截距的最小二乘直线，四个残差中的三个是 $0.5$、$-1.2$、$0.3$。第四个是多少？', ans: 0.4, tol: 0.001, hint: '$A$ 的第一列是 $\\vec 1$，误差垂直于它。',
              ex: '$\\vec 1\\cdot\\vec e=0$：残差加起来是 0，所以第四个是 $-(0.5-1.2+0.3)=0.4$。' },
            { kind: 'mc', fig: 'models', q: '下面哪一个模型**不能**直接写成 $A\\vec x\\approx\\vec b$、用法方程求出参数 $a,b$？',
              options: ['$y=a+b\\sin x$', '$y=a+bx^2$', '$y=a\\,2^x+b$', '$y=\\sin(bx)+a$'], answer: 3,
              explain: '前三个对 $a,b$ 都是一次的：列分别是 $(1,\\sin x)$、$(1,x^2)$、$(2^x,1)$。$\\sin(bx)$ 里的 $b$ 藏在函数里面，拟合值不是"某几列的组合"，得用别的办法一步步试。' },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            height: 320, grid: false, axes: false, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
            draw(p) {
              const c = C(), Wd = p.W, H = p.H, q = QS[qi];
              if (q.fig === 'line' || q.fig === 'r2') {
                const M = panel(p, { x: 46, y: 22, w: Wd - 70, h: H - 56 }, { x0: -0.5, x1: 2.6, y0: -0.5, y1: 7 });
                frame(p, M, { xstep: 1, ystep: 1, xlabel: 'x', ylabel: 'y', mathLabels: true });
                const f = x => FL.c + FL.m * x;
                if (q.fig === 'r2' && shown) {
                  p.seg(M.wx(-0.5), M.wy(3), M.wx(2.6), M.wy(3), { color: c.ink2, width: 1.2, dash: [5, 4] });
                  p.labelPx('y = ȳ = 3', M.X(2.55), M.Y(3) - 10, { align: 'right', size: 11, color: c.ink2 });
                  PT.forEach(([x, y]) => p.seg(M.wx(x - 0.06), M.wy(y), M.wx(x - 0.06), M.wy(3), { color: c.ink2, width: 1.4, alpha: 0.7 }));
                }
                if (shown || q.fig === 'r2') {
                  p.seg(M.wx(-0.5), M.wy(f(-0.5)), M.wx(2.6), M.wy(f(2.6)), { color: c.blue, width: 2.2 });
                  resid(p, M, PT, f, { squares: q.fig === 'r2' && shown });
                }
                PT.forEach(([x, y]) => p.dot(M.wx(x), M.wy(y), { color: c.gold, r: 5 }));
              } else if (q.fig === 'bars') {
                const vals = [0.5, -1.2, 0.3, shown ? 0.4 : null];
                const M = panel(p, { x: 46, y: 20, w: Wd - 70, h: H - 50 }, { x0: 0.3, x1: 4.7, y0: -1.6, y1: 1.2 });
                frame(p, M, { xstep: 1, ystep: 0.5, ticks: true, xfmt: v => 'e' + sub(Math.round(v)), yfmt: v => U.fmt(v, 1) });
                p.seg(M.wx(0.3), M.wy(0), M.wx(4.7), M.wy(0), { color: c.ink2, width: 1.2 });
                vals.forEach((v, i) => {
                  const x = i + 1;
                  if (v == null) { p.labelPx('?', M.X(x), M.Y(0) - 16, { align: 'center', size: 22, weight: '700', color: c.accent }); return; }
                  p.px(g => { g.fillStyle = Theme.a('accent', i === 3 ? 0.85 : 0.55); const x0 = M.X(x) - 14, y0 = M.Y(Math.max(0, v)), hh = Math.abs(M.Y(v) - M.Y(0)); g.fillRect(x0, y0, 28, hh); });
                  p.labelPx(U.fmt(v, 1), M.X(x), v >= 0 ? M.Y(v) - 10 : M.Y(v) + 12, { align: 'center', size: 11.5, mono: true, color: c.accent });
                });
                p.labelPx(shown ? '加起来：0' : '残差加起来是多少？', Wd / 2, H - 12, { align: 'center', size: 12, color: c.ink2 });
              } else {
                const opts = [[x => 1, x => Math.sin(x)], [x => 1, x => x * x / 6], [x => Math.pow(2, x) / 6, x => 1], null];
                const cw = (Wd - 30) / 2, ch = (H - 30) / 2;
                ['A', 'B', 'C', 'D'].forEach((lab, k) => {
                  const r = { x: 18 + (k % 2) * cw + 10, y: 14 + Math.floor(k / 2) * ch + 16, w: cw - 28, h: ch - 30 };
                  const M = panel(p, r, { x0: 0, x1: 3, y0: -1.4, y1: 1.6 });
                  frame(p, M, { ticks: false, alpha: 0.7 });
                  p.labelPx(lab, r.x, r.y - 8, { size: 13, weight: '700', color: shown && k === 3 ? c.accent : c.ink });
                  const fs = opts[k] ? [[1, 0.5], [-0.3, 1], [0.6, -0.8]].map(([a, b]) => x => a * opts[k][0](x) + b * opts[k][1](x)) : [1, 2, 3.4].map(b => x => Math.sin(b * x) * 0.9 + 0.2);
                  fs.forEach((f, j) => p.px(g => { g.strokeStyle = [c.blue, c.violet, c.green][j]; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i <= 60; i++) { const x = 3 * i / 60, y = U.clamp(f(x), -1.4, 1.6); if (i) g.lineTo(M.X(x), M.Y(y)); else g.moveTo(M.X(x), M.Y(y)); } g.stroke(); }));
                  if (shown) p.labelPx(k === 3 ? '不是固定几列的组合' : '两列的组合', r.x + r.w, r.y - 8, { align: 'right', size: 10.5, color: k === 3 ? c.accent : c.muted });
                });
              }
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) {
            qi = i; shown = false;
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题';
            nextBtn.style.display = 'none';
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            F.setCaption(QS[i].fig === 'models' ? '每个格子里是同一个模型取三组参数画出的曲线。' : QS[i].fig === 'bars' ? '朱色柱子是残差。' : '金点是数据。');
            p.request();
          }
          function ask(i) {
            const q = QS[i], box = el('div', { class: 'zl-q' });
            if (q.kind === 'num') {
              L.p(box, '**' + (i + 1) + '.**　' + q.q);
              let wrong = 0;
              W.numInput(box, {
                label: '答：', answer: q.ans, tol: q.tol, placeholder: '如 5/2',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + q.hint : '答案是 $' + U.fmt(q.ans, 2) + '$'); },
                onResult: (ok, val, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              L.p(box, '**' + (i + 1) + '.**　概念题');
              W.quiz(box, { q: q.q, options: q.options, answer: q.answer, explain: q.explain, cols: 2, onResult: ok => finish(i, ok) });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            shown = true; p.request();
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            const q = QS[i], els = [];
            if (q.kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: q.ex }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, ask(i)); }
          function result() {
            const stars = score >= 4 ? 3 : score === 3 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '四题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '斜率公式、$R^2$、残差和为 0、"对参数是一次的"，都用得很顺手了。' : '记住三件事：误差垂直于每一列；第一列是 $\\vec 1$ 时残差加起来是 0；斜率 = 协方差 ÷ 方差。再做一遍试试。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 12 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：最贴近的平面',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到终极问题。一千多个人、二十万个位点的大表，要找它"最贴近"的平面。这一章给了"最贴近"第一个精确的说法：**误差的平方和最小**；而它的几何意义就是**投影**——把 $\\vec b$ 落到列空间上，误差垂直于每一列，$A^{\\mathsf T}A\\hat x=A^{\\mathsf T}\\vec b$。',
              '不过终章要的"最贴近"还差一步。最小二乘量的是**竖直**的距离：用 $x$ 预测 $y$，误差只出在 $y$ 上。基因数据里没有谁预测谁——每个方向一样重要，该量的是点到直线（平面）的**垂直**距离。1901 年皮尔逊写的正是《论空间点系最贴近的直线与平面》。下面切换着看两种距离。',
            ],
            extra(text) {
              const R = LA.rng(1901);
              const pts = U.range(60).map(() => { const a = 1.5 * LA.gauss(R), b = 0.45 * LA.gauss(R), t = 0.72; return [a * Math.cos(t) - b * Math.sin(t), a * Math.sin(t) + b * Math.cos(t)]; });
              const fl = LA.fitLine(pts);
              let sxx = 0, sxy = 0, syy = 0; pts.forEach(([x, y]) => { sxx += sq(x - fl.mx); sxy += (x - fl.mx) * (y - fl.my); syy += sq(y - fl.my); });
              const th = 0.5 * Math.atan2(2 * sxy, sxx - syy), u = [Math.cos(th), Math.sin(th)];
              let mode = 'v';
              const F = W.figure(text, { title: '竖直距离与垂直距离', legend: [['blue', '最小二乘直线'], ['green', '最贴近的直线'], ['accent', '距离']] });
              const p = new Plot(F.body, {
                xmin: -3.6, xmax: 3.6, ymin: -2.6, ymax: 2.6, equal: true, height: 200, axes: false, grid: false,
                draw(p) {
                  const c = C();
                  pts.forEach(([x, y]) => {
                    if (mode === 'v') p.seg(x, y, x, fl.c + fl.m * x, { color: c.accent, width: 1.2, alpha: 0.75 });
                    else { const t = (x - fl.mx) * u[0] + (y - fl.my) * u[1]; p.seg(x, y, fl.mx + t * u[0], fl.my + t * u[1], { color: c.accent, width: 1.2, alpha: 0.75 }); }
                  });
                  p.seg(-5, fl.c - 5 * fl.m, 5, fl.c + 5 * fl.m, { color: c.blue, width: mode === 'v' ? 2.4 : 1.3, alpha: mode === 'v' ? 1 : 0.6 });
                  p.seg(fl.mx - 6 * u[0], fl.my - 6 * u[1], fl.mx + 6 * u[0], fl.my + 6 * u[1], { color: c.green, width: mode === 'p' ? 2.4 : 1.3, alpha: mode === 'p' ? 1 : 0.6 });
                  pts.forEach(([x, y]) => p.dot(x, y, { color: c.gold, r: 2.8, ring: 0, glow: false }));
                },
              });
              const seg = W.seg([{ label: '竖直距离（最小二乘）', value: 'v' }, { label: '垂直距离（最贴近的直线）', value: 'p' }], { value: mode, onChange: v => { mode = v; cap(); p.request(); } });
              F.controls.append(seg);
              const cap = () => F.setCaption(mode === 'v' ? '蓝线让竖直距离的平方和最小，斜率 $' + f2(fl.m) + '$。' : '绿线让垂直距离的平方和最小，斜率 $' + f2(Math.tan(th)) + '$：它沿着点云最"伸展"的方向——第五章的主轴、终章的第一主成分。');
              cap();
            },
            notes: [
              '**最小二乘**：方程比未知数多又各有误差时，让误差的平方和最小。迈耶（1750）分组求和，勒让德（1805）首先发表，高斯（1809）说自己 1795 年就在用，阿德雷恩（1808）独立发现。',
              '**残差** $e_i=y_i-\\hat y_i$；**残差平方和**就是 $|\\vec b-A\\vec x|^2$。',
              '**法方程** $A^{\\mathsf T}A\\hat x=A^{\\mathsf T}\\vec b$：$\\vec b$ 投影到列空间，误差垂直于每一列。第一列是 $\\vec 1$ 时，残差之和为 0。',
              '**直线拟合**：过平均点 $(\\bar x,\\bar y)$，斜率 = 协方差 ÷ 方差 $=r\\,\\sigma_y/\\sigma_x$。高尔顿（1886）的"回归"由此得名。',
              '**列可以是任何函数**：$1,t,t^2,\\cos2\\pi t,\\sin2\\pi t$……只要对参数是一次的。$R^2=1-$残差平方和 $\\div\\sum(y_i-\\bar y)^2$；列越多 $R^2$ 越大，小心过拟合。',
              '应用：哈勃 1929 年的 24 个星系（$K=465\\pm50$，今天约 70）、基林曲线的趋势与季节、GPS 用多颗卫星定位。',
              '**杠杆**与离群点：平方让大误差说了算；绝对值之和对应中位数，更稳健。高斯：误差呈钟形时最小二乘"最可能"。',
            ],
            next: '下一章：互相垂直。法方程要先算 $A^{\\mathsf T}A$，列彼此"斜"得厉害时，这一步会把误差放大。如果列互相垂直、长度为 1，投影就只剩下内积。施密特正交化把任意的列变成这样：$A=QR$。',
          });
        },
      },
    ],
  });
})();
