/* =========================================================
   《纵横》附卷 · 第七章 在里面打转（不变子空间与分解）
   ---------------------------------------------------------
   幕表：
    1 jordan       叙事              若尔当的标准形
    2 stay         讲解              跑不出去的子空间                 → 卡 d7-inv
    3 blocks       讲解              拆成几块，各管各的               → 卡 d7-eig、d7-block
      ＋ 长镜头「在里面打转」插在 blocks 之后（js/v4/films/f7-invariant.js）
    5 jordanblock  讲解              拆不开的时候：若尔当块           → 卡 d7-jordan
    6 symmetry     讲解              洛书的八个对称（回到幻方）
    7 water        应用 · 化学 · 光谱  水分子的三种振动
    8 orbitals     应用 · 物理学      为什么是 1、3、5
    9 blur         应用 · 图像处理    模糊只是乘一个数
   10 axis         趣题              转轴与它垂直的平面
   11 cayley       高观点            矩阵满足自己的特征方程
   12 quiz         挑战（3 星）       不变子空间练习
   13 milestone    收获              里程碑：转一转，还在里面
   色彩：空间里的向量（含幻方、轨道、信号）金 · 子空间、不变子空间、第一个直和分量（常数幻方）蓝 ·
         第二个直和分量（不变平面、零和幻方）绿 · 像 A(U)、Ax、输出 紫 · 块外的"干扰"、警示 朱。
   长镜头用到的小工具挂在 Book.byId('invariant').kit 上。
   规格见 zongheng/SPEC-v4.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const D2R = Math.PI / 180;

  Book.card({ id: 'd7-inv', chapter: 'invariant', name: '不变子空间', formula: 'A(\\ck{U})\\subseteq\\ck{U}',
    desc: '$U$ 里的每个向量被 $A$ 送过去以后还在 $U$ 里：变换在 $U$ 里打转、跑不出去，可以单独研究。$\\{\\vec 0\\}$ 和整个空间总是不变的；一维的不变子空间就是特征直线。' });
  Book.card({ id: 'd7-eig', chapter: 'invariant', name: '特征子空间是不变的', formula: 'A\\ck{\\vec v}=\\lambda\\ck{\\vec v}\\ \\Rightarrow\\ A(c\\,\\ck{\\vec v})=\\lambda\\,(c\\,\\ck{\\vec v})',
    desc: '同一个特征值的所有特征向量（连同 $\\vec 0$）组成的子空间，被 $A$ 送回它自己。反过来，不变的直线一定是特征直线；可二维的不变子空间里不一定有不变的直线（里面可能是一个旋转）。' });
  Book.card({ id: 'd7-block', chapter: 'invariant', name: '分块对角', formula: 'V=\\ck{U_1}\\oplus\\ci{U_2}\\ \\Rightarrow\\ [A]=\\begin{bmatrix}\\ck{A_1}&0\\\\0&\\ci{A_2}\\end{bmatrix}',
    desc: '空间拆成几个不变子空间的直和，用各块的基拼成一组基，矩阵就分块对角：每一块是 $A$ 在那个子空间里的样子。洛书的 8 个对称在卢卡斯坐标 $(c,a,b)$ 下都是 $[\\,1\\,]\\oplus[\\,2\\times2\\,]$。' });
  Book.card({ id: 'd7-jordan', chapter: 'invariant', name: '若尔当块', formula: 'J=\\begin{bmatrix}\\lambda&1\\\\0&\\lambda\\end{bmatrix},\\quad J^k=\\begin{bmatrix}\\lambda^k&k\\lambda^{k-1}\\\\0&\\lambda^k\\end{bmatrix}',
    desc: '特征直线不够用时（剪切），取广义特征向量 $\\vec w$ 与 $\\vec v=(A-\\lambda I)\\vec w$ 作基，就得到若尔当块。若尔当 1870 年证明：任何方阵（允许复数）都能拆成这样一块块的若尔当块。' });

  /* 本章额外的几条样式（只用 style.css 里已有的变量） */
  if (!document.getElementById('css-z4-invariant')) {
    document.head.appendChild(el('style', { id: 'css-z4-invariant', text: [
      '.z4i-eq { padding: 8px 14px 9px; border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); text-align: center; font-size: 14.5px; color: var(--ink); overflow-x: auto; overflow-y: hidden; }',
      '.z4i-eq .katex { font-size: 1em; }',
      '.z4i-eq .z4i-nm { display: inline-block; margin-right: .8em; font: 500 12px/1.5 var(--sans); letter-spacing: .04em; color: var(--muted); vertical-align: middle; }',
      '.z4i-q .num-input { margin: .2em 0 .4em; }',
      '.z4i-q .quiz-opt .katex { font-size: .95em; }',
      '.z4i-gal { display: grid; grid-template-columns: repeat(4, minmax(0, 4.6em)); gap: 8px 10px; margin: .3em 0 .9em; }',
      '.z4i-sq { display: grid; grid-template-columns: repeat(3, 1fr); border: 1px solid var(--rule); border-radius: 5px; overflow: hidden; background: var(--panel); }',
      '.z4i-sq span { font: 500 12.5px/1.75 var(--mono); text-align: center; color: var(--ink); border-right: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); border-bottom: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); }',
      '.z4i-sq span:nth-child(3n) { border-right: 0; }',
      '.z4i-sq span:nth-child(n+7) { border-bottom: 0; }',
      '.z4i-sq.lo { border-color: var(--gold); box-shadow: 0 0 0 1px var(--gold-line); }',
      '.z4i-sq.lo span { color: var(--gold); }',
    ].join('\n') }));
  }

  /* =========================================================
     小工具
     ========================================================= */
  const more = (ctx, text, els) => { els = [].concat(els); if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const tnum = (v, d = 2) => LA.fmt(v, d).replace('−', '-');
  const unit = v => { const n = LA.norm(v) || 1; return v.map(x => x / n); };
  const zpos = d => (d[2] < 0 ? d.map(x => -x) : d);
  const mv2 = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]];
  const det2 = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const inv2 = M => { const d = det2(M); if (Math.abs(d) < 1e-9) return null; return [[M[1][1] / d, -M[0][1] / d], [-M[1][0] / d, M[0][0] / d]]; };
  const vstr = (v, d = 2) => '(' + v.map(x => LA.fmt(x, d)).join(', ') + ')';
  /** 2×2 矩阵的 TeX（可给每列上色） */
  function texM2(M, o = {}) {
    const d = o.d != null ? o.d : 2, mac = o.cols || ['', ''];
    return '\\begin{bmatrix}' + M.map(r => r.map((v, j) => (mac[j] ? mac[j] + '{' + tnum(v, d) + '}' : tnum(v, d))).join('&')).join('\\\\') + '\\end{bmatrix}';
  }
  /**
   * 按块上色的矩阵：blk[i] 是第 i 个基向量所在的块；块内按块号取色（蓝、绿、紫），块外的非零数用朱色，块外的 0 用灰色。
   */
  function blockTex(M, blk, o = {}) {
    const d = o.d != null ? o.d : 2, COL = ['\\ck', '\\ci', '\\cb'];
    return '\\begin{bmatrix}' + M.map((r, i) => r.map((v, j) => {
      const s = tnum(Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v, d);
      if (blk[i] === blk[j]) return COL[blk[i] % 3] + '{' + s + '}';
      return Math.abs(v) < 0.5 * Math.pow(10, -d) ? '\\cm{0}' : '\\ct{' + s + '}';
    }).join('&')).join('\\\\') + '\\end{bmatrix}';
  }
  /** 图框里、画布下方的一行公式 */
  function eqStrip(F) {
    const d = el('div', { class: 'z4i-eq' });
    F.el.insertBefore(d, F.controls);
    let last = null;
    d.set = html => { if (html !== last) { last = html; d.innerHTML = html; } };
    return d;
  }
  /** 变换后的网格（同卷二）：整数格线经 M 送过去 */
  function warpGrid(p, M, o = {}) {
    const c = C(), g = p.ctx, al = (o.alpha != null ? o.alpha : 1) * p.ga;
    if (al <= 0.003) return;
    const v = p.v, corners = [[v.xmin, v.ymin], [v.xmax, v.ymin], [v.xmin, v.ymax], [v.xmax, v.ymax]];
    let R = Math.max(...corners.map(q => Math.max(Math.abs(q[0]), Math.abs(q[1]))));
    const Mi = inv2(M);
    if (Mi && Math.abs(det2(M)) > 2e-3) R = Math.max(R, ...corners.map(q => { const w = mv2(Mi, q); return Math.max(Math.abs(w[0]), Math.abs(w[1])); }));
    else R *= 4;
    R = Math.min(Math.ceil(R) + 1, 40);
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
    lines(ks); g.strokeStyle = o.color || c.blue; g.globalAlpha = al * 0.4; g.lineWidth = 1; g.stroke();
    if (o.axes !== false) { lines([0]); g.strokeStyle = c.ink; g.globalAlpha = al * 0.55; g.lineWidth = 1.4; g.stroke(); }
    g.restore();
  }
  /** 箭头尖外侧的 KaTeX 标签 */
  function tipLabel(p, key, tex, v, o = {}) {
    const px = p.X(v[0]), py = p.Y(v[1]), dx = px - p.X(0), dy = py - p.Y(0), L = Math.hypot(dx, dy), off = o.off || 16;
    const ux = L > 4 ? dx / L : 0.7, uy = L > 4 ? dy / L : -0.7;
    p.texPx(key, tex, px + ux * off, py + uy * off, { size: o.size || 15, color: o.color, alpha: o.alpha, bg: o.bg });
  }
  const plane2 = o => Object.assign({ grid: true, axes: false, ticks: false, xlabel: '', ylabel: '', xstep: 1, ystep: 1, minor: false, equal: true }, o);

  /* ---------- 三维 ---------- */
  function axes3m(p, cam, len, o = {}) {
    const c = C(), al = o.alpha != null ? o.alpha : 0.7;
    [[len, 0, 0], [0, len, 0], [0, 0, len]].forEach((e, i) => {
      LA.line3(p, cam, [LA.scale(e, -0.45), e], { color: c.axis, width: 1, alpha: al, glow: false });
      const q = cam.P(e[0] * 1.08, e[1] * 1.08, e[2] * 1.08);
      p.labelPx('xyz'[i], q[0], q[1], { size: 12, color: c.muted, align: 'center', alpha: al });
    });
  }
  /** 过原点、由 u、v 张成的一块平行四边形 ±R */
  function sheet(p, cam, u, v, R, col, o = {}) {
    const a = o.alpha != null ? o.alpha : 1;
    const P = (s, t) => LA.add(LA.scale(u, s), LA.scale(v, t));
    LA.poly3(p, cam, [P(-R, -R), P(R, -R), P(R, R), P(-R, R)], { fill: col, fillAlpha: (o.fillAlpha || 0.12) * a, color: col, width: o.width || 1, alpha: 0.65 * a, glow: false });
    if (o.grid) {
      const n = o.grid;
      for (let k = -n; k <= n; k++) {
        const s = R * k / n;
        LA.line3(p, cam, [P(s, -R), P(s, R)], { color: col, width: 1, alpha: 0.22 * a, glow: false });
        LA.line3(p, cam, [P(-R, s), P(R, s)], { color: col, width: 1, alpha: 0.22 * a, glow: false });
      }
    }
  }
  const line3d = (p, cam, d, L, o) => LA.line3(p, cam, [LA.scale(d, -L), LA.scale(d, L)], o);
  function lab3(p, cam, key, tex, q, dx, dy, o = {}) { const s = cam.P(q[0], q[1], q[2]); p.texPx(key, tex, s[0] + dx, s[1] + dy, Object.assign({ size: 15 }, o)); }
  /** 绕单位轴 k 转 th（罗德里格斯公式） */
  function rodrigues(k, th) {
    const [x, y, z] = unit(k), c = Math.cos(th), s = Math.sin(th), q = 1 - c;
    return [[c + x * x * q, x * y * q - z * s, x * z * q + y * s], [y * x * q + z * s, c + y * y * q, y * z * q - x * s], [z * x * q - y * s, z * y * q + x * s, c + z * z * q]];
  }
  /** 与单位法向量 n 垂直的两个单位向量 */
  function planeBasis(n) {
    const a = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    const e1 = unit(LA.cross(n, a));
    return [e1, LA.cross(n, e1)];
  }
  /** 拖动画布旋转视角，但落在 inside(px, py) 区域里的拖动交给 onInside */
  function orbitWith(p, view, inside, onInside) {
    let last = null, ins = false;
    p.pointer({
      down: (x, y, e) => {
        const px = p.X(x), py = p.Y(y);
        if (inside && inside(px, py)) { ins = true; onInside(px, py); return true; }
        last = [e.clientX, e.clientY]; return true;
      },
      move: (x, y, pressed, e) => {
        if (!pressed) return;
        if (ins) { onInside(p.X(x), p.Y(y)); return; }
        if (!last) return;
        view.yaw += (e.clientX - last[0]) * 0.01;
        view.pitch = U.clamp(view.pitch + (e.clientY - last[1]) * 0.008, -0.2, 1.45);
        last = [e.clientX, e.clientY];
        p.request();
      },
      up: () => { last = null; ins = false; },
    });
  }

  /* =========================================================
     本章的三维变换：一条不变直线 U = span(u) ⊕ 一个不变平面 V = span(v, w)
     A = P · diag(λ, r·R(θ)) · P⁻¹，P = [u v w]。平面里是"转 θ、缩成 r 倍"（复特征值），所以平面里没有不变直线。
     ========================================================= */
  const KIT = (() => {
    const u = [0.35, 0.25, 1], v = [1, 0, 0.3], w = [0.2, 1, -0.25];
    const lam = 1.25, r = 0.92, th = 38 * D2R;
    const P = LA.T([u, v, w]), Pi = LA.inv(P);
    const Bs = s => {
      const k = Math.pow(r, s), cs = Math.cos(s * th), sn = Math.sin(s * th);
      return [[Math.pow(lam, s), 0, 0], [0, k * cs, -k * sn], [0, k * sn, k * cs]];
    };
    /** A 的 s 次幂（s 可以是小数：连续的动画） */
    const pow = s => LA.mul(LA.mul(P, Bs(s)), Pi);
    const A = pow(1);
    /** 从标准基（t = 0）渐变到 (u, v, w)（t = 1）的基矩阵；整段路上都可逆 */
    const basisAt = t => LA.add(LA.scale(LA.eye(3), 1 - t), LA.scale(P, t));
    const inBasis = t => { const B = basisAt(t); return LA.mul(LA.mul(LA.inv(B), A), B); };
    const split = x => { const c = LA.mv(Pi, x); return { c, xu: LA.scale(u, c[0]), xv: LA.add(LA.scale(v, c[1]), LA.scale(w, c[2])) }; };
    return { u, v, w, lam, r, th, P, Pi, A, pow, basisAt, inBasis, split, nV: zpos(unit(LA.cross(v, w))) };
  })();

  /* ---------- 叙事幕的 6×6 矩阵：A = P J P⁻¹（P 是整数矩阵、行列式 1，所以 A 也是整数矩阵） ---------- */
  const J6 = (() => {
    const P = [[1, 0, 0, 0, -1, 0], [1, -1, 0, 0, 0, 1], [1, -1, 1, 0, 0, 1], [0, 0, 0, 1, -1, 0], [0, 0, 0, 0, 1, 0], [0, -1, -1, 1, 0, 0]];
    const J = [[2, 0, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0], [0, 0, 1, 0, 0, 0], [0, 0, 0, -1, 1, 0], [0, 0, 0, 0, -1, 1], [0, 0, 0, 0, 0, -1]];
    const A = LA.mul(LA.mul(P, J), LA.inv(P)).map(r => r.map(Math.round));
    const at = t => { const B = LA.add(LA.scale(LA.eye(6), 1 - t), LA.scale(P, t)); return LA.mul(LA.mul(LA.inv(B), A), B); };
    return { P, J, A, at, blk: [0, 1, 1, 2, 2, 2], lams: ['2', '1', '−1'] };
  })();

  /* ---------- 幻方：正方形的 8 个对称，卢卡斯坐标 (c, a, b) ---------- */
  const MG = (() => {
    const M = LA.MAGIC;
    const rot = X => X.map((r, i) => r.map((_, j) => X[2 - j][i]));      // 顺时针转 90°
    const flip = X => X.map((r, i) => r.map((_, j) => X[i][2 - j]));     // 左右翻
    const flat = X => X.flat();
    const BV = M.basis3.map(flat);
    /** 一个 3×3 幻方在基 (全 1, M_a, M_b) 下的坐标 (c, a, b)；不是幻方时返回 null */
    const coords = X => { const r = LA.inSpan(BV, flat(X)); return r.ok ? r.c : null; };
    /** 变换 g 在卢卡斯坐标下的矩阵：第 j 列是第 j 个基幻方的像的坐标 */
    const matOf = g => LA.T(M.basis3.map(B => coords(g(B))));
    const IDX = [[0, 1, 2], [3, 4, 5], [6, 7, 8]];
    const key = X => flat(X).join(',');
    const NAMES = {};
    const id = X => X, r2 = X => rot(rot(X)), r3 = X => rot(rot(rot(X)));
    [[id, '不动'], [rot, '顺时针转 90°'], [r2, '转 180°'], [r3, '逆时针转 90°'],
      [flip, '左右翻'], [X => flip(r2(X)), '上下翻'], [X => flip(rot(X)), '沿主对角线翻'], [X => flip(r3(X)), '沿副对角线翻']]
      .forEach(([g, nm]) => { NAMES[key(g(IDX))] = nm; });
    const name = perm => NAMES[key(perm)] || '';
    return { M, rot, flip, coords, matOf, IDX, key, name, R90: matOf(rot), FLIP: matOf(flip), R180: matOf(r2) };
  })();
  /** 画一个 3×3 数阵（像素坐标，中心 cx、cy）。o: { rot（屏幕上顺时针的弧度）, sx（左右翻的进度：1 → −1）, color, alpha, dec, size, fill, lineColor } */
  function drawSquare(p, X, cx, cy, cell, o = {}) {
    const c = C(), a = (o.alpha != null ? o.alpha : 1);
    if (a <= 0.003) return;
    const th = o.rot || 0, sx = o.sx != null ? o.sx : 1, cs = Math.cos(th), sn = Math.sin(th);
    const T = (dx, dy) => { const x = dx * sx; return [cx + x * cs - dy * sn, cy + x * sn + dy * cs]; };
    p.px(g => {
      g.globalAlpha = a * p.ga;
      const h = 1.5 * cell, corners = [T(-h, -h), T(h, -h), T(h, h), T(-h, h)];
      g.beginPath(); corners.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath();
      g.fillStyle = o.fill || Theme.a('panel2', 0.75); g.fill();
      g.strokeStyle = o.lineColor || c.ink2; g.lineWidth = 1.2; g.stroke();
      g.globalAlpha = a * p.ga * 0.55; g.lineWidth = 1; g.beginPath();
      for (const k of [-0.5, 0.5]) {
        let q1 = T(k * cell, -h), q2 = T(k * cell, h); g.moveTo(q1[0], q1[1]); g.lineTo(q2[0], q2[1]);
        q1 = T(-h, k * cell); q2 = T(h, k * cell); g.moveTo(q1[0], q1[1]); g.lineTo(q2[0], q2[1]);
      }
      g.stroke();
    });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const q = T((j - 1) * cell, (i - 1) * cell), v = X[i][j];
      p.labelPx(Math.abs(v - Math.round(v)) < 1e-6 ? LA.fmt(v, 0) : LA.fmt(v, o.dec != null ? o.dec : 1), q[0], q[1],
        { size: o.size || Math.round(cell * 0.4), num: true, weight: '500', color: o.color || c.ink, align: 'center', alpha: a });
    }
  }

  /* =========================================================
     各幕
     ========================================================= */
  const CH = Book.chapter({
    id: "invariant",
    title: "在里面打转",
    subtitle: "不变子空间与分解",
    blurb: "把一个变换拆成几块互不干扰的小变换。",
    question: "洛书转 90°、翻一面，还是幻方。**一个变换在某个子空间里打转、跑不出去，这能帮我们看清什么？**",
    outro: "特征子空间、不变子空间把空间拆成直和，变换在每一块里各管各的：这就是分解的意义。",
    scenes: [
      /* ================= 1 叙事：若尔当的标准形 ================= */
      {
        id: 'jordan', kind: 'story', title: '若尔当的标准形',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1870 年，32 岁的法国数学家**若尔当**（Camille Jordan）出版了《置换与代数方程论》。这部六百多页的书是最早系统讲述伽罗瓦理论的著作之一：一个方程的几个根，怎样互相调换位置。',
            '书里要处理大量的"线性替换"——今天叫线性变换，写出来就是一个方阵。若尔当证明：**只要换一组合适的基，任何一个方阵都能化成沿对角线排开的一块块小方阵，块外全是 0**；每一块的对角线上是同一个数，紧挨着的上方是一串 1。这就是今天所说的**若尔当标准形**。',
            '差不多同时，德国的魏尔斯特拉斯在 1868 年研究双线性型时，用"初等因子"得到了与之等价的结果；1874 年，若尔当与克罗内克还为这两种说法孰优孰劣争论过一场。',
            '右图是一个看上去毫无规律的 $6\\times6$ 整数矩阵。拖动"换基"滑块，或者按"播放"，把标准基一点点换成若尔当的那组基：块外的数一个个变成 0，矩阵碎成三块。',
            '每一块管着空间里的一部分：那一部分里的向量，变换以后**还在那一部分里**，跑不出去。这样的子空间叫**不变子空间**。三块互不干扰，一个 6 维的问题就拆成了 1 维、2 维、3 维的三个小问题。',
            '洛书转 90°、翻一面，还是幻方——幻方空间就是这些变换的一个不变子空间。这一章最后就回到它。',
          ]);

          let t = 0, anim = null;
          const n = 6;
          const F = W.figure(fig, { title: '换一组基，矩阵碎成小块', legend: [['blue', '一块 = 一个不变子空间'], ['accent', '块外的数']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 350, grid: false, axes: false,
            draw(p) {
              const c = C(), M = J6.at(t), B = J6.blk;
              const cell = Math.max(16, Math.min((p.W - 36) / n, (p.H - 62) / n)), x0 = (p.W - cell * n) / 2, y0 = 16;
              const k = U.smooth((t - 0.55) / 0.45);
              p.px(g => {
                for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
                  const v = M[i][j], inb = B[i] === B[j], s = Math.min(1, Math.abs(v) / 3);
                  g.fillStyle = Theme.a(inb ? 'blue' : 'accent', Math.abs(v) < 0.02 ? 0.02 : (inb ? 0.06 + 0.2 * s : 0.05 + 0.24 * s * (1 - 0.5 * k)));
                  g.fillRect(x0 + j * cell + 1, y0 + i * cell + 1, cell - 2, cell - 2);
                }
              });
              for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
                const v = M[i][j], inb = B[i] === B[j], zero = Math.abs(v) < 0.02;
                const s = Math.abs(v - Math.round(v)) < 0.015 ? LA.fmt(Math.round(v), 0) : LA.fmt(v, 1);
                p.labelPx(zero ? '0' : s, x0 + (j + 0.5) * cell, y0 + (i + 0.5) * cell, {
                  size: Math.max(10, Math.min(14, cell * 0.3)), mono: true, align: 'center',
                  color: zero ? c.muted : inb ? c.ink : c.accent, alpha: zero ? 0.4 : 1,
                });
              }
              // 三块的框与各块的特征值
              [[0, 0], [1, 2], [3, 5]].forEach(([a, b], q) => {
                if (k <= 0.01) return;
                p.px(g => {
                  g.globalAlpha = k * p.ga; g.strokeStyle = c.blue; g.lineWidth = 2;
                  g.strokeRect(x0 + a * cell + 0.5, y0 + a * cell + 0.5, (b - a + 1) * cell - 1, (b - a + 1) * cell - 1);
                });
                p.labelPx('λ = ' + J6.lams[q], x0 + (a + b + 1) / 2 * cell, y0 + n * cell + 16, { size: 12, color: c.blue, align: 'center', alpha: k });
              });
              p.labelPx(t < 0.01 ? '标准基' : t > 0.99 ? '若尔当的基' : '换基中……', 12, p.H - 12, { size: 11, color: c.muted });
            },
          });
          const sl = W.slider({ label: '换基', min: 0, max: 1, step: 0.01, value: 0, color: 'blue', fmt: v => (v < 0.005 ? '标准基' : v > 0.995 ? '若尔当基' : LA.fmt(v, 2)), onInput: v => { stop(); setT(v); } });
          const play = W.playBtn(on => {
            if (!on) { stop(); return; }
            const t0 = t >= 0.995 ? 0 : t;
            anim = U.tween(3800 * (1 - t0) + 200, e => setT(t0 + (1 - t0) * e), () => { anim = null; play.playing = false; }, U.sine);
          }, { small: true });
          function stop() { if (anim) { anim.stop(); anim = null; } play.playing = false; }
          F.controls.append(sl, play);
          F.setCaption('画的是 $B^{-1}AB$：$B$ 的各列是新的基向量，从标准基渐变到若尔当找到的那组基。');
          const ro = W.readouts(fig);
          const rOff = W.readout('块外最大的数', { parent: ro, color: 'accent' });
          const rNz = W.readout('非零的数', { parent: ro });
          const rB = W.readout('块', { parent: ro, color: 'blue' });
          function setT(v) {
            t = U.clamp(v, 0, 1); sl.value = t;
            const M = J6.at(t);
            let off = 0, nz = 0;
            M.forEach((r, i) => r.forEach((x, j) => { if (Math.abs(x) > 0.02) nz++; if (J6.blk[i] !== J6.blk[j]) off = Math.max(off, Math.abs(x)); }));
            rOff.set(LA.fmt(off, 2)); rNz.set(nz + ' / 36');
            rB.set(t > 0.995 ? '1 + 2 + 3' : '—');
            p.request();
          }
          setT(0);
        },
      },

      /* ================= 2 讲解：跑不出去的子空间 ================= */
      {
        id: 'stay', kind: 'lesson', title: '跑不出去的子空间',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '一个 $3\\times3$ 矩阵把空间里的点挪来挪去，看上去一团乱麻。想看清它，先找它的"地盘"：有没有一条直线、一个平面，变换以后**还落在自己里面**？如果有，变换在那里只是打转、跑不出去，就能把那一块单独拿出来研究。' });
          U.paras(text, [
            '右图是三维空间里的一个变换 $A$。{k|蓝色}的是一个过原点的子空间 $\\ck{U}$——一条直线或一个平面；{b|紫色}的是它的像 $\\cb{A(U)}$：把 $U$ 里的每个向量都用 $A$ 送过去，落到的地方。{x|金点}是 $U$ 里的几个向量，紫点是它们的像。',
            '在右下角的"方向盘"里拖动白点，转动 $U$（选"平面"时，白点是平面的法线方向）。方向盘上越亮的地方，$A(U)$ 离 $U$ 越近。',
            '把 $A(U)$ 转到和 $U$ 重合——它会被吸住，紫色消失。直线、平面各找一个。拖动画面的其余地方，可以换个角度看。',
          ]);

          const A = KIT.A, AiT = LA.T(LA.inv(A));
          const TGT = { line: zpos(unit(KIT.u)), plane: KIT.nV };
          const START = { line: unit([0.62, -0.5, 0.6]), plane: unit([0.5, -0.62, 0.6]) };
          /** U 与 A(U) 的夹角（度）：直线看方向，平面看法线（A(U) 的法线是 A⁻ᵀn） */
          const misAng = (m, d) => { const y = LA.mv(m === 'line' ? A : AiT, d); return Math.acos(Math.min(1, Math.abs(LA.dot(d, y)) / LA.norm(y))) / D2R; };
          const HEAT = {};
          function heat(m) {
            if (HEAT[m]) return HEAT[m];
            const G = 34, cells = [];
            for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
              const X = -1 + (i + 0.5) * 2 / G, Y = -1 + (j + 0.5) * 2 / G;
              if (X * X + Y * Y > 1.02) continue;
              const z = Math.sqrt(Math.max(0, 1 - X * X - Y * Y));
              cells.push([X, Y, misAng(m, unit([X, Y, z]))]);
            }
            return (HEAT[m] = { G, cells });
          }
          let mode = 'line', dir = START.line.slice(), said = 0;
          const found = { line: false, plane: false };
          const view = { yaw: -0.75, pitch: 0.62 };
          const disc = p => { const R = Math.max(38, Math.min(64, Math.min(p.W, p.H) * 0.18)); return { R, cx: p.W - R - 14, cy: p.H - R - 14 }; };
          const F = W.figure(fig, { title: '它把 U 送回自己吗？', legend: [['blue', '$U$'], ['violet', '$A(U)$'], ['gold', '$U$ 里的向量']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 380, grid: false, axes: false,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 1.85, center: [0, 0, 0.15], dy: -18 });
              const inv = misAng(mode, dir) < 0.05;
              axes3m(p, cam, 1.7, { alpha: 0.55 });
              if (mode === 'line') {
                const d = dir, du = unit(LA.mv(A, d));
                if (!inv) line3d(p, cam, du, 2.5, { color: c.violet, width: 1.8, alpha: 0.85 });
                line3d(p, cam, d, 2.5, { color: c.blue, width: inv ? 3.2 : 2.2, alpha: 0.95 });
                [-1.6, -0.8, 0.8, 1.6].forEach(s => {
                  const q = LA.scale(d, s), Aq = LA.mv(A, q);
                  if (!inv) LA.line3(p, cam, [q, Aq], { color: c.ink2, width: 1, dash: [3, 4], alpha: 0.55, glow: false });
                  LA.dot3(p, cam, q[0], q[1], q[2], { color: c.gold, r: 3.6, glow: false });
                  LA.dot3(p, cam, Aq[0], Aq[1], Aq[2], { color: inv ? c.blue : c.violet, r: 3.6, glow: false });
                });
                const x = LA.scale(d, 1.1), Ax = LA.mv(A, x);
                LA.arrow3(p, cam, [0, 0, 0], Ax, { color: inv ? c.blue : c.violet, width: 2.6 });
                LA.arrow3(p, cam, [0, 0, 0], x, { color: c.gold, width: 2.6 });
                lab3(p, cam, 'x', '\\cx{\\vec x}', x, 12, 10);
                lab3(p, cam, 'Ax', inv ? '\\ck{A\\vec x=' + tnum(KIT.lam) + '\\vec x}' : '\\cb{A\\vec x}', Ax, 14, -10, { bg: inv });
                lab3(p, cam, 'U', '\\ck{U}', LA.scale(d, 2.5), 10, -8);
                if (!inv) lab3(p, cam, 'AU', '\\cb{A(U)}', LA.scale(du, 2.5), 10, 8);
              } else {
                const [e1, e2] = planeBasis(dir), Ae1 = LA.mv(A, e1), Ae2 = LA.mv(A, e2);
                if (!inv) sheet(p, cam, Ae1, Ae2, 1.3, c.violet, { fillAlpha: 0.1 });
                sheet(p, cam, e1, e2, 1.3, c.blue, { fillAlpha: inv ? 0.2 : 0.13, grid: 2, width: inv ? 2 : 1 });
                [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9], [0, 0.95], [0.95, 0], [0, -0.95], [-0.95, 0]].forEach(([s, r]) => {
                  const q = LA.add(LA.scale(e1, s), LA.scale(e2, r)), Aq = LA.mv(A, q);
                  if (!inv) LA.line3(p, cam, [q, Aq], { color: c.ink2, width: 1, dash: [3, 4], alpha: 0.5, glow: false });
                  LA.dot3(p, cam, q[0], q[1], q[2], { color: c.gold, r: 3.4, glow: false });
                  LA.dot3(p, cam, Aq[0], Aq[1], Aq[2], { color: inv ? c.blue : c.violet, r: 3.4, glow: false });
                });
                const x = LA.add(LA.scale(e1, 0.95), LA.scale(e2, 0.55)), Ax = LA.mv(A, x);
                LA.arrow3(p, cam, [0, 0, 0], Ax, { color: inv ? c.blue : c.violet, width: 2.6 });
                LA.arrow3(p, cam, [0, 0, 0], x, { color: c.gold, width: 2.6 });
                lab3(p, cam, 'x', '\\cx{\\vec x}', x, 12, 10);
                lab3(p, cam, 'Ax', inv ? '\\ck{A\\vec x}' : '\\cb{A\\vec x}', Ax, 14, -10);
                lab3(p, cam, 'U', '\\ck{U}', LA.add(LA.scale(e1, 1.3), LA.scale(e2, 1.3)), 8, -8);
                if (!inv) lab3(p, cam, 'AU', '\\cb{A(U)}', LA.add(LA.scale(Ae1, -1.3), LA.scale(Ae2, 1.3)), -8, -8);
              }
              // 方向盘：从正上方看的上半个球面
              const D = disc(p), H = heat(mode), cs = 2 * D.R / H.G;
              p.px(g => {
                g.fillStyle = Theme.a('panel', 0.9); g.beginPath(); g.arc(D.cx, D.cy, D.R + 7, 0, 2 * Math.PI); g.fill();
                g.save(); g.beginPath(); g.arc(D.cx, D.cy, D.R, 0, 2 * Math.PI); g.clip();
                H.cells.forEach(([X, Y, a]) => { g.fillStyle = Theme.a('blue', 0.03 + 0.6 * Math.exp(-a / 9)); g.fillRect(D.cx + X * D.R - cs / 2, D.cy - Y * D.R - cs / 2, cs + 0.6, cs + 0.6); });
                g.restore();
                g.strokeStyle = c.ink2; g.globalAlpha = 0.55 * p.ga; g.lineWidth = 1;
                g.beginPath(); g.arc(D.cx, D.cy, D.R, 0, 2 * Math.PI); g.moveTo(D.cx - D.R, D.cy); g.lineTo(D.cx + D.R, D.cy); g.moveTo(D.cx, D.cy - D.R); g.lineTo(D.cx, D.cy + D.R); g.stroke();
              });
              ['line', 'plane'].forEach(m => { if (found[m] && m === mode) { const q = TGT[m]; p.dot(p.ix(D.cx + q[0] * D.R), p.iy(D.cy - q[1] * D.R), { color: c.blue, r: 5.5 }); } });
              p.dot(p.ix(D.cx + dir[0] * D.R), p.iy(D.cy - dir[1] * D.R), { color: c.ink, r: 6, ring: 2 });
              p.labelPx(mode === 'line' ? '方向盘：直线的方向' : '方向盘：平面的法线', D.cx, D.cy - D.R - 16, { size: 10.5, color: c.muted, align: 'center', bg: true });
              p.labelPx('拖动画面转动视角', 12, p.H - 14, { size: 11, color: c.muted });
            },
          });
          orbitWith(p, view, (px, py) => { const D = disc(p); return Math.hypot(px - D.cx, py - D.cy) <= D.R + 8; }, (px, py) => {
            const D = disc(p);
            let X = (px - D.cx) / D.R, Y = -(py - D.cy) / D.R;
            const r = Math.hypot(X, Y); if (r > 0.995) { X *= 0.995 / r; Y *= 0.995 / r; }
            setDir(unit([X, Y, Math.sqrt(Math.max(0, 1 - X * X - Y * Y))]));
          });
          const seg = W.seg([{ label: '直线', value: 'line' }, { label: '平面', value: 'plane' }], { value: mode, onChange: v => { mode = v; dir = found[v] ? TGT[v].slice() : START[v].slice(); upd(); } });
          const bRand = W.btn('随便换一个', () => { const a = Math.random() * 2 * Math.PI, r = 0.35 + Math.random() * 0.55; setDir(unit([r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r)]), true); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(seg, bRand);
          const ro = W.readouts(fig);
          const rA = W.readout('$A(U)$ 与 $U$ 的夹角', { parent: ro, color: 'violet' });
          const rS = W.readout('$U$ 是不变的吗', { parent: ro, color: 'blue' });
          const rF = W.readout('找到', { parent: ro });
          function setDir(d, noSnap) {
            dir = zpos(d);
            if (!noSnap && misAng(mode, dir) < 4) {
              dir = TGT[mode].slice();
              if (!found[mode]) { found[mode] = true; reveal(); }
            }
            upd();
          }
          function upd() {
            const a = misAng(mode, dir), inv = a < 0.05;
            rA.set(inv ? '0°' : U.fmt(a, 1, { fixed: true }) + '°');
            rS.set(inv ? '不变 ✓' : '跑出去了');
            rF.set('直线 ' + (found.line ? '✓' : '—') + '　平面 ' + (found.plane ? '✓' : '—'));
            F.setCaption(inv ? (mode === 'line' ? '这条直线上的向量只被拉长了 ' + LA.fmt(KIT.lam, 2) + ' 倍：它是一条特征直线。' : '平面里的向量被送到平面里的别处：转了一个角度、缩短了一点，可一点也没离开。')
              : '金点被送到紫点：有的离开了 $U$。');
            p.request();
          }
          function reveal() {
            ctx.award('d7-inv');
            said++;
            const tmp = el('div');
            if (said === 1) {
              W.keybox(tmp, { title: '不变子空间', tex: 'A(\\ck{U})\\subseteq\\ck{U}\\quad\\Longleftrightarrow\\quad\\cx{\\vec x}\\in\\ck{U}\\ \\Rightarrow\\ \\cb{A\\vec x}\\in\\ck{U}', note: '$U$ 里的每个向量被 $A$ 送过去以后，还在 $U$ 里。' });
              U.paras(tmp, [
                '找到了一个！每个矩阵都有两个"平凡"的不变子空间：只有原点的 $\\{\\vec 0\\}$，和整个空间。有意思的是中间那些。',
                '一维的不变子空间就是卷二的**特征直线**：$A\\vec v$ 还在 $\\vec v$ 那条线上，就是 $A\\vec v=\\lambda\\vec v$。再找另一种（换到"' + (mode === 'line' ? '平面' : '直线') + '"）。',
              ]);
            } else {
              W.callout(tmp, { kind: 'good', title: '两个都找到了', text: [
                '这个 $A$ 只有一条不变的直线和一个不变的平面。平面里**没有**不变的直线：$A$ 在那个平面里是"转一转、再缩一点"（卷二的复特征值），哪个方向都被转开了。',
                '所以不变子空间比特征向量多：二维的不变子空间里，可以装着一个旋转。',
              ] });
              W.callout(tmp, { kind: 'world', title: '回到幻方', text: [
                '把 $3\\times3$ 数阵看成 9 维空间里的向量。任何幻方转 90° 都还是幻方：转 90° 这个变换，把 3 维的幻方空间**送回它自己**。幻方空间是一个不变子空间——本章第六幕细看。',
              ] });
            }
            more(ctx, text, Array.from(tmp.children));
          }
          upd();
        },
      },

      /* ================= 3 讲解：拆成几块，各管各的 ================= */
      {
        id: 'blocks', kind: 'lesson', title: '拆成几块，各管各的',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '上一幕找到了一条不变直线 $\\ck{U}$ 和一个不变平面 $\\ci{V}$。它们有什么用？空间里每个向量都能唯一地拆成 $U$ 里的一份加 $V$ 里的一份（第五章的直和）；$A$ 作用时，两份**各走各的**，谁也不会跑进对方那里。一个三维的问题，拆成了一维加二维。' });
          U.paras(text, [
            '最常见的不变子空间是**特征子空间**。若 $A\\vec v=\\lambda\\vec v$，那么 $\\vec v$ 的每个倍数都满足 $A(c\\vec v)=\\lambda(c\\vec v)$，还在这条直线上。同一个 $\\lambda$ 的所有特征向量（连同 $\\vec 0$）组成一个子空间，它也是不变的。',
          ]);
          W.keybox(text, { title: '特征子空间是不变子空间', tex: 'A\\ck{\\vec v}=\\lambda\\ck{\\vec v}\\ \\Longrightarrow\\ A(c\\,\\ck{\\vec v})=\\lambda\\,(c\\,\\ck{\\vec v})\\in\\operatorname{span}(\\ck{\\vec v})' });
          U.paras(text, [
            '右图：金色的 $\\cx{\\vec x}$ 拆成直线上的 $\\ck{\\vec x_U}$ 与平面里的 $\\ci{\\vec x_V}$。按"乘 $A$"：$\\vec x_U$ 只沿直线伸长 $' + LA.fmt(KIT.lam, 2) + '$ 倍，$\\vec x_V$ 只在平面里转 $' + Math.round(KIT.th / D2R) + '^\\circ$、缩成 $' + LA.fmt(KIT.r, 2) + '$ 倍；两份加起来，就是 $A\\vec x$。',
            '再拖"换基"滑块：把标准基换成 $(\\ck{\\vec u},\\ci{\\vec v},\\ci{\\vec w})$——$U$ 的一个基向量，加上 $V$ 的两个。图下是 $A$ 在这组基下的矩阵，{t|块外的数}会一个个变成 0。',
          ]);

          const view = { yaw: -0.95, pitch: 0.6 };
          const X0 = LA.mv(KIT.P, [0.8, -0.95, 0.7]), KMAX = 3;
          let t = 0, k = 0, s = 0, anim = null, gotEig = false, gotBlock = false;
          const F = W.figure(fig, { title: '一条直线 ⊕ 一个平面', legend: [['blue', '不变直线 $U$'], ['green', '不变平面 $V$'], ['gold', '$\\vec x$']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 340, grid: false, axes: false,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 1.6, center: [0, 0, 0.45] });
              axes3m(p, cam, 1.3, { alpha: 0.4 });
              sheet(p, cam, KIT.v, KIT.w, 1.1, c.green, { fillAlpha: 0.11, grid: 2 });
              line3d(p, cam, unit(KIT.u), 2.3, { color: c.blue, width: 2.2, alpha: 0.85 });
              for (let j = 0; j <= k; j++) { if (j === k && anim) break; const q = LA.mv(KIT.pow(j), X0); LA.dot3(p, cam, q[0], q[1], q[2], { color: c.violet, r: 3, alpha: 0.6, glow: false }); }
              const x = LA.mv(KIT.pow(s), X0), sp = KIT.split(x);
              LA.line3(p, cam, [sp.xu, x], { color: c.ink2, width: 1, dash: [4, 4], alpha: 0.6, glow: false });
              LA.line3(p, cam, [sp.xv, x], { color: c.ink2, width: 1, dash: [4, 4], alpha: 0.6, glow: false });
              LA.arrow3(p, cam, [0, 0, 0], sp.xu, { color: c.blue, width: 2.6 });
              LA.arrow3(p, cam, [0, 0, 0], sp.xv, { color: c.green, width: 2.6 });
              LA.arrow3(p, cam, [0, 0, 0], x, { color: c.gold, width: 2.8 });
              lab3(p, cam, 'x', s > 0.01 ? '\\cx{A^{' + (Math.abs(s - Math.round(s)) < 1e-6 ? Math.round(s) : LA.fmt(s, 1)) + '}\\vec x}' : '\\cx{\\vec x}', x, 12, -10);
              lab3(p, cam, 'xu', '\\ck{\\vec x_U}', sp.xu, 12, 4);
              lab3(p, cam, 'xv', '\\ci{\\vec x_V}', sp.xv, 10, 12);
              // 基向量：从 e₁ e₂ e₃ 渐变到 u v w
              const Bt = KIT.basisAt(t);
              [0, 1, 2].forEach(i => {
                const b = [Bt[0][i], Bt[1][i], Bt[2][i]];
                LA.arrow3(p, cam, [0, 0, 0], b, { color: c.ink2, width: 1.6, alpha: 0.7 * (1 - t), head: 8, glow: false });
                LA.arrow3(p, cam, [0, 0, 0], b, { color: i ? c.green : c.blue, width: 1.8, alpha: 0.85 * t, head: 8, glow: false });
                lab3(p, cam, 'b' + i, t > 0.99 ? ['\\ck{\\vec u}', '\\ci{\\vec v}', '\\ci{\\vec w}'][i] : '\\vec b_' + (i + 1), b, 8, 10, { size: 13, color: t > 0.99 ? null : 'muted' });
              });
              p.labelPx('拖动画面转动视角', 12, p.H - 14, { size: 11, color: c.muted });
            },
          });
          LA.orbit(p, view);
          const eq = eqStrip(F);
          const sl = W.slider({ label: '换基', min: 0, max: 1, step: 0.01, value: 0, color: 'blue', fmt: v => (v < 0.005 ? '标准基' : v > 0.995 ? '(u, v, w)' : LA.fmt(v, 2)), onInput: v => { t = v; upd(); } });
          const bMul = W.btn('乘 $A$', () => mulA(), { small: true, icon: 'step' });
          const bRe = W.btn('复原', () => { if (anim) { anim.stop(); anim = null; } k = 0; s = 0; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(sl, bMul, bRe);
          const ro = W.readouts(fig);
          const rK = W.readout('乘了', { parent: ro, color: 'gold' });
          const rU = W.readout('$\\vec x_U$ 的长度', { parent: ro, color: 'blue' });
          const rV = W.readout('$\\vec x_V$ 的长度', { parent: ro, color: 'green' });
          const rO = W.readout('块外最大的数', { parent: ro, color: 'accent' });
          function mulA() {
            if (anim) return;
            if (k >= KMAX) { k = 0; s = 0; }
            const s0 = k;
            anim = U.tween(950, e => { s = s0 + e; upd(); }, () => {
              anim = null; k = s0 + 1; s = k; upd();
              if (!gotEig) { gotEig = true; ctx.award('d7-eig'); }
            }, U.sine);
          }
          function upd() {
            const M = KIT.inBasis(t), blk = [0, 1, 1];
            let off = 0; M.forEach((r, i) => r.forEach((x, j) => { if (blk[i] !== blk[j]) off = Math.max(off, Math.abs(x)); }));
            eq.set('<span class="z4i-nm">' + (t > 0.995 ? '在 (u, v, w) 下' : t < 0.005 ? '在标准基下' : '在 (b₁, b₂, b₃) 下') + '</span>' + U.tex('[A]=' + blockTex(M, blk)));
            const sp = KIT.split(LA.mv(KIT.pow(s), X0));
            rK.set((anim ? LA.fmt(s, 1) : String(k)) + ' 次');
            rU.set(U.fmt(LA.norm(sp.xu), 2, { fixed: true }));
            rV.set(U.fmt(LA.norm(sp.xv), 2, { fixed: true }));
            rO.set(LA.fmt(off < 5e-4 ? 0 : off, 2));
            p.request();
            if (t > 0.995 && !gotBlock) { gotBlock = true; ctx.award('d7-block'); revealBlock(); }
          }
          function revealBlock() {
            const tmp = el('div');
            W.keybox(tmp, { title: '分块对角', tex: '\\mathbb R^3=\\ck{U}\\oplus\\ci{V}\\ \\Longrightarrow\\ [A]_{(\\vec u,\\vec v,\\vec w)}=\\begin{bmatrix}\\ck{\\lambda}&0&0\\\\0&\\ci{*}&\\ci{*}\\\\0&\\ci{*}&\\ci{*}\\end{bmatrix}',
              note: '空间拆成不变子空间的直和，用每一块的基拼成一组基，矩阵就**分块对角**：每一块是 $A$ 在那个子空间里的样子，块与块之间全是 0。' });
            U.paras(tmp, [
              '为什么块外是 0？第 1 列是 $A\\vec u$ 的坐标：$A\\vec u=\\lambda\\vec u$ 用不着 $\\vec v$、$\\vec w$，所以下面两个是 0。第 2、3 列是 $A\\vec v$、$A\\vec w$ 的坐标：它们还在平面 $V$ 里，用不着 $\\vec u$，所以第一行是 0。',
            ]);
            W.callout(tmp, { kind: 'world', title: '回到幻方', text: '这个形状 $[\\,1\\times1\\,]\\oplus[\\,2\\times2\\,]$ 马上还会见到：洛书转 90° 时，常数部分 $5\\cdot$全 1 一动不动，零和部分在自己的平面里转。' });
            more(ctx, text, Array.from(tmp.children));
          }
          upd();
        },
      },

      /* ================= 5 讲解：拆不开的时候：若尔当块 ================= */
      {
        id: 'jordanblock', kind: 'lesson', title: '拆不开的时候：若尔当块',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '卷二第四章已经算过若尔当形；这里从不变子空间与直和的角度重新看它。特征直线、不变平面能把很多矩阵拆开。可有的矩阵**特征直线不够用**：剪切只有一条（卷二）。整个平面拆不成两条不变直线的直和——它最简单能化成什么样子？' });
          U.paras(text, [
            '右图：$A=\\begin{bmatrix}\\lambda&s\\\\0&\\lambda\\end{bmatrix}$，伸缩 $\\lambda$ 倍再加一个剪切。{k|蓝色的横轴}是它唯一的特征直线。拖动金色的 $\\cx{\\vec w}$——任何一个不在蓝线上的向量。',
            '看紫色的 $\\cb{(A-\\lambda I)\\vec w}$：不管 $\\vec w$ 在哪里，它**总落在蓝线上**。再减一次就没了：$(A-\\lambda I)^2\\vec w=\\vec 0$。$\\vec w$ 叫**广义特征向量**——它自己不是特征向量，可"差一步"就是。',
            '取 $\\ck{\\vec v}=(A-\\lambda I)\\vec w$ 与 $\\vec w$ 作基：$A\\vec v=\\lambda\\vec v$，$A\\vec w=\\lambda\\vec w+\\vec v$。在这组基下，矩阵就是',
          ]);
          W.keybox(text, { title: '若尔当块', tex: 'J=\\begin{bmatrix}\\ck{\\lambda}&1\\\\0&\\ck{\\lambda}\\end{bmatrix},\\qquad J^k=\\begin{bmatrix}\\lambda^k&k\\lambda^{k-1}\\\\0&\\lambda^k\\end{bmatrix}',
            note: '对角线上是同一个 $\\lambda$，右上角一个 1。整个平面是不变的，里面却只有一条不变直线——再也拆不开了。' });
          U.paras(text, [
            '按"乘 $A$"，看 $\\vec w$ 被一次次地乘：纵向每次只乘 $\\lambda$，横向却多出右上角那一项 $k\\lambda^{k-1}$——它沿蓝线的方向漂走（$\\lambda=1$ 时每次多走同样长的一步，越走越远）。把 $s$ 拉到 0，$A=\\lambda I$，每条直线都不变，若尔当块散成两个 $1\\times1$ 的块。',
            '若尔当 1870 年的定理说的就是：任何方阵（允许用复数）都能换一组基，拆成这样一块块的若尔当块，每一块是一个不变子空间。块可以更大，比如 $\\begin{bmatrix}\\lambda&1&0\\\\0&\\lambda&1\\\\0&0&\\lambda\\end{bmatrix}$——第一幕那个 $6\\times6$ 矩阵里就有一块。',
          ]);

          let lam = 1, sh = 1, w = [0.6, 0.85], k = 0, got = false;
          const KMAX = 5;
          const Am = () => [[lam, sh], [0, lam]];
          const F = W.figure(fig, { title: '只有一条特征直线', legend: [['blue', '特征直线'], ['gold', '$\\vec w$'], ['violet', '$(A-\\lambda I)\\vec w$']] });
          const p = new Plot(F.body, plane2({
            xmin: -3.2, xmax: 3.2, ymin: -1.9, ymax: 2.5, height: 330,
            draw(p) {
              const c = C(), M = Am(), v = [sh * w[1], 0], Aw = mv2(M, w), lw = [lam * w[0], lam * w[1]];
              warpGrid(p, M, { alpha: 0.32 });
              if (sh > 0.02) p.seg(-30, 0, 30, 0, { color: c.blue, width: 2.4, alpha: 0.85 });
              else [0, 30, 60, 90, 120, 150].forEach(a => { const u = [Math.cos(a * D2R), Math.sin(a * D2R)]; p.seg(-30 * u[0], -30 * u[1], 30 * u[0], 30 * u[1], { color: c.blue, width: 1.4, alpha: 0.45 }); });
              if (k) {
                const pts = [w.slice()]; let q = w.slice();
                for (let j = 0; j < k; j++) { q = mv2(M, q); pts.push(q); }
                p.path(pts, { color: c.violet, width: 1.2, dash: [4, 4], alpha: 0.6, glow: false });
                pts.forEach((q2, j) => { if (j) { p.dot(q2[0], q2[1], { color: c.violet, r: 4, alpha: 0.9 }); p.label(String(j), q2[0], q2[1], { dx: 8, dy: -10, size: 11, color: c.violet, num: true }); } });
              }
              p.seg(0, 0, lw[0], lw[1], { color: c.gold, width: 1.2, dash: [4, 4], alpha: 0.6, glow: false });
              if (Math.hypot(v[0], v[1]) > 0.02) {
                p.arrow(lw[0], lw[1], Aw[0], Aw[1], { color: c.violet, width: 1.4, dash: [4, 4], alpha: 0.7, head: 7, glow: false });
                p.vec(0, 0, v[0], v[1], { color: c.violet, width: 3, head: 11 });
                tipLabel(p, 'v', '\\cb{(A-\\lambda I)\\vec w}', v, { off: 18, size: 14, bg: true });
              } else p.dot(0, 0, { color: c.violet, r: 5 });
              p.vec(0, 0, Aw[0], Aw[1], { color: c.violet, width: 1.6, alpha: 0.6, head: 8 });
              tipLabel(p, 'Aw', '\\cb{A\\vec w}', Aw, { off: 16, size: 13, alpha: 0.85 });
              p.vec(0, 0, w[0], w[1], { color: c.gold, width: 2.8, head: 11 });
              tipLabel(p, 'w', '\\cx{\\vec w}', w, { off: 18 });
              p.dot(0, 0, { color: c.ink, r: 3 });
              p.texPx('M', 'A=' + texM2(M), 12, 12, { ax: 0, ay: 0, size: 15, bg: true });
            },
          }));
          p.handle({
            get: () => w, color: 'gold',
            set: (x, y) => {
              w = [U.clamp(x, -2.8, 2.8), U.clamp(y, -1.6, 2.2)];
              if (Math.abs(w[1]) < 0.08) w[1] = 0;
              k = 0; upd();
              if (!got && sh > 0.05 && Math.abs(w[1]) > 0.2) { got = true; ctx.award('d7-jordan'); }
            },
          });
          const eq = eqStrip(F);
          const sL = W.slider({ label: '$\\lambda$', min: 0.6, max: 1.3, step: 0.01, value: lam, color: 'blue', onInput: v => { lam = v; k = 0; upd(); } });
          const sS = W.slider({ label: '剪切 $s$', min: 0, max: 1.4, step: 0.01, value: sh, onInput: v => { sh = v < 0.015 ? 0 : v; k = 0; upd(); } });
          const bMul = W.btn('乘 $A$', () => { k = k >= KMAX ? 0 : k + 1; upd(); if (!got && sh > 0.05) { got = true; ctx.award('d7-jordan'); } }, { small: true, icon: 'step' });
          F.controls.append(sL, sS, bMul);
          const ro = W.readouts(fig);
          const r1 = W.readout('$(A-\\lambda I)\\vec w$', { parent: ro, color: 'violet' });
          const r2 = W.readout('$(A-\\lambda I)^2\\vec w$', { parent: ro, color: 'violet' });
          const r3 = W.readout('特征直线', { parent: ro, color: 'blue' });
          function upd() {
            const M = Am(), v = [sh * w[1], 0];
            r1.set(vstr(v));
            r2.set('(0, 0)');
            r3.set(sh > 0.005 ? '只有 1 条' : U.md('每一条（$A=\\lambda I$）'));
            const Pm = [[v[0], w[0]], [v[1], w[1]]], Pi = inv2(Pm);
            if (Pi && sh > 0.005) {
              const J = LA.mul(LA.mul(Pi, M), Pm);
              eq.set(U.tex('\\ck{\\vec v}=(A-\\lambda I)\\cx{\\vec w}=' + '(' + tnum(v[0]) + ',\\,' + tnum(v[1]) + ')\\qquad [A]_{(\\vec v,\\vec w)}=' + texM2(J)));
              F.setCaption(k ? '紫点是 $A\\vec w,A^2\\vec w,\\dots$：纵向每次只乘 $\\lambda$，横向还多出 $k\\lambda^{k-1}$ 那一项。' : '换任何一个不在蓝线上的 $\\vec w$，右下的矩阵都是同一个若尔当块。');
            } else {
              eq.set(U.tex(sh <= 0.005 ? 'A=\\lambda I:\\ \\text{每个向量都是特征向量，两个 }1\\times1\\text{ 的块}' : '\\vec w\\ \\text{在蓝线上：}(A-\\lambda I)\\vec w=\\vec 0'));
              F.setCaption(sh <= 0.005 ? '$s=0$：没有剪切，每条直线都不变。' : '$\\vec w$ 在蓝线上时它本身就是特征向量，凑不出第二个基向量。');
            }
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 讲解：洛书的八个对称 ================= */
      {
        id: 'symmetry', kind: 'lesson', title: '洛书的八个对称',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '洛书转 90°、翻一面，还是幻方。这不是巧合：正方形的 8 个对称都是 9 维空间上的线性变换，而且都把幻方空间送回它自己。换到卢卡斯坐标 $(c,a,b)$，它们变成 $3\\times3$ 的小矩阵——是什么样子，一眼就能看清。' });
          U.paras(text, [
            '正方形有 8 个对称：转 0°、90°、180°、270°，以及沿 4 条对称轴翻面。每一个都只是把 9 个格子换个位置，所以是**线性**的：两个数阵先相加再转，和先转再相加一样。在 9 维空间里，它的矩阵是一个 $9\\times9$ 的置换矩阵（右图左下）。',
            '幻方转完为什么还是幻方？转 90° 把三行变成三列、三列变成三行，两条对角线互换——8 条线还是那 8 条线，和自然都还相等。翻面也一样。所以**幻方空间是这 8 个变换共同的不变子空间**。',
            '按"转 90°""翻一面"，看洛书怎样变。图下实时算出这个变换在卢卡斯坐标下的矩阵：把三个基幻方（全 1、$M_a$、$M_b$）各自变过去，再求出像的坐标，排成三列。',
          ]);

          const LO = MG.M.LOSHU;
          let cur = LO.map(r => r.slice()), perm = MG.IDX.map(r => r.slice()), G = LA.eye(3), anim = null, told = false, told8 = false;
          const ph = { kind: null, s: 0 };
          const seen = new Set([MG.key(cur)]);
          const F = W.figure(fig, { title: '转一转、翻一翻', legend: [['gold', '洛书的像'], ['blue', '$c$：常数部分'], ['green', '$(a,b)$：零和部分']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: w => U.clamp(w * 0.58, 200, 350), grid: false, axes: false,
            draw(p) {
              const c = C(), Wd = p.W, H = p.H, wide = Wd >= 1.25 * H || Wd >= 520;
              const cell = wide ? Math.min(48, H * 0.19, Wd * 0.075) : Math.min(42, Wd * 0.1, H * 0.085);
              const sq = wide ? [Wd * 0.165, H * 0.5] : [Wd * 0.3, H * 0.22];
              const pl = wide ? { cx: Wd * 0.76, cy: H * 0.5, R: Math.min(Wd * 0.21, H * 0.44) } : { cx: Wd * 0.5, cy: H * 0.7, R: Math.min(Wd * 0.4, H * 0.27) };
              const pmx = wide ? { x: Wd * 0.43, y: H * 0.5, cs: Math.max(6, Math.min(10, H * 0.04, Wd * 0.016)) } : { x: Wd * 0.76, y: H * 0.22, cs: Math.max(6, Math.min(9, Wd * 0.022)) };
              // 3×3 数阵（动画中：转或翻）
              const s = ph.s, rotA = ph.kind === 'rot' ? s * Math.PI / 2 : 0, sx = ph.kind === 'flip' ? Math.cos(s * Math.PI) : 1;
              drawSquare(p, cur, sq[0], sq[1], cell, { rot: rotA, sx: Math.abs(sx) < 0.04 ? 0.04 * Math.sign(sx || 1) : sx, color: c.gold });
              const nm = MG.name(perm);
              const small = Wd < 520;
              p.labelPx(nm === '不动' ? '洛书' : small ? nm : '洛书 · ' + nm, sq[0], sq[1] + 1.5 * cell + 14, { size: small ? 10 : 12, color: c.gold, align: 'center' });
              p.labelPx(small ? '线和都是 15' : '八条线的和都是 15', sq[0], sq[1] - 1.5 * cell - 11, { size: small ? 9.5 : 11, color: c.muted, align: 'center' });
              // 9×9 置换矩阵
              const cs = pmx.cs, px0 = pmx.x - 4.5 * cs, py0 = pmx.y - 4.5 * cs + 6, flat = perm.flat();
              p.px(g => {
                g.strokeStyle = c.ink2; g.globalAlpha = 0.5 * p.ga; g.lineWidth = 1; g.strokeRect(px0 - 0.5, py0 - 0.5, 9 * cs + 1, 9 * cs + 1);
                g.globalAlpha = p.ga;
                for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) {
                  g.fillStyle = flat[i] === j ? c.gold : Theme.a('ink2', 0.08);
                  g.fillRect(px0 + j * cs + 0.6, py0 + i * cs + 0.6, cs - 1.2, cs - 1.2);
                }
              });
              p.labelPx('9×9 置换矩阵', pmx.x, py0 - 10, { size: 10.5, color: c.muted, align: 'center' });
              // (a, b) 平面
              const sc = pl.R / 3.9, X = a => pl.cx + a * sc, Y = b => pl.cy - b * sc;
              const c0 = MG.coords(cur);
              let ab = [c0[1], c0[2]];
              if (ph.kind === 'rot') { const a = -s * Math.PI / 2, cs2 = Math.cos(a), sn = Math.sin(a); ab = [cs2 * ab[0] - sn * ab[1], sn * ab[0] + cs2 * ab[1]]; }
              else if (ph.kind === 'flip') ab = [U.lerp(ab[0], ab[1], s), U.lerp(ab[1], ab[0], s)];
              p.px(g => {
                g.globalAlpha = p.ga; g.strokeStyle = c.axis; g.lineWidth = 1;
                g.beginPath(); g.moveTo(X(-3.8), Y(0)); g.lineTo(X(3.8), Y(0)); g.moveTo(X(0), Y(-3.8)); g.lineTo(X(0), Y(3.8)); g.stroke();
                g.strokeStyle = c.green; g.globalAlpha = 0.35 * p.ga; g.setLineDash([3, 4]);
                g.beginPath(); g.arc(pl.cx, pl.cy, Math.sqrt(10) * sc, 0, 2 * Math.PI); g.stroke();
                if (ph.kind === 'flip') { g.strokeStyle = c.ink2; g.globalAlpha = 0.6 * p.ga; g.beginPath(); g.moveTo(X(-3.5), Y(-3.5)); g.lineTo(X(3.5), Y(3.5)); g.stroke(); }
                g.setLineDash([]);
              });
              p.labelPx('a', X(3.8) + 8, Y(0), { size: 13, math: true, color: c.green });
              p.labelPx('b', X(0) + 8, Y(3.8) + 2, { size: 13, math: true, color: c.green });
              [[3, 1], [1, 3], [-1, 3], [-3, 1], [-3, -1], [-1, -3], [1, -3], [3, -1]].forEach(([a, b]) => {
                const k = MG.key(MG.M.LUCAS(5, a, b)), was = seen.has(k);
                p.dot(p.ix(X(a)), p.iy(Y(b)), { color: was ? c.gold : c.ink2, r: was ? 4.2 : 3.4, alpha: was ? 0.75 : 0.35, glow: false });
              });
              p.dot(p.ix(X(ab[0])), p.iy(Y(ab[1])), { color: c.gold, r: 6.5 });
              p.texPx('cfix', '\\ck{c=5}\\ \\text{不动}', pl.cx - pl.R, pl.cy - pl.R + 2, { ax: 0, ay: 0, size: 13, bg: true });
              p.texPx('ab', '(\\ci{a},\\ci{b})=(' + tnum(ab[0], 1) + ',\\,' + tnum(ab[1], 1) + ')', pl.cx - pl.R, pl.cy + pl.R - 2, { ax: 0, ay: 1, size: 13, bg: true });
              p.labelPx('零和平面', pl.cx + pl.R, pl.cy - pl.R + 10, { size: 11, color: c.green, align: 'right' });
            },
          });
          const eq = eqStrip(F);
          const bR = W.btn('转 90°', () => op('rot'), { small: true, icon: 'refresh' });
          const bF = W.btn('翻一面', () => op('flip'), { small: true, icon: 'undo' });
          const b0 = W.btn('复原', () => { if (anim) return; cur = LO.map(r => r.slice()); perm = MG.IDX.map(r => r.slice()); G = LA.eye(3); upd(); }, { small: true, kind: 'quiet' });
          F.controls.append(bR, bF, b0);
          const ro = W.readouts(fig);
          const rC = W.readout('$(c,a,b)$', { parent: ro, color: 'gold' });
          const rS = W.readout('八条线的和', { parent: ro });
          const rN = W.readout('见过的幻方', { parent: ro, color: 'gold' });
          function op(kind) {
            if (anim) return;
            ph.kind = kind; ph.s = 0;
            anim = U.tween(700, e => { ph.s = e; p.request(); }, () => {
              anim = null; ph.kind = null; ph.s = 0;
              const g = kind === 'rot' ? MG.rot : MG.flip;
              cur = g(cur); perm = g(perm);
              G = LA.mul(MG.matOf(g), G);
              seen.add(MG.key(cur));
              upd(); after();
            }, U.sine);
          }
          function upd() {
            const cc = MG.coords(cur), sums = MG.M.isMagic(cur).sums;
            rC.set(vstr(cc, 0));
            rS.set(sums.every(v => v === sums[0]) ? '全是 ' + sums[0] : '不全相等');
            rN.set(seen.size + ' / 8');
            const nm = MG.name(perm);
            const combo = cf => { let s = ''; cf.forEach((v, i) => { v = Math.round(v); if (!v) return; s += (v < 0 ? '-' : s ? '+' : '') + (Math.abs(v) === 1 ? '' : Math.abs(v)) + 'ab'[i]; }); return s || '0'; };
            eq.set('<span class="z4i-nm">' + nm + '</span>' + U.tex('[\\,g\\,]_{(c,a,b)}=' + blockTex(G, [0, 1, 1], { d: 0 })
              + '\\qquad(\\ck{c},\\ci{a},\\ci{b})\\mapsto(\\ck{c},\\ \\ci{' + combo([G[1][1], G[1][2]]) + '},\\ \\ci{' + combo([G[2][1], G[2][2]]) + '})'));
            F.setCaption(nm === '不动' ? '中间是这个变换在 9 维里的矩阵（每行一个 1）；右边是零和平面上的 $(a,b)$。' : '金点是到过的幻方；淡点是 $c=5$、$\\{|a|,|b|\\}=\\{1,3\\}$ 的其余位置。');
            p.request();
          }
          function after() {
            if (!told) {
              told = true;
              const tmp = el('div');
              U.paras(tmp, [
                '看出来了吗？矩阵的第一行、第一列除了左上角的 1 全是 0：{k|$c$ 永远不动}——常数部分 $c\\cdot$全 1 是一个不变的一维子空间（全 1 转一转、翻一翻，还是全 1）。',
                '右下的 $2\\times2$ 块只管 $(a,b)$：{i|零和部分}是一个不变的二维子空间。转 90° 时这一块是 $\\begin{bmatrix}0&1\\\\-1&0\\end{bmatrix}$——在 $(a,b)$ 平面里也恰好顺时针转了 90°；翻一面时，它是这个平面里的一次反射。正是 $[\\,1\\,]\\oplus[\\,2\\times2\\,]$ 的分块对角。',
              ]);
              more(ctx, text, Array.from(tmp.children));
            }
            if (!told8 && seen.size >= 8) {
              told8 = true;
              ctx.award('d7-block');
              more(ctx, text, W.callout(null, { kind: 'world', title: '1–9 的八个幻方', text: [
                '洛书 $(5,3,1)$ 的 8 个像，$(a,b)$ 落在 $(\\pm3,\\pm1)$、$(\\pm1,\\pm3)$ 这 8 个点上，九个数都还是 1 到 9。',
                '用 1–9 各一次填出的幻方恰好就是这 8 个——终章会证明不会再有别的：它们全是洛书转一转、翻一翻得到的。',
              ] }));
            }
          }
          upd();
        },
      },

      /* ================= 7 应用 · 化学 · 光谱：水分子的三种振动 ================= */
      {
        id: 'water', kind: 'world', tag: '化学 · 光谱', title: '水分子的三种振动',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '分子里的原子像用弹簧连着的小球，抖动的方式五花八门。要找出它"固有"的那几种振动，本来要解一个不小的方程组。可分子有对称性——对称性先替我们把空间拆成几块不变子空间，再到每一块里去找。' });
          U.paras(text, [
            '水分子是弯的：两个氢原子在氧原子两侧，夹角约 104.5°。三个原子各能朝三个方向动，一共 9 维；扣掉整体的平移和转动，只剩 **3 种独立的振动**。红外光谱里，气态的水正好有三条吸收带（光谱学里用"波数"——每厘米有多少个波——表示频率）。',
            '沿分子中间的竖线照一面镜子 $\\sigma$：两个 H 互换，分子还是原来的样子。$\\sigma$ 是"位移空间"上的线性变换，照两次就复原（$\\sigma^2=I$），所以它的特征值只能是 $+1$ 或 $-1$：$+1$ 的是**左右对称**的抖动，$-1$ 的是**左右相反**的抖动。',
            '原子之间的"弹簧"不在乎你照没照镜子：描述受力的矩阵 $K$ 与 $\\sigma$ 可交换，$K\\sigma=\\sigma K$。于是 $K$ 把 $\\sigma$ 的两个特征子空间**各自送回自己**——振动只能在"对称"或"反对称"的那一块里找。',
          ]);
          W.callout(text, { kind: 'key', title: '可交换 ⇒ 不变', text: '若 $K\\sigma=\\sigma K$，$\\sigma\\vec v=\\mu\\vec v$，那么 $\\sigma(K\\vec v)=K\\sigma\\vec v=\\mu\\,(K\\vec v)$：$K\\vec v$ 还在 $\\sigma$ 的同一个特征子空间里。下两幕的原子轨道、图像模糊，用的都是这一招。' });
          U.paras(text, [
            '扣掉平移和转动后，对称的那块是 2 维的：**对称伸缩**（约 3657 cm⁻¹）和**弯曲**（约 1595 cm⁻¹）；反对称的那块只有 1 维：**反对称伸缩**（约 3756 cm⁻¹）——它一个占一块，振动的样子完全由对称性定死。',
            '选一种振动，按"照镜子"：对称的振动照完一模一样（$\\times1$）；反对称的整个反了过来（$\\times(-1)$）。再试"两种伸缩叠加"——照完变成了另一种运动：它不在任何一块不变子空间里，不是一种"纯粹"的振动。',
          ]);

          const HALF = 104.5 / 2 * D2R, MR = 1 / 16;
          const u1 = [-Math.sin(HALF), -Math.cos(HALF)], u2 = [Math.sin(HALF), -Math.cos(HALF)];     // 键的方向（O → H），y 向上
          const n1 = [-Math.cos(HALF), Math.sin(HALF)], n2 = [Math.cos(HALF), Math.sin(HALF)];      // 垂直于键、让夹角张开
          const comb = (a, b, s) => [a[0] + s * b[0], a[1] + s * b[1]];
          /** 示意的振动形状：两个 H 的位移，O 反向移动、保持质心不动（质量比 16 : 1） */
          const MODE = {
            sym: { nu: 3657, sym: 1, H: [u1, u2], name: '对称伸缩' },
            bend: { nu: 1595, sym: 1, H: [n1, n2], name: '弯曲' },
            anti: { nu: 3756, sym: -1, H: [u1, [-u2[0], -u2[1]]], name: '反对称伸缩' },
          };
          Object.values(MODE).forEach(m => { const s = comb(m.H[0], m.H[1], 1); m.O = [-MR * s[0], -MR * s[1]]; });
          let mode = 'sym', mirror = false, tt = 0;
          /** 时刻 tt 的位移 [O, H1, H2]；g = true 时是照了镜子以后的运动 */
          function disp(key, T, g) {
            const one = (m, ph) => {
              const k = Math.sin(ph);
              let d = [m.O, m.H[0], m.H[1]].map(q => [q[0] * k, q[1] * k]);
              if (g) { const fl = q => [-q[0], q[1]]; d = [fl(d[0]), fl(d[2]), fl(d[1])]; }
              return d;
            };
            const w = m => 2 * Math.PI * (m.nu / 3756) * 0.9 * T;
            if (key === 'mix') {
              const a = one(MODE.sym, w(MODE.sym)), b = one(MODE.anti, w(MODE.anti) + 1.3);
              return a.map((q, i) => [0.7 * (q[0] + b[i][0]), 0.7 * (q[1] + b[i][1])]);
            }
            return one(MODE[key], w(MODE[key]));
          }
          const F = W.figure(fig, { title: '三种振动（示意）', legend: [['gold', '原子的位移'], ['violet', '照镜子以后'], ['blue', '镜面']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 360, grid: false, axes: false,
            draw(p) {
              const c = C(), Wd = p.W, H = p.H, S = Math.min(Wd * 0.3, H * 0.36), cx = Wd / 2, cy = H * 0.2;
              const EQ = [[0, 0], [u1[0], u1[1]], [u2[0], u2[1]]];
              const AMP = 0.2, R = [S * 0.2, S * 0.12, S * 0.12];
              const pos = (d, i) => [cx + (EQ[i][0] + AMP * d[i][0] * (i ? 1 : 4)) * S, cy - (EQ[i][1] + AMP * d[i][1] * (i ? 1 : 4)) * S];
              p.px(g => { g.globalAlpha = 0.55 * p.ga; g.strokeStyle = c.blue; g.lineWidth = 1.2; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(cx, cy - S * 0.42); g.lineTo(cx, cy + S * 0.95); g.stroke(); g.setLineDash([]); });
              const drawMol = (d, ghost) => {
                const P0 = [0, 1, 2].map(i => pos(d, i));
                p.px(g => {
                  g.globalAlpha = (ghost ? 0.85 : 1) * p.ga; g.lineWidth = ghost ? 1.5 : 3; g.strokeStyle = ghost ? c.violet : c.ink2;
                  if (ghost) g.setLineDash([4, 3]);
                  g.beginPath(); g.moveTo(P0[1][0], P0[1][1]); g.lineTo(P0[0][0], P0[0][1]); g.lineTo(P0[2][0], P0[2][1]); g.stroke(); g.setLineDash([]);
                  P0.forEach((q, i) => {
                    g.beginPath(); g.arc(q[0], q[1], R[i], 0, 2 * Math.PI);
                    if (ghost) { g.strokeStyle = c.violet; g.lineWidth = 1.6; g.stroke(); }
                    else { g.fillStyle = i ? Theme.a('ink2', 0.55) : Theme.a('ink', 0.8); g.fill(); g.strokeStyle = c.panel; g.lineWidth = 1.5; g.stroke(); }
                  });
                });
                if (!ghost) P0.forEach((q, i) => p.labelPx(i ? 'H' : 'O', q[0], q[1], { size: i ? 11 : 13, weight: '700', color: c.panel, align: 'center' }));
              };
              const d = disp(mode, tt, false);
              if (mirror) drawMol(disp(mode, tt, true), true);
              drawMol(d, false);
              // 振动方向（金色箭头：最大位移的方向）
              const dm = mode === 'mix' ? [0, 1, 2].map(i => comb(MODE.sym.H[i - 1] || MODE.sym.O, MODE.anti.H[i - 1] || MODE.anti.O, 1)) : [MODE[mode].O, ...MODE[mode].H];
              [1, 2].forEach(i => {
                const b = [cx + EQ[i][0] * S, cy - EQ[i][1] * S], v = dm[i], L0 = 0.42 * S;
                p.arrow(p.ix(b[0] - v[0] * L0 * 0.15), p.iy(b[1] + v[1] * L0 * 0.15), p.ix(b[0] + v[0] * L0), p.iy(b[1] - v[1] * L0), { color: c.gold, width: 1.8, alpha: 0.7, head: 8, glow: false });
              });
              // 光谱（示意的吸收带；位置是真实的波数）
              const y0 = H - 22, y1 = H * 0.62, x0 = 26, x1 = Wd - 18;
              const X = nu => x0 + (4000 - nu) / 3000 * (x1 - x0);
              const bands = [['sym', 3657, 0.35], ['anti', 3756, 0.9], ['bend', 1595, 0.75]];
              p.px(g => {
                g.globalAlpha = p.ga; g.strokeStyle = c.axis; g.lineWidth = 1;
                g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.stroke();
                bands.forEach(([k, nu, h]) => {
                  const on = mode === k || (mode === 'mix' && k !== 'bend');
                  g.beginPath();
                  for (let q = -70; q <= 70; q += 2) { const xx = X(nu + q), yy = y0 - (y0 - y1) * h * Math.exp(-q * q / (2 * 13 * 13)); if (q === -70) g.moveTo(xx, yy); else g.lineTo(xx, yy); }
                  g.strokeStyle = on ? (MODE[k].sym > 0 ? c.blue : c.green) : c.ink2; g.lineWidth = on ? 2.2 : 1.2; g.globalAlpha = (on ? 1 : 0.5) * p.ga; g.stroke();
                });
              });
              bands.forEach(([k, nu, h]) => {
                const on = mode === k || (mode === 'mix' && k !== 'bend');
                p.labelPx(String(nu), X(nu) + (k === 'sym' ? -4 : k === 'anti' ? 4 : 0), y0 - (y0 - y1) * h - 10, { size: 10.5, mono: true, color: on ? c.ink : c.muted, align: k === 'sym' ? 'right' : k === 'anti' ? 'left' : 'center' });
              });
              [4000, 3000, 2000, 1000].forEach(nu => p.labelPx(String(nu), X(nu), y0 + 11, { size: 10, num: true, color: c.muted, align: 'center' }));
              p.labelPx('吸收（示意）· 波数 cm⁻¹', X(2500), y1 - 4, { size: 10.5, color: c.muted, align: 'center' });
            },
          });
          const seg = W.seg([{ label: '对称伸缩', value: 'sym' }, { label: '弯曲', value: 'bend' }, { label: '反对称伸缩', value: 'anti' }, { label: '两种伸缩叠加', value: 'mix' }], { value: mode, onChange: v => { mode = v; upd(); } });
          const bM = W.btn('照镜子', () => { mirror = !mirror; bM.setLabel(mirror ? '收起镜像' : '照镜子'); upd(); if (mirror) checked.add(mode); if (checked.size >= 3 && !said) { said = true; done(); } }, { small: true, icon: 'eye' });
          F.controls.append(seg, bM);
          const ro = W.readouts(fig);
          const rN = W.readout('波数', { parent: ro });
          const rG = W.readout('照镜子以后', { parent: ro, color: 'violet' });
          const rS = W.readout('所在的不变子空间', { parent: ro, color: 'blue' });
          const checked = new Set();
          let said = false;
          function upd() {
            const m = MODE[mode];
            rN.set(mode === 'mix' ? '3657 与 3756' : m.nu + ' cm⁻¹');
            rG.set(mode === 'mix' ? '变成了另一种运动' : m.sym > 0 ? '一模一样（×1）' : '整个反过来（×(−1)）');
            rS.set(mode === 'mix' ? '哪一块都不是' : m.sym > 0 ? '对称的（2 维）' : '反对称的（1 维）');
            F.setCaption(mirror ? '紫色虚线是照镜子以后的运动。' + (mode === 'mix' ? '两种伸缩一个 ×1、一个 ×(−1)，叠起来照完就不一样了。' : '') : '金色箭头是两个 H 振动的方向；氧原子很重，只轻轻动一点（位移放大了画）。');
            p.request();
          }
          function done() {
            more(ctx, text, W.callout(null, { kind: 'world', title: '这里的线性代数', text: [
              '镜子 $\\sigma$ 把 9 维的位移空间拆成 $+1$ 和 $-1$ 两块不变子空间；受力矩阵 $K$ 和它可交换，于是在这组基下 $K$ 也分块对角：一块管对称振动，一块管反对称振动。',
              '化学家用同样的办法分析更复杂的分子：先看它有哪些对称，空间就拆成几块，每一块小得多，振动在每块里单独找。',
            ] }));
          }
          U.loop(dt => { tt += dt; p.request(); });
          upd();
        },
      },

      /* ================= 8 应用 · 物理学：为什么是 1、3、5 ================= */
      {
        id: 'orbitals', kind: 'world', tag: '物理学', title: '为什么是 1、3、5',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '原子里的电子不在一条确定的轨道上绕圈，而是一团"电子云"，形状由薛定谔方程（1926）的解——**原子轨道**——决定。化学课上的 s、p、d 轨道：s 是一个球，p 有 3 个（$p_x$、$p_y$、$p_z$，哑铃形），d 有 5 个。名字取自 19 世纪光谱学家给谱线系起的名字 sharp、principal、diffuse。',
            '为什么偏偏是 1、3、5 个？因为原子核的吸引在各个方向上都一样：把整个原子转一转，方程不变。',
            '"转一转"是函数空间上的线性变换（每个轨道是一个函数，也就是一个向量）。把一个 p 轨道转一下，得到的还是一个 p 轨道——是 $p_x$、$p_y$、$p_z$ 的组合，不会混进 s 或 d。{k|p 轨道张成一个 3 维的不变子空间}；s 是 1 维，d 是 5 维。它们再也拆不成更小的不变子空间了。',
            '右图：选一种轨道，拖动"转动"滑块（或按"转一转"）；下面的柱子是它在 9 个轨道上的坐标。只有同一组的柱子在变，别组的始终是 0。',
            '同一组里的轨道只差一个转动，能量一定一样（**简并**）：3 个 p 一样高，5 个 d 一样高——还是上一幕的道理：描述能量的算符与转动可交换。电子按 2、6、10 个一组填进 s、p、d，就来自 1、3、5 再乘 2（每个轨道能放两个自旋相反的电子）。',
            '（氢原子里 2s 与 2p 的能量也恰好相同，那是另一种更隐蔽的对称；多电子的原子里，它们就分开了。）',
          ]);

          const AX = unit([1, 0.55, 0.35]);
          const S2 = Math.SQRT2, S6 = Math.sqrt(6);
          const E = (i, j) => { const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; M[i][j] += 1; return M; };
          const DB = [LA.scale(LA.add(E(0, 1), E(1, 0)), 1 / S2), LA.scale(LA.add(E(1, 2), E(2, 1)), 1 / S2), LA.scale(LA.add(E(0, 2), E(2, 0)), 1 / S2),
            LA.scale(LA.sub(E(0, 0), E(1, 1)), 1 / S2), LA.scale(LA.sub(LA.scale(E(2, 2), 2), LA.add(E(0, 0), E(1, 1))), 1 / S6)];
          const LABS = ['s', 'px', 'py', 'pz', 'xy', 'yz', 'xz', 'x²−y²', 'z²'];
          const fro = (A, B) => A.reduce((s, r, i) => s + r.reduce((t, v, j) => t + v * B[i][j], 0), 0);
          // 单位球面上均匀的一组方向（斐波那契球）
          const SPH = [];
          for (let i = 0, N = 640; i < N; i++) { const z = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - z * z), a = i * Math.PI * (3 - Math.sqrt(5)); SPH.push([r * Math.cos(a), r * Math.sin(a), z]); }
          let kind = 'p', ang = 0, spin = null;
          const view = { yaw: -0.6, pitch: 0.3 };
          const state = () => {
            const R = rodrigues(AX, ang);
            if (kind === 's') return { f: () => 1, cf: [1, 0, 0, 0, 0, 0, 0, 0, 0], max: 1 };
            if (kind === 'p') { const n = LA.mv(R, [0, 0, 1]); return { f: u => LA.dot(n, u), cf: [0, ...n, 0, 0, 0, 0, 0], max: 1 }; }
            const Q = LA.mul(LA.mul(R, DB[0]), LA.T(R));
            return { f: u => LA.dot(u, LA.mv(Q, u)), cf: [0, 0, 0, 0, ...DB.map(B => fro(Q, B))], max: 1 / S2 };
          };
          const F = W.figure(fig, { title: '转一转，还在同一组里', legend: [['gold', '波函数为正'], ['ink', '为负'], ['blue', '所在的一组']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 370, grid: false, axes: false,
            draw(p) {
              const c = C(), Hb = Math.max(70, p.H * 0.26), top = { H: p.H - Hb };
              const sc = Math.min(p.W * 0.42, top.H * 0.5) / 1.25;
              const cam = LA.cam({ yaw: view.yaw, pitch: view.pitch, scale: sc, cx: p.W * 0.42, cy: top.H * 0.52 });
              const st = state();
              // 转轴
              LA.line3(p, cam, [LA.scale(AX, -1.35), LA.scale(AX, 1.35)], { color: c.ink2, width: 1, dash: [4, 4], alpha: 0.5, glow: false });
              const pts = SPH.map(u => { const v = st.f(u), r = kind === 's' ? 0.75 : Math.abs(v) / st.max; const q = LA.scale(u, r * 1.15); const s = cam.P(q[0], q[1], q[2]); return { s, v, r }; }).filter(o => o.r > 0.06);
              pts.sort((a, b) => a.s[2] - b.s[2]);
              const dmin = Math.min(...pts.map(o => o.s[2])), dmax = Math.max(...pts.map(o => o.s[2]));
              pts.forEach(o => {
                const k = dmax > dmin ? (o.s[2] - dmin) / (dmax - dmin) : 0.5;
                p.dot(p.ix(o.s[0]), p.iy(o.s[1]), { color: o.v >= 0 || kind === 's' ? c.gold : c.ink2, r: 1.6 + 1.6 * k, alpha: 0.35 + 0.6 * k, ring: 0, glow: false });
              });
              // 能级（示意）
              const lx = p.W * 0.82, lv = [['s', 1, 0.78], ['p', 3, 0.5], ['d', 5, 0.22]];
              lv.forEach(([nm, cnt, yy]) => {
                const y = top.H * yy, bw = 11, gap = 4, w0 = cnt * bw + (cnt - 1) * gap, on = nm === kind;
                p.px(g => { g.globalAlpha = p.ga; for (let i = 0; i < cnt; i++) { g.fillStyle = on ? c.blue : Theme.a('ink2', 0.35); g.fillRect(lx - w0 / 2 + i * (bw + gap), y - 2, bw, 4); } });
                p.labelPx(nm, lx - w0 / 2 - 10, y, { size: 13, math: true, color: on ? c.blue : c.muted, align: 'right' });
              });
              p.labelPx('能量（示意）', lx, 12, { size: 10.5, color: c.muted, align: 'center' });
              // 坐标柱：s | p p p | d d d d d
              const bx0 = 24, bx1 = p.W - 16, by = p.H - 18, bh = Hb - 40, n = 9, bw = (bx1 - bx0) / (n + 2);
              const gx = i => bx0 + (i + (i >= 1 ? 1 : 0) * 0.5 + (i >= 4 ? 1 : 0) * 0.5 + 0.5) * bw * 1.06;
              p.px(g => { g.globalAlpha = p.ga; g.strokeStyle = c.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(bx0, by - bh / 2); g.lineTo(bx1, by - bh / 2); g.stroke(); });
              const grp = i => (i === 0 ? 's' : i < 4 ? 'p' : 'd');
              st.cf.forEach((v, i) => {
                const x = gx(i), on = grp(i) === kind, h = v * bh / 2 * 0.95;
                p.px(g => { g.globalAlpha = p.ga; g.fillStyle = on ? c.blue : Theme.a('ink2', 0.4); g.fillRect(x - bw * 0.32, by - bh / 2 - Math.max(0, h), bw * 0.64, Math.max(1, Math.abs(h))); });
                p.labelPx(LABS[i], x, by + 8, { size: 10, color: on ? c.blue : c.muted, align: 'center' });
              });
              p.labelPx('在 9 个轨道上的坐标', bx0, by - bh - 4, { size: 10.5, color: c.muted });
            },
          });
          LA.orbit(p, view);
          const seg = W.seg([{ label: 's', value: 's' }, { label: 'p', value: 'p' }, { label: 'd', value: 'd' }], { value: kind, onChange: v => { kind = v; upd(); } });
          const sA = W.slider({ label: '转动', min: 0, max: 360, step: 1, value: 0, fmt: v => Math.round(v) + '°', onInput: v => { stopSpin(); ang = v * D2R; upd(); } });
          const bS = W.playBtn(on => { if (on) spin = U.loop(dt => { ang = (ang + dt * 0.9) % (2 * Math.PI); sA.value = ang / D2R; upd(); }); else stopSpin(); }, { small: true, label: '转一转' });
          function stopSpin() { if (spin) { spin.stop(); spin = null; } bS.playing = false; }
          F.controls.append(seg, sA, bS);
          const ro = W.readouts(fig);
          const rS = W.readout('在 s 里', { parent: ro });
          const rP = W.readout('在 p 里', { parent: ro });
          const rD = W.readout('在 d 里', { parent: ro });
          function upd() {
            const cf = state().cf, sq = cf.map(v => v * v), tot = sq.reduce((a, b) => a + b, 0) || 1;
            const pct = (a, b) => Math.round(sq.slice(a, b).reduce((s, v) => s + v, 0) / tot * 100) + '%';
            rS.set(pct(0, 1)); rP.set(pct(1, 4)); rD.set(pct(4, 9));
            F.setCaption('虚线是转轴。拖动画面换个角度看；' + (kind === 's' ? 's 轨道是个球，转了也不变（1 维）。' : kind === 'p' ? '转动以后是 $p_x$、$p_y$、$p_z$ 的组合（3 维）。' : '转动以后是 5 个 d 轨道的组合（5 维）。'));
            p.request();
          }
          upd();
        },
      },

      /* ================= 9 应用 · 图像处理：模糊只是乘一个数 ================= */
      {
        id: 'blur', kind: 'world', tag: '图像处理', title: '模糊只是乘一个数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '手机拍照的"降噪"、修图软件里的模糊，都是把每个像素换成它和邻居的加权平均。这是一个线性变换：一张图（一个很长的向量）进去，一张图出来。',
            '为了看得清，这里只看首尾相接的一圈 $N=24$ 个像素（示意）。模糊的矩阵每一行都一样，只是依次往右错开一格——这样的矩阵叫**循环矩阵**。',
            '选"正弦"：模糊以后还是**同一个频率**的正弦，只是变矮了。同一个频率的 $\\cos$ 与 $\\sin$ 张成一个 2 维的不变子空间，模糊在里面只是乘一个数。',
            '更妙的是，这些"频率子空间"对**所有**循环矩阵都不变——循环矩阵都和"整圈转一格"可交换（上上一幕的招数）。所以用这组频率当基（离散傅里叶基），所有的模糊同时变成对角矩阵：每个频率各乘一个数（右下蓝线）。',
            '换成"尖峰""方波"或"噪声"：信号先拆成各个频率（右下的柱子），每个频率乘上蓝线给的数，再拼回来。越高的频率（细节、噪点）乘的数越小——模糊就是削掉高频。反过来把每个频率除回去，就是"去模糊"；可是被乘上接近 0 的频率回不来了，所以太糊的照片救不回来。',
            '拆频率可以很快：1965 年库利和图基发表的快速傅里叶变换（FFT），大约只要 $N\\log_2N$ 次运算，而不是 $N^2$ 次。',
          ]);

          const N = 24, KM = N / 2;
          const noise = (() => { let s = 12345; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5; }; return Array.from({ length: N }, R); })();
          let sig = 'sine', sigma = 1.4, kf = 3;
          const input = () => Array.from({ length: N }, (_, j) => {
            if (sig === 'sine') return Math.cos(2 * Math.PI * kf * j / N + 0.4);
            if (sig === 'spike') return j === 8 ? 1.6 : 0;
            if (sig === 'square') return j >= 4 && j < 13 ? 1 : -0.3;
            return 0.5 * Math.sin(2 * Math.PI * j / N) + 1.1 * noise[j];
          });
          const kernel = () => { const h = Array.from({ length: N }, (_, m) => { const d = Math.min(m, N - m); return Math.exp(-d * d / (2 * sigma * sigma)); }); const s = h.reduce((a, b) => a + b, 0); return h.map(v => v / s); };
          const conv = (x, h) => x.map((_, i) => x.reduce((s, xv, j) => s + xv * h[((i - j) % N + N) % N], 0));
          const amp = x => Array.from({ length: KM + 1 }, (_, k) => { let re = 0, im = 0; x.forEach((v, j) => { re += v * Math.cos(2 * Math.PI * k * j / N); im -= v * Math.sin(2 * Math.PI * k * j / N); }); return Math.hypot(re, im) / (k === 0 || k === KM ? N : N / 2); });
          const gain = h => Array.from({ length: KM + 1 }, (_, k) => h.reduce((s, v, m) => s + v * Math.cos(2 * Math.PI * k * m / N), 0));
          const F = W.figure(fig, { title: '一圈像素的模糊', legend: [['gold', '原来的信号'], ['violet', '模糊以后'], ['blue', '每个频率乘的数']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 370, grid: false, axes: false,
            draw(p) {
              const c = C(), x = input(), h = kernel(), y = conv(x, h), ax = amp(x), ay = amp(y), Hk = gain(h);
              const x0 = 30, x1 = p.W - 14, top = 18, mid = p.H * 0.47, base = (top + mid) / 2, A0 = (mid - top) / 2 / 1.7;
              const X = j => x0 + (j + 0.5) * (x1 - x0) / N;
              p.px(g => {
                g.globalAlpha = p.ga; g.strokeStyle = c.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, base); g.lineTo(x1, base); g.stroke();
                g.strokeStyle = c.gold; g.globalAlpha = 0.5 * p.ga; g.beginPath(); x.forEach((v, j) => { g.moveTo(X(j), base); g.lineTo(X(j), base - v * A0); }); g.stroke();
              });
              p.path(x.map((v, j) => [p.ix(X(j)), p.iy(base - v * A0)]), { color: c.gold, width: 1.2, alpha: 0.55, glow: false });
              x.forEach((v, j) => p.dot(p.ix(X(j)), p.iy(base - v * A0), { color: c.gold, r: 3, glow: false }));
              p.path([...y, y[0]].map((v, j) => [p.ix(X(j)), p.iy(base - v * A0)]).slice(0, N), { color: c.violet, width: 2.4 });
              y.forEach((v, j) => p.dot(p.ix(X(j)), p.iy(base - v * A0), { color: c.violet, r: 3.2, glow: false }));
              p.labelPx('像素 1 … 24（首尾相接）', x0, top - 4, { size: 10.5, color: c.muted });
              // 频率：柱子与增益
              const b0 = p.H - 20, b1 = mid + 26, fx = k => x0 + 8 + (k + 0.5) * (x1 - x0 - 8) / (KM + 1), bw = (x1 - x0) / (KM + 1);
              const amax = Math.max(1e-6, ...ax), sA = (b0 - b1) / amax * 0.95;
              p.px(g => {
                g.globalAlpha = p.ga; g.strokeStyle = c.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, b0); g.lineTo(x1, b0); g.stroke();
                if (sig === 'sine') { g.fillStyle = Theme.a('blue', 0.1); g.fillRect(fx(kf) - bw / 2, b1 - 8, bw, b0 - b1 + 8); }
                for (let k = 0; k <= KM; k++) {
                  g.fillStyle = Theme.a('gold', 0.75); g.fillRect(fx(k) - bw * 0.34, b0 - ax[k] * sA, bw * 0.3, ax[k] * sA);
                  g.fillStyle = Theme.a('violet', 0.9); g.fillRect(fx(k) + bw * 0.04, b0 - ay[k] * sA, bw * 0.3, ay[k] * sA);
                }
              });
              p.path(Hk.map((v, k) => [p.ix(fx(k)), p.iy(b0 - v * (b0 - b1))]), { color: c.blue, width: 2 });
              Hk.forEach((v, k) => p.dot(p.ix(fx(k)), p.iy(b0 - v * (b0 - b1)), { color: c.blue, r: 2.6, glow: false }));
              [0, 3, 6, 9, 12].forEach(k => p.labelPx(String(k), fx(k), b0 + 10, { size: 10, num: true, color: c.muted, align: 'center' }));
              p.labelPx('频率 k →', x1, b0 + 10, { size: 10, color: c.muted, align: 'right' });
              p.labelPx('1', x0 - 4, b1, { size: 10, num: true, color: c.blue, align: 'right' });
            },
          });
          const seg = W.seg([{ label: '正弦', value: 'sine' }, { label: '尖峰', value: 'spike' }, { label: '方波', value: 'square' }, { label: '噪声', value: 'noise' }], { value: sig, onChange: v => { sig = v; sK.input.disabled = v !== 'sine'; upd(); } });
          const sB = W.slider({ label: '模糊半径', min: 0.4, max: 3, step: 0.05, value: sigma, color: 'blue', onInput: v => { sigma = v; upd(); } });
          const sK = W.slider({ label: '频率 $k$', min: 1, max: 11, step: 1, value: kf, color: 'gold', onInput: v => { kf = Math.round(v); upd(); } });
          F.controls.append(seg, sB, sK);
          const ro = W.readouts(fig);
          const rH = W.readout('第 k 个频率乘', { parent: ro, color: 'blue' });
          const rR = W.readout('输出 ÷ 输入（同一频率）', { parent: ro, color: 'violet' });
          const rE = W.readout('高频（k ≥ 6）剩下', { parent: ro });
          function upd() {
            const x = input(), h = kernel(), y = conv(x, h), Hk = gain(h), ax = amp(x), ay = amp(y);
            rH.setLabel('第 ' + kf + ' 个频率乘');
            rH.set(U.fmt(Hk[kf], 3, { fixed: true }));
            rR.set(sig === 'sine' ? U.fmt(ay[kf] / ax[kf], 3, { fixed: true }) : '—');
            const hiIn = ax.slice(6).reduce((s, v) => s + v * v, 0), hiOut = ay.slice(6).reduce((s, v) => s + v * v, 0);
            rE.set(hiIn > 1e-9 ? Math.round(Math.sqrt(hiOut / hiIn) * 100) + '%' : '—');
            F.setCaption(sig === 'sine' ? '一段正弦进去，同一个频率的正弦出来，只是乘了一个数：它在一个不变子空间里。' : '各个频率的柱子：金色是原来的，紫色是模糊以后的——每一对的比值，正好是蓝线上的那个数。');
            p.request();
          }
          sK.input.disabled = sig !== 'sine';
          upd();
        },
      },

      /* ================= 10 趣题：转轴与它垂直的平面 ================= */
      {
        id: 'axis', kind: 'puzzle', title: '转轴与它垂直的平面',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '地球绕地轴转、陀螺绕自己的轴转：三维空间里，绕一根轴转一个角度 $\\theta$。它有哪些不变子空间？',
            '先猜，再到右图里检验：选一个子空间（蓝色或金色），看它转过去以后（紫色）是不是还是它自己。三道题都答完，揭晓答案。',
          ]);
          const QS = [
            { q: '绕竖直的轴转 90°。有几条过原点的直线是不变的？', options: ['1 条', '2 条', '3 条', '无穷多条'], answer: 0,
              explain: '只有转轴本身：轴上的点一动不动。别的直线都被转开了 90°。' },
            { q: '还是转 90°。有几个过原点的平面是不变的？', options: ['只有和转轴垂直的那一个', '所有包含转轴的平面', '上面两种都是', '一个也没有'], answer: 0,
              explain: '水平面里的点只在水平面里转。包含转轴的竖直平面被转开了 90°，变成另一个竖直平面。' },
            { q: '改成转 180°。现在有几条直线是不变的？', options: ['1 条', '2 条', '3 条', '无穷多条'], answer: 3,
              explain: '除了转轴，水平面里的**每一条**直线都被掉了个头（$\\lambda=-1$），还在原来那条线上。' },
          ];
          let answered = 0;
          QS.forEach((qq, i) => W.quiz(text, { q: '**' + (i + 1) + '.**　' + qq.q, options: qq.options, answer: qq.answer, cols: 2, explain: qq.explain, onResult: () => { answered++; if (answered === QS.length) reveal(); } }));

          const view = { yaw: -0.7, pitch: 0.42 };
          const SUBS = {
            axis: { type: 'line', d: [0, 0, 1], label: '转轴' },
            hplane: { type: 'plane', n: [0, 0, 1], label: '水平面' },
            hline: { type: 'line', d: unit([1, 0.45, 0]), label: '水平线' },
            vplane: { type: 'plane', n: unit([0.45, -1, 0]), label: '竖直面' },
            oblique: { type: 'line', d: unit([1, 0.3, 0.9]), label: '斜线' },
          };
          let thd = 90, sub = 'hline', ph = 0;
          const Rz = a => LA.rotZ(a);
          const isInv = () => {
            const S = SUBS[sub], R = Rz(thd * D2R);
            const v = S.type === 'line' ? S.d : S.n, Rv = LA.mv(R, v);
            return LA.norm(LA.cross(v, Rv)) < 1e-9;
          };
          const F = W.figure(fig, { title: '绕竖直轴转 θ', legend: [['blue', '不变'], ['gold', '被转走的子空间'], ['violet', '转过去以后']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 360, grid: false, axes: false,
            draw(p) {
              const c = C(), cam = LA.camFit(p, view, { fit: 1.7, center: [0, 0, 0.1] });
              const S = SUBS[sub], R = Rz(thd * D2R), inv = isInv(), col = inv ? c.blue : c.gold;
              // 转轴与赤道
              LA.line3(p, cam, [[0, 0, -1.7], [0, 0, 1.7]], { color: c.ink2, width: 1.2, dash: [5, 5], alpha: 0.6, glow: false });
              const ring = []; for (let k = 0; k <= 72; k++) { const a = k / 72 * 2 * Math.PI; ring.push([1.5 * Math.cos(a), 1.5 * Math.sin(a), 0]); }
              LA.line3(p, cam, ring, { color: c.ink2, width: 1, alpha: 0.3, glow: false });
              const s = U.smooth(ph), Rs = Rz(thd * D2R * s);
              let samples;
              if (S.type === 'line') {
                if (!inv) line3d(p, cam, LA.mv(R, S.d), 1.9, { color: c.violet, width: 2, alpha: 0.85 });
                line3d(p, cam, S.d, 1.9, { color: col, width: 2.6, alpha: 0.95 });
                samples = [-1.4, -0.7, 0.7, 1.4].map(t => LA.scale(S.d, t));
              } else {
                const [e1, e2] = planeBasis(S.n);
                if (!inv) sheet(p, cam, LA.mv(R, e1), LA.mv(R, e2), 1.2, c.violet, { fillAlpha: 0.08 });
                sheet(p, cam, e1, e2, 1.2, col, { fillAlpha: 0.14, grid: 2 });
                samples = [[1, 0.3], [-0.8, 0.8], [0.4, -1], [-1, -0.5]].map(([a, b]) => LA.add(LA.scale(e1, a), LA.scale(e2, b)));
              }
              samples.forEach(q => {
                const arc = []; for (let k = 0; k <= 24; k++) arc.push(LA.mv(Rz(thd * D2R * k / 24), q));
                LA.line3(p, cam, arc, { color: c.ink2, width: 1, dash: [3, 4], alpha: 0.45, glow: false });
                const now = LA.mv(Rs, q);
                LA.dot3(p, cam, q[0], q[1], q[2], { color: col, r: 3.2, alpha: 0.6, glow: false });
                LA.dot3(p, cam, now[0], now[1], now[2], { color: inv ? c.blue : c.violet, r: 4.4 });
              });
              p.labelPx('拖动画面转动视角', 12, p.H - 14, { size: 11, color: c.muted });
              p.labelPx('转轴', cam.P(0, 0, 1.75)[0] + 8, cam.P(0, 0, 1.75)[1], { size: 11, color: c.muted });
            },
          });
          LA.orbit(p, view);
          const sT = W.seg([60, 90, 180].map(v => ({ label: v + '°', value: v })), { value: thd, onChange: v => { thd = v; upd(); } });
          const sS = W.seg(Object.keys(SUBS).map(k => ({ label: SUBS[k].label, value: k })), { value: sub, onChange: v => { sub = v; upd(); } });
          F.controls.append(sT, sS);
          const ro = W.readouts(fig);
          const rT = W.readout('转的角度 θ', { parent: ro });
          const rI = W.readout('还是它自己吗', { parent: ro, color: 'blue' });
          let hold = 0;
          U.loop(dt => { if (hold > 0) { hold -= dt; return; } ph += dt / 1.8; if (ph >= 1) { ph = 0; hold = 0.9; } p.request(); });
          function upd() {
            rT.set(thd + '°');
            rI.set(isInv() ? '是 ✓' : '不是');
            F.setCaption('虚线是每个点转过去的路线。' + (thd === 180 && (sub === 'hline' || sub === 'vplane') ? '转 180°：水平线掉了个头，还在原来那条线上；竖直面也还是它自己。' : ''));
            p.request();
          }
          function reveal() {
            const tmp = el('div');
            W.callout(tmp, { kind: 'good', title: '答案', text: [
              '**转轴**（一维）：轴上的点一动不动，$\\lambda=1$。**与轴垂直的平面**（二维）：平面里的点只在平面里转。不论转多少度，这两个都是不变的；再加上 $\\{\\vec 0\\}$ 和整个空间。',
              '转 180° 是例外：水平面里的每条直线都被掉头（$\\lambda=-1$），每一条都不变；每个包含转轴的竖直平面也都不变。（转 0° 时更不用说：什么都不变。）',
            ] });
            W.callout(tmp, { kind: 'world', title: '回到幻方', text: [
              '正方形转 180°，在零和平面 $(a,b)$ 里就是 $-I$——每条直线都不变；常数部分 $c$ 又不动。所以转 180° 就是把每个数 $x$ 换成 $2c-x$：洛书的每个数换成 $10-x$，正好就是它转 180° 的样子（4 的对面是 6，9 的对面是 1……）。',
            ] });
            more(ctx, text, Array.from(tmp.children));
          }
          upd();
        },
      },

      /* ================= 11 高观点：矩阵满足自己的特征方程 ================= */
      {
        id: 'cayley', kind: 'deep', title: '矩阵满足自己的特征方程',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '卷二求特征值时用过特征方程 $\\det(A-\\lambda I)=0$。如果把矩阵 $A$ 自己代进这个方程里，会怎样？答案出奇地干净：得到零矩阵。它还告诉我们一件关于不变子空间的事：从一个向量出发不停地乘 $A$，很快就跑不出一个固定的小空间了。' });
          const R = MG.R90, cp = LA.charPoly(R).map(v => Math.round(v * 1e9) / 1e9);
          const I3 = LA.eye(3), R2 = LA.mul(R, R), R3 = LA.mul(R2, R);
          const pR = LA.add(LA.add(LA.scale(R3, cp[0]), LA.scale(R2, cp[1])), LA.add(LA.scale(R, cp[2]), LA.scale(I3, cp[3])));
          const pMax = Math.max(...pR.flat().map(Math.abs));
          const polyTex = c => { const pw = ['\\lambda^3', '\\lambda^2', '\\lambda', '']; let s = ''; c.forEach((v, i) => { if (!v) return; const a = Math.abs(v); s += (v < 0 ? '-' : s ? '+' : '') + (a === 1 && pw[i] ? '' : LA.fmt(a, 0)) + pw[i]; }); return s; };
          U.paras(text, [
            '$2\\times2$ 矩阵的特征多项式是（$\\operatorname{tr}A$ 是对角线上两个数的和）',
            '$$p(\\lambda)=\\lambda^2-(\\operatorname{tr}A)\\,\\lambda+\\det A.$$',
            '**凯莱—哈密顿定理**说：把 $\\lambda$ 换成矩阵 $A$ 本身（常数项乘上 $I$），得到的是零矩阵：',
            '$$A^2-(\\operatorname{tr}A)\\,A+(\\det A)\\,I=0.$$',
            '右图：任取一个 $\\cx{\\vec x}$，算出 $\\cb{A\\vec x}$ 与 $\\cb{A^2\\vec x}$。把三支箭头 $A^2\\vec x$、$-(\\operatorname{tr}A)\\,A\\vec x$、$(\\det A)\\,\\vec x$ 首尾相接——总是**正好回到原点**。拖动矩阵的两列（绿、朱）和 $\\vec x$，试试能不能把这个三角形拆开。',
            '这说明 $A^2\\vec x$ 落在 $\\vec x$ 与 $A\\vec x$ 张成的子空间里。于是 $\\operatorname{span}\\{\\vec x,A\\vec x\\}$ 是一个不变子空间：从 $\\vec x$ 出发不停地乘 $A$，永远跑不出它。一般地，$n\\times n$ 矩阵的 $A^n\\vec x$ 总能用 $\\vec x,A\\vec x,\\dots,A^{n-1}\\vec x$ 组合出来。',
            '1858 年，凯莱在《矩阵论的一篇论文》（A Memoir on the Theory of Matrices）里写下这个定理：他只对 $2\\times2$ 写出了证明，说 $3\\times3$ 也验算过，至于一般的情形，他认为不必费力去做正式的证明。哈密顿在 1853 年研究四元数时证明过它的一个特例；第一个一般的证明，是弗罗贝尼乌斯在 1878 年给出的。',
            '回到幻方：洛书转 90° 在卢卡斯坐标下的矩阵是 $R=' + blockTex(R, [0, 1, 1], { d: 0 }) + '$，特征多项式（实时算出）是 $' + polyTex(cp) + '=(\\lambda-1)(\\lambda^2+1)$。把 $R$ 代进去，$R^3-R^2+R-I$ 的每个数都是 ' + LA.fmt(pMax, 6) + '。',
            '而且两个因子各管一块：$R-I$ 把{k|常数部分}压成 0（它不动），$R^2+I$ 把{i|零和部分}压成 0（转两次 90° 就是乘 $-1$）。特征多项式的因式分解，就是空间的不变子空间分解。',
          ]);

          let a1 = [1.1, 0.45], a2 = [-0.55, 0.85], x = [1.0, 0.55];
          const Am = () => [[a1[0], a2[0]], [a1[1], a2[1]]];
          const F = W.figure(fig, { title: '三支箭头，首尾相接', legend: [['gold', '$\\vec x$'], ['violet', '$A\\vec x$、$A^2\\vec x$'], ['green', '第一列'], ['accent', '第二列']] });
          const p = new Plot(F.body, plane2({
            xmin: -4.2, xmax: 4.2, ymin: -3, ymax: 3, height: 350,
            draw(p) {
              const c = C(), A = Am(), tr = A[0][0] + A[1][1], dt = det2(A);
              const Ax = mv2(A, x), A2x = mv2(A, Ax), t1 = [-tr * Ax[0], -tr * Ax[1]], t2 = [dt * x[0], dt * x[1]];
              warpGrid(p, A, { alpha: 0.18, axes: false });
              p.vec(0, 0, a1[0], a1[1], { color: c.green, width: 2, alpha: 0.75, head: 9 });
              p.vec(0, 0, a2[0], a2[1], { color: c.accent, width: 2, alpha: 0.75, head: 9 });
              p.vec(0, 0, Ax[0], Ax[1], { color: c.violet, width: 1.6, alpha: 0.55, head: 8 });
              tipLabel(p, 'Ax', '\\cb{A\\vec x}', Ax, { off: 14, size: 13, alpha: 0.8 });
              p.vec(0, 0, x[0], x[1], { color: c.gold, width: 1.8, alpha: 0.7, head: 9 });
              tipLabel(p, 'x', '\\cx{\\vec x}', x, { off: 14, size: 13 });
              // 首尾相接的三角形
              const P1 = A2x, P2 = [P1[0] + t1[0], P1[1] + t1[1]], P3 = [P2[0] + t2[0], P2[1] + t2[1]];
              p.poly([[0, 0], P1, P2], { fill: Theme.a('violet', 0.08), stroke: false });
              p.arrow(0, 0, P1[0], P1[1], { color: c.violet, width: 3, head: 11 });
              p.arrow(P1[0], P1[1], P2[0], P2[1], { color: c.violet, width: 2.4, dash: [6, 4], head: 10 });
              p.arrow(P2[0], P2[1], P3[0], P3[1], { color: c.gold, width: 2.6, head: 10 });
              p.tex('l1', '\\cb{A^2\\vec x}', P1[0], P1[1], { dx: 14, dy: -12, size: 14, bg: true });
              p.tex('l2', '\\cb{-(' + tnum(tr) + ')A\\vec x}', (P1[0] + P2[0]) / 2, (P1[1] + P2[1]) / 2, { dx: 18, dy: 12, size: 13, bg: true, ax: 0 });
              p.tex('l3', '\\cx{(' + tnum(dt) + ')\\,\\vec x}', (P2[0] + P3[0]) / 2, (P2[1] + P3[1]) / 2, { dy: 16, size: 13, bg: true });
              p.dot(0, 0, { color: c.ink, r: 4 });
              p.circle(P3[0], P3[1], 0.16, { color: c.ink, width: 1.4, alpha: 0.8, glow: false });
            },
          }));
          p.handle({ get: () => a1, color: 'green', set: (u, v) => { a1 = [U.clamp(u, -1.4, 1.4), U.clamp(v, -1.4, 1.4)]; upd(); } });
          p.handle({ get: () => a2, color: 'accent', set: (u, v) => { a2 = [U.clamp(u, -1.4, 1.4), U.clamp(v, -1.4, 1.4)]; upd(); } });
          p.handle({ get: () => x, color: 'gold', set: (u, v) => { x = [U.clamp(u, -1.3, 1.3), U.clamp(v, -1.3, 1.3)]; upd(); } });
          const eq = eqStrip(F);
          F.setCaption('拖动三个点。三角形的三条边：$A^2\\vec x$（紫）、$-(\\mathrm{tr}A)A\\vec x$（紫虚线）、$(\\det A)\\vec x$（金）——终点总在原点（小圈）。');
          const ro = W.readouts(fig);
          const rT = W.readout('$\\operatorname{tr}A$', { parent: ro });
          const rD = W.readout('$\\det A$', { parent: ro });
          const rG = W.readout('终点离原点', { parent: ro, color: 'violet' });
          function upd() {
            const A = Am(), tr = A[0][0] + A[1][1], dt = det2(A), Ax = mv2(A, x), A2x = mv2(A, Ax);
            const gap = Math.hypot(A2x[0] - tr * Ax[0] + dt * x[0], A2x[1] - tr * Ax[1] + dt * x[1]);
            rT.set(U.fmt(tr, 2, { fixed: true })); rD.set(U.fmt(dt, 2, { fixed: true }));
            rG.set(gap < 1e-12 ? '0' : U.sig(gap, 2));
            eq.set(U.tex('A=' + texM2(A, { cols: ['\\ci', '\\ct'] }) + '\\qquad \\cb{A^2\\vec x}-(' + tnum(tr) + ')\\,\\cb{A\\vec x}+(' + tnum(dt) + ')\\,\\cx{\\vec x}=\\vec 0'));
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 挑战：不变子空间练习 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '不变子空间练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '五道题：认出不变的直线、分块的形状、若尔当块的幂、洛书转 180°，最后是凯莱—哈密顿。',
            '每道题第一次就答对，记一分：五分 ✦✦✦，三到四分 ✦✦，其余 ✦。',
          ]);
          const Q1 = [[2, 1], [0, 3]], QC = [[1, 2], [3, 4]];
          const LINES = [[[1, 0], 'x 轴'], [[0, 1], 'y 轴'], [[1, 1], 'y = x'], [[1, -1], 'y = −x']];
          const PATS = [
            [[1, 0, 0], [0, 1, 1], [0, 1, 1]], [[1, 1, 0], [1, 1, 0], [0, 0, 1]], [[1, 1, 1], [0, 1, 1], [0, 0, 1]], [[1, 0, 1], [0, 1, 0], [1, 0, 1]],
          ];
          const QS = [
            { kind: 'mc', fig: 'lines', q: '$A=\\begin{bmatrix}2&1\\\\0&3\\end{bmatrix}$。右图四条过原点的直线里，哪些是 $A$ 的不变子空间？',
              options: ['$x$ 轴和 $y=x$', '只有 $x$ 轴', '$y$ 轴和 $y=x$', '四条都不是'], answer: 0,
              explain: '$A(1,0)=(2,0)$，还在 $x$ 轴上；$A(1,1)=(3,3)$，还在 $y=x$ 上。$A(0,1)=(1,3)$、$A(1,-1)=(1,-3)$ 都被转开了（右图紫色）。' },
            { kind: 'mc', fig: 'pattern', q: '$\\mathbb R^3=\\ck{U}\\oplus\\ci{V}$，$U$ 是一条不变直线，$V$ 是一个不变平面。用 $U$ 的一个基向量、$V$ 的两个基向量（按这个顺序）作基，$A$ 的矩阵是右图哪种形状？（■ 表示可能不是 0）',
              options: ['A', 'B', 'C', 'D'], answer: 0, cols: 4,
              explain: '第 1 列是 $A\\vec u$ 的坐标，只用得着 $\\vec u$；第 2、3 列是 $A\\vec v$、$A\\vec w$ 的坐标，只用得着 $\\vec v$、$\\vec w$。所以是 $[\\,1\\times1\\,]\\oplus[\\,2\\times2\\,]$。' },
            { kind: 'num', fig: 'jordan', ans: 80, ansTex: '80', q: '若尔当块 $J=\\begin{bmatrix}2&1\\\\0&2\\end{bmatrix}$。$J^5$ 右上角的数是多少？',
              hint: '$J^k=\\begin{bmatrix}\\lambda^k&k\\lambda^{k-1}\\\\0&\\lambda^k\\end{bmatrix}$。', sol: '$k\\lambda^{k-1}=5\\cdot2^4=80$。（$J^5=\\begin{bmatrix}32&80\\\\0&32\\end{bmatrix}$。）' },
            { kind: 'mc', fig: 'loshu', q: '洛书转 180°。这个变换在卢卡斯坐标 $(c,a,b)$ 下的矩阵是？',
              options: ['$\\begin{bmatrix}1&0&0\\\\0&-1&0\\\\0&0&-1\\end{bmatrix}$', '$\\begin{bmatrix}-1&0&0\\\\0&-1&0\\\\0&0&-1\\end{bmatrix}$', '$\\begin{bmatrix}1&0&0\\\\0&0&1\\\\0&-1&0\\end{bmatrix}$', '$\\begin{bmatrix}1&0&0\\\\0&1&0\\\\0&0&1\\end{bmatrix}$'], answer: 0,
              explain: '常数部分不动，零和部分乘 $-1$：$(5,3,1)\\mapsto(5,-3,-1)$。每个数 $x$ 变成 $10-x$。（C 是转 90°。）' },
            { kind: 'num', fig: 'cayley', ans: 2, ansTex: '2', q: '$A=\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}$。按凯莱—哈密顿定理，$A^2=5A+k\\,I$。$k=$ ？',
              hint: '$A^2-(\\operatorname{tr}A)A+(\\det A)I=0$，$\\operatorname{tr}A=5$，$\\det A=-2$。', sol: '$A^2=5A-(\\det A)I=5A+2I$，$k=2$。验算：$A^2=\\begin{bmatrix}7&10\\\\15&22\\end{bmatrix}=5\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}+2I$。' },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, plane2({
            xmin: -3.2, xmax: 3.2, ymin: -2.4, ymax: 2.4, height: 360,
            draw(p) {
              const c = C(), qq = QS[qi];
              if (qq.fig === 'lines') {
                warpGrid(p, Q1, { alpha: 0.3 });
                LINES.forEach(([d, nm]) => {
                  const u = unit(d), y = mv2(Q1, u), inv = Math.abs(u[0] * y[1] - u[1] * y[0]) < 1e-9;
                  p.seg(-9 * u[0], -9 * u[1], 9 * u[0], 9 * u[1], { color: shown && inv ? c.blue : c.gold, width: 1.6, dash: shown && inv ? null : [6, 5], alpha: 0.85 });
                  const q = LA.scale(u, 1.3);
                  p.vec(0, 0, q[0], q[1], { color: shown && inv ? c.blue : c.gold, width: 2.2, head: 9 });
                  if (shown) { const Aq = mv2(Q1, q); p.vec(0, 0, Aq[0] * 0.55, Aq[1] * 0.55, { color: inv ? c.blue : c.violet, width: 2, head: 9, alpha: 0.85 }); }
                  p.label(nm, 2.1 * u[0], 2.1 * u[1], { dx: 6, dy: -10, size: 12, color: c.ink, bg: true });
                });
                p.dot(0, 0, { color: c.ink, r: 3 });
                if (shown) p.labelPx('紫：A 作用后（画短了一半）', 12, p.H - 14, { size: 11, color: c.muted });
                return;
              }
              p.drawBg();
              if (qq.fig === 'pattern') {
                const cs = Math.min(p.W / 16.5, p.H / 6.2);
                PATS.forEach((P, k) => {
                  const ox = p.W * (0.14 + 0.24 * k) - 1.5 * cs, oy = p.H / 2 - 1.5 * cs, ok = shown && k === qq.answer;
                  p.px(g => {
                    g.globalAlpha = p.ga;
                    P.forEach((r, i) => r.forEach((v, j) => {
                      g.fillStyle = v ? (ok ? (i === 0 && j === 0 ? c.blue : c.green) : Theme.a('ink2', 0.6)) : Theme.a('ink2', 0.08);
                      g.fillRect(ox + j * cs + 2, oy + i * cs + 2, cs - 4, cs - 4);
                    }));
                    g.strokeStyle = ok ? c.gold : c.ink2; g.lineWidth = ok ? 2 : 1; g.strokeRect(ox - 2, oy - 2, 3 * cs + 4, 3 * cs + 4);
                  });
                  p.labelPx('ABCD'[k], ox + 1.5 * cs, oy - 16, { size: 15, weight: '700', num: true, color: ok ? c.gold : c.ink, align: 'center' });
                });
                return;
              }
              if (qq.fig === 'jordan') {
                p.drawGrid();
                const J = [[1, 0.5], [0, 1]];
                warpGrid(p, J, { alpha: 0.3 });
                p.seg(-9, 0, 9, 0, { color: c.blue, width: 2.2, alpha: 0.85 });
                let q = [-2.2, 1.2];
                for (let k = 0; k <= 5; k++) { p.dot(q[0], q[1], { color: k ? c.violet : c.gold, r: 4 }); if (k) p.label(String(k), q[0], q[1], { dx: 6, dy: -10, size: 11, color: c.violet, num: true }); q = mv2(J, q); }
                p.labelPx('示意：一个剪切 J（λ = 1）乘 5 次，点沿蓝线方向匀速漂走', 12, p.H - 14, { size: 11, color: c.muted });
                if (shown) p.texPx('J5', 'J^5=\\begin{bmatrix}32&80\\\\0&32\\end{bmatrix}', p.W - 14, 14, { ax: 1, ay: 0, size: 16, bg: true });
                return;
              }
              if (qq.fig === 'loshu') {
                const cell = Math.min(p.W / 11, p.H / 5.4);
                drawSquare(p, MG.M.LOSHU, p.W * 0.27, p.H * 0.45, cell, { color: c.gold });
                const R2 = MG.rot(MG.rot(MG.M.LOSHU));
                if (shown) drawSquare(p, R2, p.W * 0.73, p.H * 0.45, cell, { color: c.gold });
                else p.labelPx('？', p.W * 0.73, p.H * 0.45, { size: 40, color: c.muted, align: 'center' });
                p.labelPx('洛书 (5, 3, 1)', p.W * 0.27, p.H * 0.45 + 1.5 * cell + 18, { size: 12, color: c.gold, align: 'center' });
                p.labelPx(shown ? '转 180° 后：(5, −3, −1)' : '转 180° 后', p.W * 0.73, p.H * 0.45 + 1.5 * cell + 18, { size: 12, color: c.gold, align: 'center' });
                p.labelPx('→', p.W / 2, p.H * 0.45, { size: 26, color: c.ink2, align: 'center' });
                return;
              }
              // cayley：x = (0.26, −0.1)
              p.drawGrid();
              const xx = [0.26, -0.1], Ax = mv2(QC, xx), A2x = mv2(QC, Ax), P1 = A2x, P2 = [P1[0] - 5 * Ax[0], P1[1] - 5 * Ax[1]];
              p.vec(0, 0, xx[0], xx[1], { color: c.gold, width: 2.4, head: 8 });
              p.vec(0, 0, Ax[0], Ax[1], { color: c.violet, width: 1.6, alpha: 0.6, head: 8 });
              p.arrow(0, 0, P1[0], P1[1], { color: c.violet, width: 2.8, head: 10 });
              p.tex('c1', '\\cb{A^2\\vec x}', P1[0], P1[1], { dx: 14, dy: -6, size: 14, bg: true, ax: 0 });
              p.arrow(P1[0], P1[1], P2[0], P2[1], { color: c.violet, width: 2.2, dash: [6, 4], head: 9 });
              p.tex('c2', '\\cb{-5A\\vec x}', (P1[0] + P2[0]) / 2, (P1[1] + P2[1]) / 2, { dx: -12, size: 13, bg: true, ax: 1 });
              if (shown) { p.arrow(P2[0], P2[1], 0, 0, { color: c.gold, width: 2.4, head: 9 }); p.tex('c3', '\\cx{-2\\vec x}', P2[0] / 2, P2[1] / 2, { dx: -10, dy: -14, size: 13, bg: true, ax: 1 }); }
              p.tex('c0', '\\cx{\\vec x}', xx[0], xx[1], { dx: 14, dy: 10, size: 13 });
              p.labelPx(shown ? '再走 −2x，正好回到原点' : '还差多少回到原点？', 12, p.H - 14, { size: 11, color: c.muted });
            },
          }));
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function sync() { info.textContent = '得分 ' + score + ' / ' + QS.length; p.request(); }
          function load(i) {
            qi = i; shown = false;
            if (QS[i].fig === 'cayley') p.setView(-1.5, 2.1, -0.45, 2.6); else p.setView(-3.2, 3.2, -2.4, 2.4);
            head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题';
            nextBtn.style.display = 'none';
            sync();
          }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'z4i-q' });
            if (qq.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + qq.q);
              W.numInput(box, {
                label: '答：', answer: qq.ans, tol: 1e-6, placeholder: '输入一个数',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + qq.hint : '答案是 $' + qq.ansTex + '$'); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              W.quiz(box, { q: '**' + (i + 1) + '.**　' + qq.q, options: qq.options, answer: qq.answer, cols: qq.cols || 2, explain: qq.explain, onResult: ok => finish(i, ok) });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            shown = true; sync();
            const qq = QS[i], els = [];
            if (qq.kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: qq.sol }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, [ask(i)]); }
          function result() {
            const stars = score >= 5 ? 3 : score >= 3 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '五题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '不变子空间、分块对角、若尔当块，已经看得很清楚了。' : '记住一句话就够：$A(U)\\subseteq U$——在 $U$ 里打转、跑不出去；空间拆成这样的几块，矩阵就分块对角。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 13 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：转一转，还在里面',
        render(body, ctx) {
          const LO = MG.M.LOSHU, imgs = [];
          let X = LO;
          for (let f = 0; f < 2; f++) { for (let r = 0; r < 4; r++) { imgs.push(X); X = MG.rot(X); } X = MG.flip(X); }
          const okAll = imgs.every(Y => MG.M.isMagic(Y).ok && Y.flat().slice().sort((a, b) => a - b).join() === '1,2,3,4,5,6,7,8,9');
          Book.milestone(body, ctx, {
            text: [
              '回到幻方。洛书转一转、翻一翻还是幻方：正方形的 8 个对称都把 3 维的幻方空间送回它自己——**幻方空间是一个不变子空间**。',
              '在卢卡斯坐标 $(c,a,b)$ 下，这 8 个变换都是分块对角的 $[\\,1\\,]\\oplus[\\,2\\times2\\,]$：{k|常数部分 $c$} 永远不动；{i|零和部分 $(a,b)$} 在自己的平面里转 90° 或翻面——就像正方形自己在转、在翻。',
            ],
            extra(t) {
              const box = el('div');
              U.paras(box, ['洛书 $(5,3,1)$ 的 8 个像（第一个是洛书本身）' + (okAll ? '，每一个都用 1–9 各一次，八条线的和都是 15：' : '：')]);
              const gal = el('div', { class: 'z4i-gal' });
              imgs.forEach((Y, k) => gal.appendChild(el('div', { class: 'z4i-sq' + (k ? '' : ' lo'), title: k ? '' : '洛书' }, Y.flat().map(v => el('span', { text: String(v) })))));
              box.appendChild(gal);
              t.appendChild(box);
              U.paras(t, ['它们恰好就是用 1–9 填出的全部 8 个幻方。为什么不会再有别的，终章来证明。']);
            },
            notes: [
              '**不变子空间**：$A(U)\\subseteq U$。$\\{\\vec 0\\}$ 和整个空间总是不变的；一维的不变子空间就是特征直线。',
              '**特征子空间是不变的**；可二维的不变子空间里不一定有不变的直线（里面可以是一个旋转）。',
              '**分块对角**：空间 = 不变子空间的直和，用各块的基拼成一组基，矩阵就分块对角；每一块各管各的。',
              '**若尔当块** $\\begin{bmatrix}\\lambda&1\\\\0&\\lambda\\end{bmatrix}$：特征直线不够用时，用广义特征向量补上。若尔当（1870）：任何方阵都能拆成若尔当块。',
              '**可交换 ⇒ 不变**：$K\\sigma=\\sigma K$ 时，$K$ 把 $\\sigma$ 的每个特征子空间送回自己。水分子的振动（对称 / 反对称）、原子轨道（s、p、d 各 1、3、5 个）、模糊（每个频率乘一个数）都是这样拆开的。',
              '**凯莱—哈密顿**（1858）：矩阵满足自己的特征方程；$\\operatorname{span}\\{\\vec x,A\\vec x,\\dots\\}$ 是不变子空间。',
              '**幻方**：8 个对称在 $(c,a,b)$ 下是 $[\\,1\\,]\\oplus[\\,2\\times2\\,]$；转 90° 是零和平面里的转 90°，转 180° 是 $-I$（每个数 $x\\mapsto10-x$）。',
            ],
            next: '终章：所有的幻方。数一数 $n\\times n$ 幻方空间的维数（3、8、15……），证明用 1–9 只能填出这 8 个，点亮"洛"键。',
          });
        },
      },
    ],
  });
  CH.kit = { KIT, MG, blockTex, drawSquare, axes3m, sheet, line3d, unit, tnum };
})();
