/* =========================================================
   《纵横》附卷 · 第四章 数一数维数（基、维数与坐标）
   ---------------------------------------------------------
   幕：
    1 peanocurve  填满正方形的曲线（叙事：康托尔 1877、皮亚诺 1890、布劳威尔 1911）
    2 basis       够用，又不多余（讲解，两节：张成 + 线性无关；替换）     → 卡：d4-basis、d4-dim
    3 lagrange    过三个点的抛物线（讲解：系数基与拉格朗日基，1795）      → 卡：d4-poly
      ＋ 长镜头「数一数维数」插在第 3 幕之后（js/v4/films/f4-dim.js）
    5 recurrence  两个数定下一整列（讲解：aₙ₊₂ = aₙ₊₁ + aₙ 的 2 维空间，φⁿ、ψⁿ）
    6 magicbasis  三个数定下一个幻方（讲解：卢卡斯的通式，LA.MAGIC.basis3、LA.inSpan） → 卡：d4-coord
    7 bezier      控制点就是坐标（应用 · 字体设计：伯恩斯坦基）
    8 curse       维数灾难（应用 · 机器学习：贝尔曼 1957）
    9 dof         按住指尖，手臂还能动（应用 · 机器人学：冗余与零空间）
   10 howmany     猜维数（趣题：对称矩阵、迹为 0、3×3 / 4×4 幻方、半幻方）
   11 hamel       无穷维的基（高观点：哈默尔 1905；傅里叶的正弦逼近）
   12 quiz        维数五题（挑战，3 星）
   13 milestone   里程碑：数一数维数（收获）
   色彩：空间里的向量（箭头、多项式曲线、数列、幻方）金 · 张成的子空间、逼近所在的子空间 蓝
        · 一组基的第 1、2、3、4 个成员（及对应坐标）绿、朱、蓝、紫（同卷一的 î ĵ k̂）
        · 多余的那一支、零空间（不动指尖的关节运动）朱 · 曲线是 [0,1] 的像 紫
   规格见 zongheng/SPEC-v4.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const D2R = Math.PI / 180;
  const PHI = LA.PHI, PSI = 1 - LA.PHI, S5 = Math.sqrt(5);
  const BC = ['green', 'accent', 'blue', 'violet', 'gold'];          // 基的第 1…4 个成员
  const BM = ['\\ci', '\\cj', '\\ck', '\\cb', '\\cx'];
  const tn = (v, d = 2) => LA.fmt(v, d).replace('−', '-');           // TeX 里的数
  const vstr = (v, d = 2) => '(' + v.map(x => LA.fmt(x, d)).join(', ') + ')';
  const B3 = LA.MAGIC.basis3.map(M => M.flat());                     // J、M_a、M_b（按行展开成 9 维向量）
  const snap = (v, step = 0.1, mag = 0.12) => { const r = Math.round(v); if (Math.abs(v - r) < mag) return r; return Math.round(v / step) * step; };

  Book.card({ id: 'd4-basis', chapter: 'dim', name: '基', formula: '\\text{基}=\\text{张成}+\\text{线性无关}',
    desc: '一组向量是基：空间里每个向量都能由它们凑出（张成），而且没有一支能由其余几支凑出（线性无关）。这时每个向量的凑法唯一，组合系数就是它的坐标。' });
  Book.card({ id: 'd4-dim', chapter: 'dim', name: '维数', formula: '\\dim V=\\text{任意一组基里向量的个数}',
    desc: '同一个空间的任意两组基一样多：拿一个新的换掉一个旧的，个数不变（施泰尼茨替换）。所以"几维"是空间自己的性质：平面 2 维，次数 ≤ 2 的多项式 3 维，$3\\times3$ 幻方 3 维。' });
  Book.card({ id: 'd4-coord', chapter: 'dim', name: '坐标：空间 ≅ ℝⁿ', formula: '\\cx{v}=c_1\\vec b_1+\\cdots+c_n\\vec b_n\\;\\longleftrightarrow\\;(c_1,\\dots,c_n)\\in\\mathbb R^n',
    desc: '选定一组基，每个向量对应唯一的一列坐标；向量相加、数乘，就是坐标相加、数乘。抽象的空间变成了一列列的数：洛书 $=5J+3M_a+1M_b\\leftrightarrow(5,3,1)$。' });
  Book.card({ id: 'd4-poly', chapter: 'dim', name: '多项式空间的维数', formula: '\\dim\\{\\text{次数}\\le n\\text{ 的多项式}\\}=n+1',
    desc: '系数基 $1,x,\\dots,x^n$、拉格朗日基（在 $n+1$ 个点上各管一个）、伯恩斯坦基（贝塞尔曲线）都有 $n+1$ 个成员。过 $n+1$ 个横坐标不同的点，恰有一条次数 ≤ n 的多项式曲线。' });

  if (!document.getElementById('css-z4-dim')) {
    document.head.appendChild(el('style', { id: 'css-z4-dim', text: [
      '.z4d-eq { padding: 8px 14px 9px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 14px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.z4d-eq .katex { font-size: 1em; }',
      '.z4d-eq .z4d-nm { display: inline-block; margin-right: 8px; font: 500 11.5px/1.5 var(--sans); letter-spacing: .05em; color: var(--muted); }',
      '.z4d-ro .r-value .katex { font-size: .88em; }',
      '.z4d-guess { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }',
      '.z4d-guess .num-input { margin: 0; }',
      '.z4d-guess .z4d-gl { font: 500 12.5px/1.4 var(--sans); color: var(--muted); }',
      '.z4d-q4 .quiz-opts { grid-template-columns: repeat(4, minmax(0, 1fr)); }',
      '.z4d-q4 .quiz-opt { justify-content: center; }',
      '.z4d-quiz .num-input { margin: .2em 0 .4em; }',
    ].join('\n') }));
  }

  /* =========================================================
     小工具
     ========================================================= */
  const more = (ctx, parent, items) => {
    const els = items.map(x => (typeof x === 'string' ? el('p', { html: U.md(x) }) : x));
    if (!ctx.more(els)) els.forEach(e => parent.appendChild(e));
  };
  const toggleEl = (label, on, onChange) => {
    const cb = el('input', { type: 'checkbox' });
    cb.checked = !!on;
    cb.addEventListener('change', () => onChange(cb.checked));
    const t = el('label', { class: 'toggle' }, cb, el('span', { class: 'tg' }), el('span', { class: 'small', text: label }));
    t.input = cb;
    return t;
  };
  /** 图框里、画布下方的一行公式 */
  function eqStrip(F) {
    const d = el('div', { class: 'z4d-eq' });
    F.el.insertBefore(d, F.controls);
    let last = null;
    d.set = html => { if (html !== last) { last = html; d.innerHTML = html; } };
    return d;
  }
  const plane = o => Object.assign({ grid: true, axes: true, ticks: false, xlabel: '', ylabel: '', xstep: 1, ystep: 1, minor: false, equal: true }, o);
  /** 一组二维基 b₁、b₂ 的格线（蓝），覆盖整个视窗 */
  function lattice(p, b1, b2, o = {}) {
    const det = b1[0] * b2[1] - b1[1] * b2[0];
    if (Math.abs(det) < 2e-3) return;
    const v = p.v, inv = q => [(q[0] * b2[1] - q[1] * b2[0]) / det, (b1[0] * q[1] - b1[1] * q[0]) / det];
    const R = Math.min(40, Math.ceil(Math.max(...[[v.xmin, v.ymin], [v.xmax, v.ymin], [v.xmin, v.ymax], [v.xmax, v.ymax]].map(q => { const w = inv(q); return Math.max(Math.abs(w[0]), Math.abs(w[1])); }))) + 1);
    const col = o.color || C().blue, al = o.alpha != null ? o.alpha : 0.28;
    for (let k = -R; k <= R; k++) {
      p.seg(k * b2[0] - R * b1[0], k * b2[1] - R * b1[1], k * b2[0] + R * b1[0], k * b2[1] + R * b1[1], { color: col, width: 1, alpha: al, glow: false });
      p.seg(k * b1[0] - R * b2[0], k * b1[1] - R * b2[1], k * b1[0] + R * b2[0], k * b1[1] + R * b2[1], { color: col, width: 1, alpha: al, glow: false });
    }
  }
  /** 箭头尖外侧的 KaTeX 标签 */
  function tipLabel(p, key, tex, v, o = {}) {
    const px = p.X(v[0]), py = p.Y(v[1]), dx = px - p.X(0), dy = py - p.Y(0), L0 = Math.hypot(dx, dy);
    const off = o.off || 24, ux = L0 > 4 ? dx / L0 : 0.7, uy = L0 > 4 ? dy / L0 : -0.7;
    p.texPx(key, tex, px + ux * off, py + uy * off, { size: o.size || 15, color: o.color, alpha: o.alpha, bg: o.bg });
  }
  /** v 的方向离 ±d 不到 tol 度时，吸到 d 的直线上（长度、朝向不变） */
  function snapDir(v, dirs, tol = 4) {
    const L0 = Math.hypot(v[0], v[1]);
    if (L0 < 1e-6) return v;
    for (const d of dirs) {
      const Ld = Math.hypot(d[0], d[1]);
      if (Ld < 1e-6) continue;
      const dot = (v[0] * d[0] + v[1] * d[1]) / (L0 * Ld);
      if (Math.abs(dot) > Math.cos(tol * D2R)) { const s = Math.sign(dot) * L0 / Ld; return [d[0] * s, d[1] * s]; }
    }
    return v;
  }

  /* ---------- 多项式 ---------- */
  const lagL = (xs, i) => x => { let r = 1; for (let j = 0; j < xs.length; j++) if (j !== i) r *= (x - xs[j]) / (xs[i] - xs[j]); return r; };
  const peval = (a, x) => { let s = 0; for (let k = a.length - 1; k >= 0; k--) s = s * x + a[k]; return s; };
  const coefOf = (xs, ys) => LA.solve(xs.map(x => xs.map((_, k) => Math.pow(x, k))), ys);
  /** a₀ + a₁x + a₂x² … 的 TeX */
  function polyTex(a, d = 2) {
    let s = '';
    a.forEach((c, k) => {
      if (Math.abs(c) < 0.5 * Math.pow(10, -d)) return;
      const mon = k === 0 ? '' : k === 1 ? 'x' : 'x^{' + k + '}';
      const ab = Math.abs(c), cs = k > 0 && Math.abs(ab - 1) < 0.5 * Math.pow(10, -d) ? '' : tn(ab, d);
      s += (s ? (c < 0 ? '-' : '+') : (c < 0 ? '-' : '')) + cs + mon;
    });
    return s || '0';
  }

  /* ---------- 数阵（画在像素坐标里） ---------- */
  /**
   * 在 (x0, y0) 画一个 n×n 数阵，格宽 s。
   * o: { vals, free（Set：金色底的格子）, edit（Set：可拖动的格子，细金框）, hot（正在拖的格子）, d（小数位）, size, color, alpha, blank（数字换成占位符）, fill（每格的底色名）}
   */
  function gridPx(p, x0, y0, s, n, o = {}) {
    const c = C(), g = p.ctx, a = (o.alpha != null ? o.alpha : 1) * p.ga;
    if (a <= 0.003) return;
    g.save();
    g.globalAlpha = a;
    for (let k = 0; k < n * n; k++) {
      const i = Math.floor(k / n), j = k % n, x = x0 + j * s, y = y0 + i * s;
      const fc = o.fill && o.fill[k] ? o.fill[k] : (o.free && o.free.has(k) ? 'gold' : null);
      if (fc) { g.fillStyle = Theme.a(fc, o.free && o.free.has(k) ? 0.22 : 0.16); g.fillRect(x + 1, y + 1, s - 2, s - 2); }
      if (o.edit && o.edit.has(k)) {
        g.strokeStyle = Theme.a('gold', o.hot === k ? 0.95 : 0.55); g.lineWidth = o.hot === k ? 2.2 : 1.2;
        g.strokeRect(x + 3.5, y + 3.5, s - 7, s - 7);
      }
    }
    g.strokeStyle = Theme.a(c.ink2, 0.5); g.lineWidth = 1;
    g.beginPath();
    for (let k = 0; k <= n; k++) {
      g.moveTo(x0 + k * s + 0.5, y0); g.lineTo(x0 + k * s + 0.5, y0 + n * s);
      g.moveTo(x0, y0 + k * s + 0.5); g.lineTo(x0 + n * s, y0 + k * s + 0.5);
    }
    g.stroke();
    g.restore();
    if (o.vals) {
      const size = o.size || Math.round(s * 0.36);
      o.vals.forEach((v, k) => {
        const i = Math.floor(k / n), j = k % n;
        const t = o.blank ? o.blank : (typeof v === 'string' ? v : LA.frac(v, 6, o.d != null ? o.d : 2));
        const col = typeof o.color === 'function' ? o.color(k) : (o.color || (o.free && o.free.has(k) ? c.gold : c.ink));
        p.labelPx(t, x0 + (j + 0.5) * s, y0 + (i + 0.5) * s + 1, { align: 'center', size, num: true, color: col, alpha: o.alpha });
      });
    }
  }
  function cellAt(lay, px, py) {
    const j = Math.floor((px - lay.x0) / lay.s), i = Math.floor((py - lay.y0) / lay.s);
    if (i < 0 || j < 0 || i >= lay.n || j >= lay.n) return null;
    return { k: i * lay.n + j, upper: (py - lay.y0) / lay.s - i < 0.5 };
  }
  /** 拖动（上下）或点一下（上半格 +1、下半格 −1）改格子里的数。o: { layout() → {x0, y0, s, n}, can(k), get(k), set(k, v), step, onEnd } */
  function scrubber(p, o) {
    let d = null;
    const step = o.step || 1;
    return {
      get hot() { return d ? d.k : -1; },
      down(x, y) {
        const lay = o.layout(); if (!lay) return;
        const hit = cellAt(lay, p.X(x), p.Y(y));
        if (!hit || !o.can(hit.k)) { d = null; return; }
        d = { k: hit.k, py: p.Y(y), v0: o.get(hit.k), moved: false, upper: hit.upper };
      },
      move(x, y, pressed) {
        if (!d || !pressed) return;
        const dv = Math.round((d.py - p.Y(y)) / 16);
        if (dv) d.moved = true;
        if (d.moved) o.set(d.k, d.v0 + dv * step);
      },
      up() {
        if (d && !d.moved) o.set(d.k, d.v0 + (d.upper ? 1 : -1) * step);
        if (d) { d = null; o.onEnd && o.onEnd(); }
      },
    };
  }

  /**
   * 约束空间：n×n 数阵满足齐次方程组 A·v = 0（A 的每行一个方程，按行展开）。
   * 行化简给出主元格与自由格；自由格随便填，主元格由约束解出。
   */
  function cspace(n, A) {
    const N = n * n, R = LA.rref(A), free = [...Array(N).keys()].filter(k => !R.pivots.includes(k));
    return {
      n, N, rows: A.length, rank: R.rank, free, freeSet: new Set(free),
      fill(fv) {
        const v = new Array(N).fill(0);
        free.forEach(k => { v[k] = fv[k] || 0; });
        R.pivots.forEach((pc, i) => { let s = 0; free.forEach(f => { s -= R.R[i][f] * v[f]; }); v[pc] = Math.abs(s) < 1e-12 ? 0 : s; });
        return v;
      },
    };
  }
  const symRows = n => { const A = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const r = new Array(n * n).fill(0); r[i * n + j] = 1; r[j * n + i] = -1; A.push(r); } return A; };
  const traceRow = n => { const r = new Array(n * n).fill(0); for (let i = 0; i < n; i++) r[i * n + i] = 1; return r; };

  /** 皮亚诺曲线第 n 层依次经过的 9ⁿ 个小格的格心（单位正方形）：t 的三进制数字轮流分给 x、y，按皮亚诺的规则翻转 */
  function peano(n) {
    const N = Math.pow(9, n), side = Math.pow(3, n), pts = [];
    for (let t = 0; t < N; t++) {
      const d = []; let r = t;
      for (let k = 0; k < 2 * n; k++) { d.unshift(r % 3); r = Math.floor(r / 3); }
      let x = 0, y = 0, sx = 0, sy = 0;
      for (let k = 0; k < n; k++) {
        const a = d[2 * k], b = d[2 * k + 1];
        const xd = sx % 2 ? 2 - a : a; sy += a;
        const yd = sy % 2 ? 2 - b : b; sx += b;
        x = x * 3 + xd; y = y * 3 + yd;
      }
      pts.push([(x + 0.5) / side, (y + 0.5) / side]);
    }
    return pts;
  }

  /** 平面三关节臂：给定指尖 T 与末节朝向 φ，解出三个关节角（肘部朝向 s = ±1）；够不着时返回 null */
  const ARM = [1.1, 0.85, 0.55];
  function armIK(T, phi, s = 1, Ls = ARM) {
    const [l1, l2, l3] = Ls, Wx = T[0] - l3 * Math.cos(phi), Wy = T[1] - l3 * Math.sin(phi), d2 = Wx * Wx + Wy * Wy;
    const cq = (d2 - l1 * l1 - l2 * l2) / (2 * l1 * l2);
    if (cq > 1 + 1e-9 || cq < -1 - 1e-9) return null;
    const q2 = s * Math.acos(U.clamp(cq, -1, 1));
    const q1 = Math.atan2(Wy, Wx) - Math.atan2(l2 * Math.sin(q2), l1 + l2 * Math.cos(q2));
    return [q1, q2, phi - q1 - q2];
  }
  function armPts(q, Ls = ARM) {
    const pts = [[0, 0]]; let a = 0, x = 0, y = 0;
    q.forEach((qi, i) => { a += qi; x += Ls[i] * Math.cos(a); y += Ls[i] * Math.sin(a); pts.push([x, y]); });
    return pts;
  }
  /** 指尖位置对三个关节角的雅可比矩阵（2×3） */
  function armJ(q, Ls = ARM) {
    const ab = []; let a = 0; q.forEach(qi => { a += qi; ab.push(a); });
    return [0, 1].map(r => q.map((_, j) => { let s = 0; for (let i = j; i < q.length; i++) s += Ls[i] * (r ? Math.cos(ab[i]) : -Math.sin(ab[i])); return s; }));
  }
  const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));

  /** 三维小件（quiz 用）：画一支从原点出发的箭头 */
  const rng = seed => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

  Book.chapter({
    id: "dim",
    title: "数一数维数",
    subtitle: "基、维数与坐标",
    blurb: "一个空间要几个数才说得清：维数。",
    question: "多项式、幻方、满足某条递推规律的数列——**它们各需要几个数才能确定？**",
    outro: "维数是基里向量的个数，与基的选法无关。有了基，抽象的空间就变成了一列列的数。",
    scenes: [
      /* ================= 1 叙事：填满正方形的曲线 ================= */
      {
        id: 'peanocurve', kind: 'story', title: '填满正方形的曲线',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1877 年，康托尔发现了一件怪事：一条线段上的点，可以和整个正方形里的点**一一配对**——两边"一样多"。他在给戴德金的信里写道："我看见了，但我不相信。"',
            '康托尔的配对是"跳着走"的，并不连续。1890 年，意大利数学家**皮亚诺**在《数学年刊》上发表了一篇只有四页的论文，造出一条**连续的曲线**，经过正方形里的每一个点。（两年前，正是他第一次写下了向量空间的公理——第一章。）',
            '做法是：把正方形切成 $3\\times3$ 九格——和洛书一样的九宫——按蛇形一格一格走过去；每一格再切成九格，再蛇形地走……无穷次以后，曲线就填满了整个正方形。拖动右图的"层数"。',
            '曲线上的位置只要**一个数** $t$ 就说清了：$t$ 的三进制数字轮流分给横坐标和纵坐标（按规则翻一翻）。可它能到达正方形里的每一个点——正方形难道是"一维"的？"维数"的直观被动摇了。',
            '后来人们弄清楚了：这样的曲线一定会把某些点经过不止一次（19 世纪 70 年代末内托就指出：线段与正方形之间，连续的一一对应做不到）；1911 年布劳威尔证明，$m\\ne n$ 时 $\\mathbb R^m$ 与 $\\mathbb R^n$ 之间没有双向连续的一一对应。',
            '在线性代数里，维数要牢靠得多：**数一数基里有几个向量**。线性映射不会弯来折去：它只能把一条直线送成一条直线（或一个点），永远铺不满平面。打开右图的"对比：线性映射"看看。',
            '这一章就来数：平面要几个数，抛物线要几个数，满足一条递推规律的数列要几个数——还有，**一个幻方要几个数**。',
          ]);

          let lv = 2, t = 0.38, lin = false;
          const cache = {};
          const curve = n => cache[n] || (cache[n] = peano(n));
          const posAt = (P, u) => { const s = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), f = s - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f, i]; };
          const F = W.figure(fig, { title: '皮亚诺曲线（1890）', legend: [['violet', '曲线：$[0,1]$ 的像'], ['gold', '$t$ 对应的点']] });
          const p = new Plot(F.body, {
            xmin: -0.05, xmax: 1.05, ymin: -0.05, ymax: 1.05, equal: true, grid: false, axes: false, height: 380,
            draw(p) {
              const c = C(), side = Math.pow(3, lv);
              if (!lin && lv <= 3) for (let k = 1; k < side; k++) {
                if (k * 3 % side === 0) continue;
                p.seg(k / side, 0, k / side, 1, { color: c.ink2, width: 1, alpha: 0.12, glow: false });
                p.seg(0, k / side, 1, k / side, { color: c.ink2, width: 1, alpha: 0.12, glow: false });
              }
              for (let k = 1; k < 3; k++) {
                p.seg(k / 3, 0, k / 3, 1, { color: c.ink2, width: 1.3, alpha: 0.45, glow: false });
                p.seg(0, k / 3, 1, k / 3, { color: c.ink2, width: 1.3, alpha: 0.45, glow: false });
              }
              p.rect(0, 0, 1, 1, { color: c.ink2, width: 1.4, alpha: 0.7, glow: false });
              if (!lin) {
                const P = curve(lv), [x, y, i] = posAt(P, t), w = lv >= 4 ? 0.9 : lv === 3 ? 1.4 : 2.4;
                p.path(P, { color: c.violet, width: w, alpha: 0.32, glow: false });
                p.path(P.slice(0, i + 1).concat([[x, y]]), { color: c.violet, width: w + 0.4, alpha: 1 });
                p.dot(P[0][0], P[0][1], { color: c.ink2, r: 3 });
                p.dot(x, y, { color: c.gold, r: 6, halo: true });
                if (lv === 1) P.forEach((q, k) => p.label(String(k + 1), q[0], q[1], { dx: 9, dy: -9, size: 11, color: c.muted, num: true }));
              } else {
                p.seg(0, 0, 1, 1, { color: c.violet, width: 2.2, alpha: 0.35 });
                p.seg(0, 0, t, t, { color: c.violet, width: 3 });
                p.dot(t, t, { color: c.gold, r: 6, halo: true });
                p.labelPx('线性映射 t ↦ t·(1, 1)：只走一条直线', p.W / 2, p.H - 16, { align: 'center', size: 12, color: c.ink2, bg: true });
              }
            },
          });
          const sl = W.slider({ label: '层数', min: 1, max: 4, step: 1, value: lv, fmt: v => String(Math.round(v)), onInput: v => { lv = Math.round(v); upd(); } });
          const st = W.slider({ label: '$t$', min: 0, max: 1, step: 0.001, value: t, fmt: v => v.toFixed(3), onInput: v => { t = v; upd(); } });
          F.controls.append(sl, st, toggleEl('对比：线性映射', lin, v => { lin = v; upd(); }));
          F.setCaption('第 1 层只有九格，格子上的数字是走过的顺序；每加一层，每一格都换成一份缩小的、翻转过的第 1 层。');
          const ro = W.readouts(fig);
          const rN = W.readout('小格数', { parent: ro });
          const rT = W.readout('$t$（三进制）', { parent: ro });
          const rP = W.readout('点的位置', { parent: ro, color: 'gold' });
          function upd() {
            rN.set(lin ? '—' : U.tex('9^{' + lv + '}=' + Math.pow(9, lv)));
            const s3 = t >= 1 ? '1' : '0.' + (t.toString(3).split('.')[1] || '0').slice(0, 2 * lv);
            rT.set(s3 + (t > 0 && t < 1 ? '…' : ''));
            const q = lin ? [t, t] : posAt(curve(lv), t);
            rP.set('(' + q[0].toFixed(3) + ', ' + q[1].toFixed(3) + ')');
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：够用，又不多余（两节） ================= */
      {
        id: 'basis', kind: 'lesson', title: '够用，又不多余',
        render(body, ctx) {
          /* ---------- 第一节：张成 + 线性无关 ---------- */
          {
            const { text, fig } = L.split(body);
            W.why(text, { text: '前几章一直说"平面是 2 维的""幻方空间是 3 维的"。可皮亚诺的曲线说明，"看起来几维"靠不住。**我们要一个能数出来的定义：要几支向量，才能把空间里的每一个向量都凑出来，而且一支也不浪费？**' });
            U.paras(text, [
              '一组向量要当"坐标轴"，得同时满足两条：',
              '**张成**——够用：空间里每一个向量都是它们的某个线性组合（第二章：它们张成的子空间就是整个空间）。',
              '**线性无关**——不多余：没有哪一支能由其余几支凑出来。等价的说法：要凑出零向量，只有"系数全取 0"这一种办法。',
            ]);
            W.keybox(text, {
              title: '基', tex: '\\text{基}=\\text{张成}+\\text{线性无关}',
              note: '两条都满足时，每个向量的凑法**唯一**：若有两种凑法，相减就得到一种系数不全为 0、却凑出零向量的办法，与线性无关矛盾。这组唯一的系数，就是向量在这组基下的**坐标**。',
            });
            U.paras(text, [
              '右图在平面里放 1、2、3 支{x|金色}向量，拖动它们；{k|蓝色}是它们张成的部分。一支只张成一条直线：不够。两支不共线就张成整个平面：刚好。三支呢？总有一支是多余的——它变成{t|朱色}，图上写出它怎样由另外两支凑出来。',
            ]);
            W.quiz(text, {
              q: '平面里的三支向量 $(1,0)$、$(0,1)$、$(1,1)$ 是一组基吗？',
              options: ['是：它们张成整个平面', '不是：$(1,1)=(1,0)+(0,1)$，多余了', '不是：它们张不成平面', '是：三支比两支更保险'],
              answer: 1, cols: 2,
              explain: '张成没有问题，但不独立：$(1,0)+(0,1)-(1,1)=\\vec 0$，是一种系数不全为 0 的"凑出零向量"的办法。去掉任意一支，剩下的两支就是一组基。',
              onResult: () => ctx.award('d4-basis'),
            });

            let n1 = 2;
            const V = [[2, 0.6], [0.5, 1.6], [-1.5, 1.1]];
            const vs = () => V.slice(0, n1);
            /** 多余的一支：去掉它，张成的维数不变（从后往前找） */
            function redundant(list) {
              const r = LA.spanDim(list);
              for (let k = list.length - 1; k >= 0; k--) {
                const others = list.filter((_, i) => i !== k);
                if (LA.spanDim(others) === r && (list.length > 1 || LA.norm(list[k]) < 1e-9)) return k;
              }
              return -1;
            }
            const F = W.figure(fig, { title: '凑出整个平面要几支', legend: [['gold', '向量'], ['blue', '张成的部分'], ['accent', '多余的一支']] });
            const p = new Plot(F.body, plane({
              xmin: -3.3, xmax: 3.3, ymin: -2.3, ymax: 2.7, height: 360,
              draw(p) {
                const c = C(), L1 = vs(), r = LA.spanDim(L1), red = redundant(L1), v = p.v;
                if (r === 2) {
                  p.rect(v.xmin, v.ymin, v.xmax - v.xmin, v.ymax - v.ymin, { fill: Theme.a('blue', 0.08) });
                  const idx = [0, 1, 2].slice(0, n1).filter(k => k !== red).slice(0, 2);
                  lattice(p, L1[idx[0]], L1[idx[1]], { alpha: 0.22 });
                } else if (r === 1) {
                  const d = L1.find(q => LA.norm(q) > 1e-9), s = 20 / LA.norm(d);
                  p.seg(-d[0] * s, -d[1] * s, d[0] * s, d[1] * s, { color: c.blue, width: 3.4, alpha: 0.55 });
                }
                L1.forEach((q, k) => {
                  const col = k === red ? c.accent : c.gold;
                  LA.arrow(p, q, { color: col, width: 3 });
                  tipLabel(p, 'v' + k, '\\vec v_' + (k + 1), q, { color: k === red ? 'accent' : 'gold' });
                });
                p.dot(0, 0, { color: c.ink, r: 3 });
                if (red >= 0 && n1 > 1) {
                  const others = L1.map((q, i) => i).filter(i => i !== red), res = LA.inSpan(others.map(i => L1[i]), L1[red]);
                  if (res.ok) {
                    let s = '';
                    others.forEach((i, j) => { const cf = res.c[j]; if (Math.abs(cf) < 0.005) return; s += (s && cf > 0 ? '+' : '') + (Math.abs(Math.abs(cf) - 1) < 0.005 ? (cf < 0 ? '-' : '') : tn(cf, 2)) + '\\vec v_' + (i + 1); });
                    p.texPx('rel', '\\ct{\\vec v_' + (red + 1) + '}=' + (s || '\\vec 0'), 14, 14, { ax: 0, ay: 0, size: 15, bg: true });
                  }
                }
                const msg = r === 0 ? '零向量：什么也张不成' : r === 1 ? '只张成一条直线：不够' : n1 === 2 ? '张成整个平面，且互相独立：一组基' : '张成整个平面，但多了一支';
                p.labelPx(msg, p.W - 14, p.H - 14, { align: 'right', size: 12.5, color: r === 2 && n1 === 2 ? c.blue : c.ink2, bg: true });
              },
            }));
            for (let k = 0; k < 3; k++) {
              p.handle({
                get: () => V[k], color: () => (redundant(vs()) === k ? C().accent : C().gold), hidden: () => k >= n1,
                set: (x, y) => { let q = [U.clamp(snap(x), -3, 3), U.clamp(snap(y), -2, 2.4)]; q = snapDir(q, V.filter((_, i) => i !== k && i < n1)); V[k] = q; upd(); },
                onEnd: () => ctx.award('d4-basis'),
              });
            }
            const sg = W.seg([{ label: '1 支', value: 1 }, { label: '2 支', value: 2 }, { label: '3 支', value: 3 }], { value: n1, onChange: v => { n1 = v; upd(); } });
            F.controls.append(sg);
            F.setCaption('拖动箭头尖。两支快要共线时会吸到同一条直线上：这时它们只张成一条线。');
            const ro = W.readouts(fig);
            const rR = W.readout('张成的维数', { parent: ro, color: 'blue' });
            const rI = W.readout('线性无关？', { parent: ro });
            const rB = W.readout('是一组基吗？', { parent: ro });
            function upd() {
              const L1 = vs(), r = LA.spanDim(L1);
              rR.set(String(r)); rI.set(r === L1.length ? '是' : '否'); rB.set(r === 2 && L1.length === 2 ? '是' : '否');
              p.request();
            }
            upd();
          }

          /* ---------- 第二节：一个换一个，个数不变 ---------- */
          {
            const { text, fig } = L.split(body);
            U.paras(text, [
              '同一个平面，基有无穷多组。会不会有一组只要 2 支、另一组却要 3 支？**不会**——"维数"这个词，就靠这件事站住。',
              '道理是一个"替换"的游戏。手里有一组旧基 $\\vec e_1,\\vec e_2$，又来了两支线性无关的新向量{x|$\\vec w_1,\\vec w_2$}。先用旧基写出 $\\vec w_1=\\alpha\\vec e_1+\\beta\\vec e_2$。系数不全为 0，比如 $\\alpha\\ne0$，就用 $\\vec w_1$ 换掉 $\\vec e_1$：$\\{\\vec w_1,\\vec e_2\\}$ 仍是一组基——$\\vec e_1$ 能由它们凑回来。',
              '再用新的这组写出 $\\vec w_2$，换掉剩下的旧向量……每一步都是"一个新的换掉一个旧的"：个数不变，始终张成整个平面。右图按"换一支"。',
              '所以线性无关的向量，个数不会超过张成向量的个数：否则旧的换光了，多出来的新向量就能由已经换进来的那些凑出，与"无关"矛盾。两组基互相比，只能一样多。这个论证通常叫**施泰尼茨替换定理**。',
            ]);
            W.keybox(text, {
              title: '维数', tex: '\\dim V=\\text{任意一组基里向量的个数}',
              note: '与基的选法无关。$\\mathbb R^n$ 是 $n$ 维的。在 $n$ 维空间里：无关的至多 $n$ 支，张成的至少 $n$ 支，**恰好 $n$ 支无关的向量自动就是一组基**。第三章算出的幻方空间是 $9-6=3$ 维：本章后面会把那 3 个基幻方找出来。',
            });
            U.paras(text, [
              '这也说清了第二章留下的一件事：$\\mathbb R^3$ 的子空间，维数只能是 0、1、2、3（它的一组基线性无关，至多 3 支），所以只有四种——原点、过原点的直线、过原点的平面、整个空间。',
            ]);
            W.quiz(text, {
              q: '平面里能找到 3 支线性无关的向量吗？',
              options: ['不能：无关的最多 2 支', '能：只要三支两两不共线', '能：只要它们足够长', '不能：最多只有 1 支'],
              answer: 0, cols: 2,
              explain: '两两不共线还不够：前两支已经张成平面，第三支总能由它们凑出来。平面是 2 维的：无关的至多 2 支，张成的至少 2 支。',
              onResult: () => ctx.award('d4-dim'),
            });

            const Wv = [[1.4, 0.8], [-0.7, 1.5]];
            let B = null, stepK = 0, last = null, fail = false;
            function reset() { B = [{ v: [1, 0], lab: 'e_1', nw: false }, { v: [0, 1], lab: 'e_2', nw: false }]; stepK = 0; last = null; fail = false; }
            reset();
            function swap() {
              if (stepK >= 2 || fail) return;
              const w = Wv[stepK], res = LA.inSpan(B.map(b => b.v), w);
              const k = B.findIndex((b, i) => !b.nw && Math.abs(res.c[i]) > 1e-6);
              last = { w: stepK, c: res.c.slice(), labs: B.map(b => b.lab), out: k };
              if (k < 0) { fail = true; upd(); return; }
              B[k] = { v: w.slice(), lab: 'w_' + (stepK + 1), nw: true, old: B[k].lab };
              stepK++;
              if (stepK >= 2) ctx.award('d4-dim');
              upd();
            }
            const F = W.figure(fig, { title: '一支换一支', legend: [['ink', '旧基 $\\vec e_1,\\vec e_2$'], ['gold', '新向量 $\\vec w_1,\\vec w_2$'], ['blue', '当前这组基的格线']] });
            const p = new Plot(F.body, plane({
              xmin: -2.6, xmax: 2.8, ymin: -1.3, ymax: 2.4, height: 340,
              draw(p) {
                const c = C(), bv = B.map(b => b.v);
                lattice(p, bv[0], bv[1], { alpha: 0.3 });
                // 已被换掉的旧向量：淡淡的虚线
                [[1, 0], [0, 1]].forEach((e, i) => {
                  if (B.some(b => b.lab === 'e_' + (i + 1))) return;
                  p.seg(0, 0, e[0], e[1], { color: c.ink2, width: 1.6, dash: [5, 4], alpha: 0.5 });
                });
                // 还没换进来的新向量
                Wv.forEach((w, i) => {
                  if (i < stepK) return;
                  p.seg(0, 0, w[0], w[1], { color: c.gold, width: 1.8, dash: [6, 5], alpha: 0.75 });
                  tipLabel(p, 'pw' + i, '\\vec w_' + (i + 1), w, { color: 'gold', alpha: 0.75 });
                });
                B.forEach((b, i) => {
                  LA.arrow(p, b.v, { color: b.nw ? c.gold : c.ink2, width: 3.2 });
                  tipLabel(p, 'b' + i, '\\vec ' + b.lab, b.v, { color: b.nw ? 'gold' : 'ink' });
                });
                p.dot(0, 0, { color: c.ink, r: 3 });
                if (last) {
                  const w = last.w, cc = last.c;
                  let s = '\\vec w_' + (w + 1) + '=' + tn(cc[0]) + '\\,\\vec ' + last.labs[0] + (cc[1] < 0 ? '-' : '+') + tn(Math.abs(cc[1])) + '\\,\\vec ' + last.labs[1];
                  if (last.out >= 0) s += '\\ \\Rightarrow\\ \\text{换掉 }\\vec ' + last.labs[last.out];
                  p.texPx('eq', s, 14, 14, { ax: 0, ay: 0, size: 14.5, bg: true });
                }
                const msg = fail ? 'w₂ 与 w₁ 共线：它们本来就不是两支无关的向量' : stepK === 0 ? '旧基 {e₁, e₂}' : stepK === 1 ? '换了一支：{' + B.map(b => b.lab.replace('_', '')).join(', ') + '} 仍是一组基' : '旧的全换掉了：还是 2 支';
                p.labelPx(msg.replace(/e1/g, 'e₁').replace(/e2/g, 'e₂').replace(/w1/g, 'w₁').replace(/w2/g, 'w₂'), p.W - 14, p.H - 14, { align: 'right', size: 12.5, color: fail ? c.accent : c.ink2, bg: true });
              },
            }));
            for (let k = 0; k < 2; k++) {
              p.handle({
                get: () => Wv[k], color: 'gold', hidden: () => stepK > 0,
                set: (x, y) => { let q = [U.clamp(snap(x), -2.3, 2.5), U.clamp(snap(y), -1.1, 2.2)]; if (LA.norm(q) < 0.25) q = Wv[k]; q = snapDir(q, [Wv[1 - k]]); Wv[k] = q; reset(); upd(); },
              });
            }
            const bStep = W.btn('换一支', swap, { small: true, icon: 'step' });
            const bReset = W.btn('重来', () => { reset(); upd(); }, { small: true, kind: 'quiet', icon: 'undo' });
            F.controls.append(el('div', { class: 'btn-row' }, bStep, bReset));
            F.setCaption('开始之前可以拖动两支金色的新向量。每换一步，蓝色格线都重新铺满整个平面。');
            const ro = W.readouts(fig);
            const rB = W.readout('当前的基', { parent: ro });
            const rN = W.readout('个数', { parent: ro, color: 'blue' });
            const rS = W.readout('已换进来', { parent: ro, color: 'gold' });
            function upd() {
              rB.set(U.tex('\\{' + B.map(b => '\\vec ' + b.lab).join(',\\ ') + '\\}'));
              rN.set('2'); rS.set(stepK + ' / 2');
              bStep.disabled = stepK >= 2 || fail;
              p.request();
            }
            upd();
          }
        },
      },

      /* ================= 3 讲解：过三个点的抛物线 ================= */
      {
        id: 'lagrange', kind: 'lesson', title: '过三个点的抛物线',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '第一章说过，多项式也是向量：能相加、能伸缩，系数就是坐标。一条"次数不超过 2"的曲线 $p(x)=a_0+a_1x+a_2x^2$ 要 3 个系数。**可手里常常只有曲线经过的几个点（测量数据就是这样）——能不能直接拿这几个点的高度当坐标？**' });
          U.paras(text, [
            '**系数基** $1,\\ x,\\ x^2$：它们张成所有次数 ≤ 2 的多项式；也线性无关——$a_0+a_1x+a_2x^2$ 处处为 0，三个系数只能全是 0（不为零的二次式至多两个根）。所以这个空间是 3 维的。',
            '**另一组基**：先定下三个不同的横坐标 $x_0,x_1,x_2$。{i|$L_0$} 在 $x_0$ 处等于 1，在 $x_1$、$x_2$ 处等于 0：$$\\ci{L_0(x)}=\\frac{(x-x_1)(x-x_2)}{(x_0-x_1)(x_0-x_2)},$${j|$L_1$}、{k|$L_2$} 同理。它们各管一个点，就像 $\\hat\\imath,\\hat\\jmath,\\hat k$ 各管一个坐标。',
            '于是经过 $(x_i,y_i)$ 的曲线就是 $$\\cx{p}=y_0\\,\\ci{L_0}+y_1\\,\\cj{L_1}+y_2\\,\\ck{L_2}:$$在 $x_0$ 处只有 $L_0$ 不为 0，值正好是 $y_0$。**三个高度，就是 $p$ 在这组基下的坐标。**',
          ]);
          W.keybox(text, {
            title: '多项式空间的维数', tex: '\\dim\\{\\text{次数}\\le n\\text{ 的多项式}\\}=n+1',
            note: '过 $n+1$ 个横坐标不同的点，**恰有一条**次数 ≤ n 的多项式曲线。1795 年，拉格朗日在巴黎新开办的师范学校讲课时写出了这组基（华林 1779 年、欧拉 1783 年已经得到过同样的公式）。',
          });
          U.paras(text, [
            '右图拖动{x|金色}的点（上下改高度，左右改位置）。细线是各条基曲线乘上自己的高度，它们一加，就是金色的曲线。把点数换成 4：曲线成了三次的，基曲线也多了一条——4 维。',
          ]);
          W.quiz(text, {
            q: '平面上 5 个横坐标各不相同的点，经过它们、次数不超过 4 的多项式曲线有几条？',
            options: ['恰好 1 条', '一条也没有', '无穷多条', '要看点的位置'], answer: 0, cols: 2,
            explain: '次数 ≤ 4 的多项式是 5 维的，5 个高度就是它在拉格朗日基下的 5 个坐标：一列坐标恰好对应一个向量。只给 4 个点，就有无穷多条（还剩一维的自由）；给 6 个点，一般一条也没有。',
            onResult: () => ctx.award('d4-poly'),
          });

          let np = 3, weighted = true;
          const PTS = {
            2: [[-1.2, 0.4], [1.3, 2.0]],
            3: [[-1, 2], [0, 0.5], [1, 1]],
            4: [[-1.6, 1.4], [-0.5, -0.2], [0.6, 1.7], [1.6, 0.5]],
          };
          const cur = () => PTS[np];
          const F = W.figure(fig, { title: '曲线 = 基曲线 × 高度，再相加', legend: [['gold', '$p$'], ['green', '$L_0$'], ['accent', '$L_1$'], ['blue', '$L_2$'], ['violet', '$L_3$']] });
          const p = new Plot(F.body, plane({
            xmin: -2.4, xmax: 2.4, ymin: -1.6, ymax: 3.2, equal: false, height: 330,
            draw(p) {
              const c = C(), P = cur(), xs = P.map(q => q[0]), ys = P.map(q => q[1]);
              P.forEach((q, i) => {
                const Li = lagL(xs, i), sc = weighted ? ys[i] : 1;
                p.fn(x => sc * Li(x), { color: c[BC[i]], width: 1.6, alpha: 0.8, glow: false });
                if (!weighted) xs.forEach((xj, j) => p.dot(xj, i === j ? 1 : 0, { color: c[BC[i]], r: i === j ? 4.2 : 2.6, glow: false }));
                p.seg(q[0], 0, q[0], q[1], { color: c.ink2, width: 1, dash: [3, 4], alpha: 0.5 });
              });
              const a = coefOf(xs, ys);
              if (a) p.fn(x => peval(a, x), { color: c.gold, width: 3.4 });
            },
          }));
          for (let k = 0; k < 4; k++) {
            p.handle({
              get: () => cur()[k] || [0, 0], hidden: () => k >= np, color: 'gold', r: 8,
              set: (x, y) => {
                const P = cur(), lo = k ? P[k - 1][0] + 0.3 : -2.2, hi = k < np - 1 ? P[k + 1][0] - 0.3 : 2.2;
                P[k] = [U.clamp(snap(x, 0.05, 0.06), lo, hi), U.clamp(snap(y, 0.05, 0.06), -1.4, 3)];
                upd();
              },
            });
          }
          const eq = eqStrip(F);
          const sg = W.seg([{ label: '2 个点', value: 2 }, { label: '3 个点', value: 3 }, { label: '4 个点', value: 4 }], { value: np, onChange: v => { np = v; if (v !== 3) ctx.award('d4-poly'); upd(); } });
          F.controls.append(sg, toggleEl('基曲线乘上高度', weighted, v => { weighted = v; upd(); }));
          F.setCaption('关掉"乘上高度"，看基曲线本来的样子：每一条只在自己的点上是 1，在别的点上都是 0。');
          const ro = W.readouts(fig); ro.classList.add('z4d-ro');
          const rA = W.readout('系数坐标 $(a_0,a_1,\\dots)$', { parent: ro });
          const rY = W.readout('拉格朗日坐标 $(y_0,y_1,\\dots)$', { parent: ro, color: 'gold' });
          const rD = W.readout('维数', { parent: ro });
          function upd() {
            const P = cur(), xs = P.map(q => q[0]), ys = P.map(q => q[1]), a = coefOf(xs, ys) || ys.map(() => 0);
            rA.set(vstr(a)); rY.set(vstr(ys)); rD.set(String(np) + '（次数 ≤ ' + (np - 1) + '）');
            eq.set(U.tex('\\cx{p(x)}=' + polyTex(a) + '=' + ys.map((y, i) => tn(y) + BM[i] + '{L_' + i + '}').join('+').replace(/\+-/g, '-')));
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 讲解：两个数定下一整列 ================= */
      {
        id: 'recurrence', kind: 'lesson', title: '两个数定下一整列',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '斐波那契数列 $0,1,1,2,3,5,\\dots$ 有无穷多项；满足同一条规律 $a_{n+2}=a_{n+1}+a_n$ 的数列也有无穷多个。**每一列都是"无穷长的向量"——它们组成的空间有多大？要几个数才说得清其中一列？**' });
          U.paras(text, [
            '两个满足这条规律的数列逐项相加，和还满足它；乘一个数也是。所以它们组成一个向量空间（第一章：数列也是向量）。',
            '可只要知道前两项 $a_0,a_1$，后面每一项都被规律定死了。所以"前两项"就是一组坐标，这个空间是 **2 维**的——尽管每一列都有无穷多项。对应的基是两列数：$$\\ci{\\vec e}=(1,0,1,1,2,3,\\dots),\\qquad\\cj{\\vec f}=(0,1,1,2,3,5,\\dots).$$',
            '另一组更好用的基：几何数列 $\\lambda^n$。它满足规律，当且仅当 $\\lambda^2=\\lambda+1$，两个根正是 $\\varphi=\\tfrac{1+\\sqrt5}2\\approx1.618$ 与 $\\psi=\\tfrac{1-\\sqrt5}2\\approx-0.618$（卷二第四章的特征值）。',
          ]);
          W.keybox(text, {
            title: '数列的坐标', tex: 'a_n=c_1\\,\\ci{\\varphi^n}+c_2\\,\\cj{\\psi^n}',
            note: '$(c_1,c_2)$ 就是这列数在基 $\\{\\varphi^n,\\psi^n\\}$ 下的坐标。斐波那契数的坐标是 $\\big(\\tfrac1{\\sqrt5},-\\tfrac1{\\sqrt5}\\big)$——这正是卷二的比内公式。',
          });
          U.paras(text, [
            '右图上方是"前两项"组成的平面：每个点就是一整列数。绿、朱两条直线是基 $\\varphi^n$、$\\psi^n$ 的方向。拖动{x|金色}的点，下方的整列数跟着变，并拆成 $\\varphi^n$ 的一份与 $\\psi^n$ 的一份。',
            '注意 $\\psi^n$ 那一份越来越小（$|\\psi|<1$），所以只要 $c_1\\ne0$，往后几乎只剩 $c_1\\varphi^n$：每一项约是前一项的 1.618 倍。',
          ]);
          W.quiz(text, {
            q: '满足 $a_{n+3}=a_{n+2}+a_{n+1}+a_n$ 的数列组成的空间是几维？',
            options: ['3 维', '2 维', '4 维', '无穷维'], answer: 0, cols: 4,
            explain: '前三项定下一切：坐标是 $(a_0,a_1,a_2)$。一般地，"每一项由前 $k$ 项线性地决定"的数列组成 $k$ 维空间。',
          });

          let a0 = 0, a1 = 1;
          const NB = 10;
          const coords = () => [(a1 - PSI * a0) / S5, (PHI * a0 - a1) / S5];
          const seq = (n = NB) => { const s = [a0, a1]; while (s.length <= n) s.push(s[s.length - 1] + s[s.length - 2]); return s; };
          const F = W.figure(fig, { title: '前两项的平面，与整列数', legend: [['gold', '这一列数'], ['green', '$c_1\\varphi^n$'], ['accent', '$c_2\\psi^n$']] });
          const p = new Plot(F.body, plane({
            xmin: -3.2, xmax: 3.2, ymin: -2.4, ymax: 2.6, height: 230, xlabel: 'a₀', ylabel: 'a₁',
            draw(p) {
              const c = C(), [c1, c2] = coords(), u1 = [1, PHI], u2 = [1, PSI];
              [[u1, c.green], [u2, c.accent]].forEach(([u, col]) => p.seg(-9 * u[0], -9 * u[1], 9 * u[0], 9 * u[1], { color: col, width: 1.6, alpha: 0.6 }));
              p.tex('l1', '\\ci{\\varphi^n}', 1.45, 1.45 * PHI, { dx: 14, size: 13, bg: true });
              p.tex('l2', '\\cj{\\psi^n}', 2.6, 2.6 * PSI, { dy: -14, size: 13, bg: true });
              const m = [c1 * u1[0], c1 * u1[1]];
              p.seg(0, 0, m[0], m[1], { color: c.green, width: 2.2, dash: [6, 4] });
              p.seg(m[0], m[1], a0, a1, { color: c.accent, width: 2.2, dash: [6, 4] });
              p.dot(0, 0, { color: c.ink, r: 3 });
              p.dot(a0, a1, { color: c.gold, r: 5 });
            },
          }));
          p.handle({ get: () => [a0, a1], set: (x, y) => { a0 = U.clamp(snap(x), -3, 3); a1 = U.clamp(snap(y), -2.2, 2.4); upd(); }, color: 'gold', r: 8 });
          const q = new Plot(F.body, {
            xmin: -0.7, xmax: NB + 0.7, ymin: -1, ymax: 1, height: 160, grid: false, axes: false,
            draw(q) {
              const c = C(), s = seq(), [c1, c2] = coords();
              const M = Math.max(1, ...s.map(Math.abs), ...s.map((_, n) => Math.abs(c1 * Math.pow(PHI, n))));
              q.camera(-0.7, NB + 0.7, -M * 1.22, M * 1.25);
              q.seg(-0.7, 0, NB + 0.7, 0, { color: c.axis, width: 1, glow: false });
              s.forEach((v, n) => {
                q.rect(n - 0.3, 0, 0.6, v, { fill: Theme.a('gold', 0.55), color: c.gold, width: 1, glow: false });
                q.dot(n - 0.12, c1 * Math.pow(PHI, n), { color: c.green, r: 3, glow: false });
                q.dot(n + 0.12, c2 * Math.pow(PSI, n), { color: c.accent, r: 3, glow: false });
                q.labelPx(String(n), q.X(n), q.H - 8, { align: 'center', size: 10.5, color: c.muted, num: true });
                if (n <= 9) q.label(LA.fmt(v, Math.abs(v) >= 10 ? 0 : 1), n, v, { align: 'center', dy: v >= 0 ? -9 : 9, size: 10.5, color: c.ink2, num: true });
              });
              q.labelPx('n', q.W - 8, q.H - 8, { align: 'right', size: 11, color: c.muted, math: true });
            },
          });
          const preset = (x, y) => { a0 = x; a1 = y; upd(); };
          F.controls.append(el('div', { class: 'btn-row' },
            W.btn('斐波那契', () => preset(0, 1), { small: true }),
            W.btn('只有 $\\varphi^n$', () => preset(1, PHI), { small: true, kind: 'quiet' }),
            W.btn('只有 $\\psi^n$', () => preset(1, PSI), { small: true, kind: 'quiet' })));
          F.setCaption('下方每根金色柱是一项 $a_n$；绿点、朱点是它的两份。柱高按最大的一项自动缩放。');
          const ro = W.readouts(fig); ro.classList.add('z4d-ro');
          const rS = W.readout('前两项 $(a_0,a_1)$', { parent: ro, color: 'gold' });
          const rC = W.readout('坐标 $(c_1,c_2)$', { parent: ro });
          const r20 = W.readout('$a_{20}$', { parent: ro });
          function upd() {
            const [c1, c2] = coords();
            rS.set(vstr([a0, a1], 3)); rC.set(vstr([c1, c2], 3));
            r20.set(LA.fmt(seq(20)[20], 2));
            p.request(); q.request();
          }
          upd();
        },
      },

      /* ================= 6 讲解：三个数定下一个幻方 ================= */
      {
        id: 'magicbasis', kind: 'lesson', title: '三个数定下一个幻方',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '第三章行化简算出：8 条"和相等"的约束里只有 6 条是独立的，所以幻方空间是 $9-6=3$ 维。可"3 维"还只是一个数。**能不能真的找出 3 个幻方，让所有的幻方都由它们凑出来？**' });
          U.paras(text, [
            '19 世纪的法国数学家卢卡斯（"卢卡斯数"就以他命名）写下了 $3\\times3$ 幻方的通式：中心记作 $c$，再取两个数 $a$、$b$——$$\\cx{M}=\\begin{bmatrix}c-b&c+a+b&c-a\\\\c-a+b&c&c+a-b\\\\c+a&c-a-b&c+b\\end{bmatrix}.$$每行、每列、每条对角线的和都是 $3c$。',
            '按 $c$、$a$、$b$ 拆开，就是三个"基幻方"的组合：$$\\cx{M}=c\\,\\ci{J}+a\\,\\cj{M_a}+b\\,\\ck{M_b},$$$J$ 是全 1 的数阵，$M_a=\\begin{bmatrix}0&1&-1\\\\-1&0&1\\\\1&-1&0\\end{bmatrix}$，$M_b=\\begin{bmatrix}-1&1&0\\\\1&0&-1\\\\0&-1&1\\end{bmatrix}$，它们各自的每条线和都是 3、0、0。',
            '它们**线性无关**：看中心和下面两个角，分别是 $c$、$c+a$、$c+b$——组合成零数阵，只能 $c=a=b=0$。至于**张成**，不必一个个去验证：幻方空间是 3 维的，3 支无关的向量自动就是一组基（上一幕）。',
          ]);
          W.keybox(text, {
            title: '坐标：空间 ≅ ℝ³', tex: '\\cx{M}=c\\,\\ci{J}+a\\,\\cj{M_a}+b\\,\\ck{M_b}\\ \\longleftrightarrow\\ (\\ci{c},\\cj{a},\\ck{b})\\in\\mathbb R^3',
            note: '幻方相加、乘一个数，就是三个坐标相加、乘一个数。洛书 $=5J+3M_a+1M_b$，坐标 $(5,3,1)$。',
          });
          U.paras(text, [
            '右图：中心与下面两个角是三个"自由格"（金框）。上下拖动它们，或点一下格子的上半、下半；其余六格自动填好，8 条线的和始终相等。坐标是用 `LA.inSpan` 实时解出来的。',
            '切到"九格随便填"，九个格子都能改。改坏了的数阵凑不出来——它不在这个空间里，也就没有坐标。',
          ]);
          W.quiz(text, {
            q: '把洛书顺时针转 90° 得到 $\\begin{bmatrix}8&3&4\\\\1&5&9\\\\6&7&2\\end{bmatrix}$。它的坐标 $(c,a,b)$ 是？',
            options: ['$(5,\\,1,\\,-3)$', '$(5,\\,3,\\,1)$', '$(5,\\,-3,\\,1)$', '$(15,\\,1,\\,-3)$'], answer: 0, cols: 2,
            explain: '中心 $c=5$；左下角 $c+a=6$，$a=1$；右下角 $c+b=2$，$b=-3$。转了 90°，$(a,b)$ 从 $(3,1)$ 变成了 $(1,-3)$——第七章会回到这件事。',
            wrongExplain: '看中心与下面两个角：$c=5$，$c+a=6$，$c+b=2$，所以是 $(5,1,-3)$。$c$ 是中心，不是幻和 15。',
            onResult: () => ctx.award('d4-coord'),
          });

          let mode = 'three', M = LA.MAGIC.LOSHU.flat();
          const FREE = new Set([4, 6, 8]), ALL = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]);
          const fill3 = () => { const c0 = M[4]; M = LA.MAGIC.LUCAS(c0, M[6] - c0, M[8] - c0).flat(); };
          const sums = () => LA.MAGIC.lines(3).map(l => l.reduce((s, k) => s + M[k], 0));
          const coord = () => { const r = LA.inSpan(B3, M); return r.ok ? r.c : null; };
          let lay = null, sc = null;
          const F = W.figure(fig, { title: '中心与两个角定下整个幻方', legend: [['gold', '幻方 $M$'], ['green', '$J$'], ['accent', '$M_a$'], ['blue', '$M_b$']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 330, grid: false, axes: false, cursor: 'ns-resize',
            draw(p) {
              const c = C(), W0 = p.W, H0 = p.H, s = Math.min(70, H0 * 0.19, W0 * 0.13), x0 = Math.max(14, W0 * 0.06), y0 = Math.max(30, (H0 - 3 * s) / 2 - 8);
              lay = { x0, y0, s, n: 3 };
              const ed = mode === 'three' ? FREE : ALL, S = sums(), ok = S.every(v => Math.abs(v - S[0]) < 1e-9), cc = coord();
              gridPx(p, x0, y0, s, 3, { vals: M, edit: ed, hot: sc ? sc.hot : -1, size: Math.round(s * 0.4), color: k => (ed.has(k) ? c.gold : c.ink) });
              // 线和：行在右、列在下、两条对角线在角上
              const lab = (v, x, y, al) => p.labelPx(LA.fmt(v, 2), x, y, { align: al || 'center', size: 11.5, mono: true, color: ok ? c.gold : (Math.abs(v - S[0]) < 1e-9 ? c.ink2 : c.accent) });
              for (let i = 0; i < 3; i++) lab(S[i], x0 + 3 * s + 8, y0 + (i + 0.5) * s, 'left');
              for (let j = 0; j < 3; j++) lab(S[3 + j], x0 + (j + 0.5) * s, y0 + 3 * s + 13);
              lab(S[6], x0 + 3 * s + 8, y0 + 3 * s + 13, 'left');
              lab(S[7], x0 + 3 * s + 8, y0 - 12, 'left');
              p.labelPx(ok ? '幻和 ' + LA.fmt(S[0], 2) : '线和不等', x0, y0 - 14, { size: 11.5, color: ok ? c.gold : c.accent });
              // 右边：= c·J + a·M_a + b·M_b
              const rx = x0 + 3 * s + 58, s2 = Math.max(12, Math.min(26, (H0 - 40) / 11, (W0 - rx - 64) / 3));
              if (cc) {
                [0, 1, 2].forEach(k => {
                  const yy = 18 + k * (3 * s2 + 14) + (H0 - 3 * (3 * s2 + 14) - 18) / 2;
                  p.labelPx((k ? '+ ' : '= ') + LA.fmt(cc[k], 2) + ' ×', rx + 52, yy + 1.5 * s2, { align: 'right', size: 13, mono: true, color: c[BC[k]] });
                  gridPx(p, rx + 60, yy, s2, 3, { vals: B3[k], size: Math.round(s2 * 0.52), color: c[BC[k]] });
                });
              } else {
                p.labelPx('不是幻方：', rx + 10, H0 / 2 - 12, { size: 13, color: c.accent });
                p.labelPx('凑不出来，没有坐标', rx + 10, H0 / 2 + 10, { size: 13, color: c.accent });
              }
            },
          });
          sc = scrubber(p, {
            layout: () => lay,
            can: k => (mode === 'three' ? FREE.has(k) : true),
            get: k => M[k],
            set: (k, v) => { M[k] = U.clamp(v, -20, 30); if (mode === 'three') fill3(); upd(); },
            onEnd: () => { if (coord()) ctx.award('d4-coord'); },
          });
          p.pointer(sc);
          const sgM = W.seg([{ label: '三格定全局', value: 'three' }, { label: '九格随便填', value: 'nine' }], { value: mode, onChange: v => { mode = v; if (v === 'three') fill3(); upd(); } });
          const sgP = W.seg([{ label: '洛书', value: 'lo' }, { label: '$J$', value: 'J' }, { label: '$M_a$', value: 'a' }, { label: '$M_b$', value: 'b' }], {
            value: 'lo', onChange: v => { M = v === 'lo' ? LA.MAGIC.LOSHU.flat() : B3[{ J: 0, a: 1, b: 2 }[v]].slice(); upd(); },
          });
          F.controls.append(sgM, sgP);
          F.setCaption('格子外的小数是各条线的和：右边是三行，下面是三列，右上、右下角是两条对角线。');
          const ro = W.readouts(fig); ro.classList.add('z4d-ro');
          const rS = W.readout('幻和', { parent: ro, color: 'gold' });
          const rC = W.readout('坐标 $(c,a,b)$', { parent: ro });
          const rF = W.readout('能随便填的格子', { parent: ro });
          function upd() {
            const S = sums(), ok = S.every(v => Math.abs(v - S[0]) < 1e-9), cc = coord();
            rS.set(ok ? LA.fmt(S[0], 2) : '—');
            rC.set(cc ? U.tex('(' + cc.map((v, k) => BM[k] + '{' + tn(v) + '}').join(',') + ')') : '不在幻方空间里');
            rF.set(mode === 'three' ? '3 个' : '9 个（但只有 3 个"自由"）');
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用 · 字体设计：控制点就是坐标 ================= */
      {
        id: 'bezier', kind: 'world', tag: '字体设计', title: '控制点就是坐标',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '汽车车身的曲面，过去靠木模和样板一点点修出来。20 世纪五六十年代，法国的汽车厂开始用计算机描述曲线：雪铁龙的德卡斯特里奥找到了一种只靠"按比例取点"就能画出曲线的算法，公司却把它当作机密；雷诺的工程师贝塞尔在 UNISURF 系统里用上了同样的曲线并公开发表，曲线便以他的名字命名。',
            '今天，屏幕上每个字母的轮廓都是一段段这样的曲线拼成的：TrueType 字体用二次的，PostScript 字体用三次的。',
            '三次的一段由 4 个**控制点**决定：$$\\cx{B(t)}=\\ci{(1-t)^3}P_0+\\cj{3t(1-t)^2}P_1+\\ck{3t^2(1-t)}P_2+\\cb{t^3}P_3,$$$t$ 从 0 走到 1。四个权重叫**伯恩斯坦多项式**——伯恩斯坦 1912 年为了证明另一个定理引入的。',
            '右图拖动 4 个控制点；拖 $t$（或下方图里的金点）：下方四条曲线在 $t$ 处的高度，就是此刻四个控制点各占的权重（上方控制点外的光圈也跟着变大变小）。打开"德卡斯特里奥作图"：按比例 $t$ 取点、再取点、再取点，最后一个点正好落在曲线上。',
          ]);
          W.quiz(text, {
            q: '四个权重加起来，总是多少？',
            options: ['1', '$t$', '4', '要看控制点在哪里'], answer: 0, cols: 4,
            explain: '$(1-t)^3+3t(1-t)^2+3t^2(1-t)+t^3=\\big((1-t)+t\\big)^3=1$（二项式展开）。所以 $B(t)$ 是四个控制点的加权平均，曲线总落在控制点围成的凸多边形里。',
          });
          W.callout(text, {
            kind: 'note', title: '这里的线性代数',
            text: '伯恩斯坦多项式是"次数 ≤ 3 的多项式"这个 4 维空间的又一组基（前面见过系数基和拉格朗日基）。曲线的横坐标 $x(t)$ 在这组基下的坐标，就是四个控制点的横坐标；纵坐标同理。设计师偏爱这组基，是因为它的坐标"看得见"：拖哪个点，曲线就往哪边走。',
          });

          const P = [[0.3, 0.3], [0.55, 2.3], [3.2, -0.2], [3.6, 2.1]];
          let t = 0.4, cast = true;
          const bern = [u => (1 - u) ** 3, u => 3 * u * (1 - u) ** 2, u => 3 * u * u * (1 - u), u => u ** 3];
          const Bt = u => [0, 1].map(r => bern.reduce((s, f, i) => s + f(u) * P[i][r], 0));
          const lerp2 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
          const F = W.figure(fig, { title: '一段三次贝塞尔曲线', legend: [['gold', '曲线'], ['green', '$P_0$'], ['accent', '$P_1$'], ['blue', '$P_2$'], ['violet', '$P_3$']] });
          const p = new Plot(F.body, plane({
            xmin: -0.3, xmax: 4.1, ymin: -0.7, ymax: 2.75, height: 250, xstep: 1, ystep: 1,
            draw(p) {
              const c = C(), w = bern.map(f => f(t)), Q = Bt(t);
              p.px(g => {
                P.forEach((q, i) => { g.beginPath(); g.arc(p.X(q[0]), p.Y(q[1]), 6 + 26 * w[i], 0, Math.PI * 2); g.fillStyle = Theme.a(BC[i], 0.2); g.fill(); });
              });
              p.path(P, { color: c.ink2, width: 1.2, dash: [5, 4], alpha: 0.7 });
              p.param(u => Bt(u)[0], u => Bt(u)[1], 0, 1, { color: c.gold, width: 3.4, n: 160 });
              if (cast) {
                const L1 = [0, 1, 2].map(i => lerp2(P[i], P[i + 1], t)), L2 = [0, 1].map(i => lerp2(L1[i], L1[i + 1], t));
                p.path(L1, { color: c.muted, width: 1.3, alpha: 0.9, glow: false });
                p.path(L2, { color: c.ink2, width: 1.5, alpha: 0.9, glow: false });
                L1.forEach(q => p.dot(q[0], q[1], { color: c.muted, r: 3, glow: false }));
                L2.forEach(q => p.dot(q[0], q[1], { color: c.ink2, r: 3.2, glow: false }));
              }
              p.dot(Q[0], Q[1], { color: c.gold, r: 6, halo: true });
              P.forEach((q, i) => p.tex('P' + i, BM[i] + '{P_' + i + '}', q[0], q[1], { dx: 16, dy: -14, size: 14 }));
            },
          }));
          P.forEach((_, i) => p.handle({ get: () => P[i], color: BC[i], set: (x, y) => { P[i] = [U.clamp(snap(x, 0.05, 0.05), -0.2, 4), U.clamp(snap(y, 0.05, 0.05), -0.6, 2.65)]; upd(); } }));
          const q = new Plot(F.body, {
            xmin: -0.04, xmax: 1.04, ymin: -0.12, ymax: 1.12, height: 135, grid: false, axes: false,
            draw(q) {
              const c = C();
              q.seg(0, 0, 1, 0, { color: c.axis, width: 1, glow: false });
              q.seg(0, 1, 1, 1, { color: c.axis, width: 1, dash: [3, 4], alpha: 0.6, glow: false });
              q.seg(t, -0.05, t, 1.05, { color: c.gold, width: 1.2, alpha: 0.7, glow: false });
              bern.forEach((f, i) => { q.fn(f, { from: 0, to: 1, color: c[BC[i]], width: 2 }); q.dot(t, f(t), { color: c[BC[i]], r: 4 }); });
              q.labelPx('0', q.X(0), q.H - 7, { align: 'center', size: 10.5, color: c.muted, num: true });
              q.labelPx('1', q.X(1), q.H - 7, { align: 'center', size: 10.5, color: c.muted, num: true });
              q.labelPx('权重 1', q.X(0) + 4, q.Y(1) - 8, { size: 10.5, color: c.muted });
            },
          });
          q.handle({ get: () => [t, 0], color: 'gold', r: 6.5, set: x => { t = U.clamp(x, 0, 1); st.value = t; upd(); } });
          const st = W.slider({ label: '$t$', min: 0, max: 1, step: 0.01, value: t, onInput: v => { t = v; upd(); } });
          F.controls.append(st, toggleEl('德卡斯特里奥作图', cast, v => { cast = v; upd(); }));
          const ro = W.readouts(fig); ro.classList.add('z4d-ro');
          const rW = W.readout('四个权重', { parent: ro });
          const rS = W.readout('权重之和', { parent: ro });
          const rB = W.readout('$B(t)$', { parent: ro, color: 'gold' });
          function upd() {
            const w = bern.map(f => f(t));
            rW.set(U.tex(w.map((v, i) => BM[i] + '{' + v.toFixed(2) + '}').join(',\\ ')));
            rS.set(LA.fmt(w.reduce((s, v) => s + v, 0), 6));
            rB.set(vstr(Bt(t)));
            p.request(); q.request();
          }
          upd();
        },
      },

      /* ================= 8 应用 · 机器学习：维数灾难 ================= */
      {
        id: 'curse', kind: 'world', tag: '机器学习', title: '维数灾难',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1957 年，美国数学家贝尔曼在《动态规划》一书里，把"变量一多，计算量和需要的数据就爆炸式增长"这种困难叫作**维数灾难**（curse of dimensionality）。',
            '一个直观：在 $d$ 维的单位立方体里取一个小立方体，让它装下 **10%** 的体积。边长 $s$ 要满足 $s^d=0.1$，即 $s=0.1^{1/d}$。1 维取 0.1 就够；2 维要 0.32；3 维要 0.46；10 维要 0.79；100 维要 0.98——差不多是整条边。',
            '也就是说，在高维空间里，"装下一成数据的邻域"差不多和整个空间一样宽："附近"已经不附近了。拖动右图的 $d$。',
            '机器学习里这很常见：一张 $28\\times28$ 的灰度手写数字图（著名的 MNIST 数据集），就是 784 维空间里的一个向量。要在每个方向上每隔 0.1 放一个样本，得放 $10^{784}$ 个——数据永远是稀疏的。',
          ]);
          W.quiz(text, {
            q: '在 10 维的单位立方体里，每条边都只取中间的 80%（两头各去掉 10%），留下的"内核"占总体积的多少？',
            options: ['约 11%', '80%', '约 50%', '约 90%'], answer: 0, cols: 4,
            explain: '$0.8^{10}\\approx0.107$。剩下的 89% 都挤在"外皮"上：高维立方体的体积几乎全在边界附近。',
          });
          W.callout(text, {
            kind: 'note', title: '这里的线性代数',
            text: '维数是独立方向的个数：每多一个方向，体积就多乘一个因子 $s$。好在真实的数据往往贴着一个低维的子空间（或曲面）——卷三的主成分分析正是去找它：把维数降下来，灾难就轻得多。',
          });

          let d = 3, q0 = 0.1;
          const F = W.figure(fig, { title: '装下一成体积的小立方体', legend: [['gold', '小立方体（邻域）'], ['ink', '单位立方体']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C(), g = p.ctx, W0 = p.W, H0 = p.H, s = Math.pow(q0, 1 / d);
              /* 左：图 */
              const lw = W0 * 0.44, cx = lw / 2 + 8, cy = H0 / 2 + 4, side = Math.min(lw * 0.62, H0 * 0.56);
              if (d === 1) {
                const x0 = cx - side / 2, y = cy;
                p.px(() => { g.strokeStyle = c.ink2; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + side, y); g.stroke(); g.strokeStyle = c.gold; g.lineWidth = 6; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + side * s, y); g.stroke(); });
                p.labelPx('0', x0, y + 16, { align: 'center', size: 11, num: true, color: c.muted });
                p.labelPx('1', x0 + side, y + 16, { align: 'center', size: 11, num: true, color: c.muted });
                p.labelPx('s', x0 + side * s, y - 14, { align: 'center', size: 13, math: true, color: c.gold });
              } else if (d === 2) {
                const x0 = cx - side / 2, y0 = cy - side / 2;
                p.px(() => { g.fillStyle = Theme.a('gold', 0.35); g.fillRect(x0, y0 + side * (1 - s), side * s, side * s); g.strokeStyle = c.gold; g.lineWidth = 1.6; g.strokeRect(x0, y0 + side * (1 - s), side * s, side * s); g.strokeStyle = c.ink2; g.lineWidth = 1.6; g.strokeRect(x0, y0, side, side); });
                p.labelPx('s', x0 + side * s / 2, y0 + side + 14, { align: 'center', size: 13, math: true, color: c.gold });
              } else if (d === 3) {
                const cam = LA.cam({ yaw: -0.62, pitch: 0.4, scale: side * 0.72, cx: cx - side * 0.05, cy: cy + side * 0.36 });
                const box = (k, o) => { const V = []; for (let m = 0; m < 8; m++) V.push([(m & 1) * k, ((m >> 1) & 1) * k, ((m >> 2) & 1) * k]); [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]].forEach(f => LA.poly3(p, cam, f.map(i => V[i]), o)); };
                box(s, { fill: c.gold, fillAlpha: 0.2, color: c.gold, width: 1.2, glow: false });
                box(1, { color: c.ink2, width: 1.2, alpha: 0.75, glow: false });
              } else {
                const nb = Math.min(d, 12), bh = Math.min(14, (H0 - 84) / nb - 5), x0 = 22, bw = lw - 40, y0 = 52 + Math.max(0, (H0 - 84 - nb * (bh + 5)) / 2);
                for (let k = 0; k < nb; k++) {
                  const y = y0 + k * (bh + 5);
                  p.px(() => { g.strokeStyle = Theme.a(c.ink2, 0.8); g.lineWidth = 1; g.strokeRect(x0 + 0.5, y + 0.5, bw, bh); g.fillStyle = Theme.a('gold', 0.5); g.fillRect(x0 + 1, y + 1, (bw - 1) * s, bh - 1); });
                }
                p.labelPx(d > 12 ? '每条边都取到 s（共 ' + d + ' 条，只画 12 条）' : '每条边都取到 s（共 ' + d + ' 条）', x0, y0 - 12, { size: 11.5, color: c.ink2 });
              }
              p.labelPx(d + ' 维：s = ' + s.toFixed(3), cx, 16, { align: 'center', size: 13, mono: true, color: c.gold });
              /* 右：s 随 d 变化（横轴对数） */
              const gx0 = W0 * 0.54, gx1 = W0 - 18, gy0 = 26, gy1 = H0 - 34;
              const X = dd => gx0 + Math.log10(dd) / 2 * (gx1 - gx0), Y = v => gy1 - v * (gy1 - gy0);
              p.px(() => {
                g.strokeStyle = c.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(gx0, gy0 - 6); g.lineTo(gx0, gy1); g.lineTo(gx1 + 4, gy1); g.stroke();
                g.setLineDash([3, 4]); g.beginPath(); g.moveTo(gx0, Y(1)); g.lineTo(gx1, Y(1)); g.stroke(); g.setLineDash([]);
                [0.1, 0.01].forEach(qq => {
                  g.beginPath();
                  for (let k = 0; k <= 200; k++) { const dd = Math.pow(10, k / 100); const xx = X(dd), yy = Y(Math.pow(qq, 1 / dd)); if (k) g.lineTo(xx, yy); else g.moveTo(xx, yy); }
                  g.strokeStyle = qq === q0 ? c.gold : Theme.a(c.ink2, 0.4); g.lineWidth = qq === q0 ? 2.6 : 1.3; g.stroke();
                });
              });
              [1, 2, 3, 5, 10, 20, 50, 100].forEach(dd => p.labelPx(String(dd), X(dd), gy1 + 12, { align: 'center', size: 10.5, num: true, color: c.muted }));
              [0, 0.5, 1].forEach(v => p.labelPx(String(v), gx0 - 6, Y(v), { align: 'right', size: 10.5, num: true, color: c.muted }));
              p.labelPx('维数 d', gx1, gy1 + 26, { align: 'right', size: 11, color: c.muted });
              p.labelPx('边长 s', gx0 + 6, gy0 - 10, { size: 11, color: c.muted });
              p.dot(p.ix(X(d)), p.iy(Y(s)), { color: c.gold, r: 5.5, halo: true });
            },
          });
          const sd = W.slider({ label: '维数 $d$', min: 1, max: 100, step: 1, value: d, fmt: v => String(Math.round(v)), onInput: v => { d = Math.round(v); upd(); } });
          const sq = W.seg([{ label: '装下 10%', value: 0.1 }, { label: '装下 1%', value: 0.01 }], { value: q0, onChange: v => { q0 = v; upd(); } });
          F.controls.append(sd, sq);
          F.setCaption('右图横轴按对数画：$d$ 从 1 到 100。两条曲线分别是装下 10% 与 1% 的体积。');
          const ro = W.readouts(fig); ro.classList.add('z4d-ro');
          const rS = W.readout('边长 $s=q^{1/d}$', { parent: ro, color: 'gold' });
          const rQ = W.readout('体积 $s^d$', { parent: ro });
          const rG = W.readout('每边分 10 格的格子数', { parent: ro });
          function upd() {
            const s = Math.pow(q0, 1 / d);
            rS.set(s.toFixed(4)); rQ.set(Math.round(q0 * 100) + '%'); rG.set(U.tex('10^{' + d + '}'));
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 应用 · 机器人学：按住指尖，手臂还能动 ================= */
      {
        id: 'dof', kind: 'world', tag: '机器人学', title: '按住指尖，手臂还能动',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1961 年，第一台工业机器人 Unimate 在美国通用汽车的工厂里上岗，把烫手的压铸件从机器里夹出来。机械臂有几个关节，就有几个可以独立转动的角度——几个**自由度**。',
            '在平面上，指尖的位置要 2 个数 $(x,y)$ 才说得清。右图这条平面机械臂有 3 个关节、3 个角度：比需要的多一个。',
            '拖动{x|金色}的指尖，放到某处；再拖"末节朝向"滑块，或者按播放：三个关节一起转，指尖却纹丝不动。淡淡的那些是同一个指尖位置下的其他姿态——它们排成**一维**的一族。',
          ]);
          W.callout(text, {
            kind: 'note', title: '这里的线性代数',
            text: '关节角的小变化 $\\Delta\\vec\\theta$（3 个数）与指尖的小位移 $\\Delta\\vec p$（2 个数）之间，近似是一个 $2\\times3$ 矩阵：$\\Delta\\vec p=J\\,\\Delta\\vec\\theta$（$J$ 叫雅可比矩阵）。它的秩一般是 2，按第三章的秩—零化度定理，零空间是 $3-2=1$ 维：沿零空间的方向转动关节，指尖不动。{t|朱色}箭头画出此刻肘、腕各往哪边动。',
          });
          U.paras(text, [
            '人的手臂从肩到腕大约有 7 个自由度（常见的算法是肩 3、肘 1、腕 3），而在空间里摆定手掌的位置和朝向只要 6 个数。所以手掌按在桌上不动，手肘还能画一道弧。不少新式机械臂也做成 7 个关节，用多出来的这一维去绕开障碍。',
          ]);
          W.quiz(text, {
            q: '一条平面上的四关节机械臂，只按住指尖的**位置**，关节还剩几维的运动？',
            options: ['2 维', '1 维', '3 维', '0 维'], answer: 0, cols: 4,
            explain: '4 个关节角，指尖位置用掉 2 个：$4-2=2$。如果连末节的朝向也固定（又一个数），就只剩 $4-3=1$ 维。',
          });

          let T = [1.35, 1.2], phi = 25 * D2R, elbow = 1, ghosts = true, loop = null, dir = 1;
          const ok = ph => !!armIK(T, ph, elbow);
          function nearestOk(ph) {
            if (ok(ph)) return ph;
            for (let k = 1; k <= 180; k++) { for (const sg of [1, -1]) { const v = ph + sg * k * D2R; if (ok(v)) return v; } }
            return null;
          }
          const config = () => armIK(T, phi, elbow) || [0, 0, 0];
          function nullDir(q) {
            const N = LA.nullspace(armJ(q));
            if (!N.length) return [0, 0, 0];
            const v = N[0], L0 = LA.norm(v) || 1, sg = v[2] < 0 ? -1 : 1;
            return v.map(x => sg * x / L0);
          }
          const F = W.figure(fig, { title: '平面三关节臂（示意）', legend: [['gold', '指尖'], ['ink', '手臂'], ['accent', '零空间方向的运动']] });
          const p = new Plot(F.body, plane({
            xmin: -1.7, xmax: 2.8, ymin: -0.7, ymax: 2.75, height: 330, grid: true,
            draw(p) {
              const c = C(), q = config(), pts = armPts(q);
              if (ghosts) {
                const tr1 = [], tr2 = [];
                for (let k = 0; k < 72; k++) {
                  const ph = k * 5 * D2R, g = armIK(T, ph, elbow);
                  if (!g) { tr1.push(null); tr2.push(null); continue; }
                  const P = armPts(g);
                  if (k % 3 === 0) p.path(P, { color: c.ink2, width: 1.4, alpha: 0.16, glow: false });
                  tr1.push(P[1]); tr2.push(P[2]);
                }
                [tr1, tr2].forEach(tr => { let run = []; tr.concat([null]).forEach(pt => { if (pt) run.push(pt); else { if (run.length > 1) p.path(run, { color: c.accent, width: 1.2, dash: [4, 4], alpha: 0.5 }); run = []; } }); });
              }
              p.rect(-0.22, -0.16, 0.44, 0.16, { fill: Theme.a('ink2', 0.35), color: c.ink2, width: 1, glow: false });
              p.path(pts, { color: c.ink2, width: 6, alpha: 0.9, glow: false });
              p.path(pts, { color: c.ink, width: 2, alpha: 0.9, glow: false });
              pts.slice(0, 3).forEach(pt => p.dot(pt[0], pt[1], { color: c.ink, r: 5, glow: false }));
              // 零空间方向：肘、腕的速度
              const n = nullDir(q), eps = 1e-4, P2 = armPts(q.map((v, i) => v + eps * n[i]));
              [1, 2].forEach(i => {
                const vx = (P2[i][0] - pts[i][0]) / eps, vy = (P2[i][1] - pts[i][1]) / eps, L0 = Math.hypot(vx, vy);
                if (L0 > 1e-6) p.vec(pts[i][0], pts[i][1], vx / L0 * 0.55 * Math.min(1, L0 + 0.3), vy / L0 * 0.55 * Math.min(1, L0 + 0.3), { color: c.accent, width: 2.8, head: 10 });
              });
              p.circle(0, 0, ARM[0] + ARM[1] + ARM[2], { color: c.ink2, width: 1, dash: [3, 5], alpha: 0.3, glow: false });
            },
          }));
          p.handle({
            get: () => T, color: 'gold', r: 8,
            set: (x, y) => {
              const old = T, R = ARM[0] + ARM[1] + ARM[2] - 0.02;
              let v = [U.clamp(x, -1.6, 2.7), U.clamp(y, -0.6, 2.65)];
              const L0 = Math.hypot(v[0], v[1]);
              if (L0 > R) v = [v[0] / L0 * R, v[1] / L0 * R];
              T = v;
              const ph = nearestOk(phi);
              if (ph == null) T = old; else phi = wrapA(ph);
              upd();
            },
          });
          const sp = W.slider({ label: '末节朝向', min: -180, max: 180, step: 1, value: phi / D2R, fmt: v => Math.round(v) + '°', onInput: v => { stop(); const ph = nearestOk(v * D2R); if (ph != null) phi = wrapA(ph); upd(); } });
          const play = W.playBtn(on => {
            if (!on) { stop(); return; }
            loop = U.loop(dt => {
              let nx = phi + dir * dt * 0.7;
              if (!ok(nx)) { dir = -dir; nx = phi + dir * dt * 0.7; if (!ok(nx)) return; }
              phi = wrapA(nx); upd();
            });
          }, { small: true });
          function stop() { if (loop) { loop.stop(); loop = null; } play.playing = false; }
          F.controls.append(sp, play, toggleEl('其他姿态', ghosts, v => { ghosts = v; upd(); }));
          F.setCaption('朱色虚线是肘、腕在这一族姿态里走过的路；虚线圆是手臂够得着的最远处。');
          const ro = W.readouts(fig); ro.classList.add('z4d-ro');
          const rQ = W.readout('关节角 $(\\theta_1,\\theta_2,\\theta_3)$', { parent: ro });
          const rT = W.readout('指尖', { parent: ro, color: 'gold' });
          const rN = W.readout('零空间方向', { parent: ro, color: 'accent' });
          const rD = W.readout('还能动的维数', { parent: ro });
          function upd() {
            const q = config(), pts = armPts(q), n = nullDir(q);
            sp.value = Math.round(phi / D2R);
            rQ.set('(' + q.map(v => Math.round(wrapA(v) / D2R) + '°').join(', ') + ')');
            rT.set(vstr(pts[3]));
            rN.set(vstr(n));
            rD.set(LA.nullspace(armJ(q)).length + '（3 − ' + LA.rank(armJ(q)) + '）');
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 趣题：猜维数 ================= */
      {
        id: 'howmany', kind: 'puzzle', title: '猜维数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, ['先猜，再看。下面五个空间各是几维？']);
          L.ol(text, [
            '$3\\times3$ **对称**矩阵（$a_{ij}=a_{ji}$）',
            '**迹为 0** 的 $2\\times2$ 矩阵（$a_{11}+a_{22}=0$）',
            '$3\\times3$ 幻方',
            '$4\\times4$ 幻方（每行、每列、两条对角线的和都相同）',
            '$3\\times3$ **半幻方**（只要求行、列的和相同，不管对角线）',
          ]);
          U.paras(text, [
            '右图选一个空间，在下面写下你的猜测。揭晓以后，{x|金色}的格子可以随便填（上下拖动，或点一下格子的上半、下半），其余格子立刻被约束定下来——金色格子有几个，维数就是几。',
            '金色格子是怎么找出来的？把约束写成齐次方程组，行化简：主元以外的未知数就是**自由变量**（第三章）。',
          ]);

          const SEED = [2, 1, 3, -1, 0, 2, 1, -2, 3, 1];
          const ITEMS = [
            { label: '对称', n: 3, A: symRows(3), note: '9 个格子、3 条约束（对角线两侧对应相等），秩 3：$9-3=6$。对角线和它下方的三格随便填，上方的三格照抄。' },
            { label: '迹为 0', n: 2, A: [traceRow(2)], note: '4 个格子、1 条约束：$4-1=3$。三个格子随便填，左上角 $=-$右下角。' },
            { label: '3×3 幻方', n: 3, A: LA.MAGIC.constraints(3), note: '7 条约束，秩只有 6（三行之和 = 三列之和）：$9-6=3$。底行随便填，整个幻方就定了。' },
            { label: '4×4 幻方', n: 4, A: LA.MAGIC.constraints(4), note: '9 条约束，秩 8：$16-8=8$。也就是 $n^2-2n$（第八章）。' },
            { label: '半幻方', n: 3, A: LA.MAGIC.constraints(3, false), note: '5 条约束，秩 4：$9-4=5$。去掉两条对角线约束，维数多了 2——一般是 $(n-1)^2+1$。' },
          ].map(it => Object.assign(it, { cs: cspace(it.n, it.A), shown: false }));
          ITEMS.forEach(it => { it.fv = {}; it.cs.free.forEach((k, j) => { it.fv[k] = SEED[j % SEED.length]; }); });
          let cur = 0, lay = null, sc = null, summarized = false;
          const F = W.figure(fig, { title: '', legend: [['gold', '自由格'], ['ink', '被约束定下的格']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, grid: false, axes: false, cursor: 'ns-resize',
            draw(p) {
              const c = C(), it = ITEMS[cur], n = it.n, s = Math.min(64, (p.H - 80) / n, (p.W - 60) / n), x0 = (p.W - n * s) / 2, y0 = 40 + (p.H - 80 - n * s) / 2;
              lay = { x0, y0, s, n };
              if (it.shown) {
                const v = it.cs.fill(it.fv);
                gridPx(p, x0, y0, s, n, { vals: v, free: it.cs.freeSet, edit: it.cs.freeSet, hot: sc ? sc.hot : -1, size: Math.round(s * (n > 3 ? 0.3 : 0.34)), d: 2 });
                p.labelPx(it.cs.rows + ' 条约束 · 秩 ' + it.cs.rank + ' · 维数 ' + it.cs.N + ' − ' + it.cs.rank + ' = ' + (it.cs.N - it.cs.rank), p.W / 2, 20, { align: 'center', size: 12.5, color: c.gold, bg: true });
              } else {
                gridPx(p, x0, y0, s, n, { vals: new Array(n * n).fill(0), blank: '?', size: Math.round(s * 0.34), color: c.muted });
                p.labelPx(n * n + ' 个格子：有几个能随便填？', p.W / 2, 20, { align: 'center', size: 12.5, color: c.ink2, bg: true });
              }
            },
          });
          sc = scrubber(p, {
            layout: () => lay,
            can: k => ITEMS[cur].shown && ITEMS[cur].cs.freeSet.has(k),
            get: k => ITEMS[cur].fv[k],
            set: (k, v) => { ITEMS[cur].fv[k] = U.clamp(v, -20, 20); p.request(); },
          });
          p.pointer(sc);
          const sg = W.seg(ITEMS.map((it, i) => ({ label: (i + 1) + ' ' + it.label, value: i })), { value: 0, onChange: v => { cur = v; load(); } });
          const row = el('div', { class: 'z4d-guess' });
          F.controls.append(sg, row);
          function reveal(i) {
            const it = ITEMS[i];
            if (it.shown) return;
            it.shown = true;
            if (i === cur) load();
            if (!summarized && ITEMS.every(x => x.shown)) {
              summarized = true;
              more(ctx, text, [
                '五个答案：**6、3、3、8、5**。',
                '有两处值得多看一眼。$3\\times3$ 幻方有 8 条线，"和都相同"写成 7 个方程，维数却不是 $9-7=2$，而是 3——有一条约束是多余的。去掉两条对角线（半幻方），只少了 2 条约束，维数就从 3 涨到了 5。**维数 = 未知数个数 − 独立约束的个数**，数约束时要先把多余的剔掉：这正是行化简做的事。',
              ]);
            }
          }
          function load() {
            const it = ITEMS[cur];
            head.innerHTML = U.md('第 ' + (cur + 1) + ' 个：' + it.label + '（$' + it.n + '\\times' + it.n + '$）');
            row.innerHTML = '';
            if (it.shown) {
              row.appendChild(el('span', { class: 'z4d-gl', html: U.md('答案：**' + (it.cs.N - it.cs.rank) + ' 维**。拖动金色格子试试。') }));
              F.setCaption(it.note);
            } else {
              row.appendChild(el('span', { class: 'z4d-gl', text: '你猜' }));
              W.numInput(row, {
                label: '', placeholder: '几维？', answer: () => ITEMS[cur].cs.N - ITEMS[cur].cs.rank, tol: 1e-6,
                okText: '✓ 猜对了', noText: (v, ans) => '✗ 不是 ' + LA.fmt(v, 2) + '，再想想（第二次就揭晓）',
                onResult: (okk, v, tries) => { const i = cur; if (okk || tries >= 2) U.timeout(() => reveal(i), okk ? 500 : 900); },
              });
              F.setCaption('提示：先数格子，再数"真正独立"的约束。');
            }
            p.request();
          }
          load();
        },
      },

      /* ================= 11 高观点：无穷维的基 ================= */
      {
        id: 'hamel', kind: 'deep', title: '无穷维的基',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '到目前为止的空间都只要有限个数：平面 2 个，抛物线 3 个，幻方 3 个。可第一章还见过大得多的空间：**所有**多项式、所有数列、所有连续函数。它们也有基吗？基里有几个向量？' });
          U.paras(text, [
            '所有多项式的空间有一组基：$1,x,x^2,x^3,\\dots$。每个多项式只用到其中有限个，可基本身有无穷多个——任何有限个多项式，都凑不出次数更高的那一个。这个空间是**无穷维**的。',
            '连续函数、实数数列的空间呢？1905 年，德国数学家哈默尔证明：哪怕把实数本身看成"以有理数为系数"的向量空间，它也有一组基。可他的证明依靠策梅洛前一年提出的良序定理，只说"存在"，没法把这组基真的写出来。后来人们知道，"每个向量空间都有基"与集合论里的选择公理是等价的（布拉斯，1984）。',
            '这种"每个向量都是**有限个**基向量的组合"的基，今天叫**哈默尔基**。对函数空间来说，它存在，却抓不住，没法拿来计算。',
            '分析里换了一种思路：不要求"恰好等于有限的组合"，只要求"能**无限逼近**"。1807 年，傅里叶在研究热传导时提出：像方波这样的函数，可以用 $\\sin x,\\ \\sin3x,\\ \\sin5x,\\dots$ 越来越好地逼近：$$\\cx{f(x)}\\approx\\ck{\\frac4\\pi\\Big(\\sin x+\\frac{\\sin3x}3+\\frac{\\sin5x}5+\\cdots\\Big)}.$$',
            '右图增加项数：误差越来越小，却永远不等于零——有限项的和处处光滑，方波却有跳跃。跳跃旁边还总会冲出一个约为跳跃高度 9% 的尖（吉布斯现象）。',
            '这组正弦函数两两"垂直"（卷三的内积），所以每个系数都能单独算出来，不必解方程组。在无穷维空间里，这样的**正交基**才是最常用的"坐标"。',
          ]);
          W.quiz(text, {
            q: '为什么"所有多项式"组成的空间不是有限维的？',
            options: ['任何有限个多项式的次数有上限，凑不出次数更高的', '因为多项式有无穷多个', '因为系数可以是任意实数', '因为 $x$ 可以取无穷多个值'], answer: 0, cols: 2,
            explain: '有限个多项式里次数最高是 $m$，它们的组合次数都不超过 $m$，凑不出 $x^{m+1}$。"有无穷多个向量"不是理由：平面里也有无穷多个向量，却是 2 维的。',
          });

          let N = 3, loop = null;
          const SQ = x => { const m = ((x % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); return m < Math.PI ? 1 : -1; };
          const SN = (x, n) => { let s = 0; for (let k = 1; k <= n; k++) { const m = 2 * k - 1; s += Math.sin(m * x) / m; } return 4 / Math.PI * s; };
          const rms = n => { let s = 0; for (let k = 1; k <= n; k++) s += 1 / ((2 * k - 1) * (2 * k - 1)); return Math.sqrt(Math.max(0, 1 - 8 / (Math.PI * Math.PI) * s)); };
          const F = W.figure(fig, { title: '用正弦函数逼近方波', legend: [['gold', '方波 $f$'], ['blue', '前 $N$ 项的和'], ['violet', '最后加上的一项']] });
          const p = new Plot(F.body, {
            xmin: -7, xmax: 7, ymin: -1.75, ymax: 1.85, height: 300, grid: true, axes: true, ticks: false, xlabel: 'x', ylabel: '', xstep: Math.PI, ystep: 0.5, minor: false,
            draw(p) {
              const c = C();
              for (let k = -3; k <= 2; k++) {
                const v = k % 2 === 0 ? 1 : -1;
                p.seg(k * Math.PI, v, (k + 1) * Math.PI, v, { color: c.gold, width: 2.4, alpha: 0.85 });
                p.seg(k * Math.PI, -1, k * Math.PI, 1, { color: c.gold, width: 1, dash: [3, 4], alpha: 0.4 });
              }
              const m = 2 * N - 1;
              p.fn(x => 4 / Math.PI * Math.sin(m * x) / m, { color: c.violet, width: 1.2, alpha: 0.6, glow: false, res: 1 });
              p.fn(x => SN(x, N), { color: c.blue, width: 2.6, res: 1 });
              const xm = Math.PI / (2 * N);
              p.dot(xm, SN(xm, N), { color: c.blue, r: 4 });
              p.labelPx('π', p.X(Math.PI), p.Y(0) + 12, { align: 'center', size: 11, color: c.muted });
              p.labelPx('−π', p.X(-Math.PI), p.Y(0) + 12, { align: 'center', size: 11, color: c.muted });
            },
          });
          const sn = W.slider({ label: '项数 $N$', min: 1, max: 60, step: 1, value: N, fmt: v => String(Math.round(v)), onInput: v => { stop(); N = Math.round(v); upd(); } });
          const play = W.playBtn(on => {
            if (!on) { stop(); return; }
            if (N >= 60) N = 1;
            let acc = 0;
            loop = U.loop(dt => { acc += dt; if (acc > 0.35) { acc = 0; N++; upd(); if (N >= 60) { stop(); return false; } } });
          }, { small: true, label: '一项一项加' });
          function stop() { if (loop) { loop.stop(); loop = null; } play.playing = false; }
          F.controls.append(sn, play);
          F.setCaption('蓝点是蓝线最高的那一点。$N$ 再大，它也不会降到 1：尖只是越来越窄。');
          const ro = W.readouts(fig); ro.classList.add('z4d-ro');
          const rN = W.readout('用到的基函数', { parent: ro, color: 'blue' });
          const rE = W.readout('均方根误差', { parent: ro });
          const rM = W.readout('最高点', { parent: ro });
          function upd() {
            sn.value = N;
            rN.set(N + ' 个'); rE.set(rms(N).toFixed(4)); rM.set(SN(Math.PI / (2 * N), N).toFixed(4));
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 挑战：维数五题 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '维数五题', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, ['五道题，每题第一次就答对得一分。右图是每道题的"现场"：先动一动，再作答。']);
          const MQ = [2, 7, 6, 9, 5, 1, 4, 3, 8];
          const QS = [
            { kind: 'num', mode: 'poly', title: '多项式空间', q: '次数不超过 4 的多项式组成的空间是几维？', label: '维数 =', answer: 5,
              sol: '$1,x,x^2,x^3,x^4$ 是一组基：5 个。右图也说明了这一点：5 个点的高度就是 5 个坐标（拉格朗日基），拖动它们，曲线总是唯一的一条。' },
            { kind: 'mc', mode: 'space', title: '四支向量', q: '在 $\\mathbb R^3$ 里任取 4 支向量，它们……',
              options: ['一定线性相关', '一定张成 $\\mathbb R^3$', '可能是 $\\mathbb R^3$ 的一组基', '一定线性无关'], answer: 0,
              sol: '$\\mathbb R^3$ 是 3 维的，无关的至多 3 支，所以 4 支一定线性相关。右图朱色折线按图上那组系数把它们首尾相接（按比例缩放），又回到了原点。它们可能张成 $\\mathbb R^3$（多数时候如此），也可能张不成（比如 4 支都在一个平面里），但绝不会是一组基。' },
            { kind: 'num', mode: 'magic', title: '幻方的坐标', q: '幻方 $\\begin{bmatrix}2&7&6\\\\9&5&1\\\\4&3&8\\end{bmatrix}$ 写成 $c\\,J+a\\,M_a+b\\,M_b$，$a$ 是多少？', label: '$a=$', answer: -1,
              sol: '中心 $c=5$；左下角 $c+a=4$，所以 $a=-1$；右下角 $c+b=8$，$b=3$。坐标 $(5,-1,3)$。它是洛书逆时针转 90°——前面顺时针转 90° 的坐标是 $(5,1,-3)$。' },
            { kind: 'mc', mode: 'seq', title: '数列的坐标', q: '满足 $a_{n+2}=a_{n+1}+a_n$、在基 $\\{\\varphi^n,\\psi^n\\}$ 下坐标是 $(1,1)$ 的数列是？',
              options: ['$2,1,3,4,7,11,\\dots$', '$1,1,2,3,5,8,\\dots$', '$0,1,1,2,3,5,\\dots$', '$1,2,3,5,8,13,\\dots$'], answer: 0,
              sol: '$a_0=\\varphi^0+\\psi^0=2$，$a_1=\\varphi+\\psi=1$，以后按规律相加：$2,1,3,4,7,11,\\dots$。这叫**卢卡斯数**——就是写下幻方通式的那位卢卡斯。右图：绿柱 $\\varphi^n$ 与朱柱 $\\psi^n$ 之和，全是整数。' },
            { kind: 'num', mode: 'grid', title: '对称且迹为 0', q: '$2\\times2$ 的对称矩阵里，迹为 0 的那些组成几维空间？', label: '维数 =', answer: 2,
              sol: '对称：右上 = 左下；迹为 0：左上 = −右下。矩阵是 $\\begin{bmatrix}-x&y\\\\y&x\\end{bmatrix}$，两个数定下一切：2 维。右图的两个金色格子可以随便改。' },
          ];
          let qi = 0, score = 0, revealed = false;
          const PP = [[-2, 1.2], [-1, -0.6], [0, 0.9], [1, 2.1], [2, 0.2]];
          const R = rng(20250);
          let V4 = null;
          const view = { yaw: -0.65, pitch: 0.38 };
          function reroll() { do { V4 = [0, 1, 2, 3].map(() => [0, 1, 2].map(() => Math.round(R() * 4 - 2))); } while (LA.spanDim(V4.slice(0, 3)) < 3 || V4.some(v => LA.norm(v) < 1) || LA.nullspace(LA.T(V4))[0].some(x => Math.abs(x) < 1e-9)); }
          reroll();
          const G5 = cspace(2, [...symRows(2), traceRow(2)]), fv5 = { 2: 1, 3: 2 };
          let lay = null, sc5 = null, orbit = null;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, plane({
            xmin: -2.6, xmax: 2.6, ymin: -2.4, ymax: 3.6, equal: false, height: 340,
            draw(p) {
              const c = C(), q = QS[qi];
              if (q.mode === 'poly') {
                const xs = PP.map(t => t[0]), ys = PP.map(t => t[1]), a = coefOf(xs, ys);
                if (revealed) PP.forEach((_, i) => p.fn(x => lagL(xs, i)(x), { color: c[['green', 'accent', 'blue', 'violet', 'ink2'][i]], width: 1.3, alpha: 0.65, glow: false }));
                if (a) p.fn(x => peval(a, x), { color: c.gold, width: 3.2 });
                p.labelPx('拖动 5 个点：过它们的、次数 ≤ 4 的曲线只有一条', p.W - 12, p.H - 12, { align: 'right', size: 11.5, color: c.ink2, bg: true });
              } else if (q.mode === 'space') {
                const cam = LA.camFit(p, view, { fit: 2.9 });
                LA.axes3(p, cam, { len: 2.6, mono: true, alpha: 0.45 });
                V4.forEach((v, k) => LA.arrow3(p, cam, [0, 0, 0], v, { color: c[BC[k]], width: 2.6, label: 'v' + '₁₂₃₄'[k] }));
                if (revealed) {
                  const n = LA.nullspace(LA.T(V4))[0], mx = Math.max(...n.map(Math.abs)), cf = n.map(x => x / mx);
                  const pts = [[0, 0, 0]]; cf.forEach((k, i) => { const l = pts[pts.length - 1]; pts.push(LA.add(l, LA.scale(V4[i], k))); });
                  const kz = 2.4 / (Math.max(...pts.map(LA.norm)) || 1);
                  LA.line3(p, cam, pts.map(t => LA.scale(t, kz)), { color: c.accent, width: 2.2, dash: [6, 4] });
                  let m = 1; while (m < 400 && n.some(x => Math.abs(m * x - Math.round(m * x)) > 1e-6)) m++;
                  const ci = m < 400 ? n.map(x => Math.round(m * x)) : cf, sg = ci[3] < 0 ? -1 : 1;
                  let rel = ''; ci.forEach((k0, i) => { const k = sg * k0; if (Math.abs(k) < 0.005) return; const ak = Math.abs(k); rel += (k < 0 ? '-' : rel ? '+' : '') + (Math.abs(ak - 1) < 0.005 ? '' : LA.fmt(ak, 2)) + BM[i] + '{\\vec v_' + (i + 1) + '}'; });
                  p.texPx('rel', rel + '=\\vec 0', 12, 12, { ax: 0, ay: 0, size: 14, bg: true });
                }
                p.labelPx('拖动画面转一转 · 张成的维数 ' + LA.spanDim(V4), p.W - 12, p.H - 12, { align: 'right', size: 11.5, color: c.ink2, bg: true });
              } else if (q.mode === 'magic') {
                const s = Math.min(62, p.H * 0.18), x0 = 24, y0 = (p.H - 3 * s) / 2;
                gridPx(p, x0, y0, s, 3, { vals: MQ, size: Math.round(s * 0.4), fill: revealed ? { 4: 'green', 6: 'accent', 8: 'blue' } : null });
                const S = LA.MAGIC.lines(3).map(l => l.reduce((t, k) => t + MQ[k], 0));
                p.labelPx('8 条线的和都是 ' + S[0], x0, y0 - 14, { size: 11.5, color: c.gold });
                if (revealed) {
                  const cc = LA.inSpan(B3, MQ).c, rx = x0 + 3 * s + 46, s2 = Math.max(12, Math.min(26, (p.H - 40) / 11, (p.W - rx - 64) / 3));
                  [0, 1, 2].forEach(k => {
                    const yy = 18 + k * (3 * s2 + 14) + (p.H - 3 * (3 * s2 + 14) - 18) / 2;
                    p.labelPx((k ? '+ ' : '= ') + LA.fmt(cc[k], 2) + ' ×', rx + 52, yy + 1.5 * s2, { align: 'right', size: 13, mono: true, color: c[BC[k]] });
                    gridPx(p, rx + 60, yy, s2, 3, { vals: B3[k], size: Math.round(s2 * 0.52), color: c[BC[k]] });
                  });
                } else p.labelPx('中心与下面两个角藏着 c、a、b', x0, y0 + 3 * s + 18, { size: 11.5, color: c.muted });
              } else if (q.mode === 'seq') {
                for (let n = 0; n <= 7; n++) {
                  const f1 = Math.pow(PHI, n), f2 = Math.pow(PSI, n);
                  p.rect(n - 0.34, 0, 0.32, f1, { fill: Theme.a('green', 0.5), color: c.green, width: 1, glow: false });
                  p.rect(n + 0.02, 0, 0.32, f2, { fill: Theme.a('accent', 0.6), color: c.accent, width: 1, glow: false });
                  p.labelPx(String(n), p.X(n), p.H - 8, { align: 'center', size: 10.5, color: c.muted, num: true });
                  if (revealed) { p.dot(n, f1 + f2, { color: c.gold, r: 4.5 }); p.label(String(Math.round(f1 + f2)), n, f1 + f2, { align: 'center', dy: -12, size: 12, num: true, color: c.gold }); }
                }
                p.seg(-0.8, 0, 7.8, 0, { color: c.axis, width: 1, glow: false });
                p.labelPx('绿：φⁿ　朱：ψⁿ', 12, 14, { size: 12, color: c.ink2, bg: true });
              } else {
                const s = Math.min(80, (p.H - 80) / 2), x0 = (p.W - 2 * s) / 2, y0 = (p.H - 2 * s) / 2;
                lay = { x0, y0, s, n: 2 };
                if (revealed) {
                  gridPx(p, x0, y0, s, 2, { vals: G5.fill(fv5), free: G5.freeSet, edit: G5.freeSet, hot: sc5 ? sc5.hot : -1, size: Math.round(s * 0.32) });
                  p.labelPx('拖动金色格子', p.W / 2, y0 - 16, { align: 'center', size: 11.5, color: c.gold });
                } else gridPx(p, x0, y0, s, 2, { vals: ['a', 'b', 'c', 'd'], size: Math.round(s * 0.32), color: c.muted });
                p.labelPx('b = c，a + d = 0', p.W / 2, y0 + 2 * s + 18, { align: 'center', size: 12, color: c.ink2 });
              }
            },
          }));
          PP.forEach((_, k) => p.handle({
            get: () => PP[k], color: 'gold', hidden: () => QS[qi].mode !== 'poly',
            set: (x, y) => { PP[k] = [PP[k][0], U.clamp(snap(y, 0.05, 0.06), -2.2, 3.4)]; p.request(); },
          }));
          sc5 = scrubber(p, { layout: () => lay, can: k => revealed && QS[qi].mode === 'grid' && G5.freeSet.has(k), get: k => fv5[k], set: (k, v) => { fv5[k] = U.clamp(v, -9, 9); p.request(); } });
          p.pointer({
            down(x, y, e) { const m = QS[qi].mode; if (m === 'space') orbit = [e.clientX, e.clientY]; else if (m === 'grid') sc5.down(x, y); },
            move(x, y, pressed, e) {
              const m = QS[qi].mode;
              if (m === 'space') {
                if (!orbit || !pressed) return;
                view.yaw += (e.clientX - orbit[0]) * 0.01; view.pitch = U.clamp(view.pitch + (e.clientY - orbit[1]) * 0.008, -0.2, 1.45);
                orbit = [e.clientX, e.clientY]; p.request();
              } else if (m === 'grid') sc5.move(x, y, pressed);
            },
            up() { orbit = null; if (QS[qi].mode === 'grid') sc5.up(); },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          const rollBtn = W.btn('换一组向量', () => { reroll(); p.request(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(el('div', { class: 'btn-row' }, nextBtn, rollBtn, info));
          function sync() { info.textContent = '得分 ' + score + ' / ' + QS.length; rollBtn.style.display = QS[qi].mode === 'space' ? '' : 'none'; p.request(); }
          function load(i) {
            qi = i; revealed = false;
            const q = QS[i];
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题　' + U.esc(q.title);
            const world = q.mode === 'poly' || q.mode === 'seq';
            p.o.grid = q.mode === 'poly'; p.o.axes = q.mode === 'poly';
            p.o.cursor = q.mode === 'space' ? 'grab' : q.mode === 'grid' ? 'ns-resize' : 'default';
            if (q.mode === 'poly') p.setView(-2.6, 2.6, -2.4, 3.6);
            else if (q.mode === 'seq') p.setView(-0.8, 7.8, -2.5, 36);
            else if (!world) p.setView(0, 1, 0, 1);
            nextBtn.style.display = 'none';
            sync();
          }
          function ask(i) {
            const q = QS[i], box = el('div', { class: 'z4d-quiz' });
            const lab = '**' + (i + 1) + '.**　' + q.q;
            if (q.kind === 'mc') {
              W.quiz(box, { q: lab, options: q.options, answer: q.answer, cols: 2, onResult: ok => finish(i, ok) });
            } else {
              L.p(box, lab);
              const ni = W.numInput(box, {
                label: q.label, answer: q.answer, tol: 1e-6,
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { ni.input.disabled = true; ni.querySelector('button').disabled = true; ni.querySelector('.ni-fb').innerHTML = '✗ 答案是 ' + LA.fmt(q.answer, 0); finish(i, false); }
                },
              });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            revealed = true; sync();
            const els = [W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: QS[i].sol })];
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
          }
          function go(i) { load(i); const box = ask(i); if (!ctx.more([box])) text.appendChild(box); }
          function result() {
            const stars = score >= 5 ? 3 : score >= 3 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '五题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '基、维数、坐标都很熟了。' : '记住一句话：维数是基里向量的个数；有了基，每个向量就是一列坐标。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 13 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：数一数维数',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到幻方。第三章用行化简算出：8 条"和相等"的要求里只有 6 条是独立的，所以幻方空间是 $9-6=3$ 维的。',
              '这一章把"3 维"落到了实处：3 个基幻方 $J$、$M_a$、$M_b$ 线性无关，放在 3 维的空间里，就自动张成了全部。每个幻方都恰好有一列坐标 $(c,a,b)$——**洛书是 $(5,3,1)$**。',
              '维数与基的选法无关：换一组基，坐标变成另一列数，个数却总是 3。多项式（$n+1$ 维）、递推数列（2 维）也一样——**几维，就是要几个数**。',
            ],
            notes: [
              '**基** = 张成 + 线性无关；这时每个向量的凑法唯一，组合系数就是它的**坐标**。',
              '**维数** = 基里向量的个数，与基的选法无关（施泰尼茨替换：一个新的换掉一个旧的）。$n$ 维空间里，无关的至多 $n$ 支，张成的至少 $n$ 支，恰好 $n$ 支无关的向量就是一组基。$\\mathbb R^3$ 的子空间因此只有 0、1、2、3 维四种。',
              '**坐标**：选定一组基，空间 ≅ $\\mathbb R^n$——加法、数乘变成坐标的加法、数乘。',
              '**多项式**：次数 ≤ n 的是 $n+1$ 维；系数基、拉格朗日基（1795）、伯恩斯坦基（贝塞尔曲线）是同一个空间的三组基。',
              '**数列**：满足 $a_{n+2}=a_{n+1}+a_n$ 的数列组成 2 维空间，$a_n=c_1\\varphi^n+c_2\\psi^n$。',
              '**幻方**：$M=c\\,J+a\\,M_a+b\\,M_b$，洛书 $=(5,3,1)$；$3\\times3$ 对称矩阵 6 维，$4\\times4$ 幻方 8 维，$3\\times3$ 半幻方 5 维。',
              '**无穷维**：哈默尔基（1905）存在却写不出来；分析里用能无限逼近的正交基（傅里叶）。',
              '应用：贝塞尔曲线与字体；维数灾难（贝尔曼 1957）；冗余机械臂的零空间运动。',
            ],
            next: '第五章：拆成两块。幻方空间能拆成"常数幻方"（1 维）与"每条线和都为 0 的幻方"（2 维）：$1+2=3$。什么时候两个子空间的维数可以这样相加？',
          });
        },
      },
    ],
  });
})();
