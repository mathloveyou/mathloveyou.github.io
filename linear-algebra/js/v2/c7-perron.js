/* =========================================================
   《纵横》卷二 · 第七章 唯一的排名（佩龙—弗罗贝尼乌斯定理）
   ---------------------------------------------------------
   幕表：
    1 perron1907  · story     · 正数的矩阵（佩龙 1907、弗罗贝尼乌斯 1912）
    2 cone        · lesson    · 三角形缩成一点                    → 卡 b7-pf
      film        · film      · 长镜头：三角形缩进三角形（js/v2/films/f7-perron.js，插在 cone 之后）
    3 traps       · lesson    · 三种出毛病的网络                  → 卡 b7-irr
    4 damping     · lesson    · 随便跳一下（为什么是 0.85）        → 卡 b7-damp
    5 football    · world（体育）  · 给橄榄球队排名（基纳 1993）
    6 medici      · world（社会学）· 美第奇家族的联姻网络（博纳西奇 1972；帕吉特与安塞尔 1993）
    7 hawkins     · world（经济学）· 经济有没有生产力（霍金斯—西蒙 1949）
    8 eigenfactor · world（科学计量）· 给期刊排名（Eigenfactor，2007）
    9 twoworlds   · puzzle    · 两个互不链接的网络                （也授 b7-irr）
   10 contraction · deep      · 为什么一定会缩成一点（比值的加权平均）
   11 quiz        · challenge · 唯一的排名练习（gate，3 星）
   12 milestone   · reward    · 里程碑：唯一的排名
   色彩：î / 第一列绿、ĵ / 第二列朱；分布与迭代 x_k 金；输出 Px、P^kΔ 紫；
         特征向量、平稳分布、排名、λ₁ 蓝；误差、差距与警示朱（与 ĵ 同图时改用墨色虚线）。
   转移矩阵按"列"写：第 j 列是从网页 j 出发去各处的概率，x_{k+1} = P x_k。
   规格见 zongheng/SPEC-v2.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  Book.card({ id: 'b7-pf', chapter: 'perron', name: '佩龙定理', formula: 'A>0\\;\\Longrightarrow\\;\\lambda_1>0,\\ |\\lambda_i|<\\lambda_1\\ (i\\ge2),\\ \\vec v_1>0', desc: '（佩龙 1907）每个数都是正的矩阵：最大的特征值是正数、只有一个，别的特征值的模都比它小；它的特征向量可以取得每个分量都是正的。转移矩阵的 $\\lambda_1=1$：平稳分布唯一、全正，从哪里出发都会走到它。' });
  Book.card({ id: 'b7-irr', chapter: 'perron', name: '强连通（不可约）', formula: 'A\\ge0\\ \\text{且强连通}\\;\\Longrightarrow\\;\\vec\\pi\\ \\text{唯一、全正}', desc: '（弗罗贝尼乌斯 1912）矩阵允许有 0，只要沿着链接从任何一页都能走到任何一页，平稳分布仍然唯一、每个分量都是正的。要一遍遍乘下去收敛，还得不"来回跳"（非周期）。' });
  Book.card({ id: 'b7-damp', chapter: 'perron', name: '阻尼', formula: 'G=d\\,M+\\tfrac{1-d}{n}\\mathbf 1\\mathbf 1^{\\mathsf T}>0,\\qquad|\\lambda_2(G)|\\le d', desc: '以 $d$ 的概率沿链接走、$1-d$ 的概率随便跳（死胡同总是随便跳）：每个数至少 $\\frac{1-d}{n}$，佩龙定理成立，排名唯一、全正；误差每轮至多乘 $d$。谷歌取 $d=0.85$。' });

  /* 本章额外的样式（只用 style.css 里已有的变量；类名带 pf- 前缀） */
  if (!document.getElementById('css-z2-perron')) {
    document.head.appendChild(el('style', { id: 'css-z2-perron', text: [
      '.pf-ro .readout .r-value .katex { font-size: 1em; }',
      '.pf-ro .readout .r-value { white-space: nowrap; }',
      '.pf-q .num-input { margin: .2em 0 .4em; }',
      '.pf-q .quiz-opts.cols-2 .quiz-opt .katex { font-size: 1.02em; }',
      '.pf-q .quiz-opts.cols-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }',
      '@media (max-width: 600px) { .pf-q .quiz-opts.cols-4 { grid-template-columns: 1fr 1fr; } }',
    ].join('\n') }));
  }

  /* ---------- 小工具 ---------- */
  const f2 = v => U.fmt(v, 2, { fixed: true });
  const f3 = v => U.fmt(v, 3, { fixed: true });
  const sum = v => v.reduce((s, x) => s + x, 0);
  const l1 = (a, b) => a.reduce((s, x, i) => s + Math.abs(x - b[i]), 0);
  const zeros = n => Array.from({ length: n }, () => new Array(n).fill(0));
  const T = A => A[0].map((_, j) => A.map(r => r[j]));
  /** 把一组元素交给导演（不在幻灯片里时直接接在文字栏后面） */
  function more(ctx, text, els) { els = Array.isArray(els) ? els : [els]; if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); }
  /** 由出链表得到链接矩阵：第 j 列是网页 j 平分给它链接的各页（死胡同那一列全是 0） */
  function linkM(n, links) {
    const M = zeros(n);
    links.forEach((out, j) => out.forEach(i => { M[i][j] += 1 / out.length; }));
    return M;
  }
  /** 死胡同（整列为 0）换成"随便跳"：每格 1/n */
  function patch(M) {
    const n = M.length, cs = M[0].map((_, j) => M.reduce((s, r) => s + r[j], 0));
    return M.map(r => r.map((v, j) => (cs[j] < 1e-12 ? 1 / n : v)));
  }
  /** 谷歌矩阵 G = d·M̂ + (1−d)/n（M̂ 是补好死胡同的 M） */
  function googleM(M, d) { const n = M.length; return patch(M).map(r => r.map(v => d * v + (1 - d) / n)); }
  function iterate(P, x0, k) { const xs = [x0.slice()]; let x = x0.slice(); for (let i = 0; i < k; i++) { x = LA.mv(P, x); xs.push(x); } return xs; }
  const unit = (n, i) => { const v = new Array(n).fill(0); v[i] = 1; return v; };
  const uniform = n => new Array(n).fill(1 / n);
  /** 特征值（按模从大到小） */
  const eigs = A => LA.eigvals(A);
  const mods = A => eigs(A).map(z => Math.hypot(z[0], z[1]));
  /** 特征值 1 出现几次 */
  const ones = A => eigs(A).filter(z => Math.hypot(z[0] - 1, z[1]) < 1e-4).length;
  /** 特征值的文字：实数写成小数，复数（成对出现）写成 a ± bi */
  function eigStr(z, d = 2) {
    if (Math.abs(z[1]) < 1e-6) return U.fmt(z[0], d);
    return U.fmt(z[0], d) + ' ± ' + U.fmt(Math.abs(z[1]), d) + 'i';
  }
  /** 从 x0 出发幂迭代，直到与 π 的距离（各分量差的绝对值之和）小于 tol；返回轮数（超过 max 返回 Infinity） */
  function roundsTo(P, x0, pi, tol = 1e-4, max = 6000) {
    let x = x0.slice();
    for (let k = 0; k <= max; k++) { if (l1(x, pi) < tol) return k; x = LA.mv(P, x); }
    return Infinity;
  }

  /* ---------- 画网络 ---------- */
  /** 弯曲的箭头（像素坐标）：从 A 到 B，两端各让出 ra、rb 像素；bend 是弯曲程度（占长度的比例）。返回曲线中点 */
  function edgePx(p, A, B, ra, rb, bend, o = {}) {
    const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy);
    if (L < 2) return null;
    const nx = -dy / L, ny = dx / L;
    const cx = (A[0] + B[0]) / 2 + nx * bend * L, cy = (A[1] + B[1]) / 2 + ny * bend * L;
    const Q = t => { const u = 1 - t; return [u * u * A[0] + 2 * u * t * cx + t * t * B[0], u * u * A[1] + 2 * u * t * cy + t * t * B[1]]; };
    let t0 = 0, t1 = 1;
    for (let k = 0; k <= 80; k++) { const t = k / 80, q = Q(t); if (Math.hypot(q[0] - A[0], q[1] - A[1]) >= ra) { t0 = t; break; } }
    for (let k = 80; k >= 0; k--) { const t = k / 80, q = Q(t); if (Math.hypot(q[0] - B[0], q[1] - B[1]) >= rb) { t1 = t; break; } }
    if (t1 - t0 < 0.03) return Q(0.5);
    const col = o.color || C().ink2, w = o.width || 1.3, a = o.alpha != null ? o.alpha : 0.6, hs = o.head != null ? o.head : 6 + w * 1.2;
    const e = Q(t1);
    const tg = [2 * (1 - t1) * (cx - A[0]) + 2 * t1 * (B[0] - cx), 2 * (1 - t1) * (cy - A[1]) + 2 * t1 * (B[1] - cy)];
    const tl = Math.hypot(tg[0], tg[1]) || 1, ux = tg[0] / tl, uy = tg[1] / tl;
    p.px(g => {
      g.globalAlpha = p.ga * a;
      g.strokeStyle = col; g.fillStyle = col; g.lineWidth = w; g.lineCap = 'butt';
      if (o.dash) g.setLineDash(o.dash);
      g.beginPath();
      for (let k = 0; k <= 24; k++) {
        let q = Q(t0 + (t1 - t0) * k / 24);
        if (k === 24 && hs > 0) q = [e[0] - ux * hs * 0.7, e[1] - uy * hs * 0.7];
        if (k) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]);
      }
      g.stroke();
      g.setLineDash([]);
      if (hs > 0) {
        const hw = hs * 0.42;
        g.beginPath(); g.moveTo(e[0], e[1]);
        g.lineTo(e[0] - ux * hs - uy * hw, e[1] - uy * hs + ux * hw);
        g.lineTo(e[0] - ux * hs + uy * hw, e[1] - uy * hs - ux * hw);
        g.closePath(); g.fill();
      }
    });
    return Q(0.5);
  }
  /**
   * 小网络。N = { names, pos（世界坐标）, links（第 j 项：网页 j 链接到哪些页）或 edges（[从, 到] 列表）}
   * vals：每页的数，决定实心圆的大小（满刻度 o.max）。
   * o: { color（色名）, r0, r1, max, label: 'in' | 'out', lab(i) → [dx, dy, align], sub(i)（圆下方的小字）,
   *      dim(i)（淡掉）, hl(i)（朱色细环）, edgeAlpha, edgeOpts(j, i) }
   * 返回 { P（像素位置）, R（半径）, mids（每条边的中点与 [从, 到]）}
   */
  function drawNet(p, N, vals, o = {}) {
    const c = C();
    const r0 = o.r0 != null ? o.r0 : 11, r1 = o.r1 != null ? o.r1 : 17, max = o.max || 1;
    const R = N.names.map((_, i) => r0 + r1 * Math.sqrt(U.clamp((vals ? vals[i] : 0) / max, 0, 1.6)));
    const P = N.pos.map(q => [p.X(q[0]), p.Y(q[1])]);
    let edges = N.edges;
    if (!edges) { edges = []; N.links.forEach((out, j) => out.forEach(i => edges.push([j, i]))); }
    const mids = [];
    edges.forEach(([j, i], k) => {
      const both = edges.some(([a, b]) => a === i && b === j);
      const dim = o.dim && (o.dim(i) || o.dim(j));
      const eo = o.edgeOpts ? o.edgeOpts(j, i, k) : {};
      const m = edgePx(p, P[j], P[i], R[j] + 2, R[i] + 3, both ? 0.17 : 0,
        Object.assign({ color: c.ink2, alpha: (o.edgeAlpha != null ? o.edgeAlpha : 0.55) * (dim ? 0.22 : 1), width: 1.3 }, eo));
      mids.push({ m, e: [j, i], k });
    });
    const cn = o.color || 'gold', col = c[cn] || cn;
    N.names.forEach((nm, i) => {
      const [x, y] = P[i], dim = o.dim && o.dim(i), v = vals ? vals[i] : 0, empty = !(v > 1e-9);
      p.px(g => {
        g.globalAlpha = p.ga * (dim ? 0.3 : 1);
        g.beginPath(); g.arc(x, y, R[i], 0, Math.PI * 2);
        if (empty) {
          g.fillStyle = Theme.a(c.panel, 0.9); g.fill();
          g.setLineDash([3, 3]); g.lineWidth = 1.2; g.strokeStyle = Theme.a(c.ink2, 0.8); g.stroke(); g.setLineDash([]);
        } else {
          g.fillStyle = Theme.a(cn, 0.16); g.fill();
          g.beginPath(); g.arc(x, y, R[i] - 1.5, 0, Math.PI * 2);
          g.fillStyle = Theme.a(cn, 0.8); g.fill();
          g.lineWidth = 1.6; g.strokeStyle = col; g.stroke();
        }
        if (o.hl && o.hl(i)) { g.beginPath(); g.arc(x, y, R[i] + 4.5, 0, Math.PI * 2); g.lineWidth = 2; g.strokeStyle = c.accent; g.stroke(); }
      });
      if (o.label === 'out') {
        const [dx, dy, al] = o.lab ? o.lab(i) : [0, R[i] + 10, 'center'];
        p.labelPx(nm, x + dx, y + dy, { size: o.fs || 11.5, align: al, color: dim ? c.muted : c.ink, bg: true, alpha: dim ? 0.6 : 1 });
      } else {
        p.labelPx(nm, x, y, { size: o.fs || (nm.length > 1 ? 11 : 12.5), align: 'center', weight: '600', color: empty ? c.ink2 : c.panel, alpha: dim ? 0.5 : 1 });
      }
      if (o.sub) { const s = o.sub(i); if (s) p.labelPx(s, x, y + R[i] + 9, { size: 10.5, mono: true, align: 'center', color: o.subColor ? o.subColor(i) : c.muted, alpha: dim ? 0.5 : 1 }); }
    });
    return { P, R, mids };
  }

  /* ---------- 本章的几个小网络 ---------- */
  const WEB = LA.WEB;
  const NET = {
    // 分成两块：左边三页只链接彼此，右边三页也是
    split: { names: ['A', 'B', 'C', 'D', 'E', 'F'], pos: [[-2.5, 0.95], [-2.5, -0.95], [-1.0, 0], [2.5, 0.95], [2.5, -0.95], [1.0, 0]], links: [[1, 2], [2], [0], [4, 5], [5], [3]] },
    // 来回跳：链接只从 {A, B} 指向 {C, D}，再指回来
    period: { names: ['A', 'B', 'C', 'D'], pos: [[-1.7, 0.85], [-1.7, -0.85], [1.7, 0.85], [1.7, -0.85]], links: [[2, 3], [2], [0, 1], [1]] },
    // 死胡同：D 没有出链
    dead: { names: ['A', 'B', 'C', 'D'], pos: [[-2.2, 0], [-0.5, 1.0], [-0.5, -1.0], [1.8, -0.25]], links: [[1, 2], [2], [0, 3], []] },
    // 终章的示意网络（6 个网页）
    web: { names: WEB.names, pos: [[-0.95, 1.0], [-2.35, 0.05], [-0.75, -1.1], [1.25, -1.1], [2.4, 0.05], [0.95, 1.0]], links: WEB.links },
  };
  Object.keys(NET).forEach(k => { NET[k].M = linkM(NET[k].names.length, NET[k].links); });

  /* ---------- 三状态的分布：三角形（重心坐标） ---------- */
  const S3 = Math.sqrt(3);
  const TRI = [[-1, 0], [1, 0], [0, S3]];
  const toXY = b => [b[0] * TRI[0][0] + b[1] * TRI[1][0] + b[2] * TRI[2][0], b[0] * TRI[0][1] + b[1] * TRI[1][1] + b[2] * TRI[2][1]];
  function toBary(X, Y) { const x3 = Y / S3, x2 = (1 - x3 + X) / 2; return [1 - x2 - x3, x2, x3]; }
  function projBary(b) { const q = b.map(v => Math.max(0, v)); const s = sum(q); return s > 1e-9 ? q.map(v => v / s) : [1 / 3, 1 / 3, 1 / 3]; }

  Book.chapter({
    id: "perron",
    title: "唯一的排名",
    subtitle: "佩龙—弗罗贝尼乌斯定理",
    blurb: "为什么全是正数的矩阵，一定有唯一的、全正的\"最大\"特征向量。",
    question: "万一有两个不同的平稳分布，排名就说不清了。**什么时候答案一定唯一，而且每个网页的分数都是正的？**",
    outro: "只要矩阵的每个数都是正的，最大的特征值就唯一，它的特征向量可以取全正。阻尼系数正是为此而设。",
    scenes: [
      /* ================= 1 叙事：正数的矩阵 ================= */
      {
        id: 'perron1907', kind: 'story', title: '正数的矩阵',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1907 年，德国数学家佩龙（Oskar Perron）在《数学年刊》上发表了论文《关于矩阵的理论》。他当时在研究一种"多维的连分数"，一路上碰到的矩阵，恰好每个数都是正的。',
            '他证明了这类矩阵一个漂亮的性质：**每个数都是正的矩阵，一定有一个"最大"的特征值——它是正数，只有一个，其余特征值的模都比它小；它的特征向量，可以取得每个分量都是正的。**',
            '右图是一个 $2\\times2$ 的正矩阵。拖动它的两列（{i|绿}、{j|朱}）：只要两列都留在第一象限，四个数就都是正的。',
            '第一象限里装着所有"分量都是正的"向量。矩阵把它挤进两列夹着的那一块{b|紫色}；再乘一次，挤得更窄……一层层收拢到一条{k|蓝线}上——那正是最大特征值的特征方向。不管怎么拖，它都在第一象限里。',
            '另一条特征方向（虚线）总是穿过别的象限：它的两个分量一正一负。',
            '五年后的 1912 年，柏林的弗罗贝尼乌斯（Georg Frobenius）把结论推广到允许有 0 的"非负"矩阵：只要矩阵"拆不开"，结论大体还成立。试着把一列拖到坐标轴上，让矩阵出现 0，看会怎样。',
          ]);
          W.callout(text, { kind: 'note', title: '这一章的问题', text: '一百年后，这条定理成了网页排名的定心丸。PageRank 要的那个"乘了以后不变"的向量，正是最大特征值（等于 1）的特征向量。**它是不是只有一个？每个网页的分数是不是都是正的？**——这一章就来回答。' });

          const DEF = [[1.5, 0.5], [0.6, 1.1]];
          const ok = M => Array.isArray(M) && M.length === 2 && M.every(r => Array.isArray(r) && r.length === 2 && r.every(v => isFinite(v) && v >= 0));
          let A = ok(ctx.state.A) ? ctx.state.A.map(r => r.slice()) : DEF.map(r => r.slice());
          const NK = 7, RR = 6;
          /** 方向 u 的角度（第一象限里） */
          const ang = v => Math.atan2(v[1], v[0]);
          function cones() {
            const out = [];
            let a = [1, 0], b = [0, 1];
            for (let k = 1; k <= NK; k++) {
              a = LA.mv(A, a); b = LA.mv(A, b);
              const na = Math.hypot(a[0], a[1]) || 1, nb = Math.hypot(b[0], b[1]) || 1;
              a = [a[0] / na, a[1] / na]; b = [b[0] / nb, b[1] / nb];
              out.push([ang(a), ang(b)]);
            }
            return out;
          }
          const F = W.figure(fig, { title: '正矩阵把第一象限挤成一条线', legend: [['green', '第一列'], ['accent', '第二列'], ['violet', '$A^k$ 挤出的锥'], ['blue', '特征方向 $\\vec v_1$']] });
          const p = new Plot(F.body, {
            xmin: -1.3, xmax: 2.9, ymin: -1.1, ymax: 2.7, equal: true, height: 360, grid: true, axes: true,
            draw(p) {
              const c = C(), E = LA.eig2(A);
              const sector = (t0, t1, o) => {
                const lo = Math.min(t0, t1), hi = Math.max(t0, t1), pts = [[0, 0]];
                for (let s = 0; s <= 24; s++) { const t = lo + (hi - lo) * s / 24; pts.push([RR * Math.cos(t), RR * Math.sin(t)]); }
                p.poly(pts, o);
              };
              sector(0, Math.PI / 2, { fill: Theme.a('ink2', 0.07), stroke: false });
              const cs = cones();
              cs.forEach(([t0, t1], k) => {
                sector(t0, t1, { fill: Theme.a('violet', 0.1 + 0.02 * k), stroke: false });
                const al = 0.75 * Math.pow(0.78, k);
                [t0, t1].forEach(t => p.seg(0, 0, RR * Math.cos(t), RR * Math.sin(t), { color: c.violet, width: 1.2, alpha: al, glow: false }));
              });
              if (E.real) {
                const v1 = E.v1, v2 = E.v2;
                if (Math.abs(E.l1 - E.l2) > 1e-9) p.seg(-RR * v2[0], -RR * v2[1], RR * v2[0], RR * v2[1], { color: c.ink2, width: 1.4, dash: [6, 5], alpha: 0.8 });
                p.seg(-RR * v1[0], -RR * v1[1], RR * v1[0], RR * v1[1], { color: c.blue, width: 2.6 });
              }
              p.vec(0, 0, A[0][0], A[1][0], { color: c.green, width: 2.8 });
              p.vec(0, 0, A[0][1], A[1][1], { color: c.accent, width: 2.8 });
              p.label('第一象限：分量全正', 2.75, 2.55, { align: 'right', size: 11.5, color: c.muted, bg: true });
            },
          });
          const clampCol = (x, y) => {
            x = U.clamp(x, 0, 2.7); y = U.clamp(y, 0, 2.55);
            if (x < 0.09) x = 0; if (y < 0.09) y = 0;
            const L0 = Math.hypot(x, y);
            if (L0 < 0.25) { if (L0 < 1e-9) { x = 0.25; y = 0; } else { x *= 0.25 / L0; y *= 0.25 / L0; } }
            return [x, y];
          };
          p.handle({ get: () => [A[0][0], A[1][0]], set: (x, y) => { [A[0][0], A[1][0]] = clampCol(x, y); upd(); }, color: 'green', onEnd: keep });
          p.handle({ get: () => [A[0][1], A[1][1]], set: (x, y) => { [A[0][1], A[1][1]] = clampCol(x, y); upd(); }, color: 'accent', onEnd: keep });
          function keep() { ctx.state.A = A.map(r => r.slice()); ctx.save(); }
          const rnd = W.btn('随便换一个正矩阵', () => {
            A = [[U.rand(0.3, 2.2), U.rand(0.2, 1.6)], [U.rand(0.2, 1.6), U.rand(0.3, 2.2)]];
            keep(); upd();
          }, { small: true, icon: 'refresh' });
          const rst = W.btn('还原', () => { A = DEF.map(r => r.slice()); keep(); upd(); }, { small: true, kind: 'quiet' });
          F.controls.append(rnd, rst);
          const ro = W.readouts(fig);
          ro.classList.add('pf-ro');
          const rA = W.readout('$A$', { parent: ro });
          const r1 = W.readout('最大特征值 $\\lambda_1$', { parent: ro, color: 'blue' });
          const r2 = W.readout('另一个 $\\lambda_2$', { parent: ro });
          const rv = W.readout('$\\vec v_1$（分量和为 1）', { parent: ro, color: 'blue' });
          function upd() {
            const E = LA.eig2(A), zero = A.flat().some(v => v === 0);
            rA.set(U.tex(LA.texMat(A, { color: true, dec: 2 })));
            r1.set(f2(E.l1)); r2.set(f2(E.l2));
            const v = E.v1, s = v[0] + v[1];
            const vn = Math.abs(s) > 1e-9 ? [v[0] / s, v[1] / s] : v;
            rv.set('(' + f2(vn[0]) + ', ' + f2(vn[1]) + ')');
            const tie = Math.abs(Math.abs(E.l2) - E.l1) < 1e-6;
            if (!zero) F.setCaption('四个数都是正的：紫色的锥一层层收拢到{k|蓝线}，它在第一象限里——分量全正。每乘一次，锥收拢的快慢取决于 $|\\lambda_2|/\\lambda_1=' + f2(Math.abs(E.l2) / E.l1) + '$。');
            else if (tie) F.setCaption('**有了 0，就出了毛病**：两个特征值一样大（$|\\lambda_2|=\\lambda_1$），锥不再收拢——没有哪个方向"说了算"。');
            else if (Math.min(vn[0], vn[1]) < 1e-9) F.setCaption('**有了 0**：最大特征值的特征向量落到了坐标轴上，有一个分量是 0——"全正"保不住了。');
            else F.setCaption('有 0 也可能没事：这里特征向量仍然全正。到底什么时候没事，正是弗罗贝尼乌斯 1912 年回答的问题。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：三角形缩成一点 ================= */
      {
        id: 'cone', kind: 'lesson', title: '三角形缩成一点',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '一个排名要能用，得满足两条：**只有一个**（不然该信哪个？），而且**每页都是正数**（不然有的网页根本排不上）。网页有几十亿个，没法先把方程解出来再检查。**能不能不解方程，就看出答案一定唯一、一定全正？**' });
          U.paras(text, [
            '先看只有 3 个网页的情形。一个分布 $\\cx{\\vec x}=(x_1,x_2,x_3)$：三个数都不小于 0，加起来是 1。把它画成三角形里的一个点——离顶点 1 越近，$x_1$ 越大；三个顶点就是"全在某一页上"。**所有的分布，恰好铺满这个三角形。**',
            '乘上转移矩阵 $P$：$$P\\cx{\\vec x}=x_1\\,(\\text{第 1 列})+x_2\\,(\\text{第 2 列})+x_3\\,(\\text{第 3 列}).$$三列本身也是分布，是三角形里的三个点；$P\\vec x$ 是它们的加权平均。所以**整个三角形被送进了三列围成的{b|紫色小三角形}**。',
            '右图拖动三个紫点，就是在改 $P$ 的三列。只要 $P$ 的每个数都是正的，三个紫点都在三角形**内部**，小三角形碰不到边。',
            '再乘一次，小三角形又被送进更小的三角形……拖动"乘几次"的滑块：一层套一层，缩成一个点——{k|蓝点} $\\vec\\pi$。',
            '这个点被 $P$ 送回它自己：$P\\vec\\pi=\\vec\\pi$，它就是平稳分布。所有分布最后都挤到这里，所以它**只有一个**；它在三角形内部，所以**每个分量都是正的**。拖动{x|金点}换个起点，它也走到同一处。',
          ]);
          W.keybox(text, {
            title: '佩龙定理（1907）', tex: 'A\\text{ 的每个数都是正的}\\;\\Longrightarrow\\;\\begin{cases}\\ck{\\lambda_1}>0\\text{，只有一个，其余 }|\\lambda_i|<\\ck{\\lambda_1}\\\\[2pt]\\ck{\\vec v_1}\\text{ 可以取得每个分量都是正的}\\end{cases}',
            note: '转移矩阵的 $\\lambda_1=1$，$\\vec v_1$ 就是平稳分布 $\\vec\\pi$。三角形每乘一次就缩小一些，面积恰好乘上 $|\\det P|$。',
          });
          U.paras(text, [
            '**终极问题**：PageRank 要的正是这样一个 $\\vec\\pi$。几十亿个网页，"三角形"变成了几十亿维的，道理一样：只要矩阵的每个数都是正的，排名就唯一、全正，而且从哪里出发、一遍遍乘下去，都会走到它。',
            '可是链接矩阵里几乎全是 0。把一个紫点拖到三角形的边上、甚至顶点上，看看会怎样——后面两幕专门讲 0 带来的麻烦。',
          ]);

          const DEFC = [[0.8, 0.15, 0.05], [0.04, 0.8, 0.16], [0.25, 0.03, 0.72]];
          const okB = b => Array.isArray(b) && b.length === 3 && b.every(v => isFinite(v) && v >= 0) && Math.abs(sum(b) - 1) < 1e-6;
          let cols = Array.isArray(ctx.state.cols) && ctx.state.cols.length === 3 && ctx.state.cols.every(okB) ? ctx.state.cols.map(b => b.slice()) : DEFC.map(b => b.slice());
          let x0 = okB(ctx.state.x0) ? ctx.state.x0.slice() : [0.5, 0.03, 0.47];
          let k = 2;
          const P = () => T(cols);
          /** P 的各次幂，以及 π（若一遍遍乘下去收敛） */
          let pw = [], pi = null, orbit = [];
          function calc() {
            const M = P();
            pw = [LA.eye(3)];
            for (let j = 1; j <= 10; j++) pw.push(LA.mul(M, pw[j - 1]));
            orbit = iterate(M, x0, 10);
            let x = [0.6, 0.3, 0.1], prev = x;   // 不从均匀分布出发：它恰好是轮换矩阵的不动点
            for (let j = 0; j < 600; j++) { prev = x; x = LA.mv(M, x); }
            pi = l1(x, prev) < 1e-9 ? x : null;
          }
          calc();
          const F = W.figure(fig, { title: '所有分布组成的三角形', legend: [['violet', '$P^k$ 送出的三角形'], ['gold', '$P^k\\vec x_0$'], ['blue', '$\\vec\\pi$']] });
          const p = new Plot(F.body, {
            xmin: -1.28, xmax: 1.28, ymin: -0.3, ymax: 1.98, equal: true, height: 360, grid: false, axes: false,
            draw(p) {
              const c = C();
              p.poly(TRI, { fill: Theme.a('ink2', 0.08), color: Theme.a(c.ink2, 0.75), width: 1.4, glow: false });
              const lab = ['全在网页 1', '全在网页 2', '全在网页 3'];
              p.label(lab[0], TRI[0][0], TRI[0][1], { dy: 15, align: 'left', size: 11.5, color: c.ink2 });
              p.label(lab[1], TRI[1][0], TRI[1][1], { dy: 15, align: 'right', size: 11.5, color: c.ink2 });
              p.label(lab[2], TRI[2][0], TRI[2][1], { dy: -1, dx: 12, align: 'left', size: 11.5, color: c.ink2 });
              for (let j = 1; j <= k; j++) {
                const V = [0, 1, 2].map(q => toXY([pw[j][0][q], pw[j][1][q], pw[j][2][q]]));
                const al = j === 1 ? 1 : Math.pow(0.8, j - 1);
                p.poly(V, { fill: Theme.a('violet', 0.12), color: c.violet, width: j === 1 ? 1.8 : 1.3, alpha: al, glow: j === 1 });
              }
              const O = orbit.slice(0, k + 1).map(toXY);
              if (O.length > 1) p.path(O, { color: c.gold, width: 1.3, alpha: 0.6, dash: [4, 4] });
              O.forEach((q, j) => { if (j) p.dot(q[0], q[1], { color: c.gold, r: j === O.length - 1 ? 4.5 : 3, alpha: 0.9 }); });
              if (pi) { const q = toXY(pi); p.dot(q[0], q[1], { color: c.blue, r: 5.5, halo: true }); }
              const z = toXY(x0);
              p.label('x₀', z[0], z[1], { dx: 10, dy: -12, size: 12.5, color: c.gold, bg: true });
            },
          });
          const snapB = (X, Y) => {
            let b = projBary(toBary(X, Y));
            for (let q = 0; q < 3; q++) if (b[q] > 0.955) { b = [0, 0, 0]; b[q] = 1; return b; }
            b = b.map(v => (v < 0.02 ? 0 : v));
            const s = sum(b); return b.map(v => v / s);
          };
          [0, 1, 2].forEach(j => p.handle({
            get: () => toXY(cols[j]), color: 'violet', label: String(j + 1), r: 6.5,
            set: (X, Y) => { cols[j] = snapB(X, Y); calc(); upd(); },
            onEnd: () => { ctx.state.cols = cols.map(b => b.slice()); ctx.save(); },
          }));
          p.handle({ get: () => toXY(x0), color: 'gold', r: 6, set: (X, Y) => { x0 = projBary(toBary(X, Y)); calc(); upd(); }, onEnd: () => { ctx.state.x0 = x0.slice(); ctx.save(); } });
          const sl = W.slider({ label: '乘几次 $k$', min: 0, max: 10, step: 1, value: k, fmt: v => String(v), onInput: v => { k = v; upd(); } });
          const rst = W.btn('还原', () => { cols = DEFC.map(b => b.slice()); x0 = [0.5, 0.03, 0.47]; ctx.state.cols = null; ctx.state.x0 = null; ctx.save(); calc(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(sl, rst);
          const ro = W.readouts(fig);
          ro.classList.add('pf-ro');
          const rP = W.readout('$P$（三列 = 三个紫点）', { parent: ro });
          const rm = W.readout('$P$ 最小的数', { parent: ro });
          const ra = W.readout('$P^k$ 三角形的面积', { parent: ro, color: 'violet' });
          const rpi = W.readout('$\\vec\\pi$', { parent: ro, color: 'blue' });
          function upd() {
            const M = P(), mn = Math.min(...M.flat()), dt = Math.abs(LA.det(M));
            rP.set(U.tex(LA.texMat(M, { dec: 2 })));
            rm.set(f2(mn));
            ra.set(k ? (dt ** k < 1e-4 ? '< 0.0001' : f3(dt ** k)) + ' 倍' : '1 倍');
            rpi.set(pi ? '(' + pi.map(f2).join(', ') + ')' : '乘不过去');
            if (mn > 0) F.setCaption(k ? '每个数都是正的：$P^' + k + '$ 送出的三角形落在上一个里面，越缩越小。' : '拖动滑块，让 $P$ 一次次作用在整个三角形上。');
            else if (dt > 0.999) F.setCaption('三个紫点都在顶点上：$P$ 只是把三页的概率**整团地换个位置**，三角形一点也不缩——乘下去停不下来。');
            else F.setCaption('有一个紫点落在了边上，$P$ 里有了 0：三角形碰到了边。这回还缩得成一点吗？看 $\\vec\\pi$ 的读数——下一幕专门讲 0。');
            if (k >= 5 && mn > 0) ctx.award('b7-pf');
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：三种出毛病的网络 ================= */
      {
        id: 'traps', kind: 'lesson', title: '三种出毛病的网络',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '佩龙定理要求矩阵的每个数都是正的。可真实的链接矩阵几乎全是 0——一个网页只链接寥寥几个别的网页，几十亿列里每一列只有几个数不是 0。**0 多了，会出什么问题？**' });
          U.paras(text, [
            '右图是三个小网络，各有一种毛病。圆的大小是"在这一页的概率"；下面的条带一列是一步，越亮概率越大。拖动步数 $k$，看概率怎样流动。',
            '**分成两块**：左边三页只链接彼此，右边三页也是。从 A 出发，概率永远困在左边；从 D 出发，永远困在右边。两个起点走到两个不同的终点——平稳分布不止一个，特征值 1 出现了两次。',
            '**来回跳**：网页分成两组，链接只从一组指向另一组。概率整团地跳过去、跳回来，永远停不下（特征值 $-1$）。平稳分布其实存在、而且只有一个，可是一遍遍乘下去，永远走不到它。',
            '**死胡同**：D 没有任何出链。流到 D 的概率无处可去，凭空消失；乘下去，总概率漏到 0，最大的特征值也小于 1。',
            '三种毛病都出在 0 上。1912 年，弗罗贝尼乌斯找到了不要求"每个数都是正的"的条件：',
          ]);
          W.keybox(text, {
            title: '弗罗贝尼乌斯定理（1912）', tex: 'A\\ge0\\text{，且强连通（不可约）}\\;\\Longrightarrow\\;\\ck{\\vec\\pi}\\text{ 唯一，每个分量都是正的}',
            note: '**强连通**：沿着链接，从任何一页都能走到任何一页。"分成两块""死胡同"都不是强连通的。"来回跳"是强连通的，所以平稳分布唯一；但它有周期，一遍遍乘下去不收敛。',
          });
          U.paras(text, [
            '真实的网络三样都有：数不清的死胡同（PDF 文件、图片、还没写链接的新网页……），也有进去就出不来的小圈子。下一幕看佩奇与布林怎样一招全治。',
          ]);

          const K = 24, IDS = ['split', 'period', 'dead'];
          let cs = IDS.includes(ctx.state.cs) ? ctx.state.cs : 'split';
          let st = 'A', k = 6;
          const visited = new Set(ctx.state.visited || []);
          visited.add(cs);
          let xs = [], ev = [];
          function calc() {
            const N = NET[cs], n = N.names.length;
            const x0 = st === 'A' ? unit(n, 0) : st === 'D' ? unit(n, 3) : uniform(n);
            xs = iterate(N.M, x0, K);
            ev = eigs(N.M);
          }
          calc();
          const F = W.figure(fig, { title: '概率怎样流动', legend: [['gold', '第 $k$ 步的概率'], ['accent', '当前这一步']] });
          const pn = new Plot(F.body, {
            xmin: -3.3, xmax: 3.3, ymin: -1.55, ymax: 1.55, equal: true, height: 236, grid: false, axes: false,
            draw(p) {
              const c = C(), N = NET[cs], x = xs[k];
              if (cs === 'split') {
                p.seg(0, -1.6, 0, 1.6, { color: c.ink2, width: 1, dash: [5, 5], alpha: 0.5 });
                p.label('两块之间没有链接', 0, 1.32, { align: 'center', size: 11, color: c.muted, bg: true });
              }
              if (cs === 'period') {
                p.label('第一组', -1.7, 0, { align: 'center', size: 11.5, color: c.muted });
                p.label('第二组', 1.7, 0, { align: 'center', size: 11.5, color: c.muted });
              }
              drawNet(p, N, x, { color: 'gold', r0: 10, r1: 20, sub: i => f2(x[i]) });
              if (cs === 'dead') { const q = N.pos[3]; p.label('死胡同：没有出链', q[0], q[1], { dy: -38, align: 'center', size: 11.5, color: c.accent, bg: true }); }
            },
          });
          const ps = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 128, grid: false, axes: false,
            draw(p) {
              const c = C(), N = NET[cs], n = N.names.length;
              const L0 = 24, R0 = 8, T0 = 6, B0 = 17;
              const cw = (p.W - L0 - R0) / (K + 1), ch = (p.H - T0 - B0) / n;
              p.px(g => {
                for (let j = 0; j <= K; j++) for (let i = 0; i < n; i++) {
                  const v = xs[j][i];
                  g.fillStyle = v > 1e-6 ? Theme.a('gold', 0.1 + 0.85 * Math.sqrt(Math.min(1, v))) : Theme.a(c.ink2, 0.06);
                  g.fillRect(L0 + j * cw + 0.6, T0 + i * ch + 0.6, cw - 1.2, ch - 1.2);
                }
                g.strokeStyle = c.accent; g.lineWidth = 2;
                g.strokeRect(L0 + k * cw, T0, cw, n * ch);
              });
              N.names.forEach((nm, i) => p.labelPx(nm, L0 - 7, T0 + (i + 0.5) * ch, { align: 'right', size: 10.5, color: c.ink2 }));
              [0, 6, 12, 18, 24].forEach(j => p.labelPx(String(j), L0 + (j + 0.5) * cw, p.H - 7, { align: 'center', size: 10, num: true, color: c.muted }));
            },
          });
          const segC = W.seg([{ label: '分成两块', value: 'split' }, { label: '来回跳', value: 'period' }, { label: '死胡同', value: 'dead' }], {
            value: cs, onChange: v => { cs = v; visited.add(v); ctx.state.cs = v; ctx.state.visited = [...visited]; ctx.save(); calc(); upd(); },
          });
          const segS = W.seg([{ label: '从 A 出发', value: 'A' }, { label: '从 D 出发', value: 'D' }, { label: '均匀', value: 'U' }], { value: st, onChange: v => { st = v; calc(); upd(); } });
          const sl = W.slider({ label: '步数 $k$', min: 0, max: K, step: 1, value: k, fmt: v => String(v), onInput: v => { k = v; upd(); } });
          F.controls.append(segC, segS, sl);
          const ro = W.readouts(fig);
          const rS = W.readout('总概率 $\\sum x_i$', { parent: ro, color: 'gold' });
          const rE = W.readout('模最大的两个特征值', { parent: ro, color: 'blue' });
          const rC = W.readout('结论', { parent: ro });
          const CAP = {
            split: '从 A 出发，概率只在 A、B、C 之间流；从 D 出发，只在 D、E、F 之间流。两个终点都是平稳分布——排名说不清了。',
            period: '概率整团地在两组之间跳：条带像棋盘一样明暗交替，永远不稳定下来。',
            dead: '每走到 D 一次，就有一部分概率消失。条带越来越暗：一遍遍乘下去，什么都不剩。',
          };
          const CON = { split: '平稳分布不止一个', period: '唯一，但乘不过去', dead: '概率漏光' };
          function upd() {
            rS.set(f3(sum(xs[k])));
            rE.set(ev.slice(0, 2).map(z => eigStr(z)).join('，'));
            rC.set(CON[cs]);
            F.setCaption(CAP[cs]);
            if (visited.size >= 3) ctx.award('b7-irr');
            pn.request(); ps.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：随便跳一下 ================= */
      {
        id: 'damping', kind: 'lesson', title: '随便跳一下',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '三种毛病，网上全都有，而且多得数不清。总不能一个个去改别人的链接。**有没有一个办法，一次把三种毛病都治好？**' });
          U.paras(text, [
            '佩奇与布林想象一位"随机冲浪者"：在每一页，他以概率 $d$ 点开这页上的一个链接（随便挑一个）；以概率 $1-d$ 厌倦了，在地址栏里随便敲一个网址——$n$ 个网页每个都一样可能。走进死胡同时没有链接可点，他就总是随便跳。',
            '写成矩阵（死胡同那一列先换成每格 $\\tfrac1n$）：$$G=d\\,M+\\frac{1-d}{n}\\,\\mathbf 1\\mathbf 1^{\\mathsf T},$$$\\mathbf 1\\mathbf 1^{\\mathsf T}$ 是每格都是 1 的矩阵。$G$ 的每个数至少是 $\\frac{1-d}{n}$——**全是正的**，佩龙定理成立。',
            '右上图换着看三种毛病：加上"随便跳"，每个网络都有了唯一、全正的排名（{k|蓝色}圆的大小），而且从哪里出发都会走到它。',
            '还有一笔额外的好处：误差每乘一次，至少缩小到原来的 $d$ 倍——$G$ 的第二大特征值满足 $|\\lambda_2|\\le d$（2003 年哈维利瓦拉与卡姆瓦尔给出了证明；网络分成好几块时恰好取等号）。',
          ]);
          W.keybox(text, {
            title: '阻尼', tex: 'G=d\\,M+\\tfrac{1-d}{n}\\mathbf 1\\mathbf 1^{\\mathsf T}>0,\\qquad|\\lambda_2(G)|\\le d',
            note: '布林与佩奇的论文把 $d$ 叫作"阻尼系数"（damping factor），可以取 0 到 1 之间的数。',
          });
          U.paras(text, [
            '**终极问题**：$d$ 该取多少？右下图是两难。$d$ 越小，收敛越快；可 $d=0$ 时冲浪者只会乱跳，每页都是 $\\tfrac1n$，链接白给了。$d$ 越接近 1，越忠于链接；可要乘的轮数急剧增加（真实网络有无数出不去的小圈子，$|\\lambda_2|$ 几乎就等于 $d$），排名对链接的小改动也越敏感。',
            '1998 年，布林与佩奇在介绍 Google 的论文里写道，他们"通常取 $d=0.85$"。他们与莫特瓦尼、维诺格拉德同期的技术报告说：在 3.22 亿条链接上，幂迭代大约 52 轮就算到了够用的精度。',
          ]);

          const IDS = ['split', 'period', 'dead', 'web'];
          let cs = IDS.includes(ctx.state.cs) ? ctx.state.cs : 'web', d = 0.85, moved = 0;
          let G = null, pi = null, rounds = 0, l2 = 0;
          function calc() {
            const N = NET[cs], n = N.names.length;
            G = googleM(N.M, d); pi = LA.stationary(G);
            rounds = roundsTo(G, unit(n, 0), pi);
            l2 = mods(G)[1] || 0;
          }
          calc();
          const kWorst = dd => (dd <= 1e-9 ? 1 : Math.ceil(Math.log(1e-4) / Math.log(dd)));
          const DS = [];
          for (let i = 0; i <= 99; i++) { const dd = i / 100; const q = LA.stationary(googleM(NET.web.M, dd)); DS.push([dd, Math.max(...q) / Math.min(...q)]); }
          const ratioAt = dd => { const q = LA.stationary(googleM(NET.web.M, dd)); return Math.max(...q) / Math.min(...q); };

          const F1 = W.figure(fig, { title: '加上"随便跳"之后的排名', legend: [['blue', '排名 $\\vec\\pi$']] });
          const p1 = new Plot(F1.body, {
            xmin: -3.3, xmax: 3.3, ymin: -1.6, ymax: 1.55, equal: true, height: 250, grid: false, axes: false,
            draw(p) {
              const c = C(), N = NET[cs], mx = Math.max(...pi);
              drawNet(p, N, pi, { color: 'blue', r0: 9, r1: 19, max: Math.max(0.35, mx), sub: i => f3(pi[i]), edgeAlpha: 0.32 + 0.4 * d });
              if (cs === 'split') p.seg(0, -1.6, 0, 1.6, { color: c.ink2, width: 1, dash: [5, 5], alpha: 0.4 });
              if (cs === 'dead') { const q = N.pos[3]; p.label('死胡同：总是随便跳', q[0], q[1], { dy: -38, align: 'center', size: 11, color: c.muted, bg: true }); }
            },
          });
          const segC = W.seg([{ label: '分成两块', value: 'split' }, { label: '来回跳', value: 'period' }, { label: '死胡同', value: 'dead' }, { label: '示意网络', value: 'web' }], {
            value: cs, onChange: v => { cs = v; moved++; ctx.state.cs = v; ctx.save(); calc(); upd(); },
          });
          const sl = W.slider({ label: '阻尼 $d$', min: 0, max: 0.99, step: 0.01, value: d, color: 'gold', onInput: v => { d = v; calc(); upd(); }, onChange: () => { moved++; upd(); } });
          F1.controls.append(segC, sl);
          const ro1 = W.readouts(fig);
          ro1.classList.add('pf-ro');
          const rm = W.readout('$G$ 最小的数 $\\frac{1-d}{n}$', { parent: ro1 });
          const rl = W.readout('$|\\lambda_2|$（$\\le d$）', { parent: ro1, color: 'accent' });
          const rk = W.readout('误差 $<10^{-4}$ 要乘几轮', { parent: ro1, color: 'gold' });

          const F2 = W.figure(fig, { title: '$d$ 的两难', legend: [['accent', '要乘几轮（最坏情况）'], ['blue', '最高分 ÷ 最低分（示意网络）']] });
          const YT = k0 => 0.58 + 0.42 * Math.log10(Math.max(1, k0)) / 3;
          const YB = r => 0.04 + 0.4 * (r - 1) / 9;
          const p2 = new Plot(F2.body, {
            xmin: -0.17, xmax: 1.05, ymin: -0.12, ymax: 1.04, height: 230, grid: false, axes: false,
            draw(p) {
              const c = C();
              // 上：要乘几轮（对数刻度）
              [1, 10, 100, 1000].forEach(v => {
                const y = YT(v);
                p.seg(0, y, 1, y, { color: c.ink2, width: 1, alpha: 0.12, glow: false });
                p.label(String(v), -0.015, y, { align: 'right', size: 10, num: true, color: c.muted });
              });
              p.label('要乘几轮（对数刻度）', 0.02, YT(560), { align: 'left', size: 10.5, color: c.accent, bg: true });
              const top = [];
              for (let i = 0; i <= 99; i++) { const dd = i / 100; top.push([dd, YT(kWorst(dd))]); }
              p.path(top, { color: c.accent, width: 2.2 });
              // 下：区分度
              [1, 4, 7, 10].forEach(v => {
                const y = YB(v);
                p.seg(0, y, 1, y, { color: c.ink2, width: 1, alpha: 0.12, glow: false });
                p.label(String(v), -0.015, y, { align: 'right', size: 10, num: true, color: c.muted });
              });
              p.label('最高分 ÷ 最低分', 0.02, YB(9.3), { align: 'left', size: 10.5, color: c.blue, bg: true });
              p.path(DS.map(([dd, r]) => [dd, YB(r)]), { color: c.blue, width: 2.2 });
              // 横轴
              p.seg(0, -0.02, 1, -0.02, { color: c.ink2, width: 1, alpha: 0.6, glow: false });
              [0, 0.25, 0.5, 0.75, 1].forEach(v => p.label(String(v), v, -0.02, { dy: 10, align: 'center', size: 10, num: true, color: c.muted }));
              p.label('d', 1.03, -0.02, { dy: -9, align: 'center', size: 13, math: true, color: c.ink2 });
              p.seg(0.85, -0.02, 0.85, 1.0, { color: c.ink2, width: 1, dash: [3, 4], alpha: 0.55 });
              p.label('0.85', 0.85, 1.0, { dy: 4, align: 'center', size: 10.5, color: c.ink2, bg: true });
              p.seg(d, -0.02, d, 1.0, { color: c.gold, width: 1.6, alpha: 0.9 });
              p.dot(d, YT(kWorst(d)), { color: c.accent, r: 4.5 });
              p.dot(d, YB(ratioAt(d)), { color: c.blue, r: 4.5 });
            },
          });
          F2.setCaption('上：误差每轮至多乘 $d$，降到 $10^{-4}$ 要 $\\ln 10^{-4}/\\ln d$ 轮。下：$d$ 越小，各页的分数越挤在一起，链接的信息越少。');
          const ro2 = W.readouts(fig);
          const rw = W.readout('最坏情况要乘几轮', { parent: ro2, color: 'accent' });
          const rr = W.readout('最高分 ÷ 最低分', { parent: ro2, color: 'blue' });
          function upd() {
            const n = NET[cs].names.length;
            rm.set(f3((1 - d) / n));
            rl.set(f3(l2));
            rk.set(isFinite(rounds) ? rounds + ' 轮' : '很多轮');
            rw.set(kWorst(d) + ' 轮');
            rr.set(f2(ratioAt(d)));
            const CAP = {
              split: '两块之间本来没有链接；"随便跳"在它们之间搭了桥，排名唯一。不过 $d$ 接近 1 时，桥很窄，收敛很慢：$|\\lambda_2|$ 恰好等于 $d$。',
              period: '"随便跳"打乱了来回跳的节拍：概率不再整团地跳来跳去，乘下去稳稳收敛。',
              dead: '死胡同的概率不再漏掉，而是随便跳回各页：总概率始终是 1。',
              web: '示意网络：$d=0.85$ 时首页 0.334、百科 0.234……把 $d$ 拉到 0，所有网页一样重要；拉到 0.99，又更忠于链接。',
            };
            F1.setCaption(CAP[cs]);
            if (moved >= 1) ctx.award('b7-damp');
            p1.request(); p2.request();
          }
          upd();
        },
      },

      /* ================= 5 应用：给橄榄球队排名 ================= */
      {
        id: 'football', kind: 'world', tag: '体育', title: '给橄榄球队排名',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '美国大学橄榄球的顶级联赛有一百多支球队，每队一个赛季只打十来场，对手各不相同。一支队全胜，也许只是因为碰上的都是弱队。到底谁最强？',
            '1993 年，数学家基纳（James P. Keener）在《SIAM 评论》上发表了《佩龙—弗罗贝尼乌斯定理与橄榄球队的排名》，思路是：**一支队的实力，取决于它打败的对手有多强。**',
            '写成式子：第 $i$ 队的实力 $\\ck{r_i}$ 正比于 $\\frac1{n_i}\\sum_j a_{ij}\\ck{r_j}$，$n_i$ 是它打了几场，$a_{ij}$ 是它对 $j$ 队的战绩。这里取最简单的"（胜场 + 1）÷（场数 + 2）"：赢一场记 $\\tfrac23$，输一场记 $\\tfrac13$。于是 $A\\ck{\\vec r}=\\ck\\lambda\\ck{\\vec r}$——又是一个特征向量。',
            '$A$ 里有很多 0（没交过手的两队）。可只要赛程是连通的——任意两队之间都能通过一串比赛联系起来——它就是不可约的，弗罗贝尼乌斯定理保证：最大特征值的特征向量唯一、全正。这就是排名。（"+1、+2"让输掉的比赛也给一点分，矩阵才"拆不开"。）',
            '右图是一个示意的小赛季：8 支队，每队 3 场。箭头从输家指向赢家——输家给赢家"投一票"，和网页链接一样。E 队三战全胜，可对手都弱；A 队两胜一负，赢的都是强队。看右边两列名次。',
            '点一条箭头，把那场比赛的胜负翻过来，看排名怎样变。',
            '这里的线性代数：排名是一个非负、不可约矩阵的佩龙向量。基纳的文章里用的是比分，并对比例做了平滑与修正，还讨论了另外几种排名方法；这里只取最简单的胜负（示意）。',
          ]);
          const TM = 'ABCDEFGH'.split('');
          const G0 = [[1, 0], [0, 2], [0, 7], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [4, 7], [5, 6]];   // [赢家, 输家]
          const okG = g => Array.isArray(g) && g.length === G0.length && g.every((e, i) => Array.isArray(e) && e.length === 2 && ((e[0] === G0[i][0] && e[1] === G0[i][1]) || (e[0] === G0[i][1] && e[1] === G0[i][0])));
          let games = okG(ctx.state.games) ? ctx.state.games.map(e => e.slice()) : G0.map(e => e.slice());
          const ORDER = [0, 1, 5, 6, 4, 7, 3, 2];   // 沿椭圆：A B F G E H D C
          const POS = [];
          ORDER.forEach((t, k) => { const a = Math.PI * 0.64 - k * 2 * Math.PI / 8; POS[t] = [-1.5 + 1.65 * Math.cos(a), 0.02 + 1.3 * Math.sin(a)]; });
          let R = null, mids = [], hov = -1;
          function calc() {
            const n = 8, a = zeros(n), w = zeros(n), g = zeros(n), ng = new Array(n).fill(0);
            games.forEach(([wi, li]) => { w[wi][li]++; g[wi][li]++; g[li][wi]++; ng[wi]++; ng[li]++; });
            for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (g[i][j]) a[i][j] = (w[i][j] + 1) / (g[i][j] + 2) / ng[i];
            let x = uniform(n), lam = 0;
            for (let k = 0; k < 500; k++) { const y = LA.mv(a, x); lam = sum(y); x = y.map(q => q / lam); }
            const wins = w.map(r => sum(r)), losses = ng.map((v, i) => v - wins[i]);
            const byR = [...Array(n).keys()].sort((p, q) => x[q] - x[p]);
            const byW = [...Array(n).keys()].sort((p, q) => wins[q] - wins[p] || p - q);
            R = { r: x, lam, wins, losses, byR, byW };
          }
          calc();
          const F = W.figure(fig, { title: '一个示意的小赛季', legend: [['blue', '实力（特征向量）'], ['accent', 'A 队与 E 队']] });
          const hot = i => i === 0 || i === 4;
          const p = new Plot(F.body, {
            xmin: -3.35, xmax: 3.75, ymin: -1.62, ymax: 1.66, equal: true, height: 330, grid: false, axes: false,
            draw(p) {
              const c = C(), mx = Math.max(...R.r);
              const N = { names: TM, pos: POS, edges: games.map(([wi, li]) => [li, wi]) };
              const out = drawNet(p, N, R.r, {
                color: 'blue', r0: 8, r1: 13, max: mx, hl: hot,
                sub: i => R.wins[i] + '–' + R.losses[i],
                edgeOpts: (j, i, k) => (k === hov ? { color: c.gold, alpha: 1, width: 2.4 } : { alpha: 0.6 }),
              });
              mids = out.mids;
              // 右边：两列名次
              const XW = 1.45, XR = 3.05, Y0 = 1.2, DY = 0.36;
              p.label('按胜场', XW, 1.55, { align: 'center', size: 11.5, color: c.ink2 });
              p.label('按实力', XR, 1.55, { align: 'center', size: 11.5, color: c.blue });
              const yw = [], yr = [];
              R.byW.forEach((t, k) => { yw[t] = Y0 - k * DY; });
              R.byR.forEach((t, k) => { yr[t] = Y0 - k * DY; });
              TM.forEach((nm, t) => {
                const h = hot(t);
                p.seg(XW + 0.42, yw[t], XR - 0.42, yr[t], { color: h ? c.accent : c.ink2, width: h ? 2 : 1, alpha: h ? 0.9 : 0.35, glow: false });
                p.label(nm + '  ' + R.wins[t] + '–' + R.losses[t], XW, yw[t], { align: 'center', size: 11.5, mono: true, color: h ? c.accent : c.ink, bg: true });
                p.label(nm + '  ' + f3(R.r[t]), XR, yr[t], { align: 'center', size: 11.5, mono: true, color: h ? c.accent : c.blue, bg: true });
              });
            },
          });
          const nearest = (x, y) => {
            const px = p.X(x), py = p.Y(y);
            let best = -1, bd = 16;
            mids.forEach(({ m, k }) => { if (!m) return; const dd = Math.hypot(m[0] - px, m[1] - py); if (dd < bd) { bd = dd; best = k; } });
            return best;
          };
          p.pointer({
            down: (x, y) => { const k = nearest(x, y); if (k < 0) return; games[k] = [games[k][1], games[k][0]]; ctx.state.games = games.map(e => e.slice()); ctx.save(); calc(); upd(); },
            move: (x, y) => { const k = nearest(x, y); if (k !== hov) { hov = k; p.request(); } },
            leave: () => { if (hov >= 0) { hov = -1; p.request(); } },
          });
          const rst = W.btn('还原赛果', () => { games = G0.map(e => e.slice()); ctx.state.games = null; ctx.save(); calc(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(rst);
          F.setCaption('箭头从输家指向赢家；圆越大，实力越强。点一条箭头，翻转那场比赛的胜负。');
          const ro = W.readouts(fig);
          const rA = W.readout('A 队', { parent: ro, color: 'accent' });
          const rE = W.readout('E 队', { parent: ro, color: 'accent' });
          const rl = W.readout('实力第一', { parent: ro, color: 'blue' });
          function upd() {
            const rk = t => R.byR.indexOf(t) + 1;
            rA.set(R.wins[0] + '–' + R.losses[0] + ' · 实力第 ' + rk(0));
            rE.set(R.wins[4] + '–' + R.losses[4] + ' · 实力第 ' + rk(4));
            const t0 = R.byR[0];
            rl.set(TM[t0] + ' 队 · ' + R.wins[t0] + '–' + R.losses[t0]);
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 应用：美第奇家族的联姻网络 ================= */
      {
        id: 'medici', kind: 'world', tag: '社会学', title: '美第奇家族的联姻网络',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '"认识重要的人，你才重要。"1972 年，社会学家博纳西奇（Phillip Bonacich）把这句话写成了数学：每个人的分数，正比于他所有熟人的分数之和。',
            '用邻接矩阵 $A$（两人有联系记 1，否则记 0）：$\\ck\\lambda\\,\\ck{c_i}=\\sum_j a_{ij}\\ck{c_j}$，也就是 $A\\ck{\\vec c}=\\ck\\lambda\\ck{\\vec c}$。取最大特征值的特征向量，叫作**特征向量中心性**。网络连通时，佩龙—弗罗贝尼乌斯定理保证它唯一、全正。',
            '1993 年，社会学家帕吉特与安塞尔（John Padgett、Christopher Ansell）重建了 15 世纪初佛罗伦萨精英家族之间的联姻、生意与庇护网络，解释美第奇家族怎样崛起：1434 年，科西莫·德·美第奇结束流放回到佛罗伦萨，从此美第奇主导了这座城市的政治。',
            '右图是社会网络研究里常用的一份小数据：16 个家族之间的联姻（取自帕吉特整理的史料，由布雷格与帕蒂森 1986 年选出；普奇家族在这份数据里没有联姻，图里略去）。圆的大小是中心性。',
            '美第奇的联姻对象最多（6 家），中心性也最高。和它联姻的 6 家之间，只有里多尔菲与托尔纳博尼一对彼此联姻——许多家族要靠美第奇才连得起来。',
            '点一个家族，把它从网络里拿掉。拿掉美第奇试试：网络断成几块，阿恰约利、帕齐、萨尔维亚蒂三家的中心性一下子变成 0——网络不再连通，矩阵"拆得开"了，特征向量也就不再全正。',
            '这里的线性代数：中心性是邻接矩阵的佩龙向量。PageRank 可以看成它的"有方向、带阻尼"的版本。',
          ]);
          const FAM = [['阿恰约利', 2.01, -0.46], ['阿尔比齐', 0.59, -1.05], ['巴尔巴多里', 0.76, 1.35], ['比斯凯里', -1.16, 0.3], ['卡斯泰拉尼', -0.28, 1.75],
            ['吉诺里', 0.85, -2.03], ['瓜达尼', -0.54, -0.73], ['兰贝尔泰斯基', -1.26, -1.45], ['美第奇', 1.17, 0.15], ['帕齐', 3.14, 1.07],
            ['佩鲁齐', -1.22, 1.35], ['里多尔菲', 0.29, 0.53], ['萨尔维亚蒂', 2.26, 0.69], ['斯特罗齐', -0.58, 0.96], ['托尔纳博尼', 0.28, -0.28]];
          const ED = [[0, 8], [4, 10], [4, 13], [4, 2], [8, 2], [8, 11], [8, 14], [8, 1], [8, 12], [12, 9], [10, 13], [10, 3], [13, 11], [13, 3], [11, 14], [14, 6], [1, 5], [1, 6], [3, 6], [6, 7]];
          const n = FAM.length, MED = 8;
          const N = { names: FAM.map(f => f[0]), pos: FAM.map(f => [f[1], f[2]]), edges: ED };
          const removed = new Set((ctx.state.removed || []).filter(i => Number.isInteger(i) && i >= 0 && i < n));
          let by = 'c', cen = [], deg = [], lam = 0, comps = 1;
          function calc() {
            const A = zeros(n);
            ED.forEach(([a, b]) => { if (removed.has(a) || removed.has(b)) return; A[a][b] = A[b][a] = 1; });
            deg = A.map(r => sum(r));
            const S = LA.eigSym(A);
            let v = S.vectors.map(r => r[0]);
            if (sum(v) < 0) v = v.map(q => -q);
            cen = v.map((q, i) => (removed.has(i) || Math.abs(q) < 1e-7 ? 0 : Math.max(0, q)));
            lam = S.values[0];
            // 连通块
            const seen = new Set(); comps = 0;
            for (let s = 0; s < n; s++) {
              if (removed.has(s) || seen.has(s)) continue;
              comps++; const st = [s]; seen.add(s);
              while (st.length) { const u = st.pop(); for (let w = 0; w < n; w++) if (A[u][w] && !seen.has(w)) { seen.add(w); st.push(w); } }
            }
          }
          calc();
          const F = W.figure(fig, { title: '佛罗伦萨 16 个家族的联姻（15 世纪初）', legend: [['blue', '中心性'], ['accent', '美第奇']] });
          const p = new Plot(F.body, {
            xmin: -1.95, xmax: 3.75, ymin: -2.4, ymax: 2.32, equal: true, height: 380, grid: false, axes: false,
            draw(p) {
              const vals = by === 'c' ? cen : deg.map(q => q / 6 * 0.43);
              drawNet(p, N, vals, {
                color: 'blue', r0: 5, r1: 15, max: 0.43, label: 'out', fs: 11,
                lab: i => [0, -(5 + 15 * Math.sqrt(U.clamp(vals[i] / 0.43, 0, 1.6))) - 10, 'center'],
                dim: i => removed.has(i), hl: i => i === MED && !removed.has(i),
                edgeOpts: () => ({ head: 0, alpha: 0.5, width: 1.4 }),
              });
            },
          });
          p.pointer({
            down: (x, y) => {
              const px = p.X(x), py = p.Y(y);
              let best = -1, bd = 22;
              N.pos.forEach((q, i) => { const dd = Math.hypot(p.X(q[0]) - px, p.Y(q[1]) - py); if (dd < bd) { bd = dd; best = i; } });
              if (best < 0) return;
              if (removed.has(best)) removed.delete(best); else removed.add(best);
              ctx.state.removed = [...removed]; ctx.save();
              calc(); upd();
            },
          });
          const seg = W.seg([{ label: '圆的大小：中心性', value: 'c' }, { label: '联姻数', value: 'd' }], { value: by, onChange: v => { by = v; upd(); } });
          const rst = W.btn('全部放回', () => { removed.clear(); ctx.state.removed = []; ctx.save(); calc(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(seg, rst);
          const ro = W.readouts(fig);
          const rM = W.readout('美第奇的中心性', { parent: ro, color: 'accent' });
          const rZ = W.readout('中心性为 0 的家族', { parent: ro, color: 'blue' });
          const rC = W.readout('网络分成几块', { parent: ro });
          const rL = W.readout('最大特征值 $\\lambda$', { parent: ro, color: 'blue' });
          function upd() {
            const order = [...Array(n).keys()].filter(i => !removed.has(i)).sort((a, b) => cen[b] - cen[a]);
            rM.set(removed.has(MED) ? '已拿掉' : f3(cen[MED]) + ' · 第 ' + (order.indexOf(MED) + 1));
            const z = order.filter(i => cen[i] === 0);
            rZ.set(z.length ? z.length + ' 家' : '没有');
            rC.set(comps + ' 块');
            rL.set(f3(lam));
            if (removed.has(MED)) F.setCaption('拿掉美第奇，网络断成 ' + comps + ' 块。主块之外的家族中心性都成了 0：网络不连通，"全正"就保不住了。');
            else if (removed.size) F.setCaption('拿掉了 ' + removed.size + ' 家。再点一次可以放回去。');
            else F.setCaption('数据：帕吉特整理的佛罗伦萨史料（布雷格与帕蒂森 1986 年选出的 16 家，普奇家族没有联姻，略去）。点一个家族把它拿掉。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用：经济有没有生产力 ================= */
      {
        id: 'hawkins', kind: 'world', tag: '经济学', title: '经济有没有生产力',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '卷一第七章的投入产出模型：各行业的总产出 $\\cx{\\vec x}$ 要满足最终需求 $\\cb{\\vec d}$，而生产本身又要消耗各行业的产品（消耗矩阵 $A$）：$$\\cx{\\vec x}=\\cb{\\vec d}+A\\cb{\\vec d}+A^2\\cb{\\vec d}+\\cdots=(I-A)^{-1}\\cb{\\vec d}.$$每一项是一圈连锁反应。',
            '可这串和不一定加得完。要是每生产 1 元，就要消耗 1 元以上的东西，连锁反应一圈比一圈大——经济"入不敷出"，产出再多也填不满需求。',
            '$A$ 的每个数都不是负的。由佩龙—弗罗贝尼乌斯定理，它有一个最大的特征值 $\\ck\\rho$（正数），特征向量全正。一圈圈下去，$A^k\\vec d$ 大约每圈乘上 $\\ck\\rho$：$\\rho<1$ 时越来越薄、加得完；$\\rho\\ge1$ 时加不完。',
            '1949 年，霍金斯与西蒙（David Hawkins、Herbert Simon；西蒙后来获得 1978 年诺贝尔经济学奖）在《计量经济学》上给出了一个只用行列式就能检验的条件：**$I-A$ 左上角的 $1\\times1$、$2\\times2$、……直到整个矩阵的行列式全是正的。**它和 $\\rho<1$ 是一回事；这时 $(I-A)^{-1}$ 的每个数都不是负的（这里 $A$ 全正，它甚至每个数都是正的）：任何一种需求，都能用正的产出满足。',
            '右图是卷一那个三行业的小经济（示意数据），把消耗系数整体放大 $s$ 倍。金色一层是一圈连锁反应。把 $s$ 慢慢推大：各层越来越厚；$\\rho$ 越过 1 时，霍金斯—西蒙的行列式变负，$(I-sA)^{-1}$ 出现负数——总产出没有意义了。',
            '还有一个细节：一圈圈下去，三个行业的比例越来越接近 $A$ 的佩龙向量（读数），和最终需求是多少无关——又是"乘了以后方向不变"。',
          ]);
          const SEC = ['农业', '制造', '服务'];
          const A0 = [[0.15, 0.10, 0.03], [0.20, 0.35, 0.12], [0.10, 0.18, 0.20]];
          const D0 = [30, 60, 80], NR = 8;
          let s = U.clamp(+ctx.state.s || 1, 0.5, 2.4);
          let A, rho, v1, rounds, x, inv, ok, minors, partial;
          function calc() {
            A = LA.scale(A0, s);
            rho = eigs(A)[0][0];
            const v = LA.eigvec(A, rho) || [1, 1, 1], sv = sum(v.map(Math.abs));
            v1 = v.map(q => Math.abs(q) / sv);
            rounds = []; let r = D0.slice();
            for (let k = 0; k < NR; k++) { rounds.push(r); r = LA.mv(A, r); }
            partial = [0, 1, 2].map(i => sum(rounds.map(q => q[i])));
            const IA = LA.sub(LA.eye(3), A);
            minors = [IA[0][0], IA[0][0] * IA[1][1] - IA[0][1] * IA[1][0], LA.det(IA)];
            ok = rho < 1 - 1e-9;
            inv = Math.abs(minors[2]) > 1e-9 ? LA.inv(IA) : null;
            x = ok ? LA.mv(inv, D0) : null;
          }
          calc();
          const niceUp = v => { const st = U.niceStep(v / 4); return Math.ceil(v / st) * st; };
          const GOLD = [0.86, 0.7, 0.58, 0.48, 0.4, 0.34, 0.29];
          const F = W.figure(fig, { title: '一圈圈的连锁反应（示意）', legend: [['violet', '最终需求 $\\vec d$'], ['gold', '连锁反应'], ['blue', '$\\rho$']] });
          const p = new Plot(F.body, {
            xmin: -0.5, xmax: 3.1, ymin: 0, ymax: 1, height: 330, grid: false, axes: false,
            draw(p) {
              const c = C();
              const top = ok ? Math.max(...x) : Math.max(...partial);
              const YM = U.clamp(niceUp(top * 1.06), 200, 1600);
              const Y = v => 0.06 + 0.86 * v / YM;
              const st = U.niceStep(YM / 4);
              for (let y = 0; y <= YM + 1e-9; y += st) {
                p.seg(-0.05, Y(y), 3.0, Y(y), { color: c.ink2, width: 1, alpha: y ? 0.12 : 0.5, glow: false });
                p.label(U.fmt(y, 0), -0.08, Y(y), { align: 'right', size: 10.5, num: true, color: c.muted });
              }
              for (let i = 0; i < 3; i++) {
                const x0 = i + 0.25, w = 0.5;
                let base = 0;
                rounds.forEach((r, k) => {
                  const h = Math.min(r[i], Math.max(0, YM * 1.02 - base));
                  if (h <= 0) return;
                  p.rect(x0, Y(base), w, Y(base + h) - Y(base), { fill: k === 0 ? Theme.a('violet', 0.55) : Theme.a('gold', GOLD[k - 1]), color: Theme.a(c.panel, 0.9), width: 1, glow: false });
                  base += r[i];
                });
                if (ok) {
                  const rest = x[i] - base;
                  if (rest > 0.01 && base < YM) p.rect(x0, Y(base), w, Y(Math.min(x[i], YM * 1.02)) - Y(base), { fill: Theme.a('gold', 0.2), color: Theme.a(c.panel, 0.9), width: 1, glow: false });
                  const yt = Math.min(x[i], YM * 1.02);
                  p.seg(x0 - 0.04, Y(yt), x0 + w + 0.04, Y(yt), { color: c.gold, width: 2.2 });
                  p.label((x[i] > YM ? '↑ ' : '') + U.fmt(x[i], 0), x0 + w / 2, Y(yt), { dy: -11, align: 'center', size: 12, mono: true, color: c.gold, bg: true });
                } else {
                  p.label('加不完 ↑', x0 + w / 2, Y(Math.min(base, YM)), { dy: -11, align: 'center', size: 12, color: c.accent, bg: true });
                }
                p.label(SEC[i], x0 + w / 2, Y(0), { dy: 14, align: 'center', size: 13, color: c.ink2 });
              }
              p.texPx('rho', '\\rho(sA)=' + f3(rho), p.W - 12, 10, { ax: 1, ay: 0, size: 14, color: rho < 1 ? 'blue' : 'accent', bg: true });
            },
          });
          const sl = W.slider({ label: '消耗系数放大 $s$ 倍', min: 0.5, max: 2.4, step: 0.01, value: s, onInput: v => { s = v; calc(); upd(); }, onChange: () => { ctx.state.s = s; ctx.save(); } });
          const rst = W.btn('还原', () => { s = 1; sl.value = 1; ctx.state.s = 1; ctx.save(); calc(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(sl, rst);
          const ro = W.readouts(fig);
          ro.classList.add('pf-ro');
          const rr = W.readout('最大特征值 $\\rho$', { parent: ro, color: 'blue' });
          const rm = W.readout('霍金斯—西蒙的三个行列式', { parent: ro });
          const ri = W.readout('$(I-sA)^{-1}$', { parent: ro });
          const rv = W.readout('佩龙向量（三行业比例）', { parent: ro, color: 'blue' });
          function upd() {
            rr.set(f3(rho));
            rm.set(minors.map(q => (q > 0 ? f3(q) : '<span class="m-t">' + f3(q) + '</span>')).join('，'));
            ri.set(!inv ? '不存在' : inv.flat().every(q => q > 0) ? '每个数都是正的' : '<span class="m-t">出现负数</span>');
            rv.set('(' + v1.map(f2).join(', ') + ')');
            F.setCaption(ok ? '单位：亿元（示意）。紫色是最终需求本身，金色一层层是连锁反应，最上面淡金色是第 ' + NR + ' 圈以后剩下的全部。'
              : '$\\rho\\ge1$：连锁反应一圈比一圈厚，永远加不完——这个经济没有生产力。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 应用：给期刊排名 ================= */
      {
        id: 'eigenfactor', kind: 'world', tag: '科学计量', title: '给期刊排名',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '怎样给学术期刊排名？最常用的"影响因子"数的是文章平均被引用几次——每次引用都算一票，不管来自哪里。',
            '2007 年，华盛顿大学的生物学家伯格斯特龙（Carl Bergstrom）介绍了 **Eigenfactor**（"特征因子"）：想象一位读者在图书馆里随手翻开一篇文章，再顺着它的参考文献随便挑一篇读下去……被重要期刊引用的期刊，他会更常读到。他在各期刊停留的时间比例，就是期刊的分数。',
            '和 PageRank 一样，这位读者偶尔也会"随便跳"到任意一份期刊（通常也取 0.85 的概率顺着引用走）。Eigenfactor 的方法说明里写明：这一步是为了让矩阵既不可约、又不周期，由佩龙—弗罗贝尼乌斯定理保证排名唯一。',
            '还有一条规矩：**期刊引用自己的文章不算数**——否则一份期刊只要多引自己，就能抬高分数。统计的是最近 5 年的文章。',
            '右图是 5 份期刊（示意数据；为了简单，随便跳时每份期刊一样可能，真实的算法按各期刊的文章数分配）。箭头越粗，引用越多。按被引次数，丙比丁多；可丁的引用大多来自分量最重的甲，随机游走的分数反而更高。',
            '拖动戊的自引次数：被引总数跟着涨，Eigenfactor 纹丝不动。换成"自引也算"，戊就被自己抬了上去。',
            '这里的线性代数：期刊排名是引用矩阵（去掉对角线、每列归一、再加上随便跳）的佩龙向量，和 PageRank 是同一个计算。',
          ]);
          const JN = ['甲', '乙', '丙', '丁', '戊'];
          const CC = [[0, 20, 18, 12, 6], [10, 0, 10, 4, 8], [4, 8, 0, 2, 12], [18, 2, 2, 0, 0], [2, 4, 6, 2, 0]];   // CC[i][j]：期刊 j 引用期刊 i 的次数（示意）
          const JP = [[0, 1.2], [1.45, 0.38], [0.9, -1.1], [-0.9, -1.1], [-1.45, 0.38]];
          const EDG = [];
          for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if (i !== j && CC[i][j] > 0) EDG.push([j, i]);
          let self = U.clamp(Math.round(+ctx.state.self || 40), 0, 80), mode = 'ef';
          let pi = [], raw = [];
          function calc() {
            const Cm = CC.map(r => r.slice());
            if (mode === 'all') Cm[4][4] = self;
            const cs = [0, 1, 2, 3, 4].map(j => Cm.reduce((s0, r) => s0 + r[j], 0));
            const H = Cm.map(r => r.map((v, j) => v / cs[j]));
            pi = LA.stationary(H.map(r => r.map(v => 0.85 * v + 0.15 / 5)));
            raw = CC.map((r, i) => sum(r) + (i === 4 ? self : 0));
          }
          calc();
          const F = W.figure(fig, { title: '5 份期刊的引用（示意）', legend: [['ink', '引用 · 被引次数'], ['accent', '自引'], ['blue', '随机游走的分数']] });
          const p1 = new Plot(F.body, {
            xmin: -2.3, xmax: 2.3, ymin: -1.55, ymax: 1.6, equal: true, height: 220, grid: false, axes: false,
            draw(p) {
              const c = C();
              const out = drawNet(p, { names: JN, pos: JP, edges: EDG }, pi, {
                color: 'blue', r0: 8, r1: 18, max: 0.35,
                edgeOpts: (j, i) => ({ width: 0.6 + CC[i][j] / 5, alpha: 0.25 + CC[i][j] / 34, head: 5 + CC[i][j] / 5 }),
              });
              const [x, y] = out.P[4], r = out.R[4];
              const lx = x - r - 13, ly = y - r - 2, lr = 11;
              p.px(g => {
                g.globalAlpha = p.ga * (self > 0 ? 1 : 0.35);
                g.beginPath(); g.arc(lx, ly, lr, 0, Math.PI * 2);
                g.lineWidth = 1 + self / 22; g.strokeStyle = mode === 'all' ? c.accent : Theme.a(c.accent, 0.5);
                if (mode !== 'all') g.setLineDash([3, 3]);
                g.stroke(); g.setLineDash([]);
              });
              p.labelPx('自引 ' + self + (mode === 'all' ? '' : '（不算）'), lx - lr - 4, ly - 4, { align: 'right', size: 10.5, color: c.accent, bg: true });
            },
          });
          const p2 = new Plot(F.body, {
            xmin: -0.6, xmax: 4.6, ymin: -0.2, ymax: 1.12, height: 150, grid: false, axes: false,
            draw(p) {
              const c = C(), RM = 80, PM = 0.36;
              p.seg(-0.5, 0, 4.5, 0, { color: c.ink2, width: 1, alpha: 0.5, glow: false });
              JN.forEach((nm, i) => {
                const hr = 0.85 * Math.min(1, raw[i] / RM), hp = 0.85 * Math.min(1, pi[i] / PM);
                p.rect(i - 0.36, 0, 0.32, hr, { fill: Theme.a('ink2', 0.35), color: Theme.a(c.ink2, 0.8), width: 1, glow: false });
                p.rect(i + 0.04, 0, 0.32, hp, { fill: Theme.a('blue', 0.55), color: c.blue, width: 1, glow: false });
                p.label(String(raw[i]), i - 0.2, hr, { dy: -8, align: 'center', size: 10, mono: true, color: c.ink2 });
                p.label(f3(pi[i]), i + 0.2, hp, { dy: -8, align: 'center', size: 10, mono: true, color: c.blue });
                p.label(nm, i, 0, { dy: 11, align: 'center', size: 12, color: c.ink });
              });
            },
          });
          const sl = W.slider({ label: '戊的自引次数', min: 0, max: 80, step: 1, value: self, color: 'accent', fmt: v => String(v), onInput: v => { self = v; calc(); upd(); }, onChange: () => { ctx.state.self = self; ctx.save(); } });
          const seg = W.seg([{ label: '自引不算（Eigenfactor）', value: 'ef' }, { label: '自引也算', value: 'all' }], { value: mode, onChange: v => { mode = v; calc(); upd(); } });
          F.controls.append(sl, seg);
          const ro = W.readouts(fig);
          const rR = W.readout('按被引次数', { parent: ro });
          const rP = W.readout('按随机游走的分数', { parent: ro, color: 'blue' });
          const rW = W.readout('戊的分数', { parent: ro, color: 'blue' });
          const order = v => [0, 1, 2, 3, 4].sort((a, b) => v[b] - v[a] || a - b).map(i => JN[i]).join(' > ');
          function upd() {
            rR.set(order(raw)); rP.set(order(pi)); rW.set(f3(pi[4]));
            F.setCaption(mode === 'ef' ? '自引不算：戊引用自己多少次，都不改变读者在期刊之间的走法。' : '自引也算：读者在戊里打转的时间变长，戊的分数被自己抬高了——所以 Eigenfactor 不算自引。');
            p1.request(); p2.request();
          }
          upd();
        },
      },

      /* ================= 9 趣题：两个互不链接的网络 ================= */
      {
        id: 'twoworlds', kind: 'puzzle', title: '两个互不链接的网络',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '右图是两个小网络：左边 A、B、C 只链接彼此，右边 D、E、F 也是——好比两群只在自己圈子里互相链接的网站。两边之间，一条链接也没有。',
            '不加阻尼，只用链接矩阵 $M$。先猜一猜：',
          ]);
          const BASE = [[1, 2], [2], [0], [4], [5, 3], [3]];
          const LINKS = {
            none: BASE, damp: BASE,
            one: BASE.map((o, j) => (j === 2 ? [0, 3] : o)),
            two: BASE.map((o, j) => (j === 2 ? [0, 3] : j === 3 ? [4, 2] : o)),
          };
          const POS = [[-2.6, 0.9], [-2.6, -0.9], [-1.05, 0], [1.05, 0], [2.6, 0.9], [2.6, -0.9]];
          const NM = ['A', 'B', 'C', 'D', 'E', 'F'];
          const M0 = linkM(6, BASE);
          const piL = iterate(M0, [1 / 3, 1 / 3, 1 / 3, 0, 0, 0], 3000)[3000];
          const piR = iterate(M0, [0, 0, 0, 1 / 3, 1 / 3, 1 / 3], 3000)[3000];
          let answered = false, mode = 'none', t = 0.5;
          let P = M0, pi = null, res = 0, nOne = 2;
          function calc() {
            const M = linkM(6, LINKS[mode]);
            P = mode === 'damp' ? googleM(M, 0.85) : M;
            if (mode === 'none') pi = piL.map((v, i) => t * v + (1 - t) * piR[i]);
            else if (mode === 'one') pi = iterate(P, uniform(6), 3000)[3000];
            else pi = LA.stationary(P);
            res = l1(LA.mv(P, pi), pi);
            nOne = ones(P);
          }
          calc();
          const F = W.figure(fig, { title: '两个小网络', legend: [['blue', '平稳分布 $\\vec\\pi$']] });
          const p = new Plot(F.body, {
            xmin: -3.3, xmax: 3.3, ymin: -1.5, ymax: 1.5, equal: true, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C();
              const N = { names: NM, pos: POS, links: LINKS[mode] };
              drawNet(p, N, answered ? pi : null, { color: 'blue', r0: 10, r1: 20, max: 0.4, sub: answered ? (i => f3(pi[i])) : null, edgeOpts: (j, i) => ((j === 2 && i === 3) || (j === 3 && i === 2) ? { color: c.gold, alpha: 1, width: 2 } : {}) });
              if (mode === 'none' || mode === 'damp') p.seg(0, -1.5, 0, 1.5, { color: c.ink2, width: 1, dash: [5, 5], alpha: 0.45 });
              if (mode === 'damp') p.label('处处可以"随便跳"', 0, 1.3, { align: 'center', size: 11, color: c.muted, bg: true });
              if (!answered) p.labelPx('先在左边作答', p.W / 2, p.H - 16, { align: 'center', size: 12, color: c.muted, bg: true });
            },
          });
          const segM = W.seg([{ label: '互不链接', value: 'none' }, { label: '加 C→D', value: 'one' }, { label: '来回都有', value: 'two' }, { label: '加阻尼', value: 'damp' }], {
            value: mode, onChange: v => { mode = v; sl.style.display = v === 'none' ? '' : 'none'; if (v === 'two' || v === 'damp') ctx.award('b7-irr'); calc(); upd(); },
          });
          const sl = W.slider({ label: '左边占的比例 $t$', min: 0, max: 1, step: 0.01, value: t, color: 'blue', onInput: v => { t = v; calc(); upd(); } });
          const ro = W.readouts(fig);
          const rO = W.readout('特征值 1 出现几次', { parent: ro });
          const rS = W.readout('平稳分布', { parent: ro, color: 'blue' });
          const rM = W.readout('最小的分量', { parent: ro, color: 'blue' });
          const rE = W.readout('$|M\\vec\\pi-\\vec\\pi|$', { parent: ro });
          const SAY = { none: '无穷多个', one: '唯一，但左边全是 0', two: '唯一、全正', damp: '唯一、全正' };
          function upd() {
            if (!answered) { [rO, rS, rM, rE].forEach(r => r.set('?')); F.setCaption('两边之间没有链接。'); p.request(); return; }
            rO.set(nOne + ' 次');
            rS.set(SAY[mode]);
            rM.set(f3(Math.min(...pi)));
            rE.set(res < 1e-9 ? '0' : U.sig(res, 2));
            F.setCaption(mode === 'none' ? '拖动 $t$：左边占 $t$、右边占 $1-t$，每一个都是平稳分布。'
              : mode === 'one' ? '概率从 C 漏到 D，再也回不来：左边三页最后全是 0。'
                : mode === 'two' ? 'C、D 之间来回都有链接：网络强连通，排名唯一、全正。'
                  : '不加链接，只加阻尼 $d=0.85$：处处可以随便跳，排名唯一、全正。');
            p.request();
          }
          function reveal() {
            if (answered) return;
            answered = true;
            F.controls.append(segM, sl);
            calc(); upd();
            more(ctx, text, [
              el('p', { html: U.md('右图拖动 $t$：每一个都满足 $M\\vec\\pi=\\vec\\pi$（读数里的误差始终是 0）。特征值 1 出现了两次——两个方向都"不变"，它们的任意组合也不变。') }),
              el('p', { html: U.md('只加一条单向链接 C → D：左边的概率漏到右边，再也回不来。平稳分布变成唯一的——可左边三页全是 0，不是"全正"。') }),
              el('p', { html: U.md('再加一条反方向的 D → C：网络强连通了，平稳分布唯一、全正。或者不加链接、只加阻尼：同样唯一、全正。') }),
              W.callout(null, { kind: 'good', title: '唯一与全正', text: '"唯一"要的是网络连成一体；"全正"要的是从哪一页出发都还能回来。两条合起来，正是**强连通**。' }),
            ]);
          }
          W.quiz(text, {
            q: '满足 $M\\vec\\pi=\\vec\\pi$ 的分布 $\\vec\\pi$ 有几个？', options: ['一个', '两个', '无穷多个', '一个也没有'], answer: 2, cols: 2,
            explain: '左边自己有一个平稳分布 $\\vec\\pi_L$，右边有一个 $\\vec\\pi_R$。按任意比例拼起来——左边占 $t$、右边占 $1-t$——还是平稳的：两边各管各的，谁也不流向谁。$t$ 可以取 0 到 1 之间的任何数，所以有**无穷多个**。',
            onResult: () => reveal(),
          });
          upd();
        },
      },

      /* ================= 10 高观点：为什么一定会缩成一点 ================= */
      {
        id: 'contraction', kind: 'deep', title: '为什么一定会缩成一点',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '三角形一层套一层，可为什么一定缩成**一个点**，而不是缩到某个小三角形就停下？需要一个"每乘一次至少缩小多少"的理由。' });
          U.paras(text, [
            '拿任意一个分布 $\\cx{\\vec x}$，和最终的排名 $\\ck{\\vec\\pi}$ 逐页相比：$r_i=x_i/\\pi_i$——"这一页眼下的分数，是它应得分数的几倍"。所有 $r_i$ 都等于 1，就是 $\\vec x=\\vec\\pi$。',
            '乘一次 $P$ 之后，第 $i$ 页的新比值是 $$r_i^{\\text{新}}=\\sum_j w_{ij}\\,r_j,\\qquad w_{ij}=\\frac{p_{ij}\\,\\pi_j}{\\pi_i}.$$这些权重都不是负的，而且加起来恰好是 1（因为 $P\\vec\\pi=\\vec\\pi$）。**新的比值，是旧比值的加权平均。**',
            '加权平均总落在最小值与最大值之间：最大的比值不会再变大，最小的不会再变小。',
            '如果每个权重都至少是 $\\varepsilon>0$（矩阵全正时正是这样），每个新比值都至少要从最小的那个"分到" $\\varepsilon$ 的份额，最大值至少被拉下来差距的 $\\varepsilon$ 倍；同理最小值至少被抬上去这么多：$$\\max r-\\min r\\ \\text{每乘一次，至少缩小到原来的}\\ (1-2\\varepsilon)\\ \\text{倍}.$$',
            '一轮轮乘下去，差距按等比数列缩到 0：所有比值都趋于 1，$\\vec x$ 趋于 $\\vec\\pi$。最大与最小的比值也被压到 1。右图是示意网络的谷歌矩阵（$d=0.85$），柱子是 6 个比值 $r_i$，{t|朱色}的带子是最大与最小之间的差距。',
            '换成"来回跳"的网络：权重里有 0，最小的比值可以一直停在 0，差距不再缩到 0——乘不到平稳分布。',
            '这个"夹逼"的想法，20 世纪 50 年代被伯克霍夫（Garrett Birkhoff）等人发展成一般的理论，是佩龙定理最干净的证明之一。',
          ]);
          const MATS = {
            web: { N: NET.web, P: WEB.google(0.85) },
            period: { N: NET.period, P: NET.period.M },
          };
          let mk = 'web', st = 'low', k = 0;
          let pi = [], rs = [], eps = 0;
          function calc() {
            const m = MATS[mk], n = m.N.names.length, P = m.P;
            pi = LA.stationary(P);
            const lo = pi.indexOf(Math.min(...pi)), hi = pi.indexOf(Math.max(...pi));
            const x0 = st === 'low' ? unit(n, lo) : st === 'high' ? unit(n, hi) : uniform(n);
            rs = iterate(P, x0, 15).map(x => x.map((v, i) => v / pi[i]));
            eps = Infinity;
            for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) eps = Math.min(eps, P[i][j] * pi[j] / pi[i]);
          }
          calc();
          const spread = r => Math.max(...r) - Math.min(...r);
          const F = W.figure(fig, { title: '每页的比值 $r_i=x_i/\\pi_i$', legend: [['gold', '这一步的 $r_i$'], ['accent', '最大与最小的差距'], ['blue', '$r_i=1$：到了 $\\vec\\pi$']] });
          const p = new Plot(F.body, {
            xmin: -0.8, xmax: 6, ymin: -0.12, ymax: 1.08, height: 330, grid: false, axes: false,
            draw(p) {
              const c = C(), N = MATS[mk].N, n = N.names.length;
              const ym = Math.max(...rs[0]) * 1.06, Y = v => v / ym;
              const xr = n - 0.4;
              const st0 = U.niceStep(ym / 4);
              for (let v = 0; v <= ym + 1e-9; v += st0) {
                p.seg(-0.45, Y(v), xr, Y(v), { color: c.ink2, width: 1, alpha: v ? 0.1 : 0.5, glow: false });
                p.label(U.fmt(v, 1), -0.5, Y(v), { align: 'right', size: 10, num: true, color: c.muted });
              }
              const r = rs[k], mx = Math.max(...r), mn = Math.min(...r);
              p.rect(-0.45, Y(mn), xr + 0.45, Y(mx) - Y(mn), { fill: Theme.a('accent', 0.13), stroke: false });
              p.seg(-0.45, Y(mx), xr, Y(mx), { color: c.accent, width: 1.6, alpha: 0.9 });
              p.seg(-0.45, Y(mn), xr, Y(mn), { color: c.accent, width: 1.6, alpha: 0.9 });
              p.seg(-0.45, Y(1), xr, Y(1), { color: c.blue, width: 1.4, dash: [6, 4], alpha: 0.9 });
              N.names.forEach((nm, i) => {
                const x0 = i * (xr + 0.45) / n - 0.45 + 0.18, w = (xr + 0.45) / n - 0.36;
                if (k > 0) p.rect(x0, 0, w, Y(rs[k - 1][i]), { color: Theme.a(c.ink2, 0.6), width: 1, dash: [3, 3], glow: false });
                p.rect(x0, 0, w, Y(r[i]), { fill: Theme.a('gold', 0.6), color: c.gold, width: 1.2, glow: false });
                p.label(f2(r[i]), x0 + w / 2, Y(r[i]), { dy: -8, align: 'center', size: 10, mono: true, color: c.gold });
                p.label(nm, x0 + w / 2, 0, { dy: 11, align: 'center', size: 11.5, color: c.ink });
              });
              p.labelPx('k = ' + k, p.W - 10, 10, { align: 'right', base: 'top', size: 13, mono: true, color: c.ink2 });
            },
          });
          const segM = W.seg([{ label: '示意网络的 $G$', value: 'web' }, { label: '来回跳的网络', value: 'period' }], { value: mk, onChange: v => { mk = v; calc(); upd(); } });
          const segS = W.seg([{ label: '全在分数最低的页', value: 'low' }, { label: '全在最高的页', value: 'high' }, { label: '均匀', value: 'uni' }], { value: st, onChange: v => { st = v; calc(); upd(); } });
          const sl = W.slider({ label: '乘了几次 $k$', min: 0, max: 15, step: 1, value: k, fmt: v => String(v), onInput: v => { k = v; upd(); } });
          F.controls.append(segM, segS, sl);
          const ro = W.readouts(fig);
          const rX = W.readout('最大 ÷ 最小的比值', { parent: ro, color: 'gold' });
          const rD = W.readout('差距 $\\max r-\\min r$', { parent: ro, color: 'accent' });
          const rQ = W.readout('这一轮缩小到', { parent: ro, color: 'accent' });
          const rB = W.readout('保证至少缩小到 $1-2\\varepsilon$', { parent: ro });
          function upd() {
            const r = rs[k], mn = Math.min(...r);
            rX.set(mn > 1e-9 ? f2(Math.max(...r) / mn) : '∞（最小是 0）');
            rD.set(f3(spread(r)));
            rQ.set(k ? '× ' + f2(spread(r) / Math.max(1e-12, spread(rs[k - 1]))) : '—');
            rB.set(eps > 0 ? '× ' + f3(1 - 2 * eps) : '× 1（没有保证）');
            F.setCaption(mk === 'web' ? '每个权重都至少是 $\\varepsilon=' + f3(eps) + '$：保证很粗（每轮至多 ×' + f3(1 - 2 * eps) + '），可它足以把差距逼到 0；实际缩得快得多。'
              : '"来回跳"的权重里有 0：总有一组页的比值停在 0，差距缩不到 0。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 挑战：唯一的排名练习 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '唯一的排名练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '五道题：佩龙定理、强连通、阻尼、收敛的快慢，最后是"来回跳"。',
            '每道题第一次就答对，记一分：五分 ✦✦✦，四分 ✦✦，其余 ✦。',
          ]);
          const MQ = [
            [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
            [[0.6, 0.2, 0.1], [0.3, 0.5, 0.3], [0.1, 0.3, 0.6]],
            [[1, 0, 0.5], [0, 1, 0.5], [0, 0, 0]],
            [[0.5, 0, 0], [0.5, 1, 0], [0, 0, 1]],
          ];
          const texM = M => LA.texMat(M, { dec: 1 });
          const QN = { names: ['A', 'B', 'C', 'D', 'E'], pos: [[-2.4, 0.85], [-2.4, -0.85], [-0.9, 0], [0.9, 0], [2.4, 0]], links: [[1], [2], [0, 3], [4], [3]] };
          const G4 = googleM(NET.dead.M, 0.85);
          const QS = [
            { kind: 'mc', view: [-3.2, 3.2, -2.3, 2.3], q: '下面四个转移矩阵（每列和都是 1），哪一个**一定**有唯一、全正的平稳分布，而且从哪里出发都会走到它？（右图：暗格是 0）', options: MQ.map(m => '$' + texM(m) + '$'), answer: 1, cols: 2,
              explain: 'B 的每个数都是正的，佩龙定理直接保证。A 是三页轮流跳（周期 3）；C、D 都有"进去就出不来"的页，平稳分布不止一个。' },
            { kind: 'mc', view: [-3.2, 3.2, -1.6, 1.6], q: '右图的网络强连通吗？（沿着箭头，能不能从任何一页走到任何一页）', options: ['强连通', '不强连通：进了 D、E 就回不到 A、B、C'], answer: 1,
              explain: 'D、E 只互相链接，进去就出不来。不加阻尼，概率最后全部流进 D、E：平稳分布唯一，可 A、B、C 的分数都是 0（右图）——不全正。' },
            { kind: 'num', view: [-3.2, 3.2, -2.3, 2.3], q: '一个有 4 个网页的网络，取 $d=0.85$。谷歌矩阵 $G$ 里的每个数**至少**是多少？', ans: 0.0375, hint: '每一格都加上了 $\\frac{1-d}{n}$。', sol: '$\\frac{1-0.85}{4}=0.0375$。只要 $d<1$，每一格都至少这么大——$G$ 全正，佩龙定理成立。右图是上一幕"死胡同"网络的 $G$（死胡同那一列先补成 $\\tfrac14$）。' },
            { kind: 'mc', view: [-0.4, 3.4, -0.25, 1.15], q: '取 $d=0.85$，从均匀分布出发做幂迭代。按 $|\\lambda_2|\\le d$，20 轮以后误差至多剩下最初的多少？', options: ['约 85%', '约 15%', '约 4%', '约 0.01%'], answer: 2, cols: 2,
              explain: '$0.85^{20}\\approx0.039$，约 4%。每轮至多乘 0.85：40 轮约 0.15%，57 轮降到万分之一以下。' },
            { kind: 'mc', view: [-3.2, 3.2, -1.6, 1.6], q: '"来回跳"：A 只链接 B，B 只链接 A。从"全在 A"出发，乘 101 次之后，概率在哪里？', options: ['全在 A', '全在 B', 'A、B 各一半'], answer: 1, cols: 3,
              explain: '每乘一次就整团跳到对面：奇数次在 B，偶数次在 A。平稳分布 $(\\tfrac12,\\tfrac12)$ 存在且唯一，可乘下去永远到不了。加上阻尼 $d=0.85$，101 次后已经几乎是各一半（误差约 $0.85^{101}\\approx10^{-7}$）。' },
          ];
          let qi = 0, score = 0, revealed = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          /** 3×3 / 4×4 的热图：左上角 (ox, oy)，边长 sz */
          function heat(p, M, ox, oy, sz, o = {}) {
            const c = C(), n = M.length, cs = sz / n;
            for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
              const v = M[i][j], x = ox + j * cs, y = oy - (i + 1) * cs;
              const hl = o.hl && o.hl(v);
              p.rect(x, y, cs, cs, { fill: v > 1e-12 ? Theme.a('violet', 0.12 + 0.7 * v) : Theme.a(c.ink2, 0.04), color: hl ? c.accent : Theme.a(c.ink2, 0.45), width: hl ? 2 : 1, glow: false });
              p.label(o.fmt ? o.fmt(v) : LA.fmt(v, 1), x + cs / 2, y + cs / 2, { align: 'center', size: o.size || 11, mono: true, color: v > 1e-12 ? c.ink : c.muted });
            }
          }
          const p = new Plot(F.body, {
            xmin: -3.2, xmax: 3.2, ymin: -2.3, ymax: 2.3, equal: true, height: 360, grid: false, axes: false,
            draw(p) {
              const c = C();
              if (qi === 0) {
                MQ.forEach((M, k) => {
                  const ox = k % 2 ? 0.45 : -2.75, oy = k < 2 ? 2.05 : -0.2, sz = 1.75;
                  const right = revealed && k === 1;
                  heat(p, M, ox, oy, sz);
                  if (right) p.rect(ox - 0.08, oy - sz - 0.08, sz + 0.16, sz + 0.16, { color: c.blue, width: 2.4 });
                  p.label('ABCD'[k], ox - 0.12, oy, { dx: -4, align: 'right', base: 'top', size: 14, weight: '700', color: right ? c.blue : c.ink });
                });
              } else if (qi === 1) {
                const pi = [0, 0, 0, 0.5, 0.5];
                drawNet(p, QN, revealed ? pi : [0.2, 0.2, 0.2, 0.2, 0.2], { color: revealed ? 'blue' : 'gold', r0: 11, r1: 18, max: 0.5, sub: revealed ? (i => f2(pi[i])) : null });
              } else if (qi === 2) {
                heat(p, G4, -1.9, 2.05, 3.8, { fmt: v => U.fmt(v, 4, { fixed: true }), size: 11.5, hl: v => revealed && Math.abs(v - 0.0375) < 1e-9 });
                p.label('G（d = 0.85，4 个网页）', 0, -1.95, { align: 'center', size: 12, color: c.ink2 });
              } else if (qi === 3) {
                p.seg(0, 0, 3.1, 0, { color: c.ink2, width: 1, alpha: 0.6, glow: false });
                p.seg(0, 0, 0, 1.05, { color: c.ink2, width: 1, alpha: 0.6, glow: false });
                [0, 0.5, 1].forEach(v => p.label(String(v), 0, v, { dx: -6, align: 'right', size: 10, num: true, color: c.muted }));
                [0, 10, 20, 30, 40, 50, 60].forEach(k0 => p.label(String(k0), k0 / 20, 0, { dy: 10, align: 'center', size: 10, num: true, color: c.muted }));
                p.label('轮数', 3.1, 0, { dy: -10, align: 'right', size: 11, color: c.muted });
                p.label('误差至多剩下（d = 0.85）', 0.08, 1.06, { align: 'left', size: 11, color: c.accent });
                p.fn(x => Math.pow(0.85, x * 20), { from: 0, to: 3, color: c.accent, width: 2.2 });
                if (revealed) {
                  const y = Math.pow(0.85, 20);
                  p.seg(1, 0, 1, y, { color: c.gold, width: 1.4, dash: [4, 4] });
                  p.dot(1, y, { color: c.gold, r: 5 });
                  p.label('0.85²⁰ ≈ ' + f3(y), 1, y, { dx: 10, dy: -12, size: 12, mono: true, color: c.gold, bg: true });
                }
              } else {
                const N2 = { names: ['A', 'B'], pos: [[-2.3, 0.55], [-0.9, 0.55]], links: [[1], [0]] };
                drawNet(p, N2, [1, 0], { color: 'gold', r0: 11, r1: 16 });
                for (let s = 0; s <= 7; s++) {
                  const x = 0.15 + s * 0.36, a = s % 2 ? 0 : 1;
                  p.rect(x, -0.75, 0.13, 1.1 * a + 0.002, { fill: Theme.a('gold', 0.7), color: c.gold, width: 1, glow: false });
                  p.rect(x + 0.15, -0.75, 0.13, 1.1 * (1 - a) + 0.002, { fill: Theme.a('gold', 0.35), color: c.gold, width: 1, glow: false });
                  p.label(String(s), x + 0.14, -0.75, { dy: 10, align: 'center', size: 10, num: true, color: c.muted });
                }
                p.label('k：', 0.1, -0.75, { dx: -6, dy: 10, align: 'right', size: 10, color: c.muted });
                p.label('每步：深 = A，浅 = B', 1.5, 0.62, { align: 'center', size: 11, color: c.muted });
                if (revealed) p.label('k = 101（奇数）→ 全在 B', 0, -1.3, { align: 'center', size: 12.5, color: c.gold, bg: true });
              }
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) {
            qi = i; revealed = false;
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题';
            p.setView(...QS[i].view);
            nextBtn.style.display = 'none';
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
          }
          function ask(i) {
            const q = QS[i], box = el('div', { class: 'pf-q' });
            if (q.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + q.q);
              W.numInput(box, {
                label: '至少', answer: q.ans, tol: 5e-4, placeholder: '如 0.05',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + q.hint : '答案是 $0.0375$'); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              W.quiz(box, { q: '**' + (i + 1) + '.**　' + q.q, options: q.options, answer: q.answer, cols: q.cols, explain: q.explain, onResult: ok => finish(i, ok) });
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
            if (els.length) more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, ask(i)); }
          function result() {
            const stars = score >= 5 ? 3 : score === 4 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '五题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '什么时候排名唯一、全正，你已经一眼看得出来。' : '再做一遍：先看矩阵里有没有 0，再看网络连不连通、会不会来回跳。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 12 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：唯一的排名',
        render(body, ctx) {
          const pr = WEB.pagerank(0.85, 80).x;
          const ord = [...pr.keys()].sort((a, b) => pr[b] - pr[a]);
          Book.milestone(body, ctx, {
            text: [
              '回到终极问题。PageRank 要的是一个"乘了以后不变"的向量。这一章回答了：**它什么时候只有一个，什么时候每个网页的分数都是正的？**',
              '佩龙（1907）：矩阵的每个数都是正的，就够了。所有分布组成的三角形被一遍遍挤小，缩成唯一的一点；那一点在内部——全正。',
              '可链接矩阵里几乎全是 0：网络会分成几块、会来回跳、会有死胡同。弗罗贝尼乌斯（1912）：只要强连通，排名仍然唯一、全正；但还不保证乘得过去。',
              '佩奇与布林的"随便跳"一招全治：$G=0.85M+0.15\\cdot\\tfrac1n\\mathbf 1\\mathbf 1^{\\mathsf T}$ 的每个数都是正的。示意网络的排名因此唯一——' + ord.slice(0, 3).map(i => WEB.names[i] + ' ' + f3(pr[i])).join('、') + '……——而且误差每轮至多乘 0.85。',
            ],
            extra(text) {
              W.keybox(text, { title: '这一章的一句话', tex: 'G>0\\;\\Longrightarrow\\;G\\ck{\\vec\\pi}=\\ck{\\vec\\pi}\\text{ 的解唯一、全正，}\\ G^k\\cx{\\vec x_0}\\to\\ck{\\vec\\pi}', note: '阻尼 $d$ 让矩阵全正；$d$ 越小收敛越快，却越偏离链接。0.85 是两者之间的折中。' });
            },
            notes: [
              '**佩龙定理**（1907）：正矩阵的最大特征值唯一、为正，模比其余特征值都大；特征向量可以取全正。',
              '三个网页的分布组成一个三角形；正的转移矩阵把它送进三列围成的小三角形，一层套一层缩成一点 $\\vec\\pi$。',
              '三种毛病：分成两块（平稳分布不止一个）、来回跳（特征值 $-1$，乘不过去）、死胡同（概率漏光）。',
              '**弗罗贝尼乌斯定理**（1912）：非负且强连通，平稳分布唯一、全正；再加上非周期，幂迭代才收敛。',
              '**阻尼**：$G=dM+\\frac{1-d}{n}\\mathbf 1\\mathbf 1^{\\mathsf T}$ 每个数至少 $\\frac{1-d}{n}$；$|\\lambda_2|\\le d$，误差每轮至多乘 $d$。布林与佩奇取 $d=0.85$。',
              '同一条定理还在给球队排名（基纳 1993）、找出网络里的关键人物（特征向量中心性，美第奇家族）、判断经济有没有生产力（霍金斯—西蒙 1949）、给期刊排名（Eigenfactor）。',
              '为什么一定缩成一点：每页的比值 $x_i/\\pi_i$ 每乘一次就变成加权平均，最大与最小的差距至少缩小到 $(1-2\\varepsilon)$ 倍。',
            ],
            next: '终章：随机冲浪者。让一位冲浪者在示意网络上点几千次，看访问频率怎样长成 PageRank；再用幂迭代一轮轮乘加，点亮"排名"键。',
          });
        },
      },
    ],
  });
})();
