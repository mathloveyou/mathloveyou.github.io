/* =========================================================
   《纵横》卷一 · 第四章 一个接一个 —— 矩阵乘法
   幕：
   1 魔方的次序（叙事）
   2 接连做两个变换（讲解）                 → 卡：矩阵乘法
   3 行乘列（讲解）
   4 次序不能换（讲解）                     → 卡：次序要紧
   ＋ 长镜头「先转再剪」插在第 4 幕之后（js/v1/films/f4-compose.js）
   6 rules    矩阵运算的规则（讲解，两节：一般形状与运算量；运算律与 AB=O）   → 卡：a4-dims
   7 block    分块矩阵（讲解，两节：分块乘法；例题、分块对角 / 上三角 / 转置）  → 卡：a4-block
   8 旋转矩阵与三维旋转（讲解，两节）       → 卡：旋转矩阵、换到你脚下
   9 rotate4d 在四维里转（高观点：分块对角的双旋转、四维立方体）       → 卡：a4-rot4
  10 机械臂的指尖在哪（应用 · 机器人学）
  11 透镜组的光线矩阵（应用 · 光学）
  12 朋友的朋友（应用 · 社会学）
  13 两面镜子（趣题）
  14 平移也能写成矩阵（高观点，两节）
  15 乘法练习（挑战，7 题，3 星）
  16 里程碑：换到你脚下（收获）
   色彩：绿 î / 第一列 / 东 · 朱 ĵ / 第二列 / 北 · 蓝 变换后的格线 / 第三列 / 天
        · 金 输入向量 x、关节角、入射光、原来的图形 · 紫 输出、变换后的图形、指尖、出射光
   长镜头用到的小工具挂在 Book.byId('compose').kit 上。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const PI = Math.PI, D2R = PI / 180;
  const I2 = [[1, 0], [0, 1]];
  const SH = k => [[1, k], [0, 1]];
  const f2 = v => LA.fmt(v, 2);
  const pt = v => '(' + LA.fmt(v[0], 2) + ', ' + LA.fmt(v[1], 2) + ')';
  const degs = v => LA.fmt(v, 1) + '°';
  /** 矩阵的 TeX 源码（各列按 î ĵ k̂ 上色，两位小数） */
  const tm = (M, o) => LA.texMat(M, Object.assign({ color: true, dec: 2 }, o || {}));
  const TM = (M, o) => U.tex(tm(M, o));
  /** 角度规范到 (−180°, 180°] */
  const wrap180 = a => { a = ((a + 180) % 360 + 360) % 360 - 180; return a === -180 ? 180 : a; };

  Book.card({ id: 'a4-mul', chapter: 'compose', name: '矩阵乘法', formula: 'AB=\\big[\\,A\\vec b_1\\;\\;A\\vec b_2\\,\\big]', desc: '先做 $B$、再做 $A$，从右往左读：$(AB)\\vec x=A(B\\vec x)$。乘积的每一列，是 $A$ 作用在 $B$ 的那一列上；算起来是"行乘列"。' });
  Book.card({ id: 'a4-order', chapter: 'compose', name: '次序要紧', formula: 'AB\\ne BA', desc: '矩阵乘法一般不能交换次序，但结合律成立：$(AB)C=A(BC)$。绕原点的两个旋转、两个沿坐标轴的伸缩，恰好可以交换。' });
  Book.card({ id: 'a4-rot', chapter: 'compose', name: '旋转矩阵', formula: 'R_\\theta=\\begin{bmatrix}\\cos\\theta&-\\sin\\theta\\\\\\sin\\theta&\\cos\\theta\\end{bmatrix}', desc: 'î 转到 $(\\cos\\theta,\\sin\\theta)$，ĵ 转到 $(-\\sin\\theta,\\cos\\theta)$。$R_\\alpha R_\\beta=R_{\\alpha+\\beta}$，展开就是两角和公式。' });
  Book.card({ id: 'a4-enu', chapter: 'compose', name: '换到你脚下', formula: 'R=R_x(\\varphi-90^\\circ)\\,R_z(-90^\\circ-\\lambda)', desc: '先绕地轴转经度，再绕东西轴转纬度。两个旋转的乘积 $R$，三行就是纬度 $\\varphi$、经度 $\\lambda$ 处的东、北、天。' });

  Book.card({ id: 'a4-dims', chapter: 'compose', name: '矩阵乘法的形状', formula: '(AB)_{ij}=\\sum_{k=1}^{n}a_{ik}b_{kj}', desc: '$A$ 是 $m\\times n$、$B$ 是 $n\\times p$ 才能相乘（内侧相等），$AB$ 是 $m\\times p$，要做 $mnp$ 次乘法。结合律、分配律成立；交换律和"消去律"不成立。' });
  Book.card({ id: 'a4-block', chapter: 'compose', name: '分块乘法', formula: '\\begin{bmatrix}A&B\\\\C&D\\end{bmatrix}\\begin{bmatrix}E&F\\\\G&H\\end{bmatrix}=\\begin{bmatrix}AE+BG&AF+BH\\\\CE+DG&CF+DH\\end{bmatrix}', desc: '划分相容时，块像数一样按"行乘列"相乘，只是块之间的次序不能换。分块对角矩阵让几组变量各变各的。' });
  Book.card({ id: 'a4-rot4', chapter: 'compose', name: '四维的双旋转', formula: 'R(\\alpha,\\beta)=\\begin{bmatrix}R_\\alpha&O\\\\O&R_\\beta\\end{bmatrix}', desc: '在 $xy$ 平面里转 $\\alpha$、同时在 $zw$ 平面里转 $\\beta$：一个分块对角矩阵。两个角都不为 0 时，除原点外没有一点不动——三维里没有这样的旋转。' });

  /* 本章额外的几条样式（只用 style.css 里已有的变量） */
  if (!document.getElementById('css-z1-compose')) {
    document.head.appendChild(el('style', { id: 'css-z1-compose', text: [
      '.z1c-eq { padding: 8px 14px 9px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 14px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.z1c-eq .katex { font-size: 1em; }',
      '.z1c-eq .z1c-nm { display: block; margin-bottom: 1px; font: 500 11.5px/1.5 var(--sans); letter-spacing: .06em; color: var(--muted); }',
      '.z1c-ro .r-value .katex { font-size: .82em; }',
      '.z1c-mm { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 12px 12px 2px; font: 500 17px/1 var(--mono); color: var(--ink-2); flex-wrap: wrap; }',
      '.z1c-mat { position: relative; display: grid; grid-template-columns: repeat(2, auto); gap: 2px 4px; padding: 3px 9px; }',
      '.z1c-mat::before, .z1c-mat::after { content: ""; position: absolute; top: 0; bottom: 0; width: 6px; border: 1.5px solid var(--ink-2); }',
      '.z1c-mat::before { left: 0; border-right: 0; }',
      '.z1c-mat::after { right: 0; border-left: 0; }',
      '.z1c-cell { min-width: 2.1em; padding: 6px 4px; text-align: center; border-radius: 6px; transition: background .2s, box-shadow .2s; }',
      '.z1c-cell.pick { cursor: pointer; }',
      '.z1c-cell.pick:hover { background: color-mix(in srgb, var(--ink) 9%, transparent); }',
      '.z1c-cell.hl { background: color-mix(in srgb, var(--gold) 20%, transparent); }',
      '.z1c-cell.on { background: color-mix(in srgb, var(--violet) 26%, transparent); box-shadow: inset 0 0 0 1px var(--violet); }',
      '.z1c-op { color: var(--muted); font-size: 15px; }',
      '.z1c-sum { padding: 2px 14px 10px; text-align: center; font: 400 13.5px/1.7 var(--sans); color: var(--ink-2); }',
      '.z1c-sum .katex { font-size: 1.05em; }',
      '.z1c-q .num-input { margin: .2em 0 .4em; }',
      '.z1c-q4 .quiz-opts .katex { font-size: .92em; }',
    ].join('\n') }));
  }

  /* =========================================================
     二维小工具
     ========================================================= */
  /** 2×2 矩阵作用在点 v 上，再平移到 at */
  const ap = (M, v, at) => [(at ? at[0] : 0) + M[0][0] * v[0] + M[0][1] * v[1], (at ? at[1] : 0) + M[1][0] * v[0] + M[1][1] * v[1]];
  /** 变换后的整数格线（原点可以放在 at）；o: { range, color, alpha, width, axes, at } */
  function gridAt(p, M, o = {}) {
    const c = C(), at = o.at || [0, 0], R = o.range || 7;
    const col = o.color || c.blue, al = o.alpha != null ? o.alpha : 0.42, w = o.width || 1;
    for (let k = -R; k <= R; k++) {
      const axis = k === 0 && o.axes !== false;
      const oo = { color: axis ? c.ink2 : col, width: axis ? w * 1.5 : w, alpha: axis ? Math.min(1, al * 1.6) : al, glow: false };
      const a1 = ap(M, [k, -R], at), a2 = ap(M, [k, R], at), b1 = ap(M, [-R, k], at), b2 = ap(M, [R, k], at);
      p.seg(a1[0], a1[1], a2[0], a2[1], oo);
      p.seg(b1[0], b1[1], b2[0], b2[1], oo);
    }
  }
  /** î、ĵ 的像（M 的两列），从 at 出发 */
  function basisAt(p, M, o = {}) {
    const c = C(), at = o.at || [0, 0], w = o.width || 3, al = o.alpha != null ? o.alpha : 1;
    p.vec(at[0], at[1], M[0][0], M[1][0], { color: c.green, width: w, alpha: al });
    p.vec(at[0], at[1], M[0][1], M[1][1], { color: c.accent, width: w, alpha: al });
    if (o.labels !== false) {
      p.label('î', at[0] + M[0][0], at[1] + M[1][0], { dx: 8, dy: -9, size: 15, color: c.green, bg: true, alpha: al });
      p.label('ĵ', at[0] + M[0][1], at[1] + M[1][1], { dx: 8, dy: -9, size: 15, color: c.accent, bg: true, alpha: al });
    }
  }
  /** 一个字母 F（不对称，转了、翻了一眼就看得出）；o: { at, off, scale, color, fill, dash, alpha, width } */
  const FPTS = [[0, 0], [0.3, 0], [0.3, 0.6], [0.78, 0.6], [0.78, 0.88], [0.3, 0.88], [0.3, 1.18], [0.98, 1.18], [0.98, 1.46], [0, 1.46]];
  function fShape(p, M, o = {}) {
    const at = o.at || [0, 0], off = o.off || [0.32, 0.2], s = o.scale || 1, col = o.color || 'violet';
    const pts = FPTS.map(q => ap(M, [q[0] * s + off[0], q[1] * s + off[1]], at));
    const al = o.alpha != null ? o.alpha : 1;
    p.poly(pts, { fill: o.fill === false ? null : Theme.a(col, 0.26), fillAlpha: al, color: Theme.c[col] || col, width: o.width || 1.4, alpha: al, dash: o.dash, glow: false });
  }
  /** 只在竖条 [x0, x1] 里画（两张网格并排时用） */
  function clipX(p, x0, x1, fn) {
    p.px(cx => { const X0 = p.X(x0), X1 = p.X(x1); cx.beginPath(); cx.rect(X0, 0, X1 - X0, p.H); cx.clip(); fn(); });
  }
  /** 几个常用的变换：M 是矩阵，path(t) 是从 I 到 M 的动画路径（旋转按角度转，其余线性渐变） */
  const rotT = d => ({ M: LA.rot2(d * D2R), path: t => LA.rot2(d * D2R * t) });
  const TF = {
    r90: Object.assign({ name: '旋转 90°' }, rotT(90)),
    r30: Object.assign({ name: '旋转 30°' }, rotT(30)),
    r60: Object.assign({ name: '旋转 60°' }, rotT(60)),
    sh: { name: '剪切', M: SH(1), path: t => SH(t) },
    st: { name: '伸缩', M: [[1.5, 0], [0, 0.6]] },
    sx: { name: '横向拉长', M: [[1.6, 0], [0, 1]] },
    sy: { name: '纵向压扁', M: [[1, 0], [0, 0.55]] },
    fl: { name: '左右翻转', M: [[-1, 0], [0, 1]] },
  };
  const pathOf = T => T.path || (t => LA.lerpM(I2, T.M, t));
  /** 先做 first、再做 then；u ∈ [0, 2]：前一半做 first，后一半在它之上做 then */
  function twoStep(first, then, u) {
    if (u <= 1) return pathOf(first)(U.clamp(u, 0, 1));
    return LA.mul(pathOf(then)(U.clamp(u - 1, 0, 1)), first.M);
  }
  /** 两段式播放：u 从 0 走到 2，中间停一下；返回 { stop } */
  function playTwo(get, set, onEnd, per = 1.3, pause = 0.35) {
    let t = get() >= 2 ? 0 : (get() <= 1 ? get() * per : per + pause + (get() - 1) * per);
    return U.loop(dt => {
      t += dt;
      const u = t < per ? t / per : t < per + pause ? 1 : Math.min(2, 1 + (t - per - pause) / per);
      set(u);
      if (u >= 2) { onEnd && onEnd(); return false; }
    });
  }

  /* =========================================================
     三维：转动的地球、地心坐标与东北天
     ========================================================= */
  /** R_z 的转角（度）：−(90° + 经度)，规范到 (−180°, 180°]，动画走近路 */
  const lonAng = lon => wrap180(-90 - lon);
  /** R_x 的转角（度）：纬度 − 90° */
  const latAng = lat => lat - 90;
  /** 地心坐标 → 东北天：R = R_x(φ − 90°) R_z(−90° − λ) */
  const enuR = (lat, lon) => LA.mul(LA.rotX(latAng(lat) * D2R), LA.rotZ(lonAng(lon) * D2R));
  /** 两步转动走到一半：k1 ∈ [0,1] 是第一步（绕地轴），k2 ∈ [0,1] 是第二步（绕 x 轴） */
  const enuPart = (lat, lon, k1, k2) => LA.mul(LA.rotX(latAng(lat) * D2R * k2), LA.rotZ(lonAng(lon) * D2R * k1));
  /** 让经度 lon 正对观者的相机偏航角 */
  const faceYaw = lon => Math.atan2(-Math.cos(lon * D2R), -Math.sin(lon * D2R));
  /**
   * 转动后的地球（整个地球乘上 M）、固定不动的地心坐标轴，以及某地的东、北、天三支箭头。
   * o: { lat, lon, R, L（箭头长）, axes（坐标轴透明度，0 不画）, target（球顶"目标"虚线箭头的透明度）, name, labels }
   */
  function globeDraw(p, cam, M, o) {
    const c = C(), Rg = o.R || 1, L = o.L || 0.42;
    const camM = { o: cam.o, P: (x, y, z) => { const v = LA.mv(M, [x, y, z]); return cam.P(v[0], v[1], v[2]); } };
    const axA = o.axes != null ? o.axes : 0.55;
    if (axA > 0) LA.axes3(p, cam, { len: Rg * 1.6, alpha: axA });
    LA.globe(p, camM, Rg, { lat: 6, lon: 12, alpha: 0.3 });
    // 地轴（随地球转动）与北极
    LA.line3(p, camM, [[0, 0, -Rg * 1.22], [0, 0, Rg * 1.22]], { color: c.ink2, width: 1, alpha: 0.35, dash: [3, 4], glow: false });
    const np = camM.P(0, 0, Rg * 1.22);
    p.labelPx('北极', np[0] + 6, np[1] - 2, { size: 11, color: c.muted, alpha: 0.9 });
    // 球顶的"目标"：x、y、z 三个方向
    if (o.target > 0) {
      [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((e, i) => LA.line3(p, cam, [[0, 0, Rg], LA.add([0, 0, Rg], LA.scale(e, L * 1.08))],
        { color: [c.green, c.accent, c.blue][i], width: 1.4, dash: [4, 4], alpha: 0.85 * o.target, glow: false }));
    }
    const X = LA.ecef(o.lat, o.lon, Rg), B = LA.enuBasis(o.lat, o.lon);
    const front = camM.P(X[0], X[1], X[2])[2] >= camM.P(0, 0, 0)[2] - 1e-9;
    const al = front ? 1 : 0.42;
    [[B.E, c.green, '东'], [B.N, c.accent, '北'], [B.U, c.blue, '天']].forEach(([v, col, lab]) =>
      LA.arrow3(p, camM, X, LA.add(X, LA.scale(v, L)), { color: col, width: 2.6, head: 9, alpha: al, label: o.labels === false ? null : lab, labelOpts: { size: 12.5, alpha: al } }));
    LA.dot3(p, camM, X[0], X[1], X[2], { color: c.gold, r: 4.5, alpha: al });
    if (o.name) {
      const q = camM.P(X[0], X[1], X[2]);
      p.labelPx(o.name, q[0] - 10, q[1] + 14, { align: 'right', size: 12.5, color: c.gold, alpha: al, bg: true });
    }
    return { front };
  }

  /* =========================================================
     魔方：54 张贴纸，每拧一下是一层小块乘一个旋转矩阵
     约定（同 LA）：x 向右、y 向纸里、z 向上；R 面 x=+1，F 面 y=−1，U 面 z=+1
     ========================================================= */
  const CUBE_COL = { U: '#ece7da', D: '#efc53c', F: '#3fa55c', B: '#3c70d4', R: '#d4432f', L: '#f08a2c' };
  function cubeNew() {
    const S = [];
    [[[1, 0, 0], 'R'], [[-1, 0, 0], 'L'], [[0, -1, 0], 'F'], [[0, 1, 0], 'B'], [[0, 0, 1], 'U'], [[0, 0, -1], 'D']].forEach(([n, col]) => {
      const ax = n.findIndex(v => v !== 0), oth = [0, 1, 2].filter(i => i !== ax);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const pos = [0, 0, 0]; pos[ax] = n[ax]; pos[oth[0]] = a; pos[oth[1]] = b;
        const t1 = [0, 0, 0], t2 = [0, 0, 0]; t1[oth[0]] = 1; t2[oth[1]] = 1;
        S.push({ pos, n: n.slice(), t1, t2, col });
      }
    });
    return S;
  }
  /** 魔方记号：R 右面、L 左面、U 上面，各自顺时针（从那一面的外面看）拧 90° */
  const CMOVE = { R: { ax: 0, layer: 1, ang: -PI / 2 }, L: { ax: 0, layer: -1, ang: PI / 2 }, U: { ax: 2, layer: 1, ang: -PI / 2 } };
  const rotAx = (ax, t) => (ax === 0 ? LA.rotX(t) : ax === 1 ? LA.rotY(t) : LA.rotZ(t));
  /** 拧到一半（k ∈ [0, 1]）；k = 1 时坐标取整 */
  function cubeTurn(S, m, k) {
    const M = rotAx(m.ax, m.ang * k), done = k >= 1;
    const f = v => { const w = LA.mv(M, v); return done ? w.map(Math.round) : w; };
    return S.map(s => (Math.round(s.pos[m.ax]) !== m.layer ? s : { pos: f(s.pos), n: f(s.n), t1: f(s.t1), t2: f(s.t2), col: s.col }));
  }
  function cubeDraw(p, cam, S) {
    const d0 = cam.P(0, 0, 0)[2], list = [];
    S.forEach(s => {
      if (cam.P(s.n[0], s.n[1], s.n[2])[2] - d0 <= 0.01) return;      // 背对观者的贴纸不画
      const q = LA.add(s.pos, LA.scale(s.n, 0.5));
      list.push({ s, q, d: cam.P(q[0], q[1], q[2])[2] });
    });
    list.sort((a, b) => a.d - b.d);
    const sq = (s, q, r) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => LA.add(q, LA.add(LA.scale(s.t1, a * r), LA.scale(s.t2, b * r))));
    list.forEach(({ s, q }) => {
      LA.poly3(p, cam, sq(s, q, 0.5), { fill: '#101216', fillAlpha: 1, color: '#101216', width: 1 });
      LA.poly3(p, cam, sq(s, q, 0.43), { fill: CUBE_COL[s.col], fillAlpha: 0.94 });
    });
  }
  /** 两个魔方有几张贴纸位置相同、颜色也相同 */
  function cubeMatch(S1, S2) {
    const key = s => LA.add(s.pos, LA.scale(s.n, 0.5)).map(v => Math.round(v * 2)).join(',');
    const m = new Map();
    S1.forEach(s => m.set(key(s), s.col));
    return S2.reduce((n, s) => n + (m.get(key(s)) === s.col ? 1 : 0), 0);
  }

  /* =========================================================
     其余几幕的小工具
     ========================================================= */
  /** 关于倾角 t 的直线反射 */
  const Fl = t => [[Math.cos(2 * t), Math.sin(2 * t)], [Math.sin(2 * t), -Math.cos(2 * t)]];
  /** 齐次坐标：3×3 旋转、平移 */
  const R3 = t => [[Math.cos(t), -Math.sin(t), 0], [Math.sin(t), Math.cos(t), 0], [0, 0, 1]];
  const T3 = v => [[1, 0, v[0]], [0, 1, v[1]], [0, 0, 1]];
  const ap3 = (M, q) => { const r = LA.mv(M, [q[0], q[1], 1]); return [r[0], r[1]]; };
  /** 带括号的整数（行乘列的算式里用） */
  const par = v => (v < 0 ? '(' + v + ')' : String(v));
  /** 像素矩形两侧的方括号 */
  function bracketsPx(p, x, y, w, h, o = {}) {
    const c = C(), t = U.clamp(h * 0.08, 4, 9);
    p.px(g => {
      g.strokeStyle = o.color || c.ink2; g.globalAlpha = (o.alpha != null ? o.alpha : 0.9) * p.ga; g.lineWidth = o.width || 1.6; g.lineJoin = 'miter'; g.lineCap = 'butt';
      g.beginPath();
      g.moveTo(x + t, y); g.lineTo(x, y); g.lineTo(x, y + h); g.lineTo(x + t, y + h);
      g.moveTo(x + w - t, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h); g.lineTo(x + w - t, y + h);
      g.stroke();
    });
  }
  /** 像素坐标里的圆角框：o { fill, stroke, width, alpha, dash, glow } */
  function boxPx(p, x, y, w, h, r, o = {}) {
    p.px(g => {
      const a = (o.alpha != null ? o.alpha : 1) * p.ga;
      if (o.fill) { p._rr(x, y, w, h, r); g.globalAlpha = a; g.fillStyle = o.fill; g.fill(); }
      if (o.stroke) {
        if (o.glow) { p._rr(x, y, w, h, r); g.globalAlpha = a * 0.16; g.strokeStyle = o.stroke; g.lineWidth = (o.width || 1.6) + 5; g.stroke(); }
        p._rr(x, y, w, h, r); g.globalAlpha = a; g.strokeStyle = o.stroke; g.lineWidth = o.width || 1.6; g.setLineDash(o.dash || []); g.stroke();
      }
    });
  }
  /** 像素坐标里的直线 */
  function linePx(p, x1, y1, x2, y2, o = {}) {
    p.px(g => { g.strokeStyle = o.color || C().ink2; g.globalAlpha = (o.alpha != null ? o.alpha : 1) * p.ga; g.lineWidth = o.width || 1.5; g.setLineDash(o.dash || []); g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); });
  }
  /** 子矩阵：第 r0..r1−1 行、第 c0..c1−1 列 */
  const subM = (M, r0, r1, c0, c1) => M.slice(r0, r1).map(r => r.slice(c0, c1));
  /** 一个图框里画布下方的一行公式 */
  function eqLine(F) { const d = el('div', { class: 'z1c-eq' }); F.el.insertBefore(d, F.controls); let last = null; d.set = h => { if (h !== last) { last = h; d.innerHTML = h; } }; return d; }

  /** 小网络的邻接矩阵 */
  function adjacency(n, edges) {
    const A = Array.from({ length: n }, () => new Array(n).fill(0));
    edges.forEach(([a, b]) => { A[a][b] = 1; A[b][a] = 1; });
    return A;
  }

  const CH = Book.chapter({
    id: 'compose',
    title: '一个接一个',
    subtitle: '矩阵乘法',
    blurb: '先做一个变换，再做一个：两个矩阵相乘。',
    question: '先转身再迈步，和先迈步再转身，走到的地方一样吗？**两个变换接连做，合起来是什么？**',
    outro: '矩阵相乘就是变换接连做，次序不能随便交换。两个旋转相乘，就能把地心坐标换成你脚下的东、北、天。',
    scenes: [
      /* ================= 1 叙事：魔方的次序 ================= */
      {
        id: 'rubik', kind: 'story', title: '魔方的次序',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1974 年，匈牙利布达佩斯的一位建筑与设计教师鲁比克（Ernő Rubik）做出了第一个魔方的原型：27 个小块拼成一个立方体，每一面的九块都能整层转动。',
            '它一共有 43 252 003 274 489 856 000 种状态，约 $4.3\\times10^{19}$。这么多花样，全是由几个最简单的动作——"把某一面拧 90°"——一个接一个拼出来的。',
            '玩家用字母记这些动作：$R$ 是把右面顺时针拧 90°，$U$ 是把上面顺时针拧 90°。右图两个魔方从同一个状态出发：左边先 $R$ 再 $U$，右边先 $U$ 再 $R$。按"拧两下"看看。',
            '两下拧完，两个魔方不一样了——同样两个动作，**次序一换，结果就变了**。换成"$R$ 与 $L$"（右面与左面）再试：这一对谁先谁后都一样，因为它们动的是互不相干的两层。',
            '每拧一下，都是把一层小块绕一根轴转 90°：一个旋转。这一章的主角就是这种"接连做"——两个变换一个接一个，合起来是什么？什么时候次序要紧？',
            '手机定位的最后一步也是它：把卫星的坐标换到你脚下的东、北、天，要接连做两个旋转。',
          ]);

          const PAIRS = { ru: { label: '$R$ 与 $U$', a: 'R', b: 'U' }, rl: { label: '$R$ 与 $L$', a: 'R', b: 'L' } };
          let key = 'ru', u = 0, anim = null;
          const view = { yaw: -0.62, pitch: 0.5 };
          const S0 = cubeNew();
          let cache = null;
          function states() {
            if (cache && cache.key === key) return cache;
            const P = PAIRS[key], m1 = CMOVE[P.a], m2 = CMOVE[P.b];
            const L1 = cubeTurn(S0, m1, 1), R1 = cubeTurn(S0, m2, 1);
            cache = { key, m1, m2, L1, R1, L2: cubeTurn(L1, m2, 1), R2: cubeTurn(R1, m1, 1) };
            return cache;
          }
          /** side 0：先 a 再 b；side 1：先 b 再 a */
          function at(side, uu) {
            const s = states();
            const first = side ? s.m2 : s.m1, second = side ? s.m1 : s.m2;
            if (uu <= 1) return cubeTurn(S0, first, U.sine(uu));
            return cubeTurn(side ? s.R1 : s.L1, second, U.sine(uu - 1));
          }
          const F = W.figure(fig, { title: '同样两下，次序相反' });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 330, grid: false, axes: false,
            draw(p) {
              const c = C(), sc = Math.min(p.W / 2, p.H) / 6.3;
              const camA = LA.cam({ yaw: view.yaw, pitch: view.pitch, scale: sc, cx: p.W * 0.26, cy: p.H * 0.56 });
              const camB = LA.cam({ yaw: view.yaw, pitch: view.pitch, scale: sc, cx: p.W * 0.74, cy: p.H * 0.56 });
              cubeDraw(p, camA, at(0, u));
              cubeDraw(p, camB, at(1, u));
              const P = PAIRS[key];
              const step = (x, a, b) => {
                const k1 = u > 0 ? 1 : 0.45, k2 = u > 1 ? 1 : 0.45;
                p.labelPx('先 ' + a, x - 6, 22, { align: 'right', size: 13.5, weight: '600', color: c.ink, alpha: k1 });
                p.labelPx('再 ' + b, x + 6, 22, { align: 'left', size: 13.5, weight: '600', color: c.ink, alpha: k2 });
              };
              step(p.W * 0.26, P.a, P.b);
              step(p.W * 0.74, P.b, P.a);
              p.seg(p.ix(p.W / 2), p.iy(40), p.ix(p.W / 2), p.iy(p.H - 18), { color: c.rule, width: 1, glow: false });
            },
          });
          LA.orbit(p, view, { minPitch: -0.6, maxPitch: 1.3 });
          const play = W.playBtn(on => {
            if (on) {
              anim = playTwo(() => u, v => { u = v; upd(); }, () => { play.playing = false; anim = null; }, 1.1, 0.35);
            } else stop();
          }, { small: true, label: '拧两下' });
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          const seg = W.seg(Object.keys(PAIRS).map(k => ({ label: PAIRS[k].label, value: k })), {
            value: key, onChange: v => { stop(); key = v; u = 0; upd(); },
          });
          F.controls.append(seg, play);
          F.setCaption('拖动画面可以转动视角，看看背后几面。');
          const ro = W.readouts(fig);
          const rs = W.readout('已经拧了', { parent: ro });
          const rm = W.readout('两个魔方相同的贴纸', { parent: ro, color: 'violet' });
          function upd() {
            rs.set(u <= 0 ? '0 下' : u < 1 ? '第 1 下…' : u < 2 ? (u === 1 ? '1 下' : '第 2 下…') : '2 下');
            const s = states();
            rm.set(u >= 2 ? cubeMatch(s.L2, s.R2) + ' / 54' : u >= 1 ? cubeMatch(s.L1, s.R1) + ' / 54' : '54 / 54');
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：接连做两个变换 ================= */
      {
        id: 'compose', kind: 'lesson', title: '接连做两个变换',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '第三章里，一个矩阵就是一个变换。可实际的问题里，变换常常是**接连**做的：先转一下，再斜推一下，再拉长……每做一步都把整张网格重算一遍，太累了。**能不能把几步合成一个矩阵，一次到位？**' });
          U.paras(text, [
            '右图先做 $B$，再做 $A$。拖动"进度"或按"播放"，看网格一步一步变形；{x|金色}的 $\\vec x$ 可以拖。',
            '两步做完，格线依旧平行、等距，原点也没动——合起来**仍是一个线性变换**。第三章说过：要写出它的矩阵，只要看 {i|î}、{j|ĵ} 最后落在哪里。',
            '跟着 {i|î} 走：第一步，$B$ 把它送到 $B$ 的第一列 $\\ci{\\vec b_1}$；第二步，$A$ 再把 $\\vec b_1$ 送到 $A\\ci{\\vec b_1}$。{j|ĵ} 同理。所以合起来的矩阵，第一列是 $A\\ci{\\vec b_1}$，第二列是 $A\\cj{\\vec b_2}$。',
            '第一组例子里，$B$（转 90°）把 î 送到 $(0,1)$，$A$（剪切）再把 $(0,1)$ 送到 $(1,1)$——这就是乘积的第一列。',
          ]);
          W.keybox(text, {
            title: '矩阵乘法', tex: 'AB=A\\big[\\,\\ci{\\vec b_1}\\;\\;\\cj{\\vec b_2}\\,\\big]=\\big[\\,A\\ci{\\vec b_1}\\;\\;A\\cj{\\vec b_2}\\,\\big]',
            note: '先做 $B$、再做 $A$，写成 $AB$——**从右往左读**：离 $\\vec x$ 最近的先做，$(AB)\\cx{\\vec x}=A(B\\cx{\\vec x})$。这和复合函数 $f(g(x))$ 先算 $g$ 是一个道理。',
          });
          W.quiz(text, {
            q: '先做剪切 $S$，再做旋转 $R$。合起来的矩阵怎么写？',
            options: ['$SR$', '$RS$', '$S+R$', '$R+S$'], answer: 1, cols: 2,
            explain: '先做的写在右边，紧挨着 $\\vec x$：$R(S\\vec x)=(RS)\\vec x$。',
            wrongExplain: '是 $RS$。先做的写在右边、紧挨着 $\\vec x$：$R(S\\vec x)=(RS)\\vec x$。',
          });

          const PRE = {
            rs: { label: '转 90°，再剪切', B: TF.r90, A: TF.sh },
            ss: { label: '伸缩，再转 30°', B: TF.st, A: TF.r30 },
            fs: { label: '剪切，再翻转', B: TF.sh, A: TF.fl },
          };
          let key = 'rs', u = 0, x = [1.5, 0.5], anim = null;
          const Mnow = () => twoStep(PRE[key].B, PRE[key].A, u);
          const F = W.figure(fig, { title: '先做 $B$，再做 $A$', legend: [['green', 'î'], ['accent', 'ĵ'], ['gold', '$\\vec x$'], ['violet', '像']] });
          const p = new Plot(F.body, {
            xmin: -3.1, xmax: 3.1, ymin: -2.3, ymax: 2.55, equal: true, grid: false, axes: false, height: 320,
            draw(p) {
              const c = C(), M = Mnow(), P = PRE[key];
              gridAt(p, I2, { color: c.ink2, alpha: 0.1, range: 9, axes: false });
              gridAt(p, M, { range: 9 });
              if (u > 1) {
                basisAt(p, P.B.M, { alpha: 0.28, labels: false, width: 2 });
                const bx = LA.mv(P.B.M, x);
                p.vec(0, 0, bx[0], bx[1], { color: c.violet, width: 1.6, alpha: 0.45, dash: [4, 4] });
                p.tex('lbx', '\\cb{B\\vec x}', bx[0], bx[1], { dx: 10, dy: -8, ax: 0, size: 13, alpha: 0.6 });
              }
              fShape(p, M);
              basisAt(p, M);
              p.vec(0, 0, x[0], x[1], { color: c.gold, width: 2, alpha: 0.6 });
              const y = LA.mv(M, x);
              p.vec(0, 0, y[0], y[1], { color: c.violet, width: 2.6 });
              p.tex('lx', '\\cx{\\vec x}', x[0], x[1], { dx: 12, dy: 10, ax: 0, size: 14 });
              if (u >= 1.995) p.tex('ly', '\\cb{AB\\,\\vec x}', y[0], y[1], { dx: 10, dy: -10, ax: 0, size: 14, bg: true });
              else if (Math.abs(u - 1) < 0.005) p.tex('ly', '\\cb{B\\,\\vec x}', y[0], y[1], { dx: 10, dy: -10, ax: 0, size: 14, bg: true });
              const stage = u <= 0.001 ? '原样' : u < 1 ? '第一步：做 B（' + P.B.name + '）' : u < 1.001 ? '做完 B' : u < 1.995 ? '第二步：再做 A（' + P.A.name + '）' : '两步做完：AB';
              p.labelPx(stage, 14, 18, { size: 12.5, color: c.ink2, bg: true });
            },
          });
          p.handle({ get: () => x, set: (a, b) => { x = [U.clamp(a, -2.6, 2.6), U.clamp(b, -1.9, 2.1)]; upd(); }, color: 'gold' });
          const eq = el('div', { class: 'z1c-eq' });
          F.el.insertBefore(eq, F.controls);
          const sl = W.slider({
            label: '进度', min: 0, max: 2, step: 0.01, value: 0,
            fmt: v => (v < 0.005 ? '原样' : v < 0.995 ? '做 B' : v < 1.005 ? 'B 做完' : v < 1.995 ? '再做 A' : '做完'),
            onInput: v => { stop(); u = v; upd(); },
          });
          const play = W.playBtn(on => {
            if (on) anim = playTwo(() => u, v => { u = v; sl.value = v; upd(); }, () => { play.playing = false; anim = null; });
            else stop();
          }, { small: true });
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          const seg = W.seg(Object.keys(PRE).map(k => ({ label: PRE[k].label, value: k })), {
            value: key, onChange: v => { stop(); key = v; u = 0; sl.value = 0; upd(); },
          });
          F.controls.append(seg, sl, play);
          const ro = W.readouts(fig);
          const ri = W.readout('î 现在在', { parent: ro, color: 'green' });
          const rj = W.readout('ĵ 现在在', { parent: ro, color: 'accent' });
          const rx = W.readout('$\\vec x$ 的像', { parent: ro, color: 'violet' });
          function upd() {
            const P = PRE[key], M = Mnow(), AB = LA.mul(P.A.M, P.B.M);
            eq.innerHTML = '<span class="z1c-nm">A：' + P.A.name + '　　B：' + P.B.name + '</span>'
              + U.tex('A\\,B=' + tm(P.A.M) + tm(P.B.M) + '=' + tm(AB));
            ri.set(pt([M[0][0], M[1][0]]));
            rj.set(pt([M[0][1], M[1][1]]));
            rx.set(pt(LA.mv(M, x)));
            if (u >= 1.995) ctx.award('a4-mul');
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：行乘列 ================= */
      {
        id: 'rule', kind: 'lesson', title: '行乘列',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '用"列的图像"算 $AB$，得先算 $A\\vec b_1$，再算 $A\\vec b_2$，还要画图。能不能**直接从两张数表**，算出乘积里的每一个数？' });
          U.paras(text, [
            '把 $A\\vec b_j$ 拆开：它是 $A$ 的两列按 $\\vec b_j$ 的两个数配比相加，$$A\\vec b_j=\\cx{b_{1j}}\\,\\ci{\\vec a_1}+\\cx{b_{2j}}\\,\\cj{\\vec a_2}.$$',
            '盯住结果的第 $i$ 个数：它等于 $a_{i1}b_{1j}+a_{i2}b_{2j}$——**$A$ 的第 $i$ 行**与 **$B$ 的第 $j$ 列**，对应相乘再相加。',
          ]);
          W.keybox(text, {
            title: '行乘列', tex: '\\cb{(AB)_{ij}}=a_{i1}\\,\\cx{b_{1j}}+a_{i2}\\,\\cx{b_{2j}}',
            note: '$A$ 的第 $i$ 行"躺着"，$B$ 的第 $j$ 列"站着"，一对一对相乘再相加。三维时是三对，$n$ 维时是 $n$ 对。',
          });
          U.paras(text, [
            '点右边乘积里的任意一格：$A$ 亮起一行，$B$ 亮起一列；下面的小图画出同一个数的"列的图像"——紫色箭头的第 $i$ 个坐标。两种算法，得到的是同一个数。',
            '形状也要对上：$A$ 是 $m\\times n$、$B$ 是 $n\\times p$ 时，$AB$ 才有意义，是 $m\\times p$。$A$ 每行的 $n$ 个数，要和 $B$ 每列的 $n$ 个数一一配对。',
          ]);
          const q = el('div', { class: 'z1c-q' });
          W.numInput(q, {
            label: '试一试：$\\begin{bmatrix}2&1\\\\1&3\\end{bmatrix}\\begin{bmatrix}1&-1\\\\2&0\\end{bmatrix}$ 第 2 行第 1 列 $=$', answer: 7, tol: 1e-6,
            okText: '✓ ' + U.md('$1\\times1+3\\times2=7$'),
            noText: () => '✗ ' + U.md('第 2 行是 $(1,3)$，第 1 列是 $(1,2)$：$1\\times1+3\\times2$。'),
          });
          text.appendChild(q);

          let A = [[1, 2], [3, -1]], B = [[2, 1], [1, -2]], sel = [0, 0];
          const F = W.figure(fig, { title: '点乘积里的一格', legend: [['green', '$\\vec a_1$'], ['accent', '$\\vec a_2$'], ['gold', '$B$ 的一列'], ['violet', '乘积']] });
          const mm = el('div', { class: 'z1c-mm' });
          const sum = el('div', { class: 'z1c-sum' });
          F.body.append(mm, sum);
          let cA, cB, cC;
          function matEl(M, colorFn, pick) {
            const g = el('div', { class: 'z1c-mat' });
            const cells = M.map((row, i) => row.map((v, j) => {
              const d = el('div', { class: 'z1c-cell' + (pick ? ' pick' : ''), text: LA.fmt(v, 0) });
              d.style.color = colorFn(i, j);
              if (pick) d.addEventListener('click', () => { sel = [i, j]; upd(); });
              g.appendChild(d);
              return d;
            }));
            return { g, cells };
          }
          function build() {
            mm.innerHTML = '';
            cA = matEl(A, (i, j) => (j === 0 ? 'var(--green)' : 'var(--accent)'), false);
            cB = matEl(B, () => 'var(--gold)', false);
            cC = matEl(LA.mul(A, B), () => 'var(--violet)', true);
            mm.append(cA.g, el('span', { class: 'z1c-op', text: '×' }), cB.g, el('span', { class: 'z1c-op', text: '=' }), cC.g);
          }
          const pc = new Plot(F.body, {
            xmin: -4, xmax: 6, ymin: -3, ymax: 5, equal: true, height: 230, xlabel: '', ylabel: '',
            draw(p) {
              const c = C(), [i, j] = sel;
              const a1 = [A[0][0], A[1][0]], a2 = [A[0][1], A[1][1]], w1 = B[0][j], w2 = B[1][j];
              const v1 = LA.scale(a1, w1), v2 = LA.scale(a2, w2), s = LA.add(v1, v2);
              p.vec(0, 0, a1[0], a1[1], { color: c.green, width: 1.5, alpha: 0.35 });
              p.vec(0, 0, a2[0], a2[1], { color: c.accent, width: 1.5, alpha: 0.35 });
              p.vec(0, 0, v1[0], v1[1], { color: c.green, width: 2.6 });
              p.vec(v1[0], v1[1], v2[0], v2[1], { color: c.accent, width: 2.6 });
              p.vec(0, 0, s[0], s[1], { color: c.violet, width: 3 });
              if (i === 0) p.seg(s[0], s[1], s[0], 0, { color: Theme.a('violet', 0.8), width: 1.2, dash: [4, 4] });
              else p.seg(s[0], s[1], 0, s[1], { color: Theme.a('violet', 0.8), width: 1.2, dash: [4, 4] });
              p.dot(i === 0 ? s[0] : 0, i === 0 ? 0 : s[1], { color: c.violet, r: 4 });
              if (Math.hypot(v1[0], v1[1]) > 0.4) p.tex('l1', '\\cx{' + w1 + '}\\,\\ci{\\vec a_1}', v1[0] / 2, v1[1] / 2, { dx: 10, dy: 10, ax: 0, ay: 0, size: 13, bg: true });
              if (Math.hypot(v2[0], v2[1]) > 0.4) p.tex('l2', '\\cx{' + w2 + '}\\,\\cj{\\vec a_2}', v1[0] + v2[0] / 2, v1[1] + v2[1] / 2, { dx: s[0] >= 0 ? -10 : 10, dy: -8, ax: s[0] >= 0 ? 1 : 0, ay: 1, size: 13, bg: true });
              p.tex('ls', '\\cb{A\\vec b_' + (j + 1) + '}', s[0], s[1], { dx: s[0] >= 0 ? 12 : -12, dy: 2, ax: s[0] >= 0 ? 0 : 1, ay: 0.5, size: 13, bg: true });
            },
          });
          function fit() {
            const [, j] = sel;
            const a1 = [A[0][0], A[1][0]], a2 = [A[0][1], A[1][1]];
            const v1 = LA.scale(a1, B[0][j]), s = LA.mul(A, B).map(r => r[j]);
            const P = [[0, 0], a1, a2, v1, s];
            const xs = P.map(q => q[0]), ys = P.map(q => q[1]);
            let x0 = Math.min(...xs) - 1.6, x1 = Math.max(...xs) + 1.6, y0 = Math.min(...ys) - 0.9, y1 = Math.max(...ys) + 0.9;
            if (x1 - x0 < 5) { const m = (x0 + x1) / 2; x0 = m - 2.5; x1 = m + 2.5; }
            if (y1 - y0 < 4) { const m = (y0 + y1) / 2; y0 = m - 2; y1 = m + 2; }
            pc.setView(x0, x1, y0, y1);
          }
          const reroll = W.btn('换一组数', () => {
            const r = () => U.randint(-2, 3);
            do { A = [[r(), r()], [r(), r()]]; B = [[r(), r()], [r(), r()]]; } while (LA.det(A) === 0 || A.flat().every(v => v === 0) || LA.mul(A, B).flat().some(v => Math.abs(v) > 12));
            build(); upd();
          }, { small: true, icon: 'refresh' });
          F.controls.append(reroll);
          F.setCaption('下面的小图：$B$ 的第 $j$ 列给出两个配比，$A$ 的两列按配比首尾相接，紫色箭头就是乘积的第 $j$ 列。');
          function upd() {
            const [i, j] = sel, AB = LA.mul(A, B);
            cA.cells.forEach((row, r) => row.forEach(d => d.classList.toggle('hl', r === i)));
            cB.cells.forEach(row => row.forEach((d, k) => d.classList.toggle('hl', k === j)));
            cC.cells.forEach((row, r) => row.forEach((d, k) => d.classList.toggle('on', r === i && k === j)));
            sum.innerHTML = U.md('第 ' + (i + 1) + ' 行 · 第 ' + (j + 1) + ' 列：$' + (A[i][0] < 0 ? '(' : '') + '\\ci{' + A[i][0] + '}' + (A[i][0] < 0 ? ')' : '') + '\\times\\cx{' + par(B[0][j]) + '}+'
              + (A[i][1] < 0 ? '(' : '') + '\\cj{' + A[i][1] + '}' + (A[i][1] < 0 ? ')' : '') + '\\times\\cx{' + par(B[1][j]) + '}=\\cb{' + AB[i][j] + '}$');
            fit();
          }
          build(); upd();
        },
      },

      /* ================= 4 讲解：次序不能换 ================= */
      {
        id: 'order', kind: 'lesson', title: '次序不能换',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '数的乘法可以交换：$2\\times3=3\\times2$。矩阵乘法也是"乘"——先转再剪，和先剪再转，**是一回事吗？**' });
          U.paras(text, [
            '右图左右各一张网格，从同一个原样出发：左边先做 $B$ 再做 $A$，得到 $AB$；右边先做 $A$ 再做 $B$，得到 $BA$。按"播放"。',
            '旋转 90° 与剪切：两边的 {i|î}、{j|ĵ} 落在不同的地方，字母 F 也歪向不同的方向。每张图里的小虚线圈，标的是另一张图 î、ĵ 的终点。',
          ]);
          W.keybox(text, {
            title: '次序要紧', tex: 'AB\\ne BA\\qquad(\\text{一般情况})',
            note: '矩阵乘法**不满足交换律**。但它满足**结合律**：$(AB)C=A(BC)$——两边都是"先 $C$、再 $B$、再 $A$"，括号只是记账的先后。',
          });
          U.paras(text, [
            '换几组试试。转 30° 再转 60°，和反过来，都是转 90°。横向拉长、纵向压扁，谁先谁后也一样——像魔方的 $R$ 与 $L$，各管各的。',
          ]);
          W.quiz(text, {
            q: '下面哪一对，**不论具体数值**，一定可以交换次序？',
            options: ['旋转与剪切', '两个绕原点的旋转', '剪切与左右翻转', '旋转与左右翻转'], answer: 1, cols: 2,
            explain: '转角相加，与次序无关：$R_\\alpha R_\\beta=R_{\\alpha+\\beta}=R_\\beta R_\\alpha$。其余三对都有反例，如"转·翻"。',
            wrongExplain: '是"两个绕原点的旋转"：转角相加，与次序无关。其余三对都有反例，如"转·翻"。',
            onResult: () => ctx.award('a4-order'),
          });

          const PAIRS = {
            rs: { label: '转·剪', A: TF.sh, B: TF.r90 },
            rr: { label: '转·转', A: TF.r60, B: TF.r30 },
            ss: { label: '伸·伸', A: TF.sx, B: TF.sy },
            rf: { label: '转·翻', A: TF.fl, B: TF.r90 },
          };
          let key = 'rs', u = 0, anim = null;
          const seen = { yes: false, no: false };
          const OL = [-2.7, -0.15], OR = [2.7, -0.15];
          const F = W.figure(fig, { title: '$AB$ 与 $BA$', legend: [['green', 'î'], ['accent', 'ĵ'], ['violet', 'F 的像']] });
          const p = new Plot(F.body, {
            xmin: -5.4, xmax: 5.4, ymin: -2.3, ymax: 2.6, equal: true, grid: false, axes: false, height: 300,
            draw(p) {
              const c = C(), P = PAIRS[key];
              const ML = twoStep(P.B, P.A, u), MR = twoStep(P.A, P.B, u);
              const fin = u >= 1.995;
              const panel = (M, O, other) => {
                gridAt(p, I2, { at: O, color: c.ink2, alpha: 0.1, range: 7, axes: false });
                gridAt(p, M, { at: O, range: 7, alpha: 0.38 });
                fShape(p, M, { at: O });
                basisAt(p, M, { at: O });
                if (fin) {
                  p.circle(O[0] + other[0][0], O[1] + other[1][0], 0.13, { color: c.green, width: 1.4, dash: [3, 3], glow: false });
                  p.circle(O[0] + other[0][1], O[1] + other[1][1], 0.13, { color: c.accent, width: 1.4, dash: [3, 3], glow: false });
                }
              };
              const AB = LA.mul(P.A.M, P.B.M), BA = LA.mul(P.B.M, P.A.M);
              clipX(p, p.v.xmin, -0.03, () => panel(ML, OL, BA));
              clipX(p, 0.03, p.v.xmax, () => panel(MR, OR, AB));
              p.seg(0, p.v.ymin, 0, p.v.ymax, { color: c.rule, width: 1.5, glow: false });
              p.labelPx('先 B（' + P.B.name + '）再 A：AB', p.W * 0.25, 16, { align: 'center', size: 12, color: c.ink2, bg: true });
              p.labelPx('先 A（' + P.A.name + '）再 B：BA', p.W * 0.75, 16, { align: 'center', size: 12, color: c.ink2, bg: true });
            },
          });
          const play = W.playBtn(on => {
            if (on) anim = playTwo(() => u, v => { u = v; upd(); }, () => { play.playing = false; anim = null; });
            else stop();
          }, { small: true });
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          const seg = W.seg(Object.keys(PAIRS).map(k => ({ label: PAIRS[k].label, value: k })), {
            value: key, onChange: v => { stop(); key = v; u = 0; upd(); play.click(); },
          });
          F.controls.append(seg, play);
          const ro = W.readouts(fig);
          ro.classList.add('z1c-ro');
          const rAB = W.readout('$AB$（左）', { parent: ro });
          const rBA = W.readout('$BA$（右）', { parent: ro });
          const rq = W.readout('一样吗？', { parent: ro, color: 'violet' });
          function upd() {
            const P = PAIRS[key], AB = LA.mul(P.A.M, P.B.M), BA = LA.mul(P.B.M, P.A.M);
            const same = AB.every((r, i) => r.every((v, j) => Math.abs(v - BA[i][j]) < 1e-9));
            rAB.set(TM(AB)); rBA.set(TM(BA));
            rq.set(u >= 1.995 ? (same ? '一样' : '不一样') : '…');
            if (u >= 1.995) { seen[same ? 'yes' : 'no'] = true; if (seen.yes && seen.no) ctx.award('a4-order'); }
            p.request();
          }
          upd();
        },
      },

      /* ================= 5 讲解：矩阵运算的规则（两节） ================= */
      {
        id: 'rules', kind: 'lesson', title: '矩阵运算的规则',
        render(body, ctx) {
          /* ---------- 第一节：一般形状的乘法、运算量 ---------- */
          {
            const { text, fig } = L.split(body);
            W.why(text, { text: '前几幕的矩阵都是 $2\\times2$ 的。可终章要解的是 $4\\times4$ 的方程组，机械臂、图形学里是 $4\\times4$ 的矩阵连乘，数据表更是几百行、几千列。数的运算律我们用得不假思索；矩阵乘法已经丢了交换律。**一般形状的矩阵怎么乘？哪些运算律还能放心用？**' });
            W.keybox(text, {
              title: '定义：矩阵乘法',
              tex: '\\begin{gathered}A\\in\\mathbb R^{m\\times\\cx{n}},\\quad B\\in\\mathbb R^{\\cx{n}\\times p}\\\\(AB)_{ij}=\\sum_{k=1}^{\\cx{n}}a_{ik}\\,b_{kj},\\qquad AB\\in\\mathbb R^{m\\times p}\\end{gathered}',
              note: '$A$ 的列数必须等于 $B$ 的行数（**内侧相等**），乘积的形状由外侧给出。等价地，$AB$ 的第 $j$ 列是 $A\\vec b_j$——和 $2\\times2$ 时完全一样。',
            });
            W.steps(text, [
              '例：$A=\\begin{bmatrix}1&0&2\\\\-1&3&1\\end{bmatrix}\\in\\mathbb R^{2\\times3}$，$B=\\begin{bmatrix}3&1\\\\2&1\\\\1&0\\end{bmatrix}\\in\\mathbb R^{3\\times2}$。内侧都是 3，可以乘；$AB$ 是 $2\\times2$。',
              '第 1 行：$(AB)_{11}=1\\cdot3+0\\cdot2+2\\cdot1=5$，$(AB)_{12}=1\\cdot1+0\\cdot1+2\\cdot0=1$。',
              '第 2 行：$(AB)_{21}=(-1)\\cdot3+3\\cdot2+1\\cdot1=4$，$(AB)_{22}=(-1)\\cdot1+3\\cdot1+1\\cdot0=2$。',
              '所以 $AB=\\begin{bmatrix}5&1\\\\4&2\\end{bmatrix}$：4 个元素，每个 3 次乘法，共 $2\\times3\\times2=12$ 次。反过来 $BA$ 是 $3\\times3$ 的——连形状都不一样。',
            ]);
            U.paras(text, [
              '**运算量**：$AB$ 有 $mp$ 个元素，每个要 $n$ 次乘法，一共 $mnp$ 次乘法（加法 $m(n-1)p$ 次）。两个 $n$ 阶方阵相乘要 $n^3$ 次乘法，$n=1000$ 时就是十亿次。',
              '右图拖动 $A$、$B$ 右下角的手柄改形状：什么时候能乘？乘出来多大？要乘多少次？指向乘积里的一格，看它由哪一行、哪一列算出。',
            ]);

            const MAXD = 4;
            const dm = { m: 2, n: 3, n2: 3, p: 2 };
            let hov = null, frozen = null, touched = false;
            const base = p => {
              const gap = 50, padT = 34, padB = 72;
              const cs = Math.min(38, (p.W - 2 * gap - 36) / (3 * MAXD), (p.H - padT - padB) / MAXD);
              const tot = (dm.n + 2 * dm.p) * cs + 2 * gap;
              return { cs, gap, x0: (p.W - tot) / 2, yc: padT + MAXD * cs / 2 };
            };
            const lay = p => { const b = frozen || base(p); const xB = b.x0 + dm.n * b.cs + b.gap; return Object.assign({}, b, { xB, xC: xB + dm.p * b.cs + b.gap }); };
            const F = W.figure(fig, { title: '维数配对：内侧相等才能乘', legend: [['gold', '配对的一行、一列'], ['violet', '$AB$']] });
            const p = new Plot(F.body, {
              xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 330, grid: false, axes: false,
              draw(p) {
                const c = C(), { cs, gap, x0, yc, xB, xC } = lay(p), { m, n, n2 } = dm, pp = dm.p, ok = n === n2;
                const top = r => yc - r * cs / 2;
                const cell = (x, y, f) => boxPx(p, x + 2, y + 2, cs - 4, cs - 4, 4, f);
                const [hi, hj] = ok && hov ? hov : [-1, -1];
                const plain = { fill: Theme.a('ink', 0.08), stroke: Theme.a('ink2', 0.3), width: 1 };
                const gold = { fill: Theme.a('gold', 0.34), stroke: Theme.a('gold', 0.8), width: 1 };
                for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) cell(x0 + j * cs, top(m) + i * cs, i === hi ? gold : plain);
                for (let i = 0; i < n2; i++) for (let j = 0; j < pp; j++) cell(xB + j * cs, top(n2) + i * cs, j === hj ? gold : plain);
                bracketsPx(p, x0 - 6, top(m) - 5, n * cs + 12, m * cs + 10);
                bracketsPx(p, xB - 6, top(n2) - 5, pp * cs + 12, n2 * cs + 10);
                p.labelPx('×', x0 + n * cs + gap / 2, yc, { align: 'center', size: 20, color: c.muted });
                p.labelPx('=', xB + pp * cs + gap / 2, yc, { align: 'center', size: 20, color: c.muted });
                if (ok) {
                  for (let i = 0; i < m; i++) for (let j = 0; j < pp; j++) {
                    const on = i === hi && j === hj;
                    cell(xC + j * cs, top(m) + i * cs, { fill: Theme.a('violet', on ? 0.6 : 0.2), stroke: on ? c.violet : Theme.a('violet', 0.5), width: on ? 1.6 : 1, glow: on });
                  }
                  bracketsPx(p, xC - 6, top(m) - 5, pp * cs + 12, m * cs + 10, { color: c.violet, alpha: 0.8 });
                } else {
                  boxPx(p, xC, top(m), pp * cs, m * cs, 6, { stroke: c.accent, width: 1.4, dash: [5, 5], alpha: 0.7 });
                  p.labelPx('?', xC + pp * cs / 2, yc, { align: 'center', size: 22, color: c.accent });
                }
                p.texPx('nA', 'A', x0 + n * cs / 2, top(m) - 16, { size: 16 });
                p.texPx('nB', 'B', xB + pp * cs / 2, top(n2) - 16, { size: 16 });
                p.texPx('nC', ok ? '\\cb{AB}' : 'AB', xC + pp * cs / 2, top(m) - 16, { size: 16 });
                // 形状标签与内侧配对的弧
                const yl = yc + MAXD * cs / 2 + 18, inner = ok ? '\\cx' : '\\cj';
                p.texPx('sA', '\\cb{' + m + '}\\times' + inner + '{' + n + '}', x0 + n * cs / 2, yl, { size: 16 });
                p.texPx('sB', inner + '{' + n2 + '}\\times\\cb{' + pp + '}', xB + pp * cs / 2, yl, { size: 16 });
                if (ok) p.texPx('sC', '\\cb{' + m + '\\times' + pp + '}', xC + pp * cs / 2, yl, { size: 16 });
                const a1 = x0 + n * cs / 2 + 14, a2 = xB + pp * cs / 2 - 14, col = ok ? c.gold : c.accent;
                p.px(g => {
                  g.strokeStyle = col; g.globalAlpha = 0.85 * p.ga; g.lineWidth = 1.4; g.setLineDash(ok ? [] : [4, 4]);
                  g.beginPath(); g.moveTo(a1, yl + 12); g.quadraticCurveTo((a1 + a2) / 2, yl + 30, a2, yl + 12); g.stroke();
                });
                p.labelPx(ok ? '内侧相等 ✓' : '内侧不等 ✗', (a1 + a2) / 2, yl + 38, { align: 'center', size: 11.5, color: col, bg: true });
              },
            });
            const corner = (getXY, setXY) => p.handle({
              get: () => { const q = getXY(lay(p)); return [p.ix(q[0]), p.iy(q[1])]; },
              set: (x, y) => { setXY(lay(p), p.X(x), p.Y(y)); hov = null; upd(); },
              onStart: () => { frozen = base(p); },
              onEnd: () => { frozen = null; touched = true; upd(); p.request(); },
              color: 'gold',
            });
            const cl = v => U.clamp(Math.round(v), 1, MAXD);
            corner(Lr => [Lr.x0 + dm.n * Lr.cs, Lr.yc + dm.m * Lr.cs / 2], (Lr, px, py) => { dm.n = cl((px - Lr.x0) / Lr.cs); dm.m = cl(2 * (py - Lr.yc) / Lr.cs); });
            corner(Lr => [Lr.xB + dm.p * Lr.cs, Lr.yc + dm.n2 * Lr.cs / 2], (Lr, px, py) => { dm.p = cl((px - Lr.xB) / Lr.cs); dm.n2 = cl(2 * (py - Lr.yc) / Lr.cs); });
            const pick = (x, y) => {
              if (dm.n !== dm.n2) return null;
              const Lr = lay(p), px = p.X(x), py = p.Y(y);
              const j = Math.floor((px - Lr.xC) / Lr.cs), i = Math.floor((py - (Lr.yc - dm.m * Lr.cs / 2)) / Lr.cs);
              return i >= 0 && i < dm.m && j >= 0 && j < dm.p ? [i, j] : null;
            };
            p.pointer({
              down: (x, y) => { hov = pick(x, y); upd(); },
              move: (x, y) => { const q = pick(x, y); if (String(q) !== String(hov)) { hov = q; upd(); } },
            });
            const eq = eqLine(F);
            const PRE = [{ label: '2×3 · 3×2', v: [2, 3, 3, 2] }, { label: '行 · 列', v: [1, 3, 3, 1] }, { label: '列 · 行', v: [3, 1, 1, 3] }, { label: '4×4 · 4×1', v: [4, 4, 4, 1] }];
            const seg = W.seg(PRE.map((q, i) => ({ label: q.label, value: i })), { value: 0, onChange: i => { [dm.m, dm.n, dm.n2, dm.p] = PRE[i].v; hov = null; touched = true; upd(); } });
            F.controls.append(seg);
            F.setCaption('"行 · 列"乘出一个数（点积）；"列 · 行"乘出一个 $3\\times3$ 矩阵；"4×4 · 4×1"正是终章的 $A\\vec x$。');
            const ro = W.readouts(fig);
            const rA = W.readout('$A$', { parent: ro });
            const rB = W.readout('$B$', { parent: ro });
            const rC = W.readout('$AB$', { parent: ro, color: 'violet' });
            const rN = W.readout('乘法次数 $mnp$', { parent: ro, color: 'gold' });
            function upd() {
              const { m, n, n2 } = dm, pp = dm.p, ok = n === n2;
              rA.set(m + ' × ' + n); rB.set(n2 + ' × ' + pp);
              rC.set(ok ? m + ' × ' + pp : '不能乘');
              rN.set(ok ? m + '·' + n + '·' + pp + ' = ' + m * n * pp : '—');
              if (!ok) eq.set('<span class="z1c-nm">$A$ 每行有 ' + n + ' 个数，$B$ 每列有 ' + n2 + ' 个数：配不成对</span>'.replace(/\$([^$]+)\$/g, (_, t) => U.tex(t)));
              else if (hov) {
                const [i, j] = hov, terms = [];
                for (let k = 1; k <= n; k++) terms.push('a_{' + (i + 1) + k + '}b_{' + k + (j + 1) + '}');
                eq.set(U.tex('\\cb{(AB)_{' + (i + 1) + (j + 1) + '}}=' + terms.join('+')) + '<span class="z1c-nm">第 ' + (i + 1) + ' 行与第 ' + (j + 1) + ' 列配对：' + n + ' 次乘法</span>');
              } else eq.set('<span class="z1c-nm">指向乘积里的一格</span>' + U.tex('(AB)_{ij}=\\sum_{k=1}^{' + n + '}a_{ik}b_{kj}'));
              if (touched && ok) ctx.award('a4-dims');
              p.request();
            }
            upd();
          }

          /* ---------- 第二节：运算律，以及和数不一样的地方 ---------- */
          {
            const { text, fig } = L.split(body);
            W.keybox(text, {
              title: '定理：矩阵运算的规则',
              tex: '\\begin{gathered}(AB)C=A(BC),\\qquad I_mA=A=AI_n\\\\A(B+C)=AB+AC\\\\(A+B)C=AC+BC\\\\k(AB)=(kA)B=A(kB)\\end{gathered}',
              note: '结合律、单位矩阵、分配律、数乘：只要两边的运算都有定义（形状对得上）就成立，$A\\in\\mathbb R^{m\\times n}$。方阵还有**幂**：$A^k=AA\\cdots A$（$k$ 个），$A^0=I$，$A^jA^k=A^{j+k}$——都是同一个 $A$，次序无所谓。',
            });
            W.steps(text, [
              '**结合律的证明**：设 $A\\in\\mathbb R^{m\\times n}$，$B\\in\\mathbb R^{n\\times p}$，$C\\in\\mathbb R^{p\\times q}$，两边都是 $m\\times q$。比较第 $i$ 行第 $j$ 列：',
              '$$\\big((AB)C\\big)_{ij}=\\sum_{l=1}^{p}(AB)_{il}\\,c_{lj}=\\sum_{l=1}^{p}\\sum_{k=1}^{n}a_{ik}b_{kl}c_{lj},$$$$\\big(A(BC)\\big)_{ij}=\\sum_{k=1}^{n}a_{ik}(BC)_{kj}=\\sum_{k=1}^{n}\\sum_{l=1}^{p}a_{ik}b_{kl}c_{lj}.$$',
              '两边都是把全部 $np$ 个乘积 $a_{ik}b_{kl}c_{lj}$ 加起来，只是先对哪个下标求和不同，所以相等。几何上更直接：两边都是"先 $C$、再 $B$、再 $A$"。分配律同理：$\\sum_k a_{ik}(b_{kj}+c_{kj})=\\sum_k a_{ik}b_{kj}+\\sum_k a_{ik}c_{kj}$。',
            ]);
            W.qed(text);
            W.callout(text, { kind: 'think', title: '和数不一样的地方', text: [
              '一般 $AB\\ne BA$（上一幕）。',
              '$AB=O$ 推不出 $A=O$ 或 $B=O$：$$\\begin{bmatrix}1&1\\\\2&2\\end{bmatrix}\\begin{bmatrix}1&-1\\\\-1&1\\end{bmatrix}=\\begin{bmatrix}0&0\\\\0&0\\end{bmatrix}.$$甚至 $N=\\begin{bmatrix}0&1\\\\0&0\\end{bmatrix}\\ne O$，却有 $N^2=O$。',
              '所以 $AB=AC$ 也推不出 $B=C$：不能随手"约去" $A$（第七章：$A$ 可逆时才可以）。',
            ] });
            U.paras(text, ['右图看清 $AB=O$ 是怎么发生的：$B$ 把整张平面压到一条直线上，而 $A$ 恰好把这条直线压成一个点。反过来先 $A$ 再 $B$，结果就不是零。']);
            W.quiz(text, {
              q: '$A$ 是 $2\\times3$，$B$ 是 $3\\times4$，$C$ 是 $4\\times2$。下面哪个乘积**没有**定义？',
              options: ['$ABC$', '$CA$', '$BC$', '$AC$'], answer: 3, cols: 2,
              explain: '$AC$ 是"$2\\times3$ 乘 $4\\times2$"，内侧 $3\\ne4$。其余都可以：$ABC$ 是 $2\\times2$，$CA$ 是 $4\\times3$，$BC$ 是 $3\\times2$。',
            });

            const A0 = [[1, 1], [2, 2]], B0 = [[1, -1], [-1, 1]];
            const TA = { name: 'A', M: A0 }, TB = { name: 'B', M: B0 };
            const ORD = { ab: { label: '先 $B$ 再 $A$', first: TB, then: TA, P: 'AB' }, ba: { label: '先 $A$ 再 $B$', first: TA, then: TB, P: 'BA' } };
            let ok = 'ab', u = 0, anim = null;
            const F = W.figure(fig, { title: '$AB=O$，可 $A\\ne O$、$B\\ne O$', legend: [['green', 'î'], ['accent', 'ĵ'], ['violet', 'F 的像'], ['ink', '先做的那一步的输出', 'dash']] });
            const p = new Plot(F.body, {
              xmin: -3.2, xmax: 3.2, ymin: -2.4, ymax: 2.6, equal: true, grid: false, axes: false, height: 320,
              draw(p) {
                const c = C(), O = ORD[ok], M = twoStep(O.first, O.then, u);
                gridAt(p, I2, { color: c.ink2, alpha: 0.1, range: 9, axes: false });
                // 第一步的输出：B 的两列都在方向 (1, −1) 上；A 的两列都在方向 (1, 2) 上
                const d = ok === 'ab' ? [1, -1] : [1, 2], nd = Math.hypot(d[0], d[1]);
                p.seg(-6 * d[0] / nd, -6 * d[1] / nd, 6 * d[0] / nd, 6 * d[1] / nd, { color: c.ink2, width: 1.3, dash: [6, 5], alpha: u >= 0.98 ? 0.75 : 0.3 });
                gridAt(p, M, { range: 9 });
                fShape(p, M);
                basisAt(p, M);
                p.dot(0, 0, { color: c.ink, r: 3 });
                const stage = u <= 0.001 ? '原样' : u < 1 ? '第一步：做 ' + O.first.name : u < 1.001 ? O.first.name + ' 做完：平面压成一条线' : u < 1.995 ? '第二步：再做 ' + O.then.name : (ok === 'ab' ? '做完：整张平面压成原点' : '做完：压成另一条线，不是零');
                p.labelPx(stage, 14, 18, { size: 12.5, color: c.ink2, bg: true });
              },
            });
            const eq = eqLine(F);
            const sl = W.slider({ label: '进度', min: 0, max: 2, step: 0.01, value: 0, fmt: v => (v < 0.005 ? '原样' : v < 0.995 ? '第一步' : v < 1.005 ? '一步做完' : v < 1.995 ? '第二步' : '做完'), onInput: v => { stop(); u = v; upd(); } });
            const play = W.playBtn(on => { if (on) anim = playTwo(() => u, v => { u = v; sl.value = v; upd(); }, () => { play.playing = false; anim = null; }); else stop(); }, { small: true });
            function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
            const seg = W.seg(Object.keys(ORD).map(k => ({ label: ORD[k].label, value: k })), { value: ok, onChange: v => { stop(); ok = v; u = 0; sl.value = 0; upd(); play.click(); } });
            F.controls.append(seg, sl, play);
            const ro = W.readouts(fig);
            ro.classList.add('z1c-ro');
            const rP = W.readout('乘积', { parent: ro, color: 'violet' });
            const rq = W.readout('是零矩阵吗', { parent: ro });
            function upd() {
              const O = ORD[ok], P = LA.mul(O.then.M, O.first.M), zero = P.flat().every(v => Math.abs(v) < 1e-12);
              eq.set(U.tex(O.P + '=' + tm(O.then.M, { dec: 0 }) + tm(O.first.M, { dec: 0 }) + '=' + tm(P, { dec: 0 })));
              rP.set(U.tex(O.P));
              rq.set(zero ? '是：' + O.P + ' = O' : '不是');
              p.request();
            }
            upd();
          }
        },
      },

      /* ================= 6 讲解：分块矩阵（两节） ================= */
      {
        id: 'block', kind: 'lesson', title: '分块矩阵',
        render(body, ctx) {
          /* ---------- 第一节：分块乘法定理 + 可拖动的分割线 ---------- */
          {
            const { text, fig } = L.split(body);
            W.why(text, { text: '大矩阵常常有天然的结构：一个运动物体的状态分成"位置"和"速度"两组数，描述它的矩阵也就分成几块；本章高观点幕的齐次坐标矩阵 $\\begin{bmatrix}R&\\vec t\\\\\\vec 0^{\\mathsf T}&1\\end{bmatrix}$，左上是旋转、右上是平移。计算机做大矩阵乘法时，也把矩阵切成小块，一块一块放进高速缓存里算。**把矩阵切成块，还能照常相乘吗？**' });
            U.paras(text, ['用横线把行分组、竖线把列分组，矩阵就被切成若干**块**（子矩阵），写成 $\\begin{bmatrix}A&B\\\\C&D\\end{bmatrix}$ 这样的**分块矩阵**。']);
            W.keybox(text, {
              title: '定理：分块乘法',
              tex: '\\begin{bmatrix}A&B\\\\C&D\\end{bmatrix}\\begin{bmatrix}E&F\\\\G&H\\end{bmatrix}=\\begin{bmatrix}AE+BG&AF+BH\\\\CE+DG&CF+DH\\end{bmatrix}',
              note: '条件：左边矩阵**列**的分法与右边矩阵**行**的分法相同（划分相容），这样每个块积都能乘、每个和里的两项形状相同。块像数一样按"行乘列"相乘，但块之间的**次序不能换**：是 $BG$，不是 $GB$。',
            });
            W.steps(text, [
              '**为什么**：$(MN)_{ij}=\\sum_k m_{ik}n_{kj}$ 里，$k$ 跑遍左边矩阵的所有列，也就是右边矩阵的所有行。',
              '按列的分法把求和拆成两段：$\\sum_{k\\le s}+\\sum_{k>s}$。第一段只用到左块第 $i$ 行、上块第 $j$ 列，正是"左块乘上块"（如 $AE$）的一个元素；第二段是"右块乘下块"（如 $BG$）的同一个元素。',
              '所以乘积的每一块，等于对应的两个块积之和。行、列分成更多组时同理。',
            ]);
            W.qed(text);
            U.paras(text, ['右图是一个 $4\\times4$ 乘法。拖动分割线端点的手柄改分法，点乘积里的一块：它等于两对同色的块相乘再相加，和逐个元素算出的完全一样。把 $A$ 的竖线和 $B$ 的横线（金色手柄）拖到不同位置，划分就不相容了。']);

            const A40 = [[1, 2, 0, -1], [0, 1, 3, 2], [2, -1, 1, 0], [1, 0, -2, 1]], B40 = [[2, 0, 1, -1], [1, 3, 0, 2], [-1, 1, 2, 0], [0, 2, -1, 1]];
            let A4 = A40.map(r => r.slice()), B4 = B40.map(r => r.slice());
            const sp = { r: 2, sA: 2, sB: 2, c: 2 };
            let sel = [0, 0], touched = false;
            const lay = p => {
              const gap = 42, padT = 40, padB = 26;
              const cs = Math.min(44, (p.W - 2 * gap - 40) / 12, (p.H - padT - padB) / 4);
              const x0 = (p.W - 12 * cs - 2 * gap) / 2;
              return { cs, gap, xA: x0, xB: x0 + 4 * cs + gap, xC: x0 + 8 * cs + 2 * gap, y0: padT + (p.H - padT - padB - 4 * cs) / 2 };
            };
            const F = W.figure(fig, { title: '拖动分割线，按块相乘', legend: [['green', '第一对块'], ['accent', '第二对块'], ['violet', '乘积的一块']] });
            const p = new Plot(F.body, {
              xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, grid: false, axes: false,
              draw(p) {
                const c = C(), { cs, gap, xA, xB, xC, y0 } = lay(p), C4 = LA.mul(A4, B4), ok = sp.sA === sp.sB, [I, J] = sel;
                const fs = U.clamp(cs * 0.38, 11, 16);
                const grid = (x, M, tint) => {
                  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
                    const t = tint(i, j);
                    boxPx(p, x + j * cs + 1.5, y0 + i * cs + 1.5, cs - 3, cs - 3, 4, { fill: t || Theme.a('ink', 0.05) });
                    p.labelPx(LA.fmt(M[i][j], 0), x + (j + 0.5) * cs, y0 + (i + 0.5) * cs + 1, { align: 'center', num: true, size: fs, color: t ? c.ink : c.ink2 });
                  }
                  bracketsPx(p, x - 6, y0 - 5, 4 * cs + 12, 4 * cs + 10);
                };
                const pair = k => Theme.a(k ? 'accent' : 'green', 0.3);
                grid(xA, A4, (i, j) => ((i < sp.r ? 0 : 1) === I ? pair(j < sp.sA ? 0 : 1) : null));
                grid(xB, B4, (i, j) => ((j < sp.c ? 0 : 1) === J ? pair(i < sp.sB ? 0 : 1) : null));
                grid(xC, C4, (i, j) => ((i < sp.r ? 0 : 1) === I && (j < sp.c ? 0 : 1) === J ? Theme.a('violet', 0.34) : null));
                // 分割线
                const H = 4 * cs, bad = ok ? c.ink : c.accent;
                linePx(p, xA - 8, y0 + sp.r * cs, xA + H + 8, y0 + sp.r * cs, { color: c.ink, width: 1.8, alpha: 0.85 });
                linePx(p, xA + sp.sA * cs, y0 - 8, xA + sp.sA * cs, y0 + H + 8, { color: bad, width: 1.8, alpha: 0.85 });
                linePx(p, xB - 8, y0 + sp.sB * cs, xB + H + 8, y0 + sp.sB * cs, { color: bad, width: 1.8, alpha: 0.85 });
                linePx(p, xB + sp.c * cs, y0 - 8, xB + sp.c * cs, y0 + H + 8, { color: c.ink, width: 1.8, alpha: 0.85 });
                linePx(p, xC - 8, y0 + sp.r * cs, xC + H + 8, y0 + sp.r * cs, { color: c.ink, width: 1.4, alpha: 0.55, dash: [4, 4] });
                linePx(p, xC + sp.c * cs, y0 - 8, xC + sp.c * cs, y0 + H + 8, { color: c.ink, width: 1.4, alpha: 0.55, dash: [4, 4] });
                p.labelPx('×', xA + H + gap / 2, y0 + H / 2, { align: 'center', size: 20, color: c.muted });
                p.labelPx('=', xB + H + gap / 2, y0 + H / 2, { align: 'center', size: 20, color: c.muted });
                p.texPx('nA', 'A', xA + H / 2, y0 - 24, { size: 16 });
                p.texPx('nB', 'B', xB + H / 2, y0 - 24, { size: 16 });
                p.texPx('nC', '\\cb{AB}', xC + H / 2, y0 - 24, { size: 16 });
              },
            });
            const hnd = (get, set, color) => p.handle({
              get: () => { const q = get(lay(p)); return [p.ix(q[0]), p.iy(q[1])]; },
              set: (x, y) => { set(lay(p), p.X(x), p.Y(y)); upd(); },
              onEnd: () => { touched = true; upd(); },
              color, r: 6.5,
            });
            const k3 = v => U.clamp(Math.round(v), 1, 3);
            hnd(Lr => [Lr.xA - 14, Lr.y0 + sp.r * Lr.cs], (Lr, px, py) => { sp.r = k3((py - Lr.y0) / Lr.cs); }, 'ink2');
            hnd(Lr => [Lr.xA + sp.sA * Lr.cs, Lr.y0 + 4 * Lr.cs + 14], (Lr, px) => { sp.sA = k3((px - Lr.xA) / Lr.cs); }, 'gold');
            hnd(Lr => [Lr.xB - 14, Lr.y0 + sp.sB * Lr.cs], (Lr, px, py) => { sp.sB = k3((py - Lr.y0) / Lr.cs); }, 'gold');
            hnd(Lr => [Lr.xB + sp.c * Lr.cs, Lr.y0 + 4 * Lr.cs + 14], (Lr, px) => { sp.c = k3((px - Lr.xB) / Lr.cs); }, 'ink2');
            p.pointer({
              down: (x, y) => {
                const Lr = lay(p), px = p.X(x), py = p.Y(y), j = Math.floor((px - Lr.xC) / Lr.cs), i = Math.floor((py - Lr.y0) / Lr.cs);
                if (i >= 0 && i < 4 && j >= 0 && j < 4) { sel = [i < sp.r ? 0 : 1, j < sp.c ? 0 : 1]; touched = true; upd(); }
              },
            });
            const eq = eqLine(F);
            F.controls.append(
              W.btn('换一组数', () => { const r = () => U.randint(-2, 3); A4 = A4.map(row => row.map(r)); B4 = B4.map(row => row.map(r)); upd(); }, { small: true, icon: 'refresh' }),
              W.btn('复位', () => { Object.assign(sp, { r: 2, sA: 2, sB: 2, c: 2 }); A4 = A40.map(r => r.slice()); B4 = B40.map(r => r.slice()); sel = [0, 0]; upd(); }, { small: true, kind: 'quiet', icon: 'undo' }));
            F.setCaption('灰色手柄定 $A$ 的行分法、$B$ 的列分法（乘积跟着分）；两个金色手柄必须对齐。点乘积里的一块，选中它。');
            const ro = W.readouts(fig);
            const rk = W.readout('划分', { parent: ro });
            const rs = W.readout('这一块的形状', { parent: ro, color: 'violet' });
            const rv = W.readout('与逐元素结果', { parent: ro, color: 'green' });
            const t0 = M => LA.texMat(M, { dec: 0 });
            function upd() {
              const [I, J] = sel, ok = sp.sA === sp.sB;
              const R = I ? [sp.r, 4] : [0, sp.r], Cc = J ? [sp.c, 4] : [0, sp.c];
              const nm = (X, a, b) => X + '_{' + a + b + '}';
              rs.set((R[1] - R[0]) + ' × ' + (Cc[1] - Cc[0]));
              if (!ok) {
                rk.set('不相容 ✗'); rv.set('—');
                eq.set('<span class="z1c-nm">划分不相容：' + U.tex(nm('A', I + 1, 1)) + ' 有 ' + sp.sA + ' 列，' + U.tex(nm('B', 1, J + 1)) + ' 却有 ' + sp.sB + ' 行，乘不了</span>');
              } else {
                const s = sp.sA;
                const A1 = subM(A4, R[0], R[1], 0, s), A2 = subM(A4, R[0], R[1], s, 4), B1 = subM(B4, 0, s, Cc[0], Cc[1]), B2 = subM(B4, s, 4, Cc[0], Cc[1]);
                const blk = LA.add(LA.mul(A1, B1), LA.mul(A2, B2)), full = subM(LA.mul(A4, B4), R[0], R[1], Cc[0], Cc[1]);
                const same = blk.every((r, i) => r.every((v, j) => Math.abs(v - full[i][j]) < 1e-9));
                rk.set('相容 ✓'); rv.set(same ? '完全一致 ✓' : '不一致');
                eq.set(U.tex('\\cb{' + nm('C', I + 1, J + 1) + '}=\\ci{' + t0(A1) + t0(B1) + '}+\\cj{' + t0(A2) + t0(B2) + '}=\\cb{' + t0(blk) + '}'));
                if (touched) ctx.award('a4-block');
              }
              p.request();
            }
            upd();
          }

          /* ---------- 第二节：例题；分块对角、分块上三角、分块转置 ---------- */
          {
            const { text, fig } = L.split(body);
            const bm = M => '\\left[\\begin{array}{cc|cc}' + M[0].join('&') + '\\\\' + M[1].join('&') + '\\\\\\hline ' + M[2].join('&') + '\\\\' + M[3].join('&') + '\\end{array}\\right]';
            const X = [[1, 2, 1, 0], [0, 1, 0, 1], [0, 0, 2, 1], [0, 0, 1, 1]], Y = [[1, 0, 0, 1], [1, 1, 1, 0], [1, 1, 1, 0], [0, 1, 0, 1]], XY = LA.mul(X, Y);
            W.steps(text, [
              '例：$X=\\begin{bmatrix}A&I\\\\O&D\\end{bmatrix}$，$Y=\\begin{bmatrix}E&F\\\\G&I\\end{bmatrix}$ 都是 $4\\times4$，每块 $2\\times2$（划分相容）：$A=\\left[\\begin{smallmatrix}1&2\\\\0&1\\end{smallmatrix}\\right]$，$D=\\left[\\begin{smallmatrix}2&1\\\\1&1\\end{smallmatrix}\\right]$，$E=\\left[\\begin{smallmatrix}1&0\\\\1&1\\end{smallmatrix}\\right]$，$F=\\left[\\begin{smallmatrix}0&1\\\\1&0\\end{smallmatrix}\\right]$，$G=\\left[\\begin{smallmatrix}1&1\\\\0&1\\end{smallmatrix}\\right]$。',
              '左上：$AE+IG=\\left[\\begin{smallmatrix}3&2\\\\1&1\\end{smallmatrix}\\right]+\\left[\\begin{smallmatrix}1&1\\\\0&1\\end{smallmatrix}\\right]=\\left[\\begin{smallmatrix}4&3\\\\1&2\\end{smallmatrix}\\right]$；右上：$AF+I\\cdot I=\\left[\\begin{smallmatrix}2&1\\\\1&0\\end{smallmatrix}\\right]+\\left[\\begin{smallmatrix}1&0\\\\0&1\\end{smallmatrix}\\right]=\\left[\\begin{smallmatrix}3&1\\\\1&1\\end{smallmatrix}\\right]$。',
              '下面一行：$OE+DG=DG=\\left[\\begin{smallmatrix}2&3\\\\1&2\\end{smallmatrix}\\right]$，$OF+DI=D$。零块、单位块让一半的计算直接省掉。',
              '拼起来：$XY=\\left[\\begin{smallmatrix}' + XY.map(r => r.join('&')).join('\\\\') + '\\end{smallmatrix}\\right]$。验算一个元素：$X$ 的第 1 行 $(1,2,1,0)$ 乘 $Y$ 的第 1 列 $(1,1,1,0)$，得 $4$ ✓。',
            ]);
            W.keybox(text, {
              title: '分块对角、分块上三角、分块转置',
              tex: '\\begin{aligned}&\\begin{bmatrix}A&O\\\\O&D\\end{bmatrix}\\begin{bmatrix}E&O\\\\O&H\\end{bmatrix}=\\begin{bmatrix}AE&O\\\\O&DH\\end{bmatrix}\\\\[4pt]&\\begin{bmatrix}A&B\\\\O&D\\end{bmatrix}\\begin{bmatrix}E&F\\\\O&H\\end{bmatrix}=\\begin{bmatrix}AE&AF+BH\\\\O&DH\\end{bmatrix}\\\\[4pt]&\\begin{bmatrix}A&B\\\\C&D\\end{bmatrix}^{\\mathsf T}=\\begin{bmatrix}A^{\\mathsf T}&C^{\\mathsf T}\\\\B^{\\mathsf T}&D^{\\mathsf T}\\end{bmatrix}\\end{aligned}',
              note: '分块对角矩阵 $\\operatorname{diag}(A,D)$ 让两组变量各变各的、互不干扰；分块上三角的乘积仍是分块上三角；转置时块的位置对调，每一块自己也要转置。',
            });
            U.paras(text, ['回到齐次坐标：$$\\begin{bmatrix}R_1&\\vec t_1\\\\\\vec 0^{\\mathsf T}&1\\end{bmatrix}\\begin{bmatrix}R_2&\\vec t_2\\\\\\vec 0^{\\mathsf T}&1\\end{bmatrix}=\\begin{bmatrix}R_1R_2&R_1\\vec t_2+\\vec t_1\\\\\\vec 0^{\\mathsf T}&1\\end{bmatrix}.$$旋转部分相乘；第二个平移先被 $R_1$ 转一下，再加上第一个平移——游戏引擎把一串"又转又挪"合成一个矩阵，用的就是这一行。']);
            W.callout(text, { kind: 'world', title: '切块的妙用', text: '1969 年，德国数学家施特拉森（Volker Strassen）发现：把两个矩阵各切成 $2\\times2$ 块，只用 **7 次**块乘法（而不是 8 次）就能拼出乘积。一层层切下去，$n$ 阶矩阵相乘只要约 $n^{\\log_2 7}\\approx n^{2.81}$ 次乘法，比 $n^3$ 少。今天的数值软件也按块安排计算，让每一块都装得进处理器的高速缓存。' });

            const MODES = { diag: { label: '分块对角' }, up: { label: '分块上三角' }, tr: { label: '分块转置' } };
            let mode = 'diag', Xs = null, Ys = null, T = null, flipped = false, t = 0, anim = null;
            const rnd = () => U.randint(-2, 3) || 1;
            const make = keep => Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, j) => (keep(i, j) ? rnd() : 0)));
            const inDiag = (i, j) => (i < 2) === (j < 2), inUp = (i, j) => !(i >= 2 && j < 2);
            function reroll() {
              if (mode === 'tr') { T = Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, j) => ({ v: rnd(), b: (i < 2 ? 0 : 2) + (j < 3 ? 0 : 1) }))); flipped = false; t = 0; }
              else { const k = mode === 'diag' ? inDiag : inUp; Xs = make(k); Ys = make(k); }
            }
            reroll();
            const BC = ['green', 'accent', 'blue', 'violet'];
            const F = W.figure(fig, { title: '块的样子', legend: [['ink2', '零块 $O$', 'dash'], ['violet', '乘积']] });
            const q = new Plot(F.body, {
              xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, grid: false, axes: false,
              draw(p) {
                const c = C(), padB = 70;
                if (mode !== 'tr') {
                  const gap = 40, cs = Math.min(40, (p.W - 2 * gap - 40) / 12, (p.H - 40 - padB) / 4), x0 = (p.W - 12 * cs - 2 * gap) / 2, y0 = 36;
                  const Z = LA.mul(Xs, Ys), k = mode === 'diag' ? inDiag : inUp;
                  [[Xs, x0], [Ys, x0 + 4 * cs + gap], [Z, x0 + 8 * cs + 2 * gap]].forEach(([M, x], g) => {
                    for (let bi = 0; bi < 2; bi++) for (let bj = 0; bj < 2; bj++) {
                      const zero = !k(bi * 2, bj * 2), bx = x + bj * 2 * cs, by = y0 + bi * 2 * cs;
                      boxPx(p, bx + 2, by + 2, 2 * cs - 4, 2 * cs - 4, 6, zero ? { stroke: c.ink2, width: 1, dash: [4, 4], alpha: 0.5 } : { fill: Theme.a(g === 2 ? 'violet' : 'ink', g === 2 ? 0.2 : 0.09) });
                      if (zero) p.texPx('o' + g + bi + bj, 'O', bx + cs, by + cs, { size: 20, color: 'ink2', alpha: 0.7 });
                    }
                    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (k(i, j)) p.labelPx(LA.fmt(M[i][j], 0), x + (j + 0.5) * cs, y0 + (i + 0.5) * cs + 1, { align: 'center', num: true, size: U.clamp(cs * 0.36, 11, 15), color: g === 2 ? c.violet : c.ink });
                    bracketsPx(p, x - 6, y0 - 5, 4 * cs + 12, 4 * cs + 10);
                  });
                  p.labelPx('×', x0 + 4 * cs + gap / 2, y0 + 2 * cs, { align: 'center', size: 20, color: c.muted });
                  p.labelPx('=', x0 + 8 * cs + 1.5 * gap, y0 + 2 * cs, { align: 'center', size: 20, color: c.muted });
                  const lab = mode === 'diag' ? ['\\begin{bmatrix}A&O\\\\O&D\\end{bmatrix}', '\\begin{bmatrix}E&O\\\\O&H\\end{bmatrix}', '\\cb{\\begin{bmatrix}AE&O\\\\O&DH\\end{bmatrix}}'] : ['\\begin{bmatrix}A&B\\\\O&D\\end{bmatrix}', '\\begin{bmatrix}E&F\\\\O&H\\end{bmatrix}', '\\cb{\\begin{bmatrix}AE&AF+BH\\\\O&DH\\end{bmatrix}}'];
                  lab.forEach((s, g) => p.texPx('l' + g, s, x0 + g * (4 * cs + gap) + 2 * cs, y0 + 4 * cs + 34, { size: 14 }));
                  return;
                }
                // 分块转置：行分 2 + 2、列分 3 + 1；元素按所在的块上色，转置时飞到对面
                const cs = Math.min(46, (p.W - 220) / 4, (p.H - 30 - padB) / 4), x0 = (p.W - 4 * cs) / 2, y0 = 28, e = U.sine(t);
                const rs = flipped ? 3 : 2, cs2 = flipped ? 2 : 3, rsE = rs + ((flipped ? 2 : 3) - rs) * e, csE = cs2 + ((flipped ? 3 : 2) - cs2) * e;
                linePx(p, x0 - 8, y0 + rsE * cs, x0 + 4 * cs + 8, y0 + rsE * cs, { color: c.ink, width: 1.6, alpha: 0.7 });
                linePx(p, x0 + csE * cs, y0 - 8, x0 + csE * cs, y0 + 4 * cs + 8, { color: c.ink, width: 1.6, alpha: 0.7 });
                p.px(g => { g.setLineDash([4, 6]); g.strokeStyle = c.ink2; g.globalAlpha = (0.25 + 0.5 * Math.sin(Math.PI * e)) * p.ga; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0 - 10, y0 - 10); g.lineTo(x0 + 4 * cs + 10, y0 + 4 * cs + 10); g.stroke(); });
                const sq = Math.max(0.14, Math.abs(Math.cos(Math.PI * e)));
                T.forEach((row, i) => row.forEach((o, j) => {
                  const px = x0 + ((j + (i - j) * e) + 0.5) * cs, py = y0 + ((i + (j - i) * e) + 0.5) * cs;
                  p.px(g => {
                    g.translate(px, py);
                    if (i !== j && t > 0) { g.rotate(Math.PI / 4); g.scale(1, sq); g.rotate(-Math.PI / 4); }
                    g.font = '500 ' + U.clamp(cs * 0.4, 12, 18) + 'px ' + Plot.FONTS.NUM; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c[BC[o.b]]; g.globalAlpha = p.ga;
                    g.fillText(LA.fmt(o.v, 0), 0, 1);
                  });
                }));
                bracketsPx(p, x0 - 8, y0 - 6, 4 * cs + 16, 4 * cs + 12);
                const L0 = '\\begin{bmatrix}\\ci{A}&\\cj{B}\\\\\\ck{C}&\\cb{D}\\end{bmatrix}', L1 = '\\begin{bmatrix}\\ci{A^{\\mathsf T}}&\\ck{C^{\\mathsf T}}\\\\\\cj{B^{\\mathsf T}}&\\cb{D^{\\mathsf T}}\\end{bmatrix}';
                p.texPx('t0', (flipped ? L1 : L0), p.W / 2, y0 + 4 * cs + 38, { size: 15, alpha: 1 - e });
                p.texPx('t1', (flipped ? L0 : L1), p.W / 2, y0 + 4 * cs + 38, { size: 15, alpha: e });
              },
            });
            const act = W.btn('换一组数', () => {
              if (mode !== 'tr') { reroll(); upd(); return; }
              if (anim) return;
              anim = U.tween(1300, k => { t = k; q.request(); }, () => { T = LA.T(T); flipped = !flipped; t = 0; anim = null; upd(); }, k => k);
            }, { small: true, icon: 'refresh' });
            const seg = W.seg(Object.keys(MODES).map(k => ({ label: MODES[k].label, value: k })), { value: mode, onChange: v => { if (anim) { anim.stop(); anim = null; } mode = v; reroll(); act.setLabel(v === 'tr' ? '转置' : '换一组数'); upd(); } });
            F.controls.append(seg, act);
            const ro = W.readouts(fig);
            const rr = W.readout('看什么', { parent: ro, color: 'violet' });
            function upd() {
              F.setCaption(mode === 'tr' ? '行分成 2 + 2、列分成 3 + 1：$A,C$ 是 $2\\times3$，$B,D$ 是 $2\\times1$。转置后，$B^{\\mathsf T}$（朱）跑到左下，形状变成 $1\\times2$。' : '虚线框是零块。换几组数：乘积里的零块始终是零。');
              rr.set(mode === 'diag' ? '两组各乘各的：AE、DH' : mode === 'up' ? '左下仍是 O' : '块对调，且各自转置');
              q.request();
            }
            upd();
          }
        },
      },

      /* ================= 6 讲解：旋转矩阵与三维旋转（两节） ================= */
      {
        id: 'rotate', kind: 'lesson', title: '旋转矩阵与三维旋转',
        render(body, ctx) {
          /* ---------- 第一节：二维旋转与两角和 ---------- */
          {
            const { text, fig } = L.split(body);
            W.why(text, { text: '旋转无处不在：屏幕上转一张照片，机械臂转一个关节，地球绕地轴自转。**转 $\\theta$ 角的矩阵是什么？**两个旋转接连做，又是什么？' });
            U.paras(text, [
              '还是只问 {i|î}、{j|ĵ} 去了哪里。{i|î}$=(1,0)$ 在单位圆上转 $\\theta$，到达 $(\\cos\\theta,\\sin\\theta)$——这正是三角函数的定义。{j|ĵ} 比 î 多转 90°，到达 $(-\\sin\\theta,\\cos\\theta)$。',
            ]);
            W.keybox(text, { title: '旋转矩阵', tex: 'R_\\theta=\\begin{bmatrix}\\ci{\\cos\\theta}&\\cj{-\\sin\\theta}\\\\\\ci{\\sin\\theta}&\\cj{\\cos\\theta}\\end{bmatrix}' });
            U.paras(text, [
              '先转 $\\cx{\\beta}$，再转 $\\cx{\\alpha}$：一共转了 $\\alpha+\\beta$，所以 $R_\\alpha R_\\beta=R_{\\alpha+\\beta}$。拖动右图的两个滑块。',
              '用行乘列把左边乘出来，比较左上角：$$\\cos\\alpha\\cos\\beta-\\sin\\alpha\\sin\\beta=\\cos(\\alpha+\\beta).$$左下角给出 $\\sin(\\alpha+\\beta)=\\sin\\alpha\\cos\\beta+\\cos\\alpha\\sin\\beta$。高中背过的**两角和公式**，原来就是两个旋转矩阵相乘。',
            ]);
            let al = 40 * D2R, be = 25 * D2R, moved = false;
            const F = W.figure(fig, { title: '先转 β，再转 α', legend: [['green', 'î'], ['accent', 'ĵ'], ['gold', '转角']] });
            const p = new Plot(F.body, {
              xmin: -1.55, xmax: 1.55, ymin: -1.2, ymax: 1.3, equal: true, grid: false, axes: false, height: 300,
              draw(p) {
                const c = C(), Rb = LA.rot2(be), Rab = LA.rot2(al + be);
                gridAt(p, I2, { color: c.ink2, alpha: 0.09, range: 3, axes: true });
                p.circle(0, 0, 1, { color: Theme.a('ink2', 0.35), width: 1, glow: false });
                basisAt(p, I2, { alpha: 0.22, labels: false, width: 2 });
                p.seg(0, 0, Rb[0][0], Rb[1][0], { color: c.green, width: 1.4, dash: [4, 4], alpha: 0.7 });
                p.seg(0, 0, Rb[0][1], Rb[1][1], { color: c.accent, width: 1.4, dash: [4, 4], alpha: 0.7 });
                const arc = (r, a0, a1, key, lab) => {
                  if (Math.abs(a1 - a0) < 0.02) return;
                  p.arc(0, 0, r, a0, a1, { color: c.gold, width: 1.8 });
                  const m = (a0 + a1) / 2;
                  p.tex(key, '\\cx{' + lab + '}', (r + 0.13) * Math.cos(m), (r + 0.13) * Math.sin(m), { size: 14 });
                };
                arc(0.3, 0, be, 'lb', '\\beta');
                arc(0.46, be, al + be, 'la', '\\alpha');
                p.seg(Rab[0][0], Rab[1][0], Rab[0][0], 0, { color: Theme.a('green', 0.7), width: 1, dash: [3, 4] });
                p.seg(Rab[0][0], Rab[1][0], 0, Rab[1][0], { color: Theme.a('green', 0.7), width: 1, dash: [3, 4] });
                basisAt(p, Rab, {});
                p.tex('lc', '\\ci{\\cos(\\alpha+\\beta)}', Rab[0][0], 0, { dy: Rab[1][0] >= 0 ? 12 : -12, ay: Rab[1][0] >= 0 ? 0 : 1, size: 12.5, bg: true });
              },
            });
            const eq = el('div', { class: 'z1c-eq' });
            F.el.insertBefore(eq, F.controls);
            const sa = W.slider({ label: '$\\alpha$', min: -180, max: 180, step: 1, value: 40, color: 'gold', fmt: v => Math.round(v) + '°', onInput: v => { al = v * D2R; upd(true); } });
            const sb = W.slider({ label: '$\\beta$', min: -180, max: 180, step: 1, value: 25, color: 'gold', fmt: v => Math.round(v) + '°', onInput: v => { be = v * D2R; upd(true); } });
            F.controls.append(sa, sb);
            const ro = W.readouts(fig);
            const r1 = W.readout('$\\cos\\alpha\\cos\\beta-\\sin\\alpha\\sin\\beta$', { parent: ro, color: 'green' });
            const r2 = W.readout('$\\cos(\\alpha+\\beta)$', { parent: ro, color: 'green' });
            function upd(user) {
              const Ra = LA.rot2(al), Rb = LA.rot2(be), P = LA.mul(Ra, Rb);
              eq.innerHTML = U.tex('R_\\alpha R_\\beta=' + tm(Ra) + tm(Rb) + '=' + tm(P));
              r1.set(U.fmt(Math.cos(al) * Math.cos(be) - Math.sin(al) * Math.sin(be), 4, { fixed: true }));
              r2.set(U.fmt(Math.cos(al + be), 4, { fixed: true }));
              if (user && !moved) { moved = true; ctx.award('a4-rot'); }
              p.request();
            }
            upd(false);
          }

          /* ---------- 第二节：三维旋转，换到你脚下 ---------- */
          {
            const { text, fig } = L.split(body);
            W.why(text, { title: '为什么要换坐标', text: '卫星的位置用**地心坐标**给出：原点在地心，$x$ 轴指向赤道上经度 0° 的那一点，$z$ 轴指向北极。可站在地上的你关心的是：卫星在我的哪个方向、离地平线多高？这要换到你脚下的**东、北、天**。' });
            U.paras(text, [
              '三维里的旋转，要先说清绕哪根轴。绕 $z$ 轴转，$z$ 坐标不变，$x$、$y$ 像二维一样转；绕 $x$ 轴转，$x$ 坐标不变：',
            ]);
            W.keybox(text, {
              title: '绕坐标轴的旋转',
              tex: '\\begin{gathered}R_z(t)=\\begin{bmatrix}\\cos t&-\\sin t&0\\\\\\sin t&\\cos t&0\\\\0&0&1\\end{bmatrix}\\\\[6pt]R_x(t)=\\begin{bmatrix}1&0&0\\\\0&\\cos t&-\\sin t\\\\0&\\sin t&\\cos t\\end{bmatrix}\\end{gathered}',
            });
            U.paras(text, [
              '**终极问题**：把地心坐标换成你脚下的东、北、天，只要把地球转两次。先绕地轴（$z$）转 $-(90^\\circ+\\lambda)$：你所在的经线转到正前方，你的{i|东}对准 $x$ 轴。再绕 $x$ 轴转 $\\varphi-90^\\circ$：你被倾到球顶，{k|天}对准 $z$ 轴，{j|北}对准 $y$ 轴。',
            ]);
            W.keybox(text, {
              title: '换到你脚下', tex: 'R=R_x(\\varphi-90^\\circ)\\;R_z(-90^\\circ-\\lambda)',
              note: '$\\varphi$ 是纬度，$\\lambda$ 是经度（东经为正）。先做的 $R_z$ 写在右边。乘出来，$R$ 的三行恰好是你脚下的{i|东}、{j|北}、{k|天}三个单位向量（用地心坐标写出）。',
            });
            U.paras(text, [
              '右图默认在北京（39.9°N，116.4°E）：此刻它在地球背面，箭头是虚的。点"转经度"、"再转纬度"，看三支箭头怎样转到 $x$、$y$、$z$ 上；拖动画面可以换个角度。',
              '读数里的卫星，是终章示意数据里的第 1 颗。它的地心坐标减去北京的地心坐标，再乘上 $R$，就得到它在北京的东、北、天各多远——仰角、方位角随之算出。',
            ]);

            const GP = LA.GPS;
            let lat = GP.home.lat, lon = GP.home.lon, sig = 0, tw = null;
            const view = { yaw: 0, pitch: 0.5 };
            const F = W.figure(fig, { title: '转动地球，换到你脚下', legend: [['green', '东 · x'], ['accent', '北 · y'], ['blue', '天 · z'], ['gold', '你的位置']] });
            const p = new Plot(F.body, {
              xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 320, grid: false, axes: false,
              draw(p) {
                const cam = LA.camFit(p, view, { fit: 1.42, center: [0, 0, 0.2] });
                const k1 = U.clamp(sig, 0, 1), k2 = U.clamp(sig - 1, 0, 1);
                const home = Math.abs(lat - GP.home.lat) < 0.05 && Math.abs(lon - GP.home.lon) < 0.05;
                globeDraw(p, cam, enuPart(lat, lon, k1, k2), { lat, lon, R: 1, L: 0.45, target: U.smooth(k2 * 2 - 0.4), name: home ? '北京' : '这里' });
                const c = C();
                p.texPx('lr', 'R_x(' + LA.fmt(latAng(lat) * k2, 1) + '^\\circ)\\;R_z(' + LA.fmt(lonAng(lon) * k1, 1) + '^\\circ)', 14, 12, { ax: 0, ay: 0, size: 13.5, color: c.ink2, bg: true });
              },
            });
            LA.orbit(p, view, { minPitch: -0.3, maxPitch: 1.45 });
            const seg = W.seg([{ label: '原样', value: 0 }, { label: '转经度', value: 1 }, { label: '再转纬度', value: 2 }], {
              value: 0,
              onChange: v => {
                if (tw) tw.stop();
                const from = sig, to = v, dur = 900 + 700 * Math.abs(to - from);
                tw = U.tween(dur, e => { sig = from + (to - from) * e; upd(); }, () => { tw = null; if (sig >= 2 - 1e-6) ctx.award('a4-enu'); }, U.sine);
              },
            });
            const slat = W.slider({ label: '纬度 $\\varphi$', min: -75, max: 75, step: 0.1, value: lat, fmt: v => (v >= 0 ? LA.fmt(v, 1) + '°N' : LA.fmt(-v, 1) + '°S'), onInput: v => { lat = v; upd(); } });
            const slon = W.slider({ label: '经度 $\\lambda$', min: -180, max: 180, step: 0.1, value: lon, fmt: v => (v >= 0 ? LA.fmt(v, 1) + '°E' : LA.fmt(-v, 1) + '°W'), onInput: v => { lon = v; upd(); } });
            F.controls.append(seg, slat, slon);
            const ro = W.readouts(fig);
            ro.classList.add('z1c-ro');
            const rR = W.readout('$R$ 的三行：东 · 北 · 天', { parent: ro });
            const rd = W.readout('卫星 1：东、北、天（千米）', { parent: ro, color: 'violet' });
            const re = W.readout('仰角 · 方位角', { parent: ro, color: 'violet' });
            function upd() {
              const R = enuR(lat, lon);
              rR.set(TM(R, { color: null, rowColor: ['\\ci', '\\cj', '\\ck'], dec: 3 }));
              const X = LA.ecef(lat, lon, GP.R), d = LA.sub(GP.sats[0], X), e = LA.mv(R, d);
              rd.set(e.map(v => Math.round(v * 1000).toLocaleString('en-US').replace('-', '−')).join(' · '));
              const el0 = Math.asin(e[2] / LA.norm(e)) / D2R, az = (Math.atan2(e[0], e[1]) / D2R + 360) % 360;
              re.set(degs(el0) + ' · ' + degs(az) + (el0 < 0 ? '（在地平线下）' : ''));
              p.request();
            }
            upd();
          }
        },
      },

      /* ================= 高观点：在四维里转 ================= */
      {
        id: 'rotate4d', kind: 'deep', title: '在四维里转',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '上一幕的三维旋转总是绕着一根轴转：轴上的点不动——欧拉 1775 年证明，三维里每个（绕定点的）旋转都是这样。$\\mathbb R^4$ 的点 $(x,y,z,w)$ 写得出、算得动，却画不出来。**四维的旋转长什么样？**用分块矩阵，答案一目了然。' });
          U.paras(text, ['二维的旋转 $R_\\alpha$ 转的是一个**平面**。$\\mathbb R^4$ 可以拆成两个互相垂直的平面——$xy$ 平面和 $zw$ 平面——各放一个旋转，拼成一个分块对角矩阵：']);
          W.keybox(text, {
            title: '四维的双旋转',
            tex: '\\begin{aligned}R(\\alpha,\\beta)&=\\begin{bmatrix}R_\\alpha&O\\\\O&R_\\beta\\end{bmatrix}\\\\&=\\begin{bmatrix}\\ci{\\cos\\alpha}&\\cj{-\\sin\\alpha}&0&0\\\\\\ci{\\sin\\alpha}&\\cj{\\cos\\alpha}&0&0\\\\0&0&\\ck{\\cos\\beta}&-\\sin\\beta\\\\0&0&\\ck{\\sin\\beta}&\\cos\\beta\\end{bmatrix}\\end{aligned}',
            note: '在 $xy$ 平面里转 $\\alpha$，同时在 $zw$ 平面里转 $\\beta$。第四列（$w$ 方向）不上色：本书用墨色表示第四维。',
          });
          U.paras(text, [
            '由分块乘法，$$R(\\alpha,\\beta)R(\\alpha\',\\beta\')=\\begin{bmatrix}R_\\alpha R_{\\alpha\'}&O\\\\O&R_\\beta R_{\\beta\'}\\end{bmatrix}$$$$=R(\\alpha+\\alpha\',\\ \\beta+\\beta\')$$两个平面各转各的，互不干扰，次序也可以交换。',
            '只转一个平面（$\\beta=0$）时，整个 $zw$ 平面一动不动——四维的"简单旋转"固定的是一个**平面**，不是一根轴。两个角都不为 0 时，除了原点**没有一点不动**：这种"双旋转"在三维里不存在。',
            '可以证明：$\\mathbb R^4$ 的每个旋转，选一组合适的互相垂直的坐标轴后，都是这样一个 $R(\\alpha,\\beta)$。$\\alpha=\\beta$ 时叫**等角旋转**，每个非零向量都恰好转过同样的角度。',
            '右图是四维立方体：16 个顶点 $(\\pm1,\\pm1,\\pm1,\\pm1)$、32 条棱。先乘 $R(\\alpha,\\beta)$，再透视投影到三维——$(x,y,z)$ 乘 $\\frac{d}{d-w}$（这里 $d=3$），$w$ 越大越近、画得越大——最后画到屏幕上。拖动画面转三维视角。',
            '只拖 $\\beta$：里面的小立方体慢慢翻到外面。没有任何东西变形，只是在 $zw$ 平面里转。',
          ]);
          W.quiz(text, {
            q: '$R(30^\\circ,\\,0)$ 作用在 $\\mathbb R^4$ 上，哪些向量不动？',
            options: ['只有零向量', '$z$ 轴上的向量', '整个 $zw$ 平面', '整个 $xy$ 平面'], answer: 2, cols: 2,
            explain: '$\\beta=0$ 时右下块是 $I$，$(0,0,z,w)$ 原样不动；$xy$ 平面里的非零向量都转了 $30^\\circ$。',
          });

          const V4 = []; for (let k = 0; k < 16; k++) V4.push([0, 1, 2, 3].map(b => ((k >> b) & 1 ? 1 : -1)));
          const E4 = []; for (let a = 0; a < 16; a++) for (let b = a + 1; b < 16; b++) { const d = a ^ b; if ((d & (d - 1)) === 0) E4.push([a, b, Math.round(Math.log2(d))]); }
          const R4 = (a, b) => [[Math.cos(a), -Math.sin(a), 0, 0], [Math.sin(a), Math.cos(a), 0, 0], [0, 0, Math.cos(b), -Math.sin(b)], [0, 0, Math.sin(b), Math.cos(b)]];
          const DW = 3, ECOL = ['green', 'accent', 'blue', 'ink2'];
          let al = 0, be = 0, anim = null, seenA = false, seenB = false;
          const view = { yaw: -0.55, pitch: 0.3 };
          const F = W.figure(fig, { title: '四维立方体，在两个平面里转', legend: [['green', '$x$ 向的棱'], ['accent', '$y$'], ['blue', '$z$'], ['ink2', '$w$（第四维）']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 340, grid: false, axes: false,
            draw(p) {
              const c = C(), R = R4(al, be), cam = LA.camFit(p, view, { fit: 2.45 });
              const Q = V4.map(v => { const q = LA.mv(R, v), s = DW / (DW - q[3]); return { P: [q[0] * s, q[1] * s, q[2] * s], s, w: q[3] }; });
              // 先画 w 向的棱（墨色、在后），再画 x、y、z 向的棱；越近越粗
              [3, 0, 1, 2].forEach(ax => E4.forEach(([a, b, k]) => {
                if (k !== ax) return;
                const s = (Q[a].s + Q[b].s) / 2;
                LA.line3(p, cam, [Q[a].P, Q[b].P], { color: c[ECOL[k]], width: (k === 3 ? 0.7 : 0.9) + 1.1 * (s - 0.6), alpha: k === 3 ? 0.55 : 0.9, glow: k !== 3 });
              }));
              Q.forEach(o => { const [x, y] = cam.P(...o.P); p.px(g => { g.globalAlpha = 0.9 * p.ga; g.fillStyle = c.ink; g.beginPath(); g.arc(x, y, 1.6 + 1.6 * o.s, 0, 2 * Math.PI); g.fill(); }); });
              p.texPx('ang', 'R(' + Math.round(al / D2R) + '^\\circ,\\ ' + Math.round(be / D2R) + '^\\circ)', 14, 12, { ax: 0, ay: 0, size: 15, bg: true });
            },
          });
          LA.orbit(p, view, { minPitch: -1.2, maxPitch: 1.4 });
          const eq = eqLine(F);
          const wrapR = a => Math.atan2(Math.sin(a), Math.cos(a));
          const sa = W.slider({ label: '$xy$ 平面 $\\alpha$', min: -180, max: 180, step: 1, value: 0, fmt: v => Math.round(v) + '°', onInput: v => { stop(); al = v * D2R; upd(); } });
          const sb = W.slider({ label: '$zw$ 平面 $\\beta$', min: -180, max: 180, step: 1, value: 0, fmt: v => Math.round(v) + '°', onInput: v => { stop(); be = v * D2R; upd(); } });
          const play = W.playBtn(on => {
            if (!on) { stop(); return; }
            anim = U.loop(dt => { al = wrapR(al + 0.35 * dt); be = wrapR(be + 0.55 * dt); sa.value = al / D2R; sb.value = be / D2R; upd(); });
          }, { small: true, label: '双旋转' });
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          F.controls.append(sa, sb, play);
          F.setCaption('16 个顶点里，$w=+1$ 的 8 个离"四维眼睛"近，画成外面的大立方体；$w=-1$ 的 8 个画成里面的小立方体。');
          const ro = W.readouts(fig);
          const rt = W.readout('这是', { parent: ro, color: 'violet' });
          const rf = W.readout('不动的向量', { parent: ro });
          function upd() {
            const a0 = Math.abs(al) < 0.5 * D2R, b0 = Math.abs(be) < 0.5 * D2R;
            rt.set(a0 && b0 ? '恒等变换' : b0 ? '简单旋转（xy 平面）' : a0 ? '简单旋转（zw 平面）' : Math.abs(Math.abs(al) - Math.abs(be)) < 0.5 * D2R ? '等角的双旋转' : '双旋转');
            rf.set(a0 && b0 ? '全部' : b0 ? '整个 zw 平面' : a0 ? '整个 xy 平面' : '只有零向量');
            eq.set(U.tex('R(\\alpha,\\beta)=' + LA.texMat(R4(al, be), { color: ['\\ci', '\\cj', '\\ck', null], dec: 2 })));
            if (!a0) seenA = true;
            if (!b0) seenB = true;
            if (seenA && seenB && !a0 && !b0) ctx.award('a4-rot4');
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用：机械臂 ================= */
      {
        id: 'arm', kind: 'world', tag: '机器人学', title: '机械臂的指尖在哪',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '汽车厂里焊接车身的机械臂，由一节节连杆和关节串成。每个关节只会转，控制器读得出每个关节转了多少度。可它真正要知道的是：**焊枪的尖端在哪里？**',
            '从底座往外数。第一节转了 $\\cx{\\theta_1}$，方向是 $R_{\\theta_1}\\hat\\imath$。第二节装在第一节的末端，在第一节的基础上再转 $\\cx{\\theta_2}$：方向是 $R_{\\theta_1}R_{\\theta_2}\\hat\\imath$。第三节是 $R_{\\theta_1}R_{\\theta_2}R_{\\theta_3}\\hat\\imath$。',
          ]);
          W.keybox(text, {
            title: '正运动学', tex: '\\cb{\\vec p}=R_1\\,\\ell_1\\hat\\imath+R_1R_2\\,\\ell_2\\hat\\imath+R_1R_2R_3\\,\\ell_3\\hat\\imath',
            note: '$R_k$ 是第 $k$ 个关节的旋转，$\\ell_k$ 是第 $k$ 节的长度。外面的关节"坐"在里面关节的坐标系上，所以矩阵从里往外一个个乘上去。',
          });
          U.paras(text, [
            '右图每个关节处画了一副小坐标轴，就是那一节"自己的" {i|î}、{j|ĵ}：它们是 $R_1$、$R_1R_2$、$R_1R_2R_3$ 的两列。拖动三个滑块，让{b|指尖}碰到紫色的目标圈（目标圈也可以拖）。',
            '1955 年，美国西北大学的德纳维特（Jacques Denavit）与哈滕伯格（Richard Hartenberg）提出了一套用矩阵描述关节的标准写法：每个关节一个 $4\\times4$ 矩阵（旋转加平移，见本章的高观点幕），整条手臂就是一串矩阵连乘。今天的工业机器人仍在用它。',
          ]);
          W.callout(text, { kind: 'key', title: '这里的线性代数', text: '每个关节是一个旋转矩阵；越往外的连杆，方向是越长的一串旋转的乘积。你刚才拖滑块去碰目标，做的是反过来的事——已知指尖要去哪、求各关节转多少，叫**逆运动学**。它可能有好几组解，也可能无解，机器人通常一步步逼近。' });

          const LEN = [1.5, 1.15, 0.75];
          let th = [62, -48, -38].map(d => d * D2R), target = [1.55, 2.25], hit = false;
          function chain() {
            const pts = [[0, 0]], frames = [];
            let M = I2, P = [0, 0];
            for (let k = 0; k < 3; k++) {
              M = LA.mul(M, LA.rot2(th[k]));
              frames.push({ at: P, M });
              P = LA.add(P, LA.scale([M[0][0], M[1][0]], LEN[k]));
              pts.push(P);
            }
            return { pts, frames, tip: P };
          }
          const F = W.figure(fig, { title: '三节连杆', legend: [['gold', '关节角'], ['green', '各节的 î'], ['accent', '各节的 ĵ'], ['violet', '指尖']] });
          const p = new Plot(F.body, {
            xmin: -3.6, xmax: 3.6, ymin: -0.6, ymax: 3.75, equal: true, grid: true, axes: false, height: 360,
            draw(p) {
              const c = C(), ch = chain();
              p.seg(-3.6, 0, 3.6, 0, { color: c.ink2, width: 1.2, alpha: 0.6, glow: false });
              p.rect(-0.32, -0.22, 0.64, 0.22, { fill: Theme.a('ink2', 0.18), color: Theme.a('ink2', 0.6), width: 1, glow: false });
              p.circle(target[0], target[1], 0.16, { color: c.violet, width: 1.8, dash: [4, 3], glow: false });
              for (let k = 0; k < 3; k++) p.seg(ch.pts[k][0], ch.pts[k][1], ch.pts[k + 1][0], ch.pts[k + 1][1], { color: Theme.a('ink2', 0.85), width: 9 - 2 * k, glow: false });
              let prev = 0;
              ch.frames.forEach((f, k) => {
                const a1 = prev, a2 = Math.atan2(f.M[1][0], f.M[0][0]);
                let a2u = a1 + th[k];
                if (Math.abs(th[k]) > 0.03) {
                  p.arc(f.at[0], f.at[1], 0.32, a1, a2u, { color: c.gold, width: 1.6 });
                  p.seg(f.at[0], f.at[1], f.at[0] + 0.42 * Math.cos(a1), f.at[1] + 0.42 * Math.sin(a1), { color: Theme.a('gold', 0.6), width: 1, dash: [3, 3] });
                  const m = (a1 + a2u) / 2;
                  p.tex('th' + k, '\\cx{\\theta_' + (k + 1) + '}', f.at[0] + 0.5 * Math.cos(m), f.at[1] + 0.5 * Math.sin(m), { size: 13 });
                }
                prev = a2;
                const s = 0.36;
                p.vec(f.at[0], f.at[1], f.M[0][0] * s, f.M[1][0] * s, { color: c.green, width: 2, head: 7 });
                p.vec(f.at[0], f.at[1], f.M[0][1] * s, f.M[1][1] * s, { color: c.accent, width: 2, head: 7 });
                p.dot(f.at[0], f.at[1], { color: c.ink2, r: 4.5 });
              });
              p.dot(ch.tip[0], ch.tip[1], { color: c.violet, r: 6 });
              p.tex('tip', '\\cb{\\vec p}', ch.tip[0], ch.tip[1], { dx: 10, dy: -10, ax: 0, size: 14 });
            },
          });
          p.handle({ get: () => target, set: (a, b) => { target = [U.clamp(a, -3.3, 3.3), U.clamp(b, 0.15, 3.5)]; hit = false; upd(); }, color: 'violet' });
          const mk = k => W.slider({ label: '$\\theta_' + (k + 1) + '$', min: k ? -160 : 0, max: k ? 160 : 180, step: 1, value: th[k] / D2R, color: 'gold', fmt: v => Math.round(v) + '°', onInput: v => { th[k] = v * D2R; upd(); } });
          F.controls.append(mk(0), mk(1), mk(2));
          const ro = W.readouts(fig);
          const rp = W.readout('指尖 $\\vec p$', { parent: ro, color: 'violet' });
          const ra = W.readout('末节朝向 $\\theta_1+\\theta_2+\\theta_3$', { parent: ro, color: 'green' });
          const rd = W.readout('离目标', { parent: ro });
          function upd() {
            const ch = chain(), d = LA.norm(LA.sub(ch.tip, target));
            rp.set(pt(ch.tip));
            ra.set(Math.round(wrap180((th[0] + th[1] + th[2]) / D2R)) + '°');
            rd.set(LA.fmt(d, 2));
            if (!hit && d < 0.08) {
              hit = true;
              if (!ctx.state.hit) {
                ctx.state.hit = true; ctx.save();
                const c1 = W.callout(null, { kind: 'good', title: '碰到了', text: '三个滑块、三次旋转连乘，指尖落到了目标上。留意：同一个目标，往往有"肘部朝上"和"肘部朝下"两种碰法——逆运动学的解不止一个。' });
                if (!ctx.more([c1])) text.appendChild(c1);
              }
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 8 应用：透镜组 ================= */
      {
        id: 'lens', kind: 'world', tag: '光学', title: '透镜组的光线矩阵',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '相机镜头、望远镜、显微镜，都是好几片透镜排成一列。光线穿过它们时，每一段只做两件事中的一件：在空气里**直走**，或者在一片透镜上**拐个弯**。',
            '靠近光轴的光线（近轴光线）可以用两个数描述：离光轴的**高度** $y$，和**倾角** $\\theta$（角很小时，用弧度表示的倾角约等于斜率）。',
            '直走一段距离 $d$：高度变成 $y+d\\theta$，倾角不变。穿过一片焦距为 $f$ 的薄透镜：高度不变，倾角变成 $\\theta-y/f$——离光轴越远，拐得越多。两件事都是**线性**的，各是一个 $2\\times2$ 矩阵：',
          ]);
          W.keybox(text, {
            title: '光线矩阵', tex: 'T_d=\\begin{bmatrix}1&d\\\\0&1\\end{bmatrix},\\qquad L_f=\\begin{bmatrix}1&0\\\\-1/f&1\\end{bmatrix}',
            note: '作用在 $\\begin{bmatrix}y\\\\\\theta\\end{bmatrix}$ 上。整组镜头就是矩阵连乘：光先过 $L_1$，所以 $M=L_2\\,T_d\\,L_1$，最先碰到的写在最右边。光学里叫它**光线传输矩阵**，也叫 ABCD 矩阵。',
          });
          U.paras(text, [
            '右图：一束平行光（{x|金}）从左边射入，第一片是焦距 3 的凸透镜（长度单位：厘米，示意）。拖动两片之间的距离 $d$，看出射光线（{b|紫}）在哪里会聚。',
            '乘积 $M$ 的左下角 $C$ 管着整组的焦距：$f=-1/C$。两片贴在一起（$d=0$）时，乘出来 $C=-\\left(\\frac1{f_1}+\\frac1{f_2}\\right)$：**焦距的倒数直接相加**。焦距的倒数叫屈光度（单位：1/米）；配眼镜时说的"300 度"，就是 3 个屈光度。',
            '把第二片换成凹透镜，再把 $d$ 拉到 2 左右：整组的焦距（约 6）比镜筒（从第一片到会聚点约 4）还长。长焦的"摄远镜头"正是这样前凸后凹，把很长的焦距塞进一个短镜筒。',
          ]);

          const F1 = 3, F2 = { cx: 2, cc: -2 };
          let d = 1.5, kind = 'cx';
          const sys = () => {
            const L1 = [[1, 0], [-1 / F1, 1]], T = [[1, d], [0, 1]], L2 = [[1, 0], [-1 / F2[kind], 1]];
            return { L1, T, L2, M: LA.mul(L2, LA.mul(T, L1)) };
          };
          const F = W.figure(fig, { title: '两片透镜', legend: [['gold', '入射光'], ['violet', '出射光'], ['blue', '透镜']] });
          const p = new Plot(F.body, {
            xmin: -3.6, xmax: 12.4, ymin: -1.95, ymax: 1.95, height: 300, grid: false, axes: false,
            draw(p) {
              const c = C(), f2 = F2[kind], S = sys(), A = S.M[0][0], Cc = S.M[1][0];
              p.seg(p.v.xmin, 0, p.v.xmax, 0, { color: c.axis, width: 1, glow: false });
              const lens = (x, convex, lab) => {
                const h = 1.55, w = 0.13, pts = [];
                for (let i = 0; i <= 24; i++) { const y = -h + 2 * h * i / 24, s = (y / h) * (y / h); pts.push([x + (convex ? w * (1 - s) : w * (0.35 + s)), y]); }
                for (let i = 24; i >= 0; i--) { const y = -h + 2 * h * i / 24, s = (y / h) * (y / h); pts.push([x - (convex ? w * (1 - s) : w * (0.35 + s)), y]); }
                p.poly(pts, { fill: Theme.a('blue', 0.2), color: Theme.a('blue', 0.75), width: 1.2, glow: false });
                p.tex('lab' + lab, lab, x, h, { dy: -8, ay: 1, size: 13, color: 'blue' });
              };
              lens(0, true, 'L_1');
              lens(d, f2 > 0, 'L_2');
              const xs = -3.4, xe = p.v.xmax;
              [-1.2, -0.6, 0.6, 1.2].forEach(y0 => {
                const t1 = -y0 / F1, y1 = y0 + d * t1, t2 = t1 - y1 / f2, yE = y1 + (xe - d) * t2;
                p.seg(xs, y0, 0, y0, { color: c.gold, width: 1.8 });
                p.seg(0, y0, d, y1, { color: Theme.a('ink2', 0.8), width: 1.4 });
                p.seg(d, y1, xe, yE, { color: c.violet, width: 1.8 });
              });
              if (d > 0.35) p.measure(0, -1.75, d, -1.75, 'd', { color: c.gold });
              if (Cc < -1e-6) {
                const s = -A / Cc;
                if (s > 0.01 && d + s < xe) {
                  p.dot(d + s, 0, { color: c.violet, r: 4.5 });
                  p.label('会聚', d + s, 0, { dy: -14, align: 'center', size: 11.5, color: c.violet, bg: true });
                }
              }
            },
          });
          const eq = el('div', { class: 'z1c-eq' });
          F.el.insertBefore(eq, F.controls);
          const sd = W.slider({ label: '间距 $d$', min: 0, max: 6, step: 0.05, value: d, color: 'gold', fmt: v => LA.fmt(v, 2) + ' cm', onInput: v => { d = v; upd(); } });
          const sk = W.seg([{ label: '第二片：凸 $f_2=2$', value: 'cx' }, { label: '凹 $f_2=-2$', value: 'cc' }], { value: kind, onChange: v => { kind = v; upd(); } });
          F.controls.append(sk, sd);
          const ro = W.readouts(fig);
          const rf = W.readout('整组焦距 $f=-1/C$', { parent: ro, color: 'violet' });
          const rs = W.readout('会聚点离第二片', { parent: ro, color: 'violet' });
          const rl = W.readout('第一片到会聚点', { parent: ro });
          function upd() {
            const S = sys(), A = S.M[0][0], Cc = S.M[1][0];
            const dec = { dec: 3, color: null };
            eq.innerHTML = U.tex('M=L_2\\,T_d\\,L_1=' + tm(S.L2, dec) + tm(S.T, dec) + tm(S.L1, dec) + '=' + tm(S.M, dec));
            if (Math.abs(Cc) < 1e-6) { rf.set('∞'); rs.set('平行出射'); rl.set('—'); }
            else {
              rf.set(LA.fmt(-1 / Cc, 2) + ' cm');
              const s = -A / Cc;
              if (Cc > 0) { rs.set('发散'); rl.set('—'); }
              else if (s <= 0) { rs.set('先会聚、再散开'); rl.set('—'); }
              else { rs.set(LA.fmt(s, 2) + ' cm'); rl.set(LA.fmt(d + s, 2) + ' cm'); }
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 应用：朋友的朋友 ================= */
      {
        id: 'friends', kind: 'world', tag: '社会学', title: '朋友的朋友',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1967 年，美国社会心理学家米尔格拉姆（Stanley Milgram）做了一个实验：请美国中部的志愿者把一封信转交给远在马萨诸塞州的一位陌生人。规则是：只能寄给自己直接认识的人，再由对方一路转下去。',
            '到达目标的那些信，平均只经过了 5–6 个人。"任意两个人之间，隔着大约六个人就能连上"——后来被概括为"六度分隔"。',
            '谁认识谁，可以记在一张 0/1 表里：第 $i$ 行第 $j$ 列是 1，表示 $i$ 与 $j$ 认识。这张表叫**邻接矩阵** $A$。',
            '$A^2=AA$ 的第 $i$ 行第 $j$ 列是什么？按行乘列：$\\sum_k a_{ik}\\,a_{kj}$。每一项只有在"$i$ 认识 $k$、$k$ 又认识 $j$"时才是 1——所以这个数**正好数出了从 $i$ 经过一个中间人到 $j$ 有几条路**。',
            '同理，$A^3$ 数三步的路。右图是一个示意的小圈子：点两个人（先点的是{x|起点}，后点的是{b|终点}），看看他们之间一步、两步、三步各有几条路；切换 $A$、$A^2$、$A^3$，看整张表怎么变。',
          ]);
          W.callout(text, { kind: 'key', title: '这里的线性代数', text: '矩阵的幂 $A^k$，就是"走一步"这个操作接连做 $k$ 次；行乘列里的"对应相乘再相加"，恰好是在数路径。' });
          W.callout(text, { kind: 'note', title: '预告', text: '把"认识"换成"网页之间的链接"，把 $A$ 乘上很多很多次——一直随手点链接，你最常停在哪些网页上？卷二《不变》里，Google 给网页排名就从这里出发。' });

          const N = 8;
          const POS = [[0.8, 4.7], [2.1, 5.45], [1.25, 3.25], [2.7, 3.95], [3.35, 2.45], [4.7, 2.95], [3.6, 1.05], [4.95, 1.3]];
          const EDGES = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [3, 4], [4, 5], [4, 6], [5, 6], [5, 7], [6, 7]];
          const A1 = adjacency(N, EDGES), A2 = LA.mul(A1, A1), A3 = LA.mul(A2, A1);
          const POW = [A1, A2, A3];
          const GX = 6.15, GY = 5.4, CS = 0.6;
          let kk = 2, si = 0, sj = 3, pickJ = false;
          function dist(i, j) {
            const D = new Array(N).fill(-1); D[i] = 0; const Q = [i];
            while (Q.length) { const a = Q.shift(); for (let b = 0; b < N; b++) if (A1[a][b] && D[b] < 0) { D[b] = D[a] + 1; Q.push(b); } }
            return D[j];
          }
          function walks(i, j, k) {
            const out = [];
            const go = (path) => {
              const last = path[path.length - 1];
              if (path.length === k + 1) { if (last === j) out.push(path.slice()); return; }
              for (let b = 0; b < N; b++) if (A1[last][b]) { path.push(b); go(path); path.pop(); }
            };
            go([i]);
            return out;
          }
          const F = W.figure(fig, { title: '一个小圈子（示意）', legend: [['gold', '起点'], ['violet', '终点与路径']] });
          const p = new Plot(F.body, {
            xmin: 0.1, xmax: 11.1, ymin: 0.35, ymax: 6.15, equal: true, grid: false, axes: false, height: 320, cursor: 'pointer',
            draw(p) {
              const c = C(), P = POW[kk - 1];
              EDGES.forEach(([a, b]) => p.seg(POS[a][0], POS[a][1], POS[b][0], POS[b][1], { color: c.ink2, width: 1.6, alpha: 0.45, glow: false }));
              if (si !== sj) {
                const W0 = walks(si, sj, kk);
                const al = W0.length ? Math.max(0.25, 0.85 / Math.sqrt(W0.length)) : 0;
                W0.forEach((w, n) => {
                  const off = (n - (W0.length - 1) / 2) * 0.05;
                  p.path(w.map(v => [POS[v][0] + off, POS[v][1] + off]), { color: c.violet, width: 3, alpha: al });
                });
              }
              POS.forEach((q, v) => {
                p.circle(q[0], q[1], 0.3, { fill: Theme.c.panel2 || Theme.c.panel, color: v === si ? c.gold : v === sj ? c.violet : Theme.a('ink2', 0.7), width: v === si || v === sj ? 2.6 : 1.3, glow: false });
                p.label(String(v + 1), q[0], q[1], { align: 'center', size: 13, weight: '600', color: v === si ? c.gold : v === sj ? c.violet : c.ink, num: true });
              });
              // 右边：A^k 整张表
              let mx = 1; P.forEach(r => r.forEach(v => { if (v > mx) mx = v; }));
              p.tex('pw', kk === 1 ? 'A' : 'A^' + kk, GX + N * CS / 2, GY + 0.62, { size: 15, color: 'violet' });
              for (let r = 0; r < N; r++) {
                p.label(String(r + 1), GX - 0.22, GY - (r + 0.5) * CS, { align: 'center', size: 10.5, color: r === si ? c.gold : c.muted, num: true });
                p.label(String(r + 1), GX + (r + 0.5) * CS, GY + 0.2, { align: 'center', size: 10.5, color: r === sj ? c.violet : c.muted, num: true });
                for (let q = 0; q < N; q++) {
                  const x0 = GX + q * CS, y0 = GY - (r + 1) * CS, v = P[r][q];
                  const band = r === si || q === sj;
                  p.rect(x0 + 0.03, y0 + 0.03, CS - 0.06, CS - 0.06, { fill: v > 0 ? Theme.a('violet', 0.12 + 0.5 * v / mx) : Theme.a('ink2', band ? 0.1 : 0.04), stroke: false });
                  if (r === si && q === sj) p.rect(x0 + 0.02, y0 + 0.02, CS - 0.04, CS - 0.04, { color: c.gold, width: 2, glow: false });
                  p.label(v ? String(v) : '·', x0 + CS / 2, y0 + CS / 2, { align: 'center', size: 11.5, color: v ? c.ink : c.muted, mono: true, alpha: band ? 1 : 0.75 });
                }
              }
            },
          });
          p.pointer({
            down: (x, y) => {
              const v = POS.findIndex(q => Math.hypot(q[0] - x, q[1] - y) < 0.42);
              if (v >= 0) {
                if (!pickJ) { si = v; pickJ = true; } else { if (v !== si) sj = v; pickJ = false; }
                upd(); return;
              }
              const q = Math.floor((x - GX) / CS), r = Math.floor((GY - y) / CS);
              if (q >= 0 && q < N && r >= 0 && r < N) { si = r; sj = q; pickJ = false; upd(); }
            },
          });
          const seg = W.seg([{ label: '$A$ · 一步', value: 1 }, { label: '$A^2$ · 两步', value: 2 }, { label: '$A^3$ · 三步', value: 3 }], { value: kk, onChange: v => { kk = v; upd(); } });
          F.controls.append(seg);
          F.setCaption('点圆圈选人，或者直接点右边表格里的一格。紫色的线是当前选中的"几步"的全部走法。');
          const ro = W.readouts(fig);
          const r1 = W.readout('一步 $a_{ij}$', { parent: ro, color: 'violet' });
          const r2 = W.readout('两步 $(A^2)_{ij}$', { parent: ro, color: 'violet' });
          const r3 = W.readout('三步 $(A^3)_{ij}$', { parent: ro, color: 'violet' });
          const rD = W.readout('最少隔几步', { parent: ro });
          function upd() {
            r1.set(String(A1[si][sj])); r2.set(String(A2[si][sj])); r3.set(String(A3[si][sj]));
            rD.set(si === sj ? '同一个人' : dist(si, sj) + ' 步');
            r1.setLabel('一步 $a_{' + (si + 1) + (sj + 1) + '}$');
            r2.setLabel('两步 $(A^2)_{' + (si + 1) + (sj + 1) + '}$');
            r3.setLabel('三步 $(A^3)_{' + (si + 1) + (sj + 1) + '}$');
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 趣题：两面镜子 ================= */
      {
        id: 'mirrors', kind: 'puzzle', title: '两面镜子',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '两面镜子都立在原点，夹角 $\\alpha$。右图的{x|金色} F 先在镜子 1 里照一下（关于直线 1 反射），得到的像（虚线）再在镜子 2 里照一下。',
            '先别急着看——两次反射接连做，合起来会是什么变换？',
          ]);
          let a = 18 * D2R, b = 58 * D2R, solved = !!ctx.state.solved, order = 12;
          const OFF = [-0.09, -2.02], SC = 0.72;
          /** 镜 1 到镜 2 的夹角（直线的夹角，规范到 [−90°, 90°)） */
          const alpha = () => { const d = (b - a) / D2R; return ((d + 90) % 180 + 180) % 180 - 90; };
          const first = () => (order === 12 ? a : b), second = () => (order === 12 ? b : a);
          const Mall = () => LA.mul(Fl(second()), Fl(first()));
          const F = W.figure(fig, { title: '照两次镜子', legend: [['gold', '原图'], ['ink', '照一次', 'dash'], ['violet', '照两次']] });
          const p = new Plot(F.body, {
            xmin: -2.9, xmax: 2.9, ymin: -2.2, ymax: 2.2, equal: true, grid: false, axes: false, height: 330,
            draw(p) {
              const c = C();
              gridAt(p, I2, { color: c.ink2, alpha: 0.08, range: 5, axes: true });
              [[a, '镜 1'], [b, '镜 2']].forEach(([t, lab], k) => {
                p.seg(-3.4 * Math.cos(t), -3.4 * Math.sin(t), 3.4 * Math.cos(t), 3.4 * Math.sin(t), { color: c.ink2, width: 2.4, alpha: 0.85, glow: false });
                p.label(lab, 2 * Math.cos(t), 2 * Math.sin(t), { dx: 16, dy: k ? -4 : 12, size: 12, color: c.ink2, bg: true });
              });
              const al = alpha() * D2R;
              p.arc(0, 0, 0.5, a, a + al, { color: c.gold, width: 1.6 });
              p.tex('la', '\\cx{\\alpha}', 0.68 * Math.cos(a + al / 2), 0.68 * Math.sin(a + al / 2), { size: 14 });
              fShape(p, I2, { off: OFF, scale: SC, color: 'gold' });
              fShape(p, Fl(first()), { off: OFF, scale: SC, color: 'ink2', fill: false, dash: [4, 4], alpha: 0.75 });
              if (solved) {
                const M = Mall();
                fShape(p, M, { off: OFF, scale: SC, color: 'violet' });
                const P0 = [OFF[0] + SC * 0.98, OFF[1] + SC * 1.46], r = LA.norm(P0), t0 = Math.atan2(P0[1], P0[0]);
                const rot = Math.atan2(M[1][0], M[0][0]);
                p.arc(0, 0, r, t0, t0 + rot, { color: c.violet, width: 1.4, dash: [5, 4] });
                p.dot(P0[0], P0[1], { color: c.gold, r: 3.5 });
                const P2 = LA.mv(M, P0);
                p.dot(P2[0], P2[1], { color: c.violet, r: 3.5 });
                p.tex('l2a', '\\cb{' + (order === 12 ? '2\\alpha' : '-2\\alpha') + '}', 1.08 * r * Math.cos(t0 + rot / 2), 1.08 * r * Math.sin(t0 + rot / 2), { size: 14, bg: true });
              } else {
                p.labelPx('照两次之后在哪？', p.W - 14, p.H - 16, { align: 'right', size: 12.5, color: c.muted });
              }
            },
          });
          const hd = (get, set) => p.handle({ get, set, color: 'ink2' });
          hd(() => [2 * Math.cos(a), 2 * Math.sin(a)], (x, y) => { a = Math.atan2(y, x); upd(); });
          hd(() => [2 * Math.cos(b), 2 * Math.sin(b)], (x, y) => { b = Math.atan2(y, x); upd(); });
          const seg = W.seg([{ label: '先镜 1，后镜 2', value: 12 }, { label: '先镜 2，后镜 1', value: 21 }], { value: 12, onChange: v => { order = v; upd(); } });
          F.controls.append(seg);
          F.setCaption('拖动镜子上的圆点，改变两面镜子的方向。');
          const ro = W.readouts(fig);
          ro.classList.add('z1c-ro');
          const ra = W.readout('夹角 $\\alpha$', { parent: ro, color: 'gold' });
          const rr = W.readout('合起来', { parent: ro, color: 'violet' });
          const rm = W.readout('合起来的矩阵', { parent: ro, color: 'violet' });
          function upd() {
            seg.style.display = solved ? '' : 'none';
            ra.set(degs(alpha()));
            const M = Mall(), rot = Math.atan2(M[1][0], M[0][0]) / D2R;
            rr.set(solved ? '旋转 ' + degs(rot) : '?');
            rm.set(solved ? TM(M) : '?');
            p.request();
          }
          function reveal() {
            const tmp = el('div');
            U.paras(tmp, [
              '一次反射把图形翻个面（左手变右手）；翻两次，又翻回了正面——剩下的只能是一个**旋转**。转多少？恰好是两面镜子夹角的**两倍**。拖动镜子上的圆点试试：读数里的转角始终是 $2\\alpha$。',
            ]);
            W.keybox(tmp, {
              title: '两次反射 = 一次旋转', tex: 'F_{t_2}\\,F_{t_1}=R_{2(t_2-t_1)}',
              note: '关于倾角为 $t$ 的直线反射：$F_t=\\begin{bmatrix}\\cos2t&\\sin2t\\\\\\sin2t&-\\cos2t\\end{bmatrix}$。用行乘列乘出 $F_{t_2}F_{t_1}$，再用两角和公式化简，就是转 $2(t_2-t_1)$ 的旋转矩阵。',
            });
            U.paras(tmp, ['把次序换过来——先照镜子 2、再照镜子 1——转的方向就反了：$F_{t_1}F_{t_2}=R_{-2(t_2-t_1)}$。又一个 $AB\\ne BA$。']);
            W.callout(tmp, { kind: 'world', title: '万花筒', text: '1816 年，苏格兰物理学家布儒斯特（David Brewster）发明了万花筒，次年取得专利。筒里的镜子夹成 60° 之类的角，图案在镜子之间反射一次又一次：两面镜子夹 60°，一份图案就变成六份，拼出对称的花样。' });
            const els = Array.from(tmp.children);
            if (!ctx.more(els)) els.forEach(e => text.appendChild(e));
          }
          W.quiz(text, {
            q: '两次反射接连做，合起来是什么变换？',
            options: ['还是一次反射', '旋转 $\\alpha$', '旋转 $2\\alpha$', '平移'], answer: 2, cols: 2,
            explain: '对！看右图的紫色 F。', wrongExplain: '是旋转 $2\\alpha$。看右图的紫色 F。',
            onResult: () => { if (!solved) { solved = true; ctx.state.solved = true; ctx.save(); } upd(); reveal(); },
          });
          upd();
        },
      },

      /* ================= 11 高观点：平移也能写成矩阵 ================= */
      {
        id: 'homog', kind: 'deep', title: '平移也能写成矩阵',
        render(body, ctx) {
          /* 第一节：平面上，3×3 矩阵又转又挪 */
          const { text, fig } = L.split(body);
          W.why(text, { title: '一个缺口', text: '平移——把整个图形挪动 $(a,b)$——连原点也挪走了，所以它不是线性变换，没有 $2\\times2$ 矩阵。可游戏、动画里的每个物体都要又转又挪。一串操作想合成一个矩阵，平移却插不进去，怎么办？' });
          U.paras(text, ['办法出奇地简单：**多加一维**。把平面上的点 $(x,y)$ 写成三个数 $(x,y,1)$，然后：']);
          W.keybox(text, {
            title: '平移的矩阵', tex: '\\begin{bmatrix}1&0&a\\\\0&1&b\\\\0&0&1\\end{bmatrix}\\begin{bmatrix}x\\\\y\\\\1\\end{bmatrix}=\\begin{bmatrix}x+a\\\\y+b\\\\1\\end{bmatrix}',
            note: '第三个数 1 什么也不做，只负责把 $a$、$b$ 加进来。',
          });
          U.paras(text, [
            '旋转写成 $\\begin{bmatrix}\\cos\\theta&-\\sin\\theta&0\\\\\\sin\\theta&\\cos\\theta&0\\\\0&0&1\\end{bmatrix}$。"先转再挪"就是两个 $3\\times3$ 矩阵相乘：左上角是旋转，右边一列是平移。',
            '拖动紫色房子的角，或者换成"先挪再转"——矩阵变了，房子也落到别处：平移和旋转的次序同样不能随便换。',
          ]);
          /* 第二节：到三维里看 */
          const S2 = L.split(body);
          U.paras(S2.text, [
            '为什么行得通？到三维里看：这个 $3\\times3$ 矩阵是一个货真价实的**线性**变换，原点不动。它把 $z=0$ 的地面只转不挪，把 $z=1$ 的那张"纸"整体推开——只看 $z=1$ 这张纸，就成了平移。',
            '平移在高一维里，原来是一个剪切。右图的蓝色斜盒子，是单位立方体被同一个矩阵送去的样子：底面只转，顶面又转又挪。',
            '这种写法叫**齐次坐标**。19 世纪 20—30 年代，莫比乌斯（1827）和普吕克为研究射影几何引入了它。',
            '今天的计算机图形学里，每个物体的位置、朝向、大小都存成一个 $4\\times4$ 矩阵（三维再加一维）；从物体到相机再到屏幕，每个顶点都要乘上一串这样的矩阵。',
          ]);

          const HOUSE = [[0, 0], [1, 0], [1, 0.75], [0.5, 1.2], [0, 0.75]].map(q => [q[0] + 0.3, q[1] + 0.2]);
          let th = 35 * D2R, tr = [1.3, 0.55], ord = 'rt';
          const H3 = () => (ord === 'rt' ? LA.mul(T3(tr), R3(th)) : LA.mul(R3(th), T3(tr)));
          const mid = () => (ord === 'rt' ? R3(th) : T3(tr));
          const F = W.figure(fig, { title: '先转再挪（平面上）', legend: [['gold', '原来'], ['ink', '第一步', 'dash'], ['violet', '两步之后']] });
          const p = new Plot(F.body, {
            xmin: -2.4, xmax: 3.3, ymin: -1.1, ymax: 2.7, equal: true, grid: true, axes: true, height: 340, xlabel: '', ylabel: '',
            draw(p) {
              const c = C(), M = H3(), Mm = mid();
              p.poly(HOUSE, { fill: Theme.a('gold', 0.22), color: c.gold, width: 1.4, glow: false });
              p.poly(HOUSE.map(q => ap3(Mm, q)), { color: c.ink2, width: 1.2, dash: [4, 4], alpha: 0.8 });
              const fin = HOUSE.map(q => ap3(M, q));
              p.poly(fin, { fill: Theme.a('violet', 0.26), color: c.violet, width: 1.8, glow: false });
              const a0 = ord === 'rt' ? ap3(Mm, HOUSE[0]) : HOUSE[0], a1 = ord === 'rt' ? fin[0] : ap3(T3(tr), HOUSE[0]);
              p.vec(a0[0], a0[1], a1[0] - a0[0], a1[1] - a0[1], { color: c.gold, width: 1.6, dash: [5, 4], head: 8 });
              p.tex('lt', '\\cx{(a,b)}', (a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2, { dx: 6, dy: 12, ax: 0, size: 13, bg: true });
            },
          });
          p.handle({
            get: () => ap3(H3(), HOUSE[0]),
            set: (x, y) => {
              const H = [U.clamp(x, -2.5, 3.1), U.clamp(y, -1.1, 2.6)];
              if (ord === 'rt') tr = LA.sub(H, ap3(R3(th), HOUSE[0]));
              else { const q = LA.mv(LA.rot2(-th), H); tr = LA.sub(q, HOUSE[0]); }
              upd();
            },
            color: 'violet',
          });
          const sth = W.slider({ label: '转角 $\\theta$', min: -180, max: 180, step: 1, value: 35, fmt: v => Math.round(v) + '°', onInput: v => { th = v * D2R; upd(); } });
          const so = W.seg([{ label: '先转再挪', value: 'rt' }, { label: '先挪再转', value: 'tr' }], { value: ord, onChange: v => { ord = v; upd(); } });
          F.controls.append(so, sth);
          const ro = W.readouts(fig);
          ro.classList.add('z1c-ro');
          const rM = W.readout('$3\\times3$ 矩阵', { parent: ro, color: 'violet' });
          const rT = W.readout('平移 $(a,b)$', { parent: ro, color: 'gold' });

          const view = { yaw: -0.85, pitch: 0.42 };
          const F2 = W.figure(S2.fig, { title: '到三维里看：一个剪切', legend: [['blue', '单位立方体的像'], ['gold', '原来'], ['violet', '变换后']] });
          const q = new Plot(F2.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 360, grid: false, axes: false,
            draw(p) {
              const c = C(), M = H3();
              const cam = LA.camFit(p, view, { fit: 1.85, center: [0.7, 0.7, 0.55] });
              for (let k = -1; k <= 3; k++) {
                LA.line3(p, cam, [[k, -1, 0], [k, 3, 0]], { color: c.ink2, width: 1, alpha: 0.14, glow: false });
                LA.line3(p, cam, [[-1, k, 0], [3, k, 0]], { color: c.ink2, width: 1, alpha: 0.14, glow: false });
              }
              LA.poly3(p, cam, [[-1, -1, 1], [3, -1, 1], [3, 3, 1], [-1, 3, 1]], { fill: c.blue, fillAlpha: 0.06, color: Theme.a('blue', 0.35), width: 1 });
              LA.axes3(p, cam, { len: 1.5, alpha: 0.5 });
              LA.box3(p, cam, M, { color: c.blue, fillAlpha: 0.05 });
              const h0 = HOUSE.map(v => [v[0], v[1], 1]), h1 = HOUSE.map(v => LA.mv(M, [v[0], v[1], 1]));
              h1.forEach(v => LA.line3(p, cam, [[0, 0, 0], v], { color: c.violet, width: 1, alpha: 0.25, dash: [3, 4], glow: false }));
              LA.poly3(p, cam, h0, { fill: c.gold, fillAlpha: 0.22, color: c.gold, width: 1.3 });
              LA.poly3(p, cam, h1, { fill: c.violet, fillAlpha: 0.3, color: c.violet, width: 1.6 });
              LA.dot3(p, cam, 0, 0, 0, { color: c.ink, r: 3.5 });
              const z1 = cam.P(-1, 3, 1);
              p.labelPx('z = 1 这张"纸"', z1[0] + 6, z1[1] - 6, { size: 11.5, color: c.blue });
              const z0 = cam.P(3, -1, 0);
              p.labelPx('z = 0 地面', z0[0] - 4, z0[1] + 14, { size: 11.5, color: c.muted, align: 'right' });
            },
          });
          LA.orbit(q, view);
          const so2 = W.slider({ label: '转角 $\\theta$', min: -180, max: 180, step: 1, value: 35, fmt: v => Math.round(v) + '°', onInput: v => { th = v * D2R; sth.value = v; upd(); } });
          sth.input.addEventListener('input', () => { so2.value = sth.value; });
          F2.controls.append(so2);
          F2.setCaption('底面（$z=0$）只转不挪，顶面（$z=1$）又转又挪：三维里的同一个线性变换。平移量跟着第一节；拖动画面换个角度。');
          function upd() {
            const M = H3();
            rM.set(TM(M, { color: null, dec: 2 }));
            rT.set(pt(tr));
            p.request(); q.request();
          }
          upd();
        },
      },

      /* ================= 12 挑战：乘法练习 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '乘法练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '七道题：乘法的次序、行乘列、形状与运算量、看图写矩阵、交换、旋转，最后回到地球。',
            '每道题第一次就答对记一分：7 分 ✦✦✦，5–6 分 ✦✦，其余 ✦。',
          ]);
          const R90 = TF.r90.M, S1 = TF.sh.M, RS = LA.mul(R90, S1);
          const GP = LA.GPS;
          const QS = [
            { kind: 'mc', title: '次序怎么写', q: '先做 $B$、再做 $A$，合起来的矩阵是？', options: ['$AB$', '$BA$', '$A+B$', '$B-A$'], answer: 0,
              explain: '先做的写在右边、紧挨着 $\\vec x$：$A(B\\vec x)=(AB)\\vec x$。',
              draw(p, rev) {
                const c = C(), x = [1.4, 0.6], B = TF.r90.M, A = TF.sh.M, bx = LA.mv(B, x), abx = LA.mv(A, bx);
                gridAt(p, I2, { color: c.ink2, alpha: 0.1, range: 6 });
                p.vec(0, 0, x[0], x[1], { color: c.gold, width: 2.6 });
                p.tex('q1x', '\\cx{\\vec x}', x[0], x[1], { dx: 10, ax: 0, size: 15 });
                p.vec(0, 0, bx[0], bx[1], { color: c.violet, width: 1.8, dash: [4, 4], alpha: 0.7 });
                p.tex('q1b', '\\cb{B\\vec x}', bx[0], bx[1], { dx: -10, ax: 1, size: 15 });
                p.arc(0, 0, 0.75, Math.atan2(x[1], x[0]), Math.atan2(bx[1], bx[0]), { color: c.ink2, width: 1.2, dash: [3, 3] });
                if (rev) {
                  p.vec(0, 0, abx[0], abx[1], { color: c.violet, width: 2.8 });
                  p.tex('q1a', '\\cb{A(B\\vec x)=(AB)\\vec x}', abx[0], abx[1], { dx: 8, dy: -10, ax: 0, ay: 1, size: 14, bg: true });
                }
              } },
            { kind: 'num', title: '行乘列', q: '$\\begin{bmatrix}1&2\\\\0&1\\end{bmatrix}\\begin{bmatrix}3&0\\\\1&2\\end{bmatrix}$ 第 1 行第 2 列 $=$', ans: 4,
              hint: '第 1 行 $(1,2)$，第 2 列 $(0,2)$：对应相乘再相加。', ansTex: '1\\times0+2\\times2=4',
              sol: '第 1 行 $(1,2)$ 乘第 2 列 $(0,2)$：$1\\times0+2\\times2=4$。右图：第 2 列的配比是 $0$ 和 $2$，所以乘积的第 2 列是 $2\\vec a_2=(4,2)$，它的第 1 个坐标就是 4。',
              draw(p, rev) {
                const c = C(), a1 = [1, 0], a2 = [2, 1];
                gridAt(p, I2, { color: c.ink2, alpha: 0.12, range: 6 });
                p.vec(0, 0, a1[0], a1[1], { color: c.green, width: 2.6 });
                p.vec(0, 0, a2[0], a2[1], { color: c.accent, width: 2.6 });
                p.tex('q2a', '\\ci{\\vec a_1}', a1[0], a1[1], { dy: 12, ay: 0, size: 14 });
                p.tex('q2b', '\\cj{\\vec a_2}', a2[0], a2[1], { dx: -8, dy: -8, ax: 1, ay: 1, size: 14 });
                if (rev) {
                  p.vec(0, 0, 4, 2, { color: c.violet, width: 2.8 });
                  p.seg(4, 2, 4, 0, { color: Theme.a('violet', 0.8), width: 1.2, dash: [4, 4] });
                  p.dot(4, 0, { color: c.violet, r: 4 });
                  p.tex('q2c', '\\cb{2\\vec a_2=(4,2)}', 4, 2, { dx: -6, dy: -10, ax: 1, ay: 1, size: 14, bg: true });
                }
              } },
            { kind: 'num', title: '形状与运算量', q: '$A$ 是 $2\\times3$，$B$ 是 $3\\times4$。按定义算 $AB$，一共要做多少次乘法？', ans: 24,
              hint: '$AB$ 是 $2\\times4$，共 8 个元素；每个元素是 3 对数相乘再相加。', ansTex: '2\\times3\\times4=24',
              sol: '$AB$ 是 $2\\times4$ 的，8 个元素，每个要 3 次乘法：$mnp=2\\times3\\times4=24$ 次。',
              draw(p, rev) {
                const c = C(), blk = (x0, y0, r, k, col, fill) => { for (let i = 0; i < r; i++) for (let j = 0; j < k; j++) p.rect(x0 + j * 0.42, y0 - (i + 1) * 0.42, 0.36, 0.36, { fill: Theme.a(col, fill), color: Theme.a(col, 0.6), width: 1, glow: false }); };
                blk(-2.5, 1.0, 2, 3, 'ink2', 0.12);
                p.label('×', -1.05, 0.58, { align: 'center', size: 20, color: c.muted });
                blk(-0.75, 1.6, 3, 4, 'ink2', 0.12);
                p.label('=', 1.12, 0.58, { align: 'center', size: 20, color: c.muted });
                blk(1.45, 1.0, 2, 4, 'violet', rev ? 0.35 : 0.12);
                p.tex('q7a', '2\\times3', -1.9, -0.2, { size: 15 });
                p.tex('q7b', '3\\times4', 0.07, -0.2, { size: 15 });
                p.tex('q7c', '\\cb{2\\times4}', 2.27, -0.2, { size: 15 });
                if (rev) p.labelPx('8 个元素 × 每个 3 次乘法 = 24', p.W / 2, p.H - 22, { align: 'center', size: 13, color: c.violet, bg: true });
              } },
            { kind: 'mc', title: '看图写矩阵', q: '右图是某个变换之后的网格。看 î、ĵ 落在哪里，它的矩阵是？', cls: 'z1c-q4',
              options: ['$\\begin{bmatrix}0&-1\\\\1&1\\end{bmatrix}$', '$\\begin{bmatrix}1&-1\\\\1&0\\end{bmatrix}$', '$\\begin{bmatrix}0&1\\\\-1&1\\end{bmatrix}$', '$\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}$'], answer: 0,
              explain: 'î 在 $(0,1)$，ĵ 在 $(-1,1)$：两列就是矩阵。它正是"先剪切、再转 90°"的 $RS$；第二个选项是"先转再剪"的 $SR$。',
              draw(p, rev) {
                const c = C();
                gridAt(p, I2, { color: c.ink2, alpha: 0.12, range: 6 });
                gridAt(p, RS, { range: 8 });
                fShape(p, RS);
                basisAt(p, RS);
                if (rev) { p.tex('q3a', '\\ci{(0,1)}', 0, 1, { dx: 10, dy: 12, ax: 0, ay: 0, size: 13, bg: true }); p.tex('q3b', '\\cj{(-1,1)}', -1, 1, { dx: -8, dy: -8, ax: 1, ay: 1, size: 13, bg: true }); }
              } },
            { kind: 'mc', title: '能不能交换', q: '下面哪一对，次序可以随便交换？', options: ['旋转 90° 与剪切', '旋转 30° 与旋转 50°', '剪切与左右翻转', '旋转 90° 与左右翻转'], answer: 1,
              explain: '绕原点的两个旋转，转角相加：先 30° 再 50°，或先 50° 再 30°，都是转 80°。',
              draw(p, rev) {
                const c = C(), A = LA.rot2(30 * D2R), B = LA.rot2(50 * D2R);
                gridAt(p, I2, { color: c.ink2, alpha: 0.12, range: 6 });
                fShape(p, I2, { color: 'gold' });
                if (rev) {
                  fShape(p, LA.mul(A, B), { color: 'violet' });
                  p.arc(0, 0, 1.2, 0, 80 * D2R, { color: c.violet, width: 1.4, dash: [5, 4] });
                  p.labelPx('先 30° 再 50° = 先 50° 再 30° = 转 80°', p.W / 2, p.H - 18, { align: 'center', size: 12.5, color: c.violet, bg: true });
                }
              } },
            { kind: 'mc', title: '两个旋转', q: '$R_{40^\\circ}\\,R_{50^\\circ}$ 等于？', cls: 'z1c-q4',
              options: ['$\\begin{bmatrix}0&-1\\\\1&0\\end{bmatrix}$', '$\\begin{bmatrix}1&0\\\\0&1\\end{bmatrix}$', '$\\begin{bmatrix}0&1\\\\-1&0\\end{bmatrix}$', '$\\begin{bmatrix}-1&0\\\\0&-1\\end{bmatrix}$'], answer: 0,
              explain: '$R_{40^\\circ}R_{50^\\circ}=R_{90^\\circ}$：î 转到 $(0,1)$，ĵ 转到 $(-1,0)$。',
              draw(p, rev) {
                const c = C();
                gridAt(p, I2, { color: c.ink2, alpha: 0.1, range: 4 });
                p.circle(0, 0, 1.5, { color: Theme.a('ink2', 0.35), width: 1, glow: false });
                const t1 = 50 * D2R, t2 = 90 * D2R;
                p.vec(0, 0, 1.5, 0, { color: c.green, width: 2, alpha: 0.4 });
                p.arc(0, 0, 0.5, 0, t1, { color: c.gold, width: 1.6 });
                p.tex('q5a', '\\cx{50^\\circ}', 0.75 * Math.cos(t1 / 2), 0.75 * Math.sin(t1 / 2), { size: 13 });
                p.seg(0, 0, 1.5 * Math.cos(t1), 1.5 * Math.sin(t1), { color: c.green, width: 1.6, dash: [4, 4] });
                p.arc(0, 0, 0.7, t1, t2, { color: c.gold, width: 1.6 });
                p.tex('q5b', '\\cx{40^\\circ}', 0.95 * Math.cos((t1 + t2) / 2), 0.95 * Math.sin((t1 + t2) / 2), { size: 13 });
                if (rev) basisAt(p, LA.scale(LA.rot2(t2), 1.5), {});
              } },
            { kind: 'mc', title: '回到地球', q: '$R=R_x(\\varphi-90^\\circ)\\,R_z(-90^\\circ-\\lambda)$ 把地心坐标换成东北天。$R$ 的**第三行**是哪个方向的单位向量？', options: ['东', '北', '天（头顶正上方）', '地轴（指向北极）'], answer: 2,
              explain: '$R$ 的三行依次是东、北、天。卫星的地心坐标差乘上 $R$，第三个数就是它比你"高"多少——仰角由它算出。',
              draw(p, rev) {
                const cam = LA.camFit(p, { yaw: faceYaw(GP.home.lon), pitch: 0.5 }, { fit: 1.55, center: [0, 0, 0.1] });
                globeDraw(p, cam, LA.eye(3), { lat: GP.home.lat, lon: GP.home.lon, R: 1, L: 0.5, axes: 0, labels: rev, name: '北京' });
              } },
          ];
          let qi = 0, score = 0, revealed = false;
          const F = W.figure(fig, { title: '', legend: [['green', 'î'], ['accent', 'ĵ'], ['gold', '输入'], ['violet', '结果']] });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -2.8, xmax: 4.6, ymin: -1.8, ymax: 2.8, equal: true, grid: false, axes: false, height: 380,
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
            const box = el('div', { class: 'z1c-q' + (qd.cls ? ' ' + qd.cls : '') });
            if (qd.kind === 'num') {
              let wrong = 0;
              W.numInput(box, {
                label: '**' + (i + 1) + '.**　' + qd.q, answer: qd.ans, tol: 1e-6, placeholder: '整数',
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
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '矩阵乘法已经用得很顺手了。' : '记住两件事：先做的写在右边；乘积的每一格是"行乘列"。再做一遍试试。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 13 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：换到你脚下',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '回到终极问题。卫星播报的位置是**地心坐标**：原点在地心，$x$ 轴指向赤道上经度 0° 的那一点，$z$ 轴指向北极。可你关心的是：卫星在我的哪个方向、离地平线多高？',
              '从地心坐标换到你脚下的东、北、天，只要转动地球两次：先绕地轴转经度，再绕东西轴转纬度。两个旋转矩阵一乘，$$R=R_x(\\varphi-90^\\circ)\\,R_z(-90^\\circ-\\lambda),$$它的三行就是{i|东}、{j|北}、{k|天}。拼图第四块：**R · 换到你脚下**。',
              '这背后是本章的一句话：**矩阵相乘，就是变换接连做。**$AB$ 是先做 $B$、再做 $A$；它的每一列是 $A$ 作用在 $B$ 的那一列上；算起来是"行乘列"；次序一般不能交换。',
            ],
            notes: [
              '**矩阵乘法**：$AB=[\\,A\\vec b_1\\;\\;A\\vec b_2\\,]$。先做 $B$ 再做 $A$，从右往左读：$(AB)\\vec x=A(B\\vec x)$。',
              '**行乘列**：$(AB)_{ij}$ 是 $A$ 的第 $i$ 行与 $B$ 的第 $j$ 列对应相乘再相加；$m\\times n$ 乘 $n\\times p$ 得 $m\\times p$。',
              '**次序要紧**：一般 $AB\\ne BA$，但 $(AB)C=A(BC)$。绕原点的两个旋转、两个沿坐标轴的伸缩可以交换；魔方的 $R$ 与 $U$ 不能。',
              '**旋转矩阵** $R_\\theta$ 的两列是 $(\\cos\\theta,\\sin\\theta)$、$(-\\sin\\theta,\\cos\\theta)$；$R_\\alpha R_\\beta=R_{\\alpha+\\beta}$ 展开就是两角和公式。三维里先说清绕哪根轴。',
              '机械臂：指尖是一串旋转连乘再相加；透镜组：光线矩阵连乘，焦距 $f=-1/C$；邻接矩阵的 $A^k$ 数出 $k$ 步的路。',
              '两次反射是一次旋转（转夹角的两倍）；多加一维（齐次坐标），平移也成了矩阵乘法。',
              '**一般形状**：$(AB)_{ij}=\\sum_k a_{ik}b_{kj}$，$m\\times n$ 乘 $n\\times p$ 得 $m\\times p$，要 $mnp$ 次乘法。结合律、分配律成立；$AB=O$ 推不出 $A=O$ 或 $B=O$。',
              '**分块乘法**：划分相容时块像数一样相乘（次序不能换）；分块对角让几组变量各变各的。四维的双旋转 $\\operatorname{diag}(R_\\alpha,R_\\beta)$ 在两个平面里同时转，三维里没有。',
            ],
            next: '下一章：面积的倍数。每个线性变换都把面积放大同样的倍数——这个数叫行列式。卫星在天上摆得好不好，就看它离 0 有多远。',
          });
        },
      },
    ],
  });

  /* 长镜头（f4-compose.js）用的小工具 */
  CH.kit = { I2, SH, ap, gridAt, basisAt, fShape, clipX, TF, twoStep, tm, globeDraw, enuPart, enuR, lonAng, latAng, faceYaw };
})();
