/* =========================================================
   《纵横》卷一 · 第二章 凑出来（线性组合、张成与基）
   ---------------------------------------------------------
   幕表：
    1 maxwell   · story    · 三种颜色的光
    2 comb      · lesson   · 线性组合                     → 卡 a2-comb
    3 spanning  · lesson   · 张成（两节：平面 / 三维）      → 卡 a2-span
    ＋ 长镜头「凑出一个平面」插在第 3 幕之后（js/v1/films/f2-span.js）
    + subspace  · lesson   · 子空间（两节：定义、张成是子空间、反例与例题 + 三维"关得住吗" / 先猜再揭晓的七个集合）→ 卡 a2-sub
    5 chicken   · puzzle   · 鸡兔同笼
    6 indep     · lesson   · 线性无关                     → 卡 a2-indep
    7 balance   · world（化学）  · 配平化学方程式
    8 diet      · world（营养学）· 最便宜的一日三餐
    9 cones     · world（生物学）· 为什么三原色就够
   10 basis     · lesson   · 基与维数                     → 卡 a2-basis
   11 rnbasis   · lesson   · ℝⁿ 的基与维数（引理、定理与证明；ℝ⁴ 向量编辑器：逐列的秩）→ 卡 a2-rn
   12 music     · deep     · 音色：无穷维的向量（并入"不只是箭头"：多项式的系数、声音的采样值也是一列数；采样开关）
   13 highdim   · deep     · 高维的反直觉（三节：球与立方体 / 随机方向几乎垂直 / 平行坐标）→ 卡 a2-hd
   14 quiz      · challenge（3 星）· 凑数练习（第 6 题：ℝ⁴ 中三个向量张成几维）
   15 milestone · reward   · 里程碑：用几列凑出一列
   色彩：绿 第一个向量 / î，朱 第二个 / ĵ，蓝 第三个 / k̂，金 系数，紫 组合的结果 / 目标。
        maxwell、cones 两幕里的红、绿、蓝光按真实的光色画，不是语义色。
        subspace：集合（直线、平面、卦限）紫，取的两个向量 u、v 金，u+v、ku 还在集合里蓝、跑出去朱（这一幕没有 ĵ）。
        rnbasis、highdim：第 4 个起的向量 / 分量 / 坐标轴用墨色；张成的维数、理论曲线紫；highdim 里单位球蓝，撒点与选中金。
   （+ 为增补的幕：subspace 与 music 的"不只是箭头"见 zongheng/SPEC-v2-plus.md；新幕的工具写在 Book.chapter 之前的"增补"一节。）
   规格见 zongheng/VOLUME1.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;

  Book.card({ id: 'a2-comb', chapter: 'span', name: '线性组合', formula: '\\cx{c_1}\\ci{\\vec v_1}+\\cx{c_2}\\cj{\\vec v_2}', desc: '把几个向量各自伸缩（乘一个数），再加起来。解方程组，就是找凑法。' });
  Book.card({ id: 'a2-span', chapter: 'span', name: '张成', formula: '\\operatorname{span}\\{\\vec v_1,\\vec v_2\\}=\\{\\cx{c_1}\\vec v_1+\\cx{c_2}\\vec v_2\\}', desc: '所有线性组合的全体：一个点、一条线、一个平面，或整个空间。' });
  Book.card({ id: 'a2-sub', chapter: 'span', name: '子空间', formula: '\\vec u,\\vec v\\in V\\ \\Rightarrow\\ \\vec u+\\vec v\\in V,\\ \\ c\\,\\vec u\\in V', desc: '$\\mathbb R^n$ 里非空、对加法和数乘封闭的集合，一定含 $\\vec 0$。$\\{\\vec 0\\}$、过原点的直线与平面、整个空间都是；任何一组向量的张成都是子空间。不过原点的直线、第一象限、两条直线的并都不是。' });
  Book.card({ id: 'a2-indep', chapter: 'span', name: '线性无关', formula: '\\cx{c_1}\\vec v_1+\\cdots+\\cx{c_n}\\vec v_n=\\vec 0\\;\\Rightarrow\\;\\cx{c_1}=\\cdots=\\cx{c_n}=0', desc: '一个也不多余：只有系数全取 0，才凑得出零向量。' });
  Book.card({ id: 'a2-basis', chapter: 'span', name: '基与维数', formula: '\\vec x=\\cx{c_1}\\vec b_1+\\cdots+\\cx{c_n}\\vec b_n', desc: '线性无关、又能张成整个空间的一组向量叫基；每个向量的坐标唯一。基里有几个向量，空间就是几维。' });
  Book.card({ id: 'a2-rn', chapter: 'span', name: 'ℝⁿ 的基与维数', formula: 'k>n\\ \\Rightarrow\\ \\vec v_1,\\dots,\\vec v_k\\in\\mathbb R^n\\ \\text{线性相关}', desc: '$\\mathbb R^n$ 中多于 $n$ 个向量必相关；$n$ 个向量：线性无关 ⇔ 张成 $\\mathbb R^n$ ⇔ 是一组基。所以 $\\mathbb R^n$ 的基都恰有 $n$ 个向量。每加一个向量，张成的维数至多加 1。' });
  Book.card({ id: 'a2-hd', chapter: 'span', name: '高维的反直觉', formula: '\\frac{V_n}{2^n}\\to0,\\qquad \\cos\\theta\\approx\\pm\\frac{1}{\\sqrt n}', desc: '高维的球只占外切立方体的极小一部分，体积几乎都在表皮里；随手取的两个方向几乎垂直。平行坐标：$\\mathbb R^n$ 的一个点 ↔ 一条折线。' });

  /* 本章额外的几条样式（只用 style.css 里已有的变量） */
  if (!document.getElementById('css-z1-span')) {
    document.head.appendChild(el('style', { id: 'css-z1-span', text: [
      '.span-eq { padding: 8px 14px 9px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 15px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.span-eq .katex { font-size: 1.02em; }',
      '.span-coefs { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px 4px; font-size: 15px; color: var(--ink); }',
      '.span-coefs .sc { display: inline-flex; align-items: center; gap: 3px; }',
      '.span-coefs .sc-b { width: 24px; height: 24px; padding: 0; border-radius: 50%; border: 1px solid color-mix(in srgb, var(--rule) 85%, transparent); background: transparent; color: var(--ink-2); font: 500 15px/1 var(--sans); cursor: pointer; }',
      '.span-coefs .sc-b:hover { border-color: var(--gold); color: var(--gold); }',
      '.span-coefs .n { min-width: 1.5em; text-align: center; font: 600 15px var(--mono); color: var(--gold); }',
      '.span-coefs .mol { margin-right: 6px; }',
      '.span-coefs .op { color: var(--muted); padding: 0 4px; }',
      '.span-quote { margin: .2em 0 .9em; padding: 2px 0 2px 14px; border-left: 2px solid var(--gold-line); font-family: var(--serif); color: var(--ink-2); }',
      '.span-gps { padding: 12px 8px 10px; text-align: center; font-size: 13.5px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.span-gps .katex { font-size: 1em; }',
      '.span-gps-check { padding: 0 14px 10px; font: 500 12.5px/1.7 var(--sans); color: var(--ink-2); text-align: center; }',
      '.span-q .quiz-opts { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
      '.span-fb { min-height: 1.4em; font: 500 13.5px/1.6 var(--sans); color: var(--muted); }',
      '.span-fb.no { color: var(--accent); }',
      '.span-fb.ok { color: var(--green); }',
    ].join('\n') }));
  }

  /* ---------- 小工具 ---------- */
  const f2 = v => U.fmt(v, 2, { fixed: true });
  const f1 = v => U.fmt(v, 1, { fixed: true });
  const pair = (v, d = 2) => '(' + U.fmt(v[0], d, { fixed: true }) + ', ' + U.fmt(v[1], d, { fixed: true }) + ')';
  const cross2 = (a, b) => a[0] * b[1] - a[1] * b[0];
  /** 解 c1·a + c2·b = t；共线时返回 null */
  function solve2(a, b, t) {
    const d = cross2(a, b);
    if (Math.abs(d) < 1e-9) return null;
    return [cross2(t, b) / d, cross2(a, t) / d];
  }
  const snapTo = (v, s) => Math.round(v / s) * s;
  const texV = (v, mac, d = 2) => LA.texVec(v, mac, { dec: d });
  /** TeX 里的数：负号用 ASCII（LA.fmt 给的是 Unicode 减号） */
  const tx = (v, d = 2) => LA.fmt(v, d).replace(/−/g, '-');
  /** 像素半径固定的圆圈（横纵比例不同的坐标系里也是正圆） */
  function ringPx(p, x, y, r, color, width = 1.8) {
    const px = p.X(x), py = p.Y(y);
    p.px(g => { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.stroke(); });
  }
  /** 一行一次方程的 TeX：coefs·names = rhs（系数 ±1 省略，0 不写） */
  function eqRow(coefs, names, rhs) {
    let s = '', first = true;
    coefs.forEach((a, k) => {
      if (Math.abs(a) < 1e-12) return;
      const mag = LA.fmt(Math.abs(a), 2);
      s += (a < 0 ? '-' : first ? '' : '+') + (mag === '1' ? '' : mag) + names[k];
      first = false;
    });
    if (first) s = '0';
    return s + '=' + LA.texNum(rhs, { dec: 2 });
  }
  /** 带系数的一项：系数金色；first 为真时不写前导 + */
  function term(c, vecTex, first) {
    const mag = LA.fmt(Math.abs(c), 2);
    return (c < 0 ? '-' : first ? '' : '+') + (mag === '1' ? '' : '\\cx{' + mag + '}\\,') + vecTex;
  }
  /** 图框里、控件上方的一行公式 */
  function eqStrip(F) {
    const e = el('div', { class: 'span-eq' });
    F.el.insertBefore(e, F.controls);
    return e;
  }
  /** 过原点、方向 v 的淡直线 */
  function lineThrough(p, v, color, alpha = 0.22) {
    const n = Math.hypot(v[0], v[1]);
    if (n < 1e-9) return;
    const k = 40 / n;
    p.seg(-v[0] * k, -v[1] * k, v[0] * k, v[1] * k, { color, width: 1, alpha, glow: false });
  }
  /** 把手柄拖到的点限制在视窗内 */
  const clampIn = (p, x, y, m = 0.2) => [U.clamp(x, p.v.xmin + m, p.v.xmax - m), U.clamp(y, p.v.ymin + m, p.v.ymax - m)];
  /** 三维里淡淡的坐标轴 */
  function axes3m(p, cam, len, labs) {
    const c = C();
    [[len, 0, 0], [0, len, 0], [0, 0, len]].forEach((e, i) => {
      LA.line3(p, cam, [[0, 0, 0], e], { color: c.axis, width: 1, alpha: 0.85, glow: false });
      if (labs && labs[i]) { const q = cam.P(e[0] * 1.1, e[1] * 1.1, e[2] * 1.1); p.labelPx(labs[i], q[0], q[1], { size: 12, color: c.muted, align: 'center' }); }
    });
  }
  /** 三维里的一张"薄片"：o ± R·u ± R·v 的平行四边形，可带格线 */
  function sheet(p, cam, o, u, v, R, opt = {}) {
    const c = C(), a = opt.alpha != null ? opt.alpha : 1;
    const P = (s, t) => LA.add(o, LA.add(LA.scale(u, s), LA.scale(v, t)));
    LA.poly3(p, cam, [P(-R, -R), P(R, -R), P(R, R), P(-R, R)], { fill: c.violet, fillAlpha: (opt.fillAlpha || 0.13) * a, color: c.violet, width: 1, alpha: 0.55 * a, glow: false });
    if (opt.grid) {
      const n = opt.grid;
      for (let k = -n; k <= n; k++) {
        const s = R * k / n;
        LA.line3(p, cam, [P(s, -R), P(s, R)], { color: c.blue, width: 1, alpha: 0.28 * a, glow: false });
        LA.line3(p, cam, [P(-R, s), P(R, s)], { color: c.blue, width: 1, alpha: 0.28 * a, glow: false });
      }
    }
  }
  const unit3 = v => LA.scale(v, 1 / LA.norm(v));
  /** 第 i 个分量 / 第 i 个向量的颜色：前三个绿、朱、蓝，第 4 个起墨色 */
  const compCol = i => C()[['green', 'accent', 'blue'][i] || 'ink2'];
  /** 行最简形（部分主元）：返回 { R, piv }，piv 是主元所在的列 */
  function rref(M0) {
    const A = M0.map(r => r.slice()), m = A.length, n = A[0].length, piv = [];
    let r = 0;
    for (let c = 0; c < n && r < m; c++) {
      let p = r;
      for (let i = r + 1; i < m; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i;
      if (Math.abs(A[p][c]) < 1e-9) continue;
      [A[r], A[p]] = [A[p], A[r]];
      const pv = A[r][c];
      for (let j = 0; j < n; j++) A[r][j] /= pv;
      for (let i = 0; i < m; i++) if (i !== r && A[i][c]) { const f = A[i][c]; for (let j = 0; j < n; j++) A[i][j] -= f * A[r][j]; }
      piv.push(c); r++;
    }
    return { R: A, piv };
  }
  /** 交给导演的追加段落（不在幻灯片里时直接接在文字栏后面） */
  function more(ctx, text, els) { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); }

  /* ---------- 颜色：sRGB ↔ 视锥响应 LMS（第 1、9 幕用） ---------- */
  const lin = c => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const gam = c => { c = U.clamp(c, 0, 1); return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; };
  const rgbCss = (r, g, b) => 'rgb(' + Math.round(255 * gam(r)) + ',' + Math.round(255 * gam(g)) + ',' + Math.round(255 * gam(b)) + ')';
  // 线性 RGB → LMS（Viénot、Brettel、Mollon 1999 常用的近似矩阵），每行归一化使白色 = (1, 1, 1)
  const LMS_RAW = [[17.8824, 43.5161, 4.11935], [3.45565, 27.1554, 3.86714], [0.0299566, 0.184309, 1.46709]];
  const LMS_SUM = LMS_RAW.map(r => r[0] + r[1] + r[2]);
  const LMS = LMS_RAW.map((r, i) => r.map(v => v / LMS_SUM[i]));
  const LMS_INV = LA.inv(LMS);
  // 缺少 M 视锥（绿色盲）的常用模拟：M 由 L 与 S 推出 M′ = 0.494207 L + 1.24827 S（原始单位），换成归一化单位
  const KD = [0.494207 * LMS_SUM[0] / LMS_SUM[1], 1.24827 * LMS_SUM[2] / LMS_SUM[1]];
  const toLMS = rgb255 => LA.mv(LMS, rgb255.map(v => lin(v / 255)));
  const lmsCss = q => { const r = LA.mv(LMS_INV, q); return rgbCss(r[0], r[1], r[2]); };
  const squashM = (q, t) => [q[0], U.lerp(q[1], KD[0] * q[0] + KD[1] * q[2], t), q[2]];
  const LIGHT = { r: '#ff5a48', g: '#43d36e', b: '#5b8cff' };   // 画板上的"真实"光色

  /* =========================================================
     增补（SPEC-v2-plus）：子空间（插在 spanning 与长镜头之后）
     ========================================================= */
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const sc3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  /** 与 a 垂直的单位向量里，最接近 ref 的那个 */
  const perpTo = (a, ref) => unit3(sub3(ref, sc3(a, LA.dot(a, ref))));
  /** 三维点 → 画布世界坐标（画布用 0..1 的世界坐标，手柄要这个） */
  const toW = (p, cam, q) => { const P = cam.P(q[0], q[1], q[2]); return [p.ix(P[0]), p.iy(P[1])]; };
  /** 平面 c0 + a·e1 + b·e2 上投影到像素 (X, Y) 的点：仿射映射，直接解 2×2；平面几乎侧对屏幕时返回 null */
  function pickPlane(cam, c0, e1, e2, X, Y) {
    const o = cam.P(...c0), a = cam.P(...add3(c0, e1)), b = cam.P(...add3(c0, e2));
    const J = [[a[0] - o[0], b[0] - o[0]], [a[1] - o[1], b[1] - o[1]]];
    const d = J[0][0] * J[1][1] - J[0][1] * J[1][0], s = J[0][0] ** 2 + J[0][1] ** 2 + J[1][0] ** 2 + J[1][1] ** 2;
    if (Math.abs(d) < 0.06 * s) return null;
    const rx = X - o[0], ry = Y - o[1];
    return [(J[1][1] * rx - J[0][1] * ry) / d, (-J[1][0] * rx + J[0][0] * ry) / d];
  }
  /** 直线 c0 + t·d 上投影到像素 (X, Y) 的点的参数 t */
  function pickLine(cam, c0, d, X, Y) {
    const o = cam.P(...c0), q = cam.P(...add3(c0, d));
    const dx = q[0] - o[0], dy = q[1] - o[1], L2 = dx * dx + dy * dy;
    return L2 < 1e-6 ? null : ((X - o[0]) * dx + (Y - o[1]) * dy) / L2;
  }
  /** 平面片 c0 ± R·e1 ± R·e2，带淡格线 */
  function patch3(p, cam, c0, e1, e2, R, col, o = {}) {
    const P = (a, b) => add3(c0, add3(sc3(e1, a), sc3(e2, b)));
    LA.poly3(p, cam, [P(-R, -R), P(R, -R), P(R, R), P(-R, R)], { fill: col, fillAlpha: o.fillAlpha != null ? o.fillAlpha : 0.13, color: col, width: 1.1, alpha: 0.75, glow: false });
    const n = 4;
    for (let k = 1; k < n; k++) {
      const t = -R + 2 * R * k / n;
      LA.line3(p, cam, [P(t, -R), P(t, R)], { color: col, width: 1, alpha: 0.22, glow: false });
      LA.line3(p, cam, [P(-R, t), P(R, t)], { color: col, width: 1, alpha: 0.22, glow: false });
    }
  }
  /** 第一卦限（x, y, z ≥ 0）：三块四分之一平面 + 三条正半轴 */
  function octant3(p, cam, R, col) {
    const faces = [[[0, 0, 0], [R, 0, 0], [R, R, 0], [0, R, 0]], [[0, 0, 0], [R, 0, 0], [R, 0, R], [0, 0, R]], [[0, 0, 0], [0, R, 0], [0, R, R], [0, 0, R]]];
    faces.forEach(f => LA.poly3(p, cam, f, { fill: col, fillAlpha: 0.08, color: col, width: 1, alpha: 0.35, glow: false }));
    [[R, 0, 0], [0, R, 0], [0, 0, R]].forEach(e => LA.line3(p, cam, [[0, 0, 0], e], { color: col, width: 2.4, alpha: 0.9 }));
  }
  /** 一条很长的直线 c0 + t·d */
  const line3L = (p, cam, c0, d, col, w = 3) => LA.line3(p, cam, [add3(c0, sc3(d, -3.6)), add3(c0, sc3(d, 3.6))], { color: col, width: w });
  /** 原点不在集合里时，在原点画一个朱圈 */
  function ring0(p, cam) {
    const o = cam.P(0, 0, 0), c = C();
    p.px(g => { g.beginPath(); g.arc(o[0], o[1], 8, 0, Math.PI * 2); g.lineWidth = 1.6; g.strokeStyle = c.accent; g.stroke(); });
  }
  const lab3 = (p, cam, q, s, o) => { const P = cam.P(q[0], q[1], q[2]); p.labelPx(s, P[0] + (o && o.dx != null ? o.dx : 9), P[1] + (o && o.dy != null ? o.dy : -10), Object.assign({ size: 13.5, bg: true, math: true }, o)); };
  const OKs = s => '<span style="color:var(--blue)">' + s + '</span>';
  const NOs = s => '<span style="color:var(--accent)">' + s + '</span>';

  const SC_SUBSPACE = {
    id: 'subspace', kind: 'lesson', title: '子空间',
    render(body, ctx) {
      const st = ctx.state;
      /* ---- 第一节：定义、定理、反例 ---- */
      const A = L.split(body);
      W.why(A.text, { text: '上一幕里，向量张成的是过原点的一条直线、一个平面，或整个空间。这些"张成出来的东西"有一个共同点：**里面的向量相加、伸缩，跑不出去。**把这个共同点单独拿出来，就得到线性代数里最常用的一类集合。' });
      U.paras(A.text, ['设 $V$ 是 $\\mathbb R^n$ 里的一些向量组成的集合。从 $V$ 里任取两个向量相加、任取一个向量乘任意一个数，结果总还在 $V$ 里，就说 $V$ 对加法和数乘**封闭**。']);
      W.keybox(A.text, {
        title: '定义 · ℝⁿ 的子空间',
        tex: 'V\\subseteq\\mathbb R^n\\ \\text{是子空间}\\iff\\begin{cases}V\\ \\text{非空}\\\\[2pt] \\cx{\\vec u},\\cx{\\vec v}\\in V\\ \\Rightarrow\\ \\cx{\\vec u}+\\cx{\\vec v}\\in V\\\\[2pt] \\cx{\\vec u}\\in V,\\ c\\in\\mathbb R\\ \\Rightarrow\\ c\\,\\cx{\\vec u}\\in V\\end{cases}',
        note: '推论：子空间一定含零向量——取 $V$ 里任意一个 $\\vec u$ 和 $c=0$，$0\\cdot\\vec u=\\vec 0$ 就在 $V$ 里。所以**不含 $\\vec 0$ 的集合一定不是子空间**，这是最快的检查。',
      });
      U.paras(A.text, ['**例子**　只有零向量的 $\\{\\vec 0\\}$；过原点的直线 $\\{t\\vec d:\\ t\\in\\mathbb R\\}$；过原点的平面；整个 $\\mathbb R^n$。最小的和最大的也都算。']);
      W.keybox(A.text, {
        title: '定理 · 张成都是子空间',
        tex: '\\vec v_1,\\dots,\\vec v_k\\in\\mathbb R^n\\ \\Longrightarrow\\ \\operatorname{span}\\{\\vec v_1,\\dots,\\vec v_k\\}\\ \\text{是}\\ \\mathbb R^n\\ \\text{的子空间}',
        note: '反过来也对（附卷证明）：$\\mathbb R^n$ 的每个子空间都是某几个向量的张成。所以三维空间的子空间只有四种：原点、过原点的直线、过原点的平面、整个空间。',
      });
      W.steps(A.text, [
        '非空：$0\\vec v_1+\\cdots+0\\vec v_k=\\vec 0$ 在张成里。',
        '加法：设 $\\vec u=a_1\\vec v_1+\\cdots+a_k\\vec v_k$，$\\vec w=b_1\\vec v_1+\\cdots+b_k\\vec v_k$，则 $\\vec u+\\vec w=(a_1+b_1)\\vec v_1+\\cdots+(a_k+b_k)\\vec v_k$，还是 $\\vec v_1,\\dots,\\vec v_k$ 的组合。',
        '数乘：$c\\,\\vec u=(ca_1)\\vec v_1+\\cdots+(ca_k)\\vec v_k$，也还是组合。三条都满足。',
      ]);
      U.paras(A.text, ['**反例**　各自坏在哪一条：']);
      L.ul(A.text, [
        '**不过原点的直线**：不含 $\\vec 0$；直线上两点相加，也离开了直线。',
        '**第一象限** $\\{(x,y):x\\ge0,\\ y\\ge0\\}$：加法关得住，可 $(-1)\\cdot(1,2)=(-1,-2)$ 跑了出去。',
        '**两条过原点的直线的并**：数乘关得住，可 $(1,0)+(0,1)=(1,1)$ 哪条线上都没有。',
      ]);
      U.paras(A.text, ['**例**　$V=\\{(x,y,z):\\ x-2y+3z=0\\}$ 是不是 $\\mathbb R^3$ 的子空间？']);
      W.steps(A.text, [
        '$\\vec 0$：$0-2\\cdot0+3\\cdot0=0$ ✓，$V$ 非空。',
        '加法：设 $\\vec u,\\vec w\\in V$，即 $u_1-2u_2+3u_3=0$，$w_1-2w_2+3w_3=0$。两式相加：$(u_1+w_1)-2(u_2+w_2)+3(u_3+w_3)=0$ ✓。',
        '数乘：$cu_1-2(cu_2)+3(cu_3)=c\\cdot0=0$ ✓。所以 $V$ 是子空间：一个过原点的平面。用数验一下：$(2,1,0)$、$(1,2,1)$ 都在 $V$ 里，和 $(3,3,1)$ 也在：$3-6+3=0$。',
        '右边换成 1：$\\{(x,y,z):\\ x-2y+3z=1\\}$ 不含 $\\vec 0$，**不是**子空间——平面挪开了原点。',
      ]);
      U.paras(A.text, [
        '右图拖动两个{x|金色}向量 $\\vec u,\\vec v$（它们只能在集合上滑；拖动空白处旋转）。$\\vec u+\\vec v$ 和 $k\\vec u$ 还在集合里，画成{k|蓝色}；跑出去了，画成{t|朱色}，虚线落到集合上最近的点。',
        '先把直线、平面"平移"离开原点试试；再看第一卦限（第一象限的三维版本）和两条直线的并。',
      ]);

      const D1 = unit3([1, 0.55, 0.42]), SH1 = perpTo(D1, [0, 0, 1]);
      const PE1 = unit3([1, 0, 0.3]), PE2 = perpTo(PE1, [0, 1, 0.3]), PN = unit3(LA.cross(PE1, PE2));
      const XD1 = unit3([1, -0.35, 0.25]), XD2 = unit3([-0.3, 1, 0.55]);
      const SH = { line: '直线', plane: '平面', octant: '第一卦限', cross: '两条直线的并' };
      let shape = 'plane', shift = 0, kk = 1.5, cam = null;
      const par = { line: { u: 1.1, v: -0.6 }, plane: { u: [1.0, -0.5], v: [-0.45, 1.0] }, octant: { u: [0.9, 0.3], v: [0.25, 0.85] }, cross: { u: 1.2, v: 0.9 } };
      const HU = 0.7, HV = 0.35;
      const visited = new Set(['plane']), told = new Set();
      const c0L = () => sc3(SH1, shift), c0P = () => sc3(PN, shift);
      function ptOf(w) {
        const q = par[shape][w];
        if (shape === 'line') return add3(c0L(), sc3(D1, q));
        if (shape === 'plane') return add3(c0P(), add3(sc3(PE1, q[0]), sc3(PE2, q[1])));
        if (shape === 'octant') return [q[0], q[1], w === 'u' ? HU : HV];
        return sc3(w === 'u' ? XD1 : XD2, q);
      }
      const onLine = (q, c0, d) => LA.norm(LA.cross(sub3(q, c0), d)) < 1e-6;
      function inS(q) {
        if (shape === 'line') return onLine(q, c0L(), D1);
        if (shape === 'plane') return Math.abs(LA.dot(PN, q) - shift) < 1e-6;
        if (shape === 'octant') return q.every(v => v >= -1e-9);
        return onLine(q, [0, 0, 0], XD1) || onLine(q, [0, 0, 0], XD2);
      }
      function dropOf(q) {
        if (shape === 'line') { const c0 = c0L(); return add3(c0, sc3(D1, LA.dot(sub3(q, c0), D1))); }
        if (shape === 'plane') return sub3(q, sc3(PN, LA.dot(PN, q) - shift));
        if (shape === 'octant') return q.map(v => Math.max(0, v));
        const a = sc3(XD1, LA.dot(q, XD1)), b = sc3(XD2, LA.dot(q, XD2));
        return LA.norm(sub3(q, a)) < LA.norm(sub3(q, b)) ? a : b;
      }
      const view = { yaw: -0.62, pitch: 0.5 };
      const F = W.figure(A.fig, { title: '这个集合关得住吗？', legend: [['violet', '集合'], ['gold', '$\\vec u,\\vec v$'], ['blue', '还在里面'], ['accent', '跑出去了']] });
      const p = new Plot(F.body, {
        xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 360,
        draw(p) {
          const c = C();
          cam = LA.camFit(p, view, { fit: 1.75, center: [0.15, 0.15, 0.25] });
          axes3m(p, cam, 1.7, ['x', 'y', 'z']);
          if (shape === 'line') line3L(p, cam, c0L(), D1, c.violet);
          else if (shape === 'plane') patch3(p, cam, c0P(), PE1, PE2, 1.6, c.violet);
          else if (shape === 'octant') octant3(p, cam, 1.8, c.violet);
          else { line3L(p, cam, [0, 0, 0], XD1, c.violet, 2.6); line3L(p, cam, [0, 0, 0], XD2, c.violet, 2.6); }
          if (!inS([0, 0, 0])) ring0(p, cam);
          const u = ptOf('u'), v = ptOf('v'), w = add3(u, v), ku = sc3(u, kk);
          LA.line3(p, cam, [u, w], { color: c.ink2, width: 1, dash: [4, 4], alpha: 0.6, glow: false });
          LA.line3(p, cam, [v, w], { color: c.ink2, width: 1, dash: [4, 4], alpha: 0.6, glow: false });
          const res = (q, name, off) => {
            const ok = inS(q);
            if (!ok) {
              const d = dropOf(q);
              LA.line3(p, cam, [q, d], { color: c.accent, width: 1.3, dash: [4, 4], glow: false });
              LA.dot3(p, cam, d[0], d[1], d[2], { color: c.accent, r: 3, ring: 0, glow: false, alpha: 0.8 });
            }
            LA.arrow3(p, cam, [0, 0, 0], q, { color: ok ? c.blue : c.accent, width: 2.4 });
            lab3(p, cam, q, name, Object.assign({ color: ok ? c.blue : c.accent }, off));
          };
          res(ku, 'k u', { dx: -10, dy: 14, align: 'right' });
          res(w, 'u + v', {});
          LA.arrow3(p, cam, [0, 0, 0], u, { color: c.gold, width: 2.8 });
          LA.arrow3(p, cam, [0, 0, 0], v, { color: c.gold, width: 2.8 });
          lab3(p, cam, u, 'u', { color: c.gold, size: 15, dx: 12, dy: 6 });
          lab3(p, cam, v, 'v', { color: c.gold, size: 15, dx: -12, dy: -10, align: 'right' });
          p.labelPx('拖动金点 · 拖动空白处旋转', p.W - 10, p.H - 12, { align: 'right', size: 11, color: c.muted });
        },
      });
      ['u', 'v'].forEach(w => p.handle({
        color: 'gold',
        get: () => (cam ? toW(p, cam, ptOf(w)) : [0, 0]),
        set: (x, y) => {
          if (!cam) return;
          const X = p.X(x), Y = p.Y(y), P = par[shape];
          if (shape === 'line') { const t = pickLine(cam, c0L(), D1, X, Y); if (t != null) P[w] = U.clamp(t, -1.8, 1.8); }
          else if (shape === 'plane') { const ab = pickPlane(cam, c0P(), PE1, PE2, X, Y); if (ab) P[w] = ab.map(t => U.clamp(t, -1.5, 1.5)); }
          else if (shape === 'octant') { const ab = pickPlane(cam, [0, 0, w === 'u' ? HU : HV], [1, 0, 0], [0, 1, 0], X, Y); if (ab) P[w] = ab.map(t => U.clamp(t, 0, 1.7)); }
          else { const t = pickLine(cam, [0, 0, 0], w === 'u' ? XD1 : XD2, X, Y); if (t != null) P[w] = U.clamp(t, -1.8, 1.8); }
          upd();
        },
      }));
      LA.orbit(p, view);
      const seg = W.seg(Object.keys(SH).map(k => ({ label: SH[k], value: k })), { value: shape, onChange: v => { shape = v; visited.add(v); upd(); tell(); } });
      const sShift = W.slider({ label: '平移', min: -1.2, max: 1.2, step: 0.05, value: 0, onInput: v => { shift = Math.abs(v) < 0.03 ? 0 : v; upd(); tell(); } });
      const sK = W.slider({ label: '$k$', min: -2, max: 2, step: 0.1, value: kk, color: 'gold', onInput: v => { kk = v; upd(); } });
      F.controls.append(seg, sShift, sK);
      const ro = W.readouts(A.fig);
      const r0 = W.readout('$\\vec 0$ 在集合里', { parent: ro });
      const r1 = W.readout('$\\vec u+\\vec v$', { parent: ro });
      const r2 = W.readout('$k\\vec u$', { parent: ro });
      function tell() {
        if (visited.size >= 3) ctx.award('a2-sub');
        const say = (key, title, txt) => { if (told.has(key)) return; told.add(key); more(ctx, A.text, [W.callout(null, { kind: 'think', title, text: txt })]); };
        if ((shape === 'line' || shape === 'plane') && shift !== 0) say('shift', '挪开了原点', '原点上出现了朱圈：$\\vec 0$ 不在集合里。把 $k$ 拨到 0，$0\\cdot\\vec u=\\vec 0$ 就跑了出去；$\\vec u+\\vec v$ 也总是多出一份"挪开的距离"。');
        if (shape === 'octant') say('octant', '只关得住一半', '两个分量都不小于 0 的向量相加，分量还是不小于 0：加法关得住。可 $k$ 一拨到负数，$k\\vec u$ 就翻到了卦限外面。');
        if (shape === 'cross') say('cross', '两条线合不成一个空间', '每条线自己是子空间，$k\\vec u$ 永远留在 $\\vec u$ 那条线上；可 $\\vec u+\\vec v$ 两条线都不在——除非 $\\vec u$ 或 $\\vec v$ 拖到了原点。');
      }
      function upd() {
        const sh = shape === 'line' || shape === 'plane';
        sShift.style.display = sh ? '' : 'none';
        const u = ptOf('u'), v = ptOf('v');
        const z = inS([0, 0, 0]), a = inS(add3(u, v)), b = inS(sc3(u, kk));
        r0.set(z ? OKs('在 ✓') : NOs('不在 ✗'));
        r1.set(a ? OKs('还在里面 ✓') : NOs('跑出去了 ✗'));
        r2.set(b ? OKs('还在里面 ✓') : NOs('跑出去了 ✗'));
        const sub = sh && shift === 0;
        F.setCaption(sub ? '过原点的' + SH[shape] + '：怎么拖、$k$ 取几都关得住——**子空间**。'
          : sh ? '挪开原点的' + SH[shape] + '：不含 $\\vec 0$——**不是子空间**。'
            : shape === 'octant' ? '第一卦限：加法关得住，$k<0$ 时数乘关不住——**不是子空间**。'
              : '两条直线的并：数乘关得住，加法关不住——**不是子空间**。');
        p.request();
      }
      upd();

      /* ---- 第二节：先猜，再揭晓 ---- */
      const B = L.split(body);
      L.h(B.text, '先猜，再揭晓');
      U.paras(B.text, [
        '右图依次给出七个 $\\mathbb R^3$ 里的集合。先自己判断它是不是子空间，再按按钮揭晓。不是的，图上会画出一个"跑出去"的反例。',
        '判断的顺序：**先看 $\\vec 0$ 在不在**；再想能不能写成几个向量的张成，或者一组右边为 0 的方程的解；都不像，就去找一个反例。',
      ]);
      W.callout(B.text, { kind: 'note', title: '不只是箭头', text: '附卷会把"向量"推广到多项式、函数、幻方：一些能相加、能伸缩的东西。那时判断一块是不是"子空间"，用的还是这里的两条封闭性。' });
      const n12 = (n, d) => { const nn = unit3(n), e1 = perpTo(nn, Math.abs(nn[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]); return { c0: sc3(nn, d / LA.norm(n)), e1, e2: LA.cross(nn, e1) }; };
      const QS2 = [
        { tex: '\\{(x,y,z):\\ x-2y+3z=0\\}', type: 'plane', pl: n12([1, -2, 3], 0), ans: true, u: [1, 0.5, 0], v: [0.5, 1, 0.5], op: 'u + v', why: '一个右边为 0 的方程的全部解：上面的例题。两个解相加、乘一个数，仍是解。' },
        { tex: '\\{(x,y,z):\\ x+y+z=1\\}', type: 'plane', pl: n12([1, 1, 1], 1), ans: false, u: [1, 0, 0], v: [0, 1, 0], op: 'u + v', why: '$0+0+0\\ne1$：不含 $\\vec 0$。图里 $(1,0,0)+(0,1,0)=(1,1,0)$，分量和是 2，跑到了平面外。' },
        { tex: '\\{t\\,(1,2,2):\\ t\\in\\mathbb R\\}', type: 'line', d: unit3([1, 2, 2]), ans: true, u: [0.4, 0.8, 0.8], v: [-0.2, -0.4, -0.4], op: 'u + v', why: '它就是 $\\operatorname{span}\\{(1,2,2)\\}$：一条过原点的直线。张成都是子空间。' },
        { tex: '\\{(x,y,z):\\ x\\ge0,\\ y\\ge0,\\ z\\ge0\\}', type: 'octant', ans: false, u: [1, 0.5, 1], v: null, k: -1, op: '−u', why: '加法关得住，数乘关不住：$(-1)\\cdot(1,\\tfrac12,1)$ 三个分量都是负的。' },
        { tex: '\\{(x,y,0)\\}\\cup\\{(0,0,z)\\}', type: 'union', ans: false, u: [1.2, 0.6, 0], v: [0, 0, 1.2], op: 'u + v', why: '$xy$ 平面与 $z$ 轴的并。$(1.2,0.6,0)+(0,0,1.2)=(1.2,0.6,1.2)$ 既不在平面上，也不在轴上。' },
        { tex: '\\{\\vec 0\\}', type: 'point', ans: true, u: null, v: null, op: '', why: '$\\vec 0+\\vec 0=\\vec 0$，$c\\,\\vec 0=\\vec 0$：最小的子空间，就是 $\\operatorname{span}\\{\\vec 0\\}$。' },
        { tex: '\\{(s,\\ 2s+t,\\ t):\\ s,t\\in\\mathbb R\\}', type: 'plane', pl: n12([2, -1, 1], 0), ans: true, u: [0.6, 1.2, 0], v: [0, 0.6, 0.6], op: 'u + v', why: '$(s,2s+t,t)=s\\,(1,2,0)+t\\,(0,1,1)$，正是 $\\operatorname{span}\\{(1,2,0),(0,1,1)\\}$：过原点的平面（法向 $(2,-1,1)$）。' },
      ];
      let qi = 0, got = 0, answered = false, okLast = false, doneAll = false;
      const view2 = { yaw: -0.7, pitch: 0.42 };
      const F2 = W.figure(B.fig, { title: '是子空间吗？', legend: [['violet', '集合'], ['gold', '$\\vec u,\\vec v$'], ['blue', '还在里面'], ['accent', '跑出去了']] });
      const p2 = new Plot(F2.body, {
        xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 330,
        draw(p) {
          const c = C(), q = QS2[qi];
          const cm = LA.camFit(p, view2, { fit: 1.8, center: [0.3, 0.3, 0.35] });
          axes3m(p, cm, 1.9, ['x', 'y', 'z']);
          if (q.type === 'plane') patch3(p, cm, q.pl.c0, q.pl.e1, q.pl.e2, 1.7, c.violet);
          else if (q.type === 'line') line3L(p, cm, [0, 0, 0], q.d, c.violet);
          else if (q.type === 'octant') octant3(p, cm, 1.8, c.violet);
          else if (q.type === 'union') { patch3(p, cm, [0, 0, 0], [1, 0, 0], [0, 1, 0], 1.6, c.violet, { fillAlpha: 0.1 }); line3L(p, cm, [0, 0, 0], [0, 0, 1], c.violet, 2.6); }
          else LA.dot3(p, cm, 0, 0, 0, { color: c.violet, r: 6, halo: true });
          if (!answered) { p.labelPx('先猜一猜', p.W - 12, 16, { align: 'right', size: 12, color: c.muted }); return; }
          const ok = q.ans;
          if (!ok && q.type === 'plane') ring0(p, cm);
          if (q.u) {
            const u = q.u, r = q.v ? add3(u, q.v) : sc3(u, q.k);
            if (q.v) {
              LA.line3(p, cm, [u, r], { color: c.ink2, width: 1, dash: [4, 4], alpha: 0.6, glow: false });
              LA.line3(p, cm, [q.v, r], { color: c.ink2, width: 1, dash: [4, 4], alpha: 0.6, glow: false });
            }
            LA.arrow3(p, cm, [0, 0, 0], r, { color: ok ? c.blue : c.accent, width: 2.4 });
            lab3(p, cm, r, q.op, { color: ok ? c.blue : c.accent });
            LA.arrow3(p, cm, [0, 0, 0], u, { color: c.gold, width: 2.8 });
            lab3(p, cm, u, 'u', { color: c.gold, size: 15, dx: 12, dy: 6 });
            if (q.v) { LA.arrow3(p, cm, [0, 0, 0], q.v, { color: c.gold, width: 2.8 }); lab3(p, cm, q.v, 'v', { color: c.gold, size: 15, dx: -12, align: 'right' }); }
          }
          p.labelPx(ok ? '是子空间' : '不是子空间', p.W - 12, 16, { align: 'right', size: 13, color: ok ? c.blue : c.accent, bg: true });
          p.labelPx(okLast ? '猜对了 ✓' : '猜错了', p.W - 12, 38, { align: 'right', size: 11.5, color: c.muted });
        },
      });
      LA.orbit(p2, view2);
      const strip = eqStrip(F2);
      const bYes = W.btn('是子空间', () => guess(true), { small: true, kind: 'primary' });
      const bNo = W.btn('不是', () => guess(false), { small: true });
      const bNext = W.btn('下一个', () => load(qi + 1), { small: true, icon: 'right' });
      F2.controls.append(bYes, bNo, bNext);
      const ro2 = W.readouts(B.fig);
      const rQ = W.readout('第几个', { parent: ro2 });
      const rG = W.readout('猜对', { parent: ro2, color: 'violet' });
      function load(i) {
        qi = U.clamp(i, 0, QS2.length - 1); answered = false;
        strip.innerHTML = U.tex(QS2[qi].tex, false);
        F2.setCaption('先判断，再揭晓。拖动画面可以旋转。');
        sync();
      }
      function guess(g) {
        if (answered) return;
        answered = true; okLast = g === QS2[qi].ans; if (okLast) got++;
        F2.setCaption((QS2[qi].ans ? '**是子空间。**' : '**不是子空间。**') + QS2[qi].why);
        if (qi === QS2.length - 1 && !doneAll) {
          doneAll = true; st.guessed = Math.max(st.guessed || 0, got); ctx.save(); ctx.award('a2-sub');
          more(ctx, B.text, [W.callout(null, { kind: 'key', title: '七个都看完了', text: '猜对 ' + got + ' / 7。是子空间的四个——一个齐次方程的解集、一条过原点的直线、$\\{\\vec 0\\}$、两个向量的张成——都能写成**张成**；不是的三个，分别坏在"不含 $\\vec 0$""数乘关不住""加法关不住"。' })]);
        }
        sync();
      }
      function sync() {
        bYes.disabled = bNo.disabled = answered;
        bNext.style.display = answered && qi < QS2.length - 1 ? '' : 'none';
        rQ.set((qi + 1) + ' / ' + QS2.length);
        rG.set(String(got));
        p2.request();
      }
      load(0);
    },
  };

  Book.chapter({
    id: 'span',
    title: '凑出来',
    subtitle: '线性组合、张成与基',
    blurb: '只用几个向量，伸缩、相加，能凑出哪些向量？',
    question: '屏幕只有红、绿、蓝三种光，却能显示上千万种颜色。**用几个固定的向量，能凑出哪些向量？**',
    outro: '解一个方程组，就是问：右边那一列，能不能由左边几列伸缩、相加凑出来。',
    scenes: [
      /* ================= 1 叙事：三种颜色的光 ================= */
      {
        id: 'maxwell', kind: 'story', title: '三种颜色的光',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '把手机屏幕放大来看，每个像素都是三个挨在一起的小灯：一红、一绿、一蓝。每个小灯有 256 级亮度，三个一组合，就是 $256^3=16\\,777\\,216$ 种颜色——"上千万种"由此而来。',
            '为什么只要三种？1802 年，英国医生、物理学家托马斯·杨（Thomas Young）提出：眼睛里感受颜色的"纤维"并没有成千上万种，**只有三种**；我们看到的每一种颜色，都是这三种纤维受到不同程度刺激的结果。',
            '半个多世纪后，麦克斯韦（James Clerk Maxwell）用照片来演示这个想法。1861 年 5 月，他在伦敦皇家研究院演讲，事先请摄影师萨顿（Thomas Sutton）把一条格子呢缎带拍了三次，分别隔着红、绿、蓝三张滤色片。',
            '三张底片都是黑白的。演讲时，三台幻灯机把它们分别透过同色的滤色片投到幕布上，叠在一起——一条彩色的缎带出现了。它常被称为历史上第一张彩色照片。',
            '右图是这件事的示意。拖动三个滑块，调节三台幻灯机的亮度；把指针移到缎带上，读出那一点的颜色。',
            '每一点的颜色，都是"红光 × 一个数 + 绿光 × 一个数 + 蓝光 × 一个数"：**三样东西，各自伸缩，再相加**。这一章就研究这个动作。至于为什么恰好是三种，留到本章的"三原色"一幕。',
          ]);
          W.callout(text, { kind: 'note', title: '运气的成分', text: '一百年后有人重做这个实验，才发现当时的感光材料对红光几乎不起反应，"红"的那张底片主要记下的是缎带反射的紫外线。演示成功，多少有些运气——但"三种光叠出所有颜色"的道理是对的。' });

          /* 格子呢（示意）：经线、纬线按同一套条纹排列，斜纹交织 */
          const SETT = [[[30, 42, 108], 10], [[22, 22, 28], 2], [[24, 98, 60], 10], [[22, 22, 28], 2], [[30, 42, 108], 3], [[192, 36, 44], 6], [[236, 200, 70], 1], [[192, 36, 44], 6], [[236, 234, 222], 1]];
          const half = [];
          SETT.forEach(([col, w]) => { for (let k = 0; k < w; k++) half.push(col.map(v => lin(v / 255))); });
          const TH = half.concat(half.slice().reverse());
          const NW = TH.length, NH = Math.round(NW / 2);
          const px0 = (i, j) => (((i + j) % 4) < 2 ? TH[i % NW] : TH[(j + 20) % NW]);
          const off = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
          const plates = [0, 1, 2].map(ch => {
            const cv = off(NW, NH), g = cv.getContext('2d'), im = g.createImageData(NW, NH);
            for (let j = 0; j < NH; j++) for (let i = 0; i < NW; i++) { const v = Math.round(255 * gam(px0(i, j)[ch])), k = 4 * (j * NW + i); im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; }
            g.putImageData(im, 0, 0);
            return cv;
          });
          const mix = off(NW, NH), mg = mix.getContext('2d');
          let gain = [1, 1, 1], hover = [24, 10], lay = null;
          function paintMix() {
            const im = mg.createImageData(NW, NH);
            for (let j = 0; j < NH; j++) for (let i = 0; i < NW; i++) {
              const q = px0(i, j), k = 4 * (j * NW + i);
              for (let ch = 0; ch < 3; ch++) im.data[k + ch] = Math.round(255 * gam(q[ch] * gain[ch]));
              im.data[k + 3] = 255;
            }
            mg.putImageData(im, 0, 0);
          }
          paintMix();
          const NAMES = ['红', '绿', '蓝'], COLS = [LIGHT.r, LIGHT.g, LIGHT.b];
          const F = W.figure(fig, { title: '三张黑白底片，叠出一张彩色照片（示意）' });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 390,
            draw(p) {
              const c = C(), g0 = 16;
              const pw = Math.max(60, Math.min((p.W - 4 * g0) / 3, (p.H - 80) / 1.5)), ph = pw / 2;
              const cw = 2 * pw, ch = pw;
              const top = Math.max(26, (p.H - (ph + ch + 54)) / 2 + 10);
              const xs = [0, 1, 2].map(k => (p.W - 3 * pw - 2 * g0) / 2 + k * (pw + g0));
              const mx = (p.W - cw) / 2, my = top + ph + 40;
              lay = { mx, my, cw, ch, xs, top, pw, ph };
              p.px(g => {
                // 光束：从每张底片投向幕布
                [0, 1, 2].forEach(k => {
                  g.globalAlpha = 0.16 * gain[k] * p.ga;
                  g.fillStyle = COLS[k];
                  g.beginPath(); g.moveTo(xs[k] + pw * 0.3, top + ph); g.lineTo(xs[k] + pw * 0.7, top + ph); g.lineTo(mx + cw, my); g.lineTo(mx, my); g.closePath(); g.fill();
                });
                g.globalAlpha = p.ga;
                g.imageSmoothingEnabled = false;
                [0, 1, 2].forEach(k => {
                  g.drawImage(plates[k], xs[k], top, pw, ph);
                  g.strokeStyle = COLS[k]; g.lineWidth = 2; g.globalAlpha = (0.35 + 0.65 * gain[k]) * p.ga;
                  g.strokeRect(xs[k] - 1, top - 1, pw + 2, ph + 2);
                  g.globalAlpha = p.ga;
                });
                g.drawImage(mix, mx, my, cw, ch);
                g.strokeStyle = c.rule; g.lineWidth = 1; g.strokeRect(mx - 0.5, my - 0.5, cw + 1, ch + 1);
                if (hover) {
                  const sx = cw / NW, sy = ch / NH;
                  g.strokeStyle = '#fff'; g.lineWidth = 1.5;
                  g.strokeRect(mx + hover[0] * sx - 1, my + hover[1] * sy - 1, sx + 2, sy + 2);
                  [0, 1, 2].forEach(k => { g.strokeRect(xs[k] + hover[0] * pw / NW - 1, top + hover[1] * ph / NH - 1, pw / NW + 2, ph / NH + 2); });
                }
              });
              [0, 1, 2].forEach(k => p.labelPx('隔着' + NAMES[k] + '滤色片', xs[k] + pw / 2, top - 11, { align: 'center', size: 11.5, color: COLS[k], alpha: 0.5 + 0.5 * gain[k] }));
              p.labelPx('三台幻灯机叠在一起', mx + cw / 2, my + ch + 13, { align: 'center', size: 11.5, color: c.muted });
            },
          });
          function hoverAt(x, y) {
            if (!lay) return;
            const px = p.X(x), py = p.Y(y);
            const i = Math.floor((px - lay.mx) / lay.cw * NW), j = Math.floor((py - lay.my) / lay.ch * NH);
            if (i >= 0 && i < NW && j >= 0 && j < NH && (hover[0] !== i || hover[1] !== j)) { hover = [i, j]; upd(); }
          }
          p.pointer({ move: hoverAt, down: hoverAt });
          const sliders = [0, 1, 2].map(k => W.slider({ label: NAMES[k] + '光', min: 0, max: 1, step: 0.01, value: 1, color: COLS[k], onInput: v => { gain[k] = v; paintMix(); upd(); } }));
          F.controls.append(...sliders);
          F.setCaption('缎带的花纹是示意。每张底片只记下一种光的明暗；三台幻灯机各管一种光。');
          const ro = W.readouts(fig);
          const rc = W.readout('指针所在这一点的颜色', { parent: ro, color: 'violet' });
          function upd() {
            const q = px0(hover[0], hover[1]).map((v, k) => v * gain[k]);
            rc.set(f2(q[0]) + ' 红 + ' + f2(q[1]) + ' 绿 + ' + f2(q[2]) + ' 蓝');
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：线性组合 ================= */
      {
        id: 'comb', kind: 'lesson', title: '线性组合',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '假如手里只有两种"原料"：一个向量 $\\ci{\\vec v_1}$，一个向量 $\\cj{\\vec v_2}$。每种原料都可以拉长、缩短、反向，用多少都行。**用它们能做出哪些向量？想要某一个，各用多少？**' });
          U.paras(text, ['向量只有两种运算：数乘（伸缩）和加法（首尾相接）。两种连起来用，就得到：']);
          W.keybox(text, {
            title: '线性组合', tex: '\\cx{c_1}\\ci{\\vec v_1}+\\cx{c_2}\\cj{\\vec v_2}',
            note: '$\\cx{c_1}$、$\\cx{c_2}$ 是两个数，叫**系数**：先把 $\\vec v_1$ 伸缩 $c_1$ 倍、$\\vec v_2$ 伸缩 $c_2$ 倍，再首尾相接。',
          });
          U.paras(text, [
            '右图拖动两个滑块改变系数：{i|绿色}粗箭头是 $c_1\\vec v_1$，{j|朱色}粗箭头接在它的末端，{b|紫色}箭头就是组合的结果。',
            '{b|紫色圆圈}是一个目标。调一调，让紫色箭头的尖端落进圆圈。目标和两支细的"原料"箭头也都可以拖动。',
          ]);

          const st = ctx.state;
          let v1 = st.v1 ? st.v1.slice() : [2, 1], v2 = st.v2 ? st.v2.slice() : [-1, 2], tg = st.tg ? st.tg.slice() : [1, 4.5];
          let c1 = 0.8, c2 = 0.6, hit = !!st.hit, tw = null;
          const F = W.figure(fig, { title: '两种原料，凑一个目标', legend: [['green', '$c_1\\vec v_1$'], ['accent', '$c_2\\vec v_2$'], ['violet', '组合 · 目标'], ['gold', '系数']] });
          const p = new Plot(F.body, {
            xmin: -3, xmax: 4, ymin: -1, ymax: 4.9, equal: true, height: 380,
            draw(p) {
              const c = C(), a = LA.scale(v1, c1), b = LA.scale(v2, c2), s = LA.add(a, b);
              lineThrough(p, v1, c.green); lineThrough(p, v2, c.accent);
              p.seg(b[0], b[1], s[0], s[1], { color: c.green, width: 1, dash: [4, 4], alpha: 0.5 });
              p.seg(0, 0, b[0], b[1], { color: c.accent, width: 1, dash: [4, 4], alpha: 0.5 });
              p.circle(tg[0], tg[1], 0.24, { color: c.violet, width: 1.6, alpha: 0.9 });
              LA.arrow(p, a, { color: c.green, width: 3.2 });
              LA.arrow(p, b, { from: a, color: c.accent, width: 3.2 });
              LA.arrow(p, s, { color: c.violet, width: 2.6 });
              p.vec(0, 0, v1[0], v1[1], { color: c.green, width: 1.4, alpha: 0.75 });
              p.vec(0, 0, v2[0], v2[1], { color: c.accent, width: 1.4, alpha: 0.75 });
              p.tex('lv1', '\\ci{\\vec v_1}', v1[0], v1[1], { dx: 14, dy: 12, size: 16 });
              p.tex('lv2', '\\cj{\\vec v_2}', v2[0], v2[1], { dx: -14, dy: 12, size: 16 });
              p.tex('lb', '\\cb{\\vec b}', tg[0], tg[1], { dx: 18, dy: -16, size: 16 });
            },
          });
          const keep = () => { st.v1 = v1; st.v2 = v2; st.tg = tg; ctx.save(); };
          const okVec = q => Math.hypot(q[0], q[1]) > 0.4;
          p.handle({ get: () => v1, set: (x, y) => { const q = clampIn(p, snapTo(x, 0.5), snapTo(y, 0.5)); if (okVec(q)) { v1 = q; upd(); } }, color: 'green', onEnd: keep });
          p.handle({ get: () => v2, set: (x, y) => { const q = clampIn(p, snapTo(x, 0.5), snapTo(y, 0.5)); if (okVec(q)) { v2 = q; upd(); } }, color: 'accent', onEnd: keep });
          p.handle({ get: () => tg, set: (x, y) => { tg = clampIn(p, snapTo(x, 0.5), snapTo(y, 0.5)); upd(); }, color: 'violet', onEnd: keep });
          const eq = eqStrip(F);
          const s1 = W.slider({ label: '$c_1$', min: -3, max: 3, step: 0.05, value: c1, color: 'gold', onInput: v => { stop(); c1 = v; upd(); } });
          const s2 = W.slider({ label: '$c_2$', min: -3, max: 3, step: 0.05, value: c2, color: 'gold', onInput: v => { stop(); c2 = v; upd(); } });
          const bs = W.btn('帮我算', () => solveNow(), { small: true, icon: 'step' });
          F.controls.append(s1, s2, bs);
          const ro = W.readouts(fig);
          const rs = W.readout('组合 $c_1\\vec v_1+c_2\\vec v_2$', { parent: ro, color: 'violet' });
          const rd = W.readout('离目标还差', { parent: ro });
          function stop() { if (tw) { tw.stop(); tw = null; } }
          function solveNow() {
            const sol = solve2(v1, v2, tg);
            if (!sol) { ctx.toast('两支原料箭头共线：只能凑出这条直线上的点'); return; }
            stop();
            const a0 = c1, b0 = c2;
            tw = U.tween(800, e => { c1 = U.lerp(a0, sol[0], e); c2 = U.lerp(b0, sol[1], e); s1.value = c1; s2.value = c2; upd(); }, () => { tw = null; });
          }
          function upd() {
            const s = LA.add(LA.scale(v1, c1), LA.scale(v2, c2)), d = LA.norm(LA.sub(s, tg));
            rs.set(pair(s)); rd.set(f2(d));
            eq.innerHTML = U.tex('\\cx{' + tx(c1) + '}' + texV(v1, '\\ci') + (c2 < 0 ? '' : '+') + '\\cx{' + tx(c2) + '}' + texV(v2, '\\cj') + '=' + texV(s, '\\cb'), false);
            p.request();
            if (d < 0.12 && !hit) { hit = true; st.hit = true; st.sys = { v1: v1.slice(), v2: v2.slice(), tg: tg.slice() }; ctx.save(); ctx.award('a2-comb'); reveal(st.sys); }
          }
          function reveal(sys) {
            const tmp = el('div');
            U.paras(tmp, [
              '凑到了。换一种写法：每个向量写成一列数，组合就是"每列乘上系数，再一行一行相加"。一行一行地读出来——',
              '$$\\begin{cases}' + eqRow([sys.v1[0], sys.v2[0]], ['\\cx{c_1}', '\\cx{c_2}'], sys.tg[0]) + '\\\\' + eqRow([sys.v1[1], sys.v2[1]], ['\\cx{c_1}', '\\cx{c_2}'], sys.tg[1]) + '\\end{cases}$$',
              '这正是一个**二元一次方程组**：未知数是两个系数，右边是目标的坐标。',
            ]);
            W.keybox(tmp, { title: '方程组 = 凑', tex: '\\cx{c_1}\\ci{\\vec v_1}+\\cx{c_2}\\cj{\\vec v_2}=\\cb{\\vec b}', note: '解方程组，就是问：右边那一列 $\\cb{\\vec b}$，能不能由左边几列凑出来？凑得出，**凑法就是解**。' });
            W.callout(tmp, { kind: 'key', title: '终极问题', text: '终章里，手机要解一个有 4 个未知数的方程组：左边 4 列由卫星的位置算出，右边一列由测得的距离算出。照这一幕的看法，**凑法——那 4 个系数——就是你的位置和手机的钟差**。' });
            more(ctx, text, Array.from(tmp.children));
          }
          upd();
          if (hit && st.sys) reveal(st.sys);
        },
      },

      /* ================= 3 讲解：张成（两节） ================= */
      {
        id: 'spanning', kind: 'lesson', title: '张成',
        render(body, ctx) {
          /* ---- 第一节：平面里 ---- */
          const A = L.split(body);
          W.why(A.text, { text: '上一幕的目标拖到哪里都凑得出来。是不是**随便换两个向量**都这样？能凑出来的向量，到底有多少？' });
          U.paras(A.text, ['把所有可能的组合——所有的 $\\cx{c_1}$、$\\cx{c_2}$——一次全画出来。它们组成的集合，叫这两个向量**张成**的空间：']);
          W.keybox(A.text, { title: '张成', tex: '\\operatorname{span}\\{\\ci{\\vec v_1},\\cj{\\vec v_2}\\}=\\{\\,\\cx{c_1}\\ci{\\vec v_1}+\\cx{c_2}\\cj{\\vec v_2}\\ :\\ \\cx{c_1},\\cx{c_2}\\ \\text{任取}\\,\\}', note: 'span 是"张开、跨过"的意思。' });
          U.paras(A.text, [
            '右图按"撒点"，随机取一批系数，每组画一个{b|紫点}；{k|蓝色}斜网格是系数取整数的那些组合。点会铺满整个平面。',
            '现在拖动 {j|$\\vec v_2$} 的尖端，让它慢慢转向 {i|$\\vec v_1$} 所在的直线。网格越来越扁；两者**共线**的那一刻，所有的点都挤到一条直线上——直线外的目标，再也凑不出来。',
          ]);
          const st = ctx.state;
          let u = [1.6, 0.5], v = [0.6, 1.4], told = !!st.told;
          const dots = [];
          const collinear = () => Math.abs(cross2(u, v)) < 1e-9;
          const spanNote = () => W.callout(null, { kind: 'key', title: '张成只有几种样子', text: '两个平面向量张成的，要么是**整个平面**（不共线），要么是**一条过原点的直线**（共线），要么只有**原点**（两个都是零向量）。不共线的两个向量，铺满整个平面。' });
          const FA = W.figure(A.fig, { title: '所有的组合', legend: [['green', '$\\vec v_1$'], ['accent', '$\\vec v_2$'], ['blue', '整数系数'], ['violet', '组合']] });
          const pa = new Plot(FA.body, {
            xmin: -4.6, xmax: 4.6, ymin: -3.1, ymax: 3.1, equal: true, height: 340,
            draw(p) {
              const c = C(), M = [[u[0], v[0]], [u[1], v[1]]], col = collinear();
              if (!col) {
                const K = 9, P = (a, b) => [a * u[0] + b * v[0], a * u[1] + b * v[1]];
                p.poly([P(-K, -K), P(K, -K), P(K, K), P(-K, K)], { fill: Theme.a('violet', 0.08), stroke: false });
              }
              LA.grid(p, M, { range: 10, color: c.blue, alpha: 0.32, axes: false });
              if (col) lineThrough(p, u, c.violet, 0.9);
              dots.forEach(([a, b]) => p.dot(a * u[0] + b * v[0], a * u[1] + b * v[1], { color: c.violet, r: 2.4, glow: false, ring: 0, alpha: 0.85 }));
              p.vec(0, 0, u[0], u[1], { color: c.green, width: 3 });
              p.vec(0, 0, v[0], v[1], { color: c.accent, width: 3 });
              p.tex('lu', '\\ci{\\vec v_1}', u[0], u[1], { dx: 14, dy: 12, size: 16 });
              p.tex('lv', '\\cj{\\vec v_2}', v[0], v[1], { dx: -14, dy: -10, size: 16 });
              if (col) p.labelPx('张成：一条直线', p.W - 14, 18, { align: 'right', size: 12.5, color: c.violet, bg: true });
            },
          });
          /** 拖到接近共线时吸附到直线上，方便读者"对齐" */
          function setV(x, y) {
            let q = clampIn(pa, x, y);
            const n = Math.hypot(u[0], u[1]), d = cross2(u, q) / n;
            if (Math.abs(d) < 0.14) { const k = LA.dot(q, u) / (n * n); q = [k * u[0], k * u[1]]; }
            if (Math.hypot(q[0], q[1]) > 0.35) { v = q; updA(); }
          }
          pa.handle({ get: () => v, set: setV, color: 'accent' });
          pa.handle({ get: () => u, set: (x, y) => { const q = clampIn(pa, x, y); if (Math.hypot(q[0], q[1]) > 0.5 && Math.abs(cross2(q, v)) > 0.05) { u = q; updA(); } }, color: 'green' });
          const sprinkle = W.btn('撒点', () => {
            for (let k = 0; k < 120; k++) dots.push([U.rand(-2.6, 2.6), U.rand(-2.6, 2.6)]);
            if (dots.length > 720) dots.splice(0, dots.length - 720);
            pa.request();
          }, { small: true, icon: 'step' });
          const reset = W.btn('还原', () => { u = [1.6, 0.5]; v = [0.6, 1.4]; updA(); }, { small: true, kind: 'quiet', icon: 'undo' });
          FA.controls.append(sprinkle, reset);
          FA.setCaption('紫点的系数是随机取的，拖动箭头时它们跟着移动。拖动朱色箭头尖端，让它与绿色箭头共线。');
          const roA = W.readouts(A.fig);
          const rAng = W.readout('两支箭头的夹角', { parent: roA });
          const rSp = W.readout('张成', { parent: roA, color: 'violet' });
          function updA() {
            let ang = Math.abs(Math.atan2(cross2(u, v), LA.dot(u, v))) * 180 / Math.PI;
            if (ang > 90) ang = 180 - ang;
            rAng.set(f1(ang) + '°');
            const col = collinear();
            rSp.set(col ? '一条直线' : '整个平面');
            pa.request();
            if (col && !told) {
              told = true; st.told = true; ctx.save(); ctx.award('a2-span');
              more(ctx, A.text, [spanNote()]);
            }
          }
          updA();
          if (told) A.text.appendChild(spanNote());
          for (let k = 0; k < 90; k++) dots.push([U.rand(-2.6, 2.6), U.rand(-2.6, 2.6)]);

          /* ---- 第二节：三维里 ---- */
          const B = L.split(body);
          L.h(B.text, '在三维空间里');
          U.paras(B.text, [
            '三维空间里，两个不共线的向量张成什么？不是整个空间，而是过原点的一个**平面**——右图那张紫色薄片。',
            '再加第三个向量 {k|$\\vec w$}。只要它还**贴在薄片上**，它就是前两个的组合，加进来什么也不添。',
            '拖动滑块让 $\\vec w$ 离开薄片：把整张薄片挪动 $\\cx{c_3}\\ck{\\vec w}$，就得到新的一层。$\\cx{c_3}$ 取遍所有的数，一层层薄片就**填满了整个空间**。',
            '拖动画面可以转动视角。从侧面看，最容易看出 $\\vec w$ 是不是贴在薄片上。',
          ]);
          W.callout(B.text, { kind: 'think', title: '想一想', text: '三维空间里的三个向量，张成的可能是什么？（点、线、面、整个空间——每种情况各举一个例子。）' });
          const U3 = [1.35, 0.15, 0.2], V3 = [0.15, 1.25, 0.32];
          const N3 = unit3(LA.cross(U3, V3)), W0 = LA.add(LA.scale(U3, 0.55), LA.scale(V3, 0.62));
          const view = { yaw: -0.72, pitch: 0.4 };
          let h = 0;
          const FB = W.figure(B.fig, { title: '两个向量张成一张薄片', legend: [['green', '$\\vec v_1$'], ['accent', '$\\vec v_2$'], ['blue', '$\\vec w$'], ['violet', '张成']] });
          const pb = new Plot(FB.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 350,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 1.75, center: [0.25, 0.25, 0.2] });
              const w = LA.add(W0, LA.scale(N3, h)), out = U.smooth(h / 0.3);
              axes3m(p, cam, 1.7, ['x', 'y', 'z']);
              if (out > 0.01) [-2, -1, 1, 2].forEach(k => sheet(p, cam, LA.scale(w, k), U3, V3, 1.2, { alpha: out * (Math.abs(k) === 1 ? 0.55 : 0.3) }));
              sheet(p, cam, [0, 0, 0], U3, V3, 1.2, { grid: 3 });
              if (h > 0.02) LA.line3(p, cam, [W0, w], { color: c.blue, width: 1.2, dash: [4, 4], alpha: 0.8, glow: false });
              LA.arrow3(p, cam, [0, 0, 0], U3, { color: c.green, width: 2.8 });
              LA.arrow3(p, cam, [0, 0, 0], V3, { color: c.accent, width: 2.8 });
              LA.arrow3(p, cam, [0, 0, 0], w, { color: c.blue, width: 2.8 });
              const lab = (k, tex, q, dx, dy) => { const s = cam.P(q[0], q[1], q[2]); p.texPx(k, tex, s[0] + dx, s[1] + dy, { size: 16 }); };
              lab('u', '\\ci{\\vec v_1}', U3, 14, 10); lab('v', '\\cj{\\vec v_2}', V3, 12, -10); lab('w', '\\ck{\\vec w}', w, 14, -8);
            },
          });
          LA.orbit(pb, view);
          const sh = W.slider({ label: '$\\vec w$ 离开薄片', min: 0, max: 1.3, step: 0.01, value: 0, color: 'blue', onInput: x => { h = x; updB(); } });
          FB.controls.append(sh);
          FB.setCaption('虚线从 $\\vec w$ 的尖端垂直落到薄片上。拖动画面转动视角。');
          const roB = W.readouts(B.fig);
          const rH = W.readout('$\\vec w$ 到薄片的距离', { parent: roB, color: 'blue' });
          const rD = W.readout('三个向量张成', { parent: roB, color: 'violet' });
          function updB() {
            rH.set(f2(h));
            rD.set(h > 0.005 ? '整个空间（三维）' : '一个平面（二维）');
            if (h > 0.3) ctx.award('a2-span');
            pb.request();
          }
          updB();
        },
      },
      SC_SUBSPACE,

      /* ================= 4 趣题：鸡兔同笼 ================= */
      {
        id: 'chicken', kind: 'puzzle', title: '鸡兔同笼',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, ['《孙子算经》大约成书于公元 4—5 世纪。它的卷下有一道题，一千多年来几乎人人都做过：']);
          text.appendChild(el('p', { class: 'span-quote', html: U.md('今有雉兔同笼，上有三十五头，下有九十四足。问雉兔各几何？') }));
          U.paras(text, [
            '雉是野鸡。一只鸡：1 个头、2 只脚；一只兔：1 个头、4 只脚。把（头数，脚数）写成一个向量，鸡就是 $\\ci{(1,2)}$，兔就是 $\\cj{(1,4)}$。',
            '问题于是变成：几份鸡、加几份兔，凑得出 $\\cb{(35,94)}$？$$\\cx{c_1}\\ci{\\begin{bmatrix}1\\\\2\\end{bmatrix}}+\\cx{c_2}\\cj{\\begin{bmatrix}1\\\\4\\end{bmatrix}}=\\cb{\\begin{bmatrix}35\\\\94\\end{bmatrix}}$$',
            '先别列方程。拖动两个滑块，凑一凑。',
          ]);
          const st = ctx.state;
          let c1 = st.c1 != null ? st.c1 : 30, c2 = st.c2 != null ? st.c2 : 5, solved = !!st.solved;
          const T = [35, 94];
          const F = W.figure(fig, { title: '几只鸡、几只兔？', legend: [['green', '鸡 $(1,2)$'], ['accent', '兔 $(1,4)$'], ['violet', '头数与脚数']] });
          const p = new Plot(F.body, {
            xmin: -3, xmax: 44, ymin: -8, ymax: 112, height: 360, xlabel: '头', ylabel: '脚', xstep: 5, ystep: 20,
            draw(p) {
              const c = C(), a = [c1, 2 * c1], s = [c1 + c2, 2 * c1 + 4 * c2];
              // 只有鸡、只有兔的两条射线：所有自然数组合都夹在中间
              p.seg(0, 0, 56, 112, { color: c.green, width: 1, alpha: 0.28, glow: false });
              p.seg(0, 0, 28, 112, { color: c.accent, width: 1, alpha: 0.28, glow: false });
              p.poly([[0, 0], [56, 112], [28, 112]], { fill: Theme.a('violet', 0.05), stroke: false });
              ringPx(p, T[0], T[1], 11, c.violet, 1.6);
              p.label('35 头，94 脚', T[0], T[1], { dx: 12, dy: -12, size: 12, color: c.violet, bg: true });
              LA.arrow(p, a, { color: c.green, width: 3 });
              LA.arrow(p, [c2, 4 * c2], { from: a, color: c.accent, width: 3 });
              LA.arrow(p, s, { color: c.violet, width: 2.4 });
              if (c1 > 3) p.label(c1 + ' 只鸡', a[0] / 2, a[1] / 2, { dx: 10, dy: 8, size: 12, color: c.green, bg: true });
              if (c2 > 2) p.label(c2 + ' 只兔', a[0] + c2 / 2, a[1] + 2 * c2, { dx: -10, align: 'right', size: 12, color: c.accent, bg: true });
            },
          });
          const s1 = W.slider({ label: '鸡 $c_1$', min: 0, max: 40, step: 1, value: c1, color: 'gold', fmt: v => U.fmt(v, 0) + ' 只', onInput: v => { c1 = Math.round(v); upd(); } });
          const s2 = W.slider({ label: '兔 $c_2$', min: 0, max: 30, step: 1, value: c2, color: 'gold', fmt: v => U.fmt(v, 0) + ' 只', onInput: v => { c2 = Math.round(v); upd(); } });
          F.controls.append(s1, s2);
          F.setCaption('绿色是 $c_1$ 只鸡，朱色接着是 $c_2$ 只兔，紫色是合起来的头数与脚数。');
          const ro = W.readouts(fig);
          const rh = W.readout('头', { parent: ro, color: 'violet' });
          const rf = W.readout('脚', { parent: ro, color: 'violet' });
          const rg = W.readout('离 (35, 94) 还差', { parent: ro });
          function upd() {
            const s = [c1 + c2, 2 * c1 + 4 * c2];
            rh.set(String(s[0])); rf.set(String(s[1]));
            rg.set(s[0] === T[0] && s[1] === T[1] ? '正好' : '头 ' + (T[0] - s[0]) + '，脚 ' + (T[1] - s[1]));
            p.request();
            if (s[0] === T[0] && s[1] === T[1] && !solved) { solved = true; st.solved = true; st.c1 = c1; st.c2 = c2; ctx.save(); reveal(); }
          }
          function reveal() {
            const tmp = el('div');
            U.paras(tmp, ['凑到了：**鸡 23 只，兔 12 只**。$$23\\ci{\\begin{bmatrix}1\\\\2\\end{bmatrix}}+12\\cj{\\begin{bmatrix}1\\\\4\\end{bmatrix}}=\\cb{\\begin{bmatrix}35\\\\94\\end{bmatrix}}$$']);
            W.callout(tmp, { kind: 'note', title: '书上的解法', text: '《孙子算经》的"术"里有一句关键的话："半其足"——脚数减半，得 47。这好比让每只鸡抬起一只脚、每只兔抬起两只脚：鸡变成 $(1,1)$，兔变成 $(1,2)$。这时脚比头多出的 $47-35=12$，全是兔子贡献的：兔 12 只，鸡 23 只。' });
            U.paras(tmp, ['"半其足"再"减去头数"，是把两个方程加加减减——第六章的**消元**，这里已经露了面。']);
            W.quiz(tmp, {
              q: '如果数出来是 35 个头、**95** 只脚呢？',
              options: ['鸡 23 只、兔 12 只', '凑不出来：两个向量张不出 $(35,95)$', '$c_1=22.5$、$c_2=12.5$：凑得出，但不是整数——一定是数错了', '有无穷多种凑法'],
              answer: 2,
              explain: '鸡、兔两个向量不共线，张成整个平面：任何一对（头数，脚数）都有**唯一**的凑法。可半只鸡装不进笼子——实际问题还要求系数是自然数。',
            });
            more(ctx, text, Array.from(tmp.children));
          }
          upd();
          if (solved) reveal();
        },
      },

      /* ================= 5 讲解：线性无关 ================= */
      {
        id: 'indep', kind: 'lesson', title: '线性无关',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '平面里放三个向量 $\\ci{\\vec u}$、$\\cj{\\vec v}$、$\\ck{\\vec w}$，张成的还是平面——和只用两个一样。**第三个是多余的。**一组向量里有没有"多余"的，怎样判断？' });
          U.paras(text, [
            '"多余"的意思是：它能由其余的向量凑出来，比如 $\\ck{\\vec w}=a\\,\\ci{\\vec u}+b\\,\\cj{\\vec v}$。把它移到等号同一边：$$a\\,\\ci{\\vec u}+b\\,\\cj{\\vec v}-\\ck{\\vec w}=\\vec 0$$',
            '这是一个系数**不全为 0** 的组合，却凑出了零向量。画在图上，是一条首尾相接、最后**回到原点**的闭合路线。',
          ]);
          W.keybox(text, {
            title: '线性无关', tex: '\\cx{c_1}\\vec v_1+\\cx{c_2}\\vec v_2+\\cdots+\\cx{c_n}\\vec v_n=\\vec 0\\ \\Longrightarrow\\ \\cx{c_1}=\\cx{c_2}=\\cdots=\\cx{c_n}=0',
            note: '只有系数全取 0 才凑得出零向量，这组向量就叫**线性无关**——一个也不多余。否则叫**线性相关**：至少有一个能由其余的凑出来。',
          });
          U.paras(text, ['右图先看两个向量：只要不共线，就找不到闭合路线。把 {j|$\\vec v$} 拖到 {i|$\\vec u$} 所在的直线上试试；再切换到三个向量，拖动 {k|$\\vec w$}。']);
          W.quiz(text, {
            q: '平面里，最多能有几个线性无关的向量？', options: ['1 个', '2 个', '3 个', '想要几个都行'], answer: 1, cols: 2,
            explain: '两个。再多一个，它总能由前两个（不共线的）凑出来——就像右图里的 $\\vec w$。三维空间里，最多三个。',
          });
          const st = ctx.state;
          let u = [2, 0.5], v = [0.5, 1.5], w = [-1.6, 1.1], mode = st.mode || 'two';
          const F = W.figure(fig, { title: '能不能绕回原点？', legend: [['green', '$\\vec u$'], ['accent', '$\\vec v$'], ['blue', '$\\vec w$'], ['gold', '系数']] });
          /** 当前这组向量的"关系"：返回 { dep, coef: [a, b, cw] } —— a u + b v + cw w = 0 */
          function relation() {
            const col = Math.abs(cross2(u, v)) < 1e-9;
            if (col) { const k = LA.dot(v, u) / LA.dot(u, u); return { dep: true, coef: [k, -1, 0] }; }
            if (mode === 'two') return { dep: false, coef: [0, 0, 0] };
            const s = solve2(u, v, w);
            return { dep: true, coef: [s[0], s[1], -1] };
          }
          const p = new Plot(F.body, {
            xmin: -3.6, xmax: 3.8, ymin: -2.2, ymax: 3.3, equal: true, height: 350,
            draw(p) {
              const c = C(), R = relation();
              lineThrough(p, u, c.green, 0.18);
              if (R.dep) {
                // 闭合路线：a u → + b v → + cw w，回到原点
                const [a, b, cw] = R.coef;
                const p1 = LA.scale(u, a), p2 = LA.add(p1, LA.scale(v, b));
                p.poly([[0, 0], p1, p2], { fill: Theme.a('gold', 0.1), stroke: false });
                LA.arrow(p, p1, { color: c.green, width: 3.4, alpha: 0.9 });
                LA.arrow(p, LA.scale(v, b), { from: p1, color: c.accent, width: 3.4, alpha: 0.9 });
                if (cw) LA.arrow(p, LA.scale(w, cw), { from: p2, color: c.blue, width: 3.4, alpha: 0.9 });
                p.dot(0, 0, { color: c.gold, r: 5 });
                p.label('回到原点', 0, 0, { dx: 12, dy: 18, size: 12, color: c.gold, bg: true });
              }
              p.vec(0, 0, u[0], u[1], { color: c.green, width: 1.8, alpha: R.dep ? 0.55 : 1 });
              p.vec(0, 0, v[0], v[1], { color: c.accent, width: 1.8, alpha: R.dep ? 0.55 : 1 });
              if (mode === 'three') p.vec(0, 0, w[0], w[1], { color: c.blue, width: 1.8, alpha: R.dep ? 0.55 : 1 });
              p.tex('lu', '\\ci{\\vec u}', u[0], u[1], { dx: 14, dy: 10, size: 16 });
              p.tex('lv', '\\cj{\\vec v}', v[0], v[1], { dx: 12, dy: -10, size: 16 });
              if (mode === 'three') p.tex('lw', '\\ck{\\vec w}', w[0], w[1], { dx: -12, dy: -10, size: 16 });
            },
          });
          function setV(x, y) {
            let q = clampIn(p, x, y);
            const n = LA.norm(u), d = cross2(u, q) / n;
            if (Math.abs(d) < 0.15) { const k = LA.dot(q, u) / (n * n); q = [k * u[0], k * u[1]]; }
            if (LA.norm(q) > 0.35) { v = q; upd(); }
          }
          p.handle({ get: () => u, set: (x, y) => { const q = clampIn(p, x, y); if (LA.norm(q) > 0.5 && Math.abs(cross2(q, v)) > 0.05) { u = q; upd(); } }, color: 'green' });
          p.handle({ get: () => v, set: setV, color: 'accent' });
          p.handle({ get: () => w, set: (x, y) => { const q = clampIn(p, x, y); if (LA.norm(q) > 0.35) { w = q; upd(); } }, color: 'blue', hidden: () => mode !== 'three' });
          const eq = eqStrip(F);
          const seg = W.seg([{ label: '两个向量', value: 'two' }, { label: '三个向量', value: 'three' }], { value: mode, onChange: m => { mode = m; st.mode = m; ctx.save(); upd(); } });
          F.controls.append(seg);
          F.setCaption('有关系时，图上画出那条闭合路线：每一段是一个向量乘上它的系数，首尾相接回到原点。');
          const ro = W.readouts(fig);
          const rI = W.readout('线性无关？', { parent: ro });
          const rS = W.readout('张成', { parent: ro, color: 'violet' });
          function upd() {
            const R = relation(), names = ['\\ci{\\vec u}', '\\cj{\\vec v}', '\\ck{\\vec w}'];
            if (R.dep) {
              let s = '', first = true;
              R.coef.forEach((cf, k) => { if (Math.abs(cf) < 1e-12) return; s += term(cf, names[k], first); first = false; });
              eq.innerHTML = U.tex(s + '=\\vec 0', false);
              ctx.award('a2-indep');
            } else eq.innerHTML = U.tex('\\cx{c_1}\\ci{\\vec u}+\\cx{c_2}\\cj{\\vec v}=\\vec 0\\ \\text{只有}\\ \\cx{c_1}=\\cx{c_2}=0', false);
            rI.set(R.dep ? '否（线性相关）' : '是');
            rS.set(Math.abs(cross2(u, v)) < 1e-9 && mode === 'two' ? '一条直线' : '整个平面');
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 应用（化学）：配平化学方程式 ================= */
      {
        id: 'balance', kind: 'world', tag: '化学', title: '配平化学方程式',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '化学反应里，原子不会凭空出现，也不会凭空消失：反应前有几个碳原子，反应后还是几个。**配平**化学方程式，就是给每种分子配一个系数，让两边每种原子一样多。',
            '把一个分子写成"原子个数向量"，按（碳 C，氢 H，氧 O）的次序：甲烷 $\\mathrm{CH_4}$ 是 $(1,4,0)$，氧气 $\\mathrm{O_2}$ 是 $(0,0,2)$，二氧化碳是 $(1,0,2)$，水是 $(0,2,1)$。',
            '配平就是要两边的线性组合相等：$$\\cx{a}\\begin{bmatrix}1\\\\4\\\\0\\end{bmatrix}+\\cx{b}\\begin{bmatrix}0\\\\0\\\\2\\end{bmatrix}=\\cx{c}\\begin{bmatrix}1\\\\0\\\\2\\end{bmatrix}+\\cx{d}\\begin{bmatrix}0\\\\2\\\\1\\end{bmatrix}$$',
            '右图用 − / + 调系数，柱子实时对账：左边一根是反应前的原子数，右边一根是反应后的。三种反应都试一试——光合作用那个，数字大一些。',
          ]);
          const RX = {
            methane: { label: '天然气（甲烷）', mols: [['CH_4', [1, 4, 0]], ['O_2', [0, 0, 2]], ['CO_2', [1, 0, 2]], ['H_2O', [0, 2, 1]]], ans: [1, 2, 1, 2] },
            propane: { label: '液化气（丙烷）', mols: [['C_3H_8', [3, 8, 0]], ['O_2', [0, 0, 2]], ['CO_2', [1, 0, 2]], ['H_2O', [0, 2, 1]]], ans: [1, 5, 3, 4] },
            photo: { label: '光合作用', mols: [['CO_2', [1, 0, 2]], ['H_2O', [0, 2, 1]], ['C_6H_{12}O_6', [6, 12, 6]], ['O_2', [0, 0, 2]]], ans: [6, 6, 1, 6] },
          };
          const st = ctx.state;
          st.ok = st.ok || {};
          let key = RX[st.key] ? st.key : 'methane', k = [1, 1, 1, 1], told = !!st.told;
          const ELEM = ['C', 'H', 'O'];
          const sums = () => {
            const m = RX[key].mols, Lh = [0, 0, 0], Rh = [0, 0, 0];
            for (let e = 0; e < 3; e++) { Lh[e] = k[0] * m[0][1][e] + k[1] * m[1][1][e]; Rh[e] = k[2] * m[2][1][e] + k[3] * m[3][1][e]; }
            return [Lh, Rh];
          };
          const F = W.figure(fig, { title: '两边的原子数', legend: [['violet', '反应前'], ['ink', '反应后']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 300,
            draw(p) {
              const c = C(), [Lh, Rh] = sums();
              const top = 30, base = p.H - 34, mx = Math.max(10, ...Lh, ...Rh) * 1.12;
              const gw = p.W / 3, bw = Math.min(46, gw * 0.24);
              const Y = v => base - (base - top) * v / mx;
              p.px(g => {
                g.strokeStyle = c.axis; g.lineWidth = 1;
                g.beginPath(); g.moveTo(18, base + 0.5); g.lineTo(p.W - 18, base + 0.5); g.stroke();
              });
              ELEM.forEach((E, e) => {
                const cx = gw * (e + 0.5), ok = Lh[e] === Rh[e];
                const xl = cx - bw - 4, xr = cx + 4;
                p.px(g => {
                  g.fillStyle = Theme.a(c.violet, 0.75); g.fillRect(xl, Y(Lh[e]), bw, base - Y(Lh[e]));
                  g.fillStyle = Theme.a(c.ink2, 0.16); g.fillRect(xr, Y(Rh[e]), bw, base - Y(Rh[e]));
                  g.strokeStyle = c.ink2; g.lineWidth = 1.4; g.strokeRect(xr + 0.5, Y(Rh[e]) + 0.5, bw - 1, base - Y(Rh[e]) - 1);
                });
                p.labelPx(String(Lh[e]), xl + bw / 2, Y(Lh[e]) - 10, { align: 'center', size: 13, mono: true, color: c.violet });
                p.labelPx(String(Rh[e]), xr + bw / 2, Y(Rh[e]) - 10, { align: 'center', size: 13, mono: true, color: c.ink2 });
                p.labelPx(E + (ok ? '  ✓' : '  ✗'), cx, base + 17, { align: 'center', size: 14, weight: '600', color: ok ? c.ink : c.accent });
              });
              const all = Lh.every((v, e) => v === Rh[e]);
              p.labelPx(all ? '配平了' : '还没配平', p.W - 16, 16, { align: 'right', size: 12.5, color: all ? c.ink : c.muted, bg: true });
            },
          });
          const row = el('div', { class: 'span-coefs' });
          const steppers = [0, 1, 2, 3].map(i => {
            const wrap = el('span', { class: 'sc' });
            const minus = el('button', { type: 'button', class: 'sc-b', text: '−', 'aria-label': '系数减一' });
            const n = el('span', { class: 'n' });
            const plus = el('button', { type: 'button', class: 'sc-b', text: '+', 'aria-label': '系数加一' });
            const mol = el('span', { class: 'mol' });
            minus.addEventListener('click', () => { k[i] = Math.max(1, k[i] - 1); upd(); });
            plus.addEventListener('click', () => { k[i] = Math.min(12, k[i] + 1); upd(); });
            wrap.append(minus, n, plus);
            return { wrap, n, mol };
          });
          function buildRow() {
            row.innerHTML = '';
            const m = RX[key].mols;
            steppers.forEach((s, i) => {
              s.mol.innerHTML = U.tex('\\mathrm{' + m[i][0] + '}', false);
              row.append(s.wrap, s.mol);
              if (i === 0 || i === 2) row.appendChild(el('span', { class: 'op', text: '+' }));
              if (i === 1) row.appendChild(el('span', { class: 'op', text: '→' }));
            });
          }
          const seg = W.seg(Object.keys(RX).map(x => ({ label: RX[x].label, value: x })), { value: key, onChange: v => { key = v; st.key = v; ctx.save(); k = [1, 1, 1, 1]; buildRow(); upd(); } });
          F.controls.append(seg, row);
          F.setCaption('系数从 1 到 12。全部 ✓ 才算配平。');
          buildRow();
          function upd() {
            steppers.forEach((s, i) => { s.n.textContent = String(k[i]); });
            const [Lh, Rh] = sums();
            const all = Lh.every((v, e) => v === Rh[e]);
            if (all && !st.ok[key]) { st.ok[key] = true; ctx.save(); ctx.toast('配平了：' + RX[key].label); }
            if (all && !told && (key === 'photo' || Object.keys(st.ok).length >= 2)) { told = true; st.told = true; ctx.save(); reveal(); }
            p.request();
          }
          function reveal() {
            const tmp = el('div');
            U.paras(tmp, [
              '把右边移到左边：$\\cx{a}\\vec v_1+\\cx{b}\\vec v_2-\\cx{c}\\vec v_3-\\cx{d}\\vec v_4=\\vec 0$。配平，就是给这四个分子向量找一组**不全为 0** 的系数，凑出零向量——这四个向量**线性相关**。',
              '系数同时乘 2 也对（$2\\mathrm{CH_4}+4\\mathrm{O_2}\\to2\\mathrm{CO_2}+4\\mathrm{H_2O}$）：配平的解不止一组，它们排成一条过原点的直线。化学家取其中最小的一组正整数。',
            ]);
            W.callout(tmp, { kind: 'world', title: '为什么一定配得平', text: '四个分子向量都住在（碳，氢，氧）这个三维空间里。三维空间里最多只有三个线性无关的向量，所以四个**一定**线性相关：不全为 0 的系数总是存在。（要它们全是正数，还得另外看反应本身。）' });
            more(ctx, text, Array.from(tmp.children));
          }
          upd();
          if (told) reveal();
        },
      },

      /* ================= 7 应用（营养学）：最便宜的一日三餐 ================= */
      {
        id: 'diet', kind: 'world', tag: '营养学', title: '最便宜的一日三餐',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1945 年，美国经济学家斯蒂格勒（George Stigler，后来获得诺贝尔经济学奖）发表了一篇论文《生存的成本》：一个成年人一年里要吃够热量、蛋白质、钙、铁和几种维生素，**最省钱**要花多少？',
            '他从 77 种食物里挑选，要满足 9 种营养需要。没有计算机，他凭巧思试出一份食谱：按 1939 年的物价，一年约 40 美元——主要是面粉、淡炼乳、卷心菜、菠菜和干豆子。',
            '用这一章的话说：每种食物是一个"营养向量"，吃多少是系数；要凑出的，是"每日所需"那个向量。',
            '右图只看两种营养：横轴蛋白质，纵轴热量。选一对食物，拖动滑块决定各吃多少克，让紫色箭头凑到目标。三对都试一试。',
          ]);
          W.callout(text, { kind: 'note', title: '数据说明', text: '营养数据取自常见食物成分表的约数（每 100 克）；"每日所需"取约 60 克蛋白质、2000 千卡；价格是示意。' });
          const FOOD = {
            rice: { name: '米饭', v: [2.6, 116], price: 0.5 },
            egg: { name: '鸡蛋', v: [13.3, 144], price: 1.2 },
            chick: { name: '鸡胸肉', v: [19.4, 133], price: 2.5 },
            oil: { name: '花生油', v: [0, 899], price: 2.0 },
          };
          const PAIRS = {
            A: { label: '米饭 + 鸡蛋', f: ['rice', 'egg'], max: [2500, 600] },
            B: { label: '鸡胸肉 + 花生油', f: ['chick', 'oil'], max: [800, 400] },
            C: { label: '鸡蛋 + 鸡胸肉', f: ['egg', 'chick'], max: [1500, 1000] },
          };
          const TG = [60, 2000];
          const st = ctx.state;
          let key = 'A', g = [800, 200], told = !!st.told, hitShown = {};
          const fv = i => FOOD[PAIRS[key].f[i]].v;
          const total = () => LA.add(LA.scale(fv(0), g[0] / 100), LA.scale(fv(1), g[1] / 100));
          const F = W.figure(fig, { title: '凑出一天的营养', legend: [['green', '第一种食物'], ['accent', '第二种'], ['violet', '合计 · 目标']] });
          const p = new Plot(F.body, {
            xmin: -8, xmax: 112, ymin: -220, ymax: 3300, height: 350, xlabel: '蛋白质 / 克', ylabel: '热量 / 千卡', xstep: 20, ystep: 500,
            draw(p) {
              const c = C(), a = LA.scale(fv(0), g[0] / 100), s = total();
              // 只吃这两种（系数 ≥ 0）能凑出的范围：两条射线夹着的扇形
              const far = q => LA.scale(q, 1 / Math.max(1e-6, Math.abs(q[0]) / 130, Math.abs(q[1]) / 3800));
              p.poly([[0, 0], far(fv(0)), far(fv(1))], { fill: Theme.a('violet', 0.08), stroke: false });
              p.seg(0, 0, ...far(fv(0)), { color: c.green, width: 1, alpha: 0.35, glow: false });
              p.seg(0, 0, ...far(fv(1)), { color: c.accent, width: 1, alpha: 0.35, glow: false });
              ringPx(p, TG[0], TG[1], 11, c.violet);
              p.label('每日所需', TG[0], TG[1], { dx: 12, dy: -12, size: 12, color: c.violet, bg: true });
              LA.arrow(p, a, { color: c.green, width: 3 });
              LA.arrow(p, LA.scale(fv(1), g[1] / 100), { from: a, color: c.accent, width: 3 });
              LA.arrow(p, s, { color: c.violet, width: 2.4 });
            },
          });
          const sl = [0, 1].map(i => W.slider({ label: '', min: 0, max: 1000, step: 5, value: g[i], color: 'gold', fmt: v => U.fmt(v, 0) + ' 克', onInput: v => { g[i] = v; upd(true); } }));
          function setPair(kk) {
            key = kk;
            const P = PAIRS[kk];
            [0, 1].forEach(i => {
              sl[i].setLabel(FOOD[P.f[i]].name);
              sl[i].input.max = P.max[i];
              g[i] = Math.min(g[i], P.max[i]);
              sl[i].value = g[i];
            });
            F.el.querySelectorAll('.legend .lg span').forEach((s, i) => { if (i < 2) s.innerHTML = U.md(FOOD[P.f[i]].name); });
            upd(false);
          }
          const seg = W.seg(Object.keys(PAIRS).map(x => ({ label: PAIRS[x].label, value: x })), { value: key, onChange: setPair });
          F.controls.append(seg, ...sl);
          const ro = W.readouts(fig);
          const rp = W.readout('蛋白质', { parent: ro, color: 'violet' });
          const re = W.readout('热量', { parent: ro, color: 'violet' });
          const rc = W.readout('花费（示意）', { parent: ro });
          function upd(byUser) {
            const s = total(), P = PAIRS[key];
            rp.set(U.fmt(s[0], 1, { fixed: true }) + ' 克');
            re.set(U.fmt(s[1], 0) + ' 千卡');
            rc.set(U.fmt(g[0] / 100 * FOOD[P.f[0]].price + g[1] / 100 * FOOD[P.f[1]].price, 1, { fixed: true }) + ' 元');
            p.request();
            if (Math.abs(s[0] - TG[0]) < 1.5 && Math.abs(s[1] - TG[1]) < 40 && !hitShown[key]) {
              hitShown[key] = true;
              ctx.toast('凑到了：' + FOOD[P.f[0]].name + ' ' + U.fmt(g[0], 0) + ' 克 + ' + FOOD[P.f[1]].name + ' ' + U.fmt(g[1], 0) + ' 克');
            }
            if (byUser && key === 'C' && !told) { told = true; st.told = true; ctx.save(); reveal(); }
          }
          function reveal() {
            const tmp = el('div');
            U.paras(tmp, [
              '鸡蛋加鸡胸肉，怎么调都凑不到：两种都是"蛋白质多、热量少"，箭头都偏向图的右下方。系数不能是负的（总不能吃负 200 克鸡肉），能凑出的只是两支箭头**夹着的那块扇形**，目标在扇形外面。',
              '要是允许负数，线性代数说一定凑得出（两个向量不共线）：大约要吃 3 千克鸡蛋，再"吐出" 1.75 千克鸡肉。现实里，系数还得不小于 0。',
            ]);
            W.callout(tmp, { kind: 'world', title: '线性规划', text: '在许多种食物、许多种营养里，找"凑得出、而且最便宜"的组合，这类问题叫**线性规划**。1947 年丹齐格（George Dantzig）提出单纯形法；同年，人们用它和台式计算器手算了斯蒂格勒的问题，花了大约 120 个"人·日"，得到一年 39.69 美元——只比斯蒂格勒的答案便宜二十几美分。' });
            more(ctx, text, Array.from(tmp.children));
          }
          setPair('A');
          if (told) reveal();
        },
      },

      /* ================= 8 应用（生物学）：为什么三原色就够 ================= */
      {
        id: 'cones', kind: 'world', tag: '生物学', title: '为什么三原色就够',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '托马斯·杨的猜测后来被证实了：视网膜里感受颜色的是三种**视锥细胞**，分别对长波、中波、短波的光最敏感（峰值大约在 560、530、420 纳米），简称 L、M、S。',
            '一束光不管由多少种波长混成，进了眼睛只剩三个数：L、M、S 三种视锥各被刺激了多少。**颜色是三维的**：每种颜色是三维空间里的一个点。',
            '眼睛只记三个数，所以屏幕只要三种光。红、绿、蓝各开多亮——三个系数各取 0 到 1——凑出右图这个**颜色立方体**：屏幕能显示的全部颜色。在视锥"眼里"，这三种光是三支不共面的箭头，正好是一组**基**。（最纯的光谱色要用负的系数才凑得出，屏幕显示不了——"几乎所有颜色"指的是这个。）',
            '1794 年，英国化学家道尔顿在曼彻斯特宣读了一篇论文，描述他自己和弟弟看颜色的怪事：一些别人一眼分得开的红与绿，他们分不清。这是最早的色盲科学记录之一，欧洲一些语言里色盲因此叫"道尔顿症"（daltonism）。',
            '按他生前的嘱托，人们在他去世后检查了他的眼睛，并一直保存下来。1995 年，科学家检测其中的 DNA：他缺少 M 视锥的感光色素。少了一种视锥，三个数只剩两个，**颜色空间塌成二维**。',
            '把右图的 M 视锥慢慢"关掉"：整个立方体被压成一张斜斜的平面，两种颜色撞到了一起——对道尔顿来说，它们是同一种颜色。虚线上的颜色，只在 M 视锥的响应上不同，最后全都落到同一点。',
          ]);
          const PAIRS = {
            rg: { label: '砖红 / 橄榄绿', base: [200, 60, 40], d: 0.105 },
            bp: { label: '蓝 / 紫', base: [90, 110, 220], d: -0.06 },
          };
          const st = ctx.state;
          let key = PAIRS[st.key] ? st.key : 'rg', t = 0, told = !!st.told;
          /** 两种颜色（线性 RGB）：第二种只在 M 视锥的响应上与第一种不同 */
          const pairRGB = () => { const a = toLMS(PAIRS[key].base); return [LA.mv(LMS_INV, a), LA.mv(LMS_INV, [a[0], a[1] + PAIRS[key].d, a[2]])]; };
          const DIR = LA.mv(LMS_INV, [0, 1, 0]);                       // 只改变 M 的方向（"混淆线"的方向）
          const sq = rgb => LA.mv(LMS_INV, squashM(LA.mv(LMS, rgb), t));   // 少了 M 视锥：整个立方体压向一张平面
          const cloud = [];
          for (let r = 0; r < 5; r++) for (let g = 0; g < 5; g++) for (let b = 0; b < 5; b++) {
            const rgb = [r / 4, g / 4, b / 4];
            cloud.push({ q: rgb, css: rgbCss(rgb[0], rgb[1], rgb[2]) });
          }
          const corners = [];
          for (let k = 0; k < 8; k++) corners.push([k & 1, (k >> 1) & 1, (k >> 2) & 1]);
          const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
          const view = { yaw: -0.62, pitch: 0.4 };
          const cssOf = rgb => rgbCss(rgb[0], rgb[1], rgb[2]);
          const F = W.figure(fig, { title: '屏幕的颜色立方体（示意）' });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 370,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 0.92, center: [0.5, 0.5, 0.5], dy: 10 });
              EDGES.forEach(([i, j]) => LA.line3(p, cam, [sq(corners[i]), sq(corners[j])], { color: c.ink2, width: 1, alpha: 0.4, glow: false }));
              // 三支"基"箭头：红、绿、蓝三种光（立方体从黑色出发的三条棱）
              [[1, LIGHT.r, '红'], [2, LIGHT.g, '绿'], [4, LIGHT.b, '蓝']].forEach(([k, col, nm]) => {
                const e = sq(corners[k]);
                LA.arrow3(p, cam, [0, 0, 0], e, { color: col, width: 2.4, glow: false });
                const s = cam.P(e[0] * 1.12, e[1] * 1.12, e[2] * 1.12);
                p.labelPx(nm, s[0], s[1], { align: 'center', size: 12.5, color: col });
              });
              const proj = cloud.map(o => ({ o, s: cam.P(...sq(o.q)) })).sort((a, b) => a.s[2] - b.s[2]);
              proj.forEach(({ o, s }) => p.dot(p.ix(s[0]), p.iy(s[1]), { color: o.css, r: 2.8, glow: false, ring: 0, alpha: 0.9 }));
              const [a, b] = pairRGB();
              // 混淆线：只在 M 上不同的颜色排成的一条线
              const la = sq(LA.add(a, LA.scale(DIR, -0.18))), lb = sq(LA.add(a, LA.scale(DIR, 0.18 + Math.max(0, PAIRS[key].d))));
              LA.line3(p, cam, [la, lb], { color: c.ink, width: 1.2, dash: [4, 4], alpha: 0.75, glow: false });
              [a, b].forEach((q, i) => {
                const s = cam.P(...sq(q));
                p.dot(p.ix(s[0]), p.iy(s[1]), { color: cssOf(q), r: 7, ring: 2, glow: false });
                p.labelPx(String(i + 1), s[0] + (i ? -15 : 15), s[1] - 13, { align: 'center', size: 12.5, weight: '700', color: c.ink, bg: true });
              });
              // 色块：正常视觉 / 此刻看到的
              const x0 = 14, y0 = 14, sz = 26;
              p.labelPx('正常视觉', x0, y0 + sz / 2, { size: 11.5, color: c.muted });
              p.labelPx(t > 0.01 ? '少了 M 视锥' : '此刻看到', x0, y0 + sz * 1.5 + 8, { size: 11.5, color: c.muted });
              p.px(g => {
                [a, b].forEach((q, i) => {
                  g.fillStyle = cssOf(q); g.fillRect(x0 + 78 + i * (sz + 6), y0, sz, sz);
                  g.fillStyle = cssOf(sq(q)); g.fillRect(x0 + 78 + i * (sz + 6), y0 + sz + 8, sz, sz);
                });
              });
            },
          });
          LA.orbit(p, view);
          const sm = W.slider({ label: 'M 视锥', min: 0, max: 1, step: 0.01, value: 1, fmt: v => Math.round(v * 100) + '%', onInput: v => { t = 1 - v; upd(); } });
          const seg = W.seg(Object.keys(PAIRS).map(x => ({ label: PAIRS[x].label, value: x })), { value: key, onChange: v => { key = v; st.key = v; ctx.save(); upd(); } });
          F.controls.append(sm, seg);
          F.setCaption('坐标是三种光的强度；读数是两种颜色在三种视锥上的响应 L、M、S（白色 = (1, 1, 1)）。缺少 M 视锥的效果按常用的色盲模拟公式近似。拖动画面转动视角。');
          const ro = W.readouts(fig);
          const r1 = W.readout('颜色 1 的 (L, M, S)', { parent: ro });
          const r2 = W.readout('颜色 2 的 (L, M, S)', { parent: ro });
          const rd = W.readout('两点相距', { parent: ro, color: 'violet' });
          const tri = q => '(' + q.map(v => U.fmt(v, 2, { fixed: true })).join(', ') + ')';
          function upd() {
            const [a, b] = pairRGB().map(q => squashM(LA.mv(LMS, q), t));
            r1.set(tri(a)); r2.set(tri(b)); rd.set(U.fmt(LA.norm(LA.sub(a, b)), 3, { fixed: true }));
            p.request();
            if (t > 0.97 && !told) { told = true; st.told = true; ctx.save(); reveal(); }
          }
          function reveal() {
            more(ctx, text, [W.callout(null, { kind: 'world', title: '这里的线性代数', text: '三种视锥 = 三个坐标；红、绿、蓝三种光 = 一组基；少了一种视锥 = 从三维压到二维。压扁时，只在 M 方向上不同的两种颜色落到了同一点——丢掉的那一维，再也找不回来。数码相机也一样：感光元件上铺着红、绿、蓝三种滤色片，每个像素最后只记三个数。' })]);
          }
          upd();
          if (told) reveal();
        },
      },

      /* ================= 9 讲解：基与维数 ================= */
      {
        id: 'basis', kind: 'lesson', title: '基与维数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '同一个向量，换一组"原料"来凑，系数就变了。要描述平面里的每一个点，用哪组原料才合格？**几个才够，又不浪费？**' });
          U.paras(text, [
            '一组向量如果**既线性无关、又能张成整个空间**，就叫这个空间的一组**基**。',
            '能张成，保证每个向量都凑得出来；线性无关，保证凑法**只有一种**——要是有两种凑法，两式相减，就得到一组不全为 0 的系数凑出了零向量。',
          ]);
          W.keybox(text, { title: '基与坐标', tex: '\\cx{\\vec x}=\\cx{c_1}\\ci{\\vec b_1}+\\cx{c_2}\\cj{\\vec b_2}', note: '$(\\cx{c_1},\\cx{c_2})$ 叫 $\\vec x$ 在这组基下的**坐标**。平时说的坐标，用的是标准基 $\\ci{\\hat\\imath}$、$\\cj{\\hat\\jmath}$。' });
          U.paras(text, [
            '右图换一组斜的基，{k|蓝色}网格跟着变斜：同一个{x|金点}，坐标变了，点本身没动。拖动金点和两支基向量；再选"不是基"，看看共线时会怎样。',
            '一个空间的基可以有无数种取法，可**基里向量的个数总是一样的**：平面里两个，三维空间里三个。这个个数叫空间的**维数**。',
          ]);
          W.quiz(text, {
            q: '三维空间里，下面哪一组**一定不是**基？',
            options: ['两个不共线的向量', '三个不共面的向量', '$\\hat\\imath,\\ \\hat\\jmath,\\ \\hat k$', '$(1,1,0),\\ (0,1,1),\\ (1,0,1)$'],
            answer: 0, cols: 2,
            explain: '两个向量最多张成一个平面，铺不满三维空间。最后一组的三个向量不共面，是一组基。',
          });
          W.callout(text, { kind: 'key', title: '终极问题：一个四维的问题', text: '你的位置要三个数（地心坐标 $\\cx{x},\\cx{y},\\cx{z}$）：三维。可手机还不知道自己的钟差，这也是一个未知数（乘上光速记作 $\\cx{b}$）。合起来，GPS 要找的是 $(\\cx{x},\\cx{y},\\cx{z},\\cx{b})$——**四维空间里的一个点**。四个未知数，就要四个方程；终章里，它们来自 5 颗卫星的信号。' });

          const PRE = {
            std: { label: '标准基', b: [[1, 0], [0, 1]] },
            skew: { label: '斜的基', b: [[1.5, 0.5], [-0.5, 1.25]] },
            bad: { label: '不是基', b: [[1.5, 0.5], [-1.5, -0.5]] },
          };
          const st = ctx.state;
          let b1 = PRE.skew.b[0].slice(), b2 = PRE.skew.b[1].slice(), x = [2, 2.5], pre = 'skew';
          const F = W.figure(fig, { title: '同一个点，两套坐标', legend: [['green', '$\\vec b_1$'], ['accent', '$\\vec b_2$'], ['blue', '基的网格'], ['gold', '$\\vec x$']] });
          const p = new Plot(F.body, {
            xmin: -4.2, xmax: 4.6, ymin: -2.6, ymax: 3.8, equal: true, height: 350,
            draw(p) {
              const c = C(), M = [[b1[0], b2[0]], [b1[1], b2[1]]], s = solve2(b1, b2, x);
              LA.grid(p, M, { range: 12, color: c.blue, alpha: 0.38, axes: false });
              if (s) {
                const a = LA.scale(b1, s[0]);
                p.seg(0, 0, a[0], a[1], { color: c.green, width: 3.2, alpha: 0.9 });
                p.seg(a[0], a[1], x[0], x[1], { color: c.accent, width: 3.2, alpha: 0.9 });
              } else lineThrough(p, b1, c.violet, 0.9);
              LA.arrow(p, x, { color: c.gold, width: 2.2 });
              p.vec(0, 0, b1[0], b1[1], { color: c.green, width: 2.6 });
              p.vec(0, 0, b2[0], b2[1], { color: c.accent, width: 2.6 });
              p.tex('lb1', '\\ci{\\vec b_1}', b1[0], b1[1], { dx: 14, dy: 12, size: 16 });
              p.tex('lb2', '\\cj{\\vec b_2}', b2[0], b2[1], { dx: -14, dy: -10, size: 16 });
              p.tex('lx', '\\cx{\\vec x}', x[0], x[1], { dx: 14, dy: -12, size: 16 });
              if (!s) p.labelPx('共线：张成的只是一条直线', p.W - 14, 18, { align: 'right', size: 12.5, color: c.violet, bg: true });
            },
          });
          const touch = () => { if (!st.touched) { st.touched = true; ctx.save(); } ctx.award('a2-basis'); };
          const okB = q => Math.hypot(q[0], q[1]) > 0.4;
          p.handle({ get: () => b1, set: (xx, yy) => { const q = clampIn(p, snapTo(xx, 0.25), snapTo(yy, 0.25)); if (okB(q)) { b1 = q; upd(); } }, color: 'green', onEnd: touch });
          p.handle({ get: () => b2, set: (xx, yy) => { const q = clampIn(p, snapTo(xx, 0.25), snapTo(yy, 0.25)); if (okB(q)) { b2 = q; upd(); } }, color: 'accent', onEnd: touch });
          p.handle({ get: () => x, set: (xx, yy) => { x = clampIn(p, snapTo(xx, 0.1), snapTo(yy, 0.1)); upd(); }, color: 'gold', onEnd: touch });
          const seg = W.seg(Object.keys(PRE).map(k => ({ label: PRE[k].label, value: k })), { value: pre, onChange: v => { pre = v; b1 = PRE[v].b[0].slice(); b2 = PRE[v].b[1].slice(); upd(); touch(); } });
          F.controls.append(seg);
          F.setCaption('绿色一段是 $c_1\\vec b_1$，朱色一段是 $c_2\\vec b_2$，两段首尾相接走到金点。');
          const ro = W.readouts(fig);
          const rx = W.readout('标准坐标', { parent: ro, color: 'gold' });
          const rc = W.readout('在这组基下的坐标 $(c_1, c_2)$', { parent: ro, color: 'gold' });
          function upd() {
            const s = solve2(b1, b2, x);
            rx.set(pair(x));
            rc.set(s ? pair(s) : (Math.abs(cross2(b1, x)) < 1e-9 ? '不唯一' : '凑不出来'));
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 讲解：ℝⁿ 的基与维数 ================= */
      {
        id: 'rnbasis', kind: 'lesson', title: 'ℝⁿ 的基与维数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '上一幕：平面的基有 2 个向量，空间有 3 个，GPS 的未知数 $(x,y,z,b)$ 住在四维。可是在 $\\mathbb R^4$、$\\mathbb R^{100}$ 里，已经没法"看"几个向量共不共面了。**我们需要只靠计算的判据**：给一组数，判断它们是否线性无关、张成多大的空间——以及"维数"为什么说得通。' });
          W.keybox(text, {
            title: '定义（在 ℝⁿ 中）',
            tex: '\\operatorname{span}\\{\\vec v_1,\\dots,\\vec v_k\\}=\\{\\cx{c_1}\\vec v_1+\\cdots+\\cx{c_k}\\vec v_k\\mid c_1,\\dots,c_k\\in\\mathbb R\\}',
            note: '若 $\\cx{c_1}\\vec v_1+\\cdots+\\cx{c_k}\\vec v_k=\\vec 0$ 只有 $c_1=\\cdots=c_k=0$ 这一组解，称 $\\vec v_1,\\dots,\\vec v_k$ **线性无关**，否则**线性相关**。线性无关、又张成 $\\mathbb R^n$ 的一组向量叫 $\\mathbb R^n$ 的**基**。',
          });
          W.keybox(text, {
            title: '标准基',
            tex: '\\vec e_1=\\begin{bmatrix}1\\\\0\\\\\\vdots\\\\0\\end{bmatrix},\\ \\vec e_2=\\begin{bmatrix}0\\\\1\\\\\\vdots\\\\0\\end{bmatrix},\\ \\dots,\\ \\vec e_n=\\begin{bmatrix}0\\\\0\\\\\\vdots\\\\1\\end{bmatrix};\\qquad \\vec x=x_1\\vec e_1+\\cdots+x_n\\vec e_n',
            note: '标准基下的坐标就是分量本身。任何一组基下坐标都**唯一**：若有两种写法，相减就得到一组不全为 0、却凑出 $\\vec 0$ 的系数，与线性无关矛盾。',
          });
          U.paras(text, ['一切都建立在下面这条引理上：']);
          W.keybox(text, {
            title: '引理 · 多于"原料"个数的向量必相关',
            tex: '\\vec w_1,\\dots,\\vec w_k\\in\\operatorname{span}\\{\\vec u_1,\\dots,\\vec u_m\\},\\ \\ k>m\\ \\Longrightarrow\\ \\vec w_1,\\dots,\\vec w_k\\ \\text{线性相关}',
            note: '取 $\\vec u_i=\\vec e_i$（$m=n$）：**$\\mathbb R^n$ 中任意多于 $n$ 个向量必线性相关。**',
          });
          W.steps(text, [
            '每个 $\\vec w_j$ 都在张成里：$\\vec w_j=a_{1j}\\vec u_1+a_{2j}\\vec u_2+\\cdots+a_{mj}\\vec u_m$。',
            '于是 $\\cx{c_1}\\vec w_1+\\cdots+\\cx{c_k}\\vec w_k=\\sum_{i=1}^{m}\\Big(\\sum_{j=1}^{k}a_{ij}\\cx{c_j}\\Big)\\vec u_i$。只要每个括号都是 0，它就是 $\\vec 0$。',
            '"每个括号为 0"是关于 $c_1,\\dots,c_k$ 的**齐次方程组**：$m$ 个方程，$k$ 个未知数，$k>m$。',
            '第六章的消元会说明：消元后主元至多 $m$ 个，至少剩下 $k-m\\ge1$ 个自由未知数；令其中一个为 1，就得到一组**不全为 0** 的解 $c$。所以 $\\vec w_1,\\dots,\\vec w_k$ 线性相关。',
          ]);
          W.keybox(text, {
            title: '定理 · ℝⁿ 中的 n 个向量',
            tex: '\\vec v_1,\\dots,\\vec v_n\\in\\mathbb R^n:\\qquad\\text{线性无关}\\iff\\text{张成 }\\mathbb R^n\\iff\\text{构成一组基}',
            note: '推论：$\\mathbb R^n$ 的每一组基都恰好有 $n$ 个向量（多了必相关；少了张不满，否则 $\\vec e_1,\\dots,\\vec e_n$ 落在更少向量的张成里，与引理矛盾）。所以"$\\mathbb R^n$ 是 $n$ 维的"说得通。',
          });
          W.steps(text, [
            '**无关 ⇒ 张成**：假如张不满，取一个不在张成里的 $\\vec w$，则 $\\vec v_1,\\dots,\\vec v_n,\\vec w$ 仍线性无关（$\\vec w$ 的系数若不为 0，就能把 $\\vec w$ 解成 $\\vec v$ 们的组合；若为 0，又回到 $\\vec v$ 们无关）。$n+1$ 个向量无关，与引理矛盾。',
            '**张成 ⇒ 无关**：假如相关，就有一个是其余的组合；去掉它，剩下 $n-1$ 个仍张成 $\\mathbb R^n$。于是 $n$ 个无关的 $\\vec e_1,\\dots,\\vec e_n$ 落在 $n-1$ 个向量的张成里，与引理矛盾。',
            '无关且张成，按定义就是基。',
          ]);
          U.paras(text, ['**例** 判断 $\\ci{\\vec v_1}=(1,2,0,1)$、$\\cj{\\vec v_2}=(0,1,1,2)$、$\\ck{\\vec v_3}=(1,3,1,3)$ 是否线性无关，并求它们张成的维数。']);
          W.steps(text, [
            '设 $c_1\\vec v_1+c_2\\vec v_2+c_3\\vec v_3=\\vec 0$，逐分量写出：$c_1+c_3=0$，$2c_1+c_2+3c_3=0$，$c_2+c_3=0$，$c_1+2c_2+3c_3=0$。',
            '由第 1、3 个方程：$c_1=-c_3$，$c_2=-c_3$。代入第 2 个：$-2c_3-c_3+3c_3=0$ ✓；代入第 4 个：$-c_3-2c_3+3c_3=0$ ✓。',
            '$c_3$ 可以随便取。取 $c_3=1$：$-\\vec v_1-\\vec v_2+\\vec v_3=\\vec 0$，即 $\\ck{\\vec v_3}=\\ci{\\vec v_1}+\\cj{\\vec v_2}$——**线性相关**。',
            '$\\vec v_1$、$\\vec v_2$ 不成比例，线性无关，所以张成的是 $\\mathbb R^4$ 里的一张 **2 维**"平面"。',
          ]);
          U.paras(text, [
            '右图每一列是 $\\mathbb R^4$ 的一个向量，一开始就是这道例题。点格子的**上半边加 1、下半边减 1**；"加一个向量"在右边添一列。',
            '每添一列，张成的维数**要么加 1**（带来新方向），**要么不变**（这一列是前面几列的组合，标成"多余"，图下写出凑法）。维数到 4 就封顶了：第 5 列一定多余。',
          ]);
          W.callout(text, { kind: 'note', title: '维数 = 秩', text: '一组向量张成的维数，也叫把它们排成矩阵后的**秩**（$\\operatorname{rank}$）。第六章的消元是算它的标准方法，第七章会看到它决定方程组有没有解、有几个解。' });
          W.quiz(text, {
            q: '在 $\\mathbb R^4$ 中任取 5 个向量，它们……',
            options: ['一定线性相关', '一定线性无关', '可能相关，也可能无关'],
            answer: 0,
            explain: '由引理，$\\mathbb R^4$ 中多于 4 个向量必相关。反过来，4 个向量不一定是基（可能相关）；3 个向量一定张不满 $\\mathbb R^4$。',
            onResult: () => ctx.award('a2-rn'),
          });

          const PRE = {
            ex: { label: '例题', cols: [[1, 2, 0, 1], [0, 1, 1, 2], [1, 3, 1, 3]] },
            std: { label: '标准基', cols: [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]] },
            five: { label: '五个向量', cols: [[1, 0, 2, 1], [0, 1, 1, 1], [2, 1, 0, 0], [1, 1, 1, 2], [0, 2, 1, 3]] },
          };
          const st = ctx.state;
          let cols = Array.isArray(st.cols) && st.cols.length ? st.cols.map(c => c.slice()) : PRE.ex.cols.map(c => c.slice());
          let lay = null, hov = null;
          const MAXK = 6;
          const colName = j => ['green', 'accent', 'blue'][j] || 'ink2';
          const colMac = j => ['\\ci', '\\cj', '\\ck'][j] || '';
          const vTex = j => (colMac(j) ? colMac(j) + '{\\vec v_{' + (j + 1) + '}}' : '\\vec v_{' + (j + 1) + '}');
          /** 每一列是否带来新方向（逐列累计的秩） */
          function analyse() {
            const M = [0, 1, 2, 3].map(i => cols.map(c => c[i]));
            const { R, piv } = rref(M);
            const ranks = cols.map((_, j) => LA.rank([0, 1, 2, 3].map(i => cols.slice(0, j + 1).map(c => c[i]))));
            const fresh = ranks.map((r, j) => r > (j ? ranks[j - 1] : 0));
            const f = fresh.indexOf(false);
            let rel = null;
            if (f >= 0) {
              const terms = [];
              piv.forEach((pc, i) => { if (pc < f && Math.abs(R[i][f]) > 1e-9) terms.push([R[i][f], pc]); });
              rel = { f, terms };
            }
            return { rank: piv.length, ranks, fresh, rel };
          }
          const F = W.figure(fig, { title: '$\\mathbb R^4$ 里的几个向量', legend: [['green', '$\\vec v_1$'], ['accent', '$\\vec v_2$'], ['blue', '$\\vec v_3$'], ['ink', '$\\vec v_4,\\dots$'], ['violet', '张成的维数']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, grid: false, axes: false, height: 340,
            draw(p) {
              const c = C(), k = cols.length, an = analyse();
              const g = Math.max(26, Math.min(44, (p.H - 150) / 4, (p.W - 70) / (k * 1.3)));
              const gx = g * 1.3, x0 = (p.W - k * gx + (gx - g)) / 2, y0 = 44;
              lay = { g, gx, x0, y0 };
              // 方括号
              p.px(x => {
                x.strokeStyle = Theme.a('ink2', .6); x.lineWidth = 1.5; x.beginPath();
                const L0 = x0 - 10, R0 = x0 + (k - 1) * gx + g + 10, T = y0 - 6, Bm = y0 + 4 * g + 6;
                x.moveTo(L0 + 7, T); x.lineTo(L0, T); x.lineTo(L0, Bm); x.lineTo(L0 + 7, Bm);
                x.moveTo(R0 - 7, T); x.lineTo(R0, T); x.lineTo(R0, Bm); x.lineTo(R0 - 7, Bm);
                x.stroke();
              });
              cols.forEach((col, j) => {
                const X = x0 + j * gx, nm = colName(j), on = an.fresh[j];
                p.texPx('h' + j, vTex(j), X + g / 2, y0 - 20, { size: 15, alpha: on ? 1 : 0.55 });
                p.px(x => {
                  for (let i = 0; i < 4; i++) {
                    const Y = y0 + i * g, isH = hov && hov[0] === j && hov[1] === i;
                    x.fillStyle = Theme.a(nm, on ? (isH ? .3 : .16) : .06);
                    x.fillRect(X + 1, Y + 1, g - 2, g - 2);
                    x.strokeStyle = Theme.a(nm, on ? .75 : .3); x.lineWidth = isH ? 1.8 : 1; x.strokeRect(X + 1.5, Y + 1.5, g - 3, g - 3);
                    if (isH) {
                      x.fillStyle = Theme.a('ink', .55);
                      const cx = X + g / 2;
                      x.beginPath(); x.moveTo(cx - 4, Y + 9); x.lineTo(cx + 4, Y + 9); x.lineTo(cx, Y + 4); x.fill();
                      x.beginPath(); x.moveTo(cx - 4, Y + g - 9); x.lineTo(cx + 4, Y + g - 9); x.lineTo(cx, Y + g - 4); x.fill();
                    }
                  }
                });
                for (let i = 0; i < 4; i++) p.labelPx(LA.fmt(col[i], 0), X + g / 2, y0 + i * g + g / 2 + 1, { size: Math.min(17, g * 0.42), align: 'center', mono: true, color: on ? c.ink : c.muted });
                p.labelPx(on ? '+1 维' : '多余', X + g / 2, y0 + 4 * g + 18, { size: 11.5, align: 'center', color: on ? c.violet : c.muted });
              });
              // 张成的维数：4 个格子
              const sw = 30, sy = y0 + 4 * g + 46, sx0 = p.W / 2 - 2 * sw - 6;
              p.labelPx('张成的维数', sx0 - 12, sy + sw / 2 - 2, { size: 12, align: 'right', color: c.muted });
              p.px(x => {
                for (let d = 0; d < 4; d++) {
                  const X = sx0 + d * (sw + 4);
                  x.fillStyle = d < an.rank ? Theme.a('violet', .6) : Theme.a('ink2', .06);
                  x.fillRect(X, sy, sw, sw - 6);
                  x.strokeStyle = d < an.rank ? c.violet : Theme.a('ink2', .3); x.lineWidth = 1; x.strokeRect(X + .5, sy + .5, sw - 1, sw - 7);
                }
              });
              p.labelPx(an.rank + ' / 4', sx0 + 4 * (sw + 4) + 8, sy + sw / 2 - 2, { size: 13, color: c.violet, num: true });
              p.labelPx('逐列：' + an.ranks.join(' → '), p.W / 2, sy + sw + 12, { size: 11.5, align: 'center', color: c.muted, num: true });
            },
          });
          const cellAt = (x, y) => {
            if (!lay) return null;
            const px = p.X(x), py = p.Y(y), j = Math.floor((px - lay.x0) / lay.gx), i = Math.floor((py - lay.y0) / lay.g);
            if (j < 0 || j >= cols.length || i < 0 || i > 3 || px - lay.x0 - j * lay.gx > lay.g) return null;
            return [j, i, (py - lay.y0 - i * lay.g) < lay.g / 2 ? 1 : -1];
          };
          p.pointer({
            down: (x, y) => { const h = cellAt(x, y); if (!h) return; cols[h[0]][h[1]] = U.clamp(cols[h[0]][h[1]] + h[2], -5, 5); hov = h; changed(); },
            move: (x, y, pressed) => { if (pressed) return; const h = cellAt(x, y); if (String(h) !== String(hov)) { hov = h; p.request(); } },
            leave: () => { hov = null; p.request(); },
          });
          const eq = eqStrip(F);
          const bAdd = W.btn('加一个向量', () => {
            if (cols.length >= MAXK) return;
            let v;
            do { v = [0, 1, 2, 3].map(() => U.randint(-2, 2)); } while (v.every(x => x === 0));
            cols.push(v); changed();
          }, { small: true });
          const bDel = W.btn('去掉一个', () => { if (cols.length > 1) { cols.pop(); changed(); } }, { small: true, kind: 'quiet' });
          const sg = W.seg(Object.keys(PRE).map(k => ({ label: PRE[k].label, value: k })), { value: null, onChange: k => { cols = PRE[k].cols.map(c => c.slice()); changed(); } });
          F.controls.append(sg, bAdd, bDel);
          F.setCaption('格子里是分量（−5 到 5 的整数）。"+1 维"的列带来了新方向；"多余"的列能由它左边的列凑出来。');
          const ro = W.readouts(fig);
          const rK = W.readout('向量个数 $k$', { parent: ro });
          const rR = W.readout('张成的维数', { parent: ro, color: 'violet' });
          const rD = W.readout('线性相关？', { parent: ro });
          const rB = W.readout('是 $\\mathbb R^4$ 的基？', { parent: ro });
          function changed() { st.cols = cols.map(c => c.slice()); ctx.save(); ctx.award('a2-rn'); upd(); }
          function upd() {
            const an = analyse(), k = cols.length;
            rK.set(String(k)); rR.set(String(an.rank));
            rD.set(an.rel ? '相关' : '无关');
            rB.set(an.rank === 4 && k === 4 ? '是' : '不是');
            bAdd.disabled = k >= MAXK; bDel.disabled = k <= 1;
            if (!an.rel) eq.innerHTML = U.tex('\\text{只有 }c_1=\\cdots=c_' + k + '=0\\text{ 才凑出 }\\vec 0\\text{：线性无关}' + (k === 4 ? '\\text{，是一组基}' : ''), false);
            else {
              const { f, terms } = an.rel;
              const termF = (cf, vt, first) => { const mag = LA.texNum(Math.abs(cf)); return (cf < 0 ? '-' : first ? '' : '+') + (mag === '1' ? '' : '\\cx{' + mag + '}\\,') + vt; };
              const rhs = terms.length ? terms.map(([cf, j], t) => termF(cf, vTex(j), t === 0)).join('') : '\\vec 0';
              eq.innerHTML = U.tex(vTex(f) + '=' + rhs + '\\quad\\text{（多余：能由左边的列凑出）}', false);
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 高观点：音色，无穷维的向量 ================= */
      {
        id: 'music', kind: 'deep', title: '音色：无穷维的向量',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { title: '一个更大的空间', text: '到目前为止，向量都是两三个数。可"伸缩、再相加"这个动作，对别的东西也能做——比如声音。一段声音能不能也看成一个向量？它的"基"是什么？' });
          U.paras(text, [
            '用同一个音高吹长笛、吹单簧管，你一听就分得出来。区别在**音色**：两种声波的形状不同。',
            '1807 年，傅里叶（Joseph Fourier）在研究热传导时断言：周期性的波形都能写成一串正弦波之和——基音 $\\sin t$，加上频率是它 2 倍、3 倍……的**泛音**：$$f(t)=\\cx{a_1}\\sin t+\\cx{a_2}\\sin 2t+\\cx{a_3}\\sin 3t+\\cdots$$',
            '这正是一个线性组合。$\\sin t,\\ \\sin 2t,\\ \\sin 3t,\\ \\dots$ 是"基"，系数 $(\\cx{a_1},\\cx{a_2},\\cx{a_3},\\dots)$ 就是这段声音的坐标。（一般还要加上余弦项，这里从略。）',
            '右图下方每根柱子是一个泛音的系数，拖动柱顶，上方的波形跟着变；按"听一听"可以听到合成的声音。几种乐器的预设是示意，真实的音色还随音区、力度而变。',
            '单簧管的管子一头封闭，低音区里奇数次泛音强、偶数次泛音很弱；长笛的泛音少而弱，音色接近纯音。1863 年，亥姆霍兹在《论音调的感觉》里用一组共鸣器把乐器和元音一一拆成泛音，第一次系统地解释了音色。',
          ]);
          U.paras(text, [
            '**不只是箭头**　"一列数"到处都是。多项式 $1+2x-x^2$ 由系数 $(1,2,-1)$ 决定；两个多项式相加就是系数相加：$(1+2x-x^2)+(3-x+4x^2)=4+x+3x^2$，正是 $(1,2,-1)+(3,-1,4)=(4,1,3)$；乘 2 就是每个系数乘 2。',
            '一段数字录音也是一列数：CD 每秒记下 44 100 个采样值（每个声道）。两段录音逐个采样相加，就是混音；整列乘 0.5，就是把音量调小。按右图的"看采样"，波形就变成了一串数。',
            '这些东西不是箭头，却和箭头一样能相加、能伸缩——线性组合、张成、子空间的说法对它们照样适用。附卷会从这一点出发，系统地讲"向量空间"。',
          ]);
          W.callout(text, { kind: 'deep', title: '无穷维', text: '这组基有无穷多个向量：声音住在一个**无穷维**的空间里。把函数当作向量来研究，是 20 世纪数学的一大主题（泛函分析）。MP3、AAC 这些音频格式，也是先把声音换到一组余弦波的基下记坐标，再丢掉耳朵听不出的那些。' });

          const NH = 8;
          const PRE = {
            pure: { label: '纯音', a: [1, 0, 0, 0, 0, 0, 0, 0] },
            flute: { label: '长笛', a: [1, 0.42, 0.18, 0.08, 0.04, 0.02, 0.01, 0] },
            clar: { label: '单簧管', a: [1, 0.04, 0.72, 0.03, 0.46, 0.03, 0.26, 0.02] },
            saw: { label: '锯齿波', a: [1, 1 / 2, 1 / 3, 1 / 4, 1 / 5, 1 / 6, 1 / 7, 1 / 8] },
          };
          const st = ctx.state;
          let key = PRE[st.key] ? st.key : 'clar', amp = PRE[key].a.slice(), showS = false;
          const wave = t => amp.reduce((s, a, k) => s + a * Math.sin((k + 1) * t), 0);
          const NSMP = 32, tS = i => (i + 0.5) * 4 * Math.PI / NSMP;
          const F = W.figure(fig, { title: '拖动柱顶，合成一种音色', legend: [['violet', '合成的波形'], ['gold', '系数 $a_n$']] });
          const top = new Plot(F.body, {
            xmin: 0, xmax: 4 * Math.PI, ymin: -2.4, ymax: 2.4, height: 190, grid: false, axes: false,
            draw(p) {
              const c = C();
              p.seg(0, 0, 4 * Math.PI, 0, { color: c.axis, width: 1, glow: false });
              amp.forEach((a, k) => { if (a > 0.005) p.fn(t => a * Math.sin((k + 1) * t), { color: c.ink2, width: 1, alpha: 0.22, glow: false }); });
              p.fn(wave, { color: c.violet, width: showS ? 1.2 : 2.6, alpha: showS ? 0.45 : 1 });
              if (showS) for (let i = 0; i < NSMP; i++) { const t = tS(i), y = wave(t); p.seg(t, 0, t, y, { color: c.gold, width: 1.2, alpha: 0.7, glow: false }); p.dot(t, y, { color: c.gold, r: 3, ring: 0, glow: false }); }
              p.labelPx(showS ? '两个周期 · 32 个采样' : '两个周期', 12, 14, { size: 11, color: c.muted });
            },
          });
          const bars = new Plot(F.body, {
            xmin: 0.3, xmax: NH + 0.7, ymin: -0.16, ymax: 1.14, height: 170, xstep: 1, ystep: 0.5, xlabel: 'n', ylabel: 'a',
            draw(p) {
              const c = C();
              amp.forEach((a, k) => p.rect(k + 1 - 0.24, 0, 0.48, a, { fill: Theme.a('gold', 0.3), color: c.gold, width: 1.4, glow: false }));
            },
          });
          amp.forEach((_, k) => bars.handle({ get: () => [k + 1, amp[k]], set: (x, y) => { amp[k] = U.clamp(Math.round(y * 100) / 100, 0, 1); key = null; seg.value = null; upd(); }, color: 'gold', r: 6 }));
          const eq = eqStrip(F);
          const seg = W.seg(Object.keys(PRE).map(k => ({ label: PRE[k].label, value: k })), { value: key, onChange: v => { key = v; st.key = v; ctx.save(); amp = PRE[v].a.slice(); upd(); } });
          /* 声音：浏览器按这组系数合成周期波（PeriodicWave） */
          let ac = null, osc = null, gn = null;
          const pwave = () => { const re = new Float32Array(NH + 1), im = new Float32Array(NH + 1); amp.forEach((a, k) => { im[k + 1] = a; }); if (amp.every(a => a < 1e-4)) im[1] = 1e-4; return ac.createPeriodicWave(re, im); };
          function startSound() {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) { ctx.toast('这个浏览器不支持网页音频'); return false; }
            try {
              ac = new AC(); osc = ac.createOscillator(); gn = ac.createGain();
              gn.gain.value = 0; osc.frequency.value = 220; osc.setPeriodicWave(pwave());
              osc.connect(gn); gn.connect(ac.destination); osc.start();
              gn.gain.setTargetAtTime(0.13, ac.currentTime, 0.04);
              return true;
            } catch (e) { stopSound(); return false; }
          }
          function stopSound() {
            if (!ac) return;
            const a = ac, o = osc, g = gn;
            ac = osc = gn = null;
            try { g.gain.setTargetAtTime(0, a.currentTime, 0.03); } catch (e) { /* */ }
            setTimeout(() => { try { o.stop(); a.close(); } catch (e) { /* */ } }, 220);
          }
          U.onDispose(stopSound);
          const play = W.playBtn(on => { if (on) { if (!startSound()) play.playing = false; } else stopSound(); }, { small: true, label: '听一听' });
          const bS = W.btn('看采样', () => { showS = !showS; bS.setLabel(showS ? '看波形' : '看采样'); upd(); }, { small: true, kind: 'quiet', icon: 'eye' });
          F.controls.append(seg, play, bS);
          F.setCaption('第 1 根是基音，频率 220 赫兹（低音 A）；第 $n$ 根是频率 $n$ 倍的泛音。预设只是示意，拖动任何一根柱子，就成了你自己的音色。');
          function upd() {
            const a = amp.map(v => LA.fmt(v, 2));
            eq.innerHTML = showS ? U.tex('\\text{采样}\\ \\cb{(' + Array.from({ length: 6 }, (_, i) => tx(wave(tS(i)), 2)).join(',\\,') + ',\\dots)}\\in\\mathbb R^{32}', false)
              : U.tex('\\text{坐标}\\ \\cx{(' + a.join(',\\,') + ',\\,0,\\dots)}', false);
            top.request();
            const pk = Math.max(1, ...Array.from({ length: 120 }, (_, i) => Math.abs(wave(i / 120 * 2 * Math.PI))));
            top.setView(0, 4 * Math.PI, -pk * 1.32, pk * 1.32);
            if (osc && ac) { try { osc.setPeriodicWave(pwave()); } catch (e) { /* */ } }
            bars.request();
          }
          upd();
        },
      },

      /* ================= 12 高观点：高维的反直觉 ================= */
      {
        id: 'highdim', kind: 'deep', title: '高维的反直觉',
        render(body, ctx) {
          const st = ctx.state;
          /* ---- 一、体积挤在角落与表皮 ---- */
          const A = L.split(body);
          W.why(A.text, { title: '为什么要关心高维', text: '数据科学里，一个样本常常是几百、几千个数：一张图片、一个人的基因表达、一位用户的购物记录。它是高维空间里的一个点。可我们的直觉全来自二维、三维——**到了高维，很多"显然"的事都不对了。**下面是三件可以算清楚的事。' });
          U.paras(A.text, [
            '把半径为 1 的球放进边长为 2 的立方体 $[-1,1]^n$：球刚好碰到每个面的中心。球占立方体的几成？',
            '二维：圆面积 $\\pi$，正方形面积 4，占 $\\pi/4\\approx78.5\\%$。三维：$\\tfrac43\\pi\\div8=\\pi/6\\approx52.4\\%$。维数再高呢？',
          ]);
          W.keybox(A.text, {
            title: '单位球的体积（引用）',
            tex: 'V_0=1,\\qquad V_1=2,\\qquad V_n=\\frac{2\\pi}{n}\\,V_{n-2}',
            note: '这条递推要用微积分证明，这里直接引用。$V_2=\\pi$，$V_3=\\tfrac43\\pi$，$V_4=\\tfrac{\\pi^2}{2}\\approx4.93$，$V_5=\\tfrac{8\\pi^2}{15}\\approx5.26$ 是最大的一个；$n\\ge7$ 起每次乘的 $\\tfrac{2\\pi}{n}<1$，$V_n$ 一路减小，趋于 0。',
          });
          U.paras(A.text, ['**例** 十维的球占立方体多少？']);
          W.steps(A.text, [
            '递推五次：$$V_{10}=\\frac{2\\pi}{10}\\cdot\\frac{2\\pi}{8}\\cdot\\frac{2\\pi}{6}\\cdot\\frac{2\\pi}{4}\\cdot\\frac{2\\pi}{2}\\cdot V_0$$ 也就是 $V_{10}=\\dfrac{(2\\pi)^5}{3840}=\\dfrac{\\pi^5}{120}\\approx2.550$。',
            '立方体的体积是 $2^{10}=1024$，球只占 $2.550\\div1024\\approx0.25\\%$。',
            '原因：立方体的角太远了。角 $(1,1,\\dots,1)$ 到中心的距离是 $\\sqrt{1+\\cdots+1}=\\sqrt n$（第一章的长度公式）：十维时约 3.16，一百维时是 10，而球的半径永远是 1。体积都跑进了一个个角里。',
          ]);
          U.paras(A.text, [
            '右图把立方体画成"带刺"的样子（$n\\ge3$ 时是示意）：面的中心离中心 1，角离中心 $\\sqrt n$，越伸越远；{k|蓝色}的球却不长。',
            '还有一件：把球的半径缩成 0.99，每个方向都缩成 0.99 倍，体积就缩成 $0.99^n$ 倍。$n=100$ 时只剩 $0.99^{100}\\approx36.6\\%$；$n=1000$ 时不到万分之一。**高维的球，体积几乎全在薄薄的表皮里。**',
          ]);

          const VN = [1, 2];
          for (let k = 2; k <= 40; k++) VN.push(2 * Math.PI / k * VN[k - 2]);
          const sci = x => { if (x >= 0.001) return LA.fmt(x * 100, x >= 0.1 ? 1 : 3) + '%'; const e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); return LA.fmt(m, 2) + '×10<sup>' + String(e).replace('-', '−') + '</sup>'; };
          let n = st.n || 3;
          const F1 = W.figure(A.fig, { title: '带刺的立方体（示意）', legend: [['blue', '单位球'], ['ink', '立方体 $[-1,1]^n$']] });
          const p1 = new Plot(F1.body, {
            xmin: -2, xmax: 2, ymin: -2, ymax: 2, equal: true, grid: false, axes: false, height: 280,
            draw(p) {
              const c = C(), rc = Math.sqrt(n), pts = [];
              for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, r = k % 2 ? rc : 1; pts.push([r * Math.cos(a + Math.PI / 16), r * Math.sin(a + Math.PI / 16)]); }
              const star = n === 2 ? [[1, 1], [-1, 1], [-1, -1], [1, -1]] : pts;
              p.poly(star, { fill: Theme.a('ink2', .1), color: Theme.a('ink2', .7), width: 1.3, glow: false });
              p.circle(0, 0, 1, { fill: Theme.a('blue', .3), color: c.blue, width: 2.2 });
              const corner = n === 2 ? [1, 1] : pts[1];
              p.seg(0, 0, corner[0], corner[1], { color: Theme.a('ink2', .7), width: 1.2, dash: [4, 4] });
              p.label('√' + n + ' ≈ ' + LA.fmt(rc, 2), corner[0], corner[1], { dx: 8, dy: -8, size: 12, color: c.ink2, bg: true });
              p.seg(0, 0, -1, 0, { color: c.blue, width: 1.2, glow: false });
              p.label('1', -0.5, 0, { dy: -9, align: 'center', size: 12, color: c.blue });
              p.labelPx('n = ' + n, 14, 18, { size: 14, color: c.ink, num: true });
            },
          });
          const p2 = new Plot(F1.body, {
            xmin: 0.2, xmax: 30.8, ymin: -0.5, ymax: 6.2, height: 170, xstep: 5, ystep: 1, xlabel: 'n', ylabel: 'V',
            draw(p) {
              const c = C();
              p.path(VN.slice(1, 31).map((v, k) => [k + 1, v]), { color: Theme.a('blue', .55), width: 1.4, glow: false });
              for (let k = 1; k <= 30; k++) p.dot(k, VN[k], { color: c.blue, r: k === n ? 5.5 : 2.6, glow: k === n, ring: k === n ? 2 : 0 });
              p.label('最大：V₅ ≈ 5.26', 5, VN[5], { dx: 10, dy: -6, size: 11.5, color: c.muted });
              p.label('单位球的体积 Vₙ', 30, 5.6, { align: 'right', size: 11.5, color: c.muted });
            },
          });
          const sn = W.slider({ label: '维数 $n$', min: 2, max: 30, step: 1, value: n, onInput: x => { n = x; upd1(); }, onChange: () => { st.n = n; ctx.save(); if (n >= 10) ctx.award('a2-hd'); } });
          F1.controls.append(sn);
          F1.setCaption('上：球与立方体（二维是真实比例）。下：$V_n$ 随 $n$ 的变化，先升后降。');
          const ro1 = W.readouts(A.fig);
          const rR1 = W.readout('球占立方体', { parent: ro1, color: 'blue' });
          const rV1 = W.readout('$V_n$', { parent: ro1, color: 'blue' });
          const rC1 = W.readout('角到中心 $\\sqrt n$', { parent: ro1 });
          const rS1 = W.readout('外层 1% 厚的壳装了', { parent: ro1 });
          function upd1() {
            const ratio = VN[n] / Math.pow(2, n), R = Math.max(1.75, Math.sqrt(n) * 1.15);
            p1.setView(-R, R, -R, R);
            rR1.set(sci(ratio)); rV1.set(LA.fmt(VN[n], 4)); rC1.set(LA.fmt(Math.sqrt(n), 3));
            rS1.set(LA.fmt((1 - Math.pow(0.99, n)) * 100, 1) + '%');
            p1.request(); p2.request();
          }
          upd1();

          /* ---- 二、随机方向几乎垂直 ---- */
          const B = L.split(body);
          L.h(B.text, '随手取两个方向，几乎垂直');
          U.paras(B.text, [
            '在平面上随便画两支箭头，夹角在 0° 到 180° 之间均匀分布。在 $\\mathbb R^n$ 里随机取两个方向呢？',
            '两个向量总能放进同一张平面（它们张成的平面），所以夹角照样有意义。它由**点积** $\\vec u\\cdot\\vec v=u_1v_1+\\cdots+u_nv_n$ 算出（卷三细讲，这里只用公式）：$$\\cos\\theta=\\frac{\\vec u\\cdot\\vec v}{|\\vec u|\\,|\\vec v|}.$$',
            '**例** 取每个分量都是 $\\pm1$ 的向量。$\\mathbb R^4$ 中 $\\vec u=(1,1,-1,1)$，$\\vec v=(1,-1,-1,-1)$：$\\vec u\\cdot\\vec v=1-1+1-1=0$，正好垂直。',
            '一般地，$\\pm1$ 向量的点积 = 同号的位数 − 异号的位数，而 $|\\vec u|\\,|\\vec v|=n$。随机取符号时，点积就像抛 $n$ 次硬币"正面数减反面数"，通常只有 $\\sqrt n$ 那么大。所以 $\\cos\\theta$ 大约是 $\\pm1/\\sqrt n$：$n=10\\,000$ 时，夹角通常落在 89.4° 到 90.6° 之间。',
          ]);
          W.keybox(B.text, {
            title: '随机方向的夹角（引用）',
            tex: 'p(\\theta)\\ \\propto\\ \\sin^{\\,n-2}\\theta,\\qquad 0\\le\\theta\\le\\pi',
            note: '在 $\\mathbb R^n$ 里独立、均匀地取两个方向，夹角 $\\theta$ 的分布密度正比于 $\\sin^{n-2}\\theta$。$n=2$ 时是均匀分布；$n$ 越大，曲线越尖地挤在 $90^\\circ$。右图的曲线就是它。',
          });
          U.paras(B.text, [
            '右图不断在 $\\mathbb R^n$ 里随机取一对向量（每个分量取标准正态分布的随机数，方向就是均匀的），把夹角记进直方图；左上角的小表盘是最近一对的夹角。换不同的 $n$ 看看。',
            '这就是"高维里，随手取的向量两两几乎正交"：$\\mathbb R^n$ 里两两**严格**垂直的方向最多 $n$ 个，可两两夹角都在 85° 到 95° 之间的方向，能取的个数随 $n$ 指数增长。词向量（例如 2013 年的 word2vec，常用 300 维）、推荐系统、随机投影，都在利用这一点。',
          ]);

          const NS = [2, 3, 10, 100, 1000], NB = 60;
          let nd = NS.includes(st.nd) ? st.nd : 10, hist = new Array(NB).fill(0), total = 0, last = 90, run = null, devSum = 0, inCnt = 0;
          let spare = null;
          const gauss = () => { if (spare != null) { const s = spare; spare = null; return s; } let u = 0, v = 0; while (u === 0) u = Math.random(); v = Math.random(); const r = Math.sqrt(-2 * Math.log(u)); spare = r * Math.sin(2 * Math.PI * v); return r * Math.cos(2 * Math.PI * v); };
          function samplePair() {
            let d = 0, a = 0, b = 0;
            for (let i = 0; i < nd; i++) { const x = gauss(), y = gauss(); d += x * y; a += x * x; b += y * y; }
            const th = Math.acos(U.clamp(d / Math.sqrt(a * b), -1, 1)) / D2Rh;
            hist[Math.min(NB - 1, Math.floor(th / (180 / NB)))]++; total++; last = th; devSum += Math.abs(th - 90); if (th >= 80 && th <= 100) inCnt++;
          }
          const D2Rh = Math.PI / 180;
          let Z = 1;
          const dens = th => Math.exp((nd - 2) * Math.log(Math.max(1e-300, Math.sin(th * D2Rh)))) / Z * D2Rh;   // 每度的密度
          function setN(v) {
            nd = v; hist = new Array(NB).fill(0); total = 0; devSum = 0; inCnt = 0;
            const M = 4000; let s = 0;
            for (let i = 1; i < M; i++) s += Math.exp((nd - 2) * Math.log(Math.sin(i / M * Math.PI)));
            Z = s * Math.PI / M || 1;
            for (let i = 0; i < 400; i++) samplePair();
          }
          setN(nd);
          const F2 = W.figure(B.fig, { title: '$\\mathbb R^n$ 里随机一对向量的夹角', legend: [['gold', '撒点统计'], ['violet', '$\\propto\\sin^{n-2}\\theta$']] });
          const ph = new Plot(F2.body, {
            xmin: 0, xmax: 180, ymin: 0, ymax: 0.03, height: 320, grid: false, axes: true, yaxis: false, xstep: 30, xlabel: 'θ', xfmt: v => v + '°', yfmt: () => '',
            draw(p) {
              const c = C(), w = 180 / NB;
              p.vline(90, { color: Theme.a('ink2', .4), dash: [3, 5] });
              hist.forEach((h, k) => { if (h) p.rect(k * w + 0.25, 0, w - 0.5, h / total / w, { fill: Theme.a('gold', .45), color: Theme.a('gold', .9), width: 1, glow: false }); });
              p.fn(dens, { color: c.violet, width: 2.2 });
              // 小表盘：最近一对向量所在的平面
              p.px(x => {
                const R = 34, cx = 16 + R, cy = 18 + R, a = last * D2Rh;
                x.strokeStyle = Theme.a('ink2', .25); x.lineWidth = 1; x.beginPath(); x.arc(cx, cy, R, 0, 2 * Math.PI); x.stroke();
                x.strokeStyle = c.green; x.lineWidth = 2.4; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + R, cy); x.stroke();
                x.strokeStyle = c.accent; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + R * Math.cos(a), cy - R * Math.sin(a)); x.stroke();
                x.strokeStyle = c.gold; x.lineWidth = 1.4; x.beginPath(); x.arc(cx, cy, R * 0.42, -a, 0); x.stroke();
              });
              p.labelPx(LA.fmt(last, 1) + '°', 16 + 34 * 2 + 10, 18 + 34, { size: 13, color: c.gold, num: true });
              p.labelPx('n = ' + nd, p.W - 14, 18, { size: 14, align: 'right', color: c.ink, num: true });
            },
          });
          function rescale() {
            const peak = Math.max(dens(90), ...hist.map(h => h / Math.max(1, total) / (180 / NB)));
            ph.camera(0, 180, -peak * 0.1, peak * 1.22);
          }
          const sgN = W.seg(NS.map(v => ({ label: 'n = ' + v, value: v })), { value: nd, onChange: v => { st.nd = v; ctx.save(); setN(v); upd2(); if (v >= 100) ctx.award('a2-hd'); } });
          const play = W.playBtn(on => {
            if (!on) { stopRun(); return; }
            run = U.loop(() => {
              const k = Math.max(1, Math.min(60, Math.floor(16000 / nd)));
              for (let i = 0; i < k; i++) samplePair();
              upd2();
              if (total >= 30000) { stopRun(); return false; }
            });
          }, { small: true, label: '撒点' });
          function stopRun() { if (run) { run.stop(); run = null; } play.playing = false; }
          F2.controls.append(sgN, play);
          F2.setCaption('直方图每格 3°，高度是频率 ÷ 3°；紫色是理论曲线。开始时已经撒了 400 对。');
          const ro2 = W.readouts(B.fig);
          const rT2 = W.readout('已取', { parent: ro2 });
          const rIn = W.readout('落在 80°–100°', { parent: ro2, color: 'gold' });
          const rDev = W.readout('平均偏离 90°', { parent: ro2, color: 'gold' });
          function upd2() {
            rT2.set(total + ' 对');
            rIn.set(LA.fmt(inCnt / total * 100, 1) + '%');
            rDev.set(LA.fmt(devSum / total, 2) + '°');
            rescale(); ph.request();
          }
          upd2();

          /* ---- 三、平行坐标 ---- */
          const Cs = L.split(body);
          L.h(Cs.text, '平行坐标：不投影也能看');
          U.paras(Cs.text, [
            '画不出 6 维的点，可以换一种画法：竖起 6 根**平行**的轴，在第 $i$ 根轴上标出第 $i$ 个分量，再把 6 个标记连成一条折线。$\\mathbb R^6$ 的一个点 ↔ 一条折线，没有任何信息被投影丢掉。',
            '法国工程师奥卡涅（Maurice d’Ocagne）1885 年就用过平行的坐标轴；20 世纪 80 年代，数学家因塞尔伯格（Alfred Inselberg）把它发展成看高维数据的工具。',
            '右图是 45 个 $\\mathbb R^6$ 的点（示意数据）。在任意一根轴上**上下拖动**，框出一段范围：经过这一段的折线亮起来（几根轴都框时取交集）。把光标停在一条折线上，看它是哪个点。',
            '相邻两根轴之间的线段也会说话：满足 $x_2=1-x_1$ 的那一组点，线段交于同一点（负相关）；满足 $x_3=x_2+0.3$ 的那一组，线段互相平行（正相关）。**平面上一条直线上的点 ↔ 平行坐标里交于一点的一族线段**——这是平行坐标的"对偶"。按"框住 $x_1$ 的下半段"看看。',
          ]);

          const rng = (seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; })(20261209);
          const R = (a, b) => a + (b - a) * rng();
          const DATA = [];
          for (let i = 0; i < 15; i++) { const x1 = R(0.08, 0.4); DATA.push([x1, 1 - x1, R(0.55, 0.9), R(0.1, 0.35), R(0.6, 0.95), R(0.2, 0.5)]); }
          for (let i = 0; i < 15; i++) { const x2 = R(0.12, 0.45); DATA.push([R(0.45, 0.75), x2, x2 + 0.3, R(0.55, 0.9), R(0.1, 0.4), R(0.6, 0.92)]); }
          for (let i = 0; i < 15; i++) DATA.push([R(0.7, 0.95), R(0.3, 0.75), R(0.05, 0.35), R(0.3, 0.6), R(0.35, 0.7), R(0.05, 0.3)]);
          const brush = {};
          let drag = null, hovP = -1;
          const inSel = q => Object.keys(brush).every(i => q[i] >= brush[i][0] && q[i] <= brush[i][1]);
          const F3 = W.figure(Cs.fig, { title: '45 个 $\\mathbb R^6$ 的点（示意）', legend: [['gold', '选中'], ['violet', '光标下的点'], ['ink', '其余']] });
          const pc = new Plot(F3.body, {
            xmin: -0.45, xmax: 5.45, ymin: -0.14, ymax: 1.08, grid: false, axes: false, height: 330, cursor: 'ns-resize',
            draw(p) {
              const c = C(), any = Object.keys(brush).length > 0;
              DATA.forEach((q, k) => {
                if (k === hovP) return;
                const on = any && inSel(q);
                p.path(q.map((v, i) => [i, v]), { color: on ? c.gold : c.ink2, width: on ? 1.6 : 1, alpha: on ? 0.85 : any ? 0.12 : 0.32, glow: false });
              });
              for (let i = 0; i < 6; i++) {
                p.seg(i, 0, i, 1, { color: compCol(i), width: 1.6, alpha: 0.9, glow: false });
                if (brush[i]) p.rect(i - 0.07, brush[i][0], 0.14, brush[i][1] - brush[i][0], { fill: Theme.a('gold', .25), color: c.gold, width: 1.2, glow: false });
                p.tex('ax' + i, 'x_' + (i + 1), i, 0, { dy: 16, size: 14, color: compCol(i) });
              }
              p.label('1', -0.12, 1, { align: 'right', size: 11, color: c.muted, num: true });
              p.label('0', -0.12, 0, { align: 'right', size: 11, color: c.muted, num: true });
              if (hovP >= 0) {
                const q = DATA[hovP];
                p.path(q.map((v, i) => [i, v]), { color: c.violet, width: 2.6 });
                q.forEach((v, i) => p.dot(i, v, { color: c.violet, r: 3.5 }));
              }
            },
          });
          const nearestAxis = x => { const i = Math.round(x); return i >= 0 && i < 6 && Math.abs(x - i) < 0.28 ? i : -1; };
          const lineAt = (q, x) => { const i = U.clamp(Math.floor(x), 0, 4), t = U.clamp(x - i, 0, 1); return q[i] + (q[i + 1] - q[i]) * t; };
          pc.pointer({
            down: (x, y) => { const i = nearestAxis(x); if (i < 0) return; const yy = U.clamp(y, 0, 1); drag = { i, y0: yy }; brush[i] = [yy, yy]; updC(); },
            move: (x, y, pressed) => {
              if (pressed && drag) { const yy = U.clamp(y, 0, 1); brush[drag.i] = [Math.min(drag.y0, yy), Math.max(drag.y0, yy)]; updC(); return; }
              let best = -1, bd = 0.035;
              if (x >= 0 && x <= 5) DATA.forEach((q, k) => { const d = Math.abs(lineAt(q, x) - y); if (d < bd) { bd = d; best = k; } });
              if (best !== hovP) { hovP = best; updC(); }
            },
            up: () => { if (drag) { const b = brush[drag.i]; if (b[1] - b[0] < 0.02) delete brush[drag.i]; drag = null; ctx.award('a2-hd'); updC(); } },
            leave: () => { if (hovP >= 0) { hovP = -1; updC(); } },
          });
          const eq3 = eqStrip(F3);
          const bDemo = W.btn('框住 $x_1$ 的下半段', () => { Object.keys(brush).forEach(k => delete brush[k]); brush[0] = [0, 0.43]; ctx.award('a2-hd'); updC(); }, { small: true, icon: 'eye' });
          const bClr = W.btn('清除选择', () => { Object.keys(brush).forEach(k => delete brush[k]); updC(); }, { small: true, kind: 'quiet' });
          F3.controls.append(bDemo, bClr);
          F3.setCaption('轴的颜色沿用分量的颜色：前三根绿、朱、蓝，后三根墨色。每根轴从 0（下）到 1（上）。');
          const ro3 = W.readouts(Cs.fig);
          const rSel = W.readout('选中的点', { parent: ro3, color: 'gold' });
          function updC() {
            const any = Object.keys(brush).length > 0;
            rSel.set(any ? DATA.filter(inSel).length + ' / ' + DATA.length : '—');
            if (hovP >= 0) eq3.innerHTML = U.tex('\\cb{\\vec x}=(' + DATA[hovP].map((v, i) => { const t = tx(v, 2); return i < 3 ? ['\\ci', '\\cj', '\\ck'][i] + '{' + t + '}' : t; }).join(',\\ ') + ')\\in\\mathbb R^6', false);
            else eq3.innerHTML = U.tex('\\text{一条折线}\\ \\leftrightarrow\\ \\mathbb R^6\\text{ 的一个点 }(x_1,\\dots,x_6)', false);
            pc.request();
          }
          updC();
        },
      },

      /* ================= 13 挑战：凑数练习 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '凑数练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题。前三道在右图里调系数：凑得出就凑，凑不出就按"凑不出来"。后三道是概念题。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，五分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'drag', v1: [1, 2], v2: [3, 1], b: [5, 5], ans: [2, 1], q: '用 $\\ci{\\vec v_1}$、$\\cj{\\vec v_2}$ 凑出 $\\cb{\\vec b}$。',
              sol: '$2\\ci{\\vec v_1}+1\\cj{\\vec v_2}=\\cb{(5,5)}$。写成方程组：$c_1+3c_2=5$，$2c_1+c_2=5$。' },
            { kind: 'drag', v1: [2, 1], v2: [1, 3], b: [1, -2], ans: [1, -1], q: '再凑一个。这一次，也许要用到负的系数。',
              sol: '$1\\ci{\\vec v_1}-1\\cj{\\vec v_2}=\\cb{(1,-2)}$：朱色箭头要反过来接。' },
            { kind: 'drag', v1: [1, 2], v2: [-2, -4], b: [2, 1], ans: null, q: '这一组呢？凑得出就凑，凑不出就按"凑不出来"。',
              sol: '$\\cj{\\vec v_2}=-2\\ci{\\vec v_1}$：两支箭头共线，只张成一条过原点的直线，$\\cb{(2,1)}$ 不在线上。对应的方程组 $c_1-2c_2=2$、$2c_1-4c_2=1$ **无解**。' },
            { kind: 'mc3', q: '三维空间里，$\\ci{\\vec u}$、$\\cj{\\vec v}$ 不共线，$\\ck{\\vec w}=2\\vec u-\\vec v$。这三个向量张成什么？',
              options: ['一条直线', '一个平面', '整个三维空间', '只有原点'], answer: 1,
              sol: '$\\vec w$ 是 $\\vec u$、$\\vec v$ 的组合，加进来不添新方向：三个向量线性相关，张成的还是 $\\vec u$、$\\vec v$ 铺出的平面。' },
            { kind: 'mc2', q: '右图四组向量，哪一组是平面的一组**基**？', options: ['A', 'B', 'C', 'D'], answer: 2,
              sol: 'A 两个向量共线，只张成一条线；B 能张成平面，但三个向量线性相关，多了一个；D 含零向量，线性相关。只有 C 线性无关又张成平面。' },
            { kind: 'mc4', q: '$\\mathbb R^4$ 中，$\\ci{\\vec v_1}=(1,0,2,1)$，$\\cj{\\vec v_2}=(0,1,1,1)$，$\\ck{\\vec v_3}=(2,-1,3,1)$。它们张成的空间是几维的？',
              options: ['1 维', '2 维', '3 维', '4 维'], answer: 1,
              sol: '$\\ck{\\vec v_3}=2\\ci{\\vec v_1}-\\cj{\\vec v_2}$：逐分量验证 $(2-0,\\ 0-1,\\ 4-1,\\ 2-1)=(2,-1,3,1)$ ✓。而 $\\vec v_1,\\vec v_2$ 不成比例，线性无关。所以三个向量线性相关，张成 **2 维**。' },
          ];
          const PANELS = [[[1, 2], [2, 4]], [[1, 0], [0, 1], [1, 1]], [[1, 1], [1, -1]], [[0, 0], [1, 0]]];
          let qi = 0, score = 0, miss = 0, resolved = false, c1 = 0, c2 = 0;
          const view = { yaw: -0.7, pitch: 0.36 };
          const U3 = [1.3, 0.2, 0.15], V3 = [0.25, 1.15, 0.35], W3 = LA.sub(LA.scale(U3, 2), V3);
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -4, xmax: 7, ymin: -4.5, ymax: 6, equal: true, height: 380,
            draw(p) {
              const c = C(), q = QS[qi];
              if (q.kind === 'drag') {
                const a = LA.scale(q.v1, c1), s = LA.add(a, LA.scale(q.v2, c2));
                lineThrough(p, q.v1, c.green); lineThrough(p, q.v2, c.accent);
                p.circle(q.b[0], q.b[1], 0.28, { color: c.violet, width: 1.8 });
                p.dot(q.b[0], q.b[1], { color: c.violet, r: 3.5 });
                p.tex('qb', '\\cb{\\vec b=' + '(' + q.b.join(',') + ')}', q.b[0], q.b[1], { dx: 16, dy: -16, ax: 0, size: 15, bg: true });
                LA.arrow(p, a, { color: c.green, width: 3.2 });
                LA.arrow(p, LA.scale(q.v2, c2), { from: a, color: c.accent, width: 3.2 });
                LA.arrow(p, s, { color: c.violet, width: 2.4 });
                p.vec(0, 0, q.v1[0], q.v1[1], { color: c.green, width: 1.4, alpha: 0.7 });
                p.vec(0, 0, q.v2[0], q.v2[1], { color: c.accent, width: 1.4, alpha: 0.7 });
                p.tex('q1', '\\ci{\\vec v_1=(' + q.v1.join(',') + ')}', q.v1[0], q.v1[1], { dx: 10, dy: 14, ax: 0, size: 14, bg: true });
                p.tex('q2', '\\cj{\\vec v_2=(' + q.v2.join(',') + ')}', q.v2[0], q.v2[1], { dx: 10, dy: q.v2[1] < 0 ? 14 : -14, ax: 0, size: 14, bg: true });
              } else if (q.kind === 'mc3') {
                const cam = LA.camFit(p, view, { fit: 2.1, center: [0.4, 0, 0.2] });
                axes3m(p, cam, 1.6, ['x', 'y', 'z']);
                if (resolved) sheet(p, cam, [0, 0, 0], U3, V3, 1.6, { grid: 3 });
                LA.arrow3(p, cam, [0, 0, 0], U3, { color: c.green, width: 2.8 });
                LA.arrow3(p, cam, [0, 0, 0], V3, { color: c.accent, width: 2.8 });
                LA.arrow3(p, cam, [0, 0, 0], W3, { color: c.blue, width: 2.8 });
                const lab = (k, tex, v, dx, dy) => { const s = cam.P(...v); p.texPx(k, tex, s[0] + dx, s[1] + dy, { size: 16 }); };
                lab('mu', '\\ci{\\vec u}', U3, 12, 10); lab('mv', '\\cj{\\vec v}', V3, 10, -10); lab('mw', '\\ck{\\vec w}', W3, 12, -8);
                p.labelPx('拖动画面转动视角', 12, p.H - 14, { size: 11, color: c.muted });
              } else if (q.kind === 'mc4') {
                const VS = [[1, 0, 2, 1], [0, 1, 1, 1], [2, -1, 3, 1]], cols = [c.green, c.accent, c.blue];
                const gw = p.W / 3, base = p.H * 0.55, u = Math.min(30, p.H / 9);
                VS.forEach((v, j) => {
                  const ox = j * gw + gw * 0.18, bw = gw * 0.64 / 4;
                  p.px(g => { g.strokeStyle = c.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(ox - 4, base + .5); g.lineTo(ox + 4 * bw + 4, base + .5); g.stroke(); });
                  v.forEach((x, i) => {
                    p.px(g => { g.globalAlpha = 0.75 * p.ga; g.fillStyle = cols[j]; g.fillRect(ox + i * bw + 3, x >= 0 ? base - x * u : base, bw - 6, Math.abs(x) * u); });
                    p.labelPx(String(x).replace('-', '−'), ox + (i + 0.5) * bw, x >= 0 ? base - x * u - 10 : base - x * u + 10, { size: 11.5, align: 'center', color: c.muted, num: true });
                    p.labelPx(String(i + 1), ox + (i + 0.5) * bw, p.H - 18, { size: 10, align: 'center', color: c.muted, num: true });
                  });
                  p.texPx('m4' + j, ['\\ci{\\vec v_1}', '\\cj{\\vec v_2}', '\\ck{\\vec v_3}'][j], ox + 2 * bw, 22, { size: 16 });
                });
                if (resolved) p.labelPx('v₃ = 2v₁ − v₂', p.W / 2, p.H - 40, { size: 13, align: 'center', color: c.gold, bg: true });
              } else {
                const cols = [c.green, c.accent, c.blue];
                PANELS.forEach((vs, i) => {
                  const pw = p.W / 2, ph = p.H / 2, ox = (i % 2) * pw, oy = Math.floor(i / 2) * ph;
                  const cx = ox + pw / 2, cy = oy + ph / 2 + 10, sc = Math.min(pw, ph) / 6.2;
                  p.px(g => {
                    g.strokeStyle = c.axis; g.lineWidth = 1; g.globalAlpha = 0.7 * p.ga;
                    g.beginPath(); g.moveTo(cx - 2.6 * sc, cy); g.lineTo(cx + 2.6 * sc, cy); g.moveTo(cx, cy + 2.2 * sc); g.lineTo(cx, cy - 2.2 * sc); g.stroke();
                  });
                  vs.forEach((v, k) => {
                    if (!v[0] && !v[1]) { p.dot(p.ix(cx), p.iy(cy), { color: cols[k], r: 4.5 }); return; }
                    p.arrow(p.ix(cx), p.iy(cy), p.ix(cx + v[0] * sc), p.iy(cy - v[1] * sc), { color: cols[k], width: 2.6 - k * 0.4, head: 9 });
                  });
                  const ok = resolved && i === q.answer;
                  p.labelPx('ABCD'[i], ox + 16, oy + 18, { size: 14, weight: '700', num: true, color: ok ? c.gold : c.ink });
                  p.labelPx(vs.map(v => '(' + v.join(',') + ')').join(' '), ox + 34, oy + 18, { size: 11, color: c.muted });
                });
              }
            },
          });
          LA.orbit(p, view);
          const s1 = W.slider({ label: '$c_1$', min: -4, max: 4, step: 0.5, value: 0, color: 'gold', onInput: v => { c1 = v; upd(); } });
          const s2 = W.slider({ label: '$c_2$', min: -4, max: 4, step: 0.5, value: 0, color: 'gold', onInput: v => { c2 = v; upd(); } });
          const bOk = W.btn('确认', () => check(false), { small: true, kind: 'primary', icon: 'check' });
          const bNo = W.btn('凑不出来', () => check(true), { small: true });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          const info = el('span', { class: 'small muted' });
          F.controls.append(s1, s2, bOk, bNo, nextBtn, info);
          const ro = W.readouts(fig);
          const rs = W.readout('组合 $c_1\\vec v_1+c_2\\vec v_2$', { parent: ro, color: 'violet' });
          let fb = null;
          function upd() {
            const q = QS[qi];
            if (q.kind === 'drag') rs.set(pair(LA.add(LA.scale(q.v1, c1), LA.scale(q.v2, c2)), 1));
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            p.request();
          }
          function load(i) {
            qi = i; miss = 0; resolved = false; c1 = 0; c2 = 0;
            const q = QS[i], drag = q.kind === 'drag';
            s1.value = 0; s2.value = 0;
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题';
            p.o.grid = p.o.axes = drag;
            if (drag) p.setView(-4, 7, -4.5, 6); else p.setView(0, 1, 0, 1);
            p.o.equal = drag; p._fit();
            [s1, s2, bOk, bNo].forEach(e => { e.style.display = drag ? '' : 'none'; bOk.disabled = bNo.disabled = false; });
            ro.style.display = drag ? '' : 'none';
            nextBtn.style.display = 'none';
            upd();
          }
          function ask(i) {
            const q = QS[i], box = el('div', { class: 'span-q' });
            L.p(box, '**' + (i + 1) + '.**　' + q.q);
            if (q.kind === 'drag') { fb = el('div', { class: 'span-fb' }); box.appendChild(fb); }
            else W.quiz(box, { options: q.options, answer: q.answer, explain: q.sol, cols: 2, onResult: ok => { resolved = true; finish(ok, false); } });
            return box;
          }
          function check(saysNo) {
            const q = QS[qi];
            if (resolved || q.kind !== 'drag') return;
            const s = LA.add(LA.scale(q.v1, c1), LA.scale(q.v2, c2));
            const at = LA.norm(LA.sub(s, q.b)) < 1e-6;
            const ok = q.ans ? (!saysNo && at) : saysNo;
            if (ok) { resolved = true; finish(miss === 0, true); return; }
            miss++;
            fb.className = 'span-fb no';
            fb.innerHTML = U.md(q.ans && saysNo ? '凑得出来：这两支箭头不共线，张成整个平面。再调一调。'
              : q.ans ? '还没凑到：紫色箭头的尖端要正好落在目标上。' : '还没凑到……真的凑得到吗？看看两支箭头的方向。');
            if (miss >= 2) { resolved = true; finish(false, true); }
          }
          function finish(first, drag) {
            const q = QS[qi];
            if (first) score++;
            if (drag) {
              [bOk, bNo].forEach(b => { b.disabled = true; });
              if (q.ans) { c1 = q.ans[0]; c2 = q.ans[1]; s1.value = c1; s2.value = c2; }
              fb.className = 'span-fb ' + (first ? 'ok' : 'no');
              fb.textContent = first ? '✓ 第一次就对了' : '看看答案';
            }
            upd();
            const els = [];
            if (drag) els.push(W.callout(null, { kind: first ? 'good' : 'think', title: first ? '答对了' : '解答', text: q.sol }));
            if (qi < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            if (els.length) more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, [ask(i)]); }
          function result() {
            const stars = score >= 6 ? 3 : score === 5 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '凑法、张成、基，都已经看得很清楚了。' : '共线与否，决定了凑不凑得出——再做一遍试试。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 14 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：用几列凑出一列',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '屏幕上的上千万种颜色，来自三个数：红、绿、蓝三种光，各自伸缩，再相加。这一章给这个动作起了名字，又追问它能走多远。',
              '几个向量各自伸缩再相加，叫**线性组合**；所有组合的全体，是它们**张成**的空间——一条线、一个平面，或整个空间。',
              '有一个能被其余的凑出来，它就是多余的；一个也不多余，叫**线性无关**。线性无关、又张成整个空间，就是一组**基**；基里有几个向量，空间就是几维。',
              '对终极问题，这一章换来一个新的看法：**解方程组，就是问右边那一列，能不能由左边几列凑出来**；凑法，就是解。',
            ],
            extra(text) { gpsColumns(text); },
            notes: [
              '**线性组合** $\\cx{c_1}\\vec v_1+\\cx{c_2}\\vec v_2$：先伸缩、再首尾相接。把向量写成列，它就是一个方程组。',
              '**张成**：所有组合的全体。平面里两个不共线的向量张成整个平面；共线时只张成一条直线。三维里两个不共线的向量张成一个平面。',
              '**子空间**：非空、对加法与数乘封闭（于是含 $\\vec 0$）。张成都是子空间；不过原点的直线、第一象限、两条直线的并都不是。附卷里的多项式、函数、幻方，用的是同样两条封闭性。',
              '**线性无关**：只有系数全为 0 时组合才等于零向量；否则至少有一个向量是多余的（图上是一条回到原点的闭合路线）。',
              '**基与维数**：线性无关 + 张成；坐标唯一。平面 2 维，空间 3 维，GPS 的未知数 $(x,y,z,b)$ 是 4 维。',
              '**$\\mathbb R^n$ 的基**：多于 $n$ 个向量必相关（齐次方程组未知数多于方程必有非零解）；$n$ 个向量无关 ⇔ 张成 ⇔ 是基；每加一个向量，张成的维数至多加 1。',
              '**高维的反直觉**：单位球只占外切立方体的 $V_n/2^n$（十维约 0.25%），体积挤在角落和表皮里；随机两个方向的夹角集中在 90° 附近（$\\cos\\theta\\approx\\pm1/\\sqrt n$）；平行坐标把 $\\mathbb R^6$ 的点画成折线。',
              '鸡兔同笼：鸡 $(1,2)$、兔 $(1,4)$ 凑出 $(35,94)$；配平化学方程式：四个原子向量在三维里必定线性相关。',
              '颜色是三维的：三种视锥、三种光；少一种视锥，颜色空间塌成二维。声音的泛音是一组无穷多个向量的基。',
            ],
            next: '下一章：网格变形。把"用几列凑出一列"看成一个动作：输入一组系数，输出一个向量——它让整张网格变形，这个动作就是**矩阵**。',
          });
        },
      },
    ],
  });

  /**
   * 里程碑里的一张图：终章 4×4 方程组的"列的图像"——四列凑出右边一列（数据来自 LA.GPS）。
   * 按"代入答案"，把真正的位置与钟差代进去，验证左右相等。
   */
  function gpsColumns(text) {
    const Lg = LA.GPS.linear();
    const A = Lg.A, y = Lg.y, sol = [...LA.GPS.X, LA.GPS.b];
    const col = j => A.map(r => r[j]);
    const MAC = ['\\ci', '\\cj', '\\ck', '\\cm'], NAME = ['x', 'y', 'z', 'b'];
    const F = W.figure(text, { title: '终章的方程组：四列凑出一列' });
    const box = el('div', { class: 'span-gps' });
    const chk = el('div', { class: 'span-gps-check' });
    F.body.append(box, chk);
    const tex = NAME.map((n, j) => (j ? '+' : '') + '\\cx{' + n + '}' + texV(col(j), MAC[j], 1)).join('') + '=' + texV(y, '\\cb', 1);
    box.innerHTML = U.tex(tex, true);
    let shown = false;
    const b = W.btn('代入答案', () => {
      shown = !shown;
      b.setLabel(shown ? '收起' : '代入答案');
      if (!shown) { chk.innerHTML = ''; return; }
      const lhs = LA.mv(A, sol), err = Math.max(...lhs.map((v, i) => Math.abs(v - y[i])));
      chk.innerHTML = U.md('代入 $\\cx{x}=' + tx(sol[0], 3) + '$，$\\cx{y}=' + tx(sol[1], 3) + '$，$\\cx{z}=' + tx(sol[2], 3) + '$，$\\cx{b}=' + tx(sol[3], 3) + '$（千公里）：四列加起来是 $(' + lhs.map(v => tx(v, 2)).join(',\\ ') + ')$，与右边一列相差不到 $' + (err < 1e-6 ? '10^{-6}' : tx(err, 6)) + '$。这一组系数，就是北京的位置和 0.6 毫秒的钟差。');
    }, { small: true, icon: 'eye' });
    F.controls.append(b);
    F.setCaption('取一位小数，单位千公里。$\\cx{x},\\cx{y},\\cx{z}$ 是手机的地心坐标，$\\cx{b}$ 是钟差乘光速。这些列是怎么来的，终章再讲。');
    return F;
  }
})();
