/* =========================================================
   长镜头 · 卷二第二章 —— 带符号的面积
   Σ 拉长成 ∫ → 正负面积带着符号累计 → 随机取点，矩形和稳稳收敛
   → 直方图越分越细，变成密度曲线 → 面积就是概率
   ========================================================= */
(function () {
  'use strict';
  const XA = 0, XB = 4.4;
  const f1 = x => 1.05 + 0.5 * Math.sin(1.3 * x - 0.4) + 0.16 * Math.sin(3.1 * x + 0.5);
  const f2 = x => 1.3 * Math.sin(1.6 * x) + 0.28 * Math.sin(4.2 * x + 0.6) - 0.12;
  /** 4 个 [0,1] 均匀随机数之和的密度（欧文–霍尔分布） */
  const f4 = x => (x <= 0 || x >= 4 ? 0 : x < 1 ? x ** 3 / 6 : x < 2 ? (-3 * x ** 3 + 12 * x * x - 12 * x + 4) / 6
    : x < 3 ? (3 * x ** 3 - 24 * x * x + 60 * x - 44) / 6 : (4 - x) ** 3 / 6);
  const VS = { xmin: -0.55, xmax: 4.85, ymin: -0.8, ymax: 2.75 };
  const VM = { xmin: -0.55, xmax: 4.85, ymin: -1.9, ymax: 2.75 };
  const VH = { xmin: -0.55, xmax: 4.85, ymin: -0.2, ymax: 1.02 };
  const DUR = { sigma: 15, signed: 16, random: 14, hist: 16, prob: 11 };
  const fx = (v, d = 3) => U.fmt(v, d, { fixed: true });

  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), s | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const hash2 = (i, j) => {
    let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  /* ---------- 预先算好的东西（第一次画的时候才算） ---------- */
  let D = null;
  function data() {
    if (D) return D;
    const NT = 880, h = (XB - XA) / NT, CUM = new Float64Array(NT + 1), ABS = new Float64Array(NT + 1);
    for (let i = 1; i <= NT; i++) {
      const x0 = XA + (i - 1) * h, a = f2(x0), m = f2(x0 + h / 2), b = f2(x0 + h);
      CUM[i] = CUM[i - 1] + (a + 4 * m + b) / 6 * h;
      ABS[i] = ABS[i - 1] + (Math.abs(a) + 4 * Math.abs(m) + Math.abs(b)) / 6 * h;
    }
    // f2 的零点把区间分成几块，每块的面积带着符号
    const Z = [XA];
    for (let i = 0; i < NT; i++) { const x0 = XA + i * h, y0 = f2(x0), y1 = f2(x0 + h); if (y0 * y1 < 0) Z.push(x0 + h * y0 / (y0 - y1)); }
    Z.push(XB);
    const lobes = [];
    for (let i = 0; i < Z.length - 1; i++) lobes.push({ a: Z[i], b: Z[i + 1], s: V2.simpson(f2, Z[i], Z[i + 1], 200) });
    // 每个 n 的下和与上和
    const BND = {};
    [8, 16, 32, 64, 128].forEach(n => {
      const dx = (XB - XA) / n;
      let lo = 0, hi = 0;
      for (let i = 0; i < n; i++) {
        let mn = Infinity, mx = -Infinity;
        for (let k = 0; k <= 24; k++) { const y = f2(XA + (i + k / 24) * dx); if (y < mn) mn = y; if (y > mx) mx = y; }
        lo += mn * dx; hi += mx * dx;
      }
      BND[n] = [lo, hi];
    });
    // 6 万个"4 个随机数之和"（固定种子，画面才是时间的纯函数）
    const NS = 60000, S = new Float32Array(NS), r = rng(20261207);
    for (let i = 0; i < NS; i++) S[i] = r() + r() + r() + r();
    D = { NT, h, CUM, ABS, lobes, BND, NS, S, SP: [], I1: V2.simpson(f1, XA, XB, 800), I2: V2.simpson(f2, XA, XB, 800) };
    return D;
  }
  const cum = (arr, x) => { const d = data(), u = U.clamp((x - XA) / d.h, 0, d.NT), i = Math.min(d.NT - 1, Math.floor(u)); return arr[i] + (arr[i + 1] - arr[i]) * (u - i); };

  /* ---------- Σ 拉长成 ∫（与第二章第一幕同一套笔画） ---------- */
  const SIG = [[0.9, 0.8], [0.9, 0.98], [0.08, 0.98], [0.56, 0.5], [0.08, 0.02], [0.92, 0.02], [0.92, 0.2]];
  const INT = [[0.84, 1.02], [0.78, 1.16], [0.65, 1.15], [0.57, 0.99], [0.5, 0.5], [0.43, 0.01], [0.35, -0.15], [0.22, -0.16], [0.16, -0.02]];
  function dense(P, per) {
    const out = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || P[i + 1];
      for (let k = 0; k < per; k++) {
        const t = k / per, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(d => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t3)));
      }
    }
    out.push(P[P.length - 1].slice());
    return out;
  }
  function byLength(P, N) {
    const L = [0];
    for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const out = [];
    let j = 1;
    for (let k = 0; k < N; k++) {
      const s = L[L.length - 1] * k / (N - 1);
      while (j < L.length - 1 && L[j] < s) j++;
      const t = (s - L[j - 1]) / ((L[j] - L[j - 1]) || 1);
      out.push([U.lerp(P[j - 1][0], P[j][0], t), U.lerp(P[j - 1][1], P[j][1], t)]);
    }
    return out;
  }
  let GLY = null;
  const glyphPts = () => GLY || (GLY = [byLength(SIG, 150), byLength(dense(INT, 16), 150)]);
  function glyph(p, k, cx, cy, h, al) {
    if (al * p.ga <= 0.002) return;
    const [S, I] = glyphPts(), e = U.smooth(k), w = h * 0.78, g = p.ctx, col = Theme.c.ink;
    const pt = i => [cx + (U.lerp(S[i][0], I[i][0], e) - 0.5) * w, cy - (U.lerp(S[i][1], I[i][1], e) - 0.5) * h];
    g.beginPath();
    for (let i = 0; i < S.length; i++) { const q = pt(i); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }
    p._stroke({ color: col, width: Math.max(1.8, h * 0.05 * (1 - 0.2 * e)), alpha: al, glow: true });
    const r = h * 0.042 * U.smooth((k - 0.55) / 0.45);
    if (r > 0.4) {
      g.save(); g.globalAlpha = al * p.ga; g.fillStyle = col;
      [pt(0), pt(S.length - 1)].forEach(q => { g.beginPath(); g.arc(q[0], q[1], r, 0, Math.PI * 2); g.fill(); });
      g.restore();
    }
  }
  function glyphTex(p, k, cx, cy, h, a, top) {
    const e = U.smooth(k), sz = h * 0.4, ls = sz * 0.62;
    let x = U.lerp(cx, cx + h * 0.4, e), y = U.lerp(cy - h * 0.5 - ls * 0.85, cy - h * 0.62, e);
    p.texPx('gn', top || 'n', x, y, { size: ls, alpha: a * (1 - e), color: 'ink2' });
    p.texPx('gb', 'b', x, y, { size: ls, alpha: a * e, color: 'ink2' });
    x = U.lerp(cx, cx + h * 0.08, e); y = U.lerp(cy + h * 0.5 + ls * 0.8, cy + h * 0.7, e);
    p.texPx('gi', 'i=1', x, y, { size: ls, alpha: a * (1 - e), color: 'ink2' });
    p.texPx('ga', 'a', x, y, { size: ls, alpha: a * e, color: 'ink2' });
    x = U.lerp(cx + h * 0.46, cx + h * 0.5, e);
    p.texPx('gfs', '\\cf{f(x_i)}\\,\\cx{\\Delta x}', x, cy, { size: sz, ax: 0, alpha: a * (1 - e) });
    p.texPx('gfi', '\\cf{f(x)}\\,\\cx{dx}', x, cy, { size: sz, ax: 0, alpha: a * e });
  }

  /* ---------- 时间轴 ---------- */
  /** 第一步：s = log₂ n，从 2（4 条）走到 8（256 条） */
  const sOf = A => 2 + 6 * A.p('sigma', 0.1, 0.84);
  /** 对半切：每条裂成两条，右半条的高度从原来的高度滑到自己的取样值（左端点） */
  function strips(s, f) {
    const L = Math.min(7, Math.floor(s)), k = s >= 8 ? 1 : U.smooth((s - L) / 0.55), m = 2 ** (L + 1), dx = (XB - XA) / m, out = [];
    for (let i = 0; i < m; i++) {
      const x0 = XA + i * dx, h = f(x0);
      out.push({ x0, w: dx, h: i % 2 ? U.lerp(f(x0 - dx), h, k) : h });
    }
    return out;
  }
  const sweepX = A => A.param('x', U.lerp(XA, XB, A.e('signed', 0.18, 0.86, U.sine)));
  /** 第三步：n = 8 → 128，取样点每秒跳 5 次 */
  const nAtSec = sec => 8 * 2 ** Math.min(4, Math.floor(5 * U.clamp((sec / DUR.random - 0.12) / 0.84, 0, 1)));
  function randSum(k) {
    const d = data();
    if (d.SP[k] != null) return d.SP[k];
    const n = nAtSec(k / 5), dx = (XB - XA) / n;
    let s = 0;
    for (let i = 0; i < n; i++) s += f2(XA + (i + hash2(i + 977 * n, k + 1)) * dx) * dx;
    return (d.SP[k] = s);
  }
  /** 右上角的"地震仪"：每一次的矩形和减去极限，淡朱色是上和与下和之间 */
  function spark(p, A) {
    const d = data(), c = Theme.c, w0 = 196, h0 = 66, x0 = p.W - w0 - 16, y0 = 14;
    const now = Math.floor(A.sec('random') * 5), total = DUR.random * 5;
    const X = k => x0 + 8 + (w0 - 16) * k / total, Y = v => y0 + h0 / 2 - U.clamp(v / 0.9, -1, 1) * (h0 / 2 - 5);
    p.px(g => {
      g.fillStyle = Theme.a(c.panel, 0.7); g.fillRect(x0, y0, w0, h0);
      g.strokeStyle = Theme.a('ink2', 0.25); g.lineWidth = 1; g.strokeRect(x0 + .5, y0 + .5, w0 - 1, h0 - 1);
      g.fillStyle = Theme.a('accent', 0.2);
      for (let k = 0; k <= now; k++) { const [lo, hi] = d.BND[nAtSec(k / 5)], a = Y(hi - d.I2), b = Y(lo - d.I2); g.fillRect(X(k) - 1.6, a, 3.2, b - a); }
      g.strokeStyle = c.blue; g.globalAlpha = 0.8 * p.ga; g.beginPath(); g.moveTo(x0 + 6, Y(0) + .5); g.lineTo(x0 + w0 - 6, Y(0) + .5); g.stroke();
      g.globalAlpha = p.ga; g.strokeStyle = c.gold; g.lineWidth = 1.3; g.beginPath();
      for (let k = 0; k <= now; k++) { const yy = Y(randSum(k) - d.I2); if (k) g.lineTo(X(k), yy); else g.moveTo(X(k), yy); }
      g.stroke();
      g.fillStyle = c.gold; g.beginPath(); g.arc(X(now), Y(randSum(now) - d.I2), 2.6, 0, Math.PI * 2); g.fill();
    });
    p.labelPx('每一次的和 − 极限', x0 + 4, y0 + h0 + 8, { size: 10.5, color: c.muted, base: 'top' });
  }

  Book.film('integral', {
    after: 'signed', id: 'film', title: '长镜头：带符号的面积',
    intro: [
      '这一幕是一段**长镜头**：不剪辑，一口气看完从"$\\Sigma$ 拉长成 $\\int$"到"面积就是概率"。',
      '它会自己播放。随时**点击画面暂停**，拖动时间轴来回看，或者点下面任意一步直接跳过去。暂停的时候，带光晕的点可以用手拖。',
    ],
    outro: [
      '颜色在整段动画里始终不变：{f|蓝}是被积函数和它下面的面积，{x|金}是分割与取样点，{t|朱}是扫动的竖线和负的面积，{v|紫}是一路累积起来的面积。',
    ],
    film: {
      title: '从 Σ 到 ∫，从面积到概率', aspect: 0.66,
      legend: [['blue', '$f$ · 面积'], ['gold', '分割'], ['accent', '负的面积'], ['violet', '累积']],
      plot: { grid: false, axes: false },
      steps: [
        { id: 'sigma', dur: DUR.sigma, title: '$\\Sigma$ 拉长成 $\\int$', tex: '\\sum_{i=1}^{n}\\cf{f(x_i)}\\,\\cx{\\Delta x}\\;\\longrightarrow\\;\\int_a^b\\cf{f(x)}\\,\\cx{dx}',
          say: ['一条曲线下的面积，先用 4 条矩形去凑：$\\sum f(x_i)\\,\\Delta x$。', '一次次对半切：8 条、16 条……256 条。切得够细时，$\\Sigma$ 拉长成一个 S，$\\Delta x$ 缩成 $dx$。', '矩形和停在一个确定的数上。这个数写作 $\\int_a^b f(x)\\,dx$。'] },
        { id: 'signed', dur: DUR.signed, title: '带符号的面积', tex: '\\cv{\\int_0^{x}\\cf{f}}=\\text{上方的面积}-\\text{下方的面积}',
          say: ['换一条起伏的曲线：它有一段跑到了横轴下面。', '一条竖线从左往右扫，身后的面积一路累加：横轴上方的算正，下方的算负。', '紫色的读数先涨后落，跌到了负数：下方那块比上方大。"面积的总量"却一直在涨。'] },
        { id: 'random', dur: DUR.random, title: '随便取点，同一个极限', tex: '\\lim_{\\cx{\\lambda}\\to0}\\sum\\cf{f(x_i)}\\,\\cx{\\Delta x_i}\\ \\text{与取点无关}',
          say: ['每一条里，取样点不必在端点，随便取。', '取样点每一刻都在跳，矩形和也跟着抖；可是切得越细，抖得越轻……', '……最后稳稳停在同一个数上。不论怎样取点，极限都一样：这就是定积分。'] },
        { id: 'hist', dur: DUR.hist, title: '直方图变成曲线', tex: '\\text{柱子的面积}=\\text{落进这一组的比例}',
          say: ['换一种"随机"：每次取 4 个 0 到 1 之间的随机数，把它们加起来。', '把成千上万个结果分组、画成柱子。柱子的面积，等于落进这一组的比例。', '样本越多、分得越细，柱子的顶端连成一条光滑的曲线：概率密度。'] },
        { id: 'prob', dur: DUR.prob, title: '面积就是概率', tex: 'P(\\cx{a}\\le X\\le\\cx{b})=\\int_{\\cx{a}}^{\\cx{b}}\\cf{p(x)}\\,\\cx{dx}',
          say: ['落在 1.5 到 2.5 之间的样本占多少？数一数，再量一量这一段曲线下的面积。', '两个数几乎一样：**面积就是概率**。钉板上的小球、100 枚硬币的正面数，背后也是一条钟形曲线；终极问题要的，就是它下面的一块面积。'] },
      ],
      camera(p, A) {
        // 第一步只有正的面积，镜头框得紧一些；曲线沉到横轴下面时拉开；最后推向直方图
        const v = Film.lerpView(Film.lerpView(VS, VM, A.e('signed', 0, 0.16)), VH, A.e('hist', 0, 0.16));
        p.camera(v.xmin, v.xmax, v.ymin, v.ymax);
      },
      draw(p, A) {
        const d = data(), c = Theme.c, range = p.v.ymax - p.v.ymin;
        const late = A.reached('hist');
        Film.axisH(p, 0, p.v.xmin + 0.12, p.v.xmax - 0.06, { label: 'x', key: 'ax' });
        Film.axisV(p, 0, p.v.ymin + 0.05 * range, p.v.ymax - 0.04 * range, { label: late ? 'p(x)' : 'y', key: 'ay' });
        Film.ticksX(p, 0, [1, 2, 3, 4], { alpha: A.vis('hist', 'prob', 1) });

        /* —— 前三步：曲线、矩形与带符号的面积 —— */
        const mainA = 1 - A.e('hist', 0, 0.1);
        if (mainA > 0) p.group(mainA, () => {
          const m2 = A.e('signed', 0, 0.14);
          const f = m2 <= 0 ? f1 : m2 >= 1 ? f2 : x => U.lerp(f1(x), f2(x), m2);
          const s = sOf(A);
          // 第一步：越切越细的矩形，最后化成一整块
          const soft = U.smooth((s - 6.6) / 1.4) * (1 - A.e('signed', 0.02, 0.14));
          if (soft > 0) p.shade(f, XA, XB, { fill: Theme.a('blue', 0.26 * soft) });
          const rA = A.e('sigma', 0.04, 0.12) * (1 - A.e('signed', 0, 0.1));
          let st = null, sum = 0;
          if (rA > 0) {
            st = strips(s, f);
            const lg = Math.log2(st.length), edge = U.clamp(1 - (lg - 5) / 2.5, 0, 1);
            p.group(rA * (1 - 0.7 * soft), () => st.forEach(r => p.rect(r.x0, 0, r.w, r.h, { fill: c.blue, fillAlpha: 0.22, color: c.gold, stroke: edge > 0.02, width: lg > 6 ? 0.7 : 1.2, alpha: 0.9 * edge, glow: false })));
            st.forEach(r => { sum += r.h * r.w; });
          }
          // 曲线
          p.fn(f, { from: XA, to: U.lerp(XA, XB, A.e('sigma', 0, 0.1, U.sine)), color: c.blue, width: 2.6 });
          p.tex('lf', '\\cf{f}', XB, f(XB), { dx: 10, dy: -12, ax: 0, size: 16, alpha: A.e('sigma', 0.08, 0.14) });
          // Σ → ∫
          const gA = A.e('sigma', 0.06, 0.14) * (1 - A.e('signed', 0.02, 0.12));
          if (gA > 0) {
            // 切到六十多条时，Σ 用一秒多的时间拉长成 ∫（变形在运动中看最清楚）
            const k = U.smooth((s - 5.6) / 0.9), h = U.clamp(p.H * 0.16, 40, 64), cx = p.W * 0.6, cy = 16 + h * 0.75;
            glyph(p, k, cx, cy, h, gA);
            glyphTex(p, k, cx, cy, h, gA, st ? String(st.length) : 'n');
          }
          if (st) {
            const hA = A.vis('sigma', 'sigma', 0.8, 0.6);
            Film.hud(p, [['条数 n', String(st.length), 'gold'], ['宽度 Δx', U.sig((XB - XA) / st.length, 3), 'gold'], ['矩形和', fx(sum, 4), 'blue']], { alpha: hA });
            Film.hud(p, [['极限', fx(d.I1, 4)]], { alpha: hA * A.e('sigma', 0.8, 0.9), y: 16 + 3 * 42 });
          }

          // 第二步：竖线扫过，面积带着符号累计
          if (A.reached('signed')) {
            const xs = sweepX(A), show = A.e('signed', 0.12, 0.2) * (1 - A.e('random', 0, 0.1));
            if (show > 0) p.group(show, () => {
              if (xs > XA) {
                p.shade(x => Math.max(0, f2(x)), XA, xs, { fill: Theme.a('blue', 0.34) });
                p.shade(x => Math.min(0, f2(x)), XA, xs, { fill: Theme.a('accent', 0.32) });
                p.fn(x => cum(d.CUM, x), { from: XA, to: xs, color: c.violet, width: 2.2 });
              }
              d.lobes.forEach(L => {
                const a = U.smooth((xs - L.b) / 0.25 + 1);
                if (a > 0 && Math.abs(L.s) > 0.3) {
                  const xm = (L.a + L.b) / 2;
                  p.label((L.s > 0 ? '+' : '−') + fx(Math.abs(L.s), 2), xm, f2(xm) * 0.5, { align: 'center', size: 13, mono: true, color: L.s > 0 ? c.blue : c.accent, bg: true, alpha: a });
                }
              });
              const F = cum(d.CUM, xs);
              p.seg(xs, p.v.ymin, xs, p.v.ymax, { color: c.accent, width: 1.6 });
              p.dot(xs, F, { color: c.violet, r: 4.5 });
              p.tex('lF', '\\cv{\\int_0^{x}f}', xs, F, { dx: 12, dy: -16, ax: 0, size: 15 });
              Film.hud(p, [['带符号的面积', fx(F, 3), 'violet'], ['面积的总量（不计符号）', fx(cum(d.ABS, xs), 3)]]);
            });
          }

          // 第三步：随便取点
          if (A.reached('random')) {
            const ra = A.e('random', 0.04, 0.14);
            if (ra > 0) p.group(ra, () => {
              const tick = Math.floor(A.sec('random') * 5), n = nAtSec(tick / 5), dx = (XB - XA) / n;
              let rs = 0;
              for (let i = 0; i < n; i++) {
                const x0 = XA + i * dx, t = x0 + hash2(i + 977 * n, tick + 1) * dx, h = f2(t);
                rs += h * dx;
                p.rect(x0, 0, dx, h, { fill: h >= 0 ? c.blue : c.accent, fillAlpha: 0.22, color: c.gold, stroke: n <= 32, width: n > 16 ? 0.8 : 1.1, alpha: 0.85, glow: false });
                if (n <= 32) p.dot(t, h, { color: c.gold, r: n > 16 ? 2.4 : 3.2, ring: 0 });
              }
              Film.hud(p, [['条数 n', String(n), 'gold'], ['这一次的矩形和', fx(rs, 3)], ['极限', fx(d.I2, 3), 'blue']]);
              spark(p, A);
            });
          }
        });

        /* —— 后两步：直方图 → 密度 → 概率 —— */
        if (late) {
          const N = Math.round(U.loglerp(40, d.NS, A.e('hist', 0.12, 0.8, t => t)));
          const bl = 3 + 3 * A.p('hist', 0.22, 0.8), L = Math.min(5, Math.floor(bl)), k = bl >= 6 ? 1 : U.smooth((bl - L) / 0.5), m = 2 ** (L + 1);
          const fine = new Float64Array(64);
          for (let i = 0; i < N; i++) fine[Math.min(63, Math.floor(d.S[i] * 16))]++;
          const per = 64 / m, w = 4 / m;
          const lo = A.param('lo', 1.5), hi = A.param('hi', 2.5), sA = A.e('prob', 0, 0.2);
          p.group(A.e('hist', 0.1, 0.22), () => {
            for (let j = 0; j < m; j++) {
              let cc = 0, pc = 0;
              for (let q = j * per; q < (j + 1) * per; q++) cc += fine[q];
              const pj = j >> 1;
              for (let q = pj * 2 * per; q < (pj + 1) * 2 * per; q++) pc += fine[q];
              const hgt = U.lerp(pc / (N * 2 * w), cc / (N * w), k), x0 = j * w, mid = x0 + w / 2, inside = mid >= lo && mid <= hi;
              p.rect(x0, 0, w, hgt, { fill: c.blue, fillAlpha: inside ? 0.22 + 0.18 * sA : 0.22 - 0.1 * sA, color: c.gold, stroke: m <= 32, width: m > 16 ? 0.7 : 1, alpha: 0.75, glow: false });
            }
          });
          if (sA > 0) p.group(sA, () => p.shade(f4, lo, hi, { fill: Theme.a('blue', 0.34) }));
          p.fn(f4, { from: 0, to: 4, color: c.blue, width: 2.4, alpha: A.e('hist', 0.62, 0.92) });
          if (!A.reached('prob')) {
            Film.hud(p, [['样本数', N + ' 个'], ['分组', m + ' 组', 'gold'], ['柱子的总面积', '1', 'blue']], { alpha: A.e('hist', 0.12, 0.22), right: true });
          } else {
            let cnt = 0;
            for (let i = 0; i < N; i++) if (d.S[i] >= lo && d.S[i] <= hi) cnt++;
            [lo, hi].forEach((x, i) => {
              p.seg(x, 0, x, f4(x), { color: c.gold, width: 1.4, alpha: sA });
              p.tex(i ? 'lb' : 'la', i ? '\\cx{b}' : '\\cx{a}', x, 0, { dy: 26, size: 15, alpha: sA });
            });
            Film.hud(p, [['落在 [' + fx(lo, 2) + ', ' + fx(hi, 2) + '] 里的样本比例', fx(cnt / N, 4)], ['这一段曲线下的面积', fx(V2.simpson(f4, lo, hi, 400), 4), 'blue']], { alpha: sA, right: true });
          }
        }
      },
      handles: [
        { param: 'x', color: 'accent', hidden: A => !(A.on('signed') && A.p('signed') > 0.2), get: A => [sweepX(A), 0], set: x => U.clamp(x, XA, XB) },
        { param: 'lo', color: 'gold', hidden: A => !(A.reached('prob') && A.p('prob') > 0.15), get: A => [A.param('lo', 1.5), 0], set: (x, y, A) => U.clamp(x, 0, A.param('hi', 2.5) - 0.1) },
        { param: 'hi', color: 'gold', hidden: A => !(A.reached('prob') && A.p('prob') > 0.15), get: A => [A.param('hi', 2.5), 0], set: (x, y, A) => U.clamp(x, A.param('lo', 1.5) + 0.1, 4) },
      ],
    },
  });
})();
