/* =========================================================
   《纵横》卷三 · 第六章 旋转、拉伸、再旋转（奇异值分解）
   ---------------------------------------------------------
   幕：
    1 history     一个半世纪的分解（叙事）
    2 circle      圆变成椭圆（讲解）                          → 卡：c6-ellipse
    3 steps       转、拉、再转（讲解）                        → 卡：c6-svd
      ＋ 长镜头「旋转、拉伸、再旋转」插在第 3 幕之后（js/v3/films/f6-svd.js）
    5 layers      一层一层的表（讲解）                        → 卡：c6-sum
    6 link        与第五章接上（讲解，两节；回到 DNA 大表）    → 卡：c6-link
    7 netflix     百万美元的空格（应用 · 推荐系统）
    8 lsa         词与话题（应用 · 语言学）
    9 kabsch      两个蛋白质有多像（应用 · 结构生物学）
   10 guesssigma  看椭圆猜奇异值（趣题）
   11 pinv        伪逆（高观点）
   12 quiz        奇异值分解练习（挑战，3 星）
   13 milestone   里程碑：旋转、拉伸、再旋转（收获）
   色彩：金 输入、单位圆、原始数据 · 紫 输出 Ax、椭圆、重建 / 预测 · 蓝 第一奇异方向（v₁、u₁、σ₁）
        · 绿 第二奇异方向（v₂、u₂、σ₂）· 朱 误差 / 残差 · 灰 矩阵的两列（手柄）、变形后的网格
   长镜头用到的小工具挂在 Book.byId('svd').kit 上。
   规格见 zongheng/SPEC-v3.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const PI = Math.PI, D2R = PI / 180;

  Book.card({ id: 'c6-svd', chapter: 'svd', name: '奇异值分解', formula: 'A=\\ck{U}\\,\\Sigma\\,\\ci{V}^{\\mathsf T}',
    desc: '任何矩阵都是三步：$V^{\\mathsf T}$ 转一下（把 $\\vec v_1,\\vec v_2$ 转到坐标轴上），$\\Sigma$ 沿坐标轴拉伸 $\\sigma_1,\\sigma_2$ 倍，$U$ 再转一下（$\\det A<0$ 时还要翻面）。$U$、$V$ 是正交矩阵，$\\Sigma$ 是对角矩阵，$\\sigma_1\\ge\\sigma_2\\ge\\cdots\\ge0$。' });
  Book.card({ id: 'c6-ellipse', chapter: 'svd', name: '圆变椭圆', formula: 'A\\ck{\\vec v_1}=\\ck{\\sigma_1\\vec u_1},\\ A\\ci{\\vec v_2}=\\ci{\\sigma_2\\vec u_2}',
    desc: '单位圆被 $A$ 送成一个椭圆，两个半轴长就是奇异值 $\\sigma_1\\ge\\sigma_2$。半轴方向 $\\vec u_1\\perp\\vec u_2$ 来自圆上两条互相垂直的方向 $\\vec v_1\\perp\\vec v_2$。$\\sigma_1$ 是 $A$ 能把单位向量拉到的最大长度。' });
  Book.card({ id: 'c6-sum', chapter: 'svd', name: '秩一之和', formula: 'A=\\ck{\\sigma_1}\\vec u_1\\vec v_1^{\\mathsf T}+\\ci{\\sigma_2}\\vec u_2\\vec v_2^{\\mathsf T}+\\cdots',
    desc: '每一项 $\\vec u\\vec v^{\\mathsf T}$ 是"一列乘一行"的秩一表格。表里所有数的平方和 $=\\sigma_1^2+\\sigma_2^2+\\cdots$；第 $i$ 层占其中 $\\sigma_i^2$ 那一份。奇异值从大到小排，第一层往往就抓住大部分。' });
  Book.card({ id: 'c6-link', chapter: 'svd', name: '与谱定理接上', formula: 'A^{\\mathsf T}A=\\ci{V}\\,\\Sigma^2\\,\\ci{V}^{\\mathsf T}',
    desc: '$A^{\\mathsf T}A$ 是对称矩阵，它的特征向量就是 $V$ 的列，特征值是 $\\sigma_1^2,\\sigma_2^2,\\dots$；同样 $AA^{\\mathsf T}=U\\Sigma^2U^{\\mathsf T}$。对称正定矩阵的 SVD 就是它的特征分解。数据表 $X$ 中心化后，$\\tfrac1nX^{\\mathsf T}X$ 是协方差矩阵：$V$ 的列就是数据云的主轴。' });

  /* 本章额外的几条样式（只用 style.css 里已有的变量） */
  if (!document.getElementById('css-z3-svd')) {
    document.head.appendChild(el('style', { id: 'css-z3-svd', text: [
      '.z3s-eq { padding: 8px 14px 9px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 14px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.z3s-eq .katex { font-size: 1em; }',
      '.z3s-titles { margin: .3em 0 0; padding: 0; list-style: none; font: 400 14.5px/1.75 var(--sans); }',
      '.z3s-titles b { display: inline-block; min-width: 2.2em; font: 600 12.5px/1 var(--mono); color: var(--muted); }',
      '.z3s-titles em { font-style: normal; font-weight: 600; color: var(--ink); }',
      '.z3s-q4 .quiz-opts { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
    ].join('\n') }));
  }

  /* =========================================================
     二维小工具（长镜头也用：挂在 Book.byId('svd').kit 上）
     ========================================================= */
  const I2 = [[1, 0], [0, 1]];
  const mv2 = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]];
  const mm2 = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
    [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
  const det2 = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const inv2 = M => { const d = det2(M); if (Math.abs(d) < 1e-9) return null; return [[M[1][1] / d, -M[0][1] / d], [-M[1][0] / d, M[0][0] / d]]; };
  const tr2 = M => [[M[0][0], M[1][0]], [M[0][1], M[1][1]]];
  const col = (M, j) => [M[0][j], M[1][j]];
  const fromCols = (a, b) => [[a[0], b[0]], [a[1], b[1]]];
  const diag = (a, b) => [[a, 0], [0, b]];
  const rot = t => LA.rot2(t);
  const wrap = t => { while (t > PI) t -= 2 * PI; while (t <= -PI) t += 2 * PI; return t; };
  const len = v => Math.hypot(v[0], v[1]);
  const ang = v => Math.atan2(v[1], v[0]);
  /** TeX 里的数：固定小数位（宽度不跳），−0 写成 0 */
  const tnum = (v, d = 2) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d);
  const f2 = (v, d = 2) => LA.fmt(v, d);
  const degs = t => LA.fmt(t / D2R, 1) + '°';
  const pct = (x, d = 1) => LA.fmt(100 * x, d) + '%';
  /** 拖动时的吸附：靠近整数或半格时吸过去 */
  const snap = (v, step = 0.05, mag = 0.07) => { const r = Math.round(v * 2) / 2; if (Math.abs(v - r) < mag) return r; return Math.round(v / step) * step; };
  const plane = o => Object.assign({ grid: true, axes: true, ticks: false, xlabel: '', ylabel: '', xstep: 1, ystep: 1, minor: false, equal: true }, o);

  /**
   * 2×2 的 SVD（在 LA.svd2 上整理一下）：V 取旋转，并让第一次旋转的角度 |θ₁| ≤ 90°（v₁、v₂ 同时变号不影响分解）。
   * 返回 { A, U, S, V, Vt, th1（Vᵀ 的转角）, th2（U 的转角）, refl（U 是不是反射）, v1, v2, u1, u2 }
   */
  function svdN(A) {
    const s = LA.svd2(A);
    let Um = s.U, V = s.V, th1 = wrap(s.th1), th2 = wrap(s.th2);
    if (Math.abs(th1) > PI / 2 + 1e-9) {
      Um = Um.map(r => r.map(x => -x)); V = V.map(r => r.map(x => -x));
      th1 = wrap(th1 + PI); th2 = wrap(th2 + PI);
    }
    return { A, U: Um, S: s.S.slice(), V, Vt: tr2(V), th1, th2, refl: s.refl, v1: col(V, 0), v2: col(V, 1), u1: col(Um, 0), u2: col(Um, 1) };
  }
  /** 三步之中的矩阵：s ∈ [0,1] Vᵀ 转，[1,2] Σ 拉，[2,3] U 再转（U 是反射时先翻面、再转）。s 是线性进度 */
  function staged(sv, s) {
    s = U.clamp(s, 0, 3);
    if (s <= 1) return rot(sv.th1 * s);
    const Vt = rot(sv.th1);
    if (s <= 2) { const t = s - 1; return mm2(diag(U.lerp(1, sv.S[0], t), U.lerp(1, sv.S[1], t)), Vt); }
    const t = s - 2, SV = mm2(diag(sv.S[0], sv.S[1]), Vt);
    if (!sv.refl) return mm2(rot(sv.th2 * t), SV);
    const f = U.clamp(t / 0.4, 0, 1), r = U.clamp((t - 0.4) / 0.6, 0, 1);
    return mm2(rot(sv.th2 * r), mm2(diag(1, 1 - 2 * f), SV));
  }
  /** 每一步内部缓动：整数部分是第几步，小数部分用 sine */
  const easeS = s => { s = U.clamp(s, 0, 3); const k = Math.min(2, Math.floor(s)); return k + U.sine(s - k); };
  const stageOf = s => (s < 0.005 ? 0 : s <= 1 ? 1 : s <= 2 ? 2 : 3);

  /** 变换后的网格（灰）：整数格线经 M 送过去，两条轴的像更亮。o: { alpha, color, axes, maxR } */
  function warpGrid(p, M, o = {}) {
    const c = C(), g = p.ctx, al = (o.alpha != null ? o.alpha : 0.5) * p.ga;
    if (al <= 0.003) return;
    const v = p.v, corners = [[v.xmin, v.ymin], [v.xmax, v.ymin], [v.xmin, v.ymax], [v.xmax, v.ymax]];
    let R = Math.max(...corners.map(q => Math.max(Math.abs(q[0]), Math.abs(q[1]))));
    const Mi = inv2(M);
    if (Mi && Math.abs(det2(M)) > 2e-3) R = Math.max(R, ...corners.map(q => { const w = mv2(Mi, q); return Math.max(Math.abs(w[0]), Math.abs(w[1])); }));
    else R *= 4;
    R = Math.min(Math.ceil(R) + 1, o.maxR || 40);
    const P = (x, y) => [p.X(M[0][0] * x + M[0][1] * y), p.Y(M[1][0] * x + M[1][1] * y)];
    const lines = ks => {
      g.beginPath();
      for (const k of ks) {
        let a = P(k, -R), b = P(k, R); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]);
        a = P(-R, k); b = P(R, k); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]);
      }
    };
    g.save(); g.lineCap = 'butt'; g.setLineDash([]);
    const ks = []; for (let k = -R; k <= R; k++) if (k) ks.push(k);
    lines(ks); g.strokeStyle = o.color || c.ink2; g.globalAlpha = al * 0.5; g.lineWidth = 1; g.stroke();
    if (o.axes !== false) { lines([0]); g.strokeStyle = c.ink; g.globalAlpha = al * 0.8; g.lineWidth = 1.5; g.stroke(); }
    g.restore();
  }
  /** 单位圆（半径 r）经 M 的像：点列 */
  const circ = (M, n = 120, r = 1) => { const out = []; for (let i = 0; i <= n; i++) { const t = 2 * PI * i / n; out.push(mv2(M, [r * Math.cos(t), r * Math.sin(t)])); } return out; };
  /** 原点处（或 at 处）的直角记号；d1、d2 是单位向量，sz 是世界单位 */
  function corner(p, d1, d2, sz, o = {}) {
    const at = o.at || [0, 0];
    const a = [at[0] + d1[0] * sz, at[1] + d1[1] * sz], b = [at[0] + d2[0] * sz, at[1] + d2[1] * sz];
    p.path([a, [a[0] + d2[0] * sz, a[1] + d2[1] * sz], b], { color: o.color || C().ink2, width: 1.2, alpha: o.alpha != null ? o.alpha : 0.8, glow: false });
  }
  /** 一个小写的 F（缩在单位圆里）：看得出有没有翻面 */
  const FSH = [[0.3, 0.3], [0.7, 0.3], [0.7, 1.2], [1.4, 1.2], [1.4, 1.6], [0.7, 1.6], [0.7, 1.9], [1.7, 1.9], [1.7, 2.3], [0.3, 2.3]].map(q => [(q[0] - 1) * 0.36, (q[1] - 1.3) * 0.36]);
  function drawF(p, M, o = {}) {
    p.poly(FSH.map(q => mv2(M, q)), { fill: Theme.a('ink', o.fill != null ? o.fill : 0.18), color: Theme.a('ink', 0.7), width: 1.2, glow: false, alpha: o.alpha });
  }
  /** 箭头尖外侧的 KaTeX 标签（at：箭头起点，默认原点） */
  function tipLabel(p, key, tex, v, o = {}) {
    const at = o.at || [0, 0];
    const px = p.X(at[0] + v[0]), py = p.Y(at[1] + v[1]), dx = px - p.X(at[0]), dy = py - p.Y(at[1]), L = Math.hypot(dx, dy), off = o.off || 16;
    const ux = L > 4 ? dx / L : 0.7, uy = L > 4 ? dy / L : -0.7;
    p.texPx(key, tex, px + ux * off, py + uy * off, { size: o.size || 15, color: o.color, alpha: o.alpha, bg: o.bg });
  }
  /** U、Σ、Vᵀ、A 的 TeX：U 的两列、Vᵀ 的两行、σ₁ σ₂ 按第一（蓝）、第二（绿）奇异方向上色 */
  const texU = sv => '\\left[\\begin{array}{rr}\\ck{' + tnum(sv.U[0][0]) + '}&\\ci{' + tnum(sv.U[0][1]) + '}\\\\\\ck{' + tnum(sv.U[1][0]) + '}&\\ci{' + tnum(sv.U[1][1]) + '}\\end{array}\\right]';
  const texS = sv => '\\left[\\begin{array}{cc}\\ck{' + tnum(sv.S[0]) + '}&0\\\\0&\\ci{' + tnum(sv.S[1]) + '}\\end{array}\\right]';
  const texVt = sv => '\\left[\\begin{array}{rr}\\ck{' + tnum(sv.V[0][0]) + '}&\\ck{' + tnum(sv.V[1][0]) + '}\\\\\\ci{' + tnum(sv.V[0][1]) + '}&\\ci{' + tnum(sv.V[1][1]) + '}\\end{array}\\right]';
  const texA = (A, d = 2) => '\\left[\\begin{array}{rr}' + tnum(A[0][0], d) + '&' + tnum(A[0][1], d) + '\\\\' + tnum(A[1][0], d) + '&' + tnum(A[1][1], d) + '\\end{array}\\right]';
  /** 图框里、画布下方的一行公式 */
  function eqStrip(F) {
    const d = el('div', { class: 'z3s-eq' });
    F.el.insertBefore(d, F.controls);
    let last = null;
    d.set = html => { if (html !== last) { last = html; d.innerHTML = html; } };
    return d;
  }
  /** 拖动矩阵两列的手柄（灰色，标 a₁、a₂） */
  function colHandles(p, getA, setA, o = {}) {
    const lim = o.lim || 2.4;
    const cl = v => {
      v = [U.clamp(v[0], -lim, lim), U.clamp(v[1], -lim, lim)];
      if (o.maxLen) { const L0 = len(v); if (L0 > o.maxLen) v = [v[0] * o.maxLen / L0, v[1] * o.maxLen / L0]; }
      return v;
    };
    [0, 1].forEach(j => p.handle({
      get: () => col(getA(), j),
      set: (x, y) => { const A = getA(), v = cl([snap(x), snap(y)]); setA(j ? fromCols(col(A, 0), v) : fromCols(v, col(A, 1))); },
      color: 'ink2', r: 6, label: j ? 'a₂' : 'a₁', hidden: o.hidden, onEnd: o.onEnd,
    }));
  }
  /** 像素坐标里的圆角矩形 */
  function rr(p, x, y, w, h, r, fill, stroke, lw = 1) {
    const g = p.ctx;
    p._rr(x, y, w, h, r);
    if (fill) { g.globalAlpha = p.ga; g.fillStyle = fill; g.fill(); }
    if (stroke) { g.globalAlpha = p.ga; g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
    g.globalAlpha = 1;
  }

  /* ---------- 评分表（示意）与"补空格" ---------- */
  const MOV = ['喜剧 A', '喜剧 B', '科幻 A', '科幻 B', '动画', '纪录片'];
  const RATE = [[5, 4, 2, 2, 4, 2], [4, 4, 2, 2, 4, 2], [2, 2, 5, 4, 3, 2], [2, 2, 4, 4, 3, 2], [5, 5, 5, 5, 5, 3], [2, 2, 2, 2, 2, 1], [4, 3, 3, 3, 3, 2], [3, 3, 4, 4, 3, 2]];
  /** 反复"补空格 → 做 SVD → 取前 k 层"，直到空格里的数不再变；返回前 k 层的整张表 */
  function impute(R, miss, k, iters = 200) {
    const m = R.length, n = R[0].length, X = R.map(r => r.slice());
    for (let j = 0; j < n; j++) {
      let s = 0, cnt = 0;
      for (let i = 0; i < m; i++) if (!miss[i][j]) { s += R[i][j]; cnt++; }
      for (let i = 0; i < m; i++) if (miss[i][j]) X[i][j] = cnt ? s / cnt : 3;
    }
    let Lk = X;
    for (let it = 0; it < iters; it++) {
      Lk = LA.lowRank(LA.svd(X), k);
      let mv = 0;
      for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (miss[i][j]) { mv = Math.max(mv, Math.abs(X[i][j] - Lk[i][j])); X[i][j] = Lk[i][j]; }
      if (mv < 1e-5) break;
    }
    return Lk;
  }
  const maskOf = (R, cells) => { const M = R.map(r => r.map(() => false)); cells.forEach(([i, j]) => { M[i][j] = true; }); return M; };

  /* ---------- 叙事幕的小插图：程序生成的灰度图、单边雅可比的快照 ---------- */
  function makeImage(n) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const r = [];
      for (let j = 0; j < n; j++) {
        const x = (j + 0.5) / n, y = (i + 0.5) / n;
        let v = 0.2 + 0.4 * x * (1 - 0.4 * y);
        if (Math.hypot(x - 0.34, y - 0.38) < 0.2) v = 0.93;
        if (x > 0.58 && x < 0.88 && y > 0.56 && y < 0.86) v = 0.06 + 0.12 * y;
        if (Math.abs(y - 0.12 - 0.3 * x) < 0.03 && x > 0.52) v = 0.88;
        r.push(v);
      }
      out.push(r);
    }
    return out;
  }
  function jacobiSnaps() {
    const R = LA.rng(1965), m = 7, n = 6;
    const A = Array.from({ length: m }, () => Array.from({ length: n }, () => LA.gauss(R) + 0.7));
    const gram = () => {
      const nr = [];
      for (let j = 0; j < n; j++) { let s = 0; for (let i = 0; i < m; i++) s += A[i][j] * A[i][j]; nr.push(Math.sqrt(s)); }
      return U.range(n).map(a => U.range(n).map(b => {
        if (a === b) return nr[a];
        let s = 0; for (let i = 0; i < m; i++) s += A[i][a] * A[i][b];
        return Math.abs(s) / (nr[a] * nr[b]);
      }));
    };
    const snaps = [gram()];
    for (let sw = 0; sw < 5; sw++) for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
      let al = 0, be = 0, ga = 0;
      for (let i = 0; i < m; i++) { al += A[i][p] * A[i][p]; be += A[i][q] * A[i][q]; ga += A[i][p] * A[i][q]; }
      if (Math.abs(ga) < 1e-13 * Math.sqrt(al * be)) continue;
      const z = (be - al) / (2 * ga), t = Math.sign(z || 1) / (Math.abs(z) + Math.sqrt(1 + z * z)), cc = 1 / Math.sqrt(1 + t * t), s = cc * t;
      for (let i = 0; i < m; i++) { const x = A[i][p], y = A[i][q]; A[i][p] = cc * x - s * y; A[i][q] = s * x + cc * y; }
      snaps.push(gram());
    }
    return snaps;
  }

  /* ---------- LSA：迪尔韦斯特等人（1990）的经典例子，12 个词 × 9 个标题（真实数据） ---------- */
  const TERMS = [['human', '人'], ['interface', '界面'], ['computer', '计算机'], ['user', '用户'], ['system', '系统'], ['response', '响应'], ['time', '时间'], ['EPS', ''], ['survey', '调查'], ['trees', '树'], ['graph', '图'], ['minors', '子式']];
  const DOCS = ['c1', 'c2', 'c3', 'c4', 'c5', 'm1', 'm2', 'm3', 'm4'];
  const TD = [
    [1, 0, 0, 1, 0, 0, 0, 0, 0], [1, 0, 1, 0, 0, 0, 0, 0, 0], [1, 1, 0, 0, 0, 0, 0, 0, 0], [0, 1, 1, 0, 1, 0, 0, 0, 0],
    [0, 1, 1, 2, 0, 0, 0, 0, 0], [0, 1, 0, 0, 1, 0, 0, 0, 0], [0, 1, 0, 0, 1, 0, 0, 0, 0], [0, 0, 1, 1, 0, 0, 0, 0, 0],
    [0, 1, 0, 0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 0, 1, 1, 1, 0], [0, 0, 0, 0, 0, 0, 1, 1, 1], [0, 0, 0, 0, 0, 0, 0, 1, 1],
  ];
  /** 皮尔逊相关系数（第一章：先减去平均值，再算余弦） */
  function pearson(a, b) {
    const n = a.length, ma = a.reduce((s, x) => s + x, 0) / n, mb = b.reduce((s, x) => s + x, 0) / n;
    let sab = 0, saa = 0, sbb = 0;
    for (let i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2; }
    return saa > 0 && sbb > 0 ? sab / Math.sqrt(saa * sbb) : 0;
  }

  /* ---------- 终章示意数据的地区分组（颜色只是标签） ---------- */
  const GROUPS = [
    { name: '伊比利亚', codes: ['PT', 'ES'], col: '#e2a66e' },
    { name: '西欧、不列颠', codes: ['FR', 'BE', 'NL', 'CH', 'UK', 'IE'], col: '#d98fb4' },
    { name: '中欧', codes: ['DE', 'AT', 'CZ', 'PL', 'HU'], col: '#8ea9e6' },
    { name: '意大利、东南欧', codes: ['IT', 'RS', 'RO', 'GR'], col: '#b9c56c' },
    { name: '北欧', codes: ['DK', 'SE', 'NO', 'FI'], col: '#6cc7c9' },
  ];
  const groupCol = code => { const g = GROUPS.find(x => x.codes.includes(code)); return g ? g.col : '#aaaaaa'; };

  const CH = Book.chapter({
    id: "svd",
    title: "旋转、拉伸、再旋转",
    subtitle: "奇异值分解",
    blurb: "任何矩阵都是三步：转一下、沿坐标轴拉伸、再转一下。",
    question: "不对称的矩阵没有互相垂直的特征向量。**是不是每个矩阵，都能拆成最简单的几步？**",
    outro: "$A=U\\Sigma V^{\\mathsf T}$：奇异值从大到小排好，第一个方向就是数据最伸展的方向。",
    scenes: [
      /* ================= 1 叙事：一个半世纪的分解 ================= */
      {
        id: 'history', kind: 'story', title: '一个半世纪的分解',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '第五章的协方差矩阵是**对称的**：它有互相垂直的特征向量，所以能"转过去、沿坐标轴伸缩、再转回来"。可大多数矩阵并不对称；那张基因大表（几百个人 × 几百个位点）甚至不是方的，连特征向量都谈不上。',
            '1873 年，意大利数学家贝尔特拉米在一篇讨论"双线性函数"的论文里证明：一个实的方阵，总可以写成"正交矩阵 × 对角矩阵 × 正交矩阵"。第二年，法国数学家若尔当独立地得到了同样的结论。这就是**奇异值分解**（SVD）。',
            '翻成卷一的语言：**任何矩阵都是三步——转一下、沿坐标轴拉伸、再转一下（或者翻个面）。**右图第一格演示这三步。',
            '1936 年，物理学家埃卡特与扬在刚创刊的《心理测量》杂志上证明：分解式只留前几项，得到的就是"同样简单的矩阵里离原矩阵最近的一个"（第七章的主角；施密特 1907 年研究积分方程时已经有过同类的结果）。',
            '1965 年，戈卢布与卡汉给出了在计算机上稳定地算 SVD 的办法：不去算容易丢失精度的 $A^{\\mathsf T}A$，只用旋转、反射把矩阵一步步化简。今天数值软件里的 SVD 程序，大多沿着这条路。',
            '从此它无处不在。2009 年 Netflix 百万美元推荐大奖的冠军队，最核心的模型之一就是它（本章后面细看）。',
            '这一章要回答扉页上的问题：**是不是每个矩阵都能拆成最简单的几步？**能。而且第一步里"最伸展的方向"，正是让基因画出地图的那根坐标轴。',
          ]);

          const EV = [
            { label: '1873 · 1874', years: [1873, 1874], cap: '1873 年贝尔特拉米、1874 年若尔当：每个方阵都是"转、拉、再转"。单位圆变成椭圆，{k|蓝}、{i|绿}两条互相垂直的方向变过去仍然垂直。' },
            { label: '1936', years: [1936], cap: '1936 年埃卡特与扬：只留前 $k$ 项，就是最好的"秩 $k$"近似。这张 28×28 的图是程序生成的，留几项就认得出来（第七章细说）。' },
            { label: '1965', years: [1965], cap: '1965 年戈卢布与卡汉：在计算机上稳定地算出来。这里演示的是本书程序用的"单边雅可比法"：表格的列两两旋转，直到互相垂直；他们的方法先把矩阵化成"双对角"的样子，同样只用旋转与反射。' },
            { label: '2009', years: [2009], cap: '2009 年 Netflix 大奖：评分表近似"低秩"，用前两层就能补上空格（示意数据，本章第七幕细看）。' },
          ];
          const A0 = [[1.3, 0.8], [0.25, 0.85]], sv0 = svdN(A0);
          let ev = 0, tau = 0, playing = true;
          const CYC = 9.5;
          // 插图的数据：第一次用到时再算
          let IMG = null, JAC = null, NF = null;
          const img = () => {
            if (!IMG) { const X = makeImage(28), d = LA.svd(X), tot = d.S.reduce((s, x) => s + x * x, 0); IMG = { X, d, tot, rec: {} }; }
            return IMG;
          };
          const nf = () => {
            if (!NF) {
              const R = LA.rng(2009), cells = [];
              RATE.forEach((r, i) => r.forEach((_, j) => { if (R() < 0.3) cells.push([i, j]); }));
              const L2 = impute(RATE, maskOf(RATE, cells), 2);
              NF = { cells, L2 };
            }
            return NF;
          };
          const seg3 = (t, a, b) => U.clamp((t - a) / (b - a), 0, 1);
          const F = W.figure(fig, { title: '一个半世纪：四个时刻', legend: [['gold', '原始'], ['violet', '变换后 · 重建'], ['blue', '第一方向'], ['green', '第二方向']] });
          const p = new Plot(F.body, {
            xmin: -3.4, xmax: 3.4, ymin: -2.7, ymax: 2.3, equal: true, grid: false, axes: false, height: 360,
            draw(p) {
              const c = C(), H = p.H, W0 = p.W, small = H < 260, top = small ? H - 4 : H - 58, fs = small ? 11 : 12.5;
              if (ev === 0) {
                const s = seg3(tau, 0.9, 2.5) + seg3(tau, 3.1, 4.7) + seg3(tau, 5.3, 6.9);
                const M = staged(sv0, easeS(s)), st = stageOf(s);
                warpGrid(p, M, { alpha: 0.42 });
                p.path(circ(I2), { close: true, color: c.gold, width: 1.2, dash: [5, 5], alpha: 0.6 });
                p.path(circ(M), { close: true, color: c.violet, width: 2.4, fill: Theme.a('violet', 0.07) });
                drawF(p, M);
                const a1 = mv2(M, sv0.v1), a2 = mv2(M, sv0.v2);
                p.vec(0, 0, a1[0], a1[1], { color: c.blue, width: 2.8, head: 11 });
                p.vec(0, 0, a2[0], a2[1], { color: c.green, width: 2.8, head: 11 });
                p.labelPx(['原样：单位圆', '① 转一下', '② 沿坐标轴拉伸', '③ 再转一下'][st], 14, 18, { size: small ? 11.5 : 13, color: c.ink, bg: true });
              } else if (ev === 1) {
                const D = img(), n = D.X.length, k = Math.min(8, 1 + Math.floor(Math.max(0, tau - 0.6) / 1.0));
                if (!D.rec[k]) D.rec[k] = LA.lowRank(D.d, k);
                const y0 = small ? 22 : 38, R = D.rec[k], sz = Math.min(top - y0 - (small ? 14 : 22), (W0 - 70) / 2), cs = sz / n;
                const x1 = W0 / 2 - sz - 14, x2 = W0 / 2 + 14;
                p.px(g => {
                  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
                    const a = Math.round(255 * U.clamp(D.X[i][j], 0, 1)), b = Math.round(255 * U.clamp(R[i][j], 0, 1));
                    g.fillStyle = 'rgb(' + a + ',' + a + ',' + a + ')'; g.fillRect(x1 + j * cs, y0 + i * cs, cs + 0.6, cs + 0.6);
                    g.fillStyle = 'rgb(' + b + ',' + b + ',' + b + ')'; g.fillRect(x2 + j * cs, y0 + i * cs, cs + 0.6, cs + 0.6);
                  }
                });
                let e = 0; for (let t = 0; t < k; t++) e += D.d.S[t] * D.d.S[t];
                p.labelPx('原图（28 × 28 个数）', x1 + sz / 2, y0 - 12, { align: 'center', size: fs, color: c.gold });
                p.labelPx('只留前 ' + k + ' 项', x2 + sz / 2, y0 - 12, { align: 'center', size: fs, color: c.violet });
                p.labelPx('保留 ' + pct(e / D.tot) + ' 的"能量"', x2 + sz / 2, y0 + sz + (small ? 8 : 14), { align: 'center', size: small ? 10.5 : 12, color: c.ink2 });
              } else if (ev === 2) {
                if (!JAC) JAC = jacobiSnaps();
                const idx = Math.round(seg3(tau, 0.6, 7.6) * (JAC.length - 1)), G = JAC[idx], n = G.length;
                const y0 = small ? 22 : 40, cs = Math.min((top - y0 - (small ? 14 : 24)) / n, 44), x0 = W0 / 2 - cs * n / 2;
                const dmax = Math.max(...G.map((r, i) => r[i]));
                for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
                  const v = G[a][b], X0 = x0 + b * cs, Y0 = y0 + a * cs;
                  if (a === b) rr(p, X0 + 1.5, Y0 + 1.5, cs - 3, cs - 3, 4, Theme.a('blue', 0.25 + 0.6 * v / dmax), null);
                  else rr(p, X0 + 1.5, Y0 + 1.5, cs - 3, cs - 3, 4, Theme.a('gold', 0.06 + 0.8 * v), null);
                  if (a !== b && cs >= 26) p.labelPx(v.toFixed(2), X0 + cs / 2, Y0 + cs / 2, { align: 'center', size: 10, mono: true, color: Theme.a('ink', 0.75) });
                }
                p.labelPx('列与列夹角的 |cos|（0 就是垂直）', W0 / 2, y0 - 12, { align: 'center', size: fs, color: c.gold });
                p.labelPx('第 ' + idx + ' 次旋转 · 对角线（蓝）是各列的长度 = 奇异值', W0 / 2, y0 + n * cs + (small ? 8 : 14), { align: 'center', size: small ? 10.5 : 12, color: c.ink2 });
              } else {
                const D = nf(), m = RATE.length, n = RATE[0].length;
                const lw = 50, y0 = small ? 20 : 34, cw = Math.min(64, (W0 - lw - 20) / n), ch = Math.min(26, (top - y0 - 4) / m), x0 = (W0 - lw - cw * n) / 2 + lw, nf2 = Math.min(12, ch - 1.5);
                const done = seg3(tau, 1.2, 7.2) * D.cells.length;
                MOV.forEach((nm, j) => p.labelPx(nm, x0 + (j + 0.5) * cw, y0 - (small ? 9 : 12), { align: 'center', size: small ? 9.5 : 11, color: c.ink2 }));
                for (let i = 0; i < m; i++) {
                  p.labelPx('用户 ' + (i + 1), x0 - 8, y0 + (i + 0.5) * ch, { align: 'right', size: Math.min(11, nf2), color: c.ink2 });
                  for (let j = 0; j < n; j++) {
                    const hk = D.cells.findIndex(q => q[0] === i && q[1] === j), X0 = x0 + j * cw, Y0 = y0 + i * ch;
                    if (hk < 0) {
                      rr(p, X0 + 2, Y0 + 2, cw - 4, ch - 4, 4, Theme.a('gold', 0.08 + 0.1 * RATE[i][j]), null);
                      p.labelPx(String(RATE[i][j]), X0 + cw / 2, Y0 + ch / 2, { align: 'center', size: nf2, mono: true, color: c.gold });
                    } else if (hk < done) {
                      rr(p, X0 + 2, Y0 + 2, cw - 4, ch - 4, 4, Theme.a('violet', 0.2), c.violet);
                      p.labelPx(D.L2[i][j].toFixed(1), X0 + cw / 2, Y0 + ch / 2, { align: 'center', size: nf2, mono: true, color: c.violet });
                    } else {
                      rr(p, X0 + 2, Y0 + 2, cw - 4, ch - 4, 4, null, Theme.a('ink2', 0.5));
                      p.labelPx('?', X0 + cw / 2, Y0 + ch / 2, { align: 'center', size: nf2, color: c.muted });
                    }
                  }
                }
              }
              /* 时间线（画布太矮时省掉，年份看下面的按钮） */
              if (small) return;
              const X = yr => 34 + (W0 - 68) * (yr - 1860) / (2020 - 1860), ty = H - 26;
              p.px(g => { g.strokeStyle = Theme.a('ink2', 0.45); g.lineWidth = 1; g.beginPath(); g.moveTo(X(1860), ty); g.lineTo(X(2020), ty); g.stroke(); });
              [[1873, 0], [1874, 0], [1907, -1], [1936, 1], [1965, 2], [2009, 3]].forEach(([yr, k]) => {
                const on = k === ev;
                p.px(g => { g.fillStyle = on ? c.gold : Theme.a('ink2', k < 0 ? 0.45 : 0.8); g.beginPath(); g.arc(X(yr), ty, on ? 5 : 3.4, 0, 2 * PI); g.fill(); });
              });
              [['1873', 1873, 0], ['1907', 1907, -1], ['1936', 1936, 1], ['1965', 1965, 2], ['2009', 2009, 3]].forEach(([s, yr, k]) => {
                p.labelPx(s, X(yr), ty + 13, { align: 'center', size: 11, num: true, color: k === ev ? c.gold : c.muted });
              });
            },
          });
          const sg = W.seg(EV.map((q, i) => ({ label: q.label, value: i })), { value: 0, onChange: v => { ev = v; tau = 0; F.setCaption(EV[v].cap); p.request(); } });
          const play = W.playBtn(on => { playing = on; }, { playing: true, small: true });
          F.controls.append(sg, play);
          F.setCaption(EV[0].cap);
          U.loop(dt => {
            if (!playing) return;
            tau += dt;
            if (tau >= CYC) { tau = 0; ev = (ev + 1) % EV.length; sg.value = ev; F.setCaption(EV[ev].cap); }
            p.request();
          });
        },
      },

      /* ================= 2 讲解：圆变成椭圆 ================= */
      {
        id: 'circle', kind: 'lesson', title: '圆变成椭圆',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '第五章里，对称矩阵有两条互相垂直的特征方向，所以 $C=Q\\Lambda Q^{\\mathsf T}$。可剪切 $\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}$ 只有一条特征方向，旋转矩阵连一条实的都没有，长方形的数据表更谈不上特征向量。**有没有一种"好方向"，是每个矩阵都有的？**' });
          U.paras(text, [
            '换一个要求：不要求 $A\\vec v$ 和 $\\vec v$ 同方向，只要求**两条互相垂直的方向，变过去以后仍然互相垂直**。',
            '线性变换把单位圆变成一个椭圆（最坏的情形压成一条线段）。椭圆有一条长轴、一条短轴，它们互相垂直。它们是从圆上哪两点送过去的？',
            '右图：拖动圆上的{x|金点} $\\cx{\\vec x}$，金色虚线是和它垂直的 $\\cx{\\vec x_\\perp}$。{b|紫色}是它们的像 $\\cb{A\\vec x}$、$\\cb{A\\vec x_\\perp}$。读数是两支紫箭头的夹角——转一圈，看它在哪里正好是 $90^\\circ$。',
          ]);
          W.keybox(text, {
            title: '奇异值与奇异向量', tex: 'A\\ck{\\vec v_1}=\\ck{\\sigma_1\\vec u_1},\\qquad A\\ci{\\vec v_2}=\\ci{\\sigma_2\\vec u_2}',
            note: '$\\vec v_1\\perp\\vec v_2$、$\\vec u_1\\perp\\vec u_2$，都是单位向量。$\\sigma_1\\ge\\sigma_2\\ge0$ 叫**奇异值**，就是椭圆的两个半轴长；$\\vec v$ 叫右奇异向量，$\\vec u$ 叫左奇异向量。',
          });
          U.paras(text, [
            '$\\sigma_1$ 是 $A$ 能把一个单位向量拉到的**最大长度**：$\\vec v_1$ 是 $A$ "最伸展"的方向。$\\sigma_2$ 是最小的长度，$\\sigma_2=0$ 时平面被压成一条线。',
            '两个灰色手柄是 $A$ 的两列（卷一：$\\hat\\imath$、$\\hat\\jmath$ 的去向），可以拖，也可以点"换一个矩阵"。每一次都找得到这样一对方向。',
          ]);
          W.reveal(text, { label: '为什么一定找得到？', text: [
            '设 $\\vec x$ 在某个位置时，两支紫箭头的夹角是 $\\alpha$。让 $\\vec x$ 转过 $90^\\circ$：原来的 $\\vec x_\\perp$ 成了新的 $\\vec x$，新的 $\\vec x_\\perp$ 是原来的 $-\\vec x$。两支像交换了位置、其中一支反了向，所以夹角变成 $180^\\circ-\\alpha$。',
            '$\\alpha$ 和 $180^\\circ-\\alpha$，一个不到 $90^\\circ$、一个超过 $90^\\circ$（除非本来就是 $90^\\circ$）。$\\vec x$ 连续地转，夹角连续地变，中间一定经过 $90^\\circ$。',
          ] });
          W.quiz(text, {
            q: '旋转矩阵把单位圆变成什么？它的 $\\vec v_1$、$\\vec v_2$ 是哪两条方向？',
            options: ['还是单位圆；任何一对互相垂直的方向都可以', '一个椭圆；只能是 $x$ 轴和 $y$ 轴', '一条线段；没有 $\\vec v_2$', '找不到：旋转矩阵没有实的特征向量'],
            answer: 0,
            explain: '$\\sigma_1=\\sigma_2=1$。旋转不改变长度和角度（第四章），每一对垂直的方向转过去都仍然垂直。奇异向量和特征向量不是一回事：旋转没有实特征向量，却照样有奇异向量。',
          });

          const PRE = [
            { label: '随意', A: [[1.4, 0.9], [0.1, 0.8]] }, { label: '剪切', A: [[1, 1], [0, 1]] },
            { label: '会翻面', A: [[0.5, 1.5], [1.2, 0.3]] }, { label: '转 + 放大', A: [[1.1, -0.65], [0.65, 1.1]] }, { label: '压扁', A: [[1, 0.5], [0.8, 0.4]] },
          ];
          let A = PRE[0].A.map(r => r.slice()), sv = svdN(A), th = 100 * D2R, show = false, told = false, tw = null, pi = 0;
          const F = W.figure(fig, { title: '圆上哪两点，变过去仍然垂直？', legend: [['gold', '$\\vec x$、单位圆'], ['violet', '$A\\vec x$、椭圆'], ['blue', '$\\vec v_1\\to\\sigma_1\\vec u_1$'], ['green', '$\\vec v_2\\to\\sigma_2\\vec u_2$']] });
          const angAB = () => {
            const x = [Math.cos(th), Math.sin(th)], Ax = mv2(A, x), Axp = mv2(A, [-x[1], x[0]]), L1 = len(Ax), L2 = len(Axp);
            if (L1 < 1e-6 || L2 < 1e-6) return null;
            return Math.acos(U.clamp((Ax[0] * Axp[0] + Ax[1] * Axp[1]) / (L1 * L2), -1, 1)) / D2R;
          };
          const p = new Plot(F.body, plane({
            xmin: -3.2, xmax: 3.2, ymin: -2.4, ymax: 2.6, height: 400,
            draw(p) {
              const c = C(), x = [Math.cos(th), Math.sin(th)], xp = [-x[1], x[0]], Ax = mv2(A, x), Axp = mv2(A, xp);
              warpGrid(p, A, { alpha: 0.3 });
              p.path(circ(I2), { close: true, color: c.gold, width: 1.4, alpha: 0.7 });
              p.path(circ(A), { close: true, color: c.violet, width: 2.4, fill: Theme.a('violet', 0.07) });
              if (show) {
                const s1 = LA.scale(sv.u1, sv.S[0]), s2 = LA.scale(sv.u2, sv.S[1]);
                p.vec(0, 0, sv.v1[0], sv.v1[1], { color: c.blue, width: 2, alpha: 0.75, head: 9 });
                p.vec(0, 0, sv.v2[0], sv.v2[1], { color: c.green, width: 2, alpha: 0.75, head: 9 });
                corner(p, sv.v1, sv.v2, 0.15, { alpha: 0.6 });
                p.vec(0, 0, s1[0], s1[1], { color: c.blue, width: 3.2, head: 12 });
                p.vec(0, 0, s2[0], s2[1], { color: c.green, width: 3.2, head: 12 });
                if (sv.S[1] > 0.25) corner(p, sv.u1, sv.u2, 0.22);
                tipLabel(p, 'su1', '\\ck{\\sigma_1\\vec u_1}', s1, { off: 20 });
                if (sv.S[1] > 0.2) tipLabel(p, 'su2', '\\ci{\\sigma_2\\vec u_2}', s2, { off: 20 });
              }
              p.seg(0, 0, xp[0], xp[1], { color: c.gold, width: 2, dash: [5, 4], alpha: 0.9 });
              p.vec(0, 0, x[0], x[1], { color: c.gold, width: 2.6, head: 10 });
              if (len(Axp) > 0.02) p.vec(0, 0, Axp[0], Axp[1], { color: c.violet, width: 2.2, dash: [6, 4], head: 10 });
              if (len(Ax) > 0.02) p.vec(0, 0, Ax[0], Ax[1], { color: c.violet, width: 2.8, head: 11 });
              const a = angAB();
              if (a != null) {
                const a0 = ang(Ax), d = wrap(ang(Axp) - a0), ok = Math.abs(a - 90) < 0.5;
                p.arc(0, 0, 0.42, a0, a0 + d, { color: ok ? c.ink : c.ink2, width: ok ? 2 : 1.3, alpha: 0.9, glow: false });
                const mid = a0 + d / 2;
                p.label(LA.fmt(a, 1) + '°', 0.72 * Math.cos(mid), 0.72 * Math.sin(mid), { align: 'center', size: 12, mono: true, color: c.ink, bg: true });
              }
              tipLabel(p, 'lx', '\\cx{\\vec x}', x, { off: 14, size: 14 });
              tipLabel(p, 'lAx', '\\cb{A\\vec x}', Ax, { off: 18, size: 14 });
              p.texPx('A', 'A=' + texA(A), 12, 12, { ax: 0, ay: 0, size: 15, bg: true });
            },
          }));
          const targets = () => [sv.v1, sv.v2, LA.scale(sv.v1, -1), LA.scale(sv.v2, -1)].map(ang);
          p.handle({
            get: () => [Math.cos(th), Math.sin(th)],
            set: (x, y) => { stop(); th = Math.atan2(y, x); targets().forEach(t => { if (Math.abs(wrap(th - t)) < 2.5 * D2R) th = t; }); upd(); },
            color: 'gold',
          });
          colHandles(p, () => A, M => { stop(); A = M; sv = svdN(A); upd(); }, { lim: 2.2 });
          function stop() { if (tw) { tw.stop(); tw = null; } }
          const findBtn = W.btn('找出 $\\vec v_1$', () => {
            stop();
            const t1 = [ang(sv.v1), ang(LA.scale(sv.v1, -1))].sort((a, b) => Math.abs(wrap(a - th)) - Math.abs(wrap(b - th)))[0];
            const from = th, d = wrap(t1 - from);
            tw = U.tween(900, e => { th = from + d * e; upd(); }, () => { tw = null; th = t1; upd(); });
          }, { small: true, icon: 'eye' });
          const nextBtn = W.btn('换一个矩阵', () => {
            stop(); pi = (pi + 1) % PRE.length;
            const A0 = A, T = PRE[pi].A;
            tw = U.tween(700, e => { A = LA.lerpM(A0, T, e); sv = svdN(A); upd(); }, () => { tw = null; A = T.map(r => r.slice()); sv = svdN(A); upd(); });
          }, { small: true, icon: 'refresh' });
          F.controls.append(findBtn, nextBtn);
          F.setCaption('灰色网格是 $A$ 变形后的平面；两个灰色手柄是 $A$ 的两列。夹角正好是 $90^\\circ$ 时，蓝、绿两对方向出现。');
          const ro = W.readouts(fig);
          const rA = W.readout('$A\\vec x$ 与 $A\\vec x_\\perp$ 的夹角', { parent: ro, color: 'violet' });
          const r1 = W.readout('$\\sigma_1$（长半轴）', { parent: ro, color: 'blue' });
          const r2 = W.readout('$\\sigma_2$（短半轴）', { parent: ro, color: 'green' });
          function upd() {
            const a = angAB();
            rA.set(a == null ? '—（被压成 0）' : LA.fmt(a, 1) + '°');
            if ((a != null && Math.abs(a - 90) < 0.5) || (a == null && sv.S[1] < 1e-6)) {
              if (!show) { show = true; ctx.award('c6-ellipse'); }
              if (!told) {
                told = true;
                const box = W.callout(null, { kind: 'good', title: '找到了', text: [
                  '夹角正好 $90^\\circ$ 时，$\\vec x$ 就是 $\\ck{\\vec v_1}$ 或 $\\ci{\\vec v_2}$（或者它们的反方向），两支紫箭头恰好落在椭圆的长轴、短轴上：$A\\vec v_1=\\sigma_1\\vec u_1$，$A\\vec v_2=\\sigma_2\\vec u_2$。',
                  '换几个矩阵试试：剪切、会翻面的、压扁的……每一个都有这样一对方向。下一幕把这句话写成三个矩阵相乘。',
                ] });
                if (!ctx.more([box])) text.appendChild(box);
              }
            }
            r1.set(show ? f2(sv.S[0]) : '?');
            r2.set(show ? f2(sv.S[1]) : '?');
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：转、拉、再转 ================= */
      {
        id: 'steps', kind: 'lesson', title: '转、拉、再转',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '上一幕找到了两对方向：$A\\vec v_1=\\sigma_1\\vec u_1$，$A\\vec v_2=\\sigma_2\\vec u_2$。可这只说了两个向量的去向。**整张平面是怎样被 $A$ 变过去的？**能不能把 $A$ 拆成几个一眼就看得懂的简单变换？' });
          U.paras(text, [
            '把两句话并排写成矩阵：$A\\,[\\,\\vec v_1\\ \\vec v_2\\,]=[\\,\\vec u_1\\ \\vec u_2\\,]\\begin{bmatrix}\\sigma_1&0\\\\0&\\sigma_2\\end{bmatrix}$，即 $AV=U\\Sigma$。$V$ 的两列是互相垂直的单位向量，是正交矩阵（第四章），$V^{-1}=V^{\\mathsf T}$。两边右乘 $V^{\\mathsf T}$：',
          ]);
          W.keybox(text, { title: '奇异值分解', tex: 'A=\\ck{U}\\,\\Sigma\\,\\ci{V}^{\\mathsf T}', note: '从右往左读，是三步：① $V^{\\mathsf T}$ 转一下；② $\\Sigma$ 沿坐标轴拉伸；③ $U$ 再转一下。' });
          U.paras(text, [
            '① $V^{\\mathsf T}$ 把 $\\ck{\\vec v_1}$ 转到 $x$ 轴、$\\ci{\\vec v_2}$ 转到 $y$ 轴。② $\\Sigma$ 沿 $x$ 轴拉 $\\sigma_1$ 倍、沿 $y$ 轴拉 $\\sigma_2$ 倍：圆变成一个横平竖直的椭圆。③ $U$ 把两条坐标轴转到 $\\vec u_1$、$\\vec u_2$ 上。$\\det A<0$ 时，这一步要先翻个面再转——$U$ 是一个反射。',
            '拖动"步骤"滑块，或者点"播放"。小字母 F 帮你看出有没有翻面。最后一步完成以后，可以拖两个灰色手柄（$A$ 的两列）换一个 $A$。',
            '对照第五章：对称矩阵 $C=Q\\Lambda Q^{\\mathsf T}$ 是"转过去、拉伸、**转回来**"。SVD 的两次旋转可以不一样，正因为这样，它对每个矩阵都成立。',
          ]);
          W.quiz(text, {
            q: '为什么 $V^{\\mathsf T}$ 会把 $\\vec v_1$ 送到 $(1,0)$？',
            options: ['$V^{\\mathsf T}\\vec v_1$ 的两个分量是 $\\vec v_1\\cdot\\vec v_1=1$ 和 $\\vec v_2\\cdot\\vec v_1=0$', '因为 $V$ 是对角矩阵', '因为 $\\vec v_1$ 本来就在 $x$ 轴上', '因为 $\\sigma_1$ 最大'],
            answer: 0,
            explain: '$V^{\\mathsf T}$ 的两行就是 $\\vec v_1$、$\\vec v_2$，乘一个向量就是分别做内积。单位正交基下，坐标就是内积（第四章）：$\\vec v_1$ 在这组基里的坐标是 $(1,0)$。',
          });

          const PRE = [{ label: '随意', A: [[1.3, 0.8], [0.25, 0.85]] }, { label: '剪切', A: [[1, 1], [0, 1]] }, { label: '会翻面', A: [[0.5, 1.5], [1.2, 0.3]] }];
          let A = PRE[0].A.map(r => r.slice()), sv = svdN(A), s = 0, anim = null, awarded = false;
          const F = W.figure(fig, { title: '$A=U\\Sigma V^{\\mathsf T}$：一步一步', legend: [['gold', '原来的单位圆'], ['violet', '变换后'], ['blue', '$\\vec v_1$ 的去向'], ['green', '$\\vec v_2$ 的去向']] });
          const p = new Plot(F.body, plane({
            xmin: -3.2, xmax: 3.2, ymin: -2.4, ymax: 2.6, height: 400,
            draw(p) {
              const c = C(), se = easeS(s), M = staged(sv, se), st = stageOf(s);
              warpGrid(p, M, { alpha: 0.45 });
              if (st === 1 || st === 2) {
                p.seg(-9, 0, 9, 0, { color: c.blue, width: 1.2, alpha: 0.35, glow: false });
                p.seg(0, -9, 0, 9, { color: c.green, width: 1.2, alpha: 0.35, glow: false });
              }
              p.path(circ(I2), { close: true, color: c.gold, width: 1.2, dash: [5, 5], alpha: 0.55 });
              p.path(circ(M), { close: true, color: c.violet, width: 2.4, fill: Theme.a('violet', 0.07) });
              drawF(p, M);
              const a1 = mv2(M, sv.v1), a2 = mv2(M, sv.v2);
              p.vec(0, 0, a1[0], a1[1], { color: c.blue, width: 3, head: 12 });
              p.vec(0, 0, a2[0], a2[1], { color: c.green, width: 3, head: 12 });
              const lab = [['\\vec v_1', '\\vec v_2'], [null, null], [null, null], ['\\sigma_1\\vec u_1', '\\sigma_2\\vec u_2']][s > 2.995 ? 3 : s < 0.005 ? 0 : 1];
              if (lab[0]) { tipLabel(p, 'l1', '\\ck{' + lab[0] + '}', a1, { off: 18 }); tipLabel(p, 'l2', '\\ci{' + lab[1] + '}', a2, { off: 18 }); }
              p.labelPx(['原样', '① Vᵀ：转一下', '② Σ：沿坐标轴拉伸', '③ U：' + (sv.refl ? '翻面，再转' : '再转一下')][st], 14, 18, { size: 13, color: c.ink, bg: true });
              p.dot(0, 0, { color: c.ink, r: 3 });
            },
          }));
          colHandles(p, () => A, M => { A = M; sv = svdN(A); upd(); }, { lim: 2.2, hidden: () => s < 2.995 });
          const eq = eqStrip(F);
          const fmtS = v => (v < 0.005 ? '原样' : v <= 1 ? '① Vᵀ 转' : v <= 2 ? '② Σ 拉' : v < 2.995 ? '③ U 再转' : '完成');
          const sl = W.slider({ label: '步骤', min: 0, max: 3, step: 0.01, value: s, fmt: fmtS, onInput: v => { stopA(); s = v; upd(); } });
          const play = W.playBtn(on => {
            if (!on) { stopA(); return; }
            const from = s >= 2.995 ? 0 : s;
            s = from;
            anim = U.tween((3 - from) * 1900 + 100, e => { s = from + (3 - from) * e; sl.value = s; upd(); }, () => { anim = null; play.playing = false; }, k => k);
          }, { small: true });
          const sg = W.seg(PRE.map((q, i) => ({ label: q.label, value: i })), { value: 0, onChange: v => { stopA(); A = PRE[v].A.map(r => r.slice()); sv = svdN(A); s = 0; sl.value = 0; upd(); play.click(); } });
          F.controls.append(sg, sl, play);
          const ro = W.readouts(fig);
          const r1 = W.readout('① $V^{\\mathsf T}$ 转了', { parent: ro });
          const r2 = W.readout('② $\\sigma_1$ · $\\sigma_2$', { parent: ro, color: 'blue' });
          const r3 = W.readout('③ $U$', { parent: ro });
          const r4 = W.readout('$\\det A$', { parent: ro });
          function stopA() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          function upd() {
            const st = stageOf(s), bx = (t, on) => (on ? '\\boxed{' + t + '}' : t);
            eq.set(U.tex('\\underbrace{' + texA(A) + '}_{A}=' + bx(texU(sv), st === 3) + bx(texS(sv), st === 2) + bx(texVt(sv), st === 1)));
            r1.set(degs(sv.th1));
            r2.set(f2(sv.S[0]) + ' · ' + f2(sv.S[1]));
            r3.set((sv.refl ? '翻面，再转 ' : '转了 ') + degs(sv.th2));
            r4.set(f2(det2(A)) + (det2(A) < -1e-9 ? '（翻面）' : ''));
            if (s >= 2.995 && !awarded) { awarded = true; ctx.award('c6-svd'); }
            p.request();
          }
          upd();
          U.timeout(() => { if (s === 0 && !anim) play.click(); }, 1600);
        },
      },

      /* ================= 5 讲解：一层一层的表 ================= */
      {
        id: 'layers', kind: 'lesson', title: '一层一层的表',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const CITY = ['广州', '北京', '伦敦'], SEA = ['春', '夏', '秋', '冬'];
          const RAIN = [[570, 740, 290, 140], [70, 420, 80, 10], [140, 140, 180, 150]];
          const d = LA.svd(RAIN);
          // 符号：第一层让 v₁ 为正；其余各层让伦敦那一项为正（同时给 u、v 变号，乘积不变）
          for (let j = 0; j < d.S.length; j++) {
            const sg = j === 0 ? Math.sign(d.V.reduce((t, r) => t + r[0], 0)) : Math.sign(d.U[2][j]);
            if (sg < 0) { d.U.forEach(r => { r[j] = -r[j]; }); d.V.forEach(r => { r[j] = -r[j]; }); }
          }
          const NL = d.S.length;
          const LAY = U.range(NL).map(j => RAIN.map((_, i) => SEA.map((_, k) => d.S[j] * d.U[i][j] * d.V[k][j])));
          const E = d.S.map(x => x * x), ET = E.reduce((a, b) => a + b, 0);
          W.why(text, { text: '真正的数据表有几百行、几百列，没法画成网格变形。$A=U\\Sigma V^{\\mathsf T}$ 还有另一种读法，专门对付大表格：**能不能把一张表拆成几张"最简单的表"相加，而且第一张就差不多？**' });
          U.paras(text, [
            '把 $U\\Sigma V^{\\mathsf T}$ 按"一列乘一行"乘开，就是一层一层的和：',
          ]);
          W.keybox(text, { title: '秩一之和', tex: 'A=\\ck{\\sigma_1}\\,\\vec u_1\\vec v_1^{\\mathsf T}+\\ci{\\sigma_2}\\,\\vec u_2\\vec v_2^{\\mathsf T}+\\sigma_3\\,\\vec u_3\\vec v_3^{\\mathsf T}+\\cdots', note: '$\\vec u\\vec v^{\\mathsf T}$ 是一列乘一行：第 $i$ 行第 $j$ 列是 $u_iv_j$。这样的表每一行都是同一行的倍数，叫**秩一**的（卷一第七章：秩）。' });
          U.paras(text, [
            '例子：三座城市四个季节的降水（示意，毫米）。第一层里，$\\vec u_1$ 是每座城市"有多湿"，$\\vec v_1$ 是一个共同的"季节形状"——夏多冬少。这一层就占了全部"能量"的 ' + pct(E[0] / ET) + '。',
            '能量指表里所有数的平方和，它恰好等于 $\\sigma_1^2+\\sigma_2^2+\\sigma_3^2$；第 $i$ 层占 $\\sigma_i^2$ 那一份。',
            '可第一层把北京算得太平、把伦敦算得太尖。第二层专管"雨有多集中在夏天"：北京比共同形状更集中（负），伦敦更平均（正）。第三层是剩下的零头，三层加起来一个数都不差。',
            '右图：拖"叠加前 $k$ 层"，看右上的表怎样一层层逼近原表；选"看第几层"，下面画出那一层是怎样由一列乘一行得来的。',
            '第七章会看到：一张照片也是一张表，它有几百层，留几十层就认得出来。',
          ]);

          let k = 1, j = 0, awarded = false;
          const lcol = jj => (jj === 0 ? C().blue : jj === 1 ? C().green : C().ink2);
          const F = W.figure(fig, { title: '降水表 = 一层 + 一层 + 一层（示意）', legend: [['gold', '原表'], ['violet', '前 $k$ 层之和'], ['blue', '第一层'], ['green', '第二层']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 400,
            draw(p) {
              const c = C(), Wd = p.W, Hd = p.H, Ak = LA.lowRank(d, k);
              const small = Hd < 300, gap = small ? 10 : 16, half = (Wd - 3 * gap) / 2, lw = small ? 30 : 34, cw = (half - lw) / 4;
              const ch = small ? Math.min(26, (Hd - 44) / 3.2) : Math.min(26, (Hd * 0.42 - 34) / 3.2), nf = Math.min(12, ch - 2);
              const table = (x0, y0, M, colr, title, hollow) => {
                p.labelPx(title, x0 + lw + 2 * cw, y0 - 10, { align: 'center', size: small ? 11 : 12, color: colr });
                SEA.forEach((sn, kk) => p.labelPx(sn, x0 + lw + (kk + 0.5) * cw, y0 + 8, { align: 'center', size: small ? 10 : 11, color: c.muted }));
                CITY.forEach((cn, i) => {
                  const Y0 = y0 + 18 + i * ch;
                  p.labelPx(cn, x0 + lw - 6, Y0 + ch / 2, { align: 'right', size: Math.min(11.5, nf), color: c.ink2 });
                  SEA.forEach((_, kk) => {
                    const v = M[i][kk];
                    if (hollow && v < 0) rr(p, x0 + lw + kk * cw + 2, Y0 + 2, cw - 4, ch - 4, 4, null, colr, 1.3);
                    else rr(p, x0 + lw + kk * cw + 2, Y0 + 2, cw - 4, ch - 4, 4, Theme.a(colr, U.clamp(0.06 + 0.5 * Math.max(0, v) / 740, 0.06, 0.6)), null);
                    p.labelPx(String(Math.round(v)), x0 + lw + (kk + 0.5) * cw, Y0 + ch / 2, { align: 'center', size: nf, mono: true, color: colr });
                  });
                });
              };
              const yT = small ? 20 : 26;
              if (small) {
                // 画布太矮（手机）：只画"前 k 层之和"与"第 j 层"两张表
                table(gap, yT, Ak, c.violet, k ? '前 ' + k + ' 层之和' : '前 0 层');
                table(2 * gap + half, yT, LAY[j], lcol(j), '第 ' + (j + 1) + ' 层（空心 = 负数）', true);
                return;
              }
              table(gap, yT, RAIN, c.gold, '原表');
              table(2 * gap + half, yT, Ak, c.violet, k ? '前 ' + k + ' 层之和' : '前 0 层（空表）');
              /* 下半：第 j 层 = σ_j · u_j · v_jᵀ */
              const yB = yT + 18 + 3 * ch + 34, lc = lcol(j), cw2 = Math.min(62, (Wd - 200) / 4), ch2 = Math.min(28, (Hd - yB - 30) / 4.2);
              const gx = Math.max(150, (Wd - 4 * cw2) / 2 + 40), gy = yB + ch2 + 8;
              p.labelPx('第 ' + (j + 1) + ' 层 = σ' + '₁₂₃'[j] + ' × 一列 × 一行　（σ' + '₁₂₃'[j] + ' = ' + Math.round(d.S[j]) + '）', 14, yB - 8, { size: 12.5, color: lc, bg: true });
              const vmax = Math.max(...d.V.map(r => Math.abs(r[j]))), umax = Math.max(...d.U.map(r => Math.abs(r[j])));
              // 一行 vᵀ：画成竖条
              SEA.forEach((sn, kk) => {
                const v = d.V[kk][j], h = (ch2 - 6) * Math.abs(v) / vmax, X0 = gx + kk * cw2 + cw2 / 2;
                p.px(g => { g.globalAlpha = 0.85; g.fillStyle = lc; if (v >= 0) g.fillRect(X0 - 8, yB + ch2 - 2 - h, 16, h); else { g.strokeStyle = lc; g.lineWidth = 1.4; g.strokeRect(X0 - 8, yB + ch2 - 2 - h, 16, h); } });
                p.labelPx(sn + ' ' + f2(v), X0, yB + 4, { align: 'center', size: 10, color: c.muted });
              });
              // 一列 u：画成横条
              CITY.forEach((cn, i) => {
                const u = d.U[i][j], w = 40 * Math.abs(u) / umax, Y0 = gy + i * ch2 + ch2 / 2;
                p.px(g => { g.globalAlpha = 0.85; g.fillStyle = lc; if (u >= 0) g.fillRect(gx - 10 - w, Y0 - 7, w, 14); else { g.strokeStyle = lc; g.lineWidth = 1.4; g.strokeRect(gx - 10 - w, Y0 - 7, w, 14); } });
                p.labelPx(cn + ' ' + f2(u), gx - 56, Y0, { align: 'right', size: 10.5, color: c.muted });
              });
              CITY.forEach((_, i) => SEA.forEach((_, kk) => {
                const v = LAY[j][i][kk], X0 = gx + kk * cw2, Y0 = gy + i * ch2;
                if (v >= 0) rr(p, X0 + 2, Y0 + 2, cw2 - 4, ch2 - 4, 4, Theme.a(lc, U.clamp(0.08 + 0.5 * v / 740, 0.08, 0.6)), null);
                else rr(p, X0 + 2, Y0 + 2, cw2 - 4, ch2 - 4, 4, null, lc, 1.3);
                p.labelPx(String(Math.round(v)), X0 + cw2 / 2, Y0 + ch2 / 2, { align: 'center', size: 11.5, mono: true, color: lc });
              }));
              p.labelPx('空心的格子是负数', Wd - 12, Hd - 10, { align: 'right', size: 10.5, color: c.muted });
            },
          });
          const sk = W.slider({ label: '叠加前 $k$ 层', min: 0, max: NL, step: 1, value: k, fmt: v => v + ' 层', onInput: v => { k = Math.round(v); upd(); } });
          const sj = W.seg(U.range(NL).map(jj => ({ label: '看第 ' + (jj + 1) + ' 层', value: jj })), { value: 0, onChange: v => { j = v; upd(); } });
          F.controls.append(sk, sj);
          F.setCaption('示意：按三地多年平均降水量的大致量级取整（毫米），不是精确的气象数据。');
          const ro = W.readouts(fig);
          const rE = W.readout('前 $k$ 层的能量', { parent: ro, color: 'violet' });
          const rM = W.readout('最大误差', { parent: ro, color: 'accent' });
          const rS = W.readout('$\\sigma_1,\\sigma_2,\\sigma_3$', { parent: ro });
          function upd() {
            const Ak = LA.lowRank(d, k);
            let e = 0; for (let t = 0; t < k; t++) e += E[t];
            let mx = 0; RAIN.forEach((r, i) => r.forEach((v, kk) => { mx = Math.max(mx, Math.abs(v - Ak[i][kk])); }));
            rE.set(pct(e / ET));
            rM.set(Math.round(mx) + ' 毫米');
            rS.set(d.S.map(x => Math.round(x)).join(' · '));
            if (k === NL && !awarded) { awarded = true; ctx.award('c6-sum'); }
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 讲解：与第五章接上（两节） ================= */
      {
        id: 'link', kind: 'lesson', title: '与第五章接上',
        render(body, ctx) {
          /* ---------- 第一节：AᵀA = VΣ²Vᵀ ---------- */
          {
            const { text, fig } = L.split(body);
            W.why(text, { text: '前几幕的 $\\sigma$ 和方向都是"看出来"的。真要计算——尤其对几百行、几百列的表——该怎么算？手里现成的工具是第五章的谱定理：**对称**矩阵的特征向量互相垂直。可 $A$ 并不对称……' });
            U.paras(text, [
              '但 $A^{\\mathsf T}A$ 一定对称：$(A^{\\mathsf T}A)^{\\mathsf T}=A^{\\mathsf T}A$。把 $A=U\\Sigma V^{\\mathsf T}$ 代进去，中间的 $U^{\\mathsf T}U=I$（$U$ 的列是单位正交的）：',
            ]);
            W.keybox(text, { title: '与谱定理接上', tex: 'A^{\\mathsf T}A=V\\Sigma U^{\\mathsf T}\\,U\\Sigma V^{\\mathsf T}=\\ci{V}\\,\\Sigma^2\\,\\ci{V}^{\\mathsf T}', note: '这正是第五章的 $Q\\Lambda Q^{\\mathsf T}$：$V$ 的列是 $A^{\\mathsf T}A$ 的特征向量，特征值是 $\\sigma_1^2,\\sigma_2^2$。同理 $AA^{\\mathsf T}=U\\Sigma^2U^{\\mathsf T}$ 给出 $U$。' });
            U.paras(text, [
              '右图虚线椭圆是 $A^{\\mathsf T}A$ 把单位圆变成的样子：它的两条轴正好沿 $\\ck{\\vec v_1}$、$\\ci{\\vec v_2}$，半轴长 $\\sigma_1^2$、$\\sigma_2^2$。先走 $A$ 再走 $A^{\\mathsf T}$：$A$ 把 $\\vec v_1$ 送到 $\\sigma_1\\vec u_1$，$A^{\\mathsf T}$ 再把 $\\vec u_1$ 送回 $\\sigma_1\\vec v_1$。',
              '选"对称正定"：这时 $U=V$，两个椭圆的轴重合，SVD 就是特征分解，奇异值就是特征值。第五章的协方差矩阵就是这样的矩阵。',
            ]);
            W.quiz(text, {
              q: '$A^{\\mathsf T}A$ 的两个特征值是 $9$ 和 $4$。$A$ 的两个奇异值是？',
              options: ['$3$ 和 $2$', '$9$ 和 $4$', '$81$ 和 $16$', '还要知道 $A$ 本身才能算'], answer: 0,
              explain: '特征值是 $\\sigma^2$，所以 $\\sigma_1=\\sqrt9=3$，$\\sigma_2=\\sqrt4=2$。$V$ 就是 $A^{\\mathsf T}A$ 的特征向量，不用再知道别的。',
              onResult: ok => { if (ok) ctx.award('c6-link'); },
            });

            const GEN = [[1.15, 0.55], [-0.3, 0.75]], SPD = [[1.3, 0.45], [0.45, 0.8]];
            let A = GEN.map(r => r.slice()), sv = svdN(A), mode = 'gen';
            const F = W.figure(fig, { title: '$A$ 的椭圆与 $A^{\\mathsf T}A$ 的椭圆', legend: [['gold', '单位圆'], ['violet', '$A$ 的像'], ['blue', '$\\vec v_1$ 方向'], ['green', '$\\vec v_2$ 方向']] });
            const p = new Plot(F.body, plane({
              xmin: -3.6, xmax: 3.6, ymin: -2.6, ymax: 2.8, height: 400,
              draw(p) {
                const c = C(), AtA = mm2(tr2(A), A);
                [sv.v1, sv.v2].forEach((v, i) => p.seg(-9 * v[0], -9 * v[1], 9 * v[0], 9 * v[1], { color: i ? c.green : c.blue, width: 1.2, dash: [6, 6], alpha: 0.55, glow: false }));
                p.path(circ(I2), { close: true, color: c.gold, width: 1.4, alpha: 0.75 });
                p.path(circ(A), { close: true, color: c.violet, width: 2, fill: Theme.a('violet', 0.06), alpha: 0.85 });
                p.path(circ(AtA), { close: true, color: c.ink, width: 1.8, dash: [7, 5], alpha: 0.8 });
                const s1 = sv.S[0] * sv.S[0], s2 = sv.S[1] * sv.S[1];
                p.vec(0, 0, s1 * sv.v1[0], s1 * sv.v1[1], { color: c.blue, width: 3, head: 12 });
                p.vec(0, 0, s2 * sv.v2[0], s2 * sv.v2[1], { color: c.green, width: 3, head: 12 });
                const u1 = LA.scale(sv.u1, sv.S[0]), u2 = LA.scale(sv.u2, sv.S[1]);
                p.vec(0, 0, u1[0], u1[1], { color: c.violet, width: 2, head: 9, alpha: 0.9 });
                p.vec(0, 0, u2[0], u2[1], { color: c.violet, width: 2, head: 9, alpha: 0.9 });
                tipLabel(p, 'q1', '\\ck{\\sigma_1^2\\vec v_1}', LA.scale(sv.v1, s1), { off: 22 });
                if (s2 > 0.15) tipLabel(p, 'q2', '\\ci{\\sigma_2^2\\vec v_2}', LA.scale(sv.v2, s2), { off: 22 });
                tipLabel(p, 'q3', '\\cb{\\sigma_1\\vec u_1}', u1, { off: 16, size: 13 });
                p.texPx('M', 'A=' + texA(A) + ',\\ \\ A^{\\mathsf T}\\!A=' + texA(AtA), 12, 12, { ax: 0, ay: 0, size: 14, bg: true });
                if (mode === 'spd') p.labelPx('U = V：两个椭圆的轴重合', p.W - 12, p.H - 16, { align: 'right', size: 12.5, color: c.ink, bg: true });
              },
            }));
            colHandles(p, () => A, M => { A = M; sv = svdN(A); if (mode !== 'gen') { mode = 'gen'; sg.value = 'gen'; } upd(); }, { maxLen: 1.3 });
            const sg = W.seg([{ label: '一般的 $A$', value: 'gen' }, { label: '对称正定', value: 'spd' }], { value: 'gen', onChange: v => {
              mode = v; const T = v === 'spd' ? SPD : GEN, A0 = A;
              U.tween(600, e => { A = LA.lerpM(A0, T, e); sv = svdN(A); upd(); }, () => { A = T.map(r => r.slice()); sv = svdN(A); upd(); });
              if (v === 'spd') ctx.award('c6-link');
            } });
            F.controls.append(sg);
            F.setCaption('虚线椭圆是 $A^{\\mathsf T}A$ 把单位圆变成的样子；灰色手柄是 $A$ 的两列。');
            const ro = W.readouts(fig);
            const rL = W.readout('$A^{\\mathsf T}A$ 的特征值', { parent: ro });
            const rS = W.readout('$\\sigma_1^2,\\ \\sigma_2^2$', { parent: ro, color: 'blue' });
            const rU = W.readout('$\\vec u_1$ 与 $\\vec v_1$ 的夹角', { parent: ro, color: 'violet' });
            function upd() {
              const e = LA.eigSym(mm2(tr2(A), A));
              rL.set(f2(e.values[0], 3) + ' · ' + f2(e.values[1], 3));
              rS.set(f2(sv.S[0] * sv.S[0], 3) + ' · ' + f2(sv.S[1] * sv.S[1], 3));
              rU.set(degs(Math.acos(U.clamp(Math.abs(LA.dot(sv.u1, sv.v1)), 0, 1))));
              p.request();
            }
            upd();
          }

          /* ---------- 第二节：回到 DNA 大表 ---------- */
          {
            const { text, fig } = L.split(body);
            L.h(text, '回到那张大表');
            U.paras(text, [
              '终极问题里的大表 $X$：每一行是一个人，每一列是一个位点。先把每一列减去平均值、再除以标准差（第八章细说为什么），第五章的协方差矩阵就是 $C=\\tfrac1nX^{\\mathsf T}X$。',
              '所以：**数据云的主轴，就是 $X$ 的右奇异向量** $\\ck{\\vec v_1}$、$\\ci{\\vec v_2}$；沿主轴的方差是 $\\sigma^2/n$。$\\vec v_1$ 是几百维空间里的一个方向——所有位点的一种加权组合。',
              '每个人在这个方向上的坐标是 $X\\vec v_1=\\sigma_1\\vec u_1$ 的一项：一个人一个数。点右边的"算一算"，在浏览器里算出前两个奇异方向（第八章再细说算法）。',
              '数据是按真实论文的结构模拟的示意数据，不是诺文布雷等人的真实数据。颜色只标出大致的地区，计算时没有用到。看两条数轴上各国排的顺序——再想想：把这两个数当成横、纵坐标，会画出什么？第八章揭晓。',
            ]);
            let res = null;
            const F = W.figure(fig, { title: '每个人在两个奇异方向上的坐标（示意数据）', legend: [['blue', '$\\sigma_1\\vec u_1$'], ['green', '$\\sigma_2\\vec u_2$']] });
            const p = new Plot(F.body, {
              xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 340,
              draw(p) {
                const c = C(), Wd = p.W, Hd = p.H;
                if (!res) {
                  p.labelPx('点"算一算"：' + '每人 600 个位点 → 两个数', Wd / 2, Hd / 2, { align: 'center', size: 14, color: c.ink2 });
                  return;
                }
                const small = Hd < 260, NLV = small ? 2 : 4, jf = small ? 0.45 : 0.9;
                const strips = small ? [[Hd * 0.36, 0, c.blue, '第一奇异方向'], [Hd * 0.84, 1, c.green, '第二奇异方向']] : [[Hd * 0.3, 0, c.blue, '第一奇异方向'], [Hd * 0.7, 1, c.green, '第二奇异方向']];
                strips.forEach(([y0, jj, colr, nm]) => {
                  const vals = res.P.scores.map(s => s[jj]), mx = Math.max(...vals.map(Math.abs)) * 1.05;
                  const X = v => 24 + (Wd - 48) * (v / mx + 1) / 2;
                  p.px(g => { g.strokeStyle = colr; g.globalAlpha = 0.7; g.lineWidth = 1.4; g.beginPath(); g.moveTo(20, y0); g.lineTo(Wd - 20, y0); g.stroke(); });
                  p.labelPx(nm, 20, y0 + (small ? 13 : 30), { size: small ? 10 : 11.5, color: colr });
                  res.people.forEach((q, i) => {
                    const jit = ((i * 37) % 23 - 11) * jf;
                    p.px(g => { g.globalAlpha = 0.78; g.fillStyle = groupCol(q.code); g.beginPath(); g.arc(X(vals[i]), y0 + jit, 2.3, 0, 2 * PI); g.fill(); });
                  });
                  // 各国平均位置的代码：分三层放，避免重叠
                  const means = Object.keys(res.by).map(code => [code, res.by[code].reduce((t, i) => t + vals[i], 0) / res.by[code].length]).sort((a, b) => a[1] - b[1]);
                  const lastX = new Array(NLV).fill(-1e9);
                  means.forEach(([code, m]) => {
                    const x = X(m); let lv = lastX.findIndex(lx => x - lx > 21);
                    if (lv < 0) lv = lastX.indexOf(Math.min(...lastX));
                    lastX[lv] = x;
                    const yy = y0 - (small ? 13 : 20) - lv * (small ? 10 : 12);
                    p.px(g => { g.strokeStyle = Theme.a('ink2', 0.35); g.lineWidth = 1; g.beginPath(); g.moveTo(x, yy + 5); g.lineTo(x, y0 - (small ? 7 : 12)); g.stroke(); });
                    p.labelPx(code, x, yy, { align: 'center', size: small ? 9 : 10.5, mono: true, color: groupCol(code) });
                  });
                });
                if (small) return;   // 画布太矮：图例省掉（地区写在图注里）
                let lx = 20;
                GROUPS.forEach(gp => {
                  p.px(g => { g.fillStyle = gp.col; g.beginPath(); g.arc(lx + 4, Hd - 14, 4, 0, 2 * PI); g.fill(); });
                  p.labelPx(gp.name, lx + 12, Hd - 14, { size: 11, color: c.ink2 });
                  lx += 22 + gp.name.length * 11.5;
                });
              },
            });
            const ro = W.readouts(fig);
            const rT = W.readout('用时', { parent: ro });
            const r1 = W.readout('第一方向的方差占比', { parent: ro, color: 'blue' });
            const r2 = W.readout('第二方向', { parent: ro, color: 'green' });
            const btn = W.btn('算一算', () => {
              const t0 = performance.now(), EU = LA.EUROPE(), P = LA.pca(EU.G, 2, { standardize: true }), dt = performance.now() - t0;
              const by = {}; EU.people.forEach((q, i) => { (by[q.code] = by[q.code] || []).push(i); });
              res = { P, people: EU.people, by, n: EU.n, m: EU.m };
              rT.set(Math.round(dt) + ' 毫秒'); r1.set(pct(P.explained[0])); r2.set(pct(P.explained[1]));
              btn.setLabel('再算一遍'); F.setCaption(EU.n + ' 个"人" × ' + EU.m + ' 个位点。每个点是一个人；上方的字母是各国的平均位置（PT 葡萄牙、ES 西班牙、IE 爱尔兰、UK 英国、IT 意大利、GR 希腊、FI 芬兰、SE 瑞典……）。');
              p.request();
              if (!told) {
                told = true;
                const box = W.callout(null, { kind: 'world', title: '看出了什么', text: [
                  '第一个方向上，葡萄牙、西班牙在一头，芬兰、瑞典在另一头；第二个方向上，爱尔兰、英国、挪威在一头，希腊、意大利在另一头。',
                  '电脑只看了 0、1、2 组成的大表，并不知道谁来自哪里。它找到的只是"数据最伸展的两个方向"——可这两个方向，已经和地理扯上了关系。',
                ] });
                if (!ctx.more([box])) text.appendChild(box);
              }
            }, { small: true, icon: 'playbtn' });
            let told = false;
            F.controls.append(btn);
            F.setCaption('点"算一算"：在浏览器里对示意数据做中心化与标准化，再求前两个奇异方向。');
          }
        },
      },

      /* ================= 7 应用：百万美元的空格 ================= */
      {
        id: 'netflix', kind: 'world', tag: '推荐系统', title: '百万美元的空格',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '2006 年 10 月，影片租赁公司 Netflix 公开了一亿多条评分：约 48 万用户给约 1.8 万部电影打的 1–5 星。悬赏 100 万美元：谁能把它自家推荐算法的预测误差降低 10%，奖金归谁。',
            '把评分排成一张表：行是用户，列是电影。每个人只看过极少的电影，表里约 99% 的格子是空的。推荐，就是猜空格。',
            '关键的想法：口味没那么多花样。喜剧还是科幻、轻松还是沉重……少数几个"口味方向"就能说明大部分评分。也就是说，评分表近似是**低秩**的：$R\\approx\\ck{\\sigma_1}\\vec u_1\\vec v_1^{\\mathsf T}+\\ci{\\sigma_2}\\vec u_2\\vec v_2^{\\mathsf T}$。用户在 $\\vec u$ 上的坐标是他的口味，电影在 $\\vec v$ 上的坐标是它的风格。',
            '右边是一张示意的小表（8 个用户 × 6 部电影）。点任意一格把它藏起来：程序只看其余的格子，反复"补上空格 → 做 SVD → 只留前 $k$ 层"，用前 $k$ 层去猜它。',
            '读数"轮流藏一格的平均误差"：每一格都轮流藏一次。$k=1$ 只看得出谁打分大方；$k=2$ 加上了"喜剧还是科幻"，误差小了一大截；$k$ 再大反而变差——层数一多，就开始迁就个别的格子（过拟合，第三章）。',
            '2009 年 9 月，"BellKor 的务实混沌"队伍把误差降低了 10.06%，赢得大奖（另一支队伍成绩相同，只是晚了约 20 分钟提交）。他们最核心的模型之一，就是这种只拟合已知格子的低秩"矩阵分解"。',
          ]);
          W.callout(text, { kind: 'key', title: '这里的线性代数', text: '评分表 ≈ 前几层秩一表之和。空格的值不是凭空猜的：它被"这个用户的口味坐标 × 这部电影的风格坐标"决定，而这两组坐标是从其余格子里读出来的。' });

          const m = RATE.length, n = RATE[0].length;
          let hid = [2, 3], k = 2;
          const loo = {};
          const looErr = kk => {
            if (loo[kk] == null) {
              let se = 0;
              for (let i = 0; i < m; i++) for (let jj = 0; jj < n; jj++) { const Lk = impute(RATE, maskOf(RATE, [[i, jj]]), kk); se += (Lk[i][jj] - RATE[i][jj]) ** 2; }
              loo[kk] = Math.sqrt(se / (m * n));
            }
            return loo[kk];
          };
          let base = 0;
          for (let i = 0; i < m; i++) for (let jj = 0; jj < n; jj++) { let s = 0; for (let a = 0; a < m; a++) if (a !== i) s += RATE[a][jj]; base += (s / (m - 1) - RATE[i][jj]) ** 2; }
          base = Math.sqrt(base / (m * n));
          let pred = 0;
          const lay = p => { const small = p.H < 260, lw = Math.min(64, p.W * 0.12), top = small ? 20 : 30, cw = (p.W - lw - 16) / n, ch = Math.min(36, (p.H - top - (small ? 4 : 14)) / m); return { lw, top, cw, ch, x0: lw + 8, small, fs: Math.min(11.5, ch - 2) }; };
          const F = W.figure(fig, { title: '藏起一格，用前 $k$ 层去猜（示意）', legend: [['gold', '已知评分'], ['violet', '猜出来的']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 340,
            draw(p) {
              const c = C(), G = lay(p);
              MOV.forEach((nm, jj) => p.labelPx(nm, G.x0 + (jj + 0.5) * G.cw, G.top - (G.small ? 9 : 12), { align: 'center', size: G.small ? 10 : 11.5, color: jj === hid[1] ? c.violet : c.ink2 }));
              for (let i = 0; i < m; i++) {
                p.labelPx(G.small ? '用户' + (i + 1) : '用户 ' + (i + 1), G.x0 - 8, G.top + (i + 0.5) * G.ch, { align: 'right', size: G.fs, color: i === hid[0] ? c.violet : c.ink2 });
                for (let jj = 0; jj < n; jj++) {
                  const X0 = G.x0 + jj * G.cw, Y0 = G.top + i * G.ch, isH = i === hid[0] && jj === hid[1];
                  if (isH) {
                    rr(p, X0 + 2, Y0 + 2, G.cw - 4, G.ch - 4, 5, Theme.a('violet', 0.22), c.violet, 1.6);
                    p.labelPx(pred.toFixed(1), X0 + G.cw / 2 - 8, Y0 + G.ch / 2, { align: 'center', size: Math.min(13.5, G.ch - 1), mono: true, color: c.violet, weight: '600' });
                    p.labelPx('实' + RATE[i][jj], X0 + G.cw - 6, Y0 + G.ch / 2, { align: 'right', size: Math.min(10, G.ch - 3), color: c.muted });
                  } else {
                    rr(p, X0 + 2, Y0 + 2, G.cw - 4, G.ch - 4, 5, Theme.a('gold', 0.05 + 0.09 * RATE[i][jj]), null);
                    if (G.ch < 20 || G.cw < 52) p.labelPx(String(RATE[i][jj]), X0 + G.cw / 2, Y0 + G.ch / 2, { align: 'center', size: G.fs, mono: true, color: c.gold });
                    else p.labelPx('★'.repeat(RATE[i][jj]), X0 + G.cw / 2, Y0 + G.ch / 2, { align: 'center', size: Math.min(11, G.cw / 6.2), color: c.gold });
                  }
                }
              }
            },
          });
          p.pointer({
            down: (x, y) => {
              const G = lay(p), px = p.X(x), py = p.Y(y);
              const jj = Math.floor((px - G.x0) / G.cw), i = Math.floor((py - G.top) / G.ch);
              if (i >= 0 && i < m && jj >= 0 && jj < n) { hid = [i, jj]; upd(); }
              return true;
            },
          });
          const sk = W.slider({ label: '只留前 $k$ 层', min: 1, max: 4, step: 1, value: k, fmt: v => v + ' 层', onInput: v => { k = Math.round(v); upd(); } });
          const rb = W.btn('随机藏一格', () => { hid = [U.randint(0, m - 1), U.randint(0, n - 1)]; upd(); }, { small: true, icon: 'refresh' });
          F.controls.append(sk, rb);
          F.setCaption('点任意一格把它藏起来。星星是已知的评分；紫色格子里是程序猜的分数，右边小字是被藏起来的真实评分。');
          const ro = W.readouts(fig);
          const rP = W.readout('藏起的格子：猜 / 实', { parent: ro, color: 'violet' });
          const rL = W.readout('轮流藏一格的平均误差', { parent: ro, color: 'accent' });
          const rB = W.readout('只用电影平均分猜', { parent: ro });
          function upd() {
            pred = impute(RATE, maskOf(RATE, [hid]), k)[hid[0]][hid[1]];
            rP.set(pred.toFixed(2) + ' / ' + RATE[hid[0]][hid[1]]);
            rL.set(looErr(k).toFixed(2) + ' 星');
            rB.set(base.toFixed(2) + ' 星');
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 应用：词与话题 ================= */
      {
        id: 'lsa', kind: 'world', tag: '语言学', title: '词与话题',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const dT = LA.svd(TD);
          // 让"话题平面"的方向好看一些：第一方向坐标之和为正，第二方向让图论标题（m1–m4）在正的一侧
          [0, 1].forEach(j => {
            const sgn = j === 0 ? Math.sign(dT.V.reduce((t, r) => t + r[0], 0)) : Math.sign(dT.V.slice(5).reduce((t, r) => t + r[1], 0));
            if (sgn < 0) { dT.U.forEach(r => { r[j] = -r[j]; }); dT.V.forEach(r => { r[j] = -r[j]; }); }
          });
          const rec = {};
          const recK = k => (rec[k] || (rec[k] = LA.lowRank(dT, k)));
          U.paras(text, [
            '搜"人机交互"，一篇讲"用户界面"的报告该不该出来？它可能一个查询词都不含。1990 年，迪尔韦斯特、杜迈斯、兰道尔等人发表"潜在语义分析"（LSA）：把"词 × 文档"的表做 SVD，只留前几层。',
            '他们的经典小例子是 9 篇技术报告的标题：c1–c5 讲人机交互，m1–m4 讲图论。数出在至少两个标题里出现过的 12 个词，就得到右边这张 12 × 9 的表——这是论文里的真实数据。',
            '只留前两层（$k=2$），原来是 0 的格子长出了数。"human"（人）和"user"（用户）在 9 个标题里从没同时出现，原表里这两行的相关系数是负的；只留两层以后，它变得接近 1。SVD 是从"它们身边的词"看出它们属于同一个话题。',
            '换到"话题平面"：每个词、每篇标题在前两个奇异方向上的坐标。两组标题各占一个方向，词跟着自己的话题走。点表格左边的词（或平面上的词），换一对来比较。',
          ]);
          W.reveal(text, { label: '看看九个标题', build(b) {
            const items = [
              ['c1', 'ABC 计算机应用的<em>人</em>机<em>界面</em>'], ['c2', '<em>用户</em>对<em>计算机系统响应时间</em>的意见<em>调查</em>'], ['c3', '<em>EPS</em> <em>用户界面</em>管理<em>系统</em>'],
              ['c4', '<em>EPS</em> 的<em>系统</em>与<em>人</em>-<em>系统</em>工程测试'], ['c5', '<em>用户</em>感知的<em>响应时间</em>与误差测量'], ['m1', '随机二叉<em>树</em>的生成'],
              ['m2', '<em>树</em>中路径的交<em>图</em>'], ['m3', '<em>图</em><em>子式</em>之四：<em>树</em>宽与良拟序'], ['m4', '<em>图</em><em>子式</em>综述'],
            ];
            b.appendChild(el('ul', { class: 'z3s-titles' }, items.map(([k, t]) => el('li', { html: '<b>' + k + '</b>' + t }))));
            U.paras(b, ['（原文是英文，这里是译文；加粗的是那 12 个词。）']);
          } });
          W.callout(text, { kind: 'key', title: '这里的线性代数', text: '词—文档表的前几个奇异方向是"话题"。只留前 $k$ 层，就是把每个词、每篇文档投影到一个 $k$ 维的话题空间里——同义词在原表里不相邻，在话题空间里却靠在一起。' });

          let k = 2, view = 'table', sel = [0, 3];
          const xs = TERMS.map((_, i) => [dT.S[0] * dT.U[i][0], dT.S[1] * dT.U[i][1]]), ds = DOCS.map((_, j) => [dT.S[0] * dT.V[j][0], dT.S[1] * dT.V[j][1]]);
          const lay = p => { const small = p.H < 260, lw = Math.min(124, p.W * 0.22), top = small ? 20 : 26, cw = (p.W - lw - 14) / 9, ch = small ? Math.min(26, (p.H - top - 22) / 4) : Math.min(26, (p.H - top - 8) / 12); return { lw, top, cw, ch, x0: lw + 6, small }; };
          const pv = p => { const all = xs.concat(ds), xm = Math.max(...all.map(q => Math.abs(q[0]))) * 1.15, ym = Math.max(...all.map(q => Math.abs(q[1]))) * 1.2; const sc = Math.min((p.W - 60) / (2 * xm), (p.H - 50) / (2 * ym)); return q => [p.W / 2 + q[0] * sc - xm * sc * 0.55 + 20, p.H / 2 - q[1] * sc]; };
          const F = W.figure(fig, { title: '12 个词 × 9 个标题（1990）', legend: [['gold', '原表 · 词'], ['violet', '前 $k$ 层 · 标题'], ['blue', '第一方向'], ['green', '第二方向']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 380,
            draw(p) {
              const c = C();
              if (view === 'table') {
                const G = lay(p), M = k >= 9 ? TD : recK(k);
                DOCS.forEach((dn, j) => p.labelPx(dn, G.x0 + (j + 0.5) * G.cw, G.top - 11, { align: 'center', size: G.small ? 10 : 11, mono: true, color: j < 5 ? c.ink2 : c.muted }));
                /** 一行：i 是词的序号，orig 时画原表（金），否则画前 k 层（紫） */
                const row = (Y0, i, orig, label, on) => {
                  const fs = Math.min(orig ? 12 : 10.5, G.ch - 2);
                  if (on) rr(p, 2, Y0 + 1, p.W - 4, G.ch - 2, 5, Theme.a('ink', 0.07), Theme.a('ink', 0.35));
                  p.labelPx(label, G.x0 - 8, Y0 + G.ch / 2, { align: 'right', size: Math.min(11.5, G.ch - 2), color: on ? c.ink : c.ink2, weight: on ? '600' : '500' });
                  DOCS.forEach((_, j) => {
                    const v = orig ? TD[i][j] : M[i][j], X0 = G.x0 + j * G.cw, colr = orig ? c.gold : c.violet;
                    if (v > 0.005) rr(p, X0 + 2, Y0 + 2, G.cw - 4, G.ch - 4, 4, Theme.a(orig ? 'gold' : 'violet', U.clamp(0.1 + 0.4 * v, 0.1, 0.75)), null);
                    else if (v < -0.005) rr(p, X0 + 2, Y0 + 2, G.cw - 4, G.ch - 4, 4, null, Theme.a('violet', 0.6), 1);
                    const s = orig ? (v ? String(v) : '·') : (Math.abs(v) < 0.005 ? '0' : v.toFixed(2).replace('-', '−'));
                    p.labelPx(s, X0 + G.cw / 2, Y0 + G.ch / 2, { align: 'center', size: fs, mono: true, color: orig && !v ? c.muted : colr });
                    if (!orig && TD[i][j] && G.ch >= 18) p.px(g => { g.fillStyle = c.gold; g.globalAlpha = 0.9; g.fillRect(X0 + 3, Y0 + 3, 4, 4); });
                  });
                };
                if (G.small) {
                  // 画布太矮（手机）：只画选中的两个词，原表一行、前 k 层一行
                  sel.forEach((i, t) => {
                    row(G.top + (2 * t) * G.ch, i, true, TERMS[i][0], true);
                    row(G.top + (2 * t + 1) * G.ch, i, k >= 9, k >= 9 ? '原表' : '前 ' + k + ' 层', false);
                  });
                  p.labelPx('到"话题平面"里点词，换一对', p.W / 2, G.top + 4 * G.ch + 10, { align: 'center', size: 10.5, color: c.muted });
                } else TERMS.forEach(([w, zh], i) => row(G.top + i * G.ch, i, k >= 9, w + (zh ? ' ' + zh : ''), sel.includes(i)));
              } else {
                const P = pv(p), o = P([0, 0]);
                p.px(g => {
                  g.lineWidth = 1.3; g.globalAlpha = 0.6;
                  g.strokeStyle = c.blue; g.beginPath(); g.moveTo(14, o[1]); g.lineTo(p.W - 14, o[1]); g.stroke();
                  g.strokeStyle = c.green; g.beginPath(); g.moveTo(o[0], 10); g.lineTo(o[0], p.H - 10); g.stroke();
                });
                p.labelPx('第一方向', p.W - 16, o[1] + 12, { align: 'right', size: 11, color: c.blue });
                p.labelPx('第二方向', o[0] + 8, 14, { size: 11, color: c.green });
                ds.forEach((q, j) => {
                  const [x, y] = P(q);
                  rr(p, x - 4, y - 4, 8, 8, 2, c.violet, null);
                  p.labelPx(DOCS[j], x + 7, y + 9, { size: 10.5, mono: true, color: c.violet });
                });
                xs.forEach((q, i) => {
                  const [x, y] = P(q), on = sel.includes(i);
                  p.px(g => { g.fillStyle = c.gold; g.globalAlpha = on ? 1 : 0.8; g.beginPath(); g.arc(x, y, on ? 4.5 : 3, 0, 2 * PI); g.fill(); });
                  p.labelPx(TERMS[i][0], x + 6, y - 8, { size: on ? 12 : 11, color: on ? c.ink : c.gold, weight: on ? '600' : '500', bg: on });
                });
              }
            },
          });
          const pick = i => { if (sel.includes(i)) return; sel = [sel[1], i]; upd(); };
          p.pointer({
            down: (x, y) => {
              const px = p.X(x), py = p.Y(y);
              if (view === 'table') {
                const G = lay(p), i = Math.floor((py - G.top) / G.ch);
                if (!G.small && i >= 0 && i < TERMS.length) pick(i);
              } else {
                const P = pv(p); let best = -1, bd = 22;
                xs.forEach((q, i) => { const [qx, qy] = P(q), dd = Math.hypot(qx - px, qy - py); if (dd < bd) { bd = dd; best = i; } });
                if (best >= 0) pick(best);
              }
              return true;
            },
          });
          const sv2 = W.seg([{ label: '词—文档表', value: 'table' }, { label: '话题平面', value: 'plane' }], { value: view, onChange: v => { view = v; upd(); } });
          const sk = W.slider({ label: '只留前 $k$ 层', min: 1, max: 9, step: 1, value: k, fmt: v => (v >= 9 ? '9 层（原表）' : v + ' 层'), onInput: v => { k = Math.round(v); upd(); } });
          F.controls.append(sv2, sk);
          F.setCaption('格子左上角的金色小方块表示原表里这一格不是 0。"话题平面"用的是前两个奇异方向，与 $k$ 无关。');
          const ro = W.readouts(fig);
          const rW = W.readout('比较的两个词', { parent: ro });
          const r0 = W.readout('原表里的相关系数', { parent: ro, color: 'gold' });
          const rk = W.readout('前 $k$ 层的相关系数', { parent: ro, color: 'violet' });
          function upd() {
            const M = k >= 9 ? TD : recK(k);
            rW.set(TERMS[sel[0]][0] + ' · ' + TERMS[sel[1]][0]);
            r0.set(f2(pearson(TD[sel[0]], TD[sel[1]])));
            rk.set(f2(pearson(M[sel[0]], M[sel[1]])));
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 应用：两个蛋白质有多像 ================= */
      {
        id: 'kabsch', kind: 'world', tag: '结构生物学', title: '两个蛋白质有多像',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '蛋白质折成什么形状，决定它能做什么。比较两个结构——同一个蛋白质的两次测定，或者两个相近的蛋白质——标准的做法是：把一个平移、旋转到和另一个最贴合，再量对应原子之间剩下的平均距离，叫**均方根偏差**（RMSD）。',
            '平移简单：把两组原子的中心对齐。旋转却有无穷多种转法。1976 年，卡布施在《晶体学报》上发表了求最优旋转的方法；今天通常这样算：',
          ]);
          W.keybox(text, { title: '卡布施算法', tex: 'H=\\sum_i\\cx{\\vec p_i}\\,\\vec q_i^{\\mathsf T}=U\\Sigma V^{\\mathsf T},\\qquad R=V\\,U^{\\mathsf T}', note: '$\\vec p_i$、$\\vec q_i$ 是两组对应原子（先各自减去中心）。若 $\\det(VU^{\\mathsf T})=-1$，把 $U$ 的最后一列变号再乘，保证 $R$ 是旋转而不是镜像。蛋白质在三维里，$H$ 是 $3\\times3$ 的。' });
          U.paras(text, [
            '为什么是它？最贴合，就是让对应点的内积之和 $\\sum\\vec q_i\\cdot(R\\vec p_i)$ 尽量大（第一章：内积越大，方向越像）。可以证明，最好的旋转由 $H$ 的两组奇异向量拼成。',
            '右图是二维的示意：8 个"原子"连成的一段链。先自己拖"转角"，让 RMSD 尽量小；再点"卡布施"，一步算出最好的转角。下方的曲线是 RMSD 随转角的变化。',
            '换成"镜像分子"：它和原来的分子像左手和右手，只靠旋转贴不上。SVD 会"建议"翻个面（$\\det(VU^{\\mathsf T})=-1$）——可真实的分子不能翻面，所以要强制 $\\det R=+1$。生物体里的蛋白质几乎全由"左手型"氨基酸组成，这种手性在结构比较里不能弄错。',
          ]);
          W.callout(text, { kind: 'key', title: '这里的线性代数', text: '旋转不改变长度（第四章），所以只剩"转多少"一件事要找；$2\\times2$（三维时 $3\\times3$）矩阵 $H$ 的 SVD 一步给出答案。第八章把基因散点对到地图上的"普氏旋转"，就是它的二维版本，再加一个缩放。' });

          const P0 = [[-2.3, -0.5], [-1.6, 0.35], [-0.8, -0.15], [-0.1, 0.75], [0.7, 0.35], [1.3, 1.15], [2.0, 0.55], [2.35, -0.45]];
          const mx = P0.reduce((s, q) => s + q[0], 0) / P0.length, my = P0.reduce((s, q) => s + q[1], 0) / P0.length;
          const P = P0.map(q => [q[0] - mx, q[1] - my]);
          const R = LA.rng(1976), TH = 128 * D2R, Rt = rot(TH);
          const Q1 = P.map(q => { const r = mv2(Rt, q); return [r[0] + 0.14 * LA.gauss(R), r[1] + 0.14 * LA.gauss(R)]; });
          const Q2 = P.map(q => { const r = mv2(Rt, [q[0], -q[1]]); return [r[0] + 0.14 * LA.gauss(R), r[1] + 0.14 * LA.gauss(R)]; });
          let mol = 0, phi = 0, tw = null, best = null;
          const Q = () => (mol ? Q2 : Q1);
          const rmsd = Rm => Math.sqrt(P.reduce((t, q, i) => { const r = mv2(Rm, q), qq = Q()[i]; return t + (r[0] - qq[0]) ** 2 + (r[1] - qq[1]) ** 2; }, 0) / P.length);
          function kabsch() {
            const H = [[0, 0], [0, 0]];
            P.forEach((q, i) => { const t = Q()[i]; H[0][0] += q[0] * t[0]; H[0][1] += q[0] * t[1]; H[1][0] += q[1] * t[0]; H[1][1] += q[1] * t[1]; });
            const s = LA.svd2(H), Ut = tr2(s.U), Rr = mm2(s.V, Ut), dd = det2(Rr);
            const Rot = dd < 0 ? mm2(mm2(s.V, diag(1, -1)), Ut) : Rr;
            return { phi: Math.atan2(Rot[1][0], Rot[0][0]), det: dd, rmsd: rmsd(Rot), rmsdMirror: rmsd(Rr) };
          }
          const F = W.figure(fig, { title: '把一条链转过去，贴住另一条（示意）', legend: [['gold', '要转的结构'], ['ink', '参照结构'], ['accent', '对应原子的偏差']] });
          const p = new Plot(F.body, plane({
            xmin: -3.1, xmax: 3.1, ymin: -3.2, ymax: 2.6, grid: false, axes: false, height: 400,
            draw(p) {
              const c = C(), Rm = rot(phi), Pm = P.map(q => mv2(Rm, q)), Qq = Q();
              p.path(Qq, { color: c.ink2, width: 2, alpha: 0.75 });
              Qq.forEach(q => p.dot(q[0], q[1], { color: c.ink2, r: 4.5, glow: false }));
              Pm.forEach((q, i) => p.seg(q[0], q[1], Qq[i][0], Qq[i][1], { color: c.accent, width: 1.5, alpha: 0.85 }));
              p.path(Pm, { color: c.gold, width: 2.4 });
              Pm.forEach((q, i) => p.dot(q[0], q[1], { color: c.gold, r: i === 0 ? 5.5 : 4 }));
              p.label('N 端', Pm[0][0], Pm[0][1], { dx: 10, dy: -10, size: 11, color: c.gold, bg: true });
              /* 下方：RMSD 随转角的曲线 */
              const y1 = p.H - 12, h = Math.min(58, p.H * 0.18), x0 = 36, x1 = p.W - 16;
              const pts = [];
              let mxv = 0;
              for (let a = -180; a <= 180; a += 3) { const v = rmsd(rot(a * D2R)); pts.push([a, v]); mxv = Math.max(mxv, v); }
              p.px(g => {
                g.strokeStyle = Theme.a('ink2', 0.4); g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x1, y1); g.stroke();
                g.strokeStyle = c.accent; g.lineWidth = 1.6; g.globalAlpha = 0.9; g.beginPath();
                pts.forEach(([a, v], i) => { const X = x0 + (x1 - x0) * (a + 180) / 360, Y = y1 - h * v / mxv; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); });
                g.stroke();
                const X = x0 + (x1 - x0) * (wrap(phi) / D2R + 180) / 360, Y = y1 - h * rmsd(rot(phi)) / mxv;
                g.globalAlpha = 1; g.fillStyle = c.gold; g.beginPath(); g.arc(X, Y, 4.5, 0, 2 * PI); g.fill();
              });
              p.labelPx('RMSD', 8, y1 - h + 6, { size: 10.5, color: c.accent });
              [-180, 0, 180].forEach(a => p.labelPx(a + '°', x0 + (x1 - x0) * (a + 180) / 360, y1 - 7, { align: 'center', size: 10, color: c.muted }));
            },
          }));
          function stop() { if (tw) { tw.stop(); tw = null; } }
          const sl = W.slider({ label: '转角', min: -180, max: 180, step: 0.5, value: 0, fmt: v => LA.fmt(v, 1) + '°', onInput: v => { stop(); phi = v * D2R; upd(); } });
          const kb = W.btn('卡布施', () => {
            stop(); best = kabsch();
            const from = phi, d = wrap(best.phi - from);
            tw = U.tween(900, e => { phi = from + d * e; sl.value = wrap(phi) / D2R; upd(); }, () => { tw = null; phi = best.phi; sl.value = phi / D2R; upd(); });
            upd();
          }, { small: true, icon: 'eye' });
          const sm = W.seg([{ label: '同一个分子', value: 0 }, { label: '镜像分子', value: 1 }], { value: 0, onChange: v => { stop(); mol = v; best = null; upd(); } });
          F.controls.append(sl, kb, sm);
          F.setCaption('示意数据：参照结构 = 原结构转 128° 再加一点随机偏差（单位当作 Å）。两组点的中心已经对齐。');
          const ro = W.readouts(fig);
          const rR = W.readout('现在的 RMSD', { parent: ro, color: 'accent' });
          const rB = W.readout('卡布施：转角 / RMSD', { parent: ro, color: 'gold' });
          const rD = W.readout('$\\det(VU^{\\mathsf T})$', { parent: ro });
          function upd() {
            rR.set(f2(rmsd(rot(phi))) + ' Å');
            if (best) {
              rB.set(LA.fmt(best.phi / D2R, 1) + '° / ' + f2(best.rmsd) + ' Å');
              rD.set(best.det < 0 ? '−1：建议翻面（若允许，RMSD ' + f2(best.rmsdMirror) + '）' : '+1');
            } else { rB.set('点"卡布施"'); rD.set('—'); }
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 趣题：看椭圆猜奇异值 ================= */
      {
        id: 'guesssigma', kind: 'puzzle', title: '看椭圆猜奇异值',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '右图是某个矩阵 $A$ 把单位圆（金色虚线）变成的椭圆，网格每格是 1。矩阵先不告诉你。',
            '估计两个奇异值：拖两个滑块，画出你猜的椭圆（白色虚线，已经替你沿着椭圆的轴摆好）。猜好了，点"揭晓"。',
            '再想一想：**不算奇异值，只看矩阵的四个数，能直接算出 $\\sigma_1\\sigma_2$ 吗？**揭晓时对照一下右下的两个读数。一共三道。',
          ]);
          const ROUNDS = [[[1.8, 0.9], [0.6, 1.2]], [[2.2, -0.4], [1.0, 0.3]], [[0.5, 1.9], [1.4, 0.2]]];
          let ri = 0, A = ROUNDS[0], sv = svdN(A), g1 = 1.5, g2 = 1.0, revealed = false, told = false;
          const errs = [];
          const F = W.figure(fig, { title: '第 1 / 3 题', legend: [['gold', '单位圆'], ['violet', '$A$ 的像'], ['blue', '$\\sigma_1\\vec u_1$'], ['green', '$\\sigma_2\\vec u_2$']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, plane({
            xmin: -3.2, xmax: 3.2, ymin: -2.5, ymax: 2.5, height: 400, ticks: true,
            draw(p) {
              const c = C();
              p.path(circ(I2), { close: true, color: c.gold, width: 1.3, dash: [5, 5], alpha: 0.75 });
              p.path(circ(A), { close: true, color: c.violet, width: 2.6, fill: Theme.a('violet', 0.08) });
              drawF(p, revealed ? A : I2, { alpha: revealed ? 1 : 0 });
              const G = mm2(fromCols(sv.u1, sv.u2), diag(g1, g2));
              p.path(circ(G), { close: true, color: c.ink, width: 1.6, dash: [7, 5], alpha: 0.85 });
              if (revealed) {
                const s1 = LA.scale(sv.u1, sv.S[0]), s2 = LA.scale(sv.u2, sv.S[1]);
                p.vec(0, 0, s1[0], s1[1], { color: c.blue, width: 3, head: 12 });
                p.vec(0, 0, s2[0], s2[1], { color: c.green, width: 3, head: 12 });
                tipLabel(p, 'g1', '\\ck{\\sigma_1=' + f2(sv.S[0]) + '}', s1, { off: 26, bg: true, size: 14 });
                tipLabel(p, 'g2', '\\ci{\\sigma_2=' + f2(sv.S[1]) + '}', s2, { off: 26, bg: true, size: 14 });
                p.texPx('A', 'A=' + texA(A, 1), 12, 12, { ax: 0, ay: 0, size: 15, bg: true });
              }
            },
          }));
          const s1 = W.slider({ label: '猜 $\\sigma_1$', min: 0, max: 3.5, step: 0.05, value: g1, color: 'blue', onInput: v => { g1 = v; if (g2 > g1) { g2 = g1; s2.value = g2; } upd(); } });
          const s2 = W.slider({ label: '猜 $\\sigma_2$', min: 0, max: 3.5, step: 0.05, value: g2, color: 'green', onInput: v => { g2 = v; if (g2 > g1) { g1 = g2; s1.value = g1; } upd(); } });
          const btn = W.btn('揭晓', () => {
            if (!revealed) {
              revealed = true;
              errs[ri] = (Math.abs(g1 - sv.S[0]) / sv.S[0] + Math.abs(g2 - sv.S[1]) / sv.S[1]) / 2;
              btn.setLabel(ri < ROUNDS.length - 1 ? '下一题' : '再来一轮', 'right');
              if (!told) {
                told = true;
                const box = W.callout(null, { kind: 'think', title: '两个奇异值之积 = |det A|', text: [
                  '单位圆的面积是 $\\pi$。三步里，两次旋转不改变面积，$\\Sigma$ 把面积放大 $\\sigma_1\\sigma_2$ 倍——所以椭圆的面积是 $\\pi\\sigma_1\\sigma_2$。',
                  '卷一第五章说过：面积放大的倍数就是 $|\\det A|=|ad-bc|$。于是 $\\sigma_1\\sigma_2=|\\det A|$，只看矩阵的四个数就能算出来；可单独的 $\\sigma_1$、$\\sigma_2$ 就得解 $A^{\\mathsf T}A$ 的特征值了。',
                  '第三题的 $\\det A$ 是负的：看小字母 F——平面翻了面，$U$ 是一个反射。奇异值永远不是负数，翻面的事交给 $U$。',
                ] });
                if (!ctx.more([box])) text.appendChild(box);
              }
            } else {
              ri = (ri + 1) % ROUNDS.length; A = ROUNDS[ri]; sv = svdN(A); revealed = false;
              g1 = 1.5; g2 = 1.0; s1.value = g1; s2.value = g2; btn.setLabel('揭晓', 'eye');
            }
            upd();
          }, { small: true, icon: 'eye' });
          F.controls.append(s1, s2, btn);
          F.setCaption('白色虚线是你猜的椭圆。网格每格 1，可以数格子。');
          const ro = W.readouts(fig);
          const rG = W.readout('你猜的 $\\sigma_1\\sigma_2$', { parent: ro });
          const rT = W.readout('真的 $\\sigma_1,\\ \\sigma_2$', { parent: ro, color: 'blue' });
          const rD = W.readout('$|\\det A|=|ad-bc|$', { parent: ro, color: 'violet' });
          const rE = W.readout('你的误差', { parent: ro, color: 'accent' });
          function upd() {
            head.innerHTML = '第 ' + (ri + 1) + ' / ' + ROUNDS.length + ' 题';
            rG.set(f2(g1 * g2));
            rT.set(revealed ? f2(sv.S[0]) + ', ' + f2(sv.S[1]) : '?');
            rD.set(revealed ? f2(Math.abs(det2(A))) + (det2(A) < 0 ? '（det < 0）' : '') : '?');
            rE.set(revealed ? pct(errs[ri], 0) : '—');
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 高观点：伪逆 ================= */
      {
        id: 'pinv', kind: 'deep', title: '伪逆：倒着走三步',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '第三章：方程比未知数多、没有解时，用法方程 $A^{\\mathsf T}A\\hat x=A^{\\mathsf T}\\vec b$ 求最小二乘解。可如果 $A$ 的列线性相关，$A^{\\mathsf T}A$ 不可逆，最小二乘解有无穷多个——选哪一个？就算可逆，$\\sigma$ 很小时，$\\vec b$ 的一点误差也会被放大成巨大的误差（卷一第七章）。' });
          U.paras(text, [
            'SVD 给出一个统一的答案。$A$ 可逆时，$A^{-1}=V\\Sigma^{-1}U^{\\mathsf T}$：三步倒着走，每一步都倒过来。**伪逆**只改一处：$\\Sigma^+$ 把不是 0 的 $\\sigma$ 取倒数，是 0 的仍然是 0。',
          ]);
          W.keybox(text, { title: '伪逆', tex: 'A^+=V\\,\\Sigma^+\\,U^{\\mathsf T},\\qquad \\Sigma^+=\\begin{bmatrix}\\ck{1/\\sigma_1}&0\\\\0&\\ci{1/\\sigma_2\\ \\text{或}\\ 0}\\end{bmatrix}', note: '$\\hat x=A^+\\vec b$：$A\\hat x$ 是离 $\\vec b$ 最近的点（最小二乘），而且在所有这样的解里 $\\hat x$ 最短。' });
          U.paras(text, [
            '三步的意思：$U^{\\mathsf T}$ 读出 $\\vec b$ 在 $\\vec u_1$、$\\vec u_2$ 方向上的坐标；$\\Sigma^+$ 除以 $\\sigma$——$\\sigma=0$ 的方向 $A$ 根本到不了，那个坐标直接丢掉，这正是把 $\\vec b$ 投影到列空间（第二章）；$V$ 再转回输入的平面。',
            '右图左边是输入平面，右边是输出平面，拖金色的 $\\cx{\\vec b}$。把 $\\sigma_2$ 滑到 0：左边紫色虚线上的每个点都是最小二乘解（它们都被送到同一个投影），$\\cb{\\hat x}$ 是其中离原点最近的一个——垂足。',
            '再把 $\\sigma_2$ 调得很小但不是 0，切到"直接求逆"：$1/\\sigma_2$ 很大，$\\vec b$ 稍微一动，$\\vec x$ 就跑得很远。实际的软件把小于某个门槛的 $\\sigma$ 当作 0；这里的门槛是 0.1。',
            '1920 年，穆尔在美国数学会的会议上提出这种"广义的逆"；1955 年，彭罗斯（2020 年诺贝尔物理学奖得主）独立地重新发现它，并用四个等式把它刻画清楚。所以它叫穆尔—彭罗斯伪逆。',
          ]);

          const S1 = 1.6, ALPHA = 58 * D2R, BETA = 18 * D2R, TOL = 0.1;
          const Um = rot(ALPHA), Vm = rot(BETA), u1 = col(Um, 0), u2 = col(Um, 1), v1 = col(Vm, 0), v2 = col(Vm, 1);
          let s2 = 0.6, mode = 'pinv', b = [1.9, 0.45];
          const OL = [-3.3, 0], OR = [3.3, 0];
          const Lp = q => [OL[0] + q[0], OL[1] + q[1]], Rp = q => [OR[0] + q[0], OR[1] + q[1]];
          const solve = () => {
            const c1 = LA.dot(u1, b), c2 = LA.dot(u2, b);
            let y2 = null;
            if (mode === 'pinv') y2 = s2 > TOL ? c2 / s2 : 0;
            else y2 = s2 > 1e-9 ? c2 / s2 : null;
            if (y2 == null) return null;
            const y1 = c1 / S1, x = LA.add(LA.scale(v1, y1), LA.scale(v2, y2));
            const Ax = LA.add(LA.scale(u1, S1 * y1), LA.scale(u2, s2 * y2));
            return { x, Ax, e: LA.sub(b, Ax), drop: mode === 'pinv' && s2 <= TOL };
          };
          const F = W.figure(fig, { title: '$\\hat x=A^+\\vec b$：从输出倒推输入', legend: [['gold', '$\\vec b$'], ['violet', '$\\hat x$ 与 $A\\hat x$'], ['accent', '误差 $\\vec e$'], ['blue', '第一方向'], ['green', '第二方向']] });
          const p = new Plot(F.body, plane({
            xmin: -6.6, xmax: 6.6, ymin: -2.9, ymax: 3.1, grid: false, axes: false, height: 360,
            draw(p) {
              const c = C(), S = solve(), M = mm2(mm2(Um, diag(S1, s2)), tr2(Vm));
              const clip = (x0, x1, fn) => p.px(g => { g.beginPath(); g.rect(p.X(x0), 0, p.X(x1) - p.X(x0), p.H); g.clip(); fn(); });
              p.seg(0, -9, 0, 9, { color: c.ink2, width: 1, alpha: 0.35, glow: false });
              /* 左：输入平面 */
              clip(-6.6, 0, () => {
                for (let k = -3; k <= 3; k++) { p.seg(OL[0] + k, -3, OL[0] + k, 3.2, { color: c.ink2, width: 1, alpha: 0.12, glow: false }); p.seg(OL[0] - 3.3, k, OL[0] + 3.3, k, { color: c.ink2, width: 1, alpha: 0.12, glow: false }); }
                p.seg(...Lp(LA.scale(v1, -6)), ...Lp(LA.scale(v1, 6)), { color: c.blue, width: 1.2, dash: [6, 6], alpha: 0.6, glow: false });
                p.seg(...Lp(LA.scale(v2, -6)), ...Lp(LA.scale(v2, 6)), { color: c.green, width: 1.2, dash: [6, 6], alpha: 0.6, glow: false });
                p.path(circ(I2).map(Lp), { color: c.gold, width: 1.2, alpha: 0.5 });
                if (S) {
                  if (S.drop) {
                    p.seg(...Lp(LA.add(S.x, LA.scale(v2, -6))), ...Lp(LA.add(S.x, LA.scale(v2, 6))), { color: c.violet, width: 1.8, dash: [7, 5], alpha: 0.85 });
                    corner(p, LA.scale(v1, Math.sign(LA.dot(S.x, v1)) || 1), v2, 0.18, { at: Lp(S.x), alpha: 0.8 });
                    // 把 x̂ 摆在"所有解"那条线上：-v1 方向的角
                  }
                  p.vec(OL[0], OL[1], S.x[0], S.x[1], { color: c.violet, width: 3, head: 12 });
                  p.dot(OL[0], OL[1], { color: c.ink, r: 3 });
                  tipLabel(p, 'xh', mode === 'pinv' ? '\\cb{\\hat x=A^+\\vec b}' : '\\cb{A^{-1}\\vec b}', S.x, { at: OL, off: 22, size: 14, bg: true });
                } else p.labelPx('σ₂ = 0：A⁻¹ 不存在', p.X(OL[0]), p.Y(0.4), { align: 'center', size: 13, color: c.accent, bg: true });
              });
              p.labelPx('输入平面（x）', p.X(OL[0]), 14, { align: 'center', size: 12, color: c.ink2 });
              /* 右：输出平面 */
              clip(0, 6.6, () => {
                for (let k = -3; k <= 3; k++) { p.seg(OR[0] + k, -3, OR[0] + k, 3.2, { color: c.ink2, width: 1, alpha: 0.12, glow: false }); p.seg(OR[0] - 3.3, k, OR[0] + 3.3, k, { color: c.ink2, width: 1, alpha: 0.12, glow: false }); }
                p.seg(...Rp(LA.scale(u1, -6)), ...Rp(LA.scale(u1, 6)), { color: c.blue, width: 1.4, dash: [6, 6], alpha: 0.7, glow: false });
                p.seg(...Rp(LA.scale(u2, -6)), ...Rp(LA.scale(u2, 6)), { color: c.green, width: 1.2, dash: [6, 6], alpha: 0.25 + 0.5 * Math.min(1, s2), glow: false });
                p.path(circ(M).map(Rp), { close: true, color: c.violet, width: 1.6, fill: Theme.a('violet', 0.08), alpha: 0.75 });
                if (S) {
                  if (len(S.e) > 0.02) { p.seg(...Rp(S.Ax), ...Rp(b), { color: c.accent, width: 2.2 }); corner(p, u1, LA.scale(u2, Math.sign(LA.dot(S.e, u2)) || 1), 0.16, { at: Rp(S.Ax) }); }
                  p.vec(OR[0], OR[1], S.Ax[0], S.Ax[1], { color: c.violet, width: 2.6, head: 11 });
                  tipLabel(p, 'Ax', '\\cb{A\\hat x}', S.Ax, { at: OR, off: 16, size: 13 });
                }
                p.vec(OR[0], OR[1], b[0], b[1], { color: c.gold, width: 2.6, head: 11 });
                p.dot(OR[0], OR[1], { color: c.ink, r: 3 });
                tipLabel(p, 'b', '\\cx{\\vec b}', b, { at: OR, off: 16, size: 14 });
              });
              p.labelPx('输出平面（b）', p.X(OR[0]), 14, { align: 'center', size: 12, color: c.ink2 });
            },
          }));
          p.handle({ get: () => Rp(b), set: (x, y) => { b = [U.clamp(x - OR[0], -2.9, 2.9), U.clamp(y - OR[1], -2.6, 2.8)]; upd(); }, color: 'gold' });
          const ss = W.slider({ label: '$\\sigma_2$', min: 0, max: 1, step: 0.01, value: s2, color: 'green', onInput: v => { s2 = v; upd(); } });
          const sm = W.seg([{ label: '伪逆 $A^+$', value: 'pinv' }, { label: '直接求逆 $A^{-1}$', value: 'inv' }], { value: mode, onChange: v => { mode = v; upd(); } });
          F.controls.append(ss, sm);
          F.setCaption('$A=U\\Sigma V^{\\mathsf T}$，$\\sigma_1=1.6$ 固定。紫色椭圆是 $A$ 把单位圆变成的样子；$\\sigma_2\\to0$ 时它压成蓝色的直线（列空间）。');
          const ro = W.readouts(fig);
          const rX = W.readout('$|\\hat x|$', { parent: ro, color: 'violet' });
          const rE = W.readout('误差 $|\\vec e|$', { parent: ro, color: 'accent' });
          const rS = W.readout('$\\Sigma^+$ 的第二个数', { parent: ro, color: 'green' });
          function upd() {
            const S = solve();
            rX.set(S ? f2(len(S.x)) : '不存在');
            rE.set(S ? f2(len(S.e)) : '—');
            rS.set(mode === 'pinv' ? (s2 > TOL ? '1/σ₂ = ' + f2(1 / s2) : '0（丢掉）') : (s2 > 1e-9 ? '1/σ₂ = ' + f2(1 / s2) : '∞'));
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 挑战：奇异值分解练习 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '奇异值分解练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：读椭圆、三步的次序、面积与翻面、只留一层、$A^{\\mathsf T}A$、对称正定。',
            '每道题第一次就答对记一分：6 分 ✦✦✦，4–5 分 ✦✦，其余 ✦。',
          ]);
          const Q1 = mm2(mm2(rot(30 * D2R), diag(3, 1)), rot(-50 * D2R)), sQ1 = svdN(Q1);
          const Q3 = mm2(mm2(rot(20 * D2R), mm2(FLIPM(), diag(4, 0.5))), rot(-35 * D2R)), sQ3 = svdN(Q3);
          function FLIPM() { return [[1, 0], [0, -1]]; }
          const SPD = [[2, 1], [1, 2]], sSPD = svdN(SPD);
          const bars = (p, vals, labs, hl, colr) => {
            const c = C(), mx = Math.max(...vals), w = (p.W - 80) / vals.length, base = p.H - 40;
            vals.forEach((v, i) => {
              const h = (p.H - 90) * v / mx, X0 = 50 + i * w;
              rr(p, X0 + w * 0.2, base - h, w * 0.6, h, 4, Theme.a(colr[i] || 'ink2', hl && hl.includes(i) ? 0.75 : 0.3), C()[colr[i]] || c.ink2, 1.2);
              p.labelPx(labs[i], X0 + w / 2, base + 14, { align: 'center', size: 12, color: c.ink2 });
              p.labelPx(String(v), X0 + w / 2, base - h - 10, { align: 'center', size: 12, mono: true, color: c.ink });
            });
          };
          const QS = [
            { kind: 'num', title: '读椭圆', q: '右图是 $A$ 把单位圆变成的椭圆（每格 1）。最大的奇异值 $\\sigma_1=$', ans: 3, tol: 0.2,
              hint: '从原点量到椭圆上最远的一点。', ansTex: '\\sigma_1=3',
              sol: '最长的半轴从原点伸到约 $(2.6,\\,1.5)$，长 $\\sqrt{2.6^2+1.5^2}\\approx3$。这个 $A$ 是"转 $-50^\\circ$、拉成 $3$ 和 $1$、再转 $30^\\circ$"。',
              view: [-3.4, 3.4, -2.3, 2.3], equal: true, ticks: true,
              draw(p, rev) {
                const c = C();
                p.path(circ(I2), { close: true, color: c.gold, width: 1.2, dash: [5, 5], alpha: 0.7 });
                p.path(circ(Q1), { close: true, color: c.violet, width: 2.6, fill: Theme.a('violet', 0.08) });
                if (rev) { const s1 = LA.scale(sQ1.u1, sQ1.S[0]); p.vec(0, 0, s1[0], s1[1], { color: c.blue, width: 3, head: 12 }); tipLabel(p, 'qa', '\\ck{\\sigma_1=3}', s1, { off: 24, bg: true }); }
              } },
            { kind: 'mc', title: '三步的次序', q: '$A\\vec x=U\\Sigma V^{\\mathsf T}\\vec x$。最先作用在 $\\vec x$ 上的是？',
              options: ['$V^{\\mathsf T}$：把 $\\vec v_1,\\vec v_2$ 转到坐标轴上', '$\\Sigma$：沿坐标轴拉伸', '$U$：转到椭圆的轴上', '三步可以任意交换次序'], answer: 0,
              explain: '离 $\\vec x$ 最近的先做：先 $V^{\\mathsf T}$，再 $\\Sigma$，最后 $U$。矩阵乘法一般不能交换次序（卷一第四章）。',
              view: [-3.4, 3.4, -2.3, 2.3], equal: true,
              draw(p, rev) {
                const c = C(), sv = sQ1, M = rev ? staged(sv, 1) : I2;
                warpGrid(p, M, { alpha: 0.4 });
                p.path(circ(M), { close: true, color: c.violet, width: 2, alpha: 0.8 });
                drawF(p, M);
                const a1 = mv2(M, sv.v1), a2 = mv2(M, sv.v2);
                p.vec(0, 0, a1[0], a1[1], { color: c.blue, width: 3, head: 11 });
                p.vec(0, 0, a2[0], a2[1], { color: c.green, width: 3, head: 11 });
                p.labelPx(rev ? '先做 Vᵀ：v₁、v₂ 转到坐标轴上' : '单位圆上的 v₁（蓝）、v₂（绿）', p.W / 2, p.H - 16, { align: 'center', size: 12.5, color: c.ink, bg: true });
              } },
            { kind: 'num', title: '面积与翻面', q: '$\\sigma_1=4$，$\\sigma_2=0.5$，而且 $A$ 会把平面翻个面。$\\det A=$', ans: -2, tol: 1e-6,
              hint: '面积放大 $\\sigma_1\\sigma_2$ 倍；翻面时行列式取负号。', ansTex: '\\det A=-\\sigma_1\\sigma_2=-2',
              sol: '两次旋转不改面积，$\\Sigma$ 把面积放大 $4\\times0.5=2$ 倍；翻了面，行列式是负的：$\\det A=-2$。看右图的 F，它被翻了过去。',
              view: [-4.6, 4.6, -2.6, 2.6], equal: true,
              draw(p, rev) {
                const c = C();
                p.path(circ(I2), { close: true, color: c.gold, width: 1.2, dash: [5, 5], alpha: 0.7 });
                p.path(circ(Q3), { close: true, color: rev ? c.accent : c.violet, width: 2.4, fill: Theme.a(rev ? 'accent' : 'violet', 0.1) });
                drawF(p, I2, { alpha: 0.35 });
                if (rev) drawF(p, Q3);
                p.labelPx(rev ? '面积 = π × 4 × 0.5 = 2π；F 翻了面' : '半轴长 4 和 0.5', p.W / 2, p.H - 16, { align: 'center', size: 12.5, color: c.ink, bg: true });
              } },
            { kind: 'num', title: '只留一层', q: '$A=\\ck{6}\\,\\vec u_1\\vec v_1^{\\mathsf T}+\\ci{2}\\,\\vec u_2\\vec v_2^{\\mathsf T}+1\\cdot\\vec u_3\\vec v_3^{\\mathsf T}$。只留第一层，保留了全部"能量"的百分之几？（填数，比如 50）', ans: 3600 / 41, tol: 0.6,
              hint: '能量是 $\\sigma^2$：$36$ 占 $36+4+1$ 的多少？', ansTex: '\\tfrac{36}{41}\\approx87.8\\%',
              sol: '各层的能量是 $\\sigma^2=36,\\ 4,\\ 1$，共 $41$。第一层占 $\\tfrac{36}{41}\\approx87.8\\%$。注意不是 $\\tfrac69$：能量按平方算。',
              view: [0, 1, 0, 1],
              draw(p, rev) { bars(p, [36, 4, 1], ['σ₁² = 6²', 'σ₂² = 2²', 'σ₃² = 1²'], rev ? [0] : null, ['blue', 'green', 'ink2']); if (rev) p.labelPx('36 / 41 ≈ 87.8%', p.W - 20, 24, { align: 'right', size: 13, color: C().blue, bg: true }); } },
            { kind: 'num', title: '$A^{\\mathsf T}A$', q: '$A^{\\mathsf T}A$ 的两个特征值是 $16$ 和 $9$。$A$ 较小的那个奇异值 $\\sigma_2=$', ans: 3, tol: 1e-6,
              hint: '$A^{\\mathsf T}A=V\\Sigma^2V^{\\mathsf T}$：它的特征值是 $\\sigma^2$。', ansTex: '\\sigma_2=\\sqrt9=3',
              sol: '$A^{\\mathsf T}A$ 的特征值是 $\\sigma_1^2=16$、$\\sigma_2^2=9$，所以 $\\sigma_1=4$，$\\sigma_2=3$。',
              view: [0, 1, 0, 1],
              draw(p, rev) { bars(p, rev ? [16, 9, 4, 3] : [16, 9], rev ? ['λ₁', 'λ₂', 'σ₁ = √16', 'σ₂ = √9'] : ['λ₁', 'λ₂'], rev ? [3] : null, rev ? ['ink2', 'ink2', 'blue', 'green'] : ['ink2', 'ink2']); } },
            { kind: 'mc', title: '对称正定', q: '$\\begin{bmatrix}2&1\\\\1&2\\end{bmatrix}$ 的两个奇异值是？', options: ['$3$ 和 $1$', '$9$ 和 $1$', '$\\sqrt3$ 和 $1$', '$2$ 和 $2$'], answer: 0,
              explain: '它对称，特征值 $3$、$1$ 都是正的（特征向量 $(1,1)$、$(1,-1)$）：$U=V$，奇异值就是特征值。',
              view: [-3.4, 3.4, -2.3, 2.3], equal: true, ticks: true,
              draw(p, rev) {
                const c = C();
                p.path(circ(I2), { close: true, color: c.gold, width: 1.2, dash: [5, 5], alpha: 0.7 });
                p.path(circ(SPD), { close: true, color: c.violet, width: 2.6, fill: Theme.a('violet', 0.08) });
                if (rev) {
                  const s1 = LA.scale(sSPD.u1, sSPD.S[0]), s2 = LA.scale(sSPD.u2, sSPD.S[1]);
                  p.vec(0, 0, s1[0], s1[1], { color: c.blue, width: 3, head: 12 }); p.vec(0, 0, s2[0], s2[1], { color: c.green, width: 3, head: 12 });
                  tipLabel(p, 'q6a', '\\ck{3}', s1, { off: 16 }); tipLabel(p, 'q6b', '\\ci{1}', s2, { off: 16 });
                }
              } },
          ];
          let qi = 0, score = 0, revealed = false;
          const F = W.figure(fig, { title: '', legend: [['gold', '单位圆'], ['violet', '$A$ 的像'], ['blue', '第一方向'], ['green', '第二方向']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, plane({
            xmin: -3.4, xmax: 3.4, ymin: -2.3, ymax: 2.3, height: 360,
            draw(p) { QS[qi].draw(p, revealed); },
          }));
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) {
            qi = i; revealed = false;
            const q = QS[i], v = q.view;
            p.o.equal = !!q.equal; p.o.grid = !!q.equal; p.o.axes = !!q.equal; p.o.ticks = !!q.ticks;
            p.setView(v[0], v[1], v[2], v[3]);
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题　' + U.md(q.title);
            nextBtn.style.display = 'none';
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
          }
          function ask(i) {
            const q = QS[i], box = el('div', { class: 'z3s-q' });
            if (q.kind === 'num') {
              let wrong = 0;
              W.numInput(box, {
                label: '**' + (i + 1) + '.**　' + q.q, answer: q.ans, tol: q.tol, placeholder: '数值',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + q.hint : '答案是 $' + q.ansTex + '$'); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              W.quiz(box, { q: '**' + (i + 1) + '.**　' + q.q, options: q.options, answer: q.answer, cols: 2, explain: q.explain, onResult: ok => finish(i, ok) });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            revealed = true;
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
            const els = [];
            if (QS[i].kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: QS[i].sol }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            if (els.length && !ctx.more(els)) els.forEach(e => text.appendChild(e));
          }
          function go(i) { load(i); const box = ask(i); if (!ctx.more([box])) text.appendChild(box); }
          function result() {
            const stars = score >= 6 ? 3 : score >= 4 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            nextBtn.style.display = 'none';
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '"转、拉、再转"已经看得很清楚了。' : '记住三句话：$A=U\\Sigma V^{\\mathsf T}$ 从右往左做；$\\sigma$ 是椭圆的半轴长，$\\sigma_1\\sigma_2=|\\det A|$；$A^{\\mathsf T}A$ 的特征值是 $\\sigma^2$。再做一遍试试。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 13 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：旋转、拉伸、再旋转',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到终极问题。那张大表 $X$——示意数据里是四百多个人 × 600 个位点，诺文布雷等人的真实数据是 1387 人 × 约 20 万个位点——不对称，也不是方的。可它照样能分解：$$X=\\ck{\\sigma_1}\\vec u_1\\vec v_1^{\\mathsf T}+\\ci{\\sigma_2}\\vec u_2\\vec v_2^{\\mathsf T}+\\cdots$$',
              '$\\ck{\\vec v_1}$ 是高维空间里数据**最伸展**的方向，$\\ci{\\vec v_2}$ 是与它垂直的方向里最伸展的；每个人在这两个方向上的坐标就是 $\\sigma_1\\vec u_1$、$\\sigma_2\\vec u_2$ 的对应项。中心化以后，它们正是第五章协方差矩阵的主轴。拼图第六块：**σ · 旋转、拉伸、再旋转**。',
              '上一幕已经看到：第一个方向把伊比利亚和北欧分在两头，第二个方向把不列颠和东南欧分在两头。两个方向合起来画成一张图，就是第八章。',
            ],
            notes: [
              '**圆变椭圆**：$A$ 把单位圆变成椭圆，半轴长是奇异值 $\\sigma_1\\ge\\sigma_2\\ge0$；$A\\vec v_i=\\sigma_i\\vec u_i$，$\\vec v_1\\perp\\vec v_2$，$\\vec u_1\\perp\\vec u_2$。每个矩阵都有，哪怕它没有实的特征向量。',
              '**奇异值分解** $A=U\\Sigma V^{\\mathsf T}$：$V^{\\mathsf T}$ 转、$\\Sigma$ 沿坐标轴拉、$U$ 再转（$\\det A<0$ 时 $U$ 是反射）。$\\sigma_1\\sigma_2=|\\det A|$。',
              '**秩一之和**：$A=\\sum\\sigma_i\\vec u_i\\vec v_i^{\\mathsf T}$；表里所有数的平方和 $=\\sum\\sigma_i^2$，第一层往往占大部分。',
              '**与谱定理接上**：$A^{\\mathsf T}A=V\\Sigma^2V^{\\mathsf T}$，$AA^{\\mathsf T}=U\\Sigma^2U^{\\mathsf T}$；对称正定矩阵的 SVD 就是特征分解。',
              '贝尔特拉米 1873、若尔当 1874 发现；埃卡特与扬 1936 证明最佳低秩近似；戈卢布与卡汉 1965 给出稳定的算法。',
              'Netflix 大奖：评分表近似低秩，前几层补空格；LSA：词—文档表的奇异方向是"话题"；卡布施算法：$3\\times3$ 矩阵的 SVD 给出最优旋转。',
              '**伪逆** $A^+=V\\Sigma^+U^{\\mathsf T}$（穆尔 1920、彭罗斯 1955）：一步给出最短的最小二乘解；太小的 $\\sigma$ 当作 0，免得误差被放大。',
            ],
            next: '第七章：只留几项。埃卡特—扬定理说，前 $k$ 层就是"最好的秩 $k$ 近似"。一张照片、一组人脸都是大表格：留几十层，就能认出是谁。',
          });
        },
      },
    ],
  });

  /* 长镜头（films/f6-svd.js）用的小工具 */
  CH.kit = { I2, mv2, mm2, det2, tr2, col, fromCols, diag, rot, wrap, len, tnum, svdN, staged, easeS, stageOf, warpGrid, circ, corner, drawF, tipLabel, texU, texS, texVt, texA, snap };
})();
