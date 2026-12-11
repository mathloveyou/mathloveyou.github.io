/* =========================================================
   《偶然》共用工具 PR（卷一起全书通用）
   ---------------------------------------------------------
   随机    PR.rng(seed)                 带种子的伪随机（mulberry32）；返回函数 r()∈[0,1)，另有
                                         r.int(n) r.pick(a) r.shuffle(a) r.bern(p) r.binom(n,p) r.normal() r.seed
           PR.seed()                     一个新的随机种子（"再来一次"用）
   精确    PR.C(n,k)                     组合数（BigInt）；PR.Cn(n,k) 组合数（Number，n ≤ 1000 时可靠）
           PR.fact(n)                    阶乘（BigInt）
           PR.gcd(a,b) PR.frac(a,b)      约分；PR.frac 返回 [p,q]
           PR.texFrac(a,b)               约分后的 \frac{p}{q}（整数时只写整数）
           PR.binom(n,p,k) PR.hyper(N,K,n,k)  二项、超几何的概率（对数计算，n 上万也不溢出）；PR.lfact(n)、PR.lC(n,k)：ln n!、ln C(n,k)
           PR.pct(p,d) PR.pctTex(p,d)    概率写成百分数：'42%'、'42\\%'
           PR.big(n)                     大整数按三位空格分组（字符串）；PR.sci(x,d) 科学计数法（TeX）
   贝叶斯  PR.bayes(prior, like1, like0)  P(H | E) = prior·like1 / (prior·like1 + (1−prior)·like0)
           PR.odds(p) PR.prob(o)         概率 ↔ 赔率
   终极问题的数据（卷一）
           PR.DET   OpenAI 分类器的成绩单 { tpr: .26, fpr: .09 }（2023-01-31 公布，2023-07-20 下线）
           PR.LIANG 梁伟欣等 2023 的 91 篇托福作文 { n: 91, k: 7, avgFpr: .6122, all: 18, any: 89, us8Note }
           PR.LATENT 相依检测器的示意模型（隐变量：写作者 / 文本的"类型"；给定类型后各检测器独立）
                     PR.LATENT.human / .ai / .nonnative：{ w, a, b }，含义见下；PR.allFlag(M,k) PR.anyFlag(M,k)
   画图（都在 Plot 的世界坐标里画，p 为 Plot 实例；颜色用 Theme.c 的语义色）
           PR.bars(p, o)                 理论（蓝色轮廓）与频率（金色实心）对照柱
           PR.running(p, ys, o)          频率路径（金）
           PR.square(p, o)               单位正方形面积图：竖切 A，横切 B|A；可高亮、可"条件化"压暗
           PR.tree(p, o)                 概率树（自左向右）
           PR.venn(p, o)                 两三个集合的维恩图；o.shade(inA,inB,inC) → 颜色或 null，逐格着色
           PR.grid36(p, o)               两颗骰子的 6×6 结果格；o.mark(i,j) → 颜色或 null
           PR.people(p, o)               小人阵（自然频率）：o.n 个，o.color(i) → 颜色
           PR.die(p, x, y, face, o)      一颗骰子的点面
   控件
           PR.simPanel(parent, o)        标准模拟条：[掷 1 次][×10][×100][×10 000][重置]，o.onStep(n)、o.onReset()
           PR.guess(parent, ctx, o)      先猜：滑块（或选项）+「锁定我的猜测」；写入全书的直觉记录
           PR.reveal(ctx, guessId, truth) 揭晓真值，补记到直觉记录里
           PR.guesses(volId)             直觉记录（数组）；PR.brier(list) 布里尔式误差
           PR.guessPanel(parent, volId)  "你的直觉 vs 真相"散点（里程碑页用）
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const PR = window.PR = {};

  /* ---------- 随机 ---------- */
  PR.rng = function (seed) {
    let a = (seed == null ? 20261209 : seed) >>> 0;
    const r = function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.seed = seed;
    r.int = n => Math.floor(r() * n);
    r.pick = arr => arr[Math.floor(r() * arr.length)];
    r.shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
    r.bern = p => (r() < p ? 1 : 0);
    r.binom = (n, p) => { let s = 0; for (let i = 0; i < n; i++) if (r() < p) s++; return s; };
    let spare = null;
    r.normal = () => {
      if (spare != null) { const s = spare; spare = null; return s; }
      let u = 0; while (u === 0) u = r();
      const v = r(), R = Math.sqrt(-2 * Math.log(u));
      spare = R * Math.sin(2 * Math.PI * v);
      return R * Math.cos(2 * Math.PI * v);
    };
    return r;
  };
  PR.seed = () => (Math.random() * 4294967296) >>> 0;

  /* ---------- 精确计算 ---------- */
  PR.fact = n => { let r = 1n; for (let i = 2n; i <= BigInt(n); i++) r *= i; return r; };
  PR.C = function (n, k) {
    n = BigInt(n); k = BigInt(k);
    if (k < 0n || k > n) return 0n;
    if (k > n - k) k = n - k;
    let r = 1n;
    for (let i = 0n; i < k; i++) r = r * (n - i) / (i + 1n);
    return r;
  };
  PR.Cn = function (n, k) {
    if (k < 0 || k > n) return 0;
    k = Math.min(k, n - k);
    let r = 1;
    for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1);
    return Math.round(r) === r || r > 1e15 ? r : Math.round(r);
  };
  PR.gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  PR.frac = (a, b) => { const g = PR.gcd(a, b) || 1; return [a / g, b / g]; };
  PR.texFrac = (a, b) => { const [p, q] = PR.frac(a, b); return q === 1 ? String(p) : '\\tfrac{' + p + '}{' + q + '}'; };
  /** ln n!（表格缓存，按需扩展）与 ln C(n,k)：大 n 时也不会溢出 */
  const LF = [0];
  PR.lfact = n => { for (let i = LF.length; i <= n; i++) LF[i] = LF[i - 1] + Math.log(i); return LF[n]; };
  PR.lC = (n, k) => (k < 0 || k > n ? -Infinity : PR.lfact(n) - PR.lfact(k) - PR.lfact(n - k));
  PR.binom = (n, p, k) => {
    if (k < 0 || k > n) return 0;
    if (p <= 0) return k === 0 ? 1 : 0;
    if (p >= 1) return k === n ? 1 : 0;
    return Math.exp(PR.lC(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
  };
  PR.hyper = (N, K, n, k) => (k < Math.max(0, n - (N - K)) || k > Math.min(n, K) ? 0 : Math.exp(PR.lC(K, k) + PR.lC(N - K, n - k) - PR.lC(N, n)));
  PR.pct = (p, d) => {
    const auto = d == null;
    if (auto) d = p !== 0 && Math.abs(p) < 0.01 ? 2 : p !== 0 && Math.abs(p) < 0.1 ? 1 : 0;
    let t = U.fmt(p * 100, d, { fixed: true });
    if (auto && d > 0) t = t.replace(/\.0+$/, '');   // 默认精度时 9.0% 写成 9%；调用者给了 d 就照写
    return t + '%';
  };
  PR.pctTex = (p, d) => PR.pct(p, d).replace('%', '\\%');
  PR.big = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  PR.sci = (x, d = 2) => {
    if (x === 0) return '0';
    const e = Math.floor(Math.log10(Math.abs(x))), m = x / Math.pow(10, e);
    return U.fmt(m, d, { fixed: true }) + '\\times10^{' + e + '}';
  };

  /* ---------- 贝叶斯 ---------- */
  PR.bayes = (prior, l1, l0) => { const a = prior * l1, b = (1 - prior) * l0; return a + b > 0 ? a / (a + b) : 0; };
  PR.odds = p => p / (1 - p);
  PR.prob = o => o / (1 + o);

  /* ---------- 卷一 · 终极问题的数据 ---------- */
  /** OpenAI AI 文本分类器（2023-01-31 发布时公布的"挑战集"成绩；2023-07-20 因准确率低下线） */
  PR.DET = { tpr: 0.26, fpr: 0.09, released: '2023-01-31', withdrawn: '2023-07-20' };
  /** Liang, Yuksekgonul, Mao, Wu, Zou (2023), Patterns, "GPT detectors are biased against non-native English writers"：
   *  7 个检测器、91 篇托福作文（非母语者）。平均误报率 61.22%；18 篇被 7 个全部误判；89 篇至少被 1 个误判。
   *  同一批检测器对美国八年级学生的作文几乎全部判对。 */
  PR.LIANG = { n: 91, k: 7, avgFpr: 0.6122, all: 18, any: 89 };
  /**
   * 相依检测器的示意模型（不是任何论文的数据，正文要写"示意"）：
   *   文本有一个看不见的"类型"。以概率 w 是"规整型"（人写）或"明显型"（AI 写），这时每个检测器报警的概率是 a；
   *   否则报警概率是 b。给定类型之后，各检测器互相独立；不给定类型时，它们的报警就是正相关的。
   *   human：w=.15，a=.5，b 由总误报率 9% 定出（≈1.76%）
   *   ai：   w=.30，a=.7，b 由总检出率 26% 定出（≈7.14%）
   *   nonnative（非母语者写的作文）：w=.48，a=.88，b=.365——同时拟合 LIANG 的三个数：平均 61.2%、7 个全中 19.7%、至少 1 个 97.8%
   * 先验 20% 时：1 个报警 → 42%（与独立同）；3 个都报警 → 独立假设 86%，此模型 58%；
   * 若写作者是非母语者（人写时按 nonnative），3 个都报警 → 6.8%。
   */
  const mk = (w, a, total) => ({ w, a, b: (total - w * a) / (1 - w) });
  PR.LATENT = {
    human: mk(0.15, 0.5, 0.09),
    ai: mk(0.30, 0.7, 0.26),
    nonnative: { w: 0.48, a: 0.88, b: 0.365 },
  };
  PR.allFlag = (M, k) => M.w * Math.pow(M.a, k) + (1 - M.w) * Math.pow(M.b, k);
  PR.anyFlag = (M, k) => 1 - (M.w * Math.pow(1 - M.a, k) + (1 - M.w) * Math.pow(1 - M.b, k));

  /* ---------- 画图 ---------- */
  const T = () => Theme.c;
  const A = (c, a) => Theme.a(c, a);

  /**
   * 理论与频率对照柱。
   * o: { xs: [x…]（柱中心）, theory: [p…]（可省）, sample: [f…]（可省）, w: 柱宽（世界单位，默认 0.7）,
   *      highlight: i => bool（朱色描边）, tColor, sColor, labels: [md…]（不画，自己用 p.label） }
   */
  PR.bars = function (p, o) {
    const w = o.w || 0.7, tc = o.tColor || T().blue, sc = o.sColor || T().gold;
    o.xs.forEach((x, i) => {
      const s = o.sample ? o.sample[i] : null, t = o.theory ? o.theory[i] : null;
      if (s != null && s > 0) p.rect(x - w / 2, 0, w, s, { fill: A(sc, 0.78), stroke: false });
      if (t != null) p.rect(x - w / 2, 0, w, t, { fill: A(tc, s != null ? 0.06 : 0.22), color: tc, width: 1.6, glow: false });
      if (o.highlight && o.highlight(i)) p.rect(x - w / 2, 0, w, Math.max(t || 0, s || 0), { color: T().accent, width: 2.2, glow: false });
    });
    return p;
  };
  /** 频率路径：ys[i] 是前 i+1 次的频率；o.x0 起点横坐标（默认 1）、o.color、o.log（横轴取 log10） */
  PR.running = function (p, ys, o = {}) {
    if (!ys.length) return p;
    const pts = [];
    if (o.log) {
      // 对数横轴：前面的点全取，后面按几何间隔取，保留开头的摆动
      let i = 0;
      while (i < ys.length) { pts.push([Math.log10(i + 1), ys[i]]); i = Math.max(i + 1, Math.floor(i * 1.004)); }
    } else {
      const step = Math.max(1, Math.floor(ys.length / 1500));
      for (let i = 0; i < ys.length; i += step) pts.push([(o.x0 || 1) + i, ys[i]]);
    }
    const last = ys.length - 1;
    pts.push([o.log ? Math.log10(last + 1) : (o.x0 || 1) + last, ys[last]]);
    p.path(pts, { color: o.color || T().gold, width: o.width || 2 });
    return p;
  };
  /**
   * 单位正方形面积图（概率 = 面积）。区域放在 [x0, x0+W] × [y0, y0+H]（默认单位正方形）。
   * o: { pA, bA: P(B|A), bN: P(B|非A), x0, y0, W, H,
   *      cond: null | 'B' | 'A'（条件化：其余部分压暗）, hl: ['AB','AN','NB','NN'] 中要描朱边的块,
   *      colA, colN, labels: true }
   * 返回四块的矩形 { AB:[x,y,w,h], AN, NB, NN }（AN = A 且非 B；NB = 非A 且 B）
   */
  PR.square = function (p, o) {
    const x0 = o.x0 || 0, y0 = o.y0 || 0, Wd = o.W || 1, Ht = o.H || 1;
    const wa = Wd * o.pA;
    const R = {
      AB: [x0, y0, wa, Ht * o.bA], AN: [x0, y0 + Ht * o.bA, wa, Ht * (1 - o.bA)],
      NB: [x0 + wa, y0, Wd - wa, Ht * o.bN], NN: [x0 + wa, y0 + Ht * o.bN, Wd - wa, Ht * (1 - o.bN)],
    };
    const colA = o.colA || T().accent, colN = o.colN || T().blue;
    const inCond = k => !o.cond || (o.cond === 'B' ? k === 'AB' || k === 'NB' : k === 'AB' || k === 'AN');
    Object.keys(R).forEach(k => {
      const [x, y, w, h] = R[k];
      if (w <= 0 || h <= 0) return;
      const isA = k[0] === 'A', isB = k === 'AB' || k === 'NB';
      const base = isA ? colA : colN;
      const alpha = inCond(k) ? (isB ? 0.55 : 0.2) : 0.05;
      p.rect(x, y, w, h, { fill: A(base, alpha), color: A(T().ink2, inCond(k) ? 0.5 : 0.15), width: 1, glow: false });
      if (o.hl && o.hl.includes(k)) p.rect(x, y, w, h, { color: T().accent, width: 2.4, glow: false });
    });
    p.rect(x0, y0, Wd, Ht, { color: A(T().ink2, 0.7), width: 1.2, glow: false });
    return R;
  };
  /**
   * 概率树（自左向右）。
   * o: { root: { label, children: [{ label, p, color, children: [...] }] }, x0, x1, y0, y1（默认铺满视窗、左侧留边）,
   *      leaf: (path) → 末端标签（字符串，默认写乘积）, hl: path => bool（高亮整条路径）, fmt: p → 字符串 }
   * path 是从根到叶的节点数组。节点按叶子数均分纵向空间。
   */
  PR.tree = function (p, o) {
    const sx = p.v.xmax - p.v.xmin, sy = p.v.ymax - p.v.ymin;
    // 默认铺满视窗，左边留出根标签的位置、上下留一点边
    const x0 = o.x0 != null ? o.x0 : p.v.xmin + 0.08 * sx, x1 = o.x1 != null ? o.x1 : p.v.xmax;
    const y0 = o.y0 != null ? o.y0 : p.v.ymin + 0.04 * sy, y1 = o.y1 != null ? o.y1 : p.v.ymax - 0.04 * sy;
    const fmt = o.fmt || (q => U.fmt(q, 3));
    const depth = (n) => (n.children && n.children.length ? 1 + Math.max(...n.children.map(depth)) : 0);
    const D = Math.max(1, depth(o.root));
    const leaves = (n) => (n.children && n.children.length ? n.children.reduce((s, c) => s + leaves(c), 0) : 1);
    const total = leaves(o.root);
    let k = 0;
    const place = (n, d) => {
      n._x = x0 + (x1 - x0) * d / (D + 0.6);
      if (n.children && n.children.length) {
        n.children.forEach(c => place(c, d + 1));
        n._y = n.children.reduce((s, c) => s + c._y, 0) / n.children.length;
      } else { n._y = y1 - (y1 - y0) * (k + 0.5) / total; k++; }
    };
    place(o.root, 0);
    const walk = (n, path, prob) => {
      (n.children || []).forEach(c => {
        const pp = path.concat([c]);
        const hl = o.hl && o.hl(pp);
        const col = c.color || T().ink2;
        p.seg(n._x, n._y, c._x, c._y, { color: hl ? T().accent : A(col, 0.8), width: hl ? 2.6 : 1.5, glow: hl });
        const mx = (n._x + c._x) / 2, my = (n._y + c._y) / 2;
        if (c.p != null) p.label(fmt(c.p), mx, my, { size: 12, mono: true, color: hl ? T().accent : T().ink2, bg: true, align: 'center' });
        p.dot(c._x, c._y, { r: 3.2, color: col, glow: false, ring: 0 });
        if (c.label) p.label(c.label, c._x + (p.ix(8) - p.ix(0)), c._y, { size: 12, color: col, dy: -11 });
        const q = prob * (c.p != null ? c.p : 1);
        if (!c.children || !c.children.length) {
          const t = o.leaf ? o.leaf(pp, q) : fmt(q);
          if (t) p.label(t, c._x + (p.ix(14) - p.ix(0)), c._y, { size: 12, mono: true, color: hl ? T().accent : T().ink, dy: 6 });
        }
        walk(c, pp, q);
      });
    };
    p.dot(o.root._x, o.root._y, { r: 4, color: T().ink2, glow: false, ring: 0 });
    if (o.root.label) p.label(o.root.label, o.root._x, o.root._y, { size: 12, color: T().ink2, dy: -14, align: 'left', dx: -4 });
    walk(o.root, [o.root], 1);
    return o.root;
  };
  /**
   * 维恩图。o: { sets: [{ cx, cy, r, color, label }], box: [x0,y0,x1,y1]（样本空间的矩形，可省）,
   *              shade: (inA, inB, inC) → 颜色字符串或 null, cell: 着色格的像素边长（默认 3） }
   */
  PR.venn = function (p, o) {
    const sets = o.sets;
    if (o.box) {
      const [a, b, c, d] = o.box;
      p.rect(a, b, c - a, d - b, { color: A(T().ink2, 0.6), width: 1.2, glow: false });
      p.label('Ω', c, d, { size: 14, math: true, color: T().ink2, dx: -14, dy: 12 });
    }
    if (o.shade) {
      const cell = o.cell || 3;
      const box = o.box || [p.v.xmin, p.v.ymin, p.v.xmax, p.v.ymax];
      p.px(c => {
        const X0 = Math.max(0, Math.floor(p.X(box[0]))), X1 = Math.min(p.W, Math.ceil(p.X(box[2])));
        const Y0 = Math.max(0, Math.floor(p.Y(box[3]))), Y1 = Math.min(p.H, Math.ceil(p.Y(box[1])));
        for (let py = Y0; py < Y1; py += cell) {
          const y = p.iy(py + cell / 2);
          let run = null, runStart = 0;
          const flush = (end) => { if (run) { c.fillStyle = run; c.fillRect(runStart, py, end - runStart, cell); } };
          for (let px = X0; px < X1; px += cell) {
            const x = p.ix(px + cell / 2);
            const m = sets.map(s => (x - s.cx) * (x - s.cx) + (y - s.cy) * (y - s.cy) <= s.r * s.r);
            const col = o.shade(m[0], m[1], m[2]) || null;
            if (col !== run) { flush(px); run = col; runStart = px; }
          }
          flush(X1);
        }
      });
    }
    sets.forEach(s => {
      p.circle(s.cx, s.cy, s.r, { color: s.color || T().ink2, width: 2 });
      if (s.label) p.label(s.label, s.lx != null ? s.lx : s.cx, s.ly != null ? s.ly : s.cy + s.r, { size: 15, math: true, color: s.color || T().ink2, align: 'center', dy: -12 });
    });
    return p;
  };
  /** 两颗骰子的 6×6 结果格：第一颗沿横轴 1..6，第二颗沿纵轴 1..6，格心在 (i, j)；o.mark(i,j) → 颜色或 null，o.text(i,j) → 格内小字 */
  PR.grid36 = function (p, o = {}) {
    for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) {
      const col = o.mark ? o.mark(i, j) : null;
      p.rect(i - 0.45, j - 0.45, 0.9, 0.9, { fill: col ? A(col, 0.55) : A(T().ink2, 0.06), color: col || A(T().ink2, 0.25), width: col ? 1.6 : 1, glow: false });
      if (o.text) { const t = o.text(i, j); if (t) p.label(t, i, j, { size: 11, mono: true, align: 'center', color: T().ink }); }
    }
    for (let i = 1; i <= 6; i++) {
      p.label(String(i), i, 0.25, { size: 12, num: true, align: 'center', color: T().muted });
      p.label(String(i), 0.25, i, { size: 12, num: true, align: 'center', color: T().muted });
    }
    return p;
  };
  /**
   * 小人阵（自然频率）。o: { n, cols, x0, y0, x1, y1, color: i → 颜色, ring: i → 颜色或 null（描边）, size（像素，可省） }
   * 返回每个小人的中心坐标数组。
   */
  PR.people = function (p, o) {
    const n = o.n, cols = o.cols || Math.ceil(Math.sqrt(n * 1.6));
    const rows = Math.ceil(n / cols);
    const x0 = o.x0 != null ? o.x0 : p.v.xmin, x1 = o.x1 != null ? o.x1 : p.v.xmax;
    const y0 = o.y0 != null ? o.y0 : p.v.ymin, y1 = o.y1 != null ? o.y1 : p.v.ymax;
    const dx = (x1 - x0) / cols, dy = (y1 - y0) / rows;
    const pxW = Math.abs(p.sx(dx)), pxH = Math.abs(p.sy(dy));
    const s = o.size || Math.max(1.5, Math.min(pxW, pxH * 0.62) * 0.42);
    const pos = [];
    p.px(c => {
      for (let i = 0; i < n; i++) {
        const cx = p.X(x0 + dx * (i % cols + 0.5)), cy = p.Y(y1 - dy * (Math.floor(i / cols) + 0.5));
        pos.push([p.ix(cx), p.iy(cy)]);
        const col = o.color ? o.color(i) : T().blue;
        c.fillStyle = col;
        if (s < 3) {
          c.fillRect(cx - s, cy - s, 2 * s, 2 * s);
          const rc0 = o.ring ? o.ring(i) : null;
          if (rc0) { c.strokeStyle = rc0; c.lineWidth = 1; c.strokeRect(cx - s - 1, cy - s - 1, 2 * s + 2, 2 * s + 2); }
          continue;
        }
        c.beginPath(); c.arc(cx, cy - s * 0.9, s * 0.42, 0, Math.PI * 2); c.fill();
        c.beginPath();
        c.moveTo(cx - s * 0.55, cy + s * 0.9); c.lineTo(cx - s * 0.55, cy - s * 0.15);
        c.quadraticCurveTo(cx - s * 0.55, cy - s * 0.4, cx - s * 0.3, cy - s * 0.4);
        c.lineTo(cx + s * 0.3, cy - s * 0.4);
        c.quadraticCurveTo(cx + s * 0.55, cy - s * 0.4, cx + s * 0.55, cy - s * 0.15);
        c.lineTo(cx + s * 0.55, cy + s * 0.9); c.closePath(); c.fill();
        const rc = o.ring ? o.ring(i) : null;
        if (rc) { c.strokeStyle = rc; c.lineWidth = 1.6; c.strokeRect(cx - s * 0.85, cy - s * 1.45, s * 1.7, s * 2.5); }
      }
    });
    return pos;
  };
  /** 骰子：中心 (x, y)，o.size 像素边长（默认 28），o.color 点色，o.fill 底色，o.ring 描边色 */
  PR.die = function (p, x, y, face, o = {}) {
    const s = o.size || 28, cx = p.X(x), cy = p.Y(y);
    const pips = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
    p.px(c => {
      const r = s * 0.18;
      c.beginPath();
      c.moveTo(cx - s / 2 + r, cy - s / 2); c.arcTo(cx + s / 2, cy - s / 2, cx + s / 2, cy + s / 2, r); c.arcTo(cx + s / 2, cy + s / 2, cx - s / 2, cy + s / 2, r);
      c.arcTo(cx - s / 2, cy + s / 2, cx - s / 2, cy - s / 2, r); c.arcTo(cx - s / 2, cy - s / 2, cx + s / 2, cy - s / 2, r); c.closePath();
      c.fillStyle = o.fill || A(T().ink, 0.92); c.fill();
      if (o.ring) { c.strokeStyle = o.ring; c.lineWidth = 2; c.stroke(); }
      c.fillStyle = o.color || T().panel;
      (pips[face] || []).forEach(([u, v]) => { c.beginPath(); c.arc(cx + u * s * 0.27, cy + v * s * 0.27, s * 0.085, 0, Math.PI * 2); c.fill(); });
    });
    return p;
  };

  /* ---------- 控件 ---------- */
  /**
   * 标准模拟条。o: { steps: [1, 10, 100, 10000], verb: '掷', onStep(n), onReset(), parent }
   * 返回 { el, total }；total 是累计次数（读写）。
   */
  PR.simPanel = function (parent, o = {}) {
    const steps = o.steps || [1, 10, 100, 10000];
    const verb = o.verb || '掷';
    const row = el('div', { class: 'btn-row pr-sim' });
    const api = { el: row, total: 0 };
    steps.forEach((n, i) => {
      const lab = i === 0 ? verb + ' ' + PR.big(n) + ' 次' : '× ' + PR.big(n);
      row.appendChild(W.btn(lab, () => { api.total += n; o.onStep && o.onStep(n); }, { small: true, kind: i === 0 ? 'primary' : null }));
    });
    if (o.onReset !== false) row.appendChild(W.btn('重置', () => { api.total = 0; o.onReset && o.onReset(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
    (parent || o.parent) && (parent || o.parent).appendChild(row);
    return api;
  };

  /* 直觉记录：Book.data().guesses = { id: { v, truth, label, ch, vol, fmt, t } } */
  const G = () => { const S = Book.data(); S.guesses = S.guesses || {}; return S.guesses; };
  /**
   * 先猜。o: { id（全书唯一，如 'v1.flagged.post'）, label（md）, min, max, step, value, fmt(v) → 字符串, onInput(v),
   *          defer: true（真值先存着，直到某处调用 PR.reveal 才在 guessPanel 里显示）,
   *          choices: [{label, value}]（给了就用选项代替滑块）, truth（数，或函数；可稍后用 PR.reveal 补）,
   *          onLock(v) }
   * 已经锁定过（存档里有）时直接显示锁定状态并调用 onLock(v, true)。返回 { el, value, locked }。
   */
  PR.guess = function (parent, ctx, o) {
    const box = el('div', { class: 'pr-guess callout think' });
    box.appendChild(el('div', { class: 'c-title', text: o.title || '先猜一猜' }));
    const body = el('div', { class: 'c-body' });
    box.appendChild(body);
    if (o.label) body.appendChild(el('p', { html: U.md(o.label) }));
    const fmt = o.fmt || (v => U.fmt(v, 2));
    const store = G();
    const prev = store[o.id];
    const api = { el: box, value: prev ? prev.v : (o.value != null ? o.value : (o.choices ? null : (o.min + o.max) / 2)), locked: !!prev };
    let input;
    if (o.choices) {
      input = W.seg(o.choices, { value: api.value, onChange: v => { api.value = v; o.onInput && o.onInput(v); } });
      // W.seg 在没有值时会默认高亮第一项；猜测题要求读者自己选，所以清掉高亮
      if (api.value == null) input.querySelectorAll('button.on').forEach(b => b.classList.remove('on'));
    } else {
      input = W.slider({ label: o.sliderLabel || '我的猜测', min: o.min, max: o.max, step: o.step, value: api.value, fmt, color: 'gold', onInput: v => { api.value = v; o.onInput && o.onInput(v); } });
    }
    body.appendChild(input);
    const btn = W.btn(prev ? '已锁定' : '锁定我的猜测', () => lock(false), { small: true, kind: 'primary', icon: 'check' });
    const row = el('div', { class: 'btn-row' }, btn);
    body.appendChild(row);
    function lock(restored) {
      if (api.value == null) { ctx.toast('先选一个'); return; }
      api.locked = true;
      if (input.input) input.input.disabled = true;
      input.style && (input.style.pointerEvents = 'none', input.style.opacity = '.75');
      btn.disabled = true; btn.setLabel('已锁定：' + (o.choices ? U.md((o.choices.find(c => c.value === api.value) || {}).label || '') : fmt(api.value)), 'check');
      if (!restored) {
        const truth = typeof o.truth === 'function' ? o.truth() : o.truth;
        store[o.id] = { v: api.value, truth: truth != null ? truth : null, pending: !!o.defer, label: o.label, ch: ctx.ch.id, vol: ctx.ch.vol.id, t: Date.now(), scale: o.choices ? null : [o.min, o.max] };
        ctx.save();
      }
      if (o.onLock && !restored) o.onLock(api.value, false);
    }
    if (prev) lock(true);
    if (parent) parent.appendChild(box);
    // 从存档恢复：猜测框放进页面之后、PR.guess 返回之前同步回调（"恢复时直接追加揭晓段落"的写法依赖这一点）。
    // 若回调里用到了在 PR.guess 之后才声明的变量（暂时性死区），推迟到下一个微任务再调一次。
    if (prev && o.onLock) {
      try { o.onLock(api.value, true); }
      catch (e) { if (e instanceof ReferenceError) Promise.resolve().then(() => o.onLock(api.value, true)); else throw e; }
    }
    return api;
  };
  /** 揭晓真值，补记到直觉记录里（truth 可省：只解除 defer） */
  PR.reveal = function (ctx, id, truth) {
    const store = G();
    if (store[id]) { if (truth != null) store[id].truth = truth; store[id].pending = false; ctx.save(); }
  };
  PR.guesses = volId => Object.entries(G()).map(([id, g]) => Object.assign({ id }, g)).filter(g => !volId || g.vol === volId);
  /** 平均平方误差（按各题的刻度归一化到 0..1）；越小越准 */
  PR.brier = function (list) {
    const xs = list.filter(g => g.truth != null && g.scale && typeof g.v === 'number');
    if (!xs.length) return null;
    return xs.reduce((s, g) => { const span = (g.scale[1] - g.scale[0]) || 1; return s + Math.pow((g.v - g.truth) / span, 2); }, 0) / xs.length;
  };
  /** 里程碑页用："你的直觉 vs 真相"散点（只画数值题），横轴真相、纵轴猜测，都按各题刻度归一化 */
  PR.guessPanel = function (parent, volId) {
    const list = PR.guesses(volId).filter(g => g.truth != null && !g.pending && g.scale && typeof g.v === 'number');
    const F = W.figure(parent, { title: '你的直觉 vs 真相', legend: [['gold', '你的猜测'], ['blue', '猜得完全准']] });
    const p = new Plot(F.body, { xmin: -0.05, xmax: 1.05, ymin: -0.05, ymax: 1.05, height: 240, equal: true, grid: false, xlabel: '真相', ylabel: '猜测', xstep: 0.5, ystep: 0.5, xfmt: () => '', yfmt: () => '',
      draw(p) {
        p.seg(0, 0, 1, 1, { color: Theme.c.blue, width: 1.6, dash: [5, 5], glow: false });
        list.forEach(g => {
          const span = (g.scale[1] - g.scale[0]) || 1;
          const x = U.clamp((g.truth - g.scale[0]) / span, 0, 1), y = U.clamp((g.v - g.scale[0]) / span, 0, 1);
          p.seg(x, x, x, y, { color: Theme.a(Theme.c.accent, 0.5), width: 1, glow: false });
          p.dot(x, y, { r: 4.5, color: Theme.c.gold });
        });
      } });
    const b = PR.brier(list);
    F.setCaption(list.length ? '这一卷你猜了 ' + list.length + ' 次；离对角线越远，直觉偏得越多。平均平方误差（按刻度归一化）：' + (b == null ? '—' : U.fmt(b, 3)) + '。' : '这一卷里还没有锁定过猜测。');
    return { F, p };
  };

  /* 本书额外样式 */
  if (!document.getElementById('css-pr')) {
    document.head.appendChild(el('style', { id: 'css-pr', text: [
      '.pr-sim { flex-wrap: wrap; gap: 6px; }',
      '.pr-guess .w-slider { margin: 2px 0 6px; }',
      '.pr-guess .btn-row { margin-top: 4px; }',
    ].join('\n') }));
  }
})();
