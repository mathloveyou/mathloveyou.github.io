/* =========================================================
   《纵横》附卷 · 第六章 四个基本子空间（正交补）
   ---------------------------------------------------------
   幕表：
    1 strang     · story            · 一张图（斯特朗 1993《美国数学月刊》；《线性代数导论》第五版 2016 的封面）
    2 bigpicture · lesson           · 四个子空间                         → 卡 d6-four
      film       · film             · 长镜头：四个基本子空间（js/v4/films/f6-four.js，插在 bigpicture 之后）
    3 perp       · lesson           · 互相垂直（两节：行空间 ⊥ 零空间 / 约束图案 ⊥ 幻方）  → 卡 d6-perp
    4 solvable   · lesson           · 什么时候有解（两节：相容条件 / 八条线的和能不能随便定）→ 卡 d6-solv
    5 network    · world（电路）    · 两条基尔霍夫定律（1845；特勒根定理 1952）
    6 ledger     · world（会计）    · 借贷相等（帕乔利 1494《算术、几何、比与比例概要》）
    7 atoms      · world（化学）    · 原子守恒（拉瓦锡 1789）
    8 count      · puzzle           · 造一个矩阵
    9 fredholm   · deep             · 二择一（弗雷德霍姆 1903《数学学报》）
   10 quiz       · challenge        · 四个子空间练习（gate，3 星）
   11 milestone  · reward           · 里程碑：四个基本子空间
   色彩：行空间 蓝；零空间 朱；列空间（输出、A x、b、p）紫；左零空间（相容条件、误差 e、全 1 向量、原子数）绿；
         输入向量 x、电势、余额以外的"空间里的向量"金。看线的图里：行绿、列朱、对角线紫（与封面一致）。
         三维坐标轴一律灰（LA.axes3 mono）。
   终极问题：幻方约束矩阵 C（7×9，LA.MAGIC.constraints(3)）的左零空间实时算出 = (1, 1, −1, −1, −1, 0, 0)：
             第 2、3 行的约束相加、减去三列的约束，左边全部抵消——那条多余的约束；秩 6，幻方空间 9 − 6 = 3 维。
   本章小工具挂在 window.Four6 上，长镜头 f6-four.js 也用。
   规格见 zongheng/SPEC-v4.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const TAU = Math.PI * 2;
  const MG = LA.MAGIC;

  Book.card({ id: 'd6-four', chapter: 'four', name: '四个基本子空间', formula: '\\begin{gathered}\\ck{C(A^{\\mathsf T})},\\ \\ct{N(A)}\\subseteq\\mathbb R^n:\\quad r,\\ \\ n-r\\\\ \\cb{C(A)},\\ \\ci{N(A^{\\mathsf T})}\\subseteq\\mathbb R^m:\\quad r,\\ \\ m-r\\end{gathered}', desc: '$m\\times n$ 的矩阵 $A$ 带来四个子空间：行空间、零空间（在输入空间里），列空间、左零空间（在输出空间里）。维数只看 $m$、$n$ 和秩 $r$。$A$ 把行空间一对一地送到列空间，把零空间压成 $\\vec 0$。' });
  Book.card({ id: 'd6-perp', chapter: 'four', name: '正交补', formula: '\\ct{N(A)}=\\ck{C(A^{\\mathsf T})}^{\\perp},\\qquad \\ci{N(A^{\\mathsf T})}=\\cb{C(A)}^{\\perp}', desc: '$A\\vec x=\\vec 0$ 就是"$\\vec x$ 与每一行的内积都是 0"：零空间恰好是所有与行空间垂直的向量。两块垂直、维数又凑满 $r+(n-r)=n$，所以每个 $\\vec x$ 唯一地写成 $\\ck{\\vec x_r}+\\ct{\\vec x_n}$。' });
  Book.card({ id: 'd6-solv', chapter: 'four', name: '相容条件', formula: '\\begin{gathered}A\\cx{\\vec x}=\\cb{\\vec b}\\ \\text{有解}\\\\ \\iff \\ci{\\vec y}^{\\mathsf T}\\cb{\\vec b}=0\\ \\ \\text{对每个}\\ \\ci{\\vec y}\\in N(A^{\\mathsf T})\\end{gathered}', desc: '左零空间里的 $\\vec y$ 把方程组合起来，让左边全部抵消；右边也必须抵消成 0。$m-r$ 维的左零空间给出 $m-r$ 条相容条件。幻方约束的左零向量就是那条多余的约束。' });

  /* 本章额外的样式（只用 style.css 里已有的变量；类名带 z4f- 前缀） */
  if (!document.getElementById('css-z4-four')) {
    document.head.appendChild(el('style', { id: 'css-z4-four', text: [
      '.z4f-q .num-input { margin: .2em 0 .4em; }',
      '.z4f-q .quiz-opts.cols-2 .quiz-opt .katex { font-size: 1.02em; }',
      '.z4f-ro .readout .r-value { font-size: 13px; letter-spacing: -.02em; }',
      '.z4f-task { margin: 1em 0; padding: 10px 16px; border-left: 2px solid var(--gold); background: linear-gradient(90deg, color-mix(in srgb, var(--gold) 9%, transparent), transparent 75%); }',
      '.z4f-task .t-k { font: 600 11.5px/1.4 var(--sans); letter-spacing: .2em; color: var(--gold); margin-bottom: 4px; }',
      '.z4f-task.done { border-left-color: var(--green); }',
      '.z4f-task.done .t-k { color: var(--green); }',
      '.z4f-S .katex { font-size: .92em; }',
    ].join('\n') }));
  }

  /* =========================================================
     小工具
     ========================================================= */
  const f2 = v => LA.fmt(v, 2);
  const fv = (v, d = 2) => '(' + v.map(x => LA.fmt(x, d)).join(', ') + ')';
  const zeros = n => new Array(n).fill(0);
  /** 一组向量 → 单位正交基（去掉线性相关的） */
  function onb(vs) {
    const out = [];
    vs.forEach(v => {
      let w = v.slice();
      out.forEach(q => { w = LA.sub(w, LA.scale(q, LA.dot(q, w))); });
      const L = LA.norm(w);
      if (L > 1e-9) out.push(LA.scale(w, 1 / L));
    });
    return out;
  }
  /** 四个子空间（各给一组单位正交基） */
  function four(A) {
    const m = A.length, n = A[0].length, r = LA.rref(A).rank;
    return { A, m, n, r, row: onb(LA.rowspace(A)), nul: onb(LA.nullspace(A)), col: onb(LA.colspace(A)), left: onb(LA.leftNull(A)) };
  }
  const comb = (Q, c, n) => Q.reduce((s, q, i) => LA.add(s, LA.scale(q, c[i] || 0)), zeros(n));
  /** 化成最简的整数向量（第一个非零分量为正） */
  function intVec(v) {
    const nz = v.filter(x => Math.abs(x) > 1e-9);
    if (!nz.length) return v.map(() => 0);
    const mn = Math.min(...nz.map(Math.abs)), s = Math.sign(nz[0]);
    return v.map(x => { const t = x / mn * s; return Math.abs(t - Math.round(t)) < 1e-6 ? Math.round(t) + 0 : t; });
  }
  const texM = M => LA.texMat(M, {});
  const texRowV = v => '(' + v.map(x => LA.texNum(x)).join(',') + ')';
  function more(ctx, text, els) { els = Array.isArray(els) ? els : [els]; if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); }
  function clipRect(p, x0, x1, y0, y1, fn) {
    const c = p.ctx;
    c.save();
    c.beginPath(); c.rect(p.X(x0), p.Y(y1), p.X(x1) - p.X(x0), p.Y(y0) - p.Y(y1)); c.clip();
    try { fn(); } finally { c.restore(); }
  }
  /** 一块面板的边框与左上角的标题 */
  function frame(p, cx, hw, hh, label, col, cy = 0) {
    p.rect(cx - hw, cy - hh, 2 * hw, 2 * hh, { color: Theme.a(C().ink2, 0.3), width: 1, glow: false });
    if (label) p.label(label, cx - hw, cy + hh, { dx: 9, dy: 13, size: 12, color: col, bg: true });
  }
  /** 过 (ox, oy) 沿方向 d 的直线（世界坐标；k = 每单位多少世界长度） */
  function line2(p, ox, oy, d, L, o) { p.seg(ox - d[0] * L, oy - d[1] * L, ox + d[0] * L, oy + d[1] * L, o); }

  /* ---------- 三维：屏幕点 → 空间点 ---------- */
  /** 屏幕像素 (px, py) 对应的视线：o + d·dir（dir 指向观者，单位长） */
  function rayAt(cam, px, py) {
    const o = cam.o, cp = Math.cos(o.pitch), sp = Math.sin(o.pitch), cw = Math.cos(o.yaw), sw = Math.sin(o.yaw);
    const xr = (px - o.cx) / o.scale, v = (o.cy - py) / o.scale;
    const at = d => { const z = v * cp + d * sp, yr = v * sp - d * cp; return [xr * cw + yr * sw, -xr * sw + yr * cw, z]; };
    const b = at(0);
    return { o: b, dir: LA.sub(at(1), b) };
  }
  const viewDir = cam => rayAt(cam, 0, 0).dir;
  /** 视线与平面 c0 + s·u + t·w 的交点，返回 (s, t)；平面侧对着视线时退回到正交投影 */
  function pickPlane(cam, px, py, c0, u, w) {
    const { o, dir } = rayAt(cam, px, py), nrm = LA.cross(u, w), dn = LA.dot(dir, nrm);
    let q;
    if (Math.abs(dn) > 0.12) q = LA.add(o, LA.scale(dir, LA.dot(LA.sub(c0, o), nrm) / dn));
    else q = LA.sub(o, LA.scale(nrm, LA.dot(LA.sub(o, c0), nrm)));
    const rel = LA.sub(q, c0);
    return [LA.dot(rel, u), LA.dot(rel, w)];
  }
  /** 直线 c0 + s·u 上离屏幕点最近的 s（在屏幕上量） */
  function pickLine(cam, px, py, c0, u) {
    const A0 = cam.P(c0[0], c0[1], c0[2]), q = LA.add(c0, u), A1 = cam.P(q[0], q[1], q[2]);
    const dx = A1[0] - A0[0], dy = A1[1] - A0[1], L2 = dx * dx + dy * dy;
    if (L2 < 9) return null;
    return ((px - A0[0]) * dx + (py - A0[1]) * dy) / L2;
  }
  /** 半径 R 的球面上、屏幕点下方（朝向观者的半球）的点 */
  function pickSphere(cam, px, py, R) {
    const { o, dir } = rayAt(cam, px, py), L = LA.norm(o);
    if (L >= R) return LA.scale(o, R / L);
    return LA.add(o, LA.scale(dir, Math.sqrt(R * R - L * L)));
  }
  /** 平面上的圆盘 c0 + R(cos t u + sin t w)；o.grid 画几条格线 */
  function disk3(p, cam, c0, u, w, R, o = {}) {
    const pts = [];
    for (let k = 0; k <= 56; k++) { const t = k / 56 * TAU; pts.push(LA.add(c0, LA.add(LA.scale(u, R * Math.cos(t)), LA.scale(w, R * Math.sin(t))))); }
    LA.poly3(p, cam, pts, { fill: o.fill, fillAlpha: o.fillAlpha != null ? o.fillAlpha : 0.12, color: o.color, width: o.width || 1.1, alpha: o.alpha != null ? o.alpha : 0.6, glow: false, dash: o.dash });
    if (o.grid) {
      const g = o.grid;
      for (let i = -g; i <= g; i++) {
        const s = i / (g + 1) * R, h = Math.sqrt(R * R - s * s);
        for (const [a, b] of [[u, w], [w, u]]) {
          const m0 = LA.add(c0, LA.scale(a, s));
          LA.line3(p, cam, [LA.sub(m0, LA.scale(b, h)), LA.add(m0, LA.scale(b, h))], { color: o.color, width: 0.8, alpha: (o.gridAlpha || 0.22), glow: false });
        }
      }
    }
  }
  /** 一条过原点的直线（单位方向 d）与和它垂直的平面（单位正交基 P）：先画平面后面的半条、再画平面、最后画前面的半条 */
  function linePlane(p, cam, d, P, o) {
    const front = LA.dot(d, viewDir(cam)) >= 0 ? 1 : -1, L = o.L || 2;
    const lw = o.lineWidth || 2.6;
    LA.line3(p, cam, [[0, 0, 0], LA.scale(d, -front * L)], { color: o.lineColor, width: lw, alpha: 0.4 * (o.lineAlpha != null ? o.lineAlpha : 1), glow: false });
    disk3(p, cam, [0, 0, 0], P[0], P[1], o.R || 1.8, { fill: o.planeColor, color: o.planeColor, fillAlpha: o.planeFill != null ? o.planeFill : 0.14, alpha: o.planeAlpha != null ? o.planeAlpha : 0.6, grid: 3 });
    LA.line3(p, cam, [[0, 0, 0], LA.scale(d, front * L)], { color: o.lineColor, width: lw, alpha: o.lineAlpha != null ? o.lineAlpha : 1 });
    return front;
  }
  /** 直角记号：在原点，夹在两个单位方向 a、b 之间 */
  function rightAngle3(p, cam, a, b, s, o = {}) {
    LA.line3(p, cam, [LA.scale(a, s), LA.add(LA.scale(a, s), LA.scale(b, s)), LA.scale(b, s)], { color: o.color || C().ink2, width: 1.2, alpha: o.alpha != null ? o.alpha : 0.8, glow: false });
  }
  const toWorld = (p, cam, v) => { const q = cam.P(v[0], v[1], v[2]); return [p.ix(q[0]), p.iy(q[1])]; };
  const labelAt3 = (p, cam, v, text, o) => { const q = cam.P(v[0], v[1], v[2]); p.labelPx(text, q[0] + (o.dx || 0), q[1] + (o.dy || 0), Object.assign({ size: 12, bg: true }, o)); };

  /* ---------- 两个示意矩阵 ---------- */
  const A1 = [[1, 2, 2], [2, 4, 4]];          // 秩 1：第二行是第一行的 2 倍
  const A2 = [[1, 2, 2], [2, 1, -2]];         // 秩 2：两行互相垂直、等长
  const S1 = four(A1), S2 = four(A2);

  /* ---------- 斯特朗的大图（示意）：四块的大小随维数变 ---------- */
  const SQ = Math.SQRT1_2;
  const DU = [[-SQ, SQ], [SQ, SQ]], DD = [[-SQ, -SQ], [SQ, -SQ]];
  const BP = { OL: [-3.7, -0.45], OR: [3.7, -0.45], view: [-7.2, 7.2, -5.4, 4.6] };
  const side = d => 1.05 * Math.sqrt(d);
  function quad(o, up, s) {
    const [a, b] = up ? DU : DD;
    return [o, [o[0] + a[0] * s, o[1] + a[1] * s], [o[0] + (a[0] + b[0]) * s, o[1] + (a[1] + b[1]) * s], [o[0] + b[0] * s, o[1] + b[1] * s]];
  }
  const BPNAMES = ['行空间', '零空间', '列空间', '左零空间'];
  const BPTEX = ['C(A^{\\mathsf T})', 'N(A)', 'C(A)', 'N(A^{\\mathsf T})'];
  const BPCOL = ['blue', 'accent', 'violet', 'green'];
  /** 四块：0 行空间（左上）、1 零空间（左下）、2 列空间（右上）、3 左零空间（右下） */
  function bpRegions(m, n, r) {
    const dims = [r, n - r, r, m - r];
    return dims.map((d, i) => {
      const o = i < 2 ? BP.OL : BP.OR, up = i % 2 === 0, s = side(d);
      const q = quad(o, up, s), ctr = [o[0], o[1] + (up ? 1 : -1) * s * SQ];
      return { i, d, q, ctr, up, s, o };
    });
  }
  function inQuad(pt, q) {
    let sg = 0;
    for (let k = 0; k < 4; k++) {
      const a = q[k], b = q[(k + 1) % 4], cr = (b[0] - a[0]) * (pt[1] - a[1]) - (b[1] - a[1]) * (pt[0] - a[0]);
      if (Math.abs(cr) < 1e-12) continue;
      if (!sg) sg = Math.sign(cr); else if (Math.sign(cr) !== sg) return false;
    }
    return true;
  }
  /** o: { m, n, r, hot, hide: [i…]（这些块的维数显示成 ?） } */
  function drawBigPicture(p, o) {
    const c = C(), R = bpRegions(o.m, o.n, o.r), hide = o.hide || [];
    p.label('输入 ℝ' + sup(o.n), BP.OL[0], 4.15, { align: 'center', size: 13, color: c.gold, weight: '600' });
    p.label('输出 ℝ' + sup(o.m), BP.OR[0], 4.15, { align: 'center', size: 13, color: c.violet, weight: '600' });
    // A：行空间 → 列空间，零空间 → 0
    const rr = R[0], rc = R[2], rn = R[1];
    if (o.r > 0) {
      p.arrow(rr.ctr[0] + 0.55, rr.ctr[1], rc.ctr[0] - 0.55, rc.ctr[1], { color: c.ink2, width: 1.6, head: 9, alpha: 0.85, glow: false });
      p.label('A：一对一', (rr.ctr[0] + rc.ctr[0]) / 2, (rr.ctr[1] + rc.ctr[1]) / 2, { dy: -12, align: 'center', size: 12, color: c.ink2, bg: true });
    }
    if (o.n - o.r > 0) {
      p.arrow(rn.ctr[0] + 0.55, rn.ctr[1] + 0.1, BP.OR[0] - 0.25, BP.OR[1] - 0.12, { color: c.ink2, width: 1.3, head: 8, alpha: 0.7, dash: [5, 4], glow: false });
      p.label('压成 0', (rn.ctr[0] + BP.OR[0]) / 2 + 0.3, (rn.ctr[1] + BP.OR[1]) / 2, { dy: 13, align: 'center', size: 11.5, color: c.muted, bg: true });
    }
    R.forEach(g => {
      const col = c[BPCOL[g.i]], hot = o.hot === g.i;
      const tip = [g.o[0], g.o[1] + (g.up ? 1 : -1) * g.s * 2 * SQ];
      if (g.d > 0) {
        p.poly(g.q, { fill: Theme.a(BPCOL[g.i], hot ? 0.34 : 0.17), color: col, width: hot ? 2.4 : 1.5, glow: hot });
        const dimTxt = hide.includes(g.i) ? '?' : String(g.d);
        p.label(dimTxt, g.ctr[0], g.ctr[1], { align: 'center', size: g.s > 1.4 ? 22 : 16, num: true, weight: '600', color: col });
      } else {
        p.dot(g.o[0] + (g.i < 2 ? -0.35 : 0.35), g.o[1] + (g.up ? 0.35 : -0.35), { color: col, r: 4 });
        if (hide.includes(g.i)) p.label('?', g.o[0] + (g.i < 2 ? -0.35 : 0.35), g.o[1] + (g.up ? 0.85 : -0.85), { align: 'center', size: 16, color: col, num: true });
      }
      const ly = g.d > 0 ? tip[1] + (g.up ? 0.42 : -0.42) : g.o[1] + (g.up ? 1.35 : -1.35);
      p.label(BPNAMES[g.i], tip[0], ly, { align: 'center', size: 12, color: col, weight: hot ? '700' : '500', bg: true });
      p.tex('bp' + g.i, BPTEX[g.i], tip[0], ly + (g.up ? 0.62 : -0.62), { size: 13, color: BPCOL[g.i] });
    });
    // 直角与原点
    for (const O of [BP.OL, BP.OR]) {
      const a = DU[0], b = DD[0], s = 0.32;
      if ((O === BP.OL ? o.r * (o.n - o.r) : o.r * (o.m - o.r)) > 0)
        p.path([[O[0] + a[0] * s, O[1] + a[1] * s], [O[0] + (a[0] + b[0]) * s, O[1] + (a[1] + b[1]) * s], [O[0] + b[0] * s, O[1] + b[1] * s]], { color: c.ink2, width: 1.2, glow: false });
      p.dot(O[0], O[1], { color: c.ink, r: 3.2, ring: 0 });
    }
  }
  const SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function sup(n) { return String(n).split('').map(d => SUPD[+d] || d).join(''); }

  /* ---------- 幻方 ---------- */
  const LINES = MG.lines(3);
  const LINE_NAMES = ['第 1 行', '第 2 行', '第 3 行', '第 1 列', '第 2 列', '第 3 列', '主对角线', '副对角线'];
  const CMAT = MG.constraints(3);                                      // 7×9：每条线的和 − 第一行的和
  const YC = intVec(LA.leftNull(CMAT)[0]);                             // 左零空间（1 维）
  const RANK_C = LA.rref(CMAT).rank;
  /** 八条线的"线和"矩阵（8×9）与它的左零向量 */
  const LSUM = LINES.map(l => { const r = zeros(9); l.forEach(k => { r[k] = 1; }); return r; });
  const YL = intVec(LA.leftNull(LSUM)[0]);
  const lineColor = i => (i < 3 ? 'green' : i < 6 ? 'accent' : 'violet');

  window.Four6 = { onb, four, comb, intVec, rayAt, viewDir, pickPlane, pickLine, disk3, linePlane, rightAngle3, clipRect, frame, line2, toWorld, labelAt3, A1, A2, S1, S2, fv, f2 };

  Book.chapter({
    id: "four",
    title: "四个基本子空间",
    subtitle: "正交补",
    blurb: "每个矩阵带来四个子空间，两两垂直地拼成全空间。",
    question: "方程组 $A\\vec x=\\vec b$ 什么时候有解？解有多少？**能不能用一张图把这些都说清？**",
    outro: "行空间与零空间互为正交补，列空间与左零空间互为正交补：维数分别是 r、n − r、r、m − r。",
    scenes: [
      /* ================= 1 叙事：一张图 ================= */
      {
        id: 'strang', kind: 'story', title: '一张图',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1993 年，麻省理工学院的吉尔伯特·斯特朗（Gilbert Strang）在《美国数学月刊》上发表了一篇八页的文章，题目起得很大：《线性代数基本定理》（The Fundamental Theorem of Linear Algebra）。',
            '他说的"基本定理"与其说是一个公式，不如说是一张图。每个 $m\\times n$ 的矩阵 $A$ 都带来**四个子空间**：两个住在输入空间 $\\mathbb R^n$ 里，两个住在输出空间 $\\mathbb R^m$ 里。',
            '定理分几个部分。第一部分讲**维数**：四个子空间的维数只由 $m$、$n$ 和秩 $r$ 决定。第二部分讲**垂直**：输入空间里的两个互相垂直，输出空间里的两个也互相垂直。（后面的部分要用到卷三的奇异值分解。）',
            '斯特朗特别提醒读者：不要只讲到第一部分就停下。正是第二部分，把"方程有没有解、有几个解"一次说清。',
            '右边是这张"大图"的示意。拖动滑块改变 $m$、$n$、$r$，四块的大小（维数）跟着变；点一块，看它是什么。',
            '这张图后来印上了他的教材《线性代数导论》第五版（2016）的封面。这一章把它一块一块地画出来——最后回到幻方：那条多余的约束，就住在其中一块里。',
          ]);
          let m = 3, n = 4, r = 2, hot = -1;
          const F = W.figure(fig, { title: '斯特朗的大图（示意）', legend: [['blue', '行空间'], ['accent', '零空间'], ['violet', '列空间'], ['green', '左零空间']] });
          const p = new Plot(F.body, {
            xmin: BP.view[0], xmax: BP.view[1], ymin: BP.view[2], ymax: BP.view[3], equal: true, height: 320, grid: false, axes: false,
            draw(p) { drawBigPicture(p, { m, n, r, hot }); },
          });
          const DESC = [
            '**行空间** $C(A^{\\mathsf T})$：$A$ 的各行的所有组合，在 $\\mathbb R^n$ 里，$r$ 维。',
            '**零空间** $N(A)$：被 $A$ 压成 $\\vec 0$ 的所有 $\\vec x$，在 $\\mathbb R^n$ 里，$n-r$ 维（第三章）。它与行空间垂直，于是图上画成直角。',
            '**列空间** $C(A)$：各列的所有组合，也就是所有的输出 $A\\vec x$，在 $\\mathbb R^m$ 里，$r$ 维。',
            '**左零空间** $N(A^{\\mathsf T})$：满足 $\\vec y^{\\mathsf T}A=\\vec 0^{\\mathsf T}$ 的 $\\vec y$，在 $\\mathbb R^m$ 里，$m-r$ 维。它与列空间垂直。',
          ];
          p.pointer({
            down(x, y) {
              const R = bpRegions(m, n, r);
              const k = R.findIndex(g => g.d > 0 && inQuad([x, y], g.q));
              hot = k; upd();
            },
          });
          const sm = W.slider({ label: '$m$（行数）', min: 1, max: 6, step: 1, value: m, onInput: v => { m = v; fix(); upd(); } });
          const sn = W.slider({ label: '$n$（列数）', min: 1, max: 6, step: 1, value: n, onInput: v => { n = v; fix(); upd(); } });
          const sr = W.slider({ label: '秩 $r$', min: 0, max: 3, step: 1, value: r, onInput: v => { r = v; fix(); upd(); } });
          F.controls.append(sm, sn, sr);
          function fix() { const mx = Math.min(m, n); sr.input.max = mx; if (r > mx) r = mx; sr.value = r; }
          const ro = W.readouts(fig);
          const rd = [0, 1, 2, 3].map(i => W.readout(BPNAMES[i], { parent: ro, color: BPCOL[i] }));
          function upd() {
            const dims = [r, n - r, r, m - r];
            rd.forEach((x, i) => x.set(String(dims[i])));
            F.setCaption(hot >= 0 ? DESC[hot] : '$m=' + m + '$、$n=' + n + '$、$r=' + r + '$：左边两块的维数加起来是 $n$，右边两块加起来是 $m$。点一块看它的名字。');
            p.request();
          }
          fix(); upd();
        },
      },

      /* ================= 2 讲解：四个子空间 ================= */
      {
        id: 'bigpicture', kind: 'lesson', title: '四个子空间',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '第三章说：$A\\cx{\\vec x}=\\cb{\\vec b}$ 若有解，解就是"一个特解 + 零空间"——**有几个解**看零空间。可**有没有解**呢？往往要消元做到最后一行才知道。能不能先看清矩阵本身，把两件事一起说出来？' });
          U.paras(text, ['$m\\times n$ 的矩阵 $A$ 把 $\\mathbb R^n$ 里的 $\\cx{\\vec x}$ 送到 $\\mathbb R^m$ 里的 $A\\vec x$。它自带四个子空间：']);
          L.ul(text, [
            '{k|行空间} $\\ck{C(A^{\\mathsf T})}$：各行的所有组合，在 $\\mathbb R^n$ 里；',
            '{t|零空间} $\\ct{N(A)}$：被压成 $\\vec 0$ 的所有 $\\vec x$，在 $\\mathbb R^n$ 里；',
            '{b|列空间} $\\cb{C(A)}$：各列的所有组合，也就是所有输出 $A\\vec x$，在 $\\mathbb R^m$ 里；',
            '{i|左零空间} $\\ci{N(A^{\\mathsf T})}$：满足 $\\vec y^{\\mathsf T}A=\\vec 0^{\\mathsf T}$ 的 $\\vec y$——从左边乘上去得 0，所以叫"左"零空间，在 $\\mathbb R^m$ 里。',
          ]);
          U.paras(text, [
            '右图的 $A=\\begin{bmatrix}1&2&2\\\\2&4&4\\end{bmatrix}$：第二行是第一行的 2 倍，秩 $r=1$。行空间是 $(1,2,2)$ 方向的{k|一条直线}；零空间是平面 $x+2y+2z=0$，{t|一个平面}，恰好与那条直线垂直。',
            '输出 $\\mathbb R^2$ 里，列空间是 $(1,2)$ 方向的{b|直线}；左零空间是 $(2,-1)$ 方向的{i|直线}：$2\\times$第一行 $-$ 第二行 $=\\vec 0$。',
            '拖动{k|蓝点}：$\\vec x$ 的行空间分量 $\\ck{\\vec x_r}$ 沿直线滑动，右边的 $A\\vec x$ 跟着在列空间里滑动——一对一。拖动{x|金点}：$\\vec x$ 在一个金色的平面里游走，零空间分量 $\\ct{\\vec x_n}$ 变了，$A\\vec x$ **一动不动**。拖动空白处可以旋转。',
          ]);
          W.keybox(text, {
            title: '四个子空间的维数', tex: '\\begin{gathered}\\dim\\ck{C(A^{\\mathsf T})}=r,\\qquad \\dim\\ct{N(A)}=n-r\\\\ \\dim\\cb{C(A)}=r,\\qquad \\dim\\ci{N(A^{\\mathsf T})}=m-r\\end{gathered}',
            note: '$r$ 是秩：消元后主元的个数——既是独立的行数，也是独立的列数。$n-r$ 来自第三章的维数公式；把同一个公式用在 $A^{\\mathsf T}$（$m$ 列、秩也是 $r$）上，就得到 $m-r$。',
          });
          U.paras(text, [
            '按"秩 2"：第二行换成 $(2,1,-2)$。行空间长成一个平面，零空间缩成一条直线；输出里，列空间铺满了整个 $\\mathbb R^2$，左零空间只剩 $\\{\\vec 0\\}$——这时任何 $\\vec b$ 都有解。',
          ]);

          const MODES = {
            r1: { S: S1, KO: 0.42, cr: [1.05], cn: [0.55, 0.45] },
            r2: { S: S2, KO: 0.95, cr: [0.9, 0.5], cn: [0.75] },
          };
          let mode = 'r1', cr = MODES.r1.cr.slice(), cn = MODES.r1.cn.slice(), cam = null, moved = false, told = false;
          const view = { yaw: -1.78, pitch: 0.45 };
          const LX = -5.1, RX = 5.1, HW = 4.85, HH = 4.55, K3 = 1.75;
          const cur = () => MODES[mode];
          const xr = () => comb(cur().S.row, cr, 3), xn = () => comb(cur().S.nul, cn, 3), xx = () => LA.add(xr(), xn());
          const F = W.figure(fig, { title: '输入空间与输出空间', legend: [['blue', '行空间'], ['accent', '零空间'], ['violet', '列空间'], ['green', '左零空间'], ['gold', '$\\vec x$']] });
          const p = new Plot(F.body, {
            xmin: -10, xmax: 10, ymin: -4.7, ymax: 4.7, equal: true, height: 330, grid: false, axes: false,
            draw(p) {
              const c = C(), M = cur(), S = M.S;
              cam = LA.cam({ yaw: view.yaw, pitch: view.pitch, scale: p.sx(K3), cx: p.X(LX), cy: p.Y(-0.35) });
              const vr = xr(), vn = xn(), vx = xx();
              clipRect(p, LX - HW, LX + HW, -HH, HH, () => {
                LA.axes3(p, cam, { len: 1.9, alpha: 0.28, mono: true });
                if (S.r === 1) linePlane(p, cam, S.row[0], S.nul, { lineColor: c.blue, planeColor: c.accent, L: 2.3, R: 1.85 });
                else linePlane(p, cam, S.nul[0], S.row, { lineColor: c.accent, planeColor: c.blue, L: 2.3, R: 1.85 });
                rightAngle3(p, cam, S.row[0], S.nul[0], 0.28);
                // 所有解：x_r + N(A)
                if (S.nul.length === 2) disk3(p, cam, vr, S.nul[0], S.nul[1], 1.35, { fill: c.gold, color: c.gold, fillAlpha: 0.07, alpha: 0.55, dash: [4, 4] });
                else LA.line3(p, cam, [LA.sub(vr, LA.scale(S.nul[0], 2.2)), LA.add(vr, LA.scale(S.nul[0], 2.2))], { color: c.gold, width: 1.4, alpha: 0.6, dash: [5, 4] });
                LA.line3(p, cam, [vr, vx], { color: c.ink2, width: 1.1, alpha: 0.6, dash: [4, 4], glow: false });
                LA.line3(p, cam, [vn, vx], { color: c.ink2, width: 1.1, alpha: 0.6, dash: [4, 4], glow: false });
                LA.arrow3(p, cam, [0, 0, 0], vn, { color: c.accent, width: 2.4, head: 9 });
                LA.arrow3(p, cam, [0, 0, 0], vr, { color: c.blue, width: 2.6, head: 9 });
                LA.arrow3(p, cam, [0, 0, 0], vx, { color: c.gold, width: 3, head: 10 });
                const rowEnd = S.r === 1 ? LA.scale(S.row[0], 2.25) : LA.add(LA.scale(S.row[0], -1.3), LA.scale(S.row[1], 1.3));
                const nulEnd = S.r === 1 ? LA.add(LA.scale(S.nul[0], 1.3), LA.scale(S.nul[1], -1.3)) : LA.scale(S.nul[0], 2.25);
                labelAt3(p, cam, rowEnd, '行空间', { color: c.blue, dx: 6, dy: -8 });
                labelAt3(p, cam, nulEnd, '零空间', { color: c.accent, dx: 6, dy: 8 });
              });
              // 输出
              const y = LA.mv(S.A, vx), KO = M.KO;
              clipRect(p, RX - HW, RX + HW, -HH, HH, () => {
                p.seg(RX - HW, 0, RX + HW, 0, { color: c.axis, width: 1, alpha: 0.45, glow: false });
                p.seg(RX, -HH, RX, HH, { color: c.axis, width: 1, alpha: 0.45, glow: false });
                if (S.col.length === 1) line2(p, RX, 0, S.col[0], 12, { color: c.violet, width: 2.6 });
                else p.rect(RX - HW, -HH, 2 * HW, 2 * HH, { fill: Theme.a('violet', 0.1), stroke: false });
                if (S.left.length === 1) line2(p, RX, 0, S.left[0], 12, { color: c.green, width: 2.2 });
                p.vec(RX, 0, y[0] * KO, y[1] * KO, { color: c.violet, width: 3 });
                p.label('Ax', RX + y[0] * KO, y[1] * KO, { dx: 10, dy: -8, size: 13, math: true, color: c.violet, bg: true });
                if (S.col.length === 1) {
                  const d = S.col[0], e = S.left[0];
                  p.label('列空间', RX - d[0] * 4.1, -d[1] * 4.1, { dx: 10, align: 'left', size: 12, color: c.violet, bg: true });
                  p.label('左零空间', RX + e[0] * 3.6, e[1] * 3.6, { dy: 12, align: 'center', size: 12, color: c.green, bg: true });
                } else {
                  p.dot(RX, 0, { color: c.green, r: 4.5 });
                  p.label('左零空间 = {0}', RX, 0, { dx: 10, dy: 14, size: 12, color: c.green, bg: true });
                  p.label('列空间 = 整个 ℝ²', RX + HW, -HH, { dx: -10, dy: -14, align: 'right', size: 12, color: c.violet, bg: true });
                }
              });
              frame(p, LX, HW, HH, '输入 ℝ³', c.gold);
              frame(p, RX, HW, HH, '输出 ℝ²', c.violet);
              p.arrow(-0.18, 0, 0.18, 0, { color: c.ink2, width: 1.4, head: 7, glow: false });
              p.label('A', 0, 0, { dy: -13, align: 'center', size: 14, math: true, color: c.ink2 });
              p.texPx('mA', 'A=' + texM(S.A), p.X(LX + HW) - 8, p.Y(HH) + 8, { ax: 1, ay: 0, size: 12.5, bg: true });
            },
          });
          LA.orbit(p, view, { minPitch: -0.5, maxPitch: 1.35 });
          p.handle({
            color: 'blue', r: 6.5,
            get: () => (cam ? toWorld(p, cam, xr()) : [LX, 0]),
            set: (X, Y) => {
              const S = cur().S, px = p.X(X), py = p.Y(Y);
              if (S.row.length === 1) { const s = pickLine(cam, px, py, [0, 0, 0], S.row[0]); if (s != null) cr = [U.clamp(s, -1.6, 1.6)]; }
              else { const st = pickPlane(cam, px, py, [0, 0, 0], S.row[0], S.row[1]), L0 = Math.hypot(st[0], st[1]); cr = L0 > 1.6 ? st.map(v => v * 1.6 / L0) : st; }
              upd();
            },
          });
          p.handle({
            color: 'gold', r: 7.5,
            get: () => (cam ? toWorld(p, cam, xx()) : [LX, 0]),
            set: (X, Y) => {
              const S = cur().S, px = p.X(X), py = p.Y(Y), base = xr();
              if (S.nul.length === 2) { const st = pickPlane(cam, px, py, base, S.nul[0], S.nul[1]), L0 = Math.hypot(st[0], st[1]); cn = L0 > 1.35 ? st.map(v => v * 1.35 / L0) : st; }
              else { const s = pickLine(cam, px, py, base, S.nul[0]); if (s != null) cn = [U.clamp(s, -1.6, 1.6)]; }
              moved = true; upd();
            },
            onEnd: () => { if (moved) award(); },
          });
          const seg = W.seg([{ label: '秩 1', value: 'r1' }, { label: '秩 2', value: 'r2' }], { value: mode, onChange: v => { mode = v; cr = MODES[v].cr.slice(); cn = MODES[v].cn.slice(); upd(); } });
          const reset = W.btn('$\\vec x$ 回原处', () => { cr = cur().cr.slice(); cn = cur().cn.slice(); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(seg, reset);
          const ro = W.readouts(fig); ro.classList.add('z4f-ro');
          const rX = W.readout('$\\vec x$', { parent: ro, color: 'gold' });
          const rR = W.readout('行空间分量 $\\vec x_r$', { parent: ro, color: 'blue' });
          const rN = W.readout('零空间分量 $\\vec x_n$', { parent: ro, color: 'accent' });
          const rY = W.readout('$A\\vec x=A\\vec x_r$', { parent: ro, color: 'violet' });
          function award() {
            if (told) return;
            told = true; ctx.award('d6-four');
            more(ctx, text, W.callout(null, { kind: 'good', title: '零空间分量被压成了零', text: '金点在金色的一片里怎么走，$A\\vec x$ 都停在原处：这一整片都是同一个方程 $A\\vec x=\\vec b$ 的解，彼此只差一个零空间向量。能改变输出的，只有行空间分量。' }));
          }
          function upd() {
            const S = cur().S, vx = xx();
            rX.set(fv(vx)); rR.set(fv(xr())); rN.set(fv(xn())); rY.set(fv(LA.mv(S.A, vx)));
            F.setCaption(mode === 'r1' ? '秩 1：行空间 1 维、零空间 2 维（$1+2=3$）；列空间 1 维、左零空间 1 维（$1+1=2$）。'
              : '秩 2：行空间 2 维、零空间 1 维（$2+1=3$）；列空间 2 维、左零空间 0 维（$2+0=2$）。');
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：互相垂直 ================= */
      {
        id: 'perp', kind: 'lesson', title: '互相垂直',
        render(body, ctx) {
          /* ---------- 第一节：行空间 ⊥ 零空间 ---------- */
          const { text, fig } = L.split(body);
          W.why(text, { text: '上一幕的图里，行空间与零空间恰好垂直，列空间与左零空间也恰好垂直。是这两个例子凑巧，还是每个矩阵都这样？要把 $\\vec x$ 干干净净地拆成两份，靠的就是这个垂直。' });
          U.paras(text, [
            '把 $A\\ct{\\vec x}=\\vec 0$ 一行一行写开：第一行与 $\\vec x$ 的内积是 0，第二行与 $\\vec x$ 的内积是 0……',
            '$$A\\ct{\\vec x}=\\begin{bmatrix}\\ck{\\text{第 1 行}}\\cdot\\ct{\\vec x}\\\\ \\ck{\\text{第 2 行}}\\cdot\\ct{\\vec x}\\end{bmatrix}=\\begin{bmatrix}0\\\\0\\end{bmatrix}$$',
            '所以零空间里的向量与**每一行**都垂直，于是与行的**每一个组合**也垂直：$\\ct{N(A)}\\perp\\ck{C(A^{\\mathsf T})}$。',
            '反过来也对：与每一行都垂直的向量，代进每个方程都得 0，它就在零空间里。零空间不只是"垂直于"行空间——它是**所有**与行空间垂直的向量，叫行空间的**正交补**。',
          ]);
          W.keybox(text, { title: '正交补', tex: '\\ct{N(A)}=\\ck{C(A^{\\mathsf T})}^{\\perp},\\qquad \\ci{N(A^{\\mathsf T})}=\\cb{C(A)}^{\\perp}', note: '$V^{\\perp}$ 读作"$V$ 的正交补"：与 $V$ 里每个向量都垂直的所有向量。第二个等式是把第一个用在 $A^{\\mathsf T}$ 上：$A^{\\mathsf T}\\vec y=\\vec 0$ 说 $\\vec y$ 与 $A$ 的每一列都垂直。' });
          U.paras(text, [
            '右图：拖动{x|金色向量} $\\vec w$（它的端点在一个球面上滑动）。读数是它与两行的内积。把它拖进{t|朱色}的零空间，两个内积**同时**变成 0；它在{k|行空间}里的分量也随之消失。',
          ]);
          W.reveal(text, {
            label: '想一想：$x$ 轴与 $y$ 轴互相垂直，它们互为正交补吗？',
            text: [
              '不是。在 $\\mathbb R^3$ 里，与 $x$ 轴垂直的是**整个** $yz$ 平面；$y$ 轴只是其中一条线，两者维数加起来只有 2，凑不满 3。',
              '正交补要"垂直"，还要"凑满"。行空间与零空间正好凑满：$r+(n-r)=n$。第五章说补空间有很多个，正交补却只有一个——所以每个 $\\vec x$ 都**唯一地**写成 $\\ck{\\vec x_r}+\\ct{\\vec x_n}$，$\\ck{\\vec x_r}$ 就是 $\\vec x$ 在行空间上的投影（卷三）。',
            ],
          });

          let mode = 'r2', w = [0.9, -0.3, 1.1], cam = null, told = false;
          const R0 = 1.55;
          const MODES = { r2: { S: S2, rows: A2 }, r1: { S: S1, rows: A1 } };
          w = LA.scale(w, R0 / LA.norm(w));
          const view = { yaw: -1.78, pitch: 0.45 };
          const F = W.figure(fig, { title: '与每一行都垂直', legend: [['blue', '行 · 行空间'], ['accent', '零空间'], ['gold', '$\\vec w$']] });
          const p = new Plot(F.body, {
            xmin: -3.2, xmax: 3.2, ymin: -2.5, ymax: 2.5, equal: true, height: 330, grid: false, axes: false,
            draw(p) {
              const c = C(), M = MODES[mode], S = M.S;
              cam = LA.camFit(p, view, { fit: 1.95, center: [0, 0, 0.05] });
              LA.axes3(p, cam, { len: 1.9, alpha: 0.28, mono: true });
              // 球面的轮廓
              const O = cam.P(0, 0, 0);
              p.px(g => { g.strokeStyle = Theme.a(c.ink2, 0.18); g.lineWidth = 1; g.setLineDash([3, 4]); g.beginPath(); g.arc(O[0], O[1], R0 * cam.o.scale, 0, TAU); g.stroke(); g.setLineDash([]); });
              if (S.r === 2) linePlane(p, cam, S.nul[0], S.row, { lineColor: c.accent, planeColor: c.blue, L: 2.1, R: 1.75, planeFill: 0.1 });
              else linePlane(p, cam, S.row[0], S.nul, { lineColor: c.blue, planeColor: c.accent, L: 2.1, R: 1.75, lineAlpha: 0.55, lineWidth: 1.6 });
              // 各行（缩小 1/3）
              M.rows.forEach((r, i) => LA.arrow3(p, cam, [0, 0, 0], LA.scale(r, 1 / 3), { color: c.blue, width: 2.6, head: 9, label: '第 ' + (i + 1) + ' 行', labelOpts: { size: 12, color: c.blue } }));
              // w 的两个分量
              const wr = comb(S.row, S.row.map(q => LA.dot(q, w)), 3), wn = LA.sub(w, wr);
              LA.line3(p, cam, [wr, w], { color: c.accent, width: 1.3, alpha: 0.7, dash: [4, 4], glow: false });
              LA.line3(p, cam, [wn, w], { color: c.blue, width: 1.3, alpha: 0.7, dash: [4, 4], glow: false });
              if (LA.norm(wr) > 0.02) LA.dot3(p, cam, wr[0], wr[1], wr[2], { color: c.blue, r: 3.5 });
              if (LA.norm(wn) > 0.02) LA.dot3(p, cam, wn[0], wn[1], wn[2], { color: c.accent, r: 3.5 });
              LA.arrow3(p, cam, [0, 0, 0], w, { color: c.gold, width: 3, head: 10 });
              const inN = LA.norm(wr) < 1e-6;
              if (inN) labelAt3(p, cam, w, '在零空间里', { color: c.accent, dx: 12, dy: 12 });
              p.labelPx('拖动空白处旋转', 12, p.H - 14, { size: 11, color: c.muted });
            },
          });
          LA.orbit(p, view, { minPitch: -0.5, maxPitch: 1.35 });
          p.handle({
            color: 'gold', r: 7.5,
            get: () => (cam ? toWorld(p, cam, w) : [0, 0]),
            set: (X, Y) => {
              let q = pickSphere(cam, p.X(X), p.Y(Y), R0);
              // 离零空间很近时吸进去
              const S = MODES[mode].S, qn = comb(S.nul, S.nul.map(v => LA.dot(v, q)), 3);
              if (LA.norm(qn) > 1e-9 && LA.norm(LA.sub(q, qn)) < 0.2) q = LA.scale(qn, R0 / LA.norm(qn));
              w = q; upd();
            },
          });
          const seg = W.seg([{ label: '秩 2：零空间是线', value: 'r2' }, { label: '秩 1：零空间是面', value: 'r1' }], { value: mode, onChange: v => { mode = v; upd(); } });
          F.controls.append(seg);
          const ro = W.readouts(fig);
          const r1 = W.readout('第 1 行 · $\\vec w$', { parent: ro, color: 'blue' });
          const r2 = W.readout('第 2 行 · $\\vec w$', { parent: ro, color: 'blue' });
          const rWr = W.readout('行空间分量的长', { parent: ro, color: 'blue' });
          const rWn = W.readout('零空间分量的长', { parent: ro, color: 'accent' });
          function upd() {
            const M = MODES[mode], S = M.S;
            const d1 = LA.dot(M.rows[0], w), d2 = LA.dot(M.rows[1], w);
            const wr = comb(S.row, S.row.map(q => LA.dot(q, w)), 3);
            r1.set(f2(d1)); r2.set(f2(d2)); rWr.set(f2(LA.norm(wr))); rWn.set(f2(LA.norm(LA.sub(w, wr))));
            const inN = LA.norm(wr) < 1e-6;
            F.setCaption(inN ? '两个内积都是 0：$\\vec w$ 与每一行都垂直，它就在零空间里。' : (mode === 'r2' ? '两行张成蓝色平面（行空间），与它垂直的只有朱色的那条线。' : '两行在同一条直线上（行空间只有 1 维），与它垂直的是整个朱色平面。'));
            if (inN && !told) {
              told = true; ctx.award('d6-perp');
              more(ctx, text, W.callout(null, { kind: 'good', title: '与每一行都垂直 = 在零空间里', text: '$\\vec w$ 落进零空间的那一刻，它与两行的内积同时变成 0，行空间分量也消失了。零空间与行空间互为正交补：维数 ' + (mode === 'r2' ? '$1+2=3$' : '$2+1=3$') + '。' }));
            }
            p.request();
          }
          upd();

          /* ---------- 第二节：约束图案 ⊥ 幻方 ---------- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '**回到幻方。** 第二章把 $3\\times3$ 数阵看成 $\\mathbb R^9$ 的向量，第三章写出了约束矩阵 $C$（' + CMAT.length + ' 行、9 列）：每一行是一条约束，例如"第 2 行的和 − 第 1 行的和 = 0"。所有幻方就是 $C$ 的零空间。',
            '这一章的话翻译过来：每条约束也能画成一个 $3\\times3$ 的"图案"（$+1$ 与 $-1$），它与**任何一个幻方**对应格相乘、再全部相加，结果都是 0——约束图案与幻方垂直。',
            '右图：换一条约束、换一个幻方，这个"内积"总是 0；换成一般的数阵，就不一定了。',
            '独立的约束有 ' + RANK_C + ' 条，它们张成 ' + RANK_C + ' 维的行空间；幻方空间是它的正交补：$' + RANK_C + '+' + (9 - RANK_C) + '=9$。',
          ]);
          let ck = 0, kindM = 'magic', grid = MG.LOSHU.flat();
          const PAT = k => CMAT[k];
          const F2 = W.figure(s2.fig, { title: '约束图案 · 数阵', legend: [['blue', '约束图案'], ['gold', '数阵']] });
          const p2 = new Plot(F2.body, {
            xmin: -6.4, xmax: 6.4, ymin: -2.9, ymax: 2.6, equal: true, height: 260, grid: false, axes: false,
            draw(p) {
              const c = C(), P = PAT(ck), cs = 1.25;
              const cell = (ox, oy, i) => [ox + (i % 3) * cs, oy - Math.floor(i / 3) * cs];
              const L0 = -5.6, R0x = 0.9, top = 1.9;
              for (let i = 0; i < 9; i++) {
                const [x, y] = cell(L0, top, i), v = P[i];
                p.rect(x, y - cs, cs, cs, { fill: v > 0 ? Theme.a('blue', 0.42) : v < 0 ? Theme.a('blue', 0.12) : 'transparent', color: Theme.a(c.ink2, 0.4), width: 1, glow: false });
                if (v) p.label(v > 0 ? '+1' : '−1', x + cs / 2, y - cs / 2, { align: 'center', size: 15, mono: true, color: v > 0 ? c.ink : c.blue });
                const [x2, y2] = cell(R0x, top, i);
                p.rect(x2, y2 - cs, cs, cs, { color: Theme.a(c.ink2, 0.4), width: 1, glow: false });
                p.label(LA.fmt(grid[i], 1), x2 + cs / 2, y2 - cs / 2, { align: 'center', size: 16, mono: true, color: c.gold });
              }
              p.label('·', -1.35, top - 1.5 * cs, { align: 'center', size: 28, color: c.ink2 });
              const ip = LA.dot(P, grid);
              p.label('对应格相乘再相加 = ' + LA.fmt(ip, 2), 0, -2.35, { align: 'center', size: 14, mono: true, color: Math.abs(ip) < 1e-9 ? c.green : c.accent, bg: true });
              p.label(LINE_NAMES[ck + 1] + '的和 − 第 1 行的和', L0 + 1.5 * cs, top + 0.4, { align: 'center', size: 12, color: c.blue });
              p.label(kindM === 'magic' ? (MG.isMagic([grid.slice(0, 3), grid.slice(3, 6), grid.slice(6)]).ok ? '幻方' : '数阵') : '一般的数阵', R0x + 1.5 * cs, top + 0.4, { align: 'center', size: 12, color: c.gold });
            },
          });
          const newGrid = () => {
            if (kindM === 'magic') { const cc = U.randint(-2, 7), a = U.randint(-4, 4), b = U.randint(-4, 4); grid = MG.LUCAS(cc, a, b).flat(); }
            else grid = U.range(9).map(() => U.randint(-4, 9));
          };
          const segK = W.seg([{ label: '幻方', value: 'magic' }, { label: '一般数阵', value: 'any' }], { value: kindM, onChange: v => { kindM = v; newGrid(); upd2(); } });
          const bC = W.btn('换一条约束', () => { ck = (ck + 1) % CMAT.length; upd2(); }, { small: true, icon: 'refresh' });
          const bG = W.btn('换一个数阵', () => { newGrid(); upd2(); }, { small: true, kind: 'quiet' });
          F2.controls.append(segK, bC, bG);
          function upd2() {
            const ip = LA.dot(PAT(ck), grid);
            F2.setCaption('约束 ' + (ck + 1) + ' / ' + CMAT.length + '。' + (kindM === 'magic' ? '幻方在 $C$ 的零空间里，与每一条约束都垂直。' : (Math.abs(ip) < 1e-9 ? '这个数阵碰巧满足这一条约束。' : '不是幻方：总有某条约束与它不垂直。')));
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 4 讲解：什么时候有解 ================= */
      {
        id: 'solvable', kind: 'lesson', title: '什么时候有解',
        render(body, ctx) {
          let seenYes = false, seenNo = false, told = false;
          function seen(ok) {
            if (ok) seenYes = true; else seenNo = true;
            if (seenYes && seenNo && !told) {
              told = true; ctx.award('d6-solv');
            }
          }
          /* ---------- 第一节：相容条件 ---------- */
          const { text, fig } = L.split(body);
          W.why(text, { text: '消元做到最后，常会剩下一行"$0=$ 某个数"。这个数是 0，方程组有解；不是 0，就无解。能不能不消元，直接看出哪些 $\\cb{\\vec b}$ 会出事？' });
          U.paras(text, [
            '$A\\cx{\\vec x}=\\cb{\\vec b}$ 有解，就是说 $\\vec b$ 是某个输出——$\\vec b$ 在**列空间**里。上一幕说列空间是左零空间的正交补，于是：',
          ]);
          W.keybox(text, { title: '相容条件', tex: '\\begin{gathered}A\\cx{\\vec x}=\\cb{\\vec b}\\ \\text{有解}\\iff\\cb{\\vec b}\\in C(A)\\\\ \\iff\\ \\ci{\\vec y}^{\\mathsf T}\\cb{\\vec b}=0\\ \\ \\text{对每个}\\ \\ci{\\vec y}\\in N(A^{\\mathsf T})\\end{gathered}', note: '只要对左零空间的一组基检查就够了：$m-r$ 维的左零空间给出 $m-r$ 条相容条件。' });
          U.paras(text, [
            '为什么？若 $A\\vec x=\\vec b$，两边左乘 $\\ci{\\vec y}^{\\mathsf T}$：$\\ci{\\vec y}^{\\mathsf T}\\cb{\\vec b}=(\\ci{\\vec y}^{\\mathsf T}A)\\cx{\\vec x}=0$。$\\vec y$ 告诉我们怎样把方程组合起来，让左边**全部抵消**；右边也就必须抵消成 0。',
            '还是 $A=\\begin{bmatrix}1&2&2\\\\2&4&4\\end{bmatrix}$。$2\\times$第一个方程 $-$ 第二个方程：左边是 0，右边是 $2b_1-b_2$。左零空间的 $\\ci{\\vec y}=(2,-1)$ 给出唯一的一条相容条件 $2b_1-b_2=0$。',
            '右图拖动{b|紫点} $\\vec b$。读数 $\\ci{\\vec y}^{\\mathsf T}\\vec b$ 量的是它偏出列空间的那一份（{i|绿色}虚线）。拖到紫色直线上（靠近了会吸上去），相容条件成立——有解，而且有无穷多个：零空间是 2 维。',
            '左零空间只有 $\\{\\vec 0\\}$ 时（$r=m$），没有任何相容条件：每个 $\\vec b$ 都有解。',
          ]);
          const yv = [2, -1], ud = S1.col[0], ld = S1.left[0];
          let b = [2.2, 2.6];
          const F = W.figure(fig, { title: '输出 ℝ²：$\\vec b$ 能不能到达', legend: [['violet', '列空间 · $\\vec b$'], ['green', '左零空间']] });
          const p = new Plot(F.body, {
            xmin: -5.5, xmax: 5.5, ymin: -4.2, ymax: 4.2, equal: true, height: 320, grid: true, axes: true, xlabel: 'b₁', ylabel: 'b₂',
            draw(p) {
              const c = C();
              line2(p, 0, 0, ud, 14, { color: c.violet, width: 2.8 });
              line2(p, 0, 0, ld, 14, { color: c.green, width: 2, alpha: 0.85 });
              const t = LA.dot(b, ud), q = LA.scale(ud, t), off = LA.dot(b, ld);
              if (Math.abs(off) > 1e-9) {
                p.seg(q[0], q[1], b[0], b[1], { color: c.green, width: 2, dash: [5, 4] });
                p.dot(q[0], q[1], { color: c.violet, r: 3.5 });
              }
              p.label('列空间 2b₁ − b₂ = 0', -ud[0] * 3.9, -ud[1] * 3.9, { dx: 10, align: 'left', size: 12, color: c.violet, bg: true });
              p.label('左零空间 y = (2, −1)', ld[0] * 4.3, ld[1] * 4.3, { dy: 14, align: 'center', size: 12, color: c.green, bg: true });
              p.label(Math.abs(off) < 1e-9 ? '有解' : '无解', b[0], b[1], { dx: 12, dy: 14, size: 12, color: Math.abs(off) < 1e-9 ? c.violet : c.ink, bg: true });
            },
          });
          p.handle({
            color: 'violet', r: 7, label: 'b',
            get: () => b,
            set: (X, Y) => {
              b = [U.clamp(X, -5, 5), U.clamp(Y, -3.9, 3.9)];
              if (Math.abs(LA.dot(b, ld)) < 0.22) b = LA.scale(ud, LA.dot(b, ud));
              upd();
            },
            onEnd: () => seen(Math.abs(LA.dot(b, yv)) < 1e-9),
          });
          const ro = W.readouts(fig);
          const rB = W.readout('$\\vec b$', { parent: ro, color: 'violet' });
          const rY = W.readout('$\\vec y^{\\mathsf T}\\vec b=2b_1-b_2$', { parent: ro, color: 'green' });
          const rS = W.readout('解', { parent: ro, color: 'gold' });
          function upd() {
            const s = LA.dot(yv, b), ok = Math.abs(s) < 1e-9;
            rB.set(fv(b)); rY.set(f2(s));
            rS.set(ok ? '无穷多个' : '没有');
            F.setCaption(ok ? '消元：第二个方程减去第一个的 2 倍，得 $0=b_2-2b_1=0$。剩下一个方程 $x+2y+2z=b_1$：一整个平面的解。'
              : '消元：第二个方程减去第一个的 2 倍，得 $0=b_2-2b_1=' + f2(-s) + '$——矛盾，无解。');
            p.request();
          }
          upd();

          /* ---------- 第二节：八条线的和能不能随便定 ---------- */
          const s2 = L.split(body);
          U.paras(s2.text, [
            '**回到幻方。** 换一个问题：一个 $3\\times3$ 数阵，能不能让三行、三列、两条对角线的和**分别**等于你指定的八个数？',
            '这是 8 个方程、9 个未知数，右边 $\\cb{\\vec b}$ 是八个指定的和。方程比未知数还少，好像总有解。右图试试：点外面的数，改一条线的目标。',
            '只改一个行和，就无解了。原因是：不论数阵怎么填，三行之和与三列之和**都是九个数的总和**。这句话就是"线和矩阵"左零空间里的向量 $\\ci{\\vec y}=' + texRowV(YL) + '$；相容条件是 $s_1+s_2+s_3=t_1+t_2+t_3$。',
            '幻方的约束矩阵 $C$（每条线的和 − 第一行的和，' + CMAT.length + ' 个方程）也一样。实时算出它的左零空间：$\\ci{\\vec y}=' + texRowV(YC) + '$——第 2、3 行的约束相加，减去三列的约束，左边全部抵消。**这就是那条多余的约束。**',
            CMAT.length + ' 个方程只有 ' + RANK_C + ' 个独立：秩 ' + RANK_C + '，左零空间 $' + CMAT.length + '-' + RANK_C + '=' + (CMAT.length - RANK_C) + '$ 维；幻方空间 $9-' + RANK_C + '=' + (9 - RANK_C) + '$ 维。',
          ]);
          // 线和矩阵去掉"第 3 列"那一行（它是多余的），剩下 7 行线性无关：最小范数的特解
          const KEEP = [0, 1, 2, 3, 4, 6, 7];
          const LK = KEEP.map(i => LSUM[i]);
          const ZB = [MG.basis3[1].flat(), MG.basis3[2].flat()];       // 每条线和为 0 的幻方（零空间）
          let tgt = new Array(8).fill(15), step = 1, extra = [0, 0];
          function solveGrid() {
            const bb = KEEP.map(i => tgt[i]);
            const lam = LA.solve(LA.mul(LK, LA.T(LK)), bb);
            let x = LA.mv(LA.T(LK), lam);
            x = LA.add(x, LA.add(LA.scale(ZB[0], extra[0]), LA.scale(ZB[1], extra[1])));
            const res = LA.norm(LA.sub(LA.mv(LSUM, x), tgt));
            return { x, ok: res < 1e-7 };
          }
          // 目标数的位置（格子在 [−1.5, 1.5]²）
          const TP = [[2.35, 1], [2.35, 0], [2.35, -1], [-1, -2.35], [0, -2.35], [1, -2.35], [2.35, -2.35], [2.35, 2.35]];
          const F2 = W.figure(s2.fig, { title: '指定八条线的和', legend: [['green', '行'], ['accent', '列'], ['violet', '对角线']] });
          const p2 = new Plot(F2.body, {
            xmin: -2.6, xmax: 3.2, ymin: -3.05, ymax: 3.05, equal: true, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C(), S = solveGrid();
              for (let i = 0; i < 9; i++) {
                const x = i % 3 - 1.5, y = 1.5 - Math.floor(i / 3);
                p.rect(x, y - 1, 1, 1, { color: Theme.a(c.ink2, 0.45), width: 1, glow: false });
                p.label(S.ok ? LA.fmt(S.x[i], 2) : '?', x + 0.5, y - 0.5, { align: 'center', size: S.ok ? 15 : 18, mono: true, color: S.ok ? c.gold : c.muted });
              }
              // 两条对角线的方向
              p.seg(-1.5, 1.5, 1.5, -1.5, { color: c.violet, width: 1, alpha: 0.25, dash: [3, 4], glow: false });
              p.seg(1.5, 1.5, -1.5, -1.5, { color: c.violet, width: 1, alpha: 0.25, dash: [3, 4], glow: false });
              TP.forEach(([x, y], i) => {
                const col = c[lineColor(i)];
                p.circle(x, y, 0.42, { fill: Theme.a(lineColor(i), 0.16), color: col, width: 1.4, glow: false });
                p.label(String(tgt[i]), x, y, { align: 'center', size: 14, mono: true, weight: '600', color: col });
              });
              p.label('↘', 1.9, -1.9, { align: 'center', size: 13, color: c.violet });
              p.label('↗', 1.9, 1.9, { align: 'center', size: 13, color: c.violet });
              if (!S.ok) p.label('无解：三行之和 ≠ 三列之和', 0, 2.75, { align: 'center', size: 12.5, color: c.ink, bg: true });
            },
          });
          p2.pointer({
            down(x, y) {
              const k = TP.findIndex(([a, b2]) => Math.hypot(a - x, b2 - y) < 0.5);
              if (k < 0) return;
              tgt[k] += step; extra = [0, 0];
              upd2(); seen(solveGrid().ok);
            },
          });
          const segS = W.seg([{ label: '点一下 +1', value: 1 }, { label: '点一下 −1', value: -1 }], { value: step, onChange: v => { step = v; } });
          const bAlt = W.btn('换一个解', () => { if (solveGrid().ok) { extra = [U.randint(-3, 3), U.randint(-3, 3)]; if (!extra[0] && !extra[1]) extra = [1, -2]; upd2(); } }, { small: true, icon: 'refresh' });
          const bR = W.btn('全部回到 15', () => { tgt = new Array(8).fill(15); extra = [0, 0]; upd2(); }, { small: true, kind: 'quiet' });
          F2.controls.append(segS, bAlt, bR);
          const ro2 = W.readouts(s2.fig);
          const qR = W.readout('三行之和', { parent: ro2, color: 'green' });
          const qC = W.readout('三列之和', { parent: ro2, color: 'accent' });
          const qY = W.readout('$\\vec y^{\\mathsf T}\\vec b$', { parent: ro2 });
          const qS = W.readout('有解吗', { parent: ro2, color: 'gold' });
          function upd2() {
            const sr = tgt[0] + tgt[1] + tgt[2], sc = tgt[3] + tgt[4] + tgt[5], S = solveGrid();
            qR.set(String(sr)); qC.set(String(sc)); qY.set(LA.fmt(LA.dot(YL, tgt), 0)); qS.set(S.ok ? '有（无穷多个）' : '没有');
            F2.setCaption(S.ok ? '格子里是其中一个解。"换一个解"加上一个每条线和为 0 的幻方：解有一整个 2 维的家族（线和矩阵的零空间）。' : '只要三行之和与三列之和不等，怎么填都不行。');
            p2.request();
          }
          upd2();
        },
      },

      /* ================= 5 应用 · 电路：两条基尔霍夫定律 ================= */
      {
        id: 'network', kind: 'world', tag: '电路', title: '两条基尔霍夫定律',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1845 年，还是学生的基尔霍夫（Gustav Kirchhoff）写下了电路的两条定律。在线性代数看来，它们正是一个矩阵的四个子空间。',
            '把电路画成网络：$n$ 个节点、$m$ 条边，每条边定一个方向。**关联矩阵** $M$ 是 $n\\times m$ 的：第 $e$ 列在边 $e$ 的起点写 $+1$、终点写 $-1$。',
          ]);
          L.ul(text, [
            '{t|零空间} $N(M)$：$M\\vec y=\\vec 0$ 说每个节点流出 = 流进——**电流定律**。这样的电流都由**回路电流**叠成，维数 = 独立回路数 $m-n+1$（第五章）。',
            '{i|左零空间} $N(M^{\\mathsf T})$：$M^{\\mathsf T}\\vec u=\\vec 0$ 说每条边两端电势相同——全网同一个电势，1 维。',
            '{k|行空间} $C(M^{\\mathsf T})$：所有电压降 $M^{\\mathsf T}\\vec u$（起点电势 − 终点电势）。它与零空间垂直：沿任何回路，电压降之和为 0——**电压定律**。',
            '{b|列空间} $C(M)$：电流在各节点造成的"净流出"。它与左零空间的 $(1,1,\\dots,1)$ 垂直：所有节点的净流出加起来是 0。',
          ]);
          U.paras(text, [
            '右图：点一个节点，它的电势加 1；点一条边，拆掉或接回；"下一个回路"换一个回路电流。读数最后一格是各边"电压降 × 电流"之和：怎么改，它都是 0。',
            '1952 年，荷兰飞利浦实验室的特勒根（Bernard Tellegen）把这件事写成一条定理：只要电压满足电压定律、电流满足电流定律，$\\sum\\text{电压}\\times\\text{电流}=0$，不管电路里是什么元件。在这一章看来，它就是"行空间 ⊥ 零空间"。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '两条基尔霍夫定律是两对正交补。拆掉几条边让网络断成两块，左零空间就变成 2 维（每一块各有自己的电势），秩降为 $n-2$。' });

          const NP = [[-3.1, 1.3], [0, 2.5], [3.1, 1.3], [2.0, -1.95], [-2.0, -1.95]];
          const NE = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2], [0, 3]];
          let on = [1, 1, 1, 1, 1, 1, 0], u = [3, 2, 0, 1, 2], loopK = 0, phase = 0, flash = 0;
          function sys() {
            const act = NE.map((e, k) => k).filter(k => on[k]);
            const M = NP.map((_, i) => act.map(k => (NE[k][0] === i ? 1 : NE[k][1] === i ? -1 : 0)));
            const r = act.length ? LA.rref(M).rank : 0;
            const N = act.length ? LA.nullspace(M) : [];
            const loops = N.map(v => { const full = zeros(NE.length); act.forEach((k, j) => { full[k] = Math.round(v[j] * 1e9) / 1e9; }); return full; });
            return { act, M, r, loops, comps: NP.length - r };
          }
          let SY = sys();
          const curY = () => (SY.loops.length ? SY.loops[loopK % SY.loops.length] : zeros(NE.length));
          const drop = k => u[NE[k][0]] - u[NE[k][1]];
          const F = W.figure(fig, { title: '一个小网络（示意）', legend: [['gold', '电势'], ['blue', '电压降'], ['accent', '回路电流']] });
          const RN = 0.42;
          const p = new Plot(F.body, {
            xmin: -4.2, xmax: 4.2, ymin: -2.75, ymax: 3.15, equal: true, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C(), y = curY();
              NE.forEach((e, k) => {
                const A = NP[e[0]], B = NP[e[1]], dx = B[0] - A[0], dy = B[1] - A[1], Lk = Math.hypot(dx, dy), ux = dx / Lk, uy = dy / Lk;
                const a = [A[0] + ux * RN, A[1] + uy * RN], b = [B[0] - ux * RN, B[1] - uy * RN];
                if (!on[k]) { p.seg(a[0], a[1], b[0], b[1], { color: c.muted, width: 1.2, alpha: 0.45, dash: [4, 5], glow: false }); return; }
                if (y[k]) p.seg(a[0], a[1], b[0], b[1], { color: c.accent, width: 5, alpha: 0.28, glow: false });
                p.seg(a[0], a[1], b[0], b[1], { color: c.ink2, width: 1.6, alpha: 0.9, glow: false });
                // 方向（起点 → 终点）
                const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
                p.px(g => { g.globalAlpha = 0.9; p._head(p.X(mx + ux * 0.14), p.Y(my + uy * 0.14), Math.atan2(-uy, ux), c.ink2, 8); });
                // 电压降
                const nx = -uy, ny = ux;
                p.label((drop(k) > 0 ? '+' : '') + LA.fmt(drop(k), 0), mx + nx * 0.32, my + ny * 0.32, { align: 'center', size: 12, mono: true, color: c.blue, bg: true, alpha: flash > 0 ? 1 : 0.95 });
                // 电流：沿边移动的点
                if (y[k]) {
                  for (let q = 0; q < 3; q++) {
                    let f = (phase * 0.32 * Math.sign(y[k]) + q / 3) % 1; if (f < 0) f += 1;
                    p.dot(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, { color: c.accent, r: 3.4, ring: 0 });
                  }
                }
              });
              NP.forEach((q, i) => {
                p.circle(q[0], q[1], RN, { fill: Theme.a('gold', flash > 0 ? 0.32 : 0.14), color: c.gold, width: 1.6, glow: false });
                p.label(String(u[i]), q[0], q[1], { align: 'center', size: 15, mono: true, weight: '600', color: c.gold });
              });
              if (!SY.loops.length) p.label('没有回路：电流只能全是 0', 0, -2.55, { align: 'center', size: 12, color: c.muted, bg: true });
            },
          });
          U.loop(dt => { phase += dt; if (flash > 0) flash -= dt; if (SY.loops.length) p.request(); });
          function segDist(P0, A, B) {
            const dx = B[0] - A[0], dy = B[1] - A[1], t = U.clamp(((P0[0] - A[0]) * dx + (P0[1] - A[1]) * dy) / (dx * dx + dy * dy), 0, 1);
            return Math.hypot(P0[0] - A[0] - t * dx, P0[1] - A[1] - t * dy);
          }
          p.pointer({
            down(x, y) {
              const ni = NP.findIndex(q => Math.hypot(q[0] - x, q[1] - y) < RN + 0.08);
              if (ni >= 0) { u[ni] = (u[ni] + 1) % 10; upd(); return; }
              const ek = NE.findIndex(e => segDist([x, y], NP[e[0]], NP[e[1]]) < 0.22);
              if (ek >= 0) { on[ek] = on[ek] ? 0 : 1; SY = sys(); loopK = 0; upd(); }
            },
          });
          const bL = W.btn('下一个回路', () => { loopK++; upd(); }, { small: true, kind: 'accent', icon: 'refresh' });
          const bU = W.btn('电势全部 +1', () => { u = u.map(v => v + 1); if (Math.max(...u) > 9) u = u.map(v => v - 5); flash = 0.9; upd(); }, { small: true });
          const bR = W.btn('重来', () => { on = [1, 1, 1, 1, 1, 1, 0]; u = [3, 2, 0, 1, 2]; loopK = 0; SY = sys(); upd(); }, { small: true, kind: 'quiet' });
          F.controls.append(bL, bU, bR);
          const ro = W.readouts(fig);
          const rr = W.readout('秩 $r$', { parent: ro, color: 'blue' });
          const rl = W.readout('独立回路（零空间）', { parent: ro, color: 'accent' });
          const rc = W.readout('连成几块（左零空间）', { parent: ro, color: 'green' });
          const rt = W.readout('Σ 电压降 × 电流', { parent: ro });
          function upd() {
            const y = curY();
            const tel = NE.reduce((s, e, k) => s + (on[k] ? drop(k) * y[k] : 0), 0);
            rr.set(String(SY.r)); rl.set(String(SY.loops.length)); rc.set(String(SY.comps)); rt.set(LA.fmt(tel, 0));
            const m = SY.act.length;
            F.setCaption(m + ' 条边、' + NP.length + ' 个节点：回路 $' + m + '-' + SY.r + '=' + SY.loops.length + '$ 个' + (SY.loops.length ? '（正在显示第 ' + (loopK % SY.loops.length + 1) + ' 个）' : '') + '。圆里是电势（示意），边旁的蓝字是电压降。' + (SY.comps > 1 ? '网络断成了 ' + SY.comps + ' 块。' : ''));
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 应用 · 会计：借贷相等 ================= */
      {
        id: 'ledger', kind: 'world', tag: '会计', title: '借贷相等',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1494 年，意大利修士、数学家帕乔利（Luca Pacioli）在威尼斯出版了《算术、几何、比与比例概要》。书里有一节专讲威尼斯商人的记账法——**复式记账**第一次被印成书。',
            '复式记账的规矩：每笔交易记两次，一个账户记"借"，另一个账户记"贷"，金额相等。',
            '把借记成正数、贷记成负数，每笔交易就是一个向量（每个账户一个分量），而且分量之和是 0：它与全 1 向量 $\\ci{\\vec 1}=(1,1,\\dots,1)$ 垂直。',
            '把所有交易排成矩阵 $T$ 的各列，就有 $\\ci{\\vec 1}^{\\mathsf T}T=\\vec 0^{\\mathsf T}$：**全 1 向量在 $T$ 的左零空间里**。各账户的余额 $\\cb{\\vec b}$ 是各列之和，落在列空间里，于是 $\\ci{\\vec 1}^{\\mathsf T}\\cb{\\vec b}=0$：借方合计 = 贷方合计。会计结账前做的"试算平衡"，检查的正是这条相容条件。',
            '右图只有三个账户：现金、存货、资本（单位：百元，示意）。合规矩的交易都在紫色平面 $x+y+z=0$ 里，余额也在。按"记下一笔"一步步记账，再按"记错一笔"看两种错误。',
          ]);
          const TX = [
            { name: '店主投入现金 500', v: [5, 0, -5] },
            { name: '用现金买进存货 200', v: [-2, 2, 0] },
            { name: '存货按进价卖出，收现金 80', v: [0.8, -0.8, 0] },
            { name: '店主取回现金 100', v: [-1, 0, 1] },
          ];
          const ERR = [
            { name: '买进存货 300：只记了借方，漏记贷方', v: [0, 3, 0], bad: true },
            { name: '买进存货 300：贷方错记到"资本"', v: [0, 3, -3], bad: true },
          ];
          let entries = [], ei = 0, ni = 0, said = [false, false];
          const view = { yaw: -1.15, pitch: 0.25 };
          const one = [1, 1, 1].map(v => v / Math.sqrt(3)), U1 = [1 / Math.SQRT2, -1 / Math.SQRT2, 0], U2 = [1 / Math.sqrt(6), 1 / Math.sqrt(6), -2 / Math.sqrt(6)];
          const bal = () => entries.reduce((s, e) => LA.add(s, e.v), [0, 0, 0]);
          const F = W.figure(fig, { title: '三个账户的余额（示意）', legend: [['violet', '借贷相等的平面'], ['green', '全 1 方向'], ['gold', '一笔交易']] });
          const p = new Plot(F.body, {
            xmin: -3, xmax: 3, ymin: -2.4, ymax: 2.4, equal: true, height: 320, grid: false, axes: false,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 6.3, center: [0.5, 0.3, -1] });
              LA.axes3(p, cam, { len: 5.6, alpha: 0.3, mono: true, labels: ['现金', '存货', '资本'], neg: true });
              disk3(p, cam, [0, 0, 0], U1, U2, 6.2, { fill: c.violet, color: c.violet, fillAlpha: 0.09, alpha: 0.5, grid: 3, gridAlpha: 0.16 });
              LA.line3(p, cam, [LA.scale(one, -4.2), LA.scale(one, 4.2)], { color: c.green, width: 2, alpha: 0.75 });
              labelAt3(p, cam, LA.scale(one, 4.2), '(1, 1, 1)', { color: c.green, dx: 6, dy: -6, size: 11.5 });
              let s = [0, 0, 0];
              entries.forEach(e => {
                const t = LA.add(s, e.v);
                LA.arrow3(p, cam, s, t, { color: c.gold, width: e.bad ? 2 : 2.6, head: 9, dash: e.bad ? [5, 4] : null });
                s = t;
              });
              const b = s, off = LA.dot(b, [1, 1, 1]);
              if (Math.abs(off) > 1e-9) {
                const q = LA.sub(b, LA.scale([1, 1, 1], off / 3));
                LA.line3(p, cam, [q, b], { color: c.green, width: 2, dash: [4, 4] });
              }
              LA.dot3(p, cam, b[0], b[1], b[2], { color: c.violet, r: 5.5 });
              labelAt3(p, cam, b, '余额 b', { color: c.violet, dx: 10, dy: -10 });
              p.labelPx('拖动画面可以旋转', 12, p.H - 14, { size: 11, color: c.muted });
            },
          });
          LA.orbit(p, view, { minPitch: -0.4, maxPitch: 1.3 });
          const bN = W.btn('记下一笔', () => { if (ni < TX.length) { entries.push(TX[ni++]); upd(TX[ni - 1]); } }, { small: true, kind: 'accent', icon: 'step' });
          const bE = W.btn('记错一笔', () => { const e = ERR[ei % 2]; ei++; entries.push(e); upd(e); explain(ERR.indexOf(e)); }, { small: true });
          const bR = W.btn('重来', () => { entries = []; ni = 0; ei = 0; upd(null); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(bN, bE, bR);
          const ro = W.readouts(fig);
          const rD = W.readout('借方合计', { parent: ro });
          const rC = W.readout('贷方合计', { parent: ro });
          const rO = W.readout('$\\vec 1^{\\mathsf T}\\vec b$', { parent: ro, color: 'green' });
          const rT = W.readout('试算平衡', { parent: ro, color: 'violet' });
          function explain(k) {
            if (said[k]) return; said[k] = true;
            more(ctx, text, k === 0
              ? W.callout(null, { kind: 'think', title: '漏记贷方', text: '余额跳出了紫色平面：$\\vec 1^{\\mathsf T}\\vec b\\ne0$，借方合计比贷方多出 300，试算平衡马上报错。' })
              : W.callout(null, { kind: 'world', title: '记错账户：查不出来', text: '两边都记了，只是贷方记错了账户——这笔错账仍与 $\\vec 1$ 垂直，余额还在平面里，试算平衡**照样通过**。它只检查左零空间这一个方向；要找出这种错，得一笔笔对账。' }));
          }
          function upd(last) {
            const b = bal();
            let deb = 0, cre = 0;
            entries.forEach(e => e.v.forEach(x => { if (x > 0) deb += x; else cre -= x; }));
            const off = LA.dot(b, [1, 1, 1]);
            rD.set(LA.fmt(deb * 100, 0)); rC.set(LA.fmt(cre * 100, 0)); rO.set(LA.fmt(off * 100, 0)); rT.set(Math.abs(off) < 1e-9 ? '通过' : '不平');
            bN.disabled = ni >= TX.length;
            F.setCaption(last ? '刚记下：' + last.name + '（' + fv(last.v.map(x => x * 100), 0) + '）。余额（现金, 存货, 资本）= ' + fv(b.map(x => x * 100), 0) + '。'
              : '借记为正、贷记为负。资本记在贷方，所以是负数。');
            p.request();
          }
          upd(null);
        },
      },

      /* ================= 7 应用 · 化学：原子守恒 ================= */
      {
        id: 'atoms', kind: 'world', tag: '化学', title: '原子守恒',
        render(body, ctx) {
          const SPN = ['CH₄', 'O₂', 'CO', 'CO₂', 'H₂O'];
          const S = [[-2, 0, -1], [-3, -1, -2], [2, -2, 0], [0, 2, 1], [4, 0, 2]];
          const BAD = [-1, -1, 0, 1, 1];
          const SF = S.map((r, i) => [...r, BAD[i]]);
          const Y = { C: [1, 0, 1, 1, 0], H: [4, 0, 0, 0, 2], O: [0, 2, 1, 2, 1] };
          const rankS = LA.rref(S).rank, ln = LA.leftNull(S).length;
          const allIn = Object.values(Y).every(y => LA.norm(LA.mv(LA.T(S), y)) < 1e-12);
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1789 年，拉瓦锡（Antoine Lavoisier）在《化学基本论述》里写下：化学反应前后，物质的总量不变。今天我们说得更细：**每一种元素的原子数**都不变。',
            '把反应写成矩阵。**化学计量矩阵** $S$ 的行是物种、列是反应：第 $j$ 列记下反应 $j$ 进行一份时，每种物种增加多少（被消耗的记负数）。下面是甲烷燃烧的三个反应：',
          ]);
          text.appendChild(el('div', { class: 'math-block z4f-S', html: U.tex('\\begin{aligned}R_1&:\\ 2\\,\\mathrm{CH_4}+3\\,\\mathrm{O_2}\\to2\\,\\mathrm{CO}+4\\,\\mathrm{H_2O}\\\\ R_2&:\\ 2\\,\\mathrm{CO}+\\mathrm{O_2}\\to2\\,\\mathrm{CO_2}\\\\ R_3&:\\ \\mathrm{CH_4}+2\\,\\mathrm{O_2}\\to\\mathrm{CO_2}+2\\,\\mathrm{H_2O}\\end{aligned}', true) }));
          text.appendChild(el('div', { class: 'math-block z4f-S', html: U.tex('S=\\begin{array}{c|rrr} & R_1 & R_2 & R_3\\\\ \\hline ' + SPN.map((n, i) => '\\mathrm{' + ['CH_4', 'O_2', 'CO', 'CO_2', 'H_2O'][i] + '} & ' + S[i].join(' & ')).join(' \\\\ ') + '\\end{array}', true) }));
          U.paras(text, [
            '三个反应各进行 $\\xi_1,\\xi_2,\\xi_3$ 份后，各物种的量是 $\\cx{\\vec c}=\\vec c_0+S\\vec\\xi$。什么量不随反应变？$\\ci{\\vec y}^{\\mathsf T}\\cx{\\vec c}$ 不变，当且仅当 $\\ci{\\vec y}^{\\mathsf T}S=\\vec 0^{\\mathsf T}$——$\\ci{\\vec y}$ 在 $S$ 的**左零空间**里。',
            '每种元素给出一个：$\\ci{\\vec y_{\\mathrm C}}=(1,0,1,1,0)$ 数碳原子，$\\ci{\\vec y_{\\mathrm H}}=(4,0,0,0,2)$ 数氢原子，$\\ci{\\vec y_{\\mathrm O}}=(0,2,1,2,1)$ 数氧原子。$S$ 的秩是 ' + rankS + '（$R_3$ 是 $R_1$、$R_2$ 之和的一半，第三章），左零空间是 $5-' + rankS + '=' + ln + '$ 维——恰好三种元素' + (allIn ? '' : '') + '。',
            '右图：选一个反应，拖滑块让它进行。分子数变来变去，三种原子的数目纹丝不动；"分子总数"却会变——$(1,1,1,1,1)$ 不在左零空间里。最后选"没配平"的方程试试。',
            '**配平化学方程式**，就是要求反应向量与每个原子数向量 $\\vec y$ 垂直——也就是要它落在左零空间的正交补，即列空间里。',
          ]);
          W.callout(text, { kind: 'world', title: '这里的线性代数', text: '守恒量 = 左零空间。化学家拿到一个陌生的反应网络，先算 $S$ 的左零空间：它的维数告诉你有几个独立的守恒量——这些量在任何反应速率下都不变。' });

          const c0 = [4, 10, 0, 0, 0];
          let xi = [0, 0, 0, 0], j = 0;
          const amounts = () => LA.add(c0, LA.mv(SF, xi));
          const atomsOf = c => ({ C: LA.dot(Y.C, c), H: LA.dot(Y.H, c), O: LA.dot(Y.O, c) });
          const TEX = ['R_1:\\ 2\\,\\mathrm{CH_4}+3\\,\\mathrm{O_2}\\to2\\,\\mathrm{CO}+4\\,\\mathrm{H_2O}', 'R_2:\\ 2\\,\\mathrm{CO}+\\mathrm{O_2}\\to2\\,\\mathrm{CO_2}', 'R_3:\\ \\mathrm{CH_4}+2\\,\\mathrm{O_2}\\to\\mathrm{CO_2}+2\\,\\mathrm{H_2O}', '\\mathrm{CH_4}+\\mathrm{O_2}\\to\\mathrm{CO_2}+\\mathrm{H_2O}\\ \\ (\\text{没配平})'];
          const F = W.figure(fig, { title: '一个反应器（示意，单位 mol）', legend: [['gold', '分子'], ['green', '原子']] });
          const p = new Plot(F.body, {
            xmin: -0.9, xmax: 9.0, ymin: -3.6, ymax: 27, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C(), cc = amounts(), at = atomsOf(cc), w = 0.62;
              p.seg(-0.6, 0, 4.6, 0, { color: c.axis, width: 1, glow: false });
              p.seg(5.6, 0, 8.7, 0, { color: c.axis, width: 1, glow: false });
              cc.forEach((v, i) => {
                if (v > 1e-9) p.rect(i - w / 2, 0, w, v, { fill: Theme.a('gold', 0.38), color: c.gold, width: 1.3, glow: false });
                p.label(LA.fmt(v, 2), i, Math.max(v, 0), { dy: -9, align: 'center', size: 11, mono: true, color: c.gold });
                p.label(SPN[i], i, 0, { dy: 13, align: 'center', size: 12.5, color: c.ink2, weight: '600' });
              });
              ['C', 'H', 'O'].forEach((k, i) => {
                const x = 6.2 + i * 1.1, v = at[k], v0 = atomsOf(c0)[k];
                p.rect(x - w / 2, 0, w, v, { fill: Theme.a('green', 0.32), color: c.green, width: 1.3, glow: false });
                if (Math.abs(v - v0) > 1e-9) p.seg(x - w / 2 - 0.12, v0, x + w / 2 + 0.12, v0, { color: c.ink, width: 1.6, dash: [3, 3], glow: false });
                p.label(LA.fmt(v, 2), x, v, { dy: -9, align: 'center', size: 11, mono: true, color: c.green });
                p.label(k + ' 原子', x, 0, { dy: 13, align: 'center', size: 12, color: c.green, weight: '600' });
              });
              p.seg(5.1, -2.6, 5.1, 26, { color: c.ink2, width: 1, alpha: 0.3, dash: [3, 5], glow: false });
              p.label('分子', 2, 25.5, { align: 'center', size: 12, color: c.muted });
              p.label('原子', 7.3, 25.5, { align: 'center', size: 12, color: c.muted });
              p.texPx('rx', TEX[j], p.W / 2, 24, { size: 13, bg: true });
            },
          });
          const sl = W.slider({ label: '反应进度 $\\xi$', min: 0, max: 3, step: 0.05, value: 0, onInput: v => { setXi(v); } });
          const seg = W.seg(['$R_1$', '$R_2$', '$R_3$', '没配平'].map((s, i) => ({ label: s, value: i })), { value: j, onChange: v => { j = v; sl.value = xi[j]; upd(); } });
          const bR = W.btn('重来', () => { xi = [0, 0, 0, 0]; sl.value = 0; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(seg, sl, bR);
          /** 让第 j 个反应进行到 v 份；保证每种物种都不为负 */
          function setXi(v) {
            const others = xi.slice(); others[j] = 0;
            const base = LA.add(c0, LA.mv(SF, others));
            let lo = 0, hi = 3;
            base.forEach((b, i) => { const s = SF[i][j]; if (s > 0) lo = Math.max(lo, -b / s); else if (s < 0) hi = Math.min(hi, b / -s); });
            xi[j] = U.clamp(v, lo, Math.max(lo, hi));
            if (Math.abs(xi[j] - v) > 1e-9) sl.value = xi[j];
            upd();
          }
          const ro = W.readouts(fig);
          const rC = W.readout('碳原子', { parent: ro, color: 'green' });
          const rH = W.readout('氢原子', { parent: ro, color: 'green' });
          const rO = W.readout('氧原子', { parent: ro, color: 'green' });
          const rM = W.readout('分子总数', { parent: ro, color: 'gold' });
          let toldBad = false;
          function upd() {
            const cc = amounts(), at = atomsOf(cc);
            rC.set(LA.fmt(at.C, 2)); rH.set(LA.fmt(at.H, 2)); rO.set(LA.fmt(at.O, 2)); rM.set(LA.fmt(cc.reduce((s, v) => s + v, 0), 2));
            F.setCaption(j === 3 ? '没配平的"反应"：氢原子少了、氧原子多了（虚线是原来的数目）。它的向量不与 $\\vec y_{\\mathrm H}$、$\\vec y_{\\mathrm O}$ 垂直。'
              : '初始：4 mol 甲烷、10 mol 氧气。三个反应怎么组合，原子的柱子都不动。');
            if (j === 3 && xi[3] > 0 && !toldBad) {
              toldBad = true;
              more(ctx, text, W.callout(null, { kind: 'think', title: '没配平的方程', text: '$\\mathrm{CH_4}+\\mathrm{O_2}\\to\\mathrm{CO_2}+\\mathrm{H_2O}$ 的向量是 $(-1,-1,0,1,1)$：与 $\\vec y_{\\mathrm C}$ 垂直（碳守恒），与 $\\vec y_{\\mathrm H}$、$\\vec y_{\\mathrm O}$ 不垂直。配平成 $R_3$ 才行。' }));
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 趣题：造一个矩阵 ================= */
      {
        id: 'count', kind: 'puzzle', title: '造一个矩阵',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '四个子空间的维数只看三个数：$m$、$n$ 和 $r$。右边是一个 $3\\times4$ 的矩阵（$m=3$，$n=4$）。点一个格子，它的数就在 $0\\to1\\to2\\to-1\\to0$ 之间循环；读数实时给出四个维数。',
            '旁边是它的行最简形：{k|蓝色}的列有主元，{t|朱色}的列没有——每个自由的列给出零空间的一个基向量。',
            '下面的任务一个接一个出现。有的任务**做不到**——这时按"做不到"。',
          ]);
          const TASKS = [
            { t: '让零空间是 **2 维**。', ok: d => d.nul === 2 },
            { t: '让左零空间只剩 $\\{\\vec 0\\}$（**0 维**）。', ok: d => d.left === 0 },
            { t: '让零空间 **3 维**、左零空间 **2 维**。', ok: d => d.nul === 3 && d.left === 2 },
            { t: '让零空间只剩 $\\{\\vec 0\\}$（**0 维**）。', impossible: true },
          ];
          let ti = 0, Mx = [[1, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
          const CYC = [0, 1, 2, -1];
          const dims = () => { const r = LA.rref(Mx).rank; return { r, row: r, nul: 4 - r, col: r, left: 3 - r }; };
          const taskBox = el('div', { class: 'z4f-task' });
          text.appendChild(taskBox);
          function paintTask() {
            if (ti >= TASKS.length) { taskBox.className = 'z4f-task done'; taskBox.innerHTML = '<div class="t-k">全部完成</div>' + U.md('四个任务都完成了。'); return; }
            taskBox.className = 'z4f-task';
            taskBox.innerHTML = '<div class="t-k">任务 ' + (ti + 1) + ' / ' + TASKS.length + '</div>' + U.md(TASKS[ti].t);
          }
          const F = W.figure(fig, { title: '一个 3×4 的矩阵', legend: [['blue', '主元列'], ['accent', '自由列']] });
          const CS = 1.25, LX0 = -6.4, RX0 = 1.0, TOP = 1.75;
          const p = new Plot(F.body, {
            xmin: -7, xmax: 6.6, ymin: -2.9, ymax: 2.75, equal: true, height: 270, grid: false, axes: false,
            draw(p) {
              const c = C(), { R, pivots } = LA.rref(Mx);
              for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
                const x = LX0 + j * CS, y = TOP - i * CS;
                p.rect(x, y - CS, CS, CS, { fill: Mx[i][j] ? Theme.a('gold', 0.14) : 'transparent', color: Theme.a(c.ink2, 0.45), width: 1, glow: false });
                p.label(LA.fmt(Mx[i][j], 0), x + CS / 2, y - CS / 2, { align: 'center', size: 17, mono: true, color: Mx[i][j] ? c.gold : c.muted });
                const x2 = RX0 + j * CS, piv = pivots.includes(j);
                p.rect(x2, y - CS, CS, CS, { fill: Theme.a(piv ? 'blue' : 'accent', 0.08), color: Theme.a(c.ink2, 0.3), width: 1, glow: false });
                p.label(LA.frac(R[i][j]), x2 + CS / 2, y - CS / 2, { align: 'center', size: 14, mono: true, color: Math.abs(R[i][j]) < 1e-12 ? c.muted : (piv ? c.blue : c.accent) });
              }
              for (let j = 0; j < 4; j++) {
                const piv = pivots.includes(j);
                p.label(piv ? '主元' : '自由', RX0 + (j + 0.5) * CS, TOP + 0.32, { align: 'center', size: 11.5, color: piv ? c.blue : c.accent, weight: '600' });
              }
              p.label('A（点格子改数）', LX0 + 2 * CS, TOP - 3 * CS - 0.45, { align: 'center', size: 12, color: c.gold });
              p.label('行最简形', RX0 + 2 * CS, TOP - 3 * CS - 0.45, { align: 'center', size: 12, color: c.ink2 });
              p.label('→', -0.55, TOP - 1.5 * CS, { align: 'center', size: 20, color: c.muted });
            },
          });
          p.pointer({
            down(x, y) {
              const j = Math.floor((x - LX0) / CS), i = Math.floor((TOP - y) / CS);
              if (i < 0 || i > 2 || j < 0 || j > 3) return;
              Mx[i][j] = CYC[(CYC.indexOf(Mx[i][j]) + 1) % CYC.length];
              upd(); check();
            },
          });
          const bNo = W.btn('做不到', () => {
            if (ti >= TASKS.length) return;
            if (TASKS[ti].impossible) {
              more(ctx, text, W.callout(null, { kind: 'good', title: '对，做不到', text: '秩 $r$ 不会超过行数 3，所以零空间至少 $4-3=1$ 维：4 个未知数、最多 3 个独立方程，总有一个自由变量。**列比行多的矩阵，零空间一定不只有 $\\vec 0$。**' }));
              ti++; paintTask(); finale();
            } else ctx.toast('其实做得到——再试试');
          }, { small: true });
          const bZ = W.btn('清零', () => { Mx = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]; upd(); check(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(bNo, bZ);
          const ro = W.readouts(fig);
          const rr = W.readout('行空间', { parent: ro, color: 'blue' });
          const rn = W.readout('零空间', { parent: ro, color: 'accent' });
          const rc = W.readout('列空间', { parent: ro, color: 'violet' });
          const rl = W.readout('左零空间', { parent: ro, color: 'green' });
          let fin = false;
          function check() {
            if (ti >= TASKS.length || TASKS[ti].impossible) return;
            if (TASKS[ti].ok(dims())) { ctx.toast('✓ 任务 ' + (ti + 1) + ' 完成'); ti++; paintTask(); }
          }
          function finale() {
            if (fin || ti < TASKS.length) return;
            fin = true;
            more(ctx, text, W.reveal(null, {
              label: '为什么 $r+(n-r)=n$？',
              text: [
                '每一列要么有主元（$r$ 列），要么没有（$n-r$ 列）——右边的蓝列与朱列加起来正好 4 列。',
                '每个自由的列给出零空间的一个基向量，所以零空间是 $n-r$ 维；主元所在的行给出行空间的基，$r$ 维。从几何上看：行空间与零空间互为正交补，一起凑满 $\\mathbb R^n$。',
              ],
            }));
          }
          function upd() {
            const d = dims();
            rr.set(String(d.row)); rn.set(String(d.nul)); rc.set(String(d.col)); rl.set(String(d.left));
            F.setCaption('秩 $r=' + d.r + '$：行空间 $r$、零空间 $4-r$、列空间 $r$、左零空间 $3-r$。');
            p.request();
          }
          paintTask(); upd();
        },
      },

      /* ================= 9 高观点：二择一 ================= */
      {
        id: 'fredholm', kind: 'deep', title: '二择一',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '方阵（方程与未知数一样多）的时候，"有没有解"和"有几个解"其实是同一个问题的两面。未知数多到无穷——未知的是一整个函数——这件事还成立吗？' });
          U.paras(text, [
            '1903 年，瑞典数学家弗雷德霍姆（Ivar Fredholm）在《数学学报》（Acta Mathematica）上发表论文，研究这样的**积分方程**：未知的是函数 $\\varphi$，',
            '$$\\varphi(x)-\\lambda\\int_0^1K(x,t)\\,\\varphi(t)\\,dt=f(x).$$',
            '积分可以看成"无穷多项的和"：把 $[0,1]$ 切成 $n$ 小段、积分换成 $n$ 项之和（《瞬息》卷二），它就变成 $n$ 个方程、$n$ 个未知数的方程组 $(I-\\lambda K)\\vec\\varphi=\\vec f$。弗雷德霍姆仿照行列式造出一个"无穷阶的行列式"，看它是不是 0。',
            '他证明了**二择一**：要么对每个 $f$ 都恰有一个解；要么齐次方程（$f=0$）有不是 0 的解——这时 $f$ 必须满足一些相容条件才有解。',
            '有限维里，这就是本章的图。$A$ 是方阵（$m=n$）时，零空间与左零空间一样大：',
          ]);
          W.keybox(text, { title: '方阵的二择一', tex: '\\dim\\ct{N(A)}=n-r=m-r=\\dim\\ci{N(A^{\\mathsf T})}', note: '压扁了几维，就多出几条相容条件。没有压扁（$r=n$），就没有相容条件，每个 $\\vec b$ 恰有一个解。' });
          U.paras(text, [
            '右图：$A=I-\\lambda K$，$K$ 是一个固定的 $2\\times2$ 矩阵（示意）。拖滑块改变 $\\lambda$：上方是 $\\det A$ 的曲线；它碰到 0 的那一刻，左边出现{t|零空间}，右边同时出现{i|左零空间}——一样的维数。',
            '这时再拖{b|紫点} $\\vec b$：它必须落在{b|列空间}上才有解，而且解有无穷多个（{x|金色直线}）。',
            '希尔伯特读到这篇论文后，从 1904 年起在哥廷根接着研究积分方程；第一章提到的无穷维空间，就是从这里长出来的。',
          ]);
          const K = [[0.6, 0.8], [0.2, 0]];
          const LSTAR = 1.25;
          let lam = 0.4, b = [1.1, 0.5], toldS = false;
          const Am = () => [[1 - lam * K[0][0], -lam * K[0][1]], [-lam * K[1][0], 1 - lam * K[1][1]]];
          const det = l => (1 - l * K[0][0]) * (1 - l * K[1][1]) - l * l * K[0][1] * K[1][0];
          const sing = () => Math.abs(lam - LSTAR) < 1e-9;
          const LX = -5, RX = 5, HW = 4.55, HH = 2.55, PY = -2.15, KI = 1.05, KB = 1.55;
          const lx = l => -8.6 + (l + 1) / 4 * 17.2, dy = d => 3.45 + d * 0.62;
          const nulD = [4 / Math.sqrt(17), 1 / Math.sqrt(17)], colD = [Math.SQRT1_2, -Math.SQRT1_2], leftD = [Math.SQRT1_2, Math.SQRT1_2];
          const F = W.figure(fig, { title: '$A=I-\\lambda K$', legend: [['blue', '$\\det A$'], ['accent', '零空间'], ['violet', '列空间 · $\\vec b$'], ['green', '左零空间'], ['gold', '解']] });
          const p = new Plot(F.body, {
            xmin: -10, xmax: 10, ymin: -4.9, ymax: 5.2, equal: true, height: 340, grid: false, axes: false,
            draw(p) {
              const c = C(), A = Am();
              // 上：det 曲线
              p.seg(lx(-1), dy(0), lx(3), dy(0), { color: c.axis, width: 1, glow: false });
              [-1, 0, 1, 2, 3].forEach(v => p.label(String(v), lx(v), dy(0), { dy: 10, align: 'center', size: 10.5, num: true, color: c.muted }));
              const pts = []; for (let k = 0; k <= 120; k++) { const l = -1 + 4 * k / 120; pts.push([lx(l), dy(det(l))]); }
              p.path(pts, { color: c.blue, width: 2.2 });
              p.dot(lx(LSTAR), dy(0), { color: c.accent, r: 3.5, ring: 0 });
              p.seg(lx(lam), dy(-2.5), lx(lam), dy(1.7), { color: c.gold, width: 1, alpha: 0.5, dash: [4, 4], glow: false });
              p.dot(lx(lam), dy(det(lam)), { color: c.gold, r: 5 });
              p.label('det A', lx(-1), dy(1.5), { dx: 2, size: 12, color: c.blue });
              p.label('λ', lx(3), dy(0), { dx: 6, size: 13, math: true, color: c.ink2 });
              // 下：两块面板
              clipRect(p, LX - HW, LX + HW, PY - HH, PY + HH, () => {
                p.seg(LX - HW, PY, LX + HW, PY, { color: c.axis, width: 1, alpha: 0.4, glow: false });
                p.seg(LX, PY - HH, LX, PY + HH, { color: c.axis, width: 1, alpha: 0.4, glow: false });
                if (sing()) {
                  line2(p, LX, PY, nulD, 9, { color: c.accent, width: 2.4 });
                  if (Math.abs(LA.dot(b, leftD)) < 1e-9) {
                    const t = LA.dot(b, colD) / Math.hypot(0.25, 0.25), xp = [t, 0];   // 特解：A·(t,0) = t·(0.25, −0.25)
                    p.seg(LX + (xp[0] - nulD[0] * 9) * KI, PY + (xp[1] - nulD[1] * 9) * KI, LX + (xp[0] + nulD[0] * 9) * KI, PY + (xp[1] + nulD[1] * 9) * KI, { color: c.gold, width: 2.4 });
                  }
                } else {
                  const x = LA.solve(A, b);
                  const vx = x[0] * KI, vy = x[1] * KI, inside = Math.abs(vx) < HW - 0.2 && Math.abs(vy) < HH - 0.2;
                  if (inside) { p.vec(LX, PY, vx, vy, { color: c.gold, width: 2.6 }); p.label('x', LX + vx, PY + vy, { dx: 8, dy: -8, size: 13, math: true, color: c.gold, bg: true }); }
                  else { const s = Math.min((HW - 0.3) / Math.abs(vx || 1e-9), (HH - 0.3) / Math.abs(vy || 1e-9)); p.vec(LX, PY, vx * s, vy * s, { color: c.gold, width: 2, dash: [5, 4] }); p.label('解跑出了画面', LX, PY - HH, { dy: -12, align: 'center', size: 11.5, color: c.gold, bg: true }); }
                }
              });
              clipRect(p, RX - HW, RX + HW, PY - HH, PY + HH, () => {
                p.seg(RX - HW, PY, RX + HW, PY, { color: c.axis, width: 1, alpha: 0.4, glow: false });
                p.seg(RX, PY - HH, RX, PY + HH, { color: c.axis, width: 1, alpha: 0.4, glow: false });
                if (sing()) {
                  line2(p, RX, PY, colD, 9, { color: c.violet, width: 2.6 });
                  line2(p, RX, PY, leftD, 9, { color: c.green, width: 2.2 });
                } else p.rect(RX - HW, PY - HH, 2 * HW, 2 * HH, { fill: Theme.a('violet', 0.08), stroke: false });
                p.vec(RX, PY, b[0] * KB, b[1] * KB, { color: c.violet, width: 2.6 });
              });
              frame(p, LX, HW, HH, '输入：解 x', c.gold, PY);
              frame(p, RX, HW, HH, '输出：b', c.violet, PY);
              p.arrow(-0.2, PY, 0.2, PY, { color: c.ink2, width: 1.4, head: 7, glow: false });
              p.label('A', 0, PY, { dy: -12, align: 'center', size: 13, math: true, color: c.ink2 });
            },
          });
          p.handle({
            color: 'violet', r: 7, label: 'b',
            get: () => [RX + b[0] * KB, PY + b[1] * KB],
            set: (X, Y) => {
              b = [U.clamp((X - RX) / KB, -2.7, 2.7), U.clamp((Y - PY) / KB, -1.5, 1.5)];
              if (sing() && Math.abs(LA.dot(b, leftD)) < 0.14) b = LA.scale(colD, LA.dot(b, colD));
              upd();
            },
          });
          const sl = W.slider({ label: '$\\lambda$', min: -1, max: 3, step: 0.01, value: lam, onInput: v => { lam = Math.abs(v - LSTAR) < 0.045 ? LSTAR : v; if (lam === LSTAR) sl.value = LSTAR; upd(); } });
          F.controls.append(sl);
          const ro = W.readouts(fig);
          const rD = W.readout('$\\det A$', { parent: ro, color: 'blue' });
          const rN = W.readout('零空间', { parent: ro, color: 'accent' });
          const rL = W.readout('左零空间', { parent: ro, color: 'green' });
          const rS = W.readout('解', { parent: ro, color: 'gold' });
          function upd() {
            const s = sing(), on = s && Math.abs(LA.dot(b, leftD)) < 1e-9;
            rD.set(s ? '0' : f2(det(lam)));
            rN.set(s ? '1 维' : '0 维'); rL.set(s ? '1 维' : '0 维');
            rS.set(!s ? '唯一' : on ? '无穷多' : '没有');
            F.setCaption(!s ? '$\\det A\\ne0$：每个 $\\vec b$ 恰有一个解。$\\lambda$ 越靠近 1.25，解越敏感。'
              : (on ? '$\\vec b$ 在列空间上：金色直线上的每一点都是解（彼此差一个零空间向量）。' : '$\\lambda=1.25$：$\\det A=0$。零空间与左零空间同时出现，都是 1 维；$\\vec b$ 不在紫线上就无解。'));
            if (s && !toldS) {
              toldS = true;
              more(ctx, text, W.callout(null, { kind: 'deep', title: '同时出现', text: '$\\det A$ 碰到 0，零空间与左零空间一起从 $\\{\\vec 0\\}$ 长成一条线——方阵上，"解不唯一"与"不是每个 $\\vec b$ 都有解"总是同时发生。弗雷德霍姆证明，他的积分方程也是这样。' }));
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '四个子空间练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '五道题：维数、左零空间、相容条件、电路，最后回到幻方。',
            '每道题第一次就答对，记一分：五分 ✦✦✦，四分 ✦✦，其余 ✦。',
          ]);
          const AQ = [[1, 2], [2, 4], [3, 6]];
          const GN = [[0, 0], [2, 0], [4, 0], [0, 2], [2, 2], [4, 2]];
          const GE = [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5], [0, 4], [1, 5]];
          const QS = [
            { kind: 'num', view: BP.view, q: '$A$ 是 $4\\times6$ 的矩阵，秩为 3。它的**零空间**是几维？', ans: 3, label: '$\\dim N(A)=$', hint: '零空间在 $\\mathbb R^n$ 里，维数是 $n-r$。', sol: '$n-r=6-3=3$。右图：行空间 3、零空间 3（加起来 6），列空间 3、左零空间 1（加起来 4）。' },
            { kind: 'mc', view: [-1.8, 4.8, -1, 6.8], q: '$A=\\begin{bmatrix}1&2\\\\2&4\\\\3&6\\end{bmatrix}$。下面哪个向量在它的**左零空间**里？', options: ['$(1,1,-1)$', '$(1,2,3)$', '$(2,1,0)$', '$(3,0,1)$'], answer: 0, cols: 2, explain: '$\\vec y^{\\mathsf T}A=\\vec 0^{\\mathsf T}$ 就是"各行按 $\\vec y$ 组合起来得 $\\vec 0$"：第 1 行 + 第 2 行 − 第 3 行 $=(1,2)+(2,4)-(3,6)=(0,0)$。右图：三支箭头首尾相接，回到原点。' },
            { kind: 'mc', view: [-6, 6, -4, 4], q: '还是这个 $A$。方程组 $A\\cx{\\vec x}=\\cb{(2,4,5)}$ 有几个解？', options: ['唯一解', '无解', '无穷多解'], answer: 1, cols: 3, explain: '用上一题的 $\\vec y=(1,1,-1)$：第 1 个方程 + 第 2 个 − 第 3 个，左边抵消成 0，右边是 $2+4-5=1$。$0=1$，矛盾：相容条件 $\\vec y^{\\mathsf T}\\vec b=0$ 不成立，无解。' },
            { kind: 'num', view: [-1.2, 5.2, -1.4, 3.2], q: '右图的电路网络连通，有 6 个节点、9 条边。关联矩阵的**零空间**（独立的回路电流）是几维？', ans: 4, label: '回路数 =', hint: '秩是 $n-1$（左零空间只有"全网同一个电势"这 1 维）；零空间是 $m-r$。', sol: '秩 $r=6-1=5$，零空间 $m-r=9-5=4$：右图的四个小三角形各是一个独立回路。' },
            { kind: 'mc', view: [-2.6, 3.4, -2.7, 2.5], q: '幻方的约束矩阵 $C$ 是 $' + CMAT.length + '\\times9$ 的，秩为 ' + RANK_C + '。它的**左零空间**是几维？', options: ['0 维', '1 维', '2 维', '3 维'], answer: CMAT.length - RANK_C, cols: 4, explain: '$m-r=' + CMAT.length + '-' + RANK_C + '=' + (CMAT.length - RANK_C) + '$。那个左零向量是 $' + texRowV(YC) + '$：第 2、3 行的约束相加，减去三列的约束，左边全部抵消——"三行之和 = 三列之和"，一条多余的约束。' },
          ];
          let qi = 0, score = 0, revealed = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -6, xmax: 6, ymin: -4, ymax: 4, equal: true, height: 330, grid: false, axes: false,
            draw(p) {
              const c = C();
              if (qi === 0) drawBigPicture(p, { m: 4, n: 6, r: 3, hide: revealed ? [] : [1] });
              else if (qi === 1) {
                const R = AQ;
                if (!revealed) R.forEach((r, i) => { p.vec(0, 0, r[0], r[1], { color: c.blue, width: 2.6 - i * 0.3 }); p.label('第 ' + (i + 1) + ' 行', r[0], r[1], { dx: 10, size: 12, color: c.blue, bg: true }); });
                else {
                  p.vec(0, 0, 1, 2, { color: c.blue, width: 2.6 }); p.vec(1, 2, 2, 4, { color: c.blue, width: 2.6 }); p.vec(3, 6, -3, -6, { color: c.green, width: 2.6 });
                  p.label('+ 第 1 行', 0.5, 1, { dx: 10, size: 12, color: c.blue, bg: true });
                  p.label('+ 第 2 行', 2, 4, { dx: 10, size: 12, color: c.blue, bg: true });
                  p.label('− 第 3 行', 1.5, 3, { dx: -12, align: 'right', size: 12, color: c.green, bg: true });
                }
                p.dot(0, 0, { color: c.ink, r: 3.5, ring: 0 });
              } else if (qi === 2) {
                const rows = ['x+2y=\\cb{2}', '2x+4y=\\cb{4}', '3x+6y=\\cb{5}'];
                rows.forEach((s, i) => p.texPx('q3' + i, s, p.W / 2, p.H / 2 - 70 + i * 34, { size: 19 }));
                if (revealed) p.texPx('q3r', '\\ci{(1)+(2)-(3)}:\\quad 0=\\cb{2+4-5}=1', p.W / 2, p.H / 2 + 60, { size: 18, bg: true });
              } else if (qi === 3) {
                if (revealed) [[0, 1, 4], [0, 4, 3], [1, 2, 5], [1, 5, 4]].forEach((t, k) => {
                  p.poly(t.map(i => GN[i]), { fill: Theme.a('accent', 0.16), stroke: false });
                  const cx = (GN[t[0]][0] + GN[t[1]][0] + GN[t[2]][0]) / 3, cy = (GN[t[0]][1] + GN[t[1]][1] + GN[t[2]][1]) / 3;
                  p.label(String(k + 1), cx, cy, { align: 'center', size: 14, num: true, weight: '600', color: c.accent });
                });
                GE.forEach(([a, b2]) => p.seg(GN[a][0], GN[a][1], GN[b2][0], GN[b2][1], { color: c.ink2, width: 1.8, glow: false }));
                GN.forEach(q => p.circle(q[0], q[1], 0.22, { fill: Theme.a('gold', 0.3), color: c.gold, width: 1.5, glow: false }));
              } else {
                for (let i = 0; i < 9; i++) {
                  const x = i % 3 - 1.5, y = 1.5 - Math.floor(i / 3);
                  p.rect(x, y - 1, 1, 1, { color: Theme.a(c.ink2, 0.45), width: 1, glow: false });
                }
                if (revealed) {
                  [1, 2].forEach(r => p.rect(-1.5, 1.5 - r - 1 + 0.08, 3, 0.84, { fill: Theme.a('green', 0.2), stroke: false }));
                  [0, 1, 2].forEach(k => p.rect(-1.5 + k + 0.08, -1.5, 0.84, 3, { fill: Theme.a('accent', 0.14), stroke: false }));
                  p.label('+', 1.95, 0, { align: 'center', size: 15, color: c.green, weight: '700' });
                  p.label('+', 1.95, -1, { align: 'center', size: 15, color: c.green, weight: '700' });
                  [0, 1, 2].forEach(k => p.label('−', -1 + k, -2.05, { align: 'center', size: 15, color: c.accent, weight: '700' }));
                  p.label('（第 2 行 − 第 1 行）+（第 3 行 − 第 1 行）− 三个（列 − 第 1 行）= 0', 0.4, 2.15, { align: 'center', size: 11, color: c.ink2, bg: true });
                } else p.label('7 条约束：每条线的和 − 第 1 行的和 = 0', 0.4, 2.15, { align: 'center', size: 11.5, color: c.ink2, bg: true });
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
            const q = QS[i], box = el('div', { class: 'z4f-q' });
            if (q.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + q.q);
              W.numInput(box, {
                label: q.label, answer: q.ans, tol: 1e-6, placeholder: '整数',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + q.hint : '答案是 ' + q.ans); },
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
            ['d6-four', 'd6-perp', 'd6-solv'].forEach(id => ctx.award(id));
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '五题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '四块的维数、谁和谁垂直、什么时候有解，你都看得清清楚楚。' : '再做一遍：先数出秩 $r$，再问 $\\vec b$ 与左零空间垂直吗。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 11 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：四个基本子空间',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到幻方。第三章算出约束矩阵 $C$（$' + CMAT.length + '\\times9$）的秩是 ' + RANK_C + '；这一章看清了为什么不是 ' + CMAT.length + '：$C$ 的**左零空间**不是 $\\{\\vec 0\\}$。',
              '那个左零向量 $' + texRowV(YC) + '$ 把约束组合成 $0=0$：第 2、3 行的约束相加，减去三列的约束——"三行之和 = 三列之和"，数阵怎么填都成立。它是一条多余的约束，所以秩是 $' + CMAT.length + '-1=' + RANK_C + '$，幻方空间是 $9-' + RANK_C + '=' + (9 - RANK_C) + '$ 维。',
              '而 ' + RANK_C + ' 条独立约束张成的行空间，正是幻方空间的正交补：每个 $3\\times3$ 数阵都唯一地拆成"约束图案的组合"加"一个幻方"，$' + RANK_C + '+' + (9 - RANK_C) + '=9$。',
            ],
            extra(text) {
              W.keybox(text, { title: '这一章的一张图', tex: '\\begin{gathered}\\mathbb R^n=\\ck{C(A^{\\mathsf T})}\\oplus\\ct{N(A)}\\\\ \\mathbb R^m=\\cb{C(A)}\\oplus\\ci{N(A^{\\mathsf T})}\\end{gathered}', note: '两个直和都是垂直的：维数 $r+(n-r)=n$，$r+(m-r)=m$。$A$ 把行空间一对一地送到列空间，把零空间压成 $\\vec 0$。' });
            },
            notes: [
              '**四个子空间**：行空间 $C(A^{\\mathsf T})$、零空间 $N(A)$ 在 $\\mathbb R^n$ 里，维数 $r$、$n-r$；列空间 $C(A)$、左零空间 $N(A^{\\mathsf T})$ 在 $\\mathbb R^m$ 里，维数 $r$、$m-r$。',
              '**正交补**：$A\\vec x=\\vec 0$ 就是"$\\vec x$ 与每一行垂直"，所以 $N(A)=C(A^{\\mathsf T})^{\\perp}$；同理 $N(A^{\\mathsf T})=C(A)^{\\perp}$。每个 $\\vec x$ 唯一地写成 $\\vec x_r+\\vec x_n$。',
              '**相容条件**：$A\\vec x=\\vec b$ 有解 ⇔ $\\vec b$ 与左零空间垂直；$m-r$ 维的左零空间给出 $m-r$ 条条件。有解时，解 = 一个特解 + 零空间。',
              '电路：电流定律是零空间，电压定律是行空间，两者垂直（特勒根定理）；"全网同一个电势"是左零空间。',
              '复式记账：每笔交易与全 1 向量垂直，试算平衡就是检查 $\\vec 1^{\\mathsf T}\\vec b=0$。化学：原子数向量组成化学计量矩阵的左零空间。',
              '方阵上，零空间与左零空间一样大：要么每个 $\\vec b$ 恰有一个解，要么齐次方程有非零解（弗雷德霍姆的二择一）。',
            ],
            next: '第七章：在里面打转。把洛书转 90°、翻个面，还是幻方——这些变换把幻方空间送回它自己：不变子空间。',
          });
        },
      },
    ],
  });
})();
