/* =========================================================
   《纵横》附卷 · 第五章 拆成两块（和与直和）
   ---------------------------------------------------------
   幕表：
    1 kirchhoff  · story    · 基尔霍夫的回路
    2 sumdim     · lesson   · 和与交（两张图：三维 / 九维里的幻方与对称矩阵）→ 卡 d5-sum
    3 direct     · lesson   · 直和：拆法唯一                     → 卡 d5-direct
    ＋ 长镜头「拆成两块」插在第 3 幕之后（js/v4/films/f5-sum.js）
    5 symanti    · lesson   · 对称 + 反对称，偶 + 奇（两节）       → 卡 d5-sym
    6 magicsplit · lesson   · 拆开一个幻方                       → 卡 d5-magic
    7 hodgerank  · world（社会选择 · 体育）· 排名与绕圈
    8 stereo     · world（广播）  · 和信号与差信号
    9 strain     · world（力学）  · 拉伸与转动
   10 threelines · puzzle   · 三条直线
   11 complement · deep     · 补空间不唯一（两节：三维 / 幻方）
   12 quiz       · challenge（3 星）· 拆成两块 · 练习
   13 milestone  · reward   · 里程碑：拆成两块
   色彩：金 空间里的向量（数阵、函数、信号、比赛数据）· 蓝 子空间 / 第一个直和分量（U、对称、偶、常数部分、排名部分）
        · 绿 第二个分量 / 补空间（V、反对称、奇、零和部分、绕圈部分）· 朱 交 U∩V（被数了两次、"拆不开"）· 紫 和 U+V
   第一幕的电桥图里：蓝 = 生成树，金 = 加回来的导线与它围出的回路。
   长镜头用到的小工具挂在 Book.byId('sum').kit 上。
   规格见 zongheng/SPEC-v4.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const PI = Math.PI;
  const MG = LA.MAGIC;
  const J3 = MG.LUCAS(1, 0, 0), MA = MG.LUCAS(0, 1, 0), MB = MG.LUCAS(0, 0, 1);
  const LO = MG.LOSHU;

  Book.card({ id: 'd5-sum', chapter: 'sum', name: '和与交的维数', formula: '\\dim(\\cb{U+V})=\\dim\\ck{U}+\\dim\\ci{V}-\\dim(\\ct{U\\cap V})',
    desc: '和 $U+V$：所有 $\\vec u+\\vec v$；交 $U\\cap V$：同时在两个里面的向量。交里的方向被数了两次，所以要减掉。三维里两个不同的平面：$2+2-1=3$。' });
  Book.card({ id: 'd5-direct', chapter: 'sum', name: '直和', formula: '\\begin{gathered}\\mathbb R^n=\\ck{U}\\oplus\\ci{V}\\\\ \\iff\\ \\ck U+\\ci V=\\mathbb R^n,\\ \\ck U\\cap\\ci V=\\{\\vec 0\\}\\end{gathered}',
    desc: '两个子空间只在原点相交，又一起张成整个空间：每个向量唯一地写成 $\\vec u+\\vec v$，维数直接相加。求 $\\vec u$ 的那一步，是沿 $V$ 的方向投影到 $U$ 上。' });
  Book.card({ id: 'd5-sym', chapter: 'sum', name: '对称 ⊕ 反对称，偶 ⊕ 奇', formula: '\\begin{gathered}A=\\ck{\\tfrac{A+A^{\\mathsf T}}{2}}+\\ci{\\tfrac{A-A^{\\mathsf T}}{2}}\\\\ f(x)=\\ck{\\tfrac{f(x)+f(-x)}{2}}+\\ci{\\tfrac{f(x)-f(-x)}{2}}\\end{gathered}',
    desc: '"翻过来不变"的一块加"翻过来变号"的一块；两块只在 0 处相交，拆法唯一。$3\\times3$ 矩阵：$9=6+3$；$\\mathrm e^x=\\cosh x+\\sinh x$。' });
  Book.card({ id: 'd5-magic', chapter: 'sum', name: '幻方 = 常数 ⊕ 零和', formula: '\\cx{M}=\\ck{\\tfrac{s}{3}\\,J}+\\ci{M_0},\\qquad 3=\\ck{1}+\\ci{2}',
    desc: '幻和为 $s$ 的幻方，减去 $\\tfrac s3$ 倍的全 1 数阵 $J$，每条线的和都变成 0。幻方空间 = 常数幻方（1 维）⊕ 零和幻方（2 维）。洛书 $=5J+$ 一个零和幻方。' });

  /* 本章额外的几条样式（只用 style.css 里已有的变量） */
  if (!document.getElementById('css-z4-sum')) {
    document.head.appendChild(el('style', { id: 'css-z4-sum', text: [
      '.z4s-eq { padding: 7px 14px 8px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 14px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.z4s-eq .katex { font-size: 1em; }',
      '.z4s-ro .r-value .katex { font-size: .86em; }',
      '.z4s-q .num-input { margin: .2em 0 .4em; }',
      '.z4s-q .quiz-opts .katex { font-size: .92em; }',
    ].join('\n') }));
  }

  /* =========================================================
     小工具
     ========================================================= */
  const isInt = v => Math.abs(v - Math.round(v)) < 1e-9;
  /** 数阵里的数：整数不带小数点，其余保留 d 位 */
  const nm = (v, d = 1) => (isInt(v) ? LA.fmt(Math.round(v), 0) : LA.fmt(v, d));
  /** TeX 里的数：ASCII 负号 */
  const tx = (v, d = 2) => LA.fmt(v, d).replace(/−/g, '-');
  const rad = d => d * PI / 180, deg = r => r * 180 / PI;
  const dir2 = a => [Math.cos(a), Math.sin(a)];
  const cross2 = (a, b) => a[0] * b[1] - a[1] * b[0];
  const unit = v => LA.scale(v, 1 / LA.norm(v));
  const flat = M => M.flat();
  const sumAll = M => M.flat().reduce((s, v) => s + v, 0);
  const symP = M => LA.scale(LA.add(M, LA.T(M)), 0.5);
  const antiP = M => LA.scale(LA.sub(M, LA.T(M)), 0.5);
  const magicOK = M => MG.isMagic(M).ok;
  const lineSum = M => MG.isMagic(M).sums[0];
  /** 交给导演的追加段落（不在幻灯片里时直接接在文字栏后面） */
  function more(ctx, text, els) { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); }
  /** 图框里、控件上方的一行公式 */
  function eqStrip(F) { const e = el('div', { class: 'z4s-eq' }); F.el.insertBefore(e, F.controls); return e; }
  /** 多项式的 TeX：只写 ks 里列出的次数 */
  function polyTex(a, ks, d = 2) {
    let s = '', first = true;
    ks.forEach(k => {
      const v = a[k];
      if (Math.abs(v) < 0.005) return;
      const mag = LA.fmt(Math.abs(v), d), pw = k === 0 ? '' : k === 1 ? 'x' : 'x^{' + k + '}';
      s += (v < 0 ? '-' : first ? '' : '+') + (mag === '1' && k ? '' : mag) + pw;
      first = false;
    });
    return first ? '0' : s;
  }
  /** 一个 2×2 / 3×3 矩阵的 TeX（小数） */
  const tm = (M, d = 2) => LA.texMat(M, { dec: d });

  /**
   * 在像素坐标 (x, y)（左上角）画一个方阵；cell 是格子边长（像素）。
   * o: { color（色名）, alpha, fillA, title, note, noteColor, hl(i, j), d（小数位）, diag（对角线虚线）, size, mask（显示 ?）, glow }
   */
  function gridPx(p, M, x, y, cell, o = {}) {
    const c = C(), n = M.length, a = o.alpha != null ? o.alpha : 1;
    if (a <= 0.003) return null;
    const cn = o.color || 'gold', col = c[cn] || cn, S = n * cell;
    p.px(g => {
      g.globalAlpha = a * p.ga;
      if (o.glow) { g.fillStyle = Theme.a(cn, 0.16 * o.glow); g.fillRect(x - 6, y - 6, S + 12, S + 12); }
      g.fillStyle = Theme.a(cn, o.fillA != null ? o.fillA : 0.07);
      g.fillRect(x, y, S, S);
      g.strokeStyle = Theme.a('ink2', 0.26); g.lineWidth = 1;
      g.beginPath();
      for (let k = 1; k < n; k++) {
        g.moveTo(Math.round(x + k * cell) + 0.5, y); g.lineTo(Math.round(x + k * cell) + 0.5, y + S);
        g.moveTo(x, Math.round(y + k * cell) + 0.5); g.lineTo(x + S, Math.round(y + k * cell) + 0.5);
      }
      g.stroke();
      g.strokeStyle = Theme.a(cn, 0.75); g.lineWidth = 1.4;
      g.strokeRect(x + 0.5, y + 0.5, S - 1, S - 1);
      if (o.diag) { g.setLineDash([3, 4]); g.strokeStyle = Theme.a('ink2', 0.45); g.beginPath(); g.moveTo(x, y); g.lineTo(x + S, y + S); g.stroke(); g.setLineDash([]); }
    });
    const fs = Math.max(10, Math.round(cell * (o.size || 0.4)));
    M.forEach((row, i) => row.forEach((v, j) => {
      const hl = o.hl && o.hl(i, j);
      p.labelPx(o.mask ? '?' : nm(v, o.d != null ? o.d : 1), x + (j + 0.5) * cell, y + (i + 0.5) * cell + 1,
        { align: 'center', size: o.mask ? fs * 0.8 : fs, num: true, weight: '500', color: hl ? c.accent : (o.mask ? c.muted : col), alpha: a });
    }));
    if (o.title) p.labelPx(o.title, x + S / 2, y - 11, { align: 'center', size: o.titleSize || 12, color: col, alpha: a });
    if (o.note) p.labelPx(o.note, x + S / 2, y + S + 13, { align: 'center', size: o.noteSize || 11.5, color: o.noteColor ? (c[o.noteColor] || o.noteColor) : c.muted, alpha: a });
    return { x, y, cell, S };
  }
  /** 一行 k 个 n×n 方阵、中间夹着运算符：返回格子边长、各方阵左上角的 x、运算符的 x */
  function rowLay(W, k, n, o = {}) {
    const gapC = o.gap != null ? o.gap : 0.9, margin = o.margin != null ? o.margin : 14;
    const cell = Math.max(12, Math.min(o.max || 50, (W - 2 * margin) / (k * n + (k - 1) * gapC), o.h != null ? o.h / n : Infinity));
    const total = cell * (k * n + (k - 1) * gapC), x0 = (W - total) / 2;
    const xs = [...Array(k)].map((_, i) => x0 + i * cell * (n + gapC));
    const ops = [...Array(Math.max(0, k - 1))].map((_, i) => xs[i] + n * cell + gapC * cell / 2);
    return { cell, xs, ops };
  }
  /** 运算符（= + −） */
  function opPx(p, s, x, y, o = {}) { p.labelPx(s, x, y, { align: 'center', size: o.size || 20, color: Theme.c.muted, alpha: o.alpha, num: true }); }

  /* ---------- 三维 ---------- */
  function axes3m(p, cam, len, labs, alpha = 0.8) {
    const c = C();
    [[len, 0, 0], [0, len, 0], [0, 0, len]].forEach((e, i) => {
      LA.line3(p, cam, [[0, 0, 0], e], { color: c.axis, width: 1, alpha, glow: false });
      if (labs && labs[i]) { const q = cam.P(e[0] * 1.1, e[1] * 1.1, e[2] * 1.1); p.labelPx(labs[i], q[0], q[1], { size: 12, color: c.muted, align: 'center' }); }
    });
  }
  /** 由 u、v 张成的平面（±R 的平行四边形），可带格线 */
  function sheet(p, cam, u, v, R, o = {}) {
    const c = C(), a = o.alpha != null ? o.alpha : 1, cn = o.color || 'blue', col = c[cn] || cn;
    const P = (s, t) => LA.add(LA.scale(u, s), LA.scale(v, t));
    LA.poly3(p, cam, [P(-R, -R), P(R, -R), P(R, R), P(-R, R)], { fill: col, fillAlpha: (o.fillA || 0.12) * a, color: col, width: o.edgeW || 1, alpha: (o.edgeA || 0.6) * a, glow: false, dash: o.dash });
    if (o.grid) {
      const n = o.grid;
      for (let k = -n; k <= n; k++) {
        const s = R * k / n;
        LA.line3(p, cam, [P(s, -R), P(s, R)], { color: col, width: 1, alpha: 0.2 * a, glow: false });
        LA.line3(p, cam, [P(-R, s), P(R, s)], { color: col, width: 1, alpha: 0.2 * a, glow: false });
      }
    }
  }
  const line3full = (p, cam, d, R, o) => LA.line3(p, cam, [LA.scale(d, -R), LA.scale(d, R)], o);
  function tex3(p, cam, key, tex, q, o = {}) { const s = cam.P(q[0], q[1], q[2]); p.texPx(key, tex, s[0] + (o.dx || 0), s[1] + (o.dy || 0), o); }
  /** 立方体线框（"整个空间"的示意） */
  function cube3(p, cam, R, o) {
    const V = [];
    for (let k = 0; k < 8; k++) V.push([(k & 1 ? 1 : -1) * R, (k & 2 ? 1 : -1) * R, (k & 4 ? 1 : -1) * R]);
    [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([i, j]) => LA.line3(p, cam, [V[i], V[j]], o));
  }

  /* ---------- 幻方的几样东西 ---------- */
  /** 零和幻方的一组基：幻方约束 + "第一行的和为 0" 的零空间 */
  const ZERO_BASIS = LA.nullspace([...MG.constraints(3), [1, 1, 1, 0, 0, 0, 0, 0, 0]]);
  /** 幻方的卢卡斯坐标 (c, a, b)：中心 c，右上角 c − a，左上角 c − b */
  const lucasOf = M => [M[1][1], M[1][1] - M[0][2], M[1][1] - M[0][0]];

  const CH = Book.chapter({
    id: "sum",
    title: "拆成两块",
    subtitle: "和与直和",
    blurb: "每个向量唯一地拆成两部分：对称与反对称，偶与奇，常数与\"和为 0\"。",
    question: "每个幻方都能拆成\"全是同一个数\"加上\"每条线的和都为 0\"。**什么时候这种拆法是唯一的？**",
    outro: "两个子空间只在原点相交，又一起张成整个空间：直和。维数相加，拆法唯一。",
    scenes: [
      /* ================= 1 叙事：基尔霍夫的回路 ================= */
      {
        id: 'kirchhoff', kind: 'story', title: '基尔霍夫的回路',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1845 年，还在柯尼斯堡大学读书的基尔霍夫（Gustav Kirchhoff）写下了电路的两条定律：流进一个节点的电流，等于流出的电流；沿着任何一圈回路，电压的升降加起来是 0。',
            '可一张复杂的电网有许多节点、许多导线，每条导线一个未知的电流。方程列出来又多又乱：哪些是独立的？真正要解的未知数有几个？',
            '1847 年，他发表了一篇论文回答这个问题。办法是先在电网里挑出一棵"**树**"：把所有节点连起来、却不围成任何一圈的一组导线（今天叫**生成树**）。',
            '树本身没有回路。不在树上的导线，每加回一条，就恰好围出**一个新的回路**——由它和树上的一段路组成。$n$ 个节点的树有 $n-1$ 条边；电网一共 $m$ 条边，所以独立的回路恰有 $m-n+1$ 个。',
            '右图是一座电桥：4 个节点、6 条导线（含电池那一条）。按"加一条边"，看回路一个个出现；按"换一棵树"，回路换了，个数不变。',
            '更妙的是：满足电流定律的任何一种电流分配，都能**唯一地**拆成这几个回路上的电流之和——每个回路上的电流，就等于它那条"不在树上"的导线里的电流。',
            '这一章研究的就是"拆"：一个空间什么时候能拆成几块，拆法什么时候唯一。幻方也能这样拆——每个幻方 = "九格都一样"的幻方 + "每条线的和都是 0"的幻方。',
          ]);

          const ND = [[0, 1.2], [-1.55, 0], [1.55, 0], [0, -1.2]], NAME = ['A', 'B', 'C', 'D'];
          const ED = [[0, 1], [0, 2], [1, 3], [2, 3], [1, 2], [3, 0]];   // AB AC BD CD BC DA（电池）
          const BAT = 5;
          const TREES = [[0, 2, 4], [0, 1, 3], [5, 0, 3]];
          const bez = t => {
            const P0 = ND[3], P1 = [3.25, -1.6], P2 = [3.25, 1.6], P3 = ND[0], u = 1 - t;
            const f = k => u * u * u * P0[k] + 3 * u * u * t * P1[k] + 3 * u * t * t * P2[k] + t * t * t * P3[k];
            return [f(0), f(1)];
          };
          function edgePts(e, rev) {
            let pts;
            if (e === BAT) { pts = []; for (let k = 0; k <= 36; k++) pts.push(bez(k / 36)); }
            else pts = [ND[ED[e][0]], ND[ED[e][1]]];
            return rev ? pts.slice().reverse() : pts;
          }
          /** 树 + 一条弦 → 基本回路：有向边序列 [[e, rev], …]，从弦开始 */
          function loopOf(tree, chord) {
            const [a, b] = ED[chord];
            const adj = [[], [], [], []];
            tree.forEach(e => { const [u, v] = ED[e]; adj[u].push([v, e, false]); adj[v].push([u, e, true]); });
            const prev = new Array(4).fill(null); prev[b] = [-1];
            const q = [b];
            while (q.length) { const u = q.shift(); for (const [v, e, r] of adj[u]) if (!prev[v]) { prev[v] = [u, e, r]; q.push(v); } }
            const back = []; let v = a;
            while (v !== b) { const [u, e, r] = prev[v]; back.push([e, r]); v = u; }
            return [[chord, false], ...back.reverse()];
          }
          function loopPts(tree, chord) {
            const out = [];
            loopOf(tree, chord).forEach(([e, r], k) => { const pts = edgePts(e, r); out.push(...(k ? pts.slice(1) : pts)); });
            return out;
          }
          function loopNames(tree, chord) {
            const L0 = loopOf(tree, chord), names = [NAME[ED[chord][0]]];
            L0.forEach(([e, r]) => names.push(NAME[r ? ED[e][0] : ED[e][1]]));
            return names.join(' → ');
          }
          const chordsOf = k => ED.map((_, e) => e).filter(e => !TREES[k].includes(e));
          let ti = 0, added = 0, tt = 0;

          function battery(p, on) {
            const q = bez(0.5), px = p.X(q[0]), py = p.Y(q[1]), c = C();
            p.px(g => {
              g.globalAlpha = (0.35 + 0.65 * on) * p.ga;
              g.fillStyle = c.panel; g.fillRect(px - 14, py - 6, 28, 12);
              g.strokeStyle = c.ink; g.lineWidth = 2;
              g.beginPath(); g.moveTo(px - 12, py - 4); g.lineTo(px + 12, py - 4); g.stroke();
              g.lineWidth = 3.4; g.beginPath(); g.moveTo(px - 6, py + 4); g.lineTo(px + 6, py + 4); g.stroke();
            });
            p.labelPx('电池', px + 18, py, { size: 11.5, color: c.muted, alpha: 0.4 + 0.6 * on });
          }
          function resistor(p, pts, on) {
            const a = pts[0], b = pts[pts.length - 1], c = C();
            const px = p.X((a[0] + b[0]) / 2), py = p.Y((a[1] + b[1]) / 2), ang = Math.atan2(p.Y(b[1]) - p.Y(a[1]), p.X(b[0]) - p.X(a[0]));
            p.px(g => {
              g.globalAlpha = (0.35 + 0.65 * on) * p.ga;
              g.translate(px, py); g.rotate(ang);
              g.fillStyle = c.panel; g.fillRect(-10, -4.5, 20, 9);
              g.strokeStyle = c.ink2; g.lineWidth = 1.3; g.strokeRect(-10, -4.5, 20, 9);
            });
          }
          function flowDots(p, pts, t, col) {
            const P = pts.map(q => [p.X(q[0]), p.Y(q[1])]), cum = [0];
            for (let k = 1; k < P.length; k++) cum.push(cum[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]));
            const Ltot = cum[cum.length - 1], gap = 24;
            p.px(g => {
              g.globalAlpha = 0.95 * p.ga; g.fillStyle = col;
              for (let s = (t * 36) % gap; s < Ltot; s += gap) {
                let k = 1; while (k < cum.length - 1 && cum[k] < s) k++;
                const f = (s - cum[k - 1]) / Math.max(1e-6, cum[k] - cum[k - 1]);
                const x = P[k - 1][0] + (P[k][0] - P[k - 1][0]) * f, y = P[k - 1][1] + (P[k][1] - P[k - 1][1]) * f;
                g.beginPath(); g.arc(x, y, 3, 0, PI * 2); g.fill();
              }
            });
          }

          const F = W.figure(fig, { title: '一座电桥：树与回路', legend: [['blue', '生成树'], ['gold', '加回来的导线 · 回路']] });
          const p = new Plot(F.body, {
            xmin: -2.2, xmax: 3.55, ymin: -1.7, ymax: 1.7, equal: true, grid: false, axes: false, height: 320,
            draw(p) {
              const c = C(), tree = TREES[ti], on = chordsOf(ti).slice(0, added);
              on.forEach((ch, k) => p.poly(loopPts(tree, ch), { fill: Theme.a('gold', k === on.length - 1 ? 0.14 : 0.05), stroke: false }));
              ED.forEach((_, e) => {
                const pts = edgePts(e, false), inT = tree.includes(e), isOn = on.includes(e);
                if (inT) p.path(pts, { color: c.blue, width: 3.4 });
                else if (isOn) p.path(pts, { color: c.gold, width: 2.8 });
                else p.path(pts, { color: Theme.a('ink2', 0.4), width: 1.3, dash: [5, 5], glow: false });
                if (e === BAT) battery(p, inT || isOn ? 1 : 0); else resistor(p, pts, inT || isOn ? 1 : 0);
              });
              if (on.length) flowDots(p, loopPts(tree, on[on.length - 1]), tt, c.gold);
              const off = [[0, -18], [-16, 0], [16, 0], [0, 18]];
              ND.forEach((q, i) => {
                p.dot(q[0], q[1], { color: c.ink, r: 5.5 });
                p.label(NAME[i], q[0], q[1], { dx: off[i][0], dy: off[i][1], align: 'center', size: 14, weight: '600', color: c.ink });
              });
            },
          });
          U.loop(dt => { tt += dt; if (added) p.request(); });
          const bAdd = W.btn('加一条边', () => { added = added >= 3 ? 0 : added + 1; upd(); }, { small: true, icon: 'step' });
          const bTree = W.btn('换一棵树', () => { ti = (ti + 1) % TREES.length; added = 0; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(bAdd, bTree);
          const ro = W.readouts(fig);
          const rE = W.readout('连上的导线 $m$', { parent: ro });
          const rL = W.readout('独立的回路', { parent: ro, color: 'gold' });
          const rF = W.readout('$m-n+1$', { parent: ro });
          function upd() {
            bAdd.setLabel(added >= 3 ? '拆回一棵树' : '加一条边', added >= 3 ? 'undo' : 'step');
            const m = 3 + added;
            rE.set(String(m)); rL.set(String(added)); rF.set(m + ' − 4 + 1 = ' + added);
            const on = chordsOf(ti).slice(0, added);
            F.setCaption(on.length ? '新的回路：' + loopNames(TREES[ti], on[on.length - 1]) + '（小点是这个回路上的电流）。' + (added === 3 ? '6 条导线全连上了：$6-4+1=3$ 个独立回路。' : '')
              : '蓝色是一棵树：连起全部 4 个节点，却没有一个回路。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：和与交 ================= */
      {
        id: 'sumdim', kind: 'lesson', title: '和与交',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const st = ctx.state;
          W.why(text, { text: '前几章里，子空间是一个一个出场的：一条线、一个平面、幻方空间。可我们常常同时碰到两个——两个平面；"幻方"和"对称矩阵"。**两个子空间合起来能张成多大？它们重叠的部分有多大？**想把空间拆成两块，先得会数这两样东西。' });
          U.paras(text, [
            '两个子空间 {k|$U$}、{i|$V$}。它们的**和** $\\cb{U+V}$ 是所有 $\\vec u+\\vec v$（$\\vec u$ 取自 $U$，$\\vec v$ 取自 $V$）——两个空间合起来能凑出的全部向量；它们的**交** $\\ct{U\\cap V}$ 是同时在两个里面的向量。和与交都还是子空间。',
            '三维里两个过原点的不同平面：交是一条直线，和是整个空间。数一数维数：$2+2=4$，可空间只有 3 维——多出来的 1，正是交线被**数了两次**。',
          ]);
          W.keybox(text, {
            title: '维数公式', tex: '\\dim(\\cb{U+V})=\\dim\\ck{U}+\\dim\\ci{V}-\\dim(\\ct{U\\cap V})',
            note: '把 $U$ 的一组基和 $V$ 的一组基拼在一起，就张成 $U+V$；可交里的方向两边各算了一次，拼起来多出 $\\dim(U\\cap V)$ 个"多余"的向量。这个公式常被叫作**格拉斯曼公式**。',
          });
          U.paras(text, ['右图拖动滑块转动 {i|$V$}，或换成直线；四个读数是把两组基拼起来、**行化简数秩**实时算出的。把两个平面转到重合，看公式怎样变。拖动画面可以转动视角。']);

          /* ---- 图一：三维 ---- */
          const E1 = [1, 0, 0], E2 = [0, 1, 0], E3 = [0, 0, 1];
          const Q = unit([0.55, 0.85, 0]);
          const L1 = unit([1, 0.35, 0]), R2 = unit(LA.cross(L1, unit([0.2, -0.5, 0.85])));
          const comb = (a, b, th) => LA.add(LA.scale(a, Math.cos(th)), LA.scale(b, Math.sin(th)));
          const MODES = {
            pp: { U: [E1, E2], V: th => [E1, comb(E2, E3, th)] },
            pl: { U: [E1, E2], V: th => [comb(Q, E3, th)] },
            ll: { U: [L1], V: th => [comb(L1, R2, th)] },
          };
          let mode = 'pp', thD = 55;
          const view = { yaw: -0.62, pitch: 0.42 };
          const seen = {};
          function dims() {
            const Ub = MODES[mode].U, Vb = MODES[mode].V(rad(thD));
            return { Ub, Vb, du: LA.spanDim(Ub), dv: LA.spanDim(Vb), dc: LA.capDim(Ub, Vb), ds: LA.sumDim(Ub, Vb) };
          }
          const F = W.figure(fig, { title: '两个子空间：和与交', legend: [['blue', '$U$'], ['green', '$V$'], ['accent', '$U\\cap V$'], ['violet', '$U+V$']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 330,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 1.5 }), d = dims(), R = 1.12;
              axes3m(p, cam, 1.4, ['x', 'y', 'z'], 0.5);
              if (d.ds === 3) cube3(p, cam, 1.25, { color: c.violet, width: 1, alpha: 0.35, dash: [4, 5], glow: false });
              else if (d.ds === 2 && mode === 'll') sheet(p, cam, L1, R2, 1.3, { color: 'violet', fillA: 0.1, edgeA: 0.5 });
              if (d.Ub.length === 2) sheet(p, cam, d.Ub[0], d.Ub[1], R, { color: 'blue', grid: 2 });
              else line3full(p, cam, d.Ub[0], 1.55, { color: c.blue, width: 3 });
              if (d.Vb.length === 2) sheet(p, cam, d.Vb[0], d.Vb[1], R * 0.92, { color: 'green', grid: 2, fillA: 0.1 });
              else line3full(p, cam, d.Vb[0], 1.45, { color: c.green, width: 3 });
              if (d.dc === 1) line3full(p, cam, mode === 'pp' ? E1 : d.Vb[0], 1.6, { color: c.accent, width: 3.6 });
              else if (d.dc === 2) sheet(p, cam, d.Ub[0], d.Ub[1], R, { color: 'accent', fillA: 0.08, edgeA: 1, edgeW: 2.4 });
              const uq = d.Ub.length === 2 ? LA.add(LA.scale(d.Ub[0], R), LA.scale(d.Ub[1], -R)) : LA.scale(d.Ub[0], 1.55);
              const vq = d.Vb.length === 2 ? LA.add(LA.scale(d.Vb[0], -R * 0.92), LA.scale(d.Vb[1], R * 0.92)) : LA.scale(d.Vb[0], 1.45);
              tex3(p, cam, 'U', '\\ck{U}', uq, { dx: 12, dy: 6, size: 17 });
              tex3(p, cam, 'V', '\\ci{V}', vq, { dx: -10, dy: -10, size: 17 });
              const msg = d.ds === 3 ? 'U + V = 整个空间' : d.ds === 2 ? 'U + V 是一个平面' : 'U + V 是一条线';
              p.labelPx(msg, p.W - 12, 16, { align: 'right', size: 12.5, color: c.violet, bg: true });
              if (d.dc >= Math.min(d.du, d.dv) && d.dc > 0) p.labelPx(d.du === d.dv ? '重合了：U ∩ V 就是 U 本身' : 'V 躺进了 U 里：U ∩ V = V', p.W - 12, 38, { align: 'right', size: 12.5, color: c.accent, bg: true });
            },
          });
          LA.orbit(p, view);
          const sg = W.seg([{ label: '平面 + 平面', value: 'pp' }, { label: '平面 + 直线', value: 'pl' }, { label: '直线 + 直线', value: 'll' }], { value: mode, onChange: v => { mode = v; upd(); } });
          const sl = W.slider({ label: '转动 $V$', min: 0, max: 180, step: 1, value: thD, color: 'green', fmt: v => U.fmt(v, 0) + '°',
            onInput: v => { let w = v; if (w < 3) w = 0; if (w > 177) w = 180; if (w !== v) sl.value = w; thD = w; upd(); } });
          F.controls.append(sg, sl);
          const eq = eqStrip(F);
          F.setCaption('滑到 0° 或 180°，$V$ 就转回到 $U$ 上（或躺进 $U$ 里）。');
          const ro = W.readouts(fig);
          const rU = W.readout('$\\dim U$', { parent: ro, color: 'blue' });
          const rV = W.readout('$\\dim V$', { parent: ro, color: 'green' });
          const rC = W.readout('$\\dim(U\\cap V)$', { parent: ro, color: 'accent' });
          const rS = W.readout('$\\dim(U+V)$', { parent: ro, color: 'violet' });
          function upd() {
            const d = dims();
            rU.set(String(d.du)); rV.set(String(d.dv)); rC.set(String(d.dc)); rS.set(String(d.ds));
            eq.innerHTML = U.tex('\\dim(\\cb{U+V})=\\ck{' + d.du + '}+\\ci{' + d.dv + '}-\\ct{' + d.dc + '}=\\cb{' + d.ds + '}');
            seen[mode] = seen[mode] || {}; seen[mode][d.dc] = true;
            if (Object.keys(seen[mode]).length >= 2) ctx.award('d5-sum');
            p.request();
          }
          upd();

          /* ---- 图二：九维里的幻方与对称矩阵 ---- */
          const Ub9 = MG.basis3.map(flat);
          const Vsym = [];
          for (let i = 0; i < 3; i++) for (let j = i; j < 3; j++) { const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; M[i][j] = M[j][i] = 1; Vsym.push(flat(M)); }
          const dMag = LA.spanDim(Ub9), dSym = LA.spanDim(Vsym), capMS = LA.capDim(Ub9, Vsym), sumMS = LA.sumDim(Ub9, Vsym);
          let revealed = !!st.rev;
          let ex = { mg: LO, sy: [[1, 2, 3], [2, 0, 4], [3, 4, 5]], both: MG.LUCAS(5, 0, 1) };
          const F2 = W.figure(fig, { title: '九维里的两个子空间', legend: [['blue', '幻方'], ['green', '对称矩阵'], ['accent', '两者都是']] });
          const p2 = new Plot(F2.body, {
            xmin: 0, xmax: 1, ymin: 1, ymax: 0, grid: false, axes: false, height: 200,
            draw(p) {
              p.camera(0, p.W, p.H, 0);
              const lay = rowLay(p.W, 3, 3, { max: 40, gap: 1.1, h: p.H - 58 }), y = Math.max(28, (p.H - 3 * lay.cell) / 2 - 4);
              gridPx(p, ex.mg, lay.xs[0], y, lay.cell, { color: 'blue', title: '一个幻方', note: '8 条线的和都是 ' + nm(lineSum(ex.mg)) });
              gridPx(p, ex.sy, lay.xs[1], y, lay.cell, { color: 'green', title: '一个对称矩阵', note: '沿对角线翻过来不变', diag: true });
              gridPx(p, ex.both, lay.xs[2], y, lay.cell, { color: 'accent', title: '既是幻方又对称', note: revealed ? '这样的数阵有 ' + capMS + ' 维' : '有几维？', mask: !revealed, diag: true });
            },
          });
          const bEx = W.btn('换一组例子', () => {
            const r = U.randint;
            const sy = [[r(0, 9), 0, 0], [0, r(0, 9), 0], [0, 0, r(0, 9)]];
            sy[0][1] = sy[1][0] = r(0, 9); sy[0][2] = sy[2][0] = r(0, 9); sy[1][2] = sy[2][1] = r(0, 9);
            ex = { mg: MG.LUCAS(r(2, 7), r(-3, 3), r(-3, 3)), sy, both: MG.LUCAS(r(2, 7), 0, r(-3, 3)) };
            p2.request();
          }, { small: true, icon: 'refresh' });
          F2.controls.append(bEx);
          const ro2 = W.readouts(fig);
          const r2U = W.readout('$\\dim$ 幻方', { parent: ro2, color: 'blue' });
          const r2V = W.readout('$\\dim$ 对称', { parent: ro2, color: 'green' });
          const r2C = W.readout('$\\dim(\\cap)$', { parent: ro2, color: 'accent' });
          const r2S = W.readout('$\\dim(+)$', { parent: ro2, color: 'violet' });
          function upd2() {
            r2U.set(String(dMag)); r2V.set(String(dSym));
            r2C.set(revealed ? String(capMS) : '?'); r2S.set(revealed ? String(sumMS) : '?');
            p2.request();
          }
          upd2();
          const q = el('div', { class: 'z4s-q' });
          function explain() {
            return W.callout(null, { kind: 'good', title: '对称的幻方', text: '既是幻方又对称的数阵有 **' + capMS + '** 维，于是 $\\dim(U+V)=' + dMag + '+' + dSym + '-' + capMS + '=' + sumMS + '$（右边的读数是行化简实时算出的）。哪两维？第四章的通式 $cJ+aM_a+bM_b$ 里，$J$ 和 $M_b$ 沿对角线翻过来不变，$M_a$ 翻过来变号——对称的幻方正好是 $a=0$ 的那些。洛书的"对称部分"就是其中一个（本章"对称与反对称"一幕）。' });
          }
          W.numInput(q, {
            label: '回到幻方。在 9 维的数阵空间里，{k|$U$} = 所有 3×3 幻方（3 维），{i|$V$} = 所有 3×3 对称矩阵（6 维）。猜一猜：$\\dim(\\ct{U\\cap V})=$', answer: capMS, tol: 0.01, placeholder: '维数',
            noText: () => '✗ ' + U.md('提示：看看右边的例子，对称的幻方能有几个自由的数？'),
            onResult: (ok, v, tries) => {
              if (!ok && tries < 2) return;
              if (!ok) q.querySelectorAll('input, button').forEach(e => { e.disabled = true; });
              if (!revealed) { revealed = true; st.rev = true; ctx.save(); upd2(); ctx.award('d5-sum'); more(ctx, text, [explain()]); }
            },
          });
          text.appendChild(q);
          if (revealed) text.appendChild(explain());
        },
      },

      /* ================= 3 讲解：直和 ================= */
      {
        id: 'direct', kind: 'lesson', title: '直和：拆法唯一',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '$U+V$ 里的每个向量都能写成 $\\vec u+\\vec v$，可写法也许不止一种：两个平面交于一条线时，把 $\\vec u$ 沿交线挪一点、$\\vec v$ 反着挪一点，和不变。**要"拆成两块"，拆法得是唯一的——什么时候唯一？**' });
          U.paras(text, [
            '答案是：**交只有原点**。假如 $\\cx{\\vec x}=\\ck{\\vec u}+\\ci{\\vec v}=\\ck{\\vec u\'}+\\ci{\\vec v\'}$，那么 $$\\ck{\\vec u-\\vec u\'}=\\ci{\\vec v\'-\\vec v}.$$ 左边在 $U$ 里，右边在 $V$ 里——它同时在两个里面，只能是 $\\vec 0$。两种写法其实是同一种。',
          ]);
          W.keybox(text, {
            title: '直和', tex: '\\begin{gathered}\\mathbb R^n=\\ck{U}\\oplus\\ci{V}\\\\ \\iff\\ \\ck U+\\ci V=\\mathbb R^n\\ \\text{且}\\ \\ck U\\cap\\ci V=\\{\\vec 0\\}\\end{gathered}',
            note: '这时每个 $\\cx{\\vec x}$ 都**唯一地**写成 $\\ck{\\vec u}+\\ci{\\vec v}$，维数直接相加：$n=\\dim U+\\dim V$（维数公式里减去的那一项是 0）。',
          });
          U.paras(text, [
            '平面里两条不同的过原点直线，就是一个直和。右图的 {k|$U$} 与 {i|$V$} 并不垂直。拖动 {x|$\\vec x$}：过它的尖端作两条平行线，就把它拆成了 {k|$\\vec u$} 与 {i|$\\vec v$}——平行四边形法则倒过来用。',
            '得到 $\\vec u$ 的这一步，叫**沿 $V$ 的方向投影到 $U$ 上**（斜投影）。卷三的投影是"垂直地落下来"，这里是"沿着 $V$ 的方向滑下来"；$V$ 垂直于 $U$ 时，两者一样。',
            '再拖动 {i|$V$} 上的点，让它靠近 $U$：同一个 $\\vec x$，两个分量越来越长、方向相反；重合时就拆不开了——$U+V$ 只剩一条线。',
          ]);
          W.quiz(text, {
            q: '三维里，一个过原点的平面 $\\ck U$，和一条不在它里面的过原点直线 $\\ci V$。$U\\oplus V$ 是什么？', options: ['整个三维空间', '一个平面', '一条直线', '它们不是直和'], answer: 0, cols: 2,
            explain: '交只有原点，维数直接相加：$2+1=3$——整个空间。这条直线随便怎么斜都行，只要不躺在平面里（本章"补空间"一幕还会回来）。',
            onResult: ok => { if (ok) ctx.award('d5-direct'); },
          });

          const AU = rad(12), AV0 = rad(64), X0 = [2.1, 1.55];
          let aV = AV0, x = X0.slice();
          function parts() {
            const eU = dir2(AU), eV = dir2(aV), d = cross2(eU, eV);
            if (Math.abs(d) < 1e-6) return null;
            const a = cross2(x, eV) / d, b = cross2(eU, x) / d;
            return { a, b, u: LA.scale(eU, a), v: LA.scale(eV, b) };
          }
          const F = W.figure(fig, { title: '沿着两条直线拆开 $\\vec x$', legend: [['gold', '$\\vec x$'], ['blue', '$U$ · $\\vec u$'], ['green', '$V$ · $\\vec v$']] });
          const p = new Plot(F.body, {
            xmin: -3.4, xmax: 3.6, ymin: -2.5, ymax: 2.7, equal: true, height: 340,
            draw(p) {
              const c = C(), P = parts(), eU = dir2(AU), eV = dir2(aV), R = 14;
              p.seg(-R * eU[0], -R * eU[1], R * eU[0], R * eU[1], { color: c.blue, width: 1.7, alpha: 0.75 });
              p.seg(-R * eV[0], -R * eV[1], R * eV[0], R * eV[1], { color: c.green, width: 1.7, alpha: 0.75 });
              if (P) {
                p.poly([[0, 0], P.u, x, P.v], { fill: Theme.a('gold', 0.07), stroke: false });
                p.seg(x[0], x[1], P.u[0], P.u[1], { color: c.green, width: 1.1, dash: [5, 4], alpha: 0.8 });
                p.seg(x[0], x[1], P.v[0], P.v[1], { color: c.blue, width: 1.1, dash: [5, 4], alpha: 0.8 });
                LA.arrow(p, P.u, { color: c.blue, width: 3.2 });
                LA.arrow(p, P.v, { color: c.green, width: 3.2 });
                p.tex('u', '\\ck{\\vec u}', P.u[0], P.u[1], { dx: 6, dy: 16, ax: 0, size: 16, bg: true });
                p.tex('v', '\\ci{\\vec v}', P.v[0], P.v[1], { dx: -10, dy: -4, ax: 1, size: 16, bg: true });
                if (Math.abs(Math.abs(aV - AU) - PI / 2) < 1e-6) p.labelPx('垂直：就是卷三的正交投影', p.W - 12, 16, { align: 'right', size: 12.5, color: c.ink2, bg: true });
              } else p.labelPx('V 与 U 重合：拆不开', p.W - 12, 16, { align: 'right', size: 12.5, color: c.accent, bg: true });
              LA.arrow(p, x, { color: c.gold, width: 3.4 });
              p.tex('x', '\\cx{\\vec x}', x[0], x[1], { dx: 12, dy: -12, ax: 0, size: 16, bg: true });
              p.tex('U', '\\ck{U}', 3.1 * eU[0], 3.1 * eU[1], { dy: 14, size: 16 });
              const vq = LA.scale(eV, 2.35);
              p.tex('V', '\\ci{V}', vq[0], vq[1], { dx: 16, dy: 2, ax: 0, size: 16 });
            },
          });
          p.handle({
            get: () => LA.scale(dir2(aV), 2.0), color: 'green',
            set: (a, b) => {
              let t = Math.atan2(b, a);
              while (t < AU - PI / 2) t += PI;
              while (t > AU + PI / 2) t -= PI;
              if (Math.abs(t - AU) < rad(3)) t = AU;
              if (Math.abs(Math.abs(t - AU) - PI / 2) < rad(3)) t = AU + Math.sign(t - AU) * PI / 2;
              aV = t; upd();
            },
          });
          p.handle({
            get: () => x, color: 'gold',
            set: (a, b) => { x = [U.clamp(a, -3.1, 3.3), U.clamp(b, -2.3, 2.5)]; upd(); },
            onEnd: () => ctx.award('d5-direct'),
          });
          const bPerp = W.btn('让 $V$ 垂直于 $U$', () => { aV = AU + PI / 2; upd(); }, { small: true });
          const bReset = W.btn('还原', () => { aV = AV0; x = X0.slice(); upd(); }, { small: true, kind: 'quiet', icon: 'undo' });
          F.controls.append(bPerp, bReset);
          F.setCaption('金色箭头的尖端与绿线上的点都可以拖。虚线分别平行于 $U$、$V$。');
          const ro = W.readouts(fig);
          const rA = W.readout('$\\vec u$ 的系数', { parent: ro, color: 'blue' });
          const rB = W.readout('$\\vec v$ 的系数', { parent: ro, color: 'green' });
          const rAng = W.readout('两条线的夹角', { parent: ro });
          const rI = W.readout('$U\\cap V$', { parent: ro, color: 'accent' });
          function upd() {
            const P = parts();
            rA.set(P ? LA.fmt(P.a, 2) : '—'); rB.set(P ? LA.fmt(P.b, 2) : '—');
            rAng.set(U.fmt(Math.abs(deg(aV - AU)), 0) + '°');
            rI.set(P ? '只有原点' : '整条线');
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 讲解：对称 + 反对称，偶 + 奇 ================= */
      {
        id: 'symanti', kind: 'lesson', title: '对称与反对称，偶与奇',
        render(body, ctx) {
          const st = ctx.state;
          /* ---- 第一节：方阵 ---- */
          const A = L.split(body);
          W.why(A.text, { text: '把一个方阵沿对角线翻过来（转置），一般就变了样。**能不能把它拆成"翻过来不变"的一块和"翻过来变号"的一块？**这种拆法在力学、物理里到处都用得上（本章后面的"拉伸与转动"）。' });
          U.paras(A.text, [
            '翻过来不变的叫**对称矩阵**：$S^{\\mathsf T}=S$；翻过来变号的叫**反对称矩阵**：$K^{\\mathsf T}=-K$（对角线上只能是 0）。它们各自组成一个子空间。',
            '任何方阵都能拆：$$\\cx A=\\ck{\\frac{A+A^{\\mathsf T}}{2}}+\\ci{\\frac{A-A^{\\mathsf T}}{2}}.$$ 第一块翻过来不变，第二块翻过来变号——转置一下就能验证。',
            '拆法唯一吗？既对称又反对称的矩阵满足 $S=S^{\\mathsf T}=-S$，只能是 0：交只有零。所以**方阵 = 对称 ⊕ 反对称**。数一数 $3\\times3$ 的：对称的由对角线和上三角定下，6 维；反对称的由上三角定下，3 维；$6+3=9$。',
            '右图拿洛书试试。它的对称部分和反对称部分**居然都还是幻方**（格子下方实时验算）。在左边的格子上按住、上下拖动，可以改那一格的数；再按"随便一个"，看看一般的数阵。',
          ]);
          W.callout(A.text, { kind: 'think', title: '为什么两块都是幻方', text: '幻方沿对角线翻过来：行变成列、列变成行，两条对角线各自不动——还是幻方。幻方相加、乘一个数，还是幻方。所以 $\\frac{M+M^{\\mathsf T}}2$ 与 $\\frac{M-M^{\\mathsf T}}2$ 都是幻方，后者的线和是 $\\frac{15-15}{2}=0$。用第四章的通式说：转置把 $(c,a,b)$ 变成 $(c,-a,b)$，洛书 $(5,3,1)$ 拆成 $(5,0,1)+(0,3,0)$。' });

          let M = st.M || LO.map(r => r.slice()), drag = null, lay = null;
          const FA = W.figure(A.fig, { title: '沿对角线翻过来：对称 + 反对称', legend: [['gold', '$A$'], ['blue', '对称部分'], ['green', '反对称部分']] });
          const pa = new Plot(FA.body, {
            xmin: 0, xmax: 1, ymin: 1, ymax: 0, grid: false, axes: false, height: 265,
            draw(p) {
              p.camera(0, p.W, p.H, 0);
              const L0 = rowLay(p.W, 3, 3, { max: 50, gap: 1.0, h: p.H - 70 }), y = Math.max(40, (p.H - 3 * L0.cell) / 2 - 6);
              lay = { xs: L0.xs, cell: L0.cell, y };
              const S = symP(M), K = antiP(M);
              const note = X => (magicOK(X) ? '幻方 · 每条线 ' + nm(lineSum(X), 2) : '不是幻方');
              gridPx(p, M, L0.xs[0], y, L0.cell, { color: 'gold', note: note(M), noteColor: magicOK(M) ? 'gold' : null, diag: true, hl: (i, j) => drag && drag.i === i && drag.j === j });
              gridPx(p, S, L0.xs[1], y, L0.cell, { color: 'blue', note: note(S), noteColor: magicOK(S) ? 'blue' : null, diag: true });
              gridPx(p, K, L0.xs[2], y, L0.cell, { color: 'green', note: note(K), noteColor: magicOK(K) ? 'green' : null, diag: true });
              p.texPx('tA', '\\cx{A}', L0.xs[0] + 1.5 * L0.cell, y - 15, { size: 16 });
              p.texPx('tS', '\\ck{(A+A^{\\mathsf T})/2}', L0.xs[1] + 1.5 * L0.cell, y - 15, { size: 15 });
              p.texPx('tK', '\\ci{(A-A^{\\mathsf T})/2}', L0.xs[2] + 1.5 * L0.cell, y - 15, { size: 15 });
              opPx(p, '=', L0.ops[0], y + 1.5 * L0.cell);
              opPx(p, '+', L0.ops[1], y + 1.5 * L0.cell);
            },
          });
          pa.pointer({
            down(x, y) {
              if (!lay) return;
              const j = Math.floor((x - lay.xs[0]) / lay.cell), i = Math.floor((y - lay.y) / lay.cell);
              if (i >= 0 && i < 3 && j >= 0 && j < 3) { drag = { i, j, y0: y, v0: M[i][j] }; pa.request(); }
            },
            move(x, y, down) {
              if (!drag || !down) return;
              const v = U.clamp(Math.round(drag.v0 + (drag.y0 - y) / 12), -9, 19);
              if (v !== M[drag.i][drag.j]) { M[drag.i][drag.j] = v; pa.request(); }
            },
            up() { if (drag) { drag = null; st.M = M; ctx.save(); ctx.award('d5-sym'); pa.request(); } },
          });
          const setM = X => { M = X.map(r => r.slice()); st.M = M; ctx.save(); ctx.award('d5-sym'); pa.request(); };
          FA.controls.append(
            W.btn('洛书', () => setM(LO), { small: true }),
            W.btn('随便一个', () => setM([0, 1, 2].map(() => [0, 1, 2].map(() => U.randint(0, 9)))), { small: true, icon: 'refresh' }),
            W.btn('随便一个幻方', () => setM(MG.LUCAS(U.randint(2, 7), U.randint(-3, 3), U.randint(-3, 3))), { small: true, kind: 'quiet' }));
          FA.setCaption('虚线是对角线。对称部分沿它左右一样；反对称部分对角线上全是 0，两边的数互为相反数。');

          /* ---- 第二节：函数 ---- */
          const B = L.split(body);
          L.h(B.text, '函数：偶 + 奇');
          U.paras(B.text, [
            '同样的事对函数也成立。"翻过来"换成把 $x$ 换成 $-x$（图像左右翻）：**偶函数** $f(-x)=f(x)$，图像左右对称；**奇函数** $f(-x)=-f(x)$，图像绕原点转半圈不变。',
            '任何函数都能拆：$$\\cx{f(x)}=\\ck{\\frac{f(x)+f(-x)}{2}}+\\ci{\\frac{f(x)-f(-x)}{2}}.$$ 例如 $\\mathrm e^x=\\ck{\\cosh x}+\\ci{\\sinh x}$（双曲余弦与双曲正弦）。既偶又奇的函数只有 0，所以这也是一个直和。',
            '对多项式，偶部分就是偶次项，奇部分就是奇次项：次数不超过 4 的多项式（5 维）= 偶的 $\\{1,x^2,x^4\\}$（3 维）⊕ 奇的 $\\{x,x^3\\}$（2 维）。',
            '右图：{x|金色}曲线过五个可以拖动的点；{k|蓝色}是偶部分，{i|绿色}是奇部分；淡金色虚线是左右翻过来的 $f(-x)$。',
          ]);
          W.keybox(B.text, { title: '对称 ⊕ 反对称，偶 ⊕ 奇', tex: '\\begin{gathered}\\cx{A}=\\ck{\\tfrac{A+A^{\\mathsf T}}{2}}+\\ci{\\tfrac{A-A^{\\mathsf T}}{2}}\\\\ \\cx{f(x)}=\\ck{\\tfrac{f(x)+f(-x)}{2}}+\\ci{\\tfrac{f(x)-f(-x)}{2}}\\end{gathered}', note: '两种拆法是同一个想法："翻过来"做两次等于没翻。不变的一块，加上变号的一块。' });

          const XS = [-2, -1, 0, 1, 2];
          let ys = st.ys || [1.7, -0.5, 0.6, 1.5, -0.9], fmode = 'poly';
          const coefs = () => LA.solve(XS.map(x => [1, x, x * x, x * x * x, x * x * x * x]), ys);
          const ev = (a, x) => a.reduce((s, c, k) => s + c * Math.pow(x, k), 0);
          function fns() {
            if (fmode === 'exp') return { f: Math.exp, e: Math.cosh, o: Math.sinh };
            const a = coefs();
            return { a, f: x => ev(a, x), e: x => a[0] + a[2] * x * x + a[4] * x ** 4, o: x => a[1] * x + a[3] * x ** 3 };
          }
          const FB = W.figure(B.fig, { title: '偶部分 + 奇部分', legend: [['gold', '$f$'], ['blue', '偶部分'], ['green', '奇部分']] });
          const pb = new Plot(FB.body, {
            xmin: -2.7, xmax: 2.7, ymin: -3.2, ymax: 3.4, height: 300,
            draw(p) {
              const c = C(), G = fns();
              p.fn(x => G.f(-x), { color: c.gold, width: 1.3, dash: [5, 5], alpha: 0.45 });
              p.fn(G.e, { color: c.blue, width: 2.2 });
              p.fn(G.o, { color: c.green, width: 2.2 });
              p.fn(G.f, { color: c.gold, width: 2.8 });
              if (fmode === 'exp') p.labelPx('eˣ = cosh x + sinh x', 14, 16, { size: 12.5, color: c.ink2, bg: true });
            },
          });
          XS.forEach((x0, i) => pb.handle({
            get: () => [x0, ys[i]], color: 'gold', hidden: () => fmode !== 'poly',
            set: (x, y) => { ys[i] = U.clamp(y, -3, 3.2); updB(); },
            onEnd: () => { st.ys = ys; ctx.save(); ctx.award('d5-sym'); },
          }));
          const sgB = W.seg([{ label: '过五个点的多项式', value: 'poly' }, { label: '$\\mathrm e^x$', value: 'exp' }], { value: fmode, onChange: v => { fmode = v; ctx.award('d5-sym'); updB(); } });
          FB.controls.append(sgB);
          const eqB = eqStrip(FB);
          FB.setCaption('五个金色的点可以上下拖。偶部分左右对称，奇部分绕原点转半圈不变；两条加起来就是金色曲线。');
          function updB() {
            const G = fns();
            eqB.innerHTML = fmode === 'exp' ? U.tex('\\cx{\\mathrm e^x}=\\ck{\\tfrac{\\mathrm e^x+\\mathrm e^{-x}}{2}}+\\ci{\\tfrac{\\mathrm e^x-\\mathrm e^{-x}}{2}}')
              : U.tex('\\cx{f}=\\ck{(' + polyTex(G.a, [0, 2, 4]) + ')}+\\ci{(' + polyTex(G.a, [1, 3]) + ')}');
            pb.request();
          }
          updB();
        },
      },

      /* ================= 6 讲解：拆开一个幻方 ================= */
      {
        id: 'magicsplit', kind: 'lesson', title: '拆开一个幻方',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const st = ctx.state;
          W.why(text, { text: '洛书的幻和是 15；别的幻方也许是 30、$-6$、$0.5$……幻和把幻方分成了一层一层。**能不能把"幻和"这件事单独拎出来，让剩下的部分每条线的和都是 0？**拆出来的两块，各是什么样的空间？' });
          U.paras(text, [
            '最简单的幻方：九格都是同一个数 $t$，每条线的和都是 $3t$。它们组成一条直线（1 维）：{k|$tJ$}，$J$ 是九格全是 1 的数阵。',
            '另一块：每条线的和都是 0 的幻方——**零和幻方**。它们也组成一个子空间：两个相加、乘一个数，每条线的和还是 0。',
            '拆法：幻和为 $s$ 的幻方 $\\cx M$，减去 $\\tfrac s3J$，每条线的和就变成 $s-3\\cdot\\tfrac s3=0$。于是 $$\\cx{M}=\\ck{\\tfrac s3\\,J}+\\ci{\\Big(M-\\tfrac s3\\,J\\Big)}.$$',
            '拆法唯一：常数幻方 $tJ$ 要每条线的和为 0，只能 $t=0$——交只有零。所以 **幻方 = 常数幻方 ⊕ 零和幻方**。',
            '维数：幻方空间是 3 维（第三、四章），常数幻方 1 维，所以零和幻方是 2 维：$1+2=3$。洛书拆开是 $$\\cx{\\begin{bmatrix}4&9&2\\\\3&5&7\\\\8&1&6\\end{bmatrix}}=\\ck{5J}+\\ci{\\begin{bmatrix}-1&4&-3\\\\-2&0&2\\\\3&-4&1\\end{bmatrix}}.$$',
            '右图：拖动{k|蓝色数轴}上的点，管常数部分（一个数 $c$）；在{i|绿色小平面}上拖动，管零和部分（两个数 $a$、$b$，第四章通式里的那两个）。不管怎么拖，左边的数阵始终是幻方。',
          ]);
          W.callout(text, { kind: 'think', title: '为什么零和部分的中心总是 0', text: '过中心的四条线（中间一行、中间一列、两条对角线）加起来是 $4s$。这四条线把九个格子各数了一次，中心又多数了三次：$4s=(\\text{九个数之和})+3\\times\\text{中心}=3s+3\\times\\text{中心}$。所以**中心 $=s/3$**。零和幻方 $s=0$，中心只能是 0；常数部分 $\\tfrac s3J$ 就是"中心那个数乘全 1"。' });
          W.keybox(text, { title: '幻方 = 常数 ⊕ 零和', tex: '\\cx{M}=\\ck{\\tfrac{s}{3}\\,J}+\\ci{M_0},\\qquad \\underbrace{3}_{\\text{幻方}}=\\ck{\\underbrace{1}_{\\text{常数}}}+\\ci{\\underbrace{2}_{\\text{零和}}}' });

          let c = st.c != null ? st.c : 5, ab = st.ab || [3, 1], lay = null;
          const CR = [-3, 9], ABR = 5;
          const F = W.figure(fig, { title: '常数部分 + 零和部分', legend: [['gold', '幻方 $M$'], ['blue', '常数部分'], ['green', '零和部分']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 1, ymax: 0, grid: false, axes: false, height: 410,
            draw(p) {
              p.camera(0, p.W, p.H, 0);
              const cc = C(), roomy = p.H >= 260, top = rowLay(p.W, 3, 3, { max: 46, gap: 1.0, h: roomy ? p.H - 22 - 50 - 100 : p.H - 50 }), cell = top.cell, gy = roomy ? 22 : Math.max(10, (p.H - 3 * cell) / 2 - 8);
              const M = MG.LUCAS(c, ab[0], ab[1]), Jp = LA.scale(J3, c), Z = LA.sub(M, Jp);
              const isLo = Math.abs(c - 5) < 1e-9 && Math.abs(ab[0] - 3) < 1e-9 && Math.abs(ab[1] - 1) < 1e-9;
              gridPx(p, M, top.xs[0], gy, cell, { color: 'gold', note: (isLo ? '洛书 · ' : '') + '每条线 ' + nm(3 * c, 2), noteColor: 'gold', glow: isLo ? 1 : 0 });
              gridPx(p, Jp, top.xs[1], gy, cell, { color: 'blue', note: '每条线 ' + nm(3 * c, 2), noteColor: 'blue' });
              gridPx(p, Z, top.xs[2], gy, cell, { color: 'green', note: '每条线 0', noteColor: 'green' });
              opPx(p, '=', top.ops[0], gy + 1.5 * cell); opPx(p, '+', top.ops[1], gy + 1.5 * cell);
              // 下半：c 的数轴（蓝）与 (a, b) 平面（绿）；画布太矮（手机）时省掉，只留按钮
              if (!roomy) { lay = null; return; }
              const ly = gy + 3 * cell + 50, lh = Math.max(60, p.H - ly - 10);
              const ps = Math.min(lh, 3 * cell + 40, 170), pcx = top.xs[2] + 1.5 * cell, pcy = ly + ps / 2, sc = ps / (2 * ABR + 1);
              const X0 = top.xs[0], X1 = top.xs[1] + 3 * cell, Ly = pcy;
              const cx = v => X0 + (v - CR[0]) / (CR[1] - CR[0]) * (X1 - X0);
              lay = { X0, X1, Ly, cx, pcx, pcy, sc };
              p.px(g => {
                g.globalAlpha = p.ga;
                g.strokeStyle = cc.blue; g.lineWidth = 2; g.beginPath(); g.moveTo(X0, Ly); g.lineTo(X1, Ly); g.stroke();
                g.strokeStyle = Theme.a('blue', 0.6); g.lineWidth = 1;
                for (let k = CR[0]; k <= CR[1]; k++) { const x = cx(k); g.beginPath(); g.moveTo(x, Ly - (k % 3 ? 3 : 5)); g.lineTo(x, Ly + (k % 3 ? 3 : 5)); g.stroke(); }
                g.fillStyle = Theme.a('green', 0.07); g.fillRect(pcx - ps / 2, pcy - ps / 2, ps, ps);
                g.strokeStyle = Theme.a('green', 0.7); g.lineWidth = 1.2; g.strokeRect(pcx - ps / 2 + 0.5, pcy - ps / 2 + 0.5, ps - 1, ps - 1);
                g.strokeStyle = Theme.a('ink2', 0.3); g.lineWidth = 1;
                g.beginPath(); g.moveTo(pcx - ps / 2, pcy); g.lineTo(pcx + ps / 2, pcy); g.moveTo(pcx, pcy - ps / 2); g.lineTo(pcx, pcy + ps / 2); g.stroke();
                // 洛书的位置
                g.strokeStyle = Theme.a('gold', 0.8); g.lineWidth = 1.4; g.setLineDash([3, 3]);
                g.beginPath(); g.arc(cx(5), Ly, 10, 0, PI * 2); g.stroke();
                g.beginPath(); g.arc(pcx + 3 * sc, pcy - 1 * sc, 10, 0, PI * 2); g.stroke(); g.setLineDash([]);
              });
              [-3, 0, 3, 6, 9].forEach(k => p.labelPx(String(k).replace('-', '−'), cx(k), Ly + 15, { align: 'center', size: 10.5, num: true, color: cc.muted }));
              p.labelPx('常数部分 c（一条线，1 维）', (X0 + X1) / 2, Ly - 22, { align: 'center', size: 11.5, color: cc.blue });
              p.labelPx('零和部分 (a, b)（一个平面，2 维）', pcx, pcy - ps / 2 - 10, { align: 'center', size: 11.5, color: cc.green });
              p.labelPx('a', pcx + ps / 2 - 8, pcy - 8, { size: 11, color: cc.muted, math: true });
              p.labelPx('b', pcx + 6, pcy - ps / 2 + 9, { size: 11, color: cc.muted, math: true });
              p.labelPx('洛书', cx(5), Ly + 30, { align: 'center', size: 10.5, color: cc.gold });
            },
          });
          const snapI = v => (Math.abs(v - Math.round(v)) < 0.18 ? Math.round(v) : v);
          p.handle({
            get: () => (lay ? [lay.cx(c), lay.Ly] : [0, 0]), color: 'blue', hidden: () => !lay,
            set: x => { if (!lay) return; c = snapI(U.clamp(CR[0] + (x - lay.X0) / (lay.X1 - lay.X0) * (CR[1] - CR[0]), CR[0], CR[1])); upd(); },
            onEnd: () => { st.c = c; ctx.save(); ctx.award('d5-magic'); },
          });
          p.handle({
            get: () => (lay ? [lay.pcx + ab[0] * lay.sc, lay.pcy - ab[1] * lay.sc] : [0, 0]), color: 'green', hidden: () => !lay,
            set: (x, y) => { if (!lay) return; ab = [snapI(U.clamp((x - lay.pcx) / lay.sc, -ABR, ABR)), snapI(U.clamp((lay.pcy - y) / lay.sc, -ABR, ABR))]; upd(); },
            onEnd: () => { st.ab = ab; ctx.save(); ctx.award('d5-magic'); },
          });
          const set = (c1, a1, b1) => { c = c1; ab = [a1, b1]; st.c = c; st.ab = ab; ctx.save(); ctx.award('d5-magic'); upd(); };
          F.controls.append(
            W.btn('洛书', () => set(5, 3, 1), { small: true }),
            W.btn('随机', () => set(U.randint(-2, 8), U.randint(-4, 4), U.randint(-4, 4)), { small: true, icon: 'refresh' }));
          F.setCaption('虚线圆圈是洛书的位置：$c=5$，$(a,b)=(3,1)$。')
          const ro = W.readouts(fig);
          ro.classList.add('z4s-ro');
          const rs = W.readout('幻和 $s$', { parent: ro, color: 'gold' });
          const rc = W.readout('常数部分 $c=s/3$', { parent: ro, color: 'blue' });
          const rab = W.readout('零和部分 $(a,b)$', { parent: ro, color: 'green' });
          const rd = W.readout('维数（行化简）', { parent: ro });
          const dC = LA.spanDim([flat(J3)]), dZ = ZERO_BASIS.length, dM = MG.dim(3), cap = LA.capDim([flat(J3)], ZERO_BASIS);
          function upd() {
            rs.set(nm(3 * c, 2)); rc.set(nm(c, 2)); rab.set('(' + nm(ab[0], 2) + ', ' + nm(ab[1], 2) + ')');
            rd.set(dC + ' + ' + dZ + ' = ' + dM + (cap === 0 ? '，交 {0}' : ''));
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用：排名与绕圈 ================= */
      {
        id: 'hodgerank', kind: 'world', tag: '社会选择 · 体育', title: '排名与绕圈',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '循环赛里每两队比一场。甲赢乙、乙赢丙，丙却赢了甲——谁该排第一？',
            '这种怪圈早有人注意到。1785 年，法国学者孔多塞（Condorcet）指出：投票时可能多数人认为甲比乙好、多数人认为乙比丙好，又有多数人认为丙比甲好——"多数人的意见"自己绕成了一个圈（孔多塞悖论）。',
            '2011 年，江、林、姚、叶四位学者（Jiang、Lim、Yao、Ye）提出 **HodgeRank**：把所有两两比较的结果排成一个向量——每场比赛一个分量（净胜分）。这个向量所在的空间能拆成两块：',
            '{k|**有全局排名的部分**}：每队一个分数 $s_i$，每场的净胜分恰好是 $s_i-s_j$；{i|**绕圈的部分**}：每个队在这一块里"赢的和输的一样多"，只在队与队之间绕圈——石头剪刀布式的矛盾。',
            '4 个队、6 场比赛：6 维。排名部分 3 维（4 个分数，全体加同一个数不改变任何差：$4-1$）；绕圈部分 3 维；$3+3=6$，又是一个直和。用卷三的最小二乘求分数，就是把数据**投影**到"有排名"的那一块上；剩下的就是绕圈的部分。',
            '右图是示意的循环赛数据：箭头指向赢的一方，数是净胜分。切换三种看法，拖动"甲 对 丙"那场的结果。绕圈部分占得越多，"排名"本身越不可靠。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '排名部分像电势差：沿任何一圈加起来都是 0（基尔霍夫电压定律）；绕圈部分像回路电流：每个节点进出相等（电流定律）——本章开头的两条定律，正好把比赛数据拆成两块。这两块还互相垂直（下一章）。"Hodge"来自英国数学家霍奇（W. V. D. Hodge）20 世纪 30 年代的工作。' });

          const TEAMS = ['甲', '乙', '丙', '丁'];
          const POS = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
          const EDG = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
          const PRE = { ok: [2, 4, 6, 2, 4, 2], upset: [2, -3, 6, 2, 4, 2], rps: [3, -3, 2, 3, 2, 2] };
          const GB = [0, 1, 2].map(k => EDG.map(([i, j]) => (i === k ? 1 : 0) - (j === k ? 1 : 0)));
          let y = PRE.upset.slice(), view = 'data', pre = 'upset';
          function decomp() {
            const r = LA.projSub(GB, y);
            const s0 = [r.x[0], r.x[1], r.x[2], 0], mean = s0.reduce((a, b) => a + b, 0) / 4;
            const ny = LA.dot(y, y);
            return { g: r.p, e: r.e, s: s0.map(v => v - mean), share: ny > 1e-12 ? LA.dot(r.e, r.e) / ny : 0 };
          }
          const F = W.figure(fig, { title: '一次循环赛（示意数据）', legend: [['gold', '比赛结果'], ['blue', '排名部分'], ['green', '绕圈部分']] });
          const p = new Plot(F.body, {
            xmin: -1.75, xmax: 1.75, ymin: -1.45, ymax: 1.45, equal: true, grid: false, axes: false, height: 320,
            draw(p) {
              const c = C(), D = decomp(), f = view === 'data' ? y : view === 'grad' ? D.g : D.e;
              const col = view === 'data' ? c.gold : view === 'grad' ? c.blue : c.green, rn = 0.24;
              EDG.forEach(([i, j], k) => {
                const v = f[k], a = POS[i], b = POS[j];
                const dx = b[0] - a[0], dy = b[1] - a[1], Lh = Math.hypot(dx, dy), ux = dx / Lh, uy = dy / Lh;
                const A0 = [a[0] + ux * rn, a[1] + uy * rn], B0 = [b[0] - ux * rn, b[1] - uy * rn];
                const tl = (k === 1 || k === 4) ? 0.3 : 0.5, lp = [a[0] + dx * tl, a[1] + dy * tl];
                if (Math.abs(v) < 0.05) {
                  p.seg(A0[0], A0[1], B0[0], B0[1], { color: Theme.a('ink2', 0.35), width: 1, dash: [4, 4], glow: false });
                  p.label('0', lp[0], lp[1], { align: 'center', size: 11.5, color: c.muted, bg: true, mono: true });
                  return;
                }
                const from = v > 0 ? B0 : A0, to = v > 0 ? A0 : B0;
                p.seg(from[0], from[1], to[0], to[1], { color: col, width: 1.2 + Math.min(5, Math.abs(v) * 0.7), arrow: true, head: 11 });
                p.label(LA.fmt(Math.abs(v), 1), lp[0], lp[1], { align: 'center', size: 12, color: col, bg: true, mono: true });
              });
              POS.forEach((q, i) => {
                p.circle(q[0], q[1], rn * 0.82, { fill: c.panel, color: Theme.a('ink2', 0.8), width: 1.4, glow: false });
                p.label(TEAMS[i], q[0], q[1], { align: 'center', size: 15, weight: '600', color: c.ink });
                if (view === 'grad') p.label('分数 ' + LA.fmt(D.s[i], 2), q[0], q[1], { align: q[0] < 0 ? 'right' : 'left', dx: q[0] < 0 ? -26 : 26, size: 11.5, color: c.blue, bg: true });
              });
              const t = view === 'data' ? '比赛结果 = 排名部分 + 绕圈部分' : view === 'grad' ? '排名部分：每场净胜分 = 分数之差' : '绕圈部分：每个队赢的和输的一样多';
              p.labelPx(t, p.W / 2, 14, { align: 'center', size: 12, color: col, bg: true });
            },
          });
          const sgV = W.seg([{ label: '比赛结果', value: 'data' }, { label: '排名部分', value: 'grad' }, { label: '绕圈部分', value: 'cyc' }], { value: view, onChange: v => { view = v; upd(); } });
          const sgP = W.seg([{ label: '大致一致', value: 'ok' }, { label: '一场爆冷', value: 'upset' }, { label: '石头剪刀布', value: 'rps' }], { value: pre, onChange: v => { pre = v; y = PRE[v].slice(); sl.value = y[1]; upd(); } });
          const sl = W.slider({ label: '甲 对 丙', min: -6, max: 6, step: 1, value: y[1], color: 'gold', fmt: v => (v > 0 ? '甲胜 ' + v : v < 0 ? '丙胜 ' + (-v) : '平'), onInput: v => { y[1] = Math.round(v); upd(); } });
          F.controls.append(sgV, sgP, sl);
          const ro = W.readouts(fig);
          const rR = W.readout('排名（按分数）', { parent: ro, color: 'blue' });
          const rI = W.readout('绕圈部分占', { parent: ro, color: 'green' });
          const rT = W.readout('甲→乙→丙→甲 绕一圈', { parent: ro });
          function upd() {
            const D = decomp(), f = view === 'data' ? y : view === 'grad' ? D.g : D.e;
            const order = [0, 1, 2, 3].sort((a, b) => D.s[b] - D.s[a]);
            rR.set(order.map((i, k) => (k ? (D.s[order[k - 1]] - D.s[i] < 0.05 ? ' = ' : ' > ') : '') + TEAMS[i]).join(''));
            rI.set(LA.fmt(D.share * 100, 0) + '%');
            rT.set(LA.fmt(f[0] + f[3] - f[1], 1));
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 应用：和信号与差信号 ================= */
      {
        id: 'stereo', kind: 'world', tag: '广播', title: '和信号与差信号',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const st = ctx.state;
          U.paras(text, [
            '1961 年 4 月，美国联邦通信委员会（FCC）批准了调频（FM）立体声广播的标准，6 月 1 日起正式播出。难题是：千百万台老式**单声道**收音机怎么办？总不能让它们一下子全都没法用。',
            '办法是**换一组基**。电台不直接发左声道 $L$、右声道 $R$，而是发**和信号** $\\ck{M=L+R}$（照常调制，老收音机收的就是它），再发**差信号** $\\ci{S=L-R}$（藏在 38 kHz 的"副载波"上，另有一个 19 kHz 的导频，告诉收音机副载波在哪）。',
            '老收音机只收到 $L+R$：两个声道混在一起，照样能听。立体声收音机两样都收，再解出 $$L=\\tfrac12(\\ck M+\\ci S),\\qquad R=\\tfrac12(\\ck M-\\ci S).$$',
            '用这一章的话说：所有 $(L,R)$ 组成的平面 = {k|"$L=R$"的直线}（两边一样：声音在正中）⊕ {i|"$L=-R$"的直线}（两边相反）。和信号、差信号就是沿这两条直线的坐标。',
            '右图左边是两路示意波形，右边把每一刻的 $(L,R)$ 画成平面上的一点（录音棚里的"相位表"画的就是它，只是转了 45°）。拖动"声像"把旋律从左挪到右；切到"单声道收音机"，看它收到了什么。',
            '回到幻方：常数部分像和信号——"大家共有的"；零和部分像差信号——"各自的偏离"。',
          ]);
          let pan = st.pan != null ? st.pan : -0.6, radio = 'stereo', t = 0;
          const NW = 2.4, ACC = 0.45;
          const melody = s => Math.sin(2 * PI * 1.3 * s) + 0.45 * Math.sin(2 * PI * 3.1 * s + 0.7);
          const accomp = s => 0.5 * Math.sin(2 * PI * 0.7 * s + 1.9) + 0.22 * Math.sin(2 * PI * 4.3 * s);
          const gains = q => [Math.cos((q + 1) * PI / 4), Math.sin((q + 1) * PI / 4)];
          function LR(s) { const g1 = gains(pan), g2 = gains(ACC), m = melody(s), n = accomp(s); return [g1[0] * m + g2[0] * n, g1[1] * m + g2[1] * n]; }
          const F = W.figure(fig, { title: '左右声道，换成和与差（示意波形）', legend: [['gold', '$(L,R)$'], ['blue', '$L+R$'], ['green', '$L-R$']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 1, ymax: 0, grid: false, axes: false, height: 300,
            draw(p) {
              p.camera(0, p.W, p.H, 0);
              const c = C(), mono = radio === 'mono';
              const lw = p.W * 0.56, top = 10, hh = (p.H - top - 8) / 4;
              const rows = [
                ['L', s => LR(s)[0], c.ink2, 1.8, mono ? 0.35 : 1],
                ['R', s => LR(s)[1], c.ink2, 1.8, mono ? 0.35 : 1],
                ['L+R', s => LR(s)[0] + LR(s)[1], c.blue, 2.6, 1],
                ['L−R', s => LR(s)[0] - LR(s)[1], c.green, 2.6, mono ? 0.2 : 1],
              ];
              rows.forEach(([lab, f, col, amp, al], k) => {
                const y0 = top + hh * (k + 0.5);
                p.px(g => {
                  g.globalAlpha = 0.4 * p.ga; g.strokeStyle = c.axis; g.lineWidth = 1;
                  g.beginPath(); g.moveTo(44, y0); g.lineTo(lw - 6, y0); g.stroke();
                  g.globalAlpha = al * p.ga; g.strokeStyle = col; g.lineWidth = 1.8;
                  g.beginPath();
                  for (let q = 0; q <= 160; q++) { const s = t - NW + NW * q / 160, X = 44 + (lw - 50) * q / 160, Y = y0 - f(s) / amp * hh * 0.45; if (q) g.lineTo(X, Y); else g.moveTo(X, Y); }
                  g.stroke();
                });
                p.labelPx(lab, 8, y0, { size: 12.5, color: col, alpha: Math.max(0.5, al), mono: true });
              });
              if (mono) p.labelPx('老收音机收不到', lw * 0.5, top + hh * 3.5, { align: 'center', size: 11.5, color: c.muted, bg: true });
              // 相位表
              const sz = Math.min(p.H - 20, p.W - lw - 16), cx = lw + (p.W - lw) / 2, cy = p.H / 2, sc = sz / 2 / 2.1;
              const P = (l, r) => [cx + l * sc, cy - r * sc];
              p.px(g => {
                g.globalAlpha = p.ga;
                g.strokeStyle = Theme.a('ink2', 0.3); g.lineWidth = 1;
                g.strokeRect(cx - sz / 2 + 0.5, cy - sz / 2 + 0.5, sz - 1, sz - 1);
                g.beginPath(); g.moveTo(cx - sz / 2, cy); g.lineTo(cx + sz / 2, cy); g.moveTo(cx, cy - sz / 2); g.lineTo(cx, cy + sz / 2); g.stroke();
                g.lineWidth = 1.8; g.strokeStyle = c.blue; g.globalAlpha = 0.8 * p.ga;
                g.beginPath(); g.moveTo(cx - sz / 2, cy + sz / 2); g.lineTo(cx + sz / 2, cy - sz / 2); g.stroke();
                g.strokeStyle = c.green; g.globalAlpha = (mono ? 0.3 : 0.8) * p.ga;
                g.beginPath(); g.moveTo(cx - sz / 2, cy - sz / 2); g.lineTo(cx + sz / 2, cy + sz / 2); g.stroke();
                for (let q = 0; q <= 60; q++) {
                  const s = t - NW * 0.6 + NW * 0.6 * q / 60, v = LR(s), w = mono ? [(v[0] + v[1]) / 2, (v[0] + v[1]) / 2] : v, z = P(w[0], w[1]);
                  g.globalAlpha = (0.12 + 0.7 * q / 60) * p.ga; g.fillStyle = mono ? c.blue : c.gold;
                  g.beginPath(); g.arc(z[0], z[1], 2.2, 0, PI * 2); g.fill();
                }
              });
              const v = LR(t), z = P(v[0], v[1]);
              if (mono) {
                const m = (v[0] + v[1]) / 2, zm = P(m, m);
                p.px(g => { g.globalAlpha = 0.7 * p.ga; g.strokeStyle = c.green; g.setLineDash([3, 3]); g.lineWidth = 1.2; g.beginPath(); g.moveTo(z[0], z[1]); g.lineTo(zm[0], zm[1]); g.stroke(); g.setLineDash([]); });
                p.dot(p.ix(z[0]), p.iy(z[1]), { color: c.gold, r: 3.5, alpha: 0.6 });
                p.dot(p.ix(zm[0]), p.iy(zm[1]), { color: c.blue, r: 5.5 });
              } else p.dot(p.ix(z[0]), p.iy(z[1]), { color: c.gold, r: 5.5 });
              p.labelPx('L', cx + sz / 2 - 10, cy + 11, { size: 11, color: c.muted, align: 'center' });
              p.labelPx('R', cx + 10, cy - sz / 2 + 10, { size: 11, color: c.muted, align: 'center' });
              p.labelPx('L = R', cx + sz / 2 - 4, cy - sz / 2 + 12, { size: 11, color: c.blue, align: 'right', bg: true });
              p.labelPx('L = −R', cx + sz / 2 - 4, cy + sz / 2 - 12, { size: 11, color: c.green, align: 'right', bg: true, alpha: mono ? 0.5 : 1 });
            },
          });
          U.loop(dt => { t += dt * 0.5; p.request(); });
          const sl = W.slider({ label: '旋律的声像', min: -1, max: 1, step: 0.01, value: pan, color: 'gold', fmt: v => (v < -0.04 ? '偏左 ' : v > 0.04 ? '偏右 ' : '正中 ') + U.fmt(Math.abs(v), 2, { fixed: true }), onInput: v => { pan = v; st.pan = v; upd(); } });
          const sg = W.seg([{ label: '立体声收音机', value: 'stereo' }, { label: '单声道收音机', value: 'mono' }], { value: radio, onChange: v => { radio = v; upd(); } });
          F.controls.append(sl, sg);
          F.setCaption('旋律的声像由滑块决定，伴奏固定在略偏右。单声道时，两个喇叭放的都是 $\\tfrac12(L+R)$：每一点沿着 $L=-R$ 的方向落到 $L=R$ 这条线上。');
          const ro = W.readouts(fig);
          const rM = W.readout('$L+R$ 方向占', { parent: ro, color: 'blue' });
          const rS = W.readout('$L-R$ 方向占', { parent: ro, color: 'green' });
          const rO = W.readout('两个喇叭', { parent: ro });
          function upd() {
            let em = 0, es = 0;
            for (let k = 0; k < 800; k++) { const v = LR(k * 0.025); em += (v[0] + v[1]) ** 2; es += (v[0] - v[1]) ** 2; }
            rM.set(LA.fmt(100 * em / (em + es), 0) + '%');
            rS.set(LA.fmt(100 * es / (em + es), 0) + '%');
            rO.set(radio === 'mono' ? '放的一样' : '各放各的');
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 应用：拉伸与转动 ================= */
      {
        id: 'strain', kind: 'world', tag: '力学', title: '拉伸与转动',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一块材料受力变形。盯住其中很小的一块：它的变形近似是线性的——一个 $2\\times2$ 矩阵把小方块变成小平行四边形。把这个矩阵写成 $I+G$，$G$ 叫**位移梯度**（变形小时，$G$ 里的数都很小）。',
            '把 $G$ 拆成对称与反对称两块：$$G=\\ck{\\varepsilon}+\\ci{\\omega},\\qquad \\ck\\varepsilon=\\tfrac12(G+G^{\\mathsf T}),\\quad \\ci\\omega=\\tfrac12(G-G^{\\mathsf T}).$$ 对称的 $\\ck\\varepsilon$ 叫**应变**：拉长、压短、剪切；反对称的 $\\ci\\omega=\\begin{bmatrix}0&-\\theta\\\\\\theta&0\\end{bmatrix}$ 是一个小小的**转动**，大约转了 $\\theta$ 弧度。',
            '转动不改变两点之间的距离，材料"感觉"不到；只有应变会拉开或挤近原子、产生应力。19 世纪 20 年代，柯西（Augustin-Louis Cauchy）建立弹性理论时，用的就是这个拆法。',
            '右图拖动小方块的两个角（$I+G$ 的两列）。中间是{k|只留应变}的样子（箭头是拉伸、压缩最多的两个方向），右边是{i|只留转动}的样子。试试按钮："只转动"时应变几乎是 0；"简单剪切"（像推一叠扑克牌）却是一份应变加一份转动。',
            '这里的线性代数：$2\\times2$ 矩阵 = 对称（3 维）⊕ 反对称（1 维）。',
          ]);
          const G0 = [[0.18, 0.12], [-0.05, -0.08]];
          let G = G0.map(r => r.slice());
          const OX = [0, 2.2, 4.3];
          const F = W.figure(fig, { title: '一小块材料的变形', legend: [['gold', '实际变形 $I+G$'], ['blue', '应变 $I+\\varepsilon$'], ['green', '转动 $I+\\omega$']] });
          function quad(p, Fm, ox, cn, o = {}) {
            const c = C(), col = c[cn], P = (s, t) => [ox + Fm[0][0] * s + Fm[0][1] * t, Fm[1][0] * s + Fm[1][1] * t];
            p.rect(ox, 0, 1, 1, { color: Theme.a('ink2', 0.4), width: 1, dash: [4, 4], glow: false });
            p.poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], { fill: Theme.a(cn, 0.16), color: col, width: 2 });
            for (let k = 1; k < 4; k++) {
              const s = k / 4, a = P(s, 0), b = P(s, 1), d = P(0, s), e = P(1, s);
              p.seg(a[0], a[1], b[0], b[1], { color: col, width: 1, alpha: 0.35, glow: false });
              p.seg(d[0], d[1], e[0], e[1], { color: col, width: 1, alpha: 0.35, glow: false });
            }
            return P;
          }
          const p = new Plot(F.body, {
            xmin: -0.6, xmax: 5.75, ymin: -0.9, ymax: 1.95, equal: true, grid: false, axes: false, height: 270,
            draw(p) {
              const c = C(), eps = symP(G), om = antiP(G), I = LA.eye(2);
              quad(p, LA.add(I, G), OX[0], 'gold');
              const Pe = quad(p, LA.add(I, eps), OX[1], 'blue');
              quad(p, LA.add(I, om), OX[2], 'green');
              // 主应变方向
              const E = LA.eigSym(eps), ctr = Pe(0.5, 0.5);
              [0, 1].forEach(k => {
                const lam = E.values[k], v = [E.vectors[0][k], E.vectors[1][k]];
                if (Math.abs(lam) < 0.01) return;
                const L1 = 0.18, L2 = 0.18 + Math.min(0.5, Math.abs(lam) * 1.2);
                [1, -1].forEach(sgn => {
                  const a = [ctr[0] + sgn * v[0] * (lam > 0 ? L1 : L2), ctr[1] + sgn * v[1] * (lam > 0 ? L1 : L2)];
                  const b = [ctr[0] + sgn * v[0] * (lam > 0 ? L2 : L1), ctr[1] + sgn * v[1] * (lam > 0 ? L2 : L1)];
                  p.arrow(a[0], a[1], b[0], b[1], { color: lam > 0 ? c.ink : c.accent, width: 1.8, head: 7 });
                });
              });
              // 转角
              const th = om[1][0];
              if (Math.abs(th) > 0.005) p.arc(OX[2], 0, 0.55, 0, th, { color: c.green, width: 1.6 });
              p.tex('l0', '\\cx{I+G}', OX[0] + 0.5, -0.48, { size: 16 });
              p.tex('l1', '\\ck{I+\\varepsilon}', OX[1] + 0.5, -0.48, { size: 16 });
              p.tex('l2', '\\ci{I+\\omega}', OX[2] + 0.5, -0.48, { size: 16 });
              p.label('=', 1.62, 0.5, { align: 'center', size: 18, color: c.muted });
              p.label('+', 3.78, 0.5, { align: 'center', size: 18, color: c.muted });
              p.labelPx('（小变形时近似成立）', p.W - 10, p.H - 12, { align: 'right', size: 10.5, color: c.muted });
            },
          });
          p.handle({ get: () => [1 + G[0][0], G[1][0]], color: 'gold', set: (x, y) => { G[0][0] = U.clamp(x - 1, -0.6, 0.6); G[1][0] = U.clamp(y, -0.6, 0.6); upd(); } });
          p.handle({ get: () => [G[0][1], 1 + G[1][1]], color: 'gold', set: (x, y) => { G[0][1] = U.clamp(x, -0.6, 0.6); G[1][1] = U.clamp(y - 1, -0.6, 0.6); upd(); } });
          const setG = M => { G = M.map(r => r.slice()); upd(); };
          F.controls.append(
            W.btn('只转动', () => { const a = rad(14); setG([[Math.cos(a) - 1, -Math.sin(a)], [Math.sin(a), Math.cos(a) - 1]]); }, { small: true }),
            W.btn('简单剪切', () => setG([[0, 0.45], [0, 0]]), { small: true }),
            W.btn('还原', () => setG(G0), { small: true, kind: 'quiet', icon: 'undo' }));
          F.setCaption('左边方块的两个金色角可以拖（虚线是变形前的方块）。中间的白色箭头向外是拉伸，朱色箭头向内是压缩。');
          const ro = W.readouts(fig);
          ro.classList.add('z4s-ro');
          const rE = W.readout('应变 $\\varepsilon$', { parent: ro, color: 'blue' });
          const rT = W.readout('转角 $\\theta$', { parent: ro, color: 'green' });
          const rA = W.readout('面积变化 $\\approx\\operatorname{tr}\\varepsilon$', { parent: ro });
          function upd() {
            const eps = symP(G), om = antiP(G);
            rE.set(U.tex(tm(eps)));
            rT.set(U.fmt(deg(om[1][0]), 1) + '°');
            rA.set((eps[0][0] + eps[1][1] >= 0 ? '+' : '−') + U.fmt(Math.abs(eps[0][0] + eps[1][1]) * 100, 0) + '%');
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 趣题：三条直线 ================= */
      {
        id: 'threelines', kind: 'puzzle', title: '三条直线',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const st = ctx.state;
          U.paras(text, [
            '平面里画三条过原点的不同直线 {k|$U_1$}、{i|$U_2$}、{t|$U_3$}。任何两条都只在原点相交；三条合起来，当然张成整个平面。',
            '问题：$U_1+U_2+U_3$ 是**直和**吗？也就是说，平面里的每个向量拆到这三条线上，拆法是不是唯一的？',
            '先猜，再到右图里试：拖动滑块，改变 {t|$U_3$} 上取多少，看看同一个 {x|$\\vec x$} 还能不能拆开。',
          ]);
          function after() {
            const box = el('div');
            W.callout(box, { kind: 'think', title: '两两只交于原点，还不够', text: '滑块取任何一个值，$\\vec x$ 都拆得开：先从 $U_3$ 上取那么多，剩下的再沿 $U_1$、$U_2$ 拆——拆法有无穷多种。按"零向量的三角形"：三条线上三个不为 0 的向量首尾相接，回到原点：$\\vec 0=\\vec u_1+\\vec u_2+\\vec u_3$。' });
            U.paras(box, [
              '几个子空间的直和，要求的是：**每一个与其余几个的和都只交于原点**；等价地，**维数加起来正好等于和的维数**。这里 $1+1+1=3$，可平面只有 2 维。',
              '回到幻方：$\\ck J$、$\\ci{M_a}$、$\\ci{M_b}$ 三条线是直和吗？是——$1+1+1=3$，正好是幻方空间的维数（第四章：它们是一组基）。所以每个幻方**唯一地**写成 $cJ+aM_a+bM_b$；本章的"常数 ⊕ 零和"，就是把后两条线并成一个平面。',
            ]);
            return Array.from(box.children);
          }
          W.quiz(text, {
            q: '$U_1+U_2+U_3$ 是直和吗？', options: ['是：任何两条都只在原点相交', '不是：同一个向量有不止一种拆法', '要看三条线之间的角度'], answer: 1,
            explain: '三个一维的子空间挤在二维的平面里，一定有一个是"多余的"。', wrongExplain: '不是直和。三个一维的子空间挤在二维的平面里，一定有一个是"多余的"。',
            onResult: () => { if (!st.done) { st.done = true; ctx.save(); } more(ctx, text, after()); },
          });
          let ang = [rad(8), rad(72), rad(138)], x = [1.9, 1.3], t = 0, tri = false;
          const cols = ['blue', 'green', 'accent'];
          function dec() {
            const e = ang.map(dir2), r = LA.sub(x, LA.scale(e[2], t)), d = cross2(e[0], e[1]);
            const a = cross2(r, e[1]) / d, b = cross2(e[0], r) / d;
            const z = LA.scale(e[2], -1.3), za = cross2(z, e[1]) / d, zb = cross2(e[0], z) / d;
            return { e, a, b, za, zb };
          }
          const F = W.figure(fig, { title: '拆到三条线上', legend: [['gold', '$\\vec x$'], ['blue', '$U_1$'], ['green', '$U_2$'], ['accent', '$U_3$']] });
          const p = new Plot(F.body, {
            xmin: -3.6, xmax: 3.6, ymin: -2.5, ymax: 2.7, equal: true, height: 330,
            draw(p) {
              const c = C(), D = dec(), R = 14;
              D.e.forEach((e, k) => p.seg(-R * e[0], -R * e[1], R * e[0], R * e[1], { color: c[cols[k]], width: 1.5, alpha: 0.6 }));
              if (tri) {
                const A1 = LA.scale(D.e[0], D.za), A2 = LA.add(A1, LA.scale(D.e[1], D.zb));
                p.poly([[0, 0], A1, A2], { fill: Theme.a('ink2', 0.08), stroke: false });
                LA.arrow(p, A1, { color: c.blue, width: 2.2, alpha: 0.75 });
                LA.arrow(p, LA.scale(D.e[1], D.zb), { from: A1, color: c.green, width: 2.2, alpha: 0.75 });
                LA.arrow(p, LA.scale(A2, -1), { from: A2, color: c.accent, width: 2.2, alpha: 0.75 });
                p.labelPx('三段首尾相接，回到原点：0 = u₁ + u₂ + u₃', 12, p.H - 14, { size: 12, color: c.ink2, bg: true });
              }
              const u1 = LA.scale(D.e[0], D.a), u2 = LA.scale(D.e[1], D.b);
              LA.arrow(p, u1, { color: c.blue, width: 3 });
              LA.arrow(p, u2, { from: u1, color: c.green, width: 3 });
              LA.arrow(p, LA.scale(D.e[2], t), { from: LA.add(u1, u2), color: c.accent, width: 3 });
              LA.arrow(p, x, { color: c.gold, width: 2.6, alpha: 0.9 });
              p.tex('x', '\\cx{\\vec x}', x[0], x[1], { dx: 12, dy: -12, ax: 0, size: 16, bg: true });
              ['U_1', 'U_2', 'U_3'].forEach((s, k) => { const e = D.e[k][1] < -0.05 ? LA.scale(D.e[k], -1) : D.e[k], q = LA.scale(e, 2.25); p.tex('l' + k, '\\' + ['ck', 'ci', 'ct'][k] + '{' + s + '}', q[0], q[1], { dx: -e[1] * 22, dy: -e[0] * 22, size: 16, bg: true }); });
            },
          });
          ang.forEach((_, k) => p.handle({
            get: () => LA.scale(dir2(ang[k]), 2.25), color: cols[k],
            set: (a, b) => {
              let th = Math.atan2(b, a); if (th < 0) th += PI;
              const ok = ang.every((o, j) => j === k || Math.min(Math.abs(th - o), PI - Math.abs(th - o)) > rad(5));
              if (ok) { ang[k] = th; upd(); }
            },
          }));
          p.handle({ get: () => x, color: 'gold', set: (a, b) => { x = [U.clamp(a, -3.3, 3.3), U.clamp(b, -2.3, 2.5)]; upd(); } });
          const sl = W.slider({ label: '$U_3$ 上取多少', min: -3, max: 3, step: 0.05, value: t, color: 'accent', onInput: v => { t = v; upd(); } });
          const bT = W.btn('零向量的三角形', () => { tri = !tri; bT.classList.toggle('primary', tri); upd(); }, { small: true });
          F.controls.append(sl, bT);
          F.setCaption('三条线上的点和金色箭头的尖端都可以拖。');
          const ro = W.readouts(fig);
          const r1 = W.readout('$U_1$ 上', { parent: ro, color: 'blue' });
          const r2 = W.readout('$U_2$ 上', { parent: ro, color: 'green' });
          const r3 = W.readout('$U_3$ 上', { parent: ro, color: 'accent' });
          function upd() { const D = dec(); r1.set(LA.fmt(D.a, 2)); r2.set(LA.fmt(D.b, 2)); r3.set(LA.fmt(t, 2)); p.request(); }
          upd();
          if (st.done) { const els = after(); els.forEach(e => text.appendChild(e)); }
        },
      },

      /* ================= 11 高观点：补空间不唯一 ================= */
      {
        id: 'complement', kind: 'deep', title: '补空间不唯一',
        render(body, ctx) {
          const st = ctx.state;
          /* ---- 第一节：三维 ---- */
          const A = L.split(body);
          W.why(A.text, { text: '给了一个子空间 $U$，想找一个 $V$，让 $U\\oplus V$ 是整个空间——这样的 $V$ 叫 $U$ 的**补空间**。补空间只有一个吗？如果不止一个，拆法跟着它变吗？哪一个最"自然"？' });
          U.paras(A.text, [
            '三维里，平面 {k|$U$} 的补空间是什么？**任何一条不躺在 $U$ 里的过原点直线**都行：交只有原点，维数 $2+1=3$。这样的直线有无穷多条。',
            '可是拆法跟着变：同一个 {x|$\\vec x$}，换一条补线 {i|$V$}，拆出的 {k|$\\vec u$} 就是沿着 $V$ 的方向落到 $U$ 上的"影子"——$V$ 斜得越厉害，影子拖得越长。',
            '右图拖动两个滑块改变 $V$ 的方向（拖动画面可以转动视角）。只有一条补线最特别：**垂直于 $U$ 的那条**。这时 $\\vec u$ 就是卷三的正交投影，是 $U$ 里离 $\\vec x$ 最近的点（读数"$\\vec x$ 到 $\\vec u$ 的距离"这时最小）。',
            '这条垂线叫 $U$ 的**正交补** $U^{\\perp}$。补空间有无穷多个，正交补只有一个——它是下一章的主角。',
          ]);
          const X = [0.55, 0.35, 1.05];
          let phi = rad(st.phi != null ? st.phi : 50), psi = rad(st.psi != null ? st.psi : 235);
          const view = { yaw: -0.7, pitch: 0.36 };
          const dV = () => [Math.cos(phi) * Math.cos(psi), Math.cos(phi) * Math.sin(psi), Math.sin(phi)];
          function split3() { const d = dV(), tt = X[2] / d[2], v = LA.scale(d, tt); return { d, v, u: LA.sub(X, v) }; }
          const FA = W.figure(A.fig, { title: '平面 $U$ 的一条补线 $V$', legend: [['gold', '$\\vec x$'], ['blue', '$U$ · $\\vec u$'], ['green', '$V$ · $\\vec v$']] });
          const pa = new Plot(FA.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 320,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 1.45, center: [0.1, 0.05, 0.35] }), S = split3();
              sheet(p, cam, [1, 0, 0], [0, 1, 0], 1.35, { color: 'blue', grid: 3 });
              line3full(p, cam, S.d, 1.9, { color: c.green, width: 2, alpha: 0.85 });
              const foot = [X[0], X[1], 0];
              if (phi < rad(89.5)) {
                LA.line3(p, cam, [X, foot], { color: c.ink2, width: 1, dash: [3, 4], alpha: 0.6, glow: false });
                LA.dot3(p, cam, foot[0], foot[1], foot[2], { color: c.ink2, r: 3, glow: false, ring: 0 });
                tex3(p, cam, 'ft', '\\text{垂足}', foot, { dx: 8, dy: 12, ax: 0, size: 12, color: 'muted' });
              }
              LA.line3(p, cam, [S.u, X], { color: c.green, width: 1.2, dash: [5, 4], alpha: 0.85, glow: false });
              LA.arrow3(p, cam, [0, 0, 0], S.u, { color: c.blue, width: 3 });
              LA.arrow3(p, cam, [0, 0, 0], S.v, { color: c.green, width: 3 });
              LA.arrow3(p, cam, [0, 0, 0], X, { color: c.gold, width: 3.2 });
              tex3(p, cam, 'x', '\\cx{\\vec x}', X, { dx: 10, dy: -10, ax: 0, size: 16 });
              tex3(p, cam, 'u', '\\ck{\\vec u}', S.u, { dx: 8, dy: 14, ax: 0, size: 16 });
              tex3(p, cam, 'v', '\\ci{\\vec v}', S.v, { dx: -10, dy: -4, ax: 1, size: 16 });
              tex3(p, cam, 'U', '\\ck{U}', [1.35, -1.35, 0], { dx: 10, size: 16 });
              if (phi > rad(89.5)) p.labelPx('V ⊥ U：正交补，u 是正交投影', p.W - 12, 16, { align: 'right', size: 12.5, color: c.ink2, bg: true });
            },
          });
          LA.orbit(pa, view);
          const sPhi = W.slider({ label: '$V$ 与 $U$ 的夹角', min: 20, max: 90, step: 1, value: Math.round(deg(phi)), color: 'green', fmt: v => U.fmt(v, 0) + '°', onInput: v => { phi = rad(v > 88 ? 90 : v); if (v > 88) sPhi.value = 90; st.phi = deg(phi); updA(); } });
          const sPsi = W.slider({ label: '$V$ 的朝向', min: 0, max: 360, step: 1, value: Math.round(deg(psi)), color: 'green', fmt: v => U.fmt(v, 0) + '°', onInput: v => { psi = rad(v); st.psi = v; updA(); } });
          const bPerp = W.btn('垂直', () => { phi = PI / 2; sPhi.value = 90; st.phi = 90; updA(); }, { small: true });
          FA.controls.append(sPhi, sPsi, bPerp);
          FA.setCaption('灰色虚线从 $\\vec x$ 垂直落到 $U$ 上；绿色虚线沿 $V$ 的方向落下。两条线重合时，补线就是正交补。');
          const roA = W.readouts(A.fig);
          const rD = W.readout('$\\vec x$ 到 $\\vec u$ 的距离', { parent: roA, color: 'green' });
          const rU = W.readout('$\\vec u$ 的长度', { parent: roA, color: 'blue' });
          const rM = W.readout('最近的距离（垂直时）', { parent: roA });
          function updA() { const S = split3(); rD.set(LA.fmt(LA.norm(S.v), 3)); rU.set(LA.fmt(LA.norm(S.u), 3)); rM.set(LA.fmt(X[2], 3)); pa.request(); }
          updA();

          /* ---- 第二节：幻方 ---- */
          const B = L.split(body);
          L.h(B.text, '幻方也一样');
          U.paras(B.text, [
            '在 3 维的幻方空间里，常数幻方 {k|$J$} 那条线的补空间也不止一个。零和幻方是一个；"左上角是 0 的幻方"也是一个（2 维，而且不含 $J$）；"右下角是 0 的幻方"又是一个……',
            '于是洛书也有好几种拆法：$5J+$零和幻方，$4J+$左上角为 0 的幻方，$6J+$右下角为 0 的幻方。右图切换三种补空间看看——每一种，绿色那块都还是幻方，只是后两种的线和不再是 0。',
            '哪一种最自然？把数阵看成 9 维向量，内积就是九对数相乘再相加。零和幻方的九个数加起来是 0，也就是说它和 $J$ 的内积是 0——**零和幻方正是 $J$ 在幻方空间里的正交补**。所以"$5J$"里的 5，就是洛书九个数的平均数。',
          ]);
          const KIND = {
            zero: { f: M => lineSum(M) / 3, name: '零和' },
            tl: { f: M => M[0][0], name: '左上角为 0' },
            br: { f: M => M[2][2], name: '右下角为 0' },
          };
          let kind = 'zero', MM = LO.map(r => r.slice());
          const FB = W.figure(B.fig, { title: '常数部分 + 补空间里的一块', legend: [['gold', '幻方'], ['blue', '$tJ$'], ['green', '补空间里的那块']] });
          const pb = new Plot(FB.body, {
            xmin: 0, xmax: 1, ymin: 1, ymax: 0, grid: false, axes: false, height: 230,
            draw(p) {
              p.camera(0, p.W, p.H, 0);
              const lay = rowLay(p.W, 3, 3, { max: 46, gap: 1.0, h: p.H - 58 }), y = Math.max(30, (p.H - 3 * lay.cell) / 2 - 10);
              const t = KIND[kind].f(MM), Jp = LA.scale(J3, t), R = LA.sub(MM, Jp);
              gridPx(p, MM, lay.xs[0], y, lay.cell, { color: 'gold', note: '每条线 ' + nm(lineSum(MM), 2), noteColor: 'gold' });
              gridPx(p, Jp, lay.xs[1], y, lay.cell, { color: 'blue', note: 't = ' + nm(t, 2), noteColor: 'blue' });
              gridPx(p, R, lay.xs[2], y, lay.cell, { color: 'green', note: '每条线 ' + nm(lineSum(R), 2) + ' · 九数之和 ' + nm(sumAll(R), 2), noteColor: 'green',
                hl: (i, j) => (kind === 'tl' && i === 0 && j === 0) || (kind === 'br' && i === 2 && j === 2) || (kind === 'zero' && i === 1 && j === 1) });
              opPx(p, '=', lay.ops[0], y + 1.5 * lay.cell); opPx(p, '+', lay.ops[1], y + 1.5 * lay.cell);
            },
          });
          const sgK = W.seg([{ label: '零和', value: 'zero' }, { label: '左上角为 0', value: 'tl' }, { label: '右下角为 0', value: 'br' }], { value: kind, onChange: v => { kind = v; updB(); } });
          const bM = W.btn('换一个幻方', () => { MM = MG.LUCAS(U.randint(1, 7), U.randint(-3, 3), U.randint(-3, 3)); updB(); }, { small: true, icon: 'refresh' });
          const bL = W.btn('洛书', () => { MM = LO.map(r => r.slice()); updB(); }, { small: true, kind: 'quiet' });
          FB.controls.append(sgK, bM, bL);
          FB.setCaption('朱色那一格是这种补空间要求为 0 的格子（零和幻方的中心总是 0）。');
          const roB = W.readouts(B.fig);
          const rT = W.readout('$t$', { parent: roB, color: 'blue' });
          const rIn = W.readout('绿块与 $J$ 的内积', { parent: roB, color: 'green' });
          const rOK = W.readout('绿块是幻方？', { parent: roB });
          function updB() {
            const t = KIND[kind].f(MM), R = LA.sub(MM, LA.scale(J3, t));
            rT.set(nm(t, 2)); rIn.set(nm(LA.dot(flat(R), flat(J3)), 2) + (Math.abs(sumAll(R)) < 1e-9 ? '（垂直）' : ''));
            rOK.set(magicOK(R) ? '是' : '否');
            pb.request();
          }
          updB();
        },
      },

      /* ================= 12 挑战：练习 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '拆成两块 · 练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：维数公式、直和、拆法唯一、对称与反对称、偶与奇，最后拆一个幻方。',
            '每道题第一次就答对记一分：6 分 ✦✦✦，4–5 分 ✦✦，其余 ✦。',
          ]);
          const view = { yaw: -0.65, pitch: 0.4 };
          const MQ = MG.LUCAS(7, 2, -1);    // [[8,8,5],[4,7,10],[9,6,6]]，幻和 21
          const QS = [
            { kind: 'num', title: '维数公式', q: '4 维空间里，两个不同的 3 维子空间 $\\ck U$、$\\ci V$。它们的交 $\\ct{U\\cap V}$ 至少是几维？', ans: 2, tol: 0.01,
              hint: '$U+V$ 最多 4 维：$3+3-\\dim(U\\cap V)\\le4$。', ansTex: '2',
              sol: '$\\dim(U+V)=3+3-\\dim(U\\cap V)$，而 $U+V$ 在 4 维空间里，最多 4 维，所以 $\\dim(U\\cap V)\\ge2$。（$U\\ne V$ 时 $U+V$ 比 3 维大，正好是 4 维，交正好 2 维。）',
              draw(p, rev) {
                p.camera(0, p.W, p.H, 0);
                const c = C(), cw = Math.min(80, (p.W - 60) / 4), x0 = (p.W - 4 * cw) / 2, y0 = p.H / 2 - 30;
                p.labelPx('4 维空间的 4 个"方向"（示意）', p.W / 2, y0 - 46, { align: 'center', size: 12, color: c.muted });
                p.px(g => {
                  g.globalAlpha = p.ga;
                  for (let k = 0; k < 4; k++) { g.strokeStyle = Theme.a('ink2', 0.4); g.lineWidth = 1; g.strokeRect(x0 + k * cw + 0.5, y0 + 0.5, cw - 1, 60); }
                  g.fillStyle = Theme.a('blue', 0.35); g.fillRect(x0 + 2, y0 - 22, 3 * cw - 4, 14);
                  g.fillStyle = Theme.a('green', 0.35); g.fillRect(x0 + cw + 2, y0 + 68, 3 * cw - 4, 14);
                  if (rev) { g.fillStyle = Theme.a('accent', 0.28); g.fillRect(x0 + cw, y0, 2 * cw, 60); }
                });
                p.labelPx('U（3 维）', x0 - 6, y0 - 15, { align: 'right', size: 12, color: c.blue });
                p.labelPx('V（3 维）', x0 + 4 * cw + 6, y0 + 75, { size: 12, color: c.green });
                if (rev) p.labelPx('至少 2 维重叠', x0 + 2 * cw, y0 + 30, { align: 'center', size: 13, color: c.accent, bg: true });
              } },
            { kind: 'mc', title: '是不是直和', q: '三维里，下面哪一对子空间合起来是 $\\mathbb R^3$ 的**直和**？', options: ['平面 $z=0$ 与 $x$ 轴', '平面 $z=0$ 与直线 $x=y=z$', '两个不同的平面（都过原点）', '两条不同的直线（都过原点）'], answer: 1,
              explain: '$x$ 轴躺在平面 $z=0$ 里，交是一条线；两个平面交于一条线，也不是直和；两条直线只张成一个平面。直线 $x=y=z$ 不在平面里：交只有原点，$2+1=3$。',
              draw(p, rev) {
                p.camera(0, 1, 0, 1);
                const c = C(), cam = LA.camFit(p, view, { fit: 1.45 });
                axes3m(p, cam, 1.35, ['x', 'y', 'z'], 0.45);
                sheet(p, cam, [1, 0, 0], [0, 1, 0], 1.1, { color: 'blue', grid: 2 });
                line3full(p, cam, [1, 0, 0], 1.5, { color: rev ? c.accent : c.green, width: 2.6 });
                line3full(p, cam, unit([1, 1, 1]), 1.5, { color: c.green, width: rev ? 3.6 : 2.6 });
                [1, -1].forEach(sg => { const q = LA.scale(unit([1, 1, 1]), 1.2 * sg); LA.line3(p, cam, [q, [q[0], q[1], 0]], { color: c.green, width: 1, dash: [3, 4], alpha: 0.7, glow: false }); });
                tex3(p, cam, 'qa', '\\text{A：}x\\text{ 轴}', [1.5, 0, 0], { dx: 8, dy: 12, ax: 0, size: 13 });
                tex3(p, cam, 'qb', '\\text{B：}x=y=z', LA.scale(unit([1, 1, 1]), 1.5), { dx: 8, dy: -6, ax: 0, size: 13 });
                tex3(p, cam, 'qz', '\\ck{z=0}', [1.1, -1.1, 0], { dx: 10, size: 13 });
                p.labelPx('拖动画面转动视角', 12, p.H - 14, { size: 11, color: c.muted });
              } },
            { kind: 'mc', title: '拆法唯一', q: '$\\vec x=\\ck{\\vec u}+\\ci{\\vec v}$ 的拆法唯一，靠的是哪一条？', options: ['$\\ck U\\cap\\ci V=\\{\\vec 0\\}$', '$U$ 与 $V$ 互相垂直', '$\\dim U=\\dim V$', '$\\vec x$ 不在 $U$ 里'], answer: 0,
              explain: '两种拆法相减：$\\vec u-\\vec u\'=\\vec v\'-\\vec v$ 同时在 $U$ 和 $V$ 里，交只有零，它就是 $\\vec 0$。垂直不是必需的——右图的两条线就不垂直。',
              draw(p, rev) {
                const c = C();
                { const h = 2.4, w = h * p.W / p.H; p.camera(0.2 - w, 0.2 + w, 0.2 - h, 0.2 + h); }
                const eU = dir2(rad(10)), eV = dir2(rad(60)), x = [2.2, 1.6], d = cross2(eU, eV), a = cross2(x, eV) / d, b = cross2(eU, x) / d;
                const u = LA.scale(eU, a), v = LA.scale(eV, b);
                p.seg(-9 * eU[0], -9 * eU[1], 9 * eU[0], 9 * eU[1], { color: c.blue, width: 1.5, alpha: 0.7 });
                p.seg(-9 * eV[0], -9 * eV[1], 9 * eV[0], 9 * eV[1], { color: c.green, width: 1.5, alpha: 0.7 });
                p.seg(x[0], x[1], u[0], u[1], { color: c.green, width: 1, dash: [5, 4] });
                p.seg(x[0], x[1], v[0], v[1], { color: c.blue, width: 1, dash: [5, 4] });
                LA.arrow(p, u, { color: c.blue, width: 3 }); LA.arrow(p, v, { color: c.green, width: 3 }); LA.arrow(p, x, { color: c.gold, width: 3 });
                p.dot(0, 0, { color: rev ? c.accent : c.ink2, r: rev ? 6 : 4 });
                if (rev) p.label('U ∩ V 只有原点', 0, 0, { dx: 10, dy: 16, size: 12.5, color: c.accent, bg: true });
              } },
            { kind: 'num', title: '对称部分', q: '$A=\\begin{bmatrix}1&4\\\\2&3\\end{bmatrix}$。它的对称部分 $\\tfrac12(A+A^{\\mathsf T})$ 右上角的数是几？', ans: 3, tol: 0.01,
              hint: '右上角是 $\\tfrac12(4+2)$。', ansTex: '3',
              sol: '$\\tfrac12(A+A^{\\mathsf T})=\\begin{bmatrix}1&3\\\\3&3\\end{bmatrix}$，$\\tfrac12(A-A^{\\mathsf T})=\\begin{bmatrix}0&1\\\\-1&0\\end{bmatrix}$；加起来正好是 $A$。',
              draw(p, rev) {
                p.camera(0, p.W, p.H, 0);
                const A2 = [[1, 4], [2, 3]], lay = rowLay(p.W, 3, 2, { max: 62, gap: 1.0, h: p.H - 50 }), y = (p.H - 2 * lay.cell) / 2;
                gridPx(p, A2, lay.xs[0], y, lay.cell, { color: 'gold', diag: true, note: 'A' });
                gridPx(p, symP(A2), lay.xs[1], y, lay.cell, { color: 'blue', diag: true, mask: !rev, note: '对称部分' });
                gridPx(p, antiP(A2), lay.xs[2], y, lay.cell, { color: 'green', diag: true, mask: !rev, note: '反对称部分' });
                opPx(p, '=', lay.ops[0], y + lay.cell); opPx(p, '+', lay.ops[1], y + lay.cell);
              } },
            { kind: 'mc', title: '偶与奇', q: '$\\mathrm e^x$ 的**奇部分**是？', options: ['$\\tfrac12(\\mathrm e^x-\\mathrm e^{-x})$', '$\\tfrac12(\\mathrm e^x+\\mathrm e^{-x})$', '$\\mathrm e^x-1$', '$x$'], answer: 0,
              explain: '奇部分 $=\\tfrac12(f(x)-f(-x))=\\tfrac12(\\mathrm e^x-\\mathrm e^{-x})=\\sinh x$；偶部分是 $\\cosh x$。$\\mathrm e^x-1$ 不是奇函数：把 $x$ 换成 $-x$ 得 $\\mathrm e^{-x}-1$，不是 $-(\\mathrm e^x-1)$。',
              draw(p, rev) {
                const c = C();
                p.camera(-2.4, 2.4, -3, 4.2);
                p.seg(-9, 0, 9, 0, { color: c.axis, width: 1, glow: false }); p.seg(0, -9, 0, 9, { color: c.axis, width: 1, glow: false });
                if (rev) { p.fn(Math.cosh, { color: c.blue, width: 2.2 }); p.fn(Math.sinh, { color: c.green, width: 2.4 }); }
                p.fn(Math.exp, { color: c.gold, width: 2.8 });
                p.labelPx(rev ? '金 eˣ = 蓝 cosh x + 绿 sinh x' : 'y = eˣ', 12, 16, { size: 12.5, color: c.ink2, bg: true });
              } },
            { kind: 'num', title: '拆一个幻方', q: '右图是一个幻和为 21 的幻方。把它拆成 $\\ck{tJ}+$ 零和幻方，$t=$？', ans: 7, tol: 0.01,
              hint: '$t$ 是幻和的三分之一，也是中心那个数。', ansTex: '7',
              sol: '$t=21/3=7$。$$\\cx{\\begin{bmatrix}8&8&5\\\\4&7&10\\\\9&6&6\\end{bmatrix}}=\\ck{7J}+\\ci{\\begin{bmatrix}1&1&-2\\\\-3&0&3\\\\2&-1&-1\\end{bmatrix}}$$ 零和部分每条线的和都是 0，中心是 0。',
              draw(p, rev) {
                p.camera(0, p.W, p.H, 0);
                const lay = rowLay(p.W, 3, 3, { max: 46, gap: 1.0, h: p.H - 50 }), y = (p.H - 3 * lay.cell) / 2 - 6;
                gridPx(p, MQ, lay.xs[0], y, lay.cell, { color: 'gold', note: '每条线都是 21', noteColor: 'gold' });
                gridPx(p, LA.scale(J3, 7), lay.xs[1], y, lay.cell, { color: 'blue', mask: !rev, note: rev ? '7J' : 'tJ' });
                gridPx(p, LA.sub(MQ, LA.scale(J3, 7)), lay.xs[2], y, lay.cell, { color: 'green', mask: !rev, note: '零和部分' });
                opPx(p, '=', lay.ops[0], y + 1.5 * lay.cell); opPx(p, '+', lay.ops[1], y + 1.5 * lay.cell);
              } },
          ];
          let qi = 0, score = 0, revealed = false;
          const F = W.figure(fig, { title: '', legend: [['gold', '被拆的'], ['blue', '第一块'], ['green', '第二块']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 330,
            draw(p) { QS[qi].draw(p, revealed); },
          });
          LA.orbit(p, view);
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) {
            qi = i; revealed = false;
            if (QS[i].kind === 'mc' && i === 1) { view.yaw = -0.65; view.pitch = 0.22; }
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题　' + U.esc(QS[i].title);
            nextBtn.style.display = 'none';
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
          }
          function ask(i) {
            const qd = QS[i], box = el('div', { class: 'z4s-q' });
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
            } else W.quiz(box, { q: '**' + (i + 1) + '.**　' + qd.q, options: qd.options, answer: qd.answer, cols: 2, explain: qd.explain, onResult: ok => finish(i, ok) });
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
            if (els.length) more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, [ask(i)]); }
          function result() {
            const stars = score >= 6 ? 3 : score >= 4 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            nextBtn.style.display = 'none';
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '和、交、直和，已经拆得清清楚楚。' : '记住两件事：维数公式减去的是交；交只有原点，拆法才唯一。再做一遍试试。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 13 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：拆成两块',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到终极问题。所有 3×3 幻方组成一个 3 维空间；这一章把它**拆成了两块**：$$\\text{幻方}=\\ck{\\text{常数幻方}}\\oplus\\ci{\\text{零和幻方}},\\qquad 3=\\ck1+\\ci2.$$ 拼图第五块：**⊕ 拆成两块**。',
              '洛书 $=5J+$ 一个零和幻方：5 是幻和 15 的三分之一，是中心那个数，也是九个数的平均数。剩下的一块每条线的和都是 0，只要两个数 $(a,b)$ 就说得清——第四章的通式 $cJ+aM_a+bM_b$ 里，$c$ 管常数，$(a,b)$ 管零和。',
              '直和的关键是两点：合起来张成整个空间，交只有原点。前者保证拆得开，后者保证拆法唯一。下面这张图里，用 1 到 9 填成的八个幻方，常数部分全是 $5J$，零和部分是 $(a,b)$ 平面上的八个点——终章会说明为什么恰好是这八个。',
            ],
            extra(text) { eightSquares(text); },
            notes: [
              '**和与交**：$U+V$ 是所有 $\\vec u+\\vec v$，$U\\cap V$ 是公共部分；$\\dim(U+V)=\\dim U+\\dim V-\\dim(U\\cap V)$（格拉斯曼公式）。九维里：幻方（3 维）与对称矩阵（6 维）交成 2 维。',
              '**直和** $U\\oplus V$：合起来是整个空间、交只有原点 ⇔ 每个向量唯一地写成 $\\vec u+\\vec v$；维数相加。求 $\\vec u$ 是沿 $V$ 的方向投影（斜投影）。',
              '**对称 ⊕ 反对称**：$A=\\frac{A+A^{\\mathsf T}}2+\\frac{A-A^{\\mathsf T}}2$，$3\\times3$ 时 $9=6+3$；洛书的两块都还是幻方。**偶 ⊕ 奇**：$\\mathrm e^x=\\cosh x+\\sinh x$。',
              '**幻方 = 常数 ⊕ 零和**：$M=\\frac s3J+M_0$，$3=1+2$；中心 $=s/3$，零和幻方的中心总是 0。',
              '基尔霍夫（1847）：独立回路 $m-n+1$ 个，电流唯一地拆成回路电流之和；HodgeRank（2011）：比赛数据 = 排名部分 ⊕ 绕圈部分；调频立体声（1961）：$(L,R)$ 换成 $L+R$ 与 $L-R$；力学：变形 = 应变 ⊕ 转动。',
              '三个以上的子空间：两两只交于原点还不够，要维数加起来等于和的维数。补空间不唯一，正交补唯一；零和幻方是 $J$ 在幻方空间里的正交补。',
            ],
            next: '下一章：四个基本子空间。补空间有无穷多个，正交补只有一个。一个矩阵的输入空间 = 行空间 ⊕ 零空间，输出空间 = 列空间 ⊕ 左零空间——而且都是互相垂直的直和。',
          });
        },
      },
    ],
  });

  /**
   * 里程碑里的一张图：用 1–9 填成的八个幻方，各自拆成 5J + 零和部分；零和部分是 (a, b) 平面上的八个点。
   * 点一下平面上的点（或按"下一个"），换一个幻方。
   */
  function eightSquares(text) {
    const PTS = [[3, 1], [1, 3], [-1, 3], [-3, 1], [-3, -1], [-1, -3], [1, -3], [3, -1]];
    let k = 0, lay = null;
    const F = W.figure(text, { title: '八个幻方，同一个常数部分', legend: [['gold', '幻方'], ['blue', '$5J$'], ['green', '零和部分']] });
    const p = new Plot(F.body, {
      xmin: 0, xmax: 1, ymin: 1, ymax: 0, grid: false, axes: false, height: 290,
      draw(p) {
        p.camera(0, p.W, p.H, 0);
        const c = C(), L0 = rowLay(p.W, 3, 3, { max: 34, gap: 1.0, margin: 8 }), cell = L0.cell, y = 14;
        const M = MG.LUCAS(5, PTS[k][0], PTS[k][1]), Z = LA.sub(M, LA.scale(J3, 5));
        gridPx(p, M, L0.xs[0], y, cell, { color: 'gold', note: '1–9 各一次', noteColor: 'gold', size: 0.46 });
        gridPx(p, LA.scale(J3, 5), L0.xs[1], y, cell, { color: 'blue', note: '5J', noteColor: 'blue', size: 0.46 });
        gridPx(p, Z, L0.xs[2], y, cell, { color: 'green', note: '(a, b) = (' + PTS[k].join(', ').replace(/-/g, '−') + ')', noteColor: 'green', size: 0.46 });
        opPx(p, '=', L0.ops[0], y + 1.5 * cell, { size: 17 }); opPx(p, '+', L0.ops[1], y + 1.5 * cell, { size: 17 });
        const top = y + 3 * cell + 46, ps = Math.max(80, Math.min(p.H - top - 8, 150)), sc = ps / 9;
        const pcx = p.W / 2, pcy = top + ps / 2;
        lay = { pcx, pcy, sc };
        p.px(g => {
          g.globalAlpha = p.ga;
          g.fillStyle = Theme.a('green', 0.06); g.fillRect(pcx - ps / 2, pcy - ps / 2, ps, ps);
          g.strokeStyle = Theme.a('green', 0.6); g.lineWidth = 1; g.strokeRect(pcx - ps / 2 + 0.5, pcy - ps / 2 + 0.5, ps - 1, ps - 1);
          g.strokeStyle = Theme.a('ink2', 0.3); g.beginPath(); g.moveTo(pcx - ps / 2, pcy); g.lineTo(pcx + ps / 2, pcy); g.moveTo(pcx, pcy - ps / 2); g.lineTo(pcx, pcy + ps / 2); g.stroke();
        });
        PTS.forEach((q, i) => p.dot(p.ix(pcx + q[0] * sc), p.iy(pcy - q[1] * sc), { color: i === k ? c.gold : c.green, r: i === k ? 6 : 4.2 }));
        p.labelPx('零和部分的 (a, b)', pcx, pcy - ps / 2 - 10, { align: 'center', size: 11, color: c.green });
      },
    });
    p.pointer({
      down(x, y) {
        if (!lay) return;
        let best = -1, bd = 22;
        PTS.forEach((q, i) => { const d = Math.hypot(lay.pcx + q[0] * lay.sc - x, lay.pcy - q[1] * lay.sc - y); if (d < bd) { bd = d; best = i; } });
        if (best >= 0) { k = best; p.request(); }
      },
    });
    F.controls.append(W.btn('下一个', () => { k = (k + 1) % PTS.length; p.request(); }, { small: true, icon: 'right' }));
    F.setCaption('点平面上的绿点换一个幻方。八个都是洛书转一转、翻一翻得到的。');
    return F;
  }

  /* 长镜头（f5-sum.js）用的小工具 */
  CH.kit = { gridPx, rowLay, opPx, nm, lineSum, J3, LO, dir2, cross2 };
})();
