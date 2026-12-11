/* =========================================================
   《纵横》卷二 · 第五章 一年又一年（离散动力系统）
   幕：
   1 十年一个周期（叙事）                     雪兔与猞猁（形状示意）、时间曲线 ↔ 相平面
   2 狐狸与兔子（讲解）                       → 卡：长期的命运
   ＋ 长镜头「一年又一年」插在第 2 幕之后（js/v2/films/f5-dynamics.js）
   4 按年龄分组（讲解）                       → 卡：莱斯利矩阵、稳定结构
   5 两个池塘（趣题）                         → 卡：稳定结构
   6 更多年龄组：n×n 的莱斯利矩阵（讲解）     bigdyn    → 卡：欧拉—洛特卡方程
     欧拉—洛特卡方程、正根唯一且模最大（三角不等式）、5 组例题的二分法；5 / 8 / 12 组示意模型：全部特征值、幂迭代
   7 人口的年龄结构（应用 · 人口学）
   8 救海龟，救哪个阶段（应用 · 保护生物学）
   9 复特征值：转圈（讲解）                   → 卡：复特征值：转圈
  10 特征值撞在一起（讲解）                   defective → 卡：特征值撞在一起
     二重特征值、一条特征方向：x_k = λ^k(c₁v₁+c₂v₂) + kλ^{k−1}c₂v₁（证明 + 例题）；退化结点；阻尼弹簧的临界阻尼
  11 繁荣与衰退（应用 · 经济学）              → 卡：复特征值：转圈
  12 线性的边界（高观点）
  13 一年又一年 · 练习（挑战，3 星，七题）
  14 里程碑：一年又一年（收获）
   色彩：金 x_k、起点、这一年的种群 · 紫 下一年 x_{k+1}、映射的输出 · 蓝 特征方向、λ、稳定结构（"不变"的东西）
        · 绿 / 朱 向量的第一 / 第二个分量（雪兔 / 猞猁）· 朱也用于"发散""警示"
   长镜头用到的小工具挂在 Book.byId('dynamics').kit 上。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const PI = Math.PI, D2R = PI / 180;
  const f2 = v => LA.fmt(v, 2), f3 = v => LA.fmt(v, 3);
  const tm = (M, o) => LA.texMat(M, Object.assign({ dec: 2 }, o || {}));
  const sum = v => v.reduce((a, b) => a + b, 0);
  const pct = (v, d = 1) => (v >= 0 ? '+' : '−') + LA.fmt(Math.abs(v) * 100, d) + '%';
  const cplx = (re, im, d = 3) => LA.fmt(re, d) + ' ± ' + LA.fmt(Math.abs(im), d) + 'i';

  Book.card({ id: 'b5-fate', chapter: 'dynamics', name: '长期的命运', formula: '\\vec x_k=c_1\\lambda_1^k\\vec v_1+c_2\\lambda_2^k\\vec v_2',
    desc: '把起点拆到特征方向上，每过一年各乘一次自己的 $\\lambda$。年数一多，模最大的 $\\lambda_1$ 说了算：$|\\lambda_1|>1$ 增长，$|\\lambda_1|<1$ 衰减，$\\lambda_1=1$ 停在 $\\vec v_1$ 那条直线上不动。' });
  Book.card({ id: 'b5-leslie', chapter: 'dynamics', name: '莱斯利矩阵', formula: 'L=\\begin{bmatrix}F_1&F_2&F_3\\\\s_1&0&0\\\\0&s_2&0\\end{bmatrix}',
    desc: '按年龄分组（莱斯利，1945）：第一行是各组的生育率，次对角线是活到下一组的比例，其余是 0。$\\vec x_{k+1}=L\\vec x_k$。' });
  Book.card({ id: 'b5-stable', chapter: 'dynamics', name: '稳定结构', formula: '\\frac{\\vec x_k}{N_k}\\to\\vec v_1,\\qquad\\frac{N_{k+1}}{N_k}\\to\\lambda_1',
    desc: '$N_k$ 是总数。不管从什么比例出发，各部分的比例都趋向主特征向量 $\\vec v_1$，总数每年乘 $\\lambda_1$；起点只决定一个倍数。幂迭代求排名，靠的就是这一点。' });
  Book.card({ id: 'b5-lotka', chapter: 'dynamics', name: '欧拉—洛特卡方程', formula: '\\sum_{i=1}^{n}F_i\\,l_i\\,\\lambda^{-i}=1,\\quad l_i=s_1s_2\\cdots s_{i-1}',
    desc: '$n$ 组莱斯利矩阵唯一的正特征值 $\\lambda_1$ 是这个方程唯一的正根，其余特征值的模都不超过它；稳定结构 $v_i\\propto l_i/\\lambda_1^{\\,i-1}$。左边随 $\\lambda$ 单调减，二分法或幂迭代就能算出 $\\lambda_1$，不需要 $n$ 次方程的求根公式。' });
  Book.card({ id: 'b5-defect', chapter: 'dynamics', name: '特征值撞在一起', formula: '\\vec x_k=\\lambda^k(c_1\\vec v_1+c_2\\vec v_2)+k\\lambda^{k-1}c_2\\vec v_1',
    desc: '$2\\times2$ 的 $A$ 有二重特征值、却只有一条特征方向 $\\vec v_1$ 时，补一个 $(A-\\lambda I)\\vec v_2=\\vec v_1$。轨迹最多拐一个弯，然后贴着 $\\vec v_1$ 走（退化结点），介于结点与螺旋之间——阻尼弹簧的临界阻尼。' });
  Book.card({ id: 'b5-cycle', chapter: 'dynamics', name: '复特征值：转圈', formula: '\\lambda=r(\\cos\\theta\\pm i\\sin\\theta)',
    desc: '没有实的特征方向时，$\\vec x_k$ 每一步转 $\\theta$、长度乘 $r$：$r>1$ 向外螺旋，$r<1$ 向内螺旋，$r=1$ 闭合成圈；大约 $360^\\circ/\\theta$ 步转一圈。$r=\\sqrt{\\det A}$。' });

  /* 本章额外的几条样式（只用 style.css 里已有的变量） */
  if (!document.getElementById('css-z2-dynamics')) {
    document.head.appendChild(el('style', { id: 'css-z2-dynamics', text: [
      '.z2d-eq { padding: 7px 14px 8px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 13.5px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.z2d-eq .katex { font-size: 1em; }',
      '.z2d-ro .r-value .katex { font-size: .84em; }',
      '.z2d-q .num-input { margin: .2em 0 .4em; }',
      '.z2d-q4 .quiz-opts .katex { font-size: .9em; }',
    ].join('\n') }));
  }

  /* =========================================================
     小工具
     ========================================================= */
  /** x₀, Ax₀, …, Aᵏx₀ */
  const orbit = (A, x0, k) => { const out = [x0.slice()]; let x = x0; for (let i = 0; i < k; i++) { x = LA.mv(A, x); out.push(x); } return out; };
  /** 狐兔模型（示意系数），x = (兔子 R, 狐狸 F)；sg 是整体缩放（长镜头用） */
  const foxA = (p, sg = 1) => [[1.1 * sg, -p * sg], [0.4 * sg, 0.5 * sg]];
  /** 2×2 的特征信息；实根时把特征向量翻到"分量和为正"的一侧；复根时给出模 r 与转角 th */
  function eigInfo(A) {
    const E = LA.eig2(A);
    if (E.real) { const fl = v => (v[0] + v[1] < 0 ? [-v[0], -v[1]] : v); E.v1 = fl(E.v1); E.v2 = fl(E.v2); }
    else { E.r = Math.hypot(E.re, E.im); E.th = Math.atan2(E.im, E.re); }
    return E;
  }
  /** 从原点出发沿 v 走到视窗边缘的 k 倍处（原点在视窗里） */
  function edgePt(p, v, k = 0.85) {
    let t = Infinity;
    if (v[0] > 1e-9) t = Math.min(t, p.v.xmax / v[0]); else if (v[0] < -1e-9) t = Math.min(t, p.v.xmin / v[0]);
    if (v[1] > 1e-9) t = Math.min(t, p.v.ymax / v[1]); else if (v[1] < -1e-9) t = Math.min(t, p.v.ymin / v[1]);
    if (!isFinite(t) || t <= 0) t = 1;
    return [v[0] * t * k, v[1] * t * k];
  }
  /** 两条特征方向（蓝）；o: { alpha, labels, key } */
  function eigLines(p, E, o = {}) {
    if (!E || !E.real) return;
    const c = C(), a = o.alpha != null ? o.alpha : 1;
    const R = 4 * Math.max(p.v.xmax - p.v.xmin, p.v.ymax - p.v.ymin);
    [[E.v1, E.l1, 2.2, 0.85, 1], [E.v2, E.l2, 1.4, 0.5, 2]].forEach(([v, l, w, al, i]) => {
      p.seg(-R * v[0], -R * v[1], R * v[0], R * v[1], { color: c.blue, width: w, alpha: al * a });
      if (o.labels !== false) {
        // λ₁ 的标签放在线的右下方、靠里一些（轨迹多半贴着 v₁ 的外端）；λ₂ 放在线的左侧、靠外
        const q = edgePt(p, v, i === 1 ? 0.5 : 0.86);
        p.tex((o.key || 'ev') + i, '\\ck{\\lambda_' + i + '=' + LA.fmt(l, 3) + '}', q[0], q[1],
          i === 1 ? { dx: 10, dy: 10, ax: 0, ay: 0, size: 13, alpha: a, bg: true } : { dx: -10, dy: 0, ax: 1, ay: 0.5, size: 13, alpha: a, bg: true });
      }
    });
  }
  /** 视窗：以 (cx, cy) 为中心、半高 hh，宽度按画布比例（等比例坐标） */
  const camEq = (p, cx, cy, hh) => { const hw = hh * p.W / Math.max(1, p.H); p.camera(cx - hw, cx + hw, cy - hh, cy + hh); };

  /* ---------- 莱斯利矩阵 ---------- */
  const leslieM = (F, s) => {
    const n = F.length, M = Array.from({ length: n }, () => new Array(n).fill(0));
    F.forEach((f, j) => { M[0][j] = f; });
    s.forEach((v, i) => { M[i + 1][i] = v; });
    return M;
  };
  /**
   * 莱斯利矩阵的 λ₁ 与稳定结构：特征方程化简后是 Σ Fᵢ lᵢ / λⁱ = 1（lᵢ = s₁…s_{i−1}，左边随 λ 单调减，二分即可）。
   * 稳定结构 vᵢ ∝ lᵢ / λ^{i−1}（和为 1）；繁殖价值 w（左特征向量，w₁ = 1）。
   */
  function leslieEig(F, s) {
    const n = F.length, l = [1];
    for (let i = 1; i < n; i++) l.push(l[i - 1] * s[i - 1]);
    const g = lam => F.reduce((acc, f, i) => acc + f * l[i] / Math.pow(lam, i + 1), 0);
    if (!(g(1e-6) > 1)) return { lam: 0, v: l.map((_, i) => (i ? 0 : 1)), w: l.map(() => 0) };
    let lo = 1e-6, hi = 1;
    while (g(hi) > 1 && hi < 1e6) hi *= 2;
    for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if (g(m) > 1) lo = m; else hi = m; }
    const lam = (lo + hi) / 2;
    let v = l.map((li, i) => li / Math.pow(lam, i));
    const S = sum(v); v = v.map(x => x / S);
    const w = new Array(n).fill(0);
    w[n - 1] = F[n - 1] / lam;
    for (let i = n - 2; i >= 0; i--) w[i] = (F[i] + s[i] * w[i + 1]) / lam;
    const w0 = w[0] || 1;
    return { lam, v, w: w.map(x => x / w0), l };
  }
  /** 第三、四、五幕共用的示意种群：三个年龄组 */
  const LF = [0, 1.6, 1.2], LS = [0.5, 0.5], LNAMES = ['幼年', '青年', '老年'];
  const GA = [0.88, 0.52, 0.24];
  /** 各组数量的柱子（金），以及按同样总数画的稳定结构（蓝色虚线框）；box 是世界坐标 */
  function drawBars(p, x, v, box, names) {
    const c = C(), n = x.length, N = sum(x);
    const vs = v.map(q => q * N);
    const mx = Math.max(1e-9, ...x, ...vs);
    const slot = (box.x1 - box.x0) / n, bw = slot * 0.46, H = box.y1 - box.y0;
    for (let i = 0; i < n; i++) {
      const cx = box.x0 + slot * (i + 0.5), h = x[i] / mx * H, hv = vs[i] / mx * H;
      if (h > 0) p.rect(cx - bw / 2, box.y0, bw, h, { fill: Theme.a('gold', 0.5), color: c.gold, width: 1.4, glow: false });
      if (hv > 0) p.rect(cx - bw / 2 - 0.012, box.y0, bw + 0.024, hv, { color: c.blue, width: 1.6, dash: [5, 4], glow: false });
      p.label(LA.fmt(x[i], 1), cx, box.y0 + h, { dy: -11, align: 'center', size: 12, color: c.gold, mono: true, bg: true });
      p.label(names[i], cx, box.y0, { dy: 12, align: 'center', size: 12.5, color: c.ink2 });
    }
    p.seg(box.x0, box.y0, box.x1, box.y0, { color: Theme.a('ink2', 0.6), width: 1, glow: false });
  }
  /** 比例条：第 0…years 年，每一列是各组所占的比例（自下而上：第 1 组、第 2 组…），蓝色虚线是稳定结构 */
  function drawStrip(p, hist, v, box, o = {}) {
    const c = C(), Y = o.years || 30, n = v.length;
    const cw = (box.x1 - box.x0) / (Y + 1), H = box.y1 - box.y0;
    const upto = Math.min(o.upto != null ? o.upto : hist.length - 1, hist.length - 1, Y);
    for (let k = 0; k <= upto; k++) {
      const x = hist[k], N = sum(x) || 1;
      let y = box.y0;
      for (let i = 0; i < n; i++) {
        const h = Math.max(0, x[i]) / N * H;
        if (h > 1e-6) p.rect(box.x0 + k * cw + cw * 0.08, y, cw * 0.84, h, { fill: Theme.a('gold', GA[i] != null ? GA[i] : 0.3), stroke: false });
        y += h;
      }
    }
    p.rect(box.x0, box.y0, box.x1 - box.x0, H, { color: Theme.a('ink2', 0.35), width: 1, glow: false });
    let cum = 0;
    for (let i = 0; i < n - 1; i++) {
      cum += v[i];
      p.seg(box.x0, box.y0 + cum * H, box.x1, box.y0 + cum * H, { color: c.blue, width: 1.4, dash: [5, 4], alpha: o.vAlpha != null ? o.vAlpha : 0.9 });
    }
    if (o.names) {
      let cc = 0;
      o.names.forEach((nm, i) => { const mid = cc + v[i] / 2; cc += v[i]; p.label(nm, box.x0, box.y0 + mid * H, { dx: -6, align: 'right', size: 11, color: c.muted }); });
    }
    if (o.ticks !== false) {
      p.label('第 0 年', box.x0, box.y0, { dy: 11, size: 10.5, color: c.muted });
      p.label('第 ' + Y + ' 年', box.x1, box.y0, { dy: 11, align: 'right', size: 10.5, color: c.muted });
    }
  }

  /* ---------- 蠵龟：克劳斯、克劳德与卡斯韦尔（1987）的 7 阶段模型 ---------- */
  const TT = {
    p: [0.6747, 0.7857, 0.6758, 0.7425, 0.8091, 0.8091, 0.8091],   // 各阶段的年存活率
    d: [1, 7, 8, 6, 1, 1, 32],                                       // 各阶段大约待几年
    F: [0, 0, 0, 0, 127, 4, 80],                                     // 每年的产卵（雌性后代）数
  };
  const TGROUPS = [
    { name: '蛋和幼龟', idx: [0] }, { name: '小幼龟', idx: [1] }, { name: '大幼龟', idx: [2] },
    { name: '亚成体', idx: [3] }, { name: '成龟', idx: [4, 5, 6] },
  ];
  /** 由年存活率 q 与阶段时长 D 算出"留在原阶段"P 与"长到下一阶段"G（论文的公式；q → 1 时取极限） */
  function turtleM(p) {
    const n = 7, M = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      const q = p[i], D = TT.d[i];
      let P, G;
      if (D === 1) { P = 0; G = q; }
      else if (Math.abs(1 - q) < 1e-9) { P = (D - 1) / D; G = 1 / D; }
      else { P = (1 - Math.pow(q, D - 1)) / (1 - Math.pow(q, D)) * q; G = Math.pow(q, D) * (1 - q) / (1 - Math.pow(q, D)); }
      M[i][i] += P;
      if (i < n - 1) M[i + 1][i] += G;
      M[0][i] += TT.F[i];
    }
    return M;
  }
  const lam1 = M => LA.eigvals(M)[0][0];
  const turtleLam = (gi, q) => { const p = TT.p.slice(); if (gi != null) TGROUPS[gi].idx.forEach(i => { p[i] = q; }); return lam1(turtleM(p)); };

  /* ---------- 人口：示意的 6 组莱斯利模型（每组 15 年） ---------- */
  const AGES = ['0–14', '15–29', '30–44', '45–59', '60–74', '75–89'];
  const CS = [0.995, 0.99, 0.98, 0.92, 0.6];          // 活过这 15 年的比例（示意）
  const CSH = [0, 0.55, 0.45, 0, 0, 0];               // 一生的孩子在各年龄组出生的份额（示意）
  const CX0 = [16, 20, 24, 21, 13, 6];                // 起点的年龄结构（示意，总数 100）
  const chinaF = tfr => CSH.map(sh => tfr / 2 * sh * 0.98);   // 人人都算：每人一生 tfr/2 个孩子，0.98 活到下一步

  /* ---------- 萨缪尔森的乘数—加速数模型 ---------- */
  const samM = (a, b) => [[a * (1 + b), -a * b], [1, 0]];
  function samClass(a, b) {
    const tr = a * (1 + b), det = a * b, disc = tr * tr - 4 * det;
    if (disc >= 0) { const l1 = (tr + Math.sqrt(disc)) / 2; return l1 < 1 ? 'A' : 'D'; }
    return det < 1 ? 'B' : 'C';
  }
  const SAMN = { A: '单调趋稳', B: '衰减振荡', C: '发散振荡', D: '单调发散' };

  /* ---------- 逻辑斯谛映射 ---------- */
  const logi = (r, x) => r * x * (1 - x);
  function logiFate(r) {
    if (r <= 1) return '灭绝：$x\\to0$';
    let x = 0.3;
    for (let i = 0; i < 6000; i++) x = logi(r, x);
    const xs = [];
    for (let i = 0; i < 96; i++) { x = logi(r, x); xs.push(x); }
    for (let P = 1; P <= 32; P++) {
      let ok = true;
      for (let i = 0; i + P < xs.length; i++) if (Math.abs(xs[i] - xs[i + P]) > 1e-5) { ok = false; break; }
      if (ok) return P === 1 ? '稳定在平衡值' : P === 2 ? '在 2 个值之间来回跳' : '周期 ' + P;
    }
    return '混沌（或极长的周期）';
  }

  const CH = Book.chapter({
    id: "dynamics",
    title: "一年又一年",
    subtitle: "离散动力系统",
    blurb: "狐狸与兔子、人口的年龄结构：每年乘一次矩阵。",
    question: "每年的种群由去年的种群算出来。**一百年后会怎样：爆发、灭绝，还是稳定在某个比例？**",
    outro: "长期的命运写在最大的特征值里：大于 1 增长，小于 1 衰减；各部分的比例趋向它的特征向量。",
    scenes: [
      /* ================= 1 叙事：十年一个周期 ================= */
      {
        id: 'lynx', kind: 'story', title: '十年一个周期',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '加拿大北方的针叶林里，猞猁最主要的猎物是雪兔。1670 年成立的哈德逊湾公司在这里收购毛皮，一年一年记下猎人交来了多少张。',
            '生态学家把约 1845–1935 年的收购记录画成曲线，看到一个惊人的规律：两种动物的数量大约**每 10 年起落一次**，猞猁的高峰往往比雪兔晚一两年。1942 年，英国生态学家埃尔顿（Charles Elton）与尼科尔森（Mary Nicholson）发表了对其中猞猁记录的系统分析，"十年周期"从此成了生态学的经典问题。',
            '右图是这两条曲线的**形状示意**（不是原始数据）。拖动"年份"或按"播放"；再切到"相平面"：横轴是雪兔、纵轴是猞猁，十年一个周期，变成了一圈又一圈。',
            '这一章从一个最朴素的想法出发：**今年的数量，由去年的数量算出来**。把几个物种、几个年龄组的数量排成一个向量 $\\cx{\\vec x_k}$，"去年 → 今年"就是乘一个矩阵：$$\\cb{\\vec x_{k+1}}=A\\,\\cx{\\vec x_k}.$$',
            '一年又一年，就是 $A$ 乘了一次又一次——第四章的 $A^k$。什么样的矩阵让种群爆发，什么样的让它灭绝，又是什么样的让它像猞猁和雪兔这样转圈？答案都写在特征值里。',
            '终极问题也是这样：排名向量要一轮轮乘矩阵才算得出来。"乘很多次以后会怎样"，正是这一章要回答的问题。',
          ]);

          const Y0 = 1845, Y1 = 1935;
          const ph = t => 2 * PI * (t - Y0) / 9.7 + 0.9;
          const amp = t => 1 + 0.18 * Math.sin(2 * PI * (t - Y0) / 41 + 1);
          const hare = t => 0.3 + 0.9 * Math.exp(1.25 * amp(t) * Math.sin(ph(t)));
          const lynx = t => 0.12 + 0.36 * Math.exp(1.1 * amp(t - 1.6) * Math.sin(ph(t - 1.6)));
          const VIEW = { time: [1841, 1939, -0.55, 4.5], phase: [-0.35, 4.55, -0.2, 1.75] };
          let t = 1872, mode = 'time', anim = null;
          const F = W.figure(fig, { title: '雪兔与猞猁（形状示意）', legend: [['green', '雪兔'], ['accent', '猞猁'], ['gold', '这一年']] });
          const p = new Plot(F.body, {
            xmin: VIEW.time[0], xmax: VIEW.time[1], ymin: VIEW.time[2], ymax: VIEW.time[3], height: 300, xlabel: '', ylabel: '',
            draw(p) {
              const c = C();
              if (mode === 'time') {
                p.fn(hare, { color: c.green, width: 2.2, from: Y0, to: Y1 });
                p.fn(lynx, { color: c.accent, width: 2.2, from: Y0, to: Y1 });
                p.vline(t, { color: c.gold, dash: [4, 4], width: 1.2, alpha: 0.85 });
                p.dot(t, hare(t), { color: c.green, r: 5 });
                p.dot(t, lynx(t), { color: c.accent, r: 5 });
                p.labelPx('相对数量（示意）', 40, 16, { size: 11.5, color: c.muted });
              } else {
                p.param(hare, lynx, Y0, Y1, { color: Theme.a('ink2', 0.3), width: 1.1, n: 900 });
                const a = Math.max(Y0, t - 10);
                if (t - a > 0.05) p.param(hare, lynx, a, t, { color: c.gold, width: 2.4, n: 160 });
                p.dot(hare(t), lynx(t), { color: c.gold, r: 6 });
                p.labelPx('横轴：雪兔　纵轴：猞猁（示意）', p.W - 14, 16, { align: 'right', size: 11.5, color: c.muted, bg: true });
                p.labelPx('金色：最近 10 年走过的路', p.W - 14, 36, { align: 'right', size: 11.5, color: c.gold, bg: true });
              }
            },
          });
          const seg = W.seg([{ label: '随时间', value: 'time' }, { label: '相平面', value: 'phase' }], {
            value: mode, onChange: v => { mode = v; const V = VIEW[v]; p.setView(V[0], V[1], V[2], V[3]); upd(); },
          });
          const sl = W.slider({ label: '年份', min: Y0, max: Y1, step: 0.1, value: t, color: 'gold', fmt: v => String(Math.round(v)), onInput: v => { stop(); t = v; upd(); } });
          const play = W.playBtn(on => {
            if (on) {
              if (t >= Y1 - 0.01) t = Y0;
              anim = U.loop(dt => { t = Math.min(Y1, t + dt * 6); sl.value = t; upd(); if (t >= Y1) { stop(); return false; } });
            } else stop();
          }, { small: true });
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          F.controls.append(seg, sl, play);
          const ro = W.readouts(fig);
          const ry = W.readout('年份', { parent: ro, color: 'gold' });
          const rh = W.readout('雪兔（示意）', { parent: ro, color: 'green' });
          const rl = W.readout('猞猁（示意）', { parent: ro, color: 'accent' });
          function upd() {
            ry.set(String(Math.round(t)));
            rh.set(f2(hare(t)));
            rl.set(f2(lynx(t)));
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：狐狸与兔子 ================= */
      {
        id: 'foxrabbit', kind: 'lesson', title: '狐狸与兔子',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '第四章里，$A^k\\vec x$ 是一道乘法题。可种群一年年变化时，我们真正想知道的是：**几十年后，它会爆发、灭绝，还是稳定下来？** 狐狸吃兔子、兔子养活狐狸，两个数缠在一起，不能各算各的。' });
          U.paras(text, [
            '一个线性的捕食模型（系数是示意的）。$R_k$、$F_k$ 是第 $k$ 年兔子和狐狸的数量：没有狐狸时，兔子每年多 10%；每单位狐狸一年吃掉 $p$ 单位兔子。没有兔子时，狐狸每年只剩一半；兔子越多，养活的狐狸越多。',
            '$$\\begin{bmatrix}R_{k+1}\\\\F_{k+1}\\end{bmatrix}=\\begin{bmatrix}1.1&-p\\\\0.4&0.5\\end{bmatrix}\\begin{bmatrix}R_k\\\\F_k\\end{bmatrix}$$',
            '把起点拆到两个特征方向上，$\\cx{\\vec x_0}=c_1\\ck{\\vec v_1}+c_2\\ck{\\vec v_2}$。每过一年，两份各乘一次自己的特征值（第四章）：',
          ]);
          W.keybox(text, {
            title: '长期的命运', tex: '\\cx{\\vec x_k}=A^k\\cx{\\vec x_0}=c_1\\,\\ck{\\lambda_1}^{k}\\,\\ck{\\vec v_1}+c_2\\,\\ck{\\lambda_2}^{k}\\,\\ck{\\vec v_2}',
            note: '$|\\lambda_1|>|\\lambda_2|$ 时，年数一多，第二份越来越不起眼。$\\lambda_1>1$：沿 $\\vec v_1$ 的方向增长；$\\lambda_1<1$：衰减到 0；$\\lambda_1=1$：停在 $\\vec v_1$ 那条直线上不动。',
          });
          U.paras(text, [
            '右图是**相平面**：横轴兔子、纵轴狐狸，{x|金点}是一年年的种群，{k|蓝线}是两个特征方向。拖动起点，拖动"年数"或按"播放"，再拖动 $p$：$p$ 小，种群越来越贴着 $\\vec v_1$ 长大；$p$ 大过某个值，种群被吃光。',
            '不论起点在哪，很多年以后兔子与狐狸的**比例**都趋向 $\\vec v_1$ 的比例（读数）——这是本章最重要的一句话。',
            '再把 $p$ 拖到 0.23 以上：两个特征值变成一对复数，蓝线消失，轨迹开始**转圈**。数量转成了负数——线性模型在这里不管用了，真实的种群在那之前就已经灭绝。转圈留到本章后半。',
          ]);
          const q = el('div', { class: 'z2d-q' });
          W.numInput(q, {
            label: '找一找：$p$ 等于多少时，$\\lambda_1$ 恰好等于 1？$p=$', answer: 0.125, tol: 0.006,
            okText: '✓ ' + U.md('特征方程 $\\lambda^2-1.6\\lambda+(0.55+0.4p)=0$，$\\lambda_1=0.8+\\sqrt{0.09-0.4p}=1$，得 $p=0.125$。这时 $\\vec v_1$ 那条直线上的每一点都不动：狐狸和兔子稳定共存。'),
            noText: () => '✗ ' + U.md('看右边的"命运"读数，把 $p$ 拖到增长与衰减的分界处；或者解 $0.8+\\sqrt{0.09-0.4p}=1$。'),
            onResult: ok => { if (ok) ctx.award('b5-fate'); },
          });
          text.appendChild(q);

          const BASE = [-0.8, 5.2, -0.8, 4.2];
          let pp = 0.1, K = 20, x0 = [3.2, 1.1], s = 1, dragging = false, anim = null;
          const seen = { up: false, down: false };
          const F = W.figure(fig, { title: '相平面：兔子与狐狸（示意）', legend: [['gold', '$\\vec x_k$'], ['blue', '特征方向'], ['violet', '第 $K$ 年']] });
          const p = new Plot(F.body, {
            xmin: BASE[0], xmax: BASE[1], ymin: BASE[2], ymax: BASE[3], equal: true, height: 320, xlabel: 'R', ylabel: 'F',
            draw(p) {
              const c = C(), A = foxA(pp), E = eigInfo(A), pts = orbit(A, x0, K);
              // 数量为负的区域：模型失效
              p.rect(p.v.xmin, p.v.ymin, -p.v.xmin, p.v.ymax - p.v.ymin, { fill: Theme.a('ink2', 0.07), stroke: false });
              p.rect(0, p.v.ymin, p.v.xmax, -p.v.ymin, { fill: Theme.a('ink2', 0.07), stroke: false });
              eigLines(p, E, { key: 'fr' });
              p.path(pts, { color: Theme.a('gold', 0.55), width: 1.3, glow: false });
              pts.forEach((v, i) => { if (i && i < K) p.dot(v[0], v[1], { color: c.gold, r: 3, alpha: 0.4 + 0.5 * i / K, glow: false, ring: 0 }); });
              const e = pts[K];
              if (K > 0) {
                p.dot(e[0], e[1], { color: c.violet, r: 6 });
                p.tex('xk', '\\cb{\\vec x_{' + K + '}}', e[0], e[1], { dx: 10, dy: -10, ax: 0, ay: 1, size: 14, bg: true });
              }
              p.tex('x0', '\\cx{\\vec x_0}', x0[0], x0[1], { dx: 12, dy: 10, ax: 0, ay: 0, size: 14 });
              if (!E.real) p.labelPx('没有实的特征方向：转圈', p.W - 14, 18, { align: 'right', size: 12.5, color: c.accent, bg: true });
            },
          });
          p.handle({
            get: () => x0, color: 'gold',
            set: (a, b) => { x0 = [U.clamp(a, 0.1, 4.8), U.clamp(b, 0.1, 3.8)]; upd(); },
            onStart: () => { dragging = true; }, onEnd: () => { dragging = false; upd(); },
          });
          const sp = W.slider({ label: '捕食率 $p$', min: 0.02, max: 0.4, step: 0.005, value: pp, fmt: v => LA.fmt(v, 3), onInput: v => { pp = v; upd(); } });
          const sk = W.slider({ label: '年数 $K$', min: 0, max: 30, step: 1, value: K, color: 'violet', fmt: v => String(v), onInput: v => { stop(); K = Math.round(v); upd(); } });
          const play = W.playBtn(on => {
            if (on) {
              if (K >= 30) K = 0;
              let acc = 0;
              anim = U.loop(dt => { acc += dt; if (acc > 0.32) { acc = 0; K++; sk.value = K; upd(); } if (K >= 30) { stop(); return false; } });
            } else stop();
          }, { small: true });
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          F.controls.append(sp, sk, play);
          F.setCaption('灰色区域里数量为负：线性模型在那里失效。起点（金色圆点）可以拖。');
          const ro = W.readouts(fig);
          ro.classList.add('z2d-ro');
          const rl = W.readout('$\\lambda_1,\\ \\lambda_2$', { parent: ro, color: 'blue' });
          const rf = W.readout('命运', { parent: ro });
          const rr = W.readout('第 $K$ 年 兔 : 狐', { parent: ro, color: 'violet' });
          const rv = W.readout('$\\vec v_1$ 的比例', { parent: ro, color: 'blue' });
          function upd() {
            const A = foxA(pp), E = eigInfo(A), pts = orbit(A, x0, K);
            if (E.real) {
              rl.set(f3(E.l1) + ' · ' + f3(E.l2));
              if (Math.abs(E.l1 - 1) < 0.0015) rf.set('共存：' + U.tex('\\lambda_1=1'));
              else if (E.l1 > 1) { rf.set('增长：每年 ×' + f3(E.l1)); seen.up = true; }
              else { rf.set('衰减：每年 ×' + f3(E.l1)); seen.down = true; }
              rv.set(f2(E.v1[0] / E.v1[1]) + ' : 1');
            } else {
              rl.set(cplx(E.re, E.im, 2));
              rf.set('转圈：' + U.tex('|\\lambda|=' + f3(E.r)));
              rv.set('—');
            }
            const e = pts[K];
            rr.set(e[0] > 0 && e[1] > 0 ? f2(e[0] / e[1]) + ' : 1' : '有负数');
            if (seen.up && seen.down) ctx.award('b5-fate');
            if (!dragging) {
              let m = 0;
              pts.forEach(v => { m = Math.max(m, v[0] / 4.6, v[1] / 3.6, -v[0] / 0.7, -v[1] / 0.7); });
              const ns = U.clamp(m, 1, 60);
              if (Math.abs(ns - s) > 1e-3) { s = ns; p.setView(BASE[0] * s, BASE[1] * s, BASE[2] * s, BASE[3] * s); }
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：按年龄分组 ================= */
      {
        id: 'leslie', kind: 'lesson', title: '按年龄分组',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '同一个种群里，幼崽还不能生育，老年个体生得少、死得多。只记"总数"一个数，明年有多少就算不准——要看这些个体是老是少。办法是**按年龄分组**：一组一个数，合起来是一个向量。' });
          U.paras(text, [
            '1945 年，在牛津大学动物种群研究所（正是埃尔顿创办的那个研究所）工作的莱斯利（Patrick H. Leslie）在《生物统计》（Biometrika）上发表论文，用一个矩阵把这件事写得干干净净。',
            '把雌性按年龄分成三组（数值示意）：幼年、青年、老年。一年以后：新生的幼崽来自青年和老年的生育；幼年里活下来的变成青年，青年里活下来的变成老年。',
          ]);
          W.keybox(text, {
            title: '莱斯利矩阵',
            tex: '\\begin{bmatrix}x_1\\\\x_2\\\\x_3\\end{bmatrix}_{k+1}=\\begin{bmatrix}0&F_2&F_3\\\\s_1&0&0\\\\0&s_2&0\\end{bmatrix}\\begin{bmatrix}x_1\\\\x_2\\\\x_3\\end{bmatrix}_{k}',
            note: '**第一行**是各组的生育率 $F_i$：每个个体一年平均留下几个活到明年的后代。**次对角线**是存活率 $s_i$：活到下一组的比例。其余都是 0。',
          });
          U.paras(text, [
            '右图从 100 只幼崽出发。按"过一年"或"播放"：上面的柱子是各组的数量（{x|金}），下面一条记下每一年三组所占的比例。',
            '头几年，比例在乱跳——先是一群青年，再是一群老年和新生的幼崽……几轮之后，比例不再变，总数每年乘同一个数。这个数是 $L$ 的最大特征值 $\\ck{\\lambda_1}$，那个比例是它的特征向量 $\\ck{\\vec v_1}$（{k|蓝色虚线}）。',
          ]);
          W.keybox(text, {
            title: '稳定结构', tex: '\\frac{\\cx{\\vec x_k}}{N_k}\\to\\ck{\\vec v_1},\\qquad\\frac{N_{k+1}}{N_k}\\to\\ck{\\lambda_1}',
            note: '$N_k$ 是第 $k$ 年的总数。$\\lambda_1$ 是长期增长率，$\\vec v_1$ 叫**稳定年龄结构**。',
          });
          U.paras(text, [
            '图下的式子是特征方程（第三章）。拖动"生育率"，让 $\\lambda_1$ 越过 1：种群从增长变成衰减，稳定的年龄结构也跟着变老。',
          ]);

          const X0 = [100, 0, 0], YMAX = 30;
          let f = 1, hist = [X0.slice()], anim = null;
          const Fs = () => LF.map(v => v * f);
          const Lnow = () => leslieM(Fs(), LS);
          let E = leslieEig(Fs(), LS);
          const F = W.figure(fig, { title: '一年又一年（数值示意）', legend: [['gold', '各组数量 $\\vec x_k$'], ['blue', '稳定结构 $\\vec v_1$', 'dash']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 330, grid: false, axes: false,
            draw(p) {
              const c = C(), k = hist.length - 1;
              drawBars(p, hist[k], E.v, { x0: 0.1, x1: 0.95, y0: 0.5, y1: 0.86 }, LNAMES);
              drawStrip(p, hist, E.v, { x0: 0.1, x1: 0.97, y0: 0.07, y1: 0.36 }, { years: YMAX, names: ['幼', '青', '老'] });
              p.labelPx('第 ' + k + ' 年', 14, 16, { size: 13, color: c.ink2, weight: '600', bg: true });
              p.labelPx('各组所占的比例', p.X(0.1), p.Y(0.36) - 10, { size: 11.5, color: c.muted });
            },
          });
          const eq = el('div', { class: 'z2d-eq' });
          F.el.insertBefore(eq, F.controls);
          const btn = W.btn('过一年', () => { stop(); stepOnce(); }, { small: true, icon: 'step' });
          const play = W.playBtn(on => {
            if (on) {
              if (hist.length - 1 >= YMAX) { hist = [X0.slice()]; upd(); }
              let acc = 0;
              anim = U.loop(dt => { acc += dt; if (acc > 0.45) { acc = 0; if (!stepOnce()) { stop(); return false; } } });
            } else stop();
          }, { small: true });
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          const sf = W.slider({ label: '生育率 ×', min: 0.5, max: 1.6, step: 0.01, value: 1, fmt: v => LA.fmt(v, 2), onInput: v => { stop(); f = v; E = leslieEig(Fs(), LS); hist = [X0.slice()]; upd(); } });
          F.controls.append(btn, play, sf);
          F.setCaption('改生育率会从第 0 年重新开始。');
          const ro = W.readouts(fig);
          ro.classList.add('z2d-ro');
          const rk = W.readout('第 $k$ 年', { parent: ro, color: 'gold' });
          const rN = W.readout('总数 $N_k$', { parent: ro, color: 'gold' });
          const rR = W.readout('$N_k/N_{k-1}$', { parent: ro });
          const rL = W.readout('$\\lambda_1$', { parent: ro, color: 'blue' });
          function stepOnce() {
            if (hist.length - 1 >= YMAX) return false;
            hist.push(LA.mv(Lnow(), hist[hist.length - 1]));
            ctx.award('b5-leslie');
            upd();
            return hist.length - 1 < YMAX;
          }
          function upd() {
            const k = hist.length - 1, x = hist[k], N = sum(x), Fv = Fs();
            eq.innerHTML = U.tex('L=' + tm(Lnow()) + '\\qquad\\lambda^3-' + LA.fmt(LS[0] * Fv[1], 3) + '\\,\\lambda-' + LA.fmt(LS[0] * LS[1] * Fv[2], 3) + '=0');
            rk.set(String(k));
            rN.set(LA.fmt(N, 1));
            rR.set(k ? f3(N / sum(hist[k - 1])) : '—');
            rL.set(f3(E.lam));
            if (k >= 8) {
              const dev = Math.max(...x.map((v, i) => Math.abs(v / N - E.v[i])));
              if (dev < 0.01) ctx.award('b5-stable');
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 趣题：两个池塘 ================= */
      {
        id: 'start', kind: 'puzzle', title: '两个池塘',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '同一种动物、同一个莱斯利矩阵（上一幕的示意数值），放进两个一模一样的池塘：**A 池放 100 只幼年，B 池放 100 只老年。**',
            '右图记录两个池塘每一年三组所占的比例。可以先按"先看前 3 年"——头几年两个池塘差得很远。猜一猜：30 年后，两个池塘里幼年、青年、老年的**比例**会怎样？',
          ]);
          const YMAX = 30, E = leslieEig(LF, LS), Lm = leslieM(LF, LS);
          const STARTS = { old: { label: '100 只老年', x: [0, 0, 100] }, mid: { label: '100 只青年', x: [0, 100, 0] }, mix: { label: '三组各 1/3', x: [100 / 3, 100 / 3, 100 / 3] } };
          let bKey = 'old', solved = !!ctx.state.solved, shown = solved ? YMAX : 0, anim = null;
          const histA = orbit(Lm, [100, 0, 0], YMAX);
          let histB = orbit(Lm, STARTS[bKey].x, YMAX);
          const F = W.figure(fig, { title: '同一个矩阵，两个起点', legend: [['gold', '各组比例'], ['blue', '稳定结构 $\\vec v_1$', 'dash']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 320, grid: false, axes: false,
            draw(p) {
              const c = C();
              const k = Math.floor(shown);
              const nm = solved ? ['幼', '青', '老'] : null;
              drawStrip(p, histA, E.v, { x0: 0.1, x1: 0.97, y0: 0.56, y1: 0.88 }, { years: YMAX, upto: k, names: nm, vAlpha: solved ? 0.9 : 0, ticks: false });
              drawStrip(p, histB, E.v, { x0: 0.1, x1: 0.97, y0: 0.1, y1: 0.42 }, { years: YMAX, upto: k, names: nm, vAlpha: solved ? 0.9 : 0 });
              if (!solved) { p.label('每一列自下而上：幼 · 青 · 老', 0.535, 0.1, { dy: 11, align: 'center', size: 10.5, color: c.muted }); }
              p.labelPx('A 池：100 只幼年', p.X(0.1), p.Y(0.88) - 11, { size: 12.5, color: c.ink2, weight: '600' });
              p.labelPx('B 池：' + STARTS[bKey].label, p.X(0.1), p.Y(0.42) - 11, { size: 12.5, color: c.ink2, weight: '600' });
              if (!solved) {
                p.labelPx('30 年后？', p.X(0.8), p.Y(0.72), { align: 'center', size: 15, color: c.muted, weight: '600' });
                p.labelPx('30 年后？', p.X(0.8), p.Y(0.26), { align: 'center', size: 15, color: c.muted, weight: '600' });
              }
            },
          });
          const seg = W.seg(Object.keys(STARTS).map(k => ({ label: 'B：' + STARTS[k].label, value: k })), {
            value: bKey, onChange: v => { bKey = v; histB = orbit(Lm, STARTS[v].x, YMAX); run(YMAX); },
          });
          const replay = W.btn('重放', () => run(YMAX), { small: true, icon: 'refresh' });
          const peek = W.btn('先看前 3 年', () => run(3), { small: true, icon: 'step' });
          F.controls.append(peek, seg, replay);
          const ro = W.readouts(fig);
          const ry = W.readout('年份', { parent: ro, color: 'gold' });
          const rd = W.readout('两池比例最多差', { parent: ro });
          const rt = W.readout('B 的总数 ÷ A 的总数', { parent: ro, color: 'blue' });
          function upd() {
            const show = solved || shown > 0;
            seg.style.display = solved ? '' : 'none';
            replay.style.display = solved ? '' : 'none';
            peek.style.display = solved ? 'none' : '';
            const k = Math.floor(shown), a = histA[k], b = histB[k];
            const qa = a.map(v => v / sum(a)), qb = b.map(v => v / sum(b));
            ry.set(show ? String(k) : '?');
            rd.set(show ? LA.fmt(Math.max(...qa.map((v, i) => Math.abs(v - qb[i]))) * 100, 1) + ' 个百分点' : '?');
            rt.set(solved ? f3(sum(b) / sum(a)) : '?');
            p.request();
          }
          function run(to) {
            if (anim) anim.stop();
            shown = 0; upd();
            anim = U.loop(dt => { shown = Math.min(to, shown + dt * (to > 5 ? 9 : 2.5)); upd(); if (shown >= to) { anim = null; return false; } });
          }
          function reveal() {
            const tmp = el('div');
            U.paras(tmp, [
              '**几乎一模一样。** 起点的比例只在头几年留下痕迹：把起点拆成 $c_1\\vec v_1+c_2\\vec v_2+c_3\\vec v_3$，后两份每年乘的数，模都比 $\\lambda_1$ 小，很快就看不见了。剩下的只有 $c_1\\lambda_1^k\\vec v_1$——比例是 $\\vec v_1$ 的比例。',
              '可两个池塘的**总数**并不一样：读数里，B 的总数是 A 的一个固定倍数。起点的全部影响，最后只剩下一个数 $c_1$。换成"100 只青年"试试：青年马上就能生育，B 池最后是 A 池的两倍多。',
            ]);
            W.callout(tmp, { kind: 'deep', title: '繁殖价值', text: '"一只个体对将来的种群贡献多少"，生态学里叫**繁殖价值**（费希尔，1930）。它就是 $L$ 的转置的主特征向量：$c_1$ 正比于起点与它的点积。' });
            W.callout(tmp, { kind: 'key', title: '终极问题', text: '排名向量也是这样求的。不管从哪个起点出发——均匀分布也好，全部押在一个网页上也好——一轮轮乘矩阵，比例都趋向同一个特征向量。所以幂迭代**不必猜一个好的起点**。' });
            const els = Array.from(tmp.children);
            if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
          }
          W.quiz(text, {
            q: '30 年后，两个池塘里三个年龄组的比例：',
            options: ['A 池年轻得多：幼年的比例高', 'B 池老得多：老年的比例高', '几乎一样', '说不准，要看运气'], answer: 2, cols: 2,
            explain: '看右图：两条比例带越来越像，最后都贴着蓝色虚线。', wrongExplain: '是"几乎一样"。看右图：两条比例带越来越像，最后都贴着蓝色虚线。',
            onResult: () => { if (!solved) { solved = true; ctx.state.solved = true; ctx.save(); } ctx.award('b5-stable'); run(YMAX); reveal(); },
          });
          upd();
        },
      },

      /* ================= 6 讲解：更多年龄组（n×n 的莱斯利矩阵） ================= */
      {
        id: 'bigdyn', kind: 'lesson', title: '更多年龄组：n×n 的莱斯利矩阵',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '三个年龄组只是开始。鱼类资源评估常按每一岁分组，人口学常按 5 岁一组——0–4、5–9……一直分到八九十岁。矩阵变成 $n\\times n$，特征方程变成 $n$ 次。可第三章「五次以上没有公式，那怎么算？」说过：五次以上的方程没有通用的求根公式。**$\\lambda_1$ 和稳定结构还算得出来吗？**' });
          U.paras(text, [
            '$n$ 个年龄组的莱斯利矩阵和 $3\\times3$ 的长得一样：第一行是生育率 $F_1,\\dots,F_n$，次对角线是存活率 $s_1,\\dots,s_{n-1}$，其余是 0。记 $l_1=1$，$l_i=s_1s_2\\cdots s_{i-1}$：一个新个体活到第 $i$ 组的比例。',
          ]);
          W.keybox(text, {
            title: '欧拉—洛特卡方程', tex: '\\sum_{i=1}^{n}F_i\\,l_i\\,\\ck{\\lambda}^{-i}=1',
            note: '设各 $s_i>0$，$F_i\\ge0$ 且不全为 0。$L$ 的正特征值**恰好有一个**，记作 $\\lambda_1$，它是这个方程唯一的正根；对应的稳定结构 $v_i\\propto l_i/\\lambda_1^{\\,i-1}$。其余特征值的模都不超过 $\\lambda_1$；只要有两个相邻的年龄组都能生育，就都**严格小于** $\\lambda_1$——于是各组的比例一定趋向稳定结构。',
          });
          U.paras(text, [
            '这个方程有一段历史：欧拉 1760 年在一篇讨论死亡率与人口增长的论文里得到了它的一种形式；20 世纪初，洛特卡（Alfred Lotka）把它发展成"稳定人口"理论。莱斯利 1945 年的矩阵，把它写成了特征值问题。',
          ]);
          W.steps(text, [
            '**推出方程。** 设 $L\\vec v=\\lambda\\vec v$，$\\lambda\\ne0$。第 2 至 $n$ 行说 $s_iv_i=\\lambda v_{i+1}$，一路代下去：$v_i=l_i\\,v_1/\\lambda^{i-1}$。',
            '第一行说 $F_1v_1+\\cdots+F_nv_n=\\lambda v_1$。代入，两边除以 $\\lambda v_1$（$v_1\\ne0$，否则整个 $\\vec v=\\vec 0$），就是 $\\sum F_il_i\\lambda^{-i}=1$。两边乘 $\\lambda^n$，它就是 $n$ 次的特征方程 $\\lambda^n-F_1l_1\\lambda^{n-1}-F_2l_2\\lambda^{n-2}-\\cdots-F_nl_n=0$。',
          ], { label: '下一步' });
          W.steps(text, [
            '**正根唯一。** 记左边为 $g(\\lambda)$。$\\lambda>0$ 时每一项 $F_il_i\\lambda^{-i}$ 都随 $\\lambda$ 增大而减小：$g$ 从 $+\\infty$（$\\lambda\\to0$）一路降到 0（$\\lambda\\to\\infty$），恰好穿过 1 一次。',
            '**它最大。** 若复数 $\\lambda=r(\\cos\\varphi+i\\sin\\varphi)$ 也是根，由复数的三角不等式 $|z+w|\\le|z|+|w|$：$1=|g(\\lambda)|\\le\\sum F_il_ir^{-i}=g(r)$，而 $g$ 递减，所以 $r\\le\\lambda_1$。取等号要求各项方向一致、都指向正实轴：对每个能生育的 $i$，$i\\varphi$ 都是 $360^\\circ$ 的整数倍——两个相邻的 $i$ 相减，就逼出 $\\varphi$ 本身是 $360^\\circ$ 的整数倍，即 $\\lambda=r=\\lambda_1$。',
          ], { label: '下一步' });

          // 例题：5 组，s = 1/2，F = (0, 2, 4, 8, 16)，F_i l_i = (0, 1, 1, 1, 1)
          const XF = [0, 2, 4, 8, 16], XS = [0.5, 0.5, 0.5, 0.5];
          const XE = leslieEig(XF, XS), XEV = LA.eigvals(leslieM(XF, XS));
          const gX = l => [2, 3, 4, 5].reduce((a, i) => a + Math.pow(l, -i), 0);
          const others = XEV.filter(z => !(Math.abs(z[1]) < 1e-9 && Math.abs(z[0] - XE.lam) < 1e-6)).map(z => LA.fmt(Math.hypot(z[0], z[1]), 3));
          U.paras(text, [
            '**例**（数值示意）：5 个年龄组，$s_1=\\dots=s_4=\\tfrac12$，$F=(0,2,4,8,16)$——越老越能生，可每过一年只活下一半。',
          ]);
          W.steps(text, [
            '$l=(1,\\tfrac12,\\tfrac14,\\tfrac18,\\tfrac1{16})$，$F_il_i=(0,1,1,1,1)$。方程是 $\\lambda^{-2}+\\lambda^{-3}+\\lambda^{-4}+\\lambda^{-5}=1$，即五次方程 $\\lambda^5-\\lambda^3-\\lambda^2-\\lambda-1=0$。',
            '二分：$g(1)=4>1$，$g(2)=\\tfrac{15}{32}<1$，根在 $(1,2)$ 里；$g(1.5)\\approx' + f3(gX(1.5)) + '>1$，根在 $(1.5,2)$；$g(1.75)\\approx' + f3(gX(1.75)) + '<1$，根在 $(1.5,1.75)$；$g(1.625)\\approx' + f3(gX(1.625)) + '$……每一步范围减半，二十步后 $\\lambda_1\\approx' + LA.fmt(XE.lam, 4) + '$。',
          ], { label: '下一步' });
          W.steps(text, [
            '稳定结构 $v_i\\propto l_i/\\lambda_1^{i-1}$，归一化后约 $(' + XE.v.map(v => LA.fmt(v * 100, 1) + '\\%').join(',\\ ') + ')$：幼年占了大头。',
            '其余 4 个特征值没有这种好形状，只能用第三章的 QR 算法之类的数值方法算：它们的模约为 ' + others.join('、') + '，都小于 $\\lambda_1$——和上面的定理一致。',
          ], { label: '下一步' });
          U.paras(text, [
            '**所以 $\\lambda_1$ 不需要求根公式。** $g$ 单调，二分法每一步把范围缩小一半；或者干脆从任意起点出发一年年乘 $L$——幂迭代（第四章），$N_k/N_{k-1}\\to\\lambda_1$，比例 $\\to\\vec v_1$。',
            '右图是一个 $n$ 组的示意模型（比如一种鱼，每组一岁）：$s_1$ 是幼鱼活到第二年的比例，以后每年活七成；生育率随年龄增加，到第 5 组以后不再增加，整体乘一个"生育率 ×"。',
            '上图左边是矩阵的样子（{x|金}：生育，灰：存活），右边是各年龄组的比例；下图左边是 $L$ 的全部 $n$ 个特征值，都落在{k|蓝色虚线圆} $|\\lambda|=\\lambda_1$ 里；右边是幂迭代：从 100 条一岁鱼出发，$N_k/N_{k-1}$ 一年年逼近 $\\ck{\\lambda_1}$。',
            '换成 12 组：特征方程是 12 次的，二分法和幂迭代照样算得出 $\\lambda_1$。拖动 $s_1$：幼鱼存活率变一点，$\\lambda_1$ 就可能跨过 1——这也是渔业管理常常关注幼鱼（比如规定网眼的最小尺寸）的一个原因。$|\\lambda_2|/\\lambda_1$ 越接近 1，比例收敛得越慢，右下的点晃得越久。',
          ]);
          W.callout(text, { kind: 'key', title: '这里的线性代数', text: '$n$ 次的特征方程没有求根公式，可我们要的往往只是**最大**的那个特征值和它的特征向量——幂迭代正好只算它。终极问题也是这样：几十亿阶的谷歌矩阵，没有人去写它的特征方程，只是一轮轮地乘。' });

          const KMAX = 40;
          let n = 8, fm = 0.4, s1 = 0.4, kShown = KMAX, anim = null, touched = false;
          let M, E, EV, hist;
          function model() {
            const Fv = [], sv = [];
            for (let i = 0; i < n; i++) Fv.push(fm * Math.min(i, 4));
            for (let i = 0; i < n - 1; i++) sv.push(i === 0 ? s1 : 0.7);
            M = leslieM(Fv, sv); E = leslieEig(Fv, sv); EV = LA.eigvals(M);
            const x0 = new Array(n).fill(0); x0[0] = 100;
            hist = orbit(M, x0, KMAX);
          }
          model();
          const ratio = k => sum(hist[k]) / sum(hist[k - 1]);
          const F = W.figure(fig, { title: '$n$ 个年龄组（数值示意）', legend: [['gold', '生育 · 当前比例 · 幂迭代'], ['blue', '$\\lambda_1$ 与稳定结构', 'dash']] });
          const pm = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 215, grid: false, axes: false,
            draw(p) {
              const c = C();
              // 左：矩阵的样子
              const top = 30, avail = Math.min(p.W * 0.36 - 14, p.H - top - 10), cell = avail / n, px0 = 12;
              const vmax = Math.max(1e-9, ...M[0]);
              for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
                const v = M[i][j], X = px0 + j * cell, Y = top + i * cell;
                if (v > 0) {
                  const col = i === 0 ? 'gold' : 'ink2';
                  const al = i === 0 ? 0.25 + 0.6 * v / vmax : 0.25 + 0.5 * v;
                  p.rect(p.ix(X + 1), p.iy(Y + cell - 1), (cell - 2) / p.W, (cell - 2) / p.H, { fill: Theme.a(col, al), stroke: false });
                  if (cell >= 24) p.labelPx(LA.fmt(v, cell >= 30 ? 2 : 1), X + cell / 2, Y + cell / 2, { align: 'center', size: Math.min(11, cell * 0.36), color: c.ink, mono: true });
                } else p.dot(p.ix(X + cell / 2), p.iy(Y + cell / 2), { r: 1.2, color: Theme.a('ink2', 0.35), glow: false, ring: 0 });
              }
              p.labelPx('L（' + n + '×' + n + '）', px0, 14, { size: 12, color: c.ink2, weight: '600' });
              // 右：各年龄组的比例
              const x = hist[kShown], N = sum(x), share = x.map(v => v / N);
              const bx0 = 0.44, bx1 = 0.98, by0 = 0.13, by1 = 0.8, slot = (bx1 - bx0) / n, bw = slot * 0.56;
              const mx = Math.max(1e-9, ...share, ...E.v);
              for (let i = 0; i < n; i++) {
                const cx = bx0 + slot * (i + 0.5), h = share[i] / mx * (by1 - by0), hv = E.v[i] / mx * (by1 - by0);
                if (h > 1e-6) p.rect(cx - bw / 2, by0, bw, h, { fill: Theme.a('gold', 0.5), color: c.gold, width: 1.2, glow: false });
                if (hv > 1e-6) p.rect(cx - bw / 2 - 0.006, by0, bw + 0.012, hv, { color: c.blue, width: 1.5, dash: [4, 3], glow: false });
                p.label(String(i + 1), cx, by0, { dy: 10, align: 'center', size: 10.5, color: c.muted, num: true });
              }
              p.seg(bx0, by0, bx1, by0, { color: Theme.a('ink2', 0.6), width: 1, glow: false });
              p.labelPx('各年龄组的比例 · 第 ' + kShown + ' 年', p.X(bx0), 14, { size: 12, color: c.ink2, weight: '600' });
            },
          });
          const pq = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 160, grid: false, axes: false,
            draw(p) {
              const c = C();
              // 左：复平面上的 n 个特征值
              const bw = p.W * 0.36 - 14, bh = p.H - 34, R = E.lam * 1.15 || 1, sc = Math.min(bw, bh) / (2 * R);
              const cxp = 12 + bw / 2, cyp = 26 + bh / 2;
              const W2 = (re, im) => [p.ix(cxp + re * sc), p.iy(cyp - im * sc)];
              p.seg(...W2(-R, 0), ...W2(R, 0), { color: Theme.a('ink2', 0.45), width: 1, glow: false });
              p.seg(...W2(0, -R), ...W2(0, R), { color: Theme.a('ink2', 0.45), width: 1, glow: false });
              p.px(g => { g.beginPath(); g.arc(cxp, cyp, E.lam * sc, 0, 2 * PI); g.setLineDash([4, 4]); g.lineWidth = 1.4; g.strokeStyle = c.blue; g.globalAlpha = 0.85; g.stroke(); });
              EV.forEach((z, i) => { const q = W2(z[0], z[1]); p.dot(q[0], q[1], { r: i ? 3.2 : 5, color: i ? c.ink2 : c.blue, glow: !i, ring: 0 }); });
              p.labelPx(n + ' 个特征值（复平面）', 12, 12, { size: 11.5, color: c.muted });
              // 右：幂迭代 N_k / N_{k−1}
              const rx0 = 0.47, rx1 = 0.97, ry0 = 0.14, ry1 = 0.8;
              const lo = Math.max(0, E.lam - 0.3), hi = E.lam + 0.3;
              const RX = k => rx0 + (rx1 - rx0) * k / KMAX, RY = v => ry0 + (ry1 - ry0) * U.clamp((v - lo) / (hi - lo), -0.08, 1.08);
              p.rect(rx0, ry0, rx1 - rx0, ry1 - ry0, { color: Theme.a('ink2', 0.3), width: 1, glow: false });
              p.seg(rx0, RY(E.lam), rx1, RY(E.lam), { color: c.blue, width: 1.4, dash: [5, 4] });
              p.label('λ₁ = ' + LA.fmt(E.lam, 3), rx1, RY(E.lam), { dx: -4, dy: -10, align: 'right', size: 11, color: c.blue, bg: true });
              const pts = [];
              for (let k = 1; k <= kShown; k++) pts.push([RX(k), RY(ratio(k))]);
              if (pts.length > 1) p.path(pts, { color: Theme.a('gold', 0.5), width: 1.1, glow: false });
              pts.forEach(q => p.dot(q[0], q[1], { r: 2.4, color: c.gold, glow: false, ring: 0 }));
              p.label('0', rx0, ry0, { dy: 9, align: 'center', size: 10, color: c.muted, num: true });
              p.label(String(KMAX), rx1, ry0, { dy: 9, align: 'center', size: 10, color: c.muted, num: true });
              p.labelPx('幂迭代：相邻两年总数之比', p.X(rx0), 12, { size: 11.5, color: c.muted });
            },
          });
          const seg = W.seg([{ label: '5 组', value: 5 }, { label: '8 组', value: 8 }, { label: '12 组', value: 12 }], { value: n, onChange: v => { n = v; touched = true; model(); run(); } });
          const sf = W.slider({ label: '生育率 ×', min: 0.1, max: 1.2, step: 0.01, value: fm, color: 'gold', fmt: v => LA.fmt(v, 2), onInput: v => { fm = v; touched = true; model(); stop(); kShown = KMAX; upd(); } });
          const ss = W.slider({ label: '幼鱼存活率 $s_1$', min: 0.05, max: 0.9, step: 0.01, value: s1, fmt: v => LA.fmt(v, 2), onInput: v => { s1 = v; touched = true; model(); stop(); kShown = KMAX; upd(); } });
          F.controls.append(seg, sf, ss);
          F.setCaption('示意：$s_2=s_3=\\dots=0.7$；第 $i$ 组的生育率 $=\\min(i-1,4)\\times$"生育率 ×"。点"5 组 / 8 组 / 12 组"重放幂迭代。');
          const ro = W.readouts(fig);
          ro.classList.add('z2d-ro');
          const rl = W.readout('$\\lambda_1$（二分法）', { parent: ro, color: 'blue' });
          const rp = W.readout('幂迭代 $N_k/N_{k-1}$', { parent: ro, color: 'gold' });
          const r2 = W.readout('$|\\lambda_2|/\\lambda_1$', { parent: ro });
          const ry = W.readout('每年', { parent: ro, color: 'blue' });
          function stop() { if (anim) { anim.stop(); anim = null; } }
          function run() {
            stop(); kShown = 0; upd();
            let acc = 0;
            anim = U.loop(dt => { acc += dt; if (acc > 0.09) { acc = 0; kShown++; upd(); if (kShown >= KMAX) { anim = null; return false; } } });
          }
          function upd() {
            rl.set(LA.fmt(E.lam, 4));
            rp.set(kShown ? LA.fmt(ratio(kShown), 4) + '（第 ' + kShown + ' 年）' : '—');
            r2.set(EV.length > 1 ? f3(Math.hypot(EV[1][0], EV[1][1]) / E.lam) : '—');
            ry.set(pct(E.lam - 1, 1));
            if (touched) ctx.award('b5-lotka');
            pm.request(); pq.request();
          }
          upd();
        },
      },

      /* ================= 7 应用：人口的年龄结构 ================= */
      {
        id: 'china', kind: 'world', tag: '人口学', title: '人口的年龄结构',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const l = [1]; for (let i = 1; i < 6; i++) l.push(l[i - 1] * CS[i - 1]);
          const tstar = 1 / CSH.reduce((a, sh, i) => a + 0.49 * sh * l[i], 0);
          U.paras(text, [
            '国家统计局发布：2022 年末全国人口比上年末**减少 85 万人**——六十多年来第一次负增长。',
            '人口学家最常看的一个指标是**总和生育率**：按眼下各年龄的生育水平，一位女性一生平均生几个孩子。它要到 2.1 左右，每一代才能"替换"上一代——多出的 0.1 补偿夭折，以及男孩出生略多于女孩。',
            '右图是一个**示意**的莱斯利模型：每 15 年一组，共 6 组，一步是 15 年。15–44 岁的人负责生育，第一行的生育率由总和生育率算出；次对角线是活过这 15 年的比例。数值都是示意的，只为看清趋势。',
            '拖动总和生育率，看 $\\ck{\\lambda_1}$：在这个模型里，它大约在 ' + LA.fmt(tstar, 2) + ' 时等于 1。低于它，$\\lambda_1<1$，长期看人口一定减少。{k|蓝色虚线}是对应的稳定结构——生育率越低，"金字塔"越像一个倒过来的花瓶，老人的比例越高。',
            '再按"过 15 年"：即使 $\\lambda_1<1$，总人口头一两步还可能**继续增长**——起点的年龄结构偏年轻，正在育龄的人多。这叫**人口惯性**：生育率降下来以后，总人口往往要过很多年才开始减少。',
          ]);
          W.callout(text, { kind: 'key', title: '这里的线性代数', text: '$\\lambda_1$ 管长期的增长率，主特征向量管稳定的年龄结构。起点不在稳定结构上时，头几步还由其余的特征向量"带着走"——这就是惯性。真实的人口预测还要算上迁移，以及生育、死亡水平本身的变化，远比这个模型复杂。' });

          const STEPS = 8;
          let tfr = 1.5, hist = [CX0.slice()];
          const Lnow = () => leslieM(chinaF(tfr), CS);
          let E = leslieEig(chinaF(tfr), CS);
          const F = W.figure(fig, { title: '年龄金字塔（示意模型）', legend: [['gold', '现在'], ['blue', '稳定结构', 'dash']] });
          const p = new Plot(F.body, {
            xmin: -1.3, xmax: 1.0, ymin: -0.1, ymax: 6.15, height: 260, grid: false, axes: false,
            draw(p) {
              const c = C(), k = hist.length - 1, x = hist[k], N = sum(x), cx = -0.12;
              const share = x.map(v => v / N);
              const mx = Math.max(0.22, ...share, ...E.v);
              for (let i = 0; i < 6; i++) {
                const hw = share[i] / mx * 0.82, hv = E.v[i] / mx * 0.82;
                p.rect(cx - hw, i + 0.08, 2 * hw, 0.84, { fill: Theme.a('gold', i >= 4 ? 0.62 : 0.42), color: c.gold, width: 1.2, glow: false });
                p.rect(cx - hv, i + 0.08, 2 * hv, 0.84, { color: c.blue, width: 1.5, dash: [5, 4], glow: false });
                p.label(AGES[i], -1.27, i + 0.5, { size: 11.5, color: c.ink2, num: true });
                p.label(LA.fmt(share[i] * 100, 0) + '%', cx + hw, i + 0.5, { dx: 6, size: 11, color: c.gold, mono: true });
              }
              p.labelPx('第 ' + k * 15 + ' 年', p.W - 12, 16, { align: 'right', size: 13, color: c.ink2, weight: '600', bg: true });
            },
          });
          const q = new Plot(F.body, {
            xmin: -6, xmax: STEPS * 15 + 6, ymin: 0, ymax: 160, height: 120, xlabel: '', ylabel: '', xstep: 15, ystep: 50,
            draw(q) {
              const c = C(), tot = hist.map(sum);
              q.hline(100, { color: Theme.a('ink2', 0.5), width: 1, dash: [3, 4] });
              q.path(tot.map((v, k) => [k * 15, v]), { color: c.gold, width: 2.2 });
              tot.forEach((v, k) => q.dot(k * 15, v, { color: c.gold, r: 3.5 }));
              q.labelPx('总人口（起点 = 100）', 36, 12, { size: 11, color: c.muted });
            },
          });
          const stf = W.slider({ label: '总和生育率', min: 0.8, max: 3, step: 0.05, value: tfr, color: 'gold', fmt: v => LA.fmt(v, 2), onInput: v => { tfr = v; E = leslieEig(chinaF(tfr), CS); hist = [CX0.slice()]; upd(); } });
          const bs = W.btn('过 15 年', () => { if (hist.length - 1 < STEPS) { hist.push(LA.mv(Lnow(), hist[hist.length - 1])); upd(); } }, { small: true, icon: 'step' });
          const br = W.btn('重来', () => { hist = [CX0.slice()]; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(stf, bs, br);
          const ro = W.readouts(fig);
          ro.classList.add('z2d-ro');
          const rl = W.readout('$\\lambda_1$（每 15 年）', { parent: ro, color: 'blue' });
          const ra = W.readout('折合每年', { parent: ro, color: 'blue' });
          const rn = W.readout('总人口', { parent: ro, color: 'gold' });
          const ro60 = W.readout('60 岁以上：现在 → 稳定', { parent: ro });
          function upd() {
            const k = hist.length - 1, x = hist[k], N = sum(x);
            rl.set(f3(E.lam));
            ra.set(pct(Math.pow(E.lam, 1 / 15) - 1, 2));
            rn.set(LA.fmt(N, 1));
            ro60.set(LA.fmt((x[4] + x[5]) / N * 100, 0) + '% → ' + LA.fmt((E.v[4] + E.v[5]) * 100, 0) + '%');
            bs.disabled = k >= STEPS;
            p.request(); q.request();
          }
          upd();
        },
      },

      /* ================= 8 应用：救海龟，救哪个阶段 ================= */
      {
        id: 'turtle', kind: 'world', tag: '保护生物学', title: '救海龟，救哪个阶段',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const lam0 = turtleLam(null), lamEgg = turtleLam(0, 1);
          let lo = TT.p[2], hi = 1;
          for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (turtleLam(2, m) < 1) lo = m; else hi = m; }
          const thrLJ = (lo + hi) / 2;
          U.paras(text, [
            '蠵龟（loggerhead）是一种大型海龟，在美国东南海岸的沙滩上产卵，1978 年被美国列为受威胁物种。当时的保护工作集中在海滩上：守护龟巢、把蛋移进孵化场，让更多小龟爬进大海。',
            '1987 年，克劳斯（Deborah Crouse）、克劳德（Larry Crowder）与卡斯韦尔（Hal Caswell）换了个问法：**保护哪个阶段最划算？** 他们把蠵龟的一生分成 7 个阶段——蛋和幼龟、小幼龟、大幼龟、亚成体、初次产卵、产卵后次年、成熟产卵——写成一个 $7\\times7$ 的矩阵。',
            '和莱斯利矩阵不同，每个阶段要待好几年（小幼龟约 7 年），所以对角线上多了"留在原阶段"的比例。用论文估计的存活率与产卵数，这个矩阵的 $\\ck{\\lambda_1}\\approx' + LA.fmt(lam0, 3) + '$：种群每年少大约 ' + LA.fmt((1 - lam0) * 100, 1) + '%。',
            '右图每条曲线是：**只改一个阶段的年存活率**，$\\lambda_1$ 跟着怎么变。选一个阶段，拖动它的存活率。',
            '即使海滩上的蛋和幼龟全部活下来（存活率 100%），$\\lambda_1$ 也只到 ' + LA.fmt(lamEgg, 3) + '——种群还在减少。可是大幼龟的年存活率只要从 ' + LA.fmt(TT.p[2], 2) + ' 提到 ' + LA.fmt(thrLJ, 2) + ' 左右，$\\lambda_1$ 就越过了 1。',
            '大幼龟和亚成体常常被捕虾的拖网缠住淹死。这项研究推动了美国要求虾网加装"海龟逃生装置"（TED）的规定：网里装一道栅栏，虾从栅栏缝里穿过去，海龟被挡住，从网上开的出口逃出去。',
          ]);
          W.callout(text, { kind: 'key', title: '这里的线性代数', text: '每个阶段的存活率都是矩阵里的几个数；问"改哪个数最能抬高最大特征值"，就是**灵敏度分析**。$\\lambda_1$ 对不同的矩阵元敏感程度可以差得很远——保护的钱有限时，这决定了钱该花在哪里。' });

          const QS = [];
          for (let k = 0; k <= 25; k++) QS.push(0.5 + 0.02 * k);
          const curves = TGROUPS.map((g, gi) => QS.map(q => [q, turtleLam(gi, q)]));
          const base = TGROUPS.map(g => TT.p[g.idx[0]]);
          let gi = 2, q = base[2], lamNow = lam0;
          const F = W.figure(fig, { title: '只改一个阶段的存活率', legend: [['blue', '选中的阶段'], ['ink', '其余阶段'], ['gold', '现在']] });
          const p = new Plot(F.body, {
            xmin: 0.47, xmax: 1.06, ymin: 0.81, ymax: 1.15, height: 320, xlabel: '', ylabel: '', xstep: 0.1, ystep: 0.05,
            draw(p) {
              const c = C();
              p.hline(1, { color: c.ink, width: 1.3, dash: [6, 4], alpha: 0.75 });
              p.label('λ₁ = 1：不增不减', 0.6, 1, { dy: -11, size: 11.5, color: c.ink2, bg: true });
              curves.forEach((cv, i) => {
                const sel = i === gi;
                p.path(cv, { color: sel ? c.blue : Theme.a('ink2', 0.5), width: sel ? 2.8 : 1.3, glow: sel });
                const end = cv[cv.length - 1];
                p.label(TGROUPS[i].name, end[0], Math.min(1.14, end[1]), { dx: 4, size: 11, color: sel ? c.blue : c.muted, bg: true });
                p.dot(base[i], turtleLam(i, base[i]), { color: sel ? c.blue : c.ink2, r: 3.5, glow: false });
              });
              p.dot(q, lamNow, { color: c.gold, r: 6 });
              p.labelPx('横轴：这一阶段的年存活率　纵轴：λ₁', 40, 14, { size: 11, color: c.muted, bg: true });
            },
          });
          p.handle({ get: () => [q, lamNow], color: 'gold', set: (x) => { q = U.clamp(x, 0.5, 1); sl.value = q; upd(); } });
          const seg = W.seg(TGROUPS.map((g, i) => ({ label: g.name, value: i })), { value: gi, onChange: v => { gi = v; q = base[v]; sl.value = q; upd(); } });
          const sl = W.slider({ label: '年存活率', min: 0.5, max: 1, step: 0.005, value: q, color: 'gold', fmt: v => LA.fmt(v, 3), onInput: v => { q = v; upd(); } });
          const br = W.btn('回到论文的估计', () => { q = base[gi]; sl.value = q; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(seg, sl, br);
          F.setCaption('数据：克劳斯、克劳德与卡斯韦尔（1987）的 7 阶段模型。"成龟"同时改后三个阶段。小圆点是论文的估计值。');
          const ro = W.readouts(fig);
          const rs = W.readout('阶段', { parent: ro });
          const rq = W.readout('年存活率', { parent: ro, color: 'gold' });
          const rl = W.readout('$\\lambda_1$', { parent: ro, color: 'blue' });
          const ry = W.readout('每年', { parent: ro, color: 'blue' });
          function upd() {
            lamNow = turtleLam(gi, q);
            rs.set(TGROUPS[gi].name);
            rq.set(LA.fmt(base[gi], 3) + ' → ' + LA.fmt(q, 3));
            rl.set(f3(lamNow));
            ry.set(pct(lamNow - 1, 1));
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 讲解：复特征值：转圈 ================= */
      {
        id: 'cycles', kind: 'lesson', title: '复特征值：转圈',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '猞猁和雪兔在转圈；狐兔模型里 $p$ 一大，蓝色的特征方向消失了，轨迹也开始转圈。可"特征向量"讲的是**不转**的方向——**一个矩阵根本没有实的特征向量时，$A^k\\vec x$ 会怎样？**' });
          U.paras(text, [
            '第三章说过：$2\\times2$ 矩阵的特征方程 $\\lambda^2-\\operatorname{tr}A\\,\\lambda+\\det A=0$ 在 $(\\operatorname{tr}A)^2<4\\det A$ 时没有实根，两个根是一对共轭复数。第二章的高观点幕说过它的几何意义：',
          ]);
          W.keybox(text, {
            title: '复特征值：转圈', tex: '\\ck{\\lambda}=r(\\cos\\theta\\pm i\\sin\\theta)\\ \\Longrightarrow\\ \\text{每一步：转 }\\theta\\text{，长度乘 }r',
            note: '换一组合适的基（第一章），$A$ 就是"转 $\\theta$ 再乘 $r$"：$P^{-1}AP=r\\begin{bmatrix}\\cos\\theta&-\\sin\\theta\\\\\\sin\\theta&\\cos\\theta\\end{bmatrix}$。回到原来的坐标，圆变成了斜着的椭圆。',
          });
          U.paras(text, [
            '所以 $\\cx{\\vec x_k}$ 每一年绕原点转 $\\theta$、长度乘 $r$：$r>1$ 是向外的螺旋，$r<1$ 向内，$r=1$ 恰好闭合。转一圈大约要 $360^\\circ/\\theta$ 年。',
            '拖动右图的 $r$ 和 $\\theta$，以及起点。两个数也能从矩阵直接读出：$r=\\sqrt{\\det A}$，$\\cos\\theta=\\dfrac{\\operatorname{tr}A}{2r}$。',
            '十年一圈，对应 $\\theta\\approx36^\\circ$。猞猁与雪兔真实的周期来自捕食与食物之间的**非线性**相互作用（本章的高观点幕会讲线性模型的边界），但"复特征值 = 转圈"这个图像，是理解一切周期的起点。',
          ]);
          const q = el('div', { class: 'z2d-q' });
          W.numInput(q, {
            label: '$\\theta=30^\\circ$ 时，大约几年转一圈？', answer: 12, tol: 0.01,
            okText: '✓ ' + U.md('$360^\\circ\\div30^\\circ=12$ 年。'),
            noText: () => '✗ ' + U.md('每年转 $30^\\circ$，一圈是 $360^\\circ$。'),
            onResult: ok => { if (ok) ctx.award('b5-cycle'); },
          });
          text.appendChild(q);

          const PM = { round: [[1, 0], [0, 1]], skew: [[1, 0.5], [0, 0.8]] };
          let r = 0.97, th = 36, shape = 'skew', x0 = [1.6, 0.7];
          const Anow = () => { const P = PM[shape]; return LA.mul(LA.mul(P, LA.scale(LA.rot2(th * D2R), r)), LA.inv(P)); };
          const N = 90;
          const F = W.figure(fig, { title: '每年转 $\\theta$，乘 $r$', legend: [['gold', '$\\vec x_k$'], ['blue', '$r=1$ 时的闭合轨道', 'dash']] });
          const p = new Plot(F.body, {
            xmin: -2.6, xmax: 2.6, ymin: -2.1, ymax: 2.1, equal: true, height: 320, xlabel: '', ylabel: '',
            draw(p) {
              const c = C(), A = Anow(), P = PM[shape], Pi = LA.inv(P);
              const z = LA.mv(Pi, x0), rho = Math.hypot(z[0], z[1]), phi0 = Math.atan2(z[1], z[0]);
              const ell = [];
              for (let i = 0; i <= 120; i++) { const a = phi0 + 2 * PI * i / 120; ell.push(LA.mv(P, [rho * Math.cos(a), rho * Math.sin(a)])); }
              p.path(ell, { color: c.blue, width: 1.4, dash: [5, 4], alpha: 0.8 });
              const pts = orbit(A, x0, N);
              p.path(pts, { color: Theme.a('gold', 0.5), width: 1.2, glow: false });
              pts.forEach((v, i) => { if (i) p.dot(v[0], v[1], { color: c.gold, r: i < 12 ? 3.6 : 2.4, alpha: Math.max(0.15, 0.95 - i / N), glow: false, ring: 0 }); });
              for (let i = 0; i < 3; i++) {
                const a = pts[i], b = pts[i + 1];
                p.seg(0, 0, a[0], a[1], { color: Theme.a('ink2', 0.5), width: 1, dash: [2, 3], glow: false });
                if (i === 2) p.seg(0, 0, b[0], b[1], { color: Theme.a('ink2', 0.5), width: 1, dash: [2, 3], glow: false });
              }
              p.tex('x0', '\\cx{\\vec x_0}', x0[0], x0[1], { dx: 12, dy: 10, ax: 0, ay: 0, size: 14 });
              p.tex('x1', '\\cx{\\vec x_1}', pts[1][0], pts[1][1], { dx: 10, dy: -6, ax: 0, ay: 1, size: 13 });
            },
          });
          p.handle({ get: () => x0, color: 'gold', set: (a, b) => { x0 = [U.clamp(a, -2.4, 2.4), U.clamp(b, -1.9, 1.9)]; if (Math.hypot(x0[0], x0[1]) < 0.3) x0 = [0.3, 0]; upd(true); } });
          const eq = el('div', { class: 'z2d-eq' });
          F.el.insertBefore(eq, F.controls);
          const sr = W.slider({ label: '$r$', min: 0.85, max: 1.1, step: 0.005, value: r, fmt: v => LA.fmt(v, 3), onInput: v => { r = v; upd(true); } });
          const st = W.slider({ label: '$\\theta$', min: 5, max: 90, step: 1, value: th, fmt: v => Math.round(v) + '°', onInput: v => { th = v; upd(true); } });
          const sg = W.seg([{ label: '标准的基', value: 'round' }, { label: '斜着的基', value: 'skew' }], { value: shape, onChange: v => { shape = v; upd(true); } });
          F.controls.append(sr, st, sg);
          const ro = W.readouts(fig);
          ro.classList.add('z2d-ro');
          const rl = W.readout('$\\lambda$', { parent: ro, color: 'blue' });
          const rP = W.readout('转一圈', { parent: ro });
          const rg = W.readout('转一圈后长度 ×', { parent: ro, color: 'gold' });
          function upd(user) {
            const A = Anow(), E = eigInfo(A);
            eq.innerHTML = U.tex('A=' + tm(A, { dec: 3 }) + '\\qquad\\operatorname{tr}A=' + LA.fmt(A[0][0] + A[1][1], 3) + ',\\ \\det A=' + LA.fmt(LA.det(A), 3));
            rl.set(E.real ? f3(E.l1) + ' · ' + f3(E.l2) : cplx(E.re, E.im));
            rP.set(LA.fmt(360 / th, 1) + ' 年');
            rg.set(f3(Math.pow(r, 360 / th)));
            if (user) ctx.award('b5-cycle');
            p.request();
          }
          upd(false);
        },
      },

      /* ================= 10 讲解：特征值撞在一起 ================= */
      {
        id: 'defective', kind: 'lesson', title: '特征值撞在一起',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '这一章的分析全靠一句话：把起点拆到**两条**特征方向上，各乘各的 $\\lambda$。可在"狐狸与兔子"里把捕食率拖到 $p=0.225$，两条蓝线并成了一条——两个特征值都等于 $0.8$，特征方向只剩一条，起点拆不成两份了。**这时 $A^k\\vec x_0$ 怎么写？轨迹又是什么样子？**' });
          U.paras(text, [
            '先看一个数字简单的例子：$A=\\begin{bmatrix}3&1\\\\-1&1\\end{bmatrix}$。特征方程是 $\\lambda^2-4\\lambda+4=(\\lambda-2)^2=0$，$\\lambda=2$ 是二重根（代数重数 2）。可 $A-2I=\\begin{bmatrix}1&1\\\\-1&-1\\end{bmatrix}$ 的秩是 1，特征方向只有 $\\ck{\\vec v_1}=(1,-1)$ 这一条（几何重数 1）——第四章说过，这样的矩阵对不了角。',
            '办法是补一个"差一步"的向量：$\\vec v_2=(1,0)$ 满足 $(A-2I)\\vec v_2=\\vec v_1$，也就是 $A\\vec v_2=2\\vec v_2+\\vec v_1$。它不是特征向量：乘一次 $A$，会"漏"出一份 $\\vec v_1$。第四章「若尔当标准形」管它叫**广义特征向量**。',
          ]);
          W.keybox(text, {
            title: '重根的动力学（2×2）', tex: '\\cx{\\vec x_k}=\\ck{\\lambda}^{k}\\,(c_1\\ck{\\vec v_1}+c_2\\vec v_2)+k\\,\\ck{\\lambda}^{k-1}c_2\\,\\ck{\\vec v_1}',
            note: '设 $2\\times2$ 的 $A$ 有二重特征值 $\\lambda$，而 $A\\ne\\lambda I$。则特征方向只有一条 $\\vec v_1$；存在 $\\vec v_2$ 使 $(A-\\lambda I)\\vec v_2=\\vec v_1$，$\\{\\vec v_1,\\vec v_2\\}$ 是一组基。把起点写成 $\\vec x_0=c_1\\vec v_1+c_2\\vec v_2$，上式对每个 $k\\ge1$ 成立。换句话说：在这组基下 $A$ 是若尔当块 $J=\\begin{bmatrix}\\lambda&1\\\\0&\\lambda\\end{bmatrix}$，$J^k=\\begin{bmatrix}\\lambda^k&k\\lambda^{k-1}\\\\0&\\lambda^k\\end{bmatrix}$（第四章「若尔当块的 k 次方」）。',
          });
          W.steps(text, [
            '**$\\vec v_2$ 一定找得到。** 令 $N=A-\\lambda I$。$\\operatorname{tr}N=\\operatorname{tr}A-2\\lambda=0$（两个特征值之和是迹），$\\det N=0$（$\\lambda$ 是特征值）。任何 $2\\times2$ 矩阵都满足 $N^2=(\\operatorname{tr}N)\\,N-(\\det N)\\,I$（乘开就能验证），所以 $N^2=0$。',
            '$A\\ne\\lambda I$，即 $N\\ne0$：取一个 $N\\vec w\\ne\\vec 0$ 的 $\\vec w$，令 $\\vec v_2=\\vec w$、$\\vec v_1=N\\vec w$。$N\\vec v_1=N^2\\vec w=\\vec 0$，所以 $\\vec v_1$ 是特征向量；$\\vec v_2$ 不是（$N\\vec v_2\\ne\\vec 0$），两者不共线，是一组基。特征向量都在 $N$ 的零空间里，它是一维的（$N\\ne0$），所以特征方向只有 $\\vec v_1$ 这一条。',
            '**对 $k$ 归纳。** $A\\vec v_1=\\lambda\\vec v_1$，$A\\vec v_2=\\lambda\\vec v_2+\\vec v_1$。若 $A^k\\vec v_2=\\lambda^k\\vec v_2+k\\lambda^{k-1}\\vec v_1$，则 $$A^{k+1}\\vec v_2=\\lambda^k(\\lambda\\vec v_2+\\vec v_1)+k\\lambda^{k}\\vec v_1=\\lambda^{k+1}\\vec v_2+(k+1)\\lambda^{k}\\vec v_1.$$ 再加上 $c_1A^k\\vec v_1=c_1\\lambda^k\\vec v_1$，就是上面的公式。',
          ], { label: '下一步' });
          U.paras(text, ['**例**：$A=\\begin{bmatrix}3&1\\\\-1&1\\end{bmatrix}$，$\\cx{\\vec x_0}=(2,1)$。']);
          const XA = [[3, 1], [-1, 1]], x10 = orbit(XA, [2, 1], 10)[10];
          W.steps(text, [
            '$\\lambda=2$，$\\vec v_1=(1,-1)$，$\\vec v_2=(1,0)$。解 $c_1\\vec v_1+c_2\\vec v_2=(2,1)$：$c_1+c_2=2$，$-c_1=1$，得 $c_1=-1$，$c_2=3$。',
            '代入：$\\vec x_k=2^k(2,1)+3k\\cdot2^{k-1}(1,-1)=2^{k-1}\\,(4+3k,\\ 2-3k)$。',
            '验算：$k=1$ 得 $(7,-1)$，$k=2$ 得 $(20,-8)$，和直接乘 $A$ 一样。$k=10$：$2^9\\cdot(34,-28)=(' + x10.map(v => LA.fmt(v, 0)).join(',') + ')$。',
            '方向：$(4+3k,\\ 2-3k)$ 越来越接近 $(1,-1)$，但很慢——偏差大约按 $1/k$ 缩小，不像两个不同特征值时那样按 $(\\lambda_2/\\lambda_1)^k$ 的比例缩小。幂迭代碰上这种矩阵，收敛得很慢。',
          ], { label: '下一步' });
          U.paras(text, [
            '几何上：沿 $\\vec v_2$ 的那一份是 $c_2\\lambda^k$，$\\lambda>0$ 时永不变号——轨迹不会穿过特征直线；沿 $\\vec v_1$ 的那一份是 $\\lambda^{k-1}(\\lambda c_1+kc_2)$，最多变一次号。所以轨迹**最多拐一个弯**，然后贴着唯一的特征方向走（$\\lambda<1$ 时贴着它缩向原点）。这种相图叫**退化结点**。',
            '它正好夹在两种熟悉的样子中间：两个不同的实特征值，轨迹不绕圈地扑向主方向（结点）；一对复特征值，轨迹一圈圈地绕（螺旋）。',
            '一个看得见的例子：弹簧上的小球（规则是示意的）。每过一个时间单位记一次位置 $x_k$ 和速度 $u_k$：速度先被弹簧往回拉 $a\\,x_k$、再被阻尼器减掉 $c$ 成，位置再按新速度走一步：$$u_{k+1}=(1-c)\\,u_k-a\\,x_k,\\qquad x_{k+1}=x_k+u_{k+1}.$$',
            '写成矩阵：$\\begin{bmatrix}x\\\\u\\end{bmatrix}_{k+1}=\\begin{bmatrix}1-a&1-c\\\\-a&1-c\\end{bmatrix}\\begin{bmatrix}x\\\\u\\end{bmatrix}_k$，迹 $2-a-c$，行列式 $1-c$。右图取 $a=0.04$。',
            '拖动阻尼 $c$。$c$ 小：一对复特征值，小球来回晃、越晃越小（**欠阻尼**）。$c$ 大：两个实特征值，不晃，却慢吞吞地爬回原点（**过阻尼**）。中间有一个 $c$ 让两个特征值撞在一起（**临界阻尼**）——下面的小图里，两个{k|蓝点}从上下两边落到实轴上、相遇、再沿实轴分开。',
          ]);
          const q = el('div', { class: 'z2d-q' });
          W.numInput(q, {
            label: '$c$ 等于多少时，两个特征值相等？$c=$', answer: 0.36, tol: 0.004,
            okText: '✓ ' + U.md('重根的条件是 $(\\operatorname{tr})^2=4\\det$：$(1.96-c)^2=4(1-c)$，整理得 $c^2+0.08c-0.1584=0$，$c=0.36$。这时 $\\lambda=0.8$（二重），矩阵对不了角。'),
            noText: () => '✗ ' + U.md('把右图的 $c$ 拖到两个特征值恰好相等的地方；或者解 $(2-0.04-c)^2=4(1-c)$。'),
            onResult: ok => { if (ok) ctx.award('b5-defect'); },
          });
          text.appendChild(q);
          U.paras(text, [
            '读数 $\\max|\\lambda|$ 管衰减的快慢，它恰好在临界点最小：$c<0.36$ 时它是 $\\sqrt{1-c}$，随 $c$ 变小；$c>0.36$ 时较大的那个实根随 $c$ 变大。所以指针式仪表常把阻尼设计在临界附近：指针既不来回晃，又能尽快停到读数上。',
          ]);
          W.callout(text, { kind: 'key', title: '这里的线性代数', text: '临界点满足 $(\\operatorname{tr}A)^2=4\\det A$——下一幕萨缪尔森地图上那条蓝色分界线就是它。线上的矩阵对不了角，$k\\lambda^{k-1}$ 那一项接管了动力学。可它只是一条线：参数稍一偏，两个特征值就分开（第四章：若尔当形一碰就碎），所以真实的系统几乎从不"恰好"临界——但它是两种行为的分界。' });

          const SA = 0.04, CSTAR = 0.36, K = 60;
          const springA = c => [[1 - SA, 1 - c], [-SA, 1 - c]];
          const PRE = [0.12, CSTAR, 0.7];
          let cc = 0.12, x0 = [1, 0];
          const STARTS = [];
          for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8 * 2 * PI; STARTS.push([1.1 * Math.cos(t), 0.22 * Math.sin(t)]); }
          /** 2×2 的谱：real（两个不同实根）/ repeated（二重、一条特征方向）/ scalar（λI）/ complex */
          function spec2(A) {
            const tr = A[0][0] + A[1][1], det = A[0][0] * A[1][1] - A[0][1] * A[1][0], disc = tr * tr / 4 - det;
            if (Math.abs(disc) < 1e-9 * Math.max(1, tr * tr)) {
              const l = tr / 2, N = [[A[0][0] - l, A[0][1]], [A[1][0], A[1][1] - l]];
              const a = [N[0][0], N[1][0]], b = [N[0][1], N[1][1]], col = Math.hypot(a[0], a[1]) >= Math.hypot(b[0], b[1]) ? a : b;
              const Lc = Math.hypot(col[0], col[1]);
              if (Lc < 1e-12) return { type: 'scalar', l1: l, l2: l, rho: Math.abs(l), vs: [] };
              return { type: 'repeated', l1: l, l2: l, rho: Math.abs(l), vs: [[col[0] / Lc, col[1] / Lc]] };   // N² = 0：N 的非零列就是特征向量
            }
            if (disc < 0) return { type: 'complex', re: tr / 2, im: Math.sqrt(-disc), rho: Math.sqrt(det), vs: [] };
            const E = LA.eig2(A);
            return { type: 'real', l1: E.l1, l2: E.l2, rho: Math.max(Math.abs(E.l1), Math.abs(E.l2)), vs: [E.v1, E.v2] };
          }
          // 特征值随 c 走过的路（小图里的灰线）
          const LOCUS = { up: [], dn: [], lo: Infinity, hi: -Infinity };
          for (let i = 0; i <= 180; i++) {
            const S = spec2(springA(i / 200));
            if (S.type === 'complex') { LOCUS.up.push([S.re, S.im]); LOCUS.dn.push([S.re, -S.im]); }
            else { LOCUS.lo = Math.min(LOCUS.lo, S.l2); LOCUS.hi = Math.max(LOCUS.hi, S.l1); }
          }
          const F = W.figure(fig, { title: '弹簧、阻尼与相平面（示意）', legend: [['gold', '$(x_k,u_k)$'], ['blue', '特征方向 · 特征值']] });
          const pp = new Plot(F.body, {
            xmin: -1.35, xmax: 1.35, ymin: -0.33, ymax: 0.33, height: 280, xlabel: 'x', ylabel: 'u', xstep: 0.5, ystep: 0.1,
            draw(p) {
              const c = C(), A = springA(cc), S = spec2(A);
              S.vs.forEach((v, i) => p.seg(-9 * v[0], -9 * v[1], 9 * v[0], 9 * v[1], { color: c.blue, width: S.type === 'repeated' ? 3 : (i ? 1.4 : 2.2), alpha: i ? 0.55 : 0.9 }));
              STARTS.forEach(s => p.path(orbit(A, s, K), { color: Theme.a('ink2', 0.3), width: 1, glow: false }));
              const pts = orbit(A, x0, K);
              p.path(pts, { color: Theme.a('gold', 0.7), width: 1.5, glow: false });
              pts.forEach((v, i) => { if (i && i <= 30) p.dot(v[0], v[1], { color: c.gold, r: 2.6, alpha: 1 - i / 36, glow: false, ring: 0 }); });
              p.tex('dfx0', '\\cx{\\vec x_0}', x0[0], x0[1], { dx: 10, dy: -8, ax: 0, ay: 1, size: 13, bg: true });
              const msg = S.type === 'repeated' ? '只有一条特征方向：退化结点' : S.type === 'complex' ? '没有实的特征方向：螺旋' : '两条特征方向：结点';
              p.labelPx(msg, p.W - 12, 16, { align: 'right', size: 12.5, color: S.type === 'complex' ? c.muted : c.blue, bg: true });
            },
          });
          pp.handle({ get: () => x0, color: 'gold', set: (a, b) => { x0 = [U.clamp(a, -1.25, 1.25), U.clamp(b, -0.3, 0.3)]; if (Math.hypot(x0[0], x0[1] * 4) < 0.15) x0 = [0.15, 0]; pp.request(); } });
          const pe = new Plot(F.body, {
            xmin: -0.04, xmax: 1.12, ymin: -0.27, ymax: 0.27, height: 110, grid: false, axes: false,
            draw(p) {
              const c = C(), S = spec2(springA(cc));
              p.seg(-0.04, 0, 1.12, 0, { color: Theme.a('ink2', 0.5), width: 1, glow: false });
              p.seg(0, -0.25, 0, 0.25, { color: Theme.a('ink2', 0.5), width: 1, glow: false });
              p.seg(1, -0.25, 1, 0.25, { color: Theme.a('ink2', 0.6), width: 1, dash: [3, 4], glow: false });
              p.label('1', 1, -0.25, { dx: 4, size: 10.5, color: c.muted, num: true });
              p.label('0', 0, -0.25, { dx: 4, size: 10.5, color: c.muted, num: true });
              p.path(LOCUS.up, { color: Theme.a('ink2', 0.35), width: 1.2, glow: false });
              p.path(LOCUS.dn, { color: Theme.a('ink2', 0.35), width: 1.2, glow: false });
              p.seg(LOCUS.lo, 0, LOCUS.hi, 0, { color: Theme.a('ink2', 0.55), width: 2.4, glow: false });
              p.circle(0.8, 0, 0.012, { color: Theme.a('ink2', 0.8), width: 1 });
              p.label('相遇：λ = 0.8', 0.8, 0, { dy: 13, align: 'center', size: 10.5, color: c.muted, bg: true });
              const pts = S.type === 'complex' ? [[S.re, S.im], [S.re, -S.im]] : [[S.l1, 0], [S.l2, 0]];
              pts.forEach(z => p.dot(z[0], z[1], { color: c.blue, r: 5 }));
              p.labelPx('λ 平面：两个特征值', 8, 11, { size: 11, color: c.muted });
            },
          });
          const sc = W.slider({ label: '阻尼 $c$', min: 0, max: 0.9, step: 0.005, value: cc, fmt: v => LA.fmt(v, 3), onInput: v => { cc = v; upd(true); } });
          const seg = W.seg([{ label: '欠阻尼', value: PRE[0] }, { label: '临界', value: PRE[1] }, { label: '过阻尼', value: PRE[2] }], { value: cc, onChange: v => { cc = v; sc.value = v; upd(true); } });
          F.controls.append(sc, seg);
          F.setCaption('灰线：八个起点各自的轨迹；金色起点可以拖。小图：$c$ 从 0 到 0.9，两个特征值走过的路。');
          const ro = W.readouts(fig);
          ro.classList.add('z2d-ro');
          const rl = W.readout('$\\lambda_1,\\ \\lambda_2$', { parent: ro, color: 'blue' });
          const rt = W.readout('形态', { parent: ro });
          const rd = W.readout('能对角化吗', { parent: ro });
          const rr = W.readout('$\\max|\\lambda|$', { parent: ro, color: 'blue' });
          function upd(user) {
            const S = spec2(springA(cc));
            if (S.type === 'complex') { rl.set(cplx(S.re, S.im)); rt.set('螺旋（欠阻尼）'); rd.set('能（用复数）'); }
            else if (S.type === 'repeated' || S.type === 'scalar') { rl.set(f3(S.l1) + '（二重）'); rt.set('退化结点（临界）'); rd.set(S.type === 'scalar' ? '能' : '不能：一条特征方向'); }
            else { rl.set(f3(S.l1) + ' · ' + f3(S.l2)); rt.set('结点（过阻尼）'); rd.set('能'); }
            rr.set(f3(S.rho));
            const hit = PRE.find(v => Math.abs(v - cc) < 1e-9);
            seg.value = hit != null ? hit : null;
            if (user && Math.abs(cc - CSTAR) < 0.003) ctx.award('b5-defect');
            pp.request(); pe.request();
          }
          upd(false);
        },
      },

      /* ================= 11 应用：繁荣与衰退 ================= */
      {
        id: 'samuelson', kind: 'world', tag: '经济学', title: '繁荣与衰退',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '经济也有起落：繁荣、衰退、再繁荣。1939 年，年轻的萨缪尔森（Paul Samuelson，后来获得 1970 年诺贝尔经济学奖）发表了一篇只有四页的论文，用老师汉森（Alvin Hansen）提出的模型说明：**两条简单的规则相互推动，就能自己产生周期。**',
            '**乘数**：今年的消费是去年收入的 $\\alpha$ 倍（$\\alpha$ 叫边际消费倾向，在 0 与 1 之间）。**加速数**：今年的投资是消费增量的 $\\beta$ 倍——消费涨得快，企业就要多建厂房。今年的收入 = 消费 + 投资 + 政府支出。',
            '用 $y_k$ 表示第 $k$ 年的收入偏离平衡值多少，两条规则合起来是 $y_{k+1}=\\alpha(1+\\beta)\\,y_k-\\alpha\\beta\\,y_{k-1}$。它要用前两年；把相邻两年排成一个向量，就又是"乘一个矩阵"：',
          ]);
          W.keybox(text, {
            title: '乘数—加速数模型', tex: '\\begin{bmatrix}\\cb{y_{k+1}}\\\\\\cb{y_k}\\end{bmatrix}=\\begin{bmatrix}\\alpha(1+\\beta)&-\\alpha\\beta\\\\1&0\\end{bmatrix}\\begin{bmatrix}\\cx{y_k}\\\\\\cx{y_{k-1}}\\end{bmatrix}',
            note: '迹是 $\\alpha(1+\\beta)$，行列式是 $\\alpha\\beta$。特征值是复数时，收入**周期性地波动**，模 $r=\\sqrt{\\alpha\\beta}$：$\\alpha\\beta<1$ 波动越来越小，$\\alpha\\beta>1$ 越来越大。',
          });
          U.paras(text, [
            '右上图是萨缪尔森论文里那张"地图"的样子：横轴 $\\alpha$、纵轴 $\\beta$，几条曲线把它分成四块——单调趋稳、衰减振荡、发散振荡、单调发散。拖动地图上的点；下图是某一年多出一笔政府支出之后，收入怎样一年年偏离平衡。',
          ]);
          W.callout(text, { kind: 'key', title: '这里的线性代数', text: '周期不是外面强加的，而是矩阵自己的复特征值。地图的分界线就是两个条件：$(\\operatorname{tr})^2=4\\det$（特征值从实数变成复数）、$\\det=1$（模越过 1）。' });

          let al = 0.6, be = 1.5, moved = false;
          const KMAX = 40;
          const series = () => { const out = [1]; let a = 0, b = 1; const tr = al * (1 + be), det = al * be; for (let k = 1; k <= KMAX; k++) { const c = tr * b - det * a; a = b; b = c; out.push(c); } return out; };
          const CLSCOL = { A: 'green', B: 'blue', C: 'accent', D: 'accent' };
          const F = W.figure(fig, { title: '萨缪尔森的地图', legend: [['gold', '$(\\alpha,\\beta)$ 与 $y_k$'], ['blue', '衰减振荡'], ['accent', '发散']] });
          const pm = new Plot(F.body, {
            xmin: -0.04, xmax: 1.04, ymin: -0.15, ymax: 4.1, height: 210, xlabel: 'α', ylabel: 'β', xstep: 0.2, ystep: 1,
            draw(p) {
              const c = C(), NX = 54, NY = 42;
              for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
                const a = (i + 0.5) / NX, b = (j + 0.5) / NY * 4;
                const k = samClass(a, b);
                p.rect(i / NX, j / NY * 4, 1 / NX, 4 / NY, { fill: Theme.a(CLSCOL[k], k === 'D' ? 0.22 : k === 'A' ? 0.12 : 0.13), stroke: false });
              }
              p.fn(a => (1 - Math.sqrt(1 - a)) * (1 - Math.sqrt(1 - a)) / a, { color: c.blue, width: 1.6, from: 0.01, to: 1, glow: false });
              p.fn(a => (1 + Math.sqrt(1 - a)) * (1 + Math.sqrt(1 - a)) / a, { color: c.blue, width: 1.6, from: 0.3, to: 1, glow: false });
              p.fn(a => 1 / a, { color: c.ink, width: 1.4, dash: [5, 4], from: 0.24, to: 1 });
              [['A', 0.9, 0.22], ['B', 0.33, 1.1], ['C', 0.86, 1.75], ['D', 0.83, 3.6]].forEach(([k, a, b]) =>
                p.label(k + ' ' + SAMN[k], a, b, { align: 'center', size: 11, color: c.ink, bg: true }));
            },
          });
          pm.handle({ get: () => [al, be], color: 'gold', set: (a, b) => { al = U.clamp(a, 0.05, 0.99); be = U.clamp(b, 0, 4); sa.value = al; sb.value = be; upd(true); } });
          let ylim = 2;
          const pt = new Plot(F.body, {
            xmin: -1, xmax: KMAX + 1, ymin: -2, ymax: 2, height: 150, xlabel: '', ylabel: '', xstep: 10,
            draw(p) {
              const c = C(), y = series(), E = eigInfo(samM(al, be));
              if (!E.real) {
                p.fn(k => Math.pow(E.r, k), { color: c.blue, width: 1.2, dash: [4, 4], from: 0, to: KMAX });
                p.fn(k => -Math.pow(E.r, k), { color: c.blue, width: 1.2, dash: [4, 4], from: 0, to: KMAX });
              }
              y.forEach((v, k) => {
                p.seg(k, 0, k, v, { color: Theme.a('gold', 0.55), width: 1.6, glow: false });
                p.dot(k, v, { color: c.gold, r: 2.8, glow: false, ring: 0 });
              });
              p.labelPx('收入偏离平衡多少（第 k 年）', p.W - 12, 12, { align: 'right', size: 11, color: c.muted, bg: true });
            },
          });
          const sa = W.slider({ label: '$\\alpha$', min: 0.05, max: 0.99, step: 0.01, value: al, color: 'gold', fmt: v => LA.fmt(v, 2), onInput: v => { al = v; upd(true); } });
          const sb = W.slider({ label: '$\\beta$', min: 0, max: 4, step: 0.02, value: be, color: 'gold', fmt: v => LA.fmt(v, 2), onInput: v => { be = v; upd(true); } });
          F.controls.append(sa, sb);
          const ro = W.readouts(fig);
          ro.classList.add('z2d-ro');
          const rl = W.readout('特征值', { parent: ro, color: 'blue' });
          const rr = W.readout('模 $r$', { parent: ro, color: 'blue' });
          const rp = W.readout('周期', { parent: ro });
          const rc = W.readout('类型', { parent: ro });
          function upd(user) {
            const E = eigInfo(samM(al, be)), k = samClass(al, be);
            if (E.real) { rl.set(f3(E.l1) + ' · ' + f3(E.l2)); rr.set(f3(Math.max(Math.abs(E.l1), Math.abs(E.l2)))); rp.set('—'); }
            else { rl.set(cplx(E.re, E.im)); rr.set(f3(E.r)); rp.set('约 ' + LA.fmt(360 / (E.th / D2R), 1) + ' 年'); }
            rc.set(k + ' · ' + SAMN[k]);
            const y = series();
            const m = Math.min(1e6, Math.max(1.2, ...y.map(Math.abs)) * 1.1);
            if (Math.abs(m - ylim) > 1e-9) { ylim = m; pt.setView(-1, KMAX + 1, -m, m); }
            if (user && !moved) moved = true;
            if (moved && (k === 'B' || k === 'C')) ctx.award('b5-cycle');
            pm.request(); pt.request();
          }
          upd(false);
        },
      },

      /* ================= 12 高观点：线性的边界 ================= */
      {
        id: 'nonlinear', kind: 'deep', title: '线性的边界',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '为什么需要它', text: '本章所有的模型都是线性的：种群翻一倍，明年也翻一倍。可真实的种群不会无限增长——食物、地盘都有限，越挤，死得越多、生得越少。**加上"拥挤"之后会发生什么？线性代数还用得上吗？**' });
          U.paras(text, [
            '最简单的"拥挤"模型：$x$ 是种群占环境容量的比例，$$x_{k+1}=r\\,x_k(1-x_k).$$ $x_k$ 越接近 1（越挤），$1-x_k$ 越小，增长越慢。它只多了一个 $x^2$ 项，却已经不是线性的了。',
            '1976 年，生态学家梅（Robert May）在《自然》上发表综述，提醒大家注意这个公式：$r$ 小于 3 时，种群稳定在一个平衡值；$r$ 超过 3，在两个值之间来回跳；再大一点，4 个、8 个……到 $r\\approx3.57$ 以后，变得**混沌**——规则完全确定，结果却看不出规律，起点差一点点，后来就完全不同。',
            '拖动右图的 $r$。左边是"蛛网图"：从 $x_k$ 竖直走到曲线，得到 $x_{k+1}$；再水平走回对角线，一年又一年。右边是种群随时间的走势，{b|紫色虚线}的起点只比金色的多 0.001。',
            '线性模型做不到这些：$\\vec x_{k+1}=A\\vec x_k$ 只有增长、衰减、转圈（以及它们的组合）。**混沌需要非线性。**',
            '可线性代数并没有失效。在平衡值 $x^*=1-\\frac1r$ 附近，令 $x_k=x^*+e_k$，代进去展开：$$e_{k+1}=(2-r)\\,e_k-r\\,e_k^2.$$ 偏离 $e_k$ 很小时，$e_k^2$ 小得可以忽略：偏离每年乘 $m=2-r$——**一个线性模型**（蛛网图上的蓝色短线）。',
            '$|m|<1$，即 $1<r<3$，偏离越来越小，平衡是稳的；$r$ 越过 3，$m<-1$，偏离每年反号放大——平衡失稳，种群开始来回跳。这正是蛛网图上看到的。',
          ]);
          W.callout(text, { kind: 'deep', title: '雅可比矩阵', text: '几个物种、几个年龄组时，平衡点附近的"偏离向量"每年近似乘一个矩阵，叫**雅可比矩阵**（它的每个数是一个偏导数，属于微积分）。平衡稳不稳，就看它的特征值的模是不是都小于 1。生态学、经济学、工程里判断"平衡稳不稳"，几乎都是这样做的：**非线性的世界，在平衡点附近是线性的。**' });

          let r = 2.8, x0 = 0.2;
          const NT = 60;
          const F = W.figure(fig, { title: '逻辑斯谛映射', legend: [['violet', '$y=rx(1-x)$'], ['gold', '$x_k$'], ['blue', '平衡与线性近似']] });
          // 一张画布两块：左边是蛛网图（0…1 的正方形），右边是第 0…NT 年的走势（横坐标 TX0…TX1）
          const TX0 = 1.3, TX1 = 3.35, TK = k => TX0 + (TX1 - TX0) * k / NT;
          const pc = new Plot(F.body, {
            xmin: -0.07, xmax: 3.42, ymin: -0.1, ymax: 1.08, height: 280, grid: false, axes: false,
            draw(p) {
              const c = C();
              const frame = (x0, x1) => {
                p.rect(x0, 0, x1 - x0, 1, { color: Theme.a('ink2', 0.35), width: 1, glow: false });
                [0.5].forEach(v => p.seg(x0, v, x1, v, { color: Theme.a('ink2', 0.12), width: 1, glow: false }));
              };
              frame(0, 1); frame(TX0, TX1);
              p.label('0', 0, 0, { dx: -4, dy: 9, align: 'right', size: 10.5, color: c.muted, num: true });
              p.label('1', 1, 0, { dy: 9, align: 'center', size: 10.5, color: c.muted, num: true });
              p.label('1', 0, 1, { dx: -4, align: 'right', size: 10.5, color: c.muted, num: true });
              p.tex('lxk', 'x_k', 0.5, 0, { dy: 10, ay: 0, size: 12, color: 'muted' });
              p.tex('lxk1', 'x_{k+1}', 0, 0.5, { dx: -4, ax: 1, size: 12, color: 'muted' });
              // 蛛网图
              p.seg(0, 0, 1, 1, { color: Theme.a('ink2', 0.6), width: 1, dash: [4, 4] });
              p.fn(x => logi(r, x), { color: c.violet, width: 2.2, from: 0, to: 1 });
              let x = x0;
              const path = [[x, 0]];
              for (let i = 0; i < 80; i++) { const y = logi(r, x); path.push([x, y], [y, y]); x = y; }
              p.path(path, { color: Theme.a('gold', 0.75), width: 1.1, glow: false });
              if (r > 1) {
                const xs = 1 - 1 / r, m = 2 - r, h = 0.1 / Math.max(1, Math.abs(m));
                p.seg(xs - h, xs - m * h, xs + h, xs + m * h, { color: c.blue, width: 2.4 });
                p.dot(xs, xs, { color: c.blue, r: 4.5 });
              }
              // 走势
              if (r > 1) p.seg(TX0, 1 - 1 / r, TX1, 1 - 1 / r, { color: c.blue, width: 1, dash: [4, 4], alpha: 0.8 });
              const run = s0 => { const out = []; let v = s0; for (let k = 0; k <= NT; k++) { out.push([TK(k), v]); v = logi(r, v); } return out; };
              p.path(run(Math.min(0.999, x0 + 0.001)), { color: c.violet, width: 1.3, dash: [4, 3], alpha: 0.9 });
              const a = run(x0);
              p.path(a, { color: c.gold, width: 1.7 });
              a.forEach(q => p.dot(q[0], q[1], { color: c.gold, r: 2, glow: false, ring: 0 }));
              [0, 20, 40, 60].forEach(k => p.label(String(k), TK(k), 0, { dy: 9, align: 'center', size: 10.5, color: c.muted, num: true }));
              p.label('第 k 年', TX1, 0, { dx: 0, dy: 22, align: 'right', size: 10.5, color: c.muted });
              p.label('蛛网图', 0.02, 1, { dy: -9, size: 11, color: c.muted });
              p.label('走势：金色与紫色只差 0.001', TX0, 1, { dy: -9, size: 11, color: c.muted });
            },
          });
          pc.handle({ get: () => [x0, 0], color: 'gold', set: (a) => { x0 = U.clamp(a, 0.01, 0.99); upd(); } });
          const sr = W.slider({ label: '$r$', min: 0.8, max: 4, step: 0.005, value: r, fmt: v => LA.fmt(v, 3), onInput: v => { r = v; ps.value = null; upd(); } });
          const ps = W.seg([{ label: '2.8', value: 2.8 }, { label: '3.2', value: 3.2 }, { label: '3.5', value: 3.5 }, { label: '3.9', value: 3.9 }], { value: 2.8, onChange: v => { r = v; sr.value = v; upd(); } });
          F.controls.append(sr, ps);
          F.setCaption('蛛网图底边的金色圆点（起点 $x_0$）可以拖动。');
          const ro = W.readouts(fig);
          ro.classList.add('z2d-ro');
          const rx = W.readout('平衡值 $x^*=1-1/r$', { parent: ro, color: 'blue' });
          const rm = W.readout('偏离的倍数 $m=2-r$', { parent: ro, color: 'blue' });
          const rf = W.readout('长期', { parent: ro, color: 'gold' });
          function upd() {
            rx.set(r > 1 ? f3(1 - 1 / r) : '—（只有 0）');
            rm.set(r > 1 ? f3(2 - r) + (Math.abs(Math.abs(2 - r) - 1) < 1e-9 ? '（临界）' : Math.abs(2 - r) < 1 ? '（稳）' : '（不稳）') : '—');
            rf.set(U.md(logiFate(r)));
            pc.request();
          }
          upd();
        },
      },

      /* ================= 13 挑战：一年又一年 · 练习 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '一年又一年 · 练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '七道题：命运、增长倍数、莱斯利矩阵、稳定结构、转圈、重根，最后回到网页排名。',
            '每道题第一次就答对记一分：7 分 ✦✦✦，5–6 分 ✦✦，其余 ✦。',
          ]);
          const P1 = [[1, 0.35], [0.55, 1]], A1 = LA.mul(LA.mul(P1, [[1.05, 0], [0, 0.7]]), LA.inv(P1));
          const A5 = [[0.6, -0.8], [0.8, 0.6]];
          const LQ = leslieM([0, 2, 1], [0.5, 0.4]), EQ = leslieEig([0, 2, 1], [0.5, 0.4]);
          const WEB = LA.WEB, PR = WEB.pagerank(0.85, 60).x;
          const QS = [
            { kind: 'mc', title: '长期的命运', q: '某个种群矩阵的特征值是 $\\lambda_1=1.05$、$\\lambda_2=0.7$，起点不在特征方向上。几十年后：',
              options: ['越来越多，比例趋向 $\\vec v_1$', '越来越少，最后灭绝', '停在一个固定的数', '一直转圈'], answer: 0,
              explain: '$c_1(1.05)^k\\vec v_1$ 越来越大，$c_2(0.7)^k\\vec v_2$ 越来越小：总数增长，比例趋向 $\\vec v_1$。',
              draw(p, rev) {
                const c = C(), E = eigInfo(A1);
                camEq(p, 1.2, 1.1, 2.1);
                p.seg(p.v.xmin, 0, p.v.xmax, 0, { color: c.axis, width: 1, glow: false });
                p.seg(0, p.v.ymin, 0, p.v.ymax, { color: c.axis, width: 1, glow: false });
                eigLines(p, E, { key: 'q1' });
                const x0 = [1.4, 0.2], pts = orbit(A1, x0, rev ? 14 : 0);
                p.path(pts, { color: Theme.a('gold', 0.6), width: 1.3, glow: false });
                pts.forEach((v, i) => p.dot(v[0], v[1], { color: c.gold, r: i ? 3 : 5, glow: false, ring: 0 }));
                p.tex('q1x', '\\cx{\\vec x_0}', x0[0], x0[1], { dx: 10, dy: 10, ax: 0, ay: 0, size: 14 });
              } },
            { kind: 'num', title: '增长的倍数', q: '$\\lambda_1=1.1$ 而且已经到了稳定结构。10 年后，种群大约是现在的几倍？', ans: Math.pow(1.1, 10), tol: 0.02,
              hint: '每年乘 $\\lambda_1$，10 年乘 10 次。', ansTex: '1.1^{10}\\approx2.594',
              sol: '到了稳定结构，$\\vec x_{k+1}=\\lambda_1\\vec x_k$ 精确成立：10 年是 $1.1^{10}\\approx2.594$ 倍。右图是每一年的总数。',
              draw(p, rev) {
                const c = C();
                p.camera(-0.8, 10.8, -0.3, 3.1);
                for (let k = 0; k <= 10; k++) {
                  const v = Math.pow(1.1, k), show = rev || k === 0;
                  p.rect(k - 0.32, 0, 0.64, show ? v : 1, { fill: show ? Theme.a('gold', 0.5) : Theme.a('ink2', 0.08), color: show ? c.gold : Theme.a('ink2', 0.3), width: 1.2, glow: false });
                  p.label(String(k), k, 0, { dy: 10, align: 'center', size: 10.5, color: c.muted, num: true });
                }
                p.label(rev ? '2.594' : '?', 10, rev ? Math.pow(1.1, 10) : 1, { dy: -12, align: 'center', size: 13, color: rev ? c.gold : c.muted, mono: true, bg: true });
                p.labelPx('第 k 年的总数（第 0 年 = 1）', 12, 14, { size: 11.5, color: c.muted });
              } },
            { kind: 'mc', title: '写出莱斯利矩阵', cls: 'z2d-q4', q: '三个年龄组：青年每只每年留下 2 只、老年留下 1 只（都算活到明年的）；幼年有一半活到青年，青年有 40% 活到老年。矩阵是？',
              options: ['$\\begin{bmatrix}0&2&1\\\\0.5&0&0\\\\0&0.4&0\\end{bmatrix}$', '$\\begin{bmatrix}0&0.5&0\\\\2&0&0.4\\\\1&0&0\\end{bmatrix}$', '$\\begin{bmatrix}2&1&0\\\\0.5&0&0\\\\0&0.4&0\\end{bmatrix}$', '$\\begin{bmatrix}0&2&1\\\\0&0.5&0\\\\0&0&0.4\\end{bmatrix}$'], answer: 0,
              explain: '第一行是生育率 $(0,2,1)$，次对角线是存活率 $0.5$、$0.4$。第 $j$ 列说的是"第 $j$ 组的个体明年去哪儿"。',
              draw(p, rev) {
                const c = C();
                p.camera(0, 10, 0, 6);
                const P = [[1.7, 3.7], [5, 3.7], [8.3, 3.7]], R = 0.75;
                const arc = (a, b, lab, dy, col) => {
                  const pts = [];
                  for (let i = 0; i <= 30; i++) { const t = i / 30, x = U.lerp(a[0], b[0], t), y = a[1] + dy * Math.sin(PI * t); pts.push([x, y]); }
                  p.path(pts.slice(3, 28), { color: col, width: 1.8 });
                  const e = pts[27], d = pts[26];
                  p.arrow(d[0], d[1], e[0], e[1], { color: col, width: 1.8, head: 9 });
                  p.label(lab, pts[15][0], pts[15][1], { dy: dy > 0 ? -10 : 12, align: 'center', size: 13, color: col, mono: true, bg: true });
                };
                arc(P[0], P[1], '0.5', 0.9, c.ink2);
                arc(P[1], P[2], '0.4', 0.9, c.ink2);
                arc(P[1], P[0], '2', -1.3, c.gold);
                arc(P[2], P[0], '1', -2.4, c.gold);
                P.forEach((q, i) => {
                  p.circle(q[0], q[1], R, { fill: Theme.c.panel2 || Theme.c.panel, color: Theme.a('ink2', 0.8), width: 1.4, glow: false });
                  p.label(LNAMES[i], q[0], q[1], { align: 'center', size: 13.5, color: c.ink, weight: '600' });
                });
                p.labelPx('灰色：存活　金色：生育', 12, 14, { size: 11.5, color: c.muted });
                if (rev) p.texPx('q3m', 'L=' + tm(LQ, { dec: 1 }), p.W - 12, 14, { ax: 1, ay: 0, size: 14, bg: true });
              } },
            { kind: 'mc', title: '稳定结构', q: '上一题的种群，很多年以后各年龄组的比例是？',
              options: ['$L$ 的最大特征值的特征向量', '$L$ 第一行的比例', '起点的比例', '$L$ 的最小特征值的特征向量'], answer: 0,
              explain: '不论起点，比例都趋向主特征向量 $\\vec v_1$（右图从 100 只幼年出发）。',
              draw(p, rev) {
                p.camera(0, 1, 0, 1);
                const hist = orbit(LQ, [100, 0, 0], 24);
                drawStrip(p, hist, EQ.v, { x0: 0.1, x1: 0.97, y0: 0.14, y1: 0.86 }, { years: 24, upto: rev ? 24 : 2, names: ['幼', '青', '老'], vAlpha: rev ? 0.9 : 0 });
                if (rev) p.labelPx('λ₁ = ' + f3(EQ.lam) + '，v₁ = (' + EQ.v.map(v => LA.fmt(v, 2)).join(', ') + ')', p.W / 2, 16, { align: 'center', size: 12.5, color: Theme.c.blue, bg: true });
              } },
            { kind: 'mc', title: '转圈', q: '某个 $2\\times2$ 矩阵的特征值是 $0.6\\pm0.8i$。$\\vec x_k$ 会：',
              options: ['沿一条闭合的圈一直转', '向外螺旋', '向内螺旋', '沿一条直线衰减'], answer: 0,
              explain: '$r=\\sqrt{0.6^2+0.8^2}=1$：每步只转不伸缩。转角 $\\theta$ 满足 $\\cos\\theta=0.6$，约 $53^\\circ$。',
              draw(p, rev) {
                const c = C();
                camEq(p, 0, 0, 1.7);
                p.seg(p.v.xmin, 0, p.v.xmax, 0, { color: c.axis, width: 1, glow: false });
                p.seg(0, p.v.ymin, 0, p.v.ymax, { color: c.axis, width: 1, glow: false });
                const pts = orbit(A5, [1.2, 0.3], rev ? 20 : 1);
                if (rev) p.circle(0, 0, Math.hypot(1.2, 0.3), { color: c.blue, width: 1.4, dash: [5, 4] });
                p.path(pts, { color: Theme.a('gold', 0.6), width: 1.3, glow: false });
                pts.forEach((v, i) => p.dot(v[0], v[1], { color: c.gold, r: i ? 3.2 : 5, glow: false, ring: 0 }));
                p.tex('q5x', '\\cx{\\vec x_0}', 1.2, 0.3, { dx: 10, ax: 0, size: 14 });
              } },
            { kind: 'num', title: '重根', q: '$A=\\begin{bmatrix}2&1\\\\0&2\\end{bmatrix}$，$\\vec x_0=(0,1)$。$\\vec x_3=A^3\\vec x_0$ 的第一个分量是多少？', ans: 12, tol: 0.01,
              hint: '$\\vec v_1=(1,0)$，$\\vec v_2=(0,1)$，$c_1=0$，$c_2=1$：第一个分量是 $k\\lambda^{k-1}$。', ansTex: '3\\cdot2^{2}=12',
              sol: '$A$ 本身就是若尔当块：$\\vec x_k=2^k\\vec v_2+k\\,2^{k-1}\\vec v_1=(k\\,2^{k-1},\\ 2^k)$。$k=3$：$(12,8)$。直接乘也一样：$(0,1)\\to(1,2)\\to(4,4)\\to(12,8)$。',
              draw(p, rev) {
                const c = C(), J = [[2, 1], [0, 2]];
                p.camera(-1.5, 14.5, -1.6, 9.6);
                p.seg(-1.5, 0, 14.5, 0, { color: c.blue, width: 2.2, alpha: 0.85 });
                p.seg(0, -1.6, 0, 9.6, { color: c.axis, width: 1, glow: false });
                p.label('唯一的特征方向', 14.2, 0, { dy: -11, align: 'right', size: 11.5, color: c.blue, bg: true });
                const pts = orbit(J, [0, 1], rev ? 3 : 0);
                p.path(pts, { color: Theme.a('gold', 0.6), width: 1.3, glow: false });
                pts.forEach((v, i) => { p.dot(v[0], v[1], { color: c.gold, r: i ? 3.6 : 5, glow: false, ring: 0 }); p.label('(' + v[0] + ', ' + v[1] + ')', v[0], v[1], { dx: 8, dy: -10, size: 11, color: c.gold, mono: true, bg: true }); });
                p.labelPx(rev ? '第一个分量 k·2ᵏ⁻¹：0、1、4、12' : '乘 3 次 A，第一个分量？', 12, 14, { size: 11.5, color: c.muted });
              } },
            { kind: 'mc', title: '回到排名', q: '网页排名从均匀分布出发，一轮轮乘谷歌矩阵 $G$（每列和为 1）。很多轮以后得到的是？',
              options: ['$G$ 的主特征向量（特征值 1）：排名', '还是均匀分布', '全部变成 0', '取决于起点，每次不同'], answer: 0,
              explain: '和种群一样：比例趋向主特征向量。每列和为 1，$\\lambda_1=1$，总数不增不减，只剩比例在变——停下来的那个比例就是排名。',
              draw(p, rev) {
                const c = C();
                p.camera(-0.6, 5.6, -0.07, 0.42);
                const x = rev ? PR : new Array(WEB.n).fill(1 / WEB.n);
                x.forEach((v, i) => {
                  p.rect(i - 0.3, 0, 0.6, v, { fill: Theme.a(rev ? 'blue' : 'gold', 0.5), color: rev ? c.blue : c.gold, width: 1.2, glow: false });
                  p.label(WEB.names[i], i, 0, { dy: 11, align: 'center', size: 11.5, color: c.ink2 });
                  p.label(LA.fmt(v, 3), i, v, { dy: -10, align: 'center', size: 11, color: rev ? c.blue : c.gold, mono: true });
                });
                p.labelPx(rev ? '乘了 60 轮之后' : '第 0 轮：均匀分布', 12, 14, { size: 11.5, color: c.muted });
              } },
          ];
          let qi = 0, score = 0, revealed = false;
          const F = W.figure(fig, { title: '', legend: [['gold', '种群 · 起点'], ['blue', '特征方向 · 稳定结构']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 360,
            draw(p) { QS[qi].draw(p, revealed); },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) {
            qi = i; revealed = false;
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题　' + U.esc(QS[i].title);
            nextBtn.style.display = 'none';
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
          }
          function ask(i) {
            const qd = QS[i];
            const box = el('div', { class: 'z2d-q' + (qd.cls ? ' ' + qd.cls : '') });
            if (qd.kind === 'num') {
              let wrong = 0;
              W.numInput(box, {
                label: '**' + (i + 1) + '.**　' + qd.q, answer: qd.ans, tol: qd.tol, placeholder: '数值',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + qd.hint : '答案是 $' + qd.ansTex + '$'); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              W.quiz(box, { q: '**' + (i + 1) + '.**　' + qd.q, options: qd.options, answer: qd.answer, cols: 2, explain: qd.explain, onResult: ok => finish(i, ok) });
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
          function go(i) {
            load(i);
            const box = ask(i);
            if (!ctx.more([box])) text.appendChild(box);
          }
          function result() {
            const stars = score >= 7 ? 3 : score >= 5 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            nextBtn.style.display = 'none';
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '七题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '"乘很多次以后会怎样"已经难不倒你了。' : '记住两件事：最大的 $\\lambda_1$ 决定总数的命运；各部分的比例趋向它的特征向量。再做一遍试试。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 14 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：一年又一年',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到终极问题。排名向量 $\\vec x$ 要满足 $\\vec x=M\\vec x$，可几十亿个网页，没法解方程。办法是**一轮轮地乘**：$\\vec x_{k+1}=G\\vec x_k$——和这一章的种群一模一样，"一年又一年"换成了"一轮又一轮"。',
              '这一章说清了乘很多次以后会怎样：$$\\vec x_k=c_1\\lambda_1^k\\vec v_1+c_2\\lambda_2^k\\vec v_2+\\cdots$$模最大的 $\\lambda_1$ 决定总数的命运，**各部分的比例趋向它的特征向量 $\\vec v_1$**，与起点无关；起点只影响一个倍数。拼图第五块：**↻ 一年又一年**。',
              '网页排名的矩阵每列和为 1，$\\lambda_1=1$：总数不增不减，只剩比例在变——比例最后停下来的地方，就是排名。还剩两个问题：这个 $\\lambda_1=1$ 一定是最大的吗？停下来的比例是唯一的吗？后面两章回答。',
            ],
            notes: [
              '**离散动力系统**：$\\vec x_{k+1}=A\\vec x_k$，于是 $\\vec x_k=A^k\\vec x_0=c_1\\lambda_1^k\\vec v_1+c_2\\lambda_2^k\\vec v_2+\\cdots$。',
              '**命运**：$|\\lambda_1|>1$ 增长，$<1$ 衰减，$=1$ 停在 $\\vec v_1$ 的直线上不动；比例趋向 $\\vec v_1$，快慢看 $|\\lambda_2/\\lambda_1|$。',
              '**莱斯利矩阵**（1945）：第一行生育率，次对角线存活率。$\\lambda_1$ 是长期增长率，$\\vec v_1$ 是稳定年龄结构；起点不同，只差一个倍数（繁殖价值）。',
              '人口：$\\lambda_1<1$ 时总人口仍可能惯性增长一段时间；蠵龟：$\\lambda_1$ 对大幼龟存活率远比对蛋的存活率敏感。',
              '**复特征值** $r(\\cos\\theta\\pm i\\sin\\theta)$：每步转 $\\theta$、乘 $r$，螺旋或闭合的圈；萨缪尔森用它解释经济周期。',
              '**重根**：二重特征值只有一条特征方向时，$\\vec x_k=\\lambda^k(c_1\\vec v_1+c_2\\vec v_2)+k\\lambda^{k-1}c_2\\vec v_1$——退化结点，夹在结点与螺旋之间（临界阻尼）。',
              '**$n$ 组莱斯利矩阵**：$\\lambda_1$ 是欧拉—洛特卡方程 $\\sum F_il_i\\lambda^{-i}=1$ 唯一的正根；$n\\ge5$ 时没有求根公式，二分法、幂迭代照样算得出。',
              '线性模型只会增长、衰减、转圈；混沌需要非线性（梅，1976）。但平衡点附近的偏离近似满足线性模型，稳不稳看特征值的模。',
            ],
            next: '下一章：随机游走。转移矩阵每列和为 1，分布一天天流动，最后停在平稳分布 $P\\vec\\pi=\\vec\\pi$——网上随手乱点的人停在各网页的比例，就是排名。',
          });
        },
      },
    ],
  });

  /* 长镜头（f5-dynamics.js）用的小工具 */
  CH.kit = { foxA, eigInfo, orbit, eigLines, edgePt };
})();
